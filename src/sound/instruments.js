// The instruments of the soundtrack. Every piece has a kit of its own, built for
// it out of synthesis.js; no instrument is shared. Those of the album by three
// composers lie beside its pieces (trio-*.js). Free of the browser, so that
// the worker (instrument-worker.js) and the tests can use it; sampler.js plays them.
//
// `make(rate, hz, key)` gives one sound as samples, or two channels of them.
// Tones are made for every `step`th key and shifted in between; those with a
// `loop` [from, to] in seconds can be held. A `fixed` one has no pitch of its
// own and is made at key 60. `touch`: played softer than this it is darker.
import { CROWD } from "../burger/burger-crowd.js";
import { makeSystemSound } from "./cast-sound.js";
import { SOUND_SETS, SYSTEM_SOUNDS, soundKit } from "./sounds.js";
import { SUNG, TAU, analog, around, bars, blown, body, bowed, dice, drive, ended, filter, fixed, formed, gale, held, hiss, knock, level, loopable, metal, mix, players, pluck, ring, samples, scatter, shaped, sides, skin, struck, sung, sway } from "./synthesis.js";
import { KITS as CLAUDE_KITS } from "../music/trio-claude.js";
import { KITS as DEEPSEEK_KITS } from "../music/trio-deepseek.js";
import { KITS as KIMI_KITS } from "../music/trio-kimi.js";

// ---------- The clockmaker's daughter ----------
// Things that lie on a workbench, and a few players who are no bigger.
const clock = {
  // Steel tongues: their second tone is more than six times the first. None is
  // exactly in tune, and each lets go of its pin with a click.
  box: { step: 2, touch: 0.4, release: 1.6, hall: 0.45, make: (rate, hz, key) => {
    const own = hz * 2 ** ((dice(key * 31)() - 0.5) / 120);
    const data = bars(rate, 3.4, own, [[1, 1, 1], [1.004, 0.3, 0.8], [2, 0.1, 0.5], [6.27, 0.24, 0.13], [17.55, 0.08, 0.03]], 1.15 * 2 ** (-(key - 76) / 22));
    return mix(mix(data, knock(rate, { hz: 5200, fade: 0.002, seed: key }), 0.35), bars(rate, 0.2, 410, [[1, 1, 1]], 0.02), 0.12);
  } },
  toy: { step: 3, touch: 0.4, release: 0.3, hall: 0.3, make: (rate, hz, key) => mix(bars(rate, 1.4, hz, [[1, 1, 1], [2.76, 0.55, 0.5], [5.4, 0.4, 0.28], [8.93, 0.22, 0.14]], 0.34), knock(rate, { hz: 950, fade: 0.012, seed: key }), 0.6) },
  pizz: { step: 3, touch: 0.5, release: 0.3, hall: 0.4, make: (rate, hz, key) => {
    // Three players who are never quite together
    const data = samples(rate, 1);
    [0, 0.007, 0.013].forEach((late, index) => mix(data, pluck(rate, 0.95, hz * 2 ** ((index - 1) / 300), { where: 0.17, bright: 0.12, sustain: 0.75, hard: 2300, seed: key + index }), 1, Math.round(late * rate)));
    return body(data, rate, [[280, 2, 6], [520, 2, 4]]);
  } },
  // A closed tube has almost only every other overtone.
  clarinet: held(0.035, 0.1, { touch: 0.5, hall: 0.35, make: (rate, hz) => blown(rate, hz, { overtones: [1, 0.03, 0.62, 0.05, 0.36, 0.07, 0.2, 0.08, 0.12, 0.06, 0.06], breath: 0.03, vibrato: [4.6, 3], seed: 211 }) }),
  bassoon: held(0.03, 0.09, { touch: 0.5, hall: 0.3, make: (rate, hz) => blown(rate, hz, { overtones: formed(hz, [[480, 170, 1], [1180, 260, 0.34]], 0.45), breath: 0.03, vibrato: [4.9, 5], seed: 213 }) }),
  chamber: held(0.12, 0.3, { step: 4, touch: 0.4, hall: 0.5, make: (rate, hz) => bowed(rate, hz, { count: 4, spread: 8, vibrato: [5.6, 15, 0.1], drift: 6, seed: 217 }) }),
  // Wet fingers on glasses
  glasses: held(0.5, 0.9, { step: 4, hall: 0.7, make: (rate, hz) => {
    const data = blown(rate, hz, { overtones: [1, 0.1, 0.05], breath: 0.05, vibrato: [3.6, 4], seed: 219 });
    return shaped(data, rate, (time) => 1 + 0.22 * Math.sin(time * TAU * 4.375));
  } }),
  strike: { step: 5, release: 3, hall: 0.6, make: (rate, hz) => bars(rate, 5, hz, [[0.5, 0.5, 1.4], [1, 1, 1], [1.19, 0.7, 0.8], [1.5, 0.45, 0.7], [2, 0.6, 0.6], [2.74, 0.3, 0.35], [3.76, 0.22, 0.2], [5.1, 0.12, 0.1]], 1.7) },
  tick: fixed(0.15, (rate) => mix(bars(rate, 0.12, 2850, [[1, 1, 1], [1.72, 0.6, 0.6]], 0.006), knock(rate, { hz: 6000, fade: 0.002 }), 0.8)),
  tock: fixed(0.15, (rate) => mix(bars(rate, 0.14, 1780, [[1, 1, 1], [1.61, 0.6, 0.6]], 0.008), knock(rate, { hz: 4200, fade: 0.003 }), 0.7)),
  // The key that winds it up
  ratchet: fixed(0.2, (rate) => {
    const data = samples(rate, 1.3);
    for (let tooth = 0; tooth < 15; tooth += 1) mix(data, mix(bars(rate, 0.05, 1500 + tooth * 35, [[1, 1, 1], [2.3, 0.7, 0.6]], 0.005), knock(rate, { hz: 3300, fade: 0.004, seed: tooth }), 1), 0.7 + 0.3 * Math.sin(tooth), Math.round((tooth * 0.078 + 0.012 * Math.sin(tooth * 2.1)) * rate) + 600);
    return data;
  }),
};

// ---------- The salt road ----------
const reedAir = (rate, hz) => blown(rate, hz, { overtones: [1, 0.52, 0.3, 0.2, 0.1, 0.06], breath: 0.85, vibrato: [4.9, 20], bend: 90, seed: 311 });
const desert = {
  // Pairs of gut strings on a wide, round back; a quill
  oud: { step: 2, touch: 0.5, release: 0.25, hall: 0.22, make: (rate, hz, key) => {
    const data = pluck(rate, 2.2, hz * 1.0014, { where: 0.13, bright: 0.3, sustain: 1.9, hard: 4600, seed: key });
    mix(data, pluck(rate, 2.19, hz * 0.9986, { where: 0.15, bright: 0.3, sustain: 1.7, hard: 4600, seed: key + 50 }), 0.9, Math.round(rate * 0.004));
    return body(mix(data, knock(rate, { hz: 1900, fade: 0.005, seed: key }), 0.5), rate, [[110, 1.5, 5], [215, 1.6, 5], [430, 2, 2], [1500, 1.2, 3]]);
  } },
  // Three metal strings for a tone
  qanun: { step: 3, touch: 0.45, release: 0.6, hall: 0.4, make: (rate, hz, key) => {
    const data = samples(rate, 2.8);
    [-2.5, 0.5, 2.4].forEach((cents, index) => mix(data, pluck(rate, 2.8, hz * 2 ** (cents / 1200), { where: 0.08, bright: 0.82, sustain: 3.2, hard: 9000, seed: key + index * 9 })));
    return body(data, rate, [[330, 1.6, 4], [2600, 1, 4]]);
  } },
  ney: held(0.06, 0.16, { hall: 0.6, make: reedAir }),
  // Violins that play the same line, each in its own way
  takht: held(0.06, 0.16, { touch: 0.4, hall: 0.35, make: (rate, hz) => bowed(rate, hz, { count: 5, spread: 9, vibrato: [6.2, 20, 0.15], drift: 9, seed: 317, hair: 0.08 }) }),
  // A drone whose overtones pass by one after another
  drone: held(1.2, 1.6, { step: 5, hall: 0.4, make: (rate, hz) => {
    const data = samples(rate, 4.7);
    for (let tone = 1; tone < 34; tone += 1) {
      const w = (TAU * hz * tone) / rate;
      for (let index = 0; index < data.length; index += 1) {
        const center = 9 + 7 * Math.sin((index / rate / 3.2) * TAU);
        data[index] += Math.sin(w * index + tone * tone) * (0.5 / tone + 0.3 * Math.exp(-(((tone - center) / 3.2) ** 2)));
      }
    }
    return data;
  } }),
  dum: fixed(0.2, (rate) => skin(rate, 1, 88, { fade: 0.2, bend: 0.22, tones: [[1, 1], [2.05, 0.35], [3.1, 0.16]], hit: 0.3, tone: 1200, seed: 321 })),
  tek: fixed(0.22, (rate) => mix(bars(rate, 0.35, 560, [[1, 0.7, 1], [1.83, 0.9, 0.8], [2.91, 0.8, 0.55], [4.6, 0.5, 0.3]], 0.034), knock(rate, { hz: 4200, fade: 0.008, q: 0.6, seed: 322 }), 1.1)),
  ka: fixed(0.22, (rate) => mix(bars(rate, 0.25, 640, [[1, 0.4, 1], [1.83, 0.7, 0.8], [2.91, 0.8, 0.5]], 0.02), knock(rate, { hz: 5200, fade: 0.007, q: 0.6, seed: 323 }), 1)),
  riq: fixed(0.2, (rate) => {
    const data = samples(rate, 0.4);
    for (const [late, gain] of [[0, 1], [0.017, 0.6], [0.036, 0.35]]) mix(data, metal(rate, 0.35, { from: 4300, to: 13000, count: 36, fade: 0.045, seed: 324 + late * 1000, wash: 0.5 }), gain, Math.round(late * rate));
    return data;
  }),
  // A frame drum with a gut string that buzzes against the skin
  bendir: fixed(0.4, (rate) => {
    const data = skin(rate, 1.5, 74, { fade: 0.34, bend: 0.2, hit: 0.35, tone: 1500, seed: 325 });
    const buzz = shaped(filter(hiss(rate, 1.2, 326), rate, "band", 1100, 0.8), rate, (time) => Math.exp(-time / 0.2) * (0.5 + 0.5 * Math.sin(time * 74 * TAU)) ** 3);
    return mix(data, buzz, 0.9);
  }),
  zill: fixed(0.5, (rate) => bars(rate, 2, 2950, [[1, 1, 1], [1.007, 0.8, 0.9], [2.13, 0.5, 0.5], [3.2, 0.3, 0.3], [4.4, 0.2, 0.15]], 0.42)),
  dunes: around(3, 4, (rate) => sides((side) => mix(gale(rate, 7, { hz: 520, swing: 260, seed: 330 + side }), filter(hiss(rate, 7, 332 + side), rate, "high", 5000), 0.05)), { hall: 0.1 }),
};

// ---------- Eight thousand metres down ----------
// Sounds that have come a long way through water: soft, dark, a little worn.
const worn = (data, rate, every, edge) => {
  for (let index = 0; index < data.length; index += 1) data[index] = Math.round(data[index - (index % every)] * 900) / 900;
  return filter(filter(data, rate, "low", edge, 0.7), rate, "low", edge * 1.3, 0.6);
};
const abyss = {
  // Felt between hammer and string, a microphone close to the keys
  felt: { step: 3, touch: 0.5, release: 0.5, hall: 0.45, echo: 0.1, make: (rate, hz, key) => {
    const data = struck(rate, hz, key, { edge: 620 + key * 5, hit: 0.5, wood: 190 + key * 3, longest: 5, loose: 2.6 });
    return sway(filter(data, rate, "low", 2600, 0.5), rate, 0.7, 5);
  } },
  // Something between a voice and a saw blade
  siren: held(0.16, 0.4, { hall: 0.75, echo: 0.16, make: (rate, hz) => blown(rate, hz, { overtones: [1, 0.24, 0.1, 0.03], breath: 0.03, vibrato: [5.3, 28], seed: 411, wait: 0.35 }) }),
  depth: held(1.4, 1.8, { step: 4, hall: 0.6, make: (rate, hz) => sides((side) => sway(analog(rate, 4.7, hz, { count: 6, spread: 15, open: 900, closed: 520, time: 1.6, q: 0.9, seed: 413 + side }), rate, 0.45, 7, 0, side * 2)) }),
  sub: held(0.02, 0.12, { step: 6, hall: 0, make: (rate, hz) => drive(ring(ring(samples(rate, 4.7), rate, hz, 1, 1e6), rate, hz * 2, 0.16, 1e6), 1.3) }),
  // It comes back from the walls of the trench.
  sonar: { step: 6, release: 3, hall: 0.8, make: (rate, hz) => {
    const ping = shaped(bars(rate, 1.6, hz, [[1, 1, 1], [2, 0.08, 0.5]], 0.42), rate, (time) => Math.min(1, time / 0.012));
    const data = samples(rate, 5.4);
    [[0, 1], [0.93, 0.32], [1.71, 0.17], [2.66, 0.09], [3.7, 0.04]].forEach(([late, gain], index) => mix(data, index ? filter(ping.slice(), rate, "low", hz * (1.5 - index * 0.2), 0.7) : ping, gain, Math.round(late * rate)));
    return data;
  } },
  whale: fixed(0.9, (rate) => sides((side) => {
    const data = samples(rate, 5);
    [1, 2, 3, 4, 5].forEach((tone) => {
      let phase = 0;
      for (let index = 0; index < data.length; index += 1) {
        const time = index / rate;
        const hz = 190 * 2 ** (0.75 * Math.sin((time / 5) * Math.PI) ** 2 - 0.35 * (time / 5) ** 3 + 0.012 * Math.sin(time * 27)) * tone;
        phase += (TAU * hz) / rate;
        const throat = Math.exp(-(((hz - 520 - 260 * Math.sin(time * 1.3)) / 260) ** 2));
        data[index] += Math.sin(phase + side * tone * 0.6) * (0.5 / tone ** 1.5 + 0.6 * throat) * Math.sin((time / 5) * Math.PI) ** 0.7;
      }
    });
    return data;
  })),
  drop: { step: 4, release: 1, hall: 0.8, echo: 0.3, make: (rate, hz) => {
    const data = samples(rate, 0.5);
    let phase = 0;
    for (let index = 0; index < data.length; index += 1) {
      const time = index / rate;
      phase += (TAU * hz * (1 - 0.32 * Math.exp(-time / 0.02))) / rate;
      data[index] = Math.sin(phase) * Math.exp(-time / 0.09) * Math.min(1, time / 0.003);
    }
    return data;
  } },
  // Drums from an old record
  kick: fixed(0.05, (rate) => worn(drive(skin(rate, 0.7, 52, { fade: 0.2, bend: 1.5, tones: [[1, 1], [1.7, 0.2]], hit: 0.35, tone: 1800, seed: 421 }), 1.5), rate, 4, 3000)),
  snare: fixed(0.22, (rate) => worn(mix(skin(rate, 0.5, 172, { fade: 0.08, bend: 0.12, hit: 0.5, tone: 3000, seed: 422 }), knock(rate, { hz: 2300, q: 0.5, fade: 0.09, seconds: 0.5, seed: 423 }), 1.3), rate, 4, 4600)),
  hat: fixed(0.08, (rate) => worn(metal(rate, 0.2, { from: 3800, to: 9500, count: 40, fade: 0.028, seed: 424, wash: 1.2 }), rate, 3, 6400)),
  crackle: around(1, 2, (rate) => sides((side) => mix(scatter(rate, 130, 430 + side, (next) => knock(rate, { hz: 1500 + next() * 4000, fade: 0.0009, seconds: 0.012, seed: next() * 1e6 })), filter(hiss(rate, 7, 432 + side), rate, "high", 3000), 0.012))),
  hull: around(3, 4, (rate) => sides((side) => mix(filter(filter(hiss(rate, 7, 434 + side), rate, "low", 130, 0.9), rate, "low", 220), scatter(rate, 5, 437 + side, (next) => shaped(filter(players(rate, 1.2, 60 + next() * 50, { count: 2, spread: 30, drift: 60, seed: next() * 999 }), rate, "band", 300 + next() * 300, 6), rate, (time) => Math.sin((time / 1.2) * Math.PI) ** 2)), 0.05))),
};

// ---------- Redline ----------
// A wall of amplifiers. Strings that sound together have to be distorted
// together, so a chord is one sound here.
const amp = (data, rate, gain) => {
  filter(data, rate, "high", 110, 0.7);
  body(data, rate, [[750, 0.8, 5]]);
  drive(data, gain, 0.18);
  drive(filter(data, rate, "low", 6500, 0.6), 1.7);
  // The loudspeaker
  filter(filter(data, rate, "low", 4300, 0.9), rate, "low", 5200, 0.7);
  return body(filter(data, rate, "high", 85, 0.8), rate, [[120, 1.2, 4], [420, 1, -4], [2500, 1.2, 5]]);
};
const chordOf = (rate, seconds, hz, ratios, { sustain, bright, seed }) => {
  const data = samples(rate, seconds);
  ratios.forEach((ratio, index) => mix(data, pluck(rate, seconds - 0.02, hz * ratio * (1 + (dice(seed + index)() - 0.5) * 0.0016), { where: 0.11, bright, sustain, hard: 5500, seed: seed + index }), 1, Math.round(index * 0.0018 * rate)));
  return data;
};
const redline = {
  power: { step: 2, release: 0.07, hall: 0.12, make: (rate, hz, key) => sides((side) => amp(chordOf(rate, 3.2, hz, [1, 1.4983, 2], { sustain: 9, bright: 0.72, seed: key * 7 + side * 100 }), rate, 9)) },
  // The hand lies on the strings.
  chug: { step: 2, release: 0.03, hall: 0.05, make: (rate, hz, key) => sides((side) => shaped(amp(chordOf(rate, 0.4, hz, [1, 1.4983], { sustain: 0.5, bright: 0.2, seed: key * 5 + side * 100 }), rate, 8), rate, (time) => Math.exp(-time / 0.11))) },
  solo: { step: 2, release: 0.09, hall: 0.3, echo: 0.3, make: (rate, hz, key) => {
    const data = shaped(chordOf(rate, 3.4, hz, [1], { sustain: 14, bright: 0.85, seed: key }), rate, (time) => Math.min(2.5, 1 + time));
    return filter(sway(amp(data, rate, 16), rate, 5.7, 26, 0.22), rate, "low", 5200, 0.6);
  } },
  clean: { step: 3, touch: 0.4, release: 0.5, hall: 0.4, echo: 0.16, make: (rate, hz, key) => {
    const data = pluck(rate, 3.2, hz, { where: 0.21, bright: 0.68, sustain: 5, hard: 5200, seed: key });
    return sides((side) => mix(data.slice(), sway(data, rate, 0.9, 9, 0, side * 2.4), 0.8));
  } },
  bass: { step: 3, touch: 0.5, release: 0.05, hall: 0.02, make: (rate, hz, key) => {
    const data = pluck(rate, 1.8, hz, { where: 0.09, bright: 0.6, sustain: 4, hard: 5000, seed: key });
    return mix(filter(data.slice(), rate, "low", 420, 0.7), filter(drive(data, 5), rate, "low", 2700, 0.7), 0.32);
  } },
  // An organ with a loudspeaker that turns
  hammond: held(0.01, 0.12, { step: 4, hall: 0.3, make: (rate, hz) => sides((side) => {
    const data = samples(rate, 4.7);
    [[0.5, 0.8], [1, 1], [1.5, 0.7], [2, 0.6], [3, 0.3], [4, 0.24]].forEach(([ratio, gain], index) => ring(data, rate, hz * ratio, gain, 1e6, index * 1.7));
    return shaped(sway(drive(data, 0.9), rate, 6.7, 12, 0, side * 1.6), rate, (time) => 1 + 0.25 * Math.sin(time * TAU * 6.7 + side * 1.6));
  }) }),
  kick: fixed(0.03, (rate) => drive(mix(skin(rate, 0.5, 54, { fade: 0.12, bend: 2, tones: [[1, 1], [1.6, 0.25]], hit: 0.5, tone: 6000, seed: 521 }), knock(rate, { hz: 3400, fade: 0.004, seed: 522 }), 1), 1.6)),
  snare: fixed(0.12, (rate) => sides((side) => {
    const data = mix(samples(rate, 0.6), skin(rate, 0.4, 196, { fade: 0.085, bend: 0.2, tones: [[1, 1], [1.66, 0.7], [2.4, 0.35]], hit: 0.7, tone: 8000, seed: 523 }), 0.9);
    mix(data, knock(rate, { hz: 1500, type: "high", fade: 0.085, seconds: 0.6, seed: 524 }), 0.55);
    // The room it stands in
    return drive(mix(data, knock(rate, { hz: 1100, q: 0.4, fade: 0.17, seconds: 0.6, seed: 525 + side }), 0.4), 1.5);
  })),
  hat: fixed(0.03, (rate) => metal(rate, 0.3, { from: 4200, to: 15000, count: 60, fade: 0.032, seed: 531, wash: 1.4 })),
  loose: fixed(0.06, (rate) => metal(rate, 1, { from: 3600, to: 15000, count: 80, fade: 0.24, seed: 532, wash: 1.8 })),
  tom: fixed(0.15, (rate) => skin(rate, 0.9, 112, { fade: 0.2, bend: 0.3, hit: 0.6, tone: 4200, seed: 533 })),
  crash: fixed(0.2, (rate) => sides((side) => metal(rate, 3.2, { from: 420, to: 15000, count: 150, fade: 0.8, seed: 534 + side, wash: 1.6 }))),
  ride: fixed(0.08, (rate) => mix(metal(rate, 1.6, { from: 500, to: 14000, count: 80, fade: 0.45, seed: 537, wash: 0.5 }), bars(rate, 1.6, 3300, [[1, 0.5, 1], [1.52, 0.4, 0.8], [2.2, 0.3, 0.5]], 0.16), 1)),
  // The amplifier howls back before the band comes in.
  howl: fixed(0.4, (rate) => shaped(sway(amp(chordOf(rate, 4, 659.3, [1, 1.5], { sustain: 40, bright: 0.97, seed: 540 }), rate, 20), rate, 5.2, 18, 1), rate, (time) => (time / 4) ** 1.6)),
};

// ---------- Sunday on the veranda ----------
const veranda = {
  nylon: { step: 2, touch: 0.45, release: 0.14, hall: 0.18, make: (rate, hz, key) => {
    const data = pluck(rate, 3, hz, { where: 0.24, bright: 0.34, sustain: 3.4 * 2 ** (-(key - 55) / 24), hard: 2700, seed: key });
    return body(mix(data, knock(rate, { hz: 750, fade: 0.007, seed: key }), 0.3), rate, [[98, 2, 5], [205, 2, 4], [390, 2, 2]]);
  } },
  // Someone whistles, not too seriously.
  whistle: held(0.05, 0.1, { hall: 0.35, make: (rate, hz) => mix(blown(rate, hz, { overtones: [1, 0.025, 0.012], breath: 0, vibrato: [5.7, 22], bend: 130, seed: 611, wait: 0.2 }), filter(hiss(rate, 4.7, 612), rate, "band", hz, 3), 0.1) }),
  vibes: { step: 3, touch: 0.4, release: 0.5, hall: 0.35, make: (rate, hz, key) => {
    const data = bars(rate, 3.6, hz, [[1, 1, 1], [3.98, 0.2, 0.22], [9.9, 0.07, 0.06]], 1.7 * 2 ** (-(key - 72) / 30));
    // The motor turns the lids of the pipes.
    return sides((side) => shaped(data.slice(), rate, (time) => 1 + 0.3 * Math.sin(time * TAU * 4.6 + side * 1.5)));
  } },
  // Three reeds for a tone, two of them on purpose out of tune
  accordion: held(0.05, 0.09, { hall: 0.25, make: (rate, hz) => {
    const data = players(rate, 4.7, hz, { count: 3, spread: 11, drift: 1.5, vibrato: [5, 0, 0], seed: 617 });
    return body(filter(filter(data, rate, "low", 3600, 0.7), rate, "high", 190), rate, [[620, 1.4, 5], [1500, 1.5, 4], [2700, 2, 3]]);
  } }),
  bass: { step: 3, touch: 0.5, release: 0.1, hall: 0.05, make: (rate, hz, key) => filter(body(mix(pluck(rate, 2, hz, { where: 0.32, bright: 0.18, sustain: 2.2, hard: 1300, seed: key }), knock(rate, { hz: 600, fade: 0.01, seed: key }), 0.25), rate, [[88, 1.3, 6], [170, 1.5, 3]]), rate, "low", 1900, 0.6) },
  shaker: fixed(0.06, (rate) => shaped(filter(hiss(rate, 0.16, 621), rate, "band", 6800, 0.8), rate, (time) => Math.sin(Math.min(1, time / 0.11) * Math.PI) ** 2)),
  rim: fixed(0.14, (rate) => mix(bars(rate, 0.14, 1720, [[1, 1, 1], [0.29, 0.7, 1.4], [1.9, 0.4, 0.5]], 0.013), knock(rate, { hz: 3300, fade: 0.003, seed: 622 }), 0.6)),
  surdo: fixed(0.1, (rate) => skin(rate, 0.9, 64, { fade: 0.23, bend: 0.12, hit: 0.15, tone: 500, seed: 623 })),
  // A wind bell of glass under the eaves
  furin: fixed(0.5, (rate) => bars(rate, 3, 2480, [[1, 1, 1], [1.004, 0.6, 1], [2.62, 0.4, 0.45], [4.9, 0.22, 0.2]], 0.75)),
  cicadas: around(3, 3, (rate) => sides((side) => {
    const near = shaped(filter(hiss(rate, 7, 631 + side), rate, "band", 5200, 9), rate, (time) => (0.55 + 0.45 * Math.sin(time * TAU * 0.29 + side)) * (0.6 + 0.4 * Math.sin(time * TAU * 38)));
    return mix(near, shaped(filter(hiss(rate, 7, 633 + side), rate, "band", 3900, 12), rate, (time) => 0.5 + 0.5 * Math.sin(time * TAU * 5.5) ** 2), 0.4);
  })),
};

// ---------- What the snow remembers ----------
const snow = {
  // One voice, straight at first
  soprano: held(0.09, 0.22, { step: 2, loop: SUNG, hall: 0.75, make: (rate, hz) => sung(rate, hz, [[820, 4, 1], [1250, 6, 0.55], [2900, 8, 0.34], [3700, 9, 0.2]], { count: 1, spread: 0, vibrato: [5.5, 36, 0.4], seed: 711, air: 0.12, edge: 3 }) }),
  men: held(0.28, 0.5, { step: 3, loop: SUNG, hall: 0.65, make: (rate, hz) => sides((side) => sung(rate, hz, [[430, 4, 1], [780, 6, 0.5], [2350, 8, 0.12], [2900, 9, 0.08]], { count: 6, spread: 12, vibrato: [4.9, 12, 0.4], seed: 713 + side * 40, air: 0.25, edge: 4 })) }),
  women: held(0.3, 0.5, { step: 3, loop: SUNG, hall: 0.75, make: (rate, hz) => sides((side) => sung(rate, hz, [[700, 4, 1], [1150, 6, 0.55], [2800, 8, 0.2]], { count: 5, spread: 11, vibrato: [5.4, 18, 0.3], seed: 717 + side * 40 })) }),
  // Under its four strings four more sound along by themselves.
  fiddle: held(0.05, 0.16, { step: 1, touch: 0.5, hall: 0.45, make: (rate, hz) => {
    const data = bowed(rate, hz, { count: 1, spread: 0, vibrato: [5.6, 12, 0.35], drift: 4, seed: 721, hair: 0.16 });
    for (const [tone, gain] of [[440, 0.05], [659.26, 0.05], [880, 0.03], [1318.5, 0.02]]) ring(data, rate, tone * 1.0006, gain, 1e6);
    return data;
  } }),
  // Long wires over an open board
  kantele: { step: 2, touch: 0.45, release: 2.5, hall: 0.6, make: (rate, hz, key) => {
    const data = pluck(rate, 5, hz, { where: 0.16, bright: 0.86, sustain: 9 * 2 ** (-(key - 64) / 26), hard: 5200, seed: key });
    return body(mix(data, pluck(rate, 5, hz * 1.0009, { where: 0.3, bright: 0.8, sustain: 7, hard: 3000, seed: key + 3 }), 0.5), rate, [[260, 1.5, 3], [1800, 1, 3]]);
  } },
  lyre: held(0.3, 0.6, { step: 4, hall: 0.4, make: (rate, hz) => bowed(rate, hz, { count: 2, spread: 5, vibrato: [5, 0, 0], drift: 7, seed: 727, hair: 0.14 }) }),
  drum: fixed(0.6, (rate) => skin(rate, 2, 58, { fade: 0.45, bend: 0.3, hit: 0.3, tone: 800, seed: 731 })),
  hoop: fixed(0.4, (rate) => mix(skin(rate, 0.4, 260, { fade: 0.05, bend: 0.1, hit: 0.5, tone: 3000, seed: 732 }), knock(rate, { hz: 1900, fade: 0.012, seed: 733 }), 0.5)),
  bells: fixed(0.5, (rate) => {
    const data = samples(rate, 0.7);
    for (let index = 0; index < 5; index += 1) mix(data, bars(rate, 0.5, 3100 + index * 430, [[1, 1, 1], [2.4, 0.4, 0.4]], 0.09), 0.7, Math.round(index * 0.011 * rate));
    return data;
  }),
  ice: around(2, 4, (rate) => sides((side) => scatter(rate, 26, 740 + side, (next) => bars(rate, 0.5, 2400 + next() * 5200, [[1, 1, 1], [1.7, 0.5, 0.5]], 0.02 + next() * 0.06))), { hall: 0.8 }),
  blizzard: around(4, 5, (rate) => sides((side) => mix(gale(rate, 7, { hz: 760, swing: 420, q: 7, seed: 745 + side }), gale(rate, 7, { hz: 260, swing: 100, q: 2, seed: 748 + side }), 0.8)), { hall: 0.25 }),
};

// The sounds of the system, each as a whole: a kit for each Sound Set
const systemKits = Object.fromEntries(SOUND_SETS.map(({ id }) => soundKit(id)).map((kit) => [kit, Object.fromEntries(Object.keys(SYSTEM_SOUNDS).map((name) => [name, fixed(0, (rate) => makeSystemSound(name, rate, kit), { loud: null })]))]));

export const KITS = { clock, desert, abyss, redline, veranda, snow };
export const INSTRUMENTS = Object.fromEntries(Object.entries({ ...KITS, crowd: CROWD, ...systemKits, ...KIMI_KITS, ...DEEPSEEK_KITS, ...CLAUDE_KITS }).flatMap(([kit, players]) => Object.entries(players).map(([name, instrument]) => [`${kit}.${name}`, instrument])));

// Which made tone a key uses, and the sound itself
export const madeKey = (name, key) => (INSTRUMENTS[name].fixed ? 60 : Math.round(key / INSTRUMENTS[name].step) * INSTRUMENTS[name].step);

export function makeSound(name, key, rate) {
  const { make, loop, loud } = INSTRUMENTS[name];
  const made = make(rate, 440 * 2 ** ((key - 69) / 12), key);
  const finish = (data) => (loop ? loopable(data, rate, loop) : ended(data, rate));
  const whole = Array.isArray(made) ? made.map(finish) : finish(made);
  const sound = loud === null ? whole : level(whole, loud);
  return Array.isArray(sound) ? sound : [sound];
}
