# ChessCore — Desktop Workstation & Official Website

**ChessCore** is an offline-first chess desktop workstation and official download portal (`Your Chess. Your Engines. Your Workspace.`).

## Included in This Repository

1. **ChessCore Desktop Application** (`src/components/desktop/`, `src/engine/`, `electron/`):
   - Play locally against the built-in ChessCore alpha-beta engine or another player (`Local 2P`) with game clocks, promotion picker, and sound FX.
   - MultiPV engine analysis panel, evaluation bar, and evaluation timeline graph.
   - Local PGN Database (search, filter, import/export `.pgn`, open in analysis), Opening Repertoire explorer, Position/FEN editor, and Electron IPC bridge for native UCI engines (Stockfish, Torch, etc.).
2. **Official ChessCore Website** (`src/components/`):
   - Responsive dark landing page, OS-aware GitHub Releases download portal, interactive hero workstation preview, 8-screen showcase, documentation hub, and FAQ.
3. **Automated GitHub Releases Pipeline** (`.github/workflows/release.yml`):
   - Compiles Windows (`.exe` NSIS x64/ARM64 + portable), macOS (`.dmg` Apple Silicon + Intel), and Linux (`.AppImage` + `.deb`) desktop binaries and publishes them directly to GitHub Releases.

## Configuration

The website automatically connects to [`Pixel-Thecoder/ChessCore`](https://github.com/Pixel-Thecoder/ChessCore) (`src/config/site.ts`), or can be customized via `.env`:

```env
VITE_GITHUB_OWNER="Pixel-Thecoder"
VITE_GITHUB_REPO="ChessCore"
```

## Development

```bash
npm install
npm run dev
```

To run locally inside Electron (requires installing Electron locally with `npm install --no-save electron`):

```bash
npm run build
npm run desktop:dev
```

## Verification & Build

```bash
npx --yes tsx --test src/engine/chessEngine.test.ts src/utils/core.test.ts
npm run lint
npm run build
```

## Publishing Desktop Binaries to GitHub Releases

1. Push this repository to GitHub (`Pixel-Thecoder/ChessCore`).
2. Either push a version tag (`git tag v0.1.0 && git push origin v0.1.0`) **or** open **Actions → Build & Release ChessCore Desktop → Run workflow** right inside GitHub.
3. GitHub Actions automatically compiles Windows, macOS, and Linux installers and attaches them to a new GitHub Release. The official website download cards will immediately detect and link those installers.

## GitHub Pages Website Deployment

Enable **Settings → Pages → Source: GitHub Actions**. Pushing to `main` automatically deploys the website via `.github/workflows/deploy.yml`.
