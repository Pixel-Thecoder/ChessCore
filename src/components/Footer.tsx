import React from 'react';
import type { GitHubConfig } from '../config/site';
import { ChessCoreLogo } from './ChessIcons';

interface FooterProps {
  githubConfig: GitHubConfig;
  onOpenGitHubConfig: () => void;
  onOpenInfoModal: (topic: 'license' | 'privacy') => void;
}

export function Footer({ githubConfig, onOpenGitHubConfig, onOpenInfoModal }: FooterProps) {
  const isConfigured = githubConfig.isConfigured && Boolean(githubConfig.repoUrl);

  return (
    <footer className="bg-[#101214] py-12">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-8 border-b border-[#F4F4F4]/8 pb-10 md:flex-row md:items-start md:justify-between">
          <div>
            <a href="#top" className="inline-flex items-center gap-2.5 text-[#F4F4F4]">
              <ChessCoreLogo className="h-7 w-7" />
              <span className="font-display text-base font-semibold tracking-tight">ChessCore</span>
            </a>
            <p className="mt-2.5 text-sm text-[#A0A6AF]">
              Your Chess. Your Engines. Your Workspace.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#A0A6AF]">
            <a href="#top" className="transition-colors hover:text-[#F4F4F4]">
              Home
            </a>
            <a href="#features" className="transition-colors hover:text-[#F4F4F4]">
              Features
            </a>
            <a href="#download" className="transition-colors hover:text-[#F4F4F4]">
              Download
            </a>
            <a href="#documentation" className="transition-colors hover:text-[#F4F4F4]">
              Documentation
            </a>
            <a href="#releases" className="transition-colors hover:text-[#F4F4F4]">
              Releases
            </a>
            {isConfigured && githubConfig.repoUrl ? (
              <a
                href={githubConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F4F4F4]"
              >
                GitHub
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenGitHubConfig}
                className="transition-colors hover:text-[#F4F4F4]"
              >
                GitHub
              </button>
            )}
            {isConfigured && githubConfig.issuesUrl ? (
              <a
                href={githubConfig.issuesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F4F4F4]"
              >
                Issues
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenGitHubConfig}
                className="transition-colors hover:text-[#F4F4F4]"
              >
                Issues
              </button>
            )}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-4 text-xs text-[#A0A6AF] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <p>© ChessCore. All rights reserved.</p>
            <span aria-hidden="true" className="text-[#70B58B]">·</span>
            <p className="font-medium text-[#F4F4F4]">Powered by JNC Official</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {isConfigured && githubConfig.repoUrl ? (
              <a
                href={githubConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F4F4F4]"
              >
                GitHub Repository
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenGitHubConfig}
                className="transition-colors hover:text-[#F4F4F4]"
              >
                GitHub Configuration
              </button>
            )}

            {isConfigured && githubConfig.licenseUrl ? (
              <a
                href={githubConfig.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#F4F4F4]"
              >
                License
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenInfoModal('license')}
                className="transition-colors hover:text-[#F4F4F4]"
              >
                License
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenInfoModal('privacy')}
              className="transition-colors hover:text-[#F4F4F4]"
            >
              Privacy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
