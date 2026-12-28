// The land in Sloppy Burger, and its music made ahead
import test from "node:test";
import assert from "node:assert/strict";

import { FOES, LEVELS, placeOf, SLING, WORLD, createGame, launch, stepGame } from "../src/burger/burger.js";
import { SHAPES, footOf, landOf, shapeOf } from "../src/burger/burger-land.js";
import * as art from "../src/burger/burger-art.js";
import { inTurn } from "../src/sound/audio.js";
import { storyLength } from "../src/burger/burger-scenes.js";
import { STORY_SCORES, storyPart } from "../src/burger/burger-sound.js";

// It is as high as a foe can be thrown, near enough for the fork.
const high200 = (shape) => shape.some(([far, high]) => far <= 240 && high >= 155);

test("every level has land of its own, at both ends", () => {
  const lands = LEVELS.map((_, index) => createGame(index).outlines);
  const looks = lands.map(([right], index) => `${placeOf(LEVELS[index])} ${right.map(({ x, y }) => `${Math.round((x - right[0].x) * 10)},${y}`)}`);
  assert.equal(new Set(looks).size, LEVELS.length);
  for (const place of Object.keys(SHAPES)) assert.equal(SHAPES[place].length, LEVELS.filter((level) => placeOf(level) === place).length, place);
  // Not the same shape twice in one picture
  for (const [right, left] of lands) assert.notDeepEqual(right.map(({ y }) => y), left.map(({ y }) => y));
  assert.deepEqual(landOf("picnic", [], 3), landOf("picnic", [], 3));
});

test("the hills far off are others in each level", () => {
  const { PLACES } = art;
  for (const place of ["picnic", "mekong", "market", "freezer", "hills", "galley", "lagoon"]) {
    const seen = SHAPES[place].map((_, turn) => {
      const lines = [];
      const gradient = { addColorStop() {} };
      const ctx = new Proxy({}, { get: (_, name) => (name === "getTransform" ? () => ({}) : /^create/.test(name) ? () => gradient : (...values) => { if (/^(lineTo|bezierCurveTo)$/.test(name)) lines.push(values.map((value) => Math.round(value))); }), set: () => true });
      PLACES[place](ctx, 0, 0, 960, 540, "day", turn);
      return JSON.stringify(lines);
    });
    assert.equal(new Set(seen).size, seen.length, place);
  }
});

test("the land only rises, from behind the last thing of a level", () => {
  for (const [place, shapes] of Object.entries(SHAPES)) shapes.forEach((_, index) => {
    const shape = shapeOf(place, index);
    // Nowhere so level that something round would stay
    shape.slice(1).forEach(([far, high], piece) => assert.ok(far > shape[piece][0] && high - shape[piece][1] >= (far - shape[piece][0]) * 0.4, `${place} ${index}, ${piece}`));
    assert.ok(high200(shape), `${place} ${index}`);
  });
  for (const { name, bodies, wide } of LEVELS) {
    for (const { x, y, r = 0 } of bodies.filter((body) => FOES.includes(body.kind))) assert.ok(x + r <= footOf(bodies, wide) || y < WORLD.ground - 100, name);
  }
});

// As far as this a foe on level ground can still be hit, with a pull of many an angle.
const REACHED = 1045;
test("the fork reaches a foe right before the land", () => {
  const hits = [0, LEVELS.findIndex(({ wide }) => wide)].flatMap((index) => [15, 24, 33, 57].filter((degrees) => {
    const game = createGame(index);
    const foe = game.bodies.find(({ kind }) => kind === "pickle");
    game.bodies = [{ ...foe, x: REACHED + game.wide, y: WORLD.ground - foe.r }];
    const angle = (degrees * Math.PI) / 180;
    launch(game, -Math.cos(angle) * SLING.reach, Math.sin(angle) * SLING.reach);
    for (let frame = 0; frame < 700 && game.phase === "flying"; frame += 1) stepGame(game, 1 / 60);
    return !game.bodies.some(({ kind }) => kind === "pickle");
  }));
  assert.equal(hits.length, 8);
});

test("no foe gets away or stays where the fork cannot reach it", () => {
  LEVELS.forEach((level, index) => {
    for (const degrees of [0, 22.5, 45]) {
      const game = createGame(index);
      const angle = (degrees * Math.PI) / 180;
      launch(game, -Math.cos(angle) * SLING.reach, Math.sin(angle) * SLING.reach);
      for (let frame = 0; frame < 900 && (game.phase === "flying" || (game.phase === "aim" && game.awake)); frame += 1) stepGame(game, 1 / 60);
      assert.ok(!game.events.some(({ type, kind }) => type === "gone" && FOES.includes(kind)), level.name);
      for (const { x, kind } of game.bodies) if (FOES.includes(kind)) assert.ok(x > 0 && x < REACHED + game.wide, level.name);
    }
  });
});

test("a foe that is hit hard comes back down the slope", () => {
  for (const name of ["Lunch break", "Toast time", "Sabaidee!", "Lantern row"]) {
    const game = createGame(LEVELS.findIndex((level) => level.name === name));
    launch(game, 0, -SLING.reach);
    const foe = game.bodies.find((body) => FOES.includes(body.kind));
    Object.assign(foe, { x: 860, y: 330, vx: 900, vy: -500, hang: null, health: 1e6 });
    game.awake = true;
    let far = 0;
    for (let frame = 0; frame < 1200 && game.awake && game.bodies.includes(foe); frame += 1) {
      stepGame(game, 1 / 60);
      far = Math.max(far, foe.x);
    }
    assert.ok(far > 960 && foe.x < 970 && game.bodies.includes(foe), `${name}: ${Math.round(far)} ${Math.round(foe.x)}`);
  }
});

test("the music of a movie is the same in pieces", () => {
  STORY_SCORES.forEach((score, story) => {
    if (!score) return;
    const found = [];
    for (let index = 0, part = storyPart(story, 0); part; part = storyPart(story, (index += 1))) found.push(...part.score.map((note) => ({ ...note, at: note.at + index })));
    const order = (notes) => notes.map(({ voice, key, at }) => `${at.toFixed(6)} ${voice} ${key}`).sort();
    assert.deepEqual(order(found), order(score));
    assert.equal(storyPart(story, Math.ceil(storyLength(story))), null);
  });
});

test("sounds are rendered one after the other, also when one fails", async () => {
  const turn = inTurn();
  let [busy, most] = [0, 0];
  const job = (fails) => async () => {
    most = Math.max(most, (busy += 1));
    await new Promise((done) => setTimeout(done, 1));
    busy -= 1;
    if (fails) throw new Error("no");
    return "done";
  };
  const all = await Promise.allSettled([turn(job()), turn(job(true)), turn(job())]);
  assert.deepEqual(all.map(({ status }) => status), ["fulfilled", "rejected", "fulfilled"]);
  assert.equal(most, 1);
});
