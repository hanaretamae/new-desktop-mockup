// Music and sounds of Sloppy Burger Laos. The title has the rag of the first game, the other
// melodies are new. They keep to the way music for the
// khaen is made: each stays in one of its five lai (the notes a piece may use), and under the
// melody drones sound on while the breath marks a steady beat. Phin (a lute), lanat (wooden bars),
// khong (gongs), sing (small cymbals) and a hand drum play along, as in the dances of a village.
import { FINALE_AT, starAt } from "./burger.js";
import { STORIES } from "./burger-scenes.js";

const note = (voice, at, key, len, gain, more) => ({ voice, at, key, len, gain, ...more });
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
export const LAI = { title: [7, 9, 0, 2, 4], mekong: [2, 4, 7, 9, 11], market: [9, 0, 2, 4, 7], boss: [2, 5, 7, 9, 0], secret: [0, 2, 5, 7, 9] };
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

// Alone at night, with the river going by
function secretBar(beat, index) {
  const score = bar("secret", beat, index, { low: false });
  score.push(note("noise", 0, 420, beat * 4, 0.018, { to: 620, q: 0.6, pan: index % 2 ? 0.5 : -0.5 }));
  if (index % 4 === 3) score.push(note("khong", beat * 2, 48, beat * 3, 0.07));
  return score;
}

export const LAOS_TUNES = {
  laosTitle: { beat: 0.46, arrange: (beat, index) => bar("title", beat, index, { dance: 2, bright: true }) },
  mekong: { beat: 0.5, arrange: (beat, index) => bar("mekong", beat, index, { dance: 1 }) },
  mekongMenu: { beat: 0.6, arrange: (beat, index) => bar("mekong", beat, index, { lead: "lanat" }) },
  market: { beat: 0.42, arrange: (beat, index) => bar("market", beat, index, { dance: 2 }) },
  marketMenu: { beat: 0.54, arrange: (beat, index) => bar("market", beat, index, { lead: "phin" }) },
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
  episode3: [...pipes(0, [60, 67], 1.7, 0.05), ...[[0.1, 72], [0.6, 74], [0.8, 72], [1.1, 69]].map(([at, key]) => note("khaen", at, key, 0.45, 0.11)), note("khong", 1.1, 48, 1.6, 0.18)],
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
  wrap: [note("noise", 0, 2600, 0.1, 0.16, { to: 1700, q: 1.1, pan: -0.4 }), note("noise", 0.1, 1900, 0.1, 0.18, { to: 2700, q: 1.1, pan: 0.4 }), note("noise", 0.2, 2400, 0.1, 0.16, { to: 1500, q: 1.1 }), ...run("phin", [79, 74, 69], 0.1, 0.16, 0.16), note("phin", 0.32, 62, 0.4, 0.26, { to: 60 }), drum(0.32, 52, 0.34, 0.14)],
  // Paddles all at once, and the water before the bow
  wave: [...splash(0, 0.3, 0.9), ...[0, 0.15, 0.3].map((at) => drum(at, 45, 0.34, 0.14)), note("khaen", 0, 62, 0.6, 0.1, { to: 74 }), ...run("lanat", [62, 67, 69, 74, 79, 81], 0.05, 0.2, 0.12)],
  // Kneaded, and pulled out long
  stick: [note("noise", 0, 420, 0.3, 0.26, { to: 900, q: 3.4 }), note("khaen", 0, 57, 0.4, 0.11, { to: 45 }), drum(0.06, 46, 0.4, 0.24, 56), drum(0.24, 43, 0.4, 0.24, 53), twang(0.3, 60, 48, 0.36, 0.2)],
  quake: [drum(0, 38, 0.5, 0.6, 22), note("khong", 0, 36, 1.4, 0.26), ...[0.09, 0.18, 0.27, 0.36].map((at) => drum(at, 45, 0.22, 0.14)), note("noise", 0, 300, 0.6, 0.24, { to: 90 })],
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
export const LAOS_LEVELS = { episode1: 1.8, episode2: 1.8, episode3: 2, boss: 1.2, firework: 1.6, won1: 0.9, won2: 0.9, won3: 0.85, lost: 1.2, laos: 1.8, papaya: 1.2, jackfruit: 1.1, quake: 1.7 };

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
