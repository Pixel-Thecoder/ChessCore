import React from 'react';
import {
  BookOpen,
  Compass,
  Cpu,
  Database,
  Grid2x2Plus,
  HardDrive,
  Sliders,
  Swords,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'Play Chess',
    description: 'Play locally against another person or against powerful chess engines.',
    icon: Swords,
  },
  {
    title: 'Multi-Engine Analysis',
    description: 'Analyze positions using Stockfish and other compatible UCI engines.',
    icon: Cpu,
  },
  {
    title: 'Game Database',
    description: 'Import, organize, search, annotate, and review PGN collections.',
    icon: Database,
  },
  {
    title: 'Opening Explorer',
    description: 'Explore chess openings using locally stored databases.',
    icon: Compass,
  },
  {
    title: 'Opening Repertoire',
    description: 'Build and practice your personal White and Black opening repertoires.',
    icon: BookOpen,
  },
  {
    title: 'Position Editor',
    description: 'Create custom positions, edit pieces, and import or export FEN.',
    icon: Grid2x2Plus,
  },
  {
    title: 'Offline First',
    description: 'Use core features without requiring an internet connection.',
    icon: HardDrive,
  },
  {
    title: 'Engine Manager',
    description: 'Install, configure, and manage compatible chess engines.',
    icon: Sliders,
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="border-b border-[#F4F4F4]/8 bg-[#101214] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
            Everything You Need for Serious Chess
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#A0A6AF]">
            Built around fast local storage and native engine execution, ChessCore brings study, database management, and post-mortem analysis into one focused desktop workspace.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex flex-col rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-6 transition-colors duration-150 hover:border-[#F4F4F4]/18"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4F4F4]/10 bg-[#181B20] text-[#70B58B]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-[#F4F4F4]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A0A6AF]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
