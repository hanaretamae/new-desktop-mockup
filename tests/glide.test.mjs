import test from "node:test";
import assert from "node:assert/strict";

import { itemKey, placeIn } from "../src/glide.js";

test("an item keeps its key when it is drawn again", () => {
  assert.equal(itemKey({ dataset: { language: "ja" } }, 1), itemKey({ dataset: { language: "ja" } }, 4));
  assert.notEqual(itemKey({ dataset: { language: "ja" } }, 1), itemKey({ dataset: { language: "en" } }, 1));
  assert.equal(itemKey({ dataset: {} }, 2), "2");
});

test("the place in a scaled and scrolled container", () => {
  const box = { left: 60, top: 40, width: 20, height: 10 };
  const container = { left: 10, top: 20, width: 100, height: 100 };
  assert.deepEqual(placeIn(box, container, { width: 200, scrollTop: 30 }), { left: 100, top: 70, width: 40, height: 20 });
});
