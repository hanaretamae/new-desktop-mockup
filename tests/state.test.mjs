import test from "node:test";
import assert from "node:assert/strict";

import * as State from "../src/state.js";
import { twoWindows } from "./two-windows.mjs";
import {
  APP_MENU_MODES,
  CUSTOMIZABLE_CONTROLS,
  DEFAULT_CUSTOMIZATION,
  addClipboardToGroup,
  addDroppedEntries,
  closeWindow,
  createDynamicWorkspace,
  assignIslandSides,
  createInitialState,
  shelfIndexBefore,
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
  getPinnedDepth,
  hasMediaSession,
  nextMediaSession,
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
  placeCustomizationControl,
  removeCustomizationControl,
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
  shelveNotice,
  clipboardBeside,
  removeClipboard,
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
  assert.equal(state.focusedWindowId, null);
  assert.equal(getShelfGroups(state, "ws-1", "left").length, 2);
  assert.equal(getShelfGroups(state, "ws-1", "right").length, 2);
  assert.equal(Object.values(state.windows).filter(({ open }) => open).length, 0, "nothing is open, all of it is on the shelves");
  assert.deepEqual(["win-browser", "win-notes"].map((id) => getItemGroup(state, { type: "window", id })?.id), ["grp-3", "grp-3"]);
});

test("a new user has the same workspaces with nothing on them, and can use every app", () => {
  const state = State.createEmptyState();
  assert.deepEqual(state.workspaces, createInitialState().workspaces);
  assert.deepEqual([state.groups, state.clipboards, state.selectedGroupId], [{}, {}, null]);
  for (const win of Object.values(state.windows)) assert.deepEqual([win.open, win.workspaceId], [false, null], win.id);
  const apps = (from) => [...new Set(Object.values(from.windows).map(({ appId }) => appId))].sort();
  assert.deepEqual(apps(state), apps(createInitialState()));
  for (const appId of apps(state)) assert.equal(Object.values(State.launchApp(state, appId).windows).filter(({ open }) => open).length, 1, appId);
  assert.equal(Object.keys(addClipboardToGroup(state, { title: "First" }).groups).length, 1);
  assert.deepEqual(deserializeState(JSON.stringify(state)), state, "comes back from storage as it is");
  for (const broken of [null, "{", "{}"]) assert.deepEqual(deserializeState(broken, State.createEmptyState).groups, {}, "never the things of another");
});

test("workspace 6 is a dense demo whose shelves need scrolling", () => {
  const state = twoWindows();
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
  let state = twoWindows();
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
  let state = toggleMaximize(twoWindows(), "win-browser");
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
  let state = toggleMaximize(twoWindows(), "win-browser");
  state = focusWindow(state, "win-notes");
  assert.equal(state.maximizedWindowId, null);
  assert.equal(state.focusedWindowId, "win-notes");
  assert.equal(getWindowMaterial(state, "win-notes"), "refracting");
  assert.equal(getWindowMaterial(state, "win-browser"), "opaque");
});

test("open, minimize, close, and launch keep shelf groups consistent", () => {
  let state = twoWindows();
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

test("showing an app never leads to another workspace for a window that rests there", () => {
  const start = twoWindows();
  assert.equal(start.windows["win-settings"].workspaceId, "ws-4");
  const opened = launchApp(start, "settings");
  assert.equal(opened.activeWorkspaceId, start.activeWorkspaceId);
  const shown = opened.windows[opened.focusedWindowId];
  assert.deepEqual([shown.appId, shown.open, shown.workspaceId], ["settings", true, start.activeWorkspaceId]);
  assert.ok(!opened.windows["win-settings"].open && opened.windows["win-settings"].workspaceId === "ws-4", "the other stays on its shelf");
  // Once more: the same window, not another one.
  const again = launchApp(opened, "settings");
  assert.equal(again.focusedWindowId, shown.id);
  assert.equal(Object.keys(again.windows).length, Object.keys(opened.windows).length);
  // One that is open is gone to, wherever it is.
  assert.equal(launchApp(State.setActiveWorkspace(opened, "ws-3"), "settings").activeWorkspaceId, start.activeWorkspaceId);
});

test("closing windows removes their empty group once no items remain", () => {
  let state = openWindow(twoWindows(), "win-terminal");
  assert.equal(state.activeWorkspaceId, "ws-2");
  assert.equal(state.focusedWindowId, "win-terminal");
  state = closeWindow(state, "win-terminal");
  assert.equal(state.groups["grp-11"], undefined);
  assert.ok(state.groups["grp-6"]);
  assert.deepEqual(state.groups["grp-6"].items, [{ type: "window", id: "win-clock" }]);
  assert.equal(state.focusedWindowId, null);
  state = closeWindow(state, "win-clock");
  assert.equal(state.groups["grp-6"], undefined);
});

test("item grouping moves windows and clipboards between groups and sides", () => {
  let state = twoWindows();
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
  let state = twoWindows();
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
  let state = twoWindows();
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
  let state = twoWindows();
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
    twoWindows(),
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
  let state = twoWindows();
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

test("search covers apps, windows, clipboards, workspaces and actions", () => {
  const state = twoWindows();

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

  assert.deepEqual(searchState(state, "zzzz-not-found"), [], "mock AI is a button in the search box, not a result");
});

test("persistence round-trips and rejects invalid stored state", () => {
  let state = twoWindows();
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
  let state = toggleMaximize(twoWindows(), "win-browser");
  state = moveItemToGroup(state, { type: "clipboard", id: "clip-brief" }, "grp-4");
  assert.deepEqual(resetState(), createInitialState());
});

test("app menu mode can be switched between LIM, dropdown, and disabled", () => {
  const state = twoWindows();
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

test("a stored timer becomes the page of the clock", () => {
  const state = createInitialState();
  const { "win-clock": clock, ...windows } = state.windows;
  const old = { ...clock, id: "win-timer", appId: "timer", content: "timer", title: "Timer" };
  const back = deserializeState(serializeState({ ...state, windows: { ...windows, "win-timer": old }}));
  assert.deepEqual([back.windows["win-timer"].appId, back.windows["win-timer"].content, back.windows["win-timer"].title], ["clock", "clock", "Clock — Timer"]);
  assert.deepEqual(normalizeCustomization({ dock: ["files", "timer"] }).dock, ["files", "clock"]);
});

test("single-window widget-capable groups render as widgets", () => {
  let state = twoWindows();
  assert.equal(getWidgetWindowId(state, state.groups["grp-5"]), "win-music");
  assert.equal(getWidgetWindowId(state, state.groups["grp-3"]), null);
  assert.equal(getWidgetWindowId(state, state.groups["grp-1"]), "win-files");
  assert.equal(getWidgetWindowId(state, state.groups["grp-2"]), null);
  assert.equal(getWidgetWindowId(state, state.groups["grp-6"]), "win-clock");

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
  let state = twoWindows();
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
      setWindowPinned(twoWindows(), "win-notes", true),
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
  let state = twoWindows();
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
  const state = twoWindows();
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
  const state = twoWindows();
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
  let state = twoWindows();
  const results = searchState(state, "porthole");
  assert.ok(!results.some((result) => result.type === "new-window"));
  assert.ok(results.some((result) => result.type === "app" && result.targetId === "browser"));

  state = launchAppWindow(state, "browser");
  const created = state.windows["win-new-1"];
  assert.ok(created);
  assert.equal(created.appId, "browser");
  assert.equal(created.open, true);
  assert.equal(created.workspaceId, "ws-1");
  assert.equal(created.title, "Porthole — New Window");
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
  let state = twoWindows();
  state = launchAppWindow(state, "help");
  assert.equal(state.windows["win-help"].open, true);
  assert.equal(state.focusedWindowId, "win-help");
  state = launchAppWindow(state, "help");
  const helpWindows = Object.values(state.windows).filter((win) => win.appId === "help" && win.open);
  assert.equal(helpWindows.length, 2);
});

test("copying a snippet saves a clipboard into the current group", () => {
  const state = twoWindows();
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
  assert.deepEqual(defaults.center, ["wifi", "focus", "nightShift", "battery", "theme", "language", "shelves"]);
  assert.ok(!DEFAULT_CUSTOMIZATION.tray.includes("focus"));
  assert.deepEqual(CUSTOMIZABLE_CONTROLS, ["tiling", "wifi", "focus", "nightShift", "volume", "battery", "theme", "language", "shelves"]);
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

test("controls are placed, moved and removed in one area without mutation", () => {
  const start = normalizeCustomization(null);
  const withFocus = placeCustomizationControl(start, "tray", "focus", 1);
  assert.deepEqual(start.tray, ["tiling", "wifi", "volume", "battery"]);
  assert.deepEqual(withFocus.tray, ["tiling", "focus", "wifi", "volume", "battery"]);
  assert.deepEqual(withFocus.center, start.center);

  assert.deepEqual(placeCustomizationControl(withFocus, "tray", "focus", 4).tray, ["tiling", "wifi", "volume", "battery", "focus"]);
  assert.deepEqual(placeCustomizationControl(withFocus, "tray", "battery", -3).tray, ["battery", "tiling", "focus", "wifi", "volume"]);
  assert.deepEqual(placeCustomizationControl(start, "center", "tiling").center, ["wifi", "focus", "nightShift", "battery", "theme", "language", "shelves", "tiling"]);

  assert.deepEqual(removeCustomizationControl(withFocus, "tray", "focus").tray, start.tray);
  assert.deepEqual(removeCustomizationControl(start, "center", "tiling"), start);
  assert.deepEqual(placeCustomizationControl(start, "tray", "bogus"), start);
  assert.deepEqual(placeCustomizationControl(start, "dock", "wifi"), start);
});

test("workspace overview action is discoverable from search", () => {
  const state = twoWindows();
  const results = searchState(state, "workspace overview");
  assert.ok(
    results.some(
      (result) =>
        result.type === "action" && result.action?.type === "workspace-overview",
    ),
  );
});

test("tiled windows can be reordered like niri columns", () => {
  let state = twoWindows();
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
  let state = twoWindows();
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
  const state = twoWindows();
  const results = searchState(state, "open clipboard shelf");
  assert.ok(!results.some((result) => result.action?.type === "clipboard-view"));
});

test("tiled window rects store width, height, and top overrides without mutating state", () => {
  const start = twoWindows();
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
  let state = twoWindows();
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
  let state = twoWindows();
  state = consumeOrExpelWindow(state, "win-browser", -1);
  assert.deepEqual(columnIds(state), [["win-notes", "win-browser"]]);
  state = consumeOrExpelWindow(state, "win-browser", 1);
  assert.deepEqual(columnIds(state), [["win-notes"], ["win-browser"]]);

  state = consumeWindowIntoColumn(state, "win-notes");
  assert.deepEqual(columnIds(state), [["win-notes", "win-browser"]]);
  assert.equal(consumeWindowIntoColumn(state, "win-notes"), state);
});

test("reordering moves a whole column and minimizing drops stack membership", () => {
  let state = twoWindows();
  state = moveTiledWindow(state, "win-browser", { type: "stack", columnIndex: 0, position: 0 });
  assert.deepEqual(columnIds(state), [["win-browser", "win-notes"]]);

  state = minimizeWindow(state, "win-browser");
  assert.equal(state.windows["win-browser"].tileColumn, undefined);
  assert.deepEqual(columnIds(state), [["win-notes"]]);
});

test("tiling reset clears every width and height of a workspace", () => {
  let state = twoWindows();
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
  const state = twoWindows();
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
  let state = twoWindows();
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
  let state = twoWindows();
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
  let state = twoWindows();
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
  const state = twoWindows();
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
  let state = twoWindows();
  const musicId = Object.values(state.windows).find((win) => win.appId === "music").id;
  assert.equal(hasMediaSession(state), true);
  state = minimizeWindow(state, musicId);
  assert.equal(hasMediaSession(state), true, "a minimized player keeps the session");
  state = closeWindow(state, musicId);
  assert.equal(hasMediaSession(state), false, "closing the player ends it");
});

const groupOfWindow = (state, id) => Object.values(state.groups).find((group) => group.items.some((item) => item.id === id));
const shelfOrder = (state, side) => getShelfGroups(state, state.activeWorkspaceId, side).map((group) => group.id);

test("a dropped card or group goes in front of the chosen group and the others keep their order", () => {
  let state = twoWindows();
  const ws = state.activeWorkspaceId;
  const before = shelfOrder(state, "left");
  const clip = Object.keys(state.clipboards).find((id) => {
    const group = groupOfWindow(state, id);
    return !group || group.items.length > 1;
  });
  state = moveItemToNewGroup(state, { type: "clipboard", id: clip }, ws, "left", shelfIndexBefore(state, ws, "left", before[1]));
  const created = groupOfWindow(state, clip).id;
  assert.deepEqual(shelfOrder(state, "left"), [before[0], created, ...before.slice(1)]);

  const index = shelfIndexBefore(state, ws, "left", null, before[0]);
  state = moveGroupTo(state, before[0], ws, "left", index);
  assert.deepEqual(shelfOrder(state, "left"), [created, ...before.slice(1), before[0]], "to the end");
});

test("a minimized new window lands on the requested side and place", () => {
  let state = twoWindows();
  const before = shelfOrder(state, "left");
  state = openNewWindow(state, "notes");
  const id = state.focusedWindowId;
  state = minimizeWindow(state, id, { side: "left", before: before[0] });
  assert.deepEqual(shelfOrder(state, "left"), [groupOfWindow(state, id).id, ...before]);
});

test("a group that was on a shelf keeps its side and order while its window is on the desktop", () => {
  let state = twoWindows();
  const ids = [];
  for (let index = 0; index < 3; index += 1) {
    state = openNewWindow(state, "notes");
    ids.push(state.focusedWindowId);
    state = minimizeWindow(state, ids.at(-1), { side: "right", before: null });
  }
  const order = shelfOrder(state, "right");
  state = openWindow(state, ids[1]);
  assert.deepEqual(shelfOrder(state, "right"), order);
  state = minimizeWindow(state, ids[1], { side: "left", before: null });
  assert.deepEqual(shelfOrder(state, "right"), order);
});

test("heights stored by earlier versions are dropped and the order is kept", () => {
  const state = twoWindows();
  const order = shelfOrder(state, "left");
  state.groups[order[0]].y = 120;
  const restored = deserializeState(serializeState(state));
  assert.equal("y" in restored.groups[order[0]], false);
  assert.equal(restored.groups[order[0]].placed, true);
  assert.deepEqual(shelfOrder(restored, "left"), order);
});

test("Dynamic Island pills appear left first, then on alternating sides", () => {
  assert.deepEqual(assignIslandSides({}, ["timer"]), { timer: "left" });
  assert.deepEqual(assignIslandSides({ timer: "left" }, ["media", "timer"]), { timer: "left", media: "right" });
  assert.deepEqual(assignIslandSides({}, ["a", "b", "c", "d"]), { a: "left", b: "right", c: "left", d: "right" });
  assert.deepEqual(assignIslandSides({ media: "left", timer: "right" }, ["timer"]), { timer: "right" }, "a shown pill does not jump");
  assert.deepEqual(assignIslandSides({ timer: "right" }, []), {});
});

test("the pinned window focused last is in front of the other pinned windows", () => {
  let state = twoWindows();
  const ids = [];
  for (let index = 0; index < 3; index += 1) {
    state = openNewWindow(state, "notes");
    ids.push(state.focusedWindowId);
    state = setWindowPinned(state, state.focusedWindowId, true);
  }
  const depths = () => ids.map((id) => getPinnedDepth(state, state.windows[id]));
  assert.deepEqual(depths(), [2, 1, 0]);
  state = focusWindow(state, ids[0]);
  assert.deepEqual(depths(), [0, 2, 1]);
  state = focusWindow(state, ids[1]);
  assert.deepEqual(depths(), [1, 0, 2]);
});

test("a new workspace can be inserted between two others", () => {
  const state = twoWindows();
  const ids = state.workspaces.map((workspace) => workspace.id);
  const next = moveItemToNewWorkspace(state, { type: "window", id: "win-browser" }, null, 1);
  const created = next.activeWorkspaceId;
  assert.deepEqual(next.workspaces.map((workspace) => workspace.id), [ids[0], created, ...ids.slice(1)]);
  assert.equal(next.windows["win-browser"].workspaceId, created);
  assert.equal(next.windows["win-browser"].open, true);
  const appended = moveItemToNewWorkspace(state, { type: "window", id: "win-browser" });
  assert.equal(appended.workspaces.at(-1).id, appended.activeWorkspaceId, "without an index it goes last");
});

test("closing the player ends the media session although another waits on a shelf", () => {
  const start = twoWindows();
  assert.equal(start.windows["win-music"].open, false, "the first player starts on a shelf");
  const opened = launchAppWindow(start, "music");
  const player = Object.values(opened.windows).find((win) => win.appId === "music" && win.open);
  assert.equal(nextMediaSession(start, opened, false), true);
  const minimized = minimizeWindow(opened, player.id);
  assert.equal(nextMediaSession(opened, minimized, true), true, "minimizing keeps it");
  const closed = closeWindow(opened, player.id);
  assert.equal(hasMediaSession(closed), true, "a player is still there");
  assert.equal(nextMediaSession(opened, closed, true), false);
  assert.equal(nextMediaSession(closed, closed, false), false);
});

test("a notification becomes a card on a shelf and can be taken off again", () => {
  const state = twoWindows();
  const notice = { title: "Copy finished", text: "24 items", appId: "files", source: "Files", color: "#ffffff" };
  const shelved = shelveNotice(state, notice, { workspaceId: "ws-1", side: "left", index: 0 });
  const [group] = getShelfGroups(shelved, "ws-1", "left");
  const [{ type, id }] = group.items;
  assert.equal(type, "clipboard");
  assert.deepEqual([shelved.clipboards[id].kind, shelved.clipboards[id].appId, shelved.clipboards[id].workspaceId], ["notice", "files", "ws-1"]);
  const joined = shelveNotice(shelved, notice, { groupId: group.id });
  assert.equal(joined.groups[group.id].items.length, 2);
  assert.equal(shelveNotice(state, notice, { workspaceId: "nowhere", side: "left" }), state);
  const removed = removeClipboard(shelved, id);
  assert.equal(removed.clipboards[id], undefined);
  assert.equal(removed.groups[group.id], undefined, "an empty group goes with it");
  assert.equal(removeClipboard(state, id), state);
});

test("a stored window of the former Notification Test app shows the gallery", () => {
  const stored = launchApp(twoWindows(), "gallery");
  const win = Object.values(stored.windows).find(({ appId, open }) => appId === "gallery" && open);
  Object.assign(win, { appId: "notifier", content: "notifier", title: "Notification Test" });
  const restored = deserializeState(JSON.stringify(stored)).windows[win.id];
  assert.deepEqual([restored.appId, restored.content, restored.title], ["gallery", "gallery", "Design Gallery"]);
});

test("osver opens as the details of an app do: once, in the middle, on the tiles and larger", () => {
  const place = () => ({ x: 300, y: 90 });
  const before = twoWindows();
  const opened = State.placeSystemAbout(before, State.launchAppWindow(before, "winver"), place);
  const shown = () => Object.values(opened.windows).filter(State.isSystemAbout);
  assert.equal(shown().length, 1);
  const [win] = shown();
  assert.deepEqual([win.open, win.x, win.y], [true, 300, 90]);
  assert.ok(win.width > State.ABOUT_SIZE.width && win.height > State.ABOUT_SIZE.height);
  assert.ok(!State.getTiledWindows(opened).some(({ id }) => id === win.id), "takes no tile");
  assert.ok(State.getWindowZIndex(opened, win) > 11, "above the tiles");
  const again = State.openNewWindow(opened, "winver");
  assert.equal(Object.values(again.windows).filter(State.isSystemAbout).length, 1, "there is only one");
  assert.equal(State.placeSystemAbout(opened, again, () => ({ x: 0, y: 0 })), again, "one that is open stays where it is");
  const details = State.openAbout(opened, "winver");
  assert.ok(Object.values(details.windows).some((entry) => entry.appId === "winver" && State.isAbout(entry)), "osver has details of its own too");
});

test("when an item leaves the list of its group, the one beside it is next", () => {
  const state = { groups: { g: { items: [{ type: "clipboard", id: "a" }, { type: "window", id: "w" }, { type: "clipboard", id: "b" }, { type: "clipboard", id: "c" }] }, one: { items: [{ type: "clipboard", id: "a" }] } } };
  assert.equal(clipboardBeside(state, "g", "a"), "b", "windows are not in the list");
  assert.equal(clipboardBeside(state, "g", "c"), "b", "after the last comes the one before");
  assert.equal(clipboardBeside(state, "one", "a"), null);
  assert.equal(clipboardBeside(state, "gone", "a"), null);
});

test("details of an app grow to what is in them and never shrink", () => {
  const opened = State.openAbout(twoWindows(), "music", { x: 300, y: 200 });
  const id = opened.focusedWindowId;
  const { width, height } = State.ABOUT_SIZE;
  const grown = State.fitAbout(opened, () => ({ width, height: height + 60 }));
  assert.deepEqual([grown.windows[id].width, grown.windows[id].height, grown.windows[id].x, grown.windows[id].y], [width, height + 60, 300, 170], "around its middle");
  assert.equal(State.fitAbout(grown, () => State.ABOUT_SIZE), grown, "one that is large enough stays");
  const held = State.fitAbout(opened, () => ({ width, height: height + 60 }), () => ({ x: 12, y: 54 }));
  assert.deepEqual([held.windows[id].x, held.windows[id].y], [12, 54]);
  for (const win of Object.values(grown.windows)) if (win.id !== id) assert.equal(win, opened.windows[win.id], "others are left alone");
});

test("a window is renamed after what it shows, and both halves are translated", async () => {
  const { localizedWindowTitle, renameWindow, resetState } = await import("../src/state.js");
  const { setLanguage } = await import("../src/i18n.js");
  const state = resetState();
  const next = renameWindow(state, "win-settings", "Settings — Pointer");
  assert.equal(next.windows["win-settings"].title, "Settings — Pointer");
  assert.equal(renameWindow(next, "win-settings", "Settings — Pointer"), next);
  assert.equal(renameWindow(next, "none", "x"), next);
  setLanguage("ja");
  assert.deepEqual(["Settings — Pointer", "Calendar — January 2027", "Files — brief", "Notes — New Window", "Timer"].map(localizedWindowTitle), ["設定 — ポインター", "カレンダー — 2027年1月", "ファイル — brief", "ノート — 新しいウィンドウ", "タイマー"]);
  setLanguage("en");
});

test("an app opens in the same size again, whatever its window had before it was closed", () => {
  let state = twoWindows();
  const { width, height } = state.windows["win-browser"];
  state = State.setTiledWindowRects(state, { "win-browser": { width: 700, height: 900, top: 60 } });
  state = State.setWindowBounds(state, "win-browser", { x: 5, y: 400, width: 333, height: 777 });
  const second = State.openNewWindow(state, "browser");
  const made = second.windows[second.focusedWindowId];
  assert.deepEqual([made.width, made.height], [width, height], "not that of the other window of the app");
  const again = State.openWindow(State.closeWindow(state, "win-browser"), "win-browser").windows["win-browser"];
  assert.deepEqual([again.tileWidth, again.tileHeight, again.tileTop, again.tileColumn], [undefined, undefined, undefined, undefined]);
  assert.deepEqual([again.width, again.height], [width, height]);
  // One that only rested on a shelf keeps what it was given.
  const rested = State.openWindow(State.minimizeWindow(state, "win-browser"), "win-browser").windows["win-browser"];
  assert.equal(rested.tileWidth, 700);
});

test("a new window takes the width all columns were given", () => {
  let state = twoWindows();
  const ids = State.getTiledWindows(state).map(({ id }) => id);
  state = State.setTiledWindowWidths(state, Object.fromEntries(ids.map((id) => [id, 500])));
  const same = State.launchAppWindow(state, "calendar");
  assert.equal(same.windows[same.focusedWindowId].tileWidth, 500);
  state = State.setTiledWindowWidths(state, { [ids[0]]: 640 });
  const mixed = State.launchAppWindow(state, "calendar");
  assert.equal(mixed.windows[mixed.focusedWindowId].tileWidth, undefined);
});

test("in the stacking layout a new window stays clear of the launcher pill", () => {
  const before = State.setWorkspaceLayout(twoWindows(), twoWindows().activeWorkspaceId, "stacking");
  const area = { left: 12, top: 46, right: 1268, bottom: 500 };
  const opened = State.fitOpened(before, State.launchAppWindow(before, "calendar"), area);
  const win = opened.windows[opened.focusedWindowId];
  assert.ok(win.x >= 12 && win.y >= 46 && win.x + win.width <= 1268 && win.y + win.height <= 500);
  assert.equal(State.fitOpened(opened, opened, area), opened, "only when it opens");
});

test("details of an app lie on its maximized window, which stays as it is", () => {
  const start = twoWindows();
  const id = Object.values(start.windows).find((win) => win.open && win.workspaceId === start.activeWorkspaceId).id;
  const full = State.toggleMaximize(start, id);
  assert.equal(full.maximizedWindowId, id);
  const shown = State.openAbout(full, full.windows[id].appId);
  const details = Object.values(shown.windows).find(State.isAbout);
  assert.equal(shown.maximizedWindowId, id);
  assert.equal(shown.focusedWindowId, details.id);
  assert.ok(State.getWindowZIndex(shown, details) > 36, "above the maximized window");
  const back = State.focusWindow(shown, id);
  assert.ok(State.getWindowZIndex(back, back.windows[details.id]) < 36, "behind it once that is used again");
  const again = State.focusWindow(back, details.id);
  assert.equal(again.maximizedWindowId, id);
  assert.ok(State.getWindowZIndex(again, again.windows[details.id]) > 36);
  assert.equal(State.closeWindow(again, details.id).maximizedWindowId, id);
});

test("the details of an app close with its last window, not before", () => {
  const opened = openNewWindow(openWindow(twoWindows(), "win-music"), "music");
  const second = opened.focusedWindowId;
  const shown = State.openAbout(opened, "music");
  const details = Object.values(shown.windows).find(State.isAbout).id;
  assert.ok(closeWindow(shown, details).windows["win-music"].open, "the app stays when only they are closed");
  const one = closeWindow(shown, second);
  assert.ok(one.windows[details].open, "another window is left");
  const shelved = minimizeWindow(one, "win-music");
  assert.ok(shelved.windows[details].open, "one on a shelf counts");
  const none = closeWindow(shelved, "win-music");
  assert.deepEqual([none.windows[details].open, none.windows[details].workspaceId], [false, null]);
  assert.notEqual(none.focusedWindowId, details);
  assert.ok(closeWindow(State.openAbout(one, "files"), "win-music").windows[details].open === false);
});
