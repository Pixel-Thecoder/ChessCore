import React from 'react';
import type { ShowcaseViewId } from '../data/showcase';

interface ThumbnailProps {
  viewId: ShowcaseViewId;
  large?: boolean;
}

function MiniBoard({ accentSquare }: { accentSquare?: number }) {
  return (
    <div className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded border border-[#F4F4F4]/10">
      {Array.from({ length: 64 }, (_, idx) => {
        const row = Math.floor(idx / 8);
        const col = idx % 8;
        const isLight = (row + col) % 2 === 0;
        const isHighlight = idx === accentSquare;
        return (
          <div
            key={idx}
            className={`${
              isHighlight
                ? 'bg-[#70B58B]/45'
                : isLight
                  ? 'bg-[#363E49]'
                  : 'bg-[#20252C]'
            } flex items-center justify-center`}
          >
            {(row === 1 || row === 6) && (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  row === 1 ? 'bg-[#101214] ring-1 ring-[#A0A6AF]/60' : 'bg-[#F4F4F4]'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ShowcaseThumbnail({ viewId, large = false }: ThumbnailProps) {
  const heightClass = large ? 'min-h-[260px] p-5' : 'h-48 p-3.5';

  switch (viewId) {
    case 'dashboard':
      return (
        <div className={`${heightClass} flex flex-col justify-between rounded-lg border border-[#F4F4F4]/8 bg-[#101214]`}>
          <div className="flex items-center justify-between border-b border-[#F4F4F4]/8 pb-2">
            <span className="font-mono text-[11px] text-[#F4F4F4]">Workspace Home</span>
            <span className="font-mono text-[10px] text-[#70B58B]">Local Storage</span>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2.5 py-2.5">
            <div className="rounded border border-[#70B58B]/30 bg-[#181B20] p-2">
              <div className="h-2 w-10 rounded bg-[#70B58B]" />
              <div className="mt-2 h-2 w-16 rounded bg-[#F4F4F4]/25" />
              <div className="mt-1 h-1.5 w-12 rounded bg-[#A0A6AF]/30" />
            </div>
            <div className="rounded border border-[#F4F4F4]/8 bg-[#181B20] p-2">
              <div className="h-2 w-10 rounded bg-[#82A9D6]" />
              <div className="mt-2 h-2 w-14 rounded bg-[#F4F4F4]/25" />
              <div className="mt-1 h-1.5 w-11 rounded bg-[#A0A6AF]/30" />
            </div>
            <div className="rounded border border-[#F4F4F4]/8 bg-[#181B20] p-2">
              <div className="h-2 w-8 rounded bg-[#F4F4F4]/50" />
              <div className="mt-2 h-2 w-14 rounded bg-[#F4F4F4]/25" />
              <div className="mt-1 h-1.5 w-10 rounded bg-[#A0A6AF]/30" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded bg-[#181B20] px-2.5 py-1.5 font-mono text-[10px] text-[#A0A6AF]">
              sicilian_studies.pgn
            </div>
            <div className="rounded bg-[#181B20] px-2.5 py-1.5 font-mono text-[10px] text-[#A0A6AF]">
              white_1e4_repertoire
            </div>
          </div>
        </div>
      );

    case 'gameplay':
      return (
        <div className={`${heightClass} grid grid-cols-12 gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214]`}>
          <div className="col-span-7 flex items-center justify-center">
            <div className={large ? 'w-full max-w-[200px]' : 'w-full max-w-[160px]'}>
              <MiniBoard accentSquare={28} />
            </div>
          </div>
          <div className="col-span-5 flex flex-col justify-between">
            <div className="rounded bg-[#181B20] p-2 font-mono text-[11px] tabular-nums">
              <div className="text-[#A0A6AF]">Engine</div>
              <div className="mt-0.5 text-sm font-semibold text-[#F4F4F4]">14:28</div>
            </div>
            <div className="space-y-1 font-mono text-[10px] text-[#A0A6AF] tabular-nums">
              <div>1. e4 c5</div>
              <div>2. Nf3 d6</div>
              <div className="text-[#70B58B]">3. d4 cxd4</div>
            </div>
            <div className="rounded border border-[#70B58B]/40 bg-[#181B20] p-2 font-mono text-[11px] tabular-nums">
              <div className="text-[#70B58B]">You</div>
              <div className="mt-0.5 text-sm font-semibold text-[#F4F4F4]">14:42</div>
            </div>
          </div>
        </div>
      );

    case 'engine-analysis':
      return (
        <div className={`${heightClass} grid grid-cols-12 gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214]`}>
          <div className="col-span-1 flex flex-col overflow-hidden rounded bg-[#2B3038]">
            <div className="h-[42%] bg-[#2B3038]" />
            <div className="h-[58%] bg-[#E8ECEF]" />
          </div>
          <div className="col-span-6 flex items-center justify-center">
            <div className={large ? 'w-full max-w-[190px]' : 'w-full max-w-[140px]'}>
              <MiniBoard accentSquare={35} />
            </div>
          </div>
          <div className="col-span-5 flex flex-col justify-between font-mono text-[10px]">
            <div className="space-y-1.5">
              <div className="flex justify-between text-[#70B58B]">
                <span>+0.48</span>
                <span>d31</span>
              </div>
              <div className="rounded bg-[#181B20] p-1.5 text-[#A0A6AF]">
                11. Bg5 Nbd7 12. Qd2
              </div>
            </div>
            <svg viewBox="0 0 100 32" className="h-8 w-full">
              <line x1="0" y1="16" x2="100" y2="16" stroke="#F4F4F4" strokeOpacity="0.15" />
              <polyline fill="none" stroke="#70B58B" strokeWidth="2" points="0,16 20,14 40,12 60,18 80,10 100,8" />
            </svg>
          </div>
        </div>
      );

    case 'multi-engine':
      return (
        <div className={`${heightClass} flex flex-col justify-center gap-2.5 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] font-mono text-[10px] tabular-nums`}>
          <div className="flex items-center justify-between text-[#A0A6AF]">
            <span>Parallel Engine Comparison</span>
            <span>Position #14</span>
          </div>
          <div className="rounded border border-[#70B58B]/30 bg-[#181B20] p-3">
            <div className="flex justify-between">
              <span className="font-semibold text-[#70B58B]">Engine A · Stockfish</span>
              <span className="text-[#F4F4F4]">+0.64 · d32</span>
            </div>
            <div className="mt-1 truncate text-[#A0A6AF]">14. Nd5 Nxd5 15. exd5 f5 16. c4</div>
          </div>
          <div className="rounded border border-[#82A9D6]/30 bg-[#181B20] p-3">
            <div className="flex justify-between">
              <span className="font-semibold text-[#82A9D6]">Engine B · Torch</span>
              <span className="text-[#F4F4F4]">+0.59 · d30</span>
            </div>
            <div className="mt-1 truncate text-[#A0A6AF]">14. Nd5 Nxd5 15. exd5 Bf5 16. Bd3</div>
          </div>
        </div>
      );

    case 'game-database':
      return (
        <div className={`${heightClass} flex flex-col justify-center gap-2.5 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] font-mono text-[10px] tabular-nums`}>
          <div className="flex items-center justify-between border-b border-[#F4F4F4]/8 pb-2 text-[#A0A6AF]">
            <span>ECO</span>
            <span>Matchup</span>
            <span>Result</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2 text-[#F4F4F4]">
              <span className="text-[#70B58B]">C88</span>
              <span className="truncate px-2">White vs. Black</span>
              <span>1-0</span>
            </div>
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2 text-[#A0A6AF]">
              <span className="text-[#82A9D6]">B90</span>
              <span className="truncate px-2">Study Game #12</span>
              <span>1/2-1/2</span>
            </div>
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2 text-[#A0A6AF]">
              <span className="text-[#82A9D6]">D37</span>
              <span className="truncate px-2">Club Classical</span>
              <span>0-1</span>
            </div>
          </div>
        </div>
      );

    case 'opening-repertoire':
      return (
        <div className={`${heightClass} flex flex-col justify-center gap-2.5 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] font-mono text-[10px] tabular-nums`}>
          <div className="flex justify-between text-[#A0A6AF]">
            <span>White Repertoire · 1. e4</span>
            <span className="text-[#70B58B]">Drill Ready</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2">
              <span className="text-[#F4F4F4]">1... e5 · 2. Nf3 Nc6 3. Bb5</span>
              <span className="text-[#70B58B]">44% / 32% / 24%</span>
            </div>
            <div className="ml-4 flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2">
              <span className="text-[#A0A6AF]">3... a6 4. Ba4 Nf6</span>
              <span className="text-[#82A9D6]">48% / 30% / 22%</span>
            </div>
            <div className="ml-4 flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2">
              <span className="text-[#A0A6AF]">3... Nf6 4. O-O</span>
              <span className="text-[#82A9D6]">41% / 38% / 21%</span>
            </div>
          </div>
        </div>
      );

    case 'engine-manager':
      return (
        <div className={`${heightClass} flex flex-col justify-center gap-2.5 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] font-mono text-[10px] tabular-nums`}>
          <div className="flex items-center justify-between border-b border-[#F4F4F4]/8 pb-2">
            <span className="text-[#F4F4F4]">UCI Engine Profile</span>
            <span className="text-[#70B58B]">uciok</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2">
              <span className="text-[#A0A6AF]">Threads</span>
              <span className="text-[#F4F4F4]">8</span>
            </div>
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2">
              <span className="text-[#A0A6AF]">Hash (MB)</span>
              <span className="text-[#F4F4F4]">1024</span>
            </div>
            <div className="flex items-center justify-between rounded bg-[#181B20] px-2.5 py-2">
              <span className="text-[#A0A6AF]">MultiPV</span>
              <span className="text-[#F4F4F4]">3</span>
            </div>
          </div>
        </div>
      );

    case 'position-editor':
    default:
      return (
        <div className={`${heightClass} grid grid-cols-12 gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214]`}>
          <div className="col-span-6 flex items-center justify-center">
            <div className={large ? 'w-full max-w-[190px]' : 'w-full max-w-[140px]'}>
              <MiniBoard accentSquare={20} />
            </div>
          </div>
          <div className="col-span-6 flex flex-col justify-center gap-2.5 font-mono text-[10px]">
            <div className="grid grid-cols-3 gap-1">
              {['K', 'Q', 'R', 'B', 'N', 'P'].map((p) => (
                <div key={p} className="rounded bg-[#181B20] py-1.5 text-center text-[#F4F4F4]">
                  {p}
                </div>
              ))}
            </div>
            <div className="rounded bg-[#181B20] p-2 text-[#A0A6AF]">
              Castling: K Q k q
            </div>
            <div className="truncate rounded bg-[#181B20] p-2 text-[#70B58B]">
              4k3/8/8/8/4P3/8/8/4K3 w - -
            </div>
          </div>
        </div>
      );
  }
}
