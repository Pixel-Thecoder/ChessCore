import React, { useEffect, useState } from 'react';
import { BookOpen, Cpu, Database, Edit3, Globe, Swords } from 'lucide-react';
import {
  DEFAULT_ENGINE_ELO,
  isEngineEloPreset,
} from '../../engine/eloCalibration';
import {
  SAMPLE_GAMES,
  type OpeningLine,
  type SavedGameRecord,
} from '../../engine/openingsAndGames';
import type { DesktopViewTab, EnginePrefs } from '../../types/desktop';
import { ChessCoreLogo } from '../ChessIcons';
import { DatabaseView } from './DatabaseView';
import { EngineManagerView } from './EngineManagerView';
import { PlayAnalyzeView, type WorkspaceLoadPayload } from './PlayAnalyzeView';
import { PositionEditorView } from './PositionEditorView';
import { RepertoireView } from './RepertoireView';

const STORAGE_GAMES_KEY = 'chesscore_saved_games_v1';
const STORAGE_ENGINE_PREFS_KEY = 'chesscore_engine_prefs_v1';

interface ChessCoreAppProps {
  onReturnToWebsite?: () => void;
}

function loadSavedGames(): SavedGameRecord[] {
  if (typeof window === 'undefined') return SAMPLE_GAMES;
  try {
    const raw = window.localStorage.getItem(STORAGE_GAMES_KEY);
    if (!raw) return SAMPLE_GAMES;
    const parsed = JSON.parse(raw) as SavedGameRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_GAMES;
  } catch {
    return SAMPLE_GAMES;
  }
}

function loadEnginePrefs(): EnginePrefs {
  const fallback: EnginePrefs = {
    backend: 'stockfish',
    elo: DEFAULT_ENGINE_ELO,
    stockfishDepth: 10,
    lc0Nodes: 8,
    builtinDepth: 2,
    multiPv: 3,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_ENGINE_PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<EnginePrefs>;
    return {
      backend:
        parsed.backend === 'builtin' || parsed.backend === 'lc0' || parsed.backend === 'stockfish'
          ? parsed.backend
          : 'stockfish',
      elo: isEngineEloPreset(parsed.elo) ? parsed.elo : DEFAULT_ENGINE_ELO,
      stockfishDepth:
        parsed.stockfishDepth === 6 ||
        parsed.stockfishDepth === 10 ||
        parsed.stockfishDepth === 14 ||
        parsed.stockfishDepth === 18
          ? parsed.stockfishDepth
          : 10,
      lc0Nodes:
        parsed.lc0Nodes === 4 ||
        parsed.lc0Nodes === 8 ||
        parsed.lc0Nodes === 16 ||
        parsed.lc0Nodes === 32
          ? parsed.lc0Nodes
          : 8,
      builtinDepth:
        parsed.builtinDepth === 1 || parsed.builtinDepth === 2 || parsed.builtinDepth === 3
          ? parsed.builtinDepth
          : 2,
      multiPv: parsed.multiPv === 1 || parsed.multiPv === 2 || parsed.multiPv === 3 ? parsed.multiPv : 3,
    };
  } catch {
    return fallback;
  }
}

const TABS: Array<{ id: DesktopViewTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'play', label: 'Play & Analyze', icon: Swords },
  { id: 'database', label: 'Database', icon: Database },
  { id: 'repertoire', label: 'Repertoire', icon: BookOpen },
  { id: 'editor', label: 'Position Editor', icon: Edit3 },
  { id: 'engines', label: 'Engines', icon: Cpu },
];

export function ChessCoreApp({ onReturnToWebsite }: ChessCoreAppProps) {
  const isElectron = typeof window !== 'undefined' && Boolean(window.chessCoreDesktop?.isElectron);

  const [activeTab, setActiveTab] = useState<DesktopViewTab>('play');
  const [savedGames, setSavedGames] = useState<SavedGameRecord[]>(loadSavedGames);
  const [enginePrefs, setEnginePrefs] = useState<EnginePrefs>(loadEnginePrefs);
  const [loadPayload, setLoadPayload] = useState<WorkspaceLoadPayload | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_GAMES_KEY, JSON.stringify(savedGames));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedGames]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ENGINE_PREFS_KEY, JSON.stringify(enginePrefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [enginePrefs]);

  const handleSaveGame = (game: SavedGameRecord) => {
    setSavedGames((prev) => [game, ...prev]);
  };

  const handleDeleteGame = (id: string) => {
    setSavedGames((prev) => prev.filter((g) => g.id !== id));
  };

  const handleResetSamples = () => {
    setSavedGames(SAMPLE_GAMES);
  };

  const handleOpenInAnalysis = (game: SavedGameRecord) => {
    setLoadPayload({
      id: Date.now(),
      kind: 'pgn',
      pgn: game.pgn,
      whiteName: game.white,
      blackName: game.black,
    });
    setActiveTab('play');
  };

  const handleLoadOpening = (line: OpeningLine) => {
    setLoadPayload({
      id: Date.now(),
      kind: 'moves',
      moves: line.moves,
      label: line.name,
    });
    setActiveTab('play');
  };

  const handleAnalyzeFen = (fen: string) => {
    setLoadPayload({
      id: Date.now(),
      kind: 'fen',
      fen,
    });
    setActiveTab('play');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#101214] text-[#F4F4F4]">
      {/* Desktop Workstation Top Toolbar */}
      <header className="sticky top-0 z-40 border-b border-[#F4F4F4]/10 bg-[#101214]/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-14 max-w-[1320px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <ChessCoreLogo className="h-7 w-7 shrink-0" />
            <span className="font-display text-base font-semibold tracking-tight text-[#F4F4F4]">
              ChessCore
            </span>
          </div>

          <nav
            aria-label="ChessCore desktop views"
            className="order-last flex w-full items-center gap-1 overflow-x-auto border-t border-[#F4F4F4]/8 pt-2 md:order-none md:w-auto md:flex-1 md:justify-center md:border-t-0 md:pt-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#20242A] text-[#F4F4F4] ring-1 ring-[#70B58B]/60'
                      : 'text-[#A0A6AF] hover:bg-[#181B20] hover:text-[#F4F4F4]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#70B58B]' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            {!isElectron && onReturnToWebsite && (
              <button
                type="button"
                onClick={onReturnToWebsite}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/15 bg-[#181B20] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] whitespace-nowrap transition-colors hover:border-[#F4F4F4]/30 hover:bg-[#20242A]"
              >
                <Globe className="h-3.5 w-3.5 text-[#82A9D6]" />
                <span>Website</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'play' && (
          <PlayAnalyzeView
            enginePrefs={enginePrefs}
            loadPayload={loadPayload}
            onSaveGame={handleSaveGame}
            onUpdateEnginePrefs={setEnginePrefs}
          />
        )}
        {activeTab === 'database' && (
          <DatabaseView
            games={savedGames}
            onImportGame={handleSaveGame}
            onDeleteGame={handleDeleteGame}
            onResetSamples={handleResetSamples}
            onOpenInAnalysis={handleOpenInAnalysis}
          />
        )}
        {activeTab === 'repertoire' && <RepertoireView onLoadOpening={handleLoadOpening} />}
        {activeTab === 'editor' && <PositionEditorView onAnalyzeFen={handleAnalyzeFen} />}
        {activeTab === 'engines' && (
          <EngineManagerView enginePrefs={enginePrefs} onUpdatePrefs={setEnginePrefs} />
        )}
      </main>

      <footer className="border-t border-[#F4F4F4]/8 bg-[#101214] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 text-xs text-[#A0A6AF]">
          <span>ChessCore — Offline-first chess analysis workstation</span>
          <span className="font-medium text-[#F4F4F4]">Powered by JNC Official</span>
        </div>
      </footer>
    </div>
  );
}
