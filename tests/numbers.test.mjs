import test from "node:test";
import assert from "node:assert/strict";

import { gradientStops, mixHex } from "../src/design/color.js";
import { clamp, smooth } from "../src/numbers.js";
import { strokesOf } from "../src/sound/sound-sets/strokes.js";
import { classes } from "../src/ui/text.js";

test("a value stays between its limits, from 0 to 1 unless others are given", () => {
  assert.deepEqual([-1, 0.4, 7].map((value) => clamp(value)), [0, 0.4, 1]);
  assert.equal(clamp(50, 220, 900), 220);
  assert.equal(clamp(50, 220, 100), 220, "the lower limit wins where there is no room");
});

test("a smooth way begins and ends at rest and does not leave its ends", () => {
  assert.deepEqual([-2, 0, 0.5, 1, 3].map(smooth), [0, 0, 0.5, 1, 1]);
  assert.ok(smooth(0.01) < 0.001 && smooth(0.99) > 0.999);
});

test("colours are mixed part by part, and stops say how dense they are", () => {
  assert.equal(mixHex("#000000", "#ffffff", 0), "#000000");
  assert.equal(mixHex("#001020", "#ff3040", 0.5), "#802030");
  assert.equal(gradientStops([[0, "#fff"], [1, "#000", 0.5]]), '<stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/>');
});

test("quick strokes fall twice as close as steady ones", () => {
  const { steady, quick } = strokesOf(0.3);
  assert.deepEqual(steady([0, 60, 1], [1, 64, 0.5, { far: 1 }]), [[0, 60, 1], [0.3, 64, 0.5, { far: 1 }]]);
  assert.deepEqual(quick([1, 60]), [[0.15, 60]]);
});

test("classes that do not apply are left out", () => {
  assert.equal(classes("button", false, undefined, "is-on", ""), "button is-on");
});
