// Two pieces: a slow 5/4 dub-gospel laundromat and a 6/8 brass-band requiem for a reservoir.
import { TAU, around, bars, body, dice, drive, filter, fixed, held, hiss, knock, mix, pluck, ring, samples, shaped, sides, skin } from "../sound/synthesis.js";
import { compose, keyOf, keys, readLine } from "./compose.js";

const each = (count, draw) => { for (let index = 0; index < count; index += 1) draw(index); };
const unitSum = (bar) => readLine(bar).units;
const checked = (list, per) => list.map((bar, index) => {
  const sum = unitSum(bar);
  if (sum !== per) throw new Error(`bar ${index + 1} sums to ${sum}, wanted ${per}: ${bar}`);
  return bar;
}).join(" | ");
const sing = (song, voice, start, list, per, gain, opts = {}) => song.line(voice, start, checked(list, per), gain, opts);

// ---------- A brass player ----------
// Additive partials: the upper harmonics open as the swell grows, so the tone brightens;
// a band of breath noise catches the tongue at the start.
function brassSide(rate, hz, o = {}) {
  const { seed = 1, voices = 2, spread = 5, cents = 0, bloom = 0.12, roll = 0.9, bleed = 0.12,
    top = 5600, formant = 1500, formantGain = 0.3, vibRate = 5.1, vibDepth = 7, vibWait = 0.6,
    drift = 1.6, breath = 0.12, breathHz = 1200, breathFade = 0.05 } = o;
  const n = Math.round(rate * 4.7);
  const data = new Float32Array(n);
  const next = dice(seed);
  const maxK = Math.max(1, Math.min(22, Math.floor((rate * 0.45) / hz)));
  for (let p = 0; p < voices; p += 1) {
    const off = cents + (voices > 1 ? ((p / (voices - 1)) * 2 - 1) * spread : 0) + (next() * 2 - 1) * spread * 0.2;
    const vr = vibRate * (0.92 + next() * 0.16);
    const vd = vibDepth * (0.8 + next() * 0.4);
    const vw = vibWait * (0.85 + next() * 0.3);
    const wr = 0.27 + next() * 0.33;
    const wp = next() * TAU;
    const amp = new Float64Array(maxK + 1);
    const ph = new Float64Array(maxK + 1);
    for (let k = 1; k <= maxK; k += 1) {
      const at = k * hz;
      let a = k ** -roll;
      a *= 1 + formantGain * Math.exp(-(((at - formant) / (formant * 0.65)) ** 2));
      if (at > top) a *= Math.exp(-((at - top) / (top * 0.5)));
      amp[k] = a;
      ph[k] = next() * TAU;
    }
    const cosPh = ph.map(Math.cos), sinPh = ph.map(Math.sin);
    const gain = new Float64Array(maxK + 1);
    const norm = 1 / (1 - Math.exp(-1.6 / bloom));
    let theta = 0;
    for (let i = 0; i < n; i += 32) {
      const t = i / rate;
      const env = Math.max(0, Math.min(1, (1 - Math.exp(-t / bloom)) * norm));
      const vib = Math.sin(TAU * vr * t) * vd * Math.max(0, Math.min(1, (t - vw) / 0.45));
      const dr = Math.sin(TAU * wr * t + wp) * drift;
      const step = (TAU * hz * 2 ** ((off + vib + dr) / 1200)) / rate;
      const steady = env >= 0.999;
      for (let k = 1; k <= maxK; k += 1) gain[k] = steady ? amp[k] : amp[k] * env ** (1 + k * bleed);
      const end = Math.min(n, i + 32);
      for (let j = i; j < end; j += 1) {
        theta += step;
        // sin(kθ + phase) for every k, turning on by θ each time
        const c = Math.cos(theta), s = Math.sin(theta);
        let v = 0, across = 1, up = 0;
        for (let k = 1; k <= maxK; k += 1) {
          const turned = across * c - up * s;
          up = up * c + across * s;
          across = turned;
          v += (up * cosPh[k] + across * sinPh[k]) * gain[k];
        }
        data[j] += v;
      }
    }
  }
  if (breath > 0) {
    const len = Math.round(rate * 0.45);
    const air = filter(hiss(rate, 0.45, seed + 7919), rate, "band", Math.max(120, Math.min(breathHz, rate * 0.4)), 0.8);
    for (let i = 0; i < len; i += 1) {
      const t = i / rate;
      data[i] += air[i] * breath * 4 * (1 - Math.exp(-t / 0.006)) * Math.exp(-t / breathFade);
    }
  }
  return data;
}

function brassTone(rate, hz, o = {}) {
  return sides((side) => {
    const d = brassSide(rate, hz, { ...o, seed: (o.seed ?? 1) + side * 131, cents: (o.cents ?? 0) + (side ? 1 : -1) * (o.sideCents ?? 1.5) });
    if (o.peaks) body(d, rate, o.peaks);
    if (o.low) filter(d, rate, "low", o.low, 0.7);
    if (o.high) filter(d, rate, "high", o.high, 0.7);
    if (o.push) drive(d, o.push, 0);
    return d;
  });
}

function organSide(rate, hz, side, seed) {
  const n = Math.round(rate * 4.7);
  const data = new Float32Array(n);
  const next = dice(seed);
  const draw = [[0.5, 0.32], [1, 1], [1.5, 0.16], [2, 0.52], [3, 0.18], [4, 0.27], [5, 0.07], [6, 0.1], [8, 0.06]];
  const parts = draw.map(([r, a]) => ({ a, step0: (TAU * hz * r) / rate, ph: next() * TAU, wob: 0.35 + next() * 0.5, depth: 2 + next() * 1.8 }));
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    let v = 0;
    for (const q of parts) {
      const cents = Math.sin(TAU * q.wob * t + q.ph) * q.depth + (side ? 2.2 : -2.2);
      q.ph += q.step0 * 2 ** (cents / 1200);
      v += Math.sin(q.ph) * q.a;
    }
    data[i] = v * (1 + 0.11 * Math.sin(TAU * 6.1 * t + side * 1.7) + 0.05 * Math.sin(TAU * 0.47 * t + side * 0.8));
  }
  mix(data, shaped(filter(hiss(rate, 0.09, seed + 5), rate, "band", 2200, 0.9), rate, (t) => Math.exp(-t / 0.012)), 0.55);
  filter(data, rate, "high", 55, 0.7);
  filter(data, rate, "low", 4800, 0.7);
  return drive(data, 1.15, 0);
}

function bellSample(rate) {
  const b = bars(rate, 6.2, 155.56, [[0.5, 0.45, 1.7], [1, 1, 1.3], [1.19, 0.5, 1.0], [1.5, 0.32, 0.75], [2, 0.5, 0.6], [2.51, 0.24, 0.45], [3.02, 0.2, 0.4], [4.1, 0.12, 0.25], [5.4, 0.07, 0.16]], 2.2);
  mix(b, shaped(filter(hiss(rate, 0.15, 550), rate, "band", 1800, 0.8), rate, (t) => Math.exp(-t / 0.02)), 0.45);
  mix(b, knock(rate, { hz: 700, q: 0.8, fade: 0.03, seed: 551 }), 0.5);
  return filter(b, rate, "high", 55, 0.7);
}

function snareSample(rate) {
  const len = 0.34, n = Math.round(rate * len), d = new Float32Array(n);
  const hi = filter(hiss(rate, len, 560), rate, "band", 2400, 0.7);
  const wire = filter(hiss(rate, len, 561), rate, "high", 4200, 0.7);
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    d[i] = (hi[i] * 0.9 + wire[i] * 0.55) * (1 - Math.exp(-t / 0.002)) * Math.exp(-t / 0.095);
  }
  mix(d, skin(rate, 0.2, 190, { fade: 0.055, bend: 0.25, tones: [[1, 1], [1.62, 0.45], [2.3, 0.2]], hit: 0.1, tone: 1800, seed: 562 }), 0.55);
  return d;
}

function bassDrumSample(rate) {
  const d = skin(rate, 1.8, 48, { fade: 0.55, bend: 0.22, tones: [[1, 1], [1.48, 0.32], [2.05, 0.18]], hit: 0.2, tone: 320, seed: 570 });
  mix(d, knock(rate, { hz: 125, q: 0.7, fade: 0.045, type: "low", seed: 571 }), 0.45);
  return filter(d, rate, "low", 850, 0.7);
}

function sirenSample(rate) {
  const sec = 8.0, n = Math.round(rate * sec), raw = new Float32Array(n);
  const ease = (x) => x * x * (3 - 2 * x);
  let ph = 0;
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    let f;
    if (t < 0.45) f = 302;
    else if (t < 2.9) f = 302 + 164 * ease((t - 0.45) / 2.45);
    else if (t < 3.8) f = 466 + 3 * Math.sin(TAU * 0.7 * (t - 2.9));
    else if (t < 6.6) f = 466 - 166 * ease((t - 3.8) / 2.8);
    else f = 300 - 10 * Math.min(1, (t - 6.6) / 1.2);
    ph += (TAU * f * (1 + 0.005 * Math.sin(TAU * 5.4 * t) + 0.003 * Math.sin(TAU * 0.8 * t + 1))) / rate;
    let v = 0;
    for (let k = 1; k <= 10; k += 1) v += Math.sin(k * ph + 0.2 * k) * k ** -0.85;
    raw[i] = v;
  }
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    raw[i] *= Math.min(1, t / 0.5) * Math.max(0, Math.min(1, (7.9 - t) / 1.6)) * (0.82 + 0.18 * Math.sin(TAU * 1.1 * t - 1.2));
  }
  body(raw, rate, [[1050, 1.6, 5], [2200, 2.0, 4]]);
  filter(raw, rate, "low", 3600, 0.7);
  drive(raw, 1.25, 0);
  const air = filter(hiss(rate, sec, 580), rate, "band", 1300, 0.9);
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    air[i] *= 0.12 * Math.min(1, t / 0.5) * Math.max(0, Math.min(1, (7.9 - t) / 1.6));
  }
  return mix(raw, air, 1);
}

function sirenFallSample(rate) {
  const sec = 2.1, n = Math.round(rate * sec), raw = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i += 1) {
    const t = i / rate, x = t / sec;
    const f = 560 * 2 ** (-1.35 * x ** 1.25 + 0.02 * Math.sin(TAU * 0.8 * t));
    ph += (TAU * f * (1 + 0.006 * Math.sin(TAU * 5.2 * t) + 0.004 * Math.sin(TAU * 1.3 * t + 1))) / rate;
    let v = 0;
    for (let k = 1; k <= 10; k += 1) v += Math.sin(k * ph + 0.25 * k) * k ** -0.9;
    raw[i] = v;
  }
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    raw[i] *= Math.min(1, t / 0.1) * Math.max(0, Math.min(1, (sec - t) / 0.9)) ** 1.3 * (0.85 + 0.15 * Math.sin(TAU * 0.9 * t + 0.5));
  }
  body(raw, rate, [[950, 1.6, 5], [2000, 2.0, 4]]);
  filter(raw, rate, "low", 3400, 0.7);
  drive(raw, 1.25, 0);
  const air = filter(hiss(rate, sec, 590), rate, "band", 1200, 0.9);
  for (let i = 0; i < n; i += 1) {
    const t = i / rate;
    air[i] *= 0.12 * Math.min(1, t / 0.1) * Math.max(0, Math.min(1, (sec - t) / 0.9));
  }
  return mix(raw, air, 1);
}

function drop(rate, f, gain, fade, at, out) {
  let ph = 0;
  const n = Math.round(rate * 0.24);
  for (let i = 0; i < n && at + i < out.length; i += 1) {
    const t = i / rate;
    const fq = f * (0.78 + 0.34 * Math.min(1, t / 0.035));
    ph += (TAU * fq) / rate;
    const env = Math.min(1, t / 0.003) * Math.exp(-t / fade);
    out[at + i] += gain * (Math.sin(ph) + 0.25 * Math.sin(2 * ph + 0.4) * env) * env;
  }
}

// ---------- Kits ----------
const spinChurch = {
  organ: held(0.025, 0.1, { loud: 0.2, hall: 0.2, echo: 0.06, make: (rate, hz, key) => sides((side) => organSide(rate, hz, side, 100 + (key % 29) * 7 + side * 31)) }),
  trumpet: held(0.028, 0.085, { loud: 0.2, hall: 0.24, echo: 0.12, make: (rate, hz) => brassTone(rate, hz, {
    seed: 21, voices: 2, spread: 5, sideCents: 1.6, bloom: 0.11, bleed: 0.15, roll: 0.8, top: 6000, formant: 1500, formantGain: 0.5,
    vibRate: 5.3, vibDepth: 9, vibWait: 0.55, drift: 1.8, breath: 0.16, breathHz: 1800, breathFade: 0.04,
    peaks: [[1050, 2.0, 5], [2300, 1.8, 4], [3400, 1.2, 2]], low: 5600, push: 1.25,
  }) }),
  tuba: held(0.05, 0.13, { loud: 0.2, hall: 0.18, echo: 0.04, make: (rate, hz) => brassTone(rate, hz, {
    seed: 61, voices: 2, spread: 4, sideCents: 1.2, bloom: 0.14, bleed: 0.1, roll: 1.12, top: 2400, formant: 260, formantGain: 0.45,
    vibRate: 4.4, vibDepth: 4, vibWait: 0.8, drift: 1.2, breath: 0.18, breathHz: 520, breathFade: 0.07, peaks: [[95, 1.3, 5], [240, 1.4, 4]], low: 2600, push: 1.1,
  }) }),
  bass: { step: 2, touch: 0.48, release: 0.2, hall: 0.04, make: (rate, hz, key) => {
    const d = pluck(rate, 2.4, hz, { where: 0.3, bright: 0.22, sustain: 2.6 * 2 ** (-(key - 43) / 24), hard: 1100, seed: 140 + key });
    mix(d, knock(rate, { hz: 150, q: 0.8, fade: 0.018, type: "low", seed: 141 + key }), 0.55);
    body(d, rate, [[82, 1.3, 5], [170, 1.5, 4], [620, 1.7, 3]]);
    return filter(d, rate, "low", 1500, 0.7);
  } },
  brush: fixed(0.16, (rate) => {
    const len = 0.32;
    const a = filter(hiss(rate, len, 401), rate, "band", 2400, 0.8);
    const b = filter(hiss(rate, len, 402), rate, "band", 6400, 0.7);
    const out = mix(a, b, 0.55);
    for (let i = 0; i < out.length; i += 1) { const t = i / rate; out[i] *= (1 - Math.exp(-t / 0.006)) * Math.exp(-t / 0.075); }
    mix(out, knock(rate, { hz: 880, q: 0.8, fade: 0.012, seed: 403 }), 0.25);
    return out;
  }),
  spin: fixed(0.1, (rate) => {
    const d = skin(rate, 0.9, 54, { fade: 0.25, bend: 0.45, tones: [[1, 1], [1.52, 0.35], [2.08, 0.2]], hit: 0.16, tone: 260, seed: 411 });
    mix(d, knock(rate, { hz: 130, q: 0.7, fade: 0.035, type: "low", seed: 412 }), 0.7);
    return filter(d, rate, "low", 900, 0.7);
  }),
  coin: { step: 2, touch: 0.3, release: 0.7, hall: 0.42, echo: 0.16, make: (rate, hz, key) => {
    const fade = 0.95 * 2 ** (-(key - 84) / 32);
    const d = bars(rate, 2.4, hz, [[1, 1, 1], [2.76, 0.42, 0.45], [5.4, 0.22, 0.22], [8.93, 0.12, 0.1]], fade);
    ring(d, rate, hz * 1.004, 0.25, fade * 0.9, 0.7);
    mix(d, knock(rate, { hz: 5800, q: 0.7, fade: 0.006, seed: 420 + key }), 0.25);
    return filter(d, rate, "high", 900, 0.7);
  } },
  marimba: { step: 2, touch: 0.32, release: 0.5, hall: 0.28, echo: 0.12, make: (rate, hz, key) => {
    const fade = 0.52 * 2 ** (-(key - 67) / 26);
    const d = bars(rate, 1.5, hz, [[1, 1, 1], [3.92, 0.22, 0.26], [9.1, 0.06, 0.1]], fade);
    const bl = samples(rate, 0.1);
    let ph = 0;
    for (let i = 0; i < bl.length; i += 1) {
      const t = i / rate;
      ph += (TAU * hz * (0.92 + 0.08 * Math.min(1, t / 0.045))) / rate;
      bl[i] = Math.sin(ph) * Math.min(1, t / 0.004) * Math.exp(-t / 0.024);
    }
    mix(d, bl, 0.35);
    mix(d, knock(rate, { hz: 2900, q: 0.9, fade: 0.006, seed: 430 + key }), 0.3);
    return body(d, rate, [[320, 1.5, 3], [860, 1.5, 2]]);
  } },
  drip: fixed(0.55, (rate) => {
    const out = samples(rate, 0.9);
    drop(rate, 900, 1, 0.035, 0, out);
    drop(rate, 1260, 0.42, 0.03, Math.round(rate * 0.14), out);
    return filter(out, rate, "high", 300, 0.7);
  }, { echo: 0.42 }),
  hum: around(2.2, 2.2, (rate) => sides((side) => {
    const n = Math.round(rate * 7), d = new Float32Array(n), next = dice(500 + side);
    const p1 = next() * TAU, p2 = next() * TAU;
    for (let i = 0; i < n; i += 1) {
      const t = i / rate;
      let v = 0.55 * Math.sin(TAU * 60 * t + p1) + 0.26 * Math.sin(TAU * 120 * t + p2) + 0.1 * Math.sin(TAU * 180 * t + 1.1)
        + 0.05 * Math.sin(TAU * 300 * t + 0.3) + 0.035 * Math.sin(TAU * 420 * t + 2)
        + 0.03 * Math.sin(TAU * 6350 * t + 0.8 * Math.sin(TAU * 0.31 * t + side)) + 0.025 * Math.sin(TAU * 5120 * t + p1 * 0.5);
      d[i] = v * (0.8 + 0.14 * Math.sin(TAU * 0.37 * t + side * 1.3) + 0.06 * Math.sin(TAU * 1.73 * t + p2));
    }
    const buzz = filter(hiss(rate, 7, 510 + side), rate, "band", 240, 0.8);
    for (let i = 0; i < n; i += 1) { const t = i / rate; d[i] += buzz[i] * 0.08 * (0.7 + 0.3 * Math.sin(TAU * 0.19 * t + side)); }
    return filter(d, rate, "high", 40, 0.7);
  }), { hall: 0.2, echo: 0.06, loud: 0.15 }),
};

const reservoirBrass = {
  cornet: held(0.032, 0.09, { step: 2, loud: 0.2, hall: 0.32, echo: 0.08, make: (rate, hz) => brassTone(rate, hz, {
    seed: 201, voices: 2, spread: 5, sideCents: 1.6, bloom: 0.105, bleed: 0.14, roll: 0.82, top: 6800, formant: 1400, formantGain: 0.55,
    vibRate: 5.2, vibDepth: 8.5, vibWait: 0.62, drift: 1.8, breath: 0.15, breathHz: 1700, breathFade: 0.04, peaks: [[1150, 1.6, 3], [2400, 1.6, 3]], low: 6500, push: 1.18,
  }) }),
  flugelhorn: held(0.045, 0.1, { step: 3, loud: 0.2, hall: 0.32, echo: 0.06, make: (rate, hz) => brassTone(rate, hz, {
    seed: 211, voices: 2, spread: 6, sideCents: 1.8, bloom: 0.13, bleed: 0.11, roll: 0.98, top: 5200, formant: 900, formantGain: 0.4,
    vibRate: 5, vibDepth: 7, vibWait: 0.7, drift: 1.8, breath: 0.17, breathHz: 1000, breathFade: 0.055, peaks: [[480, 1.5, 3], [1050, 1.4, 3]], low: 4800, push: 1.12,
  }) }),
  tenorHorn: held(0.05, 0.11, { step: 3, loud: 0.2, hall: 0.3, echo: 0.05, make: (rate, hz) => brassTone(rate, hz, {
    seed: 221, voices: 2, spread: 7, sideCents: 2, bloom: 0.14, bleed: 0.1, roll: 1, top: 5000, formant: 760, formantGain: 0.4,
    vibRate: 4.9, vibDepth: 6, vibWait: 0.7, drift: 1.9, breath: 0.16, breathHz: 850, breathFade: 0.055, peaks: [[360, 1.5, 3], [820, 1.5, 3]], low: 4500, push: 1.1,
  }) }),
  euphonium: held(0.05, 0.11, { step: 3, loud: 0.2, hall: 0.3, echo: 0.05, make: (rate, hz) => brassTone(rate, hz, {
    seed: 231, voices: 2, spread: 6, sideCents: 1.8, bloom: 0.125, bleed: 0.11, roll: 0.95, top: 5600, formant: 900, formantGain: 0.45,
    vibRate: 5, vibDepth: 7, vibWait: 0.68, drift: 1.6, breath: 0.14, breathHz: 1000, breathFade: 0.05, peaks: [[280, 1.4, 4], [720, 1.5, 3]], low: 5200, push: 1.15,
  }) }),
  trombone: held(0.038, 0.1, { step: 3, loud: 0.2, hall: 0.3, echo: 0.05, make: (rate, hz) => brassTone(rate, hz, {
    seed: 241, voices: 2, spread: 6, sideCents: 1.8, bloom: 0.085, bleed: 0.14, roll: 0.88, top: 5600, formant: 1100, formantGain: 0.5,
    vibRate: 4.8, vibDepth: 5, vibWait: 0.78, drift: 1.5, breath: 0.13, breathHz: 1100, breathFade: 0.045, peaks: [[200, 1.3, 4], [620, 1.5, 4]], low: 5400, push: 1.22,
  }) }),
  trombone2: held(0.038, 0.1, { step: 3, loud: 0.2, hall: 0.3, echo: 0.05, make: (rate, hz) => brassTone(rate, hz, {
    seed: 251, voices: 2, spread: 6, sideCents: 2, bloom: 0.08, bleed: 0.15, roll: 0.84, top: 6000, formant: 1250, formantGain: 0.55,
    vibRate: 4.9, vibDepth: 5.5, vibWait: 0.76, drift: 1.5, breath: 0.13, breathHz: 1200, breathFade: 0.043, peaks: [[230, 1.3, 3], [700, 1.5, 5]], low: 5800, push: 1.25,
  }) }),
  tuba: held(0.055, 0.13, { step: 3, loud: 0.2, hall: 0.25, echo: 0.03, make: (rate, hz) => brassTone(rate, hz, {
    seed: 261, voices: 2, spread: 4, sideCents: 1.2, bloom: 0.14, bleed: 0.09, roll: 1.15, top: 2600, formant: 300, formantGain: 0.5,
    vibRate: 4.4, vibDepth: 3.5, vibWait: 0.85, drift: 1.2, breath: 0.19, breathHz: 500, breathFade: 0.075, peaks: [[95, 1.3, 5], [250, 1.4, 4]], low: 2700, push: 1.1,
  }) }),
  churchBells: fixed(0.55, bellSample),
  snare: fixed(0.2, snareSample),
  bassDrum: fixed(0.22, bassDrumSample),
  timpani: { step: 3, touch: 0.55, release: 0.9, hall: 0.32, echo: 0.04, make: (rate, hz, key) => {
    const d = skin(rate, 2.2, hz, { fade: 0.7, bend: 0.26, tones: [[1, 1], [1.5, 0.38], [1.98, 0.22], [2.46, 0.14]], hit: 0.22, tone: 650, seed: 530 + key });
    mix(d, knock(rate, { hz: 110, q: 0.7, fade: 0.03, type: "low", seed: 531 + key }), 0.35);
    return filter(d, rate, "low", 3000, 0.7);
  } },
  siren: fixed(0.55, sirenSample, { echo: 0.25 }),
  sirenFall: fixed(0.55, sirenFallSample, { echo: 0.3 }),
};

// ---------- Piece 1: Laundromat Vespers ----------
const J = {
  Bb69: { bass: "Bb2", tones: "D4 F4 G4 C5" },
  Gm7: { bass: "G2", tones: "G3 Bb3 D4 F4" },
  Gm9: { bass: "G2", tones: "Bb3 D4 F4 A4" },
  Cm6: { bass: "C3", tones: "C4 Eb4 G4 A4" },
  Cm7: { bass: "C3", tones: "C4 Eb4 G4 Bb4" },
  F13: { bass: "F2", tones: "G3 A3 C4 Eb4" },
  F13sus: { bass: "F2", tones: "Bb3 Eb4 G4 C5" },
  BbD: { bass: "D2", tones: "F3 Bb3 D4 G4" },
  Eb69: { bass: "Eb2", tones: "G3 Bb3 C4 F4" },
  Dm7: { bass: "D2", tones: "D4 F4 A4 C5" },
  G13: { bass: "G2", tones: "A3 B3 D4 F4" },
  Ab69: { bass: "Ab2", tones: "C4 Eb4 F4 Bb4" },
  C69: { bass: "C3", tones: "E4 G4 A4 D5" },
  Am7: { bass: "A2", tones: "A3 C4 E4 G4" },
  Dm6: { bass: "D3", tones: "D4 F4 A4 B4" },
  CE: { bass: "E2", tones: "G3 C4 E4 A4" },
  F69: { bass: "F2", tones: "A3 C4 D4 G4" },
  Fm6: { bass: "Ab2", tones: "C4 D4 F4 Ab4" },
  CG: { bass: "G2", tones: "E4 G4 C5 D5" },
  G13sus: { bass: "G2", tones: "C4 D4 F4 A4" },
};
const P1 = { organ: 0, trumpet: 0.2, tuba: -0.04, bass: 0.03, brush: -0.22, spin: 0, coin: 0.42, marimba: -0.28, drip: 0.38, hum: 0 };
const jSegs = (beat, names) => names.length === 1
  ? [{ name: names[0], start: beat, len: 5 }]
  : [{ name: names[0], start: beat, len: 3 }, { name: names[1], start: beat + 3, len: 2 }];

const launderTuneA = [
  "F4.1 Bb4.1 C5.2 A4.2 D5.4", "F5.2 Eb5.1 D5.2 C5.2 Bb4.2 -.1", "D5.2 C5.1 Bb4.1 G4.2 A4.2 C5.2", "A4.2 C5.2 Eb5.2 Db5.1 D5.1 -.2",
  "Bb4.2 D5.2 F5.2 D5.2 Bb4.2", "G5.3 F5.1 Eb5.2 D5.2 Bb4.2", "C5.2 Eb5.2 G5.2 F5.2 A4.2", "Bb4.2 D5.2 F5.4 -.2",
];
const launderTuneA2 = [
  "F4.1 Bb4.1 C5.2 A4.1 D5.3 F5.2", "G5.2 F5.1 Eb5.1 D5.2 C5.2 Bb4.1 -.1", "D5.2 F5.1 D5.1 Bb4.2 G4.2 C5.2", "A4.2 C5.2 Eb5.2 Db5.1 D5.1 -.2",
  "D5.2 F5.2 A5.2 G5.1 F5.1 D5.2", "E5.2 G5.2 B5.2 A5.1 G5.1 F5.2", "C5.2 Eb5.2 G5.2 F5.2 A4.2", "Bb4.2 D5.2 F5.1 D5.1 Bb4.2 -.2",
];
const launderSpinB = [
  "-.1 G4.1 C5.1 D5.2 Bb4.2 Eb5.3", "D5.2 C5.2 Bb4.2 G4.2 -.2", "Ab4.2 C5.2 Eb5.2 G5.2 F5.2", "Eb5.3 C5.3 Ab4.2 -.2",
  "G4.1 Bb4.1 D5.2 F5.2 G5.2 F5.2", "Eb5.2 D5.1 C5.1 G4.2 Bb4.2 C5.2", "C5.2 F5.2 Bb5.2 A5.2 G5.1 F5.1", "C5.1 D5.1 F5.2 A5.2 G5.1 F5.2 -.1",
];
const launderFloodA = [
  "G4.1 C5.1 D5.2 B4.2 E5.4", "G5.3 F5.1 E5.2 D5.2 C5.2", "E5.2 D5.1 C5.1 A4.2 B4.2 D5.2", "B4.2 D5.2 F5.2 E5.2 D5.1 B4.1",
  "C5.2 E5.2 G5.2 E5.2 C5.2", "A5.3 G5.1 F5.2 E5.2 C5.2", "D5.2 F5.2 A5.2 G5.2 B4.2", "G5.2 E5.2 C5.2 D5.2 E5.2",
];
const launderFloodTag = ["A5.2 C6.2 A5.2 F5.2 A5.2", "Ab5.3 G5.1 F5.2 D5.2 C5.2", "E5.2 G5.2 C6.2 D6.2 A5.2", "C6.6 -.4"];
const launderCoda = ["F4.2 Bb4.2 C5.1", "A4.2 D5.3", "Eb5.2 D5.2 C5.1", "D5.2 Bb4.2 G4.1", "F4.2 Bb4.2 D5.1", "Eb5.2 F5.2 G5.1", "F5.1 Eb5.1 C5.1 D5.1 A4.1", "D5.2 Bb4.3"];

const launder = compose({
  bar: 5, beats: 265, tempo: [[0, 96], [100, 86], [140, 94], [160, 104], [225, 96], [250, 76]], swing: 0.57, loose: 0.006, tail: 8,
  kit: "spinChurch", mixer: { organ: 1.05, trumpet: 1.35, tuba: 1.15, bass: 1.28, brush: 1.18, spin: 0.92, coin: 0.7, marimba: 1.1, drip: 0.78, hum: 0.42 },
}, (song) => {
  const A1 = [["Bb69"], ["Gm7"], ["Cm6"], ["F13"], ["BbD"], ["Eb69"], ["Cm7", "F13"], ["Bb69"]];
  const A2 = [["Bb69"], ["Gm7"], ["Cm6"], ["F13"], ["Dm7"], ["G13"], ["Cm7", "F13"], ["Bb69"]];
  const SP = [["Bb69"], ["Bb69"], ["Gm9"], ["Gm9"], ["Cm7"], ["Cm7"], ["Ab69"], ["Ab69"], ["Gm7"], ["Cm7"], ["F13sus", "F13"], ["F13"]];
  const FA = [["C69"], ["Am7"], ["Dm6"], ["G13"], ["CE"], ["F69"], ["Dm7", "G13"], ["C69"]];
  const FT = [["F69"], ["Fm6"], ["CG", "G13sus"], ["C69"]];
  const TR = [["Ab69", "F13"]];
  const CO = [["Bb69"], ["Gm7"], ["Cm7"], ["F13sus"], ["Bb69"], ["Eb69"], ["Cm7", "F13"], ["Bb69"]];
  const form = [...A1, ...A2, ...SP, ...FA, ...FT, ...TR, ...CO];
  const beatOf = (i) => 20 + i * 5;

  // Organ: off-beat dub skanks; Flood adds high octave stabs
  const compBar = (beat, names, style, gain = 1) => {
    jSegs(beat, names).forEach((seg) => {
      const tones = J[seg.name].tones;
      if (style === "cool") {
        song.chord("organ", seg.start, tones, Math.min(1.55, seg.len - 0.15), 0.22 * gain, { roll: 0.012 });
        [[0.5, 0.2], [1.5, 0.26], [2.5, 0.3], [3.5, 0.22]].forEach(([off, g]) => {
          if (off < seg.len - 0.2) song.chord("organ", seg.start + off, tones, 0.26, g * gain, { roll: 0.008 });
        });
      } else if (style === "flood") {
        song.chord("organ", seg.start, tones, Math.min(1.1, seg.len - 0.15), 0.22 * gain, { roll: 0.012 });
        song.chord("organ", seg.start, tones, 0.34, 0.25 * gain, { roll: 0.008, up: 12 });
        [[0.5, 0.22], [1.5, 0.26], [2.5, 0.3], [3.5, 0.23], [4.5, 0.27]].forEach(([off, g]) => {
          if (off < seg.len - 0.2) song.chord("organ", seg.start + off, tones, 0.25, g * gain, { roll: 0.008, up: 12 });
        });
      }
    });
  };
  // Upright bass: dub patterns leave holes; Flood walks in chord tones
  const bassBar = (beat, names, gain, style, nextRoot) => {
    const rootOf = (name) => keyOf(J[name].bass);
    const playBass = (b, key, len, g) => song.play("bass", b, key, len, g, { pan: P1.bass });
    const segs = jSegs(beat, names);
    if (style === "full") {
      if (segs.length === 1) {
        const root = rootOf(names[0]);
        const approach = nextRoot == null ? root + 7 : nextRoot + (nextRoot >= root ? -1 : 1);
        playBass(beat, root, 1.35, 0.62 * gain);
        playBass(beat + 1.5, root + 7, 0.36, 0.42 * gain);
        playBass(beat + 2.5, root, 0.8, 0.55 * gain);
        playBass(beat + 4.5, approach, 0.38, 0.48 * gain);
      } else {
        const rootA = rootOf(names[0]), rootB = rootOf(names[1]);
        const approach = nextRoot == null ? rootB + 7 : nextRoot + (nextRoot >= rootB ? -1 : 1);
        playBass(beat, rootA, 1.3, 0.6 * gain);
        playBass(beat + 1.5, rootA + 7, 0.36, 0.42 * gain);
        playBass(beat + 3, rootB, 0.85, 0.55 * gain);
        playBass(beat + 4.5, approach, 0.38, 0.48 * gain);
      }
    } else if (style === "half") {
      const root = rootOf(names[0]);
      const approach = nextRoot == null ? root + 7 : nextRoot + (nextRoot >= root ? -1 : 1);
      playBass(beat, root, 2.0, 0.52 * gain);
      playBass(beat + 3, root + 7, 1.4, 0.4 * gain);
      playBass(beat + 4.5, approach, 0.42, 0.36 * gain);
    } else if (style === "walk") {
      const rootRaised = (name) => { const r = rootOf(name); return r < 40 ? r + 12 : r; };
      const chordSteps = (name, count) => {
        const root = rootRaised(name), pcs = new Set(keys(J[name].tones).map((k) => k % 12));
        const rootPc = ((root % 12) + 12) % 12, out = [];
        for (let k = root + 1; k <= root + 18 && out.length < count; k += 1) {
          const pc = ((k % 12) + 12) % 12;
          if (pc !== rootPc && pcs.has(pc)) out.push(k);
        }
        for (let k = root + 12; out.length < count; k += 12) out.push(k);
        return out;
      };
      if (segs.length === 1) {
        const root = rootRaised(names[0]), steps = chordSteps(names[0], 3);
        const approach = nextRoot == null ? root + 7 : nextRoot + (nextRoot >= root ? -1 : 1);
        [root, steps[0], steps[1], steps[2], approach].forEach((key, b) => playBass(beat + b, key, 0.9, (b === 0 ? 0.6 : b === 4 ? 0.48 : 0.5) * gain));
      } else {
        const rootA = rootRaised(names[0]), stepsA = chordSteps(names[0], 2), rootB = rootRaised(names[1]);
        const approach = nextRoot == null ? rootB + 7 : nextRoot + (nextRoot >= rootB ? -1 : 1);
        [rootA, stepsA[0], stepsA[1]].forEach((key, b) => playBass(beat + b, key, 0.9, (b === 0 ? 0.6 : 0.5) * gain));
        playBass(beat + 3, rootB, 0.9, 0.58 * gain);
        playBass(beat + 4, approach, 0.9, 0.48 * gain);
      }
    } else if (style === "coda") {
      segs.forEach((seg, i) => {
        const root = rootOf(seg.name);
        if (nextRoot == null && i === segs.length - 1) {
          playBass(seg.start, root, 4.7, 0.46 * gain);
        } else {
          playBass(seg.start, root, seg.len > 4 ? 4.3 : 2.5, 0.44 * gain);
          if (seg.len > 4) playBass(seg.start + 2.5, root + 7, 1.0, 0.28 * gain);
        }
      });
    }
  };
  const nextRootAt = (i) => (i + 1 < form.length ? keyOf(J[form[i + 1][0]].bass) : null);
  for (let i = 0; i < 41; i += 1) {
    if (i >= 16 && i < 20) continue; // Spin bars 21-24 are written out below
    const beat = beatOf(i), names = form[i];
    let style = "cool", compGain = 1;
    if (i >= 20 && i < 24) compGain = 0.8;
    else if (i >= 28) style = "flood";
    if (style === "flood") compGain = i < 32 ? 0.92 : i < 36 ? 1 : i < 40 ? 1.08 : 1.05;
    compBar(beat, names, style, compGain);
    if (i < 16) bassBar(beat, names, 1, "full", nextRootAt(i));
    else if (i >= 20 && i < 24) bassBar(beat, names, 0.9, "half", nextRootAt(i));
    else if (i >= 24 && i < 28) bassBar(beat, names, 1, "full", nextRootAt(i));
    else if (i >= 28) bassBar(beat, names, i >= 36 ? 1.04 : 1, "walk", nextRootAt(i));
  }
  // Spin breakdown: tuba theme, three fading organ echoes, then a drop-out bar of bass alone
  song.chord("organ", 100, J.Bb69.tones, 4.8, 0.24, { roll: 0.02 });
  song.chord("organ", 105, J.Bb69.tones, 4.8, 0.22, { roll: 0.02 });
  song.chord("organ", 110, J.Gm9.tones, 1.25, 0.24, { roll: 0.02 });
  [[111.5, 0.3, 0.65, 0.02], [112.25, 0.2, 0.6, 0.025], [113, 0.12, 0.55, 0.03]].forEach(([at, g, len, roll]) => {
    song.chord("organ", at, J.Gm9.tones, len, g, { up: -12, roll });
  });
  bassBar(115, ["Gm9"], 1, "half", keyOf(J.Cm7.bass));

  // Drums
  const brush = (beat, gain) => song.play("brush", beat, 60, 0.2, gain, { pan: P1.brush });
  const kick = (beat, gain) => song.play("spin", beat, 60, 0.3, gain, { pan: 0 });
  const coolGroove = (beat, energy = 1, alt = false) => {
    kick(beat, 0.62 * energy); kick(beat + 3, 0.5 * energy);
    brush(beat + 1.5, 0.2 * energy); brush(beat + 2, 0.58 * energy); brush(beat + 3.5, 0.22 * energy); brush(beat + 4, 0.52 * energy);
    if (alt) { kick(beat + 4.5, 0.24 * energy); brush(beat + 0.5, 0.16 * energy); }
  };
  const floodGroove = (beat, energy = 1, alt = false) => {
    kick(beat, 0.72 * energy); kick(beat + 3, 0.6 * energy); if (alt) kick(beat + 4.5, 0.3 * energy);
    brush(beat + 0.5, 0.2 * energy); brush(beat + 1.5, 0.24 * energy); brush(beat + 2, 0.62 * energy); brush(beat + 3.5, 0.28 * energy); brush(beat + 4, 0.56 * energy);
    if (alt) { brush(beat + 4.25, 0.2 * energy); brush(beat + 4.5, 0.22 * energy); }
  };
  const brushFill = (from, to, count, g0, g1) => {
    for (let j = 0; j < count; j += 1) brush(from + ((to - from) * j) / count, g0 + ((g1 - g0) * j) / (count - 1));
  };
  const lightFlood = (beat, energy = 1) => {
    kick(beat, 0.6 * energy); kick(beat + 3, 0.48 * energy); brush(beat + 2, 0.5 * energy); brush(beat + 4, 0.42 * energy);
  };
  for (let i = 0; i < 8; i += 1) coolGroove(beatOf(i), 1, i % 2 === 1);
  for (let i = 8; i < 16; i += 1) coolGroove(beatOf(i), 1, i % 2 === 0);
  for (let i = 20; i < 24; i += 1) { const b = beatOf(i); kick(b, 0.36); brush(b + 2, 0.25); brush(b + 3.5, 0.16); brush(b + 4, 0.28); }
  for (let i = 24; i < 28; i += 1) coolGroove(beatOf(i), 0.88 + 0.03 * (i - 24), i % 2 === 1);
  for (let i = 28; i < 32; i += 1) lightFlood(beatOf(i), 0.95 + 0.02 * (i - 28));
  for (let i = 32; i < 36; i += 1) floodGroove(beatOf(i), 1 + 0.02 * (i - 32), i % 2 === 1);
  for (let i = 36; i < 41; i += 1) floodGroove(beatOf(i), 1.07 + 0.01 * (i - 36), true);
  // Intro patter and section fills
  kick(10, 0.38); kick(13, 0.32); kick(15, 0.42); kick(18, 0.36); brush(17, 0.2); brush(19, 0.24);
  brushFill(55 + 4, 60, 6, 0.28, 0.5);
  brushFill(95 + 4, 100, 6, 0.28, 0.52);
  brushFill(155 + 4, 160, 8, 0.25, 0.6); kick(158, 0.62); kick(159.2, 0.4);
  brushFill(199, 200, 5, 0.22, 0.42);
  brushFill(210 + 3.5, 215, 7, 0.22, 0.48); brushFill(215 + 3.5, 220, 9, 0.26, 0.66);
  kick(215, 0.66); kick(217.5, 0.52); kick(218.5, 0.44); kick(219.25, 0.36);
  brushFill(223.5, 225, 6, 0.24, 0.56); kick(223, 0.58); kick(224.25, 0.4);

  // Marimba
  const marBar = (beat, names, events, gain) => {
    const segs = jSegs(beat, names);
    events.forEach(([off, idx, mul = 1]) => {
      const seg = segs.find((s) => off >= s.start - beat && off < s.start - beat + s.len) || segs[0];
      const tones = J[seg.name].tones.split(" ");
      song.play("marimba", beat + off, keyOf(tones[Math.min(idx, tones.length - 1)]) + 12, 0.8, gain * mul, { pan: P1.marimba });
    });
  };
  const mCool1 = [[1.5, 2, 0.8], [3.5, 1, 0.7]];
  const mCool2 = [[0.5, 0, 0.75], [1.5, 2, 0.92], [2.5, 1, 0.72], [3.5, 3, 0.84]];
  const mFlood = [[0.5, 0, 0.82], [1.5, 2, 0.95], [2.5, 1, 0.78], [3.5, 3, 0.9], [4.5, 2, 0.82]];
  const introChords = ["Bb69", "Gm7", "Cm7", "F13sus"];
  for (let i = 1; i < 4; i += 1) marBar(i * 5, [introChords[i]], [[2.5, 2, 0.55], [4.5, 1, 0.5]], 0.34);
  for (let i = 0; i < 8; i += 1) marBar(beatOf(i), form[i], mCool1, 0.36);
  for (let i = 8; i < 16; i += 1) marBar(beatOf(i), form[i], mCool2, 0.38);
  for (let i = 20; i < 24; i += 1) marBar(beatOf(i), form[i], [[1.5, 2, 0.58], [3.5, 1, 0.52]], 0.32);
  for (let i = 24; i < 28; i += 1) marBar(beatOf(i), form[i], mCool2, 0.4);
  for (let i = 28; i < 32; i += 1) marBar(beatOf(i), form[i], mCool2, 0.4);
  for (let i = 32; i < 36; i += 1) marBar(beatOf(i), form[i], mFlood, 0.43);
  for (let i = 36; i < 41; i += 1) marBar(beatOf(i), form[i], mFlood, i < 40 ? 0.46 : 0.44);
  [[59, "F5"], [59.5, "G5"], [99, "D5"], [99.5, "F5"]].forEach(([at, note]) => song.play("marimba", at, keyOf(note), 0.6, 0.5, { pan: P1.marimba }));
  [["D5", 232.5, 0.34], ["G5", 242.5, 0.33], ["G5", 252.5, 0.32], ["Bb5", 262.5, 0.36]].forEach(([note, beat, gain]) => song.play("marimba", beat, keyOf(note), 1.2, gain, { pan: P1.marimba }));

  // Coins and drips
  sing(song, "coin", 0, ["F6.1 Bb6.1 C7.2 A6.2 D7.4"], 10, 0.42, { unit: 0.5, pan: P1.coin });
  [[7.5, "C7", 0.24], [20, "F6", 0.32], [42.5, "Bb6", 0.27], [57.5, "C7", 0.25], [60, "F6", 0.3],
    [77.5, "D7", 0.25], [95.5, "Bb6", 0.27], [100, "Bb6", 0.3], [104.5, "F6", 0.25], [110, "G6", 0.27],
    [120, "F6", 0.22], [130, "Bb6", 0.27], [135, "Ab6", 0.24], [145, "C7", 0.26], [155, "F6", 0.3],
    [160, "C7", 0.34], [175, "F6", 0.24], [185, "G6", 0.27], [200, "A6", 0.33], [205, "Ab6", 0.27], [210, "G6", 0.29], [215, "C7", 0.31],
    [220, "C7", 0.3], [225, "F6", 0.3], [235, "Bb6", 0.23], [245, "F6", 0.22], [255, "G6", 0.2], [260, "Bb6", 0.27]]
    .forEach(([beat, note, gain]) => song.play("coin", beat, keyOf(note), 1.2, gain, { pan: P1.coin }));
  const drips = [[2.2, 0.34], [7.3, 0.28], [11.6, 0.35], [16.5, 0.3], [18.2, 0.24], [27.2, 0.22], [43.5, 0.24], [54.3, 0.22],
    [63.3, 0.24], [82.5, 0.25], [93.2, 0.27], [100.3, 0.34], [102.1, 0.25], [105.4, 0.3], [108.2, 0.26], [110.5, 0.34], [112.6, 0.22], [113.8, 0.28],
    [115.3, 0.36], [116.2, 0.3], [117.2, 0.34], [118.1, 0.28], [118.8, 0.34], [119.4, 0.3], [120.5, 0.3], [123.4, 0.25], [125.3, 0.32], [128.5, 0.3],
    [131.2, 0.28], [133.4, 0.34], [136.3, 0.26], [138.5, 0.35], [141.2, 0.28], [143.4, 0.32], [146.3, 0.3], [148.5, 0.36], [151.2, 0.3], [153.4, 0.35],
    [157.2, 0.32], [158.5, 0.38], [163.5, 0.2], [178.2, 0.2], [188.2, 0.22], [207.5, 0.2], [222.3, 0.24], [223.6, 0.22],
    [226.5, 0.32], [231.3, 0.3], [236.2, 0.34], [241.5, 0.28], [246.3, 0.32], [251.2, 0.3], [256.4, 0.34], [259.2, 0.3], [261.6, 0.34], [264, 0.38]];
  drips.forEach(([beat, gain], i) => song.play("drip", beat, 60, 0.8, gain, { pan: i % 2 ? 0.52 : 0.26 }));
  song.play("hum", 0, 60, 265, 0.6);

  // Muted trumpet, with breaths, scoops and answers in the gaps
  sing(song, "trumpet", 20, launderTuneA, 10, 0.6, { unit: 0.5, hold: 0.96, glide: true, pan: P1.trumpet });
  sing(song, "trumpet", 60, launderTuneA2, 10, 0.6, { unit: 0.5, hold: 0.96, glide: true, pan: P1.trumpet });
  sing(song, "trumpet", 120, launderSpinB, 10, 0.55, { unit: 0.5, hold: 0.96, glide: true, pan: P1.trumpet });
  sing(song, "trumpet", 160, launderFloodA, 10, 0.64, { unit: 0.5, hold: 0.96, glide: true, pan: P1.trumpet });
  sing(song, "trumpet", 200, launderFloodTag, 10, 0.66, { unit: 0.5, hold: 0.96, glide: true, pan: P1.trumpet });
  sing(song, "organ", 39, ["C5.1 Eb5.1"], 2, 0.46, { unit: 0.5, hold: 0.9, pan: 0 });
  sing(song, "organ", 79, ["Eb5.1 D5.1"], 2, 0.44, { unit: 0.5, hold: 0.9, pan: 0 });
  sing(song, "organ", 139, ["Ab5.1 C6.1"], 2, 0.42, { unit: 0.5, hold: 0.9, pan: 0 });

  // Tuba: augmented theme in Spin, then pillars from the second half of Flood
  [[100, "F2", 2, 0.62], [102, "Bb2", 2, 0.62], [104, "C3", 2, 0.62], [106, "A2", 2, 0.62], [108, "D3", 3, 0.64]]
    .forEach(([beat, note, len, gain]) => song.play("tuba", beat, keyOf(note), len, gain, { pan: P1.tuba }));
  for (let i = 32; i < 41; i += 1) {
    const beat = beatOf(i), gain = i >= 36 ? 0.56 : 0.52;
    jSegs(beat, form[i]).forEach((seg) => {
      const root = keyOf(J[seg.name].bass);
      if (seg.len === 5) {
        song.play("tuba", seg.start, root, 2.2, gain, { pan: P1.tuba });
        song.play("tuba", seg.start + 3, root + 7, 1.5, gain * 0.76, { pan: P1.tuba });
      } else {
        song.play("tuba", seg.start, root, 2.65, gain, { pan: P1.tuba });
      }
    });
  }

  // Intro and coda organ
  introChords.forEach((name, i) => song.chord("organ", i * 5, J[name].tones, 4.7, 0.22, { roll: 0.02 }));
  CO.forEach((names, i) => {
    const beat = 225 + i * 5;
    jSegs(beat, names).forEach((seg) => song.chord("organ", seg.start, J[seg.name].tones, seg.len - 0.15, seg.len > 4 ? 0.2 : 0.18, { roll: 0.015 }));
    bassBar(beat, names, 1, "coda", i + 1 < CO.length ? keyOf(J[CO[i + 1][0]].bass) : null);
  });
  sing(song, "organ", 225, launderCoda, 5, 0.56, { unit: 1, hold: 0.97, pan: P1.organ });
});

// ---------- Piece 2: The Last Siren of the Reservoir ----------
const R = {
  Ebm: { bass: "Eb2", tones: ["Bb3", "Eb4", "Gb4", "Bb4"] },
  Cb: { bass: "Cb2", tones: ["Gb3", "Cb4", "Eb4", "Bb4"] },
  Abm: { bass: "Ab1", tones: ["Cb4", "Eb4", "Gb4", "Bb4"] },
  Bb7sus: { bass: "Bb1", tones: ["Eb4", "F4", "Ab4", "Bb4"] },
  Bb7: { bass: "Bb1", tones: ["D4", "F4", "Ab4", "Bb4"] },
  Gb: { bass: "Gb2", tones: ["Db4", "Gb4", "Db5", "Bb4"] },
  Fb: { bass: "Fb2", tones: ["Ab3", "Cb4", "Fb4", "Ab4"] },
};
const P2 = { cornet: 0.22, flugelhorn: 0.3, tenorHorn: -0.12, euphonium: 0.16, trombone: -0.24, trombone2: 0.06, tuba: -0.02, churchBells: 0.38, snare: -0.15, bassDrum: 0, timpani: -0.1, siren: 0.08 };
const bSegs = (beat, names) => names.length === 1
  ? [{ name: names[0], start: beat, len: 6 }]
  : [{ name: names[0], start: beat, len: 3 }, { name: names[1], start: beat + 3, len: 3 }];
const timpRoot = { Ebm: "Eb3", Cb: "Cb3", Abm: "Ab2", Bb7sus: "Bb2", Bb7: "Bb2", Gb: "Gb3", Fb: "Fb3" };
const timpFifth = { Ebm: "Bb2", Cb: "Gb3", Abm: "Eb3", Bb7sus: "F3", Bb7: "F3", Gb: "Db3", Fb: "Cb3" };

const resApproach = [
  "Bb4.2 Eb5.1 F5.2 Db5.1", "Gb5.3 F5.1 Eb5.2", "Eb5.2 Gb5.1 Bb5.2 Ab5.1", "Gb5.2 F5.1 Eb5.3", "Ab4.2 Cb5.1 Eb5.2 Gb5.1",
  "F5.2 Eb5.1 Cb5.3", "Bb4.2 Eb5.1 F5.2 Ab5.1", "Ab5.2 F5.1 Eb5.1 D5.2", "Ab4.2 Bb4.1 Eb5.2 F5.1", "Eb5.2 F5.1 D5.3",
];
const resA = [
  "Bb4.2 Eb5.1 F5.2 Db5.1", "Gb5.3 F5.1 Eb5.2", "Cb5.3 Bb4.1 Ab4.2", "Bb4.2 Eb5.1 F5.1 D5.1 -.1",
  "Bb4.2 Eb5.1 Gb5.2 F5.1", "Eb5.2 Db5.1 Cb5.3", "F5.2 Eb5.1 D5.2 Bb4.1", "Gb5.1 F5.1 Eb5.3 -.1",
];
const resA2 = [
  "Bb4.2 Eb5.1 F5.2 Db5.1", "Gb5.3 F5.1 Eb5.2", "Cb5.2 Eb5.1 Cb5.1 Bb4.2", "Bb4.2 Eb5.1 F5.1 D5.1 -.1",
  "Bb4.2 Eb5.1 Gb5.2 F5.1", "Eb5.2 Db5.1 Cb5.3", "F5.2 Eb5.1 D5.2 Bb4.1", "Gb5.1 F5.1 Eb5.4",
];
const resEuphA2 = ["Bb3.3 Gb4.3", "Eb4.3 Cb4.3", "Ab3.3 Cb4.3", "Bb3.3 D4.3", "Gb4.3 Eb4.3", "Cb4.3 Ab3.3", "Bb3.3 D4.3", "Eb4.3 Gb4.3"];
const resT1 = ["Bb3.2 Eb4.1 F4.2 Db4.1", "Gb4.3 F4.1 Eb4.2"];
const resT2 = ["Eb4.2 Ab4.1 Bb4.2 Gb4.1", "Cb5.3 Bb4.1 Ab4.2"];
const resT1c = ["Cb4.3 Bb3.3", "Eb4.2 Gb4.1 Eb4.3"];
const resPickup = ["Ab4.2 Cb5.1 Fb5.2 Ab5.1", "F5.2 Eb5.1 D5.2 Bb4.1"];
const resF1 = [
  "Bb5.2 Gb5.1 F5.2 Eb5.1", "Bb4.1 Eb5.1 F5.1 Gb5.1 F5.2", "Eb5.2 Gb5.1 Bb5.2 Ab5.1", "Gb5.2 F5.1 Eb5.2 Db5.1",
  "Bb5.2 Ab5.1 Gb5.2 F5.1", "Eb5.2 Cb5.1 Ab4.2 Cb5.1", "Bb4.2 Eb5.1 F5.2 Ab5.1", "F5.2 Eb5.1 D5.2 F5.1",
];
const resF2 = [
  "Bb4.2 Eb5.1 F5.2 Db5.1", "Gb5.3 F5.1 Eb5.2", "Cb5.2 Eb5.1 Cb5.1 Bb4.2", "Bb4.2 Eb5.1 F5.2 D5.1",
  "Bb4.2 Eb5.1 Gb5.2 F5.1", "Eb5.2 Db5.1 Cb5.3", "F5.2 Eb5.1 D5.2 Bb4.1", "Ab5.1 F5.1 Eb5.4",
];
const resFlugF2 = [
  "Gb5.2 Bb5.2 Ab5.2", "Bb5.3 Ab5.1 Gb5.2", "Eb5.2 Gb5.1 Ab5.3", "Eb5.2 F5.1 Ab5.2 F5.1",
  "Bb5.2 Ab5.1 Gb5.2 Ab5.1", "Gb5.2 Ab5.1 Bb5.3", "Bb5.2 Ab5.1 F5.2 Ab5.1", "Bb5.3 Ab5.1 Eb5.2",
];
const resF3 = [
  "Bb5.3 Ab5.1 Gb5.2", "Eb5.2 Gb5.1 Bb5.3", "Cb6.3 Bb5.1 Ab5.2", "Eb5.2 Gb5.1 Ab5.3",
  "Bb5.3 Ab5.1 F5.2", "Eb5.2 F5.1 Bb5.3", "F5.2 Eb5.1 D5.2 F5.1", "Bb5.4 -.2",
];
const resR2flug = [
  "Eb5.2 Gb5.1 F5.2 Eb5.1", "Cb5.2 Eb5.1 Ab4.3", "Gb5.2 F5.1 Eb5.2 Db5.1", "Cb5.2 Bb4.1 Ab4.3", "Bb4.2 Eb5.1 F5.2 Ab4.1", "Bb4.2 Eb5.1 D5.2 F5.1",
];
const resR2euph = ["Eb4.3 Cb4.3", "Cb4.3 Eb4.3", "Gb3.3 Eb4.3", "Cb4.3 Ab3.3", "Bb3.3 Eb4.3", "Bb3.2 Eb4.1 D4.2 Bb3.1"];
const resR3 = ["Bb4.2 Eb5.1 F5.2 Db5.1", "Gb5.3 F5.1 Eb5.2", "Cb5.2 Eb5.1 Cb5.1 Bb4.2", "Bb4.2 Eb5.1 F5.2 D5.1", "Gb5.1 F5.1 Eb5.2 -.2", "G5.11"];

const reservoir = compose({
  bar: 6, beats: 468, tempo: [[0, 168], [60, 204], [180, 228], [192, 240], [336, 240], [342, 168], [444, 126]], tail: 8,
  kit: "reservoirBrass", mixer: { cornet: 1.35, flugelhorn: 1.2, tenorHorn: 1.15, euphonium: 1.08, trombone: 1.15, trombone2: 1.05, tuba: 1.25, churchBells: 0.7, snare: 1.38, bassDrum: 0.68, timpani: 1.1, siren: 0.34, sirenFall: 0.5 },
}, (song) => {
  const chA = [["Ebm"], ["Cb"], ["Abm"], ["Bb7sus", "Bb7"], ["Ebm"], ["Abm"], ["Bb7sus", "Bb7"], ["Ebm"]];
  const chA2 = [["Ebm"], ["Cb"], ["Abm"], ["Bb7sus", "Bb7"], ["Ebm"], ["Abm"], ["Bb7sus", "Bb7"], ["Cb"]];
  const chTurn = [["Cb"], ["Abm"], ["Cb"], ["Abm"], ["Fb"], ["Bb7sus", "Bb7"]];
  const chF1 = [["Ebm"], ["Ebm"], ["Cb"], ["Cb"], ["Ebm"], ["Abm"], ["Bb7sus"], ["Bb7sus", "Bb7"]];
  const chF2 = [["Ebm"], ["Cb"], ["Gb"], ["Bb7sus", "Bb7"], ["Gb"], ["Abm"], ["Bb7sus", "Bb7"], ["Cb"]];
  const chF3 = [["Cb"], ["Cb"], ["Abm"], ["Abm"], ["Bb7sus"], ["Bb7sus"], ["Bb7sus", "Bb7"], ["Bb7"]];
  const chR2 = [["Cb"], ["Abm"], ["Cb"], ["Abm"], ["Bb7sus"], ["Bb7sus", "Bb7"]];
  const chR3 = [["Ebm"], ["Cb"], ["Abm"], ["Bb7sus", "Bb7"], ["Ebm"], ["Ebm"]];

  // Helpers
  const sn = (beat, gain) => song.play("snare", beat, 60, 0.2, gain, { pan: P2.snare });
  const roll = (from, to, step, g0, g1) => {
    const count = Math.round((to - from) / step);
    for (let i = 0; i < count; i += 1) sn(from + i * step, g0 + ((g1 - g0) * i) / Math.max(1, count - 1));
  };
  const bd = (beat, gain) => song.play("bassDrum", beat, 60, 0.5, gain, { pan: P2.bassDrum });
  const bell = (beat, gain) => song.play("churchBells", beat, 60, 3, gain, { pan: P2.churchBells });
  const timp = (beat, note, len, gain) => song.play("timpani", beat, keyOf(note), len, gain, { pan: P2.timpani });
  const tubaBar = (beat, names, style, gain = 1) => {
    bSegs(beat, names).forEach((seg) => {
      const root = keyOf(R[seg.name].bass), fif = root + 7;
      if (style === "long") {
        song.play("tuba", seg.start, root, seg.len > 4 ? 5.6 : 2.65, 0.62 * gain, { pan: P2.tuba });
      } else if (style === "hymn") {
        song.play("tuba", seg.start, root, seg.len > 4 ? 2.3 : 2.65, 0.68 * gain, { pan: P2.tuba });
        if (seg.len === 6) song.play("tuba", seg.start + 3, fif, 1.9, 0.55 * gain, { pan: P2.tuba });
      } else if (style === "flood") {
        song.play("tuba", seg.start, root, seg.len > 4 ? 2.1 : 2.65, 0.72 * gain, { pan: P2.tuba });
        if (seg.len === 6) {
          song.play("tuba", seg.start + 2.5, fif, 0.42, 0.52 * gain, { pan: P2.tuba });
          song.play("tuba", seg.start + 3, root, 1.5, 0.66 * gain, { pan: P2.tuba });
          song.play("tuba", seg.start + 5.5, fif, 0.42, 0.5 * gain, { pan: P2.tuba });
        }
      }
    });
  };
  const lowDouble = (beat, names, gain = 1) => {
    bSegs(beat, names).forEach((seg) => {
      const root = keyOf(R[seg.name].bass) + 12, fif = root + 7;
      song.play("euphonium", seg.start, root, seg.len > 4 ? 2.1 : 2.65, 0.56 * gain, { pan: P2.euphonium });
      if (seg.len === 6) {
        song.play("euphonium", seg.start + 2.5, fif, 0.42, 0.42 * gain, { pan: P2.euphonium });
        song.play("euphonium", seg.start + 3, root, 1.5, 0.52 * gain, { pan: P2.euphonium });
        song.play("euphonium", seg.start + 5.5, fif, 0.42, 0.4 * gain, { pan: P2.euphonium });
      }
    });
  };
  const pad2 = (beat, names, mode, gain, parts) => {
    bSegs(beat, names).forEach((seg) => {
      const tones = R[seg.name].tones;
      if (mode === "full") {
        parts.forEach(([voice, idx]) => song.play(voice, seg.start, keyOf(tones[idx]), seg.len - 0.2, gain, { pan: P2[voice] }));
      } else {
        const hits = seg.len === 6 ? [[0, 2.2], [3, 1.85]] : [[0, 2.55]];
        hits.forEach(([off, len]) => parts.forEach(([voice, idx]) => song.play(voice, seg.start + off, keyOf(tones[idx]), len, gain, { pan: P2[voice] })));
      }
    });
  };
  const timpBar = (beat, names, gain = 1, splitRootOnly = true) => {
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], seg.len > 4 ? 0.9 : 0.75, 0.44 * gain);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.8, 0.29 * gain);
    });
  };

  // Approach (bars 1-10)
  sing(song, "cornet", 0, resApproach, 6, 0.58, { unit: 1, hold: 0.96, pan: P2.cornet });
  [[0, "Eb3", 0.3], [3, "Bb2", 0.18], [6, "Eb3", 0.28], [9, "Bb2", 0.18], [12, "Cb3", 0.28], [15, "Gb3", 0.18], [18, "Cb3", 0.26], [21, "Gb3", 0.17],
    [24, "Ab2", 0.28], [27, "Eb3", 0.18], [30, "Ab2", 0.26], [33, "Eb3", 0.17], [36, "Bb2", 0.28], [39, "F3", 0.18], [42, "Bb2", 0.27], [45, "F3", 0.18],
    [48, "Bb2", 0.28], [51, "F3", 0.18], [54, "Bb2", 0.3], [57, "F3", 0.2]].forEach(([beat, note, gain]) => timp(beat, note, 0.9, gain));
  [0, 12, 24, 36, 48].forEach((beat) => bell(beat, 0.4));
  [12, 18, 24, 30, 36, 42, 48, 54].forEach((beat) => bd(beat, 0.27));
  roll(54, 60, 0.25, 0.06, 0.32);

  // Hymn A (bars 11-18): chords swell across each four-bar arch
  const swellA = [0.26, 0.29, 0.32, 0.35, 0.31, 0.35, 0.39, 0.43];
  for (let i = 0; i < 8; i += 1) {
    const beat = 60 + i * 6, names = chA[i];
    const parts = [["trombone", 0], ["tenorHorn", 1]];
    if (i >= 4) parts.push(["flugelhorn", 2]);
    pad2(beat, names, "full", swellA[i], parts);
    tubaBar(beat, names, "hymn", 0.62);
    timpBar(beat, names, 0.92 + i * 0.015);
    bd(beat, 0.46 + i * 0.01); bd(beat + 3, 0.25);
    if (i === 0) bell(beat, 0.42);
    if (i === 4) bell(beat, 0.32);
    if (i >= 4) {
      sn(beat, 0.22); sn(beat + 2.5, 0.13); sn(beat + 3, 0.22); sn(beat + 5.5, 0.13);
      if (i === 7) roll(beat + 4.5, beat + 6, 0.25, 0.1, 0.28);
    }
  }
  sing(song, "cornet", 60, resA, 6, 0.62, { unit: 1, hold: 0.96, pan: P2.cornet });
  sing(song, "euphonium", 84, resA.slice(4), 6, 0.44, { unit: 1, up: -12, hold: 0.95, pan: P2.euphonium });
  song.play("flugelhorn", 80.5, keyOf("F4"), 0.5, 0.26, { pan: P2.flugelhorn });

  // Hymn A' (bars 19-26)
  const swellA2 = [0.3, 0.33, 0.36, 0.4, 0.34, 0.38, 0.43, 0.48];
  for (let i = 0; i < 8; i += 1) {
    const beat = 108 + i * 6, names = chA2[i];
    pad2(beat, names, "full", swellA2[i], [["trombone", 0], ["tenorHorn", 1], ["flugelhorn", 2]]);
    tubaBar(beat, names, "hymn", 0.65);
    timpBar(beat, names, 1);
    bd(beat, 0.5 + i * 0.008); bd(beat + 3, 0.3);
    if (i === 0) bell(beat, 0.38);
    if (i === 4) bell(beat, 0.3);
    sn(beat, 0.24); sn(beat + 1.5, 0.12); sn(beat + 3, 0.2); sn(beat + 4.5, 0.12);
    if (i === 7) roll(beat + 3, beat + 6, 0.25, 0.12, 0.32);
  }
  sing(song, "cornet", 108, resA2, 6, 0.65, { unit: 1, hold: 0.96, pan: P2.cornet });
  sing(song, "euphonium", 108, resEuphA2, 6, 0.46, { unit: 1, hold: 0.96, pan: P2.euphonium });
  song.play("flugelhorn", 128.5, keyOf("F4"), 0.5, 0.28, { pan: P2.flugelhorn });

  // Turn: trombones in canon, then the build (bars 27-32)
  for (let i = 0; i < 4; i += 1) {
    const beat = 156 + i * 6, names = chTurn[i];
    tubaBar(beat, names, "hymn", i < 2 ? 0.45 : 0.46);
    timpBar(beat, names, 0.72);
    if (i === 0 || i === 2) bell(beat, 0.35);
  }
  sing(song, "trombone", 156, resT1, 6, 0.6, { unit: 1, hold: 0.96, pan: P2.trombone });
  sing(song, "trombone2", 168, resT2, 6, 0.62, { unit: 1, hold: 0.96, pan: P2.trombone2 });
  sing(song, "trombone", 168, resT1c, 6, 0.4, { unit: 1, hold: 0.95, pan: P2.trombone });
  for (let i = 4; i < 6; i += 1) {
    const beat = 156 + i * 6, names = chTurn[i];
    pad2(beat, names, "full", i === 4 ? 0.3 : 0.36, [["trombone", 0], ["tenorHorn", 1], ["trombone2", 3], ["flugelhorn", 2]]);
    tubaBar(beat, names, "flood", 0.66);
    lowDouble(beat, names, 0.95);
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], 0.8, 0.5);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.8, 0.4);
    });
    bd(beat, 0.6); bd(beat + 3, 0.44);
    if (i === 5) bd(beat + 5.5, 0.34);
  }
  sing(song, "cornet", 180, resPickup, 6, 0.66, { unit: 1, hold: 0.96, pan: P2.cornet });
  roll(180, 192, 0.25, 0.1, 0.46);
  for (let b = 186; b < 192; b += 0.5) timp(b, "Bb2", 0.6, 0.24 + (b - 186) * 0.04);

  // Flood F1 (bars 33-40): augmented theme in the basses; first wave, snare only on beats 0 and 3
  sing(song, "cornet", 192, resF1, 6, 0.68, { unit: 1, hold: 0.96, pan: P2.cornet });
  [[192, "Bb1", 4], [196, "Eb2", 2], [198, "F2", 4], [202, "Db2", 2], [204, "Gb2", 6], [210, "F2", 2], [212, "Eb2", 4]]
    .forEach(([beat, note, len]) => song.play("tuba", beat, keyOf(note), len, 0.68, { pan: P2.tuba }));
  [[192, "Bb2", 4], [196, "Eb3", 2], [198, "F3", 4], [202, "Db3", 2], [204, "Gb3", 6], [210, "F3", 2], [212, "Eb3", 4]]
    .forEach(([beat, note, len]) => song.play("euphonium", beat, keyOf(note), len, 0.5, { pan: P2.euphonium }));
  song.play("siren", 192, 60, 32, 0.52, { pan: P2.siren });
  for (let i = 0; i < 8; i += 1) {
    const beat = 192 + i * 6, names = chF1[i];
    let parts;
    if (i === 0 || i === 1) parts = [["trombone", 0], ["tenorHorn", 1], ["trombone2", 3]];
    else if (i === 2 || i === 3) parts = [["trombone", 1], ["tenorHorn", 2], ["trombone2", 3]];
    else if (i === 4) parts = [["trombone", 0], ["tenorHorn", 1], ["trombone2", 3], ["flugelhorn", 2]];
    else parts = [["trombone", 0], ["tenorHorn", 1], ["trombone2", 2], ["flugelhorn", 3]];
    pad2(beat, names, "pulse", [0.3, 0.32, 0.34, 0.36, 0.36, 0.38, 0.4, 0.42][i], parts);
    if (i >= 4) { tubaBar(beat, names, "flood", 0.7); lowDouble(beat, names, 0.86); }
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], 0.8, 0.46);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.75, 0.32);
    });
    const sg = 0.32 + i * 0.012;
    sn(beat, sg); sn(beat + 3, sg + 0.04);
    bd(beat, 0.58); bd(beat + 3, 0.46);
  }

  // Flood F2 (bars 41-48): hymn in octaves, reharmonised through Gb major, second wave (snare 0, 2, 3, 5)
  sing(song, "cornet", 240, resF2, 6, 0.72, { unit: 1, hold: 0.96, pan: P2.cornet });
  sing(song, "euphonium", 240, resF2, 6, 0.5, { unit: 1, up: -12, hold: 0.96, pan: P2.euphonium });
  sing(song, "flugelhorn", 240, resFlugF2, 6, 0.58, { unit: 1, hold: 0.96, pan: P2.flugelhorn });
  for (let i = 0; i < 8; i += 1) {
    const beat = 240 + i * 6, names = chF2[i];
    pad2(beat, names, "pulse", [0.34, 0.36, 0.38, 0.4, 0.36, 0.39, 0.43, 0.48][i], [["trombone", 0], ["tenorHorn", 1], ["trombone2", i === 0 ? 3 : 2]]);
    tubaBar(beat, names, "flood", 0.7);
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], 0.8, 0.48);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.75, 0.34);
    });
    const sg = 0.34 + i * 0.004;
    sn(beat, sg); sn(beat + 2, sg * 0.56); sn(beat + 3, sg + 0.03); sn(beat + 5, sg * 0.6);
    bd(beat, 0.6); bd(beat + 3, 0.48); if (i % 2 === 1) bd(beat + 5.5, 0.3);
  }
  bell(240, 0.32);
  roll(285, 288, 0.25, 0.2, 0.44);

  // Flood F3 (bars 49-56): descending sequence, third wave with all six snare strokes
  sing(song, "cornet", 288, resF3, 6, 0.75, { unit: 1, hold: 0.96, pan: P2.cornet });
  sing(song, "flugelhorn", 288, resF3, 6, 0.5, { unit: 1, up: -12, hold: 0.96, pan: P2.flugelhorn });
  song.play("siren", 304, 60, 32, 0.44, { pan: P2.siren });
  bell(312, 0.38);
  for (let i = 0; i < 8; i += 1) {
    const beat = 288 + i * 6, names = chF3[i];
    pad2(beat, names, "pulse", [0.38, 0.4, 0.42, 0.44, 0.4, 0.43, 0.46, 0.5][i], [["trombone", 0], ["tenorHorn", 1], ["trombone2", 2]]);
    tubaBar(beat, names, "flood", 0.72);
    lowDouble(beat, names, 0.92);
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], 0.8, 0.5);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.75, 0.36);
    });
    const base = i === 7 ? [0.4, 0.24, 0.26, 0.4, 0.2, 0.2] : [0.38, 0.18, 0.23, 0.4, 0.18, 0.25];
    const eg = 0.94 + 0.02 * i;
    base.forEach((g, k) => sn(beat + k, g * eg));
    bd(beat, i === 7 ? 0.72 : 0.6 + 0.012 * i); bd(beat + 3, i === 7 ? 0.56 : 0.48 + 0.01 * i);
    if (i === 6) roll(327, 330, 0.25, 0.2, 0.46);
  }

  // One bar in which only the siren is left, falling
  song.play("sirenFall", 336, 60, 6, 0.6, { pan: P2.siren });

  // Recede R1 (bars 58-65): lone cornet, bells and distant pedal
  sing(song, "cornet", 342, resA, 6, 0.5, { unit: 1, hold: 0.97, pan: P2.cornet });
  for (let i = 0; i < 8; i += 1) {
    const beat = 342 + i * 6, names = chA[i];
    tubaBar(beat, names, "long", 0.55);
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], 1.0, 0.32);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.9, 0.19);
    });
    if ([0, 2, 4, 6, 7].includes(i)) bell(beat, i === 0 ? 0.42 : 0.34);
  }

  // Recede R2 (bars 66-71): flugelhorn and euphonium answer
  sing(song, "flugelhorn", 390, resR2flug, 6, 0.56, { unit: 1, hold: 0.96, pan: P2.flugelhorn });
  sing(song, "euphonium", 390, resR2euph, 6, 0.4, { unit: 1, hold: 0.96, pan: P2.euphonium });
  for (let i = 0; i < 6; i += 1) {
    const beat = 390 + i * 6, names = chR2[i];
    pad2(beat, names, "full", 0.26, [["trombone", 0], ["tenorHorn", 1]]);
    tubaBar(beat, names, "long", 0.55);
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], 1.0, 0.3);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.9, 0.18);
    });
    if (i === 0 || i === 3) bell(beat, i === 0 ? 0.34 : 0.28);
  }

  // Recede R3 (bars 72-78): the cornet's last words, fading
  sing(song, "cornet", 426, resR3.slice(0, 5), 6, 0.55, { unit: 1, hold: 0.97, pan: P2.cornet });
  for (let i = 0; i < 6; i += 1) {
    const beat = 426 + i * 6, names = chR3[i];
    if (i < 5) pad2(beat, names, "full", 0.26, [["trombone", 0], ["tenorHorn", 1], ["flugelhorn", 2]]);
    tubaBar(beat, names, "long", i === 5 ? 0.66 : 0.58);
    bSegs(beat, names).forEach((seg) => {
      timp(seg.start, timpRoot[seg.name], i === 5 ? 1.4 : 1.0, i === 5 ? 0.38 : 0.32);
      if (seg.len === 6) timp(seg.start + 3, timpFifth[seg.name], 0.9, 0.2);
    });
    if (i === 0) bell(beat, 0.38);
    if (i === 3) bell(beat, 0.3);
    if (i === 5) bell(beat, 0.46);
  }
  sing(song, "cornet", 456, resR3.slice(5), 11, 0.42, { unit: 1, hold: 0.97, pan: P2.cornet });
  // Last chord: quiet, and in major after all
  [["trombone", "Bb3"], ["tenorHorn", "Eb4"], ["trombone2", "G4"], ["flugelhorn", "Bb4"], ["euphonium", "Eb3"]]
    .forEach(([voice, note]) => song.play(voice, 456, keyOf(note), 10.5, 0.29, { pan: P2[voice] }));
});

const spinChurchCover = `<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132238"/><stop offset="1" stop-color="#3b2a55"/></linearGradient><radialGradient id="sgw" cx="50%" cy="46%" r="38%"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".55" stop-color="#f3a85c"/><stop offset="1" stop-color="#f3a85c" stop-opacity="0"/></radialGradient></defs><rect width="200" height="200" fill="url(#sg)"/><circle cx="100" cy="92" r="62" fill="url(#sgw)" opacity=".9"/><g fill="none" stroke="#ffe2a6" stroke-width="3" opacity=".85"><circle cx="100" cy="92" r="38"/><circle cx="100" cy="92" r="46"/></g><g fill="#1a1b31" opacity=".9"><rect x="28" y="130" width="144" height="52" rx="6"/></g><g fill="#ffd98a"><rect x="40" y="142" width="44" height="28" rx="4"/><circle cx="142" cy="156" r="14"/></g><g fill="#1a1b31"><circle cx="142" cy="156" r="9"/><rect x="52" y="148" width="20" height="16" rx="3"/></g><g fill="#f4b4c8" opacity=".85"><circle cx="78" cy="64" r="3"/><circle cx="128" cy="58" r="2.4"/><circle cx="120" cy="108" r="2"/><circle cx="60" cy="100" r="2.6"/><circle cx="90" cy="38" r="2"/></g><g fill="none" stroke="#8fd8ff" stroke-width="2.4" opacity=".75"><path d="M60 120q8-8 16 0"/><path d="M112 126q7-7 14 0"/><path d="M84 138q6-6 12 0"/></g>`;

const reservoirCover = `<defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10151f"/><stop offset=".55" stop-color="#26364f"/><stop offset="1" stop-color="#0d2638"/></linearGradient><linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9bd6df" stop-opacity=".7"/><stop offset="1" stop-color="#163c55" stop-opacity=".9"/></linearGradient></defs><rect width="200" height="200" fill="url(#rg)"/><circle cx="100" cy="86" r="42" fill="#d9e7e2" opacity=".2"/><circle cx="100" cy="86" r="29" fill="#d9e7e2" opacity=".32"/><path d="M0 132 Q40 122 80 132 T160 132 T200 126 V200 H0 Z" fill="url(#rw)"/><g fill="none" stroke="#a9dfe5" opacity=".55"><path d="M14 150q22-7 44 0t44 0 44 0 40 0" stroke-width="2.2"/><path d="M6 166q26-7 52 0t52 0 52 0 32 0" stroke-width="1.7"/><path d="M22 182q24-6 48 0t48 0 48 0 24 0" stroke-width="1.4"/></g><g fill="#0a1723"><path d="M62 200V118h7v-18h8v18h7v-20h7v20h7v82z"/><path d="M124 120h34l8-18 8 18h14v80h-64z"/></g><g fill="#f6c66a" opacity=".9"><rect x="76" y="136" width="5" height="9"/><rect x="134" y="134" width="5" height="8"/><rect x="156" y="134" width="5" height="8"/></g><g fill="none" stroke="#f2d7a0" stroke-width="2.2" opacity=".75"><path d="M42 72q10-14 20 0 10-14 20 0"/><path d="M124 56q8-11 16 0 8-11 16 0"/></g>`;

export const KITS = { spinChurch, reservoirBrass };
export const PIECES = [
  {
    title: "Laundromat Vespers", ja: "コインランドリーの晩祷", idea: "A slow 5/4 dub-gospel mass for a late-night laundromat, bubbling up from wash to flood and settling back into a single organ.",
    amount: 0.48, cover: spinChurchCover, ...launder,
  },
  {
    title: "The Last Siren of the Reservoir", ja: "貯水池の最後のサイレン", idea: "A 6/8 brass-band requiem for a drowned town: a distant cornet, a hymn, the water breaking, then bells.",
    amount: 0.44, cover: reservoirCover, ...reservoir,
  },
];
