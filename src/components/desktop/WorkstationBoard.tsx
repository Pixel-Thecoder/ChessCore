import React from 'react';
import { parseFenBoard, type PieceChar } from '../../utils/chessPreview';
import { ChessPieceSvg } from '../ChessIcons';

export interface LegalTargetHint {
  to: string;
  isCapture: boolean;
}

interface WorkstationBoardProps {
  fen: string;
  flipped?: boolean;
  selectedSquare?: string | null;
  lastMove?: [string, string] | null;
  inCheckSquare?: string | null;
  legalTargets?: LegalTargetHint[];
  onSquareClick?: (square: string) => void;
  evalBarWhitePercent?: number;
  evalLabel?: string;
  showEvalBar?: boolean;
  boardLabel?: string;
}

export function WorkstationBoard({
  fen,
  flipped = false,
  selectedSquare = null,
  lastMove = null,
  inCheckSquare = null,
  legalTargets = [],
  onSquareClick,
  evalBarWhitePercent = 50,
  evalLabel = '+0.00',
  showEvalBar = false,
  boardLabel = 'ChessCore interactive chessboard',
}: WorkstationBoardProps) {
  let rawSquares;
  try {
    rawSquares = parseFenBoard(fen);
  } catch {
    rawSquares = parseFenBoard('8/8/8/8/8/8/8/8 w - - 0 1');
  }

  const orderedSquares = flipped ? [...rawSquares].reverse() : rawSquares;
  const legalMap = new Map<string, LegalTargetHint>();
  for (const t of legalTargets) {
    legalMap.set(t.to, t);
  }

  return (
    <div className="flex w-full items-stretch gap-2.5">
      {showEvalBar && (
        <div
          className="relative flex w-8 shrink-0 flex-col overflow-hidden rounded-md border border-[#F4F4F4]/12 bg-[#181B20]"
          aria-label={`Engine evaluation ${evalLabel}`}
          title={`Evaluation: ${evalLabel}`}
        >
          <div
            className="w-full bg-[#1C2026] transition-[height] duration-300"
            style={{ height: `${100 - evalBarWhitePercent}%` }}
          />
          <div
            className="w-full bg-[#F4F4F4] transition-[height] duration-300"
            style={{ height: `${evalBarWhitePercent}%` }}
          />
          <span
            className={`pointer-events-none absolute inset-x-0 px-0.5 text-center font-mono text-[9px] font-bold tracking-tight tabular-nums ${
              evalBarWhitePercent >= 50 ? 'bottom-1 text-[#101214]' : 'top-1 text-[#F4F4F4]'
            }`}
          >
            {evalLabel.replace('+', '')}
          </span>
        </div>
      )}

      <div
        role="grid"
        aria-label={boardLabel}
        className="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-lg border border-[#F4F4F4]/15 bg-[#181B20] shadow-lg select-none"
      >
        {orderedSquares.map((sq, idx) => {
          const isSelected = selectedSquare === sq.square;
          const isLastMove = lastMove ? lastMove[0] === sq.square || lastMove[1] === sq.square : false;
          const isCheck = inCheckSquare === sq.square;
          const legalHint = legalMap.get(sq.square);

          const col = idx % 8;
          const row = Math.floor(idx / 8);
          const showRank = col === 0;
          const showFile = row === 7;
          const fileChar = sq.square[0];
          const rankChar = sq.square[1];

          let bgClass = sq.isLight ? 'bg-[#343A43]' : 'bg-[#22272E]';
          if (isLastMove) {
            bgClass = sq.isLight ? 'bg-[#3F534A]' : 'bg-[#2E4239]';
          }
          if (isSelected) {
            bgClass = 'bg-[#3C5675]';
          }
          if (isCheck) {
            bgClass = 'bg-[#7A2E36]';
          }

          return (
            <button
              key={sq.square}
              type="button"
              data-square={sq.square}
              aria-label={`Square ${sq.square}${sq.piece ? `, piece ${sq.piece}` : ''}`}
              onClick={() => onSquareClick?.(sq.square)}
              className={`relative flex aspect-square items-center justify-center transition-colors duration-75 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#82A9D6] ${bgClass} ${
                onSquareClick ? 'cursor-pointer hover:brightness-110' : 'cursor-default'
              }`}
            >
              {showRank && (
                <span
                  className={`pointer-events-none absolute top-0.5 left-1 font-mono text-[10px] leading-none font-semibold ${
                    sq.isLight ? 'text-[#A0A6AF]' : 'text-[#737B86]'
                  }`}
                >
                  {rankChar}
                </span>
              )}

              {showFile && (
                <span
                  className={`pointer-events-none absolute right-1 bottom-0.5 font-mono text-[10px] leading-none font-semibold ${
                    sq.isLight ? 'text-[#A0A6AF]' : 'text-[#737B86]'
                  }`}
                >
                  {fileChar}
                </span>
              )}

              {sq.piece && (
                <ChessPieceSvg
                  piece={sq.piece as PieceChar}
                  className="pointer-events-none h-[82%] w-[82%] drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]"
                />
              )}

              {legalHint && !legalHint.isCapture && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-3.5 w-3.5 rounded-full bg-[#70B58B]/80 ring-2 ring-[#101214]/40"
                />
              )}

              {legalHint && legalHint.isCapture && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full border-[3px] border-[#70B58B]/85"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
