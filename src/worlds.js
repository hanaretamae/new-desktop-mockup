// Kimi K3.1 Pro's Six Worlds, composed anew around six hand-picked instrument
// families. No melodic voice is shared between tracks. Scores are deterministic
// and split into four-bar parts for seeking. Events: [beat, key, beats, gain].

export const WORLDS_PLAYLIST = "Six Worlds OST";

const note = (voice, at, key, len, gain, more = {}) => ({ voice, at, key, len, gain, ...more });
const shift = (score, at) => score.map((part) => ({ ...part, at: part.at + at }));
const transpose = (events, semitones) => events.map(([at, key, len, level]) => [at, key + semitones, len, level]);
const line = (voice, events, beat, gain, more = {}) => events.map(([at, key, len = 1, level = 1]) => note(voice, at * beat, key, len * beat, gain * level, more));
const chord = (voice, at, keys, len, gain, width = 0.8, more = {}) => keys.map((key, index) => note(voice, at, key, len, gain, {
  ...more,
  pan: keys.length === 1 ? 0 : (index / (keys.length - 1) - 0.5) * width,
}));
const snare = (at, gain = 0.09) => [note("noise", at, 1900, 0.14, gain), note("noise", at, 5700, 0.08, gain * 0.5)];
const hat = (at, gain = 0.025, pan = 0.35) => note("noise", at, 8800, 0.04, gain, { pan });

function composition({ bpm, beats = 4, bars, tail = 5, amount = 0.75, bar }) {
  const beat = 60 / bpm;
  const barLength = beat * beats;
  const cache = new Map();
  return {
    amount,
    duration: Math.ceil(bars * barLength + tail),
    part(index) {
      const first = index * 4;
      if (!Number.isInteger(index) || index < 0 || first >= bars) return null;
      if (!cache.has(index)) {
        const count = Math.min(4, bars - first);
        const score = [];
        for (let place = 0; place < count; place += 1) score.push(...shift(bar(first + place, beat, barLength), place * barLength));
        cache.set(index, { score, length: count * barLength + (first + count === bars ? tail : 0) });
      }
      return cache.get(index);
    },
  };
}

// ---------- 1. Skywhale Migration ----------
// A 6/8 sky voyage. Flute sings above strings; horns carry the great creatures.
const SKY_CHORDS = {
  D: { root: 38, tones: [57, 62, 66] }, Bm: { root: 35, tones: [59, 62, 66] },
  G: { root: 43, tones: [55, 59, 62] }, A: { root: 45, tones: [57, 61, 64] },
  Em: { root: 40, tones: [55, 59, 64] },
};
const SKY_A_HARMONY = ["D", "Bm", "G", "A", "D", "Bm", "G", "A"];
const SKY_B_HARMONY = ["G", "Em", "Bm", "A", "G", "D", "A", "A"];
const SKY_A = [
  [[0, 74, 2], [2, 78, 1], [3, 81, 3]],
  [[0, 79, 1.5], [1.5, 78, 0.5], [2, 74, 2], [4, 71, 2]],
  [[0, 71, 2], [2, 74, 1], [3, 79, 3]],
  [[0, 80, 1], [1, 81, 1], [2, 80, 1], [3, 76, 3]],
  [[0, 78, 1], [1, 81, 1], [2, 85, 2], [4, 83, 2]],
  [[0, 81, 2], [2, 78, 1], [3, 74, 3]],
  [[0, 79, 1.5], [1.5, 81, 0.5], [2, 83, 2], [4, 86, 2]],
  [[0, 85, 2], [2, 83, 1], [3, 80, 3]],
];
const SKY_B = [
  [[0, 74, 3], [3, 79, 3]],
  [[0, 76, 2], [2, 79, 1], [3, 83, 3]],
  [[0, 81, 1.5], [1.5, 78, 0.5], [2, 76, 2], [4, 74, 2]],
  [[0, 73, 2], [2, 76, 1], [3, 80, 3]],
  [[0, 79, 3], [3, 83, 3]],
  [[0, 81, 2], [2, 78, 1], [3, 74, 3]],
  [[0, 76, 1], [1, 80, 1], [2, 83, 2], [4, 85, 2]],
  [[0, 81, 3], [3, 80, 3]],
];
const skyDrum = (at, key, gain, len = 0.5) => note("skyDrum", at, key, len, gain, { to: key - 14 });

function skyBar(index, beat, barLength) {
  if (index === 47) return [
    ...chord("skyStrings", 0, [50, 57, 62, 66, 69], barLength + 3, 0.03),
    ...chord("skyHorn", 0, [62, 66, 69, 74], beat * 5.8, 0.05),
    ...line("skyFlute", [[0, 78, 2], [2, 81, 2], [4, 86, 2]], beat, 0.045, { space: 1.3 }),
    skyDrum(0, 38, 0.2, 1),
  ];
  const second = index >= 24 && index < 40;
  const intro = index < 8;
  const { root, tones } = SKY_CHORDS[(second ? SKY_B_HARMONY : SKY_A_HARMONY)[index % 8]];
  const melody = index < 4 ? [] : second ? SKY_B[(index - 24) % 8] : SKY_A[index % 8];
  const score = [
    ...chord("skyStrings", 0, tones, barLength * 1.06, intro ? 0.018 : 0.026),
    note("skyStrings", 0, root, beat * 2.8, 0.045),
    note("skyStrings", beat * 3, root + 7, beat * 2.7, 0.035),
  ];
  const arp = [0, 1, 2, 1, 0, 2, 0, 1, 2, 1, 2, 1];
  for (let step = 0; step < 12; step += 1) score.push(note("skyStrings", step * beat * 0.5, tones[arp[step]] + 12, beat * 0.65, intro ? 0.016 : 0.022, { pan: step < 6 ? -0.35 : 0.35 }));
  if (index >= 8) {
    score.push(skyDrum(0, root, 0.18), skyDrum(beat * 3, root + 5, 0.12));
    if (index % 4 === 3) for (const at of [4, 4.5, 5, 5.5]) score.push(skyDrum(at * beat, 45 - (at - 4) * 4, 0.07, 0.25));
  }
  const voice = index >= 16 && index < 40 ? "skyHorn" : "skyFlute";
  score.push(...line(voice, melody, beat, intro ? 0.035 : 0.052, { pan: 0.15, space: 1.2 }));
  if (index >= 16) score.push(...line(voice === "skyHorn" ? "skyFlute" : "skyHorn", transpose(melody, -12), beat, 0.026, { pan: -0.25 }));
  return score;
}

// ---------- 2. Neon Alibi ----------
// Nocturnal D-minor trip-hop: upright bass, electric keys and a muted witness.
const ALIBI_CHORDS = [
  { root: 38, tones: [57, 62, 65] }, // Dm
  { root: 43, tones: [58, 62, 67] }, // Gm
  { root: 36, tones: [58, 60, 64] }, // C7
  { root: 41, tones: [57, 60, 65] }, // F
  { root: 46, tones: [58, 62, 65] }, // Bb
  { root: 45, tones: [58, 61, 64] }, // A7
];
const ALIBI_HARMONY = [0, 1, 2, 3, 4, 1, 5, 5];
const ALIBI_A = [
  [[0.5, 74, 0.5], [1.5, 77, 0.5], [2.5, 81, 1]],
  [[0, 79, 1], [1.5, 77, 0.5], [2.5, 74, 1]],
  [[0.5, 76, 0.5], [1.5, 79, 0.5], [2.5, 82, 1]],
  [[0, 81, 1], [1, 77, 1], [2.5, 73, 1]],
  [[0, 77, 0.5], [0.5, 81, 0.5], [1, 84, 1], [2.5, 82, 1]],
  [[0, 79, 1], [1.5, 76, 0.5], [2.5, 74, 1]],
  [[0, 73, 1], [1, 76, 1], [2.5, 80, 1]],
  [[0, 79, 1], [1, 76, 1], [2.5, 73, 1]],
];
const ALIBI_B = [
  [[0, 81, 0.5], [1, 85, 0.5], [2, 84, 1], [3, 81, 1]],
  [[0, 82, 0.5], [1.5, 79, 0.5], [2.5, 77, 1]],
  [[0.5, 82, 0.5], [1.5, 85, 0.5], [2.5, 88, 1]],
  [[0, 84, 1], [1, 81, 1], [2.5, 77, 1]],
  [[0, 82, 0.5], [1, 86, 0.5], [2, 89, 1], [3, 86, 1]],
  [[0, 85, 1], [1.5, 82, 0.5], [2.5, 79, 1]],
  [[0, 80, 0.5], [1, 83, 0.5], [2, 85, 1], [3, 82, 1]],
  [[0, 79, 1], [1.5, 76, 0.5], [2.5, 73, 1]],
];
const alibiDrum = (at, gain = 0.2) => note("alibiDrum", at, 48, 0.3, gain, { to: 27 });

function alibiBar(index, beat, barLength) {
  if (index === 55) return [
    ...chord("alibiKeys", 0, [50, 57, 62, 65, 69], barLength + 2, 0.04),
    note("alibiBass", 0, 38, beat * 3.8, 0.09),
    ...line("alibiLead", [[0, 77, 2], [2, 74, 2]], beat, 0.04, { space: 1.2 }),
    alibiDrum(0, 0.15),
  ];
  const { root, tones } = ALIBI_CHORDS[ALIBI_HARMONY[index % 8]];
  const second = index >= 24 && index < 48;
  const breakdown = index >= 40 && index < 48;
  const melody = index < 4 ? [] : second ? ALIBI_B[(index - 24) % 8] : ALIBI_A[index % 8];
  const score = [...chord("alibiKeys", 0, tones, barLength * 0.95, breakdown ? 0.022 : 0.014)];
  for (const [at, key] of [[0, root], [1.5, root + 7], [2.5, root + 3], [3.5, root + 5]]) score.push(note("alibiBass", at * beat, key, beat * 0.65, breakdown ? 0.05 : 0.085));
  for (const at of [0.75, 2.75]) score.push(...chord("alibiKeys", at * beat, tones, beat * 0.6, 0.035));
  if (index >= 8 && !breakdown) {
    score.push(alibiDrum(0), alibiDrum(beat * 2.5, 0.15));
    for (const at of [1, 3]) score.push(...snare(at * beat, 0.075));
    for (let step = 0; step < 8; step += 1) score.push(hat((step + (step % 2 ? 0.18 : 0)) * beat * 0.5, step % 2 ? 0.016 : 0.024));
  } else if (breakdown) {
    score.push(alibiDrum(0, 0.1), ...snare(beat * 3, 0.035));
  }
  if (index >= 4) {
    score.push(...line("alibiLead", melody, beat, breakdown ? 0.035 : 0.055, { pan: 0.15, space: 1.15 }));
    if (index >= 16 && !breakdown) score.push(...line("alibiKeys", transpose(melody, -12), beat, 0.022, { pan: -0.25 }));
  }
  return score;
}

// ---------- 3. The Orrery Waltz ----------
// G-minor chamber machinery: plucked gears, a glass box and orbiting chimes.
const ORRERY_CHORDS = [
  { root: 43, tones: [58, 62, 67] }, // Gm
  { root: 39, tones: [58, 63, 67] }, // Eb
  { root: 46, tones: [58, 62, 65] }, // Bb
  { root: 38, tones: [57, 60, 66] }, // D7
  { root: 36, tones: [58, 60, 63] }, // Cm
  { root: 41, tones: [57, 60, 65] }, // F
];
const ORRERY_HARMONY = [0, 0, 1, 3, 0, 4, 1, 3, 2, 4, 3, 3];
const ORRERY_A = [
  [[0, 79, 1], [1, 82, 1], [2, 86, 1]], [[0, 84, 1], [1, 82, 1], [2, 79, 1]],
  [[0, 82, 1], [1, 79, 1], [2, 75, 1]], [[0, 78, 1], [1, 81, 1], [2, 84, 1]],
  [[0, 86, 1.5], [1.5, 84, 0.5], [2, 82, 1]], [[0, 84, 1], [1, 79, 1], [2, 76, 1]],
  [[0, 79, 1], [1, 82, 1], [2, 87, 1]], [[0, 85, 1], [1, 84, 1], [2, 81, 1]],
  [[0, 82, 1], [1, 86, 1], [2, 89, 1]], [[0, 88, 1], [1, 84, 1], [2, 80, 1]],
  [[0, 81, 0.5], [0.5, 84, 0.5], [1, 87, 1], [2, 90, 1]], [[0, 89, 1], [1, 87, 1], [2, 85, 1]],
];
const ORRERY_B = [
  [[0, 79, 0.5], [0.5, 80, 0.5], [1, 81, 1], [2, 82, 1]], [[0, 83, 1], [1, 82, 1], [2, 80, 1]],
  [[0, 79, 0.5], [0.5, 82, 0.5], [1, 85, 1], [2, 84, 1]], [[0, 81, 1], [1, 80, 1], [2, 78, 1]],
  [[0, 82, 0.5], [0.5, 86, 0.5], [1, 85, 1], [2, 82, 1]], [[0, 80, 1], [1, 82, 1], [2, 79, 1]],
  [[0, 79, 0.5], [0.5, 78, 0.5], [1, 77, 1], [2, 74, 1]], [[0, 76, 1], [1, 75, 1], [2, 76, 1]],
  [[0, 82, 0.5], [0.5, 86, 0.5], [1, 89, 1], [2, 86, 1]], [[0, 84, 1], [1, 83, 1], [2, 80, 1]],
  [[0, 81, 0.5], [0.5, 85, 0.5], [1, 88, 1], [2, 87, 1]], [[0, 85, 1], [1, 84, 1], [2, 81, 1]],
];

function orreryBar(index, beat, barLength) {
  if (index === 71) return [
    ...chord("orreryPluck", 0, [43, 50, 58, 62], beat * 2.8, 0.045),
    ...chord("orreryBox", 0, [67, 70, 74, 79], barLength + 2, 0.04),
    ...line("orreryChime", [[0, 82, 1], [1, 86, 1], [2, 91, 1]], beat, 0.035, { space: 1.3 }),
  ];
  const harmony = index >= 68 ? [2, 4, 3, 0][index - 68] : ORRERY_HARMONY[index % 12];
  const { root, tones } = ORRERY_CHORDS[harmony];
  const middle = index >= 30 && index < 48;
  const melody = index < 6 ? ORRERY_A[index] : middle ? ORRERY_B[(index - 30) % 12] : ORRERY_A[(index - 6) % 12];
  const score = [note("orreryPluck", 0, root, beat * 0.85, index < 6 ? 0.04 : 0.065)];
  for (const at of [1, 2]) score.push(...chord("orreryPluck", at * beat, tones, beat * 0.5, 0.028));
  const arp = [0, 2, 1, 0, 1, 2];
  for (let step = 0; step < 6; step += 1) score.push(note("orreryChime", step * beat * 0.5, tones[arp[step]] + 24, beat * 0.45, 0.016, { pan: step % 2 ? 0.5 : -0.5 }));
  for (let at = 0; at < 3; at += 1) {
    score.push(note("orreryBox", at * beat, at === 0 ? 96 : 91, 0.04, 0.017, { pan: -0.45 }));
    if (index >= 6 && !middle) score.push(note("noise", at * beat, 6300, 0.025, 0.01, { pan: 0.45 }));
  }
  score.push(...line("orreryBox", melody, beat, middle ? 0.05 : 0.06, { pan: 0.2 }));
  score.push(...line("orreryChime", transpose(melody, 12), beat, 0.017, { pan: -0.35 }));
  if (index >= 48) score.push(...line("orreryPluck", transpose(melody, -12), beat, 0.022, { pan: -0.2 }));
  return score;
}

// ---------- 4. Crown of Ash ----------
// A 5/4 siege in E minor: sawing strings, low horns, choir and war drums.
const ASH_CHORDS = [
  { root: 40, tones: [55, 59, 64] }, // Em
  { root: 36, tones: [55, 60, 64] }, // C
  { root: 45, tones: [57, 60, 64] }, // Am
  { root: 47, tones: [54, 57, 63] }, // B
  { root: 38, tones: [57, 62, 66] }, // D
  { root: 43, tones: [55, 59, 62] }, // G
];
const ASH_HARMONY = [0, 1, 2, 3, 0, 4, 1, 3];
const ASH_A = [
  [[0, 64, 1], [1, 67, 1], [2, 71, 1], [3, 76, 2]],
  [[0, 76, 1.5], [1.5, 74, 0.5], [2, 72, 1], [3, 67, 2]],
  [[0, 69, 1], [1, 72, 1], [2, 76, 1.5], [3.5, 74, 1.5]],
  [[0, 75, 1], [1, 74, 1], [2, 71, 1], [3, 66, 2]],
  [[0, 76, 0.5], [0.5, 79, 0.5], [1, 83, 1], [2, 84, 1], [3, 83, 2]],
  [[0, 81, 1.5], [1.5, 79, 0.5], [2, 76, 1], [3, 74, 2]],
  [[0, 72, 1], [1, 76, 1], [2, 79, 1], [3, 84, 2]],
  [[0, 83, 0.5], [0.5, 81, 0.5], [1, 79, 1], [2, 75, 1], [3, 74, 2]],
];
const ASH_B = [
  [[0, 71, 1], [1, 76, 1], [2, 79, 1], [3, 83, 2]],
  [[0, 84, 1.5], [1.5, 83, 0.5], [2, 79, 1], [3, 76, 2]],
  [[0, 81, 1], [1, 84, 1], [2, 88, 1.5], [3.5, 86, 1.5]],
  [[0, 87, 1], [1, 86, 1], [2, 83, 1], [3, 78, 2]],
  [[0, 88, 0.5], [0.5, 91, 0.5], [1, 95, 1], [2, 96, 1], [3, 95, 2]],
  [[0, 93, 1.5], [1.5, 91, 0.5], [2, 88, 1], [3, 86, 2]],
  [[0, 84, 1], [1, 88, 1], [2, 91, 1], [3, 96, 2]],
  [[0, 95, 0.5], [0.5, 93, 0.5], [1, 91, 1], [2, 87, 1], [3, 86, 2]],
];
const ashDrum = (at, key, gain, len = 0.4) => note("ashDrum", at, key, len, gain, { to: key - 14 });

function ashBar(index, beat, barLength) {
  if (index === 63) return [
    ...chord("ashStrings", 0, [40, 47, 52, 55, 59], barLength + 2.5, 0.04),
    ...chord("ashBrass", 0, [52, 59, 64, 67, 76], beat * 4.8, 0.06),
    ...chord("ashChoir", 0, [64, 67, 71, 76], barLength + 1.5, 0.035),
    ashDrum(0, 40, 0.28, 0.8),
    note("noise", 0, 5200, barLength + 1, 0.09),
  ];
  const { root, tones } = ASH_CHORDS[ASH_HARMONY[index % 8]];
  const lament = index >= 40 && index < 48;
  const second = index >= 24 && index < 40;
  const finale = index >= 48;
  const melody = index < 4 ? [] : second ? ASH_B[(index - 24) % 8] : ASH_A[(index - 4) % 8];
  const score = [
    ...chord("ashStrings", 0, tones, barLength * 1.04, lament ? 0.018 : 0.025),
    note("ashStrings", 0, root - 12, beat * 2.6, lament ? 0.04 : 0.08),
    note("ashStrings", beat * 3, root, beat * 1.7, lament ? 0.035 : 0.06),
  ];
  if (index >= 8 || finale) score.push(...chord("ashChoir", 0, tones.map((key) => key + 12), barLength * 0.96, lament || finale ? 0.026 : 0.012));
  const arp = [0, 1, 2, 1, 0, 2, 1, 2, 0, 1];
  for (let step = 0; step < 10; step += 1) {
    if (lament && step % 2) continue;
    score.push(note("ashStrings", step * beat * 0.5, tones[arp[step]] + 12, beat * 0.4, lament ? 0.018 : 0.028, { pan: step % 2 ? 0.4 : -0.4 }));
  }
  if (!lament && index >= 4) {
    score.push(ashDrum(0, root, finale ? 0.25 : 0.21), ashDrum(beat * 3, root + 5, 0.18));
    for (const at of [2, 4]) score.push(...snare(at * beat, 0.085));
    for (const at of [0, 3]) score.push(...chord("ashBrass", at * beat, tones.map((key) => key - 12), beat * 0.45, 0.034));
    if (index % 4 === 3) for (let hit = 0; hit < 5; hit += 1) score.push(ashDrum(beat * (3 + hit * 0.4), 48 - hit * 2, 0.08 + hit * 0.012, 0.2));
  }
  if (index >= 4) {
    score.push(...line("ashBrass", melody, beat, lament ? 0.032 : 0.06, { pan: -0.15, space: 1.2 }));
    if (!lament) score.push(...line("ashBrass", transpose(melody, -12), beat, 0.034, { pan: 0.2 }));
    if (finale) score.push(...line("ashChoir", melody, beat, 0.016, { space: 1.25 }));
  }
  return score;
}

// ---------- 5. Paper Boats ----------
// Rainy-day A-major acoustic music: felt piano, a soft pad and distant bells.
const BOATS_CHORDS = {
  A: { root: 45, tones: [57, 61, 64] }, Fsm: { root: 42, tones: [57, 61, 66] },
  D: { root: 38, tones: [57, 62, 66] }, E: { root: 40, tones: [56, 59, 64] },
  Bm: { root: 35, tones: [59, 62, 66] }, Csm: { root: 37, tones: [52, 56, 61] },
};
const BOATS_A_HARMONY = ["A", "Fsm", "D", "E", "A", "D", "Bm", "E"];
const BOATS_B_HARMONY = ["Fsm", "Bm", "D", "A", "Csm", "Bm", "D", "E"];
const BOATS_A = [
  [[0, 76, 1], [1, 81, 1], [2, 85, 2]], [[0, 83, 1], [1, 81, 1], [2, 78, 2]],
  [[0, 74, 1], [1, 78, 1], [2, 81, 2]], [[0, 80, 1], [1, 83, 1], [2, 80, 2]],
  [[0, 81, 1.5], [1.5, 85, 0.5], [2, 88, 2]], [[0, 86, 1], [1, 83, 1], [2, 81, 2]],
  [[0, 78, 1], [1, 81, 1], [2, 83, 2]], [[0, 80, 1], [1, 83, 1], [2, 85, 2]],
];
const BOATS_B = [
  [[0, 78, 2], [2, 81, 2]], [[0, 83, 1], [1, 86, 1], [2, 83, 2]],
  [[0, 81, 1], [1, 78, 1], [2, 74, 2]], [[0, 76, 1], [1, 81, 1], [2, 85, 2]],
  [[0, 85, 1], [1, 88, 1], [2, 85, 2]], [[0, 83, 1], [1, 86, 1], [2, 83, 2]],
  [[0, 81, 1], [1, 78, 1], [2, 74, 2]], [[0, 76, 1], [1, 80, 1], [2, 83, 2]],
];

function boatsBar(index, beat, barLength) {
  if (index === 39) return [
    ...chord("boatsPad", 0, [45, 52, 57, 61, 64], barLength + 3, 0.028),
    ...chord("boatsPiano", 0, [57, 61, 64, 69], barLength + 1, 0.045),
    ...line("boatsBell", [[0, 76, 2], [2, 81, 2]], beat, 0.035, { space: 1.4 }),
    note("breath", 0, 500, barLength + 2, 0.018, { to: 1200, q: 0.5, space: 1.4 }),
  ];
  const second = index >= 16 && index < 32;
  const { root, tones } = BOATS_CHORDS[(second ? BOATS_B_HARMONY : BOATS_A_HARMONY)[index % 8]];
  const melody = second ? BOATS_B[(index - 16) % 8] : BOATS_A[index % 8];
  const score = [];
  if (index >= 4) score.push(...chord("boatsPad", 0, tones, barLength * 1.08, second ? 0.016 : 0.012));
  if (index >= 8) {
    score.push(note("boatsPiano", 0, root, beat * 1.8, 0.04, { pan: -0.2, space: 1.2 }));
    score.push(note("boatsPiano", beat * 2, root + 7, beat * 1.7, 0.03, { pan: -0.15, space: 1.2 }));
  }
  const arp = [0, 1, 2, 1, 0, 2, 1, 2];
  for (let step = 0; step < 8; step += 1) score.push(note("boatsPiano", step * beat * 0.5, tones[arp[step]], beat * 0.75, 0.032, { pan: step % 2 ? 0.25 : -0.35, space: 1.15 }));
  if (index % 4 === 0) score.push(note("breath", 0, 380, barLength * 3, 0.016, { to: 1350, q: 0.45, pan: index % 8 ? 0.35 : -0.35, space: 1.5 }));
  score.push(...line("boatsPiano", melody, beat, 0.052, { pan: 0.1, space: 1.25 }));
  if (index >= 8) score.push(...line("boatsBell", transpose(melody, 12), beat, 0.012, { pan: 0.45, space: 1.35 }));
  if (index >= 32) score.push(...line("boatsPiano", transpose(melody, -12), beat, 0.02, { pan: -0.25 }));
  return score;
}

// ---------- 6. Aurora Overdrive ----------
// B-minor aerodynamic synthwave. The last eight bars accelerate into C# minor.
const AURORA_CHORDS = [
  { root: 35, tones: [59, 62, 66] }, // Bm
  { root: 43, tones: [55, 59, 62] }, // G
  { root: 38, tones: [57, 62, 66] }, // D
  { root: 45, tones: [57, 61, 64] }, // A
  { root: 40, tones: [55, 59, 64] }, // Em
  { root: 42, tones: [57, 61, 66] }, // F#
];
const AURORA_HARMONY = [0, 1, 2, 3, 0, 1, 4, 5];
const AURORA_A = [
  [[0, 78, 0.5], [0.5, 81, 0.5], [1, 83, 1], [2, 86, 1], [3, 83, 1]],
  [[0, 81, 1], [1, 83, 1], [2, 86, 1], [3, 81, 1]],
  [[0, 78, 0.5], [0.5, 81, 0.5], [1, 85, 1], [2, 90, 1.5], [3.5, 88, 0.5]],
  [[0, 88, 1], [1, 85, 1], [2, 83, 1], [3, 81, 1]],
  [[0, 83, 0.5], [0.5, 86, 0.5], [1, 90, 1], [2, 93, 1], [3, 90, 1]],
  [[0, 91, 1], [1, 88, 1], [2, 86, 1], [3, 83, 1]],
  [[0, 88, 1], [1, 91, 1], [2, 95, 1], [3, 93, 1]],
  [[0, 92, 1], [1, 89, 1], [2, 85, 2]],
];
const AURORA_B = [
  [[0, 83, 0.5], [1, 86, 0.5], [1.5, 90, 0.5], [2.5, 93, 0.75], [3.5, 90, 0.5]],
  [[0, 86, 0.5], [1, 83, 0.5], [2, 81, 0.5], [3, 86, 1]],
  [[0.5, 85, 0.5], [1.5, 88, 0.5], [2.5, 93, 1], [3.5, 95, 0.5]],
  [[0, 92, 1], [1, 88, 0.5], [1.5, 85, 0.5], [2.5, 81, 1]],
  [[0, 86, 0.5], [0.75, 90, 0.5], [1.5, 93, 0.5], [2.5, 98, 0.75], [3.5, 93, 0.5]],
  [[0, 91, 0.5], [1, 88, 0.5], [2, 86, 0.5], [3, 83, 1]],
  [[0, 88, 0.5], [1, 91, 0.5], [2, 95, 0.5], [3, 91, 1]],
  [[0, 89, 0.5], [1, 92, 0.5], [1.5, 97, 0.5], [2.5, 95, 1.5]],
];
const auroraKick = (at, gain = 0.2) => note("auroraKick", at, 52, 0.28, gain, { to: 27 });

function auroraBar(index, beat, barLength) {
  if (index === 63) return [
    ...chord("auroraPad", 0, [49, 56, 61, 64, 68], barLength + 2, 0.035),
    ...chord("auroraLead", 0, [61, 64, 68, 73, 76], beat * 3.8, 0.05),
    auroraKick(0, 0.27),
    note("noise", 0, 7000, barLength + 1, 0.09),
  ];
  const lift = index >= 56 ? 2 : 0;
  const base = AURORA_CHORDS[AURORA_HARMONY[index % 8]];
  const root = base.root + lift;
  const tones = base.tones.map((key) => key + lift);
  const breakdown = index >= 40 && index < 48;
  const second = index >= 24 && index < 48;
  const melody = index < 8 ? [] : transpose((second ? AURORA_B : AURORA_A)[(index - 8) % 8], lift);
  const score = [...chord("auroraPad", 0, tones, barLength * 1.04, breakdown ? 0.026 : 0.018)];
  const arp = [0, 2, 1, 2, 0, 1, 2, 1, 0, 2, 1, 2, 1, 2, 0, 1];
  for (let step = 0; step < 16; step += 1) {
    if (index < 4 && step % 2) continue;
    score.push(note("auroraLead", step * beat * 0.25, tones[arp[step]] + 12, beat * 0.2, breakdown ? 0.014 : 0.02, { pan: step % 2 ? 0.55 : -0.55 }));
  }
  if (index >= 4) for (let step = 0; step < 8; step += 1) score.push(note("auroraBass", step * beat * 0.5, root + (step % 4 === 3 ? 12 : 0), beat * 0.42, breakdown ? 0.045 : 0.085));
  if (index >= 8 && !breakdown) {
    for (let at = 0; at < 4; at += 1) score.push(auroraKick(at * beat, index >= 48 ? 0.23 : 0.2));
    for (const at of [1, 3]) score.push(...snare(at * beat, 0.1));
    for (let step = 1; step < 8; step += 2) score.push(hat(step * beat * 0.5, 0.028, 0.45));
    for (const at of [0.5, 2.5]) score.push(...chord("auroraLead", at * beat, tones, beat * 0.32, 0.028));
    if (index % 8 === 0) score.push(note("noise", 0, 7200, barLength * 0.75, 0.065));
  } else if (breakdown) {
    score.push(auroraKick(0, 0.12), ...snare(beat * 2, 0.05));
  }
  if (index >= 8) {
    score.push(...line("auroraLead", melody, beat, breakdown ? 0.028 : second ? 0.058 : 0.052, { pan: -0.12, space: 1.1 }));
    if (!breakdown) score.push(...line("auroraLead", transpose(melody, second ? 12 : -12), beat, second ? 0.017 : 0.026, { pan: 0.22 }));
  }
  return score;
}

const track = (title, style, piece) => ({ title, subtitle: `${WORLDS_PLAYLIST} · ${style}`, cover: title, ...piece });

export const WORLDS_OST = [
  track("Skywhale Migration", "Symphonic sky voyage", composition({ bpm: 96, beats: 6, bars: 48, tail: 6, amount: 0.76, bar: skyBar })),
  track("Neon Alibi", "Nocturnal trip-hop", composition({ bpm: 84, bars: 56, tail: 5, amount: 0.8, bar: alibiBar })),
  track("The Orrery Waltz", "Mechanical chamber", composition({ bpm: 126, beats: 3, bars: 72, tail: 5, amount: 0.82, bar: orreryBar })),
  track("Crown of Ash", "Apocalyptic siege", composition({ bpm: 144, beats: 5, bars: 64, tail: 5, amount: 0.72, bar: ashBar })),
  track("Paper Boats", "Rainy-day acoustic", composition({ bpm: 66, bars: 40, tail: 6, amount: 0.86, bar: boatsBar })),
  track("Aurora Overdrive", "Aerodynamic synthwave", composition({ bpm: 136, bars: 64, tail: 5, amount: 0.74, bar: auroraBar })),
];
