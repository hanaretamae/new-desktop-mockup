import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";
import test from "node:test";
import { readFileSync } from "node:fs";
import { inkAreas, inkOn } from "../src/wallpaper/backdrop-ink.js";
import { parseColor, relativeLuminance } from "../src/design/color.js";

const pixels = (...parts) => parts.flatMap(([color, count]) => {
  const { r, g, b } = parseColor(color);
  return Array.from({ length: count }, () => [r, g, b, 255]).flat();
});

test("white on dark ground, black on bright ground", () => {
  for (const color of ["#000000", "#101a33", "#1b2a55", "#7a1cff", "#a01020"]) assert.equal(inkOn(pixels([color, 9])), "light", color);
  for (const color of ["#ffffff", "#cfe8f7", "#ffe600", "#00d26a", "#ff7b00"]) assert.equal(inkOn(pixels([color, 9])), "dark", color);
});

test("the ink is the one with the higher contrast, on every grey", () => {
  const ink = relativeLuminance(parseColor("#131c2e"));
  for (let grey = 0; grey < 256; grey += 1) {
    const ground = relativeLuminance({ r: grey, g: grey, b: grey }) + 0.05;
    assert.equal(inkOn([grey, grey, grey, 255]), 1.05 / ground > ground / (ink + 0.05) ? "light" : "dark", String(grey));
  }
});

test("a few bright spots do not turn the ink", () => {
  assert.equal(inkOn(pixels(["#101a33", 90], ["#ffffff", 10])), "light");
  assert.equal(inkOn(pixels(["#e6f2fb", 90], ["#000000", 10])), "dark");
});

test("it looks where the things lie", () => {
  const { left, center, right, pill } = inkAreas(1500, 900, 42, { width: 100, height: 16 });
  assert.deepEqual([left.x, center.x, right.x, right.x + right.width], [0, 500, 1000, 1500]);
  assert.ok([left, center, right].every(({ y, height }) => y === 0 && height === 42));
  assert.deepEqual(pill, { x: 700, y: 884, width: 100, height: 16 });
});

test("both inks reach the zones of the bar and the pill, whatever the theme is", () => {
  const css = allStyles();
  for (const ink of ["light", "dark"]) assert.match(css, new RegExp(`#app#app \\.statusbar :is\\(\\[data-status-zone\\], \\.statusbar-show-desktop-edge\\)\\[data-ink="${ink}"\\]`));
  assert.match(css, /#app#app \[data-ink="dark"\] \.pill-grip \{/);
  assert.match(css, /#app#app \.shelf-workspace-switch\[data-ink\] :is\(\.shelf-ws-arrow, \.shelf-ws-current\) \{\s*color: var\(--pane-ink, var\(--switcher-ink, #131c2e\)\) !important/, "the arrows as well as the name");
  assert.match(css, /\.shelf-workspace-switch\[data-ink="light"\] :is\(\.shelf-ws-arrow, \.shelf-ws-current\) \{\s*color: var\(--pane-ink, var\(--switcher-ink, #ffffff\)\) !important/);
  assert.match(readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), /element\.dataset\.ink = inkOnWallpaper\(/);
  assert.doesNotMatch(css, /data-desktop-tone[^{},]*\.statusbar/, "the wallpaper is looked at, not its flag");
});
