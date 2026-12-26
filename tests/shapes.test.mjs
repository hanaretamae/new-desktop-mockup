// The outlines of the design Pebble, and what is made of them
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { POINTS, SHAPES, WAITING_SHAPES, outline, shapePath, shapePolygon, waitingSteps } from "../src/shapes.js";

const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

test("every shape fits its circle, reaches it, and can become any other", () => {
  for (const name of SHAPES) {
    const far = outline(name).map(([x, y]) => Math.hypot(x, y));
    assert.equal(far.length, POINTS, name);
    assert.ok(Math.abs(Math.max(...far) - 1) < 1e-9 && Math.min(...far) > 0.5, name);
    assert.equal(shapePolygon(name).split(",").length, POINTS, name);
    assert.doesNotMatch(shapePath(name, 12, 12, 10, 30), /NaN|undefined/, name);
  }
  assert.equal(new Set(SHAPES.map(shapePolygon)).size, SHAPES.length);
});

test("what waits goes through the shapes in the order of the module and ends where it began", () => {
  assert.ok(WAITING_SHAPES.length === 7 && WAITING_SHAPES.every((name) => SHAPES.includes(name)));
  assert.ok(css.includes(`@keyframes shape-wait {\n${waitingSteps()}\n}`), "make the keyframes again with waitingSteps()");
  assert.match(readFileSync(new URL("../src/visual-sets/pebble.css", import.meta.url), "utf8"), /\.wait-ring:not\(\.is-round\)::after \{[^}]*animation: shape-wait/);
});

test("the springs of Pebble are those of the module for springs", async () => {
  const { springEasing } = await import("../src/motion.js");
  const pebble = readFileSync(new URL("../src/visual-sets/pebble.css", import.meta.url), "utf8");
  for (const [name, stiffness, dampingFraction] of [["press", 800, 0.6], ["spring", 380, 0.8], ["apple", 200, 0.8]]) {
    const made = springEasing({ response: (2 * Math.PI) / Math.sqrt(stiffness), dampingFraction });
    const own = pebble.match(new RegExp(`--ease-${name}: linear\\(([^)]+)\\)`))[1].split(", ").map(Number);
    const most = Math.max(...own);
    const wanted = Math.max(...String(made.easing ?? made).match(/[\d.]+/g).map(Number));
    assert.ok(own[0] === 0 && own.at(-1) === 1 && Math.abs(most - wanted) < 0.02, `${name}: ${most} ${wanted}`);
  }
});

test("behind every sign of Pebble is the same circle, and nothing in the switcher grows over its ends", async () => {
  const { PEBBLE_ICONS } = await import("../src/icon-sets/pebble.js");
  for (const [name, art] of Object.entries(PEBBLE_ICONS.apps)) assert.match(art(), /^<circle cx="12" cy="12" r="10\.9"/, name);
  assert.equal(PEBBLE_ICONS.tile.round, "50%");
  const { appIconArtwork } = await import("../src/icons.js");
  assert.match(appIconArtwork("mail", "window", PEBBLE_ICONS), /app-glyph-mail is-whole"/, "it fills the tile");
  assert.doesNotMatch(appIconArtwork("blokk", "window", PEBBLE_ICONS), /is-whole/, "those of others lie on it");
  const pebble = readFileSync(new URL("../src/visual-sets/pebble.css", import.meta.url), "utf8");
  const arrows = [...pebble.matchAll(/\.shelf-ws-arrow\.shelf-ws-arrow \{([^}]+)\}/g)].map(([, body]) => body);
  assert.equal(arrows.length, 2);
  for (const body of arrows) assert.match(body, /transform: none !important;[^}]*width: 28px;\s*height: 28px;/);
});

test("the icons of Pebble are cut off by their round window, and every folder of the home has a hue", async () => {
  const { PEBBLE_ICONS } = await import("../src/icon-sets/pebble.js");
  const grounds = Object.entries(PEBBLE_ICONS.apps).map(([name, art]) => {
    const drawn = art("one");
    assert.match(drawn, /<clipPath id="one-window"><circle[^>]*r="10\.9"[^>]*\/><\/clipPath><g clip-path="url\(#one-window\)">/, name);
    assert.doesNotMatch(drawn, /gradient|filter|NaN|undefined/i, name);
    return drawn.match(/fill="([^"]+)"/)[1];
  });
  assert.ok(new Set(grounds).size >= 13, `${new Set(grounds).size} grounds`);
  const folders = Object.entries(PEBBLE_ICONS.files).filter(([name]) => /Folder$/.test(name) && name !== "emptyFolder");
  assert.equal(folders.length, 9);
  assert.equal(new Set(folders.map(([, art]) => art("x").match(/y="9\.4"[^>]*fill="([^"]+)"/)[1])).size, 9);
  for (const [name, art] of Object.entries(PEBBLE_ICONS.files)) assert.doesNotMatch(art("x", { label: "TXT" }), /gradient|NaN|undefined/, name);
});

test("the status bar of Pebble is clear, and black with white ink over a maximized window", async () => {
  const { useVisualSet, hasBlackBar } = await import("../src/visual-sets.js");
  const css = readFileSync(new URL("../src/visual-sets/pebble.css", import.meta.url), "utf8");
  assert.match(css, /"pebble"\] \.statusbar \{\s*background: transparent !important;/);
  assert.match(css, /"pebble"\]\.has-maximized \.statusbar\.statusbar \{\s*background: #000000 !important;/);
  assert.doesNotMatch(css, /:not\(\[data-theme="light"\], \[data-theme="system-dark"\]\) \.statusbar /, "the tones on it go by the ink");
  useVisualSet("pebble");
  assert.equal(hasBlackBar(), true);
  useVisualSet("aurora");
  assert.equal(hasBlackBar(), false);
  assert.match(readFileSync(new URL("../src/backdrop-ink.js", import.meta.url), "utf8"), /over && merged\(\)/);
  const bars = [...css.matchAll(/\.window(?:\.is-focused)?:not\([^)]*\) \.titlebar \{\s*background: ([^;]+);/g)].map(([, tone]) => tone.replace(" !important", ""));
  assert.equal(new Set(bars).size, 4, "in use or not, by day and at night");
  // The tone goes on over the frame of the window, so that no strip of the page is left around it.
  for (const tone of bars) assert.ok(css.includes(`0 0 0 var(--window-border) ${tone} !important;`), tone);
  assert.match(css, /\.titlebar:not\(\.button-board\) \{[^}]*border-radius: calc\(var\(--radius-window\) - var\(--window-border\)\)[^}]*clip-path: inset\(calc\(-1 \* var\(--window-border\)\)/);
});

test("what says which app of Pebble it is stands out from its ground", async () => {
  const { PEBBLE_ICONS } = await import("../src/icon-sets/pebble.js");
  const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4)).reduce((sum, part, index) => sum + part * [0.2126, 0.7152, 0.0722][index], 0);
  const contrast = (one, other) => { const [a, b] = [light(one), light(other)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
  // The part, and what it lies on
  const parts = {
    files: [["#564100", "#ffc72e"], ["#fff7ea", "#9a5a00"]], browser: [["#cbe6ff", "#0a4370"], ["#1c7fdf", "#cbe6ff"], ["#e54527", "#cbe6ff"]], code: [["#dfe0ff", "#2b3290"], ["#f5836a", "#2b3290"]],
    notes: [["#fff7ea", "#de6a00"], ["#6b3400", "#fff7ea"], ["#4d2500", "#de6a00"]], music: [["#4a0a2a", "#e83a7c"], ["#ffc72e", "#4a0a2a"], ["#fff7ea", "#e83a7c"]], terminal: [["#4f3f1f", "#e6d6b8"], ["#c43416", "#e6d6b8"]],
    messages: [["#c9f0b8", "#2f9440"], ["#0a3008", "#2f9440"]], mail: [["#fff7ea", "#e54527"], ["#7c2513", "#fff7ea"]], calendar: [["#fff7ea", "#0a9176"], ["#0a9176", "#fff7ea"], ["#e54527", "#fff7ea"]],
    photos: [["#e54527", "#f3daff"], ["#a95fdc", "#f3daff"], ["#58207c", "#f3daff"]], settings: [["#dfe0ff", "#6d70f2"], ["#171c5e", "#6d70f2"]], help: [["#fff7ea", "#1c7fdf"]], timer: [["#e54527", "#ffdad2"]],
    gallery: [["#f5836a", "#58207c"], ["#5aa9ec", "#58207c"], ["#ffc72e", "#58207c"], ["#6cbb58", "#58207c"]], monitor: [["#3fb797", "#004d3d"], ["#ffc72e", "#004d3d"]],
  };
  for (const [name, pairs] of Object.entries(parts)) {
    const drawn = PEBBLE_ICONS.apps[name]();
    for (const [part, below] of pairs) {
      assert.ok(drawn.includes(part) && drawn.includes(below), `${name} has ${part} and ${below}`);
      assert.ok(contrast(part, below) >= 3, `${name}: ${part} on ${below} is ${contrast(part, below).toFixed(2)}`);
    }
  }
});

test("all apps can be shown in one hue, where the set has that", async () => {
  const { ICON_SETS, appIconArtwork, hasOneHue, useIconSet, useOneHue } = await import("../src/icons.js");
  const { APPS } = await import("../src/data.js");
  const pebble = ICON_SETS.find(({ id }) => id === "pebble");
  assert.deepEqual(ICON_SETS.filter(hasOneHue).map(({ id }) => id), ["pebble"]);
  try {
    useOneHue(true);
    assert.match(appIconArtwork("mail"), /fill="url|fill="#/, "another set keeps its colours");
    useIconSet("pebble");
    for (const id of Object.keys(APPS)) {
      const drawn = appIconArtwork(id);
      assert.match(drawn, /is-whole.*var\(--icon-one-ground\).*var\(--icon-one-sign\)/, id);
      assert.doesNotMatch(drawn, /#[0-9a-f]{6}|NaN|undefined/i, id);
    }
    assert.match(appIconArtwork("mail", "window", pebble), /#e54527/, "a picture of the set has its colours");
    useOneHue(false);
    assert.match(appIconArtwork("mail"), /#e54527/);
  } finally {
    useOneHue(false);
    useIconSet("aurora");
  }
});

test("a window of Pebble has its shadow itself, as it cuts off what its parts cast", () => {
  const css = readFileSync(new URL("../src/visual-sets/pebble.css", import.meta.url), "utf8");
  const shadows = [...css.matchAll(/\.window(\.is-focused)?:not\(\.is-maximized\):not\([^{]*\) \{\s*box-shadow: ([^;]+) !important;/g)];
  assert.equal(shadows.length, 4, "at rest and in use, by day and at night");
  assert.equal(new Set(shadows.map(([, , shadow]) => shadow)).size, 4);
  for (const [, body] of css.matchAll(/\.window-glass \{([^}]*)\}/g)) assert.doesNotMatch(body, /box-shadow: var\(--cast/);
});
