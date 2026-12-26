import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";
import { readFileSync } from "node:fs";

const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const css = allStyles();

test("the player of Pulse stays when another list is chosen", () => {
  assert.match(main, /class="music-now on-aurora" data-stays="player"/);
  assert.match(main, /:scope > \[data-stays\]/);
});

test("the width of the window alone decides about its sidebar", () => {
  assert.match(css, /--sidebar-w: clamp\(168px, 32cqi, 224px\)/);
  assert.match(css, /@container window \(max-width: 520px\) \{\s*#app#app \.window:has\(> \.window-body > \.content > aside\)/);
  assert.doesNotMatch(css, /flex: 0 0 196px/);
});

test("on the way to another folder the bar with the path stays, only the list moves", () => {
  const refill = main.slice(main.indexOf("function refillFiles("), main.indexOf("// Shows what belongs to a sidebar entry."));
  assert.match(refill, /if \(part !== bar\) part\.remove\(\)/);
  assert.match(refill, /return parts\.filter\(\(part\) => part\.matches\("\.files-icons, \.files-list"\)\)/, "what is returned is what fades in");
});
