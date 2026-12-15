export type PlatformId = 'windows' | 'macos' | 'linux';
export type ArchitectureId = 'x64' | 'arm64' | 'unknown';

export interface PlatformMetadata {
  id: PlatformId;
  name: string;
  tagline: string;
  formats: string[];
  buttonLabel: string;
  requirementsNote: string;
}

export const PLATFORM_METADATA: Record<PlatformId, PlatformMetadata> = {
  windows: {
    id: 'windows',
    name: 'Windows',
    tagline: 'Windows 10 / 11 (64-bit)',
    formats: ['x64 installer (.exe / .msi)', 'ARM64 installer (when published)', 'Portable archive (when published)'],
    buttonLabel: 'Download for Windows',
    requirementsNote: 'Windows 10 or 11 (64-bit). Detailed hardware requirements are published with each official release.',
  },
  macos: {
    id: 'macos',
    name: 'macOS',
    tagline: 'Apple Silicon & Intel',
    formats: ['Apple Silicon (ARM64)', 'Intel x64 (when published)', 'Disk image (.dmg)'],
    buttonLabel: 'Download for macOS',
    requirementsNote: 'macOS build targets and minimum OS version are verified per release in the release notes.',
  },
  linux: {
    id: 'linux',
    name: 'Linux',
    tagline: 'Modern desktop distributions',
    formats: ['AppImage (universal)', 'DEB package (when published)', 'RPM package (when published)'],
    buttonLabel: 'Download for Linux',
    requirementsNote: '64-bit Linux desktop with standard X11 or Wayland display support. Dependencies are listed per package.',
  },
};

export const PLATFORM_ORDER: PlatformId[] = ['windows', 'macos', 'linux'];

export function detectPlatform(userAgent = '', platformHint = ''): PlatformId {
  const combined = `${platformHint} ${userAgent}`.toLowerCase();

  if (combined.includes('win')) {
    return 'windows';
  }
  if (combined.includes('mac') || combined.includes('darwin')) {
    return 'macos';
  }
  if (combined.includes('linux') || combined.includes('x11') || combined.includes('ubuntu') || combined.includes('fedora')) {
    return 'linux';
  }

  return 'windows';
}

export function detectArchitecture(userAgent = ''): ArchitectureId {
  const ua = userAgent.toLowerCase();
  if (ua.includes('arm64') || ua.includes('aarch64') || ua.includes('apple silicon')) {
    return 'arm64';
  }
  if (ua.includes('x86_64') || ua.includes('x64') || ua.includes('win64') || ua.includes('wow64') || ua.includes('amd64')) {
    return 'x64';
  }
  return 'unknown';
}
