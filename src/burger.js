// Rules and physics of the game Sloppy Burger, free of the DOM and of chance:
// the same shots always end the same way. Lengths are in world units (the
// stage is WORLD.width wide), y points down, times are in seconds.

export const WORLD = { width: 960, height: 540, ground: 470 };
export const SLING = { x: 168, y: 352, reach: 104, power: 6.5 };
const GRAVITY = 900;
// Burgers fall more slowly until they hit something, so they can be followed
// with the eyes and still fly far.
const AIR_GRAVITY = 470;
const STEP = 1 / 120;
const ITERATIONS = 14;
const FLIGHT_LIMIT = 9;
// How fast something has to be stopped or pushed before it hurts.
const HURT_SPEED = 130;

// What the burgers can do once, in the air: see useAbility.
export const BURGERS = {
  classic: { r: 19 },
  cheese: { r: 19 },
  chicken: { r: 18 },
  big: { r: 27 },
};
// All of these have to go.
export const FOES = ["pickle", "onion", "chili", "eggplant"];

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
  burger: { density: 2.8, health: Infinity, friction: 0.6, points: 0 },
};
const FIXED = ["jelly", "board", "spatula"];
// Abilities
const SAUCE = { radius: 150, friction: 0.03, damage: 0.5 };
const STRING = { reach: 260, force: 7000, seconds: 0.9 };
const FLAP = { times: 3, speed: 330 };
const FLOP = { speed: 900, radius: 300, power: 520 };
const PEEL_POINTS = 500;

const box = (kind, x, bottom, w, h, extra) => ({ kind, x, y: WORLD.ground - bottom - h / 2, w, h, ...extra });
const foe = (kind, x, bottom, r) => ({ kind, x, y: WORLD.ground - bottom - r, r, ...(kind === "onion" && { layers: 1 }) });
// The master of a level: larger, tougher, and an onion has more skins.
const boss = (kind, x, bottom, r, more) => ({ ...foe(kind, x, bottom, r), boss: true, ...more });
const pickle = (x, bottom, r = 17) => foe("pickle", x, bottom, r);

// `burgers` are shot in this order. `steam` lifts burgers while they are in
// it; a `move` swings a fixed thing to and fro. `prize` is what a burger only has
// to touch: it unlocks the last level, which is not listed before.
export const LEVELS = [
  {
    name: "Lunch break",
    burgers: ["classic", "classic", "classic"],
    bodies: [
      box("wafer", 640, 0, 20, 88),
      box("wafer", 740, 0, 20, 88),
      box("wafer", 690, 88, 146, 18),
      pickle(690, 0),
      pickle(690, 106),
    ],
  },
  {
    name: "Double decker",
    burgers: ["classic", "classic", "classic", "classic"],
    bodies: [
      box("cheese", 620, 0, 24, 84),
      box("cheese", 760, 0, 24, 84),
      box("wafer", 690, 84, 190, 18),
      box("wafer", 650, 102, 18, 72),
      box("wafer", 730, 102, 18, 72),
      box("wafer", 690, 174, 124, 16),
      pickle(690, 0),
      pickle(690, 102),
      pickle(690, 190),
      box("cheese", 866, 0, 40, 60),
      pickle(866, 60),
    ],
  },
  {
    name: "Extra cheese",
    burgers: ["cheese", "cheese", "cheese", "cheese"],
    bodies: [
      box("cheese", 590, 0, 56, 150),
      pickle(650, 0),
      box("cheese", 710, 0, 56, 150),
      box("wafer", 800, 0, 60, 44),
      pickle(800, 44),
      box("cheese", 860, 0, 26, 130),
    ],
  },
  {
    name: "Crispy wings",
    burgers: ["chicken", "chicken", "chicken", "chicken"],
    prize: { x: 318, y: 66, r: 22 },
    bodies: [
      box("wafer", 540, 0, 16, 120),
      box("wafer", 580, 0, 16, 120),
      pickle(625, 0),
      box("wafer", 670, 0, 16, 120),
      box("wafer", 710, 0, 16, 120),
      pickle(755, 0),
      box("wafer", 840, 0, 54, 130),
      pickle(840, 130),
    ],
  },
  {
    name: "The onion baron",
    boss: "onion",
    burgers: ["big", "chicken", "big", "classic"],
    bodies: [
      box("cheese", 550, 0, 34, 90),
      box("cheese", 640, 0, 34, 90),
      box("cheese", 595, 90, 136, 28),
      pickle(595, 0),
      pickle(595, 118),
      boss("onion", 714, 0, 40, { layers: 2, health: 420 }),
      box("cheese", 790, 0, 34, 70),
      box("cheese", 880, 0, 34, 70),
      box("cheese", 835, 70, 134, 26),
      pickle(835, 0),
      pickle(835, 96),
    ],
  },
  {
    name: "Pickle palace",
    burgers: ["classic", "chicken", "cheese", "big"],
    bodies: [
      box("cheese", 500, 0, 46, 46),
      box("cheese", 500, 46, 40, 40),
      pickle(500, 86),
      box("wafer", 680, 0, 20, 100),
      box("wafer", 780, 0, 20, 100),
      box("cheese", 730, 100, 140, 20),
      pickle(730, 0),
      box("wafer", 700, 120, 18, 62),
      box("wafer", 760, 120, 18, 62),
      box("wafer", 730, 182, 96, 16),
      pickle(730, 120),
      box("soda", 815, 0, 28, 48),
      box("cheese", 850, 0, 26, 110),
      foe("onion", 896, 0, 20),
    ],
  },
  {
    name: "Jelly bounce",
    burgers: ["classic", "classic", "chicken", "cheese"],
    bodies: [
      box("board", 470, 190, 20, 260),
      box("jelly", 600, 0, 170, 26),
      box("board", 810, 150, 180, 16),
      box("wafer", 760, 166, 16, 60),
      pickle(800, 166),
      foe("onion", 850, 166, 19),
      box("soda", 740, 0, 28, 48),
      pickle(800, 0),
      box("cheese", 850, 0, 26, 80),
    ],
  },
  {
    name: "Hot kitchen",
    burgers: ["classic", "chicken", "cheese", "cheese"],
    steam: [{ x: 480, w: 100, top: 110, lift: 2100 }],
    bodies: [
      box("board", 740, 260, 200, 16),
      foe("chili", 700, 276, 17),
      box("wafer", 745, 276, 16, 54),
      pickle(790, 276),
      box("cheese", 640, 0, 28, 100),
      foe("chili", 690, 0, 17),
      box("wafer", 740, 0, 18, 100),
      box("wafer", 830, 0, 18, 100),
      box("wafer", 785, 100, 130, 16),
      foe("onion", 785, 0, 20),
    ],
  },
  {
    name: "Watch the spatula",
    burgers: ["classic", "chicken", "cheese", "big"],
    bodies: [
      box("spatula", 470, 130, 22, 130, { move: { dx: 0, dy: 115, period: 3.2 } }),
      box("cheese", 640, 0, 26, 100),
      box("cheese", 760, 0, 26, 100),
      box("wafer", 700, 100, 170, 18),
      foe("onion", 700, 0, 20),
      box("soda", 665, 118, 28, 48),
      pickle(710, 118),
      foe("chili", 750, 118, 16),
      box("wafer", 860, 0, 60, 150),
      pickle(860, 150),
    ],
  },
  {
    name: "The eggplant's feast",
    boss: "eggplant",
    burgers: ["classic", "chicken", "cheese", "big", "big"],
    bodies: [
      box("jelly", 480, 0, 90, 24),
      box("cheese", 590, 0, 30, 110),
      foe("chili", 635, 0, 17),
      box("wafer", 680, 0, 20, 110),
      box("cheese", 635, 110, 130, 22),
      foe("onion", 635, 132, 20),
      boss("eggplant", 762, 0, 40, { health: 2300 }),
      box("soda", 706, 0, 28, 48),
      box("cheese", 820, 0, 30, 130),
      box("cheese", 900, 0, 30, 130),
      box("cheese", 860, 130, 126, 22),
      pickle(860, 0),
      pickle(860, 152),
    ],
  },
  {
    name: "The secret sauce",
    secret: true,
    burgers: ["cheese", "classic", "chicken", "big", "big"],
    steam: [{ x: 400, w: 90, top: 150, lift: 2100 }],
    bodies: [
      box("board", 560, 210, 130, 16),
      foe("chili", 530, 226, 17),
      foe("onion", 580, 226, 19),
      box("jelly", 540, 0, 130, 24),
      box("cheese", 660, 0, 28, 120),
      foe("eggplant", 730, 0, 34),
      box("cheese", 800, 0, 28, 120),
      box("cheese", 730, 120, 190, 22),
      box("wafer", 690, 142, 18, 70),
      box("wafer", 770, 142, 18, 70),
      box("wafer", 730, 212, 116, 16),
      pickle(730, 142),
      foe("onion", 730, 228, 19),
      box("soda", 842, 0, 28, 48),
      foe("chili", 885, 0, 17),
    ],
  },
];
// The levels everyone gets
export const OPEN_LEVELS = LEVELS.filter((level) => !level.secret).length;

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
    x: spec.x,
    y: spec.y,
    a: 0,
    vx: spec.vx || 0,
    vy: spec.vy || 0,
    w: 0,
    r: spec.r || 0,
    hw: (spec.w || 0) / 2,
    hh: (spec.h || 0) / 2,
    invMass: fixed ? 0 : 1 / mass,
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
  return {
    levelIndex,
    phase: "aim", // aim | flying | won | lost
    burgers: level.burgers.length,
    steam: level.steam || [],
    prize: level.prize || null,
    // Melted cheese between a burger and what it has caught
    string: null,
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

export function flightPath(pull, points = 14, interval = 0.097) {
  const vx = -pull.dx * SLING.power;
  const vy = -pull.dy * SLING.power;
  return Array.from({ length: points }, (_, index) => {
    const time = (index + 1) * interval;
    return { x: SLING.x + pull.dx + vx * time, y: SLING.y + pull.dy + vy * time + (AIR_GRAVITY * time * time) / 2 };
  });
}

export function launch(game, dx, dy) {
  const pull = clampPull(dx, dy);
  if (game.phase !== "aim" || Math.hypot(pull.dx, pull.dy) < 12) return false;
  const [type] = waitingBurgers(game);
  addThrown(game, {
    kind: "burger",
    type,
    r: BURGERS[type].r,
    x: SLING.x + pull.dx,
    y: SLING.y + pull.dy,
    vx: -pull.dx * SLING.power,
    vy: -pull.dy * SLING.power,
  });
  game.burgers -= 1;
  game.phase = "flying";
  game.flight = 0;
  game.calm = 0;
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

function touchPrize(game) {
  const { prize } = game;
  if (!prize || !game.bodies.some((body) => body.thrown && Math.hypot(body.x - prize.x, body.y - prize.y) < body.r + prize.r)) return;
  game.prize = null;
  game.events.push({ type: "prize", x: prize.x, y: prize.y });
}

function addThrown(game, spec) {
  game.bodies.push(makeBody(game.nextId++, { ...spec, thrown: true }));
}

// The kinds of burger still to be shot, the next one first.
export function waitingBurgers(game) {
  const all = LEVELS[game.levelIndex].burgers;
  return all.slice(all.length - game.burgers);
}

// The best results, with a new one taken in.
export function keepBest(best, levelIndex, { stars, score }) {
  return best.map((value, index) => (index === levelIndex ? { stars: Math.max(value.stars, stars), score: Math.max(value.score, score) } : value));
}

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

function findContacts(bodies) {
  const contacts = [];
  const all = [GROUND, ...bodies];
  for (let i = 0; i < all.length; i += 1) {
    for (let j = Math.max(1, i + 1); j < all.length; j += 1) {
      const a = all[i];
      const b = all[j];
      if (!a.invMass && !b.invMass) continue;
      const reachA = a.r || Math.hypot(a.hw, a.hh);
      const reachB = b.r || Math.hypot(b.hw, b.hh);
      if (a !== GROUND && (b.x - a.x) ** 2 + (b.y - a.y) ** 2 > (reachA + reachB) ** 2) continue;
      if (a === GROUND && b.y + reachB < WORLD.ground) continue;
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

function solve(contacts) {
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
      point.target = Math.min(120, (0.2 / STEP) * Math.max(0, point.depth - 0.4)) + (speed < -70 ? -speed * (a.bounce || b.bounce || 0.22) : 0);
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
        point.tangent = Math.max(-limit, Math.min(limit, slid - relativeSpeed(contact, point, -ny, nx) * point.tangentMass));
        applyImpulse(contact, point, -ny * (point.tangent - slid), nx * (point.tangent - slid));
      }
    }
  }
}

function hurt(game, contacts) {
  for (const contact of contacts) {
    const push = contact.points.reduce((sum, point) => sum + point.normal, 0);
    for (const body of [contact.a, contact.b]) {
      const speed = push * body.invMass;
      if (speed > HURT_SPEED) body.health -= speed - HURT_SPEED;
      if (body.thrown && speed > 160) {
        const { x, y } = contact.points[0];
        const soft = contact.a.bounce || contact.b.bounce;
        game.events.push({ type: soft ? "bounce" : "splat", x, y, speed });
        // Too late after the first hit, but not after jelly.
        if (!soft) {
          game.ready = false;
          body.airborne = false;
        }
        if (body.flop) {
          body.flop = false;
          quake(game, body.x);
        }
      }
    }
  }
  for (const body of [...game.bodies]) {
    if (body.health > 0) continue;
    const { blast } = MATERIALS[body.kind];
    // An onion loses its skin first.
    const points = body.layers ? PEEL_POINTS : MATERIALS[body.kind].points;
    game.score += points;
    game.events.push({ type: body.layers ? "peel" : "break", kind: body.kind, x: body.x, y: body.y, points });
    if (body.layers) game.bodies.push(makeBody(game.nextId++, { kind: body.kind, x: body.x, y: body.y, vx: body.vx * 0.4, vy: body.vy * 0.4, r: body.r * (body.boss ? 0.84 : 0.76), layers: body.layers - 1, ...(body.boss && { boss: true, health: body.maxHealth }) }));
    if (blast) blastAt(game, body.x, body.y, blast, body);
  }
  game.bodies = game.bodies.filter((body) => body.health > 0 && body.x > -120 && body.x < WORLD.width + 160);
}

// Swings the fixed things that move, and lets them push.
function swing(game) {
  game.clock += STEP;
  for (const body of game.bodies) {
    if (!body.move) continue;
    const { dx, dy, period, x, y } = body.move;
    const turn = (Math.PI * 2) / period;
    body.x = x + dx * Math.sin(game.clock * turn);
    body.y = y + dy * Math.sin(game.clock * turn);
    body.vx = dx * turn * Math.cos(game.clock * turn);
    body.vy = dy * turn * Math.cos(game.clock * turn);
  }
}

function tick(game) {
  game.flight += STEP;
  swing(game);
  // What is built stands still until something touches it.
  const moving = game.awake ? game.bodies : game.bodies.filter((body) => body.thrown);
  for (const body of moving) {
    if (!body.invMass) continue;
    body.vy += (body.airborne ? AIR_GRAVITY : GRAVITY) * STEP;
    if (!body.thrown) continue;
    for (const { x, w, top, lift } of game.steam) if (Math.abs(body.x - x) < w / 2 && body.y > top) body.vy -= (body.airborne ? lift * (AIR_GRAVITY / GRAVITY) : lift) * STEP;
  }
  pullString(game);
  touchPrize(game);
  const contacts = findContacts(game.bodies);
  if (!game.awake && contacts.some(({ a, b }) => a.invMass && b.invMass && a.thrown !== b.thrown)) game.awake = true;
  solve(game.awake ? contacts : contacts.filter(({ b }) => b.thrown));
  for (const body of game.awake ? game.bodies : moving) {
    if (!body.invMass) continue;
    body.x += body.vx * STEP;
    body.y += body.vy * STEP;
    body.a += body.w * STEP;
    // Round things stop rolling after a while.
    if (body.r) body.w *= 0.985;
  }
  if (game.awake) hurt(game, contacts);
  else hurt(game, contacts.filter(({ b }) => b.thrown));

  const calm = game.bodies.every((body) => !body.invMass || Math.hypot(body.vx, body.vy) < 14 && Math.abs(body.w) < 0.4);
  game.calm = calm ? game.calm + STEP : 0;
  const foes = game.bodies.some((body) => FOES.includes(body.kind));
  if (!foes) game.rest += STEP;
  if (!foes && game.rest > 0.7) {
    game.phase = "won";
    game.score += leftoverPoints(game);
  } else if (foes && (game.calm > 0.4 || game.flight > FLIGHT_LIMIT || !game.bodies.some((body) => body.thrown))) {
    game.bodies = game.bodies.filter((body) => !body.thrown);
    for (const body of game.bodies) if (body.invMass) body.vx = body.vy = body.w = 0;
    game.awake = false;
    game.ready = false;
    game.string = null;
    game.phase = game.burgers > 0 ? "aim" : "lost";
  }
}

export const hasMovers = (game) => game.bodies.some((body) => body.move);

// Moves the game on. `events` holds what happened since it was last emptied.
// While the player aims, only what moves by itself does.
export function stepGame(game, seconds) {
  let left = Math.min(seconds, 0.05) + (game.carry || 0);
  const before = game.phase;
  while (left >= STEP && game.phase === before) {
    if (before === "flying") tick(game);
    else if (before === "aim") swing(game);
    left -= STEP;
  }
  game.carry = game.phase === before ? left : 0;
}
