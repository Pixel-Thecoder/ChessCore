import React from 'react';
import { ArrowDownToLine, ExternalLink, FileText, MonitorCheck, RefreshCw } from 'lucide-react';
import type { GitHubConfig } from '../config/site';
import type { ReleasesState } from '../hooks/useGitHubReleases';
import {
  PLATFORM_METADATA,
  PLATFORM_ORDER,
  type ArchitectureId,
  type PlatformId,
} from '../utils/platform';
import { selectPrimaryAsset } from '../utils/releases';
import { PlatformIcon } from './ChessIcons';

interface DownloadSectionProps {
  detectedPlatform: PlatformId;
  detectedArch: ArchitectureId;
  selectedPlatform: PlatformId;
  onSelectPlatform: (platform: PlatformId) => void;
  githubConfig: GitHubConfig;
  releaseState: ReleasesState;
  onOpenGitHubConfig: () => void;
}

export function DownloadSection({
  detectedPlatform,
  detectedArch,
  selectedPlatform,
  onSelectPlatform,
  githubConfig,
  releaseState,
  onOpenGitHubConfig,
}: DownloadSectionProps) {
  const { status, latest, errorMessage, refetch } = releaseState;
  const activeMeta = PLATFORM_METADATA[selectedPlatform];
  const hasRelease = status === 'loaded' && latest !== null;

  return (
    <section id="download" className="border-b border-[#F4F4F4]/8 bg-[#181B20] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Header & Platform Switcher */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Get ChessCore
            </h2>
            <p className="mt-2.5 text-base text-[#A0A6AF]">
              Your chess workspace, ready for your desktop.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A0A6AF]">
              <MonitorCheck className="h-4 w-4 text-[#70B58B]" aria-hidden="true" />
              <span>
                Detected system: <strong className="font-medium text-[#F4F4F4]">{PLATFORM_METADATA[detectedPlatform].name}</strong>
                {detectedArch !== 'unknown' ? ` (${detectedArch.toUpperCase()})` : ''}
              </span>
              {hasRelease && latest && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#70B58B] tabular-nums">{latest.version}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{latest.formattedDate}</span>
                </>
              )}
            </div>
          </div>

          {/* Manual Platform Selector Tabs */}
          <div
            role="tablist"
            aria-label="Select target operating system"
            className="inline-flex w-full rounded-lg border border-[#F4F4F4]/10 bg-[#101214] p-1 sm:w-auto"
          >
            {PLATFORM_ORDER.map((pid) => {
              const isSelected = selectedPlatform === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectPlatform(pid)}
                  className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 sm:flex-initial ${
                    isSelected
                      ? 'bg-[#20242A] text-[#F4F4F4]'
                      : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
                  }`}
                >
                  <PlatformIcon platform={pid} className="h-3.5 w-3.5" />
                  <span>{PLATFORM_METADATA[pid].name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Release Status Banner when no official release is available */}
        {status === 'loading' && (
          <div
            role="status"
            className="mt-8 flex items-center justify-between gap-4 rounded-xl border border-[#F4F4F4]/10 bg-[#101214] px-5 py-4 text-sm text-[#A0A6AF]"
          >
            <span>Checking GitHub Releases for the latest verified installers…</span>
            <RefreshCw className="h-4 w-4 animate-spin text-[#70B58B]" aria-hidden="true" />
          </div>
        )}

        {(status === 'unconfigured' || status === 'empty' || status === 'error') && (
          <div
            role="status"
            className="mt-8 flex flex-col gap-4 rounded-xl border border-[#F4F4F4]/12 bg-[#101214] p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-display text-base font-semibold text-[#F4F4F4]">
                No official release available yet
              </p>
              <p className="mt-1 text-sm text-[#A0A6AF]">
                {status === 'error' && errorMessage
                  ? errorMessage
                  : githubConfig.isConfigured
                    ? `No published desktop builds were found in ${githubConfig.owner}/${githubConfig.repo} yet.`
                    : 'Connect a GitHub repository with published releases to enable verified desktop downloads.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {status === 'error' && (
                <button
                  type="button"
                  onClick={refetch}
                  className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4] transition-colors hover:bg-[#2A2F37]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
              {githubConfig.isConfigured && githubConfig.repoUrl ? (
                <a
                  href={githubConfig.releasesUrl ?? githubConfig.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#82A9D6]/40 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#82A9D6]"
                >
                  <span>View GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#82A9D6]" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenGitHubConfig}
                  className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-[#82A9D6]/40 bg-[#20242A] px-4 py-2 text-xs font-medium text-[#F4F4F4] transition-colors hover:border-[#82A9D6]"
                >
                  <span>Connect GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#82A9D6]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Three Platform Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLATFORM_ORDER.map((pid) => {
            const meta = PLATFORM_METADATA[pid];
            const isSelected = selectedPlatform === pid;
            const isDetected = detectedPlatform === pid;
            const assets = hasRelease && latest ? latest.assetsByPlatform[pid] : [];
            const primaryAsset = selectPrimaryAsset(assets, pid, detectedArch);
            const secondaryAssets = primaryAsset ? assets.filter((a) => a.id !== primaryAsset.id) : assets;

            return (
              <div
                key={pid}
                data-testid={`platform-card-${pid}`}
                onClick={() => onSelectPlatform(pid)}
                className={`flex flex-col justify-between rounded-xl border bg-[#20242A] p-6 transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#70B58B]'
                    : 'border-[#F4F4F4]/10 hover:border-[#F4F4F4]/22'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                          isSelected
                            ? 'border-[#70B58B]/40 bg-[#70B58B]/12 text-[#70B58B]'
                            : 'border-[#F4F4F4]/10 bg-[#181B20] text-[#F4F4F4]'
                        }`}
                      >
                        <PlatformIcon platform={pid} className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#F4F4F4]">{meta.name}</h3>
                        <p className="text-xs text-[#A0A6AF]">{meta.tagline}</p>
                      </div>
                    </div>

                    {isDetected && (
                      <span className="text-xs font-medium text-[#70B58B]">Detected</span>
                    )}
                  </div>

                  {/* Supported Formats */}
                  <ul className="mt-5 space-y-2 border-t border-[#F4F4F4]/8 pt-4 text-sm text-[#A0A6AF]">
                    {meta.formats.map((format) => (
                      <li key={format} className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[#82A9D6]" aria-hidden="true" />
                        <span>{format}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Live Verified Assets (only when published on GitHub) */}
                  {hasRelease && latest && (
                    <div className="mt-5 border-t border-[#F4F4F4]/8 pt-4">
                      {assets.length > 0 && primaryAsset ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#A0A6AF] tabular-nums">
                            <span className="truncate">
                              {latest.version} · {primaryAsset.packageLabel} ({primaryAsset.archLabel})
                            </span>
                            <span className="shrink-0 font-mono text-[#F4F4F4]">
                              {primaryAsset.formattedSize}
                            </span>
                          </div>
                          {secondaryAssets.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              {secondaryAssets.map((asset) => (
                                <a
                                  key={asset.id}
                                  href={asset.downloadUrl}
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center justify-between rounded-md border border-[#F4F4F4]/8 bg-[#181B20] px-3 py-2 text-xs text-[#F4F4F4] transition-colors hover:border-[#82A9D6]/50"
                                >
                                  <span className="truncate font-medium">
                                    {asset.packageLabel} · {asset.archLabel}
                                  </span>
                                  <span className="ml-2 shrink-0 font-mono text-[#A0A6AF] tabular-nums">
                                    {asset.formattedSize}
                                  </span>
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-[#A0A6AF]">
                          No {meta.name} package is attached to release {latest.version}.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Footer — strict honesty: never fabricate fake download links */}
                <div className="mt-6 pt-2">
                  {hasRelease && primaryAsset ? (
                    <a
                      href={primaryAsset.downloadUrl}
                      onClick={(e) => e.stopPropagation()}
                      className={`flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[#70B58B] text-[#101214] hover:bg-[#82C49B]'
                          : 'border border-[#F4F4F4]/15 bg-[#181B20] text-[#F4F4F4] hover:bg-[#101214]'
                      }`}
                    >
                      <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
                      <span>{meta.buttonLabel}</span>
                    </a>
                  ) : hasRelease && latest ? (
                    <a
                      href={latest.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[#F4F4F4]/12 bg-[#181B20] px-4 py-2.5 text-xs font-medium text-[#A0A6AF] transition-colors hover:text-[#F4F4F4]"
                    >
                      <span>Check Release Assets on GitHub</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <div className="rounded-lg border border-[#F4F4F4]/8 bg-[#181B20] px-3.5 py-2.5 text-center text-xs text-[#A0A6AF]">
                      {status === 'loading' ? 'Checking releases…' : 'No official release available yet'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Verified Metadata & Requirements Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-[#F4F4F4]/8 bg-[#101214] p-5 md:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-[#A0A6AF]">Release Metadata</p>
            <p className="mt-1 font-mono text-sm text-[#F4F4F4] tabular-nums">
              {hasRelease && latest ? `${latest.version} · ${latest.formattedDate}` : 'No official release published'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#A0A6AF]">Selected Platform Requirements</p>
            <p className="mt-1 text-sm text-[#F4F4F4]">{activeMeta.requirementsNote}</p>
          </div>
          <div className="flex flex-col justify-between gap-2 md:items-end">
            <p className="text-xs font-medium text-[#A0A6AF]">Verification & Notes</p>
            {hasRelease && latest ? (
              <a
                href={latest.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#82A9D6] hover:underline"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Read {latest.version} Release Notes</span>
              </a>
            ) : (
              <a
                href="#releases"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#82A9D6] hover:underline"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>View Release Status</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
