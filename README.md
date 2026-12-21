# new-desktop-mockup

Interactive browser mockup of a skeuomorphic future desktop: a transparent status bar, tilted shelves for windows and clipboards, draggable groups, and a pill launcher with a 3D dock. The mockup uses only browser APIs and Node.js standard libraries; it has no runtime dependencies.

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
