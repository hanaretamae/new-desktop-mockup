import test from "node:test";
import assert from "node:assert/strict";

import { amountAt, isMoving } from "../src/wallpaper-motion.js";

test("the wallpaper moves behind sign-in and lock screen, and is still on the desktop", () => {
  assert.deepEqual(["login", "welcome", "lock", "desktop", "off", "boot"].map(isMoving), [true, true, true, false, false, false]);
});

test("it comes fully to rest, from wherever it was, without a jump", () => {
  assert.equal(amountAt(0.7, 0, 0, 1900), 0.7);
  assert.equal(amountAt(0.7, 0, 1900, 1900), 0);
  assert.equal(amountAt(0.7, 0, 5000, 1900), 0);
  const steps = Array.from({ length: 101 }, (_, index) => amountAt(1, 0, index, 100));
  steps.slice(1).forEach((value, index) => assert.ok(value <= steps[index] && steps[index] - value < 0.02));
});
