// The third episodes of the Sloppy Burger games, for those who have mastered the others: the deep freeze, where
// nothing stays where it is put, and the rice terraces above the clouds. The search for burger-kitchen.js found no level
// here that falls to a single burger. What belongs to Laos keeps to the rules at the head of burger-laos-levels.js.
import { board, boss, box, foe, glass, hung, pickle, pin, toast } from "./burger-parts.js";
import { bamboo, basket, boule, drum, falls, kheua, lantern, lime, parasol, phet, river, stone, teak, wheel } from "./burger-laos-levels.js";

// Frozen things slide: blocks that break, and shelves on which nothing holds.
const ice = (x, bottom, w, h) => box("ice", x, bottom, w, h);
const floe = (x, bottom, w, h = 16, extra) => box("floe", x, bottom, w, h, extra);
// Rings and throws back what hits it
const gong = (x, bottom, high, r = 30) => hung({ kind: "gong", x, y: 470 - bottom - r, r }, high);

export const FREEZER = [
  {
    name: "Cold start",
    burgers: ["cheese", "big", "chicken", "classic"],
    bodies: [ice(520, 0, 60, 60), ice(520, 60, 44, 60), ice(620, 0, 24, 190), pickle(664, 0), pickle(704, 0), floe(790, 170, 150), foe("onion", 760, 186, 19), pickle(826, 186), pickle(880, 0), ice(520, 120, 30, 40), ice(745, 0, 40, 70), ice(793, 186, 28, 44), ice(835, 0, 28, 80), box("spatula", 440, 90, 20, 110, { move: { dx: 0, dy: 100, period: 3 } })],
  },
  {
    name: "Black ice",
    burgers: ["classic", "big", "chicken", "cheese", "fish"],
    // Whatever comes down on the upper slope slides on to the lower one.
    bodies: [floe(560, 210, 190, 16, { a: 0.2 }), floe(740, 100, 180, 16, { a: -0.16 }), board(476, 262, 60), pin(476, 276, 18), pickle(560, 0), foe("onion", 610, 0, 20), glass(660, 0, 80), pickle(760, 0), foe("garlic", 812, 0, 21), board(880, 190, 70), pickle(880, 204), ice(715, 0, 40, 60), ice(852, 0, 28, 70), board(650, 390, 90), hung(box("pan", 650, 280, 20, 60), 390)],
  },
  {
    name: "Cold draught",
    burgers: ["fish", "classic", "big", "chicken"],
    // The door is open, and everything light is blown back.
    wind: [{ x: 540, y: 200, w: 170, h: 320, push: -520 }],
    bodies: [glass(650, 0, 120), foe("garlic", 690, 0, 21), glass(730, 0, 120), ice(790, 0, 56, 90), pickle(790, 90), board(700, 250, 130), foe("chili", 670, 264, 16), pickle(735, 264), foe("onion", 865, 0, 20), glass(530, 0, 110), box("toaster", 600, 0, 70, 44), ice(702, 264, 24, 50), ice(831, 0, 24, 100)],
  },
  {
    name: "The ice machine",
    burgers: ["cheese", "chicken", "fish", "big", "classic"],
    bodies: [box("belt", 570, 0, 220, 26, { belt: -230 }), ice(520, 26, 40, 40), ice(580, 26, 40, 40), foe("onion", 640, 26, 19), box("spatula", 715, 140, 20, 140, { move: { dx: 0, dy: 110, period: 2.6 } }), floe(810, 210, 150), pickle(770, 226), pickle(842, 226), foe("garlic", 780, 0, 21), glass(826, 0, 90), pickle(868, 0), board(620, 390, 100), hung(box("soda", 620, 260, 28, 48), 390, 90), ice(806, 226, 28, 50), ice(908, 0, 40, 110)],
  },
  {
    name: "The baron on ice",
    boss: "onion",
    burgers: ["chicken", "big", "fish", "classic", "big"],
    bodies: [floe(520, 130, 90, 16, { move: { dx: 0, dy: 90, period: 3.4 } }), ice(660, 0, 50, 90), ice(800, 0, 50, 90), floe(730, 90, 200), boss("onion", 730, 106, 42, { layers: 2, health: 300 }), foe("chili", 600, 0, 17), board(730, 380, 180), hung(box("pan", 670, 230, 20, 64), 380), hung(box("pan", 790, 230, 20, 64), 380), pickle(560, 0), ice(700, 0, 24, 70), box("soda", 740, 0, 28, 48), ice(838, 0, 24, 60)],
  },
  {
    name: "Frozen peas",
    burgers: ["big", "chicken", "classic", "fish", "cheese", "big", "classic"],
    // They hang in nets and lie behind glass.
    bodies: [
      board(670, 360, 320), hung(pickle(540, 200, 15), 360), hung(pickle(620, 120, 15), 360), hung(pickle(700, 200, 15), 360), hung(pickle(790, 120, 15), 360), glass(580, 0, 90), foe("onion", 620, 0, 19), glass(660, 0, 90), glass(740, 0, 90), foe("garlic", 785, 0, 20), glass(830, 0, 90), pickle(880, 0), floe(490, 100, 80, 16, { move: { dx: 0, dy: 70, period: 3.2 } }), ice(700, 0, 28, 60), floe(860, 220, 90), ice(860, 236, 40, 44),
      pickle(560, 374, 15), ice(600, 374, 40, 40), foe("onion", 648, 374, 19), box("soda", 695, 374, 28, 48), ice(742, 374, 36, 50), foe("garlic", 790, 374, 20), hung(box("pan", 660, 210, 20, 60), 360), hung(box("soda", 745, 230, 28, 48), 360, 90), ice(915, 0, 28, 80), pickle(950, 0), foe("chili", 822, 236, 16),
    ],
  },
  {
    name: "Slippery stairs",
    burgers: ["classic", "fish", "chicken", "cheese", "big", "fish", "classic"],
    prize: { x: 430, y: 40, r: 22 },
    bodies: [
      floe(520, 40, 90, 16, { a: -0.12 }), floe(630, 100, 90, 16, { a: -0.12 }), floe(740, 160, 90, 16, { a: -0.12 }), ice(690, 0, 16, 90), pickle(630, 0), foe("onion", 740, 0, 20), foe("chili", 790, 0, 16), ice(850, 0, 50, 200), foe("garlic", 850, 200, 20), pickle(905, 0), board(620, 380, 90), hung(pickle(620, 250), 380), ice(590, 0, 28, 50), box("soda", 662, 0, 24, 44), box("spatula", 720, 290, 20, 90, { move: { dx: 60, dy: 0, period: 3 } }),
      floe(925, 170, 80), pickle(903, 186), ice(942, 186, 36, 40), ice(945, 0, 28, 70), floe(500, 220, 100), foe("onion", 478, 236, 19), pickle(520, 236), floe(800, 390, 110), pickle(768, 406), ice(804, 406, 30, 40), foe("chili", 838, 406, 16), hung(box("soda", 586, 250, 28, 48), 380, 90), foe("garlic", 620, 394, 20),
    ],
  },
  {
    name: "Rush for ice cream",
    burgers: ["cheese", "fish", "classic", "big", "chicken", "big", "classic"],
    wind: [{ x: 720, y: 240, w: 200, h: 150, push: 420 }],
    bodies: [
      box("toaster", 470, 0, 90, 48), box("belt", 640, 170, 190, 18, { belt: 230 }), pickle(590, 188), foe("onion", 650, 188, 18), toast(560, 0, 90), foe("garlic", 610, 0, 21), glass(660, 0, 100), pickle(710, 0), foe("chili", 755, 0, 17), floe(850, 120, 110), pickle(826, 136), pickle(876, 136), pickle(880, 0), ice(790, 0, 28, 90), ice(840, 0, 28, 80), board(540, 390, 80), hung(box("pan", 540, 270, 20, 60), 390),
      ice(695, 188, 30, 40), box("belt", 800, 290, 180, 18, { belt: -70 }), foe("garlic", 742, 308, 20), toast(780, 308, 60), pickle(815, 308), box("soda", 860, 308, 28, 48), ice(925, 0, 36, 90), pickle(925, 90), hung(ice(572, 270, 36, 40), 390, 90), pickle(520, 404), toast(550, 404, 50), floe(640, 370, 90), ice(620, 386, 30, 40), foe("onion", 660, 386, 19),
    ],
  },
  {
    name: "Thin ice",
    burgers: ["cheese", "chicken", "big", "fish", "classic", "big", "cheese"],
    // Two floors that hold until something heavy falls on them
    bodies: [
      board(490, 270, 70), pickle(490, 284), ice(560, 0, 24, 90), ice(680, 0, 24, 90), ice(620, 90, 170, 18), foe("garlic", 600, 108, 20), pickle(650, 108), board(670, 380, 160), hung(foe("onion", 630, 240, 19), 380), hung(pickle(730, 290), 380), glass(704, 0, 80), foe("garlic", 730, 0, 19), box("spatula", 762, 150, 20, 150, { move: { dx: 0, dy: 120, period: 3 } }), ice(796, 0, 24, 120), ice(872, 0, 24, 120), ice(834, 120, 112, 18), pickle(812, 138), foe("garlic", 852, 138, 20), box("toaster", 470, 0, 80, 44), box("soda", 620, 0, 28, 48), ice(834, 0, 30, 70),
      pickle(610, 394), ice(650, 394, 36, 40), foe("garlic", 698, 394, 20), ice(734, 394, 30, 50), floe(860, 250, 110), foe("onion", 826, 266, 19), ice(866, 266, 36, 40), pickle(903, 266), ice(925, 0, 24, 90), pickle(925, 90), glass(517, 284, 50), hung(box("soda", 688, 250, 28, 48), 380, 90),
    ],
  },
  {
    name: "The eggplant thaws",
    boss: "eggplant",
    burgers: ["fish", "big", "chicken", "cheese", "big", "classic", "big"],
    // The king of the first episode, with a chef for a guard
    bodies: [
      floe(480, 150, 80, 16, { move: { dx: 0, dy: 100, period: 3.6 } }),
      foe("chili", 560, 0, 17),
      ice(620, 0, 44, 110),
      foe("garlic", 620, 110, 20),
      box("cheese", 740, 0, 130, 44),
      boss("eggplant", 740, 44, 44, { health: 3200 }),
      board(740, 390, 230),
      hung(ice(690, 250, 50, 50), 390, 80),
      hung(box("cheese", 790, 250, 48, 48), 390, 80),
      ice(840, 0, 40, 80),
      { ...foe("pumpkin", 900, 0, 32), health: 1500 },
      box("toaster", 480, 0, 80, 40),
      ice(660, 0, 24, 80),
      hung(box("pan", 740, 270, 20, 60), 390),
      pickle(655, 404), ice(698, 404, 40, 40), foe("onion", 745, 404, 19), ice(790, 404, 36, 50), pickle(832, 404), ice(840, 80, 40, 30), floe(880, 200, 100), foe("garlic", 852, 216, 20), ice(892, 216, 32, 44), pickle(927, 216), floe(600, 250, 100), pickle(568, 266), box("soda", 602, 266, 28, 48), foe("chili", 636, 266, 17), ice(587, 0, 16, 60), ice(945, 0, 20, 90),
    ],
  },
];

export const HILLS = [
  {
    name: "Up the terraces",
    burgers: ["laap", "saioua", "jee", "laap", "niao"],
    bodies: [stone(560, 0, 90, 40), stone(650, 0, 90, 90), stone(740, 0, 90, 140), kheua(560, 40), lime(650, 90), kheua(740, 140), teak(830, 240, 80), phet(830, 254), teak(620, 390, 90), hung(lime(620, 250), 390), kheua(495, 0), basket(950, 0, 44, 50), ...wheel(460, 190, 130, 1.2), bamboo(590, 40, 80), bamboo(682, 90, 80), bamboo(845, 0)],
  },
  {
    name: "Gong and echo",
    burgers: ["saioua", "laap", "mok", "saioua"],
    // What hits a gong comes back.
    bodies: [teak(660, 390, 320), gong(560, 190, 390), gong(740, 170, 390), bamboo(620, 0, 120), kheua(660, 0), lime(700, 0), bamboo(745, 0, 120), teak(840, 170, 100), kheua(815, 184), kheua(865, 184), phet(800, 0), kheua(880, 0), basket(950, 0, 44, 50), drum(480, 0, 80, 40), teak(650, 260, 60, 18, { kind: "shuttle", move: { dx: 30, dy: 0, period: 2.6 } }), bamboo(840, 184, 70), bamboo(915, 0)],
  },
  {
    name: "The two water wheels",
    burgers: ["jee", "laap", "mok", "niao", "saioua"],
    bodies: [...wheel(540, 180, 190, 1.3), ...wheel(740, 180, 190, -1.3), kheua(600, 0), kheua(645, 0), phet(690, 0), teak(640, 410, 90), hung(lime(640, 300), 410), teak(870, 200, 90), kheua(850, 214), kheua(890, 214), kheua(860, 0), basket(910, 0, 44, 50), bamboo(720, 0, 70), bamboo(760, 0, 70), drum(805, 0, 60, 50), teak(870, 410, 70), gong(870, 300, 410, 22)],
  },
  {
    name: "A shower on the rice",
    burgers: ["mok", "jee", "saioua", "niao"],
    wind: [falls(600, 90, 30, 1700)],
    bodies: [parasol(500, 40, 90), stone(700, 0, 90, 60), lime(700, 60), stone(800, 0, 90, 130), kheua(780, 130), kheua(822, 130), kheua(560, 0), phet(620, 0), teak(720, 250, 110), kheua(690, 264), kheua(752, 264), bamboo(862, 0, 150), lime(896, 0), basket(945, 0, 44, 50), drum(440, 0, 60, 30), bamboo(646, 0, 90), bamboo(721, 264, 60), teak(860, 410, 80), gong(860, 290, 410, 24)],
  },
  {
    name: "The papaya's lookout",
    boss: "papaya",
    burgers: ["saioua", "jee", "mok", "niao", "niao"],
    bodies: [...wheel(510, 150, 160, 1.4), stone(620, 0, 80, 60), lime(620, 60), stone(750, 0, 160, 110), boss("papaya", 750, 110, 42, { health: 2600 }), teak(750, 400, 220), hung(basket(700, 270, 50, 50), 400, 80), hung(boule(790, 270, 22), 400, 80), kheua(850, 0), phet(890, 0), bamboo(684, 110, 70), bamboo(816, 110, 70), bamboo(650, 60, 70), teak(570, 390, 70), gong(570, 290, 390, 24), drum(935, 0, 50, 50)],
  },
  {
    name: "The loom in the clouds",
    burgers: ["mok", "saioua", "laap", "jee", "niao", "laap", "mok"],
    bodies: [
      teak(560, 190, 80, 18, { kind: "shuttle", move: { dx: 80, dy: 0, period: 2.8 } }), teak(780, 260, 80, 18, { kind: "shuttle", move: { dx: 90, dy: 0, period: 3.3 } }), bamboo(520, 0, 90), kheua(550, 0), bamboo(580, 0, 90), lime(620, 0), bamboo(660, 0, 90), phet(690, 0), teak(780, 110, 120), kheua(750, 124), kheua(810, 124), lime(790, 0), kheua(860, 0), basket(905, 0, 44, 60), drum(465, 0, 60, 36), teak(660, 420, 80), gong(660, 310, 420, 24), bamboo(780, 124, 70), bamboo(830, 0, 90),
      teak(540, 300, 70, 18, { kind: "shuttle", move: { dx: 50, dy: 0, period: 2.5 } }), teak(820, 350, 130), kheua(778, 364), basket(815, 364, 36, 40), kheua(853, 364), kheua(905, 60), phet(945, 0), basket(735, 0, 40, 50), teak(610, 110, 110), kheua(583, 124), lantern(625, 124),
    ],
  },
  {
    name: "Rolling downhill",
    burgers: ["laap", "niao", "jee", "saioua", "mok", "niao", "laap"],
    prize: { x: 510, y: 84, r: 22 },
    // Down one slope and back on the next, among far too many
    bodies: [
      teak(560, 220, 170, 14, { a: 0.2 }), teak(462, 262, 64), boule(462, 276, 18), teak(730, 110, 170, 14, { a: -0.2 }), kheua(560, 0), lime(610, 0), teak(850, 230, 80), phet(850, 244), kheua(700, 0), kheua(750, 0), lime(870, 0), basket(480, 0), teak(650, 410, 80), gong(650, 300, 410, 24), bamboo(655, 0, 80), bamboo(725, 0, 70), drum(925, 0, 60, 44),
      teak(830, 330, 170, 14, { a: -0.2 }), teak(925, 385, 60), boule(925, 399), kheua(925, 44), bamboo(800, 0, 90), kheua(830, 0), teak(720, 250, 90), kheua(698, 264), basket(738, 264, 36, 40), teak(560, 330, 100), lime(533, 344), lantern(580, 344), basket(524, 0, 34, 40), kheua(650, 424),
    ],
  },
  {
    name: "Three drums, one gong",
    burgers: ["laap", "mok", "jee", "niao", "saioua", "niao", "laap"],
    bodies: [
      drum(490, 0, 80, 40), teak(700, 380, 220), gong(620, 150, 380, 28), drum(590, 0, 80, 60), bamboo(640, 0, 120), kheua(665, 0), lime(704, 0), drum(770, 0, 80, 90), kheua(770, 90), hung(phet(760, 220), 380), teak(545, 250, 80), kheua(545, 264), teak(846, 160, 76), lime(846, 174), kheua(838, 0), kheua(872, 0), basket(950, 0, 44, 50), basket(590, 60, 44, 44), teak(690, 300, 50, 18, { kind: "shuttle", move: { dx: 20, dy: 0, period: 2.4 } }), bamboo(915, 0, 100),
      kheua(618, 394), drum(665, 394, 50, 30), lime(715, 394), basket(765, 394, 40, 40), teak(880, 270, 100), phet(850, 284), drum(895, 284, 50, 30), kheua(895, 314), kheua(950, 50), basket(512, 264, 30, 40), hung(boule(800, 230), 380),
    ],
  },
  {
    name: "Rapids in the valley",
    burgers: ["saioua", "mok", "jee", "niao", "laap", "niao", "jee"],
    wind: [falls(500, 70, 60, 1500)],
    bodies: [
      river(620, 0, 200, 230), kheua(580, 24), kheua(630, 24), river(800, 170, 200, -230), lime(770, 194), phet(830, 194), box("pestle", 720, 90, 22, 120, { move: { dx: 0, dy: 80, period: 2.8 } }), lime(780, 0), kheua(830, 0), teak(620, 290, 80), kheua(620, 304), kheua(880, 0), basket(935, 0, 44, 50), drum(450, 0, 60, 36), teak(700, 430, 80), gong(700, 310, 430, 24), bamboo(855, 0, 100),
      river(560, 170, 150, 60), basket(530, 194, 36, 36), kheua(590, 194), basket(867, 194, 36, 40), bamboo(803, 194, 70), teak(830, 330, 110), kheua(795, 344), drum(835, 344, 40, 30), lantern(873, 344), kheua(935, 50), teak(530, 380, 90), boule(508, 394), lantern(550, 394),
    ],
  },
  {
    name: "The jackfruit's summit",
    boss: "jackfruit",
    burgers: ["mok", "jee", "saioua", "niao", "niao", "laap", "saioua"],
    // Big Jackfruit, and the proud one stands by.
    bodies: [
      ...wheel(500, 160, 160, -1.5),
      phet(590, 0),
      stone(650, 0, 80, 70),
      kheua(650, 70),
      stone(780, 0, 140, 40),
      boss("jackfruit", 780, 40, 46, { health: 1200 }),
      teak(770, 400, 230),
      hung(basket(720, 260, 50, 54), 400, 80),
      hung(boule(780, 260, 24), 400, 80),
      hung(lantern(830, 270), 400, 100),
      { ...foe("papaya", 895, 0, 32), health: 200 },
      bamboo(719, 40, 80),
      bamboo(841, 40, 80),
      drum(530, 0, 60, 36),
      teak(610, 400, 60),
      gong(610, 290, 400, 22),
      bamboo(700, 0, 100),
      bamboo(945, 0, 90),
      kheua(688, 414), drum(740, 414, 50, 30), lime(795, 414), basket(845, 414, 40, 40), teak(910, 190, 90), kheua(888, 204), phet(932, 204), teak(640, 190, 90), kheua(618, 204), basket(660, 204, 36, 40), kheua(530, 36), bamboo(623, 70, 70), ...wheel(910, 320, 120, 1.4),
    ],
  },
];

// The secret levels of these two, which stand behind all others for the same reason
export const SUNDAE = {
  name: "The secret sundae",
  secret: true,
  from: 6,
  place: "freezer",
  burgers: ["cheese", "fish", "chicken", "classic", "big"],
  // Scoops in tall glasses, one of them with a chili on top, and somebody large wants them all.
  bodies: [
    box("spatula", 470, 100, 20, 110, { move: { dx: 0, dy: 90, period: 3 } }),
    glass(560, 0, 90),
    foe("garlic", 600, 0, 20),
    glass(640, 0, 90),
    floe(700, 120, 150),
    box("cheese", 670, 136, 44, 44),
    foe("chili", 670, 180, 16),
    pickle(735, 136),
    box("belt", 800, 0, 150, 24, { belt: -180 }),
    ice(752, 24, 36, 44),
    { ...foe("pumpkin", 820, 24, 32), health: 350 },
    board(700, 380, 220),
    hung(ice(620, 250, 44, 44), 380, 90),
    hung(pickle(710, 260), 380),
    hung(box("soda", 790, 250, 28, 48), 380, 90),
  ],
};
export const NOODLES = {
  name: "Grandmother's khao poon",
  secret: true,
  from: 7,
  place: "hills",
  burgers: ["saioua", "mok", "laap", "jee", "niao"],
  // Rice noodles are pressed and washed, and the gong calls to table.
  bodies: [
    box("pestle", 470, 120, 24, 130, { move: { dx: 0, dy: 90, period: 3.2 } }),
    drum(560, 0, 80, 40),
    kheua(560, 40),
    bamboo(620, 0, 110),
    lime(660, 0),
    bamboo(700, 0, 110),
    teak(690, 170, 90),
    kheua(690, 184),
    teak(720, 390, 260),
    hung(basket(640, 250, 50, 48), 390, 80),
    hung(phet(720, 270), 390),
    gong(810, 230, 390, 26),
    stone(790, 0, 120, 40),
    { ...foe("papaya", 790, 40, 32), health: 700 },
    kheua(870, 0),
    phet(905, 0),
  ],
};
