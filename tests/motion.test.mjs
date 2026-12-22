import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_SPRING,
  createMotion,
  ghostOrientation,
  springCoefficients,
  stepSpring,
} from "../src/motion.js";

test("a spring settles exactly on its target", () => {
  const coefficients = springCoefficients(DEFAULT_SPRING);
  let value = 0;
  let velocity = 0;
  let resting = false;
  for (let frame = 0; frame < 240 && !resting; frame += 1) {
    ({ value, velocity, resting } = stepSpring(value, velocity, 100, 1 / 60, coefficients));
  }
  assert.equal(resting, true);
  assert.equal(value, 100);
  assert.equal(velocity, 0);
});

test("motion keeps velocity when the target changes mid-flight and set() jumps", () => {
  let time = 0;
  const frames = [];
  const applied = new Map();
  const motion = createMotion({
    apply: (key, values) => applied.set(key, values),
    read: () => ({ x: 0 }),
    now: () => time,
    schedule: (callback) => frames.push(callback),
    cancel: () => {},
  });
  const runFrame = () => {
    time += 1000 / 60;
    frames.shift()?.();
  };

  motion.to("w", { x: 100 });
  for (let i = 0; i < 6; i += 1) runFrame();
  const midway = applied.get("w").x;
  assert.ok(midway > 0 && midway < 100, `expected an in-between value, got ${midway}`);

  motion.to("w", { x: 200 });
  runFrame();
  assert.ok(applied.get("w").x > midway, "retargeting continues forward without a jump back");

  for (let i = 0; i < 240 && motion.isAnimating("w"); i += 1) runFrame();
  assert.equal(motion.isAnimating("w"), false);
  assert.equal(applied.get("w").x, 200);

  motion.set("w", { x: 5 });
  assert.equal(applied.get("w").x, 5);
  assert.equal(motion.isAnimating("w"), false);
});

test("a carried thumbnail turns gradually to face the middle of the screen", () => {
  const width = 1440;
  const height = 900;
  // Near each shelf it takes that shelf's full tilt.
  assert.equal(ghostOrientation(90, 450, width, height).dir, 1);
  assert.equal(ghostOrientation(1350, 450, width, height).dir, -1);
  // In the middle it faces the viewer.
  assert.equal(ghostOrientation(720, 450, width, height).dir, 0);
  assert.equal(ghostOrientation(720, 450, width, height).pitch, 0);
  // In between it turns continuously (no jump at the middle).
  const left = ghostOrientation(719, 450, width, height).dir;
  const right = ghostOrientation(721, 450, width, height).dir;
  assert.ok(left > 0 && left < 0.01);
  assert.ok(right < 0 && right > -0.01);
  const quarter = ghostOrientation(432, 450, width, height).dir;
  assert.ok(quarter > 0.4 && quarter < 0.6);
  // Height gives a pitch: up at the top, down at the bottom.
  assert.equal(ghostOrientation(720, 0, width, height).pitch, 1);
  assert.equal(ghostOrientation(720, 900, width, height).pitch, -1);
});

test("CSS easing tokens are the generated spring curves", async () => {
  const { readFile } = await import("node:fs/promises");
  const { CSS_SPRINGS, springEasing } = await import("../src/motion.js");
  const css = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  for (const [name, spring] of Object.entries(CSS_SPRINGS)) {
    const easing = springEasing(spring);
    assert.match(easing, /^linear\(0, .*, 1\)$/);
    assert.ok(css.includes(`--${name}: ${easing};`), `--${name} matches springEasing`);
  }
  const values = springEasing(CSS_SPRINGS["ease-apple"]).slice(7, -1).split(", ").map(Number);
  assert.ok(values.every((value, index) => index === 0 || value >= values[index - 1]), "critically damped curve never goes back");
  assert.ok(Math.max(...springEasing(CSS_SPRINGS["ease-spring"]).slice(7, -1).split(", ").map(Number)) > 1, "ease-spring overshoots");
});
