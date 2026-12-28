// The fourth episodes of the Sloppy Burger games, the widest and fullest of all: the galley of a ship in a storm, and
// the blue lagoon between the rocks. Their stages are built from what the episodes before them have brought: toast,
// ice, belts, spoons and jelly on the ship; gongs, rafts, looms, drums and waterfalls at the lagoon. On the ship much can
// roll and slide for the shrimp burger; at the lagoon much stands under roofs for the khao poon burger to swing below.
// What belongs to Laos keeps to the rules at the head of burger-laos-levels.js.
import { WORLD, board, boss, box, foe, glass, hung, pickle, pin, spoonful, toast } from "./burger-parts.js";
import { bamboo, basket, boule, drum, falls, kataw, kheua, lantern, lime, parasol, phet, river, stone, teak, wheel } from "./burger-laos-levels.js";

// So much longer is the table of these levels than that of all others, and as much farther the fork throws.
const WIDE = 930;

// ---------- To build with ----------

// Each thing as [what makes it, what it wants to know after x and bottom]: on top of each other,
const highOf = ({ h, r }) => h ?? r * 2;
const pile = (x, bottom, ...parts) => parts.reduce((all, [make, ...rest]) => {
  const under = all.at(-1);
  return [...all, make(x, under ? WORLD.ground - under.y + highOf(under) / 2 : bottom, ...rest)];
}, []);
// beside each other,
const row = (bottom, ...parts) => parts.map(([x, make, ...rest]) => make(x, bottom, ...rest));
// or on a shelf, so far from its middle.
const shelf = (make, x, bottom, w, ...parts) => {
  const plank = make(x, bottom, w);
  return [plank, ...row(bottom + plank.h, ...parts.map(([far, ...rest]) => [x + far, ...rest]))];
};
const deck = (...rest) => shelf(board, ...rest);
const roof = (...rest) => shelf(teak, ...rest);

// What stands further along to make room for a building
const along = (far, bodies) => bodies.map((body) => ({ ...body, x: body.x + far, ...(body.hang && { hang: { ...body.hang, x: body.hang.x + far } }) }));
const ROOM = 170;
// A building, one storey on the other: how wide its floor is, the pillars at both ends, the floor on them, and what is
// kept below it. Nobody lives inside; they stand on its terraces and on the roof, each so far from the middle.
const building = (x, storeys, terrace, top) => {
  let bottom = 0;
  const floors = [];
  const walls = storeys.flatMap(([w, [pillar, ...size], [slab, thick], ...kept]) => {
    const [left] = [pillar(x, bottom, ...size)];
    const far = w / 2 - (left.w ?? 0) / 2;
    const base = bottom;
    bottom += left.h + thick;
    floors.push(bottom);
    return [...[-far, far].map((side) => pillar(x + side, base, ...size)), slab(x, base + left.h, w, thick), ...row(base, ...kept.map(([make, ...rest]) => [x, make, ...rest]))];
  });
  const placed = (at, parts) => row(at, ...parts.map(([far, ...rest]) => [x + far, ...rest]));
  return [...walls, ...placed(floors[0], terrace), ...placed(bottom, top)];
};

const crate = (x, bottom, w = 44, h = 44) => box("crate", x, bottom, w, h);
const barrel = (x, bottom, r = 20) => ({ kind: "barrel", x, y: WORLD.ground - bottom - r, r });
const cheese = (x, bottom, w = 50, h = 44) => box("cheese", x, bottom, w, h);
const ice = (x, bottom, w = 44, h = 44) => box("ice", x, bottom, w, h);
const floe = (x, bottom, w, extra) => box("floe", x, bottom, w, 16, extra);
const soda = (x, bottom) => box("soda", x, bottom, 28, 48);
const jelly = (x, bottom, w = 80) => box("jelly", x, bottom, w, 24);
const toaster = (x, bottom, w = 80) => box("toaster", x, bottom, w, 46);
const belt = (x, bottom, w, speed) => box("belt", x, bottom, w, 24, { belt: speed });
const pan = (x, bottom) => box("pan", x, bottom, 20, 60);
const onion = (x, bottom, r = 19) => foe("onion", x, bottom, r);
const garlic = (x, bottom, r = 20) => foe("garlic", x, bottom, r);
const chili = (x, bottom, r = 17) => foe("chili", x, bottom, r);
const sway = (dx, dy, period) => ({ move: { dx, dy, period } });
const spatula = (x, bottom, dy, period = 3) => box("spatula", x, bottom, 20, 110, sway(0, dy, period));
// Struck, it lets go of everything that is latched and opens the hatches.
const bell = (x, high, r = 18) => ({ kind: "bell", x, y: WORLD.ground - high, r });
const latched = (spec, high) => {
  const held = hung(spec, high);
  return { ...held, hang: { ...held.hang, latch: true } };
};
// A bell below its beam
const belfry = (x, high) => [bell(x, high), board(x, high + 22, 60)];
// A lid in the floor above, which opens by `slide`
const hatch = (x, bottom, w, slide) => box("hatch", x, bottom, w, 14, { slide });
// A balloon with something below it, which falls when the balloon is touched
const balloon = (load, high, r = 28) => {
  const y = WORLD.ground - high;
  return [{ kind: "balloon", x: load.x, y, r }, { ...load, hang: { x: load.x, y, length: load.y - y, hold: Infinity, tied: true } }];
};
// Hangs on a line that goes `dx` on and `drop` down from there. A push sends it off.
const onLine = (load, high, dx, drop) => {
  const held = hung(load, high);
  return { ...held, hang: { ...held.hang, ride: { dx, dy: drop } } };
};
// Rings and throws back what hits it
const gong = (x, bottom, high, r = 28) => hung({ kind: "gong", x, y: WORLD.ground - bottom - r, r }, high);
const raft = (x, bottom, w, extra) => teak(x, bottom, w, 16, { kind: "raft", ...extra });
const shuttle = (x, bottom, dx, period) => teak(x, bottom, 80, 18, { kind: "shuttle", ...sway(dx, 0, period) });
const pestle = (x, bottom, dy, period) => box("pestle", x, bottom, 24, 120, sway(0, dy, period));
// A carrying pole: a spoon of teak
const pole = (...rest) => spoonful(...rest).map((body) => (body.kind === "board" ? { ...body, kind: "teak" } : body));

// ---------- The stormy galley ----------

export const GALLEY = [
  {
    name: "The long gangway",
    wide: WIDE,
    burgers: ["shrimp", "classic", "cheese", "shrimp", "chicken", "shrimp", "big", "big"],
    // Barrels on every shelf, and toast to fall over
    bodies: [
      ...pile(470, 0, [crate], [crate, 36, 36]), ...deck(565, 130, 130, [-42, barrel, 16], [0, pickle], [44, pickle]), ...row(0, [530, pickle], [580, onion], [630, barrel]),
      ...row(0, [690, toast], [730, toast], [770, toast], [810, toast], [852, pickle]), ...pile(905, 0, [cheese, 50, 60], [onion]), ...deck(770, 220, 196, [-60, barrel, 18], [-14, pickle], [28, garlic], [70, crate, 26, 34]),
      ...building(1039, [[150, [crate, 28, 60], [cheese, 20], [barrel, 20]], [78, [toast, 50], [cheese, 16], [soda]]], [[-57, pickle], [57, pickle]], [[0, onion]]),
      ...along(ROOM, [
        ...pile(1000, 0, [crate], [crate], [cheese, 40, 40], [pickle]), ...deck(1100, 160, 120, [-38, barrel, 16], [6, chili], [46, crate, 24, 30]), ...row(0, [1065, pickle], [1110, barrel, 22], [1160, soda]),
        ...spoonful(1310, garlic(0, 0), { high: 40, long: 200 }), ...deck(1250, 250, 116, [-20, pin, 18], [20, pickle]),
        ...pile(1460, 0, [crate, 44, 80], [ice, 40, 40]), ...deck(1550, 180, 130, [-44, barrel, 18], [0, onion], [46, pickle]), ...row(0, [1510, chili], [1560, garlic], [1605, barrel, 18]), ...pile(1655, 0, [crate], [crate], [pickle]),
      ]),
    ],
  },
  {
    name: "Three bells",
    wide: WIDE,
    burgers: ["cheese", "shrimp", "fish", "shrimp", "classic", "shrimp", "big", "big"],
    // Each part of the ship has its cargo in nets, and all of it hangs on one stroke.
    bodies: [
      ...belfry(500, 210), board(680, 420, 300), latched(crate(570, 280, 50, 50), 420), latched(cheese(650, 270, 54, 54), 420), latched(barrel(730, 280, 24), 420), latched(crate(800, 280, 50, 50), 420),
      ...row(0, [470, crate], [570, pickle], [610, glass, 100], [650, onion], [690, glass, 80], [730, garlic], [768, glass, 80], [802, pickle]), ...pile(850, 0, [crate, 40, 60], [barrel, 18]),
      ...building(961, [[150, [ice, 28, 64], [crate, 22], [soda]], [78, [crate, 22, 50], [ice, 18]]], [[-57, chili], [57, pickle]], [[0, garlic]]),
      ...along(ROOM, [
        ...belfry(960, 300), ...deck(960, 140, 156, [-44, pickle], [0, barrel, 16], [46, onion]), ...row(0, [905, soda], [945, chili], [990, garlic], [1035, crate, 34, 80]),
        board(1180, 420, 210), latched(pan(1110, 270), 420), latched(cheese(1180, 280, 50, 50), 420), latched(ice(1250, 280, 50, 50), 420), jelly(1100, 0, 70), pickle(1180, 0), onion(1225, 0), toast(1262, 0, 100),
        ...belfry(1330, 230), ...row(0, [1330, toaster, 80], [1400, toast, 90]),
        board(1540, 420, 240), latched(barrel(1450, 280, 24), 420), latched(crate(1520, 280, 50, 50), 420), latched(cheese(1600, 280, 54, 54), 420), ...row(0, [1450, garlic], [1488, glass, 90], [1525, pickle], [1562, glass, 90], [1600, chili]), ...pile(1655, 0, [crate], [crate, 36, 36], [onion]),
      ]),
    ],
  },
  {
    name: "Bowling below deck",
    wide: WIDE,
    burgers: ["chicken", "cheese", "shrimp", "classic", "shrimp", "shrimp", "big", "big"],
    // Lanes that slope, with pins, balls and dominoes; whatever starts to roll goes on.
    bodies: [
      ...deck(480, 250, 80, [-18, pin, 17], [20, barrel, 16]), board(590, 170, 150, 14, { a: 0.18 }), toast(530, 0, 90), ...row(0, [570, barrel, 18], [615, onion]), toast(655, 0, 90),
      ...deck(720, 310, 116, [-20, pin, 18], [22, chili, 16]), floe(810, 200, 160, { a: 0.16 }), ...pile(700, 0, [cheese, 44, 70], [barrel]), ...row(0, [750, pickle], [795, garlic], [835, crate, 28, 50], [872, chili]),
      ...deck(960, 130, 146, [-36, barrel, 18], [6, onion], [44, ice, 26, 40]), ...row(0, [930, barrel, 18], [975, pickle], [1020, crate, 34, 70]),
      ...building(1140, [[150, [crate, 26, 56], [crate, 20], [pin, 20]], [78, [toast, 56], [cheese, 16], [barrel, 18]]], [[-60, onion], [57, barrel, 16]], [[0, pin, 18]]),
      ...along(ROOM, [
        ...deck(1070, 270, 106, [-16, pin, 18], [22, pickle]), board(1180, 170, 150, 14, { a: 0.18 }), ...row(0, [1080, toast], [1115, toast], [1155, pickle], [1200, soda], [1245, garlic]),
        ...pile(1300, 0, [ice, 50, 50], [ice, 40, 50], [barrel, 18]), ...deck(1400, 230, 136, [-34, pin, 18], [10, garlic]), ...row(0, [1365, onion], [1410, barrel, 22], [1455, pickle]),
        board(1520, 130, 110, 14, { a: -0.14 }), ...row(0, [1510, onion], [1555, pickle]), ...pile(1610, 0, [crate], [crate], [barrel, 16]), ...pile(1660, 0, [crate, 40, 100], [barrel, 18]),
      ]),
    ],
  },
  {
    name: "The ice hold",
    wide: WIDE,
    burgers: ["classic", "chicken", "shrimp", "fish", "shrimp", "shrimp", "big", "big"],
    // Lids and shelves of ice: with a list to one side nobody up there stands.
    bodies: [
      ...belfry(480, 170), hatch(590, 210, 120, -130), pickle(560, 224), onion(610, 224), ...pile(530, 0, [ice], [ice, 34, 34]), chili(580, 0), garlic(625, 0), ice(668, 0, 30, 90),
      ...shelf(floe, 780, 260, 176, [-50, pickle], [-6, garlic], [44, ice, 40, 44]), ...row(0, [720, barrel, 18], [765, onion], [808, soda], [850, pickle]), ...pile(900, 0, [ice, 50, 60], [ice, 40, 40], [pickle]),
      ...building(1020, [[150, [ice, 28, 56], [ice, 20], [barrel, 20]], [78, [ice, 24, 48], [ice, 18]]], [[-57, pickle], [57, pickle]], [[0, garlic]]),
      ...along(ROOM, [
        hatch(1010, 190, 130, 140), onion(980, 204), pickle(1035, 204), chili(975, 0), box("pan", 1012, 0, 24, 60), garlic(1052, 0), ice(1100, 0, 34, 110),
        ...shelf(floe, 1200, 150, 166, [-46, barrel, 16], [-4, onion], [44, pickle]), ...row(0, [1150, pickle], [1200, ice, 50, 50], [1255, chili]), board(1200, 410, 120), hung(ice(1170, 290, 44, 44), 410, 80), hung(pan(1235, 280), 410),
        ...pile(1330, 0, [ice, 60, 60], [ice, 44, 50], [barrel, 18]), hatch(1450, 240, 130, 130), garlic(1420, 254), pickle(1475, 254), ...row(0, [1390, onion], [1435, soda], [1480, pickle], [1530, ice, 40, 90]),
        ...shelf(floe, 1600, 150, 136, [-32, pickle], [14, onion]), ...row(0, [1580, chili], [1660, crate, 40, 120]),
      ]),
    ],
  },
  {
    name: "The stoker's fire",
    wide: WIDE,
    boss: "chili",
    burgers: ["fish", "cheese", "shrimp", "classic", "shrimp", "shrimp", "big", "big"],
    steam: [{ x: 470, w: 80, top: 120, lift: 2000 }],
    // Between two stoves, with coal, toast and soda all about him
    bodies: [
      toaster(560, 0), toast(615, 0, 80), chili(655, 0), ...pile(700, 0, [crate, 44, 60], [pickle]), ...deck(640, 190, 146, [-38, barrel, 16], [4, onion], [44, soda]),
      ...belfry(800, 260), ...row(0, [770, pickle], [819, barrel, 20]), ...pile(870, 0, [cheese, 50, 60], [garlic]),
      cheese(1020, 0, 170, 50), boss("chili", 1020, 50, 42, { health: 2400 }), ...row(50, [955, crate, 28, 80], [1085, crate, 28, 80]), board(1020, 430, 260), latched(cheese(960, 280, 54, 54), 430), latched(barrel(1030, 280, 28), 430), latched(crate(1100, 280, 50, 50), 430),
      ...building(1201, [[150, [crate, 28, 54], [crate, 20], [soda]], [78, [toast, 50], [cheese, 18], [barrel, 18]]], [[-57, chili], [57, barrel, 16]], [[0, chili]]),
      ...along(ROOM, [
        ...row(0, [1140, crate, 28, 50], [1172, chili], [1225, toaster, 70]), ...deck(1220, 170, 146, [-38, pickle], [4, barrel, 16], [44, onion]),
        belt(1360, 0, 150, -20), ...row(24, [1310, barrel, 18], [1355, chili], [1402, garlic]), ...deck(1370, 250, 136, [-34, pin, 18], [14, pickle]),
        ...pile(1470, 0, [crate], [cheese, 40, 40], [onion]), ...deck(1570, 160, 156, [-44, barrel, 18], [0, chili], [44, crate, 30, 36]), ...row(0, [1525, chili], [1570, garlic], [1612, crate, 28, 50]), ...pile(1660, 0, [crate, 44, 90], [pickle]),
      ]),
    ],
  },
  {
    name: "All decks awash",
    wide: WIDE,
    burgers: ["chicken", "shrimp", "cheese", "shrimp", "fish", "shrimp", "big", "big"],
    // Decks go up and down, jelly throws back, and the cook's spatulas guard the rest.
    bodies: [
      board(540, 100, 100, 14, sway(0, 50, 3.4)), ...row(0, [470, crate], [510, barrel, 18], [600, onion], [645, barrel, 18]), spatula(700, 110, 90), ...pile(760, 0, [cheese, 50, 50], [ice, 40, 44], [pickle]),
      board(860, 190, 110, 14, sway(0, 80, 3.8)), ...row(0, [815, chili], [860, jelly, 40], [905, garlic], [950, toast, 100]), ...deck(700, 330, 136, [-34, barrel, 16], [12, pickle]),
      ...building(1051, [[150, [cheese, 30, 52], [ice, 20], [barrel, 20]], [78, [crate, 22, 44], [cheese, 16]]], [[-57, barrel, 16], [57, pickle]], [[0, pickle]]),
      ...along(ROOM, [
        ...deck(1040, 170, 130, [-44, pin, 18], [2, onion], [46, pickle]), ...row(0, [1000, pickle], [1050, soda], [1090, barrel]), spatula(1140, 110, 90, 2.6),
        board(1230, 120, 100, 14, sway(0, 70, 3.1)), ...row(0, [1190, garlic], [1235, pickle], [1275, chili]), ...pile(1330, 0, [crate], [crate], [onion]), ...deck(1220, 330, 136, [-34, pickle], [14, barrel, 18]),
        ...shelf(floe, 1430, 220, 120, [-36, barrel, 18], [10, ice, 40, 40]), ...row(0, [1390, barrel, 18], [1435, pickle], [1480, toast, 80]),
        board(1560, 130, 100, 14, sway(0, 70, 3.6)), ...row(0, [1525, barrel, 18], [1570, chili], [1612, soda]), ...pile(1660, 0, [crate, 44, 80], [barrel, 18]),
      ]),
    ],
  },
  {
    name: "Three masts",
    wide: WIDE,
    burgers: ["shrimp", "cheese", "chicken", "shrimp", "classic", "shrimp", "big", "big"],
    prize: { x: 450, y: 40, r: 22 },
    wind: [{ x: 900, y: 130, w: 160, h: 180, push: 320 }],
    // One lookout above the other on each mast
    bodies: [
      crate(600, 0, 30, 150), crate(600, 164, 30, 120), ...deck(600, 150, 140, [-46, pickle], [46, barrel, 16]), ...deck(600, 284, 136, [-32, onion], [16, barrel, 16]), ...pile(500, 0, [crate], [crate], [pickle]), ...row(0, [550, chili], [645, garlic]),
      ...row(0, [700, toast], [738, toast], [776, toast], [820, onion], [865, barrel]), board(790, 410, 90), hung(pan(790, 270), 410), ...pile(920, 0, [ice, 50, 60], [pickle]),
      ...building(1037, [[150, [crate, 28, 70], [cheese, 20], [barrel, 22]], [78, [crate, 22, 50], [crate, 18], [soda]]], [[-57, chili], [57, pickle]], [[0, garlic]]),
      ...along(ROOM, [
        crate(1060, 0, 30, 190), crate(1060, 204, 30, 130), ...deck(1060, 190, 150, [-52, garlic], [48, pickle]), ...deck(1060, 334, 136, [-34, barrel, 18], [14, chili]), ...row(0, [975, pickle], [1020, barrel, 18]), onion(1105, 0),
        jelly(1170, 0), ...pile(1250, 0, [cheese, 50, 60], [garlic]), board(1230, 410, 90), hung(barrel(1210, 270, 24), 410, 80), hung(pan(1260, 270), 410), toast(1300, 0, 100),
        crate(1470, 0, 30, 160), crate(1470, 174, 30, 130), ...deck(1470, 160, 150, [-52, barrel, 18], [48, onion]), ...deck(1470, 304, 136, [-34, pickle], [14, barrel, 16]), ...row(0, [1350, pickle], [1395, chili], [1435, soda]), garlic(1515, 0),
        ...pile(1575, 0, [crate], [crate], [ice, 40, 40]), ...row(0, [1620, pickle]), crate(1665, 0, 40, 100),
      ]),
    ],
  },
  {
    name: "The catch on the belt",
    wide: WIDE,
    burgers: ["fish", "shrimp", "classic", "shrimp", "cheese", "shrimp", "big", "big"],
    wind: [{ x: 760, y: 220, w: 170, h: 170, push: 360 }],
    // Kitchen and hold in one: toasters, belts and hanging pans
    bodies: [
      toaster(480, 0), belt(640, 0, 200, -30), ...row(24, [570, crate, 36, 36], [615, pickle], [660, onion], [705, crate, 36, 36]), ...deck(620, 190, 156, [-44, barrel, 16], [0, pickle], [46, toast, 50]),
      ...deck(820, 150, 166, [-48, pickle], [0, barrel, 18], [48, crate, 30, 44]), ...row(0, [775, chili], [815, glass, 90], [850, onion], [895, soda]), board(800, 420, 160), hung(pan(750, 290), 420), hung(cheese(840, 290, 48, 48), 420, 80),
      belt(1030, 0, 170, 30), ...row(24, [975, garlic], [1020, barrel, 18], [1065, pickle], [1100, toast, 60]), ...deck(1030, 210, 156, [-44, pickle], [0, chili], [44, ice, 34, 40]),
      ...building(1210, [[150, [cheese, 28, 56], [cheese, 22], [soda]], [78, [toast, 56], [cheese, 16], [barrel, 18]]], [[-60, garlic], [57, barrel, 16]], [[0, onion]]),
      ...along(ROOM, [
        ...pile(1160, 0, [cheese, 50, 70], [onion]), toaster(1240, 0), ...deck(1250, 150, 136, [-32, barrel, 18], [14, pickle]), ...row(0, [1305, pickle]),
        belt(1440, 0, 180, -30), ...row(24, [1375, crate, 34, 34], [1420, chili], [1465, garlic], [1508, barrel, 16]), ...deck(1430, 220, 156, [-44, pin, 18], [2, onion], [46, pickle]), board(1430, 420, 110), hung(pan(1400, 310), 420), hung(barrel(1460, 310, 22), 420, 80),
        ...row(0, [1570, pickle], [1612, soda]), ...pile(1660, 0, [crate], [crate], [garlic]),
      ]),
    ],
  },
  {
    name: "Bottles in the hold",
    wide: WIDE,
    burgers: ["cheese", "classic", "shrimp", "fish", "shrimp", "shrimp", "big", "big"],
    // Everything is built on what goes off.
    bodies: [
      ...pile(480, 0, [crate], [crate, 28, 40]), pickle(525, 0), ...row(0, [565, soda], [645, crate, 28, 48]), cheese(605, 48, 120, 24), ...row(72, [566, barrel, 15], [605, pickle], [647, pickle, 16]), ...row(0, [605, barrel, 18], [695, onion]),
      ...belfry(730, 290), hatch(830, 210, 130, 140), garlic(800, 224), pickle(855, 224), ...row(0, [750, crate, 40, 60], [795, chili], [838, glass, 80], [880, pickle]),
      ...building(994, [[150, [crate, 28, 54], [crate, 22], [barrel, 20]], [78, [soda], [cheese, 18]]], [[-57, pickle], [60, onion]], [[0, garlic]]),
      ...along(ROOM, [
        ...row(0, [940, crate, 28, 48], [1030, soda]), ice(985, 48, 130, 26), ...row(74, [942, onion], [987, barrel, 17], [1031, pickle]), ...row(0, [985, barrel]), ...deck(985, 260, 146, [-38, barrel, 16], [6, garlic], [46, crate, 28, 44]),
        ...row(0, [1085, chili], [1130, glass, 90], [1168, pickle], [1206, glass, 90]), board(1170, 410, 120), latched(soda(1140, 290), 410), latched(barrel(1195, 290, 24), 410),
        ...row(0, [1260, soda], [1350, crate, 28, 48]), cheese(1305, 48, 130, 24), ...row(72, [1262, pickle], [1308, garlic], [1353, barrel, 15]), barrel(1305, 0),
        hatch(1470, 230, 130, -140), onion(1440, 244), pickle(1495, 244), ...row(0, [1410, garlic], [1455, crate, 40, 50], [1500, chili]), ...deck(1590, 150, 126, [-28, barrel, 16], [18, onion]), ...row(0, [1550, glass, 60], [1595, pickle]), ...pile(1655, 0, [crate], [soda], [pickle]),
      ]),
    ],
  },
  {
    name: "Captain Corn",
    wide: WIDE,
    boss: "corn",
    burgers: ["cheese", "classic", "shrimp", "fish", "shrimp", "shrimp", "big", "big"],
    // His bridge, with something of every place he has robbed before it
    bodies: [
      ...row(0, [470, jelly, 70], [530, toast], [565, toast], [605, pickle]), ...deck(580, 170, 146, [-38, pin, 18], [6, onion], [46, ice, 26, 40]), ...pile(660, 0, [ice, 50, 50], [ice, 40, 40], [garlic]),
      toaster(740, 0), chili(800, 0), soda(840, 0), ...deck(790, 210, 130, [-44, barrel, 18], [0, pickle], [46, crate, 26, 40]), ...belfry(900, 300),
      ...building(953, [[150, [ice, 28, 60], [crate, 20], [barrel, 22]], [78, [cheese, 24, 46], [cheese, 18]]], [[-57, chili], [57, pickle]], [[0, garlic]]),
      ...along(ROOM, [
        ...pile(900, 0, [crate, 40, 60], [onion]), cheese(1060, 0, 200, 60), boss("corn", 1060, 60, 46, { health: 2400 }), ...row(60, [985, crate, 30, 90], [1135, crate, 30, 90]), board(1060, 440, 280), latched(cheese(985, 290, 54, 54), 440), latched(barrel(1060, 290, 32), 440), latched(ice(1140, 290, 54, 54), 440),
        ...row(0, [1195, garlic], [1240, barrel, 22]), spatula(1290, 110, 90), ...deck(1210, 190, 126, [-28, pickle], [16, chili]),
        belt(1400, 0, 150, 25), ...row(24, [1350, pickle], [1395, onion], [1440, barrel, 18]), ...shelf(floe, 1390, 220, 130, [-42, garlic], [2, pickle], [44, ice, 34, 40]),
        ...row(0, [1500, chili], [1545, garlic], [1590, soda]), ...deck(1550, 170, 130, [-44, barrel, 18], [0, onion], [46, crate, 26, 40]), ...pile(1655, 0, [crate], [crate], [pickle]),
      ]),
    ],
  },
];

// ---------- The blue lagoon ----------

export const LAGOON = [
  {
    name: "Rafts at dawn",
    wide: WIDE,
    burgers: ["poon", "laap", "saioua", "poon", "jee", "poon", "niao", "niao"],
    // Rafts below, balloons above, and the first baskets for the market
    bodies: [
      raft(520, 90, 110, sway(0, 40, 4.2)), ...row(0, [470, basket, 40, 40], [520, kheua], [565, lime]), ...balloon(boule(600, 260, 22), 400), bamboo(605, 0, 110), ...pile(655, 0, [basket, 50, 44], [kheua]),
      ...roof(780, 200, 160, [-56, kheua], [-10, lime], [36, boule, 18], [66, bamboo, 60]), river(780, 0, 190, 25), ...row(24, [710, kataw, 17], [755, kheua], [800, phet], [845, basket, 36, 36]),
      ...building(972, [[150, [bamboo, 64], [basket, 20], [lantern]], [78, [bamboo, 50], [basket, 18]]], [[-57, kheua], [57, kheua]], [[0, lime]]),
      ...along(ROOM, [
        ...balloon(lantern(930, 260), 410, 26), ...row(0, [905, bamboo], [940, kheua], [985, basket, 44, 60]), raft(1080, 140, 130, sway(0, 45, 3.8)), ...row(0, [1035, basket, 36, 40], [1080, bamboo, 70], [1120, kheua]), gong(1080, 280, 420), teak(1080, 420, 80),
        ...pile(1190, 0, [basket, 50, 50], [basket, 44, 44], [kheua]), ...balloon(basket(1270, 240, 50, 50), 400), ...row(0, [1240, phet], [1285, lime], [1325, bamboo]),
        ...roof(1420, 180, 150, [-52, basket, 36, 36], [-6, kheua], [42, lime]), ...row(0, [1370, lantern], [1415, drum, 50, 40], [1465, kataw, 17]), ...pile(1530, 0, [stone, 70, 60], [boule, 18]), ...balloon(boule(1590, 260, 22), 400), ...row(0, [1590, lime], [1635, bamboo, 90], [1668, kheua, 15]),
      ]),
    ],
  },
  {
    name: "Gongs in the morning mist",
    wide: WIDE,
    burgers: ["saioua", "poon", "mok", "poon", "laap", "poon", "niao", "niao"],
    // What misses a balloon hits a gong and comes back.
    bodies: [
      drum(480, 0, 70, 36), ...balloon(basket(570, 230, 50, 50), 390), ...row(0, [540, bamboo, 90], [575, kheua], [615, bamboo, 90]), teak(690, 420, 110), gong(690, 250, 420), ...row(0, [650, phet], [692, lime]), ...pile(750, 0, [stone, 60, 50], [kheua]),
      ...roof(870, 170, 150, [-52, kheua], [-6, basket, 40, 40], [42, kheua]), ...row(0, [815, kataw, 17], [860, drum, 50, 50], [910, lime]), ...balloon(boule(870, 290, 24), 420), bamboo(960, 0, 130), teak(1000, 420, 90), gong(1000, 230, 420),
      ...building(1060, [[150, [basket, 30, 60], [basket, 20], [boule, 22]], [78, [bamboo, 56], [basket, 18], [lantern]]], [[-57, phet], [57, kheua]], [[0, kheua]]),
      ...along(ROOM, [
        ...row(0, [1000, kheua], [1045, phet]), ...pile(1100, 0, [basket, 50, 60], [basket, 40, 40], [lime]), ...balloon(lantern(1180, 260), 400, 26), ...balloon(basket(1250, 240, 50, 50), 410), ...row(0, [1160, bamboo, 100], [1195, kheua], [1240, kheua], [1280, bamboo, 100]),
        teak(1350, 420, 90), gong(1350, 240, 420), ...pile(1340, 0, [stone, 80, 70], [lime]), ...roof(1470, 190, 140, [-46, boule, 18], [0, phet], [44, basket, 36, 40]), ...row(0, [1415, kataw, 17], [1460, lantern], [1510, drum, 50, 40]),
        ...balloon(boule(1580, 280, 24), 420), ...row(0, [1560, bamboo], [1600, lime]), ...pile(1655, 0, [basket, 44, 60], [boule, 18]),
      ]),
    ],
  },
  {
    name: "Three lines over the water",
    wide: WIDE,
    burgers: ["poon", "mok", "jee", "poon", "saioua", "poon", "niao", "niao"],
    // Baskets rush from rock to rock, into whatever is piled up there.
    bodies: [
      onLine(basket(480, 250, 48, 48), 350, 250, 110), ...row(0, [470, drum, 60, 34], [530, kheua], [575, lime], [618, bamboo, 120]), ...roof(680, 160, 110, [-32, kheua], [14, kheua]), ...row(0, [665, phet], [710, basket, 44, 44]), ...pile(780, 0, [stone, 70, 60], [basket, 44, 44], [kheua]),
      onLine(boule(850, 300, 24), 400, 280, 130), ...row(0, [850, kheua], [895, bamboo, 100], [930, lime]), ...roof(930, 180, 100, [-28, boule, 18], [18, kheua]), ...balloon(lantern(1010, 270), 410, 26), ...row(0, [985, kheua], [1025, bamboo, 90]),
      ...roof(1110, 150, 130, [-44, boule, 18], [0, basket, 40, 50], [44, phet]), ...row(0, [1070, phet], [1115, lime], [1160, bamboo, 90]), ...pile(1210, 0, [basket, 50, 60], [boule, 18]),
      ...building(1324, [[150, [bamboo, 70], [basket, 20], [basket, 44, 44]], [78, [lantern], [basket, 18]]], [[-60, kheua]], [[0, basket, 36, 40]]),
      ...along(ROOM, [
        onLine(basket(1240, 280, 48, 48), 380, 260, 120), ...row(0, [1260, kataw, 17], [1310, drum, 60, 40], [1365, lantern]), ...roof(1470, 170, 140, [-46, boule, 18], [0, basket, 40, 44], [44, kheua]), ...row(0, [1420, bamboo, 100], [1460, lantern], [1505, kataw, 17]),
        ...balloon(boule(1580, 260, 24), 400), ...row(0, [1550, bamboo, 90], [1590, basket, 36, 40]), ...pile(1650, 0, [stone, 60, 60], [boule, 18]),
      ]),
    ],
  },
  {
    name: "Under the teak roofs",
    wide: WIDE,
    burgers: ["poon", "saioua", "poon", "laap", "mok", "poon", "niao", "niao"],
    // Too low for a high shot, too far for a flat one: swing.
    bodies: [
      ...roof(600, 240, 200, [-76, basket, 40, 40], [-24, boule, 18], [24, kheua], [72, basket, 40, 40]), ...row(0, [470, kataw, 17], [530, kheua], [575, bamboo], [610, lime], [655, kheua]), hung(lantern(560, 150), 240, 80), hung(lantern(650, 150), 240, 80),
      ...row(0, [710, bamboo, 130], [745, phet]), ...pile(800, 0, [stone, 60, 50], [kheua]), ...roof(890, 200, 200, [-76, boule, 18], [-28, basket, 40, 44], [22, boule, 18], [74, basket, 36, 60]), ...row(0, [855, kheua], [905, drum, 50, 36], [955, lime]), hung(boule(930, 120, 18), 200),
      ...building(1082, [[150, [stone, 30, 60], [basket, 22], [lantern]], [78, [bamboo, 50], [basket, 18]]], [[57, boule, 16]], [[0, basket, 40, 30]]),
      ...along(ROOM, [
        ...balloon(boule(1040, 280, 24), 420), ...row(0, [1010, bamboo], [1050, kheua]), ...pile(1105, 0, [basket, 50, 50], [basket, 40, 40]),
        ...roof(1230, 230, 200, [-76, kheua], [-26, boule, 18], [24, basket, 44, 50], [76, boule, 18]), ...row(0, [1160, basket, 36, 40], [1205, kataw, 17], [1250, phet], [1290, bamboo], [1325, kheua]), hung(lantern(1180, 140), 230, 80), hung(basket(1270, 140, 40, 40), 230, 70),
        ...balloon(lantern(1390, 270), 410, 26), ...pile(1390, 0, [stone, 70, 60], [lime]), ...roof(1530, 200, 180, [-66, kheua], [-18, basket, 40, 40], [30, kheua], [70, bamboo, 60]), ...row(0, [1455, bamboo, 90], [1490, kheua], [1535, drum, 50, 40], [1585, lantern]), ...pile(1655, 0, [basket, 44, 50], [boule, 18]),
      ]),
    ],
  },
  {
    name: "The one behind the leaves",
    wide: WIDE,
    boss: "kheua",
    burgers: ["jee", "poon", "mok", "poon", "saioua", "poon", "niao", "niao"],
    // Far back in his garden of bamboo
    bodies: [
      drum(480, 0, 70, 40), ...wheel(570, 230, 130, 1.3), ...row(0, [550, kataw, 17], [595, lime], [640, bamboo, 120]), ...roof(730, 180, 130, [-44, kheua], [0, basket, 40, 40], [44, boule, 18]), ...row(0, [690, phet], [735, basket, 44, 50], [785, kheua]),
      ...balloon(boule(850, 270, 24), 410), ...row(0, [830, bamboo], [865, lantern], [905, bamboo]), ...pile(955, 0, [stone, 60, 60], [kheua]),
      stone(1100, 0, 160, 50), boss("kheua", 1100, 50, 44, { health: 600 }), ...row(50, [1040, bamboo, 100], [1160, bamboo, 100]), ...balloon(basket(1065, 250, 54, 54), 420), ...balloon(boule(1135, 250, 26), 420), ...row(0, [1003, kataw, 16], [1200, phet]),
      ...building(1298, [[150, [bamboo, 80], [basket, 20], [drum, 60, 40]], [78, [bamboo, 50], [basket, 18], [lantern]]], [[-57, kheua], [57, kheua]], [[0, lime]]),
      ...along(ROOM, [
        ...roof(1270, 200, 120, [-38, lime], [10, basket, 40, 50]), ...row(0, [1245, kataw, 17], [1290, bamboo, 90], [1325, kheua]), teak(1390, 420, 80), gong(1390, 250, 420), ...pile(1385, 0, [basket, 50, 60], [boule, 18]),
        ...roof(1510, 170, 140, [-46, boule, 18], [0, lantern], [44, basket, 36, 44]), ...row(0, [1450, bamboo], [1485, lantern], [1530, drum, 50, 36], [1580, lantern]), ...balloon(basket(1610, 260, 50, 50), 410), basket(1650, 0, 44, 60),
      ]),
    ],
  },
  {
    name: "The floating market",
    wide: WIDE,
    burgers: ["laap", "poon", "jee", "poon", "saioua", "poon", "niao", "niao"],
    // Boats with parasols and lanterns, one behind the other, and the river takes along what falls in.
    bodies: [
      river(560, 0, 200, 30), ...row(24, [485, basket, 34, 34], [530, kheua], [575, lime], [625, basket, 40, 40]), parasol(560, 170, 90), kheua(560, 196), ...balloon(lantern(660, 270), 410, 26),
      ...row(0, [695, bamboo, 120], [730, phet]), ...roof(810, 160, 140, [-46, lantern], [0, kheua], [44, kheua]), ...row(0, [780, kheua], [830, drum, 56, 50], [885, lime]), parasol(810, 300, 90),
      ...building(1003, [[150, [basket, 30, 56], [basket, 20], [lantern]], [92, [lantern], [basket, 18]]], [[-62, kheua, 15], [62, phet]], [[0, kheua]]),
      ...along(ROOM, [
        river(1030, 0, 200, -30), ...row(24, [955, basket, 36, 40], [1000, kheua], [1045, phet], [1090, kataw, 17]), teak(1030, 380, 200), hung(lantern(960, 220), 380, 90), hung(boule(1030, 190, 20), 380), hung(lantern(1100, 220), 380, 90),
        ...pile(1170, 0, [basket, 50, 50], [lantern], [kheua]), ...row(0, [1215, bamboo, 110], [1250, lantern]), ...roof(1300, 180, 120, [-38, lime], [10, lantern], [46, bamboo, 50]), ...row(0, [1295, basket, 40, 50], [1345, phet]), ...balloon(boule(1290, 290, 24), 420),
        river(1490, 0, 200, 30), ...row(24, [1415, basket, 36, 36], [1460, kheua], [1505, lime], [1555, basket, 40, 44]), parasol(1480, 170, 90), lime(1480, 196), ...balloon(basket(1590, 260, 50, 50), 410), ...row(0, [1615, kheua]), ...pile(1660, 0, [basket, 40, 60], [lantern]),
      ]),
    ],
  },
  {
    name: "Stairs in the rock",
    wide: WIDE,
    burgers: ["mok", "poon", "laap", "poon", "saioua", "poon", "niao", "niao"],
    prize: { x: 460, y: 50, r: 22 },
    wind: [falls(890, 70, 60, 1300)],
    // Up to a pool and down again behind the falls, twice
    bodies: [
      ...pile(500, 0, [stone, 70, 40], [kheua]), ...pile(580, 0, [stone, 70, 90], [lime]), ...pile(660, 0, [stone, 70, 140], [basket, 40, 40], [kheua]), ...pile(740, 0, [stone, 70, 90], [phet]), ...pile(815, 0, [stone, 60, 40], [bamboo, 80]),
      ...balloon(boule(740, 280, 24), 410), ...row(0, [870, kheua], [915, lime], [955, bamboo, 100]), ...roof(910, 200, 120, [-38, kheua], [8, basket, 40, 40]),
      ...building(1062, [[150, [bamboo, 60], [basket, 20], [boule, 20]], [78, [bamboo, 60], [basket, 18], [basket, 36, 36]]], [[-57, kheua], [57, kheua]], [[0, lime]]),
      ...along(ROOM, [
        onLine(basket(1000, 280, 46, 46), 380, 230, 90), ...row(0, [1000, kheua], [1045, basket, 44, 60], [1090, phet]), ...pile(1150, 0, [stone, 70, 60], [kheua]), ...pile(1230, 0, [stone, 70, 120], [boule, 18]), ...pile(1310, 0, [stone, 70, 180], [basket, 36, 36], [boule, 18]),
        ...pile(1390, 0, [stone, 70, 110], [boule, 18]), ...pile(1470, 0, [stone, 70, 50], [bamboo, 90]), ...balloon(lantern(1390, 280), 410, 26), teak(1500, 420, 80), gong(1500, 260, 420),
        ...row(0, [1529, lime], [1573, kheua]), ...roof(1590, 170, 120, [-38, boule, 18], [8, lantern], [46, bamboo, 60]), ...row(0, [1615, basket, 40, 50], [1662, kataw, 15]),
      ]),
    ],
  },
  {
    name: "Wheels below the falls",
    wide: WIDE,
    burgers: ["jee", "poon", "saioua", "poon", "mok", "poon", "niao", "niao"],
    wind: [falls(690, 70, 60, 1300)],
    // Water turns the wheels, the wheels turn away what is thrown, and carrying poles wait for a weight.
    bodies: [
      ...wheel(520, 170, 150, 1.2), ...row(0, [485, kheua], [530, basket, 40, 36], [580, lime]), ...pile(635, 0, [stone, 60, 50], [kheua]), ...row(0, [690, kheua], [735, bamboo, 100]), ...roof(790, 190, 120, [-38, lantern], [8, boule, 18], [46, bamboo, 60]),
      ...pole(840, lime(0, 0, 18), { high: 40, long: 170 }), ...balloon(boule(900, 290, 24), 420), ...wheel(1020, 200, 150, -1.3), ...row(0, [970, bamboo, 80], [1005, kheua], [1050, phet]), ...pile(1105, 0, [basket, 50, 60], [kheua]),
      ...building(1215, [[150, [basket, 28, 66], [basket, 20], [kataw, 20]], [78, [bamboo, 50], [basket, 18], [lantern]]], [[-57, phet], [57, kheua]], [[0, kheua]]),
      ...along(ROOM, [
        ...roof(1190, 170, 120, [-38, basket, 36, 40], [8, kheua]), ...row(0, [1165, kheua], [1210, kataw, 17], [1255, bamboo]), ...balloon(basket(1270, 260, 50, 50), 410),
        ...pole(1350, kheua(0, 0), { high: 40, long: 160 }), ...wheel(1470, 210, 140, 1.4), ...row(0, [1465, phet], [1510, lantern]), ...pile(1560, 0, [stone, 60, 60], [lime]), ...roof(1610, 200, 110, [-32, kheua], [14, boule, 18]), ...row(0, [1610, kataw, 17], [1655, basket, 40, 60]),
      ]),
    ],
  },
  {
    name: "The loom over the lagoon",
    wide: WIDE,
    burgers: ["mok", "poon", "laap", "poon", "saioua", "poon", "niao", "niao"],
    // Shuttles fly, pestles pound, and lanterns hang in the threads.
    bodies: [
      shuttle(560, 260, 70, 3.4), ...row(0, [480, drum, 60, 36], [535, kheua], [570, bamboo, 100], [605, lime], [645, bamboo, 100]), ...roof(570, 150, 90, [-22, kheua], [20, kheua]), pestle(700, 90, 70, 3), ...pile(760, 0, [basket, 50, 50], [phet]),
      teak(860, 400, 220), hung(lantern(780, 240), 400, 90), hung(basket(840, 230, 44, 44), 400, 80), hung(lantern(900, 240), 400, 90), hung(boule(955, 220, 20), 400), ...row(0, [815, kataw, 17], [860, stone, 40, 50], [905, lantern], [950, bamboo, 90]),
      shuttle(1080, 270, -70, 3.1), ...roof(1070, 160, 130, [-44, boule, 18], [0, basket, 40, 40], [44, boule, 18]), ...row(0, [1010, phet], [1060, drum, 50, 40], [1110, kataw, 17]), pestle(1210, 90, 70, 2.8),
      ...building(1313, [[150, [bamboo, 74], [basket, 20], [lantern]], [78, [bamboo, 54], [basket, 18], [lantern]]], [], [[0, kheua]]),
      ...along(ROOM, [
        ...pile(1258, 0, [stone, 50, 60], [boule, 18]), teak(1330, 390, 190), hung(lantern(1255, 240), 390, 90), hung(boule(1320, 240, 22), 390, 80), hung(lantern(1385, 210), 390), ...row(0, [1298, bamboo, 90], [1330, phet], [1374, kheua]), ...pile(1425, 0, [basket, 44, 60], [lime]),
        ...roof(1530, 180, 140, [-46, boule, 18], [0, lantern], [44, bamboo, 60]), shuttle(1530, 300, 60, 3.6), ...row(0, [1485, bamboo, 90], [1520, kheua], [1565, lantern], [1610, bamboo, 90]), ...pile(1655, 0, [basket, 44, 50], [boule, 18]),
      ]),
    ],
  },
  {
    name: "King Durian",
    wide: WIDE,
    boss: "durian",
    burgers: ["poon", "mok", "poon", "jee", "saioua", "poon", "niao", "niao"],
    // His rock in the middle of the lagoon, and all the country has built around it
    bodies: [
      drum(470, 0, 60, 36), onLine(boule(520, 250, 26), 360, 260, 90), ...row(0, [525, kheua], [570, lime], [615, bamboo]), ...roof(680, 160, 110, [-32, kheua], [14, kheua]), ...row(0, [660, phet], [705, basket, 44, 50]), ...wheel(800, 230, 130, -1.3), ...row(0, [765, kheua], [810, bamboo, 80], [845, lime]),
      ...pile(905, 0, [stone, 60, 60], [kheua]), stone(1060, 0, 180, 60), boss("durian", 1060, 60, 48, { health: 1050 }), ...row(60, [990, bamboo, 100], [1130, bamboo, 100]), ...balloon(basket(1025, 270, 56, 56), 430), ...balloon(boule(1100, 270, 28), 430), kataw(953, 0, 16),
      ...building(1240, [[150, [bamboo, 66], [basket, 20], [drum, 56, 40]], [78, [basket, 22, 46], [basket, 18]]], [[-57, kheua], [57, phet]], [[0, lime]]),
      ...along(ROOM, [
        ...row(0, [1175, phet], [1220, basket, 44, 50]), ...roof(1240, 190, 120, [-38, lime], [8, boule, 18], [46, bamboo, 60]), teak(1350, 420, 80), gong(1350, 250, 420), ...row(0, [1265, kheua], [1310, lantern]), ...pile(1365, 0, [basket, 50, 50], [kheua]),
        river(1500, 0, 170, 25), ...row(24, [1440, basket, 34, 34], [1485, kataw, 17], [1530, kataw, 17]), ...roof(1500, 190, 130, [-42, boule, 18], [2, basket, 40, 44], [44, boule, 18]), ...balloon(lantern(1610, 270), 410, 26), ...row(0, [1610, lantern]), basket(1655, 0, 40, 60),
      ]),
    ],
  },
];

// The secret levels of these two, which stand behind all others for the same reason
export const CHOWDER = {
  name: "The secret chowder",
  secret: true,
  from: 8,
  place: "galley",
  wide: WIDE,
  burgers: ["shrimp", "fish", "shrimp", "cheese", "classic", "shrimp", "big", "big"],
  steam: [{ x: 460, w: 70, top: 130, lift: 2000 }],
  // Cooked at midnight, while the ship rolls: cheese and ice from the stores, and two who want it all.
  bodies: [
    ...row(0, [530, crate], [580, pickle], [625, barrel]), ...deck(590, 160, 156, [-44, barrel, 16], [0, garlic], [46, pickle]), ...belfry(710, 290), board(860, 430, 260), latched(cheese(770, 280, 54, 54), 430), latched(barrel(860, 280, 26), 430), latched(crate(950, 280, 50, 50), 430),
    ...pile(690, 0, [cheese, 50, 60], [onion]), ...row(0, [745, chili], [790, glass, 80], [900, glass, 80], [940, garlic]), { ...foe("pumpkin", 845, 0, 34), health: 700 }, ...pile(1000, 0, [ice, 50, 50], [ice, 40, 40], [pickle]),
    ...building(1115, [[150, [cheese, 30, 60], [cheese, 22], [soda]], [78, [toast, 50], [ice, 18], [barrel, 18]]], [[-57, pickle], [57, pickle]], [[0, onion]]),
    ...along(ROOM, [
      ...spoonful(1130, onion(0, 0), { high: 40, long: 190 }), ...deck(1120, 210, 130, [-44, pin, 18], [0, chili], [44, pickle]), toaster(1290, 0), ...shelf(floe, 1300, 190, 120, [-38, barrel, 16], [6, garlic]),
      ...row(0, [1360, pickle]), cheese(1450, 0, 100, 40), { ...foe("eggplant", 1450, 40, 34), health: 700 }, ...row(0, [1525, soda], [1565, chili], [1610, onion]), ...deck(1570, 190, 146, [-38, barrel, 18], [6, pickle], [46, soda]), ...pile(1660, 0, [crate], [crate], [pickle]),
    ]),
  ],
};
export const STEW = {
  name: "Grandmother's or lam",
  secret: true,
  from: 9,
  place: "lagoon",
  wide: WIDE,
  burgers: ["poon", "laap", "poon", "mok", "saioua", "poon", "niao", "niao"],
  // Pepper wood, herbs and mushrooms come over the lagoon in baskets; the mortar never rests.
  bodies: [
    drum(470, 0, 60, 34), onLine(basket(520, 250, 48, 48), 350, 240, 100), ...row(0, [530, kheua], [575, bamboo], [610, lime]), ...roof(680, 160, 120, [-38, kheua], [8, basket, 40, 40]), ...row(0, [660, phet], [705, kataw, 17]), pestle(780, 90, 70, 3.2),
    ...pile(840, 0, [basket, 50, 60], [kheua]), stone(960, 0, 110, 40), { ...foe("jackfruit", 960, 40, 34), health: 500 }, ...balloon(basket(960, 270, 54, 54), 420), ...row(0, [890, phet], [1030, bamboo, 100], [1065, lime]),
    ...building(1161, [[150, [bamboo, 64], [basket, 20], [lantern]], [78, [bamboo, 50], [basket, 18], [basket, 36, 36]]], [[-57, phet], [57, kheua]], [[0, kheua]]),
    ...along(ROOM, [
      ...roof(1130, 190, 130, [-42, kheua], [2, boule, 18], [46, bamboo, 60]), ...row(0, [1110, kheua], [1155, drum, 44, 40]), teak(1230, 420, 80), gong(1230, 260, 420), ...pile(1220, 0, [stone, 60, 50], [boule, 18]),
      ...balloon(boule(1330, 270, 26), 420), ...row(0, [1275, bamboo], [1395, bamboo, 100]), stone(1335, 0, 90, 40), { ...foe("papaya", 1335, 40, 32), health: 500 }, ...roof(1500, 180, 140, [-46, boule, 18], [0, basket, 40, 44], [44, boule, 18]), ...row(0, [1440, kataw, 17], [1485, kataw, 17], [1530, basket, 40, 44], [1580, kheua]),
      ...balloon(lantern(1610, 270), 410, 26), ...pile(1655, 0, [basket, 44, 60], [boule, 18]),
    ]),
  ],
};
