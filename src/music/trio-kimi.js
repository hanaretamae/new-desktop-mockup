import { TAU, analog, around, bars, blown, body, bowed, drive, filter, fixed, formed, held, hiss, knock, level, metal, mix, players, pluck, ring, samples, scatter, shaped, sides, skin, sway } from "../sound/synthesis.js";
import { compose, keyOf, keys } from "./compose.js";

const each = (count, draw) => {
  for (let index = 0; index < count; index += 1) draw(index);
};

const yesterdayHydraulics = {
  clarinet: held(0.045, 0.18, { hall: 0.32, loud: 0.18, make: (rate, hz, key) => {
    const overtones = formed(hz, [[420, 180, 1.1], [1100, 380, 0.75], [2300, 600, 0.18]], 1.25, 18);
    const reed = blown(rate, hz, { overtones, breath: 0.13, vibrato: [5.1, 7], bend: 10, seed: 1100 + key, wait: 0.18 });
    return filter(body(reed, rate, [[260, 1.2, 4], [780, 1.4, 3]]), rate, "low", 2800, 0.55);
  } }),
  trumpet: held(0.035, 0.13, { hall: 0.3, loud: 0.17, make: (rate, hz, key) => {
    const overtones = formed(hz, [[900, 400, 1.1], [1800, 600, 0.7], [3000, 1000, 0.25]], 1.05, 18);
    const brass = blown(rate, hz, { overtones, breath: 0.045, vibrato: [5.8, 7], bend: 18, seed: 1200 + key, wait: 0.12 });
    return drive(filter(brass, rate, "low", 3100, 0.65), 1.25);
  } }),
  vibes: { step: 3, touch: 0.4, release: 0.45, hall: 0.46, echo: 0.08, make: (rate, hz, key) => {
    const data = bars(rate, 3.8, hz, [[1, 1, 1], [2.01, 0.23, 0.35], [3.93, 0.13, 0.2], [8.2, 0.04, 0.08]], 1.65 * 2 ** (-(key - 72) / 32));
    return sides((side) => shaped(data.slice(), rate, (time) => 0.88 + 0.12 * Math.sin(time * TAU * 3.7 + side * 1.4)));
  } },
  piano: { step: 3, touch: 0.45, release: 0.2, hall: 0.24, make: (rate, hz, key) => {
    const data = pluck(rate, 2.8, hz, { where: 0.29, bright: 0.58, sustain: 2.4, hard: 4800, seed: 1300 + key });
    mix(data, bars(rate, 1.2, hz, [[2.003, 0.18, 1], [3.91, 0.07, 0.5]], 0.3), 0.35);
    mix(data, knock(rate, { hz: 1450, fade: 0.006, seed: 1310 + key }), 0.2);
    return body(data, rate, [[115, 1.4, 4], [330, 1.2, 3], [1900, 1.5, -2]]);
  } },
  harmonium: held(0.12, 0.25, { step: 4, hall: 0.36, loud: 0.16, make: (rate, hz, key) => {
    const data = players(rate, 4.7, hz, { count: 3, spread: 5, drift: 1.2, vibrato: [4.9, 2, 0.4], seed: 1400 + key });
    filter(data, rate, "high", 130, 0.65);
    filter(data, rate, "low", 2600, 0.6);
    return body(data, rate, [[510, 1.6, 5], [1250, 1.8, 4], [2200, 2, -3]]);
  } }),
  cello: { step: 3, touch: 0.42, release: 0.15, hall: 0.3, make: (rate, hz, key) => {
    const data = pluck(rate, 2.2, hz, { where: 0.22, bright: 0.36, sustain: 1.65, hard: 2200, seed: 1500 + key });
    mix(data, knock(rate, { hz: 520, fade: 0.009, seed: 1510 + key }), 0.16);
    return body(data, rate, [[115, 1.5, 5], [245, 1.4, 4], [740, 1.2, 2]]);
  } },
  cable: { step: 3, touch: 0.5, release: 0.12, hall: 0.08, make: (rate, hz, key) => {
    const data = pluck(rate, 3, hz, { where: 0.34, bright: 0.2, sustain: 2.7, hard: 1100, seed: 1600 + key });
    ring(data, rate, hz, 0.7, 1.7);
    mix(data, knock(rate, { hz: 310, fade: 0.012, seed: 1610 + key }), 0.2);
    return filter(body(data, rate, [[82, 1.4, 5], [176, 1.5, 3]]), rate, "low", 1050, 0.6);
  } },
  bell: { step: 2, touch: 0.35, release: 0.8, hall: 0.65, echo: 0.12, make: (rate, hz, key) => bars(rate, 4.5, hz, [[1, 1, 1], [1.006, 0.35, 0.8], [2.71, 0.22, 0.35], [5.13, 0.09, 0.16]], 2.2 * 2 ** (-(key - 69) / 36)) },
  relay: fixed(0.2, (rate) => {
    const data = knock(rate, { hz: 2850, q: 2, fade: 0.009, seconds: 0.18, seed: 1701 });
    return mix(data, bars(rate, 0.12, 1260, [[1, 0.5, 1], [1.71, 0.25, 0.5]], 0.018), 0.35);
  }),
  brush: fixed(0.16, (rate) => {
    const data = shaped(filter(hiss(rate, 0.34, 1710), rate, "band", 1950, 0.7), rate, (time) => Math.exp(-time / 0.065));
    return mix(data, knock(rate, { hz: 390, fade: 0.025, seed: 1711 }), 0.35);
  }),
  kick: fixed(0.08, (rate) => skin(rate, 0.75, 57, { fade: 0.16, bend: 0.5, hit: 0.12, tone: 650, seed: 1720 })),
  hum: around(1.2, 2.4, (rate) => sides((side) => {
    const data = samples(rate, 7);
    ring(data, rate, 60 + side * 0.15, 0.5, 30);
    ring(data, rate, 120 + side * 0.3, 0.18, 30);
    ring(data, rate, 241 + side * 0.4, 0.08, 30);
    const air = filter(hiss(rate, 7, 1730 + side), rate, "band", 4200, 8);
    return mix(data, shaped(air, rate, (time) => 0.7 + 0.3 * Math.sin(time * 1.3 + side)), 0.12);
  }), { loud: 0.12, hall: 0.1 }),
};

// Forty-eight bars: lobby, two memory songs, higher floors, blackout, free-fall, arrival.
const elevatorHarmony = [
  "Dm", "Bb", "Gm7", "A7",
  "Dm", "Bb", "Gm7", "A7", "Dm", "F", "Em", "A7",
  "Dm", "Bb", "Gm7", "A7", "Dm", "F", "Em", "A7",
  "Fsm", "Cs7", "Fsm", "Dmaj7", "Bbm", "Gb", "F7", "A7",
  "Dm", "Bb", "Gm7", "A7",
  "Dm", "Cs", "C7", "Bb", "Am7", "Ab7", "Gm7", "A7",
  "Dm", "Bb", "Gm11", "Gm11", "A7", "D", "D", "D",
];
const elevatorChords = {
  Dm: ["D2 A2", "F3 A3 D4"], Bb: ["Bb1 F2", "F3 A3 D4"], Gm7: ["G1 D2", "F3 Bb3 D4"],
  A7: ["A1 E2", "G3 C#4 E4"], F: ["F2 C3", "E3 A3 C4"], Em: ["E2 Bb2", "G3 Bb3 D4"],
  C: ["C2 G2", "E3 G3 C4"], Am7: ["A1 E2", "G3 C4 E4"], Gm11: ["G1 D2", "F3 A3 C4 D4"],
  D: ["D2 A2", "F#3 A3 D4"], Dmaj7: ["D2 A2", "F#3 A3 C#4"], Fsm: ["F#2 C#3", "A3 C#4 E4"], Cs7: ["C#2 G#2", "F3 G#3 B3"],
  Bbm: ["Bb1 F2", "Db3 F3 Ab3"], Gb: ["Gb1 Db2", "F3 Bb3 Db4"], F7: ["F1 C2", "Eb3 A3 C4"],
  Cs: ["C#2 G2", "G3 C#4 E4"], C7: ["C2 G2", "Bb3 E4 G4"], Ab7: ["Ab1 Eb2", "Gb3 C4 Eb4"],
};
const elevatorTempo = [[0, 112], [224, 112], [231, 115], [238, 119], [245, 124], [252, 129], [259, 135], [266, 142], [273, 149], [280, 154], [287, 154], [294, 154], [301, 154], [308, 150], [315, 142], [322, 116], [329, 88]];

const elevator = compose({ bar: 7, beats: 336, tempo: elevatorTempo, swing: 0.54, loose: 0.008, tail: 7, kit: "yesterdayHydraulics", mixer: { clarinet: 1.15, trumpet: 1.2, vibes: 0.65, piano: 0.75, harmonium: 0.65, cello: 0.85, cable: 0.75, bell: 0.55, relay: 0.5, brush: 0.55, kick: 0.6, hum: 0.25 } }, (song) => {
  song.play("hum", 0, 60, 27, 0.42);
  song.play("hum", 196, 60, 28, 0.5);
  song.play("hum", 324, 60, 11.5, 0.35);
  song.line("bell", 0, "A4.2 D5.2 E5.2 C5.2 F5.4", 0.52, { hold: 1.05 });
  [6.5, 13.5, 20.5, 27.5].forEach((at, index) => song.play("relay", at, 60, 0.12, 0.25 + index * 0.05, { pan: index % 2 ? 0.5 : -0.5 }));

  elevatorHarmony.forEach((name, bar) => {
    const at = bar * 7;
    const [root, fifth] = keys(elevatorChords[name][0]);
    const voices = elevatorChords[name][1];
    if (bar < 4 || (bar >= 28 && bar < 32)) {
      song.chord("piano", at + (bar % 2 ? 3.5 : 0), voices, 2.8, bar >= 28 ? 0.2 : 0.27, { roll: 0.045 });
      if (bar >= 28) song.play("piano", at, root + 12, 3.2, 0.2);
      return;
    }
    if (bar >= 46) {
      const delay = bar === 46 ? 2 : 0;
      song.chord("harmonium", at + delay, voices, (bar === 46 ? 4.5 : 6.5), bar === 47 ? 0.17 : 0.18, { roll: 0.04 });
      song.chord("piano", at + delay + 0.12, voices, bar === 46 ? 3.8 : 5.8, 0.22, { up: 12, roll: 0.08 });
      song.play("cable", at + delay, root, bar === 46 ? 4 : 6.2, 0.36);
      return;
    }
    if (bar >= 8) song.chord("harmonium", at, voices, 6.55, bar >= 40 ? 0.43 : bar >= 24 && bar < 28 ? 0.12 : 0.2, { roll: 0.018 });
    const hush = bar >= 24 && bar < 28;
    const comp = bar >= 32 ? [0.5, 2.5, 4.5, 6] : bar >= 20 && bar < 24 ? [1.5, 3, 4.5, 6] : hush ? [0, 2, 4] : bar >= 12 && bar < 20 ? [1, 3, 5] : bar % 2 ? [1.5, 4.5] : [0.5, 3.5, 5.5];
    comp.forEach((step, index) => song.chord("piano", at + step, voices, hush ? 0.9 : 0.42, (bar >= 40 ? 0.25 : hush ? 0.13 : 0.19) + (index === 0 ? 0.035 : 0), { up: 12, roll: 0.012, pan: 0.12 }));
    if (bar >= 42 && bar < 44) song.play("cable", at, root, 6.6, 0.64);
    else if (bar >= 20 && bar < 24) {
      [[0, root, 1.2, 0.5], [1.5, fifth, 0.5, 0.3], [3, root, 1.1, 0.46], [4.5, fifth, 0.5, 0.28], [6, root, 0.5, 0.25]].forEach(([step, key, len, gain]) => song.play("cable", at + step, key, len, gain));
    } else if (hush) {
      song.play("cable", at, root, 4.2, 0.34);
      song.play("cable", at + 5.5, fifth, 0.9, 0.22);
    } else if (bar >= 12 && bar < 20) {
      [[0, root, 1.3, 0.48], [2, fifth, 0.9, 0.31], [4, root, 1.3, 0.43], [6, fifth, 0.65, 0.28]].forEach(([step, key, len, gain]) => song.play("cable", at + step, key, len, gain));
    } else {
      song.play("cable", at, root, 2.15, bar >= 40 ? 0.64 : 0.48);
      song.play("cable", at + 2.5, fifth, 1.15, 0.35);
      song.play("cable", at + 4, root, 1.45, 0.43);
      song.play("cable", at + 6, fifth, 0.65, 0.28);
    }
    if (bar >= 12 && bar < 20) {
      [1, 3, 5].forEach((step) => song.play("brush", at + step, 60, 0.16, step === 3 ? 0.42 : 0.31, { pan: -0.2 }));
      [0, 4].forEach((step) => song.play("kick", at + step, 60, 0.2, step ? 0.32 : 0.4));
      if (bar % 2) song.play("relay", at + 6.5, 60, 0.1, 0.24, { pan: 0.5 });
    }
    if (bar >= 20 && bar < 24) {
      [1.5, 3.5, 6].forEach((step) => song.play("brush", at + step, 60, 0.13, step === 3.5 ? 0.4 : 0.24));
      [0, 3, 4.5].forEach((step) => song.play("kick", at + step, 60, 0.18, step === 3 ? 0.4 : 0.3));
    }
    if (hush) {
      song.play("brush", at + 3, 60, 0.2, 0.16);
      if (bar % 2) song.play("relay", at + 6.5, 60, 0.1, 0.16, { pan: 0.5 });
    }
    if (bar >= 32 && bar < 40) {
      const heat = bar - 32;
      [1, 3, 5].forEach((step) => song.play("brush", at + step, 60, 0.14, 0.36 + heat * 0.012));
      [0, 2.5, 4, 6].slice(0, heat < 2 ? 2 : heat < 5 ? 3 : 4).forEach((step) => song.play("kick", at + step, 60, 0.18, 0.36 + heat * 0.015));
      if (heat > 2) [2, 4.5, 6.5].forEach((step) => song.play("brush", at + step, 60, 0.08, 0.13, { pan: 0.35 }));
      song.play("relay", at + 6.75, 60, 0.08, 0.22 + heat * 0.015, { pan: -0.55 + heat * 0.15 });
    }
    if (bar >= 40 && bar < 45) {
      [1, 3, 5, 6.5].forEach((step) => song.play("brush", at + step, 60, 0.14, step === 6.5 ? 0.24 : 0.5));
      [0, 3.5].forEach((step) => song.play("kick", at + step, 60, 0.2, 0.58));
    }
  });

  const melodyA = [
    "A4.2 D5.2 E5.2 F5.6 -.2", "E5.2 D5.2 C5.4 A4.4 -.2",
    "G4.1 Bb4.1 D5.2 F5.4 G5.2 F5.2 E5.2", "C#5.4 E5.2 G5.2 A5.4 -.2",
    "D5.2 F5.2 A5.6 G5.2 F5.1 E5.1", "C5.4 A4.2 G4.2 A4.4 -.2",
    "Bb4.2 D5.2 G5.4 F5.2 E5.2 D5.1 C#5.1", "E5.4 G5.2 C#5.4 -.4",
  ].join(" | ");
  song.line("clarinet", 28, melodyA, 0.58, { hold: 0.94, glide: true, pan: -0.12 });
  const melodyAp = [
    "F5.2 A5.4 G5.2 F5.4 -.2", "D5.2 F5.2 A5.4 G5.2 F5.2 C6.2",
    "Bb4.2 D5.2 G5.6 A5.2 G5.1 F5.1", "E5.4 G5.2 C#6.4 -.4",
    "A5.2 G5.1 F5.1 E5.4 D5.4 C5.2", "E5.2 G5.2 C6.6 A5.2 G5.2",
    "G5.2 Bb5.2 A5.2 G5.4 F5.2 E5.1 D5.1", "G5.3 E5.3 D5.1 -.3 F#5.1 C#5.3",
  ].join(" | ");
  song.line("trumpet", 84, melodyAp, 0.53, { hold: 0.93, glide: true, pan: 0.16 });
  song.line("clarinet", 110, "E5.1 C#5.1 A4.2", 0.36, { hold: 0.9, pan: -0.3 });
  const melodyB = [
    "C#5.2 E5.1 F#5.4 A5.2 G#5.2 E5.2 -.1", "F5.2 G#5.2 B5.4 C#6.2 B5.2 G#5.2",
    "A5.2 G#5.1 F#5.1 E5.4 C#5.4 -.2", "F#5.2 A5.2 C#6.4 B5.2 A5.2 F#5.2",
    "Db5.2 F5.2 Ab5.6 Gb5.2 F5.2", "Bb4.2 Db5.2 F5.4 Ab5.2 Gb5.2 F5.2",
    "A4.2 C5.2 Eb5.4 F5.2 Eb5.2 C5.2", "G5.4 E5.2 C#5.4 D5.1 C#5.1 -.2",
  ].join(" | ");
  song.line("clarinet", 140, melodyB, 0.59, { hold: 0.94, glide: true, pan: -0.1 });

  const counterA = [
    "F4.6 E4.2 D4.4 C4.2", "C4.6 E4.2 G4.4 A4.2", "G4.6 Bb4.2 A4.2 G4.2 F4.2", "E4.4 C#4.2 A3.2 D4.1 C#4.3 -.2",
  ].join(" | ");
  song.line("cello", 112, counterA, 0.43, { hold: 0.86, pan: -0.38 });
  const counterB = [
    "A3.4 C#4.2 E4.2 F#4.4 E4.2", "G#3.4 B3.2 F4.2 G#4.4 F4.2", "F#3.4 A3.2 C#4.2 E4.4 C#4.2", "A3.4 C#4.2 F#4.2 E4.4 C#4.2",
    "F3.4 Ab3.2 Db4.2 F4.4 Eb4.2", "Db3.4 F3.2 Bb3.2 Db4.4 Bb3.2", "C3.4 Eb3.2 A3.2 C4.4 Eb4.2", "G3.4 C#4.2 E4.2 A3.4 -.2",
  ].join(" | ");
  song.line("cello", 140, counterB, 0.38, { hold: 0.85, pan: -0.35 });

  [[34, "D5.1 A5.1"], [55, "C#6.1 A5.1"], [69, "E5.1 C5.1"], [82, "A5.1 G5.1 E5.2"], [90, "A5.1 F5.1"]].forEach(([at, notes]) => {
    song.line("vibes", at, notes, 0.32, { hold: 1.1, pan: 0.35 });
  });
  song.play("vibes", 146.5, keyOf("A5"), 0.4, 0.25, { pan: 0.35 });
  song.line("clarinet", 196, "-.4 F5.4 E5.2 D5.4 | -.2 D5.3 F5.3 A5.4 G5.2 | -.4 Bb4.4 D5.4 G5.2 | E5.4 C#5.4 A4.4 -.2", 0.43, { hold: 0.96, glide: true });

  const falling = [
    "D5.2 F5.2 A5.2 G5.2 F5.2 E5.2 D5.2", "C#5.2 E5.2 G5.2 A5.2 G5.2 E5.2 C#5.2",
    "C5.2 E5.2 G5.2 Bb5.2 A5.2 G5.2 E5.2", "F5.2 A5.2 C6.2 D6.2 C6.2 A5.2 F5.2",
    "A5.2 G5.2 E5.2 C5.2 D5.2 E5.2 G5.2", "Gb5.2 F5.2 Eb5.2 C5.2 Bb4.2 C5.2 Eb5.2",
    "G5.2 Bb5.2 A5.2 G5.2 F5.2 D5.2 Bb4.2", "C#5.2 E5.2 G5.2 A5.2 G5.2 E5.2 C#5.2",
  ].join(" | ");
  song.line("trumpet", 224, falling, 0.48, { hold: 0.82, pan: 0.12 });
  each(8, (index) => {
    const at = 224 + index * 7;
    const notes = keys(elevatorChords[elevatorHarmony[32 + index]][1]);
    notes.forEach((note, step) => song.play("vibes", at + (index % 2 ? 0.5 : 0) + step * (index % 2 ? 0.5 : 1), note + 12, index % 2 ? 0.38 : 0.75, 0.22, { pan: 0.38 }));
  });

  [[280, "D5 F5 A5"], [308, "A4 C#5 E5"], [315, "D5 F#5 A5"]].forEach(([at, notes]) => song.chord("bell", at, notes, 2.4, 0.24, { roll: 0.09, pan: 0.25 }));
  song.line("trumpet", 280, "D6.4 C6.2 A5.2 F5.4 G5.2 | A5.4 F5.2 D5.2 C5.4 D5.2", 0.66, { hold: 0.96, glide: true });
  const arrivalTheme = "A4.4 D5.4 E5.4 C5.4 F5.8 -.4";
  song.line("trumpet", 294, arrivalTheme, 0.68, { hold: 0.98, pan: 0.1 });
  song.line("clarinet", 294, arrivalTheme, 0.48, { up: -12, hold: 0.98, pan: -0.2 });
  song.line("bell", 296, "A5.2 D6.2 E6.2 C6.2 F6.4 -.16", 0.25, { hold: 1.05, pan: 0.35 });
  song.line("harmonium", 294, "D4.6 C4.2 A3.2 F3.4 | G3.6 A3.2 C4.2 D4.4 | E4.6 G4.2 C#4.2 E4.4 | F#4.6 E4.2 D4.2 A3.4", 0.22, { hold: 0.95, pan: -0.08 });
  song.line("trumpet", 308, "E5.4 G5.2 C#6.2 B5.2 A5.2 G5.2 | F#5.4 E5.2 D5.2 A4.6", 0.58, { hold: 0.95, glide: true });
  song.line("vibes", 324, "A4.2 D5.2 F#5.4 E5.2 | D5.8 -.6", 0.34, { hold: 1.3, pan: 0.25 });
  song.chord("bell", 329, "D5 F#5 A5", 5.5, 0.24, { roll: 0.22 });
  song.play("relay", 335.5, 60, 0.12, 0.32, { pan: -0.45 });
});

const thunderLedger = {
  harpsichord: { step: 2, touch: 0.38, release: 0.12, hall: 0.25, make: (rate, hz, key) => {
    const data = pluck(rate, 2.2, hz, { where: 0.16, bright: 0.72, sustain: 1.8, hard: 6500, seed: 2100 + key });
    mix(data, pluck(rate, 1.1, hz * 2.003, { where: 0.21, bright: 0.62, sustain: 0.8, hard: 7000, seed: 2110 + key }), 0.16);
    mix(data, knock(rate, { hz: 2600, fade: 0.004, seed: 2120 + key }), 0.16);
    return body(data, rate, [[180, 1.2, 3], [850, 1.5, 3], [2800, 1.2, 2]]);
  } },
  cello: held(0.055, 0.2, { hall: 0.36, loud: 0.17, make: (rate, hz, key) => bowed(rate, hz, { count: 2, spread: 6, vibrato: [5.1, 10, 0.45], drift: 2, seconds: 4.7, seed: 2200 + key, hair: 0.035 }) }),
  organ: held(0.08, 0.2, { step: 4, hall: 0.4, loud: 0.15, make: (rate, hz, key) => {
    const data = players(rate, 4.7, hz, { count: 3, spread: 4, drift: 1, vibrato: [4.8, 2, 0.6], seed: 2300 + key });
    filter(data, rate, "high", 110, 0.65);
    filter(data, rate, "low", 2500, 0.6);
    return body(data, rate, [[440, 1.4, 4], [980, 1.6, 5], [1900, 2, 2]]);
  } }),
  sub: held(0.015, 0.12, { hall: 0.02, loud: 0.22, make: (rate, hz, key) => {
    const data = analog(rate, 4.7, hz, { count: 2, spread: 3, open: 420, closed: 75, time: 0.28, q: 1.1, vibrato: [4, 0, 0], seed: 2400 + key });
    ring(data, rate, hz, 0.8, 2.5);
    return filter(data, rate, "low", 520, 0.6);
  } }),
  bells: { step: 3, touch: 0.35, release: 0.75, hall: 0.65, echo: 0.1, make: (rate, hz, key) => bars(rate, 4.2, hz, [[1, 1, 1], [1.004, 0.3, 0.9], [2.37, 0.25, 0.4], [4.81, 0.1, 0.15]], 2 * 2 ** (-(key - 72) / 34)) },
  kick: fixed(0.06, (rate) => {
    const data = skin(rate, 0.65, 52, { fade: 0.13, bend: 0.65, hit: 0.16, tone: 850, seed: 2500 });
    return drive(data, 1.45);
  }),
  snare: fixed(0.15, (rate) => {
    const data = shaped(filter(hiss(rate, 0.32, 2510), rate, "band", 2200, 0.65), rate, (time) => Math.exp(-time / 0.045));
    mix(data, skin(rate, 0.3, 185, { fade: 0.055, bend: 0.15, hit: 0.1, seed: 2511 }), 0.5);
    return drive(data, 1.35);
  }),
  hats: fixed(0.04, (rate) => shaped(filter(hiss(rate, 0.1, 2520), rate, "high", 6900, 0.7), rate, (time) => Math.exp(-time / 0.018))),
  rain: around(2.5, 3, (rate) => sides((side) => {
    const data = scatter(rate, 90, 2600 + side, (next) => knock(rate, { hz: 2400 + next() * 4500, q: 1.4, fade: 0.008, seconds: 0.06, seed: 2610 + Math.floor(next() * 1000) }));
    return filter(data, rate, "high", 1300, 0.6);
  }), { loud: 0.13, hall: 0.2 }),
  thunder: fixed(0.7, (rate) => {
    const data = metal(rate, 4.5, { from: 48, to: 260, count: 20, fade: 2.1, seed: 2700, wash: 0.7 });
    const air = shaped(filter(hiss(rate, 4.5, 2701), rate, "low", 420, 0.7), rate, (time) => Math.min(1, time / 0.08) * Math.exp(-time / 1.2));
    return drive(mix(data, air, 0.7), 1.2);
  }, { loud: 0.45 }),
  crackle: fixed(0.18, (rate) => {
    const data = samples(rate, 0.4);
    [0, 0.037, 0.091, 0.18, 0.26].forEach((at, index) => mix(data, knock(rate, { hz: 3300 + index * 730, q: 2.5, fade: 0.004, seconds: 0.035, seed: 2710 + index }), 0.7 - index * 0.08, Math.floor(at * rate)));
    return data;
  }),
};

// Ninety-six bars: rain, fugue, modulation, eye, recapitulation, double fugue, power cut.
const thunderHarmony = [
  "Bm", "Bm", "G", "Fs7",
  "Bm", "G", "Em", "Fs7", "Bm", "G", "Em", "Fs7", "Bm", "D", "G", "Csh", "Fs7", "Fs7", "Bm", "Bm",
  "D", "Bm", "G", "A7", "D", "Fsm", "Bm", "E7", "A", "Fsm", "Csm", "Fs7", "Bm", "G", "Em", "Fs7",
  "Bm", "G", "Em", "BmF", "D", "G", "Em", "Fs7",
  "Bm", "G", "Em", "Fs7", "Bm", "D", "G", "Csh", "Fs7", "Bm", "Em", "G", "Csh", "Fs7", "Bm", "Fs7",
  "Bm", "G", "Em", "Fs7", "Bm", "D", "G", "Csh", "Fs7", "Bm", "Em", "G", "Csh", "Fs7", "Bm", "Bm",
  "Bm", "G", "Em", "Fs7", "D", "G", "Fs7", "Bm",
  "Bm", "G", "Em", "Bm", "D", "G", "Em", "Fs7", "Bm", "G", "Bm", "Bm",
];
const thunderChords = {
  Bm: ["B1 F#2", "D3 F#3 B3"], G: ["G1 D2", "D3 G3 B3"], Em: ["E1 B1", "D3 G3 B3"],
  Fs7: ["F#1 C#2", "E3 A#3 E4"], D: ["D2 A2", "F#3 A3 F#4"], Csh: ["C#2 G2", "B2 E3 G3"],
  A7: ["A1 E2", "G3 C#4 E4"], Fsm: ["F#1 C#2", "E3 A3 C#4"], E7: ["E1 B1", "D3 G#3 B3"],
  A: ["A1 E2", "E3 G#3 C#4"], Csm: ["C#2 G#2", "B2 E3 G#3"], BmF: ["F#1 B1", "D3 F#3 B3"],
};
const subject = "F#4.2 B4.2 C#5.2 A4.2 D5.4 E5.2 C#5.2";
const answer = "B3.2 E4.2 F#4.2 D4.2 G4.4 A4.2 F#4.2";
const inversion = "B3.2 E4.2 D4.2 F#4.2 B3.4 C#4.2 D4.2";
const counter = "D5.2 C#5.2 B4.2 A4.2 | G4.1 A4.1 B4.1 C#5.1 D5.4";

const thunder = compose({ bar: 4, beats: 384, tempo: [[0, 168], [372, 156], [380, 132]], loose: 0.003, tail: 6, kit: "thunderLedger", mixer: { harpsichord: 1.35, cello: 0.95, organ: 0.6, sub: 0.75, bells: 0.5, kick: 0.55, snare: 0.55, hats: 1.3, rain: 1, thunder: 0.35, crackle: 1.1 } }, (song) => {
  song.play("rain", 0, 60, 383, 0.38);
  [[0, 0.42], [30, 0.25], [76, 0.24], [144, 0.2], [224, 0.25], [240, 0.38], [296, 0.36], [328, 0.28], [376, 0.18]].forEach(([at, gain]) => song.play("thunder", at, 60, 3.5, gain, { pan: at % 3 ? 0.35 : -0.35 }));
  [[3.5, 0.35], [79.5, 0.3], [143.5, 0.24], [232.5, 0.3], [331.75, 0.6], [332.25, 0.35]].forEach(([at, gain]) => song.play("crackle", at, 60, 0.3, gain, { pan: 0.5 }));

  thunderHarmony.forEach((name, bar) => {
    const at = bar * 4;
    const [root, fifth] = keys(thunderChords[name][0]);
    const voices = thunderChords[name][1];
    if (bar < 4 || (bar >= 4 && bar < 20) || (bar >= 60 && bar < 84) || bar >= 90) {
      const gain = bar < 4 ? 0.1 : bar >= 90 ? Math.max(0.055, 0.18 - (bar - 90) * 0.022) : bar >= 60 ? 0.21 : 0.16;
      song.chord("organ", at, voices, 3.75, gain, { roll: 0.014 });
    } else if ((bar >= 20 && bar < 36) || (bar >= 44 && bar < 60)) {
      [0.5, 2.5].filter((step) => bar !== 59 || step < 2).forEach((step) => song.chord("organ", at + step, voices, 0.62, bar >= 52 ? 0.18 : 0.14, { roll: 0.009, pan: -0.12 }));
    } else if (bar === 36 || bar === 39) song.chord("organ", at, voices, 3.6, 0.08, { roll: 0.03 });

    if (bar >= 4 && bar < 10 || bar >= 12 && bar < 20) {
      song.play("sub", at, root, 3.45, 0.3);
    } else if ((bar >= 20 && bar < 36) || (bar >= 44 && bar < 83)) {
      const gain = bar >= 60 ? 0.5 : bar >= 52 ? 0.43 : 0.37;
      // The bass answers the drums; now and then it slides up from below.
      const steps = [
        [[0, root, 0.9, 1], [1.5, fifth, 0.4, 0.65], [2.75, root, 1, 0.9]],
        [[0, root, 0.45, 1], [0.75, root, 0.6, 0.7], [2.5, root + 12, 0.9, 0.75, -5]],
        [[0, root, 1.3, 1], [1.75, root, 0.4, 0.6], [2.75, fifth, 0.9, 0.8]],
        [[0, root, 0.7, 1], [1.25, fifth, 0.4, 0.6], [2, root + 12, 0.7, 0.7, -12], [3.25, root, 0.5, 0.8]],
      ][bar % 4];
      steps.filter(([step]) => bar !== 59 || step < 2.5).forEach(([step, key, len, loud, slide]) => song.play("sub", at + step, key, len, gain * loud, slide ? { slide } : {}));
    } else if (bar >= 36 && bar < 44) song.play("sub", at, root, 3.6, 0.19);
    else if (bar >= 84 && bar < 92) song.play("sub", at, root, 3.4, Math.max(0.1, 0.25 - (bar - 84) * 0.017));
    else if (bar >= 92) song.play("sub", at, root, 3.8, Math.max(0.08, 0.2 - (bar - 92) * 0.035));

    if (bar >= 12 && bar < 16) {
      each(8, (step) => song.play("hats", at + step / 2, 60, 0.06, step % 2 ? 0.15 : 0.24, { pan: 0.3 }));
    }
    // Broken beats: four bars in rotation, light strokes between the heavy ones
    if ((bar >= 16 && bar < 36) || (bar >= 44 && bar < 83)) {
      const full = bar >= 20 && !(bar >= 44 && bar < 48);
      const loud = bar >= 60 ? 1.25 : 1;
      const fill = full && bar % 8 === 3;
      const [kicks, strokes, ghosts] = !full ? [[0, 2.5], [1, 3], []] : [
        [[0, 0.5, 2.5, 2.75], [1, 3], [1.75, 2.25, 3.75]],
        [[0, 0.5, 2.5], [1, 3], [0.75, 1.75, 2.25]],
        [[0, 0.5, 2.5], [1, 3.5], [1.75, 2.25, 2.75]],
        [[0, 2.25, 2.5], [1, 3.5], [0.25, 1.75, 3.75]],
      ][bar % 4];
      // Before the drop everything holds its breath for a beat.
      const until = bar === 59 ? 3 : fill ? 2.5 : 4;
      kicks.filter((step) => step < until).forEach((step) => song.play("kick", at + step, 60, 0.16, (step ? 0.38 : 0.46) * loud));
      strokes.filter((step) => step < until).forEach((step) => song.play("snare", at + step, 60, 0.14, 0.42 * loud, { pan: -0.08 }));
      ghosts.filter((step) => step < until).forEach((step) => song.play("snare", at + step, 62, 0.07, 0.13 * loud, { pan: 0.12 }));
      if (fill) each(6, (index) => song.play("snare", at + 2.5 + index / 4, 60 + (index % 3) * 2, 0.07, 0.2 + index * 0.05, { pan: -0.4 + index * 0.16 }));
      each(full ? 16 : 4, (step) => {
        const time = full ? step / 4 : step;
        if (time >= until || (full && [3, 7, 10, 13].includes(step))) return;
        song.play("hats", at + time, 60, 0.055, (time % 1 === 0.5 ? 0.3 : time % 0.5 ? 0.1 : 0.2) * loud, { pan: 0.28 });
      });
    }
  });

  song.line("harpsichord", 8, subject, 0.47, { hold: 0.9, pan: -0.1 });
  song.line("harpsichord", 16, subject, 0.54, { hold: 0.9, pan: -0.12 });
  song.line("cello", 24, answer, 0.48, { hold: 0.96, glide: true, pan: -0.28 });
  song.line("harpsichord", 24, counter, 0.37, { hold: 0.84, pan: 0.18 });
  song.line("organ", 32, subject, 0.24, { up: 12, hold: 0.97, pan: 0.12 });
  song.line("cello", 32, counter, 0.31, { up: -12, hold: 0.92, pan: -0.3 });
  song.line("sub", 40, subject, 0.43, { up: -12, hold: 0.92 });
  song.line("harpsichord", 40, counter, 0.38, { hold: 0.84, pan: 0.2 });
  const episode = [
    "F#5.2 D5.1 B4.2 A4.1 B4.2", "A4.2 C#5.1 D5.2 F#5.1 E5.2", "D5.2 G5.1 B5.2 A5.1 G5.2", "G5.2 E5.1 C#5.2 B4.1 C#5.2",
    "A#4.2 C#5.1 E5.2 G5.1 F#5.2", "E5.2 C#5.1 A#4.2 C#5.1 E5.2", "F#5.3 E5.1 D5.2 B4.2", "D5.2 F#5.2 B5.4",
  ].join(" | ");
  song.line("harpsichord", 48, episode, 0.46, { hold: 0.86, pan: 0.08 });

  const development = [
    "A4.2 C#5.1 D5.2 F#5.3", "E5.2 D5.2 C#5.2 B4.2", "D5.2 F#5.1 G5.2 B5.3", "A5.2 G5.2 E5.2 C#5.2",
    "F#5.2 E5.1 D5.2 C#5.3", "C#5.2 E5.2 F#5.2 A5.2", "B4.2 D5.1 F#5.2 A5.3", "G#5.2 F#5.2 E5.2 D5.2",
    "C#5.2 E5.1 G#5.2 B5.3", "A5.2 C#5.2 E5.2 F#5.2", "E5.2 G#5.1 B5.2 C#6.3", "A#5.2 E5.2 C#5.2 A#4.2",
    "D5.3 C#5.1 B4.2 A4.2", "B4.2 D5.2 G5.2 F#5.2", "G5.3 F#5.1 E5.2 D5.2", "E5.2 C#5.2 A#4.2 -.2",
  ].join(" | ");
  song.line("harpsichord", 80, development, 0.52, { hold: 0.85, pan: 0.06 });
  [20, 24, 28, 32].forEach((bar, index) => {
    const at = bar * 4 + 3.25;
    song.line("bells", at, ["B4.1 D5.1 F#5.1", "A4.1 C#5.1 E5.1", "B4.1 D5.1 G5.1", "C#5.1 E5.1 A#5.1"][index], 0.25, { hold: 0.8, pan: 0.45 });
  });

  song.line("cello", 144, "F#3.4 B3.4 C#4.4 A3.4 D4.8 E4.4 C#4.4", 0.43, { hold: 0.98, glide: true, pan: -0.2 });
  song.line("harpsichord", 160, "B4.4 D5.2 C#5.2 | B4.4 A4.2 F#4.2 | G4.4 A4.2 B4.2 | A#4.4 C#5.2 F#5.2", 0.36, { hold: 1.1, pan: 0.2 });
  song.chord("bells", 172, "F#5 C#6", 3, 0.18, { roll: 0.3 });

  song.line("harpsichord", 176, subject, 0.54, { hold: 0.9, pan: -0.1 });
  song.line("cello", 184, inversion, 0.45, { hold: 0.95, glide: true, pan: -0.28 });
  song.line("harpsichord", 184, counter, 0.35, { hold: 0.85, pan: 0.2 });
  const rebuild = [
    "C#5.2 E5.2 F#5.2 A#5.2", "B5.3 A5.1 F#5.2 D5.2", "G5.2 B5.2 A5.2 G5.2", "F#5.3 E5.1 D5.2 B4.2",
    "E5.2 G5.2 B5.2 C#6.2", "A#5.2 G5.2 E5.2 C#5.2", "D5.2 F#5.2 B5.2 D6.2", "C#6.3 A#5.1 E5.2 C#5.2",
  ].join(" | ");
  song.line("harpsichord", 208, rebuild, 0.52, { hold: 0.86, pan: 0.08 });

  song.line("harpsichord", 240, subject, 0.58, { hold: 0.9, pan: 0.18 });
  song.line("cello", 240, inversion, 0.5, { hold: 0.96, glide: true, pan: -0.3 });
  song.line("harpsichord", 248, "B4.2 E5.2 F#5.2 D5.2 G5.4 A5.2 F#5.2", 0.56, { hold: 0.88, pan: 0.18 });
  song.line("cello", 248, "E4.2 A3.2 G3.2 B3.2 E3.4 F#3.2 G3.2", 0.47, { hold: 0.95, glide: true, pan: -0.3 });
  const peak = [
    "D6.4 C#6.2 B5.2", "A5.4 C#6.2 D6.2", "B5.4 D6.2 G6.2", "E6.4 C#6.2 B5.2",
    "A#5.4 C#6.2 E6.2", "D6.4 B5.2 F#5.2", "G5.4 B5.2 D6.2", "B5.4 A5.2 G5.2",
    "E5.4 G5.2 B5.2", "A#5.4 E5.2 C#5.2", "D5.4 F#5.2 B5.2", "B4.8",
  ].join(" | ");
  song.line("harpsichord", 256, peak, 0.57, { hold: 0.9, pan: 0.1 });
  [60, 64, 68, 72].forEach((bar, index) => song.chord("bells", bar * 4 + 3, index % 2 ? "F#5 B5 D6" : "B4 D5 F#5", 1.4, 0.25, { roll: 0.07, pan: 0.35 }));

  // Stretto: three voices, each a bar behind the other, before the power goes
  song.line("harpsichord", 304, subject, 0.58, { up: 12, hold: 0.9, pan: 0.18 });
  song.line("cello", 308, subject, 0.52, { hold: 0.96, glide: true, pan: -0.3 });
  song.line("bells", 312, subject, 0.42, { up: 12, hold: 1.05, pan: 0.35 });
  song.line("harpsichord", 312, "G5.1 F#5.1 G5.1 B5.1 E5.1 F#5.1 G5.1 B5.1 | A#5.1 G5.1 F#5.1 E5.1 C#5.1 E5.1 F#5.1 A#5.1", 0.5, { hold: 0.86, pan: 0.1 });
  song.line("harpsichord", 320, "F#5.2 A5.2 D6.4 | B5.2 D6.2 G6.4 | F#6.2 E6.2 C#6.2 A#5.2", 0.6, { hold: 0.92, pan: 0.12 });
  song.line("cello", 320, "D4.4 F#4.4 | G4.4 D4.4 | C#4.4 E4.4", 0.5, { hold: 0.96, glide: true, pan: -0.3 });

  song.line("bells", 336, subject, 0.4, { up: 12, hold: 1.05, pan: 0.15 });
  song.line("harpsichord", 344, "E5.4 D5.2 B4.2 | F#4.4 A4.2 B4.2 | A4.4 F#4.2 E4.2 | D4.8", 0.32, { hold: 1.15, pan: -0.15 });
  song.line("cello", 360, "G3.4 B3.2 D4.2 | C#4.4 A#3.2 E4.2 | B3.8", 0.29, { hold: 0.98, glide: true });
  song.chord("harpsichord", 368, "B3 D4 F#4 B4", 3.4, 0.25, { roll: 0.11 });
  song.chord("bells", 376, "F#5 B5", 4.5, 0.2, { roll: 0.4 });
  song.chord("harpsichord", 380, "B3 D4 F#4 B4 D5", 5.2, 0.22, { roll: 0.18 });
  song.play("bells", 383, keyOf("B5"), 3.5, 0.2);
});

const elevatorCover = `<rect width="200" height="200" fill="#11182b"/><path fill="#b99052" d="M18 12h164v176H18z"/><path fill="#202b43" d="M25 19h150v163H25z"/><path fill="#e8c98c" d="M35 30h130v145H35z"/><path fill="#59637a" d="M39 34h58v137H39zM103 34h58v137h-58z"/><path fill="#2b354d" d="M97 34h6v137h-6z"/><path fill="#f2d9a0" d="M100 47 79 125h42z"/><circle cx="100" cy="151" r="19" fill="#cf7c5c"/><path fill="#11182b" d="M25 19h150v15H25z"/><path stroke="#e8c98c" stroke-width="3" d="M53 26h94"/><circle cx="100" cy="26" r="4" fill="#cf7c5c"/><path fill="#b99052" d="M12 188h176v6H12z"/>`;
const thunderCover = `<rect width="200" height="200" fill="#111823"/><path fill="#26374a" d="M0 142 38 112l28 18 37-43 35 31 62-45v127H0z"/><path fill="#e8d68a" d="m112 14-45 82h32l-20 74 66-98h-35l30-58z"/><path fill="#d7e0df" d="M24 24h42v112l-12-9-10 9-10-9-10 9z"/><path stroke="#26374a" stroke-width="4" d="M32 42h25M32 56h18M32 78h25M32 92h14M32 106h25"/><path fill="#81a7b5" d="M0 177h200v23H0z"/><path stroke="#d7e0df" stroke-width="2" d="m13 155-7 20m154-29-8 25m31-5-5 16"/>`;

export const KITS = { yesterdayHydraulics, thunderLedger };
export const PIECES = [
  { title: "The Elevator to Yesterday", ja: "昨日ゆきのエレベーター", idea: "A sentimental Art-Deco lift falls through seven-beat memories before arriving where it began.", amount: 0.68, cover: elevatorCover, ...elevator },
  { title: "Thunder, Itemized", ja: "雷の明細書", idea: "A B-minor fugue escapes into drum-and-bass, then itemizes the damage after the power fails.", amount: 0.82, cover: thunderCover, ...thunder },
];
