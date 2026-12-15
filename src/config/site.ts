export interface GitHubConfig {
  isConfigured: boolean;
  source: 'env' | 'query' | 'github-pages' | 'default' | 'unconfigured';
  owner: string;
  repo: string;
  repoUrl: string | null;
  releasesUrl: string | null;
  issuesUrl: string | null;
  contributingUrl: string | null;
  licenseUrl: string | null;
  apiReleasesUrl: string | null;
}

export const DEFAULT_GITHUB_REPOSITORY = {
  owner: 'Pixel-Thecoder',
  repo: 'ChessCore',
} as const;

const VALID_SEGMENT = /^[A-Za-z0-9_.-]+$/;

export function sanitizeSegment(value: string | undefined | null): string {
  if (!value) return '';
  const trimmed = value.trim();
  return VALID_SEGMENT.test(trimmed) ? trimmed : '';
}

export interface ResolveGitHubConfigInput {
  envOwner?: string;
  envRepo?: string;
  defaultOwner?: string;
  defaultRepo?: string;
  hostname?: string;
  pathname?: string;
  search?: string;
}

export function resolveGitHubConfig(input: ResolveGitHubConfigInput = {}): GitHubConfig {
  let owner = sanitizeSegment(input.envOwner);
  let repo = sanitizeSegment(input.envRepo);
  let source: GitHubConfig['source'] = owner && repo ? 'env' : 'unconfigured';

  if (!owner || !repo) {
    if (input.search) {
      try {
        const params = new URLSearchParams(input.search);
        const repoParam = params.get('repo');
        if (repoParam && repoParam.includes('/')) {
          const [qOwner, qRepo] = repoParam.split('/');
          const cleanOwner = sanitizeSegment(qOwner);
          const cleanRepo = sanitizeSegment(qRepo);
          if (cleanOwner && cleanRepo) {
            owner = cleanOwner;
            repo = cleanRepo;
            source = 'query';
          }
        }
      } catch {
        // Ignore malformed search strings
      }
    }
  }

  if ((!owner || !repo) && input.hostname) {
    const host = input.hostname.toLowerCase();
    if (host.endsWith('.github.io')) {
      const hostOwner = sanitizeSegment(host.replace(/\.github\.io$/, ''));
      const pathParts = (input.pathname ?? '')
        .split('/')
        .map((part) => part.trim())
        .filter(Boolean);
      const pathRepo = sanitizeSegment(pathParts[0]);
      if (hostOwner && pathRepo) {
        owner = hostOwner;
        repo = pathRepo;
        source = 'github-pages';
      }
    }
  }

  if (!owner || !repo) {
    const defOwner = sanitizeSegment(input.defaultOwner);
    const defRepo = sanitizeSegment(input.defaultRepo);
    if (defOwner && defRepo) {
      owner = defOwner;
      repo = defRepo;
      source = 'default';
    }
  }

  const isConfigured = Boolean(owner && repo);
  if (!isConfigured) {
    return {
      isConfigured: false,
      source: 'unconfigured',
      owner: '',
      repo: '',
      repoUrl: null,
      releasesUrl: null,
      issuesUrl: null,
      contributingUrl: null,
      licenseUrl: null,
      apiReleasesUrl: null,
    };
  }

  const repoUrl = `https://github.com/${owner}/${repo}`;
  return {
    isConfigured: true,
    source,
    owner,
    repo,
    repoUrl,
    releasesUrl: `${repoUrl}/releases`,
    issuesUrl: `${repoUrl}/issues`,
    contributingUrl: `${repoUrl}/blob/main/CONTRIBUTING.md`,
    licenseUrl: `${repoUrl}/blob/main/LICENSE`,
    apiReleasesUrl: `https://api.github.com/repos/${owner}/${repo}/releases`,
  };
}

export function getSiteGitHubConfig(): GitHubConfig {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string | undefined>);
  const hasWindow = typeof window !== 'undefined';

  return resolveGitHubConfig({
    envOwner: env.VITE_GITHUB_OWNER,
    envRepo: env.VITE_GITHUB_REPO,
    defaultOwner: DEFAULT_GITHUB_REPOSITORY.owner,
    defaultRepo: DEFAULT_GITHUB_REPOSITORY.repo,
    hostname: hasWindow ? window.location.hostname : undefined,
    pathname: hasWindow ? window.location.pathname : undefined,
    search: hasWindow ? window.location.search : undefined,
  });
}
