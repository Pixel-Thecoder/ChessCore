import React from 'react';
import { ArrowDownToLine, ExternalLink, Play } from 'lucide-react';
import type { GitHubConfig } from '../config/site';
import { WorkstationPreview } from './WorkstationPreview';

interface HeroSectionProps {
  githubConfig: GitHubConfig;
  onOpenGitHubConfig: () => void;
  onLaunchApp?: () => void;
}

export function HeroSection({ githubConfig, onOpenGitHubConfig, onLaunchApp }: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-[#F4F4F4]/8 bg-[#101214] py-14 sm:py-20">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* Left: Hero Copy & Actions */}
        <div className="lg:col-span-5">
          <h1
            className="font-display font-bold tracking-tight text-[#F4F4F4]"
            style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.35rem)', lineHeight: 1.08 }}
          >
            Your Chess. Your Engines. Your Workspace.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A0A6AF] sm:text-lg">
            A professional, offline-first chess analysis workstation. Play, analyze, organize your games, and explore openings with the engines you choose.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#download"
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#70B58B] px-6 py-3 text-sm font-semibold text-[#101214] transition-colors duration-150 hover:bg-[#82C49B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70B58B]"
            >
              <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
              <span>Download ChessCore</span>
            </a>

            {githubConfig.isConfigured && githubConfig.repoUrl ? (
              <a
                href={githubConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#181B20] px-5 py-3 text-sm font-medium text-[#F4F4F4] transition-colors duration-150 hover:border-[#F4F4F4]/30 hover:bg-[#20242A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82A9D6]"
              >
                <span>Explore on GitHub</span>
                <ExternalLink className="h-4 w-4 text-[#A0A6AF]" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenGitHubConfig}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#181B20] px-5 py-3 text-sm font-medium text-[#F4F4F4] transition-colors duration-150 hover:border-[#F4F4F4]/30 hover:bg-[#20242A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82A9D6]"
              >
                <span>Explore on GitHub</span>
                <ExternalLink className="h-4 w-4 text-[#A0A6AF]" aria-hidden="true" />
              </button>
            )}
          </div>

          {onLaunchApp && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onLaunchApp}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#82A9D6] transition-colors hover:text-[#F4F4F4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82A9D6]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Or open ChessCore Workstation directly in your browser</span>
              </button>
            </div>
          )}

          {/* Three concise feature labels — clean unboxed typography */}
          <div className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-medium text-[#A0A6AF] sm:gap-x-3 sm:text-sm">
            <span className="whitespace-nowrap text-[#F4F4F4]">Offline-first</span>
            <span aria-hidden="true" className="text-[#70B58B]">·</span>
            <span className="whitespace-nowrap text-[#F4F4F4]">Multi-engine analysis</span>
            <span aria-hidden="true" className="text-[#70B58B]">·</span>
            <span className="whitespace-nowrap text-[#F4F4F4]">Open-source</span>
          </div>
        </div>

        {/* Right: Realistic Interactive Application Concept Preview */}
        <div className="lg:col-span-7">
          <WorkstationPreview />
        </div>
      </div>
    </section>
  );
}
