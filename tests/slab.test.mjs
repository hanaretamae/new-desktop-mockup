import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { GLASS_COVER, SMALL_BLOCK, pictureCard } from "../src/ui/picture-card.js";
import { blockRise, slabExit, slabFlight, slabLean, slabReturn, slabTurn, slabTurns } from "../src/ui/slab.js";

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

test("back on the shelf the card lands softly, after one turn", () => {
  const { flight, turn } = slabReturn({ left: 400, top: 800, width: 60, height: 60 }, { left: 500, top: 350, width: 160, height: 160 });
  const heights = flight.map((frame) => numbers(frame)[1]);
  assert.deepEqual(numbers(flight[0]), [0, 0, 1]);
  assert.deepEqual(numbers(flight.at(-1)), [-150, 400, 0.375]);
  assert.deepEqual([numbers(turn[0])[0], numbers(turn.at(-1))[0]].map(Math.abs), [0, 360]);
  const speeds = heights.slice(1).map((height, index) => height - heights[index]);
  assert.ok(speeds.every((speed) => speed >= 0));
  assert.ok(speeds.at(-1) < Math.max(...speeds) / 10 && speeds[0] < Math.max(...speeds) / 10);
});

test("a set can make the cards plain thumbnails", () => {
  const card = readFileSync(new URL("../src/ui/picture-card.js", import.meta.url), "utf8");
  assert.ok(card.includes('getPropertyValue("--card-moves").trim() === "0"'));
  assert.equal(card.match(/\blies\((this|slab)\)/g).length, 3, "it neither leans nor turns round nor is dragged");
  assert.ok(readFileSync(new URL("../src/ui/light.js", import.meta.url), "utf8").includes(".picture-card.is-still, "));
});

test("covers and people are the same card", () => {
  const card = pictureCard("url('a')", { className: "is-cover", swaying: true });
  assert.match(card, /^<picture-card class="picture-card is-cover"[^>]* swaying [^>]*>.*--picture:url\('a'\).*slab-back.*slab-face/);
  assert.doesNotMatch(pictureCard("url('a')"), /swaying/);
  for (const name of ["main", "session/session-view", "apps/gallery"]) assert.match(readFileSync(new URL(`../src/${name}.js`, import.meta.url), "utf8"), /pictureCard\(/, name);
});

test("covers in a list of Enamel show the whole picture in a plate of glass", () => {
  const css = readFileSync(new URL("../src/design/visual-sets/enamel.css", import.meta.url), "utf8");
  const part = (end) => css.split(`\n#app[data-visual-set="enamel"] .music-card ${end} {`).slice(1).map((rest) => rest.slice(0, rest.indexOf("}"))).join("");
  assert.match(part("> i::after"), /inset: 7%;[^]*background: var\(--cover\) center \/ cover;/);
  assert.doesNotMatch(part("> i::after"), /clip-path/, "its sides stay straight");
  assert.doesNotMatch(part("> i::before"), /--cover/, "the bent plate is only glass");
  assert.doesNotMatch(part(".glass-cover"), /rgb\((?!255 255 255)/, "nothing darkens it");
});

test("the block of glass on the ledge starts on the small picture, turns round once and faces the front at rest", () => {
  const { flight, turn, shine } = blockRise({ left: 400, top: 800, width: 68, height: 68 }, { left: 300, top: 250, width: 196, height: 196 });
  assert.match(flight[0].transform, /^translate\(36\.00px, 486\.00px\) scale\(0\.3469\)$/);
  assert.equal(flight.at(-1).transform, "translate(0.00px, 0.00px) scale(1.0000)");
  const angles = turn.map(({ transform }) => Number(transform.match(/-?[\d.]+/)[0]));
  assert.deepEqual([angles[0], angles.at(-1)], [0, 360]);
  assert.ok(angles.every((angle, index) => !index || angle >= angles[index - 1]), "always the same way round");
  assert.deepEqual([shine[0].offset, shine.at(-1).offset, shine.at(-1).filter], [0, 1, "brightness(1)"]);
  const card = readFileSync(new URL("../src/ui/picture-card.js", import.meta.url), "utf8");
  assert.match(card, /"--card-block"\)\.trim\(\) === "1"/, "the set decides, for covers as for people");
  assert.match(GLASS_COVER, /glass-cover/);
  for (const [name, glass] of [["main", /\$\{.*GLASS_COVER/], ["session/session-view", /\$\{.*SMALL_BLOCK/]]) assert.match(readFileSync(new URL(`../src/${name}.js`, import.meta.url), "utf8"), glass, "small pictures have the same glass");
  assert.equal(SMALL_BLOCK.match(/glass-layer/g).length, 12);
  assert.doesNotMatch(pictureCard("url('a')"), /glass-layer|glass-cover/, "elsewhere a card is thin");
});
