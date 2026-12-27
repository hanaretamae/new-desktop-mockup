import test from "node:test";
import assert from "node:assert/strict";

import { TILE_MIN_HEIGHT, TILE_MIN_WIDTH, TILE_STACK_MIN_HEIGHT, buildTiledLayout, computeColumnVerticals, computeColumnWidths, tilingPresetWidth } from "../src/desktop/tiling.js";

globalThis.window ??= { innerWidth: 1440, innerHeight: 900 };
const bounds = { left: 200, right: 1240, top: 50, bottom: 850, width: 1040, height: 800 };
const column = (id, ...windows) => ({ id, windows });

test("one column takes the whole width, more share it, and a width that was set is kept", () => {
  assert.deepEqual(computeColumnWidths([column("a", { id: 1 })], bounds, 8), [1040]);
  assert.deepEqual(computeColumnWidths([column("a", { id: 1 }), column("b", { id: 2, tileWidth: 700 })], bounds, 8), [516, 700]);
  assert.deepEqual(computeColumnWidths([column("a", { id: 1, tileWidth: 10 })], bounds, 8), [TILE_MIN_WIDTH]);
});

test("two halves and the gap between them fill the work area", () => {
  assert.equal(tilingPresetWidth(1 / 2, { gap: 8, bounds }) * 2 + 8, bounds.width);
  assert.equal(tilingPresetWidth(0.01, { gap: 8, bounds }), TILE_MIN_WIDTH);
});

test("windows in one column share its height, and the last takes what is left", () => {
  const places = computeColumnVerticals([{ tileHeight: 300 }, {}, {}], bounds, 10);
  assert.equal(places[0].height, 300);
  assert.equal(places.at(-1).top + places.at(-1).height, bounds.bottom);
  assert.ok(computeColumnVerticals([{ tileHeight: 5000 }, {}], bounds, 10).every(({ height }) => height >= TILE_STACK_MIN_HEIGHT));
});

test("a height that no longer fits ends above the launcher pill again", () => {
  assert.deepEqual(computeColumnVerticals([{ tileHeight: 3000 }], bounds, 8), [{ top: 50, height: 800 }]);
  assert.equal(computeColumnVerticals([{ tileHeight: 20 }], bounds, 8)[0].height, TILE_MIN_HEIGHT);
});

test("a strip that fits stands in the middle, a longer one can be scrolled", () => {
  const short = buildTiledLayout([column("a", { id: "x" })], [500], bounds, 8);
  assert.ok(short.fits && short.minScroll === short.maxScroll);
  assert.equal(short.minScroll, 200 + (1040 - 500) / 2);
  const long = buildTiledLayout([column("a", { id: "x" }), column("b", { id: "y" })], [800, 800], bounds, 8);
  assert.equal(long.stripWidth, 1608);
  assert.equal(long.positions.get("y").x, 808);
  assert.deepEqual([long.minScroll, long.maxScroll], [1240 - 1608, 200]);
});
