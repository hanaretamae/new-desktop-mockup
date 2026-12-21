# ADR 0001: Dependency-Free Static Web Mockup

## Context

The project is an interactive design mockup of a desktop concept with tilted shelves, draggable groups, glass window surfaces, a merged maximized status bar, launcher search, and simulated workspaces. It needs to be reproducible, easy to open in a browser, and free of agent- or platform-specific mandatory dependencies.

## Decision

Implement the mockup as a static web application using HTML, CSS, and native ES modules. Use Pointer Events for custom drag interactions, CSS transforms and animations for the tilted shelf and 3D dock, `backdrop-filter` plus layered reflections for glass surfaces, and `localStorage` for persistence. Use Node.js standard libraries for a small static server and tests, and a Nix flake for the development shell.

## Alternatives

- **React/Vite application:** stronger component tooling but adds dependencies, a build step, and configuration that is unnecessary for a self-contained mockup.
- **Desktop application (Electron/Tauri):** would permit more native integration but conflicts with the mockup scope and adds platform-specific build requirements.
- **Generated static image:** simple to produce but cannot demonstrate drag, focus, workspace, or launcher behavior.

## Consequences

- The mockup runs with no install or build step and is easy to serve and test locally.
- Real OS integration remains simulated because browser APIs do not expose window management, clipboard history, or arbitrary filesystem paths.
- State logic is isolated in `src/state.js` so it can be unit-tested with `node --test`.
- Nix provides a reproducible development shell pinned by `flake.lock`; users without Nix can still use Node.js 24+ directly.

## Status

accepted
