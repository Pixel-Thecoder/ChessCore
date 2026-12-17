import { Chess } from 'chess.js';
import type { EngineAnalysisResult, EngineLine } from './chessEngine';

export type EngineBestMove = NonNullable<EngineAnalysisResult['bestMove']>;

export const MIN_CUSTOM_ELO = 400;
export const MAX_CUSTOM_ELO = 3200;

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

export const DEFAULT_ENGINE_ELO = 1400;

export function clampEngineElo(value: unknown, fallback = DEFAULT_ENGINE_ELO): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(MIN_CUSTOM_ELO, Math.min(MAX_CUSTOM_ELO, Math.round(n)));
}

export function isEngineEloPreset(value: unknown): value is EngineEloPreset {
  return ENGINE_ELO_OPTIONS.some((opt) => opt.elo === value);
}

export function getEloTierLabel(elo: number): string {
  if (elo >= 3000) return 'Full Strength';
  if (elo >= 2450) return 'Grandmaster';
  if (elo >= 2200) return 'Master';
  if (elo >= 1950) return 'Expert';
  if (elo >= 1750) return 'Strong Club';
  if (elo >= 1550) return 'Club';
  if (elo >= 1350) return 'Intermediate';
  if (elo >= 1150) return 'Improving';
  if (elo >= 950) return 'Casual';
  if (elo >= 750) return 'Novice';
  return 'Beginner';
}

export function formatEloBadge(elo: number): string {
  return elo >= 3000 ? 'Max' : String(clampEngineElo(elo));
}

function interpolateBreakpoints(
  elo: number,
  points: Array<{ elo: number; val: number }>
): number {
  if (elo <= points[0].elo) return points[0].val;
  if (elo >= points[points.length - 1].elo) return points[points.length - 1].val;
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if (elo >= a.elo && elo <= b.elo) {
      const t = (elo - a.elo) / (b.elo - a.elo);
      return a.val + t * (b.val - a.val);
    }
  }
  return points[points.length - 1].val;
}

export interface StockfishEloConfig {
  limitStrength: boolean;
  uciElo: number;
  skillLevel: number;
  searchDepth: number;
  multiPv: number;
  useSoftPicker: boolean;
}

export function getStockfishEloConfig(rawElo: number, baseDepth: number): StockfishEloConfig {
  const elo = clampEngineElo(rawElo);
  const clampedBase = Math.max(1, Math.min(22, Math.round(baseDepth)));

  if (elo >= 3000) {
    return {
      limitStrength: false,
      uciElo: 3190,
      skillLevel: 20,
      searchDepth: Math.max(8, clampedBase),
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  if (elo >= 1320) {
    return {
      limitStrength: true,
      uciElo: Math.min(3190, elo),
      skillLevel: 20,
      searchDepth: Math.max(8, Math.min(clampedBase, elo >= 2200 ? 16 : 12)),
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  // Stockfish 19 UCI_Elo minimum is 1320, so lower Elo tiers interpolate Skill Level + MultiPV selection
  const skill = Math.round(
    interpolateBreakpoints(elo, [
      { elo: 400, val: 0 },
      { elo: 600, val: 0 },
      { elo: 800, val: 2 },
      { elo: 1000, val: 5 },
      { elo: 1200, val: 8 },
      { elo: 1319, val: 9 },
    ])
  );
  const minDepth = Math.round(
    interpolateBreakpoints(elo, [
      { elo: 400, val: 4 },
      { elo: 600, val: 5 },
      { elo: 800, val: 6 },
      { elo: 1000, val: 7 },
      { elo: 1200, val: 8 },
    ])
  );

  return {
    limitStrength: false,
    uciElo: 1320,
    skillLevel: Math.max(0, Math.min(20, skill)),
    searchDepth: Math.min(Math.max(clampedBase, minDepth), 10),
    multiPv: 4,
    useSoftPicker: true,
  };
}

export interface Lc0EloConfig {
  nodes: number;
  policyTemp: number;
  multiPv: number;
  useSoftPicker: boolean;
}

export function getLc0EloConfig(rawElo: number, baseNodes: number): Lc0EloConfig {
  const elo = clampEngineElo(rawElo);
  const clampedBase = Math.max(1, Math.min(64, Math.round(baseNodes)));

  if (elo >= 2500) {
    return {
      nodes: Math.max(12, clampedBase),
      policyTemp: 1.0,
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  if (elo >= 1600) {
    return {
      nodes: Math.max(10, Math.min(clampedBase, 24)),
      policyTemp: 1.05,
      multiPv: 1,
      useSoftPicker: false,
    };
  }

  if (elo >= 1200) {
    return {
      nodes: Math.max(8, Math.min(clampedBase, 14)),
      policyTemp: Number(
        interpolateBreakpoints(elo, [
          { elo: 1200, val: 1.4 },
          { elo: 1599, val: 1.15 },
        ]).toFixed(2)
      ),
      multiPv: 2,
      useSoftPicker: true,
    };
  }

  return {
    nodes: elo <= 700 ? 4 : 6,
    policyTemp: Number(
      interpolateBreakpoints(elo, [
        { elo: 400, val: 2.1 },
        { elo: 1199, val: 1.55 },
      ]).toFixed(2)
    ),
    multiPv: 3,
    useSoftPicker: true,
  };
}

export interface BuiltinEloConfig {
  depth: 1 | 2 | 3;
  multiPv: number;
  useSoftPicker: boolean;
}

export function getBuiltinEloConfig(rawElo: number, baseDepth: 1 | 2 | 3): BuiltinEloConfig {
  const elo = clampEngineElo(rawElo);
  if (elo >= 1800) {
    return { depth: baseDepth, multiPv: 1, useSoftPicker: false };
  }
  if (elo >= 1200) {
    return { depth: Math.min(baseDepth, 2) as 1 | 2 | 3, multiPv: 3, useSoftPicker: true };
  }
  return { depth: 2, multiPv: 3, useSoftPicker: true };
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
  rawElo: number,
  rng: () => number = Math.random
): EngineBestMove | null {
  const elo = clampEngineElo(rawElo);
  if (!result.bestMove && result.pvLines.length === 0) return null;
  if (elo >= 2500) return result.bestMove ?? lineToBestMove(result.pvLines[0]);

  if (result.pvLines.length <= 1) {
    return result.bestMove ?? lineToBestMove(result.pvLines[0]);
  }

  let turn: 'w' | 'b' = 'w';
  try {
    turn = new Chess(fen).turn();
  } catch {
    return result.bestMove;
  }

  const sign = turn === 'w' ? 1 : -1;
  const sideScores = result.pvLines.map((line) => line.evalCp * sign);
  const bestSideScore = sideScores[0] ?? 0;

  // Always pick from evaluated MultiPV lines with smoothly interpolated centipawn bounds
  const tempCp = interpolateBreakpoints(elo, [
    { elo: 400, val: 165 },
    { elo: 600, val: 130 },
    { elo: 800, val: 95 },
    { elo: 1000, val: 70 },
    { elo: 1200, val: 50 },
    { elo: 1400, val: 35 },
    { elo: 1600, val: 24 },
    { elo: 1800, val: 16 },
    { elo: 2000, val: 12 },
    { elo: 2200, val: 8 },
    { elo: 2500, val: 4 },
  ]);
  const maxDropCp = interpolateBreakpoints(elo, [
    { elo: 400, val: 280 },
    { elo: 600, val: 220 },
    { elo: 800, val: 150 },
    { elo: 1000, val: 110 },
    { elo: 1200, val: 80 },
    { elo: 1400, val: 55 },
    { elo: 1600, val: 38 },
    { elo: 1800, val: 25 },
    { elo: 2000, val: 18 },
    { elo: 2200, val: 12 },
    { elo: 2500, val: 6 },
  ]);

  const candidates = result.pvLines
    .map((line, i) => ({
      line,
      dropCp: Math.max(0, bestSideScore - sideScores[i]),
      avoidMate:
        line.mateIn !== undefined &&
        ((turn === 'w' && line.mateIn < 0) || (turn === 'b' && line.mateIn > 0)),
    }))
    .filter((entry, idx) => idx === 0 || (!entry.avoidMate && entry.dropCp <= maxDropCp));

  if (candidates.length <= 1) {
    return lineToBestMove(result.pvLines[0]) ?? result.bestMove;
  }

  const weights = candidates.map((c) => Math.exp(-c.dropCp / tempCp));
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
