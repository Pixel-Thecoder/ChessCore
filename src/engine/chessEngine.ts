import { Chess, type Move, type PieceSymbol } from 'chess.js';

export interface EngineLine {
  rank: number;
  san: string;
  uci: string;
  evalCp: number;
  mateIn?: number;
  pvMoves: string[];
}

export interface EngineAnalysisResult {
  fen: string;
  depth: number;
  nodes: number;
  evalCp: number;
  mateIn?: number;
  bestMove: {
    from: string;
    to: string;
    san: string;
    promotion?: string;
  } | null;
  pvLines: EngineLine[];
}

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const PAWN_PST = [
  0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
  5,  5, 10, 27, 27, 10,  5,  5,
  0,  0,  0, 24, 24,  0,  0,  0,
  5, -5,-10,  0,  0,-10, -5,  5,
  5, 10, 10,-22,-22, 10, 10,  5,
  0,  0,  0,  0,  0,  0,  0,  0,
];

const KNIGHT_PST = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50,
];

const BISHOP_PST = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  8, 12, 12,  8,  0,-10,
  -10,  6,  6, 12, 12,  6,  6,-10,
  -10,  0, 12, 12, 12, 12,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  6,  0,  0,  0,  0,  6,-10,
  -20,-10,-10,-10,-10,-10,-10,-20,
];

const ROOK_PST = [
  0,  0,  0,  0,  0,  0,  0,  0,
  5, 12, 12, 12, 12, 12, 12,  5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
 -5,  0,  0,  0,  0,  0,  0, -5,
  0,  0,  0,  6,  6,  0,  0,  0,
];

const QUEEN_PST = [
 -20,-10,-10, -5, -5,-10,-10,-20,
 -10,  0,  0,  0,  0,  0,  0,-10,
 -10,  0,  5,  5,  5,  5,  0,-10,
  -5,  0,  5,  5,  5,  5,  0, -5,
   0,  0,  5,  5,  5,  5,  0, -5,
 -10,  5,  5,  5,  5,  5,  0,-10,
 -10,  0,  5,  0,  0,  0,  0,-10,
 -20,-10,-10, -5, -5,-10,-10,-20,
];

const KING_PST = [
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -30,-40,-40,-50,-50,-40,-40,-30,
 -20,-30,-30,-40,-40,-30,-30,-20,
 -10,-20,-20,-20,-20,-20,-20,-10,
  20, 20,  0,  0,  0,  0, 20, 20,
  20, 30, 10,  0,  0, 10, 30, 20,
];

function getPstBonus(type: PieceSymbol, row: number, col: number, color: 'w' | 'b'): number {
  const idx = color === 'w' ? row * 8 + col : (7 - row) * 8 + col;
  switch (type) {
    case 'p':
      return PAWN_PST[idx];
    case 'n':
      return KNIGHT_PST[idx];
    case 'b':
      return BISHOP_PST[idx];
    case 'r':
      return ROOK_PST[idx];
    case 'q':
      return QUEEN_PST[idx];
    case 'k':
      return KING_PST[idx];
  }
}

export function evaluateStaticWhiteCp(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -90000 : 90000;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
    return 0;
  }

  const board = chess.board();
  let score = 0;

  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (!piece) continue;
      const val = PIECE_VALUES[piece.type] + getPstBonus(piece.type, r, c, piece.color);
      score += piece.color === 'w' ? val : -val;
    }
  }

  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const scoreMove = (m: Move) => {
      let s = 0;
      if (m.captured) {
        s += 10 * PIECE_VALUES[m.captured] - PIECE_VALUES[m.piece];
      }
      if (m.promotion) {
        s += PIECE_VALUES[m.promotion as PieceSymbol];
      }
      if (m.san.includes('+')) s += 45;
      if (m.san.includes('#')) s += 50000;
      return s;
    };
    return scoreMove(b) - scoreMove(a);
  });
}

const MATE_THRESHOLD = 80000;

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  plyFromRoot: number,
  stats: { nodes: number }
): { score: number; pv: string[] } {
  stats.nodes += 1;

  if (chess.isCheckmate()) {
    return { score: -(90000 - plyFromRoot), pv: [] };
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
    return { score: 0, pv: [] };
  }
  if (depth <= 0) {
    const whiteCp = evaluateStaticWhiteCp(chess);
    return { score: chess.turn() === 'w' ? whiteCp : -whiteCp, pv: [] };
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  let bestScore = -Infinity;
  let bestPv: string[] = [];

  for (const move of moves) {
    chess.move(move);
    const child = negamax(chess, depth - 1, -beta, -alpha, plyFromRoot + 1, stats);
    chess.undo();

    const score = -child.score;
    if (score > bestScore) {
      bestScore = score;
      bestPv = [move.san, ...child.pv];
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta) {
      break;
    }
  }

  return { score: bestScore, pv: bestPv };
}

function scoreToWhiteCpAndMate(scoreFromSideToMove: number, turn: 'w' | 'b'): { evalCp: number; mateIn?: number } {
  const whiteScore = turn === 'w' ? scoreFromSideToMove : -scoreFromSideToMove;
  if (Math.abs(whiteScore) >= MATE_THRESHOLD) {
    const plies = Math.max(1, 90000 - Math.abs(whiteScore));
    const mateMoves = Math.ceil(plies / 2);
    return {
      evalCp: whiteScore > 0 ? 9900 : -9900,
      mateIn: whiteScore > 0 ? mateMoves : -mateMoves,
    };
  }
  return { evalCp: Math.round(whiteScore) };
}

export function formatEvalLabel(evalCp: number, mateIn?: number): string {
  if (typeof mateIn === 'number' && mateIn !== 0) {
    return mateIn > 0 ? `#${mateIn}` : `-#${Math.abs(mateIn)}`;
  }
  const pawns = evalCp / 100;
  const sign = pawns > 0 ? '+' : '';
  return `${sign}${pawns.toFixed(2)}`;
}

export function analyzePosition(fen: string, depth = 2, multiPv = 3): EngineAnalysisResult {
  const chess = new Chess(fen);
  const turn = chess.turn();
  const legalMoves = orderMoves(chess.moves({ verbose: true }));

  if (legalMoves.length === 0) {
    const staticCp = evaluateStaticWhiteCp(chess);
    return {
      fen,
      depth,
      nodes: 1,
      evalCp: staticCp,
      bestMove: null,
      pvLines: [],
    };
  }

  const stats = { nodes: 0 };
  const evaluatedMoves: Array<{
    move: Move;
    score: number;
    pv: string[];
  }> = [];

  for (const move of legalMoves) {
    chess.move(move);
    const result = negamax(chess, Math.max(0, depth - 1), -100000, 100000, 1, stats);
    chess.undo();
    evaluatedMoves.push({
      move,
      score: -result.score,
      pv: [move.san, ...result.pv],
    });
  }

  evaluatedMoves.sort((a, b) => b.score - a.score);

  const top = evaluatedMoves[0];
  const topScaled = scoreToWhiteCpAndMate(top.score, turn);

  const pvLines: EngineLine[] = evaluatedMoves.slice(0, Math.max(1, multiPv)).map((entry, idx) => {
    const scaled = scoreToWhiteCpAndMate(entry.score, turn);
    return {
      rank: idx + 1,
      san: entry.move.san,
      uci: `${entry.move.from}${entry.move.to}${entry.move.promotion ?? ''}`,
      evalCp: scaled.evalCp,
      mateIn: scaled.mateIn,
      pvMoves: entry.pv,
    };
  });

  return {
    fen,
    depth,
    nodes: stats.nodes,
    evalCp: topScaled.evalCp,
    mateIn: topScaled.mateIn,
    bestMove: {
      from: top.move.from,
      to: top.move.to,
      san: top.move.san,
      promotion: top.move.promotion,
    },
    pvLines,
  };
}
