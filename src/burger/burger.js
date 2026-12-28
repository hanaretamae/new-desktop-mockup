// Rules and physics of the game Sloppy Burger, free of the DOM and of chance:
// the same shots always end the same way. Lengths are in world units (the
// stage is WORLD.width wide), y points down, times are in seconds.
import { EPISODES, LEVELS, WORLD, episodesOf, landIndex, nextEpisode, nextLevel, placeOf } from "./burger-levels.js";
import { landBoxes, landOf } from "./burger-land.js";

export { EPISODES, LEVELS, WORLD, episodesOf, landIndex, nextEpisode, nextLevel, placeOf };
export const SLING = { x: 168, y: 352, reach: 104, power: 6.5 };
const FARTHER = 0.00036;
// Beyond these edges things vanish, but not at once: what still moves there may come back down the
// slope for `GRACE` seconds. Behind `end` there is no land any more. A foe that comes to rest out
// of the reach of the fork has run away and is gone, too.
// The edges for a burger are nearer, about where the camera sees the last of it.
export const FAR = { left: -1500, right: 3000, reach: 1310, burger: 1700, back: -750, end: { left: -2300, right: 3200 } };
export const GRACE = 3;
const GRAVITY = 900;
// Burgers fall more slowly until they hit something, so they can be followed
// with the eyes and still fly far.
const AIR_GRAVITY = 470;
const STEP = 1 / 120;
const ITERATIONS = 14;
// With the last burger the level waits so many seconds at the most, and longer while it or a foe still moves.
const FLIGHT_LIMIT = 9;
const LONGEST_FLIGHT = 14;
// Before that the next burger does not wait until all is still: it is ready once nothing that counts has happened for
// `QUIET` seconds (isStirring), or `TURN_LIMIT` after its first hit. What trembles or rolls slowly goes on meanwhile;
// only the burger itself is waited for until it has all but stopped, as it may still push something.
const QUIET = 0.6;
const TURN_LIMIT = 7;
const SLOW = 75;
// So long the end of a level can be looked at before the result: after the last foe, and after the last burger.
const WON_PAUSE = 1.5;
const LOST_PAUSE = 1.4;
const SLOW_BURGER = 22;
// How fast something has to be stopped or pushed before it hurts.
const HURT_SPEED = 130;

// What the burgers can do once, in the air: see useAbility.
export const BURGERS = {
  classic: { r: 19 },
  cheese: { r: 19 },
  chicken: { r: 18 },
  big: { r: 27 },
  fish: { r: 19 },
  // Those of Laos: minced meat with herbs, a sausage, fish in a leaf, a baguette, sticky rice
  laap: { r: 19 },
  saioua: { r: 19 },
  mok: { r: 18 },
  jee: { r: 20 },
  niao: { r: 27 },
  // Those of the fourth episodes: shrimps from the ship, and rice noodles (khao poon)
  shrimp: { r: 19 },
  poon: { r: 19 },
};
// All of these have to go.
export const FOES = ["pickle", "onion", "chili", "eggplant", "garlic", "pumpkin", "kheua", "lime", "phet", "papaya", "jackfruit", "corn", "durian"];

// `blast` goes off when the thing breaks; `bounce` throws back what lands.
const MATERIALS = {
  wafer: { density: 0.6, health: 190, friction: 0.6, points: 100 },
  cheese: { density: 1.4, health: 620, friction: 0.75, points: 200 },
  soda: { density: 0.9, health: 130, friction: 0.6, points: 300, blast: { radius: 125, power: 560 } },
  jelly: { density: 1, health: Infinity, friction: 0.3, points: 0, bounce: 0.92 },
  board: { density: 1, health: Infinity, friction: 0.8, points: 0 },
  spatula: { density: 1, health: Infinity, friction: 0.5, points: 0 },
  pickle: { density: 0.8, health: 150, friction: 0.7, points: 1000 },
  onion: { density: 0.8, health: 150, friction: 0.7, points: 1500 },
  chili: { density: 0.8, health: 120, friction: 0.7, points: 1500, blast: { radius: 110, power: 480 } },
  eggplant: { density: 0.9, health: 1700, friction: 0.8, points: 5000 },
  garlic: { density: 0.8, health: 170, friction: 0.7, points: 1500 },
  pumpkin: { density: 0.9, health: 2000, friction: 0.8, points: 6000 },
  pin: { density: 1.6, health: Infinity, friction: 0.7, points: 0 },
  pan: { density: 2, health: Infinity, friction: 0.4, points: 0 },
  spoon: { density: 0.7, health: Infinity, friction: 0.7, points: 0 },
  glass: { density: 1, health: Infinity, friction: 0.2, points: 0 },
  belt: { density: 1, health: Infinity, friction: 0.9, points: 0 },
  // Throws up whatever comes down on it, at this speed
  toaster: { density: 1, health: Infinity, friction: 0.6, points: 0, bounce: 1, pop: 560 },
  // The deep freeze: blocks that break, shelves that hold nothing
  ice: { density: 0.9, health: 330, friction: 0.03, points: 150 },
  floe: { density: 1, health: Infinity, friction: 0.02, points: 0 },
  // Laos. A round eggplant, a lime that comes apart in halves, a chili whose heat makes others jump
  kheua: { density: 0.8, health: 150, friction: 0.7, points: 1000 },
  lime: { density: 0.8, health: 170, friction: 0.6, points: 1500 },
  phet: { density: 0.8, health: 120, friction: 0.7, points: 1500, heat: { radius: 130, power: 300 } },
  papaya: { density: 0.9, health: 1700, friction: 0.8, points: 5000 },
  jackfruit: { density: 0.9, health: 2000, friction: 0.8, points: 6000 },
  bamboo: { density: 0.5, health: 210, friction: 0.6, points: 100 },
  // For sticky rice, woven
  basket: { density: 0.7, health: 460, friction: 0.8, points: 200 },
  lantern: { density: 0.5, health: 90, friction: 0.6, points: 150 },
  kataw: { density: 0.7, health: Infinity, friction: 0.7, points: 0, bounce: 0.7 },
  boule: { density: 2.6, health: Infinity, friction: 0.7, points: 0 },
  gong: { density: 2.2, health: Infinity, friction: 0.5, points: 0, bounce: 0.9 },
  teak: { density: 1, health: Infinity, friction: 0.8, points: 0 },
  raft: { density: 1, health: Infinity, friction: 0.8, points: 0 },
  shuttle: { density: 1, health: Infinity, friction: 0.5, points: 0 },
  pestle: { density: 1, health: Infinity, friction: 0.5, points: 0 },
  wheel: { density: 1, health: Infinity, friction: 0.7, points: 0 },
  stone: { density: 1, health: Infinity, friction: 0.7, points: 0 },
  river: { density: 1, health: Infinity, friction: 0.9, points: 0 },
  drum: { density: 1, health: Infinity, friction: 0.4, points: 0, bounce: 0.92 },
  parasol: { density: 1, health: Infinity, friction: 0.3, points: 0, bounce: 0.8 },
  // The ship: cargo, what rolls, a bell that lets go of all that is latched, a hatch it opens
  crate: { density: 0.6, health: 260, friction: 0.6, points: 100 },
  barrel: { density: 0.7, health: 420, friction: 0.6, points: 150 },
  bell: { density: 1, health: Infinity, friction: 0.4, points: 0 },
  hatch: { density: 1, health: Infinity, friction: 0.7, points: 0 },
  // Pops off its cob when it is hit hard (`BURSTS`)
  corn: { density: 0.9, health: 1900, friction: 0.8, points: 6000 },
  popcorn: { density: 0.3, health: 70, friction: 0.6, points: 50, bounce: 0.5 },
  // The lagoon: a balloon that carries something, until it is touched this hard
  balloon: { density: 1, health: 1, friction: 0.4, points: 300, fragile: 50 },
  durian: { density: 1, health: 2000, friction: 0.8, points: 6000 },
  burger: { density: 2.8, health: Infinity, friction: 0.6, points: 0 },
};
const FIXED = ["jelly", "floe", "board", "spatula", "glass", "belt", "toaster", "teak", "raft", "shuttle", "pestle", "wheel", "stone", "river", "drum", "parasol", "bell", "hatch", "balloon"];
// Abilities
const SAUCE = { radius: 150, friction: 0.03, damage: 0.5 };
const STRING = { reach: 260, force: 7000, seconds: 0.9 };
const FLAP = { times: 3, speed: 330 };
const FLOP = { speed: 900, radius: 300, power: 520 };
const BUBBLE = { reach: 250, seconds: 1.5, speed: 190 };
const SNEEZE = { radius: 190, power: 380 };
const COIL = { times: 4, bounce: 0.95 };
// The leaf closes for `seconds`; only then does it hurt.
const LEAF = { reach: 260, damage: 0.5, speed: 420, seconds: 0.95 };
const WAVE = { reach: 420, high: 120, power: 420 };
// Strands hold what is near for `seconds` and draw it in; then the rice is pressed together.
export const STICKY = { radius: 230, power: 460, seconds: 0.95, damage: 138, most: 9 };
// The whole table tips, `push` of the weight goes sideways, and comes back.
export const TILT = { seconds: 1.5, push: 0.32 };
// A noodle is thrown up and ahead, and holds. The burger swings on it and is let go past its lowest point.
export const NOODLE = { length: 165, ahead: 0.8, up: 0.6, speed: 400, seconds: 1.6, release: 0.77 };
const RING_SPEED = 90;
const HATCH_SECONDS = 0.35;
const RIDE = { start: 50, force: 700, speed: 460 };
// Masters that answer: each time another quarter of their health is gone, one throws popcorn about, and the other
// smells so strongly that all around are pushed away.
const BURSTS = { corn: { times: 3, count: 4 }, durian: { times: 3, radius: 190, power: 300 } };
const PEEL_POINTS = 500;


function makeBody(id, spec) {
  const material = MATERIALS[spec.kind];
  const area = spec.r ? Math.PI * spec.r * spec.r : spec.w * spec.h;
  const mass = (area * material.density) / 1000;
  const inertia = spec.r ? 0.5 * mass * spec.r * spec.r : (mass * (spec.w ** 2 + spec.h ** 2)) / 12;
  const fixed = FIXED.includes(spec.kind);
  return {
    id,
    kind: spec.kind,
    type: spec.type,
    layers: spec.layers || 0,
    boss: Boolean(spec.boss),
    move: spec.move && { ...spec.move, x: spec.x, y: spec.y },
    bounce: material.bounce || 0,
    pop: material.pop || 0,
    belt: spec.belt || 0,
    // Turns by itself, in radians a second
    spin: spec.spin || 0,
    // How often a sausage still springs back
    springs: 0,
    hang: spec.hang ? { ...spec.hang } : null,
    cloves: spec.cloves || 0,
    // How often a master has answered (`BURSTS`)
    bursts: 0,
    // How far a hatch opens, and how far it has
    slide: spec.slide || 0,
    slid: spec.slide ? { x: spec.x, done: 0, open: false } : null,
    // Seconds left in a bubble
    bubble: 0,
    x: spec.x,
    y: spec.y,
    a: spec.a || 0,
    vx: spec.vx || 0,
    vy: spec.vy || 0,
    w: 0,
    r: spec.r || 0,
    hw: (spec.w || 0) / 2,
    hh: (spec.h || 0) / 2,
    // A spoon only turns on its pivot.
    invMass: fixed || spec.kind === "spoon" ? 0 : 1 / mass,
    invInertia: fixed ? 0 : 1 / inertia,
    health: spec.health || material.health,
    maxHealth: spec.health || material.health,
    friction: material.friction,
    thrown: Boolean(spec.thrown),
    // Thrown and nothing hit yet
    airborne: Boolean(spec.thrown),
  };
}

const GROUND = { id: -1, kind: "ground", x: WORLD.width / 2, y: WORLD.ground + 200, a: 0, vx: 0, vy: 0, w: 0, r: 0, hw: 4000, hh: 200, invMass: 0, invInertia: 0, friction: 0.8 };

export function createGame(levelIndex = 0) {
  const level = LEVELS[levelIndex];
  const outlines = landOf(placeOf(level), level.bodies, landIndex(level), level.wide);
  return {
    // How much longer the table is than that of most levels
    wide: level.wide || 0,
    levelIndex,
    phase: "aim", // aim | flying | won | lost
    burgers: level.burgers.length,
    steam: level.steam || [],
    wind: level.wind || [],
    prize: level.prize || null,
    // The slopes at both ends, to be drawn and to stand on
    outlines,
    land: landBoxes(outlines),
    // Melted cheese between a burger and what it has caught
    string: null,
    // Strands of sticky rice from a burger to what they hold
    rice: null,
    // The table as it tips, and the noodle a burger swings on
    tilt: null,
    noodle: null,
    flaps: 0,
    // For what moves by itself
    clock: 0,
    score: 0,
    bodies: level.bodies.map((spec, index) => makeBody(index, spec)),
    nextId: level.bodies.length,
    awake: false,
    flight: 0,
    calm: 0,
    ready: false,
    events: [],
    rest: 0,
  };
}

// A pull on the sling, shortened to its reach. Pulling back shoots forward.
export function clampPull(dx, dy) {
  const length = Math.hypot(dx, dy);
  const scale = length > SLING.reach ? SLING.reach / length : 1;
  return { dx: dx * scale, dy: dy * scale };
}

// The fork of a longer table throws as much farther.
const powerOf = (wide = 0) => SLING.power * (1 + wide * FARTHER);

export function flightPath(pull, points = 14, interval = 0.097, wide = 0) {
  const vx = -pull.dx * powerOf(wide);
  const vy = -pull.dy * powerOf(wide);
  return Array.from({ length: points }, (_, index) => {
    const time = (index + 1) * interval;
    return { x: SLING.x + pull.dx + vx * time, y: SLING.y + pull.dy + vy * time + (AIR_GRAVITY * time * time) / 2 };
  });
}

const hasFoes = (game) => game.bodies.some((body) => FOES.includes(body.kind));

export function launch(game, dx, dy) {
  const pull = clampPull(dx, dy);
  // With the last foe gone the level is as good as won.
  if (game.phase !== "aim" || !hasFoes(game) || Math.hypot(pull.dx, pull.dy) < 12) return false;
  const [type] = waitingBurgers(game);
  addThrown(game, {
    kind: "burger",
    type,
    r: BURGERS[type].r,
    x: SLING.x + pull.dx,
    y: SLING.y + pull.dy,
    vx: -pull.dx * powerOf(game.wide),
    vy: -pull.dy * powerOf(game.wide),
  });
  game.burgers -= 1;
  game.phase = "flying";
  game.flight = 0;
  game.calm = 0;
  game.quiet = 0;
  game.landed = 0;
  game.ending = 0;
  game.ready = true;
  game.flaps = FLAP.times;
  return true;
}

// Pushes away and hurts what is near. Heavy things move less.
function blastAt(game, x, y, { radius, power }, source = null) {
  game.awake = true;
  game.events.push({ type: "blast", x, y, radius });
  for (const body of game.bodies) {
    const distance = Math.hypot(body.x - x, body.y - y) || 1;
    if (body === source || !body.invMass || distance > radius) continue;
    const speed = power * (1 - (distance / radius) * 0.7) * Math.min(1, Math.sqrt(1.4 * body.invMass));
    body.vx += ((body.x - x) / distance) * speed;
    body.vy += ((body.y - y) / distance) * speed - speed * 0.2;
    body.health -= speed;
  }
}

const loose = (game, burger, radius) => game.bodies.filter((body) => !body.thrown && body.invMass && Math.hypot(body.x - burger.x, body.y - burger.y) < radius);

// Hot, but it breaks nothing by itself: all around jump.
function heatAt(game, { x, y }, { radius, power }, source) {
  game.events.push({ type: "spicy", x, y, radius });
  for (const body of loose(game, { x, y }, radius)) {
    if (body === source) continue;
    const near = 1 - Math.hypot(body.x - x, body.y - y) / radius;
    body.vy -= power * (0.5 + near * 0.5);
    body.vx += (Math.sign(body.x - x) || 1) * power * 0.35;
  }
}

// Throws up everything that stands near where the big burger lands.
function quake(game, x) {
  game.events.push({ type: "quake", x, y: WORLD.ground, radius: FLOP.radius });
  for (const body of game.bodies) {
    const near = 1 - Math.abs(body.x - x) / FLOP.radius;
    if (!body.invMass || body.thrown || near <= 0) continue;
    body.vy -= FLOP.power * near;
    body.vx += Math.sign(body.x - x) * FLOP.power * 0.35 * near;
    body.health -= FLOP.power * 0.6 * near;
  }
}

const ABILITIES = {
  // The sloppy part: sauce over everything near, which gets soft and so
  // slippery that nothing holds.
  classic(game, burger) {
    game.awake = true;
    for (const body of game.bodies) {
      if (body.thrown || Math.hypot(body.x - burger.x, body.y - burger.y) > SAUCE.radius) continue;
      body.sauced = true;
      body.friction = SAUCE.friction;
      body.health *= SAUCE.damage;
    }
    game.ready = false;
    return { type: "spill", radius: SAUCE.radius };
  },
  // Throws a string of melted cheese, at a foe if one is in reach, and the
  // two pull each other together.
  cheese(game, burger) {
    const distance = (body) => Math.hypot(body.x - burger.x, body.y - burger.y);
    const near = game.bodies.filter((body) => !body.thrown && distance(body) < STRING.reach).sort((one, other) => distance(one) - distance(other));
    const caught = near.find((body) => FOES.includes(body.kind)) || near[0];
    // Nothing to hold on to: it may try again.
    if (!caught) return null;
    game.awake = true;
    game.string = { from: burger.id, to: caught.id, left: STRING.seconds };
    game.ready = false;
    return { type: "string" };
  },
  // Not much of a flier, but it does flap.
  chicken(game, burger) {
    burger.vy = -FLAP.speed;
    game.flaps -= 1;
    game.ready = game.flaps > 0;
    return { type: "flap" };
  },
  // Blows a bubble around a foe, or else a thing, which floats up until it bursts.
  fish(game, burger) {
    const distance = (body) => Math.hypot(body.x - burger.x, body.y - burger.y);
    const near = game.bodies.filter((body) => !body.thrown && body.invMass && distance(body) < BUBBLE.reach).sort((one, other) => distance(one) - distance(other));
    const caught = near.find((body) => FOES.includes(body.kind)) || near[0];
    if (!caught) return null;
    game.awake = true;
    caught.bubble = BUBBLE.seconds;
    caught.hang = null;
    game.ready = false;
    return { type: "bubble", x: caught.x, y: caught.y };
  },
  // The toasted rice in it tickles: everyone near has to sneeze.
  laap(game, burger) {
    game.awake = true;
    for (const body of loose(game, burger, SNEEZE.radius)) {
      const near = 1 - (Math.hypot(body.x - burger.x, body.y - burger.y) / SNEEZE.radius) * 0.5;
      body.vx += (Math.sign(body.x - burger.x) || 1) * SNEEZE.power * 0.7 * near;
      body.vy -= SNEEZE.power * near;
      body.health -= SNEEZE.power * 0.2;
    }
    game.ready = false;
    return { type: "sneeze", radius: SNEEZE.radius };
  },
  // A sausage in a coil: from now on it springs off whatever it hits.
  saioua(game, burger) {
    burger.springs = COIL.times;
    burger.bounce = COIL.bounce;
    game.ready = false;
    return { type: "coil" };
  },
  // Wraps the next foe up in a banana leaf. As a parcel it can hold on to nothing.
  mok(game, burger) {
    const [caught] = loose(game, burger, LEAF.reach).filter((body) => FOES.includes(body.kind)).sort((one, other) => Math.hypot(one.x - burger.x, one.y - burger.y) - Math.hypot(other.x - burger.x, other.y - burger.y));
    if (!caught) return null;
    game.awake = true;
    // `wrapped` is how far the leaf has closed, from 0 to 1.
    Object.assign(caught, { wrapped: 0, thrownTo: Math.sign(caught.x - burger.x) || 1, hang: null, friction: 0.05 });
    game.ready = false;
    return { type: "wrap", x: caught.x, y: caught.y };
  },
  // As long as a racing boat, and like one it has a wave running before it.
  jee(game, burger) {
    game.awake = true;
    for (const body of game.bodies) {
      const far = body.x - burger.x;
      if (body.thrown || !body.invMass || far < -20 || far > WAVE.reach || body.y < WORLD.ground - WAVE.high) continue;
      const near = 1 - (Math.max(0, far) / WAVE.reach) * 0.6;
      body.vx += WAVE.power * near;
      body.vy -= WAVE.power * 0.45 * near;
      body.health -= WAVE.power * 0.25 * near;
    }
    burger.vy = Math.min(burger.vy, -60);
    game.ready = false;
    return { type: "wave", y: WORLD.ground, radius: WAVE.reach };
  },
  // Sticky rice: it stays in the air, throws out strands, and everything near clings to it. Foes come first.
  niao(game, burger) {
    const far = (body) => Math.hypot(body.x - burger.x, body.y - burger.y) - (FOES.includes(body.kind) ? STICKY.radius : 0);
    const caught = loose(game, burger, STICKY.radius).sort((one, other) => far(one) - far(other)).slice(0, STICKY.most);
    if (!caught.length) return null;
    game.awake = true;
    for (const body of caught) Object.assign(body, { hang: null, riced: 0 });
    game.rice = { from: burger.id, to: caught.map(({ id }) => id), done: 0 };
    game.ready = false;
    return { type: "stick", radius: STICKY.radius };
  },
  // So many shrimps on one side: the table tips the way it flies, and whatever can roll or slide does.
  shrimp(game, burger) {
    game.awake = true;
    game.tilt = { side: Math.sign(burger.vx) || 1, done: 0 };
    game.ready = false;
    return { type: "tilt", side: game.tilt.side };
  },
  // Throws a noodle around a cloud and swings on it, down and up again, as fast as it was.
  poon(game, burger) {
    const side = Math.sign(burger.vx) || 1;
    const speed = Math.max(NOODLE.speed, Math.hypot(burger.vx, burger.vy));
    game.noodle = { from: burger.id, side, x: burger.x + side * NOODLE.ahead * NOODLE.length, y: burger.y - NOODLE.up * NOODLE.length, left: NOODLE.seconds };
    burger.vx = side * NOODLE.up * speed;
    burger.vy = NOODLE.ahead * speed;
    game.ready = false;
    return { type: "noodle", side };
  },
  // Belly first, straight down
  big(game, burger) {
    burger.vx = 0;
    burger.vy = FLOP.speed;
    burger.w = 0;
    burger.a = 0;
    burger.flop = true;
    game.ready = false;
    return { type: "flop" };
  },
};

// Works in the air, before the first hit.
export function useAbility(game) {
  const burger = game.bodies.find((body) => body.kind === "burger");
  if (game.phase !== "flying" || !game.ready || !burger) return false;
  const { x, y } = burger;
  const event = ABILITIES[burger.type](game, burger);
  if (event) game.events.push({ x, y, ...event });
  return Boolean(event);
}

function pullString(game) {
  const { string } = game;
  if (!string) return;
  const from = game.bodies.find((body) => body.id === string.from);
  const to = game.bodies.find((body) => body.id === string.to);
  string.left -= STEP;
  const distance = from && to ? Math.hypot(to.x - from.x, to.y - from.y) : 0;
  if (string.left <= 0 || distance <= (from?.r ?? 0) + (to?.r || Math.min(to?.hw ?? 0, to?.hh ?? 0)) + 4) {
    game.string = null;
    return;
  }
  const push = STRING.force * STEP;
  const nx = (to.x - from.x) / distance;
  const ny = (to.y - from.y) / distance;
  from.vx += nx * push * from.invMass;
  from.vy += ny * push * from.invMass;
  to.vx -= nx * push * to.invMass;
  to.vy -= ny * push * to.invMass;
}

// Draws in what the strands hold, and presses it at the end.
function pullRice(game) {
  const { rice } = game;
  if (!rice) return;
  const from = game.bodies.find((body) => body.id === rice.from);
  rice.done = Math.min(1, rice.done + STEP / STICKY.seconds);
  const caught = game.bodies.filter((body) => rice.to.includes(body.id));
  if (!from) {
    game.rice = null;
    return;
  }
  const hold = 1 - Math.exp(-STEP * 9);
  from.vx -= from.vx * hold;
  from.vy -= from.vy * hold + (from.airborne ? AIR_GRAVITY : GRAVITY) * STEP;
  for (const body of caught) {
    const [dx, dy] = [from.x - body.x, from.y - body.y];
    const far = Math.hypot(dx, dy) || 1;
    body.riced = rice.done;
    // The strands have to get there first.
    if (rice.done < 0.18) continue;
    const speed = Math.min(STICKY.power, Math.max(0, far - from.r - (body.r || Math.min(body.hw, body.hh))) * 7);
    const grip = hold * Math.min(1, Math.sqrt(1.4 * body.invMass));
    body.vx += ((dx / far) * speed - body.vx) * grip;
    body.vy += ((dy / far) * speed - body.vy) * grip - GRAVITY * STEP * Math.min(1, body.invMass);
  }
  if (rice.done < 1) return;
  for (const body of caught) body.health -= STICKY.damage;
  game.rice = null;
  game.events.push({ type: "press", x: from.x, y: from.y, radius: STICKY.radius * 0.6 });
}

// How far the table is tipped, from -1 to 1
export function tiltOf({ tilt }) {
  if (!tilt) return 0;
  const ease = (way) => way * way * (3 - 2 * way);
  return tilt.side * ease(Math.min(1, tilt.done / 0.22, (1 - tilt.done) / 0.28));
}

function tip(game) {
  const { tilt } = game;
  if (!tilt) return;
  const push = GRAVITY * TILT.push * tiltOf(game) * STEP;
  for (const body of game.bodies) if (body.invMass && !body.thrown && !(body.bubble > 0) && !isBeingWrapped(body)) body.vx += push;
  tilt.done += STEP / TILT.seconds;
  if (tilt.done >= 1) game.tilt = null;
}

function swingOnNoodle(game) {
  const { noodle } = game;
  if (!noodle) return;
  const burger = game.bodies.find((body) => body.id === noodle.from);
  noodle.left -= STEP;
  const [dx, dy] = burger ? [burger.x - noodle.x, burger.y - noodle.y] : [0, 0];
  if (!burger?.airborne || noodle.left <= 0 || dx * noodle.side > NOODLE.length * NOODLE.release) {
    game.noodle = null;
    if (burger?.airborne) game.events.push({ type: "letgo", x: burger.x, y: burger.y });
    return;
  }
  const far = Math.hypot(dx, dy) || 1;
  const away = (burger.vx * dx + burger.vy * dy) / far - (NOODLE.length - far) * 24;
  if (away <= 0) return;
  burger.vx -= (dx / far) * away;
  burger.vy -= (dy / far) * away;
}

// All that is latched falls, and the hatches open.
function ring(game, bell) {
  if (game.clock - (bell.rung ?? -9) < 0.5) return;
  bell.rung = game.clock;
  game.awake = true;
  game.events.push({ type: "bell", x: bell.x, y: bell.y });
  for (const body of game.bodies) {
    if (body.hang?.latch) body.hang = null;
    if (body.slid) body.slid.open = true;
  }
}

function burst(game, body) {
  const rule = BURSTS[body.kind];
  if (!rule || body.health <= 0 || body.bursts >= rule.times || body.health > body.maxHealth * (1 - (body.bursts + 1) / (rule.times + 1))) return;
  body.bursts += 1;
  if (body.kind === "durian") {
    game.events.push({ type: "stink", x: body.x, y: body.y, radius: rule.radius });
    for (const other of loose(game, body, rule.radius)) {
      if (other === body) continue;
      const near = 1 - (Math.hypot(other.x - body.x, other.y - body.y) / rule.radius) * 0.6;
      other.vx += (Math.sign(other.x - body.x) || 1) * rule.power * near;
      other.vy -= rule.power * 0.4 * near;
    }
    return;
  }
  game.events.push({ type: "salvo", x: body.x, y: body.y - body.r });
  for (let grain = 0; grain < rule.count; grain += 1) {
    const turn = -Math.PI * (0.2 + (0.6 * grain) / (rule.count - 1));
    const [cx, cy] = [Math.cos(turn), Math.sin(turn)];
    game.bodies.push(makeBody(game.nextId++, { kind: "popcorn", r: 10, x: body.x + cx * (body.r + 12), y: body.y + cy * (body.r + 12), vx: cx * 210, vy: cy * 300 }));
  }
}

// The leaf closes around what floats in it. Then it is tied, falls like a stone, and only now can it break.
const isBeingWrapped = (body) => body.wrapped < 1;

function wrap(game, body) {
  body.wrapped = Math.min(1, body.wrapped + STEP / LEAF.seconds);
  const hold = 1 - Math.exp(-STEP * 10);
  body.vx -= body.vx * hold;
  body.vy += (-46 - body.vy) * hold;
  body.w -= body.w * hold;
  body.a -= Math.sin(body.a) * hold * 0.6;
  if (body.wrapped < 1) return;
  body.health *= body.boss ? 0.8 : LEAF.damage;
  body.vy = LEAF.speed;
  body.vx = body.thrownTo * LEAF.speed * 0.4;
  game.events.push({ type: "tied", x: body.x, y: body.y });
}

// An ability that takes its time goes on: the turn waits for it.
const isActing = (game) => Boolean(game.rice) || Boolean(game.tilt) || game.bodies.some(isBeingWrapped);
// Nothing vanishes out of a leaf that still closes, or off the strands before the rice is pressed.
const isHeld = (game, body) => isBeingWrapped(body) || Boolean(game.rice?.to.includes(body.id));

function touchPrize(game) {
  const { prize } = game;
  if (!prize || !game.bodies.some((body) => body.thrown && Math.hypot(body.x - prize.x, body.y - prize.y) < body.r + prize.r)) return;
  game.prize = null;
  game.events.push({ type: "prize", x: prize.x, y: prize.y });
}

function addThrown(game, spec) {
  game.bodies.push(makeBody(game.nextId++, { ...spec, thrown: true }));
}

// Which burgers a level has is only told once it has been won.
export const knownBurgers = ({ burgers }, stars) => (stars ? [...new Set(burgers)] : []);

// The kinds of burger still to be shot, the next one first.
export function waitingBurgers(game) {
  const all = LEVELS[game.levelIndex].burgers;
  return all.slice(all.length - game.burgers);
}

// The best results, with a new one taken in.
export function keepBest(best, levelIndex, { stars, score }) {
  return best.map((value, index) => (index === levelIndex ? { stars: Math.max(value.stars, stars), score: Math.max(value.score, score) } : value));
}

// As they are stored: by the name of the level, so that others can be added between them. What is
// read may be anything.
export const storedBest = (best) => Object.fromEntries(LEVELS.flatMap(({ name }, index) => (best[index].stars ? [[name, best[index]]] : [])));
export const readBest = (stored) => LEVELS.map(({ name }) => {
  const { stars, score } = stored?.[name] ?? {};
  return [1, 2, 3].includes(stars) && Number.isSafeInteger(score) && score >= 0 ? { stars, score } : { stars: 0, score: 0 };
});

export const leftoverPoints = (game) => game.burgers * 500;
export const foesLeft = (game) => game.bodies.filter((body) => FOES.includes(body.kind)).map((body) => body.kind);

// What is left of the master of the level, from 1 to 0, or null without one
export function bossHealth(game) {
  const spec = LEVELS[game.levelIndex].bodies.find((body) => body.boss);
  if (!spec) return null;
  const body = game.bodies.find((other) => other.boss);
  return body ? (body.layers + Math.max(0, body.health / body.maxHealth)) / ((spec.layers || 0) + 1) : 0;
}

// When a result is shown: the seconds until star `index` (from 0) lands, and
// until the finale for all three, which follows the last one at once.
export const starAt = (index) => 0.96 + index * 0.34;
export const FINALE_AT = starAt(2) + 0.16;

export function starsFor(game) {
  return game.phase === "won" ? Math.min(3, game.burgers + 1) : 0;
}

// ---------- Contacts ----------

function corners(body) {
  const c = Math.cos(body.a);
  const s = Math.sin(body.a);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
    const px = sx * body.hw;
    const py = sy * body.hh;
    return { x: body.x + px * c - py * s, y: body.y + px * s + py * c };
  });
}

function edgeNormal(points, index) {
  const from = points[index];
  const to = points[(index + 1) % 4];
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  return { x: (to.y - from.y) / length, y: (from.x - to.x) / length };
}

function widestGap(points, others) {
  let best = { gap: -Infinity };
  for (let index = 0; index < 4; index += 1) {
    const normal = edgeNormal(points, index);
    const gap = Math.min(...others.map((point) => (point.x - points[index].x) * normal.x + (point.y - points[index].y) * normal.y));
    if (gap > best.gap) best = { gap, index, normal };
  }
  return best;
}

function clipEdge([first, second], origin, x, y) {
  const a = (first.x - origin.x) * x + (first.y - origin.y) * y;
  const b = (second.x - origin.x) * x + (second.y - origin.y) * y;
  const kept = [];
  if (a >= 0) kept.push(first);
  if (b >= 0) kept.push(second);
  if (a * b < 0) {
    const t = a / (a - b);
    kept.push({ x: first.x + (second.x - first.x) * t, y: first.y + (second.y - first.y) * t });
  }
  return kept;
}

function boxContact(a, b) {
  const pointsA = corners(a);
  const pointsB = corners(b);
  const gapA = widestGap(pointsA, pointsB);
  if (gapA.gap > 0) return null;
  const gapB = widestGap(pointsB, pointsA);
  if (gapB.gap > 0) return null;
  const flip = gapB.gap > gapA.gap + 0.5;
  const face = flip ? gapB : gapA;
  const reference = flip ? pointsB : pointsA;
  const incident = flip ? pointsA : pointsB;
  let facing = 0;
  let lowest = Infinity;
  for (let index = 0; index < 4; index += 1) {
    const normal = edgeNormal(incident, index);
    const dot = normal.x * face.normal.x + normal.y * face.normal.y;
    if (dot < lowest) [lowest, facing] = [dot, index];
  }
  const start = reference[face.index];
  const end = reference[(face.index + 1) % 4];
  const tx = -face.normal.y;
  const ty = face.normal.x;
  let edge = [incident[facing], incident[(facing + 1) % 4]];
  edge = clipEdge(edge, start, tx, ty);
  if (edge.length < 2) return null;
  edge = clipEdge(edge, end, -tx, -ty);
  const points = edge
    .map((point) => ({ x: point.x, y: point.y, depth: -((point.x - start.x) * face.normal.x + (point.y - start.y) * face.normal.y) }))
    .filter((point) => point.depth >= 0);
  if (!points.length) return null;
  const sign = flip ? -1 : 1;
  return { a, b, nx: face.normal.x * sign, ny: face.normal.y * sign, points };
}

function roundContact(a, round) {
  let nx;
  let ny;
  let depth;
  if (a.r) {
    const distance = Math.hypot(round.x - a.x, round.y - a.y) || 0.001;
    depth = a.r + round.r - distance;
    nx = (round.x - a.x) / distance;
    ny = (round.y - a.y) / distance;
  } else {
    const c = Math.cos(a.a);
    const s = Math.sin(a.a);
    const lx = (round.x - a.x) * c + (round.y - a.y) * s;
    const ly = -(round.x - a.x) * s + (round.y - a.y) * c;
    let px = Math.max(-a.hw, Math.min(a.hw, lx));
    let py = Math.max(-a.hh, Math.min(a.hh, ly));
    let ox = lx - px;
    let oy = ly - py;
    let distance = Math.hypot(ox, oy);
    if (distance === 0) {
      // The centre is inside: push out through the nearest side.
      if (a.hw - Math.abs(lx) < a.hh - Math.abs(ly)) [ox, oy, distance] = [Math.sign(lx) || 1, 0, -(a.hw - Math.abs(lx))];
      else [ox, oy, distance] = [0, Math.sign(ly) || 1, -(a.hh - Math.abs(ly))];
      px = lx;
      py = ly;
    } else {
      ox /= distance;
      oy /= distance;
    }
    depth = round.r - distance;
    nx = ox * c - oy * s;
    ny = ox * s + oy * c;
  }
  if (depth < 0) return null;
  return { a, b: round, nx, ny, points: [{ x: round.x - nx * round.r, y: round.y - ny * round.r, depth }] };
}

const canMove = (body) => body.invMass > 0 || body.invInertia > 0;

function findContacts(bodies, land) {
  const contacts = [];
  const all = [GROUND, ...land, ...bodies];
  const reach = all.map(({ r, hw, hh }) => r || Math.hypot(hw, hh));
  for (let i = 0; i < all.length; i += 1) {
    for (let j = Math.max(1, i + 1); j < all.length; j += 1) {
      const a = all[i];
      const b = all[j];
      if (a !== GROUND && (b.x - a.x) ** 2 + (b.y - a.y) ** 2 > (reach[i] + reach[j]) ** 2) continue;
      if (a === GROUND && b.y + reach[j] < WORLD.ground) continue;
      // A spoon rests on the ground only; its peg is there for the load.
      if (!a.invMass && !b.invMass && (a !== GROUND || !canMove(b))) continue;
      const contact = b.r ? roundContact(a, b) : a.r ? roundContact(b, a) : boxContact(a, b);
      if (contact) contacts.push(contact);
    }
  }
  return contacts;
}

function applyImpulse(contact, point, ix, iy) {
  const { a, b } = contact;
  a.vx -= ix * a.invMass;
  a.vy -= iy * a.invMass;
  a.w -= (point.ax * iy - point.ay * ix) * a.invInertia;
  b.vx += ix * b.invMass;
  b.vy += iy * b.invMass;
  b.w += (point.bx * iy - point.by * ix) * b.invInertia;
}

function relativeSpeed({ a, b }, point, x, y) {
  return (b.vx - b.w * point.by - a.vx + a.w * point.ay) * x + (b.vy + b.w * point.bx - a.vy - a.w * point.ax) * y;
}

// What hangs may come nearer to its hook, but not go farther from it.
function holdStrings(hanging) {
  for (const body of hanging) {
    const { x, y, length } = body.hang;
    const [dx, dy] = [body.x - x, body.y - y];
    const distance = Math.hypot(dx, dy) || 1;
    const away = (body.vx * dx + body.vy * dy) / distance - (length - distance) * (distance > length ? 24 : 1 / STEP);
    if (away <= 0) continue;
    body.vx -= (dx / distance) * away;
    body.vy -= (dy / distance) * away;
  }
}

function solve(contacts, hanging = []) {
  for (const contact of contacts) {
    const { a, b, nx, ny } = contact;
    contact.friction = Math.sqrt(a.friction * b.friction);
    for (const point of contact.points) {
      point.ax = point.x - a.x;
      point.ay = point.y - a.y;
      point.bx = point.x - b.x;
      point.by = point.y - b.y;
      const massAlong = (x, y) =>
        1 / (a.invMass + b.invMass + (point.ax * y - point.ay * x) ** 2 * a.invInertia + (point.bx * y - point.by * x) ** 2 * b.invInertia);
      point.normalMass = massAlong(nx, ny);
      point.tangentMass = massAlong(-ny, nx);
      const speed = relativeSpeed(contact, point, nx, ny);
      point.target = Math.min(120, (0.2 / STEP) * Math.max(0, point.depth - 0.4)) + (speed < -70 ? (a.pop && ny < -0.7 ? a.pop : -speed * (a.bounce || b.bounce || 0.22)) : 0);
      point.normal = 0;
      point.tangent = 0;
    }
  }
  for (let iteration = 0; iteration < ITERATIONS; iteration += 1) {
    for (const contact of contacts) {
      const { nx, ny } = contact;
      for (const point of contact.points) {
        const before = point.normal;
        point.normal = Math.max(0, before + (point.target - relativeSpeed(contact, point, nx, ny)) * point.normalMass);
        applyImpulse(contact, point, nx * (point.normal - before), ny * (point.normal - before));
        const limit = contact.friction * point.normal;
        const slid = point.tangent;
        point.tangent = Math.max(-limit, Math.min(limit, slid - (relativeSpeed(contact, point, -ny, nx) - (contact.a.belt || 0) - (contact.b.belt || 0)) * point.tangentMass));
        applyImpulse(contact, point, -ny * (point.tangent - slid), nx * (point.tangent - slid));
      }
    }
    holdStrings(hanging);
  }
}

function hurt(game, contacts) {
  for (const contact of contacts) {
    const push = contact.points.reduce((sum, point) => sum + point.normal, 0);
    for (const body of [contact.a, contact.b]) {
      const speed = push * body.invMass;
      if (speed > HURT_SPEED) body.health -= speed - HURT_SPEED;
      const other = body === contact.a ? contact.b : contact.a;
      const knock = push * other.invMass;
      if (body.kind === "bell" && knock > RING_SPEED) ring(game, body);
      if (MATERIALS[body.kind]?.fragile < knock) {
        body.health = 0;
        game.awake = true;
      }
      // What hangs on a line sets off along it.
      if (body.hang?.ride && !body.hang.speed && speed > RIDE.start) {
        body.hang.speed = 1;
        body.hang.way = 0;
        game.events.push({ type: "ride", x: body.x, y: body.y });
      }
      if (body.hang && speed > body.hang.hold) {
        body.hang = null;
        game.events.push({ type: "snap", x: body.x, y: body.y });
      }
      if (body.thrown && speed > 160) {
        const { x, y } = contact.points[0];
        const soft = contact.a.bounce || contact.b.bounce;
        game.events.push({ type: contact.a.pop ? "toast" : [contact.a, contact.b].some(({ kind }) => kind === "gong") ? "gong" : soft ? "bounce" : "splat", x, y, speed });
        // Too late after the first hit, but not after jelly.
        if (!soft) {
          game.ready = false;
          body.airborne = false;
        }
        if (body.springs && (body.springs -= 1) === 0) body.bounce = 0;
        if (body.flop) {
          body.flop = false;
          quake(game, body.x);
        }
      }
    }
  }
  for (const body of [...game.bodies]) {
    if (BURSTS[body.kind]) burst(game, body);
    if (body.health > 0 || isHeld(game, body)) continue;
    const { blast, heat } = MATERIALS[body.kind];
    // An onion loses its skin first.
    const points = body.layers ? PEEL_POINTS : MATERIALS[body.kind].points;
    game.score += points;
    game.events.push({ type: body.layers ? "peel" : "break", kind: body.kind, x: body.x, y: body.y, points, ...(body.wrapped && { wrapped: true }) });
    if (body.layers) game.bodies.push(makeBody(game.nextId++, { kind: body.kind, x: body.x, y: body.y, vx: body.vx * 0.4, vy: body.vy * 0.4, r: body.r * (body.boss ? 0.84 : 0.76), layers: body.layers - 1, ...(body.boss && { boss: true, health: body.maxHealth }) }));
    // Garlic falls apart, and so does a lime.
    for (let clove = 0; clove < body.cloves; clove += 1) {
      const side = clove - (body.cloves - 1) / 2;
      game.bodies.push(makeBody(game.nextId++, { kind: body.kind, x: body.x + side * 15, y: body.y - Math.abs(side) * 4, vx: body.vx * 0.3 + side * 90, vy: -190, r: body.kind === "garlic" ? 11 : Math.max(11, body.r * (body.boss ? 0.4 : 0.62)) }));
    }
    // Whatever a balloon has carried falls.
    if (body.kind === "balloon") for (const load of game.bodies) if (load.hang?.tied && load.hang.x === body.x && load.hang.y === body.y) load.hang = null;
    if (blast) blastAt(game, body.x, body.y, blast, body);
    if (heat) heatAt(game, body, heat, body);
  }
  game.bodies = game.bodies.filter((body) => isHeld(game, body) || (body.health > 0 && !leaves(game, body, isLost(body, game.wide))));
}

const isMoving = (body) => Math.hypot(body.vx, body.vy) >= 14 || Math.abs(body.w) >= 0.4;

// Beyond the edge for too long, or lying still there
function isLost(body, wide) {
  const { x, thrown } = body;
  if (x >= (thrown ? FAR.back : FAR.left) && x <= (thrown ? FAR.burger + wide : FAR.right)) {
    body.away = 0;
    return false;
  }
  body.away = (body.away || 0) + STEP;
  return x < FAR.end.left || x > FAR.end.right || body.away > GRACE || (body.away > 0.4 && !isMoving(body));
}

function leaves(game, body, gone) {
  if (gone && (body.thrown || FOES.includes(body.kind))) game.events.push({ type: "gone", kind: body.kind, x: body.x, y: body.y });
  return gone;
}

const dropRunaways = (game) => {
  game.bodies = game.bodies.filter((body) => !leaves(game, body, FOES.includes(body.kind) && body.x > FAR.reach + game.wide));
};

// Swings the fixed things that move, and lets them push.
function swing(game) {
  game.clock += STEP;
  for (const body of game.bodies) {
    if (body.spin) {
      body.w = body.spin;
      body.a += body.spin * STEP;
    }
    if (body.slid?.open && body.slid.done < 1) {
      body.slid.done = Math.min(1, body.slid.done + STEP / HATCH_SECONDS);
      body.x = body.slid.x + body.slide * body.slid.done;
    }
    // Down the line, faster and faster, and off at its end
    if (body.hang?.speed) {
      const { hang } = body;
      const long = Math.hypot(hang.ride.dx, hang.ride.dy);
      hang.speed = Math.min(RIDE.speed, hang.speed + RIDE.force * STEP);
      hang.way += hang.speed * STEP;
      hang.x += (hang.ride.dx / long) * hang.speed * STEP;
      hang.y += (hang.ride.dy / long) * hang.speed * STEP;
      if (hang.way >= long) {
        body.hang = null;
        game.events.push({ type: "snap", x: body.x, y: body.y });
      }
    }
    if (!body.move) continue;
    const { dx, dy, period, x, y } = body.move;
    const turn = (Math.PI * 2) / period;
    body.x = x + dx * Math.sin(game.clock * turn);
    body.y = y + dy * Math.sin(game.clock * turn);
    body.vx = dx * turn * Math.cos(game.clock * turn);
    body.vy = dy * turn * Math.cos(game.clock * turn);
  }
}

function sleep(game) {
  for (const body of game.bodies) if (canMove(body)) body.vx = body.vy = body.w = 0;
  game.awake = false;
}

function float(game, body) {
  body.vy += (-BUBBLE.speed - body.vy) * STEP * 6;
  body.vx *= 1 - STEP;
  body.bubble -= STEP;
  if (body.bubble <= 0) game.events.push({ type: "pop", x: body.x, y: body.y, r: body.r || body.hh });
}

function tick(game) {
  game.flight += STEP;
  const before = game.score;
  swing(game);
  // What is built stands still until something touches it.
  const moving = game.awake ? game.bodies : game.bodies.filter((body) => body.thrown);
  for (const body of moving) {
    if (!body.invMass) continue;
    if (body.bubble > 0) {
      float(game, body);
      continue;
    }
    if (isBeingWrapped(body)) {
      wrap(game, body);
      continue;
    }
    body.vy += (body.airborne ? AIR_GRAVITY : GRAVITY) * STEP;
    if (!body.thrown) continue;
    for (const { x, w, top, lift } of game.steam) if (Math.abs(body.x - x) < w / 2 && body.y > top) body.vy -= (body.airborne ? lift * (AIR_GRAVITY / GRAVITY) : lift) * STEP;
    for (const { x, y, w, h, push, down = 0 } of game.wind) {
      if (Math.abs(body.x - x) >= w / 2 || Math.abs(body.y - y) >= h / 2) continue;
      body.vx += push * STEP;
      body.vy += down * STEP;
    }
  }
  tip(game);
  swingOnNoodle(game);
  pullString(game);
  pullRice(game);
  touchPrize(game);
  const contacts = findContacts(game.bodies, game.land);
  if (!game.awake && contacts.some(({ a, b }) => canMove(a) && canMove(b) && a.thrown !== b.thrown)) game.awake = true;
  solve(game.awake ? contacts : contacts.filter(({ b }) => b.thrown), game.awake ? game.bodies.filter((body) => body.hang) : []);
  for (const body of game.awake ? game.bodies : moving) {
    if (!canMove(body)) continue;
    body.x += body.vx * STEP;
    body.y += body.vy * STEP;
    body.a += body.w * STEP;
    // Round things stop rolling after a while.
    if (body.r) body.w *= body.kind === "pin" ? 0.999 : 0.985;
    if (body.hang) body.vx *= 0.9985;
  }
  if (game.awake) hurt(game, contacts);
  else hurt(game, contacts.filter(({ b }) => b.thrown));

  const burger = game.bodies.find((body) => body.thrown);
  if (burger && !burger.airborne) game.landed += STEP;
  game.quiet = isStirring(game, before) ? 0 : game.quiet + STEP;
  const calm = !isActing(game) && game.bodies.every((body) => !canMove(body) || !isMoving(body));
  game.calm = calm ? game.calm + STEP : 0;
  const foes = hasFoes(game);
  if (!foes) game.rest += STEP;
  if (!foes && game.rest > WON_PAUSE) {
    game.phase = "won";
    game.score += leftoverPoints(game);
  } else if (foes && game.phase === "aim") {
    // Everything has come to rest while the player aims.
    if (game.calm > 0.4) {
      dropRunaways(game);
      // If that was the last one, the time to the result goes on.
      if (hasFoes(game)) sleep(game);
    }
  } else if (foes && !isActing(game) && (game.calm > 0.4 || (game.burgers > 0 ? isTurnOver(game) : game.flight > LONGEST_FLIGHT || (game.flight > FLIGHT_LIMIT && !isExciting(game))))) {
    // The next burger is ready. What still moves goes on; with the last burger
    // the level waits for it, as a foe may yet fall.
    if (game.burgers === 0 && (game.ending += STEP) < LOST_PAUSE) return;
    const thrown = game.bodies.some((body) => body.thrown);
    if (game.calm > 0.4 || game.burgers === 0) dropRunaways(game);
    if (!hasFoes(game)) return;
    game.bodies = game.bodies.filter((body) => !body.thrown);
    if (game.calm > 0.4 && !thrown) sleep(game);
    game.calm = 0;
    game.ready = false;
    game.string = null;
    game.noodle = null;
    game.phase = game.burgers > 0 ? "aim" : "lost";
  }
}

// The last burger is still on its way, or a foe is.
const isExciting = (game) => game.bodies.some((body) => (body.thrown || FOES.includes(body.kind)) && isMoving(body));

// Something that counts goes on: the burger flies or rolls, a foe is fast, floats or hangs on a string, or there were points.
const isStirring = (game, before) => game.score !== before || Boolean(game.string) || isActing(game) || game.bodies.some((body) => body.airborne
  || ((body.thrown || FOES.includes(body.kind)) && (body.bubble > 0 || Math.hypot(body.vx, body.vy) >= (body.thrown ? SLOW_BURGER : SLOW))));

const isTurnOver = (game) => game.quiet > QUIET || game.landed > TURN_LIMIT || game.flight > LONGEST_FLIGHT || !game.bodies.some((body) => body.thrown);

export const hasMovers = (game) => game.bodies.some((body) => body.move || body.spin);

// Moves the game on. `events` holds what happened since it was last emptied.
// While the player aims, what the last burger set in motion goes on until it
// rests; after that only what moves by itself does.
export function stepGame(game, seconds) {
  let left = Math.min(seconds, 0.05) + (game.carry || 0);
  const before = game.phase;
  while (left >= STEP && game.phase === before) {
    if (before === "flying" || (before === "aim" && game.awake)) tick(game);
    else if (before === "aim") swing(game);
    left -= STEP;
  }
  game.carry = game.phase === before ? left : 0;
}
