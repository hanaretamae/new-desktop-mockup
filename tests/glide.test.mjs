import test from "node:test";
import assert from "node:assert/strict";

import { SPRINGS, heldPlace, itemKey, placeIn, springStep, stretched } from "../src/ui/glide.js";

test("an item keeps its key when it is drawn again", () => {
  assert.equal(itemKey({ dataset: { language: "ja" } }, 1), itemKey({ dataset: { language: "ja" } }, 4));
  assert.notEqual(itemKey({ dataset: { language: "ja" } }, 1), itemKey({ dataset: { language: "en" } }, 1));
  assert.equal(itemKey({ dataset: {} }, 2), "2");
});

test("the place in a scaled and scrolled container", () => {
  const box = { left: 60, top: 40, width: 20, height: 10 };
  const container = { left: 10, top: 20, width: 100, height: 100 };
  assert.deepEqual(placeIn(box, container, { width: 200, scrollTop: 30 }), { left: 100, top: 70, width: 40, height: 20 });
});

const row = [0, 50, 120].map((left, index) => ({ left, top: 0, width: [40, 60, 30][index], height: 20 }));
const still = () => ({ left: 0, top: 0, width: 0, height: 0 });

test("held glass follows the pointer without a jump, also from one option to the next", () => {
  const under = (x) => (x < 45 ? 0 : x < 115 ? 1 : 2);
  let last = heldPlace(row, 0, { x: 20, y: 10 });
  assert.deepEqual(last, row[0], "it rests on the middle of an option");
  for (let x = 20.25; x <= 135; x += 0.25) {
    const next = heldPlace(row, under(x), { x, y: 10 });
    assert.ok(next.left >= last.left - 1e-9 && next.left - last.left < 1.6, `${x}: ${last.left} to ${next.left}`);
    last = next;
  }
  assert.deepEqual(last, row[2]);
  assert.deepEqual(heldPlace(row, 0, { x: -90, y: 10 }), row[0], "it does not leave the group");
});

test("a list is followed downwards, a grid only where options lie side by side", () => {
  const list = [0, 40].map((top) => ({ left: 0, top, width: 100, height: 36 }));
  const half = heldPlace(list, 0, { x: 90, y: 38 });
  assert.deepEqual([half.left, half.top], [0, 20]);
  const wrapped = [{ left: 100, top: 0, width: 40, height: 20 }, { left: 0, top: 30, width: 40, height: 20 }];
  assert.deepEqual(heldPlace(wrapped, 0, { x: 101, y: 19 }), wrapped[0]);
});

test("a new aim changes the way, not the speed, and the chip comes to rest", () => {
  const [at, speed] = [{ left: 0, top: 0, width: 40, height: 20 }, still()];
  for (let count = 0; count < 6; count += 1) springStep(at, speed, { ...at, left: 100 }, SPRINGS.free, 1 / 60);
  const [place, pace] = [at.left, speed.left];
  assert.ok(pace > 0);
  springStep(at, speed, { ...at, left: -100 }, SPRINGS.free, 1 / 1000);
  assert.ok(at.left > place && speed.left > pace * 0.9, "it goes on for a moment");
  const seen = [];
  for (let count = 0; count < 72; count += 1) {
    springStep(at, speed, { ...at, left: 100 }, SPRINGS.free, 1 / 60);
    seen.push(at.left);
  }
  assert.ok(Math.abs(at.left - 100) < 0.2 && Math.max(...seen) < 106, `${at.left} ${Math.max(...seen)}`);
});

test("the way does not depend on how often the screen is drawn", () => {
  const go = (rate) => {
    const [at, speed] = [{ left: 0, top: 0, width: 40, height: 20 }, still()];
    for (let count = 0; count < rate / 5; count += 1) springStep(at, speed, { ...at, left: 100 }, SPRINGS.held, 1 / rate);
    return at.left;
  };
  assert.ok(Math.abs(go(60) - go(120)) < 0.5, `${go(60)} ${go(120)}`);
});

test("quick glass gets longer along its way and narrower across, a little", () => {
  const box = { left: 0, top: 0, width: 100, height: 40 };
  assert.deepEqual(stretched(box, still()), box);
  const fast = stretched(box, { ...still(), left: 4000 });
  assert.ok(fast.width > 105 && fast.width < 110 && fast.height < 40 && fast.height > 37);
  assert.ok(stretched(box, { ...still(), top: -4000 }).height > 42);
});
