import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ReleasesState } from '../hooks/useGitHubReleases';
import { PLATFORM_METADATA } from '../utils/platform';

interface FaqSectionProps {
  releaseState: ReleasesState;
}

export function FaqSection({ releaseState }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const platformAvailabilityAnswer = useMemo(() => {
    if (releaseState.status === 'loaded' && releaseState.latest) {
      const available = releaseState.latest.availablePlatforms;
      if (available.length > 0) {
        const names = available.map((p) => PLATFORM_METADATA[p].name).join(', ');
        return `Yes — the latest published release (${releaseState.latest.version}) includes builds for ${names}. Check the Download section or GitHub Releases for exact package formats.`;
      }
      return `Release ${releaseState.latest.version} is published on GitHub, though no OS-matched desktop packages were attached to that tag yet.`;
    }
    return 'ChessCore targets Windows, macOS, and Linux desktop builds. Published macOS and Linux availability will appear automatically in the Download section once an official release is published on GitHub.';
  }, [releaseState]);

  const faqs = useMemo(
    () => [
      {
        question: 'Is ChessCore free?',
        answer:
          'ChessCore is being developed as an open-source desktop chess workstation. Final licensing terms and distribution details are governed by the project license published in the official GitHub repository once established.',
      },
      {
        question: 'Does ChessCore work offline?',
        answer:
          'Yes. Core features—playing locally, running installed UCI chess engines, managing PGN game databases, studying opening repertoires, and editing FEN positions—are designed to operate offline after installation and engine setup.',
      },
      {
        question: 'Can I use Stockfish or Lc0?',
        answer:
          'Yes. Stockfish 19 NNUE (WebAssembly) and Leela Chess Zero (Lc0 v0.34 WASM) are built directly into ChessCore automatically with no extra download required, and the desktop app also supports attaching custom native Stockfish, Lc0 GPU, or Torch binaries.',
      },
      {
        question: 'Can I add other engines?',
        answer:
          'Yes. Any chess engine binary that implements the standard Universal Chess Interface (UCI) protocol and matches your operating system can be registered and configured inside Engine Manager.',
      },
      {
        question: 'Does ChessCore require an account?',
        answer:
          'No. Core desktop functionality does not require signing in, creating an online profile, or connecting to a remote server.',
      },
      {
        question: 'Is ChessCore available on macOS and Linux?',
        answer: platformAvailabilityAnswer,
      },
      {
        question: 'Can I import PGN games?',
        answer:
          'Yes. Importing, indexing, searching, annotating, and exporting standard PGN files is part of the ChessCore Game Database workflow as implemented in each released desktop build.',
      },
    ],
    [platformAvailabilityAnswer]
  );

  return (
    <section id="faq" className="border-b border-[#F4F4F4]/8 bg-[#181B20] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#A0A6AF]">
              Clear answers on licensing, offline workflows, engine support, and platform availability.
            </p>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const buttonId = `faq-button-${idx}`;

              return (
                <div
                  key={item.question}
                  className="rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] transition-colors"
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-semibold text-[#F4F4F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70B58B]"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#A0A6AF] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#70B58B]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[#F4F4F4]/8 px-5 py-4 text-sm leading-relaxed text-[#A0A6AF]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
