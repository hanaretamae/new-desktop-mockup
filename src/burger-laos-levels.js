// The levels of Sloppy Burger Laos: down the Mekong, over the night market of Luang Prabang, and
// two for family recipes. As in the first game each is built around a thing that does something.
//
// The country and its people are the hosts here, not the target. Nothing sacred is a thing to be
// shot at or stood on (images of the Buddha, monks, temples, the naga), the stone jars of
// Xiangkhouang are graves and stay out of it, and nothing explodes: Laos still suffers from the
// bombs that were dropped on it. Chilies are hot, that is all.
import { board, boss, box, foe, hung, pin, spoonful } from "./burger-parts.js";

export const teak = (x, bottom, w, h = 14, extra) => board(x, bottom, w, h, { kind: "teak", ...extra });
export const stone = (x, bottom, w, h) => box("stone", x, bottom, w, h);
export const basket = (x, bottom, w = 50, h = 48) => box("basket", x, bottom, w, h);
export const bamboo = (x, bottom = 0, h = 110) => box("bamboo", x, bottom, 14, h);
export const drum = (x, bottom = 0, w = 84, h = 44) => box("drum", x, bottom, w, h);
export const parasol = (x, bottom, w = 96) => box("parasol", x, bottom, w, 26);
export const lantern = (x, bottom) => box("lantern", x, bottom, 34, 38);
export const river = (x, bottom, w, belt) => box("river", x, bottom, w, 24, { belt });
export const kheua = (x, bottom, r = 17) => foe("kheua", x, bottom, r);
export const phet = (x, bottom, r = 15) => foe("phet", x, bottom, r);
export const lime = (x, bottom, r = 21) => ({ ...foe("lime", x, bottom, r), cloves: 2 });
export const kataw = (x, bottom, r = 19) => ({ ...pin(x, bottom, r), kind: "kataw" });
export const boule = (x, bottom, r = 17) => ({ ...pin(x, bottom, r), kind: "boule" });
// Two paddles across each other that turn
export const wheel = (x, high, long, spin) => [0, Math.PI / 2].map((a) => ({ ...box("wheel", x, high - 8, long, 16, { spin }), a }));
// Water that falls takes burgers down with it.
export const falls = (x, w, top = 40, down = 1500) => ({ x, y: (top + 470) / 2, w, h: 470 - top, push: 0, down });

export const MEKONG = [
  {
    name: "Sabaidee!",
    burgers: ["laap", "laap", "laap"],
    bodies: [basket(620, 0), basket(674, 0), basket(647, 48), kheua(647, 96), kheua(760, 0), kheua(806, 0)],
  },
  {
    name: "Rattan ball",
    burgers: ["saioua", "laap", "saioua", "laap"],
    // Over the net or under it; one ball hangs ready to be hit.
    bodies: [teak(600, 0, 12, 110), hung(kataw(655, 190, 21), 400), teak(780, 150, 150), kheua(746, 164), kheua(812, 164), kheua(720, 0), kheua(860, 0)],
  },
  {
    name: "The water wheel",
    burgers: ["laap", "jee", "laap", "jee"],
    bodies: [...wheel(570, 170, 210, 1.2), lime(730, 0), kheua(800, 0), teak(850, 190, 100), kheua(850, 204)],
  },
  {
    name: "The slow boat",
    burgers: ["jee", "laap", "jee", "saioua"],
    prize: { x: 352, y: 62, r: 22 },
    // The raft goes up and down with the water; the current takes along what falls in.
    bodies: [teak(500, 150, 110, 16, { kind: "raft", move: { dx: 0, dy: 70, period: 4.4 } }), river(690, 0, 260, 190), kheua(620, 24), lime(690, 24), teak(800, 190, 130), kheua(770, 204), kheua(830, 204), kheua(880, 0)],
  },
  {
    name: "The sour giant",
    boss: "lime",
    burgers: ["saioua", "jee", "laap", "jee"],
    bodies: [basket(690, 0, 70, 40), basket(764, 0, 70, 40), boss("lime", 727, 40, 40, { cloves: 4, health: 1100 }), drum(560, 0), teak(727, 350, 150), hung(basket(700, 220, 50, 50), 350, 90), hung(basket(760, 220, 50, 50), 350, 90), kheua(880, 0)],
  },
  {
    name: "Behind the falls",
    burgers: ["jee", "laap", "mok", "saioua"],
    wind: [falls(500, 84)],
    // Pools on steps of limestone
    bodies: [stone(640, 0, 92, 50), kheua(640, 50), stone(735, 0, 92, 110), lime(735, 110), stone(830, 0, 92, 170), kheua(830, 170), kheua(905, 0)],
  },
  {
    name: "Fish traps",
    burgers: ["mok", "laap", "saioua", "mok"],
    bodies: [teak(680, 340, 280), hung(kheua(580, 210), 340), hung(lime(680, 150), 340), hung(kheua(780, 230), 340), bamboo(630, 0, 90), bamboo(730, 0, 90), kheua(680, 0), kheua(850, 0)],
  },
  {
    name: "The steep path",
    burgers: ["laap", "mok", "saioua", "jee"],
    // Down one slope and back on the next
    bodies: [teak(470, 262, 70), boule(462, 276), teak(600, 210, 190, 14, { a: 0.24 }), teak(740, 90, 190, 14, { a: -0.24 }), teak(846, 210, 70), kheua(846, 224), kheua(612, 0), lime(566, 0), kheua(800, 0)],
  },
  {
    name: "Pestle and mortar",
    burgers: ["laap", "saioua", "mok", "jee"],
    bodies: [box("pestle", 530, 110, 24, 130, { move: { dx: 0, dy: 100, period: 3 } }), phet(620, 0), basket(680, 0, 50, 70), lime(680, 70), bamboo(740, 0, 120), bamboo(780, 0, 120), kheua(840, 0), teak(840, 210, 90), phet(840, 224)],
  },
  {
    name: "The green papaya",
    boss: "papaya",
    burgers: ["laap", "jee", "mok", "saioua", "mok"],
    bodies: [...wheel(520, 130, 150, -1.1), phet(620, 0), basket(670, 0, 40, 60), boss("papaya", 740, 0, 42, { health: 1300 }), basket(812, 0, 40, 60), teak(740, 370, 200), hung(basket(705, 230, 52, 52), 370, 80), hung(basket(777, 230, 52, 52), 370, 80), kheua(870, 0)],
  },
];

export const MARKET = [
  {
    name: "Lantern row",
    burgers: ["laap", "saioua", "laap", "mok"],
    bodies: [teak(690, 350, 330), hung(lantern(560, 200), 350, 120), hung(kheua(620, 170), 350), hung(lantern(690, 200), 350, 120), hung(kheua(760, 170), 350), hung(lantern(820, 200), 350, 120), kheua(690, 0), kheua(850, 0), drum(560, 0, 80, 40), bamboo(650, 0), bamboo(730, 0), drum(790, 0, 70, 50)],
  },
  {
    name: "Paper parasols",
    burgers: ["saioua", "saioua", "laap", "saioua"],
    bodies: [parasol(480, 0), parasol(610, 60), kheua(680, 0), teak(725, 0, 14, 110), lime(770, 0), parasol(830, 110, 90), kheua(830, 136), kheua(850, 0), drum(610, 0, 70, 40), bamboo(905, 0, 110), teak(690, 380, 90), hung(kataw(690, 230, 20), 380)],
  },
  {
    name: "Dance of the drums",
    prize: { x: 640, y: 96, r: 22 },
    burgers: ["laap", "jee", "saioua", "niao"],
    bodies: [drum(470, 0, 90, 30), drum(580, 0, 90, 64), drum(690, 0, 90, 98), teak(790, 230, 90), lime(790, 244), kheua(770, 0), phet(815, 0), kheua(860, 0), basket(580, 64, 44, 40), bamboo(890, 0, 120), teak(850, 390, 80), hung(lantern(850, 290), 390, 110)],
  },
  {
    name: "Too spicy!",
    burgers: ["laap", "mok", "jee", "laap"],
    // Heat makes the neighbours jump off their baskets.
    bodies: [basket(580, 0, 46, 70), kheua(580, 70), phet(632, 0), basket(684, 0, 46, 100), kheua(684, 100), phet(736, 0), basket(788, 0, 46, 130), kheua(788, 130), phet(850, 0), bamboo(470, 0), bamboo(505, 0), teak(684, 350, 200), hung(kataw(630, 230, 20), 350), hung(lantern(745, 240), 350, 110), drum(905, 0, 50, 60), lime(715, 364)],
  },
  {
    name: "The fiery chili",
    boss: "phet",
    burgers: ["mok", "niao", "laap", "jee", "niao"],
    bodies: [drum(540, 0, 80, 36), phet(630, 0), stone(735, 0, 130, 50), boss("phet", 735, 50, 36, { health: 1700 }), teak(735, 360, 170), hung(lantern(690, 230), 360, 110), hung(basket(735, 220, 50, 56), 360, 80), hung(lantern(780, 230), 360, 110), phet(850, 0), ...wheel(440, 180, 130, 1.2), bamboo(598, 0), basket(900, 0, 50, 60)],
  },
  {
    name: "At the loom",
    burgers: ["mok", "saioua", "jee", "laap"],
    // The shuttle flies to and fro.
    bodies: [teak(600, 250, 80, 18, { kind: "shuttle", move: { dx: 110, dy: 0, period: 3.6 } }), bamboo(560, 0, 100), bamboo(620, 0, 100), bamboo(680, 0, 100), bamboo(740, 0, 100), kheua(590, 0), kheua(710, 0), kheua(780, 0), teak(840, 120, 90), kheua(825, 134), drum(490, 0, 70, 40), teak(600, 340, 80, 18, { kind: "shuttle", move: { dx: -110, dy: 0, period: 3.6 } }), bamboo(835, 0, 90), basket(890, 0, 44, 50)],
  },
  {
    name: "A game of petanque",
    burgers: ["niao", "laap", "jee", "laap"],
    bodies: [boule(560, 0, 19), boule(604, 0, 19), kheua(650, 0), boule(694, 0, 19), kheua(738, 0), lime(790, 0), teak(760, 170, 150), boule(716, 184), phet(790, 184), kheua(870, 0), drum(490, 0, 70, 36), bamboo(830, 0), teak(620, 330, 90), hung(kataw(620, 200, 20), 330), basket(915, 0, 44, 50)],
  },
  {
    name: "The bamboo channel",
    burgers: ["jee", "mok", "saioua", "niao"],
    // One stream runs above the other, and against it.
    bodies: [river(600, 190, 220, 220), kheua(600, 214), river(740, 0, 260, -200), lime(800, 24), kheua(850, 24), teak(830, 200, 90), phet(830, 214), kheua(905, 0), bamboo(530, 0, 120), bamboo(565, 0, 120), teak(600, 420, 110), hung(lantern(570, 310), 420, 110), hung(lantern(630, 310), 420, 110)],
  },
  {
    name: "The carrying pole",
    burgers: ["laap", "niao", "saioua", "mok", "jee"],
    wind: [falls(430, 60, 60, 1200)],
    bodies: [...spoonful(560, lime(0, 0, 19), { high: 40, long: 200 }).map((body) => (body.kind === "board" ? { ...body, kind: "teak" } : body)), bamboo(710, 0, 120), bamboo(750, 0, 120), phet(800, 0), teak(840, 200, 120), kheua(810, 214), kheua(870, 214), kheua(870, 0), bamboo(840, 214, 80), teak(705, 390, 120), hung(basket(675, 270, 46, 46), 390, 80), hung(kataw(740, 260, 19), 390), bamboo(915, 0)],
  },
  {
    name: "The jackfruit",
    boss: "jackfruit",
    burgers: ["laap", "saioua", "mok", "niao", "niao"],
    bodies: [parasol(500, 0, 90), river(610, 0, 110, 160), kheua(610, 24), stone(760, 0, 150, 40), boss("jackfruit", 760, 40, 46, { health: 1700 }), teak(760, 390, 210), hung(basket(705, 240, 50, 54), 390, 80), hung(boule(760, 230, 24), 390, 80), hung(basket(815, 240, 50, 54), 390, 80), phet(870, 0), phet(905, 0), teak(560, 250, 70, 18, { kind: "shuttle", move: { dx: 60, dy: 0, period: 3 } }), bamboo(675, 0), bamboo(940, 0, 100)],
  },
];

// Opened by the pots that hide in the two episodes
export const RECIPE = [
  {
    name: "Grandmother's jaew bong",
    secret: true,
    from: 3,
    burgers: ["mok", "saioua", "laap", "jee", "saioua"],
    // What goes into it, and none of it wants to
    bodies: [box("pestle", 480, 120, 24, 130, { move: { dx: 0, dy: 95, period: 3.4 } }), drum(580, 0, 80, 40), teak(720, 350, 240), hung(phet(640, 220), 350), hung(lantern(700, 210), 350, 110), hung(phet(760, 220), 350), hung(phet(820, 190), 350), stone(740, 0, 100, 40), { ...foe("papaya", 740, 40, 32), health: 450 }, lime(840, 0), kheua(890, 0)],
  },
  {
    name: "Grandmother's khao lam",
    secret: true,
    from: 4,
    place: "market",
    burgers: ["saioua", "jee", "mok", "laap", "niao"],
    // Sticky rice roasts in tubes of bamboo, in a row over the fire and on strings.
    bodies: [drum(470, 0, 80, 36), bamboo(560, 0, 130), phet(588, 0), bamboo(616, 0, 110), bamboo(650, 0, 90), teak(700, 390, 260), hung(bamboo(610, 230, 80), 390), hung(kheua(690, 220), 390), hung(bamboo(790, 230, 80), 390), stone(745, 0, 120, 40), { ...foe("jackfruit", 745, 40, 34), health: 1000 }, lime(845, 0), phet(890, 0)],
  },
];
