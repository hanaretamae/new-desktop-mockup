import test from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_SPRING, createMotion, springCoefficients, stepSpring } from "../src/motion.js";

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
