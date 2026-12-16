import { Chess, type Square } from 'chess.js';

export interface ParsedUciInfo {
  depth: number;
  multiPv: number;
  nodes: number;
  evalCp: number;
  mateIn?: number;
  uciMoves: string[];
}

export interface ParsedBestMove {
  from: string;
  to: string;
  promotion?: string;
  uci: string;
}

export function uciLineToSan(fen: string, uciMoves: string[], maxPlies = 10): string[] {
  if (uciMoves.length === 0) return [];
  try {
    const chess = new Chess(fen);
    const sanMoves: string[] = [];
    for (const raw of uciMoves.slice(0, maxPlies)) {
      if (raw.length < 4) break;
      const from = raw.slice(0, 2) as Square;
      const to = raw.slice(2, 4) as Square;
      const promotion = raw.length >= 5 ? (raw[4] as 'q' | 'r' | 'b' | 'n') : undefined;
      const mv = chess.move({ from, to, promotion });
      if (!mv) break;
      sanMoves.push(mv.san);
    }
    return sanMoves;
  } catch {
    return [];
  }
}

export function parseUciInfoLine(line: string, turn: 'w' | 'b'): ParsedUciInfo | null {
  if (!line.startsWith('info ')) return null;
  if (!line.includes(' pv ')) return null;

  const tokens = line.trim().split(/\s+/);
  let depth = 0;
  let multiPv = 1;
  let nodes = 0;
  let evalCp = 0;
  let mateIn: number | undefined;
  let hasScore = false;
  let pvStartIdx = -1;

  for (let i = 1; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok === 'depth' && i + 1 < tokens.length) {
      depth = Number(tokens[i + 1]) || 0;
      i += 1;
    } else if (tok === 'multipv' && i + 1 < tokens.length) {
      multiPv = Number(tokens[i + 1]) || 1;
      i += 1;
    } else if (tok === 'nodes' && i + 1 < tokens.length) {
      nodes = Number(tokens[i + 1]) || 0;
      i += 1;
    } else if (tok === 'score' && i + 2 < tokens.length) {
      const kind = tokens[i + 1];
      const rawVal = Number(tokens[i + 2]);
      if (Number.isFinite(rawVal)) {
        const sign = turn === 'w' ? 1 : -1;
        if (kind === 'cp') {
          evalCp = Math.round(rawVal * sign);
          mateIn = undefined;
          hasScore = true;
        } else if (kind === 'mate') {
          const whiteMate = rawVal * sign;
          mateIn = whiteMate;
          evalCp = whiteMate > 0 ? 9900 : -9900;
          hasScore = true;
        }
      }
      i += 2;
    } else if (tok === 'pv') {
      pvStartIdx = i + 1;
      break;
    }
  }

  if (!hasScore || pvStartIdx < 0 || pvStartIdx >= tokens.length) {
    return null;
  }

  const uciMoves = tokens.slice(pvStartIdx).filter((m) => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m));
  if (uciMoves.length === 0) return null;

  return {
    depth,
    multiPv,
    nodes,
    evalCp,
    mateIn,
    uciMoves,
  };
}

export function parseBestMoveLine(line: string): ParsedBestMove | null {
  if (!line.startsWith('bestmove ')) return null;
  const parts = line.trim().split(/\s+/);
  const move = parts[1];
  if (!move || move === '(none)' || move.length < 4) return null;

  return {
    from: move.slice(0, 2),
    to: move.slice(2, 4),
    promotion: move.length >= 5 ? move[4] : undefined,
    uci: move,
  };
}
