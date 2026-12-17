import { Chess } from 'chess.js';
import {
  analyzePosition,
  type EngineAnalysisResult,
  type EngineLine,
} from './chessEngine';
import { stockfishService } from './stockfishService';
import {
  parseBestMoveLine,
  parseUciInfoLine,
  uciLineToSan,
} from './uciParser';

interface QueuedLc0Request {
  token: number;
  fen: string;
  turn: 'w' | 'b';
  nodes: number;
  multiPv: number;
  policyTemp: number;
  onUpdate?: (partial: EngineAnalysisResult) => void;
  resolve: (result: EngineAnalysisResult) => void;
}

interface ActiveLc0Search extends QueuedLc0Request {
  linesByRank: Map<number, EngineLine>;
  bestDepth: number;
  searchedNodes: number;
  aborted: boolean;
  stopSent: boolean;
}

export function isLc0EnvironmentSupported(): boolean {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return false;
  }
  return typeof SharedArrayBuffer !== 'undefined' && window.crossOriginIsolated !== false;
}

class Lc0WorkerService {
  private worker: Worker | null = null;
  private readyPromise: Promise<boolean> | null = null;
  private currentMultiPv = 0;
  private currentPolicyTemp = 1.359;
  private activeSearch: ActiveLc0Search | null = null;
  private queuedRequest: QueuedLc0Request | null = null;
  private nextToken = 1;
  private initFailed = false;
  public lastFallbackReason: string | null = null;

  private ensureReady(): Promise<boolean> {
    if (!isLc0EnvironmentSupported()) {
      this.lastFallbackReason =
        'Lc0 WebAssembly requires SharedArrayBuffer (available in ChessCore Desktop or cross-origin isolated tabs).';
      return Promise.resolve(false);
    }
    if (this.initFailed) {
      return Promise.resolve(false);
    }
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise<boolean>((resolve) => {
      try {
        const base = (import.meta.env?.BASE_URL || './').replace(/\/?$/, '/');
        const workerUrl = new URL(`${base}lc0/lc0.js`, window.location.href).toString();
        const worker = new Worker(workerUrl, { type: 'module' });
        this.worker = worker;

        let uciOk = false;
        const timeout = window.setTimeout(() => {
          if (!uciOk) {
            this.initFailed = true;
            this.lastFallbackReason = 'Lc0 engine timed out during initialization.';
            resolve(false);
          }
        }, 20000);

        worker.onerror = () => {
          window.clearTimeout(timeout);
          this.initFailed = true;
          this.readyPromise = null;
          this.lastFallbackReason = 'Lc0 WebAssembly worker could not initialize in this browser context.';
          resolve(false);
        };

        worker.onmessage = (event: MessageEvent<string>) => {
          const line = typeof event.data === 'string' ? event.data : String(event.data ?? '');
          if (!uciOk) {
            if (line === 'uciok') {
              worker.postMessage('isready');
            } else if (line === 'readyok') {
              uciOk = true;
              this.lastFallbackReason = null;
              window.clearTimeout(timeout);
              resolve(true);
            }
            return;
          }
          this.handleWorkerLine(line);
        };

        worker.postMessage('uci');
      } catch {
        this.initFailed = true;
        this.readyPromise = null;
        this.lastFallbackReason = 'Unable to launch Lc0 WebAssembly worker.';
        resolve(false);
      }
    });

    return this.readyPromise;
  }

  private buildResult(
    search: ActiveLc0Search,
    bestMoveOverride?: ReturnType<typeof parseBestMoveLine>
  ): EngineAnalysisResult {
    const pvLines = Array.from(search.linesByRank.values()).sort((a, b) => a.rank - b.rank);
    const topLine = pvLines[0];

    let bestMove: EngineAnalysisResult['bestMove'] = null;
    if (bestMoveOverride) {
      const san = uciLineToSan(search.fen, [bestMoveOverride.uci], 1)[0] ?? bestMoveOverride.uci;
      bestMove = {
        from: bestMoveOverride.from,
        to: bestMoveOverride.to,
        san,
        promotion: bestMoveOverride.promotion,
      };
    } else if (topLine && topLine.uci.length >= 4) {
      bestMove = {
        from: topLine.uci.slice(0, 2),
        to: topLine.uci.slice(2, 4),
        san: topLine.san,
        promotion: topLine.uci.length >= 5 ? topLine.uci[4] : undefined,
      };
    }

    return {
      fen: search.fen,
      depth: search.bestDepth || 1,
      nodes: search.searchedNodes,
      evalCp: topLine?.evalCp ?? 0,
      mateIn: topLine?.mateIn,
      bestMove,
      pvLines,
    };
  }

  private startRequest(req: QueuedLc0Request) {
    if (!this.worker) {
      stockfishService.analyzeWithStockfish(req.fen, 10, req.multiPv, req.onUpdate).then(req.resolve);
      return;
    }

    const search: ActiveLc0Search = {
      ...req,
      linesByRank: new Map(),
      bestDepth: 0,
      searchedNodes: 0,
      aborted: false,
      stopSent: false,
    };
    this.activeSearch = search;

    if (this.currentMultiPv !== req.multiPv) {
      this.worker.postMessage(`setoption name MultiPV value ${req.multiPv}`);
      this.currentMultiPv = req.multiPv;
    }
    if (Math.abs(this.currentPolicyTemp - req.policyTemp) > 0.01) {
      this.worker.postMessage(`setoption name PolicyTemperature value ${req.policyTemp.toFixed(3)}`);
      this.currentPolicyTemp = req.policyTemp;
    }
    this.worker.postMessage(`position fen ${req.fen}`);
    this.worker.postMessage(`go nodes ${req.nodes}`);
  }

  private handleWorkerLine(rawLine: string) {
    const search = this.activeSearch;
    if (!search) return;

    if (rawLine.startsWith('info ')) {
      if (search.aborted) return;
      const parsed = parseUciInfoLine(rawLine, search.turn);
      if (!parsed) return;
      if (parsed.multiPv > search.multiPv) return;

      const pvSan = uciLineToSan(search.fen, parsed.uciMoves, 8);
      if (pvSan.length === 0) return;

      search.bestDepth = Math.max(search.bestDepth, parsed.depth);
      search.searchedNodes = Math.max(search.searchedNodes, parsed.nodes);
      search.linesByRank.set(parsed.multiPv, {
        rank: parsed.multiPv,
        san: pvSan[0],
        uci: parsed.uciMoves[0],
        evalCp: parsed.evalCp,
        mateIn: parsed.mateIn,
        pvMoves: pvSan,
      });

      search.onUpdate?.(this.buildResult(search));
      return;
    }

    if (rawLine.startsWith('bestmove ')) {
      const bestMove = parseBestMoveLine(rawLine);
      const finished = this.activeSearch;
      this.activeSearch = null;

      if (finished) {
        finished.resolve(this.buildResult(finished, bestMove));
      }

      if (this.queuedRequest) {
        const next = this.queuedRequest;
        this.queuedRequest = null;
        this.startRequest(next);
      }
    }
  }

  public cancelCurrent() {
    if (this.queuedRequest) {
      const q = this.queuedRequest;
      this.queuedRequest = null;
      q.resolve({
        fen: q.fen,
        depth: 1,
        nodes: 0,
        evalCp: 0,
        bestMove: null,
        pvLines: [],
      });
    }
    if (this.activeSearch && this.worker && !this.activeSearch.stopSent) {
      this.activeSearch.aborted = true;
      this.activeSearch.stopSent = true;
      try {
        this.worker.postMessage('stop');
      } catch {
        // Ignore post errors
      }
    }
  }

  public async analyzeWithLc0(
    fen: string,
    nodes = 8,
    multiPv = 3,
    onUpdate?: (partial: EngineAnalysisResult) => void,
    policyTemp = 1.359,
    fallbackStrength?: { limitStrength?: boolean; uciElo?: number; skillLevel?: number; depth?: number }
  ): Promise<EngineAnalysisResult> {
    const chess = new Chess(fen);
    if (chess.isGameOver() || chess.moves().length === 0) {
      return analyzePosition(fen, 1, multiPv);
    }

    const token = this.nextToken;
    this.nextToken += 1;

    const ready = await this.ensureReady();
    if (!ready || !this.worker) {
      return stockfishService.analyzeWithStockfish(
        fen,
        fallbackStrength?.depth ?? 10,
        multiPv,
        onUpdate,
        fallbackStrength
      );
    }

    const clampedMultiPv = Math.max(1, Math.min(3, multiPv));
    const effectiveNodes = Math.max(nodes, clampedMultiPv);

    return new Promise<EngineAnalysisResult>((resolve) => {
      const req: QueuedLc0Request = {
        token,
        fen,
        turn: chess.turn(),
        nodes: effectiveNodes,
        multiPv: clampedMultiPv,
        policyTemp,
        onUpdate,
        resolve,
      };

      if (this.activeSearch) {
        if (this.queuedRequest) {
          const displaced = this.queuedRequest;
          displaced.resolve({
            fen: displaced.fen,
            depth: 1,
            nodes: 0,
            evalCp: 0,
            bestMove: null,
            pvLines: [],
          });
        }
        this.queuedRequest = req;
        if (!this.activeSearch.stopSent && this.worker) {
          this.activeSearch.aborted = true;
          this.activeSearch.stopSent = true;
          try {
            this.worker.postMessage('stop');
          } catch {
            // Ignore post errors
          }
        }
        return;
      }

      this.startRequest(req);
    });
  }
}

export const lc0Service = new Lc0WorkerService();
