// Music and sounds of Sloppy Burger: a picnic rag for a cartoon band,
// and noises that overdo everything. audio.js plays the scores.
import { playPiece, playPrepared, playScore, prepareScores } from "./audio.js";
import { FINALE_AT, starAt } from "./burger.js";
import { SCENES } from "./burger-scenes.js";

// Sixteen bars in C; a bar has eight eighths, 0 is a rest.
const CHORDS = {
  C: [48, 43, [64, 67, 72]],
  A7: [45, 52, [61, 67, 69]],
  D7: [50, 45, [60, 66, 69]],
  G7: [43, 50, [59, 65, 67]],
  F: [53, 48, [60, 65, 69]],
  Fm: [53, 48, [60, 65, 68]],
};
export const RAG = [
  ["C", [76, 0, 79, 76, 0, 72, 0, 67]],
  ["A7", [73, 0, 76, 73, 0, 69, 0, 0]],
  ["D7", [74, 0, 78, 74, 0, 69, 72, 0]],
  ["G7", [71, 74, 0, 71, 67, 0, 0, 0]],
  ["C", [76, 0, 79, 76, 0, 84, 0, 79]],
  ["A7", [81, 0, 79, 76, 0, 73, 0, 0]],
  ["D7", [74, 78, 0, 81, 0, 78, 74, 0]],
  ["G7", [79, 0, 77, 74, 71, 0, 67, 0]],
  ["F", [77, 0, 81, 77, 0, 72, 0, 69]],
  ["Fm", [77, 0, 80, 77, 0, 72, 0, 68]],
  ["C", [76, 0, 79, 0, 84, 0, 79, 0]],
  ["A7", [81, 0, 79, 76, 73, 0, 76, 0]],
  ["D7", [78, 0, 74, 0, 72, 0, 69, 0]],
  ["G7", [71, 0, 74, 0, 77, 0, 74, 71]],
  ["C", [72, 0, 76, 0, 72, 0, 67, 0]],
  ["G7", [0, 0, 67, 0, 69, 0, 71, 0]],
];
// The master of a level: a march in C minor that gives no rest
const BOSS_CHORDS = { Cm: [48, 55, [60, 63, 67]], Ab: [44, 51, [60, 63, 68]], Fm: [41, 48, [60, 65, 68]], G7: [43, 50, [59, 65, 67]] };
const BOSS = [
  ["Cm", [72, 0, 72, 75, 0, 74, 72, 0]],
  ["Cm", [67, 0, 72, 75, 79, 0, 78, 79]],
  ["Ab", [80, 0, 80, 79, 0, 75, 72, 0]],
  ["G7", [74, 0, 71, 74, 77, 0, 74, 0]],
  ["Cm", [84, 0, 82, 79, 0, 75, 79, 0]],
  ["Fm", [80, 0, 77, 80, 84, 0, 80, 77]],
  ["G7", [79, 78, 79, 0, 83, 0, 79, 0]],
  ["Cm", [72, 0, 0, 67, 72, 71, 69, 67]],
];
// The secret level: on tiptoe through A minor, by night
const SECRET_CHORDS = { Am: [45, 52, [60, 64, 69]], Dm: [50, 45, [62, 65, 69]], E7: [40, 47, [59, 62, 68]], F: [41, 48, [60, 65, 69]] };
const SECRET = [
  ["Am", [69, 0, 72, 0, 76, 75, 76, 0]],
  ["Am", [0, 0, 72, 71, 69, 0, 64, 0]],
  ["Dm", [74, 0, 77, 0, 81, 80, 81, 0]],
  ["E7", [0, 0, 76, 74, 71, 0, 68, 0]],
  ["F", [77, 0, 76, 0, 72, 0, 69, 0]],
  ["Dm", [74, 0, 72, 0, 69, 0, 65, 0]],
  ["E7", [68, 0, 71, 0, 74, 0, 76, 80]],
  ["Am", [81, 0, 0, 0, 69, 0, 0, 0]],
];
// The title: a mambo in D minor, hot from the kitchen. The brass calls in one
// bar, pans and glasses answer in the next.
const TITLE_CHORDS = { Dm: [38, 45, [62, 65, 69]], Gm: [43, 38, [62, 67, 70]], A7: [45, 40, [61, 64, 67]], E7: [40, 47, [62, 64, 68]] };
const TITLE = [
  ["Dm", [0, 69, 0, 74, 0, 77, 76, 74]],
  ["Dm", [69, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 81, 0, 79, 77, 74]],
  ["Gm", [0, 70, 0, 74, 0, 79, 77, 74]],
  ["Gm", [70, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 82, 0, 81, 79, 74]],
  ["A7", [0, 73, 0, 76, 0, 79, 77, 76]],
  ["A7", [73, 0, 69, 0, 0, 0, 0, 0], [0, 0, 0, 0, 85, 0, 81, 79]],
  ["Dm", [77, 0, 76, 77, 0, 74, 0, 69]],
  ["Dm", [74, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 86, 0, 81, 77, 74]],
  ["Gm", [82, 0, 0, 79, 0, 0, 74, 0]],
  ["Gm", [79, 0, 77, 0, 74, 0, 0, 0], [0, 0, 0, 0, 0, 86, 0, 82]],
  ["Dm", [81, 0, 0, 77, 0, 0, 74, 0]],
  ["Dm", [77, 0, 74, 0, 69, 0, 0, 0], [0, 0, 0, 0, 0, 86, 0, 81]],
  ["E7", [80, 0, 0, 76, 0, 0, 74, 0]],
  ["A7", [73, 0, 76, 0, 79, 0, 81, 0]],
  ["Dm", [74, 0, 0, 74, 0, 0, 74, 0]],
  ["A7", [0, 0, 73, 0, 73, 0, 0, 0]],
];
// The list of levels has the rag easier and on mallets, the levels with the whole band.
export const TUNES = { title: { beat: 0.31, arrange: titleBar }, menu: { beat: 0.52, band: false }, play: { beat: 0.4, band: true }, boss: { beat: 0.35, arrange: bossBar }, secret: { beat: 0.5, arrange: secretBar } };
export const levelTune = (level) => (level.secret ? "secret" : level.boss ? "boss" : "play");

const note = (voice, at, key, len, gain, more) => ({ voice, at, key, len, gain, ...more });

function titleBar(beat, index) {
  const bar = index % TITLE.length;
  const [chord, melody, answer = []] = TITLE[bar];
  const [root, fifth, stab] = TITLE_CHORDS[chord];
  const at = (eighth) => (eighth * beat) / 2;
  const score = [];
  // The clave: three strokes, then two. In the last two bars all play only that.
  const clave = bar % 2 ? [2, 4] : [0, 3, 6];
  const together = bar >= TITLE.length - 2;
  for (const step of clave) score.push(note("mallet", at(step), 98, 0.06, 0.07, { pan: 0.5 }), note("noise", at(step), 3400, 0.03, 0.08, { pan: 0.5 }));
  if (together) {
    for (const step of clave) {
      stab.forEach((key, voice) => score.push(note("brass", at(step), key, beat * 0.4, 0.07, { pan: (voice - 1) * 0.7 })));
      score.push(note("tuba", at(step), root, beat * 0.4, 0.24), note("drum", at(step), 40, 0.2, 0.3, { to: 28 }));
    }
    if (bar % 2) for (let hit = 0; hit < 5; hit += 1) score.push(note("drum", at(5.5) + (hit * beat) / 4, 62 - hit * 3, 0.14, 0.16 + hit * 0.03, { to: 55 - hit * 3 }));
  } else {
    // The bass comes before the beat, the piano around it.
    for (const [step, key] of [[3, fifth], [6, root]]) score.push(note("tuba", at(step), key, beat * 0.8, 0.25));
    [stab[0], 0, stab[1], stab[2], 0, stab[1], 0, stab[2]].forEach((key, step) => {
      if (key) score.push(note("banjo", at(step), key, beat * 0.35, 0.05, { pan: -0.5 }), note("banjo", at(step), key + 12, beat * 0.35, 0.03, { pan: -0.3 }));
    });
    // Congas, a cowbell and a shaker
    score.push(note("noise", at(2), 1500, 0.05, 0.12, { pan: -0.35 }), note("drum", at(6), 57, 0.16, 0.18, { to: 53, pan: -0.35 }), note("drum", at(7), 52, 0.18, 0.2, { to: 48, pan: -0.35 }));
    for (const step of [0, 2, 4, 6]) score.push(note("glass", at(step), 86, 0.09, step % 4 ? 0.035 : 0.06, { pan: 0.35 }));
    for (let step = 0; step < 8; step += 1) score.push(note("noise", at(step), 8500, 0.04, step % 2 ? 0.045 : 0.025, { pan: 0.2 }));
  }
  if (bar % 8 === 0) score.push(note("noise", 0, 6500, 1.1, 0.1, { pan: -0.3 }));
  melody.forEach((key, step) => {
    if (key) score.push(note("brass", at(step), key, beat * 0.45, 0.12, { pan: -0.15 }), note("brass", at(step), key - 12, beat * 0.45, 0.07, { pan: 0.15 }));
  });
  answer.forEach((key, step) => {
    if (key) score.push(note("mallet", at(step), key, beat * 0.7, 0.14, { pan: 0.3 }), note("glass", at(step), key + 12, beat * 0.6, 0.05, { pan: 0.3 }));
  });
  return score;
}

function bossBar(beat, index) {
  const bar = index % BOSS.length;
  const [chord, melody] = BOSS[bar];
  const [root, fifth, stab] = BOSS_CHORDS[chord];
  const at = (eighth) => (eighth * beat) / 2;
  const score = [];
  // The bass gallops, the drums drive it.
  for (let step = 0; step < 8; step += 1) score.push(note("tuba", at(step), (step === 6 ? fifth : root) - (step % 2 ? 0 : 12), beat * 0.4, step % 2 ? 0.15 : 0.24));
  for (const step of [0, 3, 4, 7]) score.push(note("drum", at(step), 38, 0.24, 0.32, { to: 25 }));
  for (const step of [2, 6]) score.push(note("noise", at(step), 1900, 0.18, 0.2), note("noise", at(step), 5200, 0.09, 0.1));
  for (let step = 0; step < 8; step += 1) score.push(note("noise", at(step), 9000, 0.04, 0.03, { pan: 0.4 }));
  for (const step of [0, 3, 6]) stab.forEach((key, voice) => score.push(note("brass", at(step), key - 12, beat * 0.4, 0.06, { pan: (voice - 1) * 0.7 })));
  if (bar % 4 === 0) score.push(note("noise", 0, 6500, 1.6, 0.16, { pan: -0.3 }));
  if (bar % 4 === 3) for (let hit = 0; hit < 6; hit += 1) score.push(note("drum", at(5) + (hit * beat) / 4, 50 - hit * 2, 0.18, 0.16 + hit * 0.03, { to: 34 - hit }));
  melody.forEach((key, step) => {
    if (key) score.push(note("brass", at(step), key - 12, beat * 0.55, 0.15, { pan: -0.15 }), note("toon", at(step), key - 24, beat * 0.45, 0.05, { pan: 0.3 }));
  });
  return score;
}

function secretBar(beat, index) {
  const bar = index % SECRET.length;
  const [chord, melody] = SECRET[bar];
  const [root, fifth, stab] = SECRET_CHORDS[chord];
  const at = (eighth) => (Math.floor(eighth / 2) + (eighth % 2 ? 0.66 : 0)) * beat;
  const score = [[0, root], [3, fifth], [4, root], [7, fifth]].map(([step, key]) => note("tuba", at(step), key - 12, 0.16, 0.22));
  // Fingers snap, and something rustles.
  for (const step of [2, 6]) score.push(note("noise", at(step), 2600, 0.05, 0.13, { pan: 0.35 }), note("mallet", at(step), 91, 0.05, 0.03, { pan: 0.35 }));
  for (const step of [1, 5]) stab.forEach((key, voice) => score.push(note("banjo", at(step), key, 0.14, 0.035, { pan: (voice - 1) * 0.6 })));
  if (bar % 2) score.push(note("noise", at(4), 700, beat * 1.8, 0.04, { to: 2400, pan: -0.5 }));
  if (bar % 4 === 0) score.push(note("whistle", at(0), stab[2] + 12, beat * 3.4, 0.045, { to: stab[2] + 13, pan: -0.4, wobble: [5, 40] }));
  melody.forEach((key, step) => {
    if (key) score.push(note("glass", at(step), key + 12, beat * 1.7, 0.12, { pan: step % 4 < 2 ? -0.3 : 0.3 }), note("mallet", at(step), key, beat * 0.7, 0.08));
  });
  return score;
}

export function barScore(tune, index) {
  const { beat, band, arrange } = TUNES[tune];
  if (arrange) return arrange(beat, index);
  const bar = index % RAG.length;
  const [chord, melody] = RAG[bar];
  const [root, fifth, stab] = CHORDS[chord];
  // The second eighth of a beat comes late: swing.
  const at = (eighth) => (Math.floor(eighth / 2) + (eighth % 2 ? 0.62 : 0)) * beat;
  const score = [note("tuba", at(0), root - 12, beat * 0.9, 0.24), note("tuba", at(4), fifth - 12, beat * 0.9, 0.22)];
  for (const step of [2, 6]) stab.forEach((key, voice) => score.push(note("banjo", at(step), key, beat * 0.5, 0.06, { pan: (voice - 1) * 0.5 })));
  if (band) {
    for (const step of [0, 4]) score.push(note("drum", at(step), 38, 0.22, 0.3, { to: 26 }));
    for (const step of [2, 6]) score.push(note("noise", at(step), 2100, 0.14, 0.14), note("noise", at(step), 5200, 0.07, 0.07));
    for (let step = 1; step < 8; step += 2) score.push(note("noise", at(step), 9000, 0.05, 0.035, { pan: 0.4 }));
    // A cymbal starts each half; a roll and a slide lead back to the top.
    if (bar % 8 === 0) score.push(note("noise", 0, 7000, 1.3, 0.12, { pan: -0.3 }));
    if (bar === RAG.length - 1) {
      for (let hit = 0; hit < 8; hit += 1) score.push(note("drum", at(4) + (hit * beat) / 4, 43, 0.2, 0.12 + hit * 0.03, { to: 36 }));
      score.push(note("whistle", at(4), 67, beat * 1.8, 0.07, { to: 91 }));
    }
  }
  melody.forEach((key, step) => {
    if (!key) return;
    if (band) score.push(note("brass", at(step), key - 12, beat * 0.62, 0.12, { pan: -0.15 }));
    score.push(note("mallet", at(step), key + (band ? 12 : 0), beat * 0.9, band ? 0.05 : 0.14, { pan: 0.25 }));
  });
  return score;
}

export const barLength = (tune) => TUNES[tune].beat * 4;

const run = (voice, keys, step, len, gain, start = 0) => keys.map((key, index) => note(voice, start + index * step, key, len, gain));
const chord = (voice, at, keys, len, gain) => keys.map((key, index) => note(voice, at, key, len, gain, { pan: (index / (keys.length - 1) - 0.5) * 1.2 }));
// A boom has a crack, a body and rubble that rains down.
const boom = (at, size) => [
  note("noise", at, 3200, 0.09, 0.4, { to: 900 }),
  note("noise", at, 700, 1.1 * size, 0.5, { to: 60 }),
  note("drum", at, 41, 0.9 * size, 0.5, { to: 17 }),
  ...[0.22, 0.31, 0.43, 0.58, 0.7].map((late, index) => note("noise", at + late * size, 1800 - index * 220, 0.07, 0.16 - index * 0.02, { pan: index % 2 ? 0.6 : -0.6 })),
];
const spring = (at, key, to, len, gain) => note("banjo", at, key, len, gain, { to, wobble: [17, 260] });

const FANFARE = [
  ...[[0, [60, 64, 67]], [0.14, [60, 64, 67]], [0.28, [60, 64, 67]], [0.42, [65, 69, 72]], [0.63, [67, 71, 74]]].flatMap(([at, keys]) => chord("brass", at, keys, 0.2, 0.15)),
  ...run("drum", [43, 43, 43, 43, 43, 43], 0.07, 0.16, 0.24, 0.42),
  ...chord("brass", 0.86, [60, 67, 72, 76, 79], 1.5, 0.15),
  note("tuba", 0.86, 36, 1.4, 0.3),
  note("drum", 0.86, 36, 0.8, 0.5, { to: 24 }),
  note("noise", 0.86, 6500, 1.7, 0.24),
  ...run("mallet", [72, 76, 79, 84, 88, 91, 96], 0.045, 0.4, 0.12, 0.9),
];
// Every star lands with a run up, a hit and a sparkle, each higher than the last.
const starHit = (index) => {
  const at = starAt(index);
  const key = 79 + index * 5;
  return [...run("mallet", [key - 12, key - 7, key - 5], 0.03, 0.2, 0.14, at - 0.09), ...chord("glass", at, [key, key + 4, key + 12], 1.1, 0.16), note("drum", at, 45 + index * 3, 0.3, 0.34, { to: 30 }), note("noise", at, 8500, 0.6, 0.12)];
};

// All three stars: with the last one everything comes in at once
const perfect = [
  ...Array.from({ length: 5 }, (_, hit) => note("drum", FINALE_AT - 0.2 + hit * 0.04, 45, 0.12, 0.12 + hit * 0.04, { to: 38 })),
  ...chord("brass", FINALE_AT, [60, 67, 72, 76, 79, 84], 2.2, 0.13),
  ...chord("toon", FINALE_AT, [60, 64, 67], 1.9, 0.09),
  note("tuba", FINALE_AT, 36, 2, 0.3),
  note("drum", FINALE_AT, 38, 1, 0.5, { to: 22 }),
  note("noise", FINALE_AT, 6000, 2.4, 0.26),
  ...run("glass", [84, 88, 91, 96, 100, 103, 108, 103, 100, 96, 100, 103, 108], 0.085, 0.9, 0.09, FINALE_AT + 0.05),
  ...run("mallet", [72, 76, 79, 84, 88, 91, 96, 100], 0.05, 0.4, 0.1, FINALE_AT),
];

export const EFFECTS = {
  // The master of the level shows himself: steps, a gong and a laugh
  boss: [...[0, 0.32, 0.64].flatMap((at) => [note("drum", at, 36, 0.5, 0.45, { to: 21 }), note("noise", at, 240, 0.25, 0.3, { to: 80 })]), ...chord("brass", 1, [48, 54, 57, 60], 1.3, 0.16), note("noise", 1, 5200, 1.8, 0.2), ...[0, 0.15, 0.3, 0.45].map((late, index) => note("toon", 1.35 + late, 58 - index * 2, 0.13, 0.36, { to: 53 - index * 2 }))],
  // Up, bang, and a crackle
  firework: [note("whistle", 0, 76, 0.34, 0.07, { to: 100 }), note("noise", 0.34, 1300, 0.6, 0.34, { to: 120 }), note("drum", 0.34, 43, 0.5, 0.32, { to: 24 }), ...[0.5, 0.57, 0.62, 0.7, 0.76, 0.85, 0.93].map((at, index) => note("noise", at, 6500 + (index % 3) * 1100, 0.04, 0.12, { pan: index % 2 ? 0.7 : -0.7 }))],
  press: [note("mallet", 0, 72, 0.16, 0.3), note("mallet", 0.05, 84, 0.28, 0.3), note("drum", 0, 50, 0.08, 0.3, { to: 62 })],
  // Rubber under strain
  stretch: [note("toon", 0, 41, 0.1, 0.24, { to: 46 }), note("noise", 0, 900, 0.06, 0.1, { q: 7 })],
  // Boing! and off it goes, whistling
  shoot: [spring(0, 40, 57, 0.55, 0.4), note("drum", 0, 52, 0.2, 0.45, { to: 33 }), note("noise", 0.02, 400, 0.7, 0.34, { to: 4200 }), note("whistle", 0.06, 64, 0.75, 0.2, { to: 90 })],
  // Out comes the sauce, a lot of it
  spill: [note("noise", 0, 1600, 0.22, 0.45, { to: 250 }), note("drum", 0, 60, 0.14, 0.4, { to: 38 }), ...run("whistle", [84, 79, 74], 0.07, 0.2, 0.2, 0.03), ...run("mallet", [88, 84, 79], 0.07, 0.3, 0.2, 0.03)],
  splat: [note("noise", 0, 1100, 0.26, 0.5, { to: 140 }), note("drum", 0, 50, 0.24, 0.45, { to: 26 }), note("noise", 0.09, 500, 0.16, 0.3, { to: 1500, q: 4 }), note("noise", 0.22, 700, 0.08, 0.16, { to: 1900, q: 6 })],
  wafer: [note("noise", 0, 4200, 0.07, 0.45, { to: 1700 }), note("noise", 0.05, 3000, 0.09, 0.38, { to: 900 }), note("noise", 0.12, 4800, 0.06, 0.28, { to: 2200 }), note("noise", 0.19, 3400, 0.05, 0.18), note("banjo", 0, 58, 0.1, 0.2, { to: 46 })],
  cheese: [note("drum", 0, 48, 0.3, 0.5, { to: 27 }), note("noise", 0, 700, 0.22, 0.35, { to: 180 }), spring(0.04, 45, 38, 0.3, 0.18)],
  // "Aah!" and gone
  pickle: [note("toon", 0, 74, 0.12, 0.34, { to: 84 }), note("toon", 0.11, 84, 0.42, 0.36, { to: 60 }), note("noise", 0.02, 1500, 0.16, 0.3, { to: 300 }), note("drum", 0.5, 55, 0.08, 0.4, { to: 74 })],
  // Stretchy, sticky, caught
  string: [note("toon", 0, 48, 0.42, 0.36, { to: 79 }), note("noise", 0, 700, 0.3, 0.2, { to: 2600, q: 5 }), note("drum", 0.36, 50, 0.14, 0.42, { to: 72 }), spring(0.38, 62, 50, 0.4, 0.3)],
  // Bawk! and two wings
  flap: [note("toon", 0, 72, 0.07, 0.34, { to: 79 }), note("toon", 0.09, 76, 0.16, 0.36, { to: 84 }), note("noise", 0, 500, 0.12, 0.4, { to: 1700 }), note("noise", 0.14, 480, 0.12, 0.3, { to: 1500 })],
  flop: [note("whistle", 0, 93, 0.4, 0.32, { to: 57 }), note("toon", 0, 62, 0.34, 0.3, { to: 43 })],
  quake: [...boom(0, 1.15), note("tuba", 0, 31, 0.9, 0.4, { to: 24 }), ...chord("brass", 0, [43, 50, 55, 58, 61], 0.6, 0.14)],
  // A find: the sky sparkles
  prize: [...run("mallet", [67, 71, 74, 79, 83, 86, 91, 95], 0.06, 0.5, 0.18), ...chord("glass", 0.5, [79, 83, 86, 91], 1.6, 0.16), ...chord("brass", 0.5, [55, 62, 67, 71], 0.9, 0.12), note("noise", 0.5, 8500, 1.1, 0.13)],
  logo: [spring(0, 48, 60, 0.3, 0.3), ...run("mallet", [72, 74, 76, 79, 81, 84], 0.045, 0.3, 0.2)],
  blast: boom(0, 1),
  bounce: [spring(0, 45, 64, 0.6, 0.42), note("drum", 0, 45, 0.2, 0.4, { to: 62 }), note("whistle", 0.03, 62, 0.35, 0.16, { to: 81 })],
  peel: [note("noise", 0, 1800, 0.3, 0.4, { to: 6500, q: 2 }), note("toon", 0.1, 79, 0.3, 0.26, { to: 74 })],
  // Bursts into tears
  onion: [note("toon", 0, 72, 0.22, 0.34, { to: 79 }), note("toon", 0.22, 79, 0.16, 0.32, { to: 72 }), note("toon", 0.38, 78, 0.16, 0.3, { to: 70 }), note("toon", 0.54, 76, 0.45, 0.32, { to: 57 }), note("noise", 0, 1700, 0.2, 0.26, { to: 400 })],
  chili: [note("toon", 0, 69, 0.4, 0.34, { to: 93 }), note("whistle", 0.05, 76, 0.4, 0.14, { to: 100 }), note("noise", 0, 5200, 0.5, 0.2)],
  // The king falls, and the orchestra with him
  eggplant: [...chord("brass", 0, [48, 51, 54, 60], 0.35, 0.2), note("drum", 0, 41, 0.6, 0.5, { to: 29 }), note("toon", 0.12, 57, 0.25, 0.4, { to: 64 }), note("toon", 0.36, 64, 1.3, 0.42, { to: 33 }), note("whistle", 0.5, 84, 1.1, 0.16, { to: 48 }), ...run("drum", [38, 38, 38, 38], 0.09, 0.2, 0.3, 1.2), ...boom(1.6, 0.9)],
  soda: [note("noise", 0, 7500, 0.9, 0.36, { to: 2600 }), note("drum", 0, 64, 0.08, 0.4, { to: 80 }), note("whistle", 0.03, 72, 0.4, 0.14, { to: 96 })],
  ...Object.fromEntries([1, 2, 3].map((stars) => [`won${stars}`, [...FANFARE, ...[0, 1, 2].slice(0, stars).flatMap(starHit), ...(stars === 3 ? perfect : [])]])),
  // Wah, wah, wah, waaah… and thud
  lost: [
    ...[[57, 56], [56, 55], [55, 54]].map(([key, to], index) => note("brass", index * 0.36, key, 0.34, 0.3, { to, wobble: [6, 40] })),
    note("brass", 1.08, 53, 1.4, 0.32, { to: 46, wobble: [6, 90] }),
    note("tuba", 1.08, 41, 1.3, 0.26, { to: 34 }),
    note("whistle", 1.3, 79, 1, 0.12, { to: 50 }),
    note("drum", 2.35, 38, 0.5, 0.5, { to: 22 }),
    note("noise", 2.35, 500, 0.3, 0.3, { to: 120 }),
  ],
};

// Brings all of them to the front, with the music a step behind.
const MUSIC_LEVEL = 0.6;
const EFFECT_LEVEL = 2.4;
export const LEVELS = { press: 2, stretch: 5, splat: 4, wafer: 3.5, cheese: 3.5, drop: 3, bounce: 3, peel: 3, chili: 3.5, soda: 3, quake: 1.7, blast: 2, eggplant: 1, boss: 1.1, firework: 1.5, won1: 0.75, won2: 0.75, won3: 0.75, lost: 1 };
const GAPS = { bounce: 90, blast: 60, pickle: 60, splat: 70, wafer: 45, cheese: 45, stretch: 45 };
// How much the speed varies from one to the next, in sounds that repeat
const SPREAD = { firework: 0.14, splat: 0.1, wafer: 0.12, cheese: 0.1, stretch: 0.06, pickle: 0.05, flap: 0.05, bounce: 0.05 };
const played = {};

// Renders the effects ahead, so that many at once cost nothing.
export const prepareBurgerSounds = () => prepareScores(Object.entries(EFFECTS).map(([name, score]) => [name, score, LEVELS[name] ?? EFFECT_LEVEL]));

export function playBurgerSound(name) {
  const now = performance.now();
  // Many crumbs at once make one sound.
  if (now - (played[name] ?? -Infinity) < (GAPS[name] || 0)) return;
  played[name] = now;
  if (!playPrepared(name, SPREAD[name] || 0)) playScore(EFFECTS[name], LEVELS[name] ?? EFFECT_LEVEL);
}

// ---------- The opening ----------

const shift = (score, at, keep = () => true) => score.filter(keep).map((part) => ({ ...part, at: part.at + at }));
const [NIGHT, MORNING, FORK, FLIGHT, CRASH] = SCENES;
// Follows the scenes of burger-story.js.
export const STORY_SCORE = [
  // A sunny day
  ...[0, 1].flatMap((bar) => shift(barScore("menu", bar), 0.1 + bar * barLength("menu"))),
  // On tiptoe through the night
  ...[45, 0, 48, 0, 51, 50, 0, 44].flatMap((key, step) => (key ? [note("tuba", NIGHT + 0.2 + step * 0.3, key, 0.16, 0.26), note("banjo", NIGHT + 0.2 + step * 0.3, key + 24, 0.12, 0.1, { pan: 0.3 })] : [])),
  note("whistle", NIGHT + 0.4, 81, 0.5, 0.08, { to: 79 }),
  ...run("drum", [48, 50, 48, 50, 48, 50, 48, 50, 48, 50], 0.13, 0.1, 0.24, NIGHT + 2.8),
  note("toon", NIGHT + 2.7, 60, 0.8, 0.26, { to: 69, wobble: [11, 130] }),
  // Gone!
  ...chord("brass", MORNING + 1, [58, 64, 70, 73], 0.4, 0.16),
  note("drum", MORNING + 1, 45, 0.4, 0.4, { to: 28 }),
  ...[57, 56, 55].map((key, index) => note("brass", MORNING + 1.6 + index * 0.32, key, 0.3, 0.22, { to: key - 1, wobble: [6, 50] })),
  ...run("drum", [38, 38, 38, 38, 38, 38, 38, 38], 0.13, 0.2, 0.26, MORNING + 2.8),
  // Fork, band, pull
  note("drum", FORK + 0.45, 38, 0.5, 0.5, { to: 22 }),
  note("glass", FORK + 0.45, 88, 1, 0.14),
  spring(FORK + 0.75, 45, 57, 0.4, 0.3),
  note("whistle", FORK + 1.1, 67, 0.75, 0.16, { to: 84 }),
  ...run("banjo", [40, 42, 44, 46, 48, 50, 52, 54, 56], 0.18, 0.12, 0.2, FORK + 2.2),
  note("noise", FORK + 2.2, 500, 1.9, 0.1, { to: 2600, q: 6 }),
  // Off!
  spring(FLIGHT, 40, 57, 0.6, 0.4),
  note("noise", FLIGHT, 400, 3.1, 0.28, { to: 5200 }),
  note("whistle", FLIGHT + 0.1, 64, 3, 0.12, { to: 96 }),
  ...[[0.1, [60, 64, 67]], [0.5, [60, 65, 69]], [0.9, [62, 67, 71]], [1.3, [64, 67, 72]], [1.7, [65, 69, 74]], [2.1, [67, 71, 76]], [2.5, [69, 74, 78]], [2.9, [71, 74, 79]]].flatMap(([at, keys]) => [...chord("brass", FLIGHT + at, keys, 0.3, 0.11), note("drum", FLIGHT + at, 40, 0.2, 0.34, { to: 28 })]),
  ...boom(CRASH, 1.1),
  note("noise", CRASH, 1100, 0.4, 0.5, { to: 140 }),
  ...chord("brass", CRASH + 0.55, [60, 67, 72, 76], 1.3, 0.15),
  ...run("mallet", [72, 76, 79, 84, 88, 91], 0.05, 0.4, 0.14, CRASH + 0.55),
];

let music = null;

// Plays one of TUNES, "story" (from a time on) or, with null, nothing.
export function setBurgerTune(tune, from = 0) {
  if ((music?.tune ?? null) === tune) return;
  music?.piece.stop();
  const part = tune === "story" ? (index) => (index ? null : { score: STORY_SCORE, length: SCENES.at(-1) }) : (index) => ({ score: barScore(tune, index), length: barLength(tune) });
  const piece = tune && playPiece(part, { from, amount: MUSIC_LEVEL * (tune === "story" ? 1.5 : 1) });
  music = piece ? { tune, piece } : null;
}
