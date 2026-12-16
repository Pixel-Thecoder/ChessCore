import React, { useMemo, useState } from 'react';
import { BookOpen, Play } from 'lucide-react';
import { OPENING_REPERTOIRE_LINES, type OpeningLine } from '../../engine/openingsAndGames';

interface RepertoireViewProps {
  onLoadOpening: (line: OpeningLine) => void;
}

export function RepertoireView({ onLoadOpening }: RepertoireViewProps) {
  const [sideFilter, setSideFilter] = useState<'All' | 'White' | 'Black'>('All');

  const lines = useMemo(() => {
    if (sideFilter === 'All') return OPENING_REPERTOIRE_LINES;
    return OPENING_REPERTOIRE_LINES.filter((l) => l.side === sideFilter);
  }, [sideFilter]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F4F4]/10 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F4]">
            Opening Repertoire Explorer
          </h1>
          <p className="mt-1 text-sm text-[#A0A6AF]">
            Inspect curated White and Black opening lines and launch them directly on the analysis board.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#F4F4F4]/10 bg-[#181B20] p-0.5">
          {(['All', 'White', 'Black'] as const).map((side) => (
            <button
              key={side}
              type="button"
              onClick={() => setSideFilter(side)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                sideFilter === side
                  ? 'bg-[#70B58B] font-semibold text-[#101214]'
                  : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
              }`}
            >
              {side}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {lines.map((line) => (
          <article
            key={line.eco + line.name}
            className="flex flex-col justify-between rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#82A9D6]">
                  ECO {line.eco}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A0A6AF]">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      line.side === 'White'
                        ? 'bg-[#F4F4F4]'
                        : 'border border-[#A0A6AF] bg-[#101214]'
                    }`}
                  />
                  {line.side}
                </span>
              </div>

              <h2 className="mt-2 font-display text-lg font-semibold text-[#F4F4F4]">
                {line.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#A0A6AF]">{line.description}</p>

              <div className="mt-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] px-3 py-2 font-mono text-xs text-[#F4F4F4]">
                {line.moves
                  .map((m, idx) => (idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ${m}` : m))
                  .join(' ')}
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex justify-between font-mono text-[11px] text-[#A0A6AF] tabular-nums">
                <span>W {line.stats.whiteWin}%</span>
                <span>D {line.stats.draw}%</span>
                <span>B {line.stats.blackWin}%</span>
              </div>
              <div className="flex h-2 overflow-hidden rounded-full bg-[#101214]">
                <div className="bg-[#F4F4F4]" style={{ width: `${line.stats.whiteWin}%` }} />
                <div className="bg-[#A0A6AF]/50" style={{ width: `${line.stats.draw}%` }} />
                <div className="bg-[#2D333B]" style={{ width: `${line.stats.blackWin}%` }} />
              </div>

              <button
                type="button"
                onClick={() => onLoadOpening(line)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] transition-colors hover:bg-[#82C49B]"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Load into Board</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#F4F4F4]/8 bg-[#181B20] px-4 py-3 text-xs text-[#A0A6AF]">
        <BookOpen className="h-4 w-4 shrink-0 text-[#70B58B]" />
        <span>
          ECO classification also updates automatically in real time as you play or step through moves in Play &amp; Analyze.
        </span>
      </div>
    </div>
  );
}
