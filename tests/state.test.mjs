import test from "node:test";
import assert from "node:assert/strict";

import {
  APP_MENU_MODES,
  CUSTOMIZABLE_CONTROLS,
  DEFAULT_CUSTOMIZATION,
  addClipboardToGroup,
  addDroppedEntries,
  closeWindow,
  createDynamicWorkspace,
  createInitialState,
  cycleWorkspace,
  deserializeState,
  focusWindow,
  getOccludedWindowIds,
  getItemGroup,
  getOrderedGroups,
  getWorkspaceLayout,
  setWorkspaceLayout,
  sectionListEntries,
  getShelfGroups,
  getStatusBarMaterial,
  getTiledWindows,
  getVisibleOpenWindows,
  getWidgetWindowId,
  getWidgetWindowIds,
  freezeShelfPositions,
  hasMediaSession,
  getWindowMaterial,
  isStatusBarMerged,
  launchApp,
  minimizeWindow,
  moveGroupTo,
  moveItemToDesktop,
  moveItemToGroup,
  moveItemToNewGroup,
  moveItemToNewWorkspace,
  moveItemToWorkspace,
  normalizeCustomization,
  openNewWindow,
  launchAppWindow,
  openWindow,
  resetState,
  restoreWindow,
  reorderTiledWindow,
  getTiledColumns,
  moveTiledWindow,
  consumeOrExpelWindow,
  expelWindowFromColumn,
  consumeWindowIntoColumn,
  moveWindowInColumn,
  searchState,
  selectGroup,
  serializeState,
  setActiveWorkspace,
  setTiledWindowRects,
  setTiledWindowWidths,
  clearTiledWindowSizes,
  setWindowBounds,
  toggleCustomizationControl,
  toggleDockFavorite,
  setAppMenuMode,
  setAppMenuReveal,
  APP_MENU_REVEALS,
  setClipboardViewOpen,
  setShowDesktop,
  setWindowPinned,
  setWindowPosition,
  toggleClipboardView,
  toggleMaximize,
  toggleShowDesktop,
  toggleWindowPinned,
} from "../src/state.js";
import { STORAGE_KEY, STATE_VERSION } from "../src/data.js";
import { getLanguage, setLanguage, t } from "../src/i18n.js";

test("initial state has six fixed workspaces and deterministic focus", () => {
  const state = createInitialState();
  assert.equal(state.version, STATE_VERSION);
  assert.equal(STORAGE_KEY, "new-desktop-mockup/state-v1");
  assert.equal(state.workspaces.length, 6);
  assert.deepEqual(
    state.workspaces.map((workspace) => workspace.id),
    ["ws-1", "ws-2", "ws-3", "ws-4", "ws-5", "ws-6"],
  );
  assert.equal(state.workspaces[0].dynamic, false);
  assert.equal(state.activeWorkspaceId, "ws-1");
  assert.equal(state.focusedWindowId, "win-browser");
  assert.equal(state.windows["win-browser"].open, true);
  assert.equal(state.windows["win-notes"].open, true);
  assert.equal(getShelfGroups(state, "ws-1", "left").length, 2);
  assert.equal(getShelfGroups(state, "ws-1", "right").length, 2);
  assert.equal(getVisibleOpenWindows(state).length, 2);
});

test("workspace 6 is a dense demo whose shelves need scrolling", () => {
  const state = createInitialState();
  const left = getShelfGroups(state, "ws-6", "left");
  const right = getShelfGroups(state, "ws-6", "right");
  assert.ok(left.length >= 6, "left shelf has many groups");
  assert.ok(right.length >= 5, "right shelf has many groups");
  const clips = Object.values(state.clipboards).filter((clip) => clip.workspaceId === "ws-6");
  assert.ok(clips.length >= 100);
  const clipGroups = [...left, ...right].filter((group) => group.items.every((item) => item.type === "clipboard"));
  assert.ok(
    clipGroups.filter((group) => group.items.length >= 5).length >= 3,
    "several clipboard groups hold many items",
  );
  const longest = Math.max(...clipGroups.map((group) => group.items.length));
  assert.ok(longest >= 30 && longest <= 100, "one clipboard group holds a long (30-100) history");
  for (const group of clipGroups) {
    for (const item of group.items) {
      assert.equal(state.clipboards[item.id]?.workspaceId, "ws-6");
    }
  }
  const windowGroup = [...left, ...right].find((group) => group.items.every((item) => item.type === "window"));
  assert.ok(windowGroup && windowGroup.items.length >= 8, "one group holds many windows");
  for (const item of windowGroup.items) {
    assert.equal(state.windows[item.id]?.workspaceId, "ws-6");
    assert.equal(state.windows[item.id]?.open, false);
  }
  const created = createDynamicWorkspace(state);
  assert.equal(created.workspaces.at(-1).id, "ws-7");
});

test("window material and status bar material follow focus and maximize", () => {
  let state = createInitialState();
  assert.equal(getWindowMaterial(state, "win-browser"), "refracting");
  assert.equal(getWindowMaterial(state, "win-notes"), "opaque");
  assert.equal(isStatusBarMerged(state), false);
  assert.equal(getStatusBarMaterial(state), "default");

  state = toggleMaximize(state, "win-browser");
  assert.equal(state.maximizedWindowId, "win-browser");
  assert.equal(state.focusedWindowId, "win-browser");
  assert.equal(isStatusBarMerged(state), true);
  assert.equal(getStatusBarMaterial(state), "refracting");
  assert.equal(getWindowMaterial(state, "win-browser"), "refracting");

  const unfocused = structuredClone(state);
  unfocused.focusedWindowId = "win-notes";
  assert.equal(getStatusBarMaterial(unfocused), "opaque");

  state = restoreWindow(state, "win-browser");
  assert.equal(state.maximizedWindowId, null);
  assert.equal(isStatusBarMerged(state), false);
  assert.equal(getStatusBarMaterial(state), "default");
});

test("Show Desktop hides windows and restores the focused maximized window", () => {
  let state = toggleMaximize(createInitialState(), "win-browser");
  state = setShowDesktop(state, true);
  assert.equal(state.showDesktop, true);
  assert.deepEqual(getVisibleOpenWindows(state), []);
  assert.equal(isStatusBarMerged(state), false);
  assert.equal(getWindowMaterial(state, "win-browser"), "opaque");

  state = toggleShowDesktop(state);
  assert.equal(state.showDesktop, false);
  assert.equal(state.focusedWindowId, "win-browser");
  assert.equal(isStatusBarMerged(state), true);
});

test("focusing another open window restores a maximized window", () => {
  let state = toggleMaximize(createInitialState(), "win-browser");
  state = focusWindow(state, "win-notes");
  assert.equal(state.maximizedWindowId, null);
  assert.equal(state.focusedWindowId, "win-notes");
  assert.equal(getWindowMaterial(state, "win-notes"), "refracting");
  assert.equal(getWindowMaterial(state, "win-browser"), "opaque");
});

test("open, minimize, close, and launch keep shelf groups consistent", () => {
  let state = createInitialState();
  state = openWindow(state, "win-files");
  assert.equal(state.windows["win-files"].open, true);
  assert.equal(state.focusedWindowId, "win-files");

  state = minimizeWindow(state, "win-files");
  assert.equal(state.windows["win-files"].open, false);
  assert.ok(
    Object.values(state.groups).some((group) =>
      group.items.some((item) => item.type === "window" && item.id === "win-files"),
    ),
  );

  state = closeWindow(state, "win-files");
  assert.equal(state.windows["win-files"].open, false);
  assert.ok(
    Object.values(state.groups).every((group) =>
      group.items.every((item) => !(item.type === "window" && item.id === "win-files")),
    ),
  );
  // The group still holds its clipboard.
  assert.ok(state.groups["grp-1"].items.some((item) => item.id === "clip-brief"));

  state = launchApp(state, "files");
  assert.equal(state.windows["win-files"].open, true);
  assert.equal(state.focusedWindowId, "win-files");
  assert.ok(
    Object.values(state.groups).some((group) =>
      group.items.some((item) => item.type === "window" && item.id === "win-files"),
    ),
  );
});

test("closing windows removes their empty group once no items remain", () => {
  let state = openWindow(createInitialState(), "win-terminal");
  assert.equal(state.activeWorkspaceId, "ws-2");
  assert.equal(state.focusedWindowId, "win-terminal");
  state = closeWindow(state, "win-terminal");
  assert.equal(state.groups["grp-11"], undefined);
  assert.ok(state.groups["grp-6"]);
  assert.deepEqual(state.groups["grp-6"].items, [{ type: "window", id: "win-timer" }]);
  assert.equal(state.focusedWindowId, null);
  state = closeWindow(state, "win-timer");
  assert.equal(state.groups["grp-6"], undefined);
});

test("item grouping moves windows and clipboards between groups and sides", () => {
  let state = createInitialState();
  state = moveItemToGroup(state, { type: "clipboard", id: "clip-brief" }, "grp-4");
  assert.ok(state.groups["grp-4"].items.some((item) => item.id === "clip-brief"));
  assert.ok(!state.groups["grp-1"].items.some((item) => item.id === "clip-brief"));
  assert.equal(state.clipboards["clip-brief"].workspaceId, "ws-1");

  state = moveItemToNewGroup(
    state,
    { type: "window", id: "win-notes" },
    "ws-1",
    "left",
    0,
  );
  const left = getShelfGroups(state, "ws-1", "left");
  assert.equal(left[0].items[0].id, "win-notes");
  assert.equal(state.windows["win-notes"].workspaceId, "ws-1");

  // The original right group keeps win-browser after win-notes moved out.
  assert.deepEqual(state.groups["grp-3"].items, [
    { type: "window", id: "win-browser" },
  ]);
});

test("moving an open focused window to another workspace reconciles focus", () => {
  let state = createInitialState();
  state = moveItemToWorkspace(
    state,
    { type: "window", id: "win-browser" },
    "ws-2",
  );
  assert.equal(state.windows["win-browser"].workspaceId, "ws-2");
  assert.equal(state.activeWorkspaceId, "ws-1");
  assert.equal(state.focusedWindowId, "win-notes");
  assert.deepEqual(
    getShelfGroups(state, "ws-2", "right").at(-1).items,
    [{ type: "window", id: "win-browser" }],
  );
});

test("dynamic workspaces are created and cleaned up automatically", () => {
  let state = createInitialState();
  state = createDynamicWorkspace(state);
  assert.equal(state.workspaces.length, 7);
  assert.equal(state.workspaces.at(-1).dynamic, true);

  state = moveItemToNewWorkspace(state, { type: "clipboard", id: "clip-brief" });
  const dynamic = state.workspaces.at(-1);
  assert.equal(dynamic.dynamic, true);
  assert.equal(state.activeWorkspaceId, dynamic.id);
  assert.ok(
    Object.values(state.groups).some(
      (group) =>
        group.workspaceId === dynamic.id &&
        group.items.some((item) => item.id === "clip-brief"),
    ),
  );

  state = moveItemToWorkspace(
    state,
    { type: "clipboard", id: "clip-brief" },
    "ws-1",
  );
  assert.equal(
    state.workspaces.some((workspace) => workspace.id === "ws-7"),
    false,
  );
  assert.equal(
    state.workspaces.some((workspace) => workspace.id === dynamic.id),
    false,
  );
  assert.ok(
    state.workspaces.some((workspace) => workspace.id === state.activeWorkspaceId),
  );
});

test("moving a group updates item workspaces and group order", () => {
  let state = createInitialState();
  state = moveGroupTo(state, "grp-2", "ws-2", "right", 0);
  assert.equal(state.groups["grp-2"].workspaceId, "ws-2");
  assert.equal(state.groups["grp-2"].side, "right");
  assert.equal(state.groups["grp-2"].order, 0);
  assert.equal(state.windows["win-code"].workspaceId, "ws-2");
  assert.equal(state.clipboards["clip-snippet"].workspaceId, "ws-2");
  assert.deepEqual(
    getShelfGroups(state, "ws-1", "left").map((group) => group.id),
    ["grp-1"],
  );
  assert.deepEqual(
    getShelfGroups(state, "ws-2", "right").map((group) => group.id),
    ["grp-2", "grp-6"],
  );
});

test("dragging a window to the desktop opens it as a pinned PiP window", () => {
  let state = moveItemToDesktop(
    createInitialState(),
    { type: "window", id: "win-files" },
    "ws-1",
    260,
    220,
  );
  assert.equal(state.windows["win-files"].open, true);
  assert.equal(state.windows["win-files"].pinned, true);
  assert.equal(state.windows["win-files"].x, 260);
  assert.equal(state.windows["win-files"].y, 220);
  assert.equal(state.focusedWindowId, "win-files");
  assert.ok(
    Object.values(state.groups).every((group) =>
      group.items.every((item) => !(item.type === "window" && item.id === "win-files")),
    ),
  );

  state = minimizeWindow(state, "win-files");
  assert.ok(
    Object.values(state.groups).some((group) =>
      group.items.some((item) => item.type === "window" && item.id === "win-files"),
    ),
  );
});

test("workspace switching, cycling, selection, position, and clipboard view", () => {
  let state = createInitialState();
  state = setActiveWorkspace(state, "ws-2");
  assert.equal(state.activeWorkspaceId, "ws-2");
  assert.equal(state.selectedGroupId, "grp-5");
  assert.equal(state.focusedWindowId, null);

  state = cycleWorkspace(state, 1);
  assert.equal(state.activeWorkspaceId, "ws-3");
  state = cycleWorkspace(state, -1);
  assert.equal(state.activeWorkspaceId, "ws-2");

  state = selectGroup(state, "grp-6");
  assert.equal(state.selectedGroupId, "grp-6");

  state = setWindowPosition(state, "win-browser", 123.4, 88.9);
  assert.equal(state.windows["win-browser"].x, 123);
  assert.equal(state.windows["win-browser"].y, 89);

  state = toggleClipboardView(state);
  assert.equal(state.clipboardViewOpen, true);
  state = setClipboardViewOpen(state, false);
  assert.equal(state.clipboardViewOpen, false);
});

test("search covers apps, windows, clipboards, workspaces, actions, and mock AI", () => {
  const state = createInitialState();

  assert.deepEqual(searchState(state, "   "), []);

  const files = searchState(state, "files");
  assert.ok(files.some((result) => result.type === "app" && result.targetId === "files"));
  assert.ok(files.some((result) => result.type === "window" && result.targetId === "win-files"));

  const brief = searchState(state, "brief");
  assert.ok(
    brief.some((result) => result.type === "clipboard" && result.targetId === "clip-brief"),
  );

  const workspace = searchState(state, "workspace 2");
  assert.ok(
    workspace.some(
      (result) => result.type === "workspace" && result.targetId === "ws-2",
    ),
  );

  const desktop = searchState(state, "show desktop");
  assert.ok(
    desktop.some((result) => result.type === "action" && result.id === "action:desktop"),
  );

  const unknown = searchState(state, "zzzz-not-found");
  assert.ok(unknown.some((result) => result.type === "ai"));
});

test("persistence round-trips and rejects invalid stored state", () => {
  let state = createInitialState();
  state = setActiveWorkspace(state, "ws-3");
  state = setWindowPosition(state, "win-mail", 100, 120);
  const raw = serializeState(state);
  assert.deepEqual(deserializeState(raw), state);

  assert.deepEqual(deserializeState("{not json"), createInitialState());
  assert.deepEqual(deserializeState(""), createInitialState());
  assert.deepEqual(
    deserializeState(JSON.stringify({ ...state, version: 999 })),
    createInitialState(),
  );
  assert.deepEqual(
    deserializeState(JSON.stringify({ ...state, workspaces: [] })),
    createInitialState(),
  );
});

test("resetState returns the deterministic initial state", () => {
  let state = toggleMaximize(createInitialState(), "win-browser");
  state = moveItemToGroup(state, { type: "clipboard", id: "clip-brief" }, "grp-4");
  assert.deepEqual(resetState(), createInitialState());
});

test("app menu mode can be switched between LIM, dropdown, and disabled", () => {
  const state = createInitialState();
  assert.deepEqual(APP_MENU_MODES, ["lim", "dropdown", "statusbar", "disabled"]);
  assert.equal(setAppMenuMode(state, "statusbar").appMenuMode, "statusbar");
  assert.equal(state.appMenuMode, "dropdown");

  const lim = setAppMenuMode(state, "lim");
  assert.equal(lim.appMenuMode, "lim");
  assert.equal(state.appMenuMode, "dropdown");

  const disabled = setAppMenuMode(lim, "disabled");
  assert.equal(disabled.appMenuMode, "disabled");
  assert.equal(setAppMenuMode(disabled, "unknown"), disabled);
  assert.equal(setAppMenuMode(state, "dropdown"), state);
});

test("single-window widget-capable groups render as widgets", () => {
  let state = createInitialState();
  assert.equal(getWidgetWindowId(state, state.groups["grp-5"]), "win-music");
  assert.equal(getWidgetWindowId(state, state.groups["grp-3"]), null);
  assert.equal(getWidgetWindowId(state, state.groups["grp-1"]), "win-files");
  assert.equal(getWidgetWindowId(state, state.groups["grp-2"]), null);
  assert.equal(getWidgetWindowId(state, state.groups["grp-6"]), "win-timer");

  state = moveItemToGroup(
    state,
    { type: "window", id: "win-terminal" },
    "grp-5",
  );
  assert.equal(getWidgetWindowId(state, state.groups["grp-5"]), null);

  state = moveItemToNewGroup(
    state,
    { type: "window", id: "win-music" },
    "ws-2",
    "left",
  );
  const musicGroup = Object.values(state.groups).find(
    (group) =>
      group.workspaceId === "ws-2" &&
      group.items.some((item) => item.id === "win-music"),
  );
  assert.equal(getWidgetWindowId(state, musicGroup), "win-music");
});

test("overlapping pinned windows auto-hide while tiled windows never do", () => {
  let state = createInitialState();
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), [
    "win-notes",
    "win-browser",
  ]);
  assert.deepEqual(getOccludedWindowIds(state), []);
  assert.equal(state.windows["win-notes"].pinned, false);

  state = setWindowPinned(state, "win-notes", true);
  state = setWindowPinned(state, "win-browser", true);
  assert.equal(state.windows["win-notes"].pinned, true);
  assert.deepEqual(getOccludedWindowIds(state), ["win-notes"]);

  state = setWindowPosition(state, "win-notes", 100, 500);
  assert.deepEqual(getOccludedWindowIds(state), []);

  state = toggleMaximize(state, "win-browser");
  assert.deepEqual(getOccludedWindowIds(state), ["win-notes"]);

  state = setShowDesktop(state, true);
  assert.deepEqual(getOccludedWindowIds(state), []);

  const bothPinned = toggleMaximize(
    setWindowPinned(
      setWindowPinned(createInitialState(), "win-notes", true),
      "win-browser",
      true,
    ),
    "win-browser",
  );
  const restored = restoreWindow(bothPinned, "win-browser");
  const focusedNotes = focusWindow(restored, "win-notes");
  assert.deepEqual(getOccludedWindowIds(focusedNotes), ["win-browser"]);
});

test("pinning and unpinning changes tiled window membership and persists order", () => {
  let state = createInitialState();
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), [
    "win-notes",
    "win-browser",
  ]);
  state = toggleWindowPinned(state, "win-notes");
  assert.equal(state.windows["win-notes"].pinned, true);
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), ["win-browser"]);
  state = toggleWindowPinned(state, "win-notes");
  assert.equal(state.windows["win-notes"].pinned, false);
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), [
    "win-notes",
    "win-browser",
  ]);

  state = openWindow(state, "win-files");
  assert.equal(state.windows["win-files"].tileOrder, 3);
  assert.equal(state.nextTileOrder, 4);
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), [
    "win-notes",
    "win-browser",
    "win-files",
  ]);
});

test("external items are added as clipboards to a target group or new shelf group", () => {
  const state = createInitialState();
  const dropped = addDroppedEntries(
    state,
    [
      { name: "Projects", path: "/home/user/Projects/", kind: "directory" },
      { name: "brief.txt", path: "/home/user/brief.txt", kind: "file" },
    ],
    { groupId: "grp-1" },
  );

  assert.equal(dropped.groups["grp-1"].items.length, 4);
  const droppedClips = Object.values(dropped.clipboards).filter((clip) => clip.source === "Dropped");
  assert.equal(droppedClips.length, 2);
  assert.deepEqual(
    droppedClips.map((clip) => [clip.title, clip.kind, clip.preview]),
    [
      ["Projects", "folder", "/home/user/Projects/"],
      ["brief.txt", "file", "/home/user/brief.txt"],
    ],
  );
  assert.equal(dropped.nextClipboardNumber, 3);
  assert.equal(dropped.selectedGroupId, "grp-1");
  assert.equal(droppedClips[0].workspaceId, "ws-1");

  const newGroup = addDroppedEntries(
    dropped,
    [{ name: "Notes", path: "~/Notes", kind: "file" }],
    { workspaceId: "ws-2", side: "left" },
  );
  const created = Object.values(newGroup.groups).find(
    (group) =>
      group.workspaceId === "ws-2" &&
      group.items.some((item) => newGroup.clipboards[item.id]?.title === "Notes"),
  );
  assert.ok(created);
  assert.equal(newGroup.clipboards[created.items[0].id].workspaceId, "ws-2");
  assert.equal(addDroppedEntries(state, [], { groupId: "grp-1" }), state);
});

test("legacy saved state gains new default fields on deserialize", () => {
  const state = createInitialState();
  const legacy = structuredClone(state);
  delete legacy.appMenuMode;
  delete legacy.nextClipboardNumber;
  delete legacy.nextTileOrder;
  delete legacy.nextWindowNumber;
  for (const win of Object.values(legacy.windows)) {
    delete win.pinned;
    delete win.tileOrder;
  }
  const loaded = deserializeState(JSON.stringify(legacy));
  assert.equal(loaded.appMenuMode, "dropdown");
  assert.equal(loaded.nextClipboardNumber, 1);
  assert.equal(loaded.nextTileOrder, 1);
  assert.equal(loaded.nextWindowNumber, 1);
  assert.ok(Object.values(loaded.windows).every((win) => win.pinned === false));
  assert.ok(Object.values(loaded.windows).every((win) => win.tileOrder === 0));
});

test("launching an app always opens a new window", () => {
  let state = createInitialState();
  const results = searchState(state, "aurora");
  assert.ok(!results.some((result) => result.type === "new-window"));
  assert.ok(results.some((result) => result.type === "app" && result.targetId === "browser"));

  state = launchAppWindow(state, "browser");
  const created = state.windows["win-new-1"];
  assert.ok(created);
  assert.equal(created.appId, "browser");
  assert.equal(created.open, true);
  assert.equal(created.workspaceId, "ws-1");
  assert.equal(created.title, "Aurora — New Window");
  assert.equal(state.focusedWindowId, "win-new-1");
  assert.equal(state.nextWindowNumber, 2);
  assert.equal(state.nextTileOrder, 4);
  assert.ok(getTiledWindows(state).some((win) => win.id === "win-new-1"));

  state = minimizeWindow(state, "win-new-1");
  assert.ok(
    Object.values(state.groups).some((group) =>
      group.items.some((item) => item.type === "window" && item.id === "win-new-1"),
    ),
  );
  assert.equal(openNewWindow(state, "unknown-app"), state);
  assert.equal(launchAppWindow(state, "unknown-app"), state);
});

test("the first launch of a never-opened app reuses its window, later launches add windows", () => {
  let state = createInitialState();
  state = launchAppWindow(state, "help");
  assert.equal(state.windows["win-help"].open, true);
  assert.equal(state.focusedWindowId, "win-help");
  state = launchAppWindow(state, "help");
  const helpWindows = Object.values(state.windows).filter((win) => win.appId === "help" && win.open);
  assert.equal(helpWindows.length, 2);
});

test("copying a snippet saves a clipboard into the current group", () => {
  const state = createInitialState();
  const copied = addClipboardToGroup(
    state,
    {
      title: "Aurora snippet",
      kind: "text",
      preview: "The desktop as a shelf",
      detail: "The desktop as a shelf",
      source: "Copy",
    },
    "grp-3",
  );
  const entry = copied.groups["grp-3"].items.at(-1);
  assert.equal(entry.type, "clipboard");
  assert.equal(copied.clipboards[entry.id].title, "Aurora snippet");
  assert.equal(copied.clipboards[entry.id].workspaceId, "ws-1");
  assert.equal(copied.clipboards[entry.id].source, "Copy");
  assert.equal(copied.nextClipboardNumber, 2);
  assert.equal(copied.selectedGroupId, "grp-3");

  const fallback = addClipboardToGroup(state, { title: "Fallback", kind: "text" });
  const selected = fallback.groups[state.selectedGroupId];
  assert.ok(selected.items.some((item) => fallback.clipboards[item.id]?.title === "Fallback"));
});

test("tray and Control Center customization defaults omit Focus from the tray", () => {
  const defaults = normalizeCustomization(null);
  assert.deepEqual(defaults.tray, ["tiling", "wifi", "volume", "battery"]);
  assert.deepEqual(defaults.center, ["wifi", "focus", "nightShift", "battery"]);
  assert.ok(!DEFAULT_CUSTOMIZATION.tray.includes("focus"));
  assert.deepEqual(CUSTOMIZABLE_CONTROLS, ["tiling", "wifi", "focus", "nightShift", "volume", "battery"]);
});

test("customization normalization filters unknown, duplicate, and malformed entries", () => {
  const normalized = normalizeCustomization({
    tray: ["battery", "battery", "unknown", "focus"],
    center: "not-an-array",
  });
  assert.deepEqual(normalized.tray, ["battery", "focus"]);
  assert.deepEqual(normalized.center, DEFAULT_CUSTOMIZATION.center);
  assert.deepEqual(normalizeCustomization({ tray: [] }).tray, []);
  assert.deepEqual(normalizeCustomization("bad").tray, DEFAULT_CUSTOMIZATION.tray);
});

test("toggling customization controls updates only the requested scope without mutation", () => {
  const start = normalizeCustomization(null);
  const withFocus = toggleCustomizationControl(start, "tray", "focus");
  assert.deepEqual(start.tray, ["tiling", "wifi", "volume", "battery"]);
  assert.deepEqual(withFocus.tray, ["tiling", "wifi", "volume", "battery", "focus"]);
  assert.deepEqual(withFocus.center, start.center);

  const withoutFocus = toggleCustomizationControl(withFocus, "tray", "focus");
  assert.deepEqual(withoutFocus.tray, ["tiling", "wifi", "volume", "battery"]);

  const withoutWifi = toggleCustomizationControl(withoutFocus, "center", "wifi");
  assert.deepEqual(withoutWifi.center, ["focus", "nightShift", "battery"]);

  assert.deepEqual(toggleCustomizationControl(withoutWifi, "tray", "bogus"), withoutWifi);
  assert.deepEqual(toggleCustomizationControl(withoutWifi, "other", "wifi"), withoutWifi);
});

test("workspace overview action is discoverable from search", () => {
  const state = createInitialState();
  const results = searchState(state, "workspace overview");
  assert.ok(
    results.some(
      (result) =>
        result.type === "action" && result.action?.type === "workspace-overview",
    ),
  );
});

test("tiled windows can be reordered like niri columns", () => {
  let state = createInitialState();
  assert.deepEqual(
    getTiledWindows(state).map((win) => win.id),
    ["win-notes", "win-browser"],
  );
  state = reorderTiledWindow(state, "win-browser", 0);
  assert.deepEqual(
    getTiledWindows(state).map((win) => win.id),
    ["win-browser", "win-notes"],
  );
  assert.equal(state.focusedWindowId, "win-browser");
  assert.equal(state.windows["win-browser"].tileOrder, 1);
  assert.equal(state.windows["win-notes"].tileOrder, 2);
  assert.equal(reorderTiledWindow(state, "win-browser", 0), state);
  assert.equal(reorderTiledWindow(state, "win-notes", 0).windows["win-notes"].tileOrder, 1);
});

test("window bounds and tiled widths can be resized and persist in state", () => {
  let state = createInitialState();
  state = setWindowBounds(state, "win-notes", { x: 120, y: 140, width: 540, height: 420 });
  assert.equal(state.windows["win-notes"].x, 120);
  assert.equal(state.windows["win-notes"].y, 140);
  assert.equal(state.windows["win-notes"].width, 540);
  assert.equal(state.windows["win-notes"].height, 420);
  assert.equal(setWindowBounds(state, "win-notes", { x: 120, y: 140, width: 540, height: 420 }), state);

  state = setTiledWindowWidths(state, { "win-notes": 380, "win-browser": 520 });
  assert.equal(state.windows["win-notes"].tileWidth, 380);
  assert.equal(state.windows["win-browser"].tileWidth, 520);
  assert.equal(setTiledWindowWidths(state, { "win-notes": 380 }), state);
});

test("i18n switches between English and Japanese with interpolation and fallback", () => {
  try {
    setLanguage("en");
    assert.equal(getLanguage(), "en");
    assert.equal(t("Workspaces"), "Workspaces");
    assert.equal(t("{count} groups", { count: 3 }), "3 groups");

    setLanguage("ja");
    assert.equal(getLanguage(), "ja");
    assert.equal(t("Workspaces"), "ワークスペース");
    assert.equal(t("New {name} Window", { name: t("Notes") }), "ノートの新しいウィンドウ");
    assert.equal(t("Untranslated future key"), "Untranslated future key");
    assert.equal(setLanguage("unknown"), "en");
  } finally {
    setLanguage("en");
  }
});

test("open clipboard shelf action is removed from search", () => {
  const state = createInitialState();
  const results = searchState(state, "open clipboard shelf");
  assert.ok(!results.some((result) => result.action?.type === "clipboard-view"));
});

test("tiled window rects store width, height, and top overrides without mutating state", () => {
  const start = createInitialState();
  const resized = setTiledWindowRects(start, {
    "win-notes": { width: 610, height: 520, top: 96 },
    "win-browser": { width: 410 },
    "missing-window": { width: 300 },
  });
  assert.notEqual(resized, start);
  assert.equal(start.windows["win-notes"].tileWidth, undefined);
  assert.equal(resized.windows["win-notes"].tileWidth, 610);
  assert.equal(resized.windows["win-notes"].tileHeight, 520);
  assert.equal(resized.windows["win-notes"].tileTop, 96);
  assert.equal(resized.windows["win-browser"].tileWidth, 410);
  assert.equal(resized.windows["win-browser"].tileHeight, undefined);
  assert.equal(setTiledWindowRects(resized, { "win-notes": { width: 610, height: 520, top: 96 } }), resized);
});

const columnIds = (state) => getTiledColumns(state).map((column) => column.windows.map((win) => win.id));

test("tiled windows can be stacked into niri-style columns and expelled again", () => {
  let state = createInitialState();
  assert.deepEqual(columnIds(state), [["win-notes"], ["win-browser"]]);

  state = moveTiledWindow(state, "win-browser", { type: "stack", columnIndex: 0, position: 1 });
  assert.deepEqual(columnIds(state), [["win-notes", "win-browser"]]);
  assert.equal(state.windows["win-notes"].tileColumn, state.windows["win-browser"].tileColumn);

  state = moveWindowInColumn(state, "win-browser", -1);
  assert.deepEqual(columnIds(state), [["win-browser", "win-notes"]]);
  assert.equal(moveWindowInColumn(state, "win-browser", -1), state);

  state = expelWindowFromColumn(state, "win-browser");
  assert.deepEqual(columnIds(state), [["win-notes"], ["win-browser"]]);
  assert.equal(state.windows["win-browser"].tileColumn, undefined);
  assert.equal(expelWindowFromColumn(state, "win-browser"), state);
});

test("consume-or-expel and consume follow niri semantics", () => {
  let state = createInitialState();
  state = consumeOrExpelWindow(state, "win-browser", -1);
  assert.deepEqual(columnIds(state), [["win-notes", "win-browser"]]);
  state = consumeOrExpelWindow(state, "win-browser", 1);
  assert.deepEqual(columnIds(state), [["win-notes"], ["win-browser"]]);

  state = consumeWindowIntoColumn(state, "win-notes");
  assert.deepEqual(columnIds(state), [["win-notes", "win-browser"]]);
  assert.equal(consumeWindowIntoColumn(state, "win-notes"), state);
});

test("reordering moves a whole column and minimizing drops stack membership", () => {
  let state = createInitialState();
  state = moveTiledWindow(state, "win-browser", { type: "stack", columnIndex: 0, position: 0 });
  assert.deepEqual(columnIds(state), [["win-browser", "win-notes"]]);

  state = minimizeWindow(state, "win-browser");
  assert.equal(state.windows["win-browser"].tileColumn, undefined);
  assert.deepEqual(columnIds(state), [["win-notes"]]);
});

test("tiling reset clears every width and height of a workspace", () => {
  let state = createInitialState();
  state = setTiledWindowWidths(state, { "win-notes": 380, "win-browser": 520 });
  state = setTiledWindowRects(state, { "win-notes": { height: 420, top: 120 }, "win-browser": { height: 300 } });
  const reset = clearTiledWindowSizes(state, "ws-1");
  for (const id of ["win-notes", "win-browser"]) {
    assert.equal(reset.windows[id].tileWidth, undefined);
    assert.equal(reset.windows[id].tileHeight, undefined);
    assert.equal(reset.windows[id].tileTop, undefined);
  }
  assert.equal(state.windows["win-notes"].tileHeight, 420, "input state is not mutated");
  assert.equal(clearTiledWindowSizes(reset, "ws-1"), reset, "nothing to reset keeps the state");
});

test("ordered groups follow workspace, shelf side and shelf order", () => {
  const state = createInitialState();
  const ordered = getOrderedGroups(state);
  assert.equal(ordered.length, Object.keys(state.groups).length);
  const workspaceOrder = state.workspaces.map((workspace) => workspace.id);
  for (let index = 1; index < ordered.length; index += 1) {
    const prev = ordered[index - 1];
    const next = ordered[index];
    const byWorkspace = workspaceOrder.indexOf(prev.workspaceId) - workspaceOrder.indexOf(next.workspaceId);
    assert.ok(byWorkspace <= 0, "workspaces stay in order");
    if (byWorkspace === 0 && prev.side === next.side) {
      assert.equal(next.number, prev.number + 1);
      assert.ok(prev.group.order <= next.group.order);
    }
    if (byWorkspace === 0) assert.ok(!(prev.side === "right" && next.side === "left"), "left shelf first");
  }
  const left = getShelfGroups(state, "ws-1", "left");
  const first = ordered.find((entry) => entry.group.id === left[0].id);
  assert.equal(first.number, 1);
});

test("list entries split into workspace and group sections", () => {
  let state = createInitialState();
  const windows = Object.values(state.windows).map((win) => ({ type: "window", id: win.id }));
  const clips = Object.values(state.clipboards).map((clip) => ({ type: "clipboard", id: clip.id }));

  const all = sectionListEntries(state, clips, "all");
  assert.equal(all.length, 1);
  assert.equal(all[0].entries.length, clips.length);

  const byWorkspace = sectionListEntries(state, clips, "workspace");
  assert.equal(byWorkspace.reduce((sum, section) => sum + section.entries.length, 0), clips.length);
  for (const section of byWorkspace.filter((entry) => entry.kind === "workspace")) {
    for (const entry of section.entries) {
      assert.equal(state.clipboards[entry.id].workspaceId, section.workspaceId);
    }
  }
  assert.deepEqual(
    byWorkspace.filter((section) => section.kind === "workspace").map((section) => section.workspaceId),
    state.workspaces.map((workspace) => workspace.id).filter((id) => byWorkspace.some((section) => section.workspaceId === id)),
  );

  const byGroup = sectionListEntries(state, clips, "group");
  assert.equal(byGroup.reduce((sum, section) => sum + section.entries.length, 0), clips.length);
  for (const section of byGroup.filter((entry) => entry.kind === "group")) {
    for (const entry of section.entries) {
      assert.equal(getItemGroup(state, entry).id, section.groupId);
    }
  }

  // A closed window belongs to no group and lands in the trailing section.
  const winId = windows[0].id;
  state = closeWindow(state, winId);
  assert.equal(getItemGroup(state, { type: "window", id: winId }), null);
  const windowGroups = sectionListEntries(state, windows, "group");
  const last = windowGroups[windowGroups.length - 1];
  assert.equal(last.kind, "none");
  assert.ok(last.entries.some((entry) => entry.id === winId));
  assert.equal(sectionListEntries(state, [], "group").length, 0);
});

test("a workspace can switch between tiling and stacking layouts", () => {
  let state = createInitialState();
  assert.equal(getWorkspaceLayout(state, "ws-1"), "tiling");
  const tiledIds = getTiledWindows(state).map((win) => win.id);
  assert.ok(tiledIds.length > 0);

  state = setWorkspaceLayout(state, "ws-1", "stacking", {
    "win-notes": { x: 300, y: 120, width: 640, height: 480 },
    "win-music": { x: 1, y: 1, width: 500, height: 500 },
  });
  assert.equal(getWorkspaceLayout(state, "ws-1"), "stacking");
  assert.deepEqual(getTiledWindows(state), [], "stacking windows are not tiled");
  const notes = state.windows["win-notes"];
  assert.deepEqual([notes.x, notes.y, notes.width, notes.height], [300, 120, 640, 480]);
  assert.notEqual(state.windows["win-music"].x, 1, "windows of other workspaces are not moved");
  assert.equal(getWorkspaceLayout(state, "ws-2"), "tiling", "other workspaces keep their layout");

  const restored = deserializeState(serializeState(state));
  assert.equal(getWorkspaceLayout(restored, "ws-1"), "stacking", "the layout is persisted");

  state = setWorkspaceLayout(state, "ws-1", "tiling");
  assert.equal(getWorkspaceLayout(state, "ws-1"), "tiling");
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), tiledIds, "tile order is kept");
  assert.equal(setWorkspaceLayout(state, "ws-1", "tiling"), state, "no change keeps the state");
});

test("dock favorites can be added and removed and an empty dock persists", () => {
  const initial = normalizeCustomization(null);
  assert.ok(initial.dock.length > 0, "the dock starts with default favorites");
  assert.ok(initial.dock.includes("files"));

  let custom = toggleDockFavorite(initial, "files");
  assert.ok(!custom.dock.includes("files"), "removing a favorite");
  custom = toggleDockFavorite(custom, "calendar");
  assert.equal(custom.dock.at(-1), "calendar", "added favorites go to the end");
  assert.deepEqual(toggleDockFavorite(custom, "no-such-app").dock, custom.dock, "unknown apps are ignored");

  let empty = initial;
  for (const appId of initial.dock) empty = toggleDockFavorite(empty, appId);
  assert.deepEqual(empty.dock, []);
  const restored = normalizeCustomization(JSON.parse(JSON.stringify(empty)));
  assert.deepEqual(restored.dock, [], "an emptied dock stays empty after reload");
  assert.deepEqual(normalizeCustomization({ dock: ["notes", "notes", "bogus"] }).dock, ["notes"]);
});

test("several windows of one widget-capable app all render as widgets", () => {
  let state = createInitialState();
  state = openNewWindow(state, "notes");
  const second = state.focusedWindowId;
  assert.notEqual(second, "win-notes");
  state = minimizeWindow(state, "win-notes");
  state = minimizeWindow(state, second);
  const groupOf = (id) => Object.values(state.groups).find((group) => group.items.some((item) => item.id === id));
  state = moveItemToNewGroup(state, { type: "window", id: "win-notes" }, "ws-1", "left");
  state = moveItemToGroup(state, { type: "window", id: second }, groupOf("win-notes").id);
  const group = groupOf("win-notes");
  assert.deepEqual(new Set(getWidgetWindowIds(state, group)), new Set(["win-notes", second]));

  state = moveItemToGroup(state, { type: "window", id: "win-terminal" }, group.id);
  assert.deepEqual(getWidgetWindowIds(state, groupOf("win-notes")), [], "mixing apps shows regular thumbnails");
});

test("LIM and status-bar menus can show always or on hover, and the choice persists", () => {
  const state = createInitialState();
  assert.deepEqual(APP_MENU_REVEALS, ["always", "hover"]);
  assert.equal(state.appMenuReveal, "always");
  const hover = setAppMenuReveal(state, "hover");
  assert.equal(hover.appMenuReveal, "hover");
  assert.equal(state.appMenuReveal, "always");
  assert.equal(setAppMenuReveal(hover, "bogus"), hover);
  assert.equal(setAppMenuReveal(hover, "hover"), hover);
  assert.equal(deserializeState(serializeState(hover)).appMenuReveal, "hover");
  const legacy = JSON.parse(serializeState(state));
  delete legacy.appMenuReveal;
  assert.equal(deserializeState(JSON.stringify(legacy)).appMenuReveal, "always");
});

test("the media session lasts while a Music window exists, minimized included", () => {
  let state = createInitialState();
  const musicId = Object.values(state.windows).find((win) => win.appId === "music").id;
  assert.equal(hasMediaSession(state), true);
  state = minimizeWindow(state, musicId);
  assert.equal(hasMediaSession(state), true, "a minimized player keeps the session");
  state = closeWindow(state, musicId);
  assert.equal(hasMediaSession(state), false, "closing the player ends it");
});

test("shelf groups stay where they are dropped and order follows their height", () => {
  let state = createInitialState();
  const side = "left";
  const ws = state.activeWorkspaceId;
  const before = getShelfGroups(state, ws, side).map((group) => group.id);
  const positions = Object.fromEntries(before.map((id, index) => [id, 40 + index * 200]));
  state = freezeShelfPositions(state, positions);
  assert.deepEqual(getShelfGroups(state, ws, side).map((group) => group.y), before.map((_, index) => 40 + index * 200));
  assert.equal(freezeShelfPositions(state, positions), state, "already placed groups keep their y");

  const clip = Object.keys(state.clipboards)[0];
  state = moveItemToNewGroup(state, { type: "clipboard", id: clip }, ws, side, null, 130);
  const placed = getShelfGroups(state, ws, side);
  const created = placed.find((group) => group.items.some((item) => item.id === clip));
  assert.equal(created.y, 130);
  assert.ok(placed.indexOf(created) >= 1 && placed[placed.indexOf(created) - 1].y <= 130, "inserted by height");
  for (const id of before) {
    const group = state.groups[id];
    if (group) assert.equal(group.y, positions[id], "other groups do not move");
  }

  state = moveGroupTo(state, created.id, ws, "right", null, 500);
  assert.equal(state.groups[created.id].side, "right");
  assert.equal(state.groups[created.id].y, 500);
  assert.equal(deserializeState(serializeState(state)).groups[created.id].y, 500);
});

test("a minimized window lands on the requested side and height", () => {
  let state = openNewWindow(createInitialState(), "notes");
  const id = state.focusedWindowId;
  state = minimizeWindow(state, id, { side: "right", y: 321 });
  const group = Object.values(state.groups).find((candidate) => candidate.items.some((item) => item.id === id));
  assert.equal(group.items.length, 1);
  assert.equal(group.side, "right");
  assert.equal(group.y, 321);
});

test("freezing positions after a placed drop keeps everything in height order", () => {
  let state = createInitialState();
  const ws = state.activeWorkspaceId;
  const ids = getShelfGroups(state, ws, "left").map((group) => group.id);
  const clip = Object.keys(state.clipboards)[0];
  state = moveItemToNewGroup(state, { type: "clipboard", id: clip }, ws, "left", null, 900);
  state = freezeShelfPositions(state, Object.fromEntries(ids.filter((id) => state.groups[id]).map((id, index) => [id, 20 + index * 180])));
  const ys = getShelfGroups(state, ws, "left").map((group) => group.y);
  assert.deepEqual(ys, [...ys].sort((a, b) => a - b));
});
