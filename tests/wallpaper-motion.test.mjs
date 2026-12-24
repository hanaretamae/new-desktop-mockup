import test from "node:test";
import assert from "node:assert/strict";

import { amountAt, isMoving, movingWallpapers } from "../src/wallpaper-motion.js";
import { WALLPAPERS } from "../src/data.js";
import { wallpaperPlace } from "../src/session.js";

test("the wallpaper moves behind sign-in and lock screen, and is still on the desktop", () => {
  assert.deepEqual(["login", "welcome", "lock", "desktop", "off", "boot"].map((stage) => isMoving(stage)), [true, true, true, false, false, false]);
});

test("it comes fully to rest, from wherever it was, without a jump", () => {
  assert.equal(amountAt(0.7, 0, 0, 1900), 0.7);
  assert.equal(amountAt(0.7, 0, 1900, 1900), 0);
  assert.equal(amountAt(0.7, 0, 5000, 1900), 0);
  const steps = Array.from({ length: 101 }, (_, index) => amountAt(1, 0, index, 100));
  steps.slice(1).forEach((value, index) => assert.ok(value <= steps[index] && steps[index] - value < 0.02));
});

test("the desktop moves only if it is asked to, and nothing else changes by that", () => {
  assert.equal(isMoving("desktop", true), true);
  assert.equal(isMoving("off", true), false);
  // The setting shows for exactly those that have a movement.
  assert.deepEqual(WALLPAPERS.filter(({ moves }) => moves).map(({ id }) => id).sort(), [...movingWallpapers].sort());
});

test("each stage shows the wallpaper of its place, the ways out that of where they began", () => {
  assert.deepEqual(["boot", "login", "welcome", "desktop", "lock", "logout"].map((stage) => wallpaperPlace(stage, "desktop")), ["login", "login", "login", "desktop", "lock", "login"]);
  for (const place of ["desktop", "login", "lock"]) assert.equal(wallpaperPlace("shutdown", place), place);
});
