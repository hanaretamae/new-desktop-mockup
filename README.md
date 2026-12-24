# new-desktop-mockup

**English** | [日本語](README.ja.md)

An interactive browser mockup that explores what a future desktop could feel like.

**▶ Try it live: https://hanaretamae.github.io/new-desktop-mockup/**

## What it is

Windows tile side by side like in [niri](https://github.com/YaLTeR/niri): they form columns that you scroll through, stack, drag around and resize from any border. Minimized windows and clipboard snippets rest on tilted shelves on both sides of the screen, inspired by macOS Stage Manager. A transparent status bar, Dynamic Island-style pills, a Control Center and a pill-shaped launcher complete the desktop.

The look combines a Liquid Glass material with light, dark and "system only dark" themes over Aurora, a sculptural glass-flower wallpaper. The interface is available in English and Japanese, and a built-in **Help** app (open it from the launcher) explains every feature and keyboard shortcut.

Everything is simulated in the browser with demo data: no real windows, files or clipboard are touched, and nothing is sent anywhere. Your layout is saved in the browser's local storage.

## Run it locally

You need Node.js 24 or newer (or run `nix develop` to enter the Nix development shell). There are no dependencies to install.

```sh
npm start      # Serve the mockup at http://127.0.0.1:4173
npm test       # Run the unit tests
npm run check  # Check JavaScript syntax
```

## Documents

- [Requirements](docs/REQUIREMENTS.md): what the mockup must do and how it is accepted.
- [Specification](docs/SPEC.md): UI structure, state model, interactions and persistence.
- [Designs](docs/design/README.md): the designs of the system, what they have in common and how to add one. Aurora is the default: its [look](docs/design/aurora/LOOK.md), [shadows](docs/design/aurora/SHADOWS.md), [icons](docs/design/aurora/ICONS.md) and [sounds](docs/design/aurora/SOUNDS.md).
- [Design references](docs/design/REFERENCES.md): talks, guidelines and systems the design looks at.
- [ADR 0001: static web mockup](docs/adr/0001-static-web-mockup.md): why it is a dependency-free static site.
- [AGENTS.md](AGENTS.md) and [AI development policy](docs/AI_DEVELOPMENT.md): instructions for AI coding agents.
