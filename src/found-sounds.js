// Things that are struck, plucked, blown or filled, computed as they behave and not as a sum
// of clean tones, for the Sound Set Bevel (docs/design/bevel/SOUNDS.md). cast-sound.js plays
// them. Runs without a browser.
//
// What makes them sound found and not generated: a blow is a short push with some roughness and
// what it hits answers with tones that do not fit each other; the two ears hear it from two places,
// so no tone is equally loud in both; and no two blows are alike.
import { TAU, dice, filter, samples } from "./synthesis.js";

const toHz = (key) => 440 * 2 ** ((key - 69) / 12);
const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};
const glide = (time, { bend = 0, sink = 0, ring }) => 2 ** ((bend * (1 - smooth(time / 0.12)) + sink * smooth(time / ring)) / 12);

// What is struck. `tones`: how high (times the key), how strong, how long it lasts (times
// `ring`); `push`: seconds the blow takes, longer for a softer hammer; `rough`: how uneven it is;
// `thud`: the dull sound of the blow itself [Hz, strength, seconds]; `again`: when it touches
// the thing again and how strongly, as what is loose does.
const STRUCK = {
  // A block of hard wood on a box
  slab: { push: 0.0011, rough: 0.5, thud: [150, 0.7, 0.05], tones: [[0.5, 0.35, 0.5], [1, 1, 0.45], [2.71, 0.42, 0.22], [3.18, 0.2, 0.16], [5.3, 0.16, 0.1], [7.9, 0.07, 0.06]] },
  // A bowl of thin glass
  bowl: { push: 0.0007, rough: 0.35, thud: [420, 0.12, 0.02], tones: [[1, 1, 1], [1.008, 0.6, 0.9], [2.66, 0.55, 0.55], [2.69, 0.3, 0.5], [4.95, 0.28, 0.3], [7.7, 0.1, 0.16]] },
  // The bell on a counter: a cap of brass
  bell: { push: 0.0006, rough: 0.3, thud: [700, 0.16, 0.02], tones: [[0.5, 0.12, 0.8], [1, 1, 1], [1.006, 0.7, 0.85], [1.52, 0.24, 0.6], [2.31, 0.5, 0.5], [3.42, 0.3, 0.32], [4.77, 0.16, 0.2]] },
  // A sheet of tin
  tin: { push: 0.001, rough: 0.8, thud: [240, 0.5, 0.05], again: [[0.021, 0.42], [0.037, 0.24], [0.049, 0.12]], tones: [[0.47, 0.5, 0.5], [1, 1, 0.4], [1.41, 0.7, 0.34], [1.93, 0.6, 0.3], [2.37, 0.5, 0.24], [3.16, 0.4, 0.2], [4.22, 0.3, 0.15], [5.6, 0.2, 0.1]] },
  // A great plate of bronze, struck with felt
  gong: { push: 0.004, rough: 0.5, thud: [70, 0.5, 0.12], tones: [[0.5, 0.7, 1.2], [1, 1, 1], [1.013, 0.7, 1.1], [1.48, 0.55, 0.8], [2.07, 0.6, 0.7], [2.64, 0.45, 0.55], [3.38, 0.4, 0.45], [4.19, 0.32, 0.36], [5.43, 0.24, 0.28], [6.8, 0.16, 0.2]] },
  // A skin over a frame
  skin: { push: 0.0022, rough: 0.6, thud: [95, 0.8, 0.06], tones: [[1, 1, 0.5], [1.59, 0.62, 0.32], [2.14, 0.4, 0.24], [2.3, 0.34, 0.22], [2.92, 0.2, 0.16], [3.6, 0.13, 0.12]] },
};

function strike(rate, key, thing, { ring, touch, next, bend, sink, whole }) {
  const { push, rough, thud, tones, again = [] } = thing;
  const data = samples(rate, whole);
  // The push: rounded, so it makes no click, and never quite even
  const blow = samples(rate, whole);
  for (const [at, strength] of [[0, 1], ...again]) {
    const from = Math.round((at * (0.92 + next() * 0.16) + 0.002) * rate);
    const length = Math.max(4, Math.round(push * (1.35 - touch * 0.35) * rate));
    for (let index = 0; index < length; index += 1) blow[from + index] += Math.sin((Math.PI * index) / length) ** 2 * (1 - rough + rough * next() * 2) * strength / Math.sqrt(length);
  }
  for (const [height, strength, last] of tones) {
    const hz = toHz(key) * height * (1 + (next() - 0.5) * 0.008);
    if (hz > rate * 0.42) continue;
    // Each ear is nearer to another part of the thing.
    const level = strength * height ** 0.8 * (0.45 + next() * 1.1) * (height > 1.2 && next() < 0.4 ? -1 : 1);
    const fall = Math.exp(-3 / (last * ring * (0.85 + next() * 0.3) * rate));
    let [one, two, turn, size] = [0, 0, 0, 0];
    for (let index = 0; index < data.length; index += 1) {
      if (index % 32 === 0) {
        const w = (TAU * hz * glide(index / rate, { bend, sink, ring })) / rate;
        turn = 2 * fall * Math.cos(w);
        size = Math.sin(w);
      }
      const now = turn * one - fall * fall * two + blow[index] * size;
      two = one;
      one = now;
      data[index] += now * level;
    }
  }
  const dull = samples(rate, whole);
  for (let index = 0; index < dull.length; index += 1) {
    const time = index / rate;
    dull[index] = (next() * 2 - 1) * smooth(time / 0.004) * Math.exp(-time / thud[2]);
  }
  filter(filter(dull, rate, "low", thud[0] * 2, 0.8), rate, "low", thud[0] * 3);
  for (let index = 0; index < data.length; index += 1) data[index] += dull[index] * thud[1] * 0.5;
  return data;
}

// A string of steel over a box: what is plucked runs up and down it and loses its edge. Two
// lie side by side and are never quite in tune.
function pluck(rate, key, { ring, touch, next, bend, sink, whole }) {
  const data = samples(rate, whole);
  for (const [apart, share] of [[0, 1], [0.05 + next() * 0.05, 0.7]]) {
    const hz = toHz(key + apart);
    const line = new Float32Array(Math.ceil(rate / hz) * 3 + 4);
    const length = Math.round(rate / hz);
    // Plucked at about a seventh of its length
    const near = Math.max(1, Math.round(length * (0.12 + next() * 0.05)));
    const start = filter(Float32Array.from({ length }, () => next() * 2 - 1), rate, "low", 1400 + touch * 2200);
    const keep = 10 ** (-3 / (hz * ring * 1.6));
    let soft = 0;
    for (let index = 0; index < data.length; index += 1) {
      const back = rate / (hz * glide(index / rate, { bend, sink, ring })) - 0.5;
      const step = Math.floor(back);
      const at = (away) => (index >= away ? line[(index - away) % line.length] : 0);
      const old = at(step) * (1 - back + step) + at(step + 1) * (back - step);
      const fresh = index < length ? start[index] - (index >= near ? start[index - near] : 0) : 0;
      const value = fresh * 0.5 + (old + soft) * 0.5 * keep;
      soft = old;
      line[index % line.length] = value;
      data[index] += value * share * smooth(index / rate / 0.002);
    }
  }
  // The box answers at a few heights of its own.
  for (const [hz, gain] of [[105, 5], [215, 4], [420, 3]]) filter(data, rate, "peak", hz * (0.96 + next() * 0.08), 3, gain);
  return data;
}

// Air over the neck of a bottle: breath, and the tone it finds in it
function bottle(rate, key, { ring, next, bend, sink, whole }) {
  const data = samples(rate, whole);
  const hz = toHz(key);
  const states = [[1, 45, 1], [2.93, 22, 0.16], [5.1, 14, 0.06]].map((part) => [...part, 0, 0]);
  let breath = 0;
  for (let index = 0; index < data.length; index += 1) {
    const time = index / rate;
    const air = (next() * 2 - 1) * smooth(time / 0.05) * smooth((whole - time) / (whole - ring + 0.05));
    breath += (air - breath) * 0.18;
    let value = breath * 0.09;
    for (const state of states) {
      const [height, sharp, strength, one, two] = state;
      const w = (TAU * hz * height * glide(time, { bend, sink, ring })) / rate;
      const r = Math.exp(-w / (2 * sharp));
      const now = 2 * r * Math.cos(w) * one - r * r * two + air * (1 - r) * 2;
      state[4] = one;
      state[3] = now;
      value += now * strength * (time < 0.04 && height > 1 ? 2.5 : 1);
    }
    data[index] = value;
  }
  return data;
}

// Water: a bubble rises in its tone while it closes, and smaller ones come after it.
function water(rate, key, { ring, next, bend, sink, whole, drops = 3 }) {
  const data = samples(rate, whole);
  for (let drop = 0; drop < drops; drop += 1) {
    const from = drop ? (0.05 + next() * 0.1) * drop : 0.001;
    const hz = toHz(key) * (drop ? 1.25 + next() * 0.9 : 1);
    const last = (drop ? 0.05 + next() * 0.05 : 0.14) * (ring / 0.4);
    const level = drop ? 0.3 / drop : 1;
    let phase = 0;
    for (let index = Math.round(from * rate); index < data.length; index += 1) {
      const time = index / rate - from;
      phase += (TAU * hz * (1 + (time / last) * 0.22) * glide(time, { bend, sink, ring })) / rate;
      data[index] += (Math.sin(phase) + 0.18 * Math.sin(phase * 2 + 1)) * level * smooth(time / 0.006) * Math.exp(-time / last);
    }
  }
  return data;
}

// A tongue of steel before an open mouth: the tone stays, the mouth moves
function tongue(rate, key, { ring, next, bend, sink, whole }) {
  const source = samples(rate, whole);
  let phase = 0;
  for (let index = 0; index < source.length; index += 1) {
    const time = index / rate;
    phase += (toHz(key) * glide(time, { bend, sink, ring }) * (1 + (next() - 0.5) * 0.01)) / rate;
    const turn = phase % 1;
    source[index] = (turn < 0.12 ? Math.sin((Math.PI * turn) / 0.12) : -0.0868) * Math.exp((-time * 3) / ring) * smooth(time / 0.004);
  }
  const data = samples(rate, whole);
  for (const [from, to, share] of [[420, 950, 1], [1300, 2100, 0.5]]) {
    let [low, band] = [0, 0];
    for (let index = 0; index < source.length; index += 1) {
      const time = index / rate;
      const hz = from + (to - from) * smooth(time / (ring * 0.7)) + 90 * Math.sin(TAU * 7 * time) * Math.exp(-time * 3);
      const f = 2 * Math.sin((Math.PI * hz) / rate);
      low += f * band;
      band += f * (source[index] - low - 0.16 * band);
      data[index] += band * share;
    }
  }
  for (let index = 0; index < data.length; index += 1) data[index] = data[index] * 0.5 + source[index] * 0.3;
  return data;
}

// A horn with a reed, as on an old car: rough, and through a trumpet of tin
function honk(rate, key, { ring, next, bend, sink, whole }) {
  const data = samples(rate, whole);
  let phase = next();
  let wander = 0;
  for (let index = 0; index < data.length; index += 1) {
    const time = index / rate;
    wander += ((next() - 0.5) * 0.4 - wander) * 0.004;
    phase += (toHz(key) * glide(time, { bend, sink, ring }) * (1 + wander) * (1 - 0.05 * Math.exp(-time / 0.02))) / rate;
    const turn = phase % 1;
    data[index] = ((turn < 0.4 ? Math.sin((Math.PI * turn) / 0.4) : 0) - 0.2546 + (next() - 0.5) * 0.12) * smooth(time / 0.014) * smooth((ring + 0.05 - time) / 0.06);
  }
  const [low, high] = [data.slice(), data.slice()];
  filter(low, rate, "band", 560, 2.2);
  filter(high, rate, "band", 1350, 3);
  for (let index = 0; index < data.length; index += 1) data[index] = data[index] * 0.25 + low[index] * 1.1 + high[index] * 0.6;
  return data;
}

const MADE = { pluck, bottle, water, tongue, honk };
export const isFound = (player) => Object.hasOwn(STRUCK, player) || Object.hasOwn(MADE, player);

// One stroke, once for each ear. `with` are things of the same kind struck together with it and
// `strum` the seconds from one to the next; `swell` lets it grow instead of beginning at once.
export function found(rate, key, { player, touch = 1, ring = 0.5, pan = 0, with: chord = [], strum = 0, swell = 0, bend = 0, sink = 0, seed = 1, drops }) {
  const tail = 0.06 + ring * 0.5;
  const keys = [key, ...chord];
  return [-1, 1].map((side) => {
    const data = samples(rate, ring + tail + strum * chord.length);
    const loud = Math.cos(((pan * -side + 1) * Math.PI) / 4) * Math.SQRT2;
    keys.forEach((tone, order) => {
      const next = dice(seed * 977 + tone * 31 + order * 7 + (side + 1) * 4001);
      const how = { ring, touch, next, bend, sink, whole: ring + tail, drops };
      const one = STRUCK[player] ? strike(rate, tone, STRUCK[player], how) : MADE[player](rate, tone, how);
      let most = 1e-9;
      for (const value of one) most = Math.max(most, Math.abs(value));
      // The one that is struck first is the loudest of a chord.
      const level = (loud * (order ? 0.6 + next() * 0.2 : 1)) / most;
      const from = Math.round(order * strum * rate);
      for (let index = 0; index < one.length && from + index < data.length; index += 1) data[from + index] += one[index] * level;
    });
    for (let index = 0; index < data.length; index += 1) data[index] *= smooth((data.length - index) / (tail * rate)) * (swell ? smooth(index / rate / swell) : 1);
    return data;
  });
}

// A tape that is switched off: from `at` on it runs slower and slower until it is at `to` of its speed.
export function windDown(data, rate, { at, to }) {
  const source = data.slice();
  const length = data.length;
  const from = at * rate;
  let place = 0;
  for (let index = 0; index < length; index += 1) {
    const whole = Math.floor(place);
    data[index] = source[whole] + ((source[whole + 1] ?? 0) - source[whole]) * (place - whole);
    place += index < from ? 1 : 1 + (to - 1) * Math.min(1, (index - from) / (length - from));
  }
  return data;
}
