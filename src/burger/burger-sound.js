// Music and sounds of Sloppy Burger: a picnic rag for a cartoon band,
// and noises that overdo everything. audio.js plays the scores.
import { playPiece, playPrepared, playScore, prepareScores } from "../sound/audio.js";
import { HILLS_SCORE, LAGOON_SCORE, LAOS_EFFECTS, LAOS_LEVELS, LAOS_TUNES, MARKET_SCORE, RIVER_SCORE } from "./burger-laos-sound.js";
import { EPISODES, FINALE_AT, starAt } from "./burger.js";
import { STORIES, storyLength } from "./burger-scenes.js";
import { note } from "../music/compose.js";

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
// The big kitchen: a shuffle in F over a bass that walks up and down, one key for each beat
const KITCHEN_CHORDS = {
  F: [[41, 45, 48, 50], [57, 60, 65]], D7: [[38, 42, 45, 48], [57, 60, 66]], Gm: [[43, 46, 50, 46], [58, 62, 67]],
  C7: [[48, 46, 43, 40], [58, 60, 64]], Bb: [[46, 50, 53, 50], [58, 62, 65]], Bbm: [[46, 49, 53, 49], [58, 61, 65]],
};
const KITCHEN = [
  ["F", [72, 0, 69, 72, 0, 74, 72, 69]],
  ["F", [65, 0, 0, 67, 69, 0, 0, 0]],
  ["D7", [74, 0, 72, 69, 0, 66, 69, 0]],
  ["Gm", [70, 0, 67, 0, 62, 0, 0, 0]],
  ["Gm", [70, 0, 74, 70, 0, 77, 74, 70]],
  ["C7", [72, 0, 76, 72, 0, 70, 67, 0]],
  ["F", [69, 0, 72, 0, 77, 0, 76, 74]],
  ["C7", [72, 0, 70, 0, 67, 64, 0, 0]],
  ["Bb", [74, 0, 77, 74, 0, 82, 0, 77]],
  ["Bbm", [73, 0, 77, 73, 0, 82, 0, 77]],
  ["F", [72, 0, 77, 0, 81, 0, 77, 72]],
  ["D7", [78, 0, 74, 72, 0, 69, 66, 0]],
  ["Gm", [67, 70, 74, 0, 70, 74, 79, 0]],
  ["C7", [76, 0, 74, 0, 72, 0, 70, 67]],
  ["F", [69, 0, 0, 72, 77, 0, 0, 0]],
  ["C7", [0, 0, 72, 0, 74, 0, 76, 0]],
];
// Its masters: a tango in E minor that bows before it bites
const CHEF_CHORDS = { Em: [40, 47, [59, 64, 67]], Am: [45, 40, [60, 64, 69]], B7: [47, 42, [59, 63, 66]], C: [48, 43, [60, 64, 67]] };
const CHEF = [
  ["Em", [76, 0, 0, 75, 76, 0, 79, 0]],
  ["Em", [83, 0, 82, 83, 0, 79, 76, 0]],
  ["Am", [81, 0, 0, 80, 81, 0, 84, 0]],
  ["B7", [78, 0, 75, 0, 71, 0, 0, 0]],
  ["C", [79, 0, 0, 78, 79, 0, 84, 0]],
  ["Am", [81, 0, 79, 0, 76, 0, 72, 0]],
  ["B7", [75, 0, 78, 0, 81, 0, 83, 0]],
  ["Em", [76, 0, 0, 71, 76, 0, 0, 0]],
];
// The deep freeze: a music box in G minor that has been left in the cold, with sleigh bells
const FREEZER_CHORDS = { Gm: [43, 50, [58, 62, 67]], Eb: [51, 46, [58, 63, 67]], Cm: [48, 43, [60, 63, 67]], D7: [50, 45, [60, 62, 66]], Bb: [46, 53, [58, 62, 65]] };
const FREEZER = [
  ["Gm", [79, 0, 74, 0, 82, 81, 79, 0]],
  ["Gm", [74, 0, 70, 74, 79, 0, 0, 0]],
  ["Eb", [82, 0, 79, 0, 87, 86, 82, 0]],
  ["D7", [81, 0, 78, 81, 74, 0, 0, 0]],
  ["Cm", [84, 0, 82, 84, 87, 0, 84, 0]],
  ["Gm", [82, 0, 79, 82, 86, 0, 82, 0]],
  ["D7", [81, 82, 81, 78, 74, 0, 78, 81]],
  ["Gm", [79, 0, 0, 74, 67, 0, 0, 0]],
  ["Bb", [77, 0, 82, 0, 86, 0, 82, 77]],
  ["Eb", [79, 0, 82, 0, 87, 0, 82, 79]],
  ["Cm", [75, 79, 84, 0, 82, 0, 79, 0]],
  ["D7", [78, 0, 81, 0, 84, 0, 81, 78]],
  ["Gm", [79, 78, 79, 0, 82, 0, 86, 0]],
  ["Eb", [87, 0, 86, 0, 82, 0, 79, 0]],
  ["D7", [81, 0, 86, 84, 82, 81, 78, 0]],
  ["Gm", [79, 0, 0, 0, 79, 0, 0, 0]],
];
// The stormy galley: a hornpipe in A minor, three to a beat, as the sea has it. Twelve to a bar, 0 is a rest.
const GALLEY_CHORDS = { Am: [45, 52, [57, 60, 64]], G: [43, 50, [55, 59, 62]], F: [41, 48, [57, 60, 65]], E7: [40, 47, [56, 59, 62]], C: [48, 43, [55, 60, 64]], Dm: [50, 45, [57, 62, 65]] };
const GALLEY = [
  ["Am", [69, 0, 71, 72, 0, 69, 76, 0, 74, 72, 0, 69]],
  ["G", [67, 0, 69, 71, 0, 67, 74, 0, 71, 67, 0, 0]],
  ["Am", [69, 0, 71, 72, 0, 74, 76, 0, 77, 76, 0, 72]],
  ["E7", [71, 0, 72, 71, 0, 68, 64, 0, 0, 0, 0, 0]],
  ["F", [77, 0, 76, 77, 0, 72, 81, 0, 79, 77, 0, 72]],
  ["C", [76, 0, 74, 76, 0, 72, 79, 0, 76, 72, 0, 67]],
  ["Dm", [74, 0, 76, 77, 0, 74, 72, 0, 71, 69, 0, 71]],
  ["E7", [68, 0, 69, 71, 0, 72, 74, 0, 71, 68, 0, 64]],
  ["C", [79, 0, 0, 76, 0, 79, 84, 0, 0, 79, 0, 0]],
  ["G", [83, 0, 81, 79, 0, 74, 79, 0, 0, 74, 0, 0]],
  ["F", [81, 0, 79, 77, 0, 81, 84, 0, 83, 81, 0, 77]],
  ["Am", [76, 0, 0, 72, 0, 76, 81, 0, 0, 76, 0, 0]],
  ["Dm", [77, 0, 77, 74, 0, 77, 81, 0, 77, 74, 0, 69]],
  ["Am", [76, 0, 76, 72, 0, 76, 79, 0, 76, 72, 0, 69]],
  ["E7", [71, 72, 71, 68, 71, 74, 76, 74, 71, 68, 64, 68]],
  ["Am", [69, 0, 0, 76, 0, 0, 69, 0, 0, 0, 0, 0]],
];
// Its master: the watch is called, pipes and drums, and the deck goes up and down
const CAPTAIN_CHORDS = { Gm: [43, 50, [58, 62, 67]], Eb: [51, 46, [58, 63, 67]], F: [41, 48, [57, 60, 65]], D7: [38, 45, [57, 60, 66]] };
const CAPTAIN = [
  ["Gm", [79, 79, 79, 82, 0, 79, 74, 0, 74, 79, 0, 0]],
  ["F", [77, 77, 77, 81, 0, 77, 72, 0, 72, 77, 0, 0]],
  ["Eb", [79, 0, 77, 75, 0, 79, 82, 0, 81, 79, 0, 75]],
  ["D7", [78, 0, 79, 81, 0, 78, 74, 74, 74, 74, 0, 0]],
  ["Gm", [86, 0, 84, 82, 0, 79, 82, 0, 81, 79, 0, 74]],
  ["Eb", [87, 0, 86, 82, 0, 79, 84, 0, 82, 79, 0, 75]],
  ["D7", [81, 82, 81, 78, 81, 78, 74, 78, 74, 72, 74, 78]],
  ["Gm", [79, 0, 0, 67, 67, 67, 79, 0, 0, 0, 69, 72]],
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
export const TUNES = { title: { beat: 0.31, arrange: titleBar }, menu: { beat: 0.52, band: false }, play: { beat: 0.4, band: true }, boss: { beat: 0.35, arrange: bossBar }, secret: { beat: 0.5, arrange: secretBar }, kitchen: { beat: 0.38, band: true, arrange: kitchenBar }, kitchenMenu: { beat: 0.5, band: false, arrange: kitchenBar }, chef: { beat: 0.46, arrange: chefBar }, freezer: { beat: 0.36, band: true, arrange: freezerBar }, freezerMenu: { beat: 0.48, band: false, arrange: freezerBar }, galley: { beat: 0.5, band: true, arrange: galleyBar }, galleyMenu: { beat: 0.62, band: false, arrange: galleyBar }, captain: { beat: 0.46, bars: CAPTAIN.length, arrange: captainBar }, ...LAOS_TUNES };
// By the place of an episode: its levels, their list, its bosses
const PLACE_TUNES = { picnic: ["play", "menu", "boss"], kitchen: ["kitchen", "kitchenMenu", "chef"], mekong: ["mekong", "mekongMenu", "laosBoss"], market: ["market", "marketMenu", "laosBoss"], freezer: ["freezer", "freezerMenu", "boss"], hills: ["hills", "hillsMenu", "laosBoss"], galley: ["galley", "galleyMenu", "captain"], lagoon: ["lagoon", "lagoonMenu", "laosBoss"] };
const tunesOf = (episode) => PLACE_TUNES[EPISODES[episode].place];
export const levelTune = ({ secret, boss, episode }) => (secret ? (EPISODES[episode].game === "laos" ? "laosSecret" : "secret") : tunesOf(episode)[boss ? 2 : 0]);
// While the levels of an episode are listed
export const menuTune = (episode) => tunesOf(episode)[1];

export const titleTune = (game) => (game === "laos" ? "laosTitle" : "menu");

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

function kitchenBar(beat, index, band) {
  const bar = index % KITCHEN.length;
  const [chord, melody] = KITCHEN[bar];
  const [walk, stab] = KITCHEN_CHORDS[chord];
  const at = (eighth) => (Math.floor(eighth / 2) + (eighth % 2 ? 0.64 : 0)) * beat;
  const score = walk.map((key, step) => note("tuba", at(step * 2), key - 12, beat * 0.8, 0.23));
  for (const step of [1, 3, 5, 7]) stab.forEach((key, voice) => score.push(note("banjo", at(step), key, beat * 0.35, 0.05, { pan: (voice - 1) * 0.5 })));
  if (band) {
    for (const step of [0, 4]) score.push(note("drum", at(step), 38, 0.22, 0.28, { to: 26 }));
    // A whisk goes round, and a spoon plays the pans.
    for (const step of [2, 6]) score.push(note("noise", at(step), 3000, beat * 0.7, 0.07, { to: 5200, pan: -0.35 }), note("noise", at(step), 2100, 0.1, 0.1));
    for (const [step, key] of [[1, 86], [3, 86], [4, 81], [7, 86]]) score.push(note("glass", at(step), key, 0.12, 0.04, { pan: 0.45 }));
    if (bar % 8 === 0) score.push(note("noise", 0, 7000, 1.3, 0.11, { pan: -0.3 }));
    if (bar % 8 === 7) for (let hit = 0; hit < 6; hit += 1) score.push(note("drum", at(5) + (hit * beat) / 4, [55, 50, 55, 50, 45, 40][hit], 0.16, 0.15 + hit * 0.02, { to: 38 }));
  }
  // The brass begins, the mallets take over, and in the middle someone whistles at work.
  const lead = !band ? "mallet" : bar >= 8 && bar < 12 ? "whistle" : bar % 8 >= 4 ? "mallet" : "brass";
  melody.forEach((key, step) => {
    if (!key) return;
    if (lead === "brass") score.push(note("brass", at(step), key - 12, beat * 0.6, 0.12, { pan: -0.15 }), note("mallet", at(step), key + 12, beat * 0.6, 0.04, { pan: 0.25 }));
    else if (lead === "whistle") score.push(note("whistle", at(step), key + 12, beat * 0.8, 0.07), note("brass", at(step), key - 12, beat * 0.5, 0.06, { pan: -0.3 }));
    else score.push(note("mallet", at(step), key, beat * 0.9, 0.14, { pan: 0.2 }), ...(band ? [note("banjo", at(step), key, beat * 0.4, 0.06, { pan: -0.3 })] : []));
  });
  return score;
}

function freezerBar(beat, index, band) {
  const bar = index % FREEZER.length;
  const [chord, melody] = FREEZER[bar];
  const [root, fifth, stab] = FREEZER_CHORDS[chord];
  const at = (eighth) => (eighth * beat) / 2;
  const score = [];
  // Broken chords go round in the box, and sleigh bells keep the time.
  [0, 1, 2, 1, 0, 1, 2, 1].forEach((voice, step) => score.push(note("glass", at(step), stab[voice] + 12, beat * 0.7, 0.035, { pan: (voice - 1) * 0.5 })));
  for (let step = 0; step < 8; step += band ? 1 : 2) score.push(note("noise", at(step), 7600, 0.05, step % 2 ? 0.03 : 0.055, { q: 3, pan: 0.35 }));
  for (const [step, key] of band ? [[0, root], [3, fifth], [4, root], [7, fifth]] : [[0, root], [4, fifth]]) score.push(note("tuba", at(step), key - 12, beat * 0.55, 0.23));
  if (band) {
    for (const step of [0, 4]) score.push(note("drum", at(step), 38, 0.22, 0.3, { to: 26 }));
    for (const step of [2, 6]) score.push(note("noise", at(step), 2300, 0.12, 0.13), note("banjo", at(step), stab[1], beat * 0.35, 0.07, { pan: -0.4 }), note("banjo", at(step), stab[2], beat * 0.35, 0.06, { pan: 0.2 }));
    // A gust through the door
    if (bar % 4 === 3) score.push(note("noise", at(2), 900, beat * 2.6, 0.05, { to: 3400, q: 2, pan: -0.5 }));
    if (bar % 8 === 0) score.push(note("noise", 0, 7000, 1.3, 0.1, { pan: -0.3 }));
  }
  melody.forEach((key, step) => {
    if (!key) return;
    score.push(note("glass", at(step), key + 12, beat * 1.3, 0.1, { pan: 0.2 }), note("mallet", at(step), key, beat * 0.8, 0.1));
    if (band && bar >= 8) score.push(note("brass", at(step), key - 12, beat * 0.5, 0.11, { pan: -0.2 }));
  });
  return score;
}

// A squeeze box: two reeds on every key that are not quite in tune, and it breathes
const reeds = (at, key, len, gain, pan = 0) => [note("khaen", at, key, len, gain, { pan }), note("khaen", at, key + 0.12, len, gain * 0.6, { pan: pan + 0.2 })];

function galleyBar(beat, index, band) {
  const bar = index % GALLEY.length;
  const [chord, melody] = GALLEY[bar];
  const [root, fifth, stab] = GALLEY_CHORDS[chord];
  const at = (third) => (third * beat) / 3;
  const score = [];
  // Oom on the beat, pah on the last third: that is how a deck sways.
  for (const [third, key] of [[0, root], [6, fifth]]) score.push(note("tuba", at(third), key, beat * 0.8, 0.24));
  for (const third of band ? [2, 3, 5, 8, 9, 11] : [3, 9]) stab.forEach((key, voice) => score.push(note("banjo", at(third), key + 12, beat * 0.28, third % 3 ? 0.035 : 0.055, { pan: (voice - 1) * 0.5 })));
  // Waves go by outside, one every two bars.
  if (bar % 2 === 0) score.push(note("noise", 0, 420, beat * 4, 0.03, { to: 1300, q: 0.7, pan: -0.5 }));
  if (band) {
    // A heel on the planks, a bucket and spoons
    for (const third of [0, 6]) score.push(note("drum", at(third), 40, 0.2, 0.3, { to: 27 }));
    for (const third of [3, 9]) score.push(note("noise", at(third), 1700, 0.09, 0.14), note("drum", at(third), 55, 0.1, 0.14, { to: 48 }));
    for (let third = 0; third < 12; third += 1) if (third % 3) score.push(note("noise", at(third), 6400, 0.03, third % 3 === 2 ? 0.06 : 0.03, { q: 3, pan: 0.4 }));
    if (bar % 8 === 0) score.push(note("noise", 0, 7000, 1.3, 0.1, { pan: -0.3 }));
    if (bar % 8 === 7) for (let hit = 0; hit < 6; hit += 1) score.push(note("drum", at(6 + hit), 50 - (hit % 3) * 4, 0.14, 0.14 + hit * 0.025, { to: 38 }));
  }
  melody.forEach((key, third) => {
    if (!key) return;
    let long = 1;
    while (long < 5 && third + long < 12 && !melody[third + long]) long += 1;
    const len = (long * beat) / 3;
    if (!band) return score.push(note("mallet", at(third), key, beat * 0.7, 0.12, { pan: 0.2 }), ...reeds(at(third), key - 12, len * 0.92, 0.022, -0.2));
    score.push(...reeds(at(third), key, len * 0.92, 0.055, -0.15), ...reeds(at(third), key - 12, len * 0.92, 0.026, 0.1));
    // Fiddle strings double it, and up on deck somebody whistles along.
    score.push(note("banjo", at(third), key, beat * 0.3, 0.09, { pan: 0.35 }));
    if (bar >= 8 && bar < 12) score.push(note("whistle", at(third), key + 12, len * 0.85, 0.045, { pan: 0.3 }));
  });
  return score;
}

function captainBar(beat, index) {
  const bar = index % CAPTAIN.length;
  const [chord, melody] = CAPTAIN[bar];
  const [root, fifth, stab] = CAPTAIN_CHORDS[chord];
  const at = (third) => (third * beat) / 3;
  const score = [];
  for (const [third, key] of [[0, root], [2, root], [3, fifth], [6, root], [8, root], [9, fifth]]) score.push(note("tuba", at(third), key - 12, beat * 0.3, third % 3 ? 0.18 : 0.26));
  for (const third of [0, 5, 6, 11]) score.push(note("drum", at(third), 38, 0.24, 0.34, { to: 25 }));
  for (const third of [3, 9]) score.push(note("noise", at(third), 1900, 0.16, 0.2), note("noise", at(third), 5200, 0.09, 0.09));
  // The drummer calls all hands.
  for (let third = 0; third < 12; third += 1) score.push(note("noise", at(third), 2600, 0.035, third % 3 ? 0.05 : 0.09, { q: 1.4, pan: 0.35 }));
  for (const third of [0, 6]) stab.forEach((key, voice) => score.push(note("brass", at(third), key, beat * 0.5, 0.06, { pan: (voice - 1) * 0.7 })));
  if (bar % 4 === 0) score.push(note("glass", 0, 86, 1.4, 0.13), note("glass", at(1), 86, 1.2, 0.1), note("noise", 0, 6500, 1.6, 0.13, { pan: -0.3 }));
  if (bar % 2) score.push(note("noise", at(6), 500, beat * 2, 0.07, { to: 2600, q: 0.8, pan: 0.5 }));
  melody.forEach((key, third) => {
    if (key) score.push(note("brass", at(third), key - 12, beat * 0.3, 0.14, { pan: -0.15 }), ...reeds(at(third), key, beat * 0.3, 0.04, 0.25));
  });
  return score;
}

function chefBar(beat, index) {
  const bar = index % CHEF.length;
  const [chord, melody] = CHEF[bar];
  const [root, fifth, stab] = CHEF_CHORDS[chord];
  const at = (eighth) => (eighth * beat) / 2;
  const score = [[0, root], [3, fifth], [4, root], [6, fifth]].map(([step, key]) => note("tuba", at(step), key - 12, beat * 0.5, 0.25));
  for (const step of [0, 2, 4, 6, 7]) stab.forEach((key, voice) => score.push(note("banjo", at(step), key, beat * 0.25, step === 7 ? 0.08 : 0.06, { pan: (voice - 1) * 0.6 })));
  for (const step of [0, 3, 4, 6]) score.push(note("drum", at(step), step ? 47 : 38, 0.2, step ? 0.16 : 0.32, { to: step ? 40 : 25 }));
  // Knives are sharpened on the last beat of each second bar.
  if (bar % 2) score.push(note("noise", at(6), 5200, beat * 0.45, 0.07, { to: 9500, pan: 0.4 }), note("noise", at(7), 9500, beat * 0.45, 0.07, { to: 5200, pan: 0.4 }));
  if (bar % 4 === 0) score.push(note("noise", 0, 6000, 1.5, 0.12, { pan: -0.3 }));
  if (bar === CHEF.length - 1) stab.forEach((key, voice) => score.push(note("brass", at(4), key, beat * 0.3, 0.09, { pan: (voice - 1) * 0.7 }), note("brass", at(6), key, beat * 0.3, 0.09, { pan: (voice - 1) * 0.7 })));
  melody.forEach((key, step) => {
    if (!key) return;
    const len = melody[step + 1] ? 0.45 : 0.85;
    score.push(note("brass", at(step), key - 12, beat * len, 0.14, { pan: -0.15 }), note("glass", at(step), key + 12, beat * len, 0.04, { pan: 0.3 }));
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

// How long a beat is; what opens a piece may have a pace for each bar (`paces`).
const beatOf = (tune, index) => TUNES[tune].paces?.[index] ?? TUNES[tune].beat;

export function barScore(tune, index) {
  const { beat, band, arrange } = TUNES[tune];
  if (arrange) return arrange(beatOf(tune, index), index, band);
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

// How many bars a tune has: what comes only once before it (`opens`), and what is played again and again
export const barsOf = (tune, rounds = 1) => (TUNES[tune].opens ?? 0) + (TUNES[tune].bars ?? RAG.length) * rounds;
export const barLength = (tune, index = barsOf(tune)) => beatOf(tune, index) * 4;
export const tuneLength = (tune, rounds) => Array.from({ length: barsOf(tune, rounds) }, (_, bar) => barLength(tune, bar)).reduce((sum, length) => sum + length, 0);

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

// The effects are played by the band that plays the music: the same banjo, mallets, brass, tuba,
// whistle and skins, in keys that fit over its tunes (mostly C D E G A). So a flight, a hit or a
// button is a lick between the bars and not a noise from elsewhere.
const oom = (at, key, gain = 0.3, len = 0.3) => note("tuba", at, key, len, gain);
const pah = (at, keys, gain = 0.1, len = 0.16) => chord("banjo", at, keys, len, gain);
const tap = (at, key, gain, len = 0.2, to = key - 14) => note("drum", at, key, len, gain, { to });
// And it is played in a burger kitchen: lettuce crunches, sauce squelches, the griddle sizzles, and
// the bell on the counter says that an order is up. All of it low and soft enough to stay behind the notes.
const crunch = (at, gain = 0.2) => [1500, 1050, 1750, 900, 1250].map((hz, grain) => note("noise", at + grain * 0.024 + (grain % 2) * 0.006, hz, 0.035, gain * (1 - grain * 0.14), { q: 1.4, pan: grain % 2 ? 0.2 : -0.2 }));
const squelch = (at, gain = 0.3) => [note("noise", at, 950, 0.17, gain, { to: 260, q: 2.6 }), note("noise", at + 0.09, 380, 0.11, gain * 0.7, { to: 1100, q: 4 }), note("drum", at + 0.02, 41, 0.14, gain * 0.9, { to: 53 })];
const sizzle = (at, len, gain = 0.07) => [note("noise", at, 4300, len, gain, { to: 3000, q: 0.7 }), ...Array.from({ length: Math.round(len * 14) }, (_, spit) => note("noise", at + (spit + ((spit * 5) % 3) / 3) / 14, 2600 + ((spit * 7) % 5) * 450, 0.03, gain * 1.3 * (1 - spit / (len * 14 + 1)), { q: 2, pan: spit % 2 ? 0.4 : -0.4 }))];
const bell = (at, gain = 0.12) => [note("glass", at, 96, 1.1, gain), note("glass", at, 103, 0.6, gain * 0.4)];
const swoop = (at, key, to, len, gain) => note("whistle", at, key, len, gain, { to });

export const EFFECTS = {
  // The master of the level shows himself: steps, a gong and a laugh
  boss: [...[0, 0.32, 0.64].flatMap((at) => [note("drum", at, 36, 0.5, 0.45, { to: 21 }), note("noise", at, 240, 0.25, 0.3, { to: 80 })]), ...chord("brass", 1, [48, 54, 57, 60], 1.3, 0.16), note("noise", 1, 5200, 1.8, 0.2), ...[0, 0.15, 0.3, 0.45].map((late, index) => note("toon", 1.35 + late, 58 - index * 2, 0.13, 0.36, { to: 53 - index * 2 }))],
  // Up, bang, and a crackle
  firework: [note("whistle", 0, 76, 0.34, 0.07, { to: 100 }), note("noise", 0.34, 1300, 0.6, 0.34, { to: 120 }), note("drum", 0.34, 43, 0.5, 0.32, { to: 24 }), ...[0.5, 0.57, 0.62, 0.7, 0.76, 0.85, 0.93].map((at, index) => note("noise", at, 6500 + (index % 3) * 1100, 0.04, 0.12, { pan: index % 2 ? 0.7 : -0.7 }))],
  // Oom-pah
  press: [tap(0, 53, 0.26, 0.09, 45), oom(0, 48, 0.26, 0.2), ...pah(0.09, [64, 67, 72], 0.12), note("mallet", 0.09, 84, 0.25, 0.12)],
  // The first beats of what is played there
  episode1: [...bell(0.98), oom(0, 36), ...pah(0.2, [64, 67, 72]), oom(0.4, 43), ...pah(0.6, [64, 67, 72]), ...[[0, 76], [0.2, 79], [0.32, 76], [0.52, 72], [0.72, 79], [0.8, 84]].flatMap(([at, key]) => [note("brass", at, key - 12, 0.16, 0.14), note("mallet", at, key, 0.3, 0.1)])],
  episode2: [...bell(0.95), ...[41, 45, 48, 50].map((key, step) => oom(step * 0.19, key - 12)), ...[0.12, 0.31, 0.5, 0.69].flatMap((at) => pah(at, [57, 60, 65], 0.08)), ...[[0, 72], [0.19, 69], [0.31, 72], [0.5, 74], [0.57, 72], [0.76, 77]].flatMap(([at, key]) => [note("brass", at, key - 12, 0.16, 0.14), note("mallet", at, key, 0.3, 0.1)])],
  episode3: [note("noise", 0, 900, 0.9, 0.12, { to: 4200, q: 2 }), oom(0.1, 31), oom(0.7, 38), ...[[0.1, 79], [0.28, 74], [0.46, 82], [0.55, 81], [0.7, 79], [0.95, 91]].flatMap(([at, key]) => [note("glass", at, key + 12, 0.7, 0.12), note("mallet", at, key, 0.3, 0.1)])],
  episode4: [...bell(0), ...bell(0.16, 0.09), note("noise", 0, 500, 1.1, 0.12, { to: 2200, q: 0.8 }), oom(0.1, 33), oom(0.6, 40), ...[[0.1, 69], [0.27, 71], [0.35, 72], [0.52, 69], [0.6, 76], [0.77, 74], [0.85, 81]].flatMap(([at, key]) => [note("brass", at, key - 12, 0.15, 0.13), note("mallet", at, key, 0.3, 0.1)])],
  // The secret one comes last.
  episode5: [...bell(1), oom(0, 33, 0.24, 0.16), oom(0.42, 40, 0.24, 0.16), ...[[0, 69], [0.25, 72], [0.5, 76], [0.66, 75], [0.75, 76]].flatMap(([at, key]) => [note("glass", at, key + 12, 0.6, 0.12), note("mallet", at, key, 0.3, 0.1)])],
  // A string is wound up
  stretch: [note("banjo", 0, 48, 0.09, 0.22, { to: 50 })],
  // The band lets go: a twang, a run up the mallets and a whistle that flies along
  shoot: [...squelch(0, 0.16), spring(0, 43, 55, 0.45, 0.34), tap(0, 48, 0.4), ...run("mallet", [60, 64, 67, 72, 76, 79], 0.04, 0.2, 0.12, 0.05), swoop(0.12, 72, 91, 0.5, 0.12)],
  // Sauce runs down the mallets and lands in the tuba
  spill: [note("noise", 0, 600, 0.36, 0.2, { to: 1900, q: 5 }), ...squelch(0.36, 0.3), ...run("mallet", [88, 84, 81, 79, 76, 72, 69, 67], 0.045, 0.2, 0.15), swoop(0, 86, 62, 0.4, 0.1), oom(0.38, 43, 0.3, 0.35), tap(0.38, 45, 0.34)],
  // Flat on the big drum, and the tuba says so
  splat: [...squelch(0, 0.4), tap(0, 43, 0.5, 0.26, 26), note("tuba", 0.02, 48, 0.26, 0.26, { to: 40 }), note("banjo", 0.02, 55, 0.12, 0.12, { to: 50 })],
  // Wood on wood: a break on the high bars
  wafer: [...crunch(0, 0.24), note("mallet", 0, 79, 0.1, 0.24), note("mallet", 0.045, 74, 0.1, 0.18, { pan: -0.4 }), note("mallet", 0.085, 76, 0.12, 0.14, { pan: 0.4 }), note("banjo", 0, 67, 0.07, 0.12)],
  // Soft and heavy
  cheese: [...squelch(0, 0.2), tap(0, 45, 0.4, 0.24, 30), note("tuba", 0.01, 43, 0.22, 0.24, { to: 41 }), spring(0.05, 52, 48, 0.24, 0.12)],
  // Out it goes, with a wail and a rimshot
  pickle: [...crunch(0, 0.3), note("toon", 0, 69, 0.24, 0.2, { to: 76 }), swoop(0.1, 88, 67, 0.34, 0.1), ...run("mallet", [79, 76, 72, 67], 0.07, 0.18, 0.13, 0.12), tap(0.42, 57, 0.3, 0.1, 50), tap(0.5, 45, 0.36, 0.16, 30)],
  // Pulled out long, and back with a twang
  string: [...squelch(0.36, 0.2), note("brass", 0, 48, 0.36, 0.14, { to: 60 }), swoop(0, 60, 79, 0.36, 0.12), spring(0.36, 67, 55, 0.4, 0.3), tap(0.36, 50, 0.34)],
  // A whistle that gets smaller, and a last small bell
  gone: [swoop(0, 86, 67, 0.55, 0.1), note("glass", 0.58, 91, 0.5, 0.08)],
  // Two wings: banjo left, banjo right
  flap: [...crunch(0, 0.09), note("banjo", 0, 67, 0.09, 0.2, { to: 72, pan: -0.4 }), note("banjo", 0.085, 72, 0.1, 0.2, { to: 79, pan: 0.4 }), note("mallet", 0.085, 84, 0.18, 0.1), tap(0, 55, 0.2, 0.08, 48), tap(0.085, 57, 0.2, 0.08, 50)],
  // Down the whistle, into the tuba
  flop: [...squelch(0.33, 0.4), swoop(0, 91, 55, 0.34, 0.16), ...run("banjo", [79, 76, 72, 69, 67, 64], 0.05, 0.09, 0.12), oom(0.33, 36, 0.3, 0.3)],
  // The table goes over: a slide of the brass, plates that wander, and a sea behind them
  tilt: [note("brass", 0, 48, 0.5, 0.18, { to: 60 }), swoop(0.02, 62, 81, 0.5, 0.08), note("noise", 0.1, 480, 1.1, 0.26, { to: 2400, q: 0.7 }), ...run("glass", [79, 81, 84, 81, 86, 84, 88], 0.09, 0.14, 0.08, 0.16), ...run("drum", [41, 43, 45, 47, 45, 43], 0.12, 0.16, 0.2, 0.2), note("tuba", 0.5, 43, 0.7, 0.24, { to: 36 })],
  // Four bells: the watch, and what hangs comes down
  bell: [...[0, 0.17].flatMap((at) => [note("glass", at, 86, 1.6, 0.2 - at * 0.3), note("glass", at, 93, 0.9, 0.08), note("mallet", at, 74, 0.2, 0.12)]), tap(0, 62, 0.2, 0.06, 56)],
  // The captain is offended, all over the room
  salvo: [...Array.from({ length: 13 }, (_, grain) => note("mallet", grain * 0.045 + (grain % 3) * 0.012, 72 + ((grain * 5) % 17), 0.06, 0.2 - grain * 0.007, { pan: grain % 2 ? 0.6 : -0.6 })), ...run("drum", [57, 60, 55, 62, 57, 60], 0.09, 0.06, 0.24), note("noise", 0, 2400, 0.12, 0.3, { to: 700 }), note("tuba", 0, 48, 0.3, 0.26, { to: 41 })],
  popcorn: [note("mallet", 0, 84, 0.07, 0.2), note("mallet", 0.03, 79, 0.06, 0.12, { pan: 0.4 }), ...crunch(0, 0.07)],
  crate: [...crunch(0, 0.2), tap(0, 50, 0.38, 0.14, 38), note("mallet", 0.01, 62, 0.1, 0.2), note("mallet", 0.06, 57, 0.12, 0.16, { pan: 0.4 }), note("banjo", 0.03, 55, 0.08, 0.12)],
  // Staves fall apart, and the hoop rolls away.
  barrel: [tap(0, 45, 0.44, 0.24, 33), ...run("mallet", [64, 60, 57, 55], 0.05, 0.12, 0.18), ...[0.16, 0.3, 0.41, 0.49, 0.55].map((at, turn) => note("glass", at, 79 + (turn % 2), 0.09, 0.09 - turn * 0.012, { pan: turn * 0.15 }))],
  // The cob is bare: the last salvo, and down goes the flag
  corn: [...Array.from({ length: 22 }, (_, grain) => note("mallet", grain * 0.04, 67 + ((grain * 7) % 24), 0.06, 0.17, { pan: grain % 2 ? 0.7 : -0.7 })), ...chord("brass", 0, [55, 58, 62, 67], 0.3, 0.16), note("toon", 0.2, 62, 1, 0.34, { to: 38 }), ...[0.9, 1.06].map((at) => note("glass", at, 86, 1.5, 0.16)), note("brass", 0.95, 55, 0.7, 0.2, { to: 43, wobble: [6, 70] }), ...boom(1.4, 0.8)],
  // The whole bottom of the band at once
  quake: [...sizzle(0.2, 0.8, 0.09), ...boom(0, 0.9), oom(0, 31, 0.36, 0.7), ...run("drum", [43, 41, 40, 38, 36, 36], 0.09, 0.2, 0.26, 0.12), ...chord("brass", 0, [43, 50, 55], 0.4, 0.12)],
  // A find: up the mallets into a chord of brass and bells
  prize: [...bell(0.5, 0.14), ...run("mallet", [67, 72, 76, 79, 84, 88], 0.075, 0.3, 0.16), ...chord("brass", 0.5, [60, 64, 67, 72], 0.9, 0.12), ...chord("glass", 0.5, [84, 88, 91, 96], 1.5, 0.12), oom(0.5, 36, 0.28, 0.8), swoop(0.1, 72, 84, 0.38, 0.06)],
  // Six layers, one upon the other, a good squeeze, and it springs back
  stack: [...run("mallet", [60, 64, 67, 69, 72, 76], 0.0675, 0.16, 0.16, 0.18), ...run("drum", [45, 47, 48, 50, 52, 55], 0.0675, 0.09, 0.16, 0.18), ...crunch(0.52, 0.12), ...squelch(0.75, 0.42), note("tuba", 0.75, 43, 0.3, 0.28, { to: 36 }), spring(0.95, 48, 67, 0.36, 0.26), ...chord("brass", 1.36, [60, 64, 67, 72], 0.3, 0.1), ...bell(1.36, 0.1)],
  logo: [...squelch(0, 0.16), spring(0, 48, 60, 0.3, 0.26), ...run("mallet", [67, 72, 76, 79], 0.05, 0.25, 0.16)],
  blast: boom(0, 1),
  // Down into the jelly and out again
  // Splinters that ring as they fall
  ice: [note("noise", 0, 5200, 0.1, 0.24, { q: 1.4 }), ...[[0, 100], [0.04, 107], [0.09, 95], [0.15, 103], [0.24, 98]].map(([at, key]) => note("glass", at, key, 0.24, 0.12))],
  bounce: [...squelch(0, 0.16), note("tuba", 0, 48, 0.1, 0.26, { to: 41 }), spring(0.06, 48, 67, 0.36, 0.28), swoop(0.08, 67, 84, 0.26, 0.1)],
  peel: [...crunch(0, 0.16), ...run("banjo", [64, 67, 69, 72, 76, 79], 0.035, 0.08, 0.16), swoop(0.18, 84, 79, 0.18, 0.08)],
  // Bursts into tears, three sobs of the muted brass
  onion: [...crunch(0, 0.24), ...[[0, 72, 69], [0.2, 71, 67], [0.4, 69, 60]].flatMap(([at, key, to]) => [note("toon", at, key, 0.15 + at * 0.5, 0.24, { to, wobble: [8, 60] }), note("brass", at, key - 12, 0.15 + at * 0.5, 0.1, { to: to - 12 })])],
  // A fuse of banjo, and off it goes
  chili: [...sizzle(0, 0.6, 0.1), ...run("banjo", [60, 62, 64, 67, 69, 72, 74, 76, 79, 81], 0.03, 0.06, 0.15), tap(0.3, 50, 0.4, 0.26, 28), ...chord("brass", 0.3, [60, 64, 70], 0.2, 0.12)],
  garlic: [...crunch(0, 0.26), tap(0, 52, 0.34, 0.12, 40), ...[[0, 79, 0], [0.08, 76, -0.6], [0.16, 72, 0.6], [0.24, 67, 0]].map(([at, key, pan]) => note("mallet", at, key, 0.2, 0.2, { pan })), note("toon", 0.02, 72, 0.2, 0.14, { to: 64 })],
  pumpkin: [...crunch(0, 0.3), ...squelch(1.3, 0.4), ...[[0, 55], [0.14, 54], [0.28, 53]].map(([at, key]) => note("brass", at, key, 0.13, 0.24)), note("brass", 0.42, 52, 0.9, 0.26, { to: 43, wobble: [6, 70] }), oom(0.42, 40, 0.3, 0.8), note("toon", 0.5, 64, 0.9, 0.24, { to: 40 }), ...[91, 86, 88, 83, 84, 79, 81, 76].map((key, step) => note("glass", 0.62 + step * 0.075, key, 0.3, 0.13, { pan: step % 2 ? 0.6 : -0.6 })), ...boom(1.3, 0.9)],
  // Up it floats, on glasses
  bubble: [...run("glass", [72, 76, 79, 84, 88], 0.08, 0.5, 0.13), swoop(0, 67, 84, 0.5, 0.09)],
  pop: [note("mallet", 0, 91, 0.12, 0.26), tap(0, 60, 0.3, 0.07, 72), note("glass", 0.02, 96, 0.3, 0.1)],
  // A spring, and the toast is done
  toast: [...sizzle(0, 0.3, 0.06), ...bell(0.12), spring(0, 48, 67, 0.3, 0.26), tap(0, 48, 0.32), ...chord("glass", 0.12, [84, 88, 91], 0.8, 0.12)],
  // A string of the banjo goes
  snap: [note("banjo", 0, 79, 0.1, 0.3, { to: 72 }), spring(0.05, 67, 48, 0.32, 0.16)],
  // The king falls, and the orchestra with him
  eggplant: [...chord("brass", 0, [48, 51, 54, 60], 0.35, 0.2), note("drum", 0, 41, 0.6, 0.5, { to: 29 }), note("toon", 0.12, 57, 0.25, 0.4, { to: 64 }), note("toon", 0.36, 64, 1.3, 0.42, { to: 33 }), note("whistle", 0.5, 84, 1.1, 0.16, { to: 48 }), ...run("drum", [38, 38, 38, 38], 0.09, 0.2, 0.3, 1.2), ...boom(1.6, 0.9)],
  // Shaken: up the glasses, and the lid is a cymbal
  soda: [...sizzle(0.2, 0.6, 0.09), ...run("glass", [72, 76, 79, 84, 88, 91], 0.035, 0.24, 0.12), swoop(0, 67, 91, 0.26, 0.12), tap(0.2, 48, 0.36, 0.24, 28), note("noise", 0.2, 6500, 0.5, 0.12)],
  ...Object.fromEntries([1, 2, 3].map((stars) => [`won${stars}`, [...FANFARE, ...[0, 1, 2].slice(0, stars).flatMap(starHit), ...(stars === 3 ? perfect : [])]])),
  // Wah, wah, wah, waaah… and thud
  lost: [...sizzle(2.35, 0.6, 0.08), 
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
export const LEVELS = { press: 2, stretch: 3, drop: 3, quake: 1.7, blast: 2, eggplant: 1, pumpkin: 1.1, boss: 1.1, episode1: 1.5, episode2: 1.5, episode3: 1.8, episode4: 1.7, episode5: 2, corn: 1.1, firework: 1.5, won1: 0.75, won2: 0.75, won3: 0.75, lost: 1 };
const GAPS = { crate: 45, barrel: 60, popcorn: 90, balloon: 60, ride: 80, ice: 45, gong: 90, kheua: 60, lime: 50, phet: 50, spicy: 80, bamboo: 45, basket: 45, lantern: 60, gone: 120, pop: 50, garlic: 50, snap: 40, toast: 120, bounce: 90, blast: 60, pickle: 60, splat: 70, wafer: 45, cheese: 45, stretch: 45 };
// How much the speed varies from one to the next, in sounds that repeat
const SPREAD = { crate: 0.1, barrel: 0.08, popcorn: 0.06, balloon: 0.07, ice: 0.1, gong: 0.03, bamboo: 0.12, basket: 0.1, lantern: 0.08, kheua: 0.05, lime: 0.06, phet: 0.06, firework: 0.14, splat: 0.1, wafer: 0.12, cheese: 0.1, stretch: 0.06, pickle: 0.05, garlic: 0.06, pop: 0.08, flap: 0.05, bounce: 0.05 };
const played = {};

// Renders the effects ahead, so that many at once cost nothing.
// The effects of a game: those of Laos have names of their own among what is prepared.
const BANDS = { sloppy: { effects: EFFECTS, levels: LEVELS, prefix: "" }, laos: { effects: LAOS_EFFECTS, levels: LAOS_LEVELS, prefix: "laos-" } };
export const prepareBurgerSounds = (game = "sloppy") => {
  const { effects, levels, prefix } = BANDS[game];
  return prepareScores(Object.entries(effects).map(([name, score]) => [prefix + name, score, levels[name] ?? EFFECT_LEVEL]));
};

export function playBurgerSound(name, game = "sloppy") {
  const { effects, levels, prefix } = BANDS[game];
  const now = performance.now();
  // Many crumbs at once make one sound.
  if (now - (played[name] ?? -Infinity) < (GAPS[name] || 0)) return;
  played[name] = now;
  if (!playPrepared(prefix + name, SPREAD[name] || 0)) playScore(effects[name], levels[name] ?? EFFECT_LEVEL);
}

// ---------- The movies ----------

const shift = (score, at, keep = () => true) => score.filter(keep).map((part) => ({ ...part, at: part.at + at }));
const [NIGHT, MORNING, FORK, FLIGHT, CRASH] = STORIES[0];
// Follows the scenes of burger-story.js.
const FIRST_SCORE = [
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

const [RAID, STOVE, SHAKE, SODA, FOAM] = STORIES[1];
const SECOND_SCORE = [
  // A party, until a shadow falls on it
  ...[0, 1].flatMap((bar) => shift(barScore("play", bar), 0.1 + bar * barLength("play"))),
  note("tuba", 3.4, 40, 1.3, 0.3, { to: 38, wobble: [6, 40] }),
  ...chord("brass", 3.4, [52, 58, 61], 0.35, 0.12),
  ...run("drum", [36, 36, 36, 36, 36, 36, 36, 36], 0.15, 0.14, 0.2, 3.5),
  // The count dives, both pull, and up it goes with a scream.
  swoop(RAID + 0.2, 93, 62, 1.2, 0.14),
  note("noise", RAID + 0.2, 3200, 1.2, 0.18, { to: 500 }),
  note("drum", RAID + 1.4, 45, 0.3, 0.4, { to: 30 }),
  ...run("banjo", [52, 53, 52, 53, 52, 53, 54, 55], 0.155, 0.14, 0.2, RAID + 1.45),
  ...run("tuba", [40, 41, 40, 41], 0.31, 0.24, 0.26, RAID + 1.45),
  note("toon", RAID + 2.75, 66, 1.7, 0.26, { to: 84, wobble: [9, 170] }),
  ...Array.from({ length: 7 }, (_, beat) => note("noise", RAID + 2.75 + beat * 0.24, 480, 0.13, 0.26 - beat * 0.025, { to: 1300, q: 1.4 })),
  // The chef's tango, and the glass comes down.
  ...[0, 1].flatMap((bar) => shift(barScore("chef", bar), STOVE + 0.1 + bar * barLength("chef"))),
  note("whistle", STOVE + 1.3, 84, 0.36, 0.13, { to: 60 }),
  ...squelch(STOVE + 1.65, 0.3),
  ...bell(STOVE + 2.4, 0.2),
  note("drum", STOVE + 2.4, 48, 0.2, 0.34, { to: 38 }),
  ...[0, 1, 2, 3, 4].map((laugh) => note("tuba", STOVE + 3.9 + laugh * 0.17, 50 - laugh * 2, 0.14, 0.3)),
  // Enough of that. Shake, tip over, all aboard
  ...[55, 54, 53].map((key, index) => note("brass", SHAKE + 0.05 + index * 0.27, key, 0.25, 0.18, { to: key - 1, wobble: [6, 50] })),
  ...run("drum", [38, 38, 43, 38, 38, 43, 38, 38, 43, 45], 0.13, 0.12, 0.28, SHAKE + 1.1),
  ...Array.from({ length: 10 }, (_, shake) => note("noise", SHAKE + 1.1 + shake * 0.13, 1500 + shake * 260, 0.09, 0.14 + shake * 0.012, { q: 1.6, pan: shake % 2 ? 0.4 : -0.4 })),
  note("drum", SHAKE + 3, 40, 0.4, 0.44, { to: 24 }),
  ...[0, 1, 2, 3].map((hop) => spring(SHAKE + 3.05 + hop * 0.17, 45 + hop * 4, 55 + hop * 4, 0.28, 0.26)),
  note("noise", SHAKE + 3.7, 1200, 1.1, 0.2, { to: 6500, q: 1.2 }),
  // Full foam: the kitchen's shuffle, in a hurry
  spring(SODA, 40, 57, 0.5, 0.36),
  note("noise", SODA, 5200, 3.4, 0.2, { to: 1800, q: 0.6 }),
  ...[[60, 65, 69], [62, 65, 70], [60, 65, 69], [64, 67, 72], [65, 69, 74], [67, 70, 75], [69, 72, 77], [70, 74, 79]].flatMap((keys, beat) => [...chord("brass", SODA + 0.1 + beat * 0.4, keys, 0.3, 0.11), note("tuba", SODA + 0.1 + beat * 0.4, 41 + (beat % 2) * 7, 0.18, 0.26), note("drum", SODA + 0.1 + beat * 0.4, 40, 0.2, 0.34, { to: 28 }), ...run("banjo", [keys[0], keys[1], keys[2]], 0.133, 0.1, 0.13, SODA + 0.1 + beat * 0.4)]),
  // Through the window, off with the glass, in with the fork, and who begins?
  ...boom(FOAM, 0.9),
  ...run("glass", [100, 91, 103, 88, 96, 84], 0.05, 0.5, 0.12, FOAM + 0.04),
  ...sizzle(FOAM + 0.4, 0.9, 0.06),
  note("drum", FOAM + 1.37, 38, 0.5, 0.5, { to: 22 }),
  note("glass", FOAM + 1.37, 88, 1, 0.14),
  spring(FOAM + 1.8, 48, 62, 0.4, 0.28),
  ...[[2.3, [53, 60, 65]], [2.55, [53, 60, 65]], [2.8, [55, 61, 64, 70]]].flatMap(([at, keys]) => [...chord("brass", FOAM + at, keys, at > 2.7 ? 0.75 : 0.18, 0.16), note("drum", FOAM + at, 38, 0.3, 0.4, { to: 26 })]),
];
const [THAW, DOOR, FORK_OF_ICE, AISLE, HAIL] = STORIES[6];
const FREEZER_SCORE = [
  // Too hot for the rag: it drags. The door falls shut.
  ...[0, 1].flatMap((bar) => shift(barScore("menu", bar), 0.1 + bar * barLength("menu"))),
  swoop(1.2, 74, 62, 1.5, 0.08),
  ...boom(3.95, 0.4),
  ...bell(4.1, 0.16),
  // Drops, and somebody opens an eye
  ...Array.from({ length: 11 }, (_, drop) => note("glass", THAW + 0.3 + drop * (0.32 - drop * 0.007), 91 - ((drop * 5) % 12), 0.3, 0.09, { pan: drop % 2 ? 0.5 : -0.5 })),
  ...[43, 0, 46, 0, 49, 48, 0, 42].flatMap((key, step) => (key ? [note("tuba", THAW + 1.5 + step * 0.24, key, 0.16, 0.28)] : [])),
  ...boom(THAW + 3.5, 0.8),
  ...run("glass", [103, 98, 100, 91, 95, 86], 0.05, 0.5, 0.12, THAW + 3.5),
  ...[0, 1, 2, 3].map((laugh) => note("toon", THAW + 4.1 + laugh * 0.17, 57 - laugh * 2, 0.14, 0.3, { to: 52 - laugh * 2 })),
  // The door creaks. Wind, eyes, teeth that chatter
  note("banjo", DOOR + 0.6, 45, 0.8, 0.16, { to: 57, wobble: [23, 160] }),
  note("noise", DOOR + 1.2, 500, 2.2, 0.16, { to: 2800, q: 3 }),
  ...chord("brass", DOOR + 1.4, [55, 61, 64, 70], 0.5, 0.14),
  ...run("mallet", Array.from({ length: 12 }, (_, tooth) => 91 + (tooth % 2)), 0.1, 0.06, 0.12, DOOR + 1.7),
  ...run("drum", [38, 38, 38, 38, 41, 43, 45, 47], 0.13, 0.18, 0.28, DOOR + 3.05),
  // The fork goes into the ice, the band is pulled
  note("drum", FORK_OF_ICE + 0.45, 38, 0.5, 0.5, { to: 22 }),
  ...run("glass", [88, 95, 100], 0.05, 0.9, 0.12, FORK_OF_ICE + 0.45),
  spring(FORK_OF_ICE + 0.95, 45, 57, 0.4, 0.3),
  note("whistle", FORK_OF_ICE + 1.3, 67, 0.8, 0.15, { to: 84 }),
  ...run("banjo", [40, 42, 44, 46, 48, 50, 52, 54, 56, 58], 0.18, 0.12, 0.2, FORK_OF_ICE + 2.3),
  // Down the aisle with the whole box
  spring(AISLE, 40, 57, 0.6, 0.4),
  note("noise", AISLE, 400, 3.3, 0.24, { to: 5600 }),
  ...[0, 1].flatMap((bar) => shift(barScore("freezer", bar), AISLE + 0.1 + bar * barLength("freezer"))),
  note("whistle", AISLE + 0.1, 67, 3, 0.1, { to: 96 }),
  // Crash. And then a chord that asks who begins
  ...boom(HAIL, 1.1),
  ...run("glass", [103, 91, 100, 88, 98, 86, 95, 84, 91], 0.07, 0.4, 0.1, HAIL + 0.05),
  ...[[1.5, [55, 62, 67]], [1.8, [55, 62, 67]], [2.1, [57, 60, 66, 72]]].flatMap(([at, keys]) => [...chord("brass", HAIL + at, keys, at > 2 ? 0.95 : 0.2, 0.16), note("drum", HAIL + at, 38, 0.3, 0.4, { to: 26 })]),
];
const [HOLD, TRACK, TRIDENT, STORM, HEEL] = STORIES[8];
const galley = (bars, at) => Array.from({ length: bars }, (_, bar) => shift(barScore("galley", bar), at + bar * barLength("galley"))).flat();
const GALLEY_SCORE = [
  // The rag, and then a gun goes off. Popcorn patters down, a barrel rumbles away.
  ...shift(barScore("menu", 0), 0.1, ({ at }) => at < 0.9),
  ...boom(1.1, 0.5),
  ...shift(EFFECTS.salvo, 1.1),
  ...run("mallet", [84, 79, 88, 81, 86, 76, 91, 83, 79, 88, 74, 81], 0.12, 0.08, 0.1, 1.7),
  ...run("drum", Array.from({ length: 14 }, (_, turn) => 40 + (turn % 2) * 3), 0.13, 0.14, 0.2, 2.95),
  // Below deck: timber creaks, the hornpipe comes through the planks, a bell and laughter
  note("noise", HOLD, 380, 2.4, 0.12, { to: 1200, q: 0.8 }),
  note("banjo", HOLD + 0.3, 40, 0.9, 0.14, { to: 47, wobble: [19, 120] }),
  ...run("drum", [38, 40, 38, 40, 38, 40, 38], 0.17, 0.14, 0.18, HOLD + 0.1),
  ...run("glass", [84, 88, 91, 96], 0.07, 0.6, 0.12, HOLD + 1.85),
  ...shift(EFFECTS.bell, HOLD + 2.6),
  ...[0, 1, 2, 3, 4].map((laugh) => note("tuba", HOLD + 3 + laugh * 0.17, 50 - laugh * 2, 0.14, 0.3)),
  // Tears, until the bucket rattles
  ...[57, 56, 55].map((key, index) => note("brass", TRACK + 0.2 + index * 0.34, key, 0.32, 0.2, { to: key - 1, wobble: [6, 50] })),
  ...run("drum", [55, 52, 55, 52, 55, 52], 0.09, 0.07, 0.18, TRACK + 1.1),
  ...squelch(TRACK + 1.7, 0.3),
  swoop(TRACK + 1.7, 67, 88, 0.4, 0.12),
  ...run("mallet", [69, 71, 72, 76, 81], 0.09, 0.3, 0.14, TRACK + 2.2),
  ...run("drum", [38, 38, 41, 38, 38, 41, 43, 45], 0.15, 0.18, 0.28, TRACK + 2.9),
  // The trident, the band, the pull
  note("drum", TRIDENT + 0.45, 38, 0.5, 0.5, { to: 22 }),
  note("glass", TRIDENT + 0.45, 84, 1.1, 0.16),
  ...squelch(TRIDENT + 0.5, 0.2),
  spring(TRIDENT + 0.95, 45, 57, 0.4, 0.3),
  note("whistle", TRIDENT + 1.3, 67, 0.8, 0.15, { to: 84 }),
  ...run("banjo", [40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60], 0.18, 0.12, 0.2, TRIDENT + 2.4),
  // Through the hold with all hands
  spring(STORM, 40, 57, 0.6, 0.4),
  note("noise", STORM, 400, 3.6, 0.22, { to: 5200 }),
  ...galley(2, STORM + 0.05).filter(({ at }) => at < HEEL - 0.05),
  // Over it goes: everything slides, comes to rest, and somebody asks for this dance
  ...boom(HEEL, 1.1),
  ...shift(EFFECTS.tilt, HEEL + 0.1),
  ...run("glass", [96, 88, 91, 84, 86, 79], 0.07, 0.4, 0.1, HEEL + 0.2),
  ...[[1.6, [57, 60, 64]], [1.9, [57, 60, 64]], [2.2, [56, 62, 64, 71]]].flatMap(([at, keys]) => [...chord("brass", HEEL + at, keys, at > 2 ? 0.95 : 0.2, 0.16), note("drum", HEEL + at, 38, 0.3, 0.4, { to: 26 })]),
];
// By episode
export const STORY_SCORES = [FIRST_SCORE, SECOND_SCORE, null, RIVER_SCORE, MARKET_SCORE, null, FREEZER_SCORE, HILLS_SCORE, GALLEY_SCORE, LAGOON_SCORE];

// The music of a movie in pieces of a second, each with the notes that begin in it; null after the end
export function storyPart(story, index) {
  if (index >= storyLength(story)) return null;
  const score = STORY_SCORES[story].filter(({ at }) => at >= index && at < index + 1).map((part) => ({ ...part, at: part.at - index }));
  return { score, length: 1 };
}

let music = null;

// Plays one of TUNES, "story1" and so on (the movie of that episode, from a time on) or, with null, nothing.
export function setBurgerTune(tune, from = 0) {
  if ((music?.tune ?? null) === tune) return;
  music?.piece.stop();
  const story = Number(/^story(\d+)$/.exec(tune ?? "")?.[1] ?? 0) - 1;
  const part = story >= 0 ? (index) => storyPart(story, index) : (index) => ({ score: barScore(tune, index), length: barLength(tune, index) });
  // It begins at once. The people of a festival are computed meanwhile: those up to the end of the first
  // round are all of them.
  const piece = tune && playPiece(part, { made: Boolean(TUNES[tune]?.made) && ((index) => (index < barsOf(tune) ? part(index) : null)), from, amount: MUSIC_LEVEL * (story >= 0 ? 1.5 : 1), ahead: true });
  music = piece ? { tune, piece } : null;
}
