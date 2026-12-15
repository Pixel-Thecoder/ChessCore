import React from 'react';
import { Cpu, Layers, Terminal } from 'lucide-react';

const ENGINES = [
  {
    name: 'Stockfish',
    role: 'Default recommended engine',
    description:
      'Powerful open-source chess engine designed for deep tactical calculation and endgame precision.',
    details: [
      'Available in compatible native builds for major desktop operating systems',
      'Supports AVX2, BMI2, NEON, and Apple Silicon binaries depending on release build',
      'Full MultiPV, Hash, Threads, and NNUE evaluation support via UCI',
    ],
    accent: 'text-[#70B58B]',
  },
  {
    name: 'Torch',
    role: 'Additional engine option',
    description:
      'High-strength analytical engine option for cross-checking evaluations and comparing candidate lines.',
    details: [
      'Requires a compatible UCI binary build for your operating system',
      'Configure threads and hash independently inside Engine Manager',
      'Run alongside other engines in Multi-Engine Analysis mode',
    ],
    accent: 'text-[#82A9D6]',
  },
  {
    name: 'Other UCI Engines',
    role: 'Extensible external engines',
    description:
      'Extend ChessCore with any compatible external chess engine that implements the Universal Chess Interface.',
    details: [
      'Register local executables directly from your filesystem',
      'Automatic UCI handshake detects supported engine parameters',
      'Compatibility varies by engine author, OS, and CPU instruction set',
    ],
    accent: 'text-[#F4F4F4]',
  },
];

export function EnginesSection() {
  return (
    <section id="engines" className="border-b border-[#F4F4F4]/8 bg-[#181B20] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Bring Your Own Intelligence
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#A0A6AF]">
              ChessCore supports compatible UCI chess engines running locally on your hardware. Choose the engine builds that match your operating system and analysis workflow without locking into a single provider.
            </p>
          </div>

          {/* UCI Protocol Explanation */}
          <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#101214] p-5 lg:col-span-5">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F4F4F4]">
              <Terminal className="h-4 w-4 text-[#82A9D6]" aria-hidden="true" />
              <span>What is the UCI Protocol?</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#A0A6AF]">
              The Universal Chess Interface (UCI) is an open text protocol that lets a desktop GUI communicate with an external chess engine process over standard input/output—sending board positions (<code className="font-mono text-[#F4F4F4]">position fen</code>) and receiving search depth, evaluations, and principal variations (<code className="font-mono text-[#F4F4F4]">info pv</code>).
            </p>
          </div>
        </div>

        {/* Three Engine Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ENGINES.map((engine) => (
            <div
              key={engine.name}
              className="flex flex-col justify-between rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[#F4F4F4]">
                    {engine.name}
                  </h3>
                  <Cpu className={`h-5 w-5 ${engine.accent}`} aria-hidden="true" />
                </div>
                <p className={`mt-1 text-xs font-medium ${engine.accent}`}>{engine.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#A0A6AF]">
                  {engine.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#F4F4F4]/8 pt-4 text-xs leading-relaxed text-[#A0A6AF]">
                  {engine.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#70B58B]" aria-hidden="true" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Honest Platform Compatibility Notice */}
        <div className="mt-8 flex flex-col gap-3 rounded-xl border border-[#F4F4F4]/8 bg-[#101214] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[#82A9D6]" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium text-[#F4F4F4]">
                Engine Compatibility Depends on OS &amp; CPU Architecture
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A0A6AF]">
                Not every chess engine binary is distributed for every operating system or CPU instruction set. ChessCore connects to native UCI executables compiled for your machine (Windows x64/ARM64, macOS Apple Silicon/Intel, or Linux).
              </p>
            </div>
          </div>
          <a
            href="#documentation"
            className="shrink-0 whitespace-nowrap text-xs font-medium text-[#70B58B] hover:underline"
          >
            Read Engine Setup Guide
          </a>
        </div>
      </div>
    </section>
  );
}
