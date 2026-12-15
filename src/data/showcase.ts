export type ShowcaseViewId =
  | 'dashboard'
  | 'gameplay'
  | 'engine-analysis'
  | 'multi-engine'
  | 'game-database'
  | 'opening-repertoire'
  | 'engine-manager'
  | 'position-editor';

export interface ShowcaseItem {
  id: ShowcaseViewId;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'dashboard',
    title: 'Main Dashboard',
    subtitle: 'Workspace launcher & recent studies',
    description:
      'Concept design for the central ChessCore entry screen, uniting recent PGN databases, saved opening repertoires, quick game setup, and configured engine profiles.',
    highlights: ['Recent files & local workspaces', 'Quick launch for Play, Analyze, and Import', 'Zero cloud account requirement'],
  },
  {
    id: 'gameplay',
    title: 'Chess Gameplay',
    subtitle: 'Local & engine play',
    description:
      'Concept design for focused over-the-board or vs-engine play with adjustable clocks, clean coordinate overlays, move history, and instant post-game analysis transition.',
    highlights: ['Human vs. Human or Human vs. UCI Engine', 'Configurable time controls & increment', 'Keyboard-accessible move navigation'],
  },
  {
    id: 'engine-analysis',
    title: 'Engine Analysis',
    subtitle: 'Deep single-engine evaluation',
    description:
      'Concept design for position evaluation pairing an adjustable eval bar, real-time depth/node counters, principal variation arrows, and an interactive centipawn graph.',
    highlights: ['Live centipawn & mate-in-N readout', 'Full game evaluation timeline', 'Non-destructive variation branching'],
  },
  {
    id: 'multi-engine',
    title: 'Multi-Engine Analysis',
    subtitle: 'Side-by-side UCI comparison',
    description:
      'Concept design for running multiple compatible UCI engines simultaneously on one position to cross-check tactical lines and positional assessments.',
    highlights: ['Parallel UCI engine slots', 'Independent MultiPV depth readouts', 'Per-engine thread & hash isolation'],
  },
  {
    id: 'game-database',
    title: 'Game Database',
    subtitle: 'PGN collections & position search',
    description:
      'Concept design for browsing and filtering large local PGN libraries by player, ECO code, result, date, and board structure.',
    highlights: ['Fast local PGN indexing', 'Filter by ECO, players, and rating', 'Direct export with variations & comments'],
  },
  {
    id: 'opening-repertoire',
    title: 'Opening Repertoire',
    subtitle: 'White & Black tree builder',
    description:
      'Concept design for building structured White and Black opening files, linking local reference statistics, and practicing lines with active recall.',
    highlights: ['Separate White & Black study trees', 'Local reference win/draw/loss splits', 'Interactive repertoire drill mode'],
  },
  {
    id: 'engine-manager',
    title: 'Engine Manager',
    subtitle: 'UCI binaries & tuning',
    description:
      'Concept design for registering local Stockfish, Torch, or other UCI executables and configuring Threads, Hash, MultiPV, and Syzygy paths.',
    highlights: ['One-click UCI binary verification', 'Full UCI option inspection', 'Per-engine profile presets'],
  },
  {
    id: 'position-editor',
    title: 'Position Editor',
    subtitle: 'Custom board & FEN workflow',
    description:
      'Concept design for setting up custom endgame studies or tactical puzzles with a piece palette, castling rights toggles, and live FEN import/export.',
    highlights: ['Drag-and-place piece palette', 'Castling, en passant, & turn controls', 'Instant FEN validation & analysis launch'],
  },
];
