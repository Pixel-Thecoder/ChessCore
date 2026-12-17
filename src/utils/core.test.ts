import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveGitHubConfig } from '../config/site';
import { detectPlatform, detectArchitecture } from './platform';
import {
  formatFileSize,
  formatReleaseDate,
  matchAssetsByPlatform,
  selectLatestRelease,
  selectPrimaryAsset,
  type GitHubReleaseRaw,
} from './releases';
import { parseFenBoard, getEvalBarWhitePercent, PREVIEW_SEQUENCE } from './chessPreview';

test('resolveGitHubConfig stays unconfigured when no env, query, or github.io host is given', () => {
  const cfg = resolveGitHubConfig({});
  assert.equal(cfg.isConfigured, false);
  assert.equal(cfg.source, 'unconfigured');
  assert.equal(cfg.repoUrl, null);
  assert.equal(cfg.apiReleasesUrl, null);
});

test('resolveGitHubConfig resolves env variables and rejects invalid characters', () => {
  const valid = resolveGitHubConfig({ envOwner: 'chesscore-org', envRepo: 'chesscore-desktop' });
  assert.equal(valid.isConfigured, true);
  assert.equal(valid.source, 'env');
  assert.equal(valid.repoUrl, 'https://github.com/chesscore-org/chesscore-desktop');
  assert.equal(valid.apiReleasesUrl, 'https://api.github.com/repos/chesscore-org/chesscore-desktop/releases');

  const invalid = resolveGitHubConfig({ envOwner: 'bad/owner', envRepo: 'repo' });
  assert.equal(invalid.isConfigured, false);
});

test('resolveGitHubConfig detects GitHub Pages repo subpath', () => {
  const cfg = resolveGitHubConfig({
    hostname: 'player-one.github.io',
    pathname: '/chesscore-site/index.html',
  });
  assert.equal(cfg.isConfigured, true);
  assert.equal(cfg.source, 'github-pages');
  assert.equal(cfg.owner, 'player-one');
  assert.equal(cfg.repo, 'chesscore-site');
});

test('resolveGitHubConfig falls back to configured default repository when env/query/host absent', () => {
  const cfg = resolveGitHubConfig({
    defaultOwner: 'Pixel-Thecoder',
    defaultRepo: 'ChessCore',
  });
  assert.equal(cfg.isConfigured, true);
  assert.equal(cfg.source, 'default');
  assert.equal(cfg.repoUrl, 'https://github.com/Pixel-Thecoder/ChessCore');
  assert.equal(cfg.apiReleasesUrl, 'https://api.github.com/repos/Pixel-Thecoder/ChessCore/releases');
});

test('detectPlatform and detectArchitecture accurately classify user agents', () => {
  assert.equal(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32'), 'windows');
  assert.equal(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel'), 'macos');
  assert.equal(detectPlatform('Mozilla/5.0 (X11; Linux x86_64)', 'Linux x86_64'), 'linux');
  assert.equal(detectArchitecture('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'x64');
  assert.equal(detectArchitecture('Mozilla/5.0 (Linux; aarch64)'), 'arm64');
});

test('matchAssetsByPlatform categorizes installers and ignores checksum files', () => {
  const assets = [
    { id: 1, name: 'ChessCore-1.2.0-x64-setup.exe', size: 78_643_200, browser_download_url: 'https://example.com/win-x64.exe' },
    { id: 2, name: 'ChessCore-1.2.0-win-arm64-portable.zip', size: 65_000_000, browser_download_url: 'https://example.com/win-arm64.zip' },
    { id: 3, name: 'ChessCore-1.2.0-arm64.dmg', size: 82_000_000, browser_download_url: 'https://example.com/mac-arm64.dmg' },
    { id: 4, name: 'ChessCore-1.2.0-x86_64.AppImage', size: 90_000_000, browser_download_url: 'https://example.com/linux.AppImage' },
    { id: 5, name: 'ChessCore-1.2.0-amd64.deb', size: 71_000_000, browser_download_url: 'https://example.com/linux.deb' },
    { id: 6, name: 'ChessCore-1.2.0-x64-setup.exe.sha256', size: 96, browser_download_url: 'https://example.com/checksum.sha256' },
  ];

  const matched = matchAssetsByPlatform(assets);
  assert.equal(matched.windows.length, 2);
  assert.equal(matched.windows[0].packageLabel, 'EXE Installer');
  assert.equal(matched.windows[1].isPortable, true);
  assert.equal(matched.macos.length, 1);
  assert.equal(matched.macos[0].archLabel, 'ARM64');
  assert.equal(matched.linux.length, 2);
  assert.equal(matched.linux[0].packageLabel, 'AppImage');
  assert.equal(matched.linux[1].packageLabel, 'DEB Package');
});

test('selectPrimaryAsset prefers x64 and ARM64 Windows setup installers over combined win-setup.exe', () => {
  const winAssets = [
    { id: 1, name: 'ChessCore-1.0.1-win-setup.exe', size: 171_508_792, browser_download_url: 'https://example.com/win-setup.exe' },
    { id: 2, name: 'ChessCore-1.0.1-win-x64-setup.exe', size: 82_933_262, browser_download_url: 'https://example.com/win-x64-setup.exe' },
    { id: 3, name: 'ChessCore-1.0.1-win-arm64-setup.exe', size: 89_122_873, browser_download_url: 'https://example.com/win-arm64-setup.exe' },
    { id: 4, name: 'ChessCore-1.0.1-win-x64-portable.exe', size: 82_726_236, browser_download_url: 'https://example.com/win-x64-portable.exe' },
  ];

  const matched = matchAssetsByPlatform(winAssets);
  assert.equal(matched.windows[0].name, 'ChessCore-1.0.1-win-x64-setup.exe');
  assert.equal(selectPrimaryAsset(matched.windows, 'windows', 'x64')?.name, 'ChessCore-1.0.1-win-x64-setup.exe');
  assert.equal(selectPrimaryAsset(matched.windows, 'windows', 'arm64')?.name, 'ChessCore-1.0.1-win-arm64-setup.exe');
  assert.equal(selectPrimaryAsset(matched.windows, 'windows', 'unknown')?.name, 'ChessCore-1.0.1-win-x64-setup.exe');
});

test('selectLatestRelease ignores drafts, prefers stable over prerelease, and preserves history', () => {
  const releases: GitHubReleaseRaw[] = [
    {
      id: 3,
      tag_name: 'v0.9.0-draft',
      name: 'Draft',
      body: 'WIP',
      draft: true,
      prerelease: false,
      published_at: null,
      created_at: '2026-03-10T00:00:00Z',
      html_url: 'https://github.com/org/repo/releases/3',
      assets: [],
    },
    {
      id: 2,
      tag_name: 'v0.8.1-rc.1',
      name: 'RC1',
      body: 'Testing',
      draft: false,
      prerelease: true,
      published_at: '2026-03-08T00:00:00Z',
      created_at: '2026-03-08T00:00:00Z',
      html_url: 'https://github.com/org/repo/releases/2',
      assets: [],
    },
    {
      id: 1,
      tag_name: 'v0.8.0',
      name: 'v0.8.0',
      body: 'Initial public build',
      draft: false,
      prerelease: false,
      published_at: '2026-03-01T00:00:00Z',
      created_at: '2026-03-01T00:00:00Z',
      html_url: 'https://github.com/org/repo/releases/1',
      assets: [
        { id: 10, name: 'ChessCore-0.8.0.dmg', size: 52_428_800, browser_download_url: 'https://github.com/org/repo/releases/download/v0.8.0/ChessCore-0.8.0.dmg' },
      ],
    },
  ];

  const { latest, history } = selectLatestRelease(releases);
  assert.ok(latest);
  assert.equal(latest.version, 'v0.8.0');
  assert.deepEqual(latest.availablePlatforms, ['macos']);
  assert.equal(history.length, 1);
  assert.equal(history[0].version, 'v0.8.1-rc.1');
});

test('formatFileSize and formatReleaseDate produce clean outputs', () => {
  assert.equal(formatFileSize(75 * 1024 * 1024), '75.0 MB');
  assert.equal(formatFileSize(0), 'Size unavailable');
  assert.equal(formatReleaseDate('2026-05-14T12:00:00Z'), 'May 14, 2026');
  assert.equal(formatReleaseDate('not-a-date'), 'Date unavailable');
});

test('PREVIEW_SEQUENCE contains valid 64-square FEN boards at every ply', () => {
  for (const step of PREVIEW_SEQUENCE) {
    const board = parseFenBoard(step.fen);
    assert.equal(board.length, 64);
    assert.equal(board[0].square, 'a8');
    assert.equal(board[63].square, 'h1');
  }
  assert.equal(getEvalBarWhitePercent(0), 50);
  assert.ok(getEvalBarWhitePercent(350) > 65);
  assert.equal(getEvalBarWhitePercent(0, 3), 96);
});
