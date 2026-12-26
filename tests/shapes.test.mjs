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
