import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";

import { focusWindow, getOccludedWindowIds, getSwitcherGroups, getTiledWindows, getWindowZIndex, hasShelf, minimizeWindow, openWindow, setShelves, setWindowLayer, setWindowPinned, toggleMaximize } from "../src/state.js";
import { twoWindows } from "./two-windows.mjs";

const z = (state, id) => getWindowZIndex(state, state.windows[id], getTiledWindows(state).some((win) => win.id === id));

test("a window in front of all others keeps its tile, also above a maximized one", () => {
  const first = twoWindows();
  let state = setWindowLayer(first, "win-notes", "top");
  assert.equal(Boolean(state.windows["win-notes"].pinned), false, "not PiP");
  assert.deepEqual(getTiledWindows(state).map((win) => win.id), getTiledWindows(first).map((win) => win.id));
  assert.ok(z(state, "win-notes") > z(state, "win-browser"));
  state = toggleMaximize(state, "win-browser");
  assert.ok(z(state, "win-notes") > 36, "36 is the maximized one");
  state = focusWindow(state, "win-notes");
  assert.equal(state.maximizedWindowId, "win-browser", "nothing has to give way");
  assert.equal(focusWindow(twoWindows(), "win-notes").maximizedWindowId, null);
  assert.equal("layer" in setWindowLayer(state, "win-notes", null).windows["win-notes"], false);
});

test("being in front and being PiP do not touch each other", () => {
  let state = setWindowPinned(twoWindows(), "win-notes", true);
  state = setWindowPinned(setWindowLayer(state, "win-notes", "top"), "win-browser", true);
  assert.ok(z(state, "win-notes") > z(state, "win-browser"));
  assert.equal(setWindowLayer(state, "win-notes", null).windows["win-notes"].pinned, true);
  assert.equal(setWindowPinned(state, "win-notes", false).windows["win-notes"].layer, "top");
});

test("a window behind all others stays there with the focus", () => {
  let state = setWindowPinned(twoWindows(), "win-notes", true);
  state = focusWindow(setWindowLayer(state, "win-notes", "bottom"), "win-notes");
  assert.ok(z(state, "win-notes") < z(state, "win-browser"));
});

test("a window keeps its layer while it is on a shelf", () => {
  let state = minimizeWindow(setWindowLayer(twoWindows(), "win-notes", "top"), "win-notes");
  state = openWindow(state, "win-notes");
  assert.equal(state.windows["win-notes"].layer, "top");
  assert.equal(state.windows["win-notes"].pinned, false);
});

test("the stylesheet and the state agree on the maximized window", () => {
  const css = allStyles();
  assert.match(css, /\.window\.is-maximized \{[^}]*z-index: 36 !important/);
});

test("with one shelf all groups are on it, and return afterwards", () => {
  const first = twoWindows();
  const sides = (state) => Object.fromEntries(Object.values(state.groups).map((group) => [group.id, group.side]));
  const left = setShelves(first, "left");
  assert.ok(Object.values(left.groups).every((group) => group.side === "left"));
  const orders = Object.values(left.groups).filter((group) => group.workspaceId === "ws-1").map((group) => group.order);
  assert.equal(new Set(orders).size, orders.length);
  const minimized = minimizeWindow(left, "win-notes", { side: "right" });
  assert.ok(Object.values(minimized.groups).every((group) => group.side === "left"), "also what comes later");
  assert.deepEqual(sides(setShelves(left, "both")), sides(first));
  for (const last of ["both", "none"]) assert.deepEqual(sides(setShelves(setShelves(left, "right"), last)), sides(first), `by way of the other side, ${last}`);
  assert.deepEqual(["left", "right"].map((side) => hasShelf(setShelves(first, "none"), side)), [false, false]);
  assert.deepEqual(["left", "right"].map((side) => hasShelf(first, side)), [true, true]);
});

test("the switcher lists every window of the workspace by group, the one in use first", () => {
  const state = focusWindow(twoWindows(), "win-notes");
  const [open, ...stored] = getSwitcherGroups(state);
  assert.deepEqual([open.id, open.windows[0].id, open.windows[1].id], [null, "win-notes", "win-browser"]);
  const shelved = Object.values(state.groups).filter((group) => group.workspaceId === "ws-1").flatMap((group) => group.items.filter((item) => item.type === "window" && !state.windows[item.id].open).map((item) => `${group.id} ${item.id}`));
  assert.ok(shelved.length > 0);
  assert.deepEqual(stored.flatMap((group) => group.windows.map((win) => `${group.id} ${win.id}`)).sort(), shelved.sort());
  for (const { place, side } of stored) assert.ok(place >= 1 && ["left", "right"].includes(side));
});

test("the group used last comes first after the open windows", () => {
  let state = minimizeWindow(twoWindows(), "win-browser");
  state = minimizeWindow(focusWindow(state, "win-notes"), "win-notes");
  const groups = getSwitcherGroups(state);
  assert.ok(groups.every(({ id }) => id), "nothing is open");
  assert.ok(groups[0].windows.some((win) => win.id === "win-notes"));
});
