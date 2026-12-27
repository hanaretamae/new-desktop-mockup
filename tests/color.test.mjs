import test from "node:test";
import assert from "node:assert/strict";

import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT,
  accentForTheme,
  normalizeAccent,
  parseColor,
  pickWallpaperAccent,
  relativeLuminance,
  rgbToHsl,
} from "../src/design/color.js";

test("parses hex and rgb colours", () => {
  assert.deepEqual(parseColor("#1f7ae0"), { r: 31, g: 122, b: 224, a: 1 });
  assert.deepEqual(parseColor("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor("rgba(10, 20, 30, 0.5)"), { r: 10, g: 20, b: 30, a: 0.5 });
  assert.equal(parseColor("blue"), null);
});

test("wallpaper accent comes from the most colourful wallpaper colour", () => {
  const accent = pickWallpaperAccent(["#ffffff", "#ffffff", "#0d2556", "rgb(236, 72, 200)", "#9db2e0", "#808080"]);
  const hue = rgbToHsl(parseColor(accent)).h;
  assert.ok(hue > 280 && hue < 320, `pink-violet hue expected, got ${hue}`);
  assert.equal(pickWallpaperAccent(["#ffffff", "#000000", "#777777"]), null, "greys give no accent");
});

test("accents adapt their lightness to the theme", () => {
  const light = rgbToHsl(parseColor(accentForTheme("#8fc7ff", "light")));
  const dark = rgbToHsl(parseColor(accentForTheme("#1f7ae0", "dark")));
  assert.ok(light.l <= 0.53, "readable on light glass");
  assert.ok(dark.l >= 0.67, "readable on dark glass");
  assert.ok(relativeLuminance(parseColor(accentForTheme("#0ae8f5", "light"))) <= 0.21, "bright cyan darkens on light glass");
  assert.ok(relativeLuminance(parseColor(accentForTheme("#1f3fa0", "dark"))) >= 0.37, "deep blue lightens on dark glass");
  assert.equal(accentForTheme("nope", "light"), null);
});

test("accent settings are normalized", () => {
  assert.deepEqual(normalizeAccent(null), DEFAULT_ACCENT);
  assert.deepEqual(normalizeAccent({ mode: "custom", value: "#ABCDEF" }), { mode: "custom", value: "#abcdef" });
  assert.deepEqual(normalizeAccent({ mode: "preset", value: "#123456" }), { mode: "preset", value: ACCENT_PRESETS[0].color });
  assert.deepEqual(normalizeAccent({ mode: "bogus" }).mode, "wallpaper");
});
