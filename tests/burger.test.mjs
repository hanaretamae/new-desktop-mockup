import test from "node:test";
import assert from "node:assert/strict";

import { HOME, SMALLEST, lookAt, moveCamera, throughCamera } from "../src/burger-camera.js";
import { bossHealth, BURGERS, EPISODES, episodesOf, FAR, FOES, GRACE, hurryOn, LEVELS, knownBurgers, nextLevel, placeOf, readBest, storedBest, SLING, clampPull, createGame, keepBest, launch, WORLD, starsFor, stepGame, useAbility, waitingBurgers, FINALE_AT, starAt } from "../src/burger.js";
import { CROWD, CROWD_SECONDS } from "../src/burger-crowd.js";
import { FESTIVAL_BARS, LAI, LAOS_EFFECTS, LAOS_SONGS, OPENING_BARS } from "../src/burger-laos-sound.js";
import { logoLayers, logoMove } from "../src/burger-logo.js";
import { EFFECTS, RAG, TUNES, levelTune, menuTune, barLength } from "../src/burger-sound.js";

// Full pulls that clear each level: [angle, frame in which the ability is used].
const WINNING = [
  [[-9, 0], [13.5, 0]], [[27, 36]], [[18, 0], [18, 52]], [[18, 20], [0, 36]], [[45, 52], [-9, 0]], [[22.5, 52], [-9, 0], [31.5, 68], [31.5, 68]],
  [[36, 68], [49.5, 68], [4.5, 36]], [[36, 52], [31.5, 20]], [[40.5, 68]], [[31.5, 0], [45, 36], [0, 52]], [[4.5, 0], [40.5, 0]], [[27, 0]],
  [[4.5, 36], [31.5, 68]], [[27, 0], [45, 68], [-9, 0], [36, 68]], [[31.5, 68]], [[31.5, 0], [-9, 0]], [[40.5, 0], [4.5, 0]], [[54, 0], [13.5, 52]],
  [[49.5, 20], [13.5, 0]], [[40.5, 68], [54, 0], [45, 52], [40.5, 0]], [[18, 36], [9, 0], [-9, 0], [13.5, 0]], [[49.5, 36], [36, 0]],
  // Laos
  [[9, 36]], [[27, 0], [27, 52]], [[4.5, 0], [45, 0]], [[-4.5, 52], [18, 36], [27, 0], [22.5, 20]], [[36, 20]], [[31.5, 52]],
  [[36, 36], [45, 0]], [[0, 36], [31.5, 68]], [[27, 68]], [[45, 52], [0, 36], [54, 68], [54, 68], [45, 52]], [[27, 68], [-4.5, 20]], [[36, 20], [22.5, 20], [0, 52]],
  [[0, 68]], [[-4.5, 0]], [[40.5, 68]], [[-4.5, 52], [18, 36], [49.5, 36]], [[18, 52]], [[45, 36]],
  [[31.5, 68]], [[22.5, 52], [31.5, 20], [4.5, 68]], [[45, 36], [31.5, 20]], [[18, 20], [4.5, 0], [0, 52]],
];
const levelAt = (name) => LEVELS.findIndex((level) => level.name === name);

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
    const still = () => game.bodies.filter((body) => !body.move && !body.spin).map(({ x, y, a }) => [x, y, a]);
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
      // A belt takes along what lies on it.
      if (game.bodies[body].move || level.bodies.some((other) => other.belt && Math.abs(other.x - x) < other.w / 2 && y < other.y)) return;
      assert.ok(Math.hypot(game.bodies[body].x - x, game.bodies[body].y - y) < 3, `${level.name}: body ${body} stays`);
    });
  });
});

test("what still moves goes on while the next burger waits, until it rests", () => {
  const game = createGame();
  launch(game, -SLING.reach, 0);
  // A foe that rolls as the burger leaves the picture
  const foe = game.bodies.find((body) => FOES.includes(body.kind));
  game.awake = true;
  foe.vx = 90;
  game.bodies = game.bodies.filter((body) => !body.thrown);
  stepGame(game, 1 / 60);
  assert.equal(game.phase, "aim");
  const x = foe.x;
  for (let frame = 0; frame < 6; frame += 1) stepGame(game, 1 / 60);
  assert.ok(foe.x > x + 1, "it rolls on");
  for (let frame = 0; frame < 1200 && game.awake; frame += 1) stepGame(game, 1 / 60);
  assert.equal(game.awake, false, "and comes to rest");
  // The last one may also fall while the player aims.
  game.awake = true;
  for (const body of game.bodies) if (FOES.includes(body.kind)) body.health = 0;
  for (let frame = 0; frame < 90 && game.phase === "aim"; frame += 1) stepGame(game, 1 / 60);
  assert.equal(launch(game, -80, 20), false);
  assert.equal(game.phase, "won");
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
    for (const [degrees, abilityAt] of WINNING[index]) {
      if (game.phase === "aim") shoot(game, degrees, SLING.reach, abilityAt);
      for (let frame = 0; frame < 300 && game.phase === "aim" && game.awake; frame += 1) stepGame(game, 1 / 60);
    }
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

test("each game has two episodes of ten levels and a secret level for each of them, with every burger, foe and thing", () => {
  assert.deepEqual(EPISODES.map((_, episode) => LEVELS.filter((level) => level.episode === episode).length), [10, 10, 2, 10, 10, 2]);
  assert.deepEqual([episodesOf("sloppy"), episodesOf("laos")], [[0, 1, 2], [3, 4, 5]]);
  assert.deepEqual(EPISODES.map(({ secret }) => Boolean(secret)), [false, false, true, false, false, true]);
  assert.deepEqual(LEVELS.flatMap((level, index) => (level.secret ? [index] : [])), [20, 21, 42, 43]);
  assert.deepEqual(LEVELS.filter(({ secret }) => secret).map(({ from }) => from), [0, 1, 3, 4]);
  assert.deepEqual([20, 21, 42, 43].map((index) => placeOf(LEVELS[index])), ["picnic", "kitchen", "mekong", "market"]);
  assert.equal(new Set(LEVELS.map(({ name }) => name)).size, LEVELS.length);
  assert.deepEqual(new Set(LEVELS.flatMap((level) => level.burgers)), new Set(Object.keys(BURGERS)));
  const kinds = new Set(LEVELS.flatMap((level) => level.bodies.map((body) => body.kind)));
  for (const kind of [...FOES, "soda", "jelly", "board", "spatula", "pin", "pan", "spoon", "glass", "belt", "toaster", "bamboo", "basket", "lantern", "kataw", "boule", "raft", "pestle", "wheel", "river", "drum", "parasol"]) assert.ok(kinds.has(kind), kind);
  assert.ok(LEVELS.some((level) => level.steam) && LEVELS.some((level) => level.wind));
  // On to the next one, but not over the end of an episode or into the secret
  assert.deepEqual([0, 9, 10, 19, 20, 21, 31, 41, 43].map(nextLevel), [1, null, 11, null, 21, null, null, null, null]);
});

test("best results outlast a reload, whatever else is in the store", () => {
  const best = keepBest(readBest(null), 12, { stars: 2, score: 4100 });
  const stored = JSON.parse(JSON.stringify(storedBest(best)));
  assert.deepEqual(Object.keys(stored), [LEVELS[12].name]);
  assert.deepEqual(readBest(stored), best);
  const [first] = readBest({ [LEVELS[0].name]: { stars: 9, score: "many" }, "No such level": { stars: 3, score: 1 } });
  assert.deepEqual(first, { stars: 0, score: 0 });
  for (const odd of [null, undefined, 5, "x", []]) assert.equal(readBest(odd).length, LEVELS.length);
});

test("the burgers of a level are told once it has been won", () => {
  const level = LEVELS[levelAt("Pin and pickles")];
  assert.deepEqual(knownBurgers(level, 0), []);
  assert.deepEqual(new Set(knownBurgers(level, 1)), new Set(level.burgers));
});

test("no level is a house with a foe in it", () => {
  // Two things that stand on the ground with a third across both, and a foe between them
  for (const { name, bodies } of LEVELS) {
    const things = bodies.filter((body) => !body.r && !body.hang);
    for (const roof of things) {
      const posts = things.filter((post) => post !== roof && Math.abs(post.y - post.h / 2 - (roof.y + roof.h / 2)) < 3 && Math.abs(post.x - roof.x) < roof.w / 2);
      const inside = bodies.some((foe) => FOES.includes(foe.kind) && posts.some((post) => post.x < foe.x) && posts.some((post) => post.x > foe.x) && foe.y > roof.y);
      assert.ok(!inside, name);
    }
  }
});

test("the things of the kitchen do what they are for", () => {
  const drop = (name, place, frames) => {
    const game = createGame(levelAt(name));
    launch(game, -30, 0);
    const burger = game.bodies.at(-1);
    Object.assign(burger, place);
    for (let frame = 0; frame < frames; frame += 1) stepGame(game, 1 / 60);
    return { game, burger };
  };
  const popped = drop("Toast time", { x: 440, y: 380, vx: 0, vy: 300 }, 10);
  assert.ok(popped.burger.vy < -300 && popped.game.ready, "the toaster throws it up, and it may still use its ability");
  assert.ok(popped.game.events.some(({ type }) => type === "toast"));
  const carried = drop("Order up!", { x: 520, y: 424, vx: 0, vy: 0 }, 50);
  assert.ok(carried.burger.vx > 100, "the belt takes it along");
  const blown = drop("The garlic count", { x: 520, y: 200, vx: 0, vy: 0 }, 20);
  assert.ok(blown.burger.vx < -80, "the fan blows it back");
  const spoon = drop("A spoonful", { x: 492, y: 330, vx: 0, vy: 600 }, 24);
  const served = spoon.game.bodies.find((body) => body.kind === "pickle");
  assert.ok(served.vy < -150 || !spoon.game.bodies.includes(served) || served.y < 380, "the spoon serves the pickle");
});

test("strings hold what hangs, until something hits it hard", () => {
  const game = createGame(levelAt("The onion baron"));
  launch(game, 0, -SLING.reach);
  const cheese = game.bodies.find((body) => body.hang);
  game.awake = true;
  cheese.vx = 200;
  for (let frame = 0; frame < 40; frame += 1) {
    stepGame(game, 1 / 60);
    assert.ok(Math.hypot(cheese.x - cheese.hang.x, cheese.y - cheese.hang.y) < cheese.hang.length + 6);
  }
  Object.assign(game.bodies.find((body) => body.thrown), { x: cheese.x - 50, y: cheese.y, vx: 700, vy: 0 });
  for (let frame = 0; frame < 6; frame += 1) stepGame(game, 1 / 60);
  assert.equal(cheese.hang, null);
  assert.ok(game.events.some(({ type }) => type === "snap"));
});

test("garlic falls apart into cloves", () => {
  const game = createGame(levelAt("Garlic breath"));
  launch(game, 0, -SLING.reach);
  const count = () => game.bodies.filter((body) => body.kind === "garlic").length;
  const before = count();
  game.bodies.find((body) => body.kind === "garlic").health = 0;
  stepGame(game, 1 / 60);
  assert.equal(count(), before + 2);
  assert.ok(game.bodies.some((body) => body.kind === "garlic" && !body.cloves && body.r < 14));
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

  const fish = flying("fish");
  const caught = fish.game.bodies.find((body) => FOES.includes(body.kind));
  Object.assign(fish.burger, { x: caught.x - 100, y: caught.y - 60, vx: 0, vy: 0 });
  const { y } = caught;
  assert.equal(useAbility(fish.game), true);
  for (let frame = 0; frame < 60; frame += 1) stepGame(fish.game, 1 / 60);
  assert.ok(caught.y < y - 100, "its bubble lifts a foe");
  for (let frame = 0; frame < 45; frame += 1) stepGame(fish.game, 1 / 60);
  assert.ok(fish.game.events.some(({ type }) => type === "pop"));
});

test("the fifth and the tenth level of each episode have a master, with music of its own", () => {
  assert.deepEqual(LEVELS.flatMap((level, index) => (level.boss ? [level.episode * 100 + level.number] : [])), [5, 10, 105, 110, 305, 310, 405, 410]);
  for (const [index, tune] of [[0, "play"], [4, "boss"], [9, "boss"], [10, "kitchen"], [14, "chef"], [19, "chef"], [20, "secret"], [21, "secret"], [22, "mekong"], [26, "laosBoss"], [32, "market"], [41, "laosBoss"], [42, "laosSecret"], [43, "laosSecret"]]) {
    assert.equal(levelTune(LEVELS[index]), tune);
    assert.ok(TUNES[tune]);
  }
  EPISODES.forEach(({ game, number }, episode) => assert.ok(TUNES[menuTune(episode)] && (game === "laos" ? LAOS_EFFECTS : EFFECTS)[`episode${number}`]));
  assert.notEqual(menuTune(0), menuTune(1));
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

test("in every episode a bottle or pot is hidden, found by a burger that touches it", () => {
  const game = createGame(3);
  launch(game, -80, 50);
  Object.assign(game.bodies.at(-1), { x: game.prize.x, y: game.prize.y, vx: 0, vy: 0 });
  stepGame(game, 1 / 60);
  assert.ok(game.events.some((event) => event.type === "prize"));
  assert.deepEqual(LEVELS.flatMap((level) => (level.prize ? [level.episode] : [])), [0, 1, 3, 4]);
  // Each can be reached by a full pull.
  LEVELS.forEach((level, index) => {
    if (!level.prize) return;
    const reached = [54, 57, 60, 63, 66, 69, 72, 75].some((degrees) => {
      const own = createGame(index);
      const angle = (degrees * Math.PI) / 180;
      launch(own, -Math.cos(angle) * SLING.reach, Math.sin(angle) * SLING.reach);
      for (let frame = 0; frame < 150; frame += 1) stepGame(own, 1 / 60);
      return !own.prize;
    });
    assert.ok(reached, level.name);
  });
});

test("an onion loses its skin before it goes, a chili takes its neighbours along", () => {
  const game = createGame(levelAt("Watch the spatula"));
  launch(game, 0, -SLING.reach);
  const onion = game.bodies.find((body) => body.kind === "onion");
  onion.health = 0;
  stepGame(game, 1 / 60);
  const peeled = game.bodies.find((body) => body.kind === "onion");
  assert.ok(peeled.r < onion.r && peeled.layers === 0);
  assert.equal(game.score, 500);
  const chili = game.bodies.find((body) => body.kind === "chili");
  const wafer = game.bodies.find((body) => body.kind === "onion");
  chili.health = 0;
  stepGame(game, 1 / 60);
  assert.ok(wafer.health < wafer.maxHealth);
});

test("jelly throws burgers back, steam lifts them, the spatula swings also while aiming", () => {
  const bouncy = createGame(6);
  launch(bouncy, -30, 0);
  Object.assign(bouncy.bodies.at(-1), { x: 650, y: 380, vx: 0, vy: 600 });
  for (let frame = 0; frame < 14; frame += 1) stepGame(bouncy, 1 / 60);
  assert.ok(bouncy.bodies.at(-1).vy < -200);
  assert.ok(bouncy.ready, "jelly does not cost the ability");

  const steamy = createGame(7);
  launch(steamy, -30, 0);
  Object.assign(steamy.bodies.at(-1), { x: 470, y: 380, vx: 0, vy: 0 });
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
  for (const name of [...FOES, "wafer", "cheese", "soda", "spill", "string", "flap", "flop", "quake", "gone", "bubble", "pop", "toast", "snap", "prize", "logo", "boss", "firework", "blast", "splat", "bounce", "peel", "stretch", "shoot", "press", "won1", "won2", "won3", "lost", "paddle", "parcel", "laos", "sneeze", "spicy", "coil", "wrap", "wave", "stick"]) assert.ok(EFFECTS[name] || LAOS_EFFECTS[name], name);
});

const withFoeAt = (x, y = 440, vx = 0) => {
  const game = createGame();
  const foe = game.bodies.find((body) => FOES.includes(body.kind));
  Object.assign(foe, { x, y, vx });
  return { game, foe };
};
const seen = (camera, { x, y }) => {
  const view = throughCamera({ scale: 1, x: 0, y: 0 }, camera);
  const at = [x * view.scale + view.x, y * view.scale + view.y];
  return at[0] > 0 && at[0] < WORLD.width && at[1] > 0 && at[1] < WORLD.height;
};

test("the camera steps back for a foe that goes far, and to it when it is too far", () => {
  assert.deepEqual(lookAt(createGame()), HOME);
  for (const [x, y] of [[1100, 440], [1500, 440], [-400, 440], [700, -200]]) {
    const { game, foe } = withFoeAt(x, y);
    const camera = lookAt(game);
    assert.ok(camera.zoom < 1 && camera.zoom >= SMALLEST && !camera.near, String(x));
    assert.ok(seen(camera, foe) && seen(camera, SLING), "foe and fork are both on the stage");
  }
  const { game, foe } = withFoeAt(2200);
  const near = lookAt(game);
  assert.ok(near.near && near.zoom > 1 && seen(near, foe) && !seen(near, SLING));
  const back = lookAt(game, { free: false });
  assert.ok(!back.near && back.zoom === SMALLEST && seen(back, SLING), "the fork is there when it is needed");
  assert.ok(!lookAt(game, { calm: true }).near);
});

test("the camera glides to its goal and comes to rest there", () => {
  const goal = lookAt(withFoeAt(1500).game);
  let camera = HOME;
  let last = 1;
  for (let frame = 0; frame < 240 && camera.still !== true; frame += 1) {
    camera = moveCamera(camera, goal, 1 / 60);
    assert.ok(camera.zoom <= last);
    last = camera.zoom;
  }
  assert.equal(camera.still, true);
  assert.equal(camera.zoom, goal.zoom);
  assert.equal(moveCamera(HOME, goal, 1 / 60, true).still, true, "at once with reduced motion");
});

test("the next burger is ready once what counts is over, and does not wait for what only rolls on", () => {
  const land = (change) => {
    const game = createGame(0);
    launch(game, 0, -SLING.reach);
    const burger = game.bodies.find((body) => body.thrown);
    let seconds = 0;
    for (; game.phase === "flying" && seconds < 20; seconds += 1 / 60) {
      change(burger, game, seconds);
      stepGame(game, 1 / 60);
    }
    return { game, seconds };
  };
  const rolling = (speed) => land((burger, game) => {
    game.ready = false;
    Object.assign(burger, { airborne: false, x: 300, y: -400, vx: speed, vy: 0 });
  });
  const slow = rolling(30);
  assert.ok(slow.seconds > 0.4 && slow.seconds < 0.7, String(slow.seconds));
  assert.equal(slow.game.phase, "aim");
  const fast = rolling(200);
  assert.ok(fast.seconds > 4.9 && fast.seconds < 5.2, "fast ones have a time of their own: " + fast.seconds);

  // By hand it goes on at once, but not in the air, not before its ability is used up and not with the last burger.
  const { game } = land((burger, now, seconds) => {
    if (seconds < 0.5) assert.equal(hurryOn(now), false);
    if (seconds > 0.5) Object.assign(burger, { airborne: false, x: 300, y: -400, vx: 200, vy: 0 });
    if (seconds > 0.6 && now.landed < 0.3) assert.equal(hurryOn(now), false);
    if (seconds > 0.7) now.ready = false;
    if (seconds > 1) assert.equal(hurryOn(now), true);
  });
  assert.equal(game.phase, "aim");
  Object.assign(game, { phase: "flying", burgers: 0, landed: 2, ready: false });
  assert.equal(hurryOn(game), false);
});

test("a burger that still moves is waited for, and one that comes back stays", () => {
  const fly = (move) => {
    const game = createGame(0);
    launch(game, 0, -SLING.reach);
    const burger = game.bodies.find((body) => body.thrown);
    let seconds = 0;
    for (; game.phase === "flying" && seconds < 20; seconds += 1 / 60) {
      move(burger, seconds);
      stepGame(game, 1 / 60);
    }
    return seconds;
  };
  // High up it circles for ever: longer than the usual nine seconds, but not without an end.
  const circling = fly((burger, seconds) => Object.assign(burger, { x: 500, y: -400, vx: Math.sin(seconds * 5) > 0 ? 90 : -90, vy: 0 }));
  assert.ok(circling > 13 && circling < 15, String(circling));
  // Over the edge and back again within its time
  const back = fly((burger, seconds) => Object.assign(burger, { x: seconds > 1 && seconds < 1 + GRACE - 0.5 ? FAR.burger + 50 : 500, y: -400, vx: 90, vy: 0 }));
  assert.ok(back > 13, String(back));
});

test("what goes too far is gone, foes and burgers alike", () => {
  // Without the land, which would hold them
  const { game, foe } = withFoeAt(FAR.right - 1, 440, 900);
  game.land = [];
  launch(game, -80, 20);
  Object.assign(game.bodies.at(-1), { x: FAR.back + 1, y: 200, vx: -900 });
  game.awake = true;
  // Not at the edge itself: what moves has a little time.
  for (let frame = 0; frame < 9; frame += 1) stepGame(game, 1 / 60);
  assert.ok(foe.x > FAR.right && game.bodies.includes(foe) && game.bodies.some((body) => body.thrown));
  for (let frame = 0; frame < 60 * GRACE; frame += 1) stepGame(game, 1 / 60);
  assert.ok(!game.bodies.includes(foe) && !game.bodies.some((body) => body.thrown));
  assert.deepEqual(game.events.filter(({ type }) => type === "gone").map(({ kind }) => kind).sort(), ["burger", foe.kind].sort());
  // Out of reach and at rest: nobody could hit it any more.
  const other = withFoeAt(FAR.reach + 200, WORLD.ground - 17);
  other.game.awake = true;
  other.game.land = [];
  for (let frame = 0; frame < 900 && other.game.awake; frame += 1) stepGame(other.game, 1 / 60);
  assert.ok(!other.game.bodies.includes(other.foe));
});

test("in Laos every word of the logo has a trick of its own", () => {
  const moves = (word, game) => [0, 1, 2, 3].map((index) => logoMove(word, index, 1 - index * 0.4, game));
  for (const word of ["sloppy", "burger"]) assert.notDeepEqual(moves(word, "laos"), moves(word, "sloppy"));
  const layers = logoLayers("burger", "laos");
  assert.ok(layers.length && !logoLayers("sloppy", "laos").length && !logoLayers("laos", "laos").length);
  for (const { frames } of [...["sloppy", "burger", "laos"].flatMap((word) => moves(word, "laos")), ...layers]) {
    const offsets = frames.flatMap(({ offset }) => (offset === undefined ? [] : [offset]));
    assert.deepEqual(offsets, [...offsets].sort((one, other) => one - other));
  }
  for (const word of ["sloppy", "burger", "laos"]) for (const { frames } of moves(word, "laos")) assert.deepEqual([frames[0].transform, frames.at(-1).transform], ["none", "none"]);
  assert.ok(layers.every(({ frames }) => frames[0].opacity === 0 && frames.at(-1).opacity === 0));
});

test("the burgers of Laos have abilities of their own", () => {
  for (const [type, event] of [["laap", "sneeze"], ["mok", "wrap"], ["jee", "wave"], ["niao", "stick"]]) {
    const { game, burger } = flying(type);
    const foe = game.bodies.find((body) => FOES.includes(body.kind));
    Object.assign(burger, { x: foe.x - 70, y: foe.y - 30, vx: 60, vy: 0 });
    assert.equal(useAbility(game), true, type);
    for (let frame = 0; frame < 30 && !game.events.some((one) => one.type === event); frame += 1) stepGame(game, 1 / 60);
    assert.ok(game.events.some((one) => one.type === event), type);
  }
  const { game, burger } = flying("saioua");
  assert.equal(useAbility(game), true);
  assert.ok(burger.springs);
});

test("the words of the logo have tricks of their own, and both end as they began", () => {
  const moves = (word) => [0, 1, 2, 3, 4, 5].map((index) => logoMove(word, index, 1 - index * 0.4));
  assert.notDeepEqual(moves("sloppy"), moves("burger"));
  assert.ok(EFFECTS.logo && EFFECTS.stack);
  const layers = logoLayers("burger");
  for (const { frames } of [...moves("sloppy"), ...moves("burger"), ...layers]) {
    const offsets = frames.flatMap(({ offset }) => (offset === undefined ? [] : [offset]));
    assert.deepEqual(offsets, [...offsets].sort((one, other) => one - other));
  }
  for (const { frames } of [...moves("sloppy"), ...moves("burger")]) assert.deepEqual([frames[0].transform, frames.at(-1).transform], ["none", "none"]);
  // Six letters, six layers that are gone again at the end
  assert.equal(new Set(layers.map(({ style }) => style.background)).size, 6);
  assert.ok(layers.every(({ frames }) => frames[0].opacity === 0 && frames.at(-1).opacity === 0));
  assert.deepEqual(logoLayers("sloppy"), []);
});

test("the title of the Laos game has the rag of the first game, in the notes of the khaen", () => {
  const { bars, basses } = LAOS_SONGS.title;
  assert.equal(bars.length, RAG.length);
  assert.equal(basses.length, RAG.length);
  RAG.forEach(([, melody], bar) => melody.forEach((key, step) => {
    const own = bars[bar][step];
    // The same strokes; a note its scale does not have goes to one beside it.
    assert.equal(Boolean(own), Boolean(key), `bar ${bar}, ${step}`);
    assert.ok(Math.abs(own - key) <= 2, `bar ${bar}, ${step}`);
    if (own) assert.ok([0, 2, 4, 7, 9].includes(own % 12), `bar ${bar}, ${step}`);
  }));
  // The bass moves with the chords.
  const low = (bar) => TUNES.laosTitle.arrange(1, OPENING_BARS + bar).filter(({ voice, key }) => voice === "phin" && key < 55).map(({ key }) => key);
  assert.deepEqual([low(0)[0], low(1)[0], low(2)[0], low(3)[0]], [48, 45, 50, 43]);
});

test("the title of the Laos game is a festival: faster than the rag, with people who cheer and answer", () => {
  const { beat, arrange } = TUNES.laosTitle;
  assert.ok(beat < TUNES.menu.beat && beat < TUNES.play.beat && 60 / beat > 150);
  const opening = Array.from({ length: OPENING_BARS }, (_, bar) => arrange(beat, bar));
  const score = Array.from({ length: FESTIVAL_BARS }, (_, bar) => arrange(beat, OPENING_BARS + bar));
  const said = (bar) => score[bar].filter(({ made }) => made).map(({ voice }) => voice.replace("crowd.", ""));
  // Every note of the khaen, the lute and the wooden bars is in its lai, that of the people's bars too.
  for (const { voice, key } of [...opening, ...score].flat()) if (["khaen", "phin", "lanat", "crowd.leader", "crowd.choir"].includes(voice)) assert.ok(LAI.title.includes(key % 12), `${voice} ${key}`);
  // The melody is the one of the title, bar by bar.
  LAOS_SONGS.title.bars.forEach((melody, bar) => {
    const heard = new Set(score[bar].filter(({ voice, gain }) => voice === "khaen" && gain > 0.07).map(({ at, key }) => `${Math.round((at / beat) * 2)}:${key}`));
    assert.deepEqual([...heard], melody.flatMap((key, step) => (key ? [`${step}:${key}`] : [])), `bar ${bar}`);
  });
  // Before it a khaen and people who sing, slowly; what plays beside them stays below the voices.
  const level = (part) => part.reduce((sum, { gain }) => sum + gain, 0);
  assert.ok(opening[0].every(({ voice }) => ["khaen", "khong", "noise"].includes(voice)), "nothing that has to be computed first");
  for (const bar of [1, 2, 3]) {
    const [people, band] = [true, false].map((made) => Math.max(...opening[bar].filter((one) => Boolean(one.made) === made).map(({ gain }) => gain)));
    assert.ok(people > band * 2, `bar ${bar}`);
  }
  // From there it grows with every bar and becomes faster, up to the dance.
  for (const bar of [4, 5, 6]) assert.ok(level(opening[bar]) > level(opening[bar - 1]), `bar ${bar}`);
  assert.ok(level(score[0]) > level(opening[7]));
  const paces = Array.from({ length: OPENING_BARS + 1 }, (_, bar) => barLength("laosTitle", bar));
  for (let bar = 1; bar < paces.length; bar += 1) assert.ok(paces[bar] <= paces[bar - 1] && paces[bar] > paces[bar - 1] * 0.94, `bar ${bar}`);
  assert.ok(paces.at(-1) < paces[0] && barLength("laosTitle", 20) === beat * 4);
  // Nothing stops for the shouts: the drums, the bass, the lute and the khaen play on beneath them, and
  // the cheer before the dance lasts into it.
  const steps = (part) => new Set(part.filter(({ voice }) => voice === "drum").map(({ at }) => Math.floor(at / beat + 1e-6))).size;
  for (const [bar, part] of [...opening.slice(5), ...score].entries()) assert.equal(steps(part), 4, `bar ${bar + 5}`);
  for (const part of [opening[7], score[22], score[23]]) for (const voice of ["khaen", "phin", "lanat"]) assert.ok(part.some((one) => one.voice === voice && one.at >= beat * 2), voice);
  for (const part of [opening[7], score[23]]) assert.ok(part.some(({ voice, at, len }) => voice === "crowd.cheer" && at > 0 && at + len > beat * 5));
  assert.ok(!opening.slice(0, 6).flat().some(({ voice }) => voice === "crowd.cheer"));
  // One sings a line and all repeat it, before the race and in the middle of the dance.
  const sung = (part, who) => part.filter(({ voice }) => voice === `crowd.${who}`).map(({ key }) => key);
  for (const [one, two] of [[opening[1], opening[2]], [opening[3], opening[4]], [score[16], score[18]], [score[17], score[19]], [score[20], score[21]]]) {
    assert.ok(sung(one, "leader").length && !sung(one, "choir").length);
    assert.deepEqual(sung(two, "choir"), sung(one, "leader"));
  }
  assert.deepEqual(sung(opening[5], "choir"), sung(opening[5], "leader"));
  // At the end everybody sings the rag from its beginning.
  for (let bar = 0; bar < 8; bar += 1) assert.deepEqual(sung(score[24 + bar], "choir"), LAOS_SONGS.title.bars[bar].filter(Boolean));
  for (const bar of [0, 8, 24]) assert.ok(arrange(beat, OPENING_BARS + bar).some(({ voice }) => voice === "crowd.cheer"));
  assert.ok(score.every((_, bar) => said(bar).includes("claps")));
  assert.deepEqual(Object.keys(CROWD).filter((name) => !score.flat().some(({ voice }) => voice === `crowd.${name}`)), []);
  // A note is as long as its sound, or it would break off.
  for (const [name, { make, fixed }] of Object.entries(CROWD)) if (fixed) assert.ok(Math.abs(make(8000)[0].length / 8000 - CROWD_SECONDS[name]) < 0.01, name);
});

test("the third word of the logo is drawn, letter by letter, and can be there several times", async () => {
  const { LAOS_SASH, laosLetter } = await import("../src/burger-laos-word.js");
  const letters = [..."Laos"].map(laosLetter);
  assert.equal(new Set(letters).size, 4);
  for (const picture of [...letters, LAOS_SASH]) {
    assert.match(picture, /^<svg [^>]*aria-hidden="true">.*<\/svg>$/);
    assert.doesNotMatch(picture, / id=|url\(|NaN|undefined/);
  }
  // The flower turns round while the others sway, and ends as it began.
  const [sway, bloom] = [1, 2].map((index) => logoMove("laos", index, 0, "laos").frames);
  assert.notDeepEqual(sway, bloom);
  assert.match(bloom.at(-2).transform, /rotate\(720deg\)/);
});
