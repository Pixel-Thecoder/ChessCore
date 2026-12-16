import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { analyzePosition, evaluateStaticWhiteCp, formatEvalLabel } from './chessEngine';
import { detectOpeningName, SAMPLE_GAMES } from './openingsAndGames';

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
