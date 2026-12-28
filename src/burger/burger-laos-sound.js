// Music and sounds of Sloppy Burger Laos. The title has the rag of the first game as a festival plays
// it, with the people around it (burger-crowd.js); the other melodies are new. They keep to the way music for the
// khaen is made: each stays in one of its five lai (the notes a piece may use), and under the
// melody drones sound on while the breath marks a steady beat. Phin (a lute), lanat (wooden bars),
// khong (gongs), sing (small cymbals) and a hand drum play along, as in the dances of a village.
import { FINALE_AT, starAt } from "./burger.js";
import { CROWD_SECONDS } from "./burger-crowd.js";
import { STORIES } from "./burger-scenes.js";
import { note } from "../music/compose.js";

const run = (voice, keys, step, len, gain, start = 0) => keys.map((key, index) => note(voice, start + index * step, key, len, gain, { pan: (index % 2 ? 1 : -1) * 0.2 }));
const drum = (at, key, gain, len = 0.2, to = key - 10) => note("drum", at, key, len, gain, { to });
// The open stroke rings, the closed one is held at once.
const ching = (at, gain = 0.07) => note("sing", at, 98, 0.7, gain, { pan: 0.35 });
const chap = (at, gain = 0.08) => note("sing", at, 95, 0.07, gain, { pan: 0.35 });
// Several pipes at once, as the khaen always sounds
const pipes = (at, keys, len, gain) => keys.map((key, index) => note("khaen", at, key, len, gain, { pan: (index - (keys.length - 1) / 2) * 0.3 }));

// ---------- The tunes ----------

// Eight eighths to a bar, 0 is a rest. Each one names its lai.
const SONGS = {
  // The rag of the first game (`RAG` in burger-sound.js), stroke for stroke, in the notes of
  // Sutsanaen, "the father of the lai": G A C D E. Its chords live on in the bass, bar by bar.
  title: { drone: [67, 72], bass: [48, 43], basses: [
    [48, 43], [45, 40], [50, 45], [43, 50], [48, 43], [45, 40], [50, 45], [43, 50],
    [45, 48], [43, 48], [48, 43], [45, 40], [50, 45], [43, 50], [48, 43], [43, 50],
  ], bars: [
    [76, 0, 79, 76, 0, 72, 0, 67], [72, 0, 76, 72, 0, 69, 0, 0], [74, 0, 79, 74, 0, 69, 72, 0], [69, 74, 0, 69, 67, 0, 0, 0],
    [76, 0, 79, 76, 0, 84, 0, 79], [81, 0, 79, 76, 0, 72, 0, 0], [74, 79, 0, 81, 0, 79, 74, 0], [79, 0, 76, 74, 72, 0, 67, 0],
    [79, 0, 81, 79, 0, 72, 0, 69], [76, 0, 79, 76, 0, 72, 0, 67], [76, 0, 79, 0, 84, 0, 79, 0], [81, 0, 79, 76, 72, 0, 76, 0],
    [79, 0, 74, 0, 72, 0, 69, 0], [69, 0, 74, 0, 76, 0, 74, 72], [72, 0, 76, 0, 72, 0, 67, 0], [0, 0, 67, 0, 69, 0, 72, 0],
  ] },
  // Soi: D E G A B, broad as the river
  mekong: { drone: [62, 69], bass: [38, 45], bars: [
    [74, 0, 76, 74, 71, 69, 71, 0], [69, 0, 67, 69, 71, 0, 0, 0], [74, 76, 79, 76, 74, 71, 69, 71], [67, 0, 69, 67, 64, 62, 0, 0],
    [62, 64, 67, 69, 71, 0, 69, 71], [74, 0, 71, 74, 76, 0, 0, 0], [79, 76, 74, 76, 71, 69, 67, 69], [71, 69, 67, 64, 62, 0, 0, 0],
    [81, 0, 83, 81, 79, 76, 79, 0], [76, 74, 76, 79, 81, 0, 0, 0], [83, 81, 79, 76, 79, 76, 74, 71], [74, 0, 71, 69, 67, 0, 0, 0],
    [69, 71, 74, 71, 69, 67, 64, 67], [69, 0, 71, 69, 74, 0, 76, 74], [71, 69, 67, 64, 67, 64, 62, 64], [62, 0, 0, 0, 62, 0, 69, 71],
  ] },
  // Yai: A C D E G, for a night with many people
  market: { drone: [69, 76], bass: [45, 40], bars: [
    [69, 72, 74, 76, 74, 72, 69, 72], [74, 0, 76, 74, 72, 69, 0, 0], [67, 69, 72, 69, 74, 72, 69, 67], [69, 0, 0, 69, 69, 0, 0, 0],
    [76, 79, 81, 79, 76, 74, 76, 0], [79, 0, 76, 74, 72, 74, 0, 0], [76, 74, 72, 69, 72, 69, 67, 64], [69, 0, 72, 69, 69, 0, 0, 0],
    [81, 0, 84, 81, 79, 76, 79, 0], [81, 79, 76, 79, 81, 0, 0, 0], [84, 81, 79, 76, 79, 76, 74, 72], [74, 76, 74, 72, 69, 0, 0, 0],
    [69, 69, 72, 72, 74, 74, 76, 74], [79, 76, 74, 72, 76, 74, 72, 69], [67, 69, 72, 74, 72, 69, 67, 69], [69, 0, 69, 0, 69, 0, 0, 0],
  ] },
  // Sutsanaen again, G A C D E, slow and wide, with leaps from one peak to the next
  hills: { drone: [67, 74], bass: [43, 50], bars: [
    [79, 0, 0, 76, 79, 0, 81, 0], [84, 0, 0, 81, 79, 0, 76, 0], [74, 0, 76, 79, 76, 74, 72, 0], [74, 0, 0, 0, 67, 0, 72, 74],
    [76, 0, 0, 74, 76, 0, 79, 0], [81, 0, 79, 81, 84, 0, 0, 0], [86, 84, 81, 79, 81, 79, 76, 74], [79, 0, 0, 0, 79, 0, 0, 0],
    [88, 0, 86, 84, 86, 0, 84, 81], [84, 0, 81, 79, 81, 0, 0, 0], [79, 81, 84, 81, 79, 76, 74, 76], [72, 0, 74, 72, 69, 67, 0, 0],
    [67, 69, 72, 74, 76, 74, 76, 79], [81, 0, 79, 76, 79, 0, 81, 84], [86, 0, 84, 81, 79, 76, 74, 72], [67, 0, 0, 0, 67, 0, 0, 0],
  ] },
  // Noi too, D F G A C, but in no hurry: long tones that hang in the air, and a turn before each comes down
  lagoon: { drone: [62, 69], bass: [38, 45], bars: [
    [81, 0, 0, 79, 77, 0, 79, 0], [81, 0, 84, 81, 79, 0, 0, 0], [77, 0, 0, 74, 77, 79, 77, 74], [72, 0, 74, 0, 74, 0, 0, 0],
    [69, 72, 74, 0, 77, 0, 74, 77], [79, 0, 0, 77, 79, 81, 0, 0], [84, 0, 81, 79, 77, 79, 77, 74], [72, 74, 77, 0, 74, 0, 0, 0],
    [86, 0, 0, 84, 81, 0, 84, 0], [86, 84, 81, 79, 81, 0, 0, 0], [79, 0, 81, 84, 81, 79, 77, 74], [77, 0, 79, 0, 81, 0, 0, 0],
    [74, 77, 79, 81, 79, 77, 74, 72], [69, 0, 72, 74, 77, 0, 74, 0], [79, 77, 74, 72, 69, 72, 67, 69], [74, 0, 0, 0, 74, 0, 77, 79],
  ] },
  // Noi: D F G A C, for the bosses
  boss: { drone: [62, 69], bass: [38, 36], bars: [
    [74, 0, 74, 77, 0, 74, 72, 74], [69, 0, 72, 74, 72, 69, 67, 0], [65, 67, 69, 72, 69, 67, 65, 67], [69, 0, 0, 67, 65, 62, 0, 0],
    [77, 0, 79, 77, 74, 72, 74, 0], [81, 79, 77, 79, 77, 74, 72, 69], [72, 69, 67, 65, 67, 69, 67, 65], [62, 0, 62, 0, 62, 65, 67, 69],
  ] },
  // Po sai, the oldest: C D F G A, for a khaen alone
  secret: { drone: [60, 67], bass: [36, 43], bars: [
    [72, 0, 0, 74, 72, 0, 69, 67], [69, 0, 0, 0, 67, 65, 67, 0], [65, 67, 69, 72, 69, 0, 67, 65], [62, 0, 60, 62, 65, 0, 0, 0],
    [77, 0, 0, 74, 72, 74, 72, 69], [72, 0, 0, 0, 69, 67, 69, 0], [67, 69, 67, 65, 62, 65, 62, 60], [60, 0, 0, 0, 0, 0, 0, 0],
  ] },
};
export const LAI = { title: [7, 9, 0, 2, 4], mekong: [2, 4, 7, 9, 11], market: [9, 0, 2, 4, 7], hills: [7, 9, 0, 2, 4], lagoon: [2, 5, 7, 9, 0], boss: [2, 5, 7, 9, 0], secret: [0, 2, 5, 7, 9] };
export const LAOS_SONGS = SONGS;

// How long a key lasts: until the next one, but not for ever
const lasts = (bar, step) => {
  let long = 1;
  while (long < 4 && step + long < 8 && !bar[step + long]) long += 1;
  return long;
};

function bar(song, beat, index, { lead = "khaen", low = true, dance = 0, soft = 1, bright = false } = {}) {
  const { drone, bars, basses } = SONGS[song];
  const place = index % bars.length;
  const bass = basses?.[place] ?? SONGS[song].bass;
  const melody = bars[place];
  const at = (eighth) => (eighth * beat) / 2;
  const score = [];
  const second = place % 8 >= 4;
  if (lead === "khaen") {
    // The breath goes in and out on every eighth, and the drones with it.
    for (let step = 0; step < 8; step += 1) score.push(...pipes(at(step), drone, beat * 0.52, (step % 2 ? 0.014 : 0.024) * soft));
  } else for (const step of [0, 4]) score.push(...pipes(at(step), drone, beat * 1.9, 0.011 * soft));
  melody.forEach((key, step) => {
    if (!key) return;
    const len = (lasts(melody, step) * beat) / 2;
    if (lead === "khaen") {
      score.push(note("khaen", at(step), key, len * 0.94, 0.07 * soft, { pan: -0.1 }), note("khaen", at(step), key - 12, len * 0.94, 0.03 * soft, { pan: 0.15 }));
      // The lute doubles the second half of each sentence, wooden bars the first if it is to be bright.
      if (second && dance) score.push(note("phin", at(step), key, beat * 0.7, 0.07 * soft, { pan: 0.4 }));
      else if (bright) score.push(note("lanat", at(step), key, beat * 0.8, 0.09 * soft, { pan: 0.3 }));
    } else {
      score.push(note(lead, at(step), key, beat * 0.9, 0.13 * soft, { pan: -0.15 }));
      if (!(step % 4)) score.push(note(lead, at(step), key - 12, beat * 0.9, 0.07 * soft, { pan: 0.15 }));
    }
  });
  if (low) for (const [step, key] of [[0, bass[0]], [3, bass[1]], [4, bass[0]], [6, bass[1]]]) if (dance || step % 4 === 0) score.push(note("phin", at(step), key, beat * 0.8, 0.13 * soft));
  if (dance) {
    // Lam vong: a deep stroke, two that answer, and round it goes. The cymbals say ching, chap.
    for (const [step, key, gain] of [[0, 41, 0.3], [3, 53, 0.16], [4, 41, 0.24], [6, 53, 0.18], [7, 57, 0.14]]) score.push(drum(at(step), key, gain * soft));
    for (const [step, stroke] of [[0, chap], [2, ching], [4, chap], [6, ching]]) score.push(stroke(at(step), 0.05 * soft));
    if (dance > 1) for (let step = 1; step < 8; step += 2) score.push(note("lanat", at(step), drone[step % 4 === 1 ? 1 : 0] + 12, beat * 0.4, 0.05 * soft, { pan: 0.45 }));
    if (place % 8 === 7) for (let hit = 0; hit < 6; hit += 1) score.push(drum(at(5) + (hit * beat) / 4, 50 + (hit % 3) * 4, (0.12 + hit * 0.02) * soft, 0.14));
  }
  if (place % 4 === 0) score.push(note("khong", 0, bass[0] + 12, beat * 3.6, 0.09 * soft, { pan: -0.4 }));
  return score;
}

// Fast and dark: the drum does not let go.
function bossBar(beat, index) {
  const at = (eighth) => (eighth * beat) / 2;
  const score = bar("boss", beat, index, { dance: 1 }).filter(({ voice }) => voice !== "sing");
  for (const step of [1, 2, 5]) score.push(drum(at(step), 45, 0.15, 0.14));
  for (const step of [0, 4]) score.push(note("khong", at(step), 38, beat * 1.7, 0.12, { pan: 0.3 }));
  for (const step of [0, 3, 6]) score.push(chap(at(step), 0.08));
  return score;
}

// The people of burger-crowd.js. Each shout is there as a whole, and higher keys are shorter.
const crowd = (name, at, gain, { key = 60, ...more } = {}) => ({ voice: `crowd.${name}`, made: true, at, key, len: CROWD_SECONDS[name] / 2 ** ((key - 60) / 12), gain, ...more });
// What they sing: `who` is "leader" or "choir".
const sings = (who, melody, at, gain, from = 0) => melody.flatMap((key, step) => (key ? [{ voice: `crowd.${who}`, made: true, at: at(from + step), key, len: (at(1) - at(0)) * lasts(melody, step) * 0.9, gain, ...(who === "leader" && { pan: -0.1 }) }] : []));

// The day of the boat races, Boun Suang Heua, when the rains are over. `openingBar` tells it once: morning
// on the river, where one sings a line, slowly, and all repeat it, as when a village walks to its festival;
// the crews dip their paddles to a shout; they race and cross the line, and the beat has become faster with
// every bar (`PACES`). Then everybody dances (`danceBar`): the rag, a part in which the singer and the
// people answer each other, and the rag again, sung by all. The dance goes round and round.
export const OPENING_BARS = 8;
export const PACES = [0.46, 0.46, 0.46, 0.45, 0.44, 0.425, 0.41, 0.395]; // a beat in each bar of the opening
export const FESTIVAL_BARS = 32;
const FULL = 1.5;
// What the lute runs through over each bass: notes of the lai
const RIFFS = { 48: [72, 79, 76, 79], 45: [69, 76, 72, 76], 50: [74, 81, 79, 81], 43: [67, 74, 72, 74] };
const riff = (at, root, gain) => Array.from({ length: 16 }, (_, step) => note("phin", at(step / 2), RIFFS[root][[0, 1, 2, 0, 1, 2, 0, 3][step % 8]], 0.13, gain * (step % 8 === 0 || step % 8 === 3 || step % 8 === 6 ? 1.6 : 0.8), { pan: 0.5 }));
// The bass leaps ahead of the beat, three, three and two, so that nobody can stand still.
const leaps = (at, [root, fifth], gain) => [[0, root, 1.2], [1.5, root + 12, 0.7], [3, fifth, 1], [4, root, 1.1], [5.5, root + 12, 0.7], [7, fifth, 1]].map(([step, key, loud]) => note("phin", at(step), key, (at(1) - at(0)) * 1.2, gain * loud));
// Long drums: feet on the beat, hands between
const feet = (at, gain) => [0, 2, 4, 6].map((step) => drum(at(step), 40, gain * (step % 4 ? 0.85 : 1), 0.2, 28));
const HANDS = [[[1.5, 60], [2.5, 55], [3, 62], [4.5, 55], [5.5, 60], [7, 62], [7.5, 57]], [[1, 57], [1.5, 60], [3, 62], [3.5, 62], [5, 57], [5.5, 60], [6.5, 55], [7, 62]]];
const hands = (at, bar, gain) => HANDS[bar % 2].map(([step, key]) => drum(at(step), key, gain * (key > 60 ? 1.25 : 0.8), 0.11, key - 6));
const roll = (at, from, hits, gain) => Array.from({ length: hits }, (_, hit) => drum(at(from + ((8 - from) * hit) / hits), 47 + (hit % 4) * 4, gain * (0.6 + (0.6 * hit) / hits), 0.13));
// A rattle that never rests
const rattle = (at, gain) => Array.from({ length: 16 }, (_, step) => note("noise", at(step / 2), 8200, 0.035, gain * (step % 4 === 2 ? 2.5 : 1), { pan: 0.25 }));
// Three steps up into the melody, so that it does not come from nowhere
const upbeat = (at, gain) => [69, 72, 74].flatMap((key, step) => [["khaen", 0, 0.8], ["lanat", 12, 0.8], ["phin", 0, 1]].map(([voice, up, loud]) => note(voice, at(5 + step), key + up, at(1) * 0.9, gain * loud * (1 + step * 0.2))));
// A paddle goes in, all of them at once.
const stroke = (at, gain) => [note("noise", at, 1700, 0.17, gain, { to: 480, q: 0.8 }), drum(at, 44, gain * 1.1, 0.16, 34)];

const MORNING = [76, 0, 79, 76, 74, 0, 72, 0];
const CLIMB = [67, 69, 72, 74, 76, 79, 81, 84];
function openingBar(beat, bar) {
  const at = (eighth) => (eighth * beat) / 2;
  const { drone, bars, basses } = SONGS.title;
  const score = [];
  // The river, until the drums are louder
  if (bar < 5) score.push(note("noise", 0, 420, beat * 4, 0.02, { to: 640, q: 0.6, pan: bar % 2 ? 0.5 : -0.5 }));

  // Morning: a khaen hums, one sings, and all repeat it. Nothing else but a soft drum and hands.
  if (bar < 5) {
    score.push(...pipes(0, drone, beat * 3.9, 0.009 + bar * 0.001));
    if (bar === 0) {
      score.push(note("khong", 0, 48, beat * 6, 0.1, { pan: -0.4 }));
      MORNING.forEach((key, step) => {
        if (key) score.push(note("khaen", at(step), key, lasts(MORNING, step) * at(1) * 0.96, 0.05, { pan: -0.12 }));
      });
    } else {
      const answer = bar % 2 === 0;
      score.push(...sings(answer ? "choir" : "leader", bars[bar < 3 ? 0 : 1], at, answer ? 0.24 : 0.3));
      score.push(drum(0, 41, 0.05 + bar * 0.02, 0.26, 29), drum(at(4), 41, 0.04 + bar * 0.02, 0.26, 29));
      if (bar === 1) score.push(crowd("party", 0, 0.1));
      if (answer) for (const step of [2, 6]) score.push(crowd("claps", at(step), 0.06 + bar * 0.03));
    }
    // The drums wake up below the last answer.
    if (bar === 4) score.push(...hands(at, bar, 0.06), ...leaps(at, basses[1], 0.06), ...roll(at, 6, 4, 0.12));
  } else for (let step = 0; step < 8; step += 1) score.push(...pipes(at(step), drone, beat * 0.45, step % 2 ? 0.022 : 0.015));

  // The crews: the call and its answer come closer, a shout with every stroke
  if (bar === 5) {
    const line = bars[8].slice(0, 4);
    score.push(...sings("leader", line, at, 0.26), ...sings("choir", line, at, 0.24, 4));
    for (const step of [0, 4]) score.push(...stroke(at(step), 0.18), crowd("hey", at(step), 0.16, { key: 57 }));
    score.push(...feet(at, 0.22), ...hands(at, bar, 0.09), ...leaps(at, basses[8], 0.09), ...riff(at, basses[8][0], 0.024), ...rattle(at, 0.012));
    for (const step of [2, 6]) score.push(crowd("claps", at(step), 0.26));
    score.push(crowd("whoop", at(3), 0.09, { pan: 0.6 }));
  }
  // The race: twice as many strokes, higher and higher, and the banks begin to roar.
  if (bar === 6) {
    for (const step of [0, 2, 4, 5, 6, 7]) score.push(...stroke(at(step), 0.2));
    for (const step of [0, 2, 4, 6]) score.push(crowd("hey", at(step), 0.24, { key: 57 + step }), crowd("claps", at(step), 0.3));
    score.push(...feet(at, 0.28), ...rattle(at, 0.018), ...leaps(at, [43, 50], 0.12), ...roll(at, 0, 16, 0.15));
    for (let step = 0; step < 8; step += 1) for (const [voice, gain, down, pan] of [["lanat", 0.08, 0, -0.3], ["phin", 0.085, 0, 0.4], ["khaen", 0.035, 12, -0.1]]) score.push(note(voice, at(step), CLIMB[step] - down, at(1) * 0.92, gain, { pan }));
    score.push(crowd("cheer", 0, 0.24), crowd("whoop", at(5), 0.12, { key: 62, pan: 0.6 }));
  }
  // Over the line. All shout, and the band plays on beneath them, only softer. The cheer that rises from
  // the shout is still there when the dance begins, and three steps lead up into it.
  if (bar === 7) {
    score.push(drum(0, 38, 0.4, 0.5, 26), note("khong", 0, 43, beat * 3.6, 0.18), ching(0, 0.08), crowd("hiw", at(1), 0.36), crowd("cheer", at(2), 0.32));
    score.push(...feet(at, 0.24), ...hands(at, bar, 0.1), ...leaps(at, [43, 50], 0.09), ...riff(at, 43, 0.022), ...rattle(at, 0.016), ...roll(at, 5, 6, 0.17), ...upbeat(at, 0.06));
    for (const step of [2, 6]) score.push(crowd("claps", at(step), 0.3));
  }
  return score;
}

// Where the melody takes a breath somebody fills it, [eighth, half steps from the middle].
const HEYS = { 1: [[6, 0]], 3: [[4, 0], [6, 1]], 5: [[6, 0]], 9: [[6, 1]], 11: [[6, 1]], 14: [[7, 0]], 15: [[0, 0]] };
const WHOOPS = { 2: [7, -0.6], 5: [7, 0.6], 8: [3, 0.7], 12: [7, -0.7], 14: [5, 0.5] };
// The singer and the people: [who, which bar of the rag]
const ANSWERS = { 16: ["leader", 0], 17: ["leader", 1], 18: ["choir", 0], 19: ["choir", 1], 20: ["leader", 8], 21: ["choir", 8], 22: ["leader", 10] };
function danceBar(beat, index) {
  const at = (eighth) => (eighth * beat) / 2;
  const place = (index - OPENING_BARS) % FESTIVAL_BARS;
  const { drone, bars, basses } = SONGS.title;
  const answering = place >= 16 && place < 24;
  const all = place >= 24; // the rag from the beginning, sung by everybody
  const from = all ? place - 24 : place; // the bar of the rag
  const [who, line] = ANSWERS[place] ?? [];
  const bass = basses[answering ? (line ?? 9) : from];
  const score = [];

  // The breath of the khaen pushes between the steps.
  for (let step = 0; step < 8; step += 1) score.push(...pipes(at(step), drone, beat * 0.42, step % 2 ? 0.021 : 0.011));
  if (!answering) bars[from].forEach((key, step) => {
    if (!key) return;
    const eighths = lasts(bars[from], step);
    const len = eighths * at(1);
    score.push(note("khaen", at(step), key, len * 0.9, 0.075, { pan: -0.12 }), note("khaen", at(step), key - 12, len * 0.9, 0.035, { pan: 0.15 }));
    // Two fingers in turn on the pipe an octave higher, as long as the tone lasts
    if (eighths > 1 && place >= 8) for (let late = 0; late < eighths * 2; late += 1) score.push(note("khaen", at(step + late / 2), key + 12, 0.06, 0.018, { pan: -0.3 }));
    score.push(note("phin", at(step), key, beat * 0.45, 0.09, { pan: 0.35 }), note("lanat", at(step), key, beat * 0.6, 0.06, { pan: -0.35 }), note("lanat", at(step), key + 12, beat * 0.6, 0.06, { pan: -0.5 }));
  });
  score.push(...riff(at, bass[0], answering ? 0.032 : 0.024));
  score.push(...leaps(at, bass, 0.15), ...feet(at, 0.34), ...hands(at, place, 0.13));
  // All pipes of the khaen at once push where the bass leaps, and a big drum carries the bar.
  if (!answering) for (const step of [0, 3, 6]) score.push(...pipes(at(step), [bass[0] + 12, bass[0] + 19, bass[0] + 24], beat * 0.6, 0.022));
  for (const step of [0, 4]) score.push(drum(at(step), 33, answering ? 0.2 : 0.32, 0.42, 24));
  if (place % 8 === 7) score.push(...roll(at, 4, 8, 0.24));
  else if (place % 4 === 3) score.push(...roll(at, 6, 4, 0.2));
  // The cymbals open between the steps, a rattle runs, and everybody claps.
  for (const step of [1, 3, 5, 7]) score.push((step % 4 === 3 ? ching : chap)(at(step), 0.05));
  score.push(...rattle(at, 0.02));
  for (const step of place >= 16 ? [0, 2, 4, 6] : [2, 6]) score.push(crowd("claps", at(step), step % 4 ? 0.42 : 0.28, { key: step % 4 ? 61 : 59 }));
  if (place % 2 === 0) score.push(note("khong", 0, bass[0] + 12, beat * 3.6, 0.12, { pan: -0.4 }));

  // The people
  if (place % 8 === 0) score.push(crowd("party", 0, 0.3));
  // The height of it: nobody can be held back. The cheer of the bar before goes on in this one.
  if (index === OPENING_BARS) score.push(crowd("cheer", 0, 0.3, { key: 61 }), crowd("whoop", at(2), 0.14, { pan: -0.7 }), crowd("whoop", at(5), 0.13, { key: 63, pan: 0.7 }), ching(0, 0.12), drum(0, 36, 0.4, 0.6, 24));
  if (place === 8) score.push(crowd("cheer", 0, 0.3, { key: 61 }));
  if (place === 24) score.push(crowd("cheer", 0, 0.28), crowd("whoop", at(3), 0.13, { key: 62, pan: 0.7 }));
  if (place === 4 || place === 12 || place === 28) score.push(crowd("cheer", at(4), 0.2, { key: 59 }));
  if (!answering) {
    score.push(...sings("choir", bars[from], at, all ? 0.3 : place >= 8 ? 0.2 : 0.14));
    for (const [step, up] of HEYS[from] ?? []) score.push(crowd("hey", at(step), 0.32, { key: 60 + up }));
    if (WHOOPS[from]) score.push(crowd("whoop", at(WHOOPS[from][0]), 0.11, { key: 60 + (from % 3), pan: WHOOPS[from][1] }));
  } else if (who) {
    score.push(...sings(who, bars[line], at, who === "leader" ? 0.32 : 0.28));
    // Khaen and wooden bars stay with the voices, below them.
    bars[line].forEach((key, step) => {
      if (key) score.push(note("khaen", at(step), key - 12, lasts(bars[line], step) * at(1) * 0.9, 0.03, { pan: 0.15 }), note("lanat", at(step), key, beat * 0.6, 0.035, { pan: -0.35 }));
    });
  }
  if (place === 17 || place === 19) score.push(crowd("hey", at(6), 0.32), crowd("hey", at(7), 0.26, { key: 62 }));
  if (place === 21) score.push(crowd("hey", at(4), 0.3));
  // He draws a long call, and the answer is the dance itself.
  if (place === 22) score.push(crowd("call", at(4), 0.26, { key: 62 }));
  if (place === 23) {
    for (const step of [0, 2, 4, 6]) score.push(crowd("hey", at(step), 0.32 + step * 0.015, { key: 60 + step / 3 }));
    score.push(crowd("cheer", at(3), 0.26), crowd("hiw", at(5), 0.32));
  }
  if (place === 31) score.push(crowd("hiw", at(4), 0.34, { key: 61 }));
  if (place === 23 || place === 31) score.push(...upbeat(at, 0.05));
  // The band gives all it has, more than on the way here.
  return score.map((part) => (part.made ? part : { ...part, gain: Math.min(0.5, part.gain * FULL) }));
}
const festivalBar = (beat, index) => (index < OPENING_BARS ? openingBar : danceBar)(beat, index);

// Alone at night, with the river going by
function secretBar(beat, index) {
  const score = bar("secret", beat, index, { low: false });
  score.push(note("noise", 0, 420, beat * 4, 0.018, { to: 620, q: 0.6, pan: index % 2 ? 0.5 : -0.5 }));
  if (index % 4 === 3) score.push(note("khong", beat * 2, 48, beat * 3, 0.07));
  return score;
}

// Drops from a paddle that is held still
const drops = (beat, index) => [0.9, 2.4, 3.6].map((at, drop) => note("lanat", at * beat, [86, 93, 89][(drop + (index % 16)) % 3], 0.5, 0.026, { pan: drop - 1 }));
// Afloat: the khaen carries the song, the lute ripples under it, and the drums only rock.
function lagoonBar(beat, index) {
  const at = (eighth) => (eighth * beat) / 2;
  const score = bar("lagoon", beat, index, { dance: 1, soft: 0.95 });
  const second = index % 16 >= 8;
  [62, 69, 74, 77, 74, 69, 72, 69].forEach((key, step) => score.push(note("phin", at(step), key, beat * 0.6, step % 4 ? 0.035 : 0.055, { pan: 0.5 })));
  if (second) SONGS.lagoon.bars[index % 16].forEach((key, step) => {
    if (key) score.push(note("lanat", at(step), key, beat * 0.8, 0.075, { pan: -0.4 }));
  });
  score.push(...drops(beat, index));
  if (index % 2 === 0) score.push(note("noise", 0, 420, beat * 4, 0.018, { to: 900, q: 0.6, pan: index % 4 ? 0.5 : -0.5 }));
  return score;
}

export const LAOS_TUNES = {
  laosTitle: { beat: 0.375, paces: PACES, opens: OPENING_BARS, bars: FESTIVAL_BARS, made: true, arrange: festivalBar },
  mekong: { beat: 0.5, arrange: (beat, index) => bar("mekong", beat, index, { dance: 1 }) },
  mekongMenu: { beat: 0.6, arrange: (beat, index) => bar("mekong", beat, index, { lead: "lanat" }) },
  market: { beat: 0.42, arrange: (beat, index) => bar("market", beat, index, { dance: 2 }) },
  marketMenu: { beat: 0.54, arrange: (beat, index) => bar("market", beat, index, { lead: "phin" }) },
  hills: { beat: 0.45, arrange: (beat, index) => [...bar("hills", beat, index, { dance: 1, bright: true }), ...(index % 2 ? [] : [note("khong", beat * 2, 55, beat * 3, 0.08, { pan: 0.4 })])] },
  hillsMenu: { beat: 0.58, arrange: (beat, index) => bar("hills", beat, index, { lead: "lanat" }) },
  lagoon: { beat: 0.48, arrange: lagoonBar },
  lagoonMenu: { beat: 0.62, arrange: (beat, index) => [...bar("lagoon", beat, index, { lead: "phin" }), ...drops(beat, index)] },
  laosBoss: { beat: 0.36, arrange: bossBar },
  laosSecret: { beat: 0.66, arrange: secretBar },
};

// ---------- The effects ----------

// Played by the same instruments, in keys that all the lai above share or lie close to (C D E G A)
const crack = (at, gain = 0.22) => [note("lanat", at, 79, 0.1, gain, { pan: -0.3 }), note("lanat", at + 0.04, 72, 0.12, gain * 0.8, { pan: 0.3 }), note("noise", at, 1400, 0.05, gain * 0.8, { q: 1.4 })];
const juice = (at, gain = 0.25) => [note("noise", at, 900, 0.16, gain, { to: 280, q: 2.6 }), drum(at + 0.02, 43, gain, 0.14, 52)];
const splash = (at, gain = 0.2, len = 0.6) => [note("noise", at, 2400, len, gain, { to: 500, q: 0.7 }), note("noise", at + 0.06, 700, len * 0.7, gain * 0.7, { to: 1800, q: 1 })];
const twang = (at, key, to, len, gain) => note("phin", at, key, len, gain, { to, wobble: [15, 180] });

const WIN = [
  ...run("lanat", [67, 69, 72, 74, 76, 79], 0.07, 0.25, 0.14),
  ...[0, 0.14, 0.28].map((at) => drum(at, 50, 0.24, 0.14)),
  ...pipes(0.44, [67, 74, 76, 79], 0.26, 0.07),
  ...pipes(0.72, [69, 76, 81], 0.12, 0.07),
  ...pipes(0.86, [67, 74, 79, 86], 1.4, 0.075),
  drum(0.86, 41, 0.5, 0.7),
  note("khong", 0.86, 55, 2, 0.2),
  ching(0.86, 0.14),
  ...run("phin", [67, 72, 74, 79, 84], 0.06, 0.5, 0.11, 0.9),
];
const starHit = (index) => {
  const at = starAt(index);
  const key = [79, 81, 84][index];
  return [...run("lanat", [key - 12, key - 7], 0.04, 0.2, 0.15, at - 0.08), note("khong", at, key - 12, 1.1, 0.16), note("lanat", at, key, 0.6, 0.2), ching(at, 0.12), drum(at, 48, 0.32, 0.26)];
};
const perfect = [
  ...pipes(FINALE_AT, [62, 67, 74, 79, 86], 2.1, 0.07),
  note("khong", FINALE_AT, 43, 2.6, 0.24),
  note("khong", FINALE_AT, 55, 2.4, 0.16),
  drum(FINALE_AT, 38, 0.5, 0.9),
  ...run("lanat", [79, 81, 84, 86, 88, 91, 88, 86, 84, 86, 88, 91], 0.09, 0.4, 0.12, FINALE_AT + 0.05),
  ...[0, 0.36, 0.72, 1.08].flatMap((late) => [chap(FINALE_AT + late, 0.1), ching(FINALE_AT + late + 0.18, 0.1), drum(FINALE_AT + late, 45, 0.26), drum(FINALE_AT + late + 0.27, 55, 0.18)]),
];

export const LAOS_EFFECTS = {
  // Gong, gong, and the drum rolls up to him
  boss: [note("khong", 0, 38, 1.2, 0.34), note("khong", 0.5, 38, 1.2, 0.34), ...Array.from({ length: 10 }, (_, hit) => drum(1 + hit * 0.06, 45 + (hit % 2) * 4, 0.14 + hit * 0.02, 0.12)), ...pipes(1.62, [50, 57, 62, 65], 1.3, 0.09), note("khong", 1.62, 38, 2, 0.36), ...[0, 0.16, 0.32].map((late, index) => note("toon", 1.9 + late, 57 - index * 2, 0.13, 0.28, { to: 52 - index * 2 }))],
  // A star over the river: only light, no bang
  firework: [...run("phin", [72, 76, 79, 84], 0.06, 0.12, 0.05), ...run("lanat", [91, 88, 96, 93, 98], 0.07, 0.4, 0.1, 0.34), ching(0.34, 0.1), note("noise", 0.34, 6500, 0.8, 0.06, { to: 3800 })],
  press: [drum(0, 55, 0.26, 0.1), note("lanat", 0, 72, 0.2, 0.16), note("lanat", 0.09, 79, 0.3, 0.16), chap(0.09)],
  // The first beats of what is played there
  episode1: [note("khong", 0, 50, 1.6, 0.18), ...pipes(0, [62, 69], 1.2, 0.05), ...[[0, 74], [0.25, 76], [0.5, 79], [0.75, 76], [1, 81]].map(([at, key]) => note("khaen", at, key, 0.26, 0.11)), ...splash(0.9, 0.08)],
  episode2: [note("khong", 0, 57, 1.6, 0.18), ...[[0, 69], [0.14, 72], [0.28, 74], [0.42, 76], [0.7, 81]].flatMap(([at, key]) => [note("phin", at, key, 0.4, 0.16), note("lanat", at, key + 12, 0.2, 0.06)]), ...[0, 0.42, 0.7].map((at) => drum(at, 45, 0.28)), chap(0.42), ching(0.7)],
  episode3: [note("khong", 0, 43, 2, 0.24), ...pipes(0.1, [67, 74], 1.4, 0.05), ...[[0.1, 79], [0.35, 84], [0.6, 81], [0.8, 86], [1.05, 91]].flatMap(([at, key]) => [note("lanat", at, key, 0.4, 0.13), note("khaen", at, key - 12, 0.26, 0.09)]), ching(1.05)],
  episode4: [note("khong", 0, 50, 1.9, 0.2), ...pipes(0, [62, 69], 1.4, 0.045), ...[[0.05, 81], [0.4, 79], [0.55, 77], [0.8, 79], [1, 86]].flatMap(([at, key]) => [note("khaen", at, key, 0.3, 0.1), note("lanat", at, key, 0.4, 0.08)]), ...run("phin", [62, 69, 74, 77, 81], 0.08, 0.4, 0.09, 1), ching(1)],
  // The secret one comes last.
  episode5: [...pipes(0, [60, 67], 1.7, 0.05), ...[[0.1, 72], [0.6, 74], [0.8, 72], [1.1, 69]].map(([at, key]) => note("khaen", at, key, 0.45, 0.11)), note("khong", 1.1, 48, 1.6, 0.18)],
  // Bamboo gives a little
  stretch: [note("phin", 0, 50, 0.1, 0.2, { to: 52 }), note("noise", 0, 520, 0.06, 0.08, { q: 6 })],
  shoot: [twang(0, 43, 55, 0.45, 0.34), drum(0, 50, 0.4), ...run("lanat", [60, 62, 67, 69, 72, 74, 79], 0.035, 0.18, 0.12, 0.04), note("khaen", 0.1, 67, 0.4, 0.08, { to: 79 })],
  splat: [...juice(0, 0.34), drum(0, 45, 0.45, 0.24, 28), note("phin", 0.02, 52, 0.14, 0.16, { to: 47 })],
  bamboo: [note("lanat", 0, 67, 0.12, 0.3), note("lanat", 0.05, 74, 0.1, 0.2, { pan: 0.4 }), note("lanat", 0.1, 62, 0.16, 0.2, { pan: -0.4 }), note("noise", 0, 1100, 0.05, 0.2, { q: 3 })],
  basket: [note("noise", 0, 1900, 0.05, 0.2, { q: 1.4 }), note("noise", 0.04, 1300, 0.06, 0.18, { q: 1.6, pan: 0.3 }), note("noise", 0.09, 2300, 0.05, 0.12, { q: 1.4, pan: -0.3 }), drum(0, 52, 0.26, 0.14)],
  lantern: [note("noise", 0, 3200, 0.12, 0.12, { to: 1500 }), ...run("lanat", [88, 84, 79], 0.05, 0.3, 0.12), ching(0.02, 0.05)],
  // Hollow and round
  kheua: [drum(0, 60, 0.34, 0.12, 48), ...crack(0, 0.18), note("toon", 0.03, 67, 0.2, 0.16, { to: 60 }), ...run("lanat", [76, 72, 67], 0.07, 0.2, 0.14, 0.12)],
  lime: [...juice(0, 0.34), note("khaen", 0, 81, 0.18, 0.1, { to: 76 }), note("khaen", 0.16, 79, 0.24, 0.1, { to: 72 }), note("lanat", 0, 84, 0.2, 0.16, { pan: -0.6 }), note("lanat", 0.08, 81, 0.2, 0.16, { pan: 0.6 })],
  phet: [...crack(0, 0.16), ...run("phin", [72, 74, 76, 79, 81, 84], 0.03, 0.08, 0.14), note("toon", 0.05, 76, 0.24, 0.14, { to: 84 })],
  // Whoever eats it blows: hah, hah, hah
  spicy: [...[0, 0.13, 0.26].map((at, breath) => note("noise", at, 1500 + breath * 350, 0.11, 0.16, { to: 2600, q: 1.2, pan: breath % 2 ? 0.4 : -0.4 })), ...run("phin", [79, 81, 84, 86], 0.05, 0.1, 0.12), chap(0.26)],
  papaya: [...juice(0, 0.4), ...[0, 0.16, 0.32, 0.48].map((at, hit) => drum(at, 50 - hit * 2, 0.36, 0.16)), note("khaen", 0.1, 74, 1.1, 0.12, { to: 62, wobble: [6, 60] }), note("khong", 0.62, 43, 2, 0.32), ...run("lanat", [84, 81, 79, 76, 74, 72, 69, 67], 0.07, 0.2, 0.14, 0.62), ...splash(1.2, 0.16)],
  jackfruit: [drum(0, 36, 0.5, 0.5, 22), ...juice(0.1, 0.4), ...[0.2, 0.36, 0.52, 0.68].map((at, hit) => drum(at, 45 - hit * 3, 0.38, 0.2)), note("toon", 0.2, 57, 1.1, 0.3, { to: 36 }), note("khaen", 0.2, 69, 1.1, 0.1, { to: 57, wobble: [6, 70] }), note("khong", 0.9, 38, 2.2, 0.36), ...run("lanat", [81, 79, 76, 74, 72, 69], 0.08, 0.24, 0.15, 0.9)],
  // Tickles, tickles … a-choo!
  sneeze: [...[0, 0.05, 0.1, 0.15].map((at, grain) => note("noise", at, 4200 + grain * 500, 0.04, 0.09, { q: 2, pan: grain % 2 ? 0.4 : -0.4 })), note("khaen", 0.02, 69, 0.18, 0.08, { to: 79 }), note("noise", 0.22, 2300, 0.26, 0.4, { to: 700, q: 0.8 }), note("toon", 0.22, 74, 0.2, 0.22, { to: 62 }), drum(0.22, 48, 0.4)],
  coil: [twang(0, 48, 72, 0.4, 0.3), twang(0.1, 55, 79, 0.36, 0.16), note("lanat", 0.02, 72, 0.2, 0.14), drum(0, 53, 0.26, 0.12)],
  // The leaf rustles, folds, and is tied
  wrap: [note("noise", 0, 2600, 0.1, 0.16, { to: 1700, q: 1.1, pan: -0.4 }), note("noise", 0.1, 1900, 0.1, 0.18, { to: 2700, q: 1.1, pan: 0.4 }), note("noise", 0.2, 2400, 0.1, 0.16, { to: 1500, q: 1.1 }), note("noise", 0.4, 2100, 0.1, 0.16, { to: 2900, q: 1.1, pan: 0.2 }), ...run("phin", [79, 76, 74, 69], 0.13, 0.18, 0.16, 0.06)],
  tied: [note("phin", 0, 62, 0.4, 0.28, { to: 60 }), drum(0, 52, 0.36, 0.14), note("noise", 0, 2600, 0.06, 0.14, { q: 1.2 })],
  // Paddles all at once, and the water before the bow
  wave: [...splash(0, 0.3, 0.9), ...[0, 0.15, 0.3].map((at) => drum(at, 45, 0.34, 0.14)), note("khaen", 0, 62, 0.6, 0.1, { to: 74 }), ...run("lanat", [62, 67, 69, 74, 79, 81], 0.05, 0.2, 0.12)],
  // Kneaded, and pulled out long
  stick: [note("noise", 0, 420, 0.3, 0.26, { to: 900, q: 3.4 }), note("khaen", 0, 57, 0.4, 0.11, { to: 45 }), drum(0.06, 46, 0.4, 0.24, 56), drum(0.24, 43, 0.4, 0.24, 53), twang(0.3, 60, 48, 0.36, 0.2)],
  // Whirr, whirr, and it holds: the lute slides up and the note stays in the air
  noodle: [...[0, 0.08, 0.16].map((at, turn) => note("noise", at, 1200 + turn * 500, 0.09, 0.14, { to: 2400 + turn * 500, q: 1.4, pan: turn - 1 })), twang(0.2, 55, 74, 0.7, 0.3), note("khaen", 0.22, 62, 0.8, 0.09, { to: 74 }), ...run("lanat", [62, 65, 67, 69, 74], 0.04, 0.2, 0.11, 0.04)],
  letgo: [twang(0, 74, 86, 0.3, 0.24), note("khaen", 0.02, 74, 0.5, 0.09, { to: 86 }), ...run("lanat", [74, 77, 79, 81, 86], 0.05, 0.3, 0.12), ching(0.24, 0.07)],
  // Silk tears softly, and the air goes out.
  balloon: [note("noise", 0, 3000, 0.34, 0.2, { to: 700, q: 1 }), drum(0, 62, 0.34, 0.1, 52), note("toon", 0.05, 76, 0.4, 0.12, { to: 57 }), ...run("lanat", [86, 81, 77], 0.07, 0.2, 0.1, 0.03)],
  // A wheel sings on its line.
  ride: [note("khaen", 0, 69, 0.7, 0.06, { to: 81 }), note("noise", 0, 1500, 0.8, 0.12, { to: 3600, q: 5 }), ...run("phin", [62, 65, 67, 69, 72, 74, 77], 0.08, 0.1, 0.09)],
  // Nobody stays: a low breath, a wail that bends, and hurried feet
  stink: [note("khaen", 0, 50, 0.9, 0.16, { to: 47, wobble: [5, 60] }), note("toon", 0.04, 57, 0.7, 0.24, { to: 45, wobble: [7, 120] }), note("noise", 0, 420, 0.8, 0.26, { to: 1400, q: 1.6 }), ...[0.35, 0.44, 0.53, 0.62, 0.71].map((at, step) => drum(at, 55 + (step % 2) * 4, 0.18, 0.08))],
  durian: [drum(0, 36, 0.5, 0.5, 22), ...crack(0, 0.26), ...juice(0.12, 0.4), ...run("lanat", [81, 79, 77, 74, 72, 69, 67, 62], 0.07, 0.2, 0.15, 0.1), note("toon", 0.15, 60, 1, 0.3, { to: 38 }), note("khaen", 0.2, 69, 1.1, 0.12, { to: 50, wobble: [6, 80] }), note("khong", 0.85, 38, 2.4, 0.36), note("noise", 0.9, 500, 0.9, 0.18, { to: 1500, q: 1.4 })],
  // The hand closes
  press: [drum(0, 40, 0.5, 0.4, 28), note("noise", 0, 700, 0.16, 0.34, { to: 240, q: 1.4 }), twang(0.02, 52, 40, 0.3, 0.2), ...run("lanat", [84, 79, 76, 72, 67], 0.04, 0.16, 0.12, 0.05)],
  quake: [drum(0, 38, 0.5, 0.6, 22), note("khong", 0, 36, 1.4, 0.26), ...[0.09, 0.18, 0.27, 0.36].map((at) => drum(at, 45, 0.22, 0.14)), note("noise", 0, 300, 0.6, 0.24, { to: 90 })],
  gong: [note("khong", 0, 43, 1.8, 0.4), note("khong", 0.01, 55, 1.4, 0.2), drum(0, 40, 0.3, 0.2, 28)],
  bounce: [drum(0, 55, 0.5, 0.26, 43), drum(0.1, 60, 0.22, 0.12, 52), twang(0.03, 50, 67, 0.3, 0.2)],
  snap: [note("phin", 0, 81, 0.1, 0.28, { to: 74 }), twang(0.05, 67, 50, 0.3, 0.16)],
  gone: [note("khaen", 0, 81, 0.5, 0.08, { to: 64 }), ching(0.54, 0.06)],
  // The lid of the pot, and grandmother's tune
  prize: [note("lanat", 0, 60, 0.14, 0.2), ...run("lanat", [67, 72, 74, 79, 84, 86], 0.075, 0.3, 0.15, 0.08), ...pipes(0.54, [60, 67, 72, 79], 0.9, 0.08), note("khong", 0.54, 60, 1.8, 0.2), ching(0.54, 0.12)],
  // Three strokes of the paddles
  paddle: [0, 0.5, 1].flatMap((at, stroke) => [drum(at, 48 + stroke * 2, 0.32, 0.16), ...splash(at + 0.04, 0.16, 0.36), note("phin", at, [50, 55, 57][stroke], 0.3, 0.2), note("khaen", at + 0.25, [69, 72, 74][stroke], 0.22, 0.09)]),
  // A leaf from the left, one from the right, a knot; it simmers, and opens
  parcel: [note("noise", 0.4, 2600, 0.14, 0.16, { to: 1700, q: 1.1, pan: -0.4 }), note("noise", 0.56, 1900, 0.14, 0.18, { to: 2700, q: 1.1, pan: 0.4 }), note("phin", 0.72, 62, 0.3, 0.24, { to: 60 }), drum(0.72, 52, 0.34, 0.14), ...[0, 1, 2, 3, 4, 5].map((bubble) => note("lanat", 0.92 + bubble * 0.09, [60, 67, 62, 69, 64, 72][bubble], 0.1, 0.09)), note("noise", 0.9, 5200, 0.55, 0.04, { to: 3600 }), ...run("lanat", [67, 72, 74, 79, 84], 0.05, 0.3, 0.15, 1.5), ...pipes(1.56, [67, 74, 79], 0.4, 0.07), ching(1.56, 0.1)],
  // The word goes round as in the lam vong.
  laos: [...bar("title", 0.36, 0, { dance: 1 }), ...pipes(1.46, [67, 74, 79], 0.5, 0.05), note("khong", 1.46, 55, 1.2, 0.12)],
  ...Object.fromEntries([1, 2, 3].map((stars) => [`won${stars}`, [...WIN, ...[0, 1, 2].slice(0, stars).flatMap(starHit), ...(stars === 3 ? perfect : [])]])),
  // The bag of the khaen runs out of breath.
  lost: [...[[0, 74], [0.4, 72], [0.8, 69]].flatMap(([at, key]) => [...pipes(at, [62, 69], 0.34, 0.03), note("khaen", at, key, 0.36, 0.11, { to: key - 1 })]), ...pipes(1.2, [62, 67], 1.2, 0.05), note("khaen", 1.2, 67, 1.3, 0.12, { to: 57, wobble: [5, 50] }), drum(2.4, 41, 0.44, 0.4, 24), note("khong", 2.4, 38, 1.6, 0.26)],
};
export const LAOS_LEVELS = { episode1: 1.8, episode2: 1.8, episode3: 1.8, episode4: 1.8, episode5: 2, durian: 1.1, stink: 1.7, boss: 1.2, firework: 1.6, won1: 0.9, won2: 0.9, won3: 0.85, lost: 1.2, laos: 1.8, papaya: 1.2, jackfruit: 1.1, quake: 1.7 };

// ---------- The movies ----------

const tune = (song, bars, beat, from, options) => Array.from({ length: bars }, (_, index) => bar(song, beat, index, options).map((part) => ({ ...part, at: part.at + from + index * beat * 4 }))).flat();
const effect = (name, from, amount = 0.7) => LAOS_EFFECTS[name].map((part) => ({ ...part, at: part.at + from, gain: part.gain * amount }));

const [THIEVES, EMPTY, SLING, UP, DOWN] = STORIES[3];
export const RIVER_SCORE = [
  // Morning on the boat
  ...tune("mekong", 2, 0.52, 0.1, { dance: 1 }),
  note("noise", 0, 420, 4.8, 0.03, { to: 560, q: 0.6 }),
  // A raft comes alongside, on tiptoe
  ...[62, 0, 65, 0, 67, 65, 0, 62].flatMap((key, step) => (key ? [note("phin", THIEVES + 0.2 + step * 0.28, key - 12, 0.2, 0.2), note("lanat", THIEVES + 0.2 + step * 0.28, key + 12, 0.14, 0.07)] : [])),
  note("khaen", THIEVES + 2.5, 74, 0.5, 0.1, { to: 81 }),
  ...Array.from({ length: 9 }, (_, stroke) => drum(THIEVES + 3 + stroke * 0.17, 50 + (stroke % 2) * 5, 0.22, 0.12)),
  ...splash(THIEVES + 3, 0.12, 1.4),
  // Gone. The song stops in the middle.
  ...pipes(EMPTY + 0.2, [62, 69, 74], 0.7, 0.05),
  note("khong", EMPTY + 1, 38, 1.6, 0.3),
  ...[72, 70, 69].map((key, index) => note("khaen", EMPTY + 1.5 + index * 0.36, key, 0.34, 0.1, { to: key - 1 })),
  ...Array.from({ length: 9 }, (_, hit) => drum(EMPTY + 2.8 + hit * 0.14, 45, 0.16 + hit * 0.02, 0.14)),
  // Bamboo, a band, and one who climbs in
  ...[0.3, 0.55, 0.8].flatMap((at) => effect("bamboo", SLING + at, 0.6)),
  twang(SLING + 1.2, 45, 57, 0.4, 0.3),
  note("khaen", SLING + 1.4, 62, 0.8, 0.1, { to: 76 }),
  ...run("phin", [38, 40, 43, 45, 50, 52, 55, 57, 62], 0.2, 0.14, 0.2, SLING + 2.4),
  // Up and away, with the whole band
  twang(UP, 38, 57, 0.6, 0.4),
  ...tune("title", 3, 0.34, UP + 0.06, { dance: 2, soft: 1.1 }),
  note("noise", UP, 500, 3.9, 0.16, { to: 3600 }),
  // Splash!
  ...splash(DOWN, 0.5, 1.4),
  drum(DOWN, 36, 0.5, 0.7, 22),
  note("khong", DOWN, 38, 2, 0.34),
  ...run("lanat", [67, 72, 74, 79, 84, 86], 0.06, 0.3, 0.14, DOWN + 0.7),
  ...pipes(DOWN + 1.5, [62, 69, 74, 79], 1.1, 0.07),
  chap(DOWN + 1.5, 0.14),
];

const [DUSK, CALL, SHOOTS, CLOUDS, BONG] = STORIES[7];
export const HILLS_SCORE = [
  // Work with a song, and the gong calls
  ...tune("hills", 1, 0.62, 0.1, { lead: "lanat", dance: 1 }),
  ...Array.from({ length: 6 }, (_, step) => drum(0.3 + step * 0.42, 57, 0.12, 0.08)),
  note("khong", 3.1, 43, 1.8, 0.4),
  note("khong", 3.1, 55, 1.8, 0.24),
  ...run("lanat", [79, 81, 84, 86, 91], 0.08, 0.3, 0.14, 3.5),
  // On tiptoe down the mountain, and rolling up again
  ...[60, 0, 63, 0, 65, 63, 0, 60].flatMap((key, step) => (key ? [note("phin", DUSK + 0.2 + step * 0.22, key - 12, 0.2, 0.22), note("lanat", DUSK + 0.2 + step * 0.22, key + 12, 0.14, 0.07)] : [])),
  note("khong", DUSK + 1.9, 41, 0.6, 0.18, { to: 38 }),
  ...Array.from({ length: 12 }, (_, hit) => drum(DUSK + 2.7 + hit * 0.16, 41 + (hit % 3) * 3, 0.16 + hit * 0.012, 0.14)),
  ...Array.from({ length: 6 }, (_, turn) => note("khong", DUSK + 2.8 + turn * 0.3, 50 + turn * 2, 0.4, 0.1, { pan: -0.6 + turn * 0.24 })),
  // Nothing calls. And then, from far away
  ...pipes(CALL + 0.1, [67, 74], 0.6, 0.04),
  ...[72, 70, 69].map((key, index) => note("khaen", CALL + 0.9 + index * 0.4, key, 0.36, 0.1, { to: key - 1 })),
  ...[2.4, 3.1, 3.8].map((at) => note("khong", CALL + at, 55, 0.55, 0.14, { pan: 0.7 })),
  ...Array.from({ length: 9 }, (_, hit) => drum(CALL + 2.9 + hit * 0.14, 45, 0.16 + hit * 0.02, 0.14)),
  // Bamboo, a band, a sausage
  ...[0.3, 0.6].flatMap((at) => effect("bamboo", SHOOTS + at, 0.6)),
  twang(SHOOTS + 1, 45, 57, 0.4, 0.3),
  note("khaen", SHOOTS + 1.3, 62, 0.8, 0.1, { to: 76 }),
  ...run("phin", [38, 40, 43, 45, 50, 52, 55, 57, 62], 0.2, 0.14, 0.2, SHOOTS + 2.4),
  // Above the clouds all of them play.
  twang(CLOUDS, 43, 62, 0.6, 0.4),
  ...tune("hills", 2, 0.42, CLOUDS + 0.06, { dance: 2, bright: true, soft: 1.15 }),
  note("noise", CLOUDS, 500, 3.7, 0.14, { to: 3600 }),
  // Bong
  ...[31, 43, 50, 55].map((key, index) => note("khong", BONG + index * 0.02, key, 3, 0.34 - index * 0.05)),
  drum(BONG, 36, 0.5, 0.7, 22),
  ...run("lanat", [91, 88, 86, 84, 81, 79], 0.06, 0.3, 0.12, BONG + 0.3),
  ...[1.5, 1.8, 2.1].map((at, index) => drum(BONG + at, 45 - index * 2, 0.4, 0.3)),
  ...pipes(BONG + 2.3, [55, 62, 67, 74], 0.9, 0.09),
  chap(BONG + 2.3, 0.16),
];

const [GRAB, SILENCE, RIDE, NEAR, STAND] = STORIES[4];
export const MARKET_SCORE = [
  // Everyone dances …
  ...tune("market", 3, 0.44, 0.1, { dance: 2 }),
  // … and the khaen is torn away in the middle of a note.
  note("khaen", GRAB + 0.1, 76, 1.3, 0.1),
  note("khaen", GRAB + 1.4, 76, 0.5, 0.14, { to: 88 }),
  note("toon", GRAB + 1.5, 62, 0.5, 0.26, { to: 74 }),
  ...Array.from({ length: 12 }, (_, step) => drum(GRAB + 2.1 + step * 0.17, step % 2 ? 41 : 38, 0.32, 0.16)),
  // Nothing. A cricket, one cymbal that falls over
  ...[0.4, 0.5, 0.6, 1.5, 1.6, 1.7].map((at) => note("sing", SILENCE + at, 103, 0.04, 0.03, { pan: 0.6 })),
  ching(SILENCE + 1.05, 0.05),
  // Then three wheels: put, put, put
  ...Array.from({ length: 16 }, (_, beat) => drum(SILENCE + 2 + beat * (0.17 - beat * 0.003), 43, 0.1 + beat * 0.012, 0.08, 36)),
  note("toon", SILENCE + 3.2, 72, 0.16, 0.2, { to: 72 }),
  note("toon", SILENCE + 3.42, 72, 0.3, 0.2, { to: 72 }),
  // The chase: phin and drum, no khaen, for that is on ahead
  ...tune("boss", 6, 0.33, RIDE + 0.05, { lead: "phin", dance: 2, soft: 1.15 }),
  ...Array.from({ length: 46 }, (_, beat) => drum(RIDE + beat * 0.17, 38, 0.1, 0.07, 32)),
  note("khaen", RIDE + 1.6, 81, 0.4, 0.07, { to: 74, pan: 0.7 }),
  note("khaen", RIDE + 3.4, 79, 0.4, 0.07, { to: 72, pan: 0.7 }),
  ...effect("stick", NEAR + 2.3, 0.9),
  // Everything piles up, and then they look at each other.
  ...effect("basket", STAND + 0.1, 1),
  ...effect("lantern", STAND + 0.25, 1),
  drum(STAND + 0.1, 38, 0.5, 0.5, 22),
  note("khong", STAND + 0.1, 38, 1.8, 0.3),
  note("khaen", STAND + 1.2, 69, 0.8, 0.12),
  ...[1.9, 2.3, 2.7].map((at, index) => drum(STAND + at, 45 - index * 2, 0.4, 0.3)),
  ...pipes(STAND + 3.1, [57, 64, 69, 76], 0.8, 0.09),
  note("khong", STAND + 3.1, 45, 1.6, 0.3),
  chap(STAND + 3.1, 0.16),
];

const [ROCK, SMELL, CANES, SWINGS, LANDS] = STORIES[9];
export const LAGOON_SCORE = [
  // Noodles by the water, and something large comes down without a sound.
  ...tune("lagoon", 1, 0.62, 0.1, { lead: "phin", dance: 1 }),
  note("noise", 0, 420, 4.8, 0.03, { to: 700, q: 0.6 }),
  note("khaen", 1, 86, 1.4, 0.05, { to: 74, pan: 0.5 }),
  ...[62, 0, 65, 67].flatMap((key, step) => (key ? [note("lanat", 2.1 + step * 0.2, key + 12, 0.14, 0.09)] : [])),
  ...run("phin", [62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86], 0.13, 0.2, 0.13, 3),
  note("khaen", 3, 62, 1.6, 0.1, { to: 86 }),
  // The king of the rock. A lid is lifted; everybody else has something urgent to do.
  note("khong", ROCK + 0.1, 38, 2, 0.32),
  ...tune("boss", 1, 0.46, ROCK + 0.15, { lead: "phin", soft: 0.8 }),
  ...effect("prize", ROCK + 2.15, 0.5),
  ...effect("stink", ROCK + 2.7, 0.9),
  ...Array.from({ length: 11 }, (_, step) => drum(ROCK + 2.9 + step * 0.13, step % 2 ? 57 : 53, 0.2, 0.08)),
  // Empty bowls, a smell, and an idea that whirls
  ...[72, 70, 69].map((key, index) => note("khaen", SMELL + 0.15 + index * 0.3, key, 0.28, 0.1, { to: key - 1 })),
  ...effect("stink", SMELL + 1.15, 0.8),
  ...[2.4, 2.64, 2.88, 3.12, 3.36, 3.6, 3.84, 4.08].map((at, turn) => note("noise", SMELL + at, 900 + turn * 160, 0.2, 0.13, { to: 2000 + turn * 220, q: 1.3, pan: turn % 2 ? 0.5 : -0.5 })),
  ...run("lanat", [62, 65, 67, 69, 74], 0.1, 0.3, 0.13, SMELL + 2.6),
  ...Array.from({ length: 9 }, (_, hit) => drum(SMELL + 3.1 + hit * 0.14, 45, 0.16 + hit * 0.02, 0.14)),
  // Bamboo, a band
  ...[0.3, 0.6].flatMap((at) => effect("bamboo", CANES + at, 0.6)),
  twang(CANES + 1, 45, 57, 0.4, 0.3),
  note("khaen", CANES + 1.3, 62, 0.8, 0.1, { to: 76 }),
  ...run("phin", [38, 41, 43, 45, 48, 50, 53, 55, 57, 60, 62], 0.2, 0.14, 0.2, CANES + 2.3),
  // From cloud to cloud, with everyone playing
  twang(SWINGS, 43, 62, 0.6, 0.4),
  ...tune("lagoon", 2, 0.45, SWINGS + 0.05, { dance: 2, bright: true, soft: 1.15 }),
  ...effect("letgo", SWINGS + 1.85, 0.8),
  note("noise", SWINGS, 500, 3.6, 0.13, { to: 3400 }),
  // Down in the middle of them
  ...effect("letgo", LANDS, 0.8),
  drum(LANDS + 0.6, 36, 0.5, 0.7, 22),
  ...juice(LANDS + 0.62, 0.4),
  note("khong", LANDS + 0.6, 38, 2, 0.34),
  ...run("lanat", [86, 84, 81, 79, 77, 74], 0.06, 0.3, 0.12, LANDS + 0.75),
  ...[1.6, 1.9, 2.2].map((at, index) => drum(LANDS + at, 45 - index * 2, 0.4, 0.3)),
  ...pipes(LANDS + 2.4, [50, 62, 69, 74], 0.9, 0.09),
  chap(LANDS + 2.4, 0.16),
];
