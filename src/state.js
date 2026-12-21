import {
  AI_REPLIES,
  APPS,
  CLIPBOARD_DEFS,
  INITIAL_GROUPS,
  INITIAL_WORKSPACES,
  STATE_VERSION,
  WINDOWS_DEFS,
} from "./data.js";

const SIDES = ["left", "right"];
export const APP_MENU_MODES = ["lim", "dropdown", "disabled"];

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

  windows["win-notes"].open = true;
  windows["win-notes"].workspaceId = "ws-1";
  windows["win-notes"].z = 1;
  windows["win-browser"].open = true;
  windows["win-browser"].workspaceId = "ws-1";
  windows["win-browser"].z = 2;

  return {
    version: STATE_VERSION,
    appMenuMode: "dropdown",
    nextClipboardNumber: 1,
    activeWorkspaceId: "ws-1",
    focusedWindowId: "win-browser",
    maximizedWindowId: null,
    showDesktop: false,
    clipboardViewOpen: false,
    selectedGroupId: "grp-3",
    workspaces: INITIAL_WORKSPACES.map((workspace) => ({ ...workspace })),
    groups,
    windows,
    clipboards,
    nextGroupNumber: 11,
    nextWorkspaceNumber: 6,
  };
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

function ensureWindowInShelf(state, win) {
  const existing = findGroupByItem(state, { type: "window", id: win.id });
  if (existing) {
    win.workspaceId = existing.workspaceId;
    return existing;
  }

  let workspaceId = win.workspaceId;
  if (!workspaceId || !state.workspaces.some((workspace) => workspace.id === workspaceId)) {
    workspaceId = state.activeWorkspaceId;
  }

  const leftCount = getGroupList(state, workspaceId, "left").length;
  const rightCount = getGroupList(state, workspaceId, "right").length;
  const side = leftCount <= rightCount ? "left" : "right";
  return createGroup(state, workspaceId, side, [{ type: "window", id: win.id }]);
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
    if (state.focusedWindowId !== state.maximizedWindowId) {
      state.maximizedWindowId = null;
    }
  }

  return state;
}

function cleanupState(state) {
  for (const [groupId, group] of Object.entries(state.groups)) {
    if (!group.items || group.items.length === 0) {
      delete state.groups[groupId];
    }
  }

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
  if (next.maximizedWindowId && next.maximizedWindowId !== windowId) {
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

export function openWindow(state, windowId) {
  const existing = state.windows[windowId];
  if (!existing) return state;
  if (existing.open) return focusWindow(state, windowId);

  const next = cloneState(state);
  const win = next.windows[windowId];
  if (
    !win.workspaceId ||
    !next.workspaces.some((workspace) => workspace.id === win.workspaceId)
  ) {
    win.workspaceId = next.activeWorkspaceId;
  }
  win.open = true;
  ensureWindowInShelf(next, win);
  next.activeWorkspaceId = win.workspaceId;
  if (next.maximizedWindowId && next.maximizedWindowId !== windowId) {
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

export function launchApp(state, appId) {
  if (!APPS[appId]) return state;
  const win = Object.values(state.windows).find((candidate) => candidate.appId === appId);
  if (!win) return state;
  return win.open ? focusWindow(state, win.id) : openWindow(state, win.id);
}

export function closeWindow(state, windowId) {
  if (!state.windows[windowId]) return state;
  const next = cloneState(state);
  const win = next.windows[windowId];
  win.open = false;
  win.workspaceId = null;
  detachItem(next, { type: "window", id: windowId });
  if (next.maximizedWindowId === windowId) next.maximizedWindowId = null;
  if (next.focusedWindowId === windowId) next.focusedWindowId = null;
  return cleanupState(next);
}

export function minimizeWindow(state, windowId) {
  if (!state.windows[windowId]) return state;
  const next = cloneState(state);
  const win = next.windows[windowId];
  win.open = false;
  if (next.maximizedWindowId === windowId) next.maximizedWindowId = null;
  ensureWindowInShelf(next, win);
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

export function createDynamicWorkspace(state, name = null) {
  const next = cloneState(state);
  const number = next.nextWorkspaceNumber;
  next.nextWorkspaceNumber += 1;
  const workspace = {
    id: `ws-${number}`,
    name: name || `Workspace ${number}`,
    dynamic: true,
  };
  next.workspaces.push(workspace);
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

export function moveItemToNewWorkspace(state, item, side = null) {
  if (!item || !itemOf(state, item)) return state;
  const source = findGroupByItem(state, item);
  const chosenSide = side || source?.side || "right";
  let next = createDynamicWorkspace(state);
  const workspace = next.workspaces[next.workspaces.length - 1];
  next = cloneState(next);
  detachItem(next, item);
  createGroup(next, workspace.id, chosenSide, [item]);
  next.activeWorkspaceId = workspace.id;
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

export function getWidgetWindowId(state, group) {
  if (!group || !Array.isArray(group.items)) return null;
  const windowItems = group.items
    .filter((item) => item.type === "window")
    .map((item) => state.windows[item.id])
    .filter(Boolean);
  if (windowItems.length !== 1) return null;
  const win = windowItems[0];
  return APPS[win.appId]?.widget ? win.id : null;
}

export function getOccludedWindowIds(state) {
  if (state.showDesktop) return [];
  const visible = Object.values(state.windows)
    .filter((win) => win.open && win.workspaceId === state.activeWorkspaceId)
    .sort((a, b) => (Number(b.z) || 0) - (Number(a.z) || 0));

  const occluded = [];
  for (let index = 0; index < visible.length; index += 1) {
    const win = visible[index];
    if (win.id === state.focusedWindowId) continue;
    if (state.maximizedWindowId && win.id !== state.maximizedWindowId) {
      occluded.push(win.id);
      continue;
    }
    const area = Math.max(1, (Number(win.width) || 0) * (Number(win.height) || 0));
    const hiddenByOverlap = visible.slice(0, index).some((top) => {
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
    group = createGroup(next, workspaceId, side, []);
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
      source: "Dropped",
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
    const score = scoreText(app.name, `${app.id} ${app.menu?.join(" ") || ""}`);
    if (score > 0) {
      add(
        {
          id: `app:${app.id}`,
          type: "app",
          targetId: app.id,
          title: app.name,
          subtitle: "Application",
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
    const score = scoreText(win.title, `${app?.name || ""} ${win.content || ""}`);
    if (score > 0) {
      const status = win.open
        ? "Open"
        : Object.values(state.groups).some((group) =>
            group.items.some((item) => item.type === "window" && item.id === win.id),
          )
          ? "On shelf"
          : "Closed";
      const workspace = state.workspaces.find(
        (entry) => entry.id === win.workspaceId,
      );
      add(
        {
          id: `window:${win.id}`,
          type: "window",
          targetId: win.id,
          title: win.title,
          subtitle: `${status}${workspace ? ` · ${workspace.name}` : ""}`,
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
      clipboard.title,
      `${clipboard.preview} ${clipboard.detail} ${clipboard.kind} ${clipboard.source}`,
    );
    if (score > 0) {
      add(
        {
          id: `clipboard:${clipboard.id}`,
          type: "clipboard",
          targetId: clipboard.id,
          title: clipboard.title,
          subtitle: `Clipboard · ${clipboard.source}`,
          icon: "clipboard",
          color: clipboard.color,
          action: { type: "clipboard", clipboardId: clipboard.id },
        },
        score,
      );
    }
  }

  for (const workspace of state.workspaces) {
    const score = scoreText(workspace.name, workspace.id);
    if (score > 0) {
      add(
        {
          id: `workspace:${workspace.id}`,
          type: "workspace",
          targetId: workspace.id,
          title: workspace.name,
          subtitle: `${getWorkspaceGroupCount(state, workspace.id)} groups${workspace.dynamic ? " · Dynamic" : ""}`,
          icon: "grid",
          color: "#8fb8ff",
          action: { type: "workspace", workspaceId: workspace.id },
        },
        score,
      );
    }
  }

  const actions = [
    {
      id: "action:desktop",
      title: state.showDesktop ? "Restore windows" : "Show desktop",
      subtitle: "Desktop action",
      icon: "desktop",
      color: "#9aa4b2",
      action: { type: "desktop" },
    },
    {
      id: "action:clipboard-view",
      title: state.clipboardViewOpen ? "Close clipboard view" : "Open clipboard view",
      subtitle: "Desktop action",
      icon: "clipboard",
      color: "#ffd166",
      action: { type: "clipboard-view" },
    },
    {
      id: "action:new-workspace",
      title: "New workspace",
      subtitle: "Desktop action",
      icon: "plus",
      color: "#8fb8ff",
      action: { type: "new-workspace" },
    },
    {
      id: "action:reset",
      title: "Reset mockup",
      subtitle: "Desktop action",
      icon: "shuffle",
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

  add(
    {
      id: `ai:${query}`,
      type: "ai",
      targetId: query,
      title: "Ask mock AI",
      subtitle: `“${rawQuery.trim()}”`,
      icon: "sparkle",
      color: "#c4b5fd",
      action: { type: "ai", prompt: rawQuery.trim() },
    },
    1,
  );

  const typeRank = {
    app: 0,
    window: 1,
    clipboard: 2,
    workspace: 3,
    action: 4,
    ai: 5,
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

export function deserializeState(raw) {
  if (typeof raw !== "string" || !raw.trim()) return createInitialState();
  try {
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed)) return createInitialState();
    if (!APP_MENU_MODES.includes(parsed.appMenuMode)) {
      parsed.appMenuMode = "dropdown";
    }
    if (!Number.isFinite(parsed.nextClipboardNumber) || parsed.nextClipboardNumber < 1) {
      parsed.nextClipboardNumber = 1;
    }
    return parsed;
  } catch {
    return createInitialState();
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
