import React, { useMemo, useState } from 'react';
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Cpu } from 'lucide-react';
import { getEvalBarWhitePercent, parseFenBoard, PREVIEW_SEQUENCE } from '../utils/chessPreview';
import { ChessPieceSvg } from './ChessIcons';

export function WorkstationPreview() {
  const [plyIndex, setPlyIndex] = useState(10);
  const current = PREVIEW_SEQUENCE[plyIndex];

  const squares = useMemo(() => parseFenBoard(current.fen), [current.fen]);
  const whiteEvalPct = getEvalBarWhitePercent(current.evalCp);

  const movePairs = useMemo(() => {
    const pairs: Array<{ moveNumber: number; white?: (typeof PREVIEW_SEQUENCE)[number]; black?: (typeof PREVIEW_SEQUENCE)[number] }> = [];
    for (let i = 1; i < PREVIEW_SEQUENCE.length; i += 2) {
      pairs.push({
        moveNumber: Math.ceil(i / 2),
        white: PREVIEW_SEQUENCE[i],
        black: PREVIEW_SEQUENCE[i + 1],
      });
    }
    return pairs;
  }, []);

  const graphPoints = useMemo(() => {
    const width = 260;
    const height = 64;
    return PREVIEW_SEQUENCE.map((step, idx) => {
      const x = (idx / (PREVIEW_SEQUENCE.length - 1)) * width;
      const minCp = 12;
      const maxCp = 40;
      const norm = Math.max(0, Math.min(1, (step.evalCp - minCp) / (maxCp - minCp)));
      const y = height - 10 - norm * (height - 20);
      return { x, y, ply: step.ply };
    });
  }, []);

  const polylinePath = graphPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const activeGraphPoint = graphPoints[plyIndex];

  return (
    <div
      className="overflow-hidden rounded-xl border border-[#F4F4F4]/10 bg-[#181B20]"
      data-testid="hero-workstation-preview"
    >
      {/* Desktop Window Chrome */}
      <div className="flex items-center justify-between gap-3 border-b border-[#F4F4F4]/8 bg-[#101214] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F4F4F4]/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F4F4F4]/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F4F4F4]/15" />
          </div>
          <span className="truncate text-xs font-medium text-[#A0A6AF]">ChessCore — Ruy Lopez Analysis</span>
        </div>
        <span className="shrink-0 whitespace-nowrap text-xs font-medium text-[#82A9D6]">Concept Preview</span>
      </div>

      {/* Main Workstation Content */}
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Left: Eval Bar + Chessboard */}
        <div className="flex items-stretch gap-2.5 lg:col-span-7">
          {/* Evaluation Bar */}
          <div
            className="relative flex w-6 shrink-0 flex-col overflow-hidden rounded border border-[#F4F4F4]/10 bg-[#101214]"
            aria-label={`Engine evaluation ${current.evalLabel}`}
          >
            <div
              className="w-full bg-[#2B3038] transition-all duration-200"
              style={{ height: `${100 - whiteEvalPct}%` }}
            />
            <div
              className="w-full bg-[#E8ECEF] transition-all duration-200"
              style={{ height: `${whiteEvalPct}%` }}
            />
            <span className="pointer-events-none absolute inset-x-0 bottom-1 text-center font-mono text-[9px] font-semibold text-[#101214] tabular-nums">
              {current.evalLabel.replace('+', '')}
            </span>
          </div>

          {/* 8x8 Chessboard */}
          <div className="relative aspect-square w-full overflow-hidden rounded border border-[#F4F4F4]/10 bg-[#20242A]">
            <div className="grid h-full w-full grid-cols-8 grid-rows-8">
              {squares.map((sq) => {
                const isLastMove =
                  current.lastMove && (current.lastMove[0] === sq.square || current.lastMove[1] === sq.square);
                const baseBg = sq.isLight ? 'bg-[#363E49]' : 'bg-[#20252C]';
                const highlightBg = isLastMove ? 'ring-inset ring-2 ring-[#70B58B]/55 bg-[#70B58B]/20' : '';

                return (
                  <div
                    key={sq.square}
                    className={`relative flex items-center justify-center ${baseBg} ${highlightBg}`}
                  >
                    {sq.file === 0 && (
                      <span className="pointer-events-none absolute top-0.5 left-1 font-mono text-[9px] leading-none text-[#A0A6AF]/70">
                        {sq.rank}
                      </span>
                    )}
                    {sq.rank === 1 && (
                      <span className="pointer-events-none absolute right-1 bottom-0.5 font-mono text-[9px] leading-none text-[#A0A6AF]/70">
                        {sq.square[0]}
                      </span>
                    )}
                    {sq.piece && <ChessPieceSvg piece={sq.piece} />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Engine PVs, Move List & Eval Graph */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          {/* Engine Lines Panel */}
          <div className="rounded-lg border border-[#F4F4F4]/8 bg-[#20242A] p-3">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#F4F4F4]">
                <Cpu className="h-3.5 w-3.5 shrink-0 text-[#70B58B]" aria-hidden="true" />
                <span className="truncate whitespace-nowrap">UCI · MultiPV 3</span>
              </div>
              <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-[#A0A6AF] tabular-nums">
                d{current.depth} · {current.nodesLabel}
              </span>
            </div>
            <div className="space-y-1.5">
              {current.pvLines.map((line) => (
                <div
                  key={line.rank}
                  className="flex items-baseline gap-2 rounded bg-[#181B20] px-2 py-1.5 text-xs"
                >
                  <span
                    className={`shrink-0 font-mono font-semibold tabular-nums ${
                      line.rank === 1 ? 'text-[#70B58B]' : 'text-[#82A9D6]'
                    }`}
                  >
                    {line.evalLabel}
                  </span>
                  <span className="truncate font-mono text-[11px] text-[#A0A6AF]">{line.moves}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Move List */}
          <div className="rounded-lg border border-[#F4F4F4]/8 bg-[#20242A] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#F4F4F4]">Move List</span>
              <span className="font-mono text-[11px] text-[#A0A6AF] tabular-nums">
                Ply {current.ply}/{PREVIEW_SEQUENCE.length - 1}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 text-xs font-mono tabular-nums">
              {movePairs.map((pair) => (
                <div key={pair.moveNumber} className="grid grid-cols-[26px_1fr_1fr] items-center gap-1">
                  <span className="text-[#A0A6AF]">{pair.moveNumber}.</span>
                  {pair.white && (
                    <button
                      type="button"
                      onClick={() => setPlyIndex(pair.white!.ply)}
                      className={`rounded px-1.5 py-0.5 text-left transition-colors ${
                        plyIndex === pair.white.ply
                          ? 'bg-[#70B58B] font-semibold text-[#101214]'
                          : 'text-[#F4F4F4] hover:bg-[#181B20]'
                      }`}
                    >
                      {pair.white.moveLabel.replace(/^\d+\.\s*/, '')}
                    </button>
                  )}
                  {pair.black && (
                    <button
                      type="button"
                      onClick={() => setPlyIndex(pair.black!.ply)}
                      className={`rounded px-1.5 py-0.5 text-left transition-colors ${
                        plyIndex === pair.black.ply
                          ? 'bg-[#70B58B] font-semibold text-[#101214]'
                          : 'text-[#F4F4F4] hover:bg-[#181B20]'
                      }`}
                    >
                      {pair.black.moveLabel.replace(/^\d+\.\.\.\s*/, '')}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Playback Controls */}
            <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-[#F4F4F4]/8 pt-2">
              <button
                type="button"
                onClick={() => setPlyIndex(0)}
                disabled={plyIndex === 0}
                aria-label="Jump to starting position"
                className="flex h-8 flex-1 items-center justify-center rounded bg-[#181B20] text-[#F4F4F4] transition-colors hover:bg-[#101214] disabled:opacity-40"
              >
                <ChevronFirst className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlyIndex((p) => Math.max(0, p - 1))}
                disabled={plyIndex === 0}
                aria-label="Previous move"
                className="flex h-8 flex-1 items-center justify-center rounded bg-[#181B20] text-[#F4F4F4] transition-colors hover:bg-[#101214] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlyIndex((p) => Math.min(PREVIEW_SEQUENCE.length - 1, p + 1))}
                disabled={plyIndex === PREVIEW_SEQUENCE.length - 1}
                aria-label="Next move"
                className="flex h-8 flex-1 items-center justify-center rounded bg-[#181B20] text-[#F4F4F4] transition-colors hover:bg-[#101214] disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlyIndex(PREVIEW_SEQUENCE.length - 1)}
                disabled={plyIndex === PREVIEW_SEQUENCE.length - 1}
                aria-label="Jump to final move"
                className="flex h-8 flex-1 items-center justify-center rounded bg-[#181B20] text-[#F4F4F4] transition-colors hover:bg-[#101214] disabled:opacity-40"
              >
                <ChevronLast className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Analysis Evaluation Graph */}
          <div className="rounded-lg border border-[#F4F4F4]/8 bg-[#20242A] p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-[#F4F4F4]">Analysis Graph</span>
              <span className="font-mono text-[11px] text-[#70B58B] tabular-nums">{current.evalLabel}</span>
            </div>
            <svg viewBox="0 0 260 64" className="h-14 w-full overflow-visible" aria-label="Centipawn evaluation graph">
              <line x1="0" y1="32" x2="260" y2="32" stroke="#F4F4F4" strokeOpacity="0.14" strokeDasharray="3 3" />
              <polyline
                fill="none"
                stroke="#82A9D6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePath}
              />
              <circle cx={activeGraphPoint.x} cy={activeGraphPoint.y} r="4" fill="#70B58B" stroke="#101214" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
