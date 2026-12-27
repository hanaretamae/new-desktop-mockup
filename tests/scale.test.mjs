import test from "node:test";
import assert from "node:assert/strict";
import { allStyles, systemStyles } from "./stylesheet.mjs";
import { APP_ICON_SIZES, CORNERS, DISTANCES, ICON_SIZES, OWN_SIZES, OWN_TIMES, SHADOWS, SHADOW_INKS, TEXT_SIZES, TIMES, nearest } from "../src/design/scale.js";

const css = allStyles();
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => [selector.replace(/\/\*[\s\S]*?\*\//g, "").trim(), body])
  .filter(([selector]) => !OWN_SIZES.test(selector));

test("the stylesheet has the sizes of the scale", () => {
  for (const [name, size] of Object.entries(TEXT_SIZES)) assert.ok(css.includes(`--text-${name}: ${size}px;`), name);
  for (const [name, [size, line]] of Object.entries(ICON_SIZES)) assert.ok(css.includes(`--icon-${name}: ${size}px;\n  --line-${name}: ${line};`), name);
  for (const [name, size] of Object.entries(APP_ICON_SIZES)) assert.ok(css.includes(`--app-icon-${name}: ${size}px;`), name);
});

test("text and symbols of the system use no other sizes", () => {
  for (const [selector, body] of rules) {
    assert.doesNotMatch(body, /font-size: [\d.]+px/, selector);
    const size = /\.icon$/.test(selector) && body.match(/(?:^|\s)width: ([\d.]+)px/);
    // Two pictures are drawn with symbols and far larger.
    if (size) assert.ok(Number(size[1]) > 40, `${selector} ${size[1]}`);
  }
});

test("corners and times are those of the scale", () => {
  for (const [name, size] of Object.entries(CORNERS)) assert.ok(css.includes(`--round-${name}: ${size}px;`), name);
  for (const [name, time] of Object.entries(TIMES)) assert.ok(css.includes(`--time-${name}: ${time / 1000}s;`), name);
  for (const [selector, body] of rules) {
    if (/^(@|from|to|\d)/.test(selector)) continue;
    // A shape made of two radii per corner is a drawing.
    for (const [, value] of body.matchAll(/border-radius: ([^;/]*);/g)) assert.doesNotMatch(value.replace(/calc\(.*\)/, ""), /[1-9][\d.]*px/, selector);
    if (OWN_TIMES.test(selector)) continue;
    for (const [, value] of body.matchAll(/(?<![\w-])(?:transition|animation)(?:-duration)?:\s*([^;]*)(?:;|$)/g)) {
      for (const part of value.split(/,(?![^(]*\))/)) {
        const [time] = part.match(/(?<![\w(.-])[\d.]+m?s\b/) || ["0s"];
        assert.ok(/var\(--(time|light|screen)-/.test(part) || part.includes("var(--wait-time)") || time === "0s" || time === "0.01ms", `${selector}: ${part}`);
      }
    }
  }
});

test("what a set decides is not written into the styles of the system", () => {
  const plain = systemStyles().replace(/\/\*[\s\S]*?\*\//g, "");
  // Written per part, a set could not change it.
  for (const [what, pattern] of [["blur of small glass", /backdrop-filter: blur\((?:2|10)px\)/], ["round app icons", /border-radius: 27%/], ["the red of danger", /#(?:ff9d94|c0372b|ff5f6d|b83226|ffb4a6)\b/i], ["colours of events", /rgba\((?:255, 166, 120|110, 231, 183, 0\.26)/], ["opening", /translateY\(-6px\) scale\(0\.96\)/]]) {
    assert.deepEqual(plain.split("\n").filter((line) => pattern.test(line)), [], what);
  }
});

test("every step is a clear one, and small symbols have heavier lines", () => {
  const text = Object.values(TEXT_SIZES);
  for (const [index, size] of text.entries()) if (index) assert.ok(size > text[index - 1]);
  const drawn = Object.values(ICON_SIZES).map(([size, line]) => (size * line) / 24);
  assert.ok(Math.max(...drawn) - Math.min(...drawn) < 0.3, "all look about equally strong");
  assert.equal(nearest(text, 21), 22);
});

test("the four distances are clearly apart, and pages are set with them", () => {
  const sizes = Object.values(DISTANCES);
  for (const [index, size] of sizes.entries()) if (index) assert.ok(size >= sizes[index - 1] * 1.5);
  for (const [name, size] of Object.entries(DISTANCES)) assert.ok(css.includes(`--room-${name}: ${size}px;`), name);
  assert.match(css, /\.settings-pane > :not\(\.eyebrow, h2\) \{\s*margin-top: var\(--room-part\);/);
});

test("shadows are those of the five heights, higher ones farther away and softer", () => {
  const heights = Object.entries(SHADOWS);
  SHADOW_INKS.forEach((ink, theme) => {
    for (const [name, layers] of heights) assert.ok(css.includes(`--cast-${name}: ${layers.map(([y, blur, ...dark]) => `0 ${y}px ${blur}px rgb(${ink} / ${dark[theme]})`).join(", ")};`), name);
  });
  heights.slice(1).forEach(([name, layers], index) => assert.ok(layers.at(-1)[0] > heights[index][1].at(-1)[0] && layers.at(-1)[1] > heights[index][1].at(-1)[1], name));
  // Everything dark that falls down and is blurred is one of them. Apps of other
  // makers, drawings and small pictures of windows have their own.
  const own = /blokk|relay|tally|burger|slab|mini-|\.mini\b|is-maximizing/;
  for (const [, selector, body] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (own.test(selector)) continue;
    for (const [, value] of body.matchAll(/(?<![\w-])(?:box-shadow|filter|text-shadow|--(?!cast|shadow|button-main)[\w-]*shadow): ([^;]*)/g)) {
      for (const part of value.split(/,(?![^(]*\))/)) {
        if (/inset/.test(part)) continue;
        assert.doesNotMatch(part, /(?<![\d.])[1-9][\d.]*px [1-9][\d.]*px rgba?\((?:\d|[1-8]\d)[ ,]+(?:\d|[1-8]\d)[ ,]+(?:\d|[1-8]\d)[ ,]/, selector.trim());
      }
    }
  }
  assert.doesNotMatch(css, /\.dock-app-icon \{\s*filter/, "an app icon has the shadow of its tile only");
});
