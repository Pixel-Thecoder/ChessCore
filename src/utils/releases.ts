import type { ArchitectureId, PlatformId } from './platform';

export interface GitHubAssetRaw {
  id: number;
  name: string;
  size: number;
  download_count?: number;
  browser_download_url: string;
  content_type?: string;
}

export interface GitHubReleaseRaw {
  id: number;
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  created_at: string;
  html_url: string;
  assets: GitHubAssetRaw[];
}

export interface MatchedAsset {
  id: number;
  name: string;
  size: number;
  formattedSize: string;
  downloadUrl: string;
  platform: PlatformId;
  archLabel: string;
  packageLabel: string;
  isPortable: boolean;
  priority: number;
}

export interface ParsedRelease {
  id: number;
  version: string;
  title: string;
  publishedAt: string;
  formattedDate: string;
  htmlUrl: string;
  body: string;
  prerelease: boolean;
  assetsByPlatform: Record<PlatformId, MatchedAsset[]>;
  availablePlatforms: PlatformId[];
  totalMatchedAssets: number;
}

const IGNORED_EXTENSIONS = ['.sha256', '.sha512', '.sig', '.asc', '.blockmap', '.yml', '.yaml', '.json', '.txt'];

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Size unavailable';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  const decimals = unitIdx >= 2 ? 1 : 0;
  return `${value.toFixed(decimals)} ${units[unitIdx]}`;
}

export function formatReleaseDate(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Date unavailable';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function isIgnoredAsset(nameLower: string): boolean {
  return IGNORED_EXTENSIONS.some((ext) => nameLower.endsWith(ext));
}

function detectArchLabel(nameLower: string): string {
  if (nameLower.includes('universal')) return 'Universal';
  if (nameLower.includes('arm64') || nameLower.includes('aarch64') || nameLower.includes('apple-silicon')) return 'ARM64';
  if (nameLower.includes('x86_64') || nameLower.includes('amd64') || nameLower.includes('x64') || nameLower.includes('win64')) return 'x64';
  return 'Standard';
}

export function classifyAsset(asset: GitHubAssetRaw): MatchedAsset | null {
  if (!asset.name || !asset.browser_download_url) return null;
  const lower = asset.name.toLowerCase();
  if (isIgnoredAsset(lower)) return null;

  const isPortable = lower.includes('portable');
  const archLabel = detectArchLabel(lower);

  // Windows
  if (
    lower.endsWith('.exe') ||
    lower.endsWith('.msi') ||
    (lower.endsWith('.zip') && (lower.includes('win') || lower.includes('windows')))
  ) {
    let packageLabel = 'Installer';
    let resolvedArch = archLabel;
    let priority = 10;
    if (lower.endsWith('.msi')) {
      packageLabel = 'MSI Installer';
      priority = 20;
    } else if (isPortable || lower.endsWith('.zip')) {
      packageLabel = 'Portable';
      priority = 30;
    } else if (lower.endsWith('.exe')) {
      packageLabel = 'EXE Installer';
      if (archLabel === 'x64') {
        priority = 3;
      } else if (archLabel === 'ARM64') {
        priority = 8;
      } else {
        resolvedArch = 'Universal (x64 + ARM64)';
        priority = 12;
      }
    }

    return {
      id: asset.id,
      name: asset.name,
      size: asset.size,
      formattedSize: formatFileSize(asset.size),
      downloadUrl: asset.browser_download_url,
      platform: 'windows',
      archLabel: resolvedArch,
      packageLabel,
      isPortable,
      priority,
    };
  }

  // macOS
  if (
    lower.endsWith('.dmg') ||
    lower.endsWith('.pkg') ||
    ((lower.endsWith('.zip') || lower.endsWith('.tar.gz')) && (lower.includes('mac') || lower.includes('darwin') || lower.includes('osx')))
  ) {
    let packageLabel = 'Archive';
    let priority = 30;
    if (lower.endsWith('.dmg')) {
      packageLabel = 'DMG Package';
      priority = archLabel === 'ARM64' || archLabel === 'Universal' ? 5 : 10;
    } else if (lower.endsWith('.pkg')) {
      packageLabel = 'PKG Installer';
      priority = 15;
    }

    return {
      id: asset.id,
      name: asset.name,
      size: asset.size,
      formattedSize: formatFileSize(asset.size),
      downloadUrl: asset.browser_download_url,
      platform: 'macos',
      archLabel: archLabel === 'Standard' ? 'macOS' : archLabel,
      packageLabel,
      isPortable,
      priority,
    };
  }

  // Linux
  if (
    lower.endsWith('.appimage') ||
    lower.endsWith('.deb') ||
    lower.endsWith('.rpm') ||
    ((lower.endsWith('.tar.gz') || lower.endsWith('.tar.xz')) && lower.includes('linux'))
  ) {
    let packageLabel = 'Tarball';
    let priority = 30;
    if (lower.endsWith('.appimage')) {
      packageLabel = 'AppImage';
      priority = 5;
    } else if (lower.endsWith('.deb')) {
      packageLabel = 'DEB Package';
      priority = 10;
    } else if (lower.endsWith('.rpm')) {
      packageLabel = 'RPM Package';
      priority = 15;
    }

    return {
      id: asset.id,
      name: asset.name,
      size: asset.size,
      formattedSize: formatFileSize(asset.size),
      downloadUrl: asset.browser_download_url,
      platform: 'linux',
      archLabel,
      packageLabel,
      isPortable,
      priority,
    };
  }

  return null;
}

export function matchAssetsByPlatform(assets: GitHubAssetRaw[]): Record<PlatformId, MatchedAsset[]> {
  const grouped: Record<PlatformId, MatchedAsset[]> = {
    windows: [],
    macos: [],
    linux: [],
  };

  for (const raw of assets) {
    const matched = classifyAsset(raw);
    if (matched) {
      grouped[matched.platform].push(matched);
    }
  }

  (Object.keys(grouped) as PlatformId[]).forEach((platform) => {
    grouped[platform].sort((a, b) => a.priority - b.priority || a.name.localeCompare(b.name));
  });

  return grouped;
}

export function selectPrimaryAsset(
  assets: MatchedAsset[],
  platform: PlatformId,
  detectedArch: ArchitectureId = 'unknown'
): MatchedAsset | null {
  if (assets.length === 0) return null;

  if (platform === 'windows') {
    if (detectedArch === 'arm64') {
      const armSetup = assets.find((a) => !a.isPortable && a.archLabel === 'ARM64');
      if (armSetup) return armSetup;
    }
    const x64Setup = assets.find((a) => !a.isPortable && a.archLabel === 'x64');
    if (x64Setup) return x64Setup;
  }

  if (platform === 'macos') {
    if (detectedArch === 'x64') {
      const intelDmg = assets.find((a) => a.archLabel === 'x64');
      if (intelDmg) return intelDmg;
    }
    const armDmg = assets.find((a) => a.archLabel === 'ARM64' || a.archLabel === 'Universal');
    if (armDmg) return armDmg;
  }

  return assets[0];
}

export function parseGitHubRelease(raw: GitHubReleaseRaw): ParsedRelease {
  const assetsByPlatform = matchAssetsByPlatform(raw.assets ?? []);
  const availablePlatforms: PlatformId[] = (['windows', 'macos', 'linux'] as PlatformId[]).filter(
    (p) => assetsByPlatform[p].length > 0
  );
  const publishedAt = raw.published_at || raw.created_at;

  return {
    id: raw.id,
    version: raw.tag_name,
    title: raw.name?.trim() || raw.tag_name,
    publishedAt,
    formattedDate: formatReleaseDate(publishedAt),
    htmlUrl: raw.html_url,
    body: raw.body?.trim() || '',
    prerelease: Boolean(raw.prerelease),
    assetsByPlatform,
    availablePlatforms,
    totalMatchedAssets: availablePlatforms.reduce((acc, p) => acc + assetsByPlatform[p].length, 0),
  };
}

export function selectLatestRelease(rawReleases: GitHubReleaseRaw[]): {
  latest: ParsedRelease | null;
  history: ParsedRelease[];
} {
  const published = rawReleases.filter((rel) => !rel.draft);
  if (published.length === 0) {
    return { latest: null, history: [] };
  }

  const parsed = published.map(parseGitHubRelease);
  const stable = parsed.find((rel) => !rel.prerelease);
  const latest = stable ?? parsed[0];
  const history = parsed.filter((rel) => rel.id !== latest.id);

  return { latest, history };
}
