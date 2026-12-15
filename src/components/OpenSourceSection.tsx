import React from 'react';
import { Bug, Code2, GitPullRequest, History } from 'lucide-react';
import type { GitHubConfig } from '../config/site';

interface OpenSourceSectionProps {
  githubConfig: GitHubConfig;
  onOpenGitHubConfig: () => void;
}

export function OpenSourceSection({ githubConfig, onOpenGitHubConfig }: OpenSourceSectionProps) {
  const isConfigured = githubConfig.isConfigured && Boolean(githubConfig.repoUrl);

  return (
    <section id="open-source" className="border-b border-[#F4F4F4]/8 bg-[#181B20] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Built for Chess. Open to Everyone.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A0A6AF]">
              ChessCore is designed as an open-source desktop chess workstation, giving players control over their games, engines, and analysis workflow.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {isConfigured && githubConfig.repoUrl ? (
                <a
                  href={githubConfig.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#70B58B] px-5 py-2.5 text-sm font-semibold text-[#101214] transition-colors hover:bg-[#82C49B]"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>View Source Code</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenGitHubConfig}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#70B58B] px-5 py-2.5 text-sm font-semibold text-[#101214] transition-colors hover:bg-[#82C49B]"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>View Source Code</span>
                </button>
              )}

              {isConfigured && githubConfig.contributingUrl ? (
                <a
                  href={githubConfig.contributingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-5 py-2.5 text-sm font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/30"
                >
                  <GitPullRequest className="h-4 w-4 text-[#82A9D6]" aria-hidden="true" />
                  <span>Contribute on GitHub</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenGitHubConfig}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-5 py-2.5 text-sm font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/30"
                >
                  <GitPullRequest className="h-4 w-4 text-[#82A9D6]" aria-hidden="true" />
                  <span>Contribute on GitHub</span>
                </button>
              )}

              {isConfigured && githubConfig.issuesUrl ? (
                <a
                  href={githubConfig.issuesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-5 py-2.5 text-sm font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/30"
                >
                  <Bug className="h-4 w-4 text-[#A0A6AF]" aria-hidden="true" />
                  <span>Report an Issue</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenGitHubConfig}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-5 py-2.5 text-sm font-medium text-[#F4F4F4] transition-colors hover:border-[#F4F4F4]/30"
                >
                  <Bug className="h-4 w-4 text-[#A0A6AF]" aria-hidden="true" />
                  <span>Report an Issue</span>
                </button>
              )}
            </div>
          </div>

          {/* Open-Source Pillars */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F4F4F4]">Transparent Source Code</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A0A6AF]">
                Inspect how PGN files, FEN states, and local UCI engine pipes are handled without hidden telemetry.
              </p>
            </div>
            <div className="rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F4F4F4]">Contribution Guidelines</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A0A6AF]">
                Clear pull request workflow, coding standards, and reproducible issue templates in the repository.
              </p>
            </div>
            <div className="rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-5">
              <h3 className="font-display text-sm font-semibold text-[#F4F4F4]">Public Issue Tracking</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A0A6AF]">
                Report platform-specific bugs, request keyboard shortcuts, or verify known engine compatibility notes.
              </p>
            </div>
            <a
              href="#releases"
              className="flex flex-col justify-between rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-5 transition-colors hover:border-[#70B58B]/50"
            >
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4F4F4]">Release History</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A0A6AF]">
                  Track official version tags, changelogs, and checksummed binaries directly from GitHub Releases.
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#70B58B]">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Jump to Releases</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
