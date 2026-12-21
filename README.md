# new-desktop-mockup

Interactive browser mockup of a skeuomorphic future desktop: niri-style scrollable tiled windows (drag to reorder columns, resize from borders, and niri-derived Meta/Super keybindings), pinned PiP windows, a borderless status bar with split left/right Dynamic Island pills, Stage Manager-inspired perspective-tilted shelves for windows and clipboards, draggable groups, a customizable task tray and Control Center, and a pill launcher with a Snow Leopard-inspired 3D glass shelf dock over a static Windows 11 Bloom-style wallpaper in Aoi Yumemiya's palette with aurora waves. Light (default), dark, and system-only-dark themes, a Liquid Glass material, and a Help app that explains how to use the desktop are built in. The interface supports English and Japanese through a locale-file-based i18n layer. The mockup uses only browser APIs and Node.js standard libraries; it has no runtime dependencies.

**Live demo:** https://hanaretamae.github.io/new-desktop-mockup/ (GitHub Pages, deployed from `master`)

## Getting Started

Requires Node.js 24 or newer, or enter the Nix development shell with `nix develop`.

```sh
npm start      # Serve http://127.0.0.1:4173
npm test       # Run state tests
npm run check  # Run JavaScript syntax checks
```

## Documents

- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) — Functional and non-functional requirements and acceptance criteria.
- [docs/SPEC.md](docs/SPEC.md) — UI structure, state model, interactions, and persistence specification.
- [docs/adr/0001-static-web-mockup.md](docs/adr/0001-static-web-mockup.md) — Technology decision for the dependency-free static web implementation.
- [AGENTS.md](AGENTS.md) — Common instructions for AI coding agents working in this repository.
- [docs/AI_DEVELOPMENT.md](docs/AI_DEVELOPMENT.md) — Detailed development policy referenced by AGENTS.md for specific work.
