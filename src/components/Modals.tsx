import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { GitHubConfig } from '../config/site';

interface GitHubConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  githubConfig: GitHubConfig;
  onConnectRepo: (owner: string, repo: string) => void;
  onResetRepo: () => void;
}

export function GitHubConfigModal({
  isOpen,
  onClose,
  githubConfig,
  onConnectRepo,
  onResetRepo,
}: GitHubConfigModalProps) {
  const [repoInput, setRepoInput] = useState(
    githubConfig.isConfigured ? `${githubConfig.owner}/${githubConfig.repo}` : ''
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = repoInput.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
    const parts = cleaned.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1] || !/^[A-Za-z0-9_.-]+$/.test(parts[0]) || !/^[A-Za-z0-9_.-]+$/.test(parts[1])) {
      setValidationError('Enter a valid GitHub repository slug in the format owner/repository.');
      return;
    }
    setValidationError(null);
    onConnectRepo(parts[0], parts[1]);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="github-config-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101214]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#F4F4F4]/15 bg-[#181B20] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F4]/8 pb-4">
          <div>
            <h3 id="github-config-modal-title" className="font-display text-xl font-bold text-[#F4F4F4]">
              GitHub Repository Configuration
            </h3>
            <p className="mt-1 text-xs text-[#A0A6AF]">
              ChessCore never hardcodes invented repository URLs or release metadata.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close repository configuration dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] text-[#F4F4F4] hover:bg-[#101214]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-[#A0A6AF]">
          <p className="leading-relaxed">
            For production builds and GitHub Pages deployments, set <code className="font-mono text-xs text-[#F4F4F4]">VITE_GITHUB_OWNER</code> and <code className="font-mono text-xs text-[#F4F4F4]">VITE_GITHUB_REPO</code> in your environment or GitHub Actions workflow. When hosted on <code className="font-mono text-xs text-[#F4F4F4]">*.github.io/&lt;repo&gt;</code>, the repository is also detected automatically.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3 border-t border-[#F4F4F4]/8 pt-4">
            <div>
              <label htmlFor="github-repo-input" className="block text-xs font-medium text-[#F4F4F4]">
                Preview live releases from a GitHub repository
              </label>
              <input
                id="github-repo-input"
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="owner/repository"
                className="mt-1.5 w-full rounded-lg border border-[#F4F4F4]/15 bg-[#101214] px-3.5 py-2.5 font-mono text-sm text-[#F4F4F4] placeholder-[#A0A6AF]/50 focus:border-[#70B58B] focus:outline-none"
              />
              {validationError && (
                <p className="mt-1.5 text-xs text-[#82A9D6]">{validationError}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              {githubConfig.isConfigured && (
                <button
                  type="button"
                  onClick={() => {
                    onResetRepo();
                    setRepoInput('');
                    onClose();
                  }}
                  className="min-h-10 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#A0A6AF] hover:text-[#F4F4F4]"
                >
                  Clear Override
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] hover:bg-[#82C49B]"
              >
                Connect Repository
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface LegalInfoModalProps {
  topic: 'license' | 'privacy' | null;
  onClose: () => void;
}

export function LegalInfoModal({ topic, onClose }: LegalInfoModalProps) {
  if (!topic) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101214]/88 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[#F4F4F4]/15 bg-[#181B20] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F4]/8 pb-4">
          <h3 id="legal-modal-title" className="font-display text-xl font-bold text-[#F4F4F4]">
            {topic === 'license' ? 'Project License Information' : 'Privacy Information'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close information dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] text-[#F4F4F4] hover:bg-[#101214]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#A0A6AF]">
          {topic === 'license' ? (
            <>
              <p>
                ChessCore is designed as an open-source desktop chess workstation. Once the official project repository is linked and published, the authoritative license text resides in the repository <code className="font-mono text-xs text-[#F4F4F4]">LICENSE</code> file.
              </p>
              <p>
                Third-party UCI chess engines (such as Stockfish or Torch) remain governed by their own respective licenses and distribution terms.
              </p>
            </>
          ) : (
            <>
              <p>
                This official ChessCore website is a static web application. It requires no user account, uses no analytics trackers, and collects no personal telemetry.
              </p>
              <p>
                When connected to a GitHub repository, your browser makes read-only requests directly to GitHub’s public Releases API (<code className="font-mono text-xs text-[#F4F4F4]">api.github.com</code>) to retrieve verified version tags and installer links.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-[#F4F4F4]/8 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] hover:bg-[#82C49B]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
