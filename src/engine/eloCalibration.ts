import { Chess } from 'chess.js';
import type { EngineAnalysisResult, EngineLine } from './chessEngine';

export type EngineBestMove = NonNullable<EngineAnalysisResult['bestMove']>;

export type EngineEloPreset =
  | 600
  | 800
  | 1000
  | 1200
  | 1400
  | 1600
  | 1800
  | 2000
  | 2200
  | 2500
  | 3200;

export const ENGINE_ELO_OPTIONS: Array<{
  elo: EngineEloPreset;
  label: string;
  shortLabel: string;
}> = [
  { elo: 600, label: '600 · Beginner', shortLabel: '600' },
  { elo: 800, label: '800 · Novice', shortLabel: '800' },
  { elo: 1000, label: '1000 · Casual', shortLabel: '1000' },
  { elo: 1200, label: '1200 · Improving', shortLabel: '1200' },
  { elo: 1400, label: '1400 · Intermediate', shortLabel: '1400' },
  { elo: 1600, label: '1600 · Club', shortLabel: '1600' },
  { elo: 1800, label: '1800 · Strong Club', shortLabel: '1800' },
  { elo: 2000, label: '2000 · Expert', shortLabel: '2000' },
  { elo: 2200, label: '2200 · Master', shortLabel: '2200' },
  { elo: 2500, label: '2500 · Grandmaster', shortLabel: '2500' },
  { elo: 3200, label: 'Max · Full Strength', shortLabel: 'Max' },
];

export const DEFAULT_ENGINE_ELO: EngineEloPreset = 1400;

export function isEngineEloPreset(value: unknown): value is EngineEloPreset {
  return ENGINE_ELO_OPTIONS.some((opt) => opt.elo === value);
}

export function formatEloBadge(elo: EngineEloPreset): string {
  return elo >= 3000 ? 'Max' : String(elo);
}

export interface StockfishEloConfig {
  limitStrength: boolean;
  uciElo: number;
  skillLevel: number;
  searchDepth: number;
  multiPv: number;
  useSoftPicker: boolean;
}

export function getStockfishEloConfig(elo: EngineEloPreset, baseDepth: number): StockfishEloConfig {
  if (elo >= 3000) {
    return {
      limitStrength: false,
      uciElo: 3190,
      skillLevel: 20,
      searchDepth: Math.min(baseDepth, 14),
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  if (elo >= 1320) {
    return {
      limitStrength: true,
      uciElo: Math.min(3190, elo),
      skillLevel: 20,
      searchDepth: Math.min(baseDepth, elo >= 2200 ? 12 : 10),
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  // Stockfish 19 UCI_Elo minimum is 1320, so lower Elo tiers pair Skill Level + MultiPV soft selection
  const skillByElo: Record<number, { skill: number; depth: number }> = {
    600: { skill: 0, depth: 4 },
    800: { skill: 2, depth: 5 },
    1000: { skill: 4, depth: 6 },
    1200: { skill: 6, depth: 7 },
  };
  const cfg = skillByElo[elo] ?? { skill: 4, depth: 6 };

  return {
    limitStrength: false,
    uciElo: 1320,
    skillLevel: cfg.skill,
    searchDepth: Math.min(baseDepth, cfg.depth),
    multiPv: 3,
    useSoftPicker: true,
  };
}

export interface Lc0EloConfig {
  nodes: number;
  policyTemp: number;
  multiPv: number;
  useSoftPicker: boolean;
}

export function getLc0EloConfig(elo: EngineEloPreset, baseNodes: number): Lc0EloConfig {
  if (elo >= 2500) {
    return {
      nodes: Math.min(baseNodes, 16),
      policyTemp: 1.0,
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  if (elo >= 1800) {
    return {
      nodes: Math.min(baseNodes, 8),
      policyTemp: 1.4,
      multiPv: 3,
      useSoftPicker: true,
    };
  }

  if (elo >= 1200) {
    return {
      nodes: Math.min(baseNodes, 4),
      policyTemp: 2.0,
      multiPv: 3,
      useSoftPicker: true,
    };
  }

  return {
    nodes: 3,
    policyTemp: 2.8,
    multiPv: 3,
    useSoftPicker: true,
  };
}

export interface BuiltinEloConfig {
  depth: 1 | 2 | 3;
  multiPv: number;
  useSoftPicker: boolean;
}

export function getBuiltinEloConfig(elo: EngineEloPreset, baseDepth: 1 | 2 | 3): BuiltinEloConfig {
  if (elo >= 1800) {
    return { depth: baseDepth, multiPv: 1, useSoftPicker: false };
  }
  if (elo >= 1200) {
    return { depth: Math.min(baseDepth, 2) as 1 | 2 | 3, multiPv: 3, useSoftPicker: true };
  }
  return { depth: 1, multiPv: 3, useSoftPicker: true };
}

function lineToBestMove(line: EngineLine): EngineBestMove | null {
  if (!line.uci || line.uci.length < 4) return null;
  return {
    from: line.uci.slice(0, 2),
    to: line.uci.slice(2, 4),
    san: line.san,
    promotion: line.uci.length >= 5 ? line.uci[4] : undefined,
  };
}

export function pickMoveForElo(
  fen: string,
  result: EngineAnalysisResult,
  elo: EngineEloPreset,
  rng: () => number = Math.random
): EngineBestMove | null {
  if (!result.bestMove && result.pvLines.length === 0) return null;
  if (elo >= 2500) return result.bestMove ?? lineToBestMove(result.pvLines[0]);

  let turn: 'w' | 'b' = 'w';
  let legalMoves: Array<{ from: string; to: string; san: string; promotion?: string }> = [];
  try {
    const chess = new Chess(fen);
    turn = chess.turn();
    legalMoves = chess.moves({ verbose: true }).map((m) => ({
      from: m.from,
      to: m.to,
      san: m.san,
      promotion: m.promotion,
    }));
  } catch {
    return result.bestMove;
  }

  if (legalMoves.length === 0) return null;

  // At beginner ratings (600-800), occasionally play a random non-engine legal move
  const randomMoveChance = elo <= 600 ? 0.32 : elo <= 800 ? 0.16 : elo <= 1000 ? 0.06 : 0;
  if (randomMoveChance > 0 && rng() < randomMoveChance) {
    const idx = Math.min(legalMoves.length - 1, Math.floor(rng() * legalMoves.length));
    return legalMoves[idx];
  }

  if (result.pvLines.length <= 1) {
    return result.bestMove ?? lineToBestMove(result.pvLines[0]);
  }

  const sign = turn === 'w' ? 1 : -1;
  const sideScores = result.pvLines.map((line) => line.evalCp * sign);
  const bestSideScore = sideScores[0] ?? 0;

  const settingsByElo: Record<number, { tempCp: number; maxDropCp: number }> = {
    600: { tempCp: 260, maxDropCp: 450 },
    800: { tempCp: 170, maxDropCp: 280 },
    1000: { tempCp: 115, maxDropCp: 200 },
    1200: { tempCp: 75, maxDropCp: 140 },
    1400: { tempCp: 50, maxDropCp: 95 },
    1600: { tempCp: 35, maxDropCp: 65 },
    1800: { tempCp: 24, maxDropCp: 45 },
    2000: { tempCp: 16, maxDropCp: 30 },
    2200: { tempCp: 10, maxDropCp: 18 },
  };
  const cfg = settingsByElo[elo] ?? { tempCp: 40, maxDropCp: 80 };

  const candidates = result.pvLines
    .map((line, i) => ({
      line,
      dropCp: Math.max(0, bestSideScore - sideScores[i]),
      avoidMate:
        line.mateIn !== undefined &&
        ((turn === 'w' && line.mateIn < 0) || (turn === 'b' && line.mateIn > 0)),
    }))
    .filter((entry, idx) => idx === 0 || (!entry.avoidMate && entry.dropCp <= cfg.maxDropCp));

  if (candidates.length <= 1) {
    return lineToBestMove(result.pvLines[0]) ?? result.bestMove;
  }

  const weights = candidates.map((c) => Math.exp(-c.dropCp / cfg.tempCp));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let r = rng() * totalWeight;
  for (let i = 0; i < candidates.length; i += 1) {
    r -= weights[i];
    if (r <= 0) {
      return lineToBestMove(candidates[i].line) ?? result.bestMove;
    }
  }

  return lineToBestMove(candidates[0].line) ?? result.bestMove;
}
