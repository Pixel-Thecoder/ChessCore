export interface DocSectionBlock {
  heading: string;
  paragraphs: string[];
  steps?: string[];
  code?: {
    label: string;
    content: string;
  };
}

export interface DocGuide {
  slug: string;
  title: string;
  summary: string;
  category: string;
  filePath: string;
  sections: DocSectionBlock[];
}

export const DOC_GUIDES: DocGuide[] = [
  {
    slug: 'installation-guide',
    title: 'Installation Guide',
    summary: 'Install ChessCore on Windows, macOS, or Linux using verified packages from GitHub Releases.',
    category: 'Getting Started',
    filePath: 'docs/installation-guide.md',
    sections: [
      {
        heading: 'Downloading a Verified Release',
        paragraphs: [
          'Official ChessCore desktop packages are distributed exclusively through the project GitHub Releases page. Always download installers directly from the verified release assets matched to your operating system and CPU architecture.',
        ],
        steps: [
          'Open the Download section on this site or visit the GitHub Releases page.',
          'Select the installer or archive matching your operating system (Windows x64/ARM64, macOS Apple Silicon/Intel, or Linux AppImage/DEB/RPM).',
          'Compare the file checksum if a .sha256 file is published alongside the release assets.',
        ],
      },
      {
        heading: 'Platform Notes',
        paragraphs: [
          'On Windows, run the installer (.exe or .msi) or extract the portable archive into a writable user folder. On macOS, open the .dmg disk image and drag ChessCore into Applications. On Linux, mark an AppImage executable before launching.',
        ],
        code: {
          label: 'Linux AppImage permissions',
          content: 'chmod +x ChessCore-*.AppImage\n./ChessCore-*.AppImage',
        },
      },
    ],
  },
  {
    slug: 'first-game-tutorial',
    title: 'First Game Tutorial',
    summary: 'Start a local game, switch board orientations, review moves, and inspect engine evaluations.',
    category: 'Getting Started',
    filePath: 'docs/first-game-tutorial.md',
    sections: [
      {
        heading: 'Creating Your First Board Session',
        paragraphs: [
          'ChessCore runs offline-first out of the box. You do not need an online account to play a local two-player game, practice against a configured UCI engine, or annotate moves.',
        ],
        steps: [
          'Launch ChessCore and open Play Chess from the main dashboard.',
          'Choose Human vs. Human for over-the-board study or Human vs. Engine after adding a compatible UCI engine.',
          'Set time controls (classical, rapid, blitz, or untimed) and select your starting color.',
        ],
      },
      {
        heading: 'Navigating Moves & Analysis',
        paragraphs: [
          'Use the Left and Right arrow keys to step backward and forward through the move list. Click any move in the notation pane to branch a variation without overwriting the main line.',
        ],
      },
    ],
  },
  {
    slug: 'adding-chess-engines',
    title: 'Adding Chess Engines',
    summary: 'Register Stockfish, Torch, or any compatible external UCI engine binary inside ChessCore.',
    category: 'Engines',
    filePath: 'docs/adding-chess-engines.md',
    sections: [
      {
        heading: 'How ChessCore Uses UCI Engines',
        paragraphs: [
          'ChessCore communicates with external chess engines through the Universal Chess Interface (UCI) protocol over standard input and output streams. This allows you to bring your own locally compiled or downloaded engine binaries.',
        ],
        steps: [
          'Obtain a compatible native UCI engine binary for your operating system and CPU (for example Stockfish AVX2/NEON or another UCI-compatible binary).',
          'Open Engine Manager inside ChessCore and choose Add Engine.',
          'Browse to the executable file on disk and let ChessCore run a UCI handshake (`uci` / `uciok`) to verify compatibility.',
        ],
      },
      {
        heading: 'Compatibility Guidelines',
        paragraphs: [
          'Engine binaries are platform-specific: a Windows .exe binary will not run natively on macOS or Linux without compatibility layers, and x64 AVX2 builds require supporting x86-64 CPUs. Always pick an engine build compiled for your exact OS and instruction set.',
        ],
      },
    ],
  },
  {
    slug: 'engine-configuration',
    title: 'Engine Configuration',
    summary: 'Tune Threads, Hash table size, MultiPV lines, and Syzygy tablebase paths for balanced performance.',
    category: 'Engines',
    filePath: 'docs/engine-configuration.md',
    sections: [
      {
        heading: 'Core UCI Parameters',
        paragraphs: [
          'Every engine registered in ChessCore exposes its supported UCI options directly in the Engine Manager panel. Adjusting these values keeps analysis fast without saturating system memory or battery.',
        ],
        steps: [
          'Threads: Start with half of your logical CPU cores during multi-tasking, or up to physical core count for deep overnight analysis.',
          'Hash: Allocate 256 MB to 2048 MB of RAM depending on available system memory and analysis depth.',
          'MultiPV: Set to 2 or 3 when comparing candidate moves; keep at 1 for maximum single-line search depth.',
        ],
      },
      {
        heading: 'Running Multi-Engine Comparisons',
        paragraphs: [
          'In Multi-Engine Analysis mode, ChessCore can run multiple configured UCI engines concurrently on the same board state. Reduce each engine’s thread allocation so total active threads do not exceed your CPU core count.',
        ],
      },
    ],
  },
  {
    slug: 'pgn-import-export',
    title: 'PGN Import and Export',
    summary: 'Organize, search, annotate, and export Portable Game Notation collections locally.',
    category: 'Databases',
    filePath: 'docs/pgn-import-export.md',
    sections: [
      {
        heading: 'Importing PGN Files',
        paragraphs: [
          'ChessCore stores game collections locally so you can search by player, event, ECO opening code, result, or board position without uploading files to external servers.',
        ],
        steps: [
          'Open Game Database and select Import PGN.',
          'Select one or more .pgn files from your computer.',
          'Inspect indexed headers, filter games, and open any game directly in the analysis board.',
        ],
      },
      {
        heading: 'Exporting Annotated Games',
        paragraphs: [
          'Variations, NAG symbols, text comments, and engine evaluations added during study can be saved back to standard PGN format for sharing or archival.',
        ],
        code: {
          label: 'Example PGN header structure',
          content: '[Event "Club Championship"]\n[Site "Local Study"]\n[Date "2026.04.12"]\n[White "Player A"]\n[Black "Player B"]\n[Result "1-0"]\n[ECO "C84"]',
        },
      },
    ],
  },
  {
    slug: 'opening-repertoire-guide',
    title: 'Opening Repertoire Guide',
    summary: 'Build structured White and Black opening files and drill lines offline.',
    category: 'Study Workflow',
    filePath: 'docs/opening-repertoire-guide.md',
    sections: [
      {
        heading: 'Structuring Repertoire Files',
        paragraphs: [
          'Separate your study into dedicated White and Black repertoire trees. Each node can hold candidate moves, reference statistics from local databases, and concise memory notes.',
        ],
        steps: [
          'Create a new repertoire and assign its color perspective (White or Black).',
          'Record main lines and critical sidelines from the analysis board or Opening Explorer.',
          'Use Practice Mode to drill transpositions and spot forgotten responses.',
        ],
      },
      {
        heading: 'Using Local Opening Databases',
        paragraphs: [
          'Pair your repertoire with locally stored reference databases to compare master frequency and win/draw/loss distributions alongside engine evaluations—all without network latency.',
        ],
      },
    ],
  },
  {
    slug: 'troubleshooting',
    title: 'Troubleshooting',
    summary: 'Resolve engine handshake errors, executable permissions, and graphics display issues.',
    category: 'Support',
    filePath: 'docs/troubleshooting.md',
    sections: [
      {
        heading: 'Engine Fails to Start or Respond',
        paragraphs: [
          'If an added engine immediately exits or fails the UCI check, verify that the binary matches your CPU architecture (for example, AVX2 vs. standard x64 or ARM64) and has execute permissions on macOS or Linux.',
        ],
        code: {
          label: 'Verify a UCI binary manually in terminal',
          content: './stockfish\nuci\nquit',
        },
      },
      {
        heading: 'Reporting Issues',
        paragraphs: [
          'When reporting a bug on GitHub Issues, include your operating system, ChessCore release tag, the engine binary version (if engine-related), and clear steps to reproduce the behavior.',
        ],
      },
    ],
  },
];
