# ChessCore Website

Official landing page, download portal, and documentation gateway for **ChessCore** — a professional, offline-first desktop chess analysis workstation.

> **Your Chess. Your Engines. Your Workspace.**

## Features

- **Automatic OS Detection & Download Portal**: Detects Windows, macOS, and Linux visitors and matches verified installer assets directly from the official GitHub Releases API without inventing fallback download URLs.
- **Interactive Workstation Concept Preview**: Step through moves, inspect MultiPV engine lines, and follow the centipawn evaluation graph in the hero preview.
- **8-Screen Application Showcase**: Interactive gallery of clearly labeled concept previews with keyboard-accessible lightbox inspection.
- **UCI Engine Overview**: Explains the Universal Chess Interface protocol along with Stockfish, Torch, and custom UCI engine compatibility.
- **In-App Documentation Gateway**: Linked directly to the repository guides under `docs/`.
- **GitHub Pages Ready**: Configured with relative Vite base paths (`base: './'`) and automated GitHub Actions deployment.

## Configuration

The site is connected to [`Pixel-Thecoder/ChessCore`](https://github.com/Pixel-Thecoder/ChessCore) by default (`src/config/site.ts`). You can override the target GitHub repository via environment variables (see `.env.example`):

```env
VITE_GITHUB_OWNER="Pixel-Thecoder"
VITE_GITHUB_REPO="ChessCore"
```

When deployed to GitHub Pages (`https://<owner>.github.io/<repo>/`), the site also detects `<owner>` and `<repo>` automatically if environment variables are omitted.

## Development

```bash
npm install
npm run dev
```

## Verification & Build

```bash
npx --yes tsx --test src/utils/core.test.ts
npm run lint
npm run build
```

## GitHub Pages Deployment

Push to `main` with GitHub Pages enabled (**Settings -> Pages -> Source: GitHub Actions**). The included workflow at `.github/workflows/deploy.yml` builds the static bundle and publishes `dist/` automatically.
