// "Six Windows": six pieces, each from another place and each with a kit of
// instruments that was built for it alone (instruments.js). compose.js explains
// the notation.
import { compose, inScale, keyOf, keys } from "./compose.js";

const each = (count, draw) => {
  for (let index = 0; index < count; index += 1) draw(index);
};
const lines = (text) => text.split("|");

// ---------- 1. The clockmaker's daughter ----------
// At night she winds up everything in the shop. A waltz in G minor for a music
// box that is not quite in tune; it ends when its spring has run down.
const clockmaker = compose({ bar: 3, beats: 270, tempo: [[0, 116], [24, 122], [168, 112], [192, 132], [240, 112], [249, 88], [258, 60], [264, 42]], loose: 0.008, tail: 7, kit: "clock", mixer: { box: 0.57, toy: 0.88, pizz: 1.8, clarinet: 1, bassoon: 0.95, chamber: 1, tick: 2.56, tock: 2.56, ratchet: 1.6, strike: 0.8 } }, (song) => {
  // The low note on one, the hand on two and three
  const chords = { Gm: ["G2", "Bb3 D4 G4"], Cm: ["C3", "C4 Eb4 G4"], Eb: ["Eb3", "Bb3 Eb4 G4"], D: ["D3", "A3 D4 F#4"], D7: ["D3", "A3 C4 F#4"], Ad: ["A2", "A3 C4 Eb4"], Bb: ["Bb2", "Bb3 D4 F4"], F7: ["F2", "A3 C4 Eb4"], A7: ["A2", "A3 C#4 G4"], G7: ["G2", "B3 D4 F4"] };
  const night = ["Gm", "Gm", "Cm", "Gm", "Eb", "Cm", "D", "D7", "Gm", "Gm", "Cm", "Eb", "Ad", "D7", "Gm", "Gm"];
  const day = ["Bb", "Bb", "F7", "F7", "Cm", "F7", "Bb", "D7", "Gm", "D7", "Eb", "Bb", "Cm", "Gm", "A7", "D7"];
  const tune = "G5.2 D5.2 Bb5.2 | A5.2 G5.4 | Eb5.2 C5.2 G5.2 | F#5.2 G5.4 | Bb5.2 G5.2 Eb5.2 | C5.2 Eb5.2 G5.2 | F#5.4 A5.2 | D5.6 | G5.2 D5.2 Bb5.2 | D6.2 Bb5.4 | C6.2 G5.2 Eb5.2 | G5.2 Bb5.4 | A5.2 C6.2 Eb6.2 | D6.2 C6.2 F#5.2 | G5.6 | -.6";
  const walk = "D5.3 C5 Bb4.2 | F5.6 | Eb5.3 D5 C5.2 | A4.6 | G4.2 C5.2 Eb5.2 | D5.2 C5.2 A4.2 | Bb4.4 D5.2 | F#5.6 | G5.3 F#5 G5.2 | A5.4 F#5.2 | G5.2 Bb5.2 G5.2 | F5.4 D5.2 | Eb5.3 D5 C5.2 | D5.4 Bb4.2 | C#5.2 E5.2 G5.2 | F#5.4 D5.2";
  const second = "D5.2 Bb4.2 G5.2 | F#5.2 D5.4 | C5.2 G4.2 Eb5.2 | A4.2 Bb4.4 | G5.2 Eb5.2 Bb4.2 | G4.2 C5.2 Eb5.2 | D5.4 F#5.2 | A4.6 | D5.2 Bb4.2 G5.2 | Bb5.2 G5.4 | G5.2 Eb5.2 C5.2 | Eb5.2 G5.4 | Eb5.2 A5.2 C6.2 | A5.2 F#5.2 D5.2 | D5.6 | -.6";
  const ticking = (from, bars, gain) => each(bars * 3, (beat) => song.play(beat % 2 ? "tock" : "tick", from + beat, 60, 0.1, gain * (beat % 3 ? 0.7 : 1), { pan: beat % 2 ? 0.55 : -0.55 }));
  const waltz = (start, names, { low = "pizz", hand = "pizz", gain = 0.4, up = 0, bow = 0, glass = 0 }) => names.forEach((name, bar) => {
    const at = start + bar * 3;
    const root = keyOf(chords[name][0]) + up;
    song.play(low, at, root + (low === "bassoon" ? 0 : 12), low === "bassoon" ? 0.8 : 1, gain * 1.15, { pan: -0.3 });
    if (bow > 0) song.play("bassoon", at, root, 0.7, gain * 0.6, { pan: 0.2 });
    for (const step of [1, 2]) song.chord(hand, at + step, chords[name][1], 0.6, gain * (step > 1 ? 0.55 : 0.7), { up, roll: 0.012 });
    if (bow) song.chord("chamber", at, chords[name][1], 3, bow, { up });
    if (glass) song.chord("glasses", at, chords[name][1], 3, glass, { up: up + 12 });
  });
  // She turns the key
  song.play("ratchet", 0, 60, 1, 0.5);
  song.play("ratchet", 3.4, 62, 1, 0.45);
  ticking(6, 90 - 10, 0.3);
  song.line("box", 12, "D6.2 G5.2 D6.2 | D6.2 G5.2 Eb6.2 | D6.2 G5.2 D6.2 | C6.2 A5.2 F#5.2", 0.3, { hold: 3 });
  song.line("box", 24, tune, 0.5, { hold: 3 });
  night.forEach((name, bar) => song.play("box", 24 + bar * 3, keyOf(chords[name][0]) + 24, 3, 0.26, { pan: -0.2 }));
  // The tools join in
  waltz(72, night, {});
  song.line("box", 72, tune, 0.44, { hold: 3 });
  song.line("toy", 72, second, 0.3, { hold: 1.2, pan: 0.4 });
  song.line("clarinet", 96, "-.6 | -.2 F#4 G4 A4 Bb4 | C5.6 | Bb4.4 G4.2 | A4.6 | F#4.6 | G4 A4 Bb4 C5 D5 Eb5 | D5.6", 0.32, { hold: 0.98, pan: -0.25 });
  // Daylight through the shutters
  waltz(120, day, { low: "bassoon", gain: 0.42, glass: 0.07 });
  song.line("clarinet", 120, walk, 0.6, { hold: 0.98 });
  song.line("chamber", 144, "Bb4.3 A4 Bb4.2 | C5.4 A4.2 | Bb4.2 Eb5.4 | D5.4 Bb4.2 | C5.3 Bb4 G4.2 | Bb4.4 G4.2 | A4.2 C#5.2 E5.2 | D5.4 C5.2", 0.36, { hold: 1.02, pan: 0.35 });
  each(8, (bar) => song.line("toy", 144 + bar * 3, bar % 2 ? "- D6 - A5 - F#5" : "- G6 - D6 - Bb5", 0.2, { pan: 0.55 }));
  // Midnight: all the clocks at once, none with another
  ticking(168.33, 8, 0.24);
  ticking(168.6, 8, 0.2);
  each(8, (bar) => {
    const at = 168 + bar * 3;
    const name = bar > 3 ? "G7" : bar % 2 ? "Ad" : "D7";
    song.play("strike", at, bar > 3 ? 67 : 62, 5, 0.42, { pan: bar % 2 ? 0.4 : -0.4 });
    song.chord("glasses", at, chords[name][1], 3, 0.14, { up: 12 });
    song.chord("chamber", at, chords[name][1], 2.9, 0.12 + bar * 0.02);
    song.line("box", at, bar > 3 ? "D6 B5 G5 F5 D5 B4" : bar % 2 ? "Eb6 C6 A5 Eb5 C5 A4" : "D6 C6 A5 F#5 D5 C5", 0.3 + bar * 0.02, { hold: 2 });
    song.line("toy", at + 0.75, bar > 3 ? "F6 D6 B5 G5" : "C6 A5 F#5 Eb5", 0.22, { pan: 0.5 });
    song.play("bassoon", at, bar > 3 ? 43 : 50 - (bar % 2) * 5, 2.8, 0.4);
  });
  song.play("ratchet", 189, 57, 1, 0.5);
  // Everything dances, a fourth higher
  waltz(192, night, { low: "pizz", gain: 0.5, up: 5, bow: 0.17 });
  song.line("box", 192, tune, 0.5, { up: 5, hold: 3 });
  song.line("chamber", 192, tune, 0.6, { up: 5, hold: 1.02, pan: -0.25 });
  song.line("clarinet", 192, second, 0.42, { up: 5, hold: 1, pan: 0.25 });
  song.line("toy", 216, lines(tune).slice(8).join("|"), 0.3, { up: 17, pan: 0.4 });
  each(4, (index) => song.play("strike", 192 + index * 12, 72, 5, 0.26));
  // The spring runs down
  song.line("box", 240, "C6.2 G5.2 Eb6.2 | D6.2 C6.4 | Ab5.2 F5.2 C6.2 | B5.2 C6.4 | C6.2 G5.2 Eb6.2 | D6.2 C6.2 B5.2 | C6.2 G5.2 Eb5.2 | D5.2 -.2 B4.2", 0.42, { hold: 4 });
  each(6, (bar) => song.play("box", 240 + bar * 3, [60, 60, 65, 67, 60, 67][bar], 3, 0.24));
  song.chord("glasses", 240, "C5 Eb5 G5", 6, 0.12);
  song.chord("glasses", 249, "C5 F5 Ab5", 3, 0.1);
  song.chord("glasses", 252, "C5 Eb5 G5", 6, 0.1);
  each(10, (beat) => song.play(beat % 2 ? "tock" : "tick", 249 + beat * 1.5, 60, 0.1, 0.28, { pan: beat % 2 ? 0.55 : -0.55 }));
  song.play("box", 267, 72, 4, 0.3);
});

// ---------- 2. The salt road ----------
// A caravan in the scale of the desert (D E♭ F♯ G A B♭ C). It walks in ten
// eighths, three and two and two and three, and dances in eight when it arrives.
const saltRoad = compose({ bar: 5, beats: 270, tempo: [[0, 72], [20, 112], [100, 124], [120, 138], [256, 138], [262, 90]], loose: 0.012, tail: 7, kit: "desert", mixer: { oud: 1.76, qanun: 1.65, ney: 1, takht: 0.95, drone: 0.9, dum: 0.66, tek: 1.5, ka: 1.32, riq: 1.54, bendir: 0.77, zill: 0.84 } }, (song) => {
  song.play("dunes", 0, 60, 60, 0.8);
  song.play("drone", 0, keyOf("D2"), 98, 0.3);
  song.play("drone", 4, keyOf("A2"), 94, 0.2, { pan: 0.3 });
  // The oud looks for the way
  const free = "D3.4 - A3 Bb3 A3 G3 F#3.2 G3 A3.5 | Bb3 C4 Bb3 A3 G3 F#3.2 Eb3.2 D3.4 | A3 D4.3 Eb4 D4 C4 Bb3 A3.4 | G3 A3 G3 F#3 Eb3 D3.3";
  song.line("oud", 1, free, 0.55, { unit: 0.42, hold: 2.4 });
  const road = "D5.3 Eb5.2 F#5.2 G5.3 | A5.3 G5.2 F#5.2 G5 F#5 Eb5 | F#5.3 G5.2 A5.2 Bb5.3 | A5.7 -.3 | C6.3 Bb5.2 A5.2 Bb5.3 | A5.3 G5.2 F#5.2 G5.3 | F#5 G5 F#5 Eb5.2 F#5.2 Eb5.3 | D5.7 -.3";
  const roots = ["D3", "D3", "G3", "D3", "C3", "G3", "Eb3", "D3"];
  // Long notes are struck again and again.
  const trembled = (voice, beat, text, gain, more) => {
    let at = beat;
    for (const token of text.split(/[\s|]+/).filter(Boolean)) {
      const [name, units = "1"] = token.split(".");
      const long = units * 0.5;
      if (name !== "-") {
        if (long < 1) song.play(voice, at, keyOf(name) + (more.up || 0), long * 1.6, gain, { pan: more.pan });
        else each(Math.round(long * 4), (hit) => song.play(voice, at + hit / 4, keyOf(name) + (more.up || 0), 0.5, gain * (hit ? 0.48 + 0.2 * (hit / (long * 4)) : 1), { pan: more.pan }));
      }
      at += long;
    }
  };
  const ten = (start, bars, loud) => each(bars, (bar) => {
    const at = start + bar * 5;
    for (const [step, voice, gain] of [[0, "bendir", 0.8], [1.5, "tek", 0.36], [2.5, "bendir", 0.5], [3.5, "bendir", 0.62], [4, "ka", 0.3], [4.5, "tek", 0.36]]) song.play(voice, at + step, voice === "bendir" && step === 2.5 ? 64 : 60, 0.4, gain * loud);
    each(10, (step) => song.play("riq", at + step / 2, 60, 0.2, ([0, 3, 5, 7].includes(step) ? 0.3 : 0.14) * loud, { pan: 0.35 }));
    if (bar % 4 === 0) song.play("zill", at, 60, 1, 0.3 * loud, { pan: -0.4 });
  });
  const bassline = (start, up = 0) => roots.forEach((root, bar) => {
    for (const [step, more] of [[0, 0], [1.5, 7], [2.5, 0], [3.5, 12], [4.5, 7]]) song.play("oud", start + bar * 5 + step, keyOf(root) + more - 12 + up, 0.8, step ? 0.3 : 0.44, { pan: -0.3 });
  });
  ten(20, 16, 0.85);
  bassline(20);
  bassline(60);
  song.line("oud", 20, road, 0.62, { up: -12, hold: 1.7, pan: 0.1 });
  song.line("ney", 60, road, 0.6, { hold: 1, glide: true });
  song.line("takht", 60, road, 0.34, { up: -12, hold: 1, glide: true, pan: -0.25 });
  trembled("qanun", 60, "-.10 | -.10 | -.10 | D6.3 C6.2 Bb5.2 A5.3 | -.10 | -.10 | -.10 | D6 C6 Bb5 A5 G5 F#5 Eb5 D5 -.2", 0.3, { pan: 0.45 });
  // Lights ahead
  each(4, (bar) => {
    const at = 100 + bar * 5;
    each(10, (step) => song.play(step % 3 ? "ka" : "dum", at + step / 2, 60, 0.3, 0.24 + bar * 0.09, { pan: step % 2 ? 0.2 : -0.2 }));
    song.chord("takht", at, ["D3 A3 D4", "Eb3 Bb3 Eb4", "D3 A3 F#4", "C3 G3 C4 Eb4"][bar], 5, 0.18 + bar * 0.05);
  });
  trembled("qanun", 100, "D5.4 Eb5.6 | F#5.4 G5.6 | A5.4 Bb5.6 | C6.4 D6.2 Eb6.2 F#6.2", 0.34, { pan: 0.3 });
  song.line("ney", 110, "A5.10 | D6.10", 0.4);
  // The dance
  const maqsum = (start, bars, loud) => each(bars, (bar) => {
    const at = start + bar * 4;
    for (const [step, voice, gain] of [[0, "dum", 0.95], [0.5, "tek", 0.6], [1.5, "tek", 0.62], [2, "dum", 0.85], [3, "tek", 0.68]]) song.play(voice, at + step, 60, 0.4, gain * loud);
    for (const step of [0.25, 0.75, 1, 1.25, 2.25, 2.5, 2.75, 3.25, 3.5, 3.75]) song.play("ka", at + step, 60, 0.2, 0.2 * loud, { pan: 0.2 });
    each(8, (step) => song.play("riq", at + step / 2, 60, 0.2, (step % 2 ? 0.36 : 0.2) * loud, { pan: 0.4 }));
    for (const step of [0, 2]) song.play("bendir", at + step, step ? 63 : 60, 0.5, 0.55 * loud);
    if (bar % 2) song.play("zill", at + 3, 60, 1, 0.22 * loud, { pan: -0.4 });
    if (bar % 8 === 7) each(6, (hit) => song.play(hit % 2 ? "ka" : "tek", at + 2.5 + hit / 4, 60 + hit, 0.2, 0.4 + hit * 0.06));
  });
  const dance = "A4 Bb4 A4 G4 F#4.2 G4 A4 | Bb4.2 A4 G4 A4.4 | G4 A4 G4 F#4 Eb4.2 F#4 G4 | F#4.2 Eb4.2 D4.4 | D5.2 C5 Bb4 A4.2 Bb4 C5 | D5.2 Eb5 D5 C5.4 | Bb4 C5 Bb4 A4 G4.2 A4 Bb4 | A4.3 G4 F#4.2 A4.2";
  const last = `${lines(dance).slice(0, 7).join("|")}| A4 G4 F#4 Eb4 D4.4`;
  const well = "G5.3 A5 Bb5.2 A5.2 | G5.2 F#5.2 G5.4 | F5.3 G5 A5.2 G5.2 | F5.2 Eb5.2 D5.4 | Eb5.2 F5.2 G5.2 F5 Eb5 | D5.4 C5.2 Bb4.2 | C5.2 D5 C5 Bb4.2 C5.2 | A4.8";
  const pulse = (start, roots2, gain) => roots2.split(" ").forEach((root, bar) => {
    for (const [step, more] of [[0, 0], [1.5, 0], [2, 7], [3, 12]]) song.play("oud", start + bar * 4 + step, keyOf(root) + more, 0.7, gain * (step ? 0.75 : 1), { pan: -0.3 });
  });
  maqsum(120, 2, 0.8);
  maqsum(128, 32, 1);
  pulse(120, "D2 D2 D2 D2 C2 D2 D2 C2 G2 D2", 0.5);
  song.line("oud", 128, dance, 0.66, { hold: 1.5 });
  pulse(160, "D2 D2 C2 D2 D2 C2 G2 D2", 0.5);
  song.line("takht", 160, dance, 0.52, { hold: 0.96, glide: true, pan: -0.2 });
  song.line("takht", 160, dance, 0.36, { up: 12, hold: 0.96, glide: true, pan: 0.3 });
  song.line("qanun", 160, dance, 0.46, { up: 12, hold: 1.6, pan: 0.35 });
  pulse(192, "G2 G2 F2 D2 Eb2 G2 C2 D2", 0.48);
  song.line("ney", 192, well, 0.62, { glide: true });
  ["G3 Bb3 D4", "G3 Bb3 D4", "F3 A3 C4", "D3 F3 Bb3", "Eb3 G3 Bb3", "G3 Bb3 D4", "C3 Eb3 G3", "D3 F#3 A3"].forEach((names, bar) => song.chord("takht", 192 + bar * 4, names, 4, 0.22));
  trembled("qanun", 192, "-.8 | D6.2 Bb5.2 G5.4 | -.8 | A5.2 F5.2 D5.4 | -.8 | Bb5.2 G5.2 D5.4 | -.8 | F#5 G5 A5 Bb5 C6 D6 Eb6 F#6", 0.3, { pan: 0.45 });
  pulse(224, "D2 D2 C2 D2 D2 C2 G2 D2", 0.55);
  song.line("oud", 224, last, 0.66, { hold: 1.5 });
  song.line("ney", 224, last, 0.5, { up: 12, glide: true });
  song.line("takht", 224, last, 0.56, { up: 12, hold: 0.96, glide: true, pan: 0.25 });
  song.line("takht", 224, last, 0.46, { hold: 0.96, glide: true, pan: -0.3 });
  song.line("qanun", 224, last, 0.42, { up: 12, hold: 1.6, pan: 0.4 });
  for (const [at, gain] of [[256, 0.9], [257, 0.9], [258, 1]]) {
    song.play("dum", at, 60, 0.5, gain);
    song.play("bendir", at, 58, 1, 0.8);
    song.chord("takht", at, "D3 A3 D4 F#4", at < 258 ? 0.4 : 3, 0.3);
    song.chord("oud", at, "D2 A2 D3 F#3 A3", 2, 0.45, { roll: 0.02 });
  }
  song.play("zill", 258, 60, 1, 0.4);
  song.play("dunes", 258, 60, 11, 0.8);
  song.play("drone", 258, keyOf("D2"), 9, 0.28);
  song.line("ney", 262, "A4.2 Bb4 A4 G4 F#4.2 Eb4 D4.5", 0.42, { glide: true });
});

// ---------- 3. Eight thousand metres ----------
// A small submarine sinks through F minor. A piano under felt, a beat from an
// old record, and something large that answers the sonar.
const metres = compose({ bar: 4, beats: 164, tempo: [[0, 74]], swing: 0.57, loose: 0.014, tail: 8, kit: "abyss", mixer: { felt: 1.15, siren: 0.99, depth: 0.9, sub: 1.1, sonar: 0.65, whale: 0.2, drop: 0.35, kick: 0.61, snare: 1.28, hat: 2.16, crackle: 1.6, hull: 0.6 } }, (song) => {
  const chords = { Fm: ["F1", "F2 C3 Ab3 Eb4 G4 C5"], Db: ["Db2", "Db3 Ab3 C4 F4 Ab4 C5"], Ab: ["Ab1", "Ab2 Eb3 G3 C4 Eb4 Bb4"], Eb: ["Eb2", "Eb3 Bb3 F4 G4 Bb4 D5"], Bbm: ["Bb1", "Bb2 F3 Ab3 Db4 F4 C5"], C7: ["C2", "C3 Bb3 E4 Ab4 Db5 E5"] };
  const round = ["Fm", "Db", "Ab", "Eb", "Fm", "Db", "Bbm", "C7"];
  const ripples = [[0, 2, 3, 5, 4, 3, 2, 3], [0, 1, 3, 4, 5, 4, 3, 1]];
  const hands = (start, names, gain) => names.forEach((name, bar) => {
    const tones = keys(chords[name][1]);
    ripples[bar % 2].forEach((tone, step) => song.play("felt", start + bar * 4 + step / 2, tones[tone], 2.4, gain * (step ? (step % 2 ? 0.62 : 0.8) : 1), { pan: (tone - 2.5) * 0.13 }));
  });
  const water = (start, names, gain) => names.forEach((name, bar) => {
    keys(chords[name][1]).slice(1, 4).forEach((key) => song.play("depth", start + bar * 4, key, 4.3, gain));
  });
  const low = (start, names, gain) => names.forEach((name, bar) => {
    const root = keyOf(chords[name][0]) + 12;
    song.play("sub", start + bar * 4, root, 1.7, gain);
    song.play("sub", start + bar * 4 + 2.5, root, 1.1, gain * 0.9);
    if (bar % 2) song.play("sub", start + bar * 4 + 3.5, root + 7, 0.45, gain * 0.7, { slide: -7 });
  });
  const beat = (start, bars, loud) => each(bars, (bar) => {
    const at = start + bar * 4;
    for (const step of bar % 2 ? [0, 0.75, 2.5] : [0, 2.5]) song.play("kick", at + step, 60, 0.5, 0.8 * loud);
    for (const step of [1, 3]) song.play("snare", at + step, 60, 0.4, 0.62 * loud);
    if (bar % 4 === 3) song.play("snare", at + 3.75, 58, 0.3, 0.26 * loud);
    each(8, (step) => song.play("hat", at + step / 2, 60, 0.1, (step % 2 ? 0.36 : 0.2) * loud, { pan: 0.25 }));
    if (bar % 2) song.play("hat", at + 1.75, 62, 0.1, 0.16 * loud, { pan: 0.25 });
  });
  const sonar = (from, count, every, gain = 0.4) => each(count, (index) => song.play("sonar", from + index * every, 84, 6, gain, { pan: index % 2 ? 0.5 : -0.5 }));
  song.play("hull", 0, 60, 164, 0.7);
  song.play("crackle", 8, 60, 136, 0.5);
  sonar(2, 3, 8);
  song.play("whale", 9, 60, 5, 0.5, { pan: 0.4 });
  each(9, (index) => song.play("drop", 1.3 + index * 1.77, [84, 79, 87, 91, 80, 96, 84, 87, 79][index], 0.4, 0.4, { pan: ((index * 0.37) % 1.4) - 0.7 }));
  water(8, ["Fm", "Fm"], 0.1);
  // Down
  hands(16, round, 0.46);
  water(16, round, 0.1);
  song.line("felt", 32, "-.4 C6.4 | -.4 Ab5.4 | -.4 F5.2 Ab5.2 | G5.8", 0.32, { hold: 1.8 });
  // The light goes on
  const song1 = "C5.6 Eb5.2 | F5.4 Eb5.2 C5.2 | Bb4.3 C5 Eb5.4 | G4.8 | C5.6 Eb5.2 | Ab5.4 G5.2 F5.2 | F5.3 Eb5 Db5.2 C5.2 | E5.8";
  const song2 = "Ab5.6 G5.2 | F5.4 Ab5.2 C6.2 | Bb5.3 Ab5 G5.4 | F5.4 G5.4 | C6.6 Bb5.2 | Ab5.4 G5.2 F5.2 | F5.3 G5 Ab5.2 Db6.2 | C6.4 Bb5.2 E5.2";
  beat(48, 8, 0.85);
  low(48, round, 0.6);
  hands(48, round, 0.42);
  water(48, round, 0.13);
  song.line("siren", 48, song1, 0.55, { glide: true, hold: 1.01 });
  // Something swims alongside
  beat(80, 8, 1);
  low(80, round, 0.66);
  hands(80, round, 0.42);
  water(80, round, 0.2);
  song.line("siren", 80, song2, 0.6, { glide: true, hold: 1.01 });
  song.line("siren", 80, "Eb5.8 | C5.8 | Eb5.8 | Bb4.8 | Ab5.8 | F5.8 | Db5.8 | E5.4 Bb4.4", 0.24, { glide: true, pan: -0.5 });
  song.play("whale", 92, 62, 5, 0.4, { pan: -0.5 });
  // The engines stop
  sonar(112, 2, 8, 0.45);
  song.play("whale", 114, 60, 5, 0.7, { pan: 0.4 });
  song.play("whale", 121, 55, 6, 0.75, { pan: -0.4 });
  water(112, ["Db", "Db", "Bbm", "C7"], 0.16);
  song.line("felt", 112, "-.4 C6.2 Ab5.2 | F5.8 | -.4 Db6.2 C6.2 | Bb5.4 E5.4", 0.34, { hold: 2 });
  song.play("sub", 112, 37, 7.5, 0.5);
  song.play("sub", 120, 34, 3.8, 0.5);
  song.play("sub", 124, 36, 3.8, 0.5);
  beat(128, 5, 0.9);
  low(128, ["Fm", "Db", "Ab", "Eb", "Fm"], 0.62);
  hands(128, [...round.slice(0, 6), "Bbm"], 0.42);
  water(128, [...round.slice(0, 6), "Bbm"], 0.17);
  song.line("siren", 128, lines(song2).slice(0, 5).join("|"), 0.52, { glide: true, hold: 1.01 });
  song.line("felt", 144, "Ab5.4 G5.2 F5.2 | F5.3 Eb5 Db5.2 C5.2", 0.34, { hold: 1.8 });
  sonar(150, 2, 8, 0.36);
  song.chord("felt", 156, "F2 C3 Ab3 Eb4 G4", 8, 0.34, { roll: 0.22 });
  song.chord("depth", 156, "F3 C4 Ab4", 7, 0.13);
});

// ---------- 4. Redline ----------
// Two guitars, bass, drums and a turning organ; E minor, no brakes. The last
// chorus is a tone higher.
const redline = compose({ bar: 4, beats: 340, tempo: [[0, 174], [332, 174]], loose: 0.004, tail: 5, kit: "redline", mixer: { power: 0.61, chug: 0.81, solo: 0.39, clean: 0.66, bass: 0.62, hammond: 0.7, kick: 0.41, snare: 0.55, hat: 1.12, loose: 1.13, tom: 0.7, crash: 0.96, ride: 1.04, howl: 0.45 } }, (song) => {
  const roots = { E: "E2", C: "C2", D: "D2", G: "G2", A: "A2", B: "B2", Bb: "Bb2" };
  const triads = { E: "E4 G4 B4", C: "E4 G4 C5", D: "D4 F#4 A4", G: "D4 G4 B4", A: "E4 A4 C5", B: "D#4 F#4 B4" };
  const hit = (voice, at, gain, key = 60, pan = 0) => song.play(voice, at, key, 0.4, gain, { pan });
  // `style`: how the hands and feet share the bar
  const drums = (start, bars, style, fill = true) => each(bars, (bar) => {
    const at = start + bar * 4;
    const filled = fill && bar === bars - 1;
    const [feet, hands, metal] = { drive: [[0, 1.5, 2.5], [1, 3], "hat"], full: [[0, 0.5, 1.5, 2, 2.5], [1, 3], "loose"], half: [[0, 0.75, 2.75], [2], "ride"], fast: [[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], [1, 3], "ride"] }[style];
    for (const step of feet) if (!filled || step < 2) hit("kick", at + step, 0.9);
    for (const step of hands) if (!filled || step < 2) hit("snare", at + step, 0.85);
    each(metal === "loose" ? 4 : 8, (step) => {
      const time = metal === "loose" ? step : step / 2;
      if (!filled || time < 2) hit(metal, at + time, time % 1 ? 0.3 : 0.48, 60, 0.35);
    });
    if (bar % 4 === 0) hit("crash", at, 0.62, 60, bar % 8 ? 0.4 : -0.4);
    if (filled) [[2, "snare", 60], [2.25, "snare", 60], [2.5, "tom", 67], [2.75, "tom", 67], [3, "tom", 62], [3.25, "tom", 62], [3.5, "tom", 56], [3.75, "tom", 56]].forEach(([step, voice, key], index) => hit(voice, at + step, 0.62 + index * 0.04, key, index / 5 - 0.7));
  });
  const riff = (start, times, { bass = true } = {}) => each(times, (time) => {
    const at = start + time * 8;
    song.line("chug", at, "E2 E2 - E2 E2 -.2 E2 | E2 E2 - E2 E2 -.3", 0.8);
    song.line("power", at, "-.2 G2 -.2 A2 Bb2 - | -.2 D3 -.2", 0.8, { hold: 0.9 });
    song.line("power", at + 6.5, time % 2 ? "B2 A2 G2" : "B2.3", 0.8, { hold: 0.92 });
    if (bass) song.line("bass", at, `E2 E2 G2 E2 E2 A2 Bb2 E2 | E2 E2 D3 E2 E2 ${time % 2 ? "B2 A2 G2" : "B2 B2 B2"}`, 0.75, { hold: 0.85, up: 0 });
  });
  const wall = (start, names, { up = 0, organ = 0, eighths = false } = {}) => names.split(" ").forEach((name, bar) => {
    const at = start + bar * 4;
    const root = keyOf(roots[name]) + up;
    if (eighths) each(8, (step) => song.play(step % 4 ? "chug" : "power", at + step / 2, root, step % 4 ? 0.4 : 0.48, 0.75));
    else song.play("power", at, root, 3.9, 0.8);
    each(8, (step) => song.play("bass", at + step / 2, root + (step === 7 ? 7 : 0), 0.45, step % 2 ? 0.58 : 0.74));
    if (organ) song.chord("hammond", at, triads[name], 3.9, organ, { up });
  });
  const cry = (at, text, gain, more) => song.line("solo", at, text, gain, { hold: 0.98, glide: true, ...more });
  song.play("howl", 0, 60, 4, 0.7);
  riff(8, 2, { bass: false });
  each(4, (beat) => hit("hat", 20 + beat, 0.6));
  drums(24, 8, "drive");
  riff(24, 4);
  // First verse: the guitar holds back, another one sings low
  drums(56, 8, "drive");
  wall(56, "E E C C A A B B", { eighths: true });
  cry(56, "B4.3 E5.3 D5.2 | B4.6 -.2 | C5.3 E5.3 D5.2 | G4.6 -.2 | A4.3 C5.3 B4.2 | A4.4 E5.4 | D#5.3 F#5.3 E5.2 | D#5.8", 0.72);
  const chorus = "E5.3 D5 E5.2 G5.2 | F#5.3 E5 D5.2 A4.2 | G5.3 F#5 E5.2 B4.2 | D5.6 B4 D5 | E5.3 D5 E5.2 G5.2 | A5.3 G5 F#5.2 A5.2 | B5.6 A5.2 | F#5.4 D#5.4";
  const under = `${inScale(lines(chorus).slice(0, 6).join("|"), "E F# G A B C D", -2)}| F#5.6 F#5.2 | D#5.4 B4.4`;
  drums(88, 8, "full");
  wall(88, "C D E G C D B B", { organ: 0.2 });
  cry(88, chorus, 0.85);
  drums(120, 4, "drive");
  riff(120, 2);
  // Solo: alone, then two together
  drums(136, 16, "full");
  wall(136, "E C G D E C A B E C G D A C B B", { organ: 0.13 });
  cry(136, "E5.4 G5.2 A5.2 B5.4 A5.2 G5.2 | E5 G5 C6 G5 E5 G5 C6 G5 E5.4 D5.4 | B5.6 A5.2 G5.4 D5.4 | F#5 A5 D6 A5 F#5 A5 D6 A5 F#5.4 E5.4 | E6.6 D6.2 B5.4 G5.4 | C6 B5 A5 G5 E5 G5 A5 B5 C6.4 E6.4 | A5 C6 E6 C6 A5 C6 E6 C6 D6 C6 B5 A5 G5 A5 B5 C6 | D#6.8 B5.4 F#5.4", 0.88, { unit: 0.25 });
  const twins = "B5.2 G5.2 E5.2 G5.2 B5.2 E6.2 D6.2 B5.2 | C6.2 G5.2 E5.2 G5.2 C6.2 E6.2 D6.2 C6.2 | B5.2 G5.2 D5.2 G5.2 B5.2 D6.2 C6.2 B5.2 | A5.2 F#5.2 D5.2 F#5.2 A5.2 D6.2 C6.2 A5.2 | A5.4 C6.4 E6.8 | G5.4 C6.4 E6.8 |";
  cry(168, `${twins} F#6.12 E6.4 | D#6.16`, 0.8, { unit: 0.25, pan: -0.4 });
  cry(168, `${inScale(twins, "E F# G A B C D", -2)} D#6.12 C6.4 | B5.16`, 0.72, { unit: 0.25, pan: 0.4 });
  // The road is empty for a moment
  drums(200, 8, "half", false);
  ["E", "E", "C", "C", "A", "A", "B", "B"].forEach((name, bar) => {
    const at = 200 + bar * 4;
    const tones = keys(triads[name]);
    [0, 1, 2, 1, 2, 0, 2, 1].forEach((tone, step) => song.play("clean", at + step / 2, tones[tone] + (step === 4 ? 12 : 0), 2, step ? 0.36 : 0.46, { pan: 0.2 }));
    song.play("bass", at, keyOf(roots[name]), 2.6, 0.6);
    song.play("bass", at + 2.75, keyOf(roots[name]), 1.1, 0.5);
    song.chord("hammond", at, triads[name], 4, 0.14 + bar * 0.02);
  });
  cry(216, "-.4 E5.4 | C5.8 | -.4 F#5.4 | D#5.6 E5 F#5", 0.55);
  each(16, (step) => hit("snare", 228 + step / 4, 0.2 + step * 0.045));
  song.play("howl", 224, 60, 4, 0.4);
  drums(232, 8, "full");
  wall(232, "C D E G C D B B", { organ: 0.2 });
  cry(232, chorus, 0.85);
  drums(264, 16, "fast");
  wall(264, "C D E G C D B B C D E G C D B B", { up: 2, organ: 0.24 });
  cry(264, chorus, 0.85, { up: 2, pan: -0.25 });
  cry(264, under, 0.62, { up: 2, pan: 0.4 });
  cry(296, `${lines(chorus).slice(0, 6).join("|")}| B5.4 F#6.4 | D#6.8`, 0.85, { up: 2, pan: -0.25 });
  cry(296, `${lines(chorus).slice(0, 6).join("|")}| F#5.4 B5.4 | B5.8`, 0.6, { up: 14, pan: 0.4 });
  for (const [at, long] of [[328, 0.4], [329.5, 0.4], [331, 0.4], [332, 7]]) {
    song.play("power", at, 42, long, 0.9);
    song.play("bass", at, 42, long, 0.8);
    hit("kick", at, 1);
    hit("snare", at, 0.8);
    hit("crash", at, 0.7);
  }
  song.chord("hammond", 332, "F#4 A4 C#5 F#5", 6, 0.24);
  cry(332, "F#6.12", 0.6);
  each(8, (step) => hit("tom", 332.5 + step / 2, 0.5 - step * 0.04, 66 - step * 1.5, step / 5 - 0.7));
});

// ---------- 5. Sunday on the veranda ----------
// Nothing to do. A guitar with gut strings, someone who whistles, cicadas, and
// the neighbour with an accordion. G major with all the soft chords.
const sunday = compose({ bar: 4, beats: 288, tempo: [[0, 138], [276, 120], [284, 84]], loose: 0.013, tail: 7, kit: "veranda", mixer: { nylon: 1.35, whistle: 0.94, vibes: 0.42, accordion: 0.9, bass: 0.95, shaker: 0.79, rim: 1.2, surdo: 0.77, furin: 0.16, cicadas: 0.34 } }, (song) => {
  // [root, fifth, the fingers]
  const chords = { G: ["G2 D3", "B3 F#4 A4"], G6: ["G2 D3", "B3 E4 A4"], C: ["C3 G2", "B3 D4 E4"], Cm: ["C3 G2", "A3 Eb4 G4"], Bm: ["B2 F#2", "A3 D4 F#4"], E7: ["E2 B2", "G#3 D4 F4"], Am: ["A2 E3", "B3 C4 G4"], D7: ["D3 A2", "F#3 C4 E4"], G7: ["G2 D3", "F3 B3 E4"], F13: ["F2 C3", "Eb3 A3 D4"], Eb: ["Eb3 Bb2", "G3 D4 F4"], Dm: ["D3 A2", "F3 C4 E4"], Em: ["E2 B2", "G3 D4 F#4"], A13: ["A2 E3", "G3 C#4 F#4"], Ds: ["D3 A2", "G3 C4 E4"], Db: ["D3 A2", "F#3 C4 Eb4"] };
  const front = ["G", "G", "C", "Cm", "Bm", "E7", "Am", "D7", "G", "G7", "C", "F13", "Bm", "E7", "Am", "G6"];
  const back = ["Eb", "Eb", "Cm", "F13", "Dm", "G7", "C", "Cm", "Bm", "Em", "A13", "A13", "Am", "Am", "Ds", "Db"];
  const form = ["G", "C", "G", "D7", ...front, ...front, ...back, ...front, "Am", "D7", "G6", "G"];
  form.forEach((name, bar) => {
    const at = bar * 4;
    const [root, fifth] = keys(chords[name][0]);
    // The second chord of the last but one bar
    const split = name === "Am" && form[bar + 1] === "G6";
    const late = split ? keys(chords.D7[0])[0] : fifth;
    if (bar < form.length - 1) {
      song.play("nylon", at, root, 1.8, 0.42);
      song.play("nylon", at + 2, late, 1.8, 0.36);
      for (const step of bar % 2 ? [0.5, 1.5, 3] : [0, 1, 2.5, 3.5]) song.chord("nylon", at + step, chords[split && step >= 2 ? "D7" : name][1], step === 3 ? 0.9 : 0.6, 0.27, { roll: 0.012, pan: 0.15 });
    }
    if (bar < 4 || bar > form.length - 3) return;
    song.play("bass", at, root, 1.4, 0.6);
    song.play("bass", at + 1.5, late, 0.5, 0.42);
    song.play("bass", at + 2, late, 1.4, 0.56);
    song.play("bass", at + 3.5, keys(chords[form[bar + 1]][0])[0], 0.5, 0.4);
    each(8, (step) => song.play("shaker", at + step / 2, 60, 0.1, step % 4 === 2 ? 0.5 : step % 2 ? 0.24 : 0.36, { pan: 0.4 }));
    for (const step of bar % 2 ? [1, 2.5] : [0, 1.5, 3]) song.play("rim", at + step, 60, 0.1, 0.5, { pan: -0.35 });
    song.play("surdo", at + 2, 60, 0.6, 0.5);
    song.play("surdo", at + 1.5, 62, 0.3, 0.22);
  });
  song.play("cicadas", 0, 60, 284, 0.6);
  [1.4, 6.2, 14.7, 79.3, 143, 146.6, 207.5, 239, 281, 285.5].forEach((at, index) => song.play("furin", at, 60 + ((index * 3) % 5), 2, 0.5, { pan: index % 2 ? 0.6 : 0.8 }));
  const tune = "- B4 D5 F#5.3 E5.2 | D5.3 B4.5 | - C5 E5 G5.3 F#5.2 | Eb5.5 D5 C5.2 | D5.3 F#5.3 A5.2 | G#5.3 F5.3 E5.2 | C5.3 E5.3 G5.2 | F#5.5 -.3 | - B4 D5 F#5.3 A5.2 | B5.3 A5 F5.4 | E5.3 G5.3 B5.2 | A5.3 G5 Eb5.4 | D5.2 F#5.2 A5.2 F#5.2 | G#5.2 B5.2 D5.4 | C5.2 E5.2 F#5.2 A5.2 | G5.5 -.3";
  song.line("whistle", 16, tune, 0.6, { up: 12, hold: 0.97, glide: true });
  // The vibraphone thinks about it
  song.line("vibes", 80, "- D5 F#5 A5 B5.2 A5 F#5 | D5.2 E5 F#5 G5 F#5 D5 B4 | C5 E5 G5 B5 D6.2 B5.2 | C6 A5 G5 Eb5 C5.2 D5 Eb5 | F#5.3 D5 B4 D5 F#5 A5 | G#5 F5 D5 B4 G#4.2 B4 D5 | E5 G5 B5 C6 B5.2 G5 E5 | F#5 A5 C6 Eb6 D6.2 C6 A5 | B5.3 D6 F#6.2 D6.2 | F6 D6 B5 G5 F5.2 E5 D5 | E5 G5 B5 D6 C6.2 B5 G5 | A5 G5 Eb5 C5 A4.2 C5 Eb5 | D5 F#5 A5 B5 A5 F#5 D5 B4 | G#5 B5 D6 F6 E6.2 D6 B5 | C6 A5 E5 C5 F#5 A5 C6 D6 | B5.3 G5.5", 0.5, { hold: 1.8, pan: -0.15 });
  // Next door
  song.line("accordion", 144, "G5.6 F5.2 | D5.8 | Eb5.6 D5.2 | C5.4 A4.4 | F5.6 E5.2 | D5.4 B4.4 | E5.3 D5 G4.4 | A4.4 Eb5.4 | D5.6 F#5.2 | E5.4 B4.4 | C#5.3 E5.3 F#5.2 | G5.8 | E5.3 C5.3 B4.2 | E5.6 C5.2 | D5.3 G5.3 A5.2 | F#5.4 Eb5.4", 0.56, { hold: 0.98, pan: -0.2 });
  song.line("vibes", 176, "-.4 A5 F#5 D5.2 | -.4 G5 D5 B4.2 | -.8 | -.2 C#6 A5 F#5 E5 C#5.2 | -.8 | -.2 G5 B5 C6 E6 D6.2 | -.8 | -.4 F#5 A5 C6 Eb6", 0.32, { hold: 2, pan: 0.35 });
  // All of them
  song.line("whistle", 208, tune, 0.6, { up: 12, hold: 0.97, glide: true });
  song.line("accordion", 208, "B4.8 | F#4.4 G4.4 | E4.8 | G4.8 | F#4.8 | F4.8 | E4.4 G4.4 | A4.8 | F#4.8 | F4.8 | G4.8 | A4.4 G4.4 | F#4.8 | F4.8 | E4.4 C5.4 | B4.8", 0.34, { hold: 0.98, pan: -0.35 });
  song.line("vibes", 240, "-.3 F#6 D6.2 B5.2 | -.8 | -.3 D6 B5.2 G5.2 | -.8 | -.3 A5 F#5.2 D5.2 | -.8 | -.8 | -.4 D6.4", 0.32, { hold: 2, pan: 0.35 });
  song.line("whistle", 272, "C6.3 E6.3 G6.2 | F#6.3 A5.5 | B5.8", 0.5, { hold: 0.97, glide: true });
  song.chord("nylon", 284, "G2 D3 B3 F#4 A4 D5", 6, 0.38, { roll: 0.09 });
  song.play("bass", 280, 43, 3, 0.5);
});

// ---------- 6. What the snow remembers ----------
// An old song from the far north, in A minor with a high sixth. One voice, the
// men of the village, a fiddle, and at last all of them, in C minor.
const remembers = compose({ bar: 4, beats: 164, tempo: [[0, 66], [72, 76], [104, 74], [136, 66], [152, 52]], loose: 0.016, tail: 9, kit: "snow", mixer: { soprano: 0.8, men: 0.74, women: 0.72, fiddle: 0.96, kantele: 0.95, lyre: 0.8, drum: 0.71, hoop: 0.88, bells: 0.84, ice: 0.5, blizzard: 0.75 } }, (song) => {
  const chords = { Am: ["A2", "A3 C4 E4"], F: ["F2", "A3 C4 F4"], C: ["C3", "G3 C4 E4"], G: ["G2", "G3 B3 D4"], Dm: ["D3", "A3 D4 F4"], Em: ["E2", "G3 B3 E4"] };
  const one = ["Am", "F", "C", "G", "Dm", "Am", "F", "Em"];
  const two = ["Am", "G", "F", "C", "Dm", "Em", "Am", "Am"];
  const first = "E5.3 D5 C5.2 A4.2 | C5.4 A4.4 | E5.3 F5 G5.2 E5.2 | D5.8 | F5.3 E5 D5.2 A4.2 | C5.3 B4 A4.4 | A4.2 C5.2 F5.3 E5 | E5.4 D5.2 B4.2";
  const second = "A5.4 G5.2 E5.2 | D5.3 E5 G5.4 | F5.2 E5.2 C5.2 A4.2 | G4.4 C5.4 | D5.3 E5 F5.2 A5.2 | G5.3 F#5 E5.4 | A4.2 B4.2 C5.2 B4.2 | A4.8";
  const wires = (start, names, gain, up = 0) => names.forEach((name, bar) => {
    const [root] = keys(chords[name][0]);
    const [low, middle, high] = keys(chords[name][1]);
    [root, low, middle, high, low + 12, high, middle, low].forEach((key, step) => song.play("kantele", start + bar * 4 + step / 2, key + up, 4, gain * (step ? 0.72 : 1), { pan: step / 7 - 0.5 }));
  });
  const choir = (voice, start, names, gain, up = 0) => names.forEach((name, bar) => song.chord(voice, start + bar * 4, chords[name][1], 4.05, gain, { up }));
  const ground = (start, names, gain, up = 0) => names.forEach((name, bar) => song.play("lyre", start + bar * 4, keys(chords[name][0])[0] + up, 4.1, gain));
  const steps = (start, bars, loud) => each(bars, (bar) => {
    const at = start + bar * 4;
    for (const [step, gain] of [[0, 0.9], [1.5, 0.45], [2, 0.7], [3.5, 0.4]]) song.play("drum", at + step, step === 2 ? 63 : 60, 1, gain * loud);
    for (const step of [1, 3]) song.play("hoop", at + step, 60, 0.3, 0.5 * loud, { pan: 0.3 });
    each(4, (step) => song.play("bells", at + step, 60, 0.4, (step % 2 ? 0.26 : 0.42) * loud, { pan: -0.35 }));
    if (bar % 4 === 3) each(4, (hit) => song.play("drum", at + 3 + hit / 4, 66 - hit, 0.6, (0.4 + hit * 0.12) * loud));
  });
  const sing = (voice, start, text, gain, more) => song.line(voice, start, text, gain, { hold: 1.01, glide: true, ...more });
  song.play("blizzard", 0, 60, 74, 0.9);
  song.play("ice", 0, 60, 70, 0.7);
  song.line("kantele", 2, "A3.2 E4.2 A4.2 C5.2 | B4.4 E4.4", 0.4, { hold: 4 });
  song.play("lyre", 4, 45, 4.4, 0.22);
  // One voice
  song.play("lyre", 8, 45, 16.2, 0.2);
  song.play("lyre", 24, 38, 8.2, 0.2);
  song.play("lyre", 32, 41, 4.2, 0.2);
  song.play("lyre", 36, 40, 4.2, 0.2);
  sing("soprano", 8, first, 0.62);
  [[12, "F3 C4 A4"], [20, "G3 D4 B4"], [28, "A3 E4 C5"], [36, "E3 B3 G4"]].forEach(([at, names]) => song.chord("kantele", at, names, 5, 0.32, { roll: 0.16 }));
  // The men
  wires(40, two, 0.34);
  choir("men", 40, two, 0.24);
  ground(40, two, 0.24);
  sing("soprano", 40, second, 0.6);
  sing("fiddle", 56, "-.8 | -.8 | E4.4 D4.2 A4.2 | C5.4 E4.4", 0.36, { pan: 0.35 });
  // They walk
  steps(72, 8, 0.85);
  wires(72, one, 0.34);
  ground(72, one, 0.3);
  choir("men", 72, one, 0.17);
  // The bow never stands still.
  song.line("fiddle", 72, "E5.3 F5 E5 D5 C5.2 B4 C5 A4.4 B4.2 | C5.3 D5 C5 B4 A4.2 G4 A4 F4.2 A4.2 C5.2 | E5.3 F5 G5 F5 E5.2 G5 A5 G5.2 E5.4 | D5.3 E5 D5 C5 B4.2 D5.6 E5.2 | F5.3 G5 F5 E5 D5.2 E5 F5 D5.2 A4.4 | C5.3 D5 C5 B4 A4.2 B4 C5 A4.6 | A4.2 C5.2 F5.2 A5.2 G5 F5 E5.2 F5.4 | E5.4 F#5.2 G5.2 B5.4 G5.4", 0.66, { unit: 0.25, hold: 1, pan: 0.1 });
  // All of them, higher up
  steps(104, 8, 1.1);
  wires(104, two, 0.42, 3);
  ground(104, two, 0.36, 3);
  choir("men", 104, two, 0.34, 3);
  choir("women", 104, two, 0.28, 15);
  sing("soprano", 104, second, 0.8, { up: 3 });
  sing("fiddle", 104, "C6.4 B5.2 G5.2 | G5.4 B5.4 | A5.2 G5.2 E5.2 C5.2 | C5.4 E5.4 | F5.3 G5 A5.2 C6.2 | B5.3 A5 G5.4 | C5.2 D5.2 E5.2 D5.2 | C5.8", 0.42, { up: 3, pan: 0.35 });
  sing("fiddle", 104, "A3.8 | B3.8 | C4.8 | E4.8 | D4.8 | B3.8 | C4.8 | A3.8", 0.34, { up: 3, pan: -0.35 });
  // The tracks fill up again
  song.play("blizzard", 130, 60, 30, 0.9);
  song.play("ice", 132, 60, 28, 0.7);
  song.play("lyre", 136, 48, 16.2, 0.2);
  song.chord("men", 136, "C4 Eb4 G4", 8, 0.17);
  song.chord("men", 144, "C4 F4 Ab4", 8, 0.13);
  sing("soprano", 136, lines(first).slice(0, 2).join("|"), 0.5, { up: 3 });
  song.line("kantele", 144, "Ab4.3 G4 F4.2 C4.2 | F4.4 C4.4", 0.34, { hold: 4 });
  song.line("kantele", 152, "C3.2 G3.2 C4.2 Eb4.2 | D5.4 G5.4", 0.32, { hold: 5 });
  sing("soprano", 156, "G4.8", 0.3);
});

// `amount` makes them about equally loud, `made` says that their instruments
// have to be computed first.
export const OST = [
  { title: "The clockmaker's daughter", amount: 0.6, ...clockmaker },
  { title: "The salt road", amount: 0.5, ...saltRoad },
  { title: "Eight thousand metres", amount: 0.45, ...metres },
  { title: "Redline", amount: 0.31, ...redline },
  { title: "Sunday on the veranda", amount: 0.49, ...sunday },
  { title: "What the snow remembers", amount: 0.47, ...remembers },
].map((track) => ({ ...track, made: true }));
