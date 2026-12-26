// The people at the festival of Sloppy Burger Laos: every one of them is a voice of its own, with a
// throat that moves from vowel to vowel, and many of them together are the crowd. Computed like the
// other instruments (instruments.js).
import { TAU, dice, filter, fixed, hiss, knock, mix, samples, shaped } from "./synthesis.js";

// Where a throat resounds, in Hz, and how much, for a man; others have shorter throats.
const VOWELS = {
  a: [[800, 1], [1250, 0.75], [2600, 0.4], [3500, 0.2]],
  e: [[520, 1], [1850, 0.6], [2550, 0.45], [3500, 0.2]],
  i: [[330, 1], [2250, 0.5], [2950, 0.45], [3600, 0.2]],
  o: [[500, 1], [900, 0.7], [2500, 0.2], [3300, 0.1]],
  u: [[360, 1], [820, 0.5], [2350, 0.12], [3300, 0.06]],
};
const smooth = (part) => part * part * (3 - 2 * part);
// The value of a line of [part of the time, value] at a part of the time
function along(line, part) {
  const next = line.findIndex(([at]) => at >= part);
  if (next <= 0) return line[next ? line.length - 1 : 0][1];
  const [[from, low], [to, high]] = [line[next - 1], line[next]];
  return low + (high - low) * smooth((part - from) / (to - from));
}
const STEP = 32; // samples between two looks at the throat

// One shout. `bend` is the line of its pitch in half steps, `vowels` the sounds it goes through.
function shout(rate, seconds, hz, { vowels, bend, size = 1, breath = 0.1, attack = 0.03, still = 1, puff = 0.7, seed }) {
  const data = samples(rate, seconds);
  const next = dice(seed);
  const states = VOWELS.a.map(() => [0, 0]);
  const [quiver, turn] = [4.5 + next() * 2.5, next() * TAU];
  let [phase, rough, tone] = [0, 0, 0];
  let [step, throat] = [0, []];
  for (let index = 0; index < data.length; index += 1) {
    if (index % STEP === 0) {
      const part = index / data.length;
      rough += (next() * 2 - 1 - rough) * 0.12;
      const pitch = hz * 2 ** ((along(bend, part) + still * rough * 0.9 + 0.22 * Math.sin((index / rate) * quiver * TAU + turn)) / 12);
      step = pitch / rate;
      const place = part * (vowels.length - 1);
      const [one, other] = [VOWELS[vowels[Math.floor(place)]], VOWELS[vowels[Math.min(vowels.length - 1, Math.floor(place) + 1)]]];
      const way = smooth(place % 1);
      // Who shouts high opens up until the lowest resonance lies on the tone.
      throat = one.map(([from, loud], formant) => {
        const center = Math.max((from + (other[formant][0] - from) * way) * size, formant ? 0 : pitch * 1.02);
        return [2 * Math.sin((Math.PI * Math.min(center, rate * 0.16)) / rate), (loud + (other[formant][1] - loud) * way) * (formant ? 1.9 : 1), formant ? 0.16 : 0.3];
      });
    }
    phase += step;
    if (phase >= 1) phase -= 1;
    // A saw without the overtones that the rate has no room for
    let saw = 2 * phase - 1;
    if (phase < step) saw -= -((1 - phase / step) ** 2);
    else if (phase > 1 - step) saw -= (1 - (1 - phase) / step) ** 2;
    tone += 0.6 * (saw - tone);
    const time = index / rate;
    const air = next() * 2 - 1;
    const source = tone + air * (breath + puff * Math.exp(-time / 0.035));
    let sum = 0;
    for (let formant = 0; formant < 4; formant += 1) {
      const [f, loud, damping] = throat[formant];
      const state = states[formant];
      state[0] += f * state[1];
      state[1] += f * (source - state[0] - damping * state[1]);
      sum += state[1] * loud * damping;
    }
    data[index] = sum * Math.min(1, time / attack) * smooth(Math.min(1, (seconds - time) / (seconds * 0.35)));
  }
  return data;
}

// Puts somebody into the picture: from left to right, and the far ones duller and softer
function place(into, data, rate, { at, side, far, gain = 1 }) {
  if (far > 0.2) filter(data, rate, "low", 7000 - 5000 * far, 0.6);
  const loud = gain * (1 - 0.65 * far);
  const start = Math.round(at * rate);
  mix(into[0], data, loud * Math.cos(((side + 1) * Math.PI) / 4), start);
  mix(into[1], data, loud * Math.sin(((side + 1) * Math.PI) / 4), start + Math.round(far * 0.012 * rate));
}

// Men, women and children: [pitch when they shout, size of the throat]
const somebody = (next) => {
  const kind = next();
  if (kind < 0.45) return [175 + next() * 110, 1];
  if (kind < 0.85) return [300 + next() * 150, 1.16];
  return [420 + next() * 170, 1.32];
};

// `count` people shout, each when and as `call` says
function people(rate, seconds, count, seed, call) {
  const both = [samples(rate, seconds), samples(rate, seconds)];
  const next = dice(seed);
  for (let index = 0; index < count; index += 1) {
    const [hz, size] = somebody(next);
    const { at, long, lift = 1, ...how } = call(next, index);
    place(both, shout(rate, Math.min(long, seconds - at), hz * lift, { size, seed: seed * 100 + index, ...how }), rate, { at, side: next() * 1.8 - 0.9, far: next(), gain: 0.6 + next() * 0.4 });
  }
  return both;
}

// The same people when they sing a tone together: some an octave lower, none exactly in tune, each a
// little late. They open the mouth on it.
const together = (rate, hz, count, seed) => {
  const both = [samples(rate, SUNG_SECONDS), samples(rate, SUNG_SECONDS)];
  const next = dice(seed);
  for (let index = 0; index < count; index += 1) {
    const low = index % 2 === 0;
    const own = hz * (low ? 0.5 : 1) * 2 ** ((next() - 0.5) / 36);
    place(both, shout(rate, SUNG_SECONDS - 0.05, own, { vowels: ["o", "a", "a", "o"], bend: [[0, -1.2], [0.06, 0], [1, 0]], size: low ? 1 : 1.16, breath: 0.09, attack: 0.02, still: 0.25, puff: 0.35, seed: seed * 100 + index }), rate, { at: count > 1 ? next() * 0.035 : 0, side: count > 1 ? next() * 1.7 - 0.85 : 0, far: count > 1 ? next() * 0.8 : 0.1 });
  }
  return both;
};

// Two fingers between the teeth
const whistled = (rate, seconds, seed) => {
  const next = dice(seed);
  const [from, to] = [1500 + next() * 500, 2500 + next() * 900];
  const air = filter(hiss(rate, seconds, seed), rate, "band", to, 3);
  let phase = 0;
  return shaped(air.map((value, index) => {
    const part = index / air.length;
    phase += (from + (to - from) * Math.sin(Math.min(1, part * 1.25) * Math.PI * 0.62)) / rate;
    return Math.sin(phase * TAU) * 0.3 + value * 0.12;
  }), rate, (time) => Math.min(1, time / 0.02, (seconds - time) / 0.06));
};
const clap = (rate, next, seed) => knock(rate, { hz: 900 + next() * 1300, q: 1.1, fade: 0.008 + next() * 0.008, seconds: 0.09, seed });

const SUNG_SECONDS = 1.3;
// How long each of them lasts, in seconds. A note with one of them is as long as that.
export const CROWD_SECONDS = { cheer: 3.4, hiw: 0.95, hey: 0.55, call: 2.8, whoop: 0.8, claps: 0.18, party: 12 };

export const CROWD = {
  // Everybody at once, each with a cheer of their own, and a few who whistle
  cheer: fixed(0.3, (rate) => {
    const calls = [["u", "u", "a"], ["i", "e", "a", "a"], ["o", "o", "u"], ["a", "a", "e"], ["u", "i", "u"]];
    const both = people(rate, CROWD_SECONDS.cheer, 42, 21, (next, index) => ({
      at: next() ** 1.6 * 1.7, long: 0.7 + next() * 1.3, lift: 1.1 + next() * 0.35, vowels: calls[index % calls.length], bend: [[0, -5], [0.25, 1], [0.6, 2], [1, -4]], breath: 0.16,
    }));
    const next = dice(22);
    for (let index = 0; index < 5; index += 1) place(both, whistled(rate, 0.35 + next() * 0.4, 23 + index), rate, { at: 0.3 + index * 0.42 + next() * 0.2, side: next() * 1.6 - 0.8, far: 0.4 + next() * 0.5, gain: 0.5 });
    return both;
  }),
  // The answer to the caller, up into the head and down again
  hiw: fixed(0.35, (rate) => people(rate, CROWD_SECONDS.hiw, 34, 31, (next) => ({
    at: next() * 0.07, long: 0.5 + next() * 0.32, lift: 1.25, vowels: ["i", "i", "u", "u"], bend: [[0, -4], [0.22, 3], [0.5, 2], [1, -5]], breath: 0.12, attack: 0.02,
  }))),
  hey: fixed(0.3, (rate) => people(rate, CROWD_SECONDS.hey, 30, 41, (next) => ({
    at: next() * 0.045, long: 0.24 + next() * 0.14, lift: 1.1, vowels: ["e", "e", "i"], bend: [[0, 1], [0.3, 1.5], [1, -3]], breath: 0.12, attack: 0.012,
  }))),
  // One who leads: a long call that rises, on G and up to C
  call: fixed(0.4, (rate) => {
    const both = [samples(rate, CROWD_SECONDS.call), samples(rate, CROWD_SECONDS.call)];
    [[196, 1, 0, 0], [392, 0.22, 0.03, 0.5]].forEach(([hz, gain, at, far], index) => place(both, shout(rate, CROWD_SECONDS.call - 0.1, hz, { vowels: ["o", "o", "o", "u"], bend: [[0, -3], [0.1, 0], [0.45, 0], [0.62, 5], [0.9, 5], [1, 3]], breath: 0.07, seed: 51 + index }), rate, { at, side: -0.15 + index * 0.5, far, gain }));
    return both;
  }),
  // Somebody cannot hold it in any longer.
  whoop: fixed(0.45, (rate) => {
    const both = [samples(rate, CROWD_SECONDS.whoop), samples(rate, CROWD_SECONDS.whoop)];
    place(both, shout(rate, 0.62, 370, { vowels: ["u", "u", "i"], bend: [[0, -3], [0.35, 1], [0.6, 12], [1, 9]], size: 1.16, breath: 0.08, seed: 61 }), rate, { at: 0, side: 0, far: 0.15 });
    return both;
  }),
  claps: fixed(0.22, (rate) => {
    const both = [samples(rate, CROWD_SECONDS.claps), samples(rate, CROWD_SECONDS.claps)];
    const next = dice(71);
    for (let index = 0; index < 22; index += 1) place(both, clap(rate, next, 72 + index), rate, { at: next() * 0.035, side: next() * 1.8 - 0.9, far: next() * 0.8 });
    return both;
  }),
  // Those two sing, at the pitch of the note: one who leads, and all who repeat it.
  leader: { step: 2, release: 0.12, hall: 0.35, loud: 0.2, make: (rate, hz) => together(rate, hz, 1, 91) },
  choir: { step: 2, release: 0.14, hall: 0.35, loud: 0.2, make: (rate, hz) => together(rate, hz, 18, 95) },
  // Talk, laughter and shouts from all around, for eight bars
  party: fixed(0.15, (rate) => {
    const seconds = CROWD_SECONDS.party;
    const all = ["a", "e", "i", "o", "u"];
    const both = people(rate, seconds, 180, 81, (next) => ({
      at: next() * (seconds - 0.9), long: 0.16 + next() * 0.55, lift: 0.75 + next() * 0.4, vowels: [0, 1, 2].map(() => all[Math.floor(next() * 5)]), bend: [[0, next() * 4 - 2], [0.5, next() * 6 - 1], [1, -3]], breath: 0.2,
    }));
    return both.map((data) => shaped(data, rate, (time) => Math.min(1, time / 0.5, (seconds - time) / 0.6)));
  }),
};
