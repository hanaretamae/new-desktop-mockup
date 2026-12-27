import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { LONG_MS, MENU_BUTTONS, PICK_GROUPS, beside, edgeSpeed, nearest, pickedOption } from "../src/ui/hold-pick.js";

const row = [0, 50, 100].map((left) => ({ left, top: 0, right: left + 40, bottom: 20 }));

test("a gap belongs to the option beside it, but not what is farther away", () => {
  assert.equal(nearest(row, 47, 10, 6), 1);
  assert.equal(nearest(row, 60, 40, 6), -1);
  assert.equal(nearest(row, 500, -90, 6), -1);
});

test("the option nearest to a point is found", () => {
  assert.equal(nearest(row, 60, 10), 1);
  assert.equal(nearest(row, 47, 10), 1, "in a gap");
  assert.equal(nearest(row, 500, -90), 2);
  assert.equal(nearest([], 1, 1), -1);
  assert.equal(nearest([{ left: 0, top: 0, right: 0, bottom: 0 }], 1, 1), -1, "hidden ones do not count");
});

test("nothing is picked along the way where a click opens something", () => {
  const containers = PICK_GROUPS.map(([container]) => container).join();
  assert.doesNotMatch(containers, /palette-results|files-icons/);
  for (const name of ["menu-mode-segment", "sidebar-list", "music-tracks"]) assert.ok(containers.includes(name), name);
});

test("the buttons that open a menu when held are still there", () => {
  const source = ["main", "apps/gallery", "ui/components"].map((name) => readFileSync(new URL(`../src/${name}.js`, import.meta.url), "utf8")).join("");
  for (const name of MENU_BUTTONS.match(/[a-z]+(?:-[a-z]+)+/g)) assert.ok(source.includes(name), name);
});

test("across a heading the nearer option is held, but none outside the list", () => {
  const list = [0, 40, 130, 170].map((top) => ({ left: 0, top, right: 120, bottom: top + 36, width: 120, height: 36 }));
  assert.deepEqual([78, 100, 104, 128].map((y) => beside(list, 60, y)), [1, 1, 2, 2]);
  assert.deepEqual([beside(list, 60, 230), beside(list, 160, 100), beside(list, 60, 210)], [-1, -1, 3]);
  // The empty end of a grid belongs to nobody.
  const grid = [[0, 0], [50, 0], [0, 30]].map(([left, top]) => ({ left, top, right: left + 40, bottom: top + 20, width: 40, height: 20 }));
  assert.equal(beside(grid, 70, 45), -1);
});

test("a list scrolls at its ends, faster the closer the pointer is", () => {
  assert.equal(edgeSpeed(200, 0, 400), 0);
  assert.equal(edgeSpeed(360, 0, 400), 0, "not before the end");
  assert.ok(edgeSpeed(375, 0, 400) > 0 && edgeSpeed(395, 0, 400) > 2 * edgeSpeed(375, 0, 400));
  assert.equal(edgeSpeed(500, 0, 400), edgeSpeed(400, 0, 400), "beyond it no faster than at it");
  assert.equal(edgeSpeed(5, 0, 400), -edgeSpeed(395, 0, 400), "back at the top");
  assert.equal(edgeSpeed(30, 0, 60), 0, "a short list has a calm middle");
});

test("an option that is only held for long is not chosen", () => {
  assert.equal(pickedOption({ start: 2, left: false, at: 2, time: LONG_MS }), -1);
  assert.equal(pickedOption({ start: 2, left: false, at: 2, time: LONG_MS - 1 }), 2, "a slow click is a click");
  assert.equal(pickedOption({ start: 2, left: true, at: 4, time: 3000 }), 4, "dragged to another one");
  assert.equal(pickedOption({ start: 2, left: true, at: 2, time: 3000 }), 2, "and back again");
  assert.equal(pickedOption({ start: 2, left: true, at: -1, time: 3000 }), -1, "let go elsewhere");
});
