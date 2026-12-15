import { useCallback, useEffect, useState } from 'react';
import type { GitHubConfig } from '../config/site';
import { selectLatestRelease, type GitHubReleaseRaw, type ParsedRelease } from '../utils/releases';

export type ReleasesStatus = 'unconfigured' | 'loading' | 'loaded' | 'empty' | 'error';

export interface ReleasesState {
  status: ReleasesStatus;
  latest: ParsedRelease | null;
  history: ParsedRelease[];
  errorMessage: string | null;
  refetch: () => void;
}

export function useGitHubReleases(config: GitHubConfig): ReleasesState {
  const [status, setStatus] = useState<ReleasesStatus>(config.isConfigured ? 'loading' : 'unconfigured');
  const [latest, setLatest] = useState<ParsedRelease | null>(null);
  const [history, setHistory] = useState<ParsedRelease[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const refetch = useCallback(() => {
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!config.isConfigured || !config.apiReleasesUrl) {
      setStatus('unconfigured');
      setLatest(null);
      setHistory([]);
      setErrorMessage(null);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function load() {
      setStatus('loading');
      setErrorMessage(null);

      try {
        const res = await fetch(`${config.apiReleasesUrl}?per_page=10`, {
          headers: {
            Accept: 'application/vnd.github+json',
          },
          signal: controller.signal,
        });

        if (!active) return;

        if (res.status === 404) {
          setLatest(null);
          setHistory([]);
          setStatus('empty');
          return;
        }

        if (!res.ok) {
          const msg =
            res.status === 403
              ? 'GitHub API rate limit reached. Visit the GitHub Releases page directly.'
              : `GitHub API returned status ${res.status}.`;
          setErrorMessage(msg);
          setStatus('error');
          return;
        }

        const data = (await res.json()) as GitHubReleaseRaw[];
        if (!Array.isArray(data) || data.length === 0) {
          setLatest(null);
          setHistory([]);
          setStatus('empty');
          return;
        }

        const parsed = selectLatestRelease(data);
        if (!parsed.latest) {
          setLatest(null);
          setHistory([]);
          setStatus('empty');
          return;
        }

        setLatest(parsed.latest);
        setHistory(parsed.history);
        setStatus('loaded');
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === 'AbortError')) return;
        setErrorMessage('Unable to reach GitHub Releases API from your browser.');
        setStatus('error');
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [config.isConfigured, config.apiReleasesUrl, nonce]);

  return { status, latest, history, errorMessage, refetch };
}
