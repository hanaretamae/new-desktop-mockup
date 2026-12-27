// The faces in Sloppy Burger: what everyone feels when, and that every mood has a look
import assert from "node:assert/strict";
import test from "node:test";
import { frameOf } from "../src/burger/burger-art.js";
import { CHARACTERS, FACES, blinks, burgerMood, createFeelings, faceFor, feel, foeMood, gaze, isMoved, nameOf, pullOf } from "../src/burger/burger-faces.js";
import { BURGERS, FOES, SLING, createGame, launch, stepGame } from "../src/burger/burger.js";

const start = (level = 0) => {
  const game = createGame(level);
  const feelings = createFeelings();
  feel(feelings, game, 0);
  return { game, feelings, foe: game.bodies.find(({ kind }) => kind === "pickle") };
};

test("the pull is felt on both sides", () => {
  const { game, feelings, foe } = start();
  assert.equal(foeMood(foe, game, feelings, 0), "calm");
  assert.equal(foeMood(foe, game, feelings, 0.8), "nervous");
  assert.equal(foeMood({ ...foe, boss: true }, game, feelings, 0.8), "grin");
  assert.deepEqual([0, 0.4, 0.9].map((pull) => burgerMood("fork", game, feelings, pull)), ["calm", "ready", "strain"]);
  assert.equal(pullOf({ dx: -SLING.reach, dy: 0 }), 1);
});

test("a burger enjoys its flight and sees stars after it, foes fear one that comes", () => {
  const { game, feelings, foe } = start();
  launch(game, -SLING.reach, 0);
  const burger = game.bodies.find((body) => body.thrown);
  assert.equal(burgerMood(burger, game, feelings), "thrilled");
  assert.equal(burgerMood(burger, { ...game, ready: false }, feelings), "fierce");
  assert.equal(foeMood(foe, game, feelings), "calm");
  Object.assign(burger, { x: foe.x - 120, y: foe.y, vx: 500, vy: 0 });
  assert.equal(foeMood(foe, game, feelings), "scared");
  Object.assign(burger, { x: foe.x + 120 });
  assert.equal(foeMood(foe, game, feelings), "calm", "it has gone past");
  assert.equal(burgerMood({ ...burger, airborne: false }, game, feelings), "dizzy");
});

test("who is hurt winces, and the others start when one is gone, for a while", () => {
  const { game, feelings, foe } = start();
  foe.health -= 20;
  feel(feelings, game, 1 / 60);
  assert.equal(foeMood(foe, game, feelings), "hurt");
  feel(feelings, game, 2);
  assert.ok(!isMoved(feelings));
  game.bodies = game.bodies.filter((body) => body !== foe);
  feel(feelings, game, 1 / 60);
  const other = game.bodies.find(({ kind }) => kind === "pickle");
  assert.equal(foeMood(other, game, feelings), "startled");
  assert.equal(burgerMood("queue", game, feelings), "cheer");
  feel(feelings, game, 2);
  assert.ok(!isMoved(feelings), "then nothing has to be painted any more");
});

test("foes laugh at a shot that hits nothing, and at the end", () => {
  const { game, feelings, foe } = start();
  launch(game, 30, 60);
  for (let frame = 0; frame < 1200 && game.phase === "flying"; frame += 1) {
    stepGame(game, 1 / 60);
    feel(feelings, game, 1 / 60);
  }
  assert.equal(game.phase, "aim");
  assert.equal(foeMood(foe, game, feelings), "smug");
  assert.equal(foeMood(foe, { ...game, phase: "lost" }, createFeelings()), "smug");
  assert.equal(burgerMood("queue", { ...game, phase: "lost" }, feelings), "sad");
  assert.equal(burgerMood("queue", { ...game, phase: "won" }, feelings), "cheer");
});

test("eyes follow, also of who lies on the side, and not all blink at once", () => {
  assert.deepEqual(gaze({ x: 0, y: 0 }, { x: 100, y: 0 }).map((way) => Math.round(way * 100)), [42, 0]);
  assert.deepEqual(gaze({ x: 0, y: 0, a: Math.PI / 2 }, { x: 100, y: 0 }).map((way) => Math.round(way * 100)), [0, -42]);
  for (let beat = 0; beat < 5; beat += 1) {
    const shut = [0, 1, 2, 3, 4].filter((seed) => blinks(seed, beat));
    assert.equal(shut.length, 1);
  }
});

test("everyone has a character, and no two take a moment alike", () => {
  const parts = ["eyes", "wide", "pupil", "brow", "lid", "look", "apart", "shiny", "mouth", "open", "teeth", "tongue", "sweat", "stars", "tears", "steam", "blush", "sparkle", "bubbles"];
  const known = (faces, who) => Object.entries(faces).forEach(([mood, face]) => {
    assert.ok(FACES[mood], `${who}: ${mood}`);
    for (const part of Object.keys(face)) assert.ok(parts.includes(part), `${who} ${mood}: ${part}`);
  });
  known(FACES, "all");
  Object.entries(CHARACTERS).forEach(([who, faces]) => known(faces, who));
  for (const who of [...Object.keys(BURGERS), ...FOES]) assert.ok(CHARACTERS[who], who);
  const differ = (names, moods) => moods.forEach((mood) => assert.equal(new Set(names.map((who) => JSON.stringify(faceFor(mood, who)))).size, names.length, mood));
  differ(Object.keys(BURGERS), ["calm", "strain", "thrilled", "fierce", "cheer", "sad"]);
  differ([...FOES, "onion-boss", "garlic-boss"], ["calm", "nervous", "hurt", "startled", "smug"]);
  assert.deepEqual([{ type: "fish", kind: "burger" }, { kind: "onion", boss: true }, { kind: "onion" }, { kind: "pumpkin", boss: true }].map(nameOf), ["fish", "onion-boss", "onion", "pumpkin"]);
});

test("a picture shows all of who is in it, however long", () => {
  const usual = { x: 10, y: 10, side: 20 };
  const frame = (...dots) => {
    const data = new Uint8ClampedArray(40 * 40 * 4);
    for (const [x, y] of dots) data[(y * 40 + x) * 4 + 3] = 255;
    return frameOf(data, 40, usual);
  };
  assert.deepEqual(frame([12, 12], [25, 25]), usual);
  for (const dots of [[[5, 20], [34, 20]], [[20, 4], [20, 28]], [[8, 12], [28, 28]]]) {
    const { x, y, side } = frame(...dots);
    for (const [dx, dy] of dots) assert.ok(dx >= x && dy >= y && dx < x + side && dy < y + side, String(dots));
  }
});

test("some lose their nerve sooner than others", () => {
  const { game, feelings, foe } = start();
  const mood = (kind, pull) => foeMood({ ...foe, kind }, game, feelings, pull);
  assert.deepEqual([mood("onion", 0.4), mood("pickle", 0.4), mood("garlic", 0.7)], ["nervous", "calm", "calm"]);
});
