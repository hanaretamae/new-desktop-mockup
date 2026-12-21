# Requirements

## Purpose

Provide an interactive browser mockup of the "future desktop" concept: a desktop organized around shelf-based window and clipboard management, a transparent status bar, and a launcher that searches across the system. The mockup is intended for design exploration and demonstration rather than real operating-system integration.

## Functional Requirements

### Desktop and status bar

- FR-1: Show a desktop canvas with a wallpaper and a transparent top status bar.
- FR-2: The status bar shows dynamic workspaces and the focused application on the left, the clock and a Dynamic Island-style pill in the center, and notifications, control center, task tray, and Show Desktop on the right.
- FR-3: Status bar controls open mock popovers and can toggle Show Desktop.

### Shelves and groups

- FR-4: Show a shelf on both the left and the right side of the desktop.
- FR-5: Shelves display groups of windows and clipboards as staggered, inward-tilted stacks with an app/clipboard icon row below each group.
- FR-6: Hovering a group brings it forward; scrolling the shelf fades content at the overflow edges.
- FR-7: Switching workspaces or toggling the clipboard view plays a page-flip animation on the shelves.
- FR-8: The clipboard view shows the active workspace's clipboards in the center of the desktop.

### Windows

- FR-9: Windows have a 4px border and a title bar with close, minimize, and maximize controls on the left, followed by the app icon and title, plus an app menu button.
- FR-10: A focused window surface renders as refracting glass; an unfocused window surface renders as opaque.
- FR-11: Maximizing a focused window hides its title bar, merges the window and status bar into one continuous glass surface with the same 4px outer border, and makes the status bar use the same glass material.
- FR-12: Restoring a maximized window separates the status bar and window surfaces.
- FR-13: Minimizing a window hides it and keeps or returns its thumbnail to a shelf group. Closing a window hides it and removes it from shelf groups.
- FR-14: The app menu always includes window operations; apps marked as supporting menus include additional app-specific entries.
- FR-15: When a window substantially overlaps a higher window, it auto-hides. Reveal hidden windows by moving the cursor to the left or right screen edge, scrolling the desktop background, or activating the hidden-window indicator; clicking a revealed window focuses it.
- FR-15a: Support three persisted app menu modes: `dropdown` (chevron popover), `lim` (local integrated menu labels in the title bar), and `disabled`. The Settings window switches between them; unsupported apps show only the Window menu in LIM mode.
- FR-15b: Groups containing a single window whose app supports widgets render that card as a widget without an app logo; adding a second window restores the regular window thumbnail.

### Workspaces

- FR-16: Provide five default workspaces. The status bar workspace strip has a fixed width equal to five workspace slots even when fewer workspaces exist, displays up to five workspaces at once, and fades items partially at the strip edges.
- FR-16a: Hovering a workspace slot previews that workspace's groups and items in a fixed popover near the strip without switching the active workspace.
- FR-17: Workspaces beyond the default five are dynamic: creating one when dropping an item onto "New workspace" is automatic, and empty dynamic workspaces are removed automatically.
- FR-18: Opening the workspace manager shows workspace cards; dragging an item or group shows workspace drop targets.

### Launcher and search

- FR-19: A pill-shaped launcher button sits at the bottom center. Clicking it opens a centered search palette; hovering it reveals a 3D dock of favorite apps.
- FR-20: Search covers apps, windows, clipboards, workspaces, and desktop actions, and supports keyboard navigation.
- FR-21: AI-style conversation is simulated with deterministic canned responses; no external service is contacted.

### Dragging, clipboards, and persistence

- FR-22: Drag shelf items between groups, sides, workspaces, or onto the desktop; drag groups between shelves and workspaces; drop a clipboard onto a window to trigger a mock paste.
- FR-22a: Accept external file-manager drops containing files, directories, or `file://`/web URI paths on shelf groups, shelves, or the desktop, and store them unlimited as clipboard items in the target group or a new group.
- FR-22b: A window context-menu copy action saves a mock clipboard into the window's current group (falling back to the selected group).
- FR-23: Dragging the desktop background opens the workspace manager for workspace switching.
- FR-24: Windows and clipboards can share a group; when a window in such a group is open, the clipboard remains visible in the shelf group.
- FR-25: Save layout, groups, window positions, workspaces, and focus state to `localStorage` and restore it on reload.
- FR-26: Provide a reset action that restores the deterministic demo state.

### Development environment

- FR-27: Provide a `flake.nix` development shell using nixpkgs unstable (`nixos-unstable` `nixexprs.tar.zst`) with Node.js and Python.
- FR-28: Provide CLI commands for serving, testing, and syntax checking without external dependencies.

## Non-Functional Requirements

- NFR-1: No runtime or build dependencies; use HTML, CSS, ES modules, and Node.js standard libraries only.
- NFR-2: Do not require network access at runtime.
- NFR-3: Target current desktop browsers with a 16:9 viewport; mobile layouts are not a primary target.
- NFR-4: Provide keyboard access to overlays and the launcher, visible focus states, and reduced-motion fallbacks.
- NFR-5: Keep state transitions in pure functions covered by unit tests.
- NFR-6: Treat real OS window management, real clipboard history, arbitrary deep filesystem access, and real AI as out of scope; simulate them with deterministic demo data. External file drops use only browser-provided file metadata and URI-list paths.

## Acceptance Criteria

- AC-1: `npm start` serves the mockup and the page renders without console errors.
- AC-2: `npm test` passes tests covering focus, open/minimize/close/maximize, material derivation, grouping, workspace creation/cleanup, search, and persistence validation.
- AC-3: A focused window has refracting glass styling and an unfocused window has opaque styling; a focused maximized window produces a merged status bar with the same glass styling.
- AC-4: Shelf items can be dragged between groups and sides, and the resulting state is reflected after reload.
- AC-5: Launcher search finds apps, windows, clipboards, and workspaces, and can execute their actions.
- AC-6: `flake.nix` evaluates and provides `node` and `python3` in the default development shell.
- AC-7: Overlapping windows auto-hide, the edge/scroll/indicator reveal paths show them, workspace hover previews work, all three app menu modes work and persist, widget-capable single-window groups render without logos, and external URI/file drops add clipboards.
