import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";
import { readFileSync } from "node:fs";

import { BAR_SIZES, barProperties, defaultBars, normalizeBars } from "../src/desktop/bars.js";
import { FILM_STEP, nextPicture, shownPictures, SCENERY_STEPS, scenerySize, pictureAddress, windowMaterial } from "../src/wallpaper/scenery.js";
import { heldSwitchKey, nextIndex } from "../src/desktop/switcher.js";

test("sizes of the bars are kept in their range", () => {
  assert.deepEqual(normalizeBars(undefined), defaultBars());
  assert.deepEqual(normalizeBars({ statusbar: 5, dock: 900, shelf: "wide" }), { statusbar: BAR_SIZES.statusbar.min, dock: BAR_SIZES.dock.max, shelf: 246 });
});

test("the first sizes are those of the stylesheet", () => {
  const css = allStyles();
  for (const [name, value] of Object.entries(barProperties(defaultBars()))) {
    const [, written] = css.match(new RegExp(`${name}: ([^;]+);`));
    assert.equal(parseFloat(written), parseFloat(value), name);
  }
});

test("Scenery Glass is blurred like the glass, in pictures smaller the more they are", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const filter = html.match(/<filter id="transition-glass"[\s\S]*?<\/filter>/)[0];
  const blurs = [...filter.matchAll(/in="(?:SourceGraphic|filled)" stdDeviation="(\d+)"/g)].map(([, blur]) => Number(blur));
  assert.deepEqual(SCENERY_STEPS.slice(1).map(({ blur }) => blur), blurs);
  assert.deepEqual(scenerySize(SCENERY_STEPS[2], 1600, 1000), { width: 256, height: 160, blur: 2.72 });
  assert.equal(pictureAddress('url("blob:http://x/1")'), "blob:http://x/1");
  assert.equal(pictureAddress("none"), null);
  assert.equal(windowMaterial("scenery"), "scenery");
  assert.equal(windowMaterial("light"), "light");
  assert.equal(windowMaterial("basic"), "basic");
  assert.equal(windowMaterial("wood"), "glass");
  const css = allStyles();
  assert.match(css, /\[data-window-material="light"\][^{]*> \.window-glass \{\s*backdrop-filter: blur\(16px\) saturate/, "Light Glass has one blur and no filter");
  assert.match(css, /\[data-window-material="basic"\][^{]*> \.window-glass \{\s*background: rgb\(var\(--lg-tint\) \/ 0\.\d+\);\s*backdrop-filter: none/, "Basic blurs nothing");
  assert.match(css, /#app\[data-window-material="light"\] \{\s*--glass-lens: blur\(16px\);\s*--glass-lens-small: blur\(16px\);/, "menus and popups are of Light Glass too");
  assert.match(css, /\[data-window-material="basic"\] \*::after \{\s*backdrop-filter: none !important/, "and in Basic nothing has a blur");
});

test("the switcher goes round, with Alt+Tab, Alt+Q or Ctrl+`", () => {
  const key = (code, held) => heldSwitchKey({ altKey: false, ctrlKey: false, metaKey: false, ...held, code });
  assert.equal(key("Tab", { altKey: true }), "Alt");
  assert.equal(key("KeyQ", { altKey: true }), "Alt");
  assert.equal(key("Backquote", { ctrlKey: true }), "Control");
  assert.equal(key("Tab", { ctrlKey: true }), null, "tabs of the browser");
  assert.equal(key("", { altKey: true, key: "q" }), "Alt", "passed on by an input method");
  assert.equal(key("KeyX", { altKey: true, key: "q" }), null);
  assert.equal(key("Tab", { altKey: true, metaKey: true }), null);
  assert.equal(key("Tab"), null);
  assert.equal(nextIndex(2, 1, 3), 0);
  assert.equal(nextIndex(0, -1, 3), 2);
  assert.equal(nextIndex(0, 1, 0), -1);
});

test("the film for Scenery Glass is always ahead, but never far", () => {
  const times = [];
  for (let time = 5; time < 8; time += 1 / 30) {
    const next = nextPicture(times.at(-1), time);
    if (next !== null) times.push(next);
    if (time > 5.1) assert.ok(times.at(-1) > time && times.at(-1) <= time + 3 * FILM_STEP);
    const { from, to, mix } = shownPictures(times, time);
    assert.ok(mix >= 0 && mix < 1 && to - from <= 1);
    if (time > 5.1) assert.ok(Math.abs(times[from] + (times[to] - times[from]) * mix - time) < 1e-9);
  }
  assert.ok(times.length <= 3 / FILM_STEP + 4, "one picture for each step");
  assert.deepEqual(shownPictures([1, 2], 9), { from: 1, to: 1, mix: 0 }, "too late, the last one stays");
});
