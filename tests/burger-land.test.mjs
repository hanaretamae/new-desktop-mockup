// The land in Sloppy Burger, and its music made ahead
import test from "node:test";
import assert from "node:assert/strict";

import { FOES, LEVELS, SLING, WORLD, createGame, launch, stepGame } from "../src/burger.js";
import { SHAPES, footOf } from "../src/burger-land.js";
import { inTurn } from "../src/audio.js";
import { storyLength } from "../src/burger-scenes.js";
import { STORY_SCORES, storyPart } from "../src/burger-sound.js";

test("the land only rises, from behind the last thing of a level", () => {
  for (const [place, shape] of Object.entries(SHAPES)) shape.slice(1).forEach(([far, high], index) => assert.ok(far > shape[index][0] && high > shape[index][1], place));
  for (const { name, bodies } of LEVELS) {
    for (const { x, y, r = 0 } of bodies.filter((body) => FOES.includes(body.kind))) assert.ok(x + r <= footOf(bodies) || y < WORLD.ground - 100, name);
  }
});

test("no foe gets away or stays where the fork cannot reach it", () => {
  LEVELS.forEach((level, index) => {
    for (const degrees of [0, 22.5, 45]) {
      const game = createGame(index);
      const angle = (degrees * Math.PI) / 180;
      launch(game, -Math.cos(angle) * SLING.reach, Math.sin(angle) * SLING.reach);
      for (let frame = 0; frame < 900 && (game.phase === "flying" || (game.phase === "aim" && game.awake)); frame += 1) stepGame(game, 1 / 60);
      assert.ok(!game.events.some(({ type, kind }) => type === "gone" && FOES.includes(kind)), level.name);
      for (const { x, kind } of game.bodies) if (FOES.includes(kind)) assert.ok(x > 0 && x < WORLD.width + 10, level.name);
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
