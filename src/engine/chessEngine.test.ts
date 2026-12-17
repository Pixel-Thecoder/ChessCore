import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { analyzePosition, evaluateStaticWhiteCp, formatEvalLabel } from './chessEngine';
import {
  clampEngineElo,
  getEloTierLabel,
  getLc0EloConfig,
  getStockfishEloConfig,
  pickMoveForElo,
} from './eloCalibration';
import { detectOpeningName, SAMPLE_GAMES } from './openingsAndGames';
import { parseBestMoveLine, parseUciInfoLine, uciLineToSan } from './uciParser';

test('analyzePosition finds immediate mate in one', () => {
  // Scholar's mate setup: White to move plays Qxf7#
  const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  const result = analyzePosition(fen, 2, 3);
  assert.ok(result.bestMove);
  assert.equal(result.bestMove.san, 'Qxf7#');
  assert.equal(result.mateIn, 1);
  assert.equal(formatEvalLabel(result.evalCp, result.mateIn), '#1');
});

test('analyzePosition finds mate in one for Black with negative mateIn', () => {
  // Fool's mate position: Black to move plays Qh4#
  const fen = 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2';
  const result = analyzePosition(fen, 2, 2);
  assert.ok(result.bestMove);
  assert.equal(result.bestMove.san, 'Qh4#');
  assert.equal(result.mateIn, -1);
  assert.equal(formatEvalLabel(result.evalCp, result.mateIn), '-#1');
});

test('analyzePosition returns MultiPV lines sorted best-first for side to move', () => {
  const startFen = new Chess().fen();
  const res = analyzePosition(startFen, 2, 3);
  assert.equal(res.pvLines.length, 3);
  assert.equal(res.pvLines[0].rank, 1);
  assert.ok(res.nodes > 20);
  assert.ok(res.pvLines[0].evalCp >= res.pvLines[1].evalCp);
});

test('evaluateStaticWhiteCp reflects material advantage accurately', () => {
  // White up a full queen
  const whiteUpQueen = new Chess('4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1');
  assert.ok(evaluateStaticWhiteCp(whiteUpQueen) > 800);

  // Black up a full rook
  const blackUpRook = new Chess('4k3/4r3/8/8/8/8/8/4K3 w - - 0 1');
  assert.ok(evaluateStaticWhiteCp(blackUpRook) < -400);
});

test('sample PGNs parse cleanly in chess.js and detectOpeningName recognizes Ruy Lopez', () => {
  for (const game of SAMPLE_GAMES) {
    const chess = new Chess();
    chess.loadPgn(game.pgn);
    assert.ok(chess.history().length > 10);
  }
  const opening = detectOpeningName(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6']);
  assert.equal(opening.eco, 'C84');
  assert.ok(opening.name.includes('Ruy Lopez'));
});

test('parseUciInfoLine normalizes Stockfish centipawn and mate scores to White perspective', () => {
  const whiteLine = 'info depth 12 seldepth 17 multipv 2 score cp 35 nodes 14231 pv e2e4 e7e5 g1f3';
  const parsedWhite = parseUciInfoLine(whiteLine, 'w');
  assert.ok(parsedWhite);
  assert.equal(parsedWhite.depth, 12);
  assert.equal(parsedWhite.multiPv, 2);
  assert.equal(parsedWhite.evalCp, 35);
  assert.deepEqual(parsedWhite.uciMoves, ['e2e4', 'e7e5', 'g1f3']);

  const blackAdvantageLine = 'info depth 10 multipv 1 score cp 48 nodes 9100 pv c7c5 g1f3';
  const parsedBlack = parseUciInfoLine(blackAdvantageLine, 'b');
  assert.ok(parsedBlack);
  assert.equal(parsedBlack.evalCp, -48);

  const blackMateLine = 'info depth 8 multipv 1 score mate 1 nodes 420 pv d8h4';
  const parsedMate = parseUciInfoLine(blackMateLine, 'b');
  assert.ok(parsedMate);
  assert.equal(parsedMate.mateIn, -1);
});

test('uciLineToSan and parseBestMoveLine convert UCI moves cleanly', () => {
  const san = uciLineToSan(new Chess().fen(), ['e2e4', 'e7e5', 'g1f3', 'b8c6']);
  assert.deepEqual(san, ['e4', 'e5', 'Nf3', 'Nc6']);

  const best = parseBestMoveLine('bestmove e7e8q ponder a1a2');
  assert.deepEqual(best, { from: 'e7', to: 'e8', promotion: 'q', uci: 'e7e8q' });
  assert.equal(parseBestMoveLine('bestmove (none)'), null);
});

test('parseUciInfoLine and parseBestMoveLine handle Lc0 v0.34 MultiPV output', () => {
  const lc0Info =
    'info depth 1 seldepth 2 time 2575 nodes 6 score cp 16 nps 2 tbhits 0 multipv 1 pv g1f3 d7d5';
  const parsed = parseUciInfoLine(lc0Info, 'w');
  assert.ok(parsed);
  assert.equal(parsed.depth, 1);
  assert.equal(parsed.nodes, 6);
  assert.equal(parsed.multiPv, 1);
  assert.equal(parsed.evalCp, 16);
  assert.deepEqual(parsed.uciMoves, ['g1f3', 'd7d5']);

  const lc0Best = parseBestMoveLine('bestmove g1f3 ponder d7d5');
  assert.deepEqual(lc0Best, { from: 'g1', to: 'f3', promotion: undefined, uci: 'g1f3' });
});

test('Elo calibration configures Stockfish 19 and Lc0 strengths across beginner to GM ratings', () => {
  const sfBeginner = getStockfishEloConfig(800, 10);
  assert.equal(sfBeginner.limitStrength, false);
  assert.equal(sfBeginner.skillLevel, 2);
  assert.equal(sfBeginner.useSoftPicker, true);

  const sfClub = getStockfishEloConfig(1600, 10);
  assert.equal(sfClub.limitStrength, true);
  assert.equal(sfClub.uciElo, 1600);
  assert.equal(sfClub.useSoftPicker, false);

  const sfMax = getStockfishEloConfig(3200, 14);
  assert.equal(sfMax.limitStrength, false);
  assert.equal(sfMax.skillLevel, 20);

  const lc0Novice = getLc0EloConfig(800, 8);
  assert.equal(lc0Novice.useSoftPicker, true);
  assert.ok(lc0Novice.nodes >= 6);
  assert.equal(lc0Novice.multiPv, 3);

  const lc0Club = getLc0EloConfig(1600, 8);
  assert.ok(lc0Club.nodes >= 10);
  assert.equal(lc0Club.useSoftPicker, false);

  const lc0Max = getLc0EloConfig(3200, 8);
  assert.equal(lc0Max.useSoftPicker, false);

  assert.equal(clampEngineElo(200), 400);
  assert.equal(clampEngineElo(4500), 3200);
  assert.equal(clampEngineElo(1725), 1725);
  assert.equal(getEloTierLabel(1725), 'Club');

  const sfCustom = getStockfishEloConfig(1725, 16);
  assert.equal(sfCustom.limitStrength, true);
  assert.equal(sfCustom.uciElo, 1725);
  assert.equal(sfCustom.searchDepth, 12);

  const lc0CustomMax = getLc0EloConfig(3200, 48);
  assert.equal(lc0CustomMax.nodes, 48);
});

test('pickMoveForElo returns best move at GM/Max and selects bounded MultiPV moves at lower Elo without random blunders', () => {
  const startFen = new Chess().fen();
  const sampleAnalysis = {
    fen: startFen,
    depth: 10,
    nodes: 1000,
    evalCp: 35,
    bestMove: { from: 'e2', to: 'e4', san: 'e4' },
    pvLines: [
      { rank: 1, san: 'e4', uci: 'e2e4', evalCp: 35, pvMoves: ['e4'] },
      { rank: 2, san: 'd4', uci: 'd2d4', evalCp: 30, pvMoves: ['d4'] },
      { rank: 3, san: 'c4', uci: 'c2c4', evalCp: 20, pvMoves: ['c4'] },
    ],
  };

  const maxPick = pickMoveForElo(startFen, sampleAnalysis, 3200, () => 0.9);
  assert.equal(maxPick?.san, 'e4');

  const clubPick = pickMoveForElo(startFen, sampleAnalysis, 1400, () => 0.99);
  assert.ok(clubPick && ['e4', 'd4', 'c4'].includes(clubPick.san));

  const beginnerPick = pickMoveForElo(startFen, sampleAnalysis, 600, () => 0.1);
  assert.ok(beginnerPick && ['e4', 'd4', 'c4'].includes(beginnerPick.san));
});
