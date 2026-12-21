# Specification

## File Layout

```text
index.html              Page shell and overlay roots
src/styles.css          Layout, skeuomorphic materials, animations
src/main.js             DOM rendering, pointer interactions, UI-only state
src/state.js            Pure state model, selectors, state transitions
src/data.js             Deterministic demo apps, windows, clipboards, workspaces
src/icons.js            Inline SVG icon definitions
scripts/serve.mjs       Zero-dependency static server for local use
tests/state.test.mjs    Node test runner tests for state.js
flake.nix               Nix development shell
flake.lock              Pinned nixpkgs unstable tarball input
```

## Development Commands

- `nix develop` enters the development shell from `flake.nix` (nixpkgs unstable tarball `nixexprs.tar.zst`).
- `npm start` starts `scripts/serve.mjs` on `127.0.0.1:4173` (override with `PORT`).
- `npm test` runs `node --test tests/*.test.mjs`.
- `npm run check` runs `node --check` on every JavaScript module.

## State Model

The persisted state is a plain JSON-serializable object stored under `localStorage` key `new-desktop-mockup/state-v1`.

```text
{
  version: 1,
  appMenuMode: "dropdown" | "lim" | "disabled",
  nextClipboardNumber,
  activeWorkspaceId,
  focusedWindowId,
  maximizedWindowId,
  showDesktop,
  clipboardViewOpen,
  selectedGroupId,
  workspaces: [{ id, name, dynamic }],
  groups: {
    [groupId]: { id, workspaceId, side: "left" | "right", order, items: [{ type: "window" | "clipboard", id }] }
  },
  windows: {
    [windowId]: { ...definition, open, workspaceId, x, y, width, height, z }
  },
  clipboards: {
    [clipboardId]: { ...definition, workspaceId }
  },
  nextGroupNumber,
  nextWorkspaceNumber
}
```

### State transitions

- All mutations are exported from `src/state.js` as pure functions returning a new state object.
- `openWindow` opens and focuses a window, switches to its workspace if needed, and places a closed window back into a shelf group.
- `focusWindow` raises the window's z-order. Focusing another window restores an existing maximized window.
- `minimizeWindow` hides the window, ensures its item is in a shelf group, and reconciles focus.
- `closeWindow` hides the window, removes it from shelf groups, and cleans up empty dynamic workspaces.
- `toggleMaximize` maximizes or restores the focused window. Only one window can be maximized.
- `setShowDesktop` hides or restores open windows while preserving their open state.
- `moveItemToGroup`, `moveItemToNewGroup`, `moveItemToWorkspace`, `moveItemToNewWorkspace`, `moveItemToDesktop`, and `moveGroupTo` relocate items and groups while keeping `workspaceId`, ordering, and focus consistent.
- Creating a dynamic workspace increments `nextWorkspaceNumber`; cleanup removes dynamic workspaces with no groups and updates the active workspace if needed.
- `resetState` returns `createInitialState()`.
- `setAppMenuMode` switches the persisted menu mode between `lim`, `dropdown`, and `disabled`.
- `addDroppedEntries` converts external file, directory, or link entries into clipboard items and appends them to the target group or a new shelf group without a count cap.
- `addClipboardToGroup` creates a clipboard from a normal mock copy and saves it into the specified group, the selected group, or the first active-workspace group.
- `serializeState` / `deserializeState` round-trip the full state and hydrate default values for legacy state missing `appMenuMode` or `nextClipboardNumber`.

### Derived selectors

- `getShelfGroups(state, workspaceId, side)` returns groups sorted by `order`.
- `getVisibleOpenWindows(state)` returns open windows for the active workspace sorted by z-order, excluding hidden desktop mode.
- `getWindowMaterial(state, windowId)` returns `"refracting"` for the focused window and `"opaque"` otherwise.
- `isStatusBarMerged(state)` is true when a maximized window is visible on the active workspace.
- `getStatusBarMaterial(state)` returns `"refracting"` when a visible maximized window is focused, `"opaque"` when it is not focused, and `"default"` otherwise.
- `getOccludedWindowIds(state)` returns visible windows that are hidden because a higher window overlaps at least 25% of their area, or because another window is maximized.
- `getWidgetWindowId(state, group)` returns the window id when a group contains exactly one window whose app supports widgets; otherwise it returns `null`.
- `searchState(state, query)` searches apps, windows, clipboards, workspaces, and actions, returning typed results with a deterministic order.

## Visual System

- The wallpaper uses layered CSS gradients and soft color orbs so glass refraction has visible detail behind it.
- Surface tokens:
  - `--glass-bg`, `--glass-border`, `--glass-highlight` define the refracting glass.
  - `--opaque-bg`, `--opaque-border` define unfocused window surfaces.
  - `--statusbar-height` is 42px; window border width is 4px.
- Focused windows use `backdrop-filter: blur(...) saturate(...)`, translucent gradients, an SVG displacement filter where supported, and reflection highlights. Unfocused windows use an opaque gradient and no backdrop bleed.
- When a focused window is maximized, it fills the viewport inside its 4px border, hides its title bar, places content below the status bar height, and applies the same glass material to the status bar with no seam. The status bar moves inside the 4px frame at 4px offsets and remains interactive.
- When a maximized window is not focused, the merged surface uses the opaque material.
- Overlapping windows: any unfocused window overlapped by a higher window by at least 25% of its own area is marked `is-auto-hidden` and retracts downward. Hidden windows are revealed by moving the pointer to the left or right edge (16px zones), scrolling the desktop background, or activating the hidden-window indicator. Revealed windows are partially transparent and interactive; clicking one focuses it. The indicator shows the count of hidden windows.
- App menu modes: `dropdown` uses the chevron popover; `lim` replaces the chevron with clickable local menu labels in the title bar (LIM-capable apps show their lim labels, unsupported apps show only `Window`); `disabled` removes menu interaction while retaining the app icon and title. The Settings window provides the three-way switch.
- Widgets: a group containing a single window for a widget-capable app renders the card as a widget face without an app logo and omits that app's icon from the group icon row. Adding a second window to the group returns the regular window thumbnail and icon.

## Workspace Strip

- The status bar workspace strip has a fixed width equal to five workspace slots regardless of how many workspaces exist, so changing the number of workspaces never shifts the status bar layout.
- At most five workspace buttons are visible at once. When more exist, the strip shows a window of five around the active workspace and edge items are partially clipped and faded with a mask.
- Each workspace button has a stable slot width; a partially visible edge slot fades instead of collapsing.

## Shelf Layout and Interactions

- Each side shelf is a vertically scrollable stack of groups with top/bottom edge fade when scrolled.
- Left groups tilt from front-left toward back-right; right groups mirror the tilt.
- Cards within a group are offset diagonally and stacked; a group can contain window cards and clipboard cards.
- The icon row below each group is not tilted and shows each app icon plus a clipboard badge when the group contains clipboards.
- Dragging an item uses a floating ghost. Drop targets are `.shelf-group`, `.shelf-dropzone` (side shelf), `.desktop-canvas` (opens a window at the drop point), and workspace drop targets.
- Drag threshold is 6px. Escape cancels a drag.
- Hovering and focusing a group selects/raises it. Clicking a window card opens/focuses the window; clicking a clipboard card opens the clipboard view.
- Dropping a clipboard card onto an open window focuses that window and announces a mock paste.
- Workspace switching is also available by scrolling the workspace strip, pressing `Alt+ArrowLeft` / `Alt+ArrowRight`, or pressing `Alt+1` through `Alt+9`.
- Hovering a workspace slot shows a fixed preview popover with that workspace's item chips and group/item counts, positioned below the slot or above when space is tight. The preview hides when the pointer leaves the strip or state changes.
- External file-manager drops: `dragover` accepts `Files` and `text/uri-list` payloads. Dropping on a shelf group appends clipboards to that group; dropping on a shelf creates a new group on that side; dropping elsewhere on the desktop creates a new group on the nearer side. Browser-provided names, URI-list paths, and directory entries are stored as clipboard items (`folder`, `file`, or `link`) without a cap.
- Right-click opens a context menu with actions appropriate to the target.

## Launcher

- The bottom pill opens the launcher palette; clicking outside or pressing Escape closes it.
- The palette shows apps, windows, clipboards, workspaces, actions, and an AI suggestion entry.
- Arrow keys move the active result, Enter executes it, and `Ctrl/Cmd+K` opens the palette.
- Hovering the pill reveals a dock of favorite apps with a reflective tray.

## Overlays and Keyboard

- The workspace manager overlay lists workspace cards and a New workspace card. Dragging an item over the overlay shows drop targets; dropping moves the item.
- Dragging empty desktop background shows the workspace manager and switches workspace when dropped on a card.
- `Escape` closes menus, popovers, the launcher, clipboard view, and workspace overlay.
- `Alt+ArrowLeft` / `Alt+ArrowRight` switch workspaces.
- `aria-live` announces toast feedback and material/state changes.

## Persistence and Limitations

- State is persisted after each transition; invalid or incompatible stored data falls back to the initial demo state.
- Mock windows, clipboards, app menus, notifications, and AI responses are deterministic demo data.
- Browser security prevents access to real OS window management, clipboard history, arbitrary filesystem paths, and real AI; the mockup simulates these. External file drops may provide full `file://` URI paths on some desktops, but otherwise receive only browser-provided names and metadata; no filesystem reads are performed.
