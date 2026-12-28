import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { allStyles } from "./stylesheet.mjs";

import {
  DEFAULT_SPRING,
  WINDOW_SPRING,
  createMotion,
  placeBetween,
  ghostOrientation,
  springCoefficients,
  stepSpring,
} from "../src/ui/motion.js";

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
  const { CSS_SPRINGS, springEasing } = await import("../src/ui/motion.js");
  const css = allStyles();
  for (const [name, spring] of Object.entries(CSS_SPRINGS)) {
    const easing = springEasing(spring);
    assert.match(easing, /^linear\(0, .*, 1\)$/);
    assert.ok(css.includes(`--${name}: ${easing};`), `--${name} matches springEasing`);
  }
  const values = springEasing(CSS_SPRINGS["ease-apple"]).slice(7, -1).split(", ").map(Number);
  assert.ok(values.every((value, index) => index === 0 || value >= values[index - 1]), "critically damped curve never goes back");
  assert.ok(Math.max(...springEasing(CSS_SPRINGS["ease-spring"]).slice(7, -1).split(", ").map(Number)) > 1, "ease-spring overshoots");
});

test("scripts move at the pace of the styles", async () => {
  const { curve, forgetPace, milliseconds, pace } = await import("../src/ui/pace.js");
  const { CSS_SPRINGS, springEasing } = await import("../src/ui/motion.js");
  const { TIMES } = await import("../src/design/scale.js");
  assert.deepEqual([milliseconds("0.34s"), milliseconds("120ms")], [340, 120]);
  // Without a page the values are those of the first set.
  assert.equal(pace("move"), TIMES.move);
  assert.equal(curve("apple"), springEasing(CSS_SPRINGS["ease-apple"]));
  const values = { "--time-move": "0.6s", "--ease-apple": "ease-in" };
  globalThis.document = { documentElement: {} };
  globalThis.getComputedStyle = () => ({ getPropertyValue: (name) => values[name] ?? "" });
  try {
    assert.deepEqual([pace("move"), curve("apple"), pace("long")], [600, "ease-in", TIMES.long]);
    values["--time-move"] = "0.1s";
    assert.equal(pace("move"), 600, "kept until the set changes");
    forgetPace();
    assert.equal(pace("move"), 100);
  } finally {
    delete globalThis.document;
    delete globalThis.getComputedStyle;
    forgetPace();
  }
});

test("the desktop does not fade in as a group, which would leave its glass without a backdrop", async () => {
  const styles = await allStyles();
  assert.match(styles, /#app\.is-uncovering\[data-session="desktop"\] > :is\(\.desktop-canvas, \.statusbar, \.launcher-zone\) \{\s*transition: none;/);
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /if \(entering && previous !== null\) wallpaperMotion\.uncover\(\);/);
});

test("without transparency neither the power menu nor a swiped notification is see-through", async () => {
  const styles = await allStyles();
  assert.match(styles, /#app\.no-transparency \.popover-control \.power-menu \{\s*background: rgb\(var\(--menu-tint\)\);/);
  for (const [set, plate] of [["bevel", "rgb(var(--lg-tint))"], ["aquarelle", "var(--app-card-bg)"]]) {
    const own = await readFile(new URL(`../src/design/visual-sets/${set}.css`, import.meta.url), "utf8");
    assert.ok(own.includes(`.popover-control .power-menu {\n  background: ${plate} !important;`), set);
  }
  // In every design what is swiped stays within the notification center.
  assert.match(styles, /#app \.popover-control \.control-notifications \{\s*overflow: clip;\s*overflow-clip-margin: var\(--popup-gap\);\s*margin-bottom: -14px;\s*padding-bottom: 14px;/);
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.equal(main.match(/solid: \(\) => els\.app\.classList\.contains\("no-transparency"\)/g).length, 2);
});

test("the name of the app in its menu has no shadow, as the entries below it", async () => {
  const [, head] = (await allStyles()).match(/\.popover-app-menu \.popover-menu-head \{([^}]*)\}/);
  assert.doesNotMatch(head, /text-shadow/);
});

test("no pop-up of a notification is up while the Notification Center shows them", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /const seenInList = showsNotices\(\);[^}]*if \(!ui\.control\.focus && !seenInList && /, "a new one does not come up");
  assert.match(main, /if \(kind === "control"\) \{\s*if \(showsNotices\(\)\) clearBannersForList\(\);/, "one that is up goes");
});

test("a notification that comes into the open list is all that is drawn, and it moves in", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const body = (name) => main.slice(main.indexOf(`function ${name}(`)).split("\n}\n")[0];
  assert.match(body("setNotices"), /if \(showsNotices\(\)\) keepReplyFocus\(renderNoticeList\);/);
  assert.doesNotMatch(body("setNotices") + body("renderNoticeList"), /renderPopover/, "the Control Center beside it stays");
  assert.match(body("notify"), /glideRows\(\(\) => setNotices\(addNotice\(ui\.notices, notice\)\), notice\)/);
  assert.match(body("glideRows"), /if \(prefersReducedMotion\(\)\) return;[\s\S]*fresh\?\.id/);
});

test("a window grows and shrinks without going past its place, and turns round without a jump", () => {
  const own = { x: 300, y: 90, width: 640, height: 480 };
  const screen = { width: 1600, height: 900 };
  assert.deepEqual(placeBetween(own, screen, 0), own);
  assert.deepEqual(placeBetween(own, screen, 1), { x: 0, y: 0, ...screen });
  const coefficients = springCoefficients(WINDOW_SPRING);
  let [value, velocity, target] = [0, 0, 1000];
  const seen = [];
  for (let frame = 0; frame < 150; frame += 1) {
    if (frame === 9) target = 0;
    ({ value, velocity } = stepSpring(value, velocity, target, 1 / 60, coefficients));
    seen.push(value);
  }
  assert.ok(Math.max(...seen) < 1000 && Math.min(...seen) >= 0, "never past either end");
  const steps = seen.slice(1).map((next, index) => next - seen[index]);
  const start = Math.max(...steps);
  for (let index = 1; index < steps.length; index += 1) assert.ok(Math.abs(steps[index] - steps[index - 1]) < start, "the speed changes little by little");
  assert.ok(steps[8] > 0, "it goes on a little before it turns");
  assert.equal(seen.at(-1), 0);
});

test("what changes in each frame of a growing window is not handed down to its contents", () => {
  const css = allStyles();
  for (const name of ["x", "y", "width", "height"]) assert.match(css, new RegExp(`@property --now-${name} \\{[^}]*inherits: false`), name);
  assert.doesNotMatch(css, /--max-p/);
});
