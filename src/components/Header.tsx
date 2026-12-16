import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { GitHubConfig } from '../config/site';
import { ChessCoreLogo } from './ChessIcons';

interface HeaderProps {
  githubConfig: GitHubConfig;
  onOpenGitHubConfig: () => void;
  onLaunchApp?: () => void;
}

const NAV_ITEMS = [
  { label: 'Features', href: '#features' },
  { label: 'Engines', href: '#engines' },
  { label: 'Screenshots', href: '#screenshots' },
  { label: 'Documentation', href: '#documentation' },
  { label: 'FAQ', href: '#faq' },
];

export function Header({ githubConfig, onOpenGitHubConfig, onLaunchApp }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F4F4F4]/8 bg-[#101214]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#F4F4F4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#70B58B]"
        >
          <ChessCoreLogo className="h-8 w-8 shrink-0" />
          <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">ChessCore</span>
        </a>

        {/* Zone 2: Center navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#A0A6AF] transition-colors duration-150 hover:text-[#F4F4F4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#70B58B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Right actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          {onLaunchApp && (
            <button
              type="button"
              onClick={onLaunchApp}
              className="hidden lg:inline-flex whitespace-nowrap shrink-0 items-center rounded-lg border border-[#82A9D6]/35 bg-[#181B20] px-3 py-2 text-xs font-medium text-[#82A9D6] transition-colors duration-150 hover:border-[#82A9D6]/60 hover:bg-[#20242A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82A9D6]"
            >
              Launch App
            </button>
          )}

          {githubConfig.isConfigured && githubConfig.repoUrl ? (
            <a
              href={githubConfig.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex whitespace-nowrap shrink-0 items-center rounded-lg border border-[#F4F4F4]/12 bg-[#181B20] px-3.5 py-2 text-xs font-medium text-[#F4F4F4] transition-colors duration-150 hover:border-[#F4F4F4]/25 hover:bg-[#20242A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82A9D6]"
            >
              GitHub
            </a>
          ) : (
            <button
              type="button"
              onClick={onOpenGitHubConfig}
              className="hidden sm:inline-flex whitespace-nowrap shrink-0 items-center rounded-lg border border-[#F4F4F4]/12 bg-[#181B20] px-3.5 py-2 text-xs font-medium text-[#F4F4F4] transition-colors duration-150 hover:border-[#F4F4F4]/25 hover:bg-[#20242A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#82A9D6]"
            >
              GitHub
            </button>
          )}

          <a
            href="#download"
            className="hidden sm:inline-flex whitespace-nowrap shrink-0 items-center rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] transition-colors duration-150 hover:bg-[#82C49B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70B58B]"
          >
            Download
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#181B20] text-[#F4F4F4] transition-colors hover:bg-[#20242A] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-menu"
          className="border-t border-[#F4F4F4]/8 bg-[#181B20] px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#F4F4F4] transition-colors hover:bg-[#20242A]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#F4F4F4]/8 pt-4">
            {onLaunchApp && (
              <button
                type="button"
                onClick={() => {
                  handleNavClick();
                  onLaunchApp();
                }}
                className="flex min-h-11 items-center justify-center rounded-lg border border-[#82A9D6]/40 bg-[#20242A] px-4 text-sm font-medium text-[#82A9D6]"
              >
                Launch Web Workstation
              </button>
            )}
            {githubConfig.isConfigured && githubConfig.repoUrl ? (
              <a
                href={githubConfig.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleNavClick}
                className="flex min-h-11 items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-4 text-sm font-medium text-[#F4F4F4]"
              >
                GitHub
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  handleNavClick();
                  onOpenGitHubConfig();
                }}
                className="flex min-h-11 items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-4 text-sm font-medium text-[#F4F4F4]"
              >
                GitHub
              </button>
            )}
            <a
              href="#download"
              onClick={handleNavClick}
              className="flex min-h-11 items-center justify-center rounded-lg bg-[#70B58B] px-4 text-sm font-semibold text-[#101214]"
            >
              Download ChessCore
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
