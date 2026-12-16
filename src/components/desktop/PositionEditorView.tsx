import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { CheckCircle2, Eraser, Play, RotateCcw, Trash2 } from 'lucide-react';
import type { PieceChar } from '../../utils/chessPreview';
import { ChessPieceSvg } from '../ChessIcons';
import { WorkstationBoard } from './WorkstationBoard';

interface PositionEditorViewProps {
  onAnalyzeFen: (fen: string) => void;
}

const START_PLACEMENT = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const KINGS_ONLY_PLACEMENT = '4k3/8/8/8/8/8/8/4K3';
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const WHITE_PIECES: PieceChar[] = ['K', 'Q', 'R', 'B', 'N', 'P'];
const BLACK_PIECES: PieceChar[] = ['k', 'q', 'r', 'b', 'n', 'p'];

function placementToGrid(placement: string): (PieceChar | null)[][] {
  const grid: (PieceChar | null)[][] = Array.from({ length: 8 }, () => Array(8).fill(null));
  const ranks = placement.split('/');
  if (ranks.length !== 8) return grid;

  for (let r = 0; r < 8; r += 1) {
    let c = 0;
    for (const ch of ranks[r]) {
      if (ch >= '1' && ch <= '8') {
        c += Number(ch);
      } else if (c < 8) {
        grid[r][c] = ch as PieceChar;
        c += 1;
      }
    }
  }
  return grid;
}

function gridToPlacement(grid: (PieceChar | null)[][]): string {
  return grid
    .map((row) => {
      let out = '';
      let empty = 0;
      for (const cell of row) {
        if (!cell) {
          empty += 1;
        } else {
          if (empty > 0) {
            out += String(empty);
            empty = 0;
          }
          out += cell;
        }
      }
      if (empty > 0) out += String(empty);
      return out || '8';
    })
    .join('/');
}

export function PositionEditorView({ onAnalyzeFen }: PositionEditorViewProps) {
  const [grid, setGrid] = useState<(PieceChar | null)[][]>(() => placementToGrid(START_PLACEMENT));
  const [selectedBrush, setSelectedBrush] = useState<PieceChar | 'erase'>('Q');
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [castling, setCastling] = useState({ K: true, Q: true, k: true, q: true });
  const [fenDraft, setFenDraft] = useState(
    `${START_PLACEMENT} w KQkq - 0 1`
  );

  const computedFen = useMemo(() => {
    const placement = gridToPlacement(grid);
    const castleStr =
      [
        castling.K ? 'K' : '',
        castling.Q ? 'Q' : '',
        castling.k ? 'k' : '',
        castling.q ? 'q' : '',
      ].join('') || '-';
    return `${placement} ${turn} ${castleStr} - 0 1`;
  }, [grid, turn, castling]);

  const syncFromParts = (
    nextGrid: (PieceChar | null)[][],
    nextTurn: 'w' | 'b',
    nextCastling: typeof castling
  ) => {
    const placement = gridToPlacement(nextGrid);
    const castleStr =
      [
        nextCastling.K ? 'K' : '',
        nextCastling.Q ? 'Q' : '',
        nextCastling.k ? 'k' : '',
        nextCastling.q ? 'q' : '',
      ].join('') || '-';
    setFenDraft(`${placement} ${nextTurn} ${castleStr} - 0 1`);
  };

  const validation = useMemo(() => {
    try {
      new Chess(fenDraft);
      return { valid: true, message: 'Valid FEN position ready for engine analysis.' };
    } catch (err) {
      return {
        valid: false,
        message: err instanceof Error ? err.message : 'Invalid chess position.',
      };
    }
  }, [fenDraft]);

  const handleSquareClick = (square: string) => {
    const fileIdx = FILES.indexOf(square[0]);
    const rankNum = Number(square[1]);
    const rowIdx = 8 - rankNum;
    if (fileIdx < 0 || rowIdx < 0 || rowIdx > 7) return;

    const nextGrid = grid.map((r) => [...r]);
    if (selectedBrush === 'erase') {
      nextGrid[rowIdx][fileIdx] = null;
    } else if (nextGrid[rowIdx][fileIdx] === selectedBrush) {
      nextGrid[rowIdx][fileIdx] = null;
    } else {
      nextGrid[rowIdx][fileIdx] = selectedBrush;
    }
    setGrid(nextGrid);
    syncFromParts(nextGrid, turn, castling);
  };

  const handleFenInput = (raw: string) => {
    setFenDraft(raw);
    const parts = raw.trim().split(/\s+/);
    if (parts[0] && parts[0].split('/').length === 8) {
      setGrid(placementToGrid(parts[0]));
    }
    if (parts[1] === 'w' || parts[1] === 'b') {
      setTurn(parts[1]);
    }
    if (parts[2]) {
      setCastling({
        K: parts[2].includes('K'),
        Q: parts[2].includes('Q'),
        k: parts[2].includes('k'),
        q: parts[2].includes('q'),
      });
    }
  };

  const resetToStart = () => {
    const g = placementToGrid(START_PLACEMENT);
    const c = { K: true, Q: true, k: true, q: true };
    setGrid(g);
    setTurn('w');
    setCastling(c);
    syncFromParts(g, 'w', c);
  };

  const clearToKings = () => {
    const g = placementToGrid(KINGS_ONLY_PLACEMENT);
    const c = { K: false, Q: false, k: false, q: false };
    setGrid(g);
    setTurn('w');
    setCastling(c);
    syncFromParts(g, 'w', c);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F4F4]/10 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F4]">
            Position &amp; FEN Editor
          </h1>
          <p className="mt-1 text-sm text-[#A0A6AF]">
            Select a piece brush, click squares to arrange the board, configure castling and turn, then launch engine analysis.
          </p>
        </div>

        <button
          type="button"
          disabled={!validation.valid}
          onClick={() => onAnalyzeFen(validation.valid ? fenDraft : computedFen)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] transition-colors hover:bg-[#82C49B] disabled:opacity-40"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Analyze Position</span>
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-[560px] lg:col-span-6">
          <WorkstationBoard
            fen={computedFen}
            onSquareClick={handleSquareClick}
            boardLabel="Position Editor Board"
          />
        </div>

        <div className="space-y-4 lg:col-span-6">
          {/* Piece Palette */}
          <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-4">
            <h2 className="text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
              Piece Palette
            </h2>

            <div className="mt-3 grid grid-cols-6 gap-2">
              {WHITE_PIECES.map((piece) => (
                <button
                  key={piece}
                  type="button"
                  aria-label={`White piece ${piece}`}
                  onClick={() => setSelectedBrush(piece)}
                  className={`flex h-12 items-center justify-center rounded-lg border transition-colors ${
                    selectedBrush === piece
                      ? 'border-[#70B58B] bg-[#70B58B]/20'
                      : 'border-[#F4F4F4]/10 bg-[#20242A] hover:border-[#F4F4F4]/30'
                  }`}
                >
                  <ChessPieceSvg piece={piece} className="h-8 w-8" />
                </button>
              ))}
              {BLACK_PIECES.map((piece) => (
                <button
                  key={piece}
                  type="button"
                  aria-label={`Black piece ${piece}`}
                  onClick={() => setSelectedBrush(piece)}
                  className={`flex h-12 items-center justify-center rounded-lg border transition-colors ${
                    selectedBrush === piece
                      ? 'border-[#70B58B] bg-[#70B58B]/20'
                      : 'border-[#F4F4F4]/10 bg-[#20242A] hover:border-[#F4F4F4]/30'
                  }`}
                >
                  <ChessPieceSvg piece={piece} className="h-8 w-8" />
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedBrush('erase')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedBrush === 'erase'
                    ? 'border-[#70B58B] bg-[#70B58B]/20 text-[#F4F4F4]'
                    : 'border-[#F4F4F4]/12 bg-[#20242A] text-[#A0A6AF]'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Erase Square</span>
              </button>
              <button
                type="button"
                onClick={resetToStart}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] hover:border-[#F4F4F4]/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Starting Position</span>
              </button>
              <button
                type="button"
                onClick={clearToKings}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] hover:border-[#F4F4F4]/25"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Kings Only</span>
              </button>
            </div>
          </div>

          {/* Side & Castling */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                Side to Move
              </p>
              <div className="mt-2 inline-flex rounded-lg border border-[#F4F4F4]/10 bg-[#101214] p-0.5">
                {(['w', 'b'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTurn(t);
                      syncFromParts(grid, t, castling);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                      turn === t
                        ? 'bg-[#70B58B] font-semibold text-[#101214]'
                        : 'text-[#A0A6AF]'
                    }`}
                  >
                    {t === 'w' ? 'White' : 'Black'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                Castling Rights
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {(['K', 'Q', 'k', 'q'] as const).map((flag) => (
                  <label
                    key={flag}
                    className="flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#F4F4F4]"
                  >
                    <input
                      type="checkbox"
                      checked={castling[flag]}
                      onChange={(e) => {
                        const nextC = { ...castling, [flag]: e.target.checked };
                        setCastling(nextC);
                        syncFromParts(grid, turn, nextC);
                      }}
                      className="accent-[#70B58B]"
                    />
                    <span>{flag}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Live FEN Field */}
          <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-4">
            <label
              htmlFor="fen-editor-input"
              className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase"
            >
              FEN String
            </label>
            <input
              id="fen-editor-input"
              type="text"
              value={fenDraft}
              onChange={(e) => handleFenInput(e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#F4F4F4]/12 bg-[#101214] px-3 py-2 font-mono text-xs text-[#F4F4F4] focus:border-[#70B58B] focus:outline-none"
            />
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  validation.valid ? 'text-[#70B58B]' : 'text-[#E06C75]'
                }`}
              />
              <span className={validation.valid ? 'text-[#A0A6AF]' : 'text-[#E06C75]'}>
                {validation.message}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
