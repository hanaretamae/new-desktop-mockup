import test from "node:test";
import assert from "node:assert/strict";

import { bossHealth, BURGERS, FOES, LEVELS, OPEN_LEVELS, SLING, clampPull, createGame, keepBest, launch, starsFor, stepGame, useAbility, waitingBurgers, FINALE_AT, starAt } from "../src/burger.js";
import { EFFECTS, TUNES, levelTune } from "../src/burger-sound.js";

// Full pulls that clear each level: [angle, frame in which the ability is used].
const WINNING = [[[-6, 24]], [[21, 0]], [[15, 36]], [[9, 36]], [[36, 66], [15, 0]], [[15, 36]], [[15, 50], [-6, 0], [69, 50]], [[-3, 0], [24, 24]], [[66, 0]], [[18, 36], [75, 50], [21, 50], [0, 50]], [[6, 36], [0, 24]]];

function shoot(game, degrees, pull = SLING.reach, abilityAt = 0) {
  const angle = (degrees * Math.PI) / 180;
  assert.ok(launch(game, -Math.cos(angle) * pull, Math.sin(angle) * pull));
  for (let frame = 0; frame < 1000 && game.phase === "flying"; frame += 1) {
    if (abilityAt && frame === abilityAt) useAbility(game);
    stepGame(game, 1 / 60);
  }
  assert.notEqual(game.phase, "flying", "every shot comes to an end");
}

test("a pull is limited to the reach of the sling, and a tiny one does not shoot", () => {
  const { dx, dy } = clampPull(-300, 400);
  assert.ok(Math.abs(Math.hypot(dx, dy) - SLING.reach) < 1e-9);
  const game = createGame();
  assert.equal(launch(game, -3, 2), false);
  assert.equal(game.phase, "aim");
});

test("what is built stands until a burger touches it", () => {
  LEVELS.forEach((level, index) => {
    const game = createGame(index);
    const still = () => game.bodies.filter((body) => !body.move).map(({ x, y, a }) => [x, y, a]);
    const before = still();
    shoot(game, 178, 40);
    assert.equal(game.phase, "aim", level.name);
    assert.equal(game.burgers, level.burgers.length - 1);
    assert.deepEqual(still(), before);
  });
});

test("buildings also stand once they are awake", () => {
  LEVELS.forEach((level, index) => {
    const game = createGame(index);
    const before = game.bodies.map(({ x, y }) => ({ x, y }));
    launch(game, 0, -SLING.reach);
    game.awake = true;
    for (let frame = 0; frame < 20; frame += 1) stepGame(game, 1 / 60);
    before.forEach(({ x, y }, body) => {
      if (game.bodies[body].move) return;
      assert.ok(Math.hypot(game.bodies[body].x - x, game.bodies[body].y - y) < 3, `${level.name}: body ${body} stays`);
    });
  });
});

test("the same shot ends the same way, scores and uses up burgers", () => {
  const [first, second] = [createGame(), createGame()];
  shoot(first, 10);
  shoot(second, 10);
  assert.ok(first.score > 0);
  assert.equal(first.score, second.score);
  assert.deepEqual(first.bodies.map(({ x, y }) => [x, y]), second.bodies.map(({ x, y }) => [x, y]));
});

test("sauce covers what is near, once, while the burger flies", () => {
  const game = createGame();
  assert.equal(useAbility(game), false, "not before the shot");
  launch(game, -80, 50);
  stepGame(game, 0.05);
  const near = game.bodies.find((body) => body.kind === "wafer");
  const far = game.bodies.find((body) => body.kind === "pickle");
  const burger = game.bodies.at(-1);
  Object.assign(burger, { x: near.x - 40, y: near.y });
  Object.assign(far, { x: near.x + 400 });
  const { friction } = near;
  assert.equal(useAbility(game), true);
  assert.ok(near.sauced && near.friction < friction);
  assert.ok(!far.sauced);
  assert.equal(useAbility(game), false);
});

test("without burgers and with pickles left the level is lost", () => {
  const game = createGame();
  for (let shot = 0; shot < LEVELS[0].burgers.length; shot += 1) shoot(game, 178, 40);
  assert.equal(game.phase, "lost");
  assert.equal(starsFor(game), 0);
  assert.equal(launch(game, -80, 20), false);
});

test("every level can be won", () => {
  LEVELS.forEach((level, index) => {
    const game = createGame(index);
    for (const [degrees, abilityAt] of WINNING[index]) if (game.phase === "aim") shoot(game, degrees, SLING.reach, abilityAt);
    assert.equal(game.phase, "won", level.name);
    assert.ok(starsFor(game) >= 1);
  });
});

test("the best result of each level is kept", () => {
  const best = [{ stars: 0, score: 0 }, { stars: 2, score: 900 }];
  assert.deepEqual(keepBest(best, 1, { stars: 1, score: 1200 })[1], { stars: 2, score: 1200 });
  assert.deepEqual(keepBest(best, 0, { stars: 3, score: 50 }), [{ stars: 3, score: 50 }, best[1]]);
});

// A game on level 1 with one kind of burger in the air
function flying(type) {
  const game = createGame();
  Object.assign(launch(game, -80, 50) && game.bodies.at(-1), { type, r: BURGERS[type].r });
  for (let frame = 0; frame < 12; frame += 1) stepGame(game, 1 / 60);
  return { game, burger: game.bodies.at(-1) };
}

test("there are ten levels and a secret one, with every burger and every foe", () => {
  assert.equal(OPEN_LEVELS, 10);
  assert.deepEqual(LEVELS.map((level) => Boolean(level.secret)), [...Array(10).fill(false), true]);
  assert.deepEqual(new Set(LEVELS.flatMap((level) => level.burgers)), new Set(Object.keys(BURGERS)));
  const kinds = new Set(LEVELS.flatMap((level) => level.bodies.map((body) => body.kind)));
  for (const kind of [...FOES, "soda", "jelly", "board", "spatula"]) assert.ok(kinds.has(kind), kind);
  assert.ok(LEVELS.some((level) => level.steam));
});

test("burgers are shot in the order of the level", () => {
  const game = createGame(5);
  assert.deepEqual(waitingBurgers(game), ["classic", "chicken", "cheese", "big"]);
  launch(game, -40, 0);
  assert.equal(game.bodies.at(-1).type, "classic");
  assert.deepEqual(waitingBurgers(game), ["chicken", "cheese", "big"]);
});

test("each burger has an ability of its own", () => {
  const chicken = flying("chicken");
  for (let flap = 0; flap < 3; flap += 1) {
    assert.equal(useAbility(chicken.game), true, "the chicken flaps three times");
    assert.ok(chicken.burger.vy < 0);
    stepGame(chicken.game, 1 / 60);
  }
  assert.equal(useAbility(chicken.game), false);

  const cheese = flying("cheese");
  const foe = cheese.game.bodies.find((body) => FOES.includes(body.kind));
  Object.assign(cheese.burger, { x: foe.x - 150, y: foe.y - 40, vx: 0, vy: 0 });
  assert.equal(useAbility(cheese.game), true);
  assert.equal(cheese.game.string.to, foe.id);
  for (let frame = 0; frame < 6; frame += 1) stepGame(cheese.game, 1 / 60);
  assert.ok(cheese.burger.vx > 0, "its string pulls it to the foe");

  const big = flying("big");
  assert.equal(useAbility(big.game), true);
  assert.ok(big.burger.vx === 0 && big.burger.vy > 0, "the big one drops on its belly");
  for (let frame = 0; frame < 60; frame += 1) stepGame(big.game, 1 / 60);
  assert.ok(big.game.events.some((event) => event.type === "quake"));
  assert.equal(useAbility(big.game), false);
});

test("the fifth and the tenth level have a master, with music of its own", () => {
  assert.deepEqual(LEVELS.flatMap((level, index) => (level.boss ? [index + 1] : [])), [5, 10]);
  for (const [index, tune] of [[0, "play"], [4, "boss"], [9, "boss"], [10, "secret"]]) {
    assert.equal(levelTune(LEVELS[index]), tune);
    assert.ok(TUNES[tune]);
  }
  const game = createGame(4);
  assert.equal(bossHealth(createGame(0)), null);
  assert.equal(bossHealth(game), 1);
  launch(game, 0, -SLING.reach);
  const seen = [];
  for (let skin = 0; skin < 3; skin += 1) {
    game.bodies.find((body) => body.boss).health = 0;
    stepGame(game, 1 / 60);
    seen.push(Math.round(bossHealth(game) * 100));
  }
  assert.deepEqual(seen, [67, 33, 0], "the baron has two skins to lose");
});

test("the bottle in the fourth level is found by a burger that touches it", () => {
  const game = createGame(3);
  launch(game, -80, 50);
  Object.assign(game.bodies.at(-1), { x: game.prize.x, y: game.prize.y, vx: 0, vy: 0 });
  stepGame(game, 1 / 60);
  assert.ok(game.events.some((event) => event.type === "prize"));
  assert.equal(LEVELS.filter((level) => level.prize).length, 1);
});

test("an onion loses its skin before it goes, a chili takes its neighbours along", () => {
  const game = createGame(8);
  launch(game, 0, -SLING.reach);
  const onion = game.bodies.find((body) => body.kind === "onion");
  onion.health = 0;
  stepGame(game, 1 / 60);
  const peeled = game.bodies.find((body) => body.kind === "onion");
  assert.ok(peeled.r < onion.r && peeled.layers === 0);
  assert.equal(game.score, 500);
  const chili = game.bodies.find((body) => body.kind === "chili");
  const wafer = game.bodies.find((body) => body.kind === "pickle");
  chili.health = 0;
  stepGame(game, 1 / 60);
  assert.ok(wafer.health < wafer.maxHealth);
});

test("jelly throws burgers back, steam lifts them, the spatula swings also while aiming", () => {
  const bouncy = createGame(6);
  launch(bouncy, -30, 0);
  Object.assign(bouncy.bodies.at(-1), { x: 600, y: 380, vx: 0, vy: 600 });
  for (let frame = 0; frame < 14; frame += 1) stepGame(bouncy, 1 / 60);
  assert.ok(bouncy.bodies.at(-1).vy < -200);
  assert.ok(bouncy.ready, "jelly does not cost the ability");

  const steamy = createGame(7);
  launch(steamy, -30, 0);
  Object.assign(steamy.bodies.at(-1), { x: 480, y: 380, vx: 0, vy: 0 });
  stepGame(steamy, 1 / 30);
  assert.ok(steamy.bodies.at(-1).vy < 0);

  const swinging = createGame(8);
  const { y } = swinging.bodies[0];
  for (let frame = 0; frame < 20; frame += 1) stepGame(swinging, 1 / 60);
  assert.ok(Math.abs(swinging.bodies[0].y - y) > 20);
  assert.equal(swinging.phase, "aim");
});

test("the finale follows the third star at once", () => {
  assert.ok(FINALE_AT > starAt(2) && FINALE_AT - starAt(2) < 0.3);
  // The final chord is what only the best result has, and nothing waits for it.
  const extra = EFFECTS.won3.slice(EFFECTS.won2.length);
  assert.ok(extra.filter(({ voice }) => voice === "tuba").every(({ at }) => at === FINALE_AT));
});

test("everything that happens in the game has a sound", () => {
  for (const name of [...FOES, "wafer", "cheese", "soda", "spill", "string", "flap", "flop", "quake", "prize", "logo", "boss", "firework", "blast", "splat", "bounce", "peel", "stretch", "shoot", "press", "won1", "won2", "won3", "lost"]) assert.ok(EFFECTS[name], name);
});
