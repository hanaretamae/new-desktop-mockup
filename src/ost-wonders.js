// "Small Wonders OST": six pieces composed for this desktop. Every piece has
// its own three or four voices in audio.js, chosen to suit that piece, plus
// neutral noise and air. compose.js explains the notation.
import { compose, keyOf, keys } from "./compose.js";

const each = (count, draw) => {
  for (let index = 0; index < count; index += 1) draw(index);
};

// ---------- 1. Copper Meadow ----------
// A warm F major sunrise in 4/4. Meadow harp, copper horn and clover pad;
// a brighter middle and a last verse lifted a whole tone to G major.
const meadow = compose({ bar: 4, beats: 160, tempo: [[0, 84], [16, 92], [48, 94], [80, 96], [112, 100], [144, 90], [152, 72]], tail: 5 }, (song) => {
  const chords = {
    F: { root: "F2", pad: "F3 A3 C4", arp: "F3 C4 F4 A4 C5 F5" },
    Bb: { root: "Bb2", pad: "Bb3 D4 F4", arp: "Bb2 F3 Bb3 D4 F4 Bb4" },
    C: { root: "C2", pad: "C3 E3 G3", arp: "C3 G3 C4 E4 G4 C5" },
    Dm: { root: "D2", pad: "D3 F3 A3", arp: "D3 A3 D4 F4 A4 D5" },
    Gm: { root: "G2", pad: "G3 Bb3 D4", arp: "G3 D4 G4 Bb4 D5 G5" },
    C7: { root: "C2", pad: "E3 G3 Bb3", arp: "C3 G3 Bb3 E4 G4 C5" },
  };
  const intro = ["F", "Bb", "F", "C"];
  const verse = ["F", "Bb", "F", "C", "Dm", "Bb", "C", "F"];
  const lift = ["Dm", "Bb", "F", "C", "Dm", "Bb", "C7", "F"];
  const coda = ["F", "Bb", "C", "F"];
  const tuneA = "C5.2 F5.2 A5.2 G5.1 F5.1 | D5.2 F5.2 Bb5.2 A5.1 F5.1 | C5.1 F5.1 A5.2 G5.1 F5.1 C5.2 | E5.2 G5.2 C6.2 Bb5.1 G5.1 | F5.2 A5.2 D6.2 C6.1 A5.1 | Bb5.2 F5.2 D5.2 F5.2 | E5.1 G5.1 Bb5.2 A5.1 G5.1 E5.2 | F5.4 A5.2 C6.2";
  const tuneA2 = "F5.1 G5.1 A5.2 C6.2 A5.2 | Bb5.2 A5.1 G5.1 F5.2 D5.2 | C5.1 D5.1 F5.2 A5.2 G5.2 | G5.1 A5.1 G5.1 E5.1 C5.2 E5.2 | D5.1 F5.1 A5.2 D6.2 C6.2 | Bb5.2 G5.2 F5.2 D5.2 | E5.1 G5.1 C6.2 Bb5.1 A5.1 G5.1 E5.1 | F5.6 C5.2";
  const tuneB = "A5.2 D6.2 C6.1 A5.1 F5.2 | Bb5.2 D6.2 C6.1 Bb5.1 F5.2 | A5.2 C6.2 A5.1 G5.1 F5.2 | G5.2 C6.2 Bb5.1 G5.1 E5.2 | F5.2 A5.2 D6.2 E6.1 D6.1 | D6.2 Bb5.2 F5.2 G5.1 A5.1 | E5.2 G5.2 Bb5.2 A5.1 G5.1 | F5.4 C6.2 A5.2";
  const padBar = (at, name, gain, up = 0) => song.chord("cloverPad", at, chords[name].pad, 4.15, gain, { up });
  const harpBar = (at, name, gain, up = 0, pattern = [0, 1, 2, 3, 4, 3, 2, 1]) => {
    const names = keys(chords[name].arp);
    pattern.forEach((tone, index) => song.play("meadowHarp", at + index * 0.5, names[tone] + up, 1.25, gain * (index === 0 ? 1.1 : 0.85), { pan: index % 2 ? 0.35 : -0.3 }));
  };
  const lowBar = (at, name, gain, up = 0) => {
    const root = keyOf(chords[name].root) + up;
    song.play("meadowHarp", at, root, 1.8, gain, { pan: -0.15 });
    song.play("meadowHarp", at + 2, root + 7, 1.5, gain * 0.72, { pan: -0.15 });
  };
  const drums = (at, level) => {
    song.play("kick", at, 40, 0.4, 0.13 + level * 0.055, { to: 27 });
    song.play("kick", at + 2.5, 39, 0.35, 0.09 + level * 0.04, { to: 27 });
    for (const beat of [1, 3]) {
      song.play("noise", at + beat, 2100, 0.11, 0.035 + level * 0.015, { pan: 0.2 });
      song.play("noise", at + beat, 5600, 0.06, 0.016 + level * 0.008, { pan: -0.2 });
    }
    each(8, (step) => song.play("noise", at + step * 0.5, 9300, 0.05, step % 2 ? 0.014 : 0.025, { pan: 0.35 }));
  };
  song.play("air", 0, 360, 18, 0.04, { to: 1300, pan: -0.35 });
  intro.forEach((name, bar) => {
    const at = bar * 4;
    padBar(at, name, 0.052);
    harpBar(at, name, 0.085, 0, [0, 1, 2, 3, 4, 3]);
    if (bar >= 2) lowBar(at, name, 0.12);
  });
  verse.forEach((name, bar) => {
    const at = 16 + bar * 4;
    padBar(at, name, 0.046);
    harpBar(at, name, 0.088);
    lowBar(at, name, 0.14);
    drums(at, 0.4);
  });
  song.line("copperHorn", 16, tuneA, 0.15, { unit: 0.5, hold: 1.14, pan: 0.05 });
  verse.forEach((name, bar) => {
    const at = 48 + bar * 4;
    padBar(at, name, 0.05);
    harpBar(at, name, 0.082, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    lowBar(at, name, 0.145);
    drums(at, 0.75);
    each(8, (step) => song.play("meadowHarp", at + step * 0.5 + 0.25, keys(chords[name].arp)[[2, 3, 4, 5, 4, 3, 2, 1][step]], 0.7, 0.025, { pan: step % 2 ? 0.4 : -0.4 }));
  });
  song.line("copperHorn", 48, tuneA2, 0.15, { unit: 0.5, hold: 1.14, pan: 0.05 });
  song.line("copperHorn", 48, tuneA2, 0.06, { unit: 0.5, hold: 1.14, up: -12, pan: -0.25 });
  song.play("air", 80, 500, 16, 0.05, { to: 2000, pan: 0.35 });
  lift.forEach((name, bar) => {
    const at = 80 + bar * 4;
    padBar(at, name, 0.05);
    harpBar(at, name, 0.085, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    lowBar(at, name, 0.15);
    drums(at, 1);
    if (bar === 0 || bar === 4) song.play("noise", at, 6300, 1.7, 0.055, { pan: -0.25 });
  });
  song.line("copperHorn", 80, tuneB, 0.155, { unit: 0.5, hold: 1.14, pan: 0.05 });
  song.line("copperHorn", 80, tuneB, 0.065, { unit: 0.5, hold: 1.14, up: -12, pan: -0.25 });
  verse.forEach((name, bar) => {
    const at = 112 + bar * 4;
    padBar(at, name, 0.052, 2);
    harpBar(at, name, 0.09, 2, [0, 1, 2, 3, 4, 5, 4, 3]);
    lowBar(at, name, 0.16, 2);
    drums(at, 1.25);
    each(8, (step) => song.play("meadowHarp", at + step * 0.5 + 0.25, keys(chords[name].arp)[[3, 4, 5, 4, 3, 2, 1, 2][step]] + 2, 0.7, 0.026, { pan: step % 2 ? 0.4 : -0.4 }));
    if (bar === 0 || bar === 4) song.play("noise", at, 6500, 1.8, 0.06, { pan: -0.25 });
  });
  song.line("copperHorn", 112, tuneA, 0.16, { unit: 0.5, hold: 1.14, up: 2, pan: 0.05 });
  song.line("copperHorn", 112, tuneA, 0.07, { unit: 0.5, hold: 1.14, up: -10, pan: -0.25 });
  song.play("air", 144, 1200, 16, 0.045, { to: 350, pan: -0.3 });
  coda.forEach((name, bar) => {
    const at = 144 + bar * 4;
    padBar(at, name, 0.052, 2);
    if (bar < 3) {
      harpBar(at, name, 0.08, 2, [0, 1, 2, 3, 4, 3]);
      lowBar(at, name, 0.12, 2);
    }
  });
  song.line("copperHorn", 144, "C5.2 F5.2 A5.2 G5.1 F5.1 | D5.2 F5.2 Bb5.2 A5.1 F5.1 | E5.2 G5.2 C6.2 Bb5.1 G5.1 | F5.8", 0.135, { unit: 0.5, hold: 1.35, up: 2, pan: 0.05 });
  song.chord("meadowHarp", 156, "F2 C3 F3 A3 C4 F4", 5.5, 0.09, { roll: 0.08, up: 2 });
  song.chord("cloverPad", 156, "F3 A3 C4", 5, 0.05, { up: 2 });
});

// ---------- 2. Juniper Caravan ----------
// A 9/8 caravan dance in A phrygian dominant (three dotted beats per bar):
// oud, ney and darbuka only, with a bright B section and a long coda.
const juniper = compose({ bar: 4.5, beats: 216, tempo: [[0, 128], [18, 144], [72, 148], [126, 154], [180, 144], [207, 122], [211, 84]], tail: 5 }, (song) => {
  const chords = {
    A: { root: "A2", pad: "A3 C#4 E4", arp: "A3 E4 A4 C#5 E5 A5" },
    Bb: { root: "Bb2", pad: "Bb3 D4 F4", arp: "Bb2 F3 Bb3 D4 F4 Bb4" },
    Gm: { root: "G2", pad: "G3 Bb3 D4", arp: "G3 D4 G4 Bb4 D5 G5" },
    Dm: { root: "D2", pad: "D3 F3 A3", arp: "D3 A3 D4 F4 A4 D5" },
    F: { root: "F2", pad: "F3 A3 C4", arp: "F3 C4 F4 A4 C5 F5" },
    Em: { root: "E2", pad: "E3 G3 B3", arp: "E3 B3 E4 G4 B4 E5" },
  };
  const intro = ["A", "A", "Bb", "A"];
  const verse = ["A", "Bb", "A", "Gm", "Dm", "Bb", "F", "Em", "Dm", "Gm", "Bb", "A"];
  const lift = ["F", "Gm", "A", "Dm", "F", "Bb", "Gm", "A", "Bb", "F", "Em", "A"];
  const coda = ["A", "A", "Bb", "A", "Dm", "Bb", "A", "A"];
  const tuneA = "E5.2 A5.2 C#6.2 B5.1 A5.2 | Bb5.2 D6.2 C#6.1 Bb5.1 A5.1 G5.2 | E5.1 A5.1 C#6.2 E6.2 D6.1 C#6.2 | D6.2 Bb5.2 G5.2 A5.1 Bb5.2 | A5.2 D6.2 C6.1 A5.1 F5.3 | Bb5.2 F5.2 D5.2 F5.1 G5.2 | A5.2 C6.2 A5.2 G5.1 F5.2 | E5.2 G5.2 B5.2 A5.1 G5.2 | F5.2 A5.2 D6.2 C6.1 A5.2 | Bb5.2 D6.2 C6.1 Bb5.1 G5.1 D5.2 | F5.2 Bb5.2 D6.2 C6.2 Bb5.1 | A5.2 C#6.2 B5.1 A5.2 E5.2";
  const tuneA2 = "E5.1 A5.1 C#6.2 E6.2 D6.1 C#6.2 | Bb5.2 D6.2 C6.1 Bb5.1 A5.1 G5.2 | E5.2 A5.2 C#6.2 B5.1 A5.2 | D6.2 Bb5.1 A5.1 G5.2 Bb5.2 | F5.1 A5.1 D6.2 C6.1 A5.1 F5.3 | Bb5.2 D6.2 C6.1 Bb5.1 F5.3 | A5.1 G5.1 F5.2 E5.2 F5.3 | E5.2 A5.2 C#6.2 B5.2 A5.1 | D5.2 F5.2 A5.2 D6.2 C6.1 | Bb5.2 G5.2 D6.2 C6.1 Bb5.2 | Bb5.1 A5.1 G5.1 F5.1 D5.2 F5.3 | A5.1 C#6.1 E6.2 D6.1 C#6.1 B5.1 A5.2";
  const tuneB = "C6.2 A5.2 F5.2 G5.1 A5.2 | D6.2 Bb5.2 G5.2 A5.1 Bb5.2 | C#6.2 E6.2 C#6.2 B5.1 A5.2 | D6.2 A5.2 F5.2 A5.1 D6.2 | C6.2 A5.2 F5.2 G5.1 A5.2 | D6.2 Bb5.2 F5.2 G5.1 Bb5.2 | Bb5.2 G5.2 D5.2 G5.1 Bb5.2 | A5.2 C#6.2 E6.2 D6.1 C#6.2 | F5.2 Bb5.2 D6.2 C6.1 Bb5.2 | A5.2 C6.2 A5.2 G5.1 F5.2 | G5.2 B5.2 E6.2 D6.1 B5.2 | C#6.2 B5.2 A5.2 G5.1 A5.2";
  const tuneCoda = "E5.2 A5.2 C#6.2 B5.1 A5.2 | A5.2 C#6.2 E6.2 D6.1 C#6.2 | Bb5.2 D6.2 C#6.1 Bb5.1 A5.1 G5.2 | A5.3 C#6.2 E6.4 | D5.2 F5.2 A5.2 D6.2 C6.1 | Bb5.2 A5.2 G5.2 F5.2 D5.1 | E5.1 A5.1 C#6.2 B5.2 A5.3 | A5.6 E5.3";
  const oudBar = (at, name, gain, up = 0, level = 1) => {
    const tones = keys(chords[name].arp).map((key) => key + up);
    const root = keyOf(chords[name].root) + up;
    for (const step of [0, 3, 6]) song.play("oud", at + step * 0.5, root - 12, 1.1, gain * 1.35, { pan: -0.12 });
    const pattern = [0, 3, 1, 2, 4, 2, 1, 3, 2];
    pattern.forEach((tone, step) => {
      if (level < 1 && step % 2) return;
      const accent = step === 0 || step === 3 || step === 6;
      song.play("oud", at + step * 0.5, tones[tone], 0.5, gain * (accent ? 1.0 : 0.7), { pan: step % 2 ? 0.3 : -0.3 });
    });
  };
  const drumBar = (at, gain, level = 1) => {
    for (const step of [0, 3, 6]) song.play("darbuka", at + step * 0.5, 38, 0.55, gain * 1.2, { to: 27, pan: -0.1 });
    for (const step of [1, 2, 4, 5, 7, 8]) {
      if (level < 1 && step % 2 === 0) continue;
      song.play("darbuka", at + step * 0.5, 56, 0.18, gain * (step === 2 || step === 5 ? 0.95 : 0.7), { to: 48, pan: 0.25 });
    }
    each(9, (step) => song.play("noise", at + step * 0.5, 9000, 0.05, step === 0 || step === 3 || step === 6 ? 0.035 : 0.18 * gain, { pan: 0.35 }));
    if (level >= 1) for (const step of [1, 4, 7]) song.play("noise", at + step * 0.5, 2500, 0.09, gain * 0.28, { pan: 0.2 });
  };
  // Intro: the caravan appears
  song.play("air", 0, 520, 18, 0.05, { to: 2200, pan: -0.3 });
  intro.forEach((name, bar) => {
    const at = bar * 4.5;
    oudBar(at, name, 0.075, 0, bar < 2 ? 0.5 : 0.75);
    drumBar(at, bar < 2 ? 0.12 : 0.18, bar < 2 ? 0.5 : 0.75);
  });
  // A: ney sings the road
  verse.forEach((name, bar) => {
    const at = 18 + bar * 4.5;
    oudBar(at, name, 0.08);
    drumBar(at, 0.2);
  });
  song.line("ney", 18, tuneA, 0.14, { unit: 0.5, hold: 1.12, pan: 0.05 });
  // B: a brighter camp
  song.play("air", 72, 420, 22, 0.055, { to: 2600, pan: 0.35 });
  lift.forEach((name, bar) => {
    const at = 72 + bar * 4.5;
    oudBar(at, name, 0.085);
    drumBar(at, 0.23, 1);
    if (bar === 0 || bar === 6) song.play("noise", at, 6400, 1.6, 0.06, { pan: -0.25 });
  });
  song.line("ney", 72, tuneB, 0.145, { unit: 0.5, hold: 1.12, pan: 0.05 });
  song.line("ney", 72, tuneB, 0.06, { unit: 0.5, hold: 1.12, up: -12, pan: -0.25 });
  // A': fuller, with oud doubling and a festival drum
  song.play("air", 126, 450, 24, 0.055, { to: 2800, pan: -0.35 });
  verse.forEach((name, bar) => {
    const at = 126 + bar * 4.5;
    oudBar(at, name, 0.09);
    drumBar(at, 0.26, 1);
    if (bar === 0 || bar === 8) song.play("noise", at, 6600, 1.8, 0.065, { pan: -0.25 });
  });
  song.line("ney", 126, tuneA2, 0.15, { unit: 0.5, hold: 1.12, pan: 0.05 });
  song.line("oud", 126, tuneA2, 0.055, { unit: 0.5, hold: 0.35, up: -12, pan: 0.25 });
  // Coda: the camp settles, then the last call
  song.play("air", 180, 1400, 20, 0.05, { to: 350, pan: -0.3 });
  coda.forEach((name, bar) => {
    const at = 180 + bar * 4.5;
    const last = bar >= 6;
    oudBar(at, name, last ? 0.07 : 0.085, 0, last ? 0.75 : 1);
    if (!last || bar === 6) drumBar(at, last ? 0.14 : 0.24, last ? 0.5 : 1);
  });
  song.line("ney", 180, tuneCoda, 0.14, { unit: 0.5, hold: 1.2, pan: 0.05 });
  song.chord("oud", 211.5, "A2 E3 A3 C#4 E4 A4", 4, 0.11, { roll: 0.05 });
  song.play("darbuka", 211.5, 38, 0.7, 0.26, { to: 25 });
});

// ---------- 3. Velvet Aquarium ----------
// A slow E flat major bossa for an aquarium at dusk: velvet bass, glassy
// bubbles, sea keys and a slow aqua pad. Quiet intro, brighter middle, fade.
const aquarium = compose({ bar: 4, beats: 144, tempo: [[0, 72], [16, 78], [48, 80], [80, 76], [112, 84], [128, 78], [136, 60]], tail: 6 }, (song) => {
  const chords = {
    Eb: { root: "Eb2", pad: "Eb3 G3 Bb3", arp: "Eb3 Bb3 Eb4 G4 Bb4 Eb5" },
    Bb: { root: "Bb2", pad: "Bb3 D4 F4", arp: "Bb2 F3 Bb3 D4 F4 Bb4" },
    Cm: { root: "C2", pad: "C3 Eb3 G3", arp: "C3 G3 C4 Eb4 G4 C5" },
    Ab: { root: "Ab2", pad: "Ab3 C4 Eb4", arp: "Ab2 Eb3 Ab3 C4 Eb4 Ab4" },
    Gm: { root: "G2", pad: "G3 Bb3 D4", arp: "G3 D4 G4 Bb4 D5 G5" },
    Fm: { root: "F2", pad: "F3 Ab3 C4", arp: "F3 C4 F4 Ab4 C5 F5" },
    Bb7: { root: "Bb2", pad: "Bb3 D4 F4 Ab4", arp: "Bb2 F3 Bb3 D4 F4 Ab4" },
  };
  const intro = ["Eb", "Eb", "Ab", "Bb"];
  const verse = ["Eb", "Bb", "Cm", "Ab", "Eb", "Gm", "Ab", "Bb"];
  const middle = ["Cm", "Fm", "Bb", "Eb", "Cm", "Fm", "Ab", "Bb7"];
  const bridge = ["Ab", "Bb", "Gm", "Cm"];
  const coda = ["Eb", "Ab", "Bb", "Eb"];
  const tuneA = "G4.2 Bb4.2 Eb5.2 D5.1 Bb4.1 | F5.2 D5.2 Bb4.2 C5.1 D5.1 | Eb5.2 G5.2 C6.2 Bb5.1 G5.1 | Ab5.2 Eb5.2 C5.2 Eb5.2 | Bb4.2 Eb5.2 G5.2 F5.1 Eb5.1 | D5.2 G5.2 Bb5.2 A5.1 G5.1 | C6.2 Ab5.2 Eb5.2 Ab5.1 C6.1 | Bb5.2 F5.2 D5.2 Bb4.2";
  const tuneB = "G5.2 C6.2 Eb6.2 D6.1 C6.1 | C6.2 Ab5.2 F5.2 Ab5.1 C6.1 | D6.2 Bb5.2 F5.2 Bb5.2 | Eb5.2 G5.2 Bb5.2 D6.2 | C6.2 G5.2 Eb5.2 G5.2 | Ab5.2 C6.2 Bb5.1 Ab5.1 G5.2 | Ab5.2 C6.2 Eb6.2 D6.1 C6.1 | Bb5.2 Ab5.2 F5.2 D5.2";
  const tuneBridge = "C5.2 Eb5.2 Ab5.2 G5.2 | D5.2 F5.2 Bb5.2 A5.2 | G5.2 Bb5.2 D6.2 C6.2 | C6.2 Bb5.2 G5.4";
  const tuneCoda = "Bb4.2 Eb5.2 G5.2 F5.1 Eb5.1 | C5.2 Eb5.2 Ab5.2 G5.1 F5.1 | D5.2 F5.2 Bb5.2 A5.1 G5.1 | Eb5.8";
  const padBar = (at, name, gain, up = 0) => song.chord("aquaPad", at, chords[name].pad, 4.25, gain, { up });
  const keysArp = (at, name, gain, up = 0, pattern = [0, 1, 2, 3, 4, 3, 2, 1]) => {
    const names = keys(chords[name].arp);
    pattern.forEach((tone, index) => song.play("seaKeys", at + index * 0.5, names[tone] + up, 1.35, gain * (index === 0 ? 1.1 : 0.86), { pan: index % 2 ? 0.35 : -0.3 }));
  };
  const bassBar = (at, name, gain, up = 0, busy = false) => {
    const root = keyOf(chords[name].root) + up;
    song.play("velvetBass", at, root, 1.7, gain, { pan: -0.1 });
    song.play("velvetBass", at + 2.5, root + 7, 1.2, gain * 0.72, { pan: -0.1 });
    if (busy) song.play("velvetBass", at + 3.5, root + 12, 0.45, gain * 0.5, { pan: -0.1 });
  };
  const bubbles = (at, name, gain, up = 0, rises = false, pattern = [2, 4, 3, 5, 4, 3, 2, 1]) => {
    const names = keys(chords[name].arp).map((key) => key + up);
    pattern.forEach((tone, index) => {
      if (index % 2 && gain < 0.04) return;
      const key = names[tone];
      song.play("bubble", at + index * 0.5, key, 0.55, gain * (index === 0 ? 1.1 : 0.8), { pan: index % 2 ? 0.55 : -0.55, ...(rises || index % 3 === 0 ? { to: key + 12 } : { to: key - 5 }) });
    });
  };
  const drums = (at, level) => {
    song.play("kick", at, 40, 0.4, 0.12 + level * 0.045, { to: 27 });
    song.play("kick", at + 2, 39, 0.35, 0.08 + level * 0.03, { to: 27 });
    for (const beat of [0.5, 1.5, 2.5, 3.5]) song.play("noise", at + beat, 9000, 0.06, 0.014 + level * 0.01, { pan: 0.35 });
    for (const beat of [1, 3]) song.play("noise", at + beat, 4300, 0.08, 0.025 + level * 0.01, { pan: -0.25 });
  };
  // Intro: first bubbles
  song.play("air", 0, 300, 18, 0.05, { to: 1200, pan: -0.35 });
  intro.forEach((name, bar) => {
    const at = bar * 4;
    padBar(at, name, 0.055);
    if (bar >= 1) bubbles(at, name, 0.045, 0, true, [2, 4, 5, 3, 2, 4, 3, 1]);
    if (bar >= 2) bassBar(at, name, 0.13);
  });
  song.line("seaKeys", 8, "Bb4.2 Eb5.2 G5.4 | D5.2 F5.2 Bb4.4", 0.105, { unit: 0.5, hold: 1.6, pan: 0.1 });
  // A: sea keys theme
  verse.forEach((name, bar) => {
    const at = 16 + bar * 4;
    padBar(at, name, 0.048);
    keysArp(at, name, 0.085);
    bassBar(at, name, 0.16);
    drums(at, 0.4);
    bubbles(at, name, 0.032, 0, false, [4, 2, 3, 5, 1, 3, 2, 4]);
  });
  song.line("seaKeys", 16, tuneA, 0.15, { unit: 0.5, hold: 1.55, pan: 0.1 });
  // B: deeper water
  song.play("air", 48, 500, 16, 0.05, { to: 2200, pan: 0.35 });
  middle.forEach((name, bar) => {
    const at = 48 + bar * 4;
    padBar(at, name, 0.05);
    keysArp(at, name, 0.075, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    bassBar(at, name, 0.165, 0, true);
    drums(at, 0.8);
    bubbles(at, name, 0.042, 0, bar >= 4, [1, 3, 5, 4, 2, 4, 3, 5]);
  });
  song.line("seaKeys", 48, tuneB, 0.15, { unit: 0.5, hold: 1.55, pan: 0.1 });
  song.line("seaKeys", 48, tuneB, 0.06, { unit: 0.5, hold: 1.55, up: -12, pan: -0.25 });
  // A': return with rising bubbles
  verse.forEach((name, bar) => {
    const at = 80 + bar * 4;
    padBar(at, name, 0.052);
    keysArp(at, name, 0.085, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    bassBar(at, name, 0.165, 0, true);
    drums(at, 1);
    bubbles(at, name, 0.04, 0, true, [2, 4, 3, 5, 4, 3, 2, 1]);
    each(8, (step) => song.play("seaKeys", at + step * 0.5 + 0.25, keys(chords[name].arp)[[2, 3, 4, 5, 4, 3, 2, 1][step]], 0.75, 0.026, { pan: step % 2 ? 0.4 : -0.4 }));
  });
  song.line("seaKeys", 80, tuneA, 0.155, { unit: 0.5, hold: 1.55, pan: 0.1 });
  song.line("seaKeys", 80, tuneA, 0.065, { unit: 0.5, hold: 1.55, up: -12, pan: -0.25 });
  // Bridge: only bass, pad and bubbles climb
  bridge.forEach((name, bar) => {
    const at = 112 + bar * 4;
    padBar(at, name, 0.055);
    keysArp(at, name, 0.06, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    bassBar(at, name, 0.16);
    drums(at, 0.5);
    bubbles(at, name, 0.045, 0, true, [0, 2, 4, 5, 3, 5, 4, 1]);
  });
  song.line("seaKeys", 112, tuneBridge, 0.15, { unit: 0.5, hold: 1.6, pan: 0.1 });
  // Coda: surface
  song.play("air", 128, 1300, 16, 0.045, { to: 300, pan: -0.3 });
  coda.forEach((name, bar) => {
    const at = 128 + bar * 4;
    padBar(at, name, 0.055);
    if (bar < 3) {
      keysArp(at, name, 0.07, 0, [0, 1, 2, 3, 4, 3]);
      bassBar(at, name, 0.11);
    }
    if (bar === 0 || bar === 2) bubbles(at, name, 0.04, 0, true, [2, 4, 5, 3, 2, 4, 3, 1]);
  });
  song.line("seaKeys", 128, tuneCoda, 0.135, { unit: 0.5, hold: 1.8, pan: 0.1 });
  song.play("bubble", 140, keyOf("Eb6"), 4, 0.055, { pan: 0.4, to: keyOf("Bb6") });
  song.chord("seaKeys", 140, "Eb3 Bb3 Eb4 G4 Bb4", 5, 0.085, { roll: 0.08 });
});

// ---------- 4. Tin Fox Trot ----------
// A bright C major fox trot at a brisk swing: honky-tonk tin piano, a toy
// trumpet and a bouncy tin bass, with a stop-time chorus before the last lap.
const tin = compose({ bar: 4, beats: 224, tempo: [[0, 130], [16, 138], [48, 140], [80, 132], [112, 144], [144, 136], [176, 146], [208, 140], [216, 104]], swing: 0.64, loose: 0.012, tail: 4 }, (song) => {
  const chords = {
    C: { root: "C2", tones: "C4 E4 G4", arp: "C3 G3 C4 E4 G4 C5" },
    F: { root: "F2", tones: "F3 A3 C4", arp: "F3 C4 F4 A4 C5 F5" },
    G7: { root: "G2", tones: "G3 B3 D4 F4", arp: "G3 D4 G4 B4 D5 F5" },
    A7: { root: "A2", tones: "A3 C#4 E4 G4", arp: "A3 E4 A4 C#5 E5 G5" },
    D7: { root: "D2", tones: "D3 F#3 A3 C4", arp: "D3 A3 D4 F#4 A4 C5" },
    Fm: { root: "F2", tones: "F3 Ab3 C4", arp: "F3 C4 F4 Ab4 C5 F5" },
    Dm: { root: "D2", tones: "D3 F3 A3", arp: "D3 A3 D4 F4 A4 D5" },
  };
  const intro = ["C", "C", "G7", "G7"];
  const verse = ["C", "A7", "D7", "G7", "C", "F", "D7", "G7"];
  const middle = ["F", "Fm", "C", "A7", "D7", "G7", "C", "G7"];
  const stop = ["C", "C", "G7", "G7", "C", "C", "D7", "G7"];
  const coda = ["F", "Fm", "C", "C"];
  const tuneA = "E5.1 G5.1 C6.2 B5.1 G5.1 E5.2 | C#5.1 E5.1 G5.2 F#5.1 E5.1 C#5.2 | D5.1 F#5.1 A5.2 C6.2 A5.2 | B5.2 G5.2 F5.2 D5.2 | E5.1 G5.1 C6.2 B5.1 C6.1 G5.2 | A5.2 C6.2 A5.2 F5.2 | F#5.2 A5.2 C6.2 A5.2 | G5.2 F5.2 D5.2 B4.2";
  const tuneA2 = "G5.1 E5.1 C5.2 E5.1 G5.1 C6.2 | G5.2 E5.2 C#5.2 E5.2 | A5.1 F#5.1 D5.2 F#5.1 A5.1 C6.2 | B5.2 A5.1 G5.1 F5.2 D5.2 | C6.2 G5.2 E5.2 G5.2 | F5.1 A5.1 C6.2 A5.1 F5.1 A5.2 | D5.1 F#5.1 A5.1 C6.1 A5.2 F#5.2 | G5.2 B5.2 D6.2 G5.2";
  const tuneB = "C6.2 A5.2 F5.2 A5.2 | Ab5.2 F5.2 C5.2 F5.2 | E5.2 G5.2 C6.2 G5.2 | E5.2 C#5.2 A4.2 C#5.2 | F#5.2 A5.2 C6.2 A5.2 | B5.2 D6.2 B5.2 G5.2 | E5.2 G5.2 C6.4 | D6.2 B5.2 G5.2 F5.2";
  const tuneStop = "E5.1 G5.1 C6.2 -.4 | E5.1 G5.1 C6.2 -.4 | D5.1 G5.1 B5.2 -.4 | D5.1 G5.1 B5.2 -.4 | C5.1 E5.1 G5.2 -.4 | C5.1 E5.1 G5.2 -.4 | F#5.1 A5.1 C6.2 -.4 | G5.1 B5.1 D6.2 -.4";
  const tuneCoda = "A5.2 C6.2 A5.2 F5.2 | Ab5.2 C6.2 Ab5.2 F5.2 | G5.2 E5.2 C5.2 E5.2 | C5.2 E5.2 G5.2 C6.2";
  const stride = (at, name, gain, up = 0) => {
    const root = keyOf(chords[name].root) + up;
    song.play("tinPiano", at, root, 0.8, gain * 1.3, { pan: -0.2 });
    song.chord("tinPiano", at + 1, chords[name].tones, 0.32, gain * 0.85, { roll: 0.012, up });
    song.play("tinPiano", at + 2, root + 7, 0.75, gain * 1.1, { pan: -0.2 });
    song.chord("tinPiano", at + 3, chords[name].tones, 0.32, gain * 0.78, { roll: 0.012, up });
  };
  const bass = (at, name, nextName, gain, up = 0) => {
    const root = keyOf(chords[name].root) + up;
    const next = keyOf(chords[nextName].root) + up;
    [[0, root, 1.0], [1, root + 4, 0.65], [2, root + 7, 0.95], [3, next + (name === nextName ? 0 : -1), 0.65]].forEach(([beat, key, level]) => song.play("tinBass", at + beat, key, 0.8, gain * level, { pan: -0.08 }));
  };
  const brushes = (at, level) => {
    song.play("kick", at, 42, 0.35, 0.14 + level * 0.05, { to: 27 });
    song.play("kick", at + 2, 40, 0.3, 0.09 + level * 0.035, { to: 27 });
    for (const beat of [1, 3]) {
      song.play("noise", at + beat, 2600, 0.11, 0.055 + level * 0.015, { pan: 0.15 });
      song.play("noise", at + beat, 6000, 0.07, 0.028 + level * 0.008, { pan: -0.15 });
    }
    each(8, (step) => song.play("noise", at + step * 0.5, 8200, 0.06, step % 2 ? 0.022 : 0.014, { pan: 0.35 }));
  };
  // Intro: tuning up
  song.play("air", 0, 500, 14, 0.04, { to: 2200, pan: -0.3 });
  intro.forEach((name, bar) => {
    const at = bar * 4;
    stride(at, name, 0.1);
    bass(at, name, name, 0.17);
    brushes(at, bar < 2 ? 0.3 : 0.6);
  });
  // A: toy trumpet tune
  verse.forEach((name, bar) => {
    const at = 16 + bar * 4;
    stride(at, name, 0.105);
    bass(at, name, verse[bar + 1] || "C", 0.19);
    brushes(at, 0.8);
  });
  song.line("toyTrumpet", 16, tuneA, 0.135, { unit: 0.5, hold: 0.86, pan: 0.05 });
  // A': piano answers and runs
  verse.forEach((name, bar) => {
    const at = 48 + bar * 4;
    stride(at, name, 0.11);
    bass(at, name, verse[bar + 1] || "C", 0.2);
    brushes(at, 1);
    each(8, (step) => song.play("tinPiano", at + step * 0.5, keys(chords[name].arp)[[2, 3, 4, 5, 4, 3, 2, 1][step]], 0.65, 0.028, { pan: step % 2 ? 0.35 : -0.35 }));
  });
  song.line("toyTrumpet", 48, tuneA2, 0.14, { unit: 0.5, hold: 0.86, pan: 0.05 });
  song.line("tinPiano", 48, tuneA2, 0.075, { unit: 0.5, hold: 0.5, up: -12, pan: -0.2 });
  // B: minor iv and a smoother step
  song.play("air", 80, 600, 14, 0.05, { to: 2400, pan: 0.35 });
  middle.forEach((name, bar) => {
    const at = 80 + bar * 4;
    stride(at, name, 0.105);
    bass(at, name, middle[bar + 1] || "G7", 0.195);
    brushes(at, 0.8);
    if (bar === 0 || bar === 4) song.play("noise", at, 6400, 1.5, 0.06, { pan: -0.25 });
  });
  song.line("toyTrumpet", 80, tuneB, 0.14, { unit: 0.5, hold: 0.9, pan: 0.05 });
  // C: stop-time chorus, piano takes the fills
  stop.forEach((name, bar) => {
    const at = 112 + bar * 4;
    const root = keyOf(chords[name].root);
    for (const beat of [0, 2]) {
      song.play("tinPiano", at + beat, root, 0.55, 0.14, { pan: -0.2 });
      song.chord("tinPiano", at + beat, chords[name].tones, 0.28, 0.09, { roll: 0.012 });
      song.play("tinBass", at + beat, root, 0.7, 0.22, { pan: -0.08 });
      song.play("kick", at + beat, 41, 0.35, 0.18, { to: 27 });
      song.play("noise", at + beat, 2400, 0.12, 0.07, { pan: 0.15 });
    }
    song.chord("tinPiano", at + 1.5, chords[name].tones, 0.25, 0.055, { roll: 0.01, up: 12 });
    song.play("noise", at + 3.5, 8100, 0.06, 0.025, { pan: 0.35 });
    each(4, (step) => song.play("noise", at + 1 + step * 0.5, 3000, 0.07, 0.03, { pan: -0.2 }));
  });
  song.line("toyTrumpet", 112, tuneStop, 0.14, { unit: 0.5, hold: 0.82, pan: 0.05 });
  // A'': the whole band again
  verse.forEach((name, bar) => {
    const at = 144 + bar * 4;
    stride(at, name, 0.115);
    bass(at, name, verse[bar + 1] || "C", 0.205);
    brushes(at, 1.3);
    each(8, (step) => song.play("tinPiano", at + step * 0.5 + 0.25, keys(chords[name].arp)[[1, 2, 3, 4, 5, 4, 3, 2][step]], 0.62, 0.026, { pan: step % 2 ? 0.35 : -0.35 }));
    if (bar === 0 || bar === 4) song.play("noise", at, 6600, 1.8, 0.08, { pan: -0.25 });
  });
  song.line("toyTrumpet", 144, tuneA2, 0.145, { unit: 0.5, hold: 0.86, pan: 0.05 });
  song.line("tinPiano", 144, tuneA2, 0.08, { unit: 0.5, hold: 0.5, up: -12, pan: -0.2 });
  // A''': last lap, piano and trumpet trade the tune
  verse.forEach((name, bar) => {
    const at = 176 + bar * 4;
    stride(at, name, 0.115);
    bass(at, name, verse[bar + 1] || "C", 0.21);
    brushes(at, 1.4);
    if (bar === 0 || bar === 4) song.play("noise", at, 6800, 1.8, 0.09, { pan: -0.25 });
    if (bar === 7) each(8, (hit) => song.play("noise", at + 2 + hit * 0.25, 2400, 0.09, 0.04 + hit * 0.012, { pan: 0.2 }));
  });
  song.line("toyTrumpet", 176, tuneA, 0.145, { unit: 0.5, hold: 0.86, pan: 0.05 });
  song.line("tinPiano", 176, tuneA, 0.085, { unit: 0.5, hold: 0.5, up: -12, pan: -0.2 });
  // Coda: tag ending
  song.play("air", 208, 1200, 12, 0.05, { to: 350, pan: -0.3 });
  coda.forEach((name, bar) => {
    const at = 208 + bar * 4;
    if (bar < 3) {
      stride(at, name, 0.11);
      bass(at, name, name === "C" ? "C" : coda[bar + 1], 0.19);
      brushes(at, 0.8);
    } else {
      for (const beat of [0, 1.5, 2]) {
        song.chord("tinPiano", at + beat, "C4 E4 G4 C5", 0.36, 0.11, { roll: 0.02 });
        song.play("tinBass", at + beat, keyOf("C2"), 0.6, 0.22);
        song.play("kick", at + beat, 40, 0.35, 0.2, { to: 26 });
      }
      song.play("noise", at, 6600, 2.2, 0.09, { pan: -0.25 });
    }
  });
  song.line("toyTrumpet", 208, tuneCoda, 0.14, { unit: 0.5, hold: 0.95, pan: 0.05 });
});

// ---------- 5. Ironwood Lullaby ----------
// A slow 6/8 lullaby in C sharp minor: bowed ironwood, a hollow flute, a
// hearth pad and a few ash chimes. E major opens in the middle, then night.
const ironwoodLullaby = compose({ bar: 3, beats: 96, tempo: [[0, 54], [12, 60], [36, 60], [60, 62], [84, 58], [90, 46]], tail: 7 }, (song) => {
  const chords = {
    "C#m": { root: "C#2", pad: "C#3 G#3 C#4 E4", arp: "C#3 G#3 C#4 E4 G#4 C#5" },
    A: { root: "A2", pad: "A3 C#4 E4 A4", arp: "A2 E3 A3 C#4 E4 A4" },
    E: { root: "E2", pad: "E3 G#3 B3 E4", arp: "E3 B3 E4 G#4 B4 E5" },
    B: { root: "B1", pad: "B2 F#3 B3 D#4", arp: "B2 F#3 B3 D#4 F#4 B4" },
    "G#7": { root: "G#2", pad: "G#3 B#3 D#4 F#4", arp: "G#3 B#3 D#4 F#4 G#4 B#4" },
    "G#m": { root: "G#2", pad: "G#3 B3 D#4 G#4", arp: "G#3 B3 D#4 G#4 B4 D#5" },
    "F#m": { root: "F#2", pad: "F#3 A3 C#4 F#4", arp: "F#3 C#4 F#4 A4 C#5 F#5" },
  };
  const intro = ["C#m", "A", "E", "B"];
  const verse = ["C#m", "A", "E", "B", "C#m", "F#m", "A", "G#7"];
  const middle = ["E", "B", "C#m", "G#m", "A", "E", "F#m", "G#7"];
  const coda = ["C#m", "A", "G#7", "C#m"];
  const tuneA = "G#4.2 C#5.2 E5.2 | C#5.2 E5.2 A5.2 | G#5.2 E5.2 B4.2 | F#5.2 D#5.2 B4.2 | E5.2 G#5.2 C#6.2 | A5.2 F#5.2 C#5.2 | E5.2 C#5.2 A4.2 | B#4.2 D#5.2 F#5.2";
  const tuneA2 = "G#4.1 B4.1 C#5.2 E5.2 | E5.2 C#5.1 E5.1 A5.2 | G#5.1 E5.1 B4.2 G#4.2 | F#5.2 D#5.1 F#5.1 B5.2 | C#6.2 G#5.2 E5.2 | F#5.2 A5.2 C#6.2 | E5.2 C#5.2 A4.2 | G#4.2 B#4.2 D#5.2";
  const tuneB = "B5.2 G#5.2 E5.2 | D#5.2 F#5.2 B5.2 | E5.2 G#5.2 C#6.2 | B5.2 G#5.2 D#5.2 | C#5.2 E5.2 A5.2 | G#5.2 E5.2 B4.2 | A5.2 C#6.2 F#5.2 | D#5.2 F#5.2 B#4.2";
  const tuneCoda = "G#4.2 C#5.2 E5.2 | C#5.2 E5.2 A5.2 | F#5.2 D#5.2 B#4.2 | C#5.6";
  const padBar = (at, name, gain, up = 0) => song.chord("hearthPad", at, chords[name].pad, 3.15, gain, { up });
  const woodBar = (at, name, gain, up = 0, level = 1) => {
    const root = keyOf(chords[name].root) + up;
    const names = keys(chords[name].arp).map((key) => key + up);
    song.play("ironwood", at, root, 1.9, gain * 1.25, { pan: -0.15 });
    if (level >= 1) {
      const pattern = level > 1 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 2, 1];
      pattern.forEach((tone, index) => song.play("ironwood", at + index * 0.5, names[tone], 1.1, gain * (index === 0 ? 1.05 : 0.82), { pan: index % 2 ? 0.35 : -0.3 }));
    }
  };
  const chime = (at, name, gain, up = 0) => {
    const names = keys(chords[name].arp);
    song.play("emberChime", at, names[4] + up + 12, 1.8, gain, { pan: 0.35 });
  };
  // Intro: bank the fire
  song.play("air", 0, 320, 12, 0.045, { to: 1000, pan: -0.35 });
  intro.forEach((name, bar) => {
    const at = bar * 3;
    padBar(at, name, 0.055);
    if (bar >= 2) woodBar(at, name, 0.085, 0, 0.5);
    if (bar % 2) chime(at + 1, name, 0.04);
  });
  // A: hollow flute lullaby
  verse.forEach((name, bar) => {
    const at = 12 + bar * 3;
    padBar(at, name, 0.05);
    woodBar(at, name, 0.085, 0, 1);
    if (bar % 2 === 0) chime(at + 2, name, 0.03);
  });
  song.line("hollowFlute", 12, tuneA, 0.14, { unit: 0.5, hold: 1.16, pan: 0.05 });
  // A': ornamented, with deeper wood under the flute
  verse.forEach((name, bar) => {
    const at = 36 + bar * 3;
    padBar(at, name, 0.052);
    woodBar(at, name, 0.09, 0, 1.5);
    song.play("ironwood", at + 0.75, keyOf(chords[name].root) + 7, 1.4, 0.075, { pan: 0.2 });
    if (bar % 2 === 0) chime(at + 1.5, name, 0.032);
  });
  song.line("hollowFlute", 36, tuneA2, 0.14, { unit: 0.5, hold: 1.16, pan: 0.05 });
  song.line("ironwood", 36, "C#3.6 | A2.6 | E3.6 | B2.6 | C#3.6 | F#3.6 | A3.6 | G#3.6", 0.07, { unit: 0.5, hold: 1.08, pan: -0.4 });
  // B: E major opens like a clearing
  song.play("air", 60, 420, 12, 0.05, { to: 2200, pan: 0.35 });
  middle.forEach((name, bar) => {
    const at = 60 + bar * 3;
    padBar(at, name, 0.055);
    woodBar(at, name, 0.095, 0, 1.5);
    song.play("kick", at, 40, 0.4, 0.09, { to: 27 });
    if (bar === 0 || bar === 4) song.play("noise", at, 6200, 1.4, 0.04, { pan: -0.25 });
    if (bar % 2 === 0) chime(at + 1, name, 0.038);
  });
  song.line("hollowFlute", 60, tuneB, 0.145, { unit: 0.5, hold: 1.16, pan: 0.05 });
  song.line("hollowFlute", 60, tuneB, 0.06, { unit: 0.5, hold: 1.16, up: -12, pan: -0.25 });
  // Coda: embers and sleep
  song.play("air", 84, 1000, 12, 0.045, { to: 300, pan: -0.3 });
  coda.forEach((name, bar) => {
    const at = 84 + bar * 3;
    padBar(at, name, 0.055);
    if (bar < 3) {
      woodBar(at, name, 0.075, 0, 0.5);
      if (bar === 1) chime(at + 1.5, name, 0.035);
    }
  });
  song.line("hollowFlute", 84, tuneCoda, 0.13, { unit: 0.5, hold: 1.45, pan: 0.05 });
  song.chord("ironwood", 93, "C#2 G#2 C#3 E3 G#3 C#4", 5.5, 0.09, { roll: 0.1 });
  song.chord("hearthPad", 93, "C#3 E3 G#3", 5.5, 0.045);
  song.play("emberChime", 93, keyOf("C#6"), 5, 0.05, { pan: 0.35 });
});

// ---------- 6. Sundial Festival ----------
// A B flat major festival in 4/4: sun brass, sun chimes, festival drums and a
// squeezebox. A short bridge gathers everyone, then the tune returns a tone
// higher in C major for the last dance and coda.
const festival = compose({ bar: 4, beats: 192, tempo: [[0, 116], [16, 124], [48, 128], [80, 118], [112, 126], [128, 134], [160, 128], [184, 108], [188, 80]], tail: 5 }, (song) => {
  const chords = {
    Bb: { root: "Bb2", tones: "Bb3 D4 F4", arp: "Bb3 F4 Bb4 D5 F5 Bb5" },
    Eb: { root: "Eb2", tones: "Eb4 G4 Bb4", arp: "Eb3 Bb3 Eb4 G4 Bb4 Eb5" },
    F: { root: "F2", tones: "F3 A3 C4", arp: "F3 C4 F4 A4 C5 F5" },
    Gm: { root: "G2", tones: "G3 Bb3 D4", arp: "G3 D4 G4 Bb4 D5 G5" },
    Cm: { root: "C2", tones: "C4 Eb4 G4", arp: "C3 G3 C4 Eb4 G4 C5" },
    Dm: { root: "D2", tones: "D3 F3 A3", arp: "D3 A3 D4 F4 A4 D5" },
    F7: { root: "F2", tones: "F3 A3 C4 Eb4", arp: "F3 C4 F4 A4 C5 Eb5" },
  };
  const intro = ["Bb", "Eb", "Bb", "F"];
  const verse = ["Bb", "Eb", "Bb", "F", "Gm", "Eb", "F", "Bb"];
  const middle = ["Gm", "Eb", "Bb", "F", "Gm", "Cm", "Eb", "F7"];
  const bridge = ["Eb", "F", "Gm", "F"];
  const coda = ["Eb", "Bb", "F", "Gm", "Eb", "F", "Bb", "Bb"];
  const tuneA = "D5.2 F5.2 Bb5.2 A5.1 F5.1 | G5.2 Bb5.2 G5.2 F5.1 Eb5.1 | D5.1 F5.1 Bb5.2 D6.2 C6.2 | C6.2 A5.2 F5.2 G5.1 A5.1 | Bb5.2 G5.2 D5.2 G5.2 | Bb5.2 G5.1 F5.1 Eb5.2 G5.2 | A5.2 C6.2 F5.2 A5.2 | Bb5.4 F5.2 D5.2";
  const tuneA2 = "D5.1 F5.1 Bb5.2 A5.1 Bb5.1 D6.2 | Eb5.1 G5.1 Bb5.2 G5.1 F5.1 Eb5.2 | F5.1 D5.1 F5.1 Bb5.1 A5.2 F5.2 | C6.2 A5.1 F5.1 A5.2 C6.2 | D6.2 Bb5.2 G5.2 Bb5.1 D6.1 | Bb5.2 G5.2 Eb5.2 G5.2 | C6.2 A5.2 F5.2 A5.2 | Bb5.2 D6.2 Bb5.2 F5.2";
  const tuneB = "D5.2 G5.2 Bb5.2 A5.1 G5.1 | Bb5.2 G5.2 Eb5.2 G5.1 Bb5.1 | F5.2 Bb5.2 D6.2 C6.1 Bb5.1 | A5.2 C6.2 A5.2 F5.2 | G5.2 Bb5.2 D6.2 C6.1 Bb5.1 | Eb5.2 G5.2 C6.2 Bb5.1 G5.1 | Bb5.2 G5.2 Eb5.2 Bb4.2 | C5.2 Eb5.2 F5.2 A5.2";
  const tuneBridge = "Bb4.2 Eb5.2 G5.2 Bb5.2 | C5.2 F5.2 A5.2 C6.2 | D5.2 G5.2 Bb5.2 D6.2 | C6.2 A5.2 G5.2 F5.2";
  const tuneCoda = "Bb5.2 G5.2 Eb5.2 G5.1 Bb5.1 | D6.2 Bb5.2 F5.2 Bb5.2 | C6.2 A5.2 F5.2 A5.1 C6.1 | Bb5.2 G5.2 D5.2 G5.2 | Eb5.2 G5.2 Bb5.2 G5.2 | A5.2 C6.2 F5.2 A5.2 | Bb5.2 D6.2 F5.2 Bb5.2 | Bb5.8";
  const reedBar = (at, name, gain, up = 0, level = 1) => {
    const root = keyOf(chords[name].root) + up;
    const tones = chords[name].tones;
    const beats = level >= 1 ? [0, 1.5, 2.5] : [0, 2];
    for (const beat of beats) song.chord("sunReed", at + beat, tones, 0.42, gain * 0.62, { roll: 0.015, up, pan: 0.2 });
    song.play("sunReed", at, root, 1.3, gain * 1.35, { pan: -0.15 });
    song.play("sunReed", at + 2, root + 7, 1.0, gain * 0.8, { pan: -0.15 });
    if (level > 1) each(8, (step) => song.play("sunReed", at + step * 0.5, root + [0, 7, 12, 7, 0, 7, 12, 7][step], 0.38, gain * (step % 2 ? 0.45 : 0.62), { pan: -0.2 }));
  };
  const chimeArp = (at, name, gain, up = 0, pattern = [0, 1, 2, 3, 4, 3, 2, 1]) => {
    const names = keys(chords[name].arp);
    pattern.forEach((tone, index) => song.play("sunChime", at + index * 0.5, names[tone] + up, 0.95, gain * (index === 0 ? 1.1 : 0.82), { pan: index % 2 ? 0.4 : -0.4 }));
  };
  const drums = (at, level) => {
    song.play("sunDrum", at, 38, 0.5, 0.25 + level * 0.02, { to: 26, pan: -0.05 });
    song.play("sunDrum", at + 2, 38, 0.45, 0.18 + level * 0.015, { to: 26, pan: -0.05 });
    if (level >= 1) song.play("sunDrum", at + 3.5, 44, 0.25, 0.11, { to: 30, pan: 0.2 });
    for (const beat of [1, 3]) {
      song.play("noise", at + beat, 2200, 0.13, 0.075 + level * 0.012, { pan: 0.15 });
      song.play("noise", at + beat, 5600, 0.07, 0.04 + level * 0.006, { pan: -0.15 });
      song.play("sunDrum", at + beat, 53, 0.16, 0.085, { to: 47, pan: 0.3 });
    }
    each(level >= 1.5 ? 16 : 8, (step) => song.play("noise", at + step * (level >= 1.5 ? 0.25 : 0.5), 9400, 0.05, step % 2 ? 0.014 : 0.024, { pan: 0.35 }));
  };
  const crash = (at, gain = 0.09) => song.play("noise", at, 6600, 1.8, gain, { pan: -0.25 });
  // Intro: the square fills
  song.play("air", 0, 400, 16, 0.045, { to: 1800, pan: -0.35 });
  intro.forEach((name, bar) => {
    const at = bar * 4;
    reedBar(at, name, 0.08, 0, bar < 2 ? 0.5 : 0.75);
    chimeArp(at, name, 0.055, 0, bar < 2 ? [0, 2, 4, 3] : [0, 1, 2, 3, 4, 3, 2, 1]);
    drums(at, bar < 2 ? 0.4 : 0.8);
    if (bar >= 2) song.chord("sunBrass", at, chords[name].tones, 0.45, 0.05, { roll: 0.02, pan: 0.2 });
  });
  song.line("sunBrass", 8, "F5.2 Bb5.2 D6.4 | A5.2 C6.2 F5.4", 0.12, { unit: 0.5, hold: 1.05, pan: 0.05 });
  // A: brass tune
  verse.forEach((name, bar) => {
    const at = 16 + bar * 4;
    reedBar(at, name, 0.075, 0, 0.75);
    chimeArp(at, name, 0.05);
    drums(at, 0.8);
    if (bar === 0 || bar === 4) crash(at);
  });
  song.line("sunBrass", 16, tuneA, 0.15, { unit: 0.5, hold: 1.08, pan: 0.05 });
  song.line("sunBrass", 16, tuneA, 0.06, { unit: 0.5, hold: 1.08, up: -12, pan: -0.25 });
  // A': the squeezebox leads the dance
  verse.forEach((name, bar) => {
    const at = 48 + bar * 4;
    reedBar(at, name, 0.08, 0, 1);
    chimeArp(at, name, 0.055, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    drums(at, 1);
    for (const beat of [0, 2]) song.chord("sunBrass", at + beat, chords[name].tones, 0.4, 0.045, { roll: 0.02, pan: 0.2 });
    if (bar === 0 || bar === 4) crash(at, 0.1);
  });
  song.line("sunBrass", 48, tuneA2, 0.15, { unit: 0.5, hold: 1.08, pan: 0.05 });
  song.line("sunReed", 48, tuneA2, 0.08, { unit: 0.5, hold: 0.88, up: -12, pan: -0.15 });
  // B: the pace eases and everyone sings
  song.play("air", 80, 500, 16, 0.05, { to: 2400, pan: 0.35 });
  middle.forEach((name, bar) => {
    const at = 80 + bar * 4;
    const rise = bar >= 4;
    reedBar(at, name, rise ? 0.08 : 0.07, 0, rise ? 1 : 0.75);
    chimeArp(at, name, 0.055, 0, [0, 1, 2, 3, 4, 5, 4, 3]);
    drums(at, rise ? 1.1 : 0.6);
    if (rise) song.chord("sunBrass", at, chords[name].tones, 0.5, 0.045, { roll: 0.02, pan: 0.2 });
    if (bar === 0) crash(at);
  });
  song.line("sunBrass", 80, tuneB, 0.145, { unit: 0.5, hold: 1.1, pan: 0.05 });
  song.line("sunReed", 80, tuneB, 0.075, { unit: 0.5, hold: 0.9, up: -12, pan: -0.15 });
  // Bridge: gather for the final dance
  song.play("air", 112, 600, 14, 0.055, { to: 2800, pan: -0.35 });
  bridge.forEach((name, bar) => {
    const at = 112 + bar * 4;
    reedBar(at, name, 0.085, 0, 1.5);
    chimeArp(at, name, 0.065, 0, [0, 1, 2, 3, 4, 5, 4, 3], 0.25);
    drums(at, 1.4);
    for (const beat of [0, 2]) song.chord("sunBrass", at + beat, chords[name].tones, 0.42, 0.05, { roll: 0.02, pan: 0.2 });
    if (bar === 0) crash(at, 0.11);
    if (bar === 3) each(8, (hit) => song.play("noise", at + 2 + hit * 0.25, 2300, 0.1, 0.04 + hit * 0.014, { pan: 0.2 }));
  });
  song.line("sunBrass", 112, tuneBridge, 0.15, { unit: 0.5, hold: 1.08, pan: 0.05 });
  song.line("sunChime", 112, tuneBridge, 0.1, { unit: 0.5, hold: 1.2, up: 12, pan: -0.2 });
  // A'': up a tone to C major, all together
  crash(128, 0.125);
  verse.forEach((name, bar) => {
    const at = 128 + bar * 4;
    reedBar(at, name, 0.085, 2, 1.5);
    chimeArp(at, name, 0.065, 2, [0, 1, 2, 3, 4, 5, 4, 3]);
    drums(at, 1.5);
    for (const beat of [0, 1.5, 3]) song.chord("sunBrass", at + beat, chords[name].tones, 0.38, 0.05, { roll: 0.02, up: 2, pan: 0.2 });
    if (bar === 0 || bar === 4) crash(at, 0.115);
    if (bar === 7) each(8, (hit) => song.play("noise", at + 2.5 + hit * 0.2, 2300, 0.1, 0.04 + hit * 0.012, { pan: 0.2 }));
  });
  song.line("sunBrass", 128, tuneA2, 0.16, { unit: 0.5, hold: 1.08, up: 2, pan: 0.05 });
  song.line("sunReed", 128, tuneA2, 0.085, { unit: 0.5, hold: 0.88, up: 2, pan: -0.15 });
  song.line("sunChime", 128, tuneA2, 0.085, { unit: 0.5, hold: 1.3, up: 14, pan: 0.25 });
  // Coda: last lights
  coda.forEach((name, bar) => {
    const at = 160 + bar * 4;
    const last = bar >= 6;
    if (!last) {
      reedBar(at, name, 0.085, 2, bar === 5 ? 1 : 1.5);
      chimeArp(at, name, 0.065, 2, [0, 1, 2, 3, 4, 5, 4, 3]);
      drums(at, bar === 5 ? 1 : 1.5);
      for (const beat of [0, 1.5, 3]) song.chord("sunBrass", at + beat, chords[name].tones, 0.38, 0.05, { roll: 0.02, up: 2, pan: 0.2 });
      if (bar === 0) crash(at, 0.115);
    }
  });
  song.line("sunBrass", 160, tuneCoda, 0.155, { unit: 0.5, hold: 1.12, up: 2, pan: 0.05 });
  song.line("sunChime", 160, tuneCoda, 0.08, { unit: 0.5, hold: 1.3, up: 14, pan: 0.2 });
  song.line("sunReed", 160, tuneCoda, 0.075, { unit: 0.5, hold: 0.9, up: 2, pan: -0.15 });
  // Final C major chord
  const end = 188;
  song.chord("sunBrass", end, "C4 E4 G4 C5", 4.2, 0.085, { roll: 0.04 });
  song.chord("sunReed", end, "C3 G3 C4 E4 G4", 4.5, 0.085, { roll: 0.05 });
  song.chord("sunChime", end, "C3 G3 C4 E4 G4 C5 E5 C6", 5.5, 0.075, { roll: 0.08 });
  song.play("sunDrum", end, 38, 0.8, 0.32, { to: 24 });
  song.play("noise", end, 6500, 3, 0.12, { pan: -0.25 });
  each(8, (hit) => song.play("noise", end - 1 + hit * 0.125, 2300, 0.09, 0.035 + hit * 0.012, { pan: 0.2 }));
});

export const WONDERS = [
  { title: "Copper Meadow", amount: 1, ...meadow },
  { title: "Juniper Caravan", amount: 1, ...juniper },
  { title: "Velvet Aquarium", amount: 1, ...aquarium },
  { title: "Tin Fox Trot", amount: 1, ...tin },
  { title: "Ironwood Lullaby", amount: 1, ...ironwoodLullaby },
  { title: "Sundial Festival", amount: 1, ...festival },
];
