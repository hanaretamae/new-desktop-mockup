// Bitmap text: its filters, and what keeps smooth letters
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { dotFilters, opacityOf, opacityStep } from "../src/design/dot-text.js";

test("the opacity of a computed colour is read in every form", () => {
  const colors = { "rgb(1, 2, 3)": 1, "rgba(1, 2, 3, 0.4)": 0.4, "color(srgb 0.1 0.2 0.3 / 0.62)": 0.62, "color(srgb 0.1 0.2 0.3)": 1, "oklab(0.5 0.1 0.1 / 50%)": 0.5, transparent: 0, "rgba(0, 0, 0, 0)": 0 };
  for (const [color, opacity] of Object.entries(colors)) assert.equal(opacityOf(color), opacity, color);
  assert.deepEqual(["rgb(1, 2, 3)", "rgba(1, 2, 3, 0.6)", "rgba(1, 2, 3, 0.01)", "transparent"].map(opacityStep), [20, 12, 1, 0]);
});

test("faint letters are drawn as fully as others, and as faint as they were", () => {
  const filters = [...dotFilters().matchAll(/id="dot-text-(\d+)".*?tableValues="([^"]+)"/g)];
  assert.equal(filters.length, 20);
  for (const [, step, list] of filters) {
    const values = list.split(" ").map(Number);
    const opacity = step / 20;
    const after = (covered) => values[Math.min(values.length - 1, Math.floor(covered * opacity * values.length))];
    assert.equal(after(0), 0);
    assert.equal(after(0.2), 0, `edge at ${opacity}`);
    for (const covered of [0.65, 0.8, 1]) assert.equal(after(covered), opacity, `${covered} at ${opacity}`);
    assert.equal(new Set(values).size, 2);
  }
});

test("bitmap text is off by default and no change for the glide of the chips", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../assets/defaults/horness.kdl"), /bitmap-text #false/);
  assert.match(read("../src/ui/glide.js"), /const OWN = "[^"]*dot-text/);
});
