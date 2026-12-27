import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { amountAt, isFrozen, isMoving, motionOn, movingWallpapers } from "../src/wallpaper/wallpaper-motion.js";
import { WALLPAPERS } from "../src/data.js";
import { wallpaperPlace } from "../src/session/session.js";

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

test("behind sign-in and lock screen only a wallpaper that has a movement and can be seen moves", () => {
  const still = WALLPAPERS.filter(({ moves }) => !moves).map(({ id }) => id);
  assert.ok(still.length);
  for (const stage of ["login", "welcome", "lock"]) {
    for (const id of movingWallpapers) assert.equal(motionOn(stage, id), 1);
    for (const id of still) assert.equal(motionOn(stage, id), 0, id);
    assert.equal(motionOn(stage, "bloom", { covered: true }), 0, "a screen with a ground of its own hides it");
  }
  assert.equal(motionOn("desktop", "bloom"), 0);
  assert.equal(motionOn("lock", "bloom", { onScreen: false }), 0, "each screen can be asked to rest");
  assert.equal(motionOn("desktop", "bloom", { onDesktop: true, onScreen: false }), 1, "which leaves the desktop alone");
  assert.equal(motionOn("desktop", "bloom", { onDesktop: true }), 1);
  const source = readFileSync(new URL("../src/wallpaper/wallpaper-motion.js", import.meta.url), "utf8");
  assert.match(source, /if \(id !== moved\) \{\s*moved = id;\s*amount = 0;/, "the desktop does not take over the movement of another wallpaper");
});

test("while the system starts and ends the wallpaper stays as it was, without settling", () => {
  assert.deepEqual(["boot", "shutdown", "restart", "off"].map(isFrozen), [true, true, true, true]);
  assert.deepEqual(["login", "welcome", "lock", "logout", "desktop"].map(isFrozen), [false, false, false, false, false]);
});

test("each stage shows the wallpaper of its place, the ways out that of where they began", () => {
  assert.deepEqual(["boot", "login", "welcome", "desktop", "lock", "logout"].map((stage) => wallpaperPlace(stage, "desktop")), ["login", "login", "login", "desktop", "lock", "login"]);
  for (const place of ["desktop", "login", "lock"]) assert.equal(wallpaperPlace("shutdown", place), place);
});

test("the wallpaper goes on moving in the overview, in step with its copies there", () => {
  const source = readFileSync(new URL("../src/wallpaper/wallpaper-motion.js", import.meta.url), "utf8");
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(source + main, /\bheld: \(\)|\bheld\(\)/, "nothing stops its time");
  assert.match(source, /followCover\(drawn && !done\);\s*leadCopies\(\);/, "drawn in the same frame");
  assert.match(main.slice(main.indexOf("function createOverviewScene"), main.indexOf("function overviewWindowElement")), /wallpaperMotion\?\.follow\(wallpaper\)/);
});
