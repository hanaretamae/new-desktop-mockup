// The levels of the Sloppy Burger games: what stands where, in world units. A level is a contraption of food
// and kitchen things, not a house with foes in it: something has to roll, tip, swing or pop.

import { FREEZER, HILLS, NOODLES, SUNDAE } from "./burger-hard-levels.js";
import { CHOWDER, GALLEY, LAGOON, STEW } from "./burger-fourth-levels.js";
import { MARKET, MEKONG, RECIPE } from "./burger-laos-levels.js";
import { WORLD, board, boss, box, foe, glass, hung, pickle, pin, spoonful, toast } from "./burger-parts.js";

export { WORLD };

const PICNIC = [
  {
    name: "Lunch break",
    burgers: ["classic", "classic", "classic", "classic"],
    // Slices of toast in a row: the first one tips them all.
    bodies: [toast(480), toast(524), toast(568), toast(612), toast(656), pickle(712, 0), box("cheese", 790, 0, 46, 44), pickle(790, 44)],
  },
  {
    name: "Pin and pickles",
    burgers: ["classic", "classic", "classic", "classic"],
    // The rolling pin falls from the shelf onto the slope and rolls.
    bodies: [board(476, 122, 84), pin(486, 136), board(596, 38, 180, 14, { a: 0.4 }), pickle(716, 0), pickle(752, 0), pickle(788, 0), box("cheese", 850, 0, 40, 70), pickle(850, 70)],
  },
  {
    name: "A spoonful",
    burgers: ["classic", "cheese", "cheese", "classic"],
    bodies: [...spoonful(590, pickle(0, 0)), board(810, 190, 120), pickle(790, 204), box("cheese", 836, 204, 26, 40), pickle(880, 0)],
  },
  {
    name: "Crispy wings",
    burgers: ["chicken", "chicken", "chicken", "chicken"],
    prize: { x: 318, y: 66, r: 22 },
    // Pickles on the washing line
    bodies: [board(690, 330, 340), hung(pickle(560, 190), 330), hung(pickle(690, 110), 330), hung(pickle(820, 220), 330), toast(760, 0, 70), pickle(820, 0)],
  },
  {
    name: "The onion baron",
    boss: "onion",
    burgers: ["big", "chicken", "big", "classic"],
    // On his cake, under his chandelier
    bodies: [box("cheese", 700, 0, 190, 34), box("cheese", 700, 34, 120, 34), boss("onion", 700, 68, 40, { layers: 2, health: 420 }), board(700, 350, 130), hung(box("cheese", 700, 220, 54, 54), 350, 90), board(540, 150, 76), pin(546, 164, 22), pickle(850, 0), pickle(890, 0)],
  },
  {
    name: "In the pickle jar",
    burgers: ["classic", "chicken", "cheese", "big", "cheese", "big"],
    bodies: [
      glass(640, 0, 110), pickle(668, 0), pickle(705, 0), pickle(742, 0), glass(770, 0, 110), toast(560, 0, 60), glass(842, 0, 70), foe("onion", 872, 0, 20), glass(902, 0, 70),
      toast(520, 0, 60), box("cheese", 600, 0, 40, 50), pickle(600, 50), board(500, 300, 90), pin(500, 314),
      board(706, 200, 190), glass(622, 214, 60), pickle(655, 214), foe("onion", 700, 214, 19), pickle(745, 214), glass(780, 214, 60), board(880, 170, 90), pickle(865, 184), box("soda", 900, 184, 28, 48),
    ],
  },
  {
    name: "Jelly steps",
    burgers: ["classic", "chicken", "cheese", "classic", "cheese", "big"],
    bodies: [
      box("jelly", 450, 0, 110, 26), toast(560, 0, 170), box("jelly", 650, 0, 110, 26), board(790, 130, 150), pickle(760, 144), box("soda", 795, 144, 28, 48), foe("onion", 830, 144, 19), pickle(870, 0), box("soda", 905, 0, 28, 48), pickle(940, 0),
      toast(530, 0, 100), toast(725, 0, 90), box("jelly", 790, 0, 90, 26), board(660, 260, 120), pickle(630, 274), box("soda", 668, 274, 28, 48), pickle(700, 274), board(880, 250, 100), foe("chili", 860, 264, 17), foe("onion", 900, 264, 19),
    ],
  },
  {
    name: "Chili fuse",
    burgers: ["classic", "chicken", "cheese", "cheese", "big", "classic"],
    steam: [{ x: 470, w: 100, top: 110, lift: 2100 }],
    // Up the stairs, one sets off the next.
    bodies: [
      toast(560, 0, 90), ...[[626, 30], [700, 66], [774, 102]].flatMap(([x, high]) => [box("cheese", x, 0, 54, high), foe("chili", x, high, 17)]), box("cheese", 850, 0, 54, 138), foe("onion", 850, 138, 20), board(690, 290, 90), pickle(690, 304), pickle(905, 0),
      toast(663, 0, 90), toast(737, 0, 120), board(850, 290, 110), pickle(825, 304), foe("chili", 875, 304, 17), box("soda", 940, 0, 28, 48), board(570, 200, 90), foe("chili", 550, 214, 17), box("soda", 590, 214, 28, 48), board(770, 400, 80), hung(box("soda", 770, 250, 28, 48), 400, 90),
    ],
  },
  {
    name: "Watch the spatula",
    burgers: ["classic", "chicken", "cheese", "big", "classic", "big"],
    bodies: [
      box("spatula", 470, 130, 22, 130, { move: { dx: 0, dy: 115, period: 3.2 } }),
      board(640, 320, 90),
      hung(box("cheese", 640, 100, 50, 50), 320),
      toast(710, 0, 100),
      toast(760, 0, 100),
      foe("onion", 830, 0, 20),
      foe("chili", 880, 0, 16),
      board(800, 200, 110),
      pickle(780, 214),
      box("soda", 826, 214, 28, 48),
      box("spatula", 700, 220, 20, 110, { move: { dx: 0, dy: 90, period: 2.6 } }), toast(590, 0, 90), pickle(625, 0), pickle(668, 0), board(560, 210, 90), pickle(540, 224), foe("chili", 580, 224, 17), board(900, 310, 100), foe("onion", 880, 324, 19), box("soda", 920, 324, 28, 48), pickle(925, 0),
    ],
  },
  {
    name: "The eggplant's feast",
    boss: "eggplant",
    burgers: ["classic", "chicken", "cheese", "big", "big", "cheese"],
    // In the fruit bowl, with the larder over him
    bodies: [
      box("jelly", 470, 0, 90, 24),
      board(590, 150, 100),
      foe("onion", 590, 164, 20),
      foe("chili", 640, 0, 17),
      glass(694, 0, 56),
      boss("eggplant", 750, 0, 40, { health: 1500 }),
      glass(806, 0, 56),
      board(750, 370, 210),
      hung(box("cheese", 712, 240, 48, 48), 370, 80),
      hung(box("cheese", 790, 240, 48, 48), 370, 80),
      box("soda", 840, 0, 28, 48),
      pickle(885, 0),
      board(880, 190, 100), pickle(860, 204), foe("chili", 900, 204, 17), toast(560, 0, 80), toast(600, 0, 80), box("soda", 625, 164, 28, 48), board(480, 250, 80), pin(480, 264), pickle(925, 0), board(620, 290, 80), pickle(605, 304), pickle(640, 304),
    ],
  },
];

const KITCHEN = [
  {
    name: "Toast time",
    burgers: ["classic", "chicken", "classic", "chicken"],
    // Whatever lands in the toaster pops up.
    bodies: [box("toaster", 440, 0, 96, 56), toast(560, 0, 210), board(700, 230, 150), pickle(660, 244), pickle(736, 244), pickle(620, 0), glass(670, 0, 90), toast(698, 244, 60), box("cheese", 790, 0, 50, 70), toast(790, 70, 60), board(850, 330, 60), hung(box("pan", 850, 150, 20, 60), 330)],
  },
  {
    name: "Order up!",
    burgers: ["classic", "cheese", "classic", "cheese"],
    // The belt takes along what lies on it, under the lid.
    bodies: [box("belt", 620, 0, 300, 26, { belt: 260 }), board(660, 118, 210), toast(690, 26, 60), pickle(660, 132), pickle(815, 0), pickle(850, 0), pickle(885, 0), toast(610, 132, 60), box("cheese", 706, 132, 44, 44), glass(786, 0, 70), board(850, 330, 70), hung(box("pan", 850, 170, 20, 60), 330)],
  },
  {
    name: "Garlic breath",
    burgers: ["classic", "big", "chicken", "classic"],
    // It falls apart into cloves, and each of them is as cross.
    bodies: [box("cheese", 560, 0, 60, 50), foe("garlic", 560, 50, 23), glass(690, 0, 60), foe("garlic", 730, 0, 23), glass(770, 0, 60), board(850, 260, 90), hung(pickle(850, 130), 260), box("jelly", 470, 0, 70, 24), box("soda", 640, 0, 28, 48), board(730, 150, 110), toast(700, 164, 60), toast(760, 164, 60)],
  },
  {
    name: "Bubble bath",
    burgers: ["fish", "fish", "classic", "fish"],
    bodies: [glass(600, 0, 150), pickle(634, 0), foe("onion", 680, 0, 20), glass(714, 0, 150), box("cheese", 800, 0, 50, 90), pickle(800, 90), pickle(862, 0), toast(900, 0, 70), toast(760, 0, 70), board(660, 360, 130), hung(box("pan", 625, 210, 20, 60), 360), hung(box("pan", 695, 210, 20, 60), 360)],
  },
  {
    name: "The garlic count",
    boss: "garlic",
    burgers: ["big", "fish", "chicken", "big", "classic"],
    // His fan keeps guests away.
    wind: [{ x: 520, y: 190, w: 130, h: 260, push: -420 }],
    bodies: [box("cheese", 720, 0, 150, 60), boss("garlic", 720, 60, 38, { cloves: 5, health: 1500 }), board(720, 360, 150), hung({ kind: "pan", x: 670, y: 260, w: 74, h: 16 }, 360), hung({ kind: "pan", x: 770, y: 260, w: 74, h: 16 }, 360), foe("chili", 600, 0, 17), pickle(850, 0), pickle(890, 0), toast(550, 0, 110), glass(632, 0, 110), box("soda", 815, 0, 28, 48)],
  },
  {
    name: "Swinging pans",
    burgers: ["classic", "chicken", "fish", "big", "cheese", "big"],
    // Each pan hits the next.
    bodies: [
      board(600, 330, 220), ...[530, 600, 670].map((x) => hung(box("pan", x, 110, 20, 64), 330)), box("cheese", 740, 0, 44, 110), foe("garlic", 740, 110, 20), foe("chili", 600, 0, 17), pickle(810, 0), box("cheese", 870, 0, 44, 60), foe("onion", 870, 60, 19), box("spatula", 460, 70, 20, 110, { move: { dx: 0, dy: 100, period: 3 } }), toast(645, 0, 84), toast(685, 0, 84),
      board(830, 350, 150), hung(box("pan", 790, 190, 20, 64), 350), hung(box("pan", 850, 190, 20, 64), 350), board(920, 170, 90), pickle(900, 184), foe("chili", 940, 184, 17), toast(560, 0, 84), pickle(530, 0), pickle(925, 0), box("soda", 960, 0, 28, 48),
      foe("onion", 560, 344, 19), toast(600, 344, 60), pickle(640, 344),
    ],
  },
  {
    name: "Rush hour",
    burgers: ["cheese", "classic", "big", "fish", "chicken", "classic", "big"],
    bodies: [
      box("belt", 600, 0, 240, 24, { belt: 240 }), box("belt", 730, 170, 260, 18, { belt: -200 }), foe("chili", 830, 188, 17), box("soda", 760, 188, 28, 48), pickle(690, 188), toast(600, 24, 60), foe("onion", 780, 0, 20), board(905, 120, 70), foe("garlic", 905, 134, 22), board(620, 330, 80), hung(foe("onion", 620, 250, 18), 330), box("jelly", 845, 0, 60, 24), box("spatula", 450, 110, 20, 110, { move: { dx: 0, dy: 90, period: 2.6 } }),
      toast(660, 24, 60), pickle(560, 24), box("belt", 800, 300, 200, 18, { belt: 70 }), pickle(740, 318), toast(780, 318, 60), pickle(820, 318), box("soda", 865, 318, 28, 48), pickle(905, 0), foe("chili", 940, 0, 17), board(520, 390, 80), hung(box("pan", 520, 230, 20, 60), 390),
    ],
  },
  {
    name: "The dumbwaiter",
    burgers: ["classic", "fish", "chicken", "cheese", "big", "classic"],
    prize: { x: 520, y: 70, r: 22 },
    bodies: [
      board(500, 150, 90, 16, { move: { dx: 0, dy: 120, period: 4.2 } }), box("toaster", 600, 0, 90, 50), board(770, 250, 130), pickle(740, 264), foe("garlic", 800, 264, 20), board(780, 110, 110), foe("onion", 780, 124, 19), pickle(740, 0), foe("chili", 800, 0, 17), glass(690, 0, 80), toast(860, 0, 110), box("cheese", 895, 0, 44, 60), board(640, 400, 80), hung(box("pan", 640, 250, 20, 60), 400),
      board(905, 210, 80, 16, { move: { dx: 0, dy: 50, period: 3.6 } }), pickle(895, 60), board(780, 370, 130), foe("onion", 745, 384, 19), box("soda", 785, 384, 28, 48), pickle(820, 384), glass(740, 124, 60), box("soda", 815, 124, 28, 48), pickle(665, 0), toast(935, 0, 90), pickle(960, 0),
    ],
  },
  {
    name: "Midnight dishes",
    burgers: ["chicken", "classic", "fish", "cheese", "big", "big"],
    wind: [{ x: 640, y: 160, w: 200, h: 180, push: 380 }],
    bodies: [
      ...spoonful(520, { ...foe("garlic", 0, 0, 20) }, { high: 40, long: 190 }), toast(670, 0, 110), toast(712, 0, 110), toast(754, 0, 110), foe("onion", 808, 0, 20), board(700, 380, 90), hung(pickle(700, 250), 380), board(880, 160, 90), pin(866, 174, 18), foe("chili", 900, 174, 16), pickle(880, 0), hung(box("soda", 735, 250, 28, 48), 380, 90), board(590, 250, 80), glass(590, 264, 50),
      pickle(567, 264, 15), foe("onion", 613, 264, 15), toast(836, 0, 110), box("soda", 925, 0, 28, 48), pickle(958, 0), board(830, 290, 100), foe("garlic", 805, 304, 20), toast(840, 304, 60), pickle(865, 304), board(470, 330, 70), pin(470, 344),
    ],
  },
  {
    name: "The pumpkin's kitchen",
    boss: "pumpkin",
    burgers: ["fish", "classic", "chicken", "big", "classic", "big", "cheese"],
    // The chef at the end of the belt
    bodies: [
      box("belt", 560, 0, 220, 24, { belt: 250 }),
      foe("garlic", 560, 24, 20),
      box("toaster", 720, 0, 90, 44),
      board(700, 390, 170),
      hung({ kind: "pan", x: 650, y: 250, w: 20, h: 64 }, 390),
      hung(box("soda", 750, 230, 28, 48), 390, 90),
      box("cheese", 850, 0, 120, 50),
      boss("pumpkin", 850, 50, 44, { health: 900 }),
      board(560, 190, 100),
      foe("chili", 540, 204, 17),
      pickle(585, 204),
      box("spatula", 430, 90, 20, 120, { move: { dx: 0, dy: 100, period: 3 } }),
      toast(925, 0, 80),
      toast(500, 24, 60), pickle(620, 24), toast(777, 0, 80), pickle(955, 0), board(880, 260, 110), pickle(850, 274), box("soda", 887, 274, 28, 48), pickle(920, 274), board(560, 290, 100), foe("onion", 530, 304, 19), toast(562, 304, 50), pickle(595, 304), hung(box("pan", 700, 250, 20, 64), 390),
    ],
  },
];

// One for each episode, opened by the bottle hidden in it (`from`)
const SECRET = [
  {
    name: "The secret sauce",
    secret: true,
    from: 0,
    burgers: ["cheese", "classic", "chicken", "big", "big"],
    steam: [{ x: 400, w: 90, top: 150, lift: 2100 }],
    bodies: [
      ...spoonful(570, foe("chili", 0, 0, 17), { high: 40, long: 200 }),
      board(700, 360, 260),
      hung(foe("onion", 610, 230, 19), 360),
      hung(box("soda", 700, 220, 28, 48), 360, 100),
      hung(foe("onion", 790, 230, 19), 360),
      box("cheese", 760, 0, 90, 40),
      foe("eggplant", 760, 40, 34),
      pin(850, 0, 22),
      foe("chili", 895, 0, 17),
    ],
  },
  {
    name: "The secret bun",
    secret: true,
    from: 1,
    place: "kitchen",
    burgers: ["fish", "cheese", "chicken", "classic", "big"],
    // At night all of them are after the dough on the belt.
    bodies: [
      box("toaster", 450, 0, 90, 50),
      box("belt", 640, 0, 220, 24, { belt: -180 }),
      toast(580, 24, 60),
      foe("garlic", 680, 24, 20),
      board(660, 180, 200),
      foe("onion", 600, 194, 19),
      box("soda", 664, 194, 28, 48),
      foe("chili", 720, 194, 17),
      board(710, 390, 200),
      hung({ kind: "pan", x: 640, y: 160, w: 20, h: 64 }, 390),
      hung(pickle(780, 270), 390),
      box("cheese", 850, 0, 70, 60),
      { ...foe("pumpkin", 850, 60, 32), health: 1500 },
    ],
  },
];

// Results and films already seen are kept by the place in this list, so new ones come at its end. Whoever plays
// sees the secret episode of a game last.
const inOrder = (all, wanted) => all.flatMap(({ game, secret }, index) => (game === wanted && !secret ? [index] : [])).concat(all.flatMap(({ game, secret }, index) => (game === wanted && secret ? [index] : [])));
export const EPISODES = [
  { game: "sloppy", name: "The picnic", place: "picnic" },
  { game: "sloppy", name: "The big kitchen", place: "kitchen" },
  { game: "sloppy", name: "The secret recipe", place: "picnic", secret: true },
  { game: "laos", name: "Down the Mekong", place: "mekong" },
  { game: "laos", name: "The night market", place: "market" },
  { game: "laos", name: "Grandmother's recipe", place: "mekong", secret: true },
  { game: "sloppy", name: "The deep freeze", place: "freezer", hard: true },
  { game: "laos", name: "Above the clouds", place: "hills", hard: true },
  { game: "sloppy", name: "The stormy galley", place: "galley", hard: true },
  { game: "laos", name: "The blue lagoon", place: "lagoon", hard: true },
].map((episode, index, all) => ({ ...episode, number: inOrder(all, episode.game).indexOf(index) + 1 }));
// The episodes of a game, by their places among all, in the order in which they are played
export const episodesOf = (game) => inOrder(EPISODES, game);
// The one that follows, or null after the last
export const nextEpisode = (episode) => {
  const all = episodesOf(EPISODES[episode].game);
  return all[all.indexOf(episode) + 1] ?? null;
};

// `burgers` are shot in this order. `steam` lifts burgers while they are in it, `wind` pushes them
// along; a `move` swings a fixed thing to and fro. `prize` is what a burger only has to touch: it
// opens the secret level of its episode, whose name is not told before. `place` is another one than that of
// the episode.
export const LEVELS = [PICNIC, KITCHEN, SECRET, MEKONG, MARKET, RECIPE, FREEZER, HILLS].flatMap((levels, episode) => levels.map((level, index) => ({ ...level, episode, number: index + 1 })))
  .concat({ ...SUNDAE, episode: 2, number: 3 }, { ...NOODLES, episode: 5, number: 3 })
  .concat([GALLEY, LAGOON].flatMap((levels, index) => levels.map((level, at) => ({ ...level, episode: 8 + index, number: at + 1 }))), { ...CHOWDER, episode: 2, number: 4 }, { ...STEW, episode: 5, number: 4 });

export const placeOf = ({ place, episode }) => place ?? EPISODES[episode].place;

// Which one it is among all levels at its place, for the shape of the land
export const landIndex = (level) => LEVELS.filter((other) => placeOf(other) === placeOf(level)).indexOf(level);

export const nextLevel = (index) => {
  const next = LEVELS.findIndex(({ episode }, other) => other > index && episode === LEVELS[index].episode);
  return next < 0 ? null : next;
};
