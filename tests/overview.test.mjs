import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";

import {
  OVERVIEW_CORNER,
  OVERVIEW_ZOOM,
  insertHintRect,
  overviewHit,
  overviewPitch,
  overviewTransform,
  screenCornerAt,
} from "../src/desktop/overview.js";

const view = { width: 1600, height: 900, index: 1, count: 3 };

test("zoom 1 shows exactly one workspace and zooming keeps it centred", () => {
  assert.deepEqual(overviewTransform({ ...view, zoom: 1 }), { x: 0, y: -overviewPitch(900), scale: 1 });
  const { x, y, scale } = overviewTransform({ ...view, zoom: OVERVIEW_ZOOM });
  assert.equal(x + 800 * scale, 800);
  assert.ok(Math.abs(y + (overviewPitch(900) + 450) * scale - 450) < 1e-6);
});

test("points map to a workspace and its own coordinates, also beside it", () => {
  const centre = overviewHit(view, 800, 450);
  assert.equal(centre.index, 1);
  assert.equal(centre.x, 800);
  assert.ok(Math.abs(centre.y - 450) < 1e-6);
  const beside = overviewHit(view, 100, 450);
  assert.equal(beside.index, 1);
  assert.equal(beside.x, -600);
  assert.equal(overviewHit(view, 800, 100).index, 0);
  assert.equal(overviewHit(view, 800, 800).index, 2);
});

test("the gaps between workspaces insert a new one there", () => {
  assert.deepEqual(overviewHit(view, 800, 202), { type: "between", index: 1 });
  assert.deepEqual(overviewHit(view, 800, 697), { type: "between", index: 2 });
  assert.equal(overviewHit({ ...view, index: 0 }, 800, 215), null, "but not above the first");
  assert.equal(overviewHit({ ...view, index: 0 }, 800, 230).type, "workspace");
  assert.equal(overviewHit({ ...view, index: 0 }, 800, 100), null, "above the first workspace");
  assert.equal(overviewHit({ ...view, index: 2 }, 800, 800), null, "below the last one");
});

test("all four screen corners lead back, the edges between them do not", () => {
  assert.equal(screenCornerAt(0, 0, 1600, 900), "top-left");
  assert.equal(screenCornerAt(1599, 0, 1600, 900), "top-right");
  assert.equal(screenCornerAt(0, 899, 1600, 900), "bottom-left");
  assert.equal(screenCornerAt(1599, 899, 1600, 900), "bottom-right");
  assert.equal(screenCornerAt(800, 0, 1600, 900), null);
  assert.equal(screenCornerAt(0, 450, 1600, 900), null);
  assert.equal(screenCornerAt(OVERVIEW_CORNER + 1, 0, 1600, 900), null);
});

test("the insert hint sits between columns and between stacked windows", () => {
  const layout = {
    gap: 10,
    bounds: { left: 100, top: 50, width: 800, height: 600 },
    columnRects: [{ x: 0, width: 300 }, { x: 310, width: 300 }],
    columns: [{ windows: [{ id: "a" }, { id: "b" }] }, { windows: [{ id: "c" }] }],
    positions: new Map([
      ["a", { y: 50, height: 295 }],
      ["b", { y: 355, height: 295 }],
      ["c", { y: 50, height: 600 }],
    ]),
  };
  const centre = (rect) => rect.x + rect.width / 2;
  assert.equal(centre(insertHintRect(layout, { type: "column", columnIndex: 0 }, 100)), 95);
  assert.equal(centre(insertHintRect(layout, { type: "column", columnIndex: 1 }, 100)), 405);
  assert.equal(centre(insertHintRect(layout, { type: "column", columnIndex: 2 }, 100)), 715);
  const stacked = insertHintRect(layout, { type: "stack", columnIndex: 0, position: 1 }, 100);
  assert.equal(stacked.y + stacked.height / 2, 350);
  assert.equal(insertHintRect({ ...layout, columnRects: [] }, { type: "column", columnIndex: 0 }, 0), null);
});

test("the stylesheet uses the same zoom for the carried window", () => {
  const css = allStyles();
  assert.match(css, new RegExp(`--overview-zoom: ${OVERVIEW_ZOOM};`));
});
