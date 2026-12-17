import React, { useEffect, useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  BookmarkPlus,
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  FlipVertical2,
  Play,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  analyzePosition,
  formatEvalLabel,
  type EngineAnalysisResult,
} from '../../engine/chessEngine';
import {
  clampEngineElo,
  ENGINE_ELO_OPTIONS,
  formatEloBadge,
  getBuiltinEloConfig,
  getEloTierLabel,
  getLc0EloConfig,
  getStockfishEloConfig,
  isEngineEloPreset,
  MAX_CUSTOM_ELO,
  MIN_CUSTOM_ELO,
  pickMoveForElo,
} from '../../engine/eloCalibration';
import { isLc0EnvironmentSupported, lc0Service } from '../../engine/lc0Service';
import { stockfishService } from '../../engine/stockfishService';
import { detectOpeningName, type SavedGameRecord } from '../../engine/openingsAndGames';
import type { EngineBackendId, EnginePrefs } from '../../types/desktop';
import { getEvalBarWhitePercent, type PieceChar } from '../../utils/chessPreview';
import { playBoardSound } from '../../utils/sound';
import { ChessPieceSvg } from '../ChessIcons';
import { WorkstationBoard, type LegalTargetHint } from './WorkstationBoard';

export type PlayMode = 'engine' | 'local';
export type TimeControlId = 'untimed' | '3+2' | '5+0' | '10+0';

export interface WorkspaceLoadPayload {
  id: number;
  kind: 'pgn' | 'fen' | 'moves';
  pgn?: string;
  fen?: string;
  moves?: string[];
  label?: string;
  whiteName?: string;
  blackName?: string;
}

interface TimelineSnapshot {
  fen: string;
  san: string | null;
  lastMove: [string, string] | null;
  evalCp: number;
}

interface PlayAnalyzeViewProps {
  enginePrefs: EnginePrefs;
  loadPayload: WorkspaceLoadPayload | null;
  onSaveGame: (game: SavedGameRecord) => void;
  onUpdateEnginePrefs?: (prefs: EnginePrefs) => void;
}

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const TIME_CONTROLS: Record<TimeControlId, { label: string; baseMs: number; incMs: number }> = {
  untimed: { label: 'Untimed', baseMs: 0, incMs: 0 },
  '3+2': { label: '3 + 2', baseMs: 180_000, incMs: 2_000 },
  '5+0': { label: '5 + 0', baseMs: 300_000, incMs: 0 },
  '10+0': { label: '10 + 0', baseMs: 600_000, incMs: 0 },
};

function formatClockMs(ms: number): string {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function findKingSquareInCheck(chess: Chess): string | null {
  if (!chess.inCheck()) return null;
  const turn = chess.turn();
  const board = chess.board();
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (piece && piece.type === 'k' && piece.color === turn) {
        return piece.square;
      }
    }
  }
  return null;
}

export function PlayAnalyzeView({
  enginePrefs,
  loadPayload,
  onSaveGame,
  onUpdateEnginePrefs,
}: PlayAnalyzeViewProps) {
  const [lc0RuntimeFallback, setLc0RuntimeFallback] = useState(false);
  const isLc0Supported = isLc0EnvironmentSupported();
  const isStockfish = enginePrefs.backend === 'stockfish';
  const isLc0 = enginePrefs.backend === 'lc0';
  const lc0FallingBack = isLc0 && (!isLc0Supported || lc0RuntimeFallback);
  const activeEngineLabel = isLc0
    ? lc0FallingBack
      ? 'Stockfish 19 (Fallback)'
      : 'Lc0 v0.34'
    : isStockfish
      ? 'Stockfish 19'
      : 'ChessCore Engine';

  const [playMode, setPlayMode] = useState<PlayMode>('engine');
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [engineElo, setEngineElo] = useState<number>(enginePrefs.elo);
  const [stockfishDepth, setStockfishDepth] = useState<number>(enginePrefs.stockfishDepth);
  const [lc0Nodes, setLc0Nodes] = useState<number>(enginePrefs.lc0Nodes);
  const [builtinDepth, setBuiltinDepth] = useState<1 | 2 | 3>(enginePrefs.builtinDepth);
  const [showCustomPower, setShowCustomPower] = useState<boolean>(
    () => !isEngineEloPreset(enginePrefs.elo)
  );
  const [eloDraft, setEloDraft] = useState<string>(String(enginePrefs.elo));
  const [timeControl, setTimeControl] = useState<TimeControlId>('5+0');
  const [flipped, setFlipped] = useState(false);
  const [muted, setMuted] = useState(false);

  const [snapshots, setSnapshots] = useState<TimelineSnapshot[]>([
    { fen: START_FEN, san: null, lastMove: null, evalCp: 20 },
  ]);
  const [viewPly, setViewPly] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);

  const [whiteMs, setWhiteMs] = useState(TIME_CONTROLS['5+0'].baseMs);
  const [blackMs, setBlackMs] = useState(TIME_CONTROLS['5+0'].baseMs);
  const [flaggedWinner, setFlaggedWinner] = useState<'w' | 'b' | null>(null);

  const [analysis, setAnalysis] = useState<EngineAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const eloSuffix = formatEloBadge(engineElo);
  const [gameLabel, setGameLabel] = useState<{ white: string; black: string }>({
    white: 'You',
    black: `${isLc0 ? 'Lc0' : isStockfish ? 'Stockfish' : 'ChessCore Engine'} (${eloSuffix})`,
  });

  useEffect(() => {
    setEngineElo(enginePrefs.elo);
    setEloDraft(String(enginePrefs.elo));
    setStockfishDepth(enginePrefs.stockfishDepth);
    setLc0Nodes(enginePrefs.lc0Nodes);
    setBuiltinDepth(enginePrefs.builtinDepth);
  }, [enginePrefs.elo, enginePrefs.stockfishDepth, enginePrefs.lc0Nodes, enginePrefs.builtinDepth]);

  useEffect(() => {
    if (playMode !== 'engine') return;
    const baseName = isLc0
      ? lc0FallingBack
        ? 'Stockfish 19'
        : 'Lc0'
      : isStockfish
        ? 'Stockfish'
        : 'ChessCore Engine';
    const engineTitle = `${baseName} (${formatEloBadge(engineElo)})`;
    setGameLabel(
      playerColor === 'w'
        ? { white: 'You', black: engineTitle }
        : { white: engineTitle, black: 'You' }
    );
  }, [playMode, playerColor, engineElo, isLc0, isStockfish, lc0FallingBack]);

  // Apply external PGN / FEN / Repertoire load requests
  useEffect(() => {
    if (!loadPayload) return;

    const nextSnapshots: TimelineSnapshot[] = [];
    const board = new Chess();

    if (loadPayload.kind === 'fen' && loadPayload.fen) {
      try {
        const custom = new Chess(loadPayload.fen);
        nextSnapshots.push({ fen: custom.fen(), san: null, lastMove: null, evalCp: 0 });
        setPlayMode('local');
        setGameLabel({ white: 'Custom Position', black: 'Analysis' });
      } catch {
        return;
      }
    } else if (loadPayload.kind === 'pgn' && loadPayload.pgn) {
      try {
        board.loadPgn(loadPayload.pgn);
        const history = board.history({ verbose: true });
        const replay = new Chess();
        nextSnapshots.push({ fen: replay.fen(), san: null, lastMove: null, evalCp: 20 });
        for (const mv of history) {
          replay.move(mv);
          nextSnapshots.push({
            fen: replay.fen(),
            san: mv.san,
            lastMove: [mv.from, mv.to],
            evalCp: 0,
          });
        }
        setPlayMode('local');
        setGameLabel({
          white: loadPayload.whiteName || 'White',
          black: loadPayload.blackName || 'Black',
        });
      } catch {
        return;
      }
    } else if (loadPayload.kind === 'moves' && loadPayload.moves) {
      nextSnapshots.push({ fen: board.fen(), san: null, lastMove: null, evalCp: 20 });
      for (const san of loadPayload.moves) {
        const mv = board.move(san);
        if (!mv) break;
        nextSnapshots.push({
          fen: board.fen(),
          san: mv.san,
          lastMove: [mv.from, mv.to],
          evalCp: 0,
        });
      }
      setPlayMode('engine');
      setGameLabel({ white: 'Repertoire Study', black: 'ChessCore Engine' });
    }

    if (nextSnapshots.length > 0) {
      setSnapshots(nextSnapshots);
      setViewPly(nextSnapshots.length - 1);
      setSelectedSquare(null);
      setPendingPromotion(null);
      setFlaggedWinner(null);
      const tc = TIME_CONTROLS[timeControl];
      setWhiteMs(tc.baseMs);
      setBlackMs(tc.baseMs);
    }
  }, [loadPayload, timeControl]);

  const latestSnapshot = snapshots[snapshots.length - 1];
  const activeSnapshot = snapshots[viewPly] ?? latestSnapshot;
  const isViewingLive = viewPly === snapshots.length - 1;

  const liveChess = useMemo(() => new Chess(latestSnapshot.fen), [latestSnapshot.fen]);
  const displayChess = useMemo(() => new Chess(activeSnapshot.fen), [activeSnapshot.fen]);

  const sanHistory = useMemo(
    () => snapshots.slice(1).map((s) => s.san ?? '').filter(Boolean),
    [snapshots]
  );

  const openingInfo = useMemo(() => detectOpeningName(sanHistory), [sanHistory]);

  const gameStatus = useMemo(() => {
    if (flaggedWinner) {
      return {
        over: true,
        headline: flaggedWinner === 'w' ? 'White wins on time' : 'Black wins on time',
        detail: 'Clock expired',
      };
    }
    if (liveChess.isCheckmate()) {
      const winner = liveChess.turn() === 'w' ? 'Black' : 'White';
      return {
        over: true,
        headline: `${winner} wins by checkmate`,
        detail: liveChess.turn() === 'w' ? '0-1' : '1-0',
      };
    }
    if (liveChess.isStalemate()) {
      return { over: true, headline: 'Draw by stalemate', detail: '1/2-1/2' };
    }
    if (liveChess.isThreefoldRepetition()) {
      return { over: true, headline: 'Draw by repetition', detail: '1/2-1/2' };
    }
    if (liveChess.isInsufficientMaterial()) {
      return { over: true, headline: 'Draw — insufficient material', detail: '1/2-1/2' };
    }
    if (liveChess.isDraw()) {
      return { over: true, headline: 'Draw', detail: '1/2-1/2' };
    }
    return { over: false, headline: '', detail: '' };
  }, [liveChess, flaggedWinner]);

  // Run engine analysis asynchronously on viewed position (skip while engine is computing its reply)
  useEffect(() => {
    const waitingForEngineReply =
      playMode === 'engine' && isViewingLive && !gameStatus.over && liveChess.turn() !== playerColor;
    if (waitingForEngineReply) {
      setIsAnalyzing(false);
      return;
    }

    let cancelled = false;
    setIsAnalyzing(true);

    const updateSnapshotsEval = (evalValue: number) => {
      setSnapshots((prev) => {
        const target = prev[viewPly];
        if (!target || target.evalCp === evalValue) return prev;
        const copy = [...prev];
        copy[viewPly] = { ...target, evalCp: evalValue };
        return copy;
      });
    };

    const timer = window.setTimeout(async () => {
      if (cancelled) return;

      if (isLc0) {
        const result = await lc0Service.analyzeWithLc0(
          activeSnapshot.fen,
          lc0Nodes,
          enginePrefs.multiPv,
          (partial) => {
            if (cancelled) return;
            setAnalysis(partial);
            updateSnapshotsEval(partial.evalCp);
          },
          1.359,
          { depth: stockfishDepth }
        );
        if (cancelled) return;
        setLc0RuntimeFallback(Boolean(lc0Service.lastFallbackReason));
        setAnalysis(result);
        setIsAnalyzing(false);
        updateSnapshotsEval(result.evalCp);
      } else if (isStockfish) {
        const result = await stockfishService.analyzeWithStockfish(
          activeSnapshot.fen,
          stockfishDepth,
          enginePrefs.multiPv,
          (partial) => {
            if (cancelled) return;
            setAnalysis(partial);
            updateSnapshotsEval(partial.evalCp);
          }
        );
        if (cancelled) return;
        setAnalysis(result);
        setIsAnalyzing(false);
        updateSnapshotsEval(result.evalCp);
      } else {
        const result = analyzePosition(activeSnapshot.fen, builtinDepth, enginePrefs.multiPv);
        if (cancelled) return;
        setAnalysis(result);
        setIsAnalyzing(false);
        updateSnapshotsEval(result.evalCp);
      }
    }, 25);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (isLc0) {
        lc0Service.cancelCurrent();
      } else if (isStockfish) {
        stockfishService.cancelCurrent();
      }
    };
  }, [activeSnapshot.fen, isLc0, isStockfish, lc0Nodes, stockfishDepth, builtinDepth, enginePrefs.multiPv, viewPly, playMode, isViewingLive, gameStatus.over, liveChess, playerColor]);

  // Clock countdown tick (active once at least 1 move is played and game isn't over)
  useEffect(() => {
    if (timeControl === 'untimed' || gameStatus.over || snapshots.length <= 1) return;
    const turn = liveChess.turn();
    const interval = window.setInterval(() => {
      if (turn === 'w') {
        setWhiteMs((prev) => {
          if (prev <= 100) {
            setFlaggedWinner('b');
            playBoardSound('end', muted);
            return 0;
          }
          return prev - 100;
        });
      } else {
        setBlackMs((prev) => {
          if (prev <= 100) {
            setFlaggedWinner('w');
            playBoardSound('end', muted);
            return 0;
          }
          return prev - 100;
        });
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [timeControl, gameStatus.over, snapshots.length, liveChess, muted]);

  const applyMoveOnLiveBoard = (from: Square, to: Square, promotion?: 'q' | 'r' | 'b' | 'n') => {
    const next = new Chess(latestSnapshot.fen);
    const moverColor = next.turn();
    const move = next.move({ from, to, promotion });
    if (!move) return false;

    const inc = TIME_CONTROLS[timeControl].incMs;
    if (inc > 0 && snapshots.length > 1) {
      if (moverColor === 'w') setWhiteMs((v) => v + inc);
      else setBlackMs((v) => v + inc);
    }

    if (next.isGameOver()) {
      playBoardSound('end', muted);
    } else if (next.inCheck()) {
      playBoardSound('check', muted);
    } else if (move.captured) {
      playBoardSound('capture', muted);
    } else {
      playBoardSound('move', muted);
    }

    setSnapshots((prev) => {
      const updated = [
        ...prev,
        {
          fen: next.fen(),
          san: move.san,
          lastMove: [move.from, move.to] as [string, string],
          evalCp: prev[prev.length - 1]?.evalCp ?? 0,
        },
      ];
      setViewPly(updated.length - 1);
      return updated;
    });

    setSelectedSquare(null);
    setPendingPromotion(null);
    return true;
  };

  // Automatic Engine reply in vs Engine mode
  useEffect(() => {
    if (playMode !== 'engine' || gameStatus.over || !isViewingLive) return;
    if (liveChess.turn() === playerColor) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      let chosenMove = null;

      if (isLc0 && !lc0FallingBack) {
        const lc0Cfg = getLc0EloConfig(engineElo, lc0Nodes);
        const sfFallbackCfg = getStockfishEloConfig(engineElo, stockfishDepth);
        const res = await lc0Service.analyzeWithLc0(
          latestSnapshot.fen,
          lc0Cfg.nodes,
          lc0Cfg.multiPv,
          undefined,
          lc0Cfg.policyTemp,
          {
            limitStrength: sfFallbackCfg.limitStrength,
            uciElo: sfFallbackCfg.uciElo,
            skillLevel: sfFallbackCfg.skillLevel,
            depth: sfFallbackCfg.searchDepth,
          }
        );
        const fellBack = Boolean(lc0Service.lastFallbackReason);
        if (fellBack) setLc0RuntimeFallback(true);
        const shouldUseSoftPicker = fellBack ? sfFallbackCfg.useSoftPicker : lc0Cfg.useSoftPicker;
        chosenMove = shouldUseSoftPicker
          ? pickMoveForElo(latestSnapshot.fen, res, engineElo)
          : res.bestMove;
      } else if (isStockfish || lc0FallingBack) {
        const sfCfg = getStockfishEloConfig(engineElo, stockfishDepth);
        const res = await stockfishService.analyzeWithStockfish(
          latestSnapshot.fen,
          sfCfg.searchDepth,
          sfCfg.multiPv,
          undefined,
          {
            limitStrength: sfCfg.limitStrength,
            uciElo: sfCfg.uciElo,
            skillLevel: sfCfg.skillLevel,
          }
        );
        chosenMove = sfCfg.useSoftPicker
          ? pickMoveForElo(latestSnapshot.fen, res, engineElo)
          : res.bestMove;
      } else {
        const liteCfg = getBuiltinEloConfig(engineElo, builtinDepth);
        const res = analyzePosition(latestSnapshot.fen, liteCfg.depth, liteCfg.multiPv);
        chosenMove = liteCfg.useSoftPicker
          ? pickMoveForElo(latestSnapshot.fen, res, engineElo)
          : res.bestMove;
      }

      if (cancelled) return;
      if (chosenMove) {
        applyMoveOnLiveBoard(
          chosenMove.from as Square,
          chosenMove.to as Square,
          chosenMove.promotion as 'q' | 'r' | 'b' | 'n' | undefined
        );
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playMode, playerColor, gameStatus.over, isViewingLive, latestSnapshot.fen, isLc0, lc0FallingBack, isStockfish, engineElo, lc0Nodes, stockfishDepth, builtinDepth]);

  const legalTargets: LegalTargetHint[] = useMemo(() => {
    if (!selectedSquare || !isViewingLive || gameStatus.over) return [];
    const moves = liveChess.moves({ square: selectedSquare as Square, verbose: true });
    return moves.map((m) => ({
      to: m.to,
      isCapture: Boolean(m.captured),
    }));
  }, [selectedSquare, isViewingLive, gameStatus.over, liveChess]);

  const handleSquareClick = (square: string) => {
    if (!isViewingLive) {
      setViewPly(snapshots.length - 1);
      return;
    }
    if (gameStatus.over) return;
    if (playMode === 'engine' && liveChess.turn() !== playerColor) return;

    const sq = square as Square;
    if (selectedSquare) {
      if (selectedSquare === sq) {
        setSelectedSquare(null);
        return;
      }

      const candidateMoves = liveChess
        .moves({ square: selectedSquare as Square, verbose: true })
        .filter((m) => m.to === sq);

      if (candidateMoves.length > 0) {
        const isPromo = candidateMoves.some((m) => Boolean(m.promotion));
        if (isPromo) {
          setPendingPromotion({ from: selectedSquare as Square, to: sq });
          return;
        }
        applyMoveOnLiveBoard(selectedSquare as Square, sq);
        return;
      }
    }

    const piece = liveChess.get(sq);
    if (piece && piece.color === liveChess.turn()) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const handleNewGame = (overrideColor?: 'w' | 'b', overrideMode?: PlayMode) => {
    const nextMode = overrideMode ?? playMode;
    const nextColor = overrideColor ?? playerColor;
    const tc = TIME_CONTROLS[timeControl];

    setSnapshots([{ fen: START_FEN, san: null, lastMove: null, evalCp: 20 }]);
    setViewPly(0);
    setSelectedSquare(null);
    setPendingPromotion(null);
    setFlaggedWinner(null);
    setWhiteMs(tc.baseMs);
    setBlackMs(tc.baseMs);
    setFlipped(nextMode === 'engine' && nextColor === 'b');
    const engineTitle = `${isLc0 ? 'Lc0' : isStockfish ? 'Stockfish' : 'ChessCore Engine'} (${formatEloBadge(engineElo)})`;
    setGameLabel(
      nextMode === 'engine'
        ? nextColor === 'w'
          ? { white: 'You', black: engineTitle }
          : { white: engineTitle, black: 'You' }
        : { white: 'White Player', black: 'Black Player' }
    );
  };

  const handleTakeback = () => {
    if (snapshots.length <= 1) return;
    const stepsBack = playMode === 'engine' && snapshots.length >= 3 && liveChess.turn() === playerColor ? 2 : 1;
    const nextList = snapshots.slice(0, Math.max(1, snapshots.length - stepsBack));
    setSnapshots(nextList);
    setViewPly(nextList.length - 1);
    setSelectedSquare(null);
    setPendingPromotion(null);
    setFlaggedWinner(null);
  };

  const buildCurrentPgn = (): { pgn: string; result: '1-0' | '0-1' | '1/2-1/2' | '*' } => {
    const replay = new Chess(snapshots[0].fen);
    if (snapshots[0].fen !== START_FEN) {
      replay.setHeader('FEN', snapshots[0].fen);
      replay.setHeader('SetUp', '1');
    }
    let result: '1-0' | '0-1' | '1/2-1/2' | '*' = '*';
    if (flaggedWinner === 'w') result = '1-0';
    else if (flaggedWinner === 'b') result = '0-1';
    else if (liveChess.isCheckmate()) result = liveChess.turn() === 'w' ? '0-1' : '1-0';
    else if (liveChess.isDraw()) result = '1/2-1/2';

    replay.setHeader('Event', 'ChessCore Desktop Session');
    replay.setHeader('White', gameLabel.white);
    replay.setHeader('Black', gameLabel.black);
    replay.setHeader('ECO', openingInfo.eco);
    replay.setHeader('Result', result);

    for (const san of sanHistory) {
      replay.move(san);
    }
    return { pgn: replay.pgn(), result };
  };

  const handleExportPgn = () => {
    const { pgn } = buildCurrentPgn();
    const blob = new Blob([pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chesscore-${openingInfo.eco.toLowerCase()}.pgn`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveToLibrary = () => {
    const { pgn, result } = buildCurrentPgn();
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
    onSaveGame({
      id: `game-${Date.now()}`,
      white: gameLabel.white,
      black: gameLabel.black,
      event: 'ChessCore Local Session',
      date: today,
      eco: openingInfo.eco,
      result,
      pgn,
    });
    setSavedNotice('Saved to Database');
    window.setTimeout(() => setSavedNotice(null), 2200);
  };

  const evalCp = analysis?.evalCp ?? activeSnapshot.evalCp;
  const evalLabel = analysis ? formatEvalLabel(analysis.evalCp, analysis.mateIn) : formatEvalLabel(evalCp);
  const whitePct = getEvalBarWhitePercent(evalCp, analysis?.mateIn);
  const inCheckSq = findKingSquareInCheck(displayChess);

  const movePairs: Array<{ number: number; white?: { san: string; ply: number }; black?: { san: string; ply: number } }> = [];
  for (let i = 1; i < snapshots.length; i += 2) {
    movePairs.push({
      number: Math.floor((i - 1) / 2) + 1,
      white: { san: snapshots[i].san ?? '', ply: i },
      black: snapshots[i + 1] ? { san: snapshots[i + 1].san ?? '', ply: i + 1 } : undefined,
    });
  }

  // Eval timeline SVG path
  const graphPoints = snapshots.map((snap, idx) => {
    const x = snapshots.length <= 1 ? 0 : (idx / (snapshots.length - 1)) * 280;
    const clamped = Math.max(-500, Math.min(500, snap.evalCp));
    const y = 36 - (clamped / 500) * 30;
    return { x, y, ply: idx };
  });
  const graphLine = graphPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const graphArea = `${graphLine} L ${graphPoints[graphPoints.length - 1].x.toFixed(1)} 36 L 0 36 Z`;

  const topIsWhite = flipped;
  const topClockMs = topIsWhite ? whiteMs : blackMs;
  const bottomClockMs = topIsWhite ? blackMs : whiteMs;
  const topName = topIsWhite ? gameLabel.white : gameLabel.black;
  const bottomName = topIsWhite ? gameLabel.black : gameLabel.white;
  const topActive = !gameStatus.over && liveChess.turn() === (topIsWhite ? 'w' : 'b');
  const bottomActive = !gameStatus.over && liveChess.turn() === (topIsWhite ? 'b' : 'w');

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-5 sm:px-6">
      {/* Top Workstation Controls Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#F4F4F4]/10 bg-[#101214] p-0.5">
            <button
              type="button"
              onClick={() => {
                setPlayMode('engine');
                handleNewGame(playerColor, 'engine');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                playMode === 'engine' ? 'bg-[#70B58B] font-semibold text-[#101214]' : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
              }`}
            >
              vs Engine
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayMode('local');
                handleNewGame(playerColor, 'local');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                playMode === 'local' ? 'bg-[#70B58B] font-semibold text-[#101214]' : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
              }`}
            >
              Local 2P
            </button>
          </div>

          {playMode === 'engine' && (
            <div className="inline-flex rounded-lg border border-[#F4F4F4]/10 bg-[#101214] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setPlayerColor('w');
                  handleNewGame('w', 'engine');
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  playerColor === 'w' ? 'bg-[#20242A] text-[#F4F4F4]' : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
                }`}
              >
                White
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlayerColor('b');
                  handleNewGame('b', 'engine');
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  playerColor === 'b' ? 'bg-[#20242A] text-[#F4F4F4]' : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
                }`}
              >
                Black
              </button>
            </div>
          )}

          {onUpdateEnginePrefs && (
            <label className="flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/10 bg-[#101214] px-2.5 py-1.5 text-xs text-[#A0A6AF]">
              <span>Engine</span>
              <select
                aria-label="Active chess engine"
                value={enginePrefs.backend}
                onChange={(e) =>
                  onUpdateEnginePrefs({
                    ...enginePrefs,
                    backend: e.target.value as EngineBackendId,
                  })
                }
                className="bg-transparent font-mono font-semibold text-[#F4F4F4] focus:outline-none"
              >
                <option value="stockfish" className="bg-[#181B20]">Stockfish 19</option>
                <option value="lc0" className="bg-[#181B20]">Lc0 v0.34</option>
                <option value="builtin" className="bg-[#181B20]">Lite</option>
              </select>
            </label>
          )}

          {playMode === 'engine' && (
            <label className="flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/10 bg-[#101214] px-2.5 py-1.5 text-xs text-[#A0A6AF]">
              <span>Elo</span>
              <select
                aria-label="Engine Elo rating"
                value={isEngineEloPreset(engineElo) ? String(engineElo) : 'custom'}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setShowCustomPower(true);
                    return;
                  }
                  const nextElo = clampEngineElo(e.target.value);
                  setEngineElo(nextElo);
                  onUpdateEnginePrefs?.({ ...enginePrefs, elo: nextElo });
                }}
                className="bg-transparent font-mono font-semibold text-[#70B58B] focus:outline-none"
              >
                {ENGINE_ELO_OPTIONS.map((opt) => (
                  <option key={opt.elo} value={String(opt.elo)} className="bg-[#181B20] text-[#F4F4F4]">
                    {opt.label}
                  </option>
                ))}
                <option value="custom" className="bg-[#181B20] text-[#70B58B]">
                  {isEngineEloPreset(engineElo)
                    ? 'Custom Power…'
                    : `Custom (${engineElo} · ${getEloTierLabel(engineElo)})`}
                </option>
              </select>
            </label>
          )}

          <label className="flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/10 bg-[#101214] px-2.5 py-1.5 text-xs text-[#A0A6AF]">
            <span>{isLc0 && !lc0FallingBack ? 'Nodes' : 'Depth'}</span>
            {isLc0 && !lc0FallingBack ? (
              <select
                aria-label="Lc0 search nodes"
                value={lc0Nodes}
                onChange={(e) => {
                  const nextNodes = Math.max(1, Math.min(64, Number(e.target.value) || 8));
                  setLc0Nodes(nextNodes);
                  onUpdateEnginePrefs?.({ ...enginePrefs, lc0Nodes: nextNodes });
                }}
                className="bg-transparent font-mono font-semibold text-[#F4F4F4] focus:outline-none"
              >
                <option value={4} className="bg-[#181B20]">4 (Fast)</option>
                <option value={8} className="bg-[#181B20]">8 (Balanced)</option>
                <option value={16} className="bg-[#181B20]">16 (Deep)</option>
                <option value={32} className="bg-[#181B20]">32 (Master)</option>
                {![4, 8, 16, 32].includes(lc0Nodes) && (
                  <option value={lc0Nodes} className="bg-[#181B20]">
                    {lc0Nodes} (Custom)
                  </option>
                )}
              </select>
            ) : isStockfish || lc0FallingBack ? (
              <select
                aria-label="Stockfish search depth"
                value={stockfishDepth}
                onChange={(e) => {
                  const nextDepth = Math.max(1, Math.min(22, Number(e.target.value) || 10));
                  setStockfishDepth(nextDepth);
                  onUpdateEnginePrefs?.({ ...enginePrefs, stockfishDepth: nextDepth });
                }}
                className="bg-transparent font-mono font-semibold text-[#F4F4F4] focus:outline-none"
              >
                <option value={6} className="bg-[#181B20]">6 (Fast)</option>
                <option value={10} className="bg-[#181B20]">10 (Balanced)</option>
                <option value={14} className="bg-[#181B20]">14 (Deep)</option>
                <option value={18} className="bg-[#181B20]">18 (Master)</option>
                {![6, 10, 14, 18].includes(stockfishDepth) && (
                  <option value={stockfishDepth} className="bg-[#181B20]">
                    {stockfishDepth} (Custom)
                  </option>
                )}
              </select>
            ) : (
              <select
                aria-label="Engine search depth"
                value={builtinDepth}
                onChange={(e) => {
                  const nextDepth = Number(e.target.value) as 1 | 2 | 3;
                  setBuiltinDepth(nextDepth);
                  onUpdateEnginePrefs?.({ ...enginePrefs, builtinDepth: nextDepth });
                }}
                className="bg-transparent font-mono font-semibold text-[#F4F4F4] focus:outline-none"
              >
                <option value={1} className="bg-[#181B20]">1 (Fast)</option>
                <option value={2} className="bg-[#181B20]">2 (Balanced)</option>
                <option value={3} className="bg-[#181B20]">3 (Deep)</option>
              </select>
            )}
          </label>

          <button
            type="button"
            aria-expanded={showCustomPower}
            onClick={() => setShowCustomPower((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showCustomPower
                ? 'border-[#70B58B] bg-[#70B58B]/15 text-[#70B58B]'
                : 'border-[#F4F4F4]/10 bg-[#101214] text-[#A0A6AF] hover:border-[#F4F4F4]/25 hover:text-[#F4F4F4]'
            }`}
          >
            Custom Power
          </button>

          <label className="flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/10 bg-[#101214] px-2.5 py-1.5 text-xs text-[#A0A6AF]">
            <span>Clock</span>
            <select
              aria-label="Time control"
              value={timeControl}
              onChange={(e) => {
                const nextTc = e.target.value as TimeControlId;
                setTimeControl(nextTc);
                setWhiteMs(TIME_CONTROLS[nextTc].baseMs);
                setBlackMs(TIME_CONTROLS[nextTc].baseMs);
                setFlaggedWinner(null);
              }}
              className="bg-transparent font-mono font-semibold text-[#F4F4F4] focus:outline-none"
            >
              {Object.entries(TIME_CONTROLS).map(([id, cfg]) => (
                <option key={id} value={id} className="bg-[#181B20]">
                  {cfg.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleNewGame()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#70B58B]" />
            <span>New Game</span>
          </button>
          <button
            type="button"
            onClick={handleTakeback}
            disabled={snapshots.length <= 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label="Flip board"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25"
          >
            <FlipVertical2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Flip</span>
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute board sounds' : 'Mute board sounds'}
            className="inline-flex items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] p-1.5 text-[#A0A6AF] transition-colors hover:text-[#F4F4F4]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#70B58B]" />}
          </button>
          <button
            type="button"
            onClick={handleSaveToLibrary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#70B58B]/50"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-[#82A9D6]" />
            <span>{savedNotice ?? 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPgn}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PGN</span>
          </button>
        </div>
      </div>

      {/* Custom Power Drawer */}
      {showCustomPower && (
        <div className="mb-4 rounded-xl border border-[#70B58B]/30 bg-[#181B20] px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-[240px] flex-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="custom-elo-slider" className="font-semibold text-[#F4F4F4]">
                  Custom Opponent Elo
                </label>
                <span className="font-mono text-[#70B58B]">
                  {formatEloBadge(engineElo)} · {getEloTierLabel(engineElo)}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id="custom-elo-slider"
                  type="range"
                  min={MIN_CUSTOM_ELO}
                  max={MAX_CUSTOM_ELO}
                  step={25}
                  value={engineElo}
                  onChange={(e) => {
                    const nextElo = clampEngineElo(e.target.value);
                    setEngineElo(nextElo);
                    setEloDraft(String(nextElo));
                    onUpdateEnginePrefs?.({ ...enginePrefs, elo: nextElo });
                  }}
                  className="h-1.5 flex-1 cursor-pointer accent-[#70B58B]"
                />
                <input
                  type="number"
                  aria-label="Custom opponent Elo value"
                  min={MIN_CUSTOM_ELO}
                  max={MAX_CUSTOM_ELO}
                  step={25}
                  value={eloDraft}
                  onChange={(e) => {
                    const nextStr = e.target.value;
                    setEloDraft(nextStr);
                    const raw = Number(nextStr);
                    if (Number.isFinite(raw) && raw >= MIN_CUSTOM_ELO && raw <= MAX_CUSTOM_ELO) {
                      const nextElo = clampEngineElo(raw);
                      setEngineElo(nextElo);
                      onUpdateEnginePrefs?.({ ...enginePrefs, elo: nextElo });
                    }
                  }}
                  onBlur={() => {
                    const nextElo = clampEngineElo(eloDraft, engineElo);
                    setEngineElo(nextElo);
                    setEloDraft(String(nextElo));
                    onUpdateEnginePrefs?.({ ...enginePrefs, elo: nextElo });
                  }}
                  className="w-20 rounded-md border border-[#F4F4F4]/15 bg-[#101214] px-2 py-1 text-center font-mono text-xs text-[#F4F4F4] focus:border-[#70B58B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setEngineElo(MAX_CUSTOM_ELO);
                    setEloDraft(String(MAX_CUSTOM_ELO));
                    onUpdateEnginePrefs?.({ ...enginePrefs, elo: MAX_CUSTOM_ELO });
                  }}
                  className="rounded-md border border-[#F4F4F4]/15 bg-[#20242A] px-2.5 py-1 font-mono text-xs text-[#F4F4F4] hover:border-[#70B58B]"
                >
                  Max
                </button>
              </div>
            </div>

            {isLc0 && !lc0FallingBack ? (
              <div className="min-w-[220px] flex-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="custom-nodes-slider" className="font-semibold text-[#F4F4F4]">
                    Custom Lc0 Search Nodes
                  </label>
                  <span className="font-mono text-[#82A9D6]">{lc0Nodes} nodes</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    id="custom-nodes-slider"
                    type="range"
                    min={1}
                    max={64}
                    step={1}
                    value={lc0Nodes}
                    onChange={(e) => {
                      const nextNodes = Math.max(1, Math.min(64, Number(e.target.value) || 8));
                      setLc0Nodes(nextNodes);
                      onUpdateEnginePrefs?.({ ...enginePrefs, lc0Nodes: nextNodes });
                    }}
                    className="h-1.5 flex-1 cursor-pointer accent-[#82A9D6]"
                  />
                  <input
                    type="number"
                    aria-label="Custom Lc0 search nodes value"
                    min={1}
                    max={64}
                    value={lc0Nodes}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      if (!Number.isFinite(raw)) return;
                      const nextNodes = Math.max(1, Math.min(64, Math.round(raw)));
                      setLc0Nodes(nextNodes);
                      onUpdateEnginePrefs?.({ ...enginePrefs, lc0Nodes: nextNodes });
                    }}
                    className="w-16 rounded-md border border-[#F4F4F4]/15 bg-[#101214] px-2 py-1 text-center font-mono text-xs text-[#F4F4F4] focus:border-[#82A9D6] focus:outline-none"
                  />
                </div>
              </div>
            ) : isStockfish || lc0FallingBack ? (
              <div className="min-w-[220px] flex-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label htmlFor="custom-depth-slider" className="font-semibold text-[#F4F4F4]">
                    Custom Stockfish Search Depth
                  </label>
                  <span className="font-mono text-[#82A9D6]">d{stockfishDepth}</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    id="custom-depth-slider"
                    type="range"
                    min={1}
                    max={22}
                    step={1}
                    value={stockfishDepth}
                    onChange={(e) => {
                      const nextDepth = Math.max(1, Math.min(22, Number(e.target.value) || 10));
                      setStockfishDepth(nextDepth);
                      onUpdateEnginePrefs?.({ ...enginePrefs, stockfishDepth: nextDepth });
                    }}
                    className="h-1.5 flex-1 cursor-pointer accent-[#82A9D6]"
                  />
                  <input
                    type="number"
                    aria-label="Custom Stockfish search depth value"
                    min={1}
                    max={22}
                    value={stockfishDepth}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      if (!Number.isFinite(raw)) return;
                      const nextDepth = Math.max(1, Math.min(22, Math.round(raw)));
                      setStockfishDepth(nextDepth);
                      onUpdateEnginePrefs?.({ ...enginePrefs, stockfishDepth: nextDepth });
                    }}
                    className="w-16 rounded-md border border-[#F4F4F4]/15 bg-[#101214] px-2 py-1 text-center font-mono text-xs text-[#F4F4F4] focus:border-[#82A9D6] focus:outline-none"
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Main 2-column Workstation Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Board + Clocks + Game Status */}
        <div className="lg:col-span-7">
          <div className="mx-auto w-full max-w-[620px]">
            {/* Top Opponent Strip */}
            <div className="mb-2 flex items-center justify-between rounded-lg border border-[#F4F4F4]/10 bg-[#181B20] px-3.5 py-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    topIsWhite ? 'bg-[#F4F4F4]' : 'border border-[#A0A6AF] bg-[#101214]'
                  }`}
                />
                <span className="text-sm font-medium text-[#F4F4F4]">{topName}</span>
                {topActive && (
                  <span className="font-mono text-[11px] font-medium text-[#70B58B]">
                    {playMode === 'engine' && liveChess.turn() !== playerColor ? 'Thinking…' : 'To move'}
                  </span>
                )}
              </div>
              {timeControl !== 'untimed' && (
                <span
                  className={`rounded-md px-2.5 py-1 font-mono text-sm font-semibold tabular-nums ${
                    topActive ? 'bg-[#70B58B] text-[#101214]' : 'bg-[#101214] text-[#A0A6AF]'
                  }`}
                >
                  {formatClockMs(topClockMs)}
                </span>
              )}
            </div>

            {/* Interactive Board + Promotion Modal */}
            <div className="relative w-full">
              <WorkstationBoard
                fen={activeSnapshot.fen}
                flipped={flipped}
                selectedSquare={selectedSquare}
                lastMove={activeSnapshot.lastMove}
                inCheckSquare={inCheckSq}
                legalTargets={legalTargets}
                onSquareClick={handleSquareClick}
                showEvalBar
                evalBarWhitePercent={whitePct}
                evalLabel={evalLabel}
              />

              {pendingPromotion && (
                <div className="absolute inset-0 z-20 flex items-center justify-center rounded-lg bg-[#101214]/75 backdrop-blur-xs">
                  <div className="rounded-xl border border-[#F4F4F4]/20 bg-[#181B20] p-4 shadow-2xl">
                    <p className="mb-3 text-center text-xs font-semibold tracking-wider text-[#A0A6AF] uppercase">
                      Choose Promotion Piece
                    </p>
                    <div className="flex items-center gap-2.5">
                      {(['q', 'r', 'b', 'n'] as const).map((promo) => {
                        const pieceChar = (liveChess.turn() === 'w' ? promo.toUpperCase() : promo) as PieceChar;
                        return (
                          <button
                            key={promo}
                            type="button"
                            aria-label={`Promote to ${promo}`}
                            onClick={() =>
                              applyMoveOnLiveBoard(pendingPromotion.from, pendingPromotion.to, promo)
                            }
                            className="flex h-14 w-14 items-center justify-center rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] transition-colors hover:border-[#70B58B]"
                          >
                            <ChessPieceSvg piece={pieceChar} className="h-10 w-10" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Player Strip */}
            <div className="mt-2 flex items-center justify-between rounded-lg border border-[#F4F4F4]/10 bg-[#181B20] px-3.5 py-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    topIsWhite ? 'border border-[#A0A6AF] bg-[#101214]' : 'bg-[#F4F4F4]'
                  }`}
                />
                <span className="text-sm font-medium text-[#F4F4F4]">{bottomName}</span>
                {bottomActive && (
                  <span className="font-mono text-[11px] font-medium text-[#70B58B]">
                    {playMode === 'engine' && liveChess.turn() !== playerColor ? 'Thinking…' : 'To move'}
                  </span>
                )}
              </div>
              {timeControl !== 'untimed' && (
                <span
                  className={`rounded-md px-2.5 py-1 font-mono text-sm font-semibold tabular-nums ${
                    bottomActive ? 'bg-[#70B58B] text-[#101214]' : 'bg-[#101214] text-[#A0A6AF]'
                  }`}
                >
                  {formatClockMs(bottomClockMs)}
                </span>
              )}
            </div>

            {gameStatus.over && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#70B58B]/40 bg-[#20242A] px-4 py-3">
                <div>
                  <p className="font-display text-sm font-semibold text-[#F4F4F4]">{gameStatus.headline}</p>
                  <p className="font-mono text-xs text-[#A0A6AF]">{gameStatus.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNewGame()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] transition-colors hover:bg-[#82C49B]"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Play Again</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Engine MultiPV + Move List + Eval Timeline */}
        <div className="space-y-4 lg:col-span-5">
          {/* Live Engine Analysis Panel */}
          <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#F4F4F4]/8 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#70B58B]" />
                <span className="text-sm font-semibold text-[#F4F4F4]">
                  {activeEngineLabel}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-[#A0A6AF]">
                  d{analysis?.depth ?? (isLc0 && !lc0FallingBack ? 1 : isStockfish || lc0FallingBack ? stockfishDepth : builtinDepth)} ·{' '}
                  {(analysis?.nodes ?? 0).toLocaleString()} nodes
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 font-semibold ${
                    evalCp >= 0 ? 'bg-[#70B58B]/18 text-[#70B58B]' : 'bg-[#82A9D6]/18 text-[#82A9D6]'
                  }`}
                >
                  {isAnalyzing ? '…' : evalLabel}
                </span>
              </div>
            </div>
            {lc0FallingBack && (
              <p className="mt-2 rounded-md border border-[#F4F4F4]/8 bg-[#101214] px-2.5 py-1.5 text-[11px] text-[#A0A6AF]">
                Lc0 requires SharedArrayBuffer (enabled in ChessCore Desktop or cross-origin isolated tabs). Analyzing with Stockfish 19 instead.
              </p>
            )}

            <div className="mt-3 space-y-2">
              {(analysis?.pvLines ?? []).length === 0 ? (
                <p className="font-mono text-xs text-[#A0A6AF]">
                  {gameStatus.over ? 'Position finished — no legal moves.' : 'Evaluating position…'}
                </p>
              ) : (
                analysis?.pvLines.map((line) => (
                  <button
                    key={line.rank}
                    type="button"
                    onClick={() => {
                      if (!isViewingLive || gameStatus.over) return;
                      const from = line.uci.slice(0, 2) as Square;
                      const to = line.uci.slice(2, 4) as Square;
                      const promo = line.uci.slice(4, 5) as 'q' | 'r' | 'b' | 'n' | undefined;
                      applyMoveOnLiveBoard(from, to, promo || undefined);
                    }}
                    className="flex w-full items-baseline gap-2.5 rounded-lg border border-[#F4F4F4]/8 bg-[#20242A] px-3 py-2 text-left transition-colors hover:border-[#70B58B]/40"
                    title="Click to play principal variation move"
                  >
                    <span className="w-12 shrink-0 font-mono text-xs font-semibold text-[#70B58B] tabular-nums">
                      {formatEvalLabel(line.evalCp, line.mateIn)}
                    </span>
                    <span className="truncate font-mono text-xs text-[#F4F4F4]">
                      {line.pvMoves.join(' ')}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Opening & Move Notation Panel */}
          <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#F4F4F4]/8 pb-3">
              <div className="min-w-0">
                <span className="font-mono text-[11px] font-semibold text-[#82A9D6]">
                  {openingInfo.eco}
                </span>
                <p className="truncate text-sm font-semibold text-[#F4F4F4]">{openingInfo.name}</p>
              </div>
              <span className="shrink-0 font-mono text-xs text-[#A0A6AF] tabular-nums">
                Ply {viewPly}/{snapshots.length - 1}
              </span>
            </div>

            <div className="mt-3 h-52 overflow-y-auto rounded-lg border border-[#F4F4F4]/8 bg-[#101214] p-2">
              {movePairs.length === 0 ? (
                <p className="px-2 py-3 text-xs text-[#A0A6AF]">
                  Make a move on the chessboard or load a game from Database or Repertoire.
                </p>
              ) : (
                <div className="grid grid-cols-[2.25rem_1fr_1fr] gap-y-1 font-mono text-xs tabular-nums">
                  {movePairs.map((pair) => (
                    <React.Fragment key={pair.number}>
                      <span className="px-1.5 py-1 text-[#A0A6AF]">{pair.number}.</span>
                      {pair.white ? (
                        <button
                          type="button"
                          onClick={() => setViewPly(pair.white!.ply)}
                          className={`rounded px-2 py-1 text-left transition-colors ${
                            viewPly === pair.white.ply
                              ? 'bg-[#70B58B] font-semibold text-[#101214]'
                              : 'text-[#F4F4F4] hover:bg-[#20242A]'
                          }`}
                        >
                          {pair.white.san}
                        </button>
                      ) : (
                        <span />
                      )}
                      {pair.black ? (
                        <button
                          type="button"
                          onClick={() => setViewPly(pair.black!.ply)}
                          className={`rounded px-2 py-1 text-left transition-colors ${
                            viewPly === pair.black.ply
                              ? 'bg-[#70B58B] font-semibold text-[#101214]'
                              : 'text-[#F4F4F4] hover:bg-[#20242A]'
                          }`}
                        >
                          {pair.black.san}
                        </button>
                      ) : (
                        <span />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            {/* Ply Navigation Buttons */}
            <div className="mt-3 grid grid-cols-4 gap-2">
              <button
                type="button"
                aria-label="Jump to start"
                onClick={() => setViewPly(0)}
                disabled={viewPly === 0}
                className="flex items-center justify-center rounded-lg border border-[#F4F4F4]/10 bg-[#20242A] py-2 text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25 disabled:opacity-40"
              >
                <ChevronFirst className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Previous move"
                onClick={() => setViewPly((p) => Math.max(0, p - 1))}
                disabled={viewPly === 0}
                className="flex items-center justify-center rounded-lg border border-[#F4F4F4]/10 bg-[#20242A] py-2 text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next move"
                onClick={() => setViewPly((p) => Math.min(snapshots.length - 1, p + 1))}
                disabled={viewPly >= snapshots.length - 1}
                className="flex items-center justify-center rounded-lg border border-[#F4F4F4]/10 bg-[#20242A] py-2 text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Jump to latest move"
                onClick={() => setViewPly(snapshots.length - 1)}
                disabled={viewPly >= snapshots.length - 1}
                className="flex items-center justify-center rounded-lg border border-[#F4F4F4]/10 bg-[#20242A] py-2 text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/25 disabled:opacity-40"
              >
                <ChevronLast className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Evaluation Graph */}
          <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#A0A6AF]">Evaluation Timeline</span>
              <span className="font-mono text-[#F4F4F4] tabular-nums">{evalLabel}</span>
            </div>
            <svg viewBox="0 0 280 72" className="h-20 w-full overflow-visible rounded-lg bg-[#101214] p-1">
              <line x1="0" y1="36" x2="280" y2="36" stroke="#F4F4F4" strokeOpacity="0.16" strokeDasharray="3 3" />
              <path d={graphArea} fill="#70B58B" fillOpacity="0.2" />
              <path d={graphLine} fill="none" stroke="#70B58B" strokeWidth="2" strokeLinejoin="round" />
              {graphPoints[viewPly] && (
                <circle
                  cx={graphPoints[viewPly].x}
                  cy={graphPoints[viewPly].y}
                  r="4"
                  fill="#F4F4F4"
                  stroke="#70B58B"
                  strokeWidth="2"
                />
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
