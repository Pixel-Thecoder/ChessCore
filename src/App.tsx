import React, { useEffect, useMemo, useState } from 'react';
import { getSiteGitHubConfig, resolveGitHubConfig, type GitHubConfig } from './config/site';
import { DOC_GUIDES } from './data/documentation';
import { useGitHubReleases } from './hooks/useGitHubReleases';
import { detectArchitecture, detectPlatform, type PlatformId } from './utils/platform';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { DownloadSection } from './components/DownloadSection';
import { FeaturesSection } from './components/FeaturesSection';
import { EnginesSection } from './components/EnginesSection';
import { ShowcaseSection } from './components/ShowcaseSection';
import { OpenSourceSection } from './components/OpenSourceSection';
import { DocumentationSection } from './components/DocumentationSection';
import { FaqSection } from './components/FaqSection';
import { ReleaseInfoSection } from './components/ReleaseInfoSection';
import { Footer } from './components/Footer';
import { GitHubConfigModal, LegalInfoModal } from './components/Modals';
import { ChessCoreApp } from './components/desktop/ChessCoreApp';

function getInitialDocSlug(): string {
  if (typeof window === 'undefined') return DOC_GUIDES[0].slug;
  const hash = window.location.hash;
  if (hash.startsWith('#docs/')) {
    const candidate = hash.slice('#docs/'.length);
    if (DOC_GUIDES.some((g) => g.slug === candidate)) {
      return candidate;
    }
  }
  return DOC_GUIDES[0].slug;
}

function getInitialMode(): 'website' | 'app' {
  if (typeof window === 'undefined') return 'website';
  if (window.chessCoreDesktop?.isElectron) return 'app';
  const params = new URLSearchParams(window.location.search);
  if (params.get('app') === '1' || params.get('autostart') === '1') {
    return 'app';
  }
  return 'website';
}

export default function App() {
  const [appMode, setAppMode] = useState<'website' | 'app'>(getInitialMode);

  const detectedPlatform = useMemo(() => {
    if (typeof navigator === 'undefined') return 'windows' as PlatformId;
    return detectPlatform(navigator.userAgent, navigator.platform);
  }, []);

  const detectedArch = useMemo(() => {
    if (typeof navigator === 'undefined') return 'unknown' as const;
    return detectArchitecture(navigator.userAgent);
  }, []);

  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>(detectedPlatform);
  const [activeDocSlug, setActiveDocSlug] = useState<string>(getInitialDocSlug);
  const [repoOverride, setRepoOverride] = useState<{ owner: string; repo: string } | null>(null);
  const [gitHubModalOpen, setGitHubModalOpen] = useState(false);
  const [legalTopic, setLegalTopic] = useState<'license' | 'privacy' | null>(null);

  const baseGitHubConfig = useMemo(() => getSiteGitHubConfig(), []);
  const githubConfig: GitHubConfig = useMemo(() => {
    if (repoOverride) {
      return resolveGitHubConfig({
        envOwner: repoOverride.owner,
        envRepo: repoOverride.repo,
      });
    }
    return baseGitHubConfig;
  }, [baseGitHubConfig, repoOverride]);

  const releaseState = useGitHubReleases(githubConfig);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#docs/')) {
        const slug = hash.slice('#docs/'.length);
        if (DOC_GUIDES.some((g) => g.slug === slug)) {
          setActiveDocSlug(slug);
          document.getElementById('documentation')?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleLaunchApp = () => {
    setAppMode('app');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('app', '1');
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0 });
    }
  };

  const handleReturnToWebsite = () => {
    setAppMode('website');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('app');
      url.searchParams.delete('autostart');
      window.history.replaceState({}, '', url.toString());
      window.scrollTo({ top: 0 });
    }
  };

  if (appMode === 'app') {
    return <ChessCoreApp onReturnToWebsite={handleReturnToWebsite} />;
  }

  return (
    <div className="min-h-screen bg-[#101214] text-[#F4F4F4]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#70B58B] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#101214]"
      >
        Skip to main content
      </a>

      <Header
        githubConfig={githubConfig}
        onOpenGitHubConfig={() => setGitHubModalOpen(true)}
        onLaunchApp={handleLaunchApp}
      />

      <main id="main-content">
        <HeroSection
          githubConfig={githubConfig}
          onOpenGitHubConfig={() => setGitHubModalOpen(true)}
          onLaunchApp={handleLaunchApp}
        />

        <DownloadSection
          detectedPlatform={detectedPlatform}
          detectedArch={detectedArch}
          selectedPlatform={selectedPlatform}
          onSelectPlatform={setSelectedPlatform}
          githubConfig={githubConfig}
          releaseState={releaseState}
          onOpenGitHubConfig={() => setGitHubModalOpen(true)}
        />

        <FeaturesSection />

        <EnginesSection />

        <ShowcaseSection />

        <OpenSourceSection
          githubConfig={githubConfig}
          onOpenGitHubConfig={() => setGitHubModalOpen(true)}
        />

        <DocumentationSection
          activeSlug={activeDocSlug}
          onSelectGuide={setActiveDocSlug}
        />

        <FaqSection releaseState={releaseState} />

        <ReleaseInfoSection
          githubConfig={githubConfig}
          releaseState={releaseState}
          onOpenGitHubConfig={() => setGitHubModalOpen(true)}
        />
      </main>

      <Footer
        githubConfig={githubConfig}
        onOpenGitHubConfig={() => setGitHubModalOpen(true)}
        onOpenInfoModal={setLegalTopic}
      />

      <GitHubConfigModal
        isOpen={gitHubModalOpen}
        onClose={() => setGitHubModalOpen(false)}
        githubConfig={githubConfig}
        onConnectRepo={(owner, repo) => setRepoOverride({ owner, repo })}
        onResetRepo={() => setRepoOverride(null)}
      />

      <LegalInfoModal
        topic={legalTopic}
        onClose={() => setLegalTopic(null)}
      />
    </div>
  );
}
