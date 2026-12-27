import {
  AI_REPLIES,
  APP_ABOUT,
  APPS,
  CLIPBOARD_DEFS,
  FAVORITE_APPS,
  INITIAL_GROUPS,
  INITIAL_WORKSPACES,
  STATE_VERSION,
  WINDOWS_DEFS,
} from "./data.js";
import { categoryName } from "./apps/app-categories.js";
import { t } from "./i18n.js";

const SIDES = ["left", "right"];

// "App — what it shows", each part in the language of the system
export function localizedWindowTitle(title) {
  if (typeof title !== "string") return "";
  const exact = t(title);
  if (exact !== title) return exact;
  const [app, ...rest] = title.split(" — ");
  const what = rest.join(" — ");
  const [, month, year] = what.match(/^([A-Z][a-z]+) (\d{4})$/) || [];
  return rest.length ? `${t(app)} — ${year ? t("{month} {year}", { month: t(month), year }) : t(what)}` : title;
}

// What a window shows has changed, and with it its title.
export function renameWindow(state, windowId, title) {
  const win = state.windows[windowId];
  if (!win || win.title === title) return state;
  return { ...state, windows: { ...state.windows, [windowId]: { ...win, title } } };
}

function localizedWorkspaceName(name) {
  const match = String(name || "").match(/^Workspace (\d+)$/);
  return match ? `${t("Workspace")} ${match[1]}` : name;
}
// Where the application menu lives: a dropdown chevron in the title bar,
// LIM labels in the title bar, a menu bar in the status bar, or disabled
// (apps with menus then show a menu bar under the title bar).
export const APP_MENU_MODES = ["lim", "dropdown", "statusbar", "disabled"];
// How LIM and status-bar menus appear: always next to the title, or in its
// place while the pointer is over the title bar / status bar.
export const APP_MENU_REVEALS = ["always", "hover"];
export const CUSTOMIZABLE_CONTROLS = ["tiling", "wifi", "focus", "nightShift", "volume", "battery", "theme", "language", "shelves"];
export const DEFAULT_CUSTOMIZATION = {
  tray: ["tiling", "wifi", "volume", "battery"],
  center: ["wifi", "focus", "nightShift", "battery", "theme", "language", "shelves"],
  // Favorite apps shown in the dock, in order. An empty list hides the dock.
  dock: [...FAVORITE_APPS],
};

// Parts of the status bar and where they are, in order.
export const STATUS_PARTS = ["workspaces", "app", "clock", "island", "tray", "notices", "control"];
export const STATUS_ZONES = ["left", "center", "right"];
export const DEFAULT_STATUS_LAYOUT = { left: ["workspaces", "app"], center: ["clock", "island"], right: ["tray", "notices", "control"] };

// Two parts that can be joined into one: the second then shows and opens
// together with the first, and stays beside it in the layout.
export const STATUS_LINKS = {
  island: { lead: "clock", part: "island" },
  center: { lead: "control", part: "notices", before: true },
};

export const normalizeStatusLinks = (value) => Object.fromEntries(Object.keys(STATUS_LINKS).map((id) => [id, value?.[id] !== false]));

function putBeside(layout, part, lead, before = false) {
  for (const zone of STATUS_ZONES) layout[zone] = layout[zone].filter((other) => other !== part);
  const zone = STATUS_ZONES.find((name) => layout[name].includes(lead));
  layout[zone].splice(layout[zone].indexOf(lead) + (before ? 0 : 1), 0, part);
}

export function joinStatusParts(layout, links) {
  const next = normalizeStatusLayout(layout);
  for (const [id, { lead, part, before }] of Object.entries(STATUS_LINKS)) if (links[id]) putBeside(next, part, lead, before);
  return next;
}

// Every part is in exactly one place; missing ones go where they belong. Those
// that were once inside another part appear beside it.
export function normalizeStatusLayout(value) {
  const seen = new Set();
  const layout = {};
  for (const zone of STATUS_ZONES) {
    const parts = Array.isArray(value?.[zone]) ? value[zone] : [];
    layout[zone] = parts.filter((part) => STATUS_PARTS.includes(part) && !seen.has(part) && seen.add(part));
  }
  const once = ["control", "notices", "island"];
  for (const zone of STATUS_ZONES) layout[zone].push(...DEFAULT_STATUS_LAYOUT[zone].filter((part) => !seen.has(part) && !once.includes(part)));
  if (!seen.has("control")) putBeside(layout, "control", "tray");
  for (const { lead, part, before } of Object.values(STATUS_LINKS)) if (!seen.has(part)) putBeside(layout, part, lead, before);
  return layout;
}

export function placeStatusPart(layout, part, zone, index = Infinity) {
  const next = normalizeStatusLayout(layout);
  if (!STATUS_PARTS.includes(part) || !STATUS_ZONES.includes(zone)) return next;
  for (const name of STATUS_ZONES) next[name] = next[name].filter((other) => other !== part);
  next[zone].splice(Math.min(Math.max(0, index), next[zone].length), 0, part);
  return next;
}

function normalizeDock(value) {
  if (!Array.isArray(value)) return [...DEFAULT_CUSTOMIZATION.dock];
  return [...new Set(value.map((id) => (id === "timer" ? "clock" : id)).filter((id) => typeof id === "string" && APPS[id]))];
}

function normalizeCustomizationScope(value, fallback) {
  if (!Array.isArray(value)) return [...fallback];
  const seen = new Set();
  const result = [];
  for (const id of value) {
    if (CUSTOMIZABLE_CONTROLS.includes(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

export function normalizeCustomization(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const links = normalizeStatusLinks(source.links);
  return {
    tray: normalizeCustomizationScope(source.tray, DEFAULT_CUSTOMIZATION.tray),
    center: normalizeCustomizationScope(source.center, DEFAULT_CUSTOMIZATION.center),
    dock: normalizeDock(source.dock),
    status: joinStatusParts(source.status, links),
    links,
  };
}

// Controls that did not exist yet when a customization was stored join the
// Control Center, so an update never hides them. `known` lists those that did.
const FIRST_CONTROLS = ["tiling", "wifi", "focus", "nightShift", "volume", "battery"];
export function restoreCustomization(stored) {
  const normalized = normalizeCustomization(stored);
  if (!Array.isArray(stored?.center)) return normalized;
  const known = Array.isArray(stored.known) ? stored.known : FIRST_CONTROLS;
  const added = CUSTOMIZABLE_CONTROLS.filter((id) => !known.includes(id) && !normalized.tray.includes(id) && !normalized.center.includes(id));
  return { ...normalized, center: [...normalized.center, ...added] };
}

// Adds an app to the end of the dock favorites, or removes it if present.
export function toggleDockFavorite(customization, appId) {
  const normalized = normalizeCustomization(customization);
  if (!APPS[appId]) return normalized;
  normalized.dock = normalized.dock.includes(appId)
    ? normalized.dock.filter((id) => id !== appId)
    : [...normalized.dock, appId];
  return normalized;
}

// Puts a control at a place in the task tray or the Control Center, or moves
// it there if the area already has it.
export function placeCustomizationControl(customization, scope, controlId, index = Infinity) {
  const normalized = normalizeCustomization(customization);
  if ((scope !== "tray" && scope !== "center") || !CUSTOMIZABLE_CONTROLS.includes(controlId)) return normalized;
  const list = normalized[scope].filter((id) => id !== controlId);
  list.splice(Math.max(0, Math.min(list.length, index)), 0, controlId);
  normalized[scope] = list;
  return normalized;
}

export function removeCustomizationControl(customization, scope, controlId) {
  const normalized = normalizeCustomization(customization);
  if (scope === "tray" || scope === "center") normalized[scope] = normalized[scope].filter((id) => id !== controlId);
  return normalized;
}

function cloneState(state) {
  return structuredClone(state);
}

function makeInitialGroups() {
  const orderCounters = new Map();
  const groups = {};

  for (const config of INITIAL_GROUPS) {
    const key = `${config.workspaceId}:${config.side}`;
    const order = orderCounters.get(key) || 0;
    orderCounters.set(key, order + 1);
    groups[config.id] = {
      id: config.id,
      workspaceId: config.workspaceId,
      side: config.side,
      order,
      items: config.items.map((item) => ({ ...item })),
    };
  }

  return groups;
}

export function createInitialState() {
  const groups = makeInitialGroups();
  const windows = {};
  const clipboards = {};

  for (const [id, def] of Object.entries(WINDOWS_DEFS)) {
    const group = Object.values(groups).find((g) =>
      g.items.some((item) => item.type === "window" && item.id === id),
    );
    windows[id] = {
      ...def,
      open: false,
      pinned: false,
      tileOrder: id === "win-notes" ? 1 : id === "win-browser" ? 2 : 0,
      workspaceId: group ? group.workspaceId : null,
      z: 0,
    };
  }

  for (const [id, def] of Object.entries(CLIPBOARD_DEFS)) {
    const group = Object.values(groups).find((g) =>
      g.items.some((item) => item.type === "clipboard" && item.id === id),
    );
    clipboards[id] = {
      ...def,
      workspaceId: group ? group.workspaceId : null,
    };
  }

  return {
    version: STATE_VERSION,
    appMenuMode: "dropdown",
    appMenuReveal: "always",
    nextClipboardNumber: 1,
    activeWorkspaceId: "ws-1",
    focusedWindowId: null, // nothing is open yet, only the shelves have something on them
    maximizedWindowId: null,
    showDesktop: false,
    clipboardViewOpen: false,
    selectedGroupId: "grp-3",
    workspaces: INITIAL_WORKSPACES.map((workspace) => ({ ...workspace })),
    groups,
    windows,
    clipboards,
    nextGroupNumber: 24,
    nextWorkspaceNumber: 7,
    nextTileOrder: 3,
    nextWindowNumber: 1,
  };
}

// For a user who has not done anything yet: the same workspaces with nothing on them or
// on their shelves. Every app has one window that was never opened.
export function createEmptyState() {
  const first = createInitialState();
  const seen = new Set();
  const windows = Object.fromEntries(Object.entries(first.windows)
    .filter(([, { appId }]) => !seen.has(appId) && seen.add(appId))
    .map(([id, win]) => [id, { ...win, workspaceId: null, tileOrder: 0 }]));
  return { ...first, windows, groups: {}, clipboards: {}, selectedGroupId: null };
}

function itemOf(state, item) {
  if (!item) return null;
  if (item.type === "window") return state.windows[item.id] || null;
  if (item.type === "clipboard") return state.clipboards[item.id] || null;
  return null;
}

function findGroupByItem(state, item) {
  return (
    Object.values(state.groups).find((group) =>
      group.items.some((candidate) => candidate.type === item.type && candidate.id === item.id),
    ) || null
  );
}

function detachItem(state, item) {
  const group = findGroupByItem(state, item);
  if (!group) return;
  group.items = group.items.filter(
    (candidate) => !(candidate.type === item.type && candidate.id === item.id),
  );
}

// Place of a pinned window among the pinned windows of its workspace, counted
// from the front (0 = frontmost): the one focused last is in front.
export function getPinnedDepth(state, win) {
  return depthAmong(state, win, (other) => other.pinned && !other.layer);
}

function depthAmong(state, win, belongs) {
  return Object.values(state.windows).filter(
    (other) => other.open && belongs(other) && other.workspaceId === win.workspaceId && (Number(other.z) || 0) > (Number(win.z) || 0),
  ).length;
}

// A window can be told to stay in front of all others or behind them
export const WINDOW_LAYERS = ["top", "bottom"];

// The z-index of a window that is not maximized; a maximized one has 36, the
// shelves 42 (styles.css). Behind: 7–10, tiles 11, stacked windows 11–30, one
// gliding back from maximize 31, pinned ones 32–35, in front of all 37–41.
export function getWindowZIndex(state, win, tiled = false) {
  if (win.id !== state.maximizedWindowId && isOverMaximized(state, win)) return win.id === state.focusedWindowId ? 38 : 37;
  if (win.layer === "top") return 41 - Math.min(4, depthAmong(state, win, (other) => other.layer === "top"));
  if (win.layer === "bottom") return 10 - Math.min(3, depthAmong(state, win, (other) => other.layer === "bottom"));
  if (win.pinned) return 35 - Math.min(3, getPinnedDepth(state, win));
  if (tiled) return 11;
  const behind = Object.values(state.windows).filter(
    (other) => other.open && !other.pinned && !other.layer && other.workspaceId === win.workspaceId && (Number(other.z) || 0) < (Number(win.z) || 0),
  ).length;
  // Details stay above the tiles, whichever has the focus.
  return 11 + Math.min(19, Math.max(behind, liesOnTiles(win) ? 1 : 0));
}

function nextZ(state) {
  const highest = Math.max(
    0,
    ...Object.values(state.windows).map((win) => Number(win.z) || 0),
  );
  return highest + 1;
}

function nextGroupId(state) {
  const id = `grp-${state.nextGroupNumber}`;
  state.nextGroupNumber += 1;
  return id;
}

function normalizeOrders(state, workspaceId, side) {
  const groups = Object.values(state.groups)
    .filter((group) => group.workspaceId === workspaceId && group.side === side)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  groups.forEach((group, index) => {
    group.order = index;
  });
}

function getGroupList(state, workspaceId, side, excludeId = null) {
  return Object.values(state.groups)
    .filter(
      (group) =>
        group.workspaceId === workspaceId && group.side === side && group.id !== excludeId,
    )
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

function createGroup(state, workspaceId, side, items, index = null, id = null) {
  const groupId = id || nextGroupId(state);
  const list = getGroupList(state, workspaceId, side);
  const insertAt =
    index === null || index === undefined
      ? list.length
      : Math.max(0, Math.min(list.length, index));

  const group = {
    id: groupId,
    workspaceId,
    side,
    order: list.length,
    items: items.map((item) => ({ ...item })),
  };

  state.groups[groupId] = group;
  list.splice(insertAt, 0, group);
  list.forEach((entry, position) => {
    entry.order = position;
  });

  for (const item of group.items) {
    const target = itemOf(state, item);
    if (target) target.workspaceId = workspaceId;
  }

  return group;
}

// Shelves arrange their groups themselves; what is kept is the order. A
// place on a shelf is therefore "in front of this group" (null: at the end).
// `excludeId` leaves out the group that is being moved.
export function shelfIndexBefore(state, workspaceId, side, beforeId = null, excludeId = null) {
  const list = getGroupList(state, workspaceId, side, excludeId);
  const index = beforeId ? list.findIndex((group) => group.id === beforeId) : -1;
  return index < 0 ? list.length : index;
}

// True while a group draws nothing on its shelf: all its windows are on the
// desktop and it holds no clipboards.
export function isGroupOffShelf(state, group) {
  return group.items.every((item) => item.type === "window" && Boolean(state.windows[item.id]?.open));
}

// A group that has been on a shelf once keeps its side and order for good,
// also while its windows are on the desktop.
function markPlacedGroups(state) {
  for (const group of Object.values(state.groups)) {
    if (!group.placed && !isGroupOffShelf(state, group)) group.placed = true;
  }
}

function ensureWindowInShelf(state, win, placement = null) {
  const existing = findGroupByItem(state, { type: "window", id: win.id });
  if (existing) {
    // A group that was never placed and is not on a shelf yet (all its other
    // items are open windows, e.g. it was created when the window opened)
    // lands where the placement asks.
    const offShelf = existing.items.every(
      (item) => item.id === win.id || (item.type === "window" && state.windows[item.id]?.open),
    );
    if (placement && !existing.placed && offShelf) {
      const oldSide = existing.side;
      const side = SIDES.includes(placement.side) ? placement.side : oldSide;
      const index = shelfIndexBefore(state, existing.workspaceId, side, placement.before, existing.id);
      moveGroupIntoList(state, existing, existing.workspaceId, side, index);
      normalizeOrders(state, existing.workspaceId, oldSide);
    }
    win.workspaceId = existing.workspaceId;
    return existing;
  }

  let workspaceId = win.workspaceId;
  if (!workspaceId || !state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    workspaceId = state.activeWorkspaceId;
  }

  let side = SIDES.includes(placement?.side) ? placement.side : null;
  if (!side) {
    const leftCount = getGroupList(state, workspaceId, "left").length;
    const rightCount = getGroupList(state, workspaceId, "right").length;
    side = leftCount <= rightCount ? "left" : "right";
  }
  const index = placement ? shelfIndexBefore(state, workspaceId, side, placement.before) : null;
  return createGroup(state, workspaceId, side, [{ type: "window", id: win.id }], index);
}

function isWorkspaceUsed(state, workspaceId) {
  const hasGroups = Object.values(state.groups).some(
    (group) => group.workspaceId === workspaceId,
  );
  if (hasGroups) return true;
  return Object.values(state.windows).some(
    (win) => win.open && win.workspaceId === workspaceId,
  );
}

function reconcileFocus(state) {
  const visible = Object.values(state.windows).filter(
    (win) => win.open && win.workspaceId === state.activeWorkspaceId,
  );

  if (
    state.maximizedWindowId &&
    !visible.some((win) => win.id === state.maximizedWindowId)
  ) {
    state.maximizedWindowId = null;
  }

  if (state.showDesktop) return state;

  if (
    state.focusedWindowId &&
    !visible.some((win) => win.id === state.focusedWindowId)
  ) {
    state.focusedWindowId = null;
  }

  if (!state.focusedWindowId && visible.length > 0) {
    const maximized = visible.find((win) => win.id === state.maximizedWindowId);
    const target =
      maximized ||
      visible.slice().sort((a, b) => (Number(b.z) || 0) - (Number(a.z) || 0))[0];
    state.focusedWindowId = target.id;
  }

  if (state.focusedWindowId && state.maximizedWindowId) {
    if (state.focusedWindowId !== state.maximizedWindowId && !leavesMaximized(state.windows[state.focusedWindowId])) {
      state.maximizedWindowId = null;
    }
  }

  return state;
}

// With only one shelf shown, all groups are on it. They remember where they
// were and return when both are shown again.
function gatherShelves(state) {
  const only = SIDES.includes(state.shelves) ? state.shelves : null;
  const moved = new Set();
  for (const group of Object.values(state.groups)) {
    const side = only || group.home || group.side;
    if (!only) delete group.home;
    if (side === group.side) continue;
    if (only) group.home ??= group.side; // also from one side straight to the other
    group.side = side;
    group.order += 1000;
    moved.add(group.workspaceId);
  }
  for (const workspaceId of moved) for (const side of SIDES) normalizeOrders(state, workspaceId, side);
}

// "both", "left", "right" or "none"
export function setShelves(state, shelves) {
  const next = cloneState(state);
  next.shelves = ["left", "right", "none"].includes(shelves) ? shelves : "both";
  return cleanupState(next);
}

export const hasShelf = (state, side) => !state.shelves || state.shelves === "both" || state.shelves === side;

// All windows of the workspace for the window switcher, by group: first the
// open ones, the one used last in front, then the groups on the shelves, also
// after their last use. `place` counts the groups of a shelf from the top.
export function getSwitcherGroups(state, workspaceId = state.activeWorkspaceId) {
  const byUse = (a, b) => Number(b.id === state.focusedWindowId) - Number(a.id === state.focusedWindowId) || (Number(b.z) || 0) - (Number(a.z) || 0);
  const open = Object.values(state.windows).filter((win) => win.open && win.workspaceId === workspaceId).sort(byUse);
  const stored = SIDES.flatMap((side) => Object.values(state.groups)
    .filter((group) => group.workspaceId === workspaceId && group.side === side && group.items.some((item) => item.type !== "window" || !state.windows[item.id]?.open))
    .sort((a, b) => a.order - b.order)
    .map((group, index) => ({
      id: group.id,
      side,
      place: index + 1,
      windows: group.items.filter((item) => item.type === "window").map((item) => state.windows[item.id]).filter((win) => win && !win.open).sort(byUse),
    })))
    .filter(({ windows }) => windows.length)
    .sort((a, b) => byUse(a.windows[0], b.windows[0]));
  return [...(open.length ? [{ id: null, windows: open }] : []), ...stored];
}

function cleanupState(state) {
  for (const [groupId, group] of Object.entries(state.groups)) {
    if (!group.items || group.items.length === 0) {
      delete state.groups[groupId];
    }
  }

  markPlacedGroups(state);
  gatherShelves(state);

  const removedWorkspaceIds = [];
  for (const workspace of [...state.workspaces]) {
    if (workspace.dynamic && !isWorkspaceUsed(state, workspace.id)) {
      removedWorkspaceIds.push(workspace.id);
      state.workspaces = state.workspaces.filter((entry) => entry.id !== workspace.id);
    }
  }

  if (removedWorkspaceIds.length > 0) {
    for (const win of Object.values(state.windows)) {
      if (win.open && removedWorkspaceIds.includes(win.workspaceId)) {
        win.open = false;
        win.workspaceId = null;
      }
      if (removedWorkspaceIds.includes(win.workspaceId)) {
        win.workspaceId = null;
      }
    }
    for (const clipboard of Object.values(state.clipboards)) {
      if (removedWorkspaceIds.includes(clipboard.workspaceId)) {
        clipboard.workspaceId = null;
      }
    }
  }

  if (!state.workspaces.some((workspace) => workspace.id === state.activeWorkspaceId)) {
    const fallback =
      state.workspaces[state.workspaces.length - 1] || { id: "ws-1" };
    state.activeWorkspaceId = fallback.id;
    state.focusedWindowId = null;
    state.maximizedWindowId = null;
  }

  for (const workspace of state.workspaces) {
    for (const side of SIDES) {
      normalizeOrders(state, workspace.id, side);
    }
  }

  if (state.selectedGroupId && !state.groups[state.selectedGroupId]) {
    state.selectedGroupId = null;
  }

  // A window that leaves the tiled strip (closed, minimized or floating) also
  // leaves its stacked column, so it reopens as its own column like niri.
  for (const win of Object.values(state.windows)) {
    if (win.tileColumn && (!win.open || win.pinned)) delete win.tileColumn;
  }

  return reconcileFocus(state);
}

function moveGroupIntoList(state, group, workspaceId, side, index = null) {
  const targetList = getGroupList(state, workspaceId, side, group.id);
  const insertAt =
    index === null || index === undefined
      ? targetList.length
      : Math.max(0, Math.min(targetList.length, index));
  group.workspaceId = workspaceId;
  group.side = side;
  targetList.splice(insertAt, 0, group);
  targetList.forEach((entry, position) => {
    entry.order = position;
  });
  for (const item of group.items) {
    const target = itemOf(state, item);
    if (target) target.workspaceId = workspaceId;
  }
}

export function getShelfGroups(state, workspaceId, side) {
  return Object.values(state.groups)
    .filter((group) => group.workspaceId === workspaceId && group.side === side)
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

// Every shelf group in display order: by workspace (state.workspaces order,
// unknown workspaces last), left shelf before right, then shelf order.
// `number` counts the group within its workspace's shelf, from 1.
export function getOrderedGroups(state) {
  const workspaceIndex = (id) => {
    const index = state.workspaces.findIndex((workspace) => workspace.id === id);
    return index === -1 ? state.workspaces.length : index;
  };
  const sideIndex = (side) => (side === "left" ? 0 : 1);
  const sorted = Object.values(state.groups).sort(
    (a, b) =>
      workspaceIndex(a.workspaceId) - workspaceIndex(b.workspaceId) ||
      (a.workspaceId || "").localeCompare(b.workspaceId || "") ||
      sideIndex(a.side) - sideIndex(b.side) ||
      a.order - b.order ||
      a.id.localeCompare(b.id),
  );
  const counters = new Map();
  return sorted.map((group) => {
    const key = `${group.workspaceId}:${group.side}`;
    const number = (counters.get(key) || 0) + 1;
    counters.set(key, number);
    return { group, workspaceId: group.workspaceId, side: group.side, number };
  });
}

// The shelf group holding a window or clipboard, or null.
export function getItemGroup(state, item) {
  return findGroupByItem(state, item);
}

// Splits list entries ({ type, id, ... }) into sections for the launcher's
// list views. mode "all" gives one section; "workspace" one per workspace
// (workspace order) and "group" one per shelf group (getOrderedGroups
// order). Entries without a workspace or group go to a trailing "none"
// section. Entries keep their given order inside a section; empty sections
// are left out.
export function sectionListEntries(state, entries, mode = "all") {
  if (mode !== "workspace" && mode !== "group") {
    return entries.length ? [{ key: "all", kind: "all", entries: [...entries] }] : [];
  }
  const sections = new Map();
  if (mode === "workspace") {
    for (const workspace of state.workspaces) {
      sections.set(workspace.id, { key: `workspace:${workspace.id}`, kind: "workspace", workspaceId: workspace.id, entries: [] });
    }
  } else {
    for (const { group, workspaceId, side, number } of getOrderedGroups(state)) {
      sections.set(group.id, { key: `group:${group.id}`, kind: "group", groupId: group.id, workspaceId, side, number, entries: [] });
    }
  }
  const none = { key: "none", kind: "none", entries: [] };
  for (const entry of entries) {
    const id = mode === "workspace"
      ? itemOf(state, entry)?.workspaceId
      : findGroupByItem(state, entry)?.id;
    (sections.get(id) || none).entries.push(entry);
  }
  return [...sections.values(), none].filter((section) => section.entries.length);
}

export function getVisibleOpenWindows(state) {
  if (state.showDesktop) return [];
  return Object.values(state.windows)
    .filter((win) => win.open && win.workspaceId === state.activeWorkspaceId)
    .sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
}

export function getFocusedWindow(state) {
  if (!state.focusedWindowId) return null;
  return state.windows[state.focusedWindowId] || null;
}

export function getMaximizedWindow(state) {
  if (!state.maximizedWindowId) return null;
  return state.windows[state.maximizedWindowId] || null;
}

export function isStatusBarMerged(state) {
  if (state.showDesktop) return false;
  const win = getMaximizedWindow(state);
  return Boolean(
    win && win.open && win.workspaceId === state.activeWorkspaceId,
  );
}

export function getWindowMaterial(state, windowId) {
  const win = state.windows[windowId];
  if (!win || !win.open) return "opaque";
  if (state.showDesktop) return "opaque";
  return state.focusedWindowId === windowId ? "refracting" : "opaque";
}

export function getStatusBarMaterial(state) {
  if (!isStatusBarMerged(state)) return "default";
  return state.focusedWindowId === state.maximizedWindowId ? "refracting" : "opaque";
}

export function getWorkspaceGroupCount(state, workspaceId) {
  return Object.values(state.groups).filter((group) => group.workspaceId === workspaceId)
    .length;
}

export function getWorkspaceById(state, workspaceId) {
  return state.workspaces.find((workspace) => workspace.id === workspaceId) || null;
}

export function focusWindow(state, windowId) {
  const target = state.windows[windowId];
  if (!target) return state;
  if (!target.open) return openWindow(state, windowId);

  const next = cloneState(state);
  const win = next.windows[windowId];
  if (win.workspaceId && win.workspaceId !== next.activeWorkspaceId) {
    next.activeWorkspaceId = win.workspaceId;
    next.focusedWindowId = null;
    next.maximizedWindowId = null;
  }
  if (next.maximizedWindowId && next.maximizedWindowId !== windowId && !leavesMaximized(win)) {
    next.maximizedWindowId = null;
  }
  next.showDesktop = false;
  next.clipboardViewOpen = false;
  next.focusedWindowId = windowId;
  win.z = nextZ(next);
  const group = findGroupByItem(next, { type: "window", id: windowId });
  if (group) next.selectedGroupId = group.id;
  return next;
}

// The size an app opens with: always that of its definition, not one another of its windows was given
const sizeOfApp = (appId, id = null) => WINDOWS_DEFS[id] ?? Object.values(WINDOWS_DEFS).find((candidate) => candidate.appId === appId) ?? {};

// A window that opens anew forgets the sizes and the column it had before it was closed. Where all
// columns beside it have been given one width, it takes that as well.
function sizeAnew(state, win) {
  for (const key of [...TILE_SIZE_KEYS, "tileColumn"]) delete win[key];
  if (getWorkspaceLayout(state, win.workspaceId) === "stacking" || liesOnTiles(win)) return;
  const widths = Object.values(state.windows)
    .filter((other) => other.id !== win.id && other.open && other.workspaceId === win.workspaceId && !other.pinned && !liesOnTiles(other))
    .map((other) => other.tileWidth);
  if (widths[0] > 0 && widths.every((width) => width === widths[0])) win.tileWidth = widths[0];
}

// In the stacking layout a window that has just opened lies within `area`, clear of the launcher pill.
export function fitOpened(previous, state, { left, top, right, bottom }) {
  const fitted = Object.values(state.windows).flatMap((win) => {
    if (!win.open || win.pinned || liesOnTiles(win) || previous.windows[win.id]?.workspaceId || getWorkspaceLayout(state, win.workspaceId) !== "stacking") return [];
    const width = Math.min(win.width, right - left);
    const height = Math.min(win.height, bottom - top);
    const x = Math.max(left, Math.min(win.x, right - width));
    const y = Math.max(top, Math.min(win.y, bottom - height));
    return x === win.x && y === win.y && width === win.width && height === win.height ? [] : [[win.id, { ...win, x, y, width, height }]];
  });
  return fitted.length ? { ...state, windows: { ...state.windows, ...Object.fromEntries(fitted) } } : state;
}

export function openWindow(state, windowId) {
  const existing = state.windows[windowId];
  if (!existing) return state;
  if (existing.open) return focusWindow(state, windowId);

  const next = cloneState(state);
  markPlacedGroups(next);
  const win = next.windows[windowId];
  const anew = !win.workspaceId; // closed or never opened, not resting on a shelf
  if (
    !win.workspaceId ||
    !next.workspaces.some((workspace) => workspace.id === win.workspaceId)
  ) {
    win.workspaceId = next.activeWorkspaceId;
  }
  win.open = true;
  // One that is always in front cannot be a tile.
  win.pinned = false;
  if (anew) {
    sizeAnew(next, win);
    if (!isAbout(win)) {
      const { x, y, width, height } = sizeOfApp(win.appId, windowId);
      Object.assign(win, { x: x ?? win.x, y: y ?? win.y, width: width ?? win.width, height: height ?? win.height });
    }
  }
  if (!win.tileOrder) {
    win.tileOrder = next.nextTileOrder || 1;
    next.nextTileOrder = (next.nextTileOrder || 1) + 1;
  }
  ensureWindowInShelf(next, win);
  next.activeWorkspaceId = win.workspaceId;
  if (next.maximizedWindowId && next.maximizedWindowId !== windowId && !(win.workspaceId === state.activeWorkspaceId && leavesMaximized(win))) {
    next.maximizedWindowId = null;
  }
  next.showDesktop = false;
  next.clipboardViewOpen = false;
  next.focusedWindowId = windowId;
  win.z = nextZ(next);
  const group = findGroupByItem(next, { type: "window", id: windowId });
  if (group) next.selectedGroupId = group.id;
  return next;
}

// A window with the details of an app belongs to that app, but it is none of
// those the app itself is used in.
export const isAbout = (win) => win?.content === "about";

// The least they have; what is in them can ask for more (fitAbout)
export const ABOUT_SIZE = { width: 380, height: 440 };

// osver is to the system what details are to an app: one window, in the middle
// and on the tiles, only larger.
export const isSystemAbout = (win) => win?.appId === "winver" && !isAbout(win);
export const liesOnTiles = (win) => isAbout(win) || isSystemAbout(win);

// A maximized window need not give way to one that is always in front, nor to details.
const leavesMaximized = (win) => win?.layer === "top" || liesOnTiles(win);
// Details lie on it as long as they were used after it.
const isOverMaximized = (state, win) => {
  const maximized = state.windows[state.maximizedWindowId];
  return Boolean(maximized) && !win.layer && liesOnTiles(win) && win.workspaceId === maximized.workspaceId && (Number(win.z) || 0) > (Number(maximized.z) || 0);
};

// Gives osver, where it has just opened, its size and its place
export function placeSystemAbout(previous, state, placeFor) {
  const opened = Object.values(state.windows).find((win) => isSystemAbout(win) && win.open && !previous.windows[win.id]?.open && !previous.windows[win.id]?.workspaceId);
  if (!opened) return state;
  const { width, height } = WINDOWS_DEFS["win-winver"];
  return { ...state, windows: { ...state.windows, [opened.id]: { ...opened, width, height, ...placeFor({ width, height }) } } };
}

// Details never take a tile: they lie on the others, at `place`, as in the
// stacking layout.
export function openAbout(state, appId, place = {}) {
  const shown = Object.values(state.windows).find((win) => win.appId === appId && isAbout(win));
  if (shown) return focusWindow(state, shown.id);
  return openNewWindow(state, appId, { title: `${APPS[appId]?.name} — Details`, content: "about", ...ABOUT_SIZE, ...place });
}

// Details show everything without scrolling: those smaller than `sizeFor(win)` grow
// around their middle, to where `placeFor(rect)` allows.
export function fitAbout(state, sizeFor, placeFor = ({ x, y }) => ({ x, y })) {
  const grown = Object.values(state.windows).filter(isAbout).flatMap((win) => {
    const least = sizeFor(win);
    const width = Math.max(win.width, least.width);
    const height = Math.max(win.height, least.height);
    if (width === win.width && height === win.height) return [];
    const place = placeFor({ x: Math.round(win.x - (width - win.width) / 2), y: Math.round(win.y - (height - win.height) / 2), width, height });
    return [[win.id, { ...win, width, height, ...place }]];
  });
  return grown.length ? { ...state, windows: { ...state.windows, ...Object.fromEntries(grown) } } : state;
}

// Shows an app: its open window, one in this workspace first, or else one that rests
// here or was never opened. One that rests on a shelf of another workspace stays
// there, as nobody asked to go there: the app then gets a new window here.
export function launchApp(state, appId) {
  if (!APPS[appId]) return state;
  const own = Object.values(state.windows).filter((win) => win.appId === appId && !isAbout(win));
  if (!own.length) return state;
  const isHere = (win) => win.workspaceId === state.activeWorkspaceId;
  const open = own.filter((win) => win.open);
  if (open.length) return focusWindow(state, (open.find(isHere) || open[0]).id);
  const resting = own.find(isHere) || own.find((win) => !win.workspaceId);
  return resting ? openWindow(state, resting.id) : openNewWindow(state, appId);
}

// Launching an app always opens a new window (the standard launch action).
// A never-opened window of the app (open: false, not on a shelf) is reused
// for its first launch so it keeps its own title and geometry.
export function launchAppWindow(state, appId) {
  if (!APPS[appId]) return state;
  const unused = Object.values(state.windows).find(
    (win) => win.appId === appId && !isAbout(win) && !win.open && !win.workspaceId,
  );
  return unused ? openWindow(state, unused.id) : openNewWindow(state, appId);
}

export function openNewWindow(state, appId, own = {}) {
  if (!APPS[appId]) return state;
  const system = appId === "winver" && !own.content && Object.values(state.windows).find(isSystemAbout);
  if (system) return openWindow(state, system.id);
  const base =
    Object.values(state.windows).find((candidate) => candidate.appId === appId && !isAbout(candidate)) ||
    Object.values(WINDOWS_DEFS).find((candidate) => candidate.appId === appId) ||
    null;
  if (!base) return state;
  const next = cloneState(state);
  const number = next.nextWindowNumber || 1;
  next.nextWindowNumber = number + 1;
  const id = `win-new-${number}`;
  const tileOrder = next.nextTileOrder || 1;
  next.nextTileOrder = tileOrder + 1;
  const offset = 28 * (((number - 1) % 4) + 1);
  next.windows[id] = {
    id,
    appId: base.appId,
    title: `${APPS[appId].name} — New Window`,
    content: base.content,
    x: (Number(base.x) || 0) + offset,
    y: (Number(base.y) || 0) + offset,
    width: sizeOfApp(appId).width ?? base.width,
    height: sizeOfApp(appId).height ?? base.height,
    ...own,
    open: true,
    pinned: false,
    tileOrder,
    workspaceId: next.activeWorkspaceId,
    z: nextZ(next),
  };
  sizeAnew(next, next.windows[id]);
  if (!leavesMaximized(next.windows[id])) next.maximizedWindowId = null;
  next.showDesktop = false;
  next.clipboardViewOpen = false;
  next.focusedWindowId = id;
  return cleanupState(next);
}

// What goes when a window is closed: with the last window of an app, one on a shelf included,
// also its details.
export function closesWith(state, windowId) {
  const win = state.windows[windowId];
  if (!win) return [];
  const others = Object.values(state.windows).filter((other) => other.id !== windowId && other.appId === win.appId && other.workspaceId);
  const goes = !isAbout(win) && others.every(isAbout);
  return [windowId, ...(goes ? others.map(({ id }) => id) : [])];
}

export function closeWindow(state, windowId) {
  if (!state.windows[windowId]) return state;
  const next = cloneState(state);
  for (const id of closesWith(state, windowId)) {
    Object.assign(next.windows[id], { open: false, workspaceId: null });
    detachItem(next, { type: "window", id });
    if (next.maximizedWindowId === id) next.maximizedWindowId = null;
    if (next.focusedWindowId === id) next.focusedWindowId = null;
  }
  return cleanupState(next);
}

// A media session lives as long as a Music window exists: open on screen or
// resting on a shelf. Closing every Music window ends it.
// Sides of the Dynamic Island pills next to the clock. A pill that is shown
// keeps its side; a new one takes the side with fewer pills, left first, so
// pills appear left, right, left, right.
export function assignIslandSides(previous, activeIds) {
  const sides = {};
  for (const id of activeIds) {
    if (SIDES.includes(previous?.[id])) sides[id] = previous[id];
  }
  for (const id of activeIds) {
    if (sides[id]) continue;
    const taken = Object.values(sides);
    const count = (side) => taken.filter((entry) => entry === side).length;
    sides[id] = count("left") <= count("right") ? "left" : "right";
  }
  return sides;
}

// Whether the player still counts as in use after a change: opening a player
// starts the session and closing one ends it, unless another is open. Players
// that only wait on a shelf do not keep it alive.
export function nextMediaSession(previous, next, active) {
  const players = (state) => Object.values(state.windows).filter((win) => win.appId === "music" && !isAbout(win));
  const open = players(next).filter((win) => win.open);
  if (open.some((win) => !previous.windows[win.id]?.open)) return true;
  const closed = players(previous).some((win) => {
    const now = next.windows[win.id];
    return (win.open || win.workspaceId) && !(now?.open || now?.workspaceId);
  });
  return closed && !open.length ? false : active;
}

export function hasMediaSession(state) {
  return Object.values(state.windows).some(
    (win) => win.appId === "music" && !isAbout(win) && (win.open || Boolean(win.workspaceId)),
  );
}

// `placement` ({ side, y }) chooses where a window that has no group yet
// lands on the shelves; without it the emptier side is used.
export function minimizeWindow(state, windowId, placement = null) {
  if (!state.windows[windowId]) return state;
  const next = cloneState(state);
  const win = next.windows[windowId];
  win.open = false;
  if (next.maximizedWindowId === windowId) next.maximizedWindowId = null;
  ensureWindowInShelf(next, win, placement);
  if (next.focusedWindowId === windowId) next.focusedWindowId = null;
  return cleanupState(next);
}

export function toggleMaximize(state, windowId) {
  if (!state.windows[windowId]) return state;
  const base = state.windows[windowId].open
    ? state
    : openWindow(state, windowId);
  const next = cloneState(base);
  const win = next.windows[windowId];
  if (next.maximizedWindowId === windowId) {
    next.maximizedWindowId = null;
    next.focusedWindowId = windowId;
    win.z = nextZ(next);
    return next;
  }
  next.maximizedWindowId = windowId;
  next.focusedWindowId = windowId;
  next.showDesktop = false;
  next.clipboardViewOpen = false;
  win.open = true;
  win.z = nextZ(next);
  return next;
}

export function restoreWindow(state, windowId) {
  if (state.maximizedWindowId !== windowId) return state;
  const next = cloneState(state);
  next.maximizedWindowId = null;
  return next;
}

export function setShowDesktop(state, show) {
  if (state.showDesktop === show) return state;
  const next = cloneState(state);
  next.showDesktop = show;
  if (!show) {
    next.focusedWindowId = null;
    reconcileFocus(next);
  }
  return next;
}

export function toggleShowDesktop(state) {
  return setShowDesktop(state, !state.showDesktop);
}

export function setActiveWorkspace(state, workspaceId) {
  if (!state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    return state;
  }
  if (state.activeWorkspaceId === workspaceId) return state;
  const next = cloneState(state);
  next.activeWorkspaceId = workspaceId;
  next.focusedWindowId = null;
  next.maximizedWindowId = null;
  next.showDesktop = false;
  next.selectedGroupId =
    getShelfGroups(next, workspaceId, "left")[0]?.id ||
    getShelfGroups(next, workspaceId, "right")[0]?.id ||
    null;
  reconcileFocus(next);
  return next;
}

export function cycleWorkspace(state, direction) {
  if (state.workspaces.length === 0) return state;
  const index = state.workspaces.findIndex(
    (workspace) => workspace.id === state.activeWorkspaceId,
  );
  const offset = direction >= 0 ? 1 : -1;
  const nextIndex =
    (index + offset + state.workspaces.length) % state.workspaces.length;
  return setActiveWorkspace(state, state.workspaces[nextIndex].id);
}

export function setClipboardViewOpen(state, open) {
  if (state.clipboardViewOpen === open) return state;
  const next = cloneState(state);
  next.clipboardViewOpen = open;
  return next;
}

export function toggleClipboardView(state) {
  return setClipboardViewOpen(state, !state.clipboardViewOpen);
}

export function selectGroup(state, groupId) {
  if (groupId && !state.groups[groupId]) return state;
  if (state.selectedGroupId === groupId) return state;
  const next = cloneState(state);
  next.selectedGroupId = groupId;
  return next;
}

export function setWindowPosition(state, windowId, x, y) {
  if (!state.windows[windowId]) return state;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return state;
  const next = cloneState(state);
  next.windows[windowId].x = Math.round(x);
  next.windows[windowId].y = Math.round(y);
  return next;
}

export function setWindowBounds(state, windowId, bounds) {
  const win = state.windows[windowId];
  if (!win || !bounds) return state;
  const x = Number.isFinite(bounds.x) ? Math.round(bounds.x) : win.x;
  const y = Number.isFinite(bounds.y) ? Math.round(bounds.y) : win.y;
  const width = Number.isFinite(bounds.width)
    ? Math.max(160, Math.round(bounds.width))
    : win.width;
  const height = Number.isFinite(bounds.height)
    ? Math.max(120, Math.round(bounds.height))
    : win.height;
  if (x === win.x && y === win.y && width === win.width && height === win.height) {
    return state;
  }
  const next = cloneState(state);
  Object.assign(next.windows[windowId], { x, y, width, height });
  return next;
}

export function setTiledWindowRects(state, rects) {
  if (!rects || typeof rects !== "object") return state;
  const next = cloneState(state);
  let changed = false;
  for (const [id, rect] of Object.entries(rects)) {
    const win = next.windows[id];
    if (!win || !rect) continue;
    if (Number.isFinite(rect.width)) {
      const width = Math.max(140, Math.round(rect.width));
      if (win.tileWidth !== width) {
        win.tileWidth = width;
        changed = true;
      }
    }
    if (Number.isFinite(rect.height)) {
      const height = Math.max(120, Math.round(rect.height));
      if (win.tileHeight !== height) {
        win.tileHeight = height;
        changed = true;
      }
    }
    if (Number.isFinite(rect.top)) {
      const top = Math.max(0, Math.round(rect.top));
      if (win.tileTop !== top) {
        win.tileTop = top;
        changed = true;
      }
    }
  }
  return changed ? next : state;
}

export function setTiledWindowWidths(state, widths) {
  if (!widths || typeof widths !== "object") return state;
  const next = cloneState(state);
  let changed = false;
  for (const [id, width] of Object.entries(widths)) {
    const win = next.windows[id];
    if (!win || !Number.isFinite(width)) continue;
    const clamped = Math.max(140, Math.round(width));
    if (win.tileWidth !== clamped) {
      win.tileWidth = clamped;
      changed = true;
    }
  }
  return changed ? next : state;
}

// Drops every tile size override in a workspace (column widths, window
// heights and tops) so its tiled windows go back to their automatic layout.
const TILE_SIZE_KEYS = ["tileWidth", "tileHeight", "tileTop"];

export function clearTiledWindowSizes(state, workspaceId) {
  const ids = Object.values(state.windows)
    .filter((win) => win.workspaceId === workspaceId && TILE_SIZE_KEYS.some((key) => win[key] !== undefined))
    .map((win) => win.id);
  if (!ids.length) return state;
  const next = cloneState(state);
  for (const id of ids) {
    for (const key of TILE_SIZE_KEYS) delete next.windows[id][key];
  }
  return next;
}

export function getTiledColumns(state) {
  const columns = [];
  const byKey = new Map();
  for (const win of getTiledWindows(state)) {
    const key = win.tileColumn || win.id;
    let column = byKey.get(key);
    if (!column) {
      column = { id: key, windows: [] };
      byKey.set(key, column);
      columns.push(column);
    }
    column.windows.push(win);
  }
  return columns;
}

function columnIndexOf(columns, windowId) {
  return columns.findIndex((column) => column.windows.some((win) => win.id === windowId));
}

// Writes a column arrangement (array of arrays of window ids) back to the
// windows: tile order follows the arrangement, stacked columns share a
// tileColumn key and one width, and windows whose column changed drop their
// per-window vertical overrides so the column splits evenly.
function applyTiledColumns(next, arrangement, changedIds = []) {
  const changed = new Set(changedIds);
  let order = 1;
  for (const ids of arrangement) {
    const stacked = ids.length > 1;
    const key = stacked ? `col-${ids[0]}` : null;
    const widthOf = (id) => Number(next.windows[id]?.tileWidth);
    const hasWidth = (id) => Number.isFinite(widthOf(id)) && widthOf(id) > 0;
    const widthSource =
      ids.find((id) => !changed.has(id) && hasWidth(id)) || ids.find(hasWidth);
    const sharedWidth = widthSource ? widthOf(widthSource) : null;
    for (const id of ids) {
      const win = next.windows[id];
      if (!win) continue;
      win.tileOrder = order++;
      if (key) win.tileColumn = key;
      else delete win.tileColumn;
      if (stacked && sharedWidth) win.tileWidth = sharedWidth;
      if (changed.has(id) || (stacked && ids.some((other) => changed.has(other)))) {
        delete win.tileTop;
        delete win.tileHeight;
      }
    }
  }
  next.nextTileOrder = Math.max(next.nextTileOrder || 1, order);
}

function columnArrangement(state) {
  return getTiledColumns(state).map((column) => column.windows.map((win) => win.id));
}

// Moves the whole column that contains windowId to column index targetIndex.
export function reorderTiledWindow(state, windowId, targetIndex) {
  const arrangement = columnArrangement(state);
  const fromIndex = arrangement.findIndex((ids) => ids.includes(windowId));
  if (fromIndex < 0) return state;
  const index = Math.max(
    0,
    Math.min(arrangement.length - 1, Math.trunc(Number(targetIndex))),
  );
  if (!Number.isFinite(index) || index === fromIndex) return state;
  const [moved] = arrangement.splice(fromIndex, 1);
  arrangement.splice(index, 0, moved);
  const next = cloneState(state);
  applyTiledColumns(next, arrangement);
  next.focusedWindowId = windowId;
  return next;
}

// Places one window either as a new column at target.columnIndex
// (target.type === "column") or stacked into an existing column at
// target.position (target.type === "stack"). Column indices refer to the
// arrangement after the window has been taken out of its current column.
export function moveTiledWindow(state, windowId, target) {
  if (!target) return state;
  const arrangement = columnArrangement(state);
  const fromIndex = arrangement.findIndex((ids) => ids.includes(windowId));
  if (fromIndex < 0) return state;
  const source = arrangement[fromIndex];
  const wasAlone = source.length === 1;
  source.splice(source.indexOf(windowId), 1);
  const others = arrangement.filter((ids) => ids.length > 0);
  const columnIndex = Math.trunc(Number(target.columnIndex));
  if (!Number.isFinite(columnIndex)) return state;
  if (target.type === "stack") {
    const column = others[columnIndex];
    if (!column) return state;
    const position = clampIndex(target.position, column.length);
    column.splice(position, 0, windowId);
  } else {
    others.splice(clampIndex(columnIndex, others.length), 0, [windowId]);
  }
  const unchanged =
    wasAlone &&
    target.type !== "stack" &&
    others.findIndex((ids) => ids.length === 1 && ids[0] === windowId) === fromIndex;
  if (unchanged) return state;
  const next = cloneState(state);
  if (target.type !== "stack" && !wasAlone) delete next.windows[windowId].tileWidth;
  applyTiledColumns(next, others, [windowId, ...source]);
  next.focusedWindowId = windowId;
  return next;
}

function clampIndex(value, length) {
  const index = Math.trunc(Number(value));
  if (!Number.isFinite(index)) return length;
  return Math.max(0, Math.min(length, index));
}

// niri consume-or-expel-window-left/right: a stacked window is expelled into
// a new column on that side; a lone window is consumed into the neighbouring
// column on that side (appended at the bottom).
export function consumeOrExpelWindow(state, windowId, direction) {
  const step = direction < 0 ? -1 : 1;
  const columns = getTiledColumns(state);
  const index = columnIndexOf(columns, windowId);
  if (index < 0) return state;
  const column = columns[index];
  if (column.windows.length > 1) {
    // The source column keeps its other windows, so column indices are
    // unchanged: left inserts before it, right inserts after it.
    return moveTiledWindow(state, windowId, {
      type: "column",
      columnIndex: step < 0 ? index : index + 1,
    });
  }
  const neighbor = index + step;
  if (neighbor < 0 || neighbor >= columns.length) return state;
  const neighborIndexAfterRemoval = step < 0 ? neighbor : neighbor - 1;
  return moveTiledWindow(state, windowId, {
    type: "stack",
    columnIndex: neighborIndexAfterRemoval,
    position: columns[neighbor].windows.length,
  });
}

// niri expel-window-from-column: the window becomes its own column right
// after the column it leaves.
export function expelWindowFromColumn(state, windowId) {
  const columns = getTiledColumns(state);
  const index = columnIndexOf(columns, windowId);
  if (index < 0 || columns[index].windows.length < 2) return state;
  return moveTiledWindow(state, windowId, { type: "column", columnIndex: index + 1 });
}

// niri consume-window-into-column: the first window of the column to the
// right joins the bottom of the focused window's column.
export function consumeWindowIntoColumn(state, windowId) {
  const columns = getTiledColumns(state);
  const index = columnIndexOf(columns, windowId);
  const neighbor = columns[index + 1];
  if (index < 0 || !neighbor) return state;
  const moved = neighbor.windows[0];
  const next = moveTiledWindow(state, moved.id, {
    type: "stack",
    columnIndex: index,
    position: columns[index].windows.length,
  });
  if (next === state) return state;
  next.focusedWindowId = windowId;
  return next;
}

// niri move-window-up/down: reorders the window inside its stacked column.
export function moveWindowInColumn(state, windowId, step) {
  const columns = getTiledColumns(state);
  const index = columnIndexOf(columns, windowId);
  if (index < 0) return state;
  const ids = columns[index].windows.map((win) => win.id);
  const from = ids.indexOf(windowId);
  const to = from + (step < 0 ? -1 : 1);
  if (to < 0 || to >= ids.length) return state;
  ids.splice(from, 1);
  ids.splice(to, 0, windowId);
  const arrangement = columns.map((column, position) =>
    position === index ? ids : column.windows.map((win) => win.id),
  );
  const next = cloneState(state);
  applyTiledColumns(next, arrangement, ids);
  next.focusedWindowId = windowId;
  return next;
}

export function setWindowPinned(state, windowId, pinned, position = null) {
  const win = state.windows[windowId];
  if (!win) return state;
  const targetPinned = Boolean(pinned);
  const hasPosition =
    position &&
    Number.isFinite(position.x) &&
    Number.isFinite(position.y);
  if (Boolean(win.pinned) === targetPinned && !hasPosition) return state;
  const next = cloneState(state);
  const target = next.windows[windowId];
  target.pinned = targetPinned;
  if (hasPosition) {
    target.x = Math.round(position.x);
    target.y = Math.round(position.y);
  }
  if (!target.tileOrder) {
    target.tileOrder = next.nextTileOrder || 1;
    next.nextTileOrder = (next.nextTileOrder || 1) + 1;
  }
  if (targetPinned) target.z = nextZ(next);
  return cleanupState(next);
}

// `layer` is one of WINDOW_LAYERS or null. Only the order changes: a tile stays
// in its place, and a floating window or PiP stays one.
export function setWindowLayer(state, windowId, layer) {
  const win = state.windows[windowId];
  const target = WINDOW_LAYERS.includes(layer) ? layer : null;
  if (!win || (win.layer || null) === target) return state;
  const next = cloneState(state);
  const changed = next.windows[windowId];
  if (target) changed.layer = target;
  else delete changed.layer;
  changed.z = nextZ(next);
  return cleanupState(next);
}

export function toggleWindowPinned(state, windowId) {
  const win = state.windows[windowId];
  if (!win) return state;
  return setWindowPinned(state, windowId, !win.pinned);
}

// Window layout of a workspace: "tiling" (niri-style scrolling columns,
// the default) or "stacking" (windows float at their own position and size
// and overlap, raised by focus).
export const WORKSPACE_LAYOUTS = ["tiling", "stacking"];

export function getWorkspaceLayout(state, workspaceId) {
  return getWorkspaceById(state, workspaceId)?.layout === "stacking" ? "stacking" : "tiling";
}

// Switches a workspace's layout. `rects` ({ [windowId]: { x, y, width,
// height } }) places windows where they are on screen when entering the
// stacking layout, so nothing jumps.
export function setWorkspaceLayout(state, workspaceId, layout, rects = null) {
  const mode = layout === "stacking" ? "stacking" : "tiling";
  if (!getWorkspaceById(state, workspaceId)) return state;
  if (getWorkspaceLayout(state, workspaceId) === mode && !rects) return state;
  let next = cloneState(state);
  const workspace = getWorkspaceById(next, workspaceId);
  if (mode === "stacking") workspace.layout = "stacking";
  else delete workspace.layout;
  if (rects && typeof rects === "object") {
    for (const [id, rect] of Object.entries(rects)) {
      if (next.windows[id]?.workspaceId === workspaceId) next = setWindowBounds(next, id, rect);
    }
  }
  return next;
}

export function getTiledWindows(state) {
  if (state.showDesktop) return [];
  if (getWorkspaceLayout(state, state.activeWorkspaceId) === "stacking") return [];
  return Object.values(state.windows)
    .filter(
      (win) =>
        win.open &&
        win.workspaceId === state.activeWorkspaceId &&
        !win.pinned &&
        !liesOnTiles(win),
    )
    .sort(
      (a, b) =>
        (Number(a.tileOrder) || 0) - (Number(b.tileOrder) || 0) ||
        a.id.localeCompare(b.id),
    );
}

// `index` inserts the workspace before the one at that position (last without it).
export function createDynamicWorkspace(state, name = null, index = null) {
  const next = cloneState(state);
  const number = next.nextWorkspaceNumber;
  next.nextWorkspaceNumber += 1;
  const workspace = {
    id: `ws-${number}`,
    name: name || `Workspace ${number}`,
    dynamic: true,
  };
  next.workspaces.splice(index === null ? next.workspaces.length : clampIndex(index, next.workspaces.length), 0, workspace);
  return next;
}

export function moveItemToGroup(state, item, targetGroupId, index = null) {
  if (!item || !itemOf(state, item)) return state;
  const target = state.groups[targetGroupId];
  if (!target) return state;
  const source = findGroupByItem(state, item);
  if (!source) return state;

  if (source.id === targetGroupId) {
    if (index === null || index === undefined) return state;
    const next = cloneState(state);
    const group = next.groups[targetGroupId];
    const currentIndex = group.items.findIndex(
      (candidate) => candidate.type === item.type && candidate.id === item.id,
    );
    const [entry] = group.items.splice(currentIndex, 1);
    const insertAt = Math.max(0, Math.min(group.items.length, index));
    group.items.splice(insertAt, 0, entry);
    return next;
  }

  const next = cloneState(state);
  detachItem(next, item);
  const group = next.groups[targetGroupId];
  const entry = { type: item.type, id: item.id };
  if (index === null || index === undefined) {
    group.items.push(entry);
  } else {
    const insertAt = Math.max(0, Math.min(group.items.length, index));
    group.items.splice(insertAt, 0, entry);
  }
  const targetItem = itemOf(next, entry);
  if (targetItem) targetItem.workspaceId = group.workspaceId;
  return cleanupState(next);
}

export function moveItemToNewGroup(state, item, workspaceId, side, index = null) {
  if (!item || !itemOf(state, item)) return state;
  if (!state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    return state;
  }
  if (!SIDES.includes(side)) return state;

  const next = cloneState(state);
  detachItem(next, item);
  createGroup(next, workspaceId, side, [item], index);
  return cleanupState(next);
}

export function moveItemToWorkspace(state, item, workspaceId, side = null) {
  if (!state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    return state;
  }
  const source = findGroupByItem(state, item);
  const chosenSide = side || source?.side || "right";
  return moveItemToNewGroup(state, item, workspaceId, chosenSide);
}

export function moveItemToNewWorkspace(state, item, side = null, index = null) {
  if (!item || !itemOf(state, item)) return state;
  const source = findGroupByItem(state, item);
  const chosenSide = side || source?.side || "right";
  const workspaceId = `ws-${state.nextWorkspaceNumber}`;
  const next = createDynamicWorkspace(state, null, index);
  detachItem(next, item);
  createGroup(next, workspaceId, chosenSide, [item]);
  next.activeWorkspaceId = workspaceId;
  next.focusedWindowId = null;
  next.maximizedWindowId = null;
  next.showDesktop = false;
  next.clipboardViewOpen = false;
  return cleanupState(next);
}

export function moveItemToDesktop(state, item, workspaceId, x, y) {
  if (!item || item.type !== "window") return state;
  const win = state.windows[item.id];
  if (!win) return state;
  if (!state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    return state;
  }
  if (!Number.isFinite(x) || !Number.isFinite(y)) return state;

  const next = cloneState(state);
  detachItem(next, item);
  const target = next.windows[item.id];
  target.workspaceId = workspaceId;
  target.open = true;
  target.pinned = true;
  if (!target.tileOrder) {
    target.tileOrder = next.nextTileOrder || 1;
    next.nextTileOrder = (next.nextTileOrder || 1) + 1;
  }
  target.x = Math.round(x);
  target.y = Math.round(y);
  target.z = nextZ(next);
  if (next.maximizedWindowId && next.maximizedWindowId !== item.id) {
    next.maximizedWindowId = null;
  }
  next.activeWorkspaceId = workspaceId;
  next.showDesktop = false;
  next.clipboardViewOpen = false;
  next.focusedWindowId = item.id;
  next.selectedGroupId = null;
  return cleanupState(next);
}

export function moveGroupTo(state, groupId, workspaceId, side, index = null) {
  if (!state.groups[groupId]) return state;
  if (!state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    return state;
  }
  if (!SIDES.includes(side)) return state;

  const next = cloneState(state);
  const group = next.groups[groupId];
  const oldWorkspaceId = group.workspaceId;
  const oldSide = group.side;
  moveGroupIntoList(next, group, workspaceId, side, index);
  normalizeOrders(next, oldWorkspaceId, oldSide);
  return cleanupState(next);
}

export function resetState() {
  return createInitialState();
}

export function setAppMenuMode(state, mode) {
  if (!APP_MENU_MODES.includes(mode)) return state;
  if (state.appMenuMode === mode) return state;
  const next = cloneState(state);
  next.appMenuMode = mode;
  return next;
}

export function setAppMenuReveal(state, reveal) {
  if (!APP_MENU_REVEALS.includes(reveal) || state.appMenuReveal === reveal) return state;
  const next = cloneState(state);
  next.appMenuReveal = reveal;
  return next;
}

// Windows of a group that render as widgets: every window when they all
// belong to the same widget-capable app (one Notes window, or several);
// none when the group mixes apps.
export function getWidgetWindowIds(state, group) {
  if (!group || !Array.isArray(group.items)) return [];
  const windowItems = group.items
    .filter((item) => item.type === "window")
    .map((item) => state.windows[item.id])
    .filter(Boolean);
  if (!windowItems.length) return [];
  const appId = windowItems[0].appId;
  if (!APPS[appId]?.widget || windowItems.some((win) => win.appId !== appId || isAbout(win))) return [];
  return windowItems.map((win) => win.id);
}

// The group's first widget window, or null.
export function getWidgetWindowId(state, group) {
  return getWidgetWindowIds(state, group)[0] || null;
}

export function getOccludedWindowIds(state) {
  if (state.showDesktop) return [];
  const visible = Object.values(state.windows).filter(
    (win) => win.open && win.workspaceId === state.activeWorkspaceId,
  );
  const stacked = visible
    .filter((win) => win.pinned || win.id === state.maximizedWindowId)
    .sort((a, b) => (Number(b.z) || 0) - (Number(a.z) || 0));

  const occluded = [];
  for (let index = 0; index < stacked.length; index += 1) {
    const win = stacked[index];
    if (win.id === state.focusedWindowId || win.layer) continue;
    if (state.maximizedWindowId && win.id !== state.maximizedWindowId) {
      occluded.push(win.id);
      continue;
    }
    if (!win.pinned) continue;
    const area = Math.max(1, (Number(win.width) || 0) * (Number(win.height) || 0));
    const hiddenByOverlap = stacked.slice(0, index).some((top) => {
      if (top.layer) return false;
      const overlap = rectangleOverlapArea(win, top);
      return overlap / area >= 0.25;
    });
    if (hiddenByOverlap) occluded.push(win.id);
  }
  return occluded;
}

function rectangleOverlapArea(a, b) {
  const left = Math.max(Number(a.x) || 0, Number(b.x) || 0);
  const top = Math.max(Number(a.y) || 0, Number(b.y) || 0);
  const right = Math.min((Number(a.x) || 0) + (Number(a.width) || 0), (Number(b.x) || 0) + (Number(b.width) || 0));
  const bottom = Math.min((Number(a.y) || 0) + (Number(a.height) || 0), (Number(b.y) || 0) + (Number(b.height) || 0));
  if (right <= left || bottom <= top) return 0;
  return (right - left) * (bottom - top);
}

export function addDroppedEntries(state, entries, target = {}) {
  if (!Array.isArray(entries) || entries.length === 0) return state;
  const next = cloneState(state);
  let group = target.groupId ? next.groups[target.groupId] : null;

  if (!group) {
    const workspaceId = next.workspaces.some((workspace) => workspace.id === target.workspaceId)
      ? target.workspaceId
      : next.activeWorkspaceId;
    const side = SIDES.includes(target.side) ? target.side : "right";
    group = createGroup(next, workspaceId, side, [], shelfIndexBefore(next, workspaceId, side, target.before));
  }

  for (const entry of entries) {
    const name = String(entry.name || entry.path || "Dropped item").trim() || "Dropped item";
    const rawKind = String(entry.kind || "file");
    const kind = rawKind === "directory" || rawKind === "folder" ? "folder" : rawKind === "link" ? "link" : "file";
    const detail = String(entry.path || entry.detail || name);
    const id = `clip-drop-${next.nextClipboardNumber || 1}`;
    next.nextClipboardNumber = (next.nextClipboardNumber || 1) + 1;
    next.clipboards[id] = {
      id,
      title: name,
      kind,
      preview: detail,
      detail,
      source: entry.source || "Dropped",
      color: kind === "folder" ? "#ffd166" : kind === "link" ? "#58a6ff" : "#8fc7ff",
      workspaceId: group.workspaceId,
    };
    group.items.push({ type: "clipboard", id });
  }

  next.selectedGroupId = group.id;
  return cleanupState(next);
}

export function addClipboardToGroup(state, data, groupId = null) {
  const next = cloneState(state);
  let group = groupId ? next.groups[groupId] : null;
  if (!group) group = next.groups[next.selectedGroupId] || null;
  if (!group) {
    const activeGroups = SIDES.flatMap((side) =>
      getShelfGroups(next, next.activeWorkspaceId, side),
    );
    group = activeGroups[0] || null;
  }
  if (!group) {
    group = createGroup(next, next.activeWorkspaceId, "right", []);
  }

  const id = `clip-copy-${next.nextClipboardNumber || 1}`;
  next.nextClipboardNumber = (next.nextClipboardNumber || 1) + 1;
  const kind = data?.kind || "text";
  const preview = String(data?.preview || data?.detail || data?.title || "Copied snippet");
  next.clipboards[id] = {
    id,
    title: String(data?.title || "Copied snippet"),
    kind,
    preview,
    detail: String(data?.detail || preview),
    source: String(data?.source || "Copy"),
    color: data?.color || (kind === "link" ? "#58a6ff" : "#8fc7ff"),
    workspaceId: group.workspaceId,
  };
  group.items.push({ type: "clipboard", id });
  next.selectedGroupId = group.id;
  return cleanupState(next);
}

// A notification becomes a card on a shelf. `place` is { groupId } or
// { workspaceId, side, index }.
export function shelveNotice(state, notice, place) {
  const next = cloneState(state);
  const group = next.groups[place.groupId];
  if (!group && (!SIDES.includes(place.side) || !next.workspaces.some(({ id }) => id === place.workspaceId))) return state;
  const id = `clip-notice-${next.nextClipboardNumber || 1}`;
  next.nextClipboardNumber = (next.nextClipboardNumber || 1) + 1;
  const { title, text, appId, icon, color, source, target } = notice;
  next.clipboards[id] = { id, kind: "notice", title, preview: text, detail: text, source, color, appId, icon, target, workspaceId: group?.workspaceId };
  if (group) group.items.push({ type: "clipboard", id });
  else createGroup(next, place.workspaceId, place.side, [{ type: "clipboard", id }], place.index);
  return cleanupState(next);
}

// The clipboard next to one in the list of its group, which is shown once that is gone;
// null if it is the only one
export function clipboardBeside(state, groupId, id) {
  const ids = (state.groups[groupId]?.items || []).filter((item) => item.type === "clipboard").map((item) => item.id);
  const at = ids.indexOf(id);
  return ids[at + 1] ?? ids[at - 1] ?? null;
}

export function removeClipboard(state, id) {
  if (!state.clipboards[id]) return state;
  const next = cloneState(state);
  detachItem(next, { type: "clipboard", id });
  delete next.clipboards[id];
  return cleanupState(next);
}

export function getAiReply(prompt) {
  const entry = AI_REPLIES.find((reply) => reply.match.test(prompt));
  if (entry) return entry.text;
  return "This is a deterministic mock assistant. Try asking about grouping, focus, workspaces, or clipboards.";
}

export function searchState(state, rawQuery) {
  const query = String(rawQuery || "").trim().toLowerCase();
  if (!query) return [];

  const results = [];
  const add = (result, score) => {
    results.push({ ...result, score });
  };
  const scoreText = (primary, secondary = "") => {
    const a = String(primary || "").toLowerCase();
    const b = String(secondary || "").toLowerCase();
    if (a === query) return 10;
    if (a.startsWith(query)) return 8;
    if (a.includes(query)) return 6;
    if (b.includes(query)) return 4;
    return 0;
  };

  for (const app of Object.values(APPS)) {
    const appLabel = t(app.name);
    const score = scoreText(appLabel, `${app.name} ${app.id} ${app.kind ? t(app.kind) : ""} ${app.menu?.join(" ") || ""}`) || scoreText("", `${t(APP_ABOUT[app.id])} ${t(categoryName(app.id))}`) / 2;
    if (score > 0) {
      add(
        {
          id: `app:${app.id}`,
          type: "app",
          targetId: app.id,
          title: appLabel,
          subtitle: t(APP_ABOUT[app.id]),
          icon: app.glyph,
          color: app.color,
          action: { type: "app", appId: app.id },
        },
        score,
      );
    }
  }

  for (const win of Object.values(state.windows)) {
    const app = APPS[win.appId];
    const windowLabel = localizedWindowTitle(win.title);
    const score = scoreText(windowLabel, `${win.title} ${app?.name || ""} ${app?.name ? t(app.name) : ""} ${win.content || ""}`);
    if (score > 0) {
      const status = win.open
        ? t("Open")
        : Object.values(state.groups).some((group) =>
            group.items.some((item) => item.type === "window" && item.id === win.id),
          )
          ? t("On shelf")
          : t("Closed");
      const workspace = state.workspaces.find(
        (entry) => entry.id === win.workspaceId,
      );
      add(
        {
          id: `window:${win.id}`,
          type: "window",
          targetId: win.id,
          title: windowLabel,
          subtitle: `${status}${workspace ? ` · ${localizedWorkspaceName(workspace.name)}` : ""}`,
          icon: app?.glyph || "window",
          color: app?.color || "#9aa4b2",
          action: { type: "window", windowId: win.id },
        },
        score,
      );
    }
  }

  for (const clipboard of Object.values(state.clipboards)) {
    const score = scoreText(
      t(clipboard.title),
      `${clipboard.title} ${clipboard.preview} ${t(clipboard.preview)} ${clipboard.detail} ${t(clipboard.detail)} ${clipboard.kind} ${clipboard.source}`,
    );
    if (score > 0) {
      add(
        {
          id: `clipboard:${clipboard.id}`,
          type: "clipboard",
          targetId: clipboard.id,
          title: t(clipboard.title),
          subtitle: `${t("Clipboard")} · ${t(clipboard.source)}`,
          icon: "clipboard",
          color: clipboard.color,
          action: { type: "clipboard", clipboardId: clipboard.id },
        },
        score,
      );
    }
  }

  for (const workspace of state.workspaces) {
    const workspaceLabel = localizedWorkspaceName(workspace.name);
    const score = scoreText(workspaceLabel, `${workspace.name} ${workspace.id}`);
    if (score > 0) {
      add(
        {
          id: `workspace:${workspace.id}`,
          type: "workspace",
          targetId: workspace.id,
          title: workspaceLabel,
          subtitle: `${t("{count} groups", { count: getWorkspaceGroupCount(state, workspace.id) })}${workspace.dynamic ? ` · ${t("Dynamic")}` : ""}`,
          icon: "spaces",
          color: "#8fb8ff",
          action: { type: "workspace", workspaceId: workspace.id },
        },
        score,
      );
    }
  }

  const actions = [
    {
      id: "action:workspace-overview",
      title: t("Workspace overview"),
      subtitle: t("All workspaces with live previews"),
      icon: "spaces",
      color: "#8fb8ff",
      action: { type: "workspace-overview" },
    },
    {
      id: "action:desktop",
      title: state.showDesktop ? t("Restore windows") : t("Show desktop"),
      subtitle: t("Desktop action"),
      icon: "desktop",
      color: "#9aa4b2",
      action: { type: "desktop" },
    },
    {
      id: "action:new-workspace",
      title: t("New workspace"),
      subtitle: t("Desktop action"),
      icon: "plus",
      color: "#8fb8ff",
      action: { type: "new-workspace" },
    },
    {
      id: "action:reset",
      title: t("Reset mockup"),
      subtitle: t("Desktop action"),
      icon: "reset",
      color: "#ff9270",
      action: { type: "reset" },
    },
  ];

  for (const action of actions) {
    const score = scoreText(action.title, action.subtitle);
    if (score > 0) {
      add(
        {
          ...action,
          type: "action",
        },
        score,
      );
    }
  }

  const typeRank = {
    app: 0,
    "new-window": 1,
    window: 2,
    clipboard: 3,
    workspace: 4,
    action: 5,
  };

  return results
    .sort(
      (a, b) =>
        b.score - a.score ||
        (typeRank[a.type] ?? 9) - (typeRank[b.type] ?? 9) ||
        a.title.localeCompare(b.title),
    )
    .slice(0, 30);
}

export function serializeState(state) {
  return JSON.stringify(state);
}

// `begin` makes the state for when nothing usable was stored.
export function deserializeState(raw, begin = createInitialState) {
  if (typeof raw !== "string" || !raw.trim()) return begin();
  try {
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) return begin();
    if (!APP_MENU_MODES.includes(parsed.appMenuMode)) {
      parsed.appMenuMode = "dropdown";
    }
    if (!APP_MENU_REVEALS.includes(parsed.appMenuReveal)) {
      parsed.appMenuReveal = "always";
    }
    if (!Number.isFinite(parsed.nextClipboardNumber) || parsed.nextClipboardNumber < 1) {
      parsed.nextClipboardNumber = 1;
    }
    for (const group of Object.values(parsed.groups)) {
      // Earlier versions stored a height; the order already follows it.
      if (Number.isFinite(group.y)) group.placed = true;
      delete group.y;
    }
    let maxTileOrder = 0;
    for (const win of Object.values(parsed.windows)) {
      // The app that sent notifications has become a page of the gallery.
      if (win.appId === "notifier") Object.assign(win, { appId: "gallery", title: APPS.gallery.name, ...(win.content === "notifier" && { content: "gallery" }) });
      // The timer has become a page of the clock.
      if (win.appId === "timer") Object.assign(win, { appId: "clock", title: `${APPS.clock.name} — Timer`, ...(win.content === "timer" && { content: "clock" }) });
      if (typeof win.pinned !== "boolean") win.pinned = false;
      if (!WINDOW_LAYERS.includes(win.layer)) delete win.layer;
      // Windows in front floated for a while.
      if (win.floated) win.pinned = false;
      delete win.floated;
      if (!Number.isFinite(win.tileOrder)) win.tileOrder = 0;
      maxTileOrder = Math.max(maxTileOrder, win.tileOrder || 0);
    }
    if (!Number.isFinite(parsed.nextTileOrder) || parsed.nextTileOrder < 1) {
      parsed.nextTileOrder = maxTileOrder + 1;
    }
    if (!Number.isFinite(parsed.nextWindowNumber) || parsed.nextWindowNumber < 1) {
      parsed.nextWindowNumber = 1;
    }
    return parsed;
  } catch {
    return begin();
  }
}

function isValidState(candidate) {
  if (!candidate || typeof candidate !== "object") return false;
  if (candidate.version !== STATE_VERSION) return false;
  if (!Array.isArray(candidate.workspaces) || candidate.workspaces.length === 0) {
    return false;
  }
  if (!candidate.workspaces.some((workspace) => workspace.id === candidate.activeWorkspaceId)) {
    return false;
  }
  if (!candidate.groups || typeof candidate.groups !== "object") return false;
  if (!candidate.windows || typeof candidate.windows !== "object") return false;
  if (!candidate.clipboards || typeof candidate.clipboards !== "object") return false;
  for (const group of Object.values(candidate.groups)) {
    if (!group || !Array.isArray(group.items) || !SIDES.includes(group.side)) {
      return false;
    }
    if (!candidate.workspaces.some((workspace) => workspace.id === group.workspaceId)) {
      return false;
    }
  }
  return true;
}

// The permissions that open apps use right now, each with only those apps.
export function permissionsInUse(state, permissions) {
  const open = new Set(Object.values(state.windows).filter((win) => !isAbout(win)).map((win) => win.appId));
  return permissions
    .map((permission) => ({ ...permission, apps: permission.apps.filter((appId) => open.has(appId)) }))
    .filter((permission) => permission.apps.length);
}
