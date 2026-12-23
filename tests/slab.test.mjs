import test from "node:test";
import assert from "node:assert/strict";

import { slabExit, slabFlight, slabLean, slabTurn, slabTurns } from "../src/slab.js";

const numbers = ({ transform }) => transform.match(/-?[\d.]+(?=px|\)|deg)/g).map(Number);

test("the slab starts on its tile and comes to rest in its place", () => {
  const frames = slabFlight({ left: 400, top: 800, width: 60, height: 60 }, { left: 500, top: 350, width: 160, height: 160 });
  assert.deepEqual(numbers(frames[0]), [-150, 400, 0.375]);
  assert.deepEqual(numbers(frames.at(-1)), [0, 0, 1]);
  assert.deepEqual([frames[0].offset, frames.at(-1).offset], [0, 1]);
});

test("it faces the user before and after its turn", () => {
  const turn = slabTurn().map((frame) => numbers(frame)[0]);
  assert.deepEqual([turn[0], turn.at(-1)], [-360, 0]);
  turn.slice(1).forEach((angle, index) => assert.ok(angle >= turn[index]));
});

test("the card sways to both sides, and gives way where the pointer is", () => {
  const turns = Array.from({ length: 100 }, (_, second) => slabLean(second / 5).turn);
  assert.equal(slabLean(0).turn, 0);
  assert.ok(Math.max(...turns) > 10 && Math.min(...turns) < -10);
  assert.ok(slabLean(3, { x: 1, y: 0 }).turn > 0, "the right side goes back");
  assert.ok(slabLean(3, { x: 0, y: -1 }).nod > 0, "the top goes back");
  assert.deepEqual([slabLean(3, { x: 0, y: 0 }).turn, Math.abs(slabLean(3, { x: 0, y: 0 }).nod)], [0, 0]);
});

test("flung, the card makes a few turns the way it was dragged", () => {
  assert.equal(slabTurns(0.2), 0);
  assert.deepEqual([slabTurns(0.8), slabTurns(-0.8)], [2, -2]);
  assert.ok(slabTurns(2.5) > slabTurns(1));
  assert.deepEqual([slabTurns(50), slabTurns(-50)], [6, -6]);
});

test("after signing in the card leaves in one smooth curve and arrives in its place", () => {
  const { flight, turn } = slabExit({ x: 900, y: -400, size: 0.15 });
  const at = flight.map((frame) => numbers(frame));
  assert.deepEqual(at[0].map(Math.abs), [0, 0, 1, 0]);
  assert.deepEqual(at.at(-1).slice(0, 3), [900, -400, 0.15]);
  assert.deepEqual([flight[0].opacity, flight.at(-1).opacity], [1, 0]);
  assert.deepEqual([numbers(turn[0])[0], numbers(turn.at(-1))[0]], [0, 360]);
  // Neither its way nor its speed jumps.
  const steps = at.slice(1).map(([x, y], index) => [x - at[index][0], y - at[index][1]]);
  steps.slice(1).forEach(([x, y], index) => assert.ok(Math.hypot(x - steps[index][0], y - steps[index][1]) < 8));
});
