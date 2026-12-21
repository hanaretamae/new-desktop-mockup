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
  getShelfGroups,
  getStatusBarMaterial,
  getTiledWindows,
  getVisibleOpenWindows,
  getWidgetWindowId,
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
  setWindowBounds,
  toggleCustomizationControl,
  setAppMenuMode,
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

test("initial state has five fixed workspaces and deterministic focus", () => {
  const state = createInitialState();
  assert.equal(state.version, STATE_VERSION);
  assert.equal(STORAGE_KEY, "new-desktop-mockup/state-v1");
  assert.equal(state.workspaces.length, 5);
  assert.deepEqual(
    state.workspaces.map((workspace) => workspace.id),
    ["ws-1", "ws-2", "ws-3", "ws-4", "ws-5"],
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
  assert.equal(state.workspaces.length, 6);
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
    state.workspaces.some((workspace) => workspace.id === "ws-6"),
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
  assert.deepEqual(APP_MENU_MODES, ["lim", "dropdown", "disabled"]);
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
  assert.deepEqual(defaults.tray, ["wifi", "volume", "battery"]);
  assert.deepEqual(defaults.center, ["wifi", "focus", "nightShift", "battery"]);
  assert.ok(!DEFAULT_CUSTOMIZATION.tray.includes("focus"));
  assert.deepEqual(CUSTOMIZABLE_CONTROLS, ["wifi", "focus", "nightShift", "volume", "battery"]);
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
  assert.deepEqual(start.tray, ["wifi", "volume", "battery"]);
  assert.deepEqual(withFocus.tray, ["wifi", "volume", "battery", "focus"]);
  assert.deepEqual(withFocus.center, start.center);

  const withoutFocus = toggleCustomizationControl(withFocus, "tray", "focus");
  assert.deepEqual(withoutFocus.tray, ["wifi", "volume", "battery"]);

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
