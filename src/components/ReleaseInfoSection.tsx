import React from 'react';
import { ArrowDownToLine, ExternalLink, RefreshCw } from 'lucide-react';
import type { GitHubConfig } from '../config/site';
import type { ReleasesState } from '../hooks/useGitHubReleases';
import { PLATFORM_METADATA } from '../utils/platform';

interface ReleaseInfoSectionProps {
  githubConfig: GitHubConfig;
  releaseState: ReleasesState;
  onOpenGitHubConfig: () => void;
}

export function ReleaseInfoSection({
  githubConfig,
  releaseState,
  onOpenGitHubConfig,
}: ReleaseInfoSectionProps) {
  const { status, latest, history, errorMessage, refetch } = releaseState;

  return (
    <section id="releases" className="border-b border-[#F4F4F4]/8 bg-[#101214] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Version &amp; Release Information
            </h2>
            <p className="mt-2.5 text-base text-[#A0A6AF]">
              Live release metadata, download assets, and version history retrieved directly from the GitHub Releases API.
            </p>
          </div>

          {githubConfig.isConfigured && githubConfig.releasesUrl && (
            <a
              href={githubConfig.releasesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#82A9D6] hover:underline"
            >
              <span>All Releases on GitHub</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Loading State */}
        {status === 'loading' && (
          <div className="mt-8 rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-8">
            <div className="flex items-center gap-3 text-sm text-[#A0A6AF]">
              <RefreshCw className="h-4 w-4 animate-spin text-[#70B58B]" aria-hidden="true" />
              <span>Fetching release metadata from GitHub…</span>
            </div>
          </div>
        )}

        {/* Empty / Unconfigured State */}
        {(status === 'unconfigured' || status === 'empty') && (
          <div className="mt-8 rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-[#F4F4F4]">
              No official release available yet
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A0A6AF]">
              {status === 'unconfigured'
                ? 'This site is not connected to a published GitHub repository yet. Configure VITE_GITHUB_OWNER and VITE_GITHUB_REPO (or deploy to GitHub Pages) to display verified releases, changelogs, and installer downloads.'
                : `No published releases were returned for ${githubConfig.owner}/${githubConfig.repo}. Once a release tag is published on GitHub, its assets and changelog will appear here automatically.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {githubConfig.isConfigured && githubConfig.repoUrl ? (
                <a
                  href={githubConfig.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4] hover:border-[#82A9D6]"
                >
                  <span>Open GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#82A9D6]" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenGitHubConfig}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4] hover:border-[#82A9D6]"
                >
                  <span>Configure GitHub Repository</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="mt-8 rounded-xl border border-[#F4F4F4]/12 bg-[#181B20] p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-[#F4F4F4]">
              Unable to load GitHub release data
            </h3>
            <p className="mt-2 text-sm text-[#A0A6AF]">
              {errorMessage ?? 'The GitHub API request failed.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={refetch}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] hover:bg-[#82C49B]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry Fetch</span>
              </button>
              {githubConfig.releasesUrl && (
                <a
                  href={githubConfig.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4]"
                >
                  <span>View Releases on GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Populated Live GitHub Release State */}
        {status === 'loaded' && latest && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Latest Release Details */}
            <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-6 lg:col-span-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#F4F4F4]/8 pb-4">
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-[#A0A6AF]">
                    <span className="font-mono font-semibold text-[#70B58B] tabular-nums">
                      {latest.version}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{latest.formattedDate}</span>
                    {latest.prerelease && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#82A9D6]">Pre-release</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F4F4F4]">
                    {latest.title}
                  </h3>
                </div>

                <a
                  href={latest.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#82A9D6] hover:underline"
                >
                  <span>View Release Tag</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Supported Operating Systems for this Release */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#A0A6AF]">
                <span>Published platforms:</span>
                {latest.availablePlatforms.length > 0 ? (
                  <span className="font-medium text-[#F4F4F4]">
                    {latest.availablePlatforms.map((p) => PLATFORM_METADATA[p].name).join(' · ')}
                  </span>
                ) : (
                  <span>No OS installer assets detected on this tag</span>
                )}
              </div>

              {/* Changelog */}
              <div className="mt-5">
                <h4 className="text-xs font-semibold text-[#F4F4F4]">Changelog</h4>
                <div className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#F4F4F4]/8 bg-[#101214] p-4 font-mono text-xs leading-relaxed text-[#A0A6AF]">
                  {latest.body || 'No changelog notes were included with this release.'}
                </div>
              </div>

              {/* Download Assets List */}
              {latest.totalMatchedAssets > 0 && (
                <div className="mt-5">
                  <h4 className="text-xs font-semibold text-[#F4F4F4]">Download Assets</h4>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {latest.availablePlatforms.flatMap((pid) =>
                      latest.assetsByPlatform[pid].map((asset) => (
                        <a
                          key={asset.id}
                          href={asset.downloadUrl}
                          className="flex items-center justify-between gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#20242A] px-3.5 py-2.5 text-xs transition-colors hover:border-[#70B58B]/60"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-mono font-medium text-[#F4F4F4]">{asset.name}</p>
                            <p className="mt-0.5 text-[#A0A6AF]">
                              {PLATFORM_METADATA[pid].name} · {asset.packageLabel}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-[#A0A6AF] tabular-nums">
                              {asset.formattedSize}
                            </span>
                            <ArrowDownToLine className="h-4 w-4 text-[#70B58B]" aria-hidden="true" />
                          </div>
                        </a>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Previous Releases Column */}
            <div className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-6 lg:col-span-4">
              <h3 className="font-display text-base font-semibold text-[#F4F4F4]">
                Previous Releases
              </h3>
              {history.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {history.slice(0, 6).map((rel) => (
                    <li key={rel.id}>
                      <a
                        href={rel.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#20242A] px-3.5 py-3 transition-colors hover:border-[#82A9D6]/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs font-semibold text-[#F4F4F4] tabular-nums">
                            {rel.version}
                          </p>
                          <p className="mt-0.5 text-xs text-[#A0A6AF] tabular-nums">
                            {rel.formattedDate}
                            {rel.prerelease ? ' · Pre-release' : ''}
                          </p>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A0A6AF]" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-[#A0A6AF]">
                  No earlier published releases were found in the repository history.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
