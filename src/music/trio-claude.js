// Claude's two pieces of the album by three composers, with their kits.
import { TAU, analog, bars, blown, body, bowed, dice, drive, fixed, around, filter, formed, held, hiss, knock, metal, mix, players, pluck, samples, scatter, shaped, sides, skin, struck, sway } from "../sound/synthesis.js";
import { compose, keyOf, keys } from "./compose.js";

const lines = (text) => text.split("|");
const each = (count, draw) => {
  for (let index = 0; index < count; index += 1) draw(index);
};

// ---------- Two cranes after closing time ----------
const harbour = {
  // Two reeds an octave apart in a box of zinc; the bellows press harder at first
  bandoneon: held(0.03, 0.07, { touch: 0.4, hall: 0.32, make: (rate, hz) => {
    const data = players(rate, 4.7, hz, { count: 1, spread: 0, drift: 2, vibrato: [5.2, 3, 0.5], seed: 811 });
    mix(data, players(rate, 4.7, hz * 2, { count: 1, spread: 0, drift: 2, seed: 812 }), 0.55);
    body(filter(filter(data, rate, "low", 3000, 0.7), rate, "high", 150), rate, [[480, 2, 5], [1150, 2.4, 6], [2300, 2, 4]]);
    return shaped(data, rate, (time) => 1 + 0.5 * Math.exp(-time / 0.12));
  } }),
  violin: held(0.05, 0.14, { touch: 0.4, hall: 0.4, make: (rate, hz) => bowed(rate, hz, { count: 1, spread: 0, vibrato: [6, 26, 0.18], drift: 4, seed: 821, hair: 0.1 }) }),
  cello: held(0.06, 0.18, { step: 4, touch: 0.4, hall: 0.4, make: (rate, hz) => bowed(rate, hz, { count: 2, spread: 5, vibrato: [5.4, 18, 0.2], drift: 5, seed: 823, hair: 0.08 }) }),
  // Bows thrown at the string
  arco: { step: 3, touch: 0.4, release: 0.08, hall: 0.25, make: (rate, hz) => {
    const data = bowed(rate, hz, { count: 3, spread: 7, vibrato: [5, 0, 0], drift: 6, seconds: 0.9, seed: 825, hair: 0.3 });
    return shaped(data, rate, (time) => Math.min(1, time / 0.012) * (0.35 + 0.65 * Math.exp(-time / 0.11)));
  } },
  bass: { step: 3, touch: 0.4, release: 0.12, hall: 0.12, make: (rate, hz, key) => filter(body(mix(pluck(rate, 1.8, hz, { where: 0.22, bright: 0.28, sustain: 1.8, hard: 1900, seed: key }), knock(rate, { hz: 900, fade: 0.008, seed: key }), 0.35), rate, [[92, 1.3, 6], [190, 1.5, 3]]), rate, "low", 2400, 0.6) },
  piano: { step: 3, touch: 0.6, release: 0.16, hall: 0.3, make: (rate, hz, key) => struck(rate, hz, key, { edge: 2700, hit: 0.3, wood: 420, longest: 3.5 }) },
  // The bow behind the bridge: a cicada
  chicharra: fixed(0.2, (rate) => shaped(filter(hiss(rate, 0.3, 831), rate, "band", 2700, 5), rate, (time) => (time < 0.13 ? 0.5 + 0.5 * Math.sin(time * TAU * 62) : 0) * Math.min(1, time / 0.01))),
  golpe: fixed(0.25, (rate) => mix(bars(rate, 0.3, 172, [[1, 1, 1], [2.3, 0.5, 0.6]], 0.035), knock(rate, { hz: 850, fade: 0.012, seed: 833 }), 0.9)),
  steel: fixed(0.6, (rate) => mix(bars(rate, 2.6, 392, [[1, 0.8, 1], [1.483, 0.7, 0.8], [2.67, 0.7, 0.55], [4.12, 0.5, 0.35], [6.3, 0.3, 0.2]], 0.55), knock(rate, { hz: 3800, fade: 0.006, seed: 835 }), 0.7)),
  chain: fixed(0.4, (rate) => {
    const data = samples(rate, 1.6);
    const next = dice(837);
    each(26, (link) => mix(data, bars(rate, 0.2, 1500 + next() * 2600, [[1, 1, 1], [1.62, 0.7, 0.7], [2.9, 0.4, 0.4]], 0.016), 0.4 + next() * 0.6, Math.round((link * 0.05 + next() * 0.03) * rate)));
    return data;
  }),
  buoy: fixed(0.8, (rate) => bars(rate, 4.5, 587.3, [[0.5, 0.4, 1.4], [1, 1, 1], [1.2, 0.6, 0.8], [2, 0.5, 0.5], [3.01, 0.3, 0.3]], 1.3)),
  horn: held(0.5, 0.9, { step: 12, hall: 0.8, make: (rate, hz) => blown(rate, hz, { overtones: [0.7, 1, 0.8, 0.55, 0.42, 0.3, 0.2, 0.12], breath: 0.12, vibrato: [3, 2], seed: 841 }) }),
  water: around(2, 3, (rate) => sides((side) => {
    const data = shaped(filter(hiss(rate, 7, 843 + side), rate, "low", 420), rate, (time) => 0.45 + 0.55 * Math.sin(time * TAU * (2 / 7) + side) ** 2);
    return mix(data, scatter(rate, 22, 846 + side, (next) => knock(rate, { hz: 500 + next() * 900, q: 7, fade: 0.03, seed: next() * 999 })), 0.25);
  })),
};

const cranes = compose({ bar: 4, beats: 300, tempo: [[0, 84], [16, 126], [80, 104], [140, 96], [144, 128], [192, 132], [272, 132], [284, 116], [292, 88]], loose: 0.01, tail: 6, kit: "harbour", mixer: { bandoneon: 0.95, violin: 1.05, cello: 0.8, arco: 0.75, bass: 1, piano: 0.8, chicharra: 0.7, golpe: 0.7, steel: 0.65, chain: 0.7, buoy: 0.6, horn: 0.8, water: 0.9 } }, (song) => {
  const chords = { Dm: ["D2", "F3 A3 D4"], Gm: ["G2", "G3 Bb3 D4"], Eo: ["E2", "G3 Bb3 D4"], A7: ["A2", "G3 C#4 E4"], D7: ["D2", "F#3 C4 D4"], C7: ["C2", "G3 Bb3 E4"], F: ["F2", "F3 A3 C4"], Bb: ["Bb1", "F3 Bb3 D4"], D: ["D2", "F#3 A3 D4"], Bm: ["B1", "F#3 B3 D4"], Em: ["E2", "G3 B3 E4"], Fs: ["F#2", "F#3 A#3 E4"], G: ["G2", "G3 B3 D4"], B7: ["B1", "F#3 A3 D#4"], Eb: ["Eb2", "G3 Bb3 Eb4"] };
  const dark = "Dm Dm Gm Dm Eo A7 Dm D7 Gm C7 F Bb Eo A7 Dm A7".split(" ");
  const bright = "D Bm Em A7 D Fs Bm Bm G Gm D B7 Em A7 D A7".split(" ");
  const theme = ["A4.2 D5.2 E5.2 C5.2 | F5.6 E5 D5 | G5.3 F5 D5.2 Bb4.2 | A4.5 - A4 D5", "E5.3 D5 Bb4.2 G4.2 | C#5.3 E5 G5.2 F5 E5 | F5.2 D5.2 A4.4 | F#5.3 G5 A5.2 C6.2", "Bb5.3 A5 G5.2 D5.2 | Bb5.2 A5 G5 E5.2 C5.2 | A5.3 G5 F5.2 C5.2 | A5.2 G5 F5 D5.4", "E5.2 G5 Bb5 D6.4 | C#6.3 Bb5 G5.2 E5.2 | F5 E5 D5.2 A5.4 | G5 F5 E5 D5 C#5.2 -.2"];
  const love = "F#5.6 E5 D5 | D5.4 F#5.2 B5.2 | G5.5 F#5 E5.2 | E5.3 F#5 G5.2 C#5.2 | A5.6 B5 A5 | C#6.3 B5 A#5.2 F#5.2 | D6.6 C#6 B5 | B5.4 F#5.4 | B5.4 D6.2 B5.2 | Bb5.4 G5.2 D5.2 | A5.3 G5 F#5.2 D5.2 | D#5.3 F#5 A5.4 | G5.3 F#5 E5.2 B4.2 | C#5.3 E5 G5.4 | F#5.2 E5 D5 A4.4 | Bb4.2 C#5.2 E5.2 G5.2";
  // The orchestra strikes all four beats …
  const march = (start, names, gain, up = 0) => names.forEach((name, bar) => {
    const at = start + bar * 4;
    const root = keyOf(chords[name][0]) + up;
    const next = keyOf(chords[names[bar + 1] ?? name][0]) + up;
    each(4, (beat) => {
      song.chord("arco", at + beat, chords[name][1], 0.4, gain * (beat % 2 ? 0.5 : 0.72), { up });
      if (beat % 2 === 0) song.chord("piano", at + beat, chords[name][1], 0.4, gain * 0.7, { up });
    });
    [root, root + 7, root, next + (next > root ? -1 : 1)].forEach((key, beat) => song.play("bass", at + beat, Math.max(28, key), 0.8, gain * (beat % 2 ? 0.95 : 1.2)));
    if (bar % 4 === 3) song.line("piano", at + 2, { D7: "A5 G5 F#5 E5", Bb: "D6 C6 Bb5 A5", A7: "G5 F5 E5 C#5" }[name] ?? "A5 G5 F5 E5", gain * 0.5, { up, hold: 0.8, pan: 0.35 });
  });
  // … or three, three and two.
  const limp = (start, names, gain, up = 0) => names.forEach((name, bar) => {
    const at = start + bar * 4;
    const root = keyOf(chords[name][0]) + up;
    for (const [step, loud] of [[0, 1], [1.5, 0.85], [3, 0.9]]) {
      song.play("bass", at + step, step === 1.5 ? root + 7 : root, 0.9, gain * 1.2 * loud);
      song.play("piano", at + step, root + 12, 0.5, gain * loud);
      song.chord("arco", at + step, chords[name][1], 0.4, gain * 0.75 * loud, { up });
    }
    for (const step of [0.5, 1, 2, 2.5, 3.5]) song.chord("piano", at + step, chords[name][1], 0.3, gain * 0.42, { up });
    song.play("golpe", at + 1.5, 60, 0.2, gain);
    song.play("golpe", at + 3, 62, 0.2, gain * 0.8);
    song.play("steel", at, bar % 2 ? 57 : 60, 1, gain * 0.8, { pan: bar % 2 ? 0.6 : -0.6 });
  });
  const scrape = (at, gain) => [0, 0.5, 0.75, 1].forEach((step, index) => song.play("chicharra", at + step, 60 + index, 0.2, gain * (index % 2 ? 0.7 : 1), { pan: -0.5 }));
  const sing = (voice, at, text, gain, more) => song.line(voice, at, text, gain, { hold: 0.97, ...more });

  // The gates are closed.
  song.play("water", 0, 60, 24, 0.9);
  song.play("horn", 0, 38, 5, 0.42);
  song.play("horn", 8, 38, 3, 0.3, { pan: 0.5 });
  song.play("buoy", 3, 60, 4, 0.4, { pan: 0.6 });
  song.play("buoy", 11, 60, 4, 0.3, { pan: 0.6 });
  song.play("chain", 6.4, 60, 1, 0.4, { pan: -0.5 });
  sing("bandoneon", 4, "A3.2 D4.2 E4.2 C4.2 | F4.8", 0.4);
  sing("violin", 11, "- A4 | A4.2 D5.2 E5.2 C5.2", 0.45, { glide: true });
  song.chord("piano", 15, "A2 E3 G3 C#4", 1, 0.5, { roll: 0.05 });
  // The first crane bows, the second one answers.
  march(16, dark, 0.44);
  sing("bandoneon", 16, theme[0], 0.68);
  sing("violin", 32, theme[1], 0.62, { glide: true });
  sing("bandoneon", 32, "Bb4.4 G4.4 | A4.6 G4.2 | A4.4 F4.4 | A4.4 D5.4", 0.3, { pan: -0.3 });
  sing("bandoneon", 48, theme[2], 0.68);
  sing("cello", 48, "D4.4 Bb3.4 | C4.4 E4.4 | F4.4 A3.4 | Bb3.2 C4.2 D4.4", 0.36, { pan: 0.3 });
  sing("violin", 64, theme[3], 0.64, { glide: true });
  sing("bandoneon", 64, "Bb4.8 | G4.4 C#5.4 | A4.4 F4.4 | E4.4 G4.2 -.2", 0.34, { pan: -0.3 });
  for (const at of [28, 46, 62]) scrape(at, 0.5);
  // High above the water the view is wide.
  bright.forEach((name, bar) => {
    const at = 80 + bar * 4;
    const root = keyOf(chords[name][0]);
    const tones = keys(chords[name][1]);
    song.play("bass", at, Math.max(28, root), 1.8, 0.5);
    song.play("bass", at + 2.5, root + 7, 1.2, 0.36);
    [0, 1, 2, 1, 2, 1, 0, 1].forEach((tone, step) => song.play("piano", at + step / 2, tones[tone] + (bar > 7 ? 12 : 0), 1.6, step ? 0.3 : 0.4, { pan: 0.25 }));
    if (bar > 3) song.chord("cello", at, chords[name][1], 4, 0.17);
  });
  sing("violin", 80, love, 0.7, { glide: true, hold: 1 });
  sing("bandoneon", 96, "-.8 | -.4 A#4 C#5 E5 F#5 | F#5.8 | -.2 D5 C#5 B4.4 | G4.4 B4.4 | Bb4.4 D5.4 | D5.6 A4.2 | A4.4 D#5.4 | B4.8 | G4.4 C#5.4 | D5.8 | C#5.4 G4.4", 0.38, { pan: -0.35 });
  song.play("buoy", 80, 60, 4, 0.3, { pan: 0.6 });
  song.play("buoy", 112, 60, 4, 0.3, { pan: 0.6 });
  song.play("horn", 140, 45, 3.5, 0.32);
  song.play("chain", 141, 62, 1, 0.5, { pan: 0.4 });
  // They let their hooks swing.
  const swing = "Dm Dm Gm Gm Eb Eb A7 A7 Dm D7 Gm Eo".split(" ");
  limp(144, swing, 0.5);
  song.line("bandoneon", 144, "D4 F4 A4 D5.3 A4.2 | C5 A4 F4 D4.3 -.2 | D5.4 Bb4.2 G4.2 | A4 G4 D4 Bb3.3 -.2 | G4 Bb4 Eb5 G5.3 Eb5.2 | F5 Eb5 Bb4 G4.3 -.2 | E4 G4 C#5 E5.3 G5.2 | F5 E5 C#5 A4.3 -.2 | F4 A4 D5 F5.3 A5.2 | C6 A5 F#5 D5.3 -.2 | G5.4 D5.2 Bb4.2 | E5 G5 Bb5 D6.3 C#6.2", 0.6, { hold: 0.8 });
  // The common theme, long, underneath
  song.line("cello", 160, "A3.4 D4.4 | E4.4 C4.4 | F4.8", 0.44, { unit: 1, pan: 0.3 });
  each(6, (index) => scrape(146 + index * 8, 0.5));
  // A tone higher. First one of them alone, with hardly a floor to dance on …
  dark.slice(0, 8).forEach((name, bar) => {
    const at = 192 + bar * 4;
    const root = keyOf(chords[name][0]) + 2;
    song.play("bass", at, root, 1.6, 0.5);
    song.play("bass", at + 2, root + 7, 1.4, 0.4 + bar * 0.02);
    song.chord("piano", at + 1, chords[name][1], 0.5, 0.24 + bar * 0.02, { up: 2, roll: 0.02 });
    song.chord("piano", at + 3, chords[name][1], 0.5, 0.2 + bar * 0.02, { up: 2, roll: 0.02 });
    if (bar > 3) song.chord("arco", at + 3.5, chords[name][1], 0.3, 0.12 + bar * 0.03, { up: 2 });
  });
  scrape(222, 0.6);
  // … then both together, and the bandoneon loses its head.
  march(224, dark.slice(8), 0.5, 2);
  dark.forEach((name, bar) => {
    if (bar < 8) return;
    const at = 192 + bar * 4;
    const tones = keys(chords[name][1]).flatMap((key) => [key, key + 12]).sort((one, other) => one - other);
    const order = bar % 2 ? [5, 4, 3, 2] : [2, 3, 4, 5];
    order.forEach((tone, group) => [0, -1, 0, null].forEach((step, index) => {
      const key = step === null ? tones[tone + (bar % 2 ? -1 : tone < 5 ? 1 : -1)] : tones[tone] + step;
      song.play("bandoneon", at + group + index / 4, key + 2, 0.22, index ? 0.4 : 0.54, { pan: -0.3 });
    }));
    if (bar % 4 === 0) song.play("steel", at, 60, 1, 0.5, { pan: 0.6 });
    if (bar > 11) each(2, (hit) => song.play("golpe", at + 1 + hit * 2, 60, 0.2, 0.5));
  });
  theme.forEach((line, index) => {
    sing("violin", 192 + index * 16, line, 0.72, { up: 2, glide: true, pan: 0.15 });
    if (index) sing("cello", 192 + index * 16, line, 0.36 + index * 0.05, { up: -10, glide: true, pan: 0.35 });
  });
  // Last figure: everything stops, and starts again
  limp(256, ["Dm", "Gm", "Eo", "A7"], 0.56, 2);
  sing("violin", 256, "A5.2 D6.2 E6.2 C6.2 | Bb5.3 A5 G5.4 | D6.3 Bb5 G5.4 | C#6.3 E6 A5.4", 0.7, { up: 2, glide: true });
  sing("bandoneon", 256, "F5.2 A5.2 G5.2 E5.2 | G5.3 F5 D5.4 | Bb5.3 G5 D5.4 | G5.3 Bb5 E5.4", 0.5, { up: 2, pan: -0.3 });
  march(272, ["Dm", "Gm", "A7"], 0.52, 2);
  sing("violin", 272, "F5 E5 D5.2 A5.4 | Bb5.2 A5 G5 F5 E5 D5.2 | C#5.2 E5.2 G5.2 Bb5.2", 0.7, { up: 2, glide: true });
  sing("bandoneon", 272, "A4.4 F4.4 | G4.4 Bb4.4 | A4.4 C#5.4", 0.5, { up: 2, pan: -0.3 });
  sing("violin", 284, "A5.4 C#5.2 E5.2", 0.6, { up: 2, glide: true });
  song.chord("cello", 284, "E3 A3 C#4 G4", 3.8, 0.24, { up: 2 });
  // The last two strokes: one loud, one that is hardly there
  song.chord("arco", 288, "G3 C#4 E4 A4", 0.4, 0.66, { up: 2 });
  song.chord("piano", 288, "A1 A2 G3 C#4 E4", 0.4, 0.62, { up: 2 });
  song.play("bass", 288, 47, 0.5, 0.7);
  song.play("steel", 288, 60, 1, 0.5);
  song.chord("piano", 289.5, "D3 F3 A3 D4", 1.5, 0.24, { up: 2 });
  song.play("bass", 289.5, 40, 1, 0.4);
  song.play("water", 289, 60, 10, 0.8);
  song.play("buoy", 292, 62, 4, 0.3, { pan: 0.6 });
  sing("bandoneon", 292, "A3.2 D4.2 E4.2 C4.2 | F4.6", 0.26, { up: 2 });
});

// ---------- The last train and the first star ----------
// Two sines, one of which bends the other
const bent = (rate, seconds, hz, { ratio, depth, bite, fade }) => {
  const data = samples(rate, seconds);
  const step = (TAU * hz) / rate;
  for (let index = 0; index < data.length; index += 1) {
    const time = index / rate;
    data[index] = Math.sin(step * index + depth * Math.exp(-time / bite) * Math.sin(step * ratio * index)) * Math.exp(-time / fade) * Math.min(1, time / 0.001);
  }
  return data;
};
const neon = {
  // Sings nearly like a person
  lead: held(0.03, 0.1, { hall: 0.3, echo: 0.2, make: (rate, hz) => body(analog(rate, 4.7, hz, { count: 2, spread: 7, open: 3400, closed: 2100, time: 0.25, q: 1.1, vibrato: [5.6, 16, 0.3], seed: 911 }), rate, [[720, 2.5, 7], [1250, 3, 5], [2800, 2.5, 4]]) }),
  keys: { step: 3, touch: 0.5, release: 0.3, hall: 0.25, make: (rate, hz) => sides((side) => {
    const data = bent(rate, 3.4, hz * (1 + side * 0.0006), { ratio: 1, depth: 1.1, bite: 0.7, fade: 1.3 });
    return mix(sway(data, rate, 0.8, 5, 0, side * 2), bent(rate, 0.9, hz, { ratio: 14, depth: 0.9, bite: 0.09, fade: 0.2 }), 0.4);
  }) },
  slap: { step: 3, touch: 0.4, release: 0.05, hall: 0.03, make: (rate, hz, key) => {
    const data = pluck(rate, 1.5, hz, { where: 0.07, bright: 0.75, sustain: 2.4, hard: 7000, seed: key });
    return body(mix(drive(data, 1.8), knock(rate, { hz: 2600, fade: 0.005, seed: key }), 0.5), rate, [[90, 1.2, 6], [700, 1, -5], [2800, 1.2, 4]]);
  } },
  // Only the upper strings, cut short by the hand
  guitar: { step: 3, touch: 0.4, release: 0.035, hall: 0.14, make: (rate, hz, key) => body(pluck(rate, 1.2, hz, { where: 0.09, bright: 0.8, sustain: 1.6, hard: 8000, seed: key }), rate, [[300, 1, -4], [2400, 1.2, 5]]) },
  brass: held(0.025, 0.08, { step: 4, hall: 0.28, make: (rate, hz) => sides((side) => {
    const data = analog(rate, 4.7, hz, { count: 4, spread: 12, open: 5200, closed: 2400, time: 0.13, q: 0.8, seed: 921 + side });
    return body(data, rate, [[1300, 1.4, 5]]);
  }) }),
  strings: held(0.16, 0.35, { step: 4, hall: 0.5, make: (rate, hz) => sides((side) => bowed(rate, hz, { count: 6, spread: 12, vibrato: [5.7, 14, 0.2], drift: 7, seed: 925 + side * 20, hair: 0.04 })) }),
  sax: held(0.03, 0.09, { hall: 0.35, echo: 0.22, make: (rate, hz) => drive(blown(rate, hz, { overtones: formed(hz, [[650, 260, 1], [1400, 420, 0.6], [2700, 600, 0.25]], 0.5, 18), breath: 0.13, vibrato: [5.3, 17], bend: 45, seed: 931 }), 0.5) }),
  // The melody of the platform
  chime: { step: 3, release: 1.5, hall: 0.6, echo: 0.25, make: (rate, hz) => bent(rate, 3, hz, { ratio: 3.5, depth: 1.7, bite: 0.35, fade: 0.8 }) },
  kick: fixed(0.02, (rate) => drive(mix(skin(rate, 0.5, 56, { fade: 0.11, bend: 1.3, tones: [[1, 1], [1.6, 0.2]], hit: 0.4, tone: 4500, seed: 941 }), knock(rate, { hz: 2800, fade: 0.004, seed: 942 }), 0.7), 1.4)),
  // A big room with a door that falls shut
  snare: fixed(0.08, (rate) => sides((side) => {
    const data = mix(samples(rate, 0.5), skin(rate, 0.4, 188, { fade: 0.08, bend: 0.2, hit: 0.6, tone: 6000, seed: 943 }), 0.9);
    mix(data, knock(rate, { hz: 1500, type: "high", fade: 0.07, seconds: 0.5, seed: 944 }), 0.5);
    mix(data, shaped(filter(hiss(rate, 0.5, 945 + side), rate, "band", 1700, 0.5), rate, (time) => (time < 0.17 ? 1 : Math.exp(-(time - 0.17) / 0.014))), 0.3);
    return drive(data, 1.3);
  })),
  clap: fixed(0.2, (rate) => {
    const data = samples(rate, 0.4);
    [0, 0.011, 0.021, 0.03].forEach((late, index) => mix(data, knock(rate, { hz: 1500, q: 1.1, fade: index > 2 ? 0.05 : 0.005, seconds: 0.3, seed: 947 + index }), 1, Math.round(late * rate)));
    return data;
  }),
  hat: fixed(0.03, (rate) => metal(rate, 0.2, { from: 5000, to: 15000, count: 50, fade: 0.022, seed: 951, wash: 1.3 })),
  open: fixed(0.06, (rate) => metal(rate, 0.8, { from: 4200, to: 15000, count: 70, fade: 0.15, seed: 952, wash: 1.6 })),
  tom: fixed(0.2, (rate) => skin(rate, 0.8, 120, { fade: 0.17, bend: 0.6, tones: [[1, 1], [1.5, 0.3]], hit: 0.3, tone: 3500, seed: 953 })),
};

const lastTrain = compose({ bar: 4, beats: 384, tempo: [[0, 114], [376, 100], [380, 80]], swing: 0.52, loose: 0.005, tail: 6, kit: "neon", mixer: { lead: 1, keys: 0.5, slap: 0.72, guitar: 1.2, brass: 0.68, strings: 1.05, sax: 0.95, chime: 0.4, kick: 0.6, snare: 0.5, clap: 0.5, hat: 1.1, open: 1.1, tom: 0.5 } }, (song) => {
  // [bass, the keys, two upper strings of the guitar]
  const chords = { G: ["G2", "F#3 A3 B3 D4", "B4 D5"], A: ["A2", "G3 B3 C#4 F#4", "C#5 E5"], As: ["A2", "G3 B3 D4 F#4", "B4 D5"], Fm: ["F#2", "E3 A3 C#4 E4", "A4 C#5"], F7: ["F#2", "E3 A#3 C#4 F#4", "A#4 E5"], Bm: ["B2", "F#3 A3 C#4 D4", "B4 D5"], E9: ["E2", "F#3 G#3 B3 D4", "G#4 D5"], Em: ["E2", "F#3 G3 B3 D4", "G4 B4"], D: ["D3", "F#3 A3 C#4 E4", "A4 E5"], D6: ["D3", "F#3 A3 B3 E4", "A4 D5"], D7: ["D3", "F#3 B3 C4 E4", "A4 C5"], Bb: ["Bb2", "A3 C4 D4 F4", "A4 D5"], C: ["C3", "E3 Bb3 D4 E4", "Bb4 E5"], Am: ["A2", "G3 C4 E4 G4", "C5 E5"], Dm: ["D3", "F3 A3 C4 F4", "A4 C5"], Gm: ["G2", "F3 Bb3 D4 F4", "Bb4 D5"], F: ["F2", "E3 A3 C4 G4", "A4 C5"], A7: ["A2", "G3 C#4 E4 G4", "C#5 E5"], Eo: ["E2", "G3 Bb3 D4 G4", "Bb4 D5"], Ab: ["Ab2", "G3 C4 Eb4 G4", "C5 Eb5"], Bs: ["Bb2", "Ab3 C4 Eb4 F4", "C5 Eb5"] };
  const run = (names) => names.split(" ");
  const verse = run("Bm E9 Bm E9 G Fm Em F7");
  const chorus = run("G A Fm Bm Em A D D7 G A F7 Bm Em As D6 D6");
  const groove = (start, names, { up = 0, gain = 1, busy = true } = {}) => names.forEach((name, bar) => {
    const at = start + bar * 4;
    const [root, , top] = chords[name];
    const low = keyOf(root) + up;
    const next = keyOf(chords[names[bar + 1] ?? name][0]) + up;
    const lines = bar % 2 ? [[0, 0, 0.6], [0.75, 0, 0.2], [1, 12, 0.3], [1.75, 0, 0.3], [2.5, 7, 0.4], [3, 12, 0.3]] : [[0, 0, 0.7], [1, 12, 0.3], [1.5, 0, 0.4], [2.25, 12, 0.2], [2.5, 0, 0.4], [3.25, 7, 0.2]];
    for (const [step, more, long] of lines) song.play("slap", at + step, low + more, long, (more === 12 ? 0.52 : 0.68) * gain);
    song.play("slap", at + 3.5, next + (next > low ? -2 : 2), 0.4, 0.5 * gain);
    if (busy) for (const [step, long, loud] of [[0.5, 0.1, 0.5], [0.75, 0.1, 0.35], [1.25, 0.3, 0.7], [2, 0.1, 0.4], [2.75, 0.3, 0.65], [3.25, 0.1, 0.35], [3.75, 0.1, 0.45]]) song.chord("guitar", at + step, top, long, loud * 0.6 * gain, { up, pan: 0.5 });
  });
  const comp = (start, names, { up = 0, gain = 0.34 } = {}) => names.forEach((name, bar) => {
    const at = start + bar * 4;
    song.chord("keys", at, chords[name][1], 1.3, gain, { up });
    song.chord("keys", at + 1.5, chords[name][1], 0.7, gain * 0.75, { up });
    if (bar % 2) song.chord("keys", at + 2.75, chords[name][1], 1, gain * 0.7, { up });
  });
  const drums = (start, bars2, { gain = 1, claps = false, fill = true, style = "full" } = {}) => each(bars2, (bar) => {
    const at = start + bar * 4;
    const turn = fill && bar === bars2 - 1;
    for (const step of bar % 2 ? [0, 1.75, 2.5] : [0, 2, 2.75]) song.play("kick", at + step, 60, 0.3, 0.85 * gain);
    for (const step of style === "half" ? (turn ? [] : [2]) : turn ? [1] : [1, 3]) {
      song.play("snare", at + step, 60, 0.3, 0.78 * gain);
      if (claps) song.play("clap", at + step, 60, 0.3, 0.5 * gain, { pan: -0.2 });
    }
    each(turn ? 8 : 16, (step) => {
      if (step % 16 !== 14 && (style === "full" || step % 2 === 0)) song.play("hat", at + step / 4, 60, 0.1, [0.46, 0.18, 0.34, 0.2][step % 4] * gain, { pan: -0.3 });
    });
    if (!turn && style !== "half") song.play("open", at + 3.5, 60, 0.3, 0.36 * gain, { pan: -0.3 });
    if (turn) [[2, 67], [2.25, 67], [2.5, 64], [3, 60], [3.25, 60], [3.5, 55], [3.75, 55]].forEach(([step, key], index) => song.play("tom", at + step, key, 0.3, (0.6 + index * 0.05) * gain, { pan: index / 4 - 0.7 }));
  });
  const stab = (at, names, gain, long = 0.35, up = 0) => song.chord("brass", at, names, long, gain, { up });
  const sing = (voice, at, text, gain, more) => song.line(voice, at, text, gain, { hold: 0.96, glide: true, ...more });
  const pads = (start, names, gain, up = 0) => names.forEach((name, bar) => keys(chords[name][1]).slice(1).forEach((key, index) => song.play("strings", start + bar * 4, key + 12 + up, 4.05, gain, { pan: (index - 1) * 0.6 })));

  // The doors are about to close.
  song.line("chime", 0, "D5 F#5 A5 D6 C#6 A5 F#5 A5 | B5 G5 E5 B5 A5.4", 0.5, { hold: 2 });
  comp(0, run("G A"), { gain: 0.26 });
  each(4, (hit) => song.play("tom", 7 + hit / 4, [67, 64, 60, 55][hit], 0.3, 0.6 + hit * 0.08, { pan: hit / 2 - 0.7 }));
  const opening = run("G A Fm Bm Em A");
  groove(8, opening);
  comp(8, opening);
  drums(8, 6);
  [["B4 D5 F#5", "A4 C#5 E5"], ["A4 C#5 E5", "B4 D5 F#5"], ["B4 D5 G5", "C#5 E5 A5"]].forEach(([one, two], pair) => {
    const at = 8 + pair * 8;
    stab(at, one, 0.5);
    stab(at + 0.75, one, 0.44, 0.2);
    stab(at + 2.5, one, 0.5, 0.8);
    stab(at + 4.75, two, 0.46, 0.2);
    stab(at + 5.5, two, 0.52, pair > 1 ? 2.2 : 1.2);
  });
  song.line("strings", 8, "D6.8 | C#6.8 | A5.8 | B5.4 D6.4 | G6.8 | E6.2 F#6.2 G6.2 A6.2", 0.24);
  // Along the river
  const story = "- F#4 B4 C#5 D5.2 C#5 B4 | G#4.3 B4.5 | - F#4 B4 C#5 D5.2 F#5.2 | E5.3 B4.5 | - D5 D5 C#5 B4.2 A4.2 | C#5.3 A4.5 | - B4 B4 A4 G4.2 B4.2 | A#4.4 C#5.4";
  const again = "- F#5 F#5 E5 D5.2 C#5 B4 | D5.3 B4.5 | - F#4 B4 C#5 D5.2 F#5.2 | G#5.3 E5.5 | - D5 F#5 G5 F#5.2 D5.2 | E5.3 C#5.5 | - E5 D5 B4 G4.2 B4.2 | A#4.2 C#5.2 E5.4";
  groove(32, [...verse, ...verse], { gain: 0.9 });
  comp(32, [...verse, ...verse], { gain: 0.32 });
  drums(32, 16, { gain: 0.9, style: "eighths" });
  sing("lead", 32, story, 0.56);
  sing("lead", 64, again, 0.6);
  each(4, (index) => song.line("chime", 38 + index * 8, ["B5 D6 F#6", "D6 E6 G#6", "C#6 E6 A6", "E6 C#6 A#5"][index], 0.24, { unit: 0.25, hold: 5, pan: 0.5 }));
  for (const at of [69.5, 77.5, 85.5]) stab(at, ["G#4 B4 D5", "B4 D5 G#5", "A4 C#5 E5"][(at - 69.5) / 8], 0.36, 0.3);
  pads(80, run("G Fm Em F7"), 0.15);
  // Lights in the windows
  const lift = run("G A Fm Bm Em Fm G As");
  groove(96, lift, { busy: false, gain: 0.92 });
  comp(96, lift, { gain: 0.36 });
  drums(96, 8, { gain: 0.9, style: "half" });
  pads(96, lift, 0.17);
  sing("lead", 96, "B4.4 D5.4 | C#5.6 B4 A4 | A4.4 C#5.4 | B4.6 -.2 | B4 D5 E5.2 G5.4 | A5 E5 C#5.2 E5.4 | F#5 G5 B5.2 D6.4 | B5.2 A5.2 G5.2 E5.2", 0.6);
  each(3, (index) => stab(124 + index * 1.25, "G4 B4 D5", 0.4 + index * 0.08, 0.3));
  // The common theme is what the whole carriage sings.
  const refrain = "- A4 D5 E5 C#5.2 F#5.2 | E5.3 C#5 A4.4 | - A4 C#5 E5 C#5.2 A5.2 | F#5.3 D5 B4.4 | - B4 E5 F#5 D5.2 G5.2 | F#5.2 E5.2 C#5.2 E5.2 | F#5.6 -.2 | - F#5 A5 B5 C6.2 A5.2 | - D5 F#5 A5 F#5.2 B5.2 | A5.3 G5 E5.4 | - C#5 E5 F#5 A#5.2 C#6.2 | B5.3 A5 F#5.4 | - G5 F#5 E5 B5.2 G5.2 | A5.2 G5.2 E5.2 B4.2 | D5.8 | -.8";
  const sky = "D6.8 | C#6.4 E6.4 | E6.4 C#6.4 | D6.4 F#6.4 | G6.6 F#6.2 | E6.8 | C#6.4 A5.4 | C6.4 E6.4 | F#6.6 D6.2 | E6.4 G6.4 | F#6.4 E6.4 | D6.4 C#6.2 D6.2 | G6.4 E6.4 | D6.4 G6.4 | F#6.8 | F#6.4 A6.4";
  const answers = (start, up, gain) => {
    for (const [bar, one] of [[1, "A4 C#5 E5"], [3, "B4 D5 F#5"], [6, "A4 C#5 F#5"], [9, "A4 C#5 E5"], [11, "B4 D5 F#5"]]) {
      stab(start + bar * 4 + 2, one, gain, 0.2, up);
      stab(start + bar * 4 + 2.75, one, gain * 1.1, 0.7, up);
    }
    stab(start + 56.5, "B4 D5 F#5", gain, 0.3, up);
    stab(start + 57.25, "B4 D5 F#5", gain * 1.1, 1.6, up);
  };
  groove(128, chorus);
  comp(128, chorus, { gain: 0.36 });
  drums(128, 16, { claps: true });
  sing("lead", 128, refrain, 0.72);
  song.line("strings", 128, sky, 0.26, { hold: 1.02 });
  answers(128, 0, 0.44);
  song.line("chime", 188, "D5 F#5 A5 D6 C#6 A5 F#5 A5", 0.36, { hold: 2, pan: 0.4 });
  // Someone has a saxophone with them.
  const night = run("Bb C Am Dm Gm C F A7");
  groove(192, night);
  comp(192, night, { gain: 0.36 });
  drums(192, 8, { claps: true });
  pads(192, night, 0.15);
  sing("sax", 192, "-.2 F5.2 A5.2 C6.4 A5 G5 F5.2 D5.2 | E5.3 G5.3 Bb5.2 A5.2 G5.2 E5.4 | -.16 | A5.3 F5.3 D5.2 E5 F5 A5 C6 D6.4 | F6.4 D6.2 Bb5.2 C6 D6 Bb5 G5 F5.4 | E5 G5 Bb5 D6 C6.2 Bb5.2 A5 Bb5 G5 E5 C5.4 | A5.4 C6.4 E6.8 | C#6.2 E6.2 G6.4 E6.2 C#6.2 A5.4", 0.72, { unit: 0.25 });
  // The platform answers it.
  song.line("chime", 200, "- C6 E6 G6 B6.2 A6.2", 0.42, { hold: 2, pan: 0.4 });
  // The bridge: nothing but the water below
  const bridge = run("Gm C F Bb Eo A7 Ab Bs");
  bridge.forEach((name, bar) => {
    const at = 224 + bar * 4;
    song.chord("keys", at, chords[name][1], 3.6, 0.4, { roll: 0.06 });
    song.play("slap", at, keyOf(chords[name][0]), 2.6, 0.55);
    song.play("slap", at + 3, keyOf(chords[name][0]) + 7, 0.8, 0.4);
    song.play("kick", at, 60, 0.3, 0.7);
    if (bar > 3) song.play("snare", at + 2, 60, 0.3, 0.55);
    each(4, (step) => song.play("hat", at + step, 60, 0.1, 0.24, { pan: -0.3 }));
  });
  pads(224, bridge, 0.17);
  sing("sax", 224, "D5.4 F5.2 A5.2 | G5.6 E5.2 | A5.4 C6.4 | D6.8", 0.48);
  sing("lead", 240, "Bb4.4 G4.4 | E5.4 G5.4 | C5.4 Eb5.4 | F5.4 C6.4", 0.6);
  song.line("chime", 224, "- D6 F6 A6 -.4 | - E6 G6 Bb6 -.4 | - C6 E6 A6 -.4 | - D6 F6 A6 -.4", 0.26, { hold: 3, pan: 0.5 });
  each(8, (hit) => song.play("snare", 254 + hit / 4, 60, 0.2, 0.3 + hit * 0.07));
  stab(252, "Ab4 C5 Eb5 F5", 0.4, 3.6);
  // A half step nearer to the star, and at first almost without the others
  const near = chorus.slice(0, 8);
  comp(256, near, { up: 1, gain: 0.36 });
  near.forEach((name, bar) => {
    const at = 256 + bar * 4;
    song.play("slap", at, keyOf(chords[name][0]) + 1, 2.4, 0.5);
    song.play("slap", at + 2.5, keyOf(chords[name][0]) + 8, 1.2, 0.34);
    song.play("kick", at, 60, 0.3, 0.6);
    if (bar > 3) song.play("clap", at + 2, 60, 0.3, 0.5);
    each(4, (step) => song.play("hat", at + step + 0.5, 60, 0.1, 0.22 + bar * 0.02, { pan: -0.3 }));
  });
  sing("lead", 256, lines(refrain).slice(0, 8).join("|"), 0.64, { up: 1 });
  song.line("chime", 260, "- E6 C#6 A5 -.4 | -.8 | - D6 B5 F#5 -.4", 0.3, { up: 1, hold: 3, pan: 0.45 });
  each(8, (hit) => song.play("snare", 286 + hit / 4, 60, 0.2, 0.3 + hit * 0.08));
  // Now everybody
  groove(288, chorus, { up: 1 });
  comp(288, chorus, { up: 1, gain: 0.38 });
  drums(288, 16, { claps: true });
  sing("lead", 288, refrain, 0.76, { up: 1 });
  song.line("strings", 288, sky, 0.32, { up: 1, hold: 1.02 });
  answers(288, 1, 0.5);
  sing("sax", 288, "-.8 | -.4 E5 G5 A5 C#6 | -.8 | -.4 F#5 A5 B5 D6 | -.8 | -.8 | -.2 A5 C#6 E6.2 C#6 A5 | -.8 | -.8 | -.4 C#6 B5 A5 G5 | -.8 | -.4 D6 C#6 B5 A5 | -.8 | -.8 | - D6 E6 F#6 A6.4 | F#6.2 E6.2 D6.4", 0.46, { up: 1, pan: -0.4 });
  // The rails go on for a while.
  const home = run("G A Fm Bm Em As");
  groove(352, home, { up: 1, gain: 0.9 });
  comp(352, home, { up: 1, gain: 0.34 });
  drums(352, 6, { gain: 0.85, fill: false });
  pads(352, home, 0.16, 1);
  sing("sax", 352, "- A5 D6 E6 C#6.2 F#6.2 | E6.4 -.4 | - A5 C#6 E6 C#6.4 | D6.3 B5 F#5.4 | G5 B5 D6.2 E6.4 | D6.2 B5.2 A5.2 F#5.2", 0.56, { up: 1 });
  song.line("chime", 376, "A5.2 D6.2 E6.2 C#6.2 | F#6.8", 0.5, { up: 1, hold: 2.5 });
  song.chord("keys", 376, "D3 F#3 A3 B3 E4", 7.5, 0.42, { up: 1, roll: 0.05 });
  song.chord("strings", 376, "F#4 A4 B4 E5", 7, 0.15, { up: 1 });
  song.play("slap", 376, 39, 5, 0.6);
  song.play("kick", 376, 60, 0.3, 0.8);
  song.play("open", 376, 60, 0.5, 0.4);
});

export const KITS = { harbour, neon };
export const PIECES = [
  {
    title: "Two cranes after closing time",
    ja: "終業後のクレーン二台",
    idea: "When the harbour is empty, its two cranes dance a tango.",
    amount: 0.52,
    cover: `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#241236"/><stop offset=".6" stop-color="#a8324a"/><stop offset="1" stop-color="#f08a4b"/></linearGradient></defs><path fill="url(#s)" d="M0 0h200v200H0z"/><circle cx="100" cy="132" r="26" fill="#ffd08a"/><g fill="none" stroke="#170b1f" stroke-width="7" stroke-linejoin="round"><path d="M28 164L48 62l22 102M36 124h25M48 62l54-34M48 62L20 74"/><path d="M172 164L152 74l-22 90M164 132h-25M152 74L96 52M152 74l28 14"/></g><path d="M102 28v44M96 52v34" stroke="#170b1f" stroke-width="2"/><path fill="none" stroke="#170b1f" stroke-width="3" d="M102 72q7 5 0 10-6 1-5-5M96 86q-7 5 0 10 6 1 5-5"/><path fill="#170b1f" d="M0 160h200v40H0z"/><path stroke="#f08a4b" stroke-width="3" stroke-linecap="round" d="M76 172h48M86 181h28M94 190h12"/>`,
    ...cranes,
  },
  {
    title: "The last train and the first star",
    ja: "終電と一番星",
    idea: "City pop for a train that nobody wants to leave.",
    amount: 0.41,
    cover: `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#120b3c"/><stop offset=".62" stop-color="#6a2c91"/><stop offset="1" stop-color="#ff6f91"/></linearGradient></defs><path fill="url(#s)" d="M0 0h200v200H0z"/><path fill="#fff6c9" d="M148 22l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/><path fill="#1d1250" d="M0 120V84h18V62h22v30h14V48h26v44h12V70h24v50h16V76h20v24h16V58h18v62zM0 118h200v30H0z"/><path fill="#ffcf70" d="M24 70h5v6h-5zM60 58h5v6h-5zM68 72h5v6h-5zM98 80h5v6h-5zM138 86h5v6h-5zM174 68h5v6h-5zM182 84h5v6h-5z"/><path fill="#0e0930" d="M0 160h200v40H0z"/><path fill="#f4f1ff" d="M0 124h150q24 0 30 34H0z"/><path fill="#33d1c9" d="M0 148h178l2 6H0z"/><path fill="#ffd98a" d="M8 130h24v13H8zM40 130h24v13H40zM72 130h24v13H72zM104 130h24v13h-24z"/><path fill="#1d1250" d="M138 130h12q12 2 17 13h-29z"/><path stroke="#ff6f91" stroke-width="2" d="M0 170h200"/>`,
    ...lastTrain,
  },
];
