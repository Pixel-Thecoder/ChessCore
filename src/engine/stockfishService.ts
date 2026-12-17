import { Chess } from 'chess.js';
import {
  analyzePosition,
  type EngineAnalysisResult,
  type EngineLine,
} from './chessEngine';
import {
  parseBestMoveLine,
  parseUciInfoLine,
  uciLineToSan,
} from './uciParser';

interface QueuedRequest {
  token: number;
  fen: string;
  turn: 'w' | 'b';
  depth: number;
  multiPv: number;
  limitStrength: boolean;
  uciElo: number;
  skillLevel: number;
  onUpdate?: (partial: EngineAnalysisResult) => void;
  resolve: (result: EngineAnalysisResult) => void;
}

interface ActiveSearch extends QueuedRequest {
  linesByRank: Map<number, EngineLine>;
  bestDepth: number;
  nodes: number;
  aborted: boolean;
  stopSent: boolean;
}

class StockfishWorkerService {
  private worker: Worker | null = null;
  private readyPromise: Promise<boolean> | null = null;
  private currentMultiPv = 0;
  private currentLimitStrength: boolean | null = null;
  private currentUciElo = 3190;
  private currentSkillLevel = 20;
  private activeSearch: ActiveSearch | null = null;
  private queuedRequest: QueuedRequest | null = null;
  private nextToken = 1;
  private initFailed = false;

  private ensureReady(): Promise<boolean> {
    if (this.initFailed || typeof window === 'undefined' || typeof Worker === 'undefined') {
      return Promise.resolve(false);
    }
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = new Promise<boolean>((resolve) => {
      try {
        const base = (import.meta.env?.BASE_URL || './').replace(/\/?$/, '/');
        const workerUrl = new URL(`${base}stockfish/stockfish-19-lite-single.js`, window.location.href).toString();
        const worker = new Worker(workerUrl);
        this.worker = worker;

        let uciOk = false;
        const timeout = window.setTimeout(() => {
          if (!uciOk) {
            this.initFailed = true;
            resolve(false);
          }
        }, 12000);

        worker.onerror = () => {
          window.clearTimeout(timeout);
          this.initFailed = true;
          this.readyPromise = null;
          resolve(false);
        };

        worker.onmessage = (event: MessageEvent<string>) => {
          const line = typeof event.data === 'string' ? event.data : String(event.data ?? '');
          if (!uciOk) {
            if (line === 'uciok') {
              worker.postMessage('isready');
            } else if (line === 'readyok') {
              uciOk = true;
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
        resolve(false);
      }
    });

    return this.readyPromise;
  }

  private buildResult(
    search: ActiveSearch,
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
      depth: search.bestDepth || search.depth,
      nodes: search.nodes,
      evalCp: topLine?.evalCp ?? 0,
      mateIn: topLine?.mateIn,
      bestMove,
      pvLines,
    };
  }

  private startRequest(req: QueuedRequest) {
    if (!this.worker) {
      req.resolve(analyzePosition(req.fen, 2, req.multiPv));
      return;
    }

    const search: ActiveSearch = {
      ...req,
      linesByRank: new Map(),
      bestDepth: 0,
      nodes: 0,
      aborted: false,
      stopSent: false,
    };
    this.activeSearch = search;

    if (this.currentMultiPv !== req.multiPv) {
      this.worker.postMessage(`setoption name MultiPV value ${req.multiPv}`);
      this.currentMultiPv = req.multiPv;
    }
    if (this.currentLimitStrength !== req.limitStrength) {
      this.worker.postMessage(
        `setoption name UCI_LimitStrength value ${req.limitStrength ? 'true' : 'false'}`
      );
      this.currentLimitStrength = req.limitStrength;
    }
    if (req.limitStrength && this.currentUciElo !== req.uciElo) {
      this.worker.postMessage(`setoption name UCI_Elo value ${req.uciElo}`);
      this.currentUciElo = req.uciElo;
    }
    if (this.currentSkillLevel !== req.skillLevel) {
      this.worker.postMessage(`setoption name Skill Level value ${req.skillLevel}`);
      this.currentSkillLevel = req.skillLevel;
    }
    this.worker.postMessage(`position fen ${req.fen}`);
    this.worker.postMessage(`go depth ${req.depth}`);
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
      search.nodes = Math.max(search.nodes, parsed.nodes);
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
        depth: q.depth,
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

  public async analyzeWithStockfish(
    fen: string,
    depth = 10,
    multiPv = 3,
    onUpdate?: (partial: EngineAnalysisResult) => void,
    strength?: { limitStrength?: boolean; uciElo?: number; skillLevel?: number }
  ): Promise<EngineAnalysisResult> {
    const chess = new Chess(fen);
    if (chess.isGameOver() || chess.moves().length === 0) {
      return analyzePosition(fen, 1, multiPv);
    }

    const token = this.nextToken;
    this.nextToken += 1;

    const ready = await this.ensureReady();
    if (!ready || !this.worker) {
      return analyzePosition(fen, 2, multiPv);
    }

    const clampedMultiPv = Math.max(1, Math.min(3, multiPv));
    const limitStrength = Boolean(strength?.limitStrength);
    const uciElo = Math.max(1320, Math.min(3190, Math.round(strength?.uciElo ?? 3190)));
    const skillLevel = Math.max(0, Math.min(20, Math.round(strength?.skillLevel ?? 20)));

    return new Promise<EngineAnalysisResult>((resolve) => {
      const req: QueuedRequest = {
        token,
        fen,
        turn: chess.turn(),
        depth,
        multiPv: clampedMultiPv,
        limitStrength,
        uciElo,
        skillLevel,
        onUpdate,
        resolve,
      };

      if (this.activeSearch) {
        if (this.queuedRequest) {
          const displaced = this.queuedRequest;
          displaced.resolve({
            fen: displaced.fen,
            depth: displaced.depth,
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

export const stockfishService = new StockfishWorkerService();
