// The tools the instruments (instruments.js) are built with: strings, air, skins
// and metal as samples, computed without the browser.
export const TAU = Math.PI * 2;
// The pitch of a key, 69 being the A of 440 Hz
export const keyToHz = (key) => 440 * 2 ** ((key - 69) / 12);

// Chance that is the same every time
export function dice(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export const samples = (rate, seconds) => new Float32Array(Math.round(rate * seconds));

// ---------- Tools ----------

// One of the usual filters, in place
export function filter(data, rate, type, hz, q = 0.707, db = 0) {
  const w = (TAU * Math.min(hz, rate * 0.47)) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  const boost = 10 ** (db / 40);
  let [b0, b1, b2, a0, a1, a2] = [0, 0, 0, 1 + alpha, -2 * cos, 1 - alpha];
  if (type === "low") [b0, b1, b2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
  else if (type === "high") [b0, b1, b2] = [(1 + cos) / 2, -1 - cos, (1 + cos) / 2];
  else if (type === "band") [b0, b1, b2] = [alpha, 0, -alpha];
  else [b0, b1, b2, a0, a2] = [1 + alpha * boost, -2 * cos, 1 - alpha * boost, 1 + alpha / boost, 1 - alpha / boost];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let index = 0; index < data.length; index += 1) {
    const x = data[index];
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    data[index] = y;
  }
  return data;
}

export const mix = (into, data, gain = 1, at = 0) => {
  const end = Math.min(data.length, into.length - at);
  for (let index = 0; index < end; index += 1) into[at + index] += data[index] * gain;
  return into;
};

export const shaped = (data, rate, curve) => {
  for (let index = 0; index < data.length; index += 1) data[index] *= curve(index / rate);
  return data;
};

export function hiss(rate, seconds, seed) {
  const data = samples(rate, seconds);
  const next = dice(seed);
  for (let index = 0; index < data.length; index += 1) data[index] = next() * 2 - 1;
  return data;
}

// Adds a sine that fades with the time constant `fade` (seconds).
export function ring(data, rate, hz, gain, fade, phase = 0) {
  if (hz >= rate * 0.46 || hz <= 0) return data;
  const w = (TAU * hz) / rate;
  const turn = 2 * Math.cos(w);
  const drop = Math.exp(-1 / (fade * rate));
  let before = Math.sin(phase - w);
  let now = Math.sin(phase);
  let level = gain;
  for (let index = 0; index < data.length && level > 1e-5; index += 1) {
    data[index] += now * level;
    const next = turn * now - before;
    before = now;
    now = next;
    level *= drop;
  }
  return data;
}

// Several players on one note: saws without aliasing, each with a slightly
// different pitch, vibrato and drift.
export function players(rate, seconds, hz, { count, spread, vibrato = [5.4, 0, 0], drift = 4, seed = 1 }) {
  const data = samples(rate, seconds);
  const next = dice(seed);
  for (let player = 0; player < count; player += 1) {
    const off = count > 1 ? ((player / (count - 1)) * 2 - 1) * spread : 0;
    const speed = vibrato[0] * (0.9 + next() * 0.2);
    const depth = vibrato[1] * (0.75 + next() * 0.5);
    const turn = next() * TAU;
    const wander = [0.31 + next() * 0.4, next() * TAU];
    let phase = next();
    let step = 0;
    for (let index = 0; index < data.length; index += 1) {
      if (index % 48 === 0) {
        const time = index / rate;
        const swell = Math.min(1, Math.max(0, time - vibrato[2]) / 0.5);
        step = (hz * 2 ** ((off + Math.sin(time * speed * TAU + turn) * depth * swell + Math.sin(time * wander[0] * TAU + wander[1]) * drift) / 1200)) / rate;
      }
      phase += step;
      if (phase >= 1) phase -= 1;
      let value = phase * 2 - 1;
      if (phase < step) {
        const near = phase / step;
        value -= near + near - near * near - 1;
      } else if (phase > 1 - step) {
        const near = (phase - 1) / step;
        value -= near * near + near + near + 1;
      }
      data[index] += value;
    }
  }
  return data;
}

// A plucked string: a wave that runs up and down it and loses its edge.
// `where` is the point it is plucked at, `sustain` its time to fade by 60 dB.
export function pluck(rate, seconds, hz, { where = 0.2, bright = 0.5, sustain = 4, hard = 6000, seed = 1 }) {
  const data = samples(rate, seconds);
  // Averaging neighbours delays by a part of a sample; the rest is tuned.
  const damp = 0.5 * (1 - bright);
  const period = rate / hz - damp;
  const whole = Math.floor(period - 0.3);
  const part = period - whole;
  const tune = (1 - part) / (1 + part);
  const loss = 10 ** (-3 / (hz * sustain));
  const noise = filter(hiss(rate, (whole + 2) / rate, seed), rate, "low", hard, 0.6);
  const line = new Float32Array(whole);
  const skip = Math.max(1, Math.round(whole * where));
  let mean = 0;
  for (let index = 0; index < whole; index += 1) mean += line[index] = noise[index] - noise[(index + whole - skip) % whole];
  for (let index = 0; index < whole; index += 1) line[index] -= mean / whole;
  let [at, last, input, output] = [0, 0, 0, 0];
  for (let index = 0; index < data.length; index += 1) {
    const now = line[at];
    data[index] = now;
    const soft = (now * (1 - damp) + last * damp) * loss;
    last = now;
    output = tune * soft + input - tune * output;
    input = soft;
    line[at] = output;
    at = at + 1 === whole ? 0 : at + 1;
  }
  return data;
}

// A skin: its tones are no multiples of each other, and it is lower the more
// it has calmed down.
export function skin(rate, seconds, hz, { fade, bend = 0.3, tones = [[1, 1], [1.59, 0.5], [2.14, 0.32], [2.65, 0.22], [2.92, 0.18], [3.6, 0.1]], hit = 0.3, tone = 1500, seed = 1 }) {
  const data = samples(rate, seconds);
  for (const [ratio, gain] of tones) {
    let phase = 0;
    const length = fade / ratio ** 1.1;
    for (let index = 0; index < data.length; index += 1) {
      const time = index / rate;
      const level = gain * Math.exp(-time / length);
      if (level < 1e-5) break;
      phase += (TAU * hz * ratio * (1 + bend * Math.exp(-time / 0.035))) / rate;
      data[index] += Math.sin(phase) * level;
    }
  }
  const stick = shaped(filter(hiss(rate, 0.12, seed), rate, "low", tone, 0.8), rate, (time) => Math.exp(-time / 0.012));
  return shaped(mix(data, stick, hit * 2), rate, (time) => Math.min(1, time / 0.0015));
}

// Metal: very many tones close to each other
export function metal(rate, seconds, { from, to, count, fade, seed, wash = 0.5 }) {
  const data = samples(rate, seconds);
  const next = dice(seed);
  for (let tone = 0; tone < count; tone += 1) {
    const place = next();
    const hz = from * (to / from) ** place;
    ring(data, rate, hz, (0.4 + next()) / Math.sqrt(count), fade * (1.5 - place) * (0.5 + next()), next() * TAU);
  }
  return mix(data, shaped(filter(hiss(rate, seconds, seed + 9), rate, "high", from * 3), rate, (time) => Math.exp(-time / (fade * 0.35))), wash * 0.25);
}

// Its end runs over into its beginning, so that the part between can repeat.
export function loopable(data, rate, [from, to], fade = 0.6) {
  const [start, end, length] = [from, to, fade].map((time) => Math.round(time * rate));
  for (let index = 0; index < length; index += 1) {
    const turn = ((index / length) * Math.PI) / 2;
    data[end - length + index] = data[end - length + index] * Math.cos(turn) + data[start - length + index] * Math.sin(turn);
  }
  return data.subarray(0, end + 32);
}

// Equally loud, whatever they are made of
export function level(data, loudness) {
  const channels = Array.isArray(data) ? data : [data];
  let [sum, peak, count] = [0, 0, 0];
  for (const channel of channels) {
    for (const value of channel) {
      sum += value * value;
      peak = Math.max(peak, Math.abs(value));
    }
    count += channel.length;
  }
  const scale = loudness ? Math.min(loudness / Math.sqrt(sum / count), 1 / peak) : 0.9 / peak;
  for (const channel of channels) for (let index = 0; index < channel.length; index += 1) channel[index] *= scale;
  return data;
}

// The last moment fades, so that nothing clicks.
export const ended = (data, rate) => {
  const length = Math.min(data.length, Math.round(rate * 0.04));
  for (let index = 0; index < length; index += 1) data[data.length - 1 - index] *= index / length;
  return data;
};

// ---------- Bodies, air and voices ----------
export const body = (data, rate, bands) => {
  for (const [hz, q, db] of bands) filter(data, rate, "peak", hz, q, db);
  return data;
};

// Two sides that differ a little: wide, as two takes of the same are
export const sides = (make) => [make(1), make(2)];

export const drive = (data, amount, lean = 0) => {
  for (let index = 0; index < data.length; index += 1) data[index] = Math.tanh(data[index] * amount + lean) - Math.tanh(lean);
  return data;
};

// Reads it a little faster and slower in turn: vibrato, or a chorus
export function sway(data, rate, speed, cents, wait = 0, turn = 0) {
  const moved = new Float32Array(data.length);
  const reach = ((2 ** (cents / 1200) - 1) * rate) / (TAU * speed);
  for (let index = 0; index < data.length; index += 1) {
    const time = index / rate;
    const swell = Math.min(1, Math.max(0, time - wait) / 0.4);
    const from = Math.max(0, index - reach + reach * swell * Math.sin(time * speed * TAU + turn) - 1);
    const whole = Math.floor(from);
    const part = from - whole;
    moved[index] = data[whole] * (1 - part) + (data[whole + 1] ?? 0) * part;
  }
  return moved;
}

const VIOLIN = [[290, 2, 5], [470, 2.5, 4], [1000, 1.5, -3], [2500, 1.2, 6]];
const CELLO = [[105, 2, 4], [220, 2, 4], [420, 2, 3], [1500, 1, 3]];
export function bowed(rate, hz, { count, spread, vibrato, drift, seconds = 4.7, seed = 7, hair = 0.05 }) {
  const data = players(rate, seconds, hz, { count, spread, vibrato, drift, seed: seed + Math.round(hz) });
  const low = hz < 180;
  body(data, rate, low ? CELLO : VIOLIN);
  filter(data, rate, "low", low ? 3200 : 5200, 0.6);
  filter(data, rate, "low", low ? 5200 : 9000, 0.6);
  filter(data, rate, "high", hz * 0.7, 0.7);
  // The hair on the string
  return mix(data, filter(hiss(rate, seconds, seed), rate, "band", low ? 1800 : 3800, 0.8), hair * Math.sqrt(count));
}

export function sung(rate, hz, formants, { count, spread = 13, vibrato, seed, air = 0.35, edge = 2.2 }) {
  const source = players(rate, 5.4, hz, { count, spread, vibrato, drift: 9, seed: seed + Math.round(hz) });
  mix(source, hiss(rate, 5.4, seed), air);
  filter(source, rate, "low", Math.max(900, hz * edge), 0.5);
  const data = samples(rate, 5.4);
  for (const [formant, q, gain] of formants) mix(data, filter(source.slice(), rate, "band", Math.max(formant, hz), q), gain);
  return data;
}

// A piano: stiff strings, so its overtones are too high, two or three of them
// for one key, which first fade together and then drift apart.
export function struck(rate, hz, key, { edge, hit, wood, longest = 6, loose = 1 }) {
  const seconds = Math.min(longest, Math.max(1.6, 8.5 - (key - 24) * 0.085));
  const stiff = 0.00011 * 2 ** ((key - 48) / 14);
  const strings = key < 40 ? [0] : key < 52 ? [-0.35, 0.35] : [-0.55, 0.1, 0.6];
  const data = samples(rate, seconds);
  const next = dice(key);
  const slow = 3.6 * 2 ** (-(key - 48) / 19);
  for (let tone = 1; tone < 40; tone += 1) {
    const at = hz * tone * Math.sqrt(1 + stiff * tone * tone);
    const gain = (Math.abs(Math.sin((tone * Math.PI) / 7.6)) + 0.06) * tone ** -0.72 * Math.exp(-at / edge);
    if (gain < 1e-4) break;
    const fade = slow / (1 + (at / 1500) ** 0.9 * 0.55);
    for (const cents of strings) {
      const own = at * 2 ** ((cents * loose) / 1200);
      ring(data, rate, own, (gain * 0.8) / strings.length, fade * 0.42, next() * 0.6);
      ring(data, rate, own * 1.0002, (gain * 0.26) / strings.length, fade * 1.7, next() * TAU);
    }
  }
  const felt = shaped(filter(hiss(rate, 0.25, key), rate, "band", wood, 0.7), rate, (time) => Math.exp(-time / 0.028));
  return shaped(mix(data, felt, hit), rate, (time) => Math.min(1, time / 0.0015));
}

// Air in a tube. `overtones` are their levels, `breath` how much of it is heard.
export function blown(rate, hz, { overtones, breath, vibrato, bend = 0, seed, wait = 0.25 }) {
  const seconds = 4.7;
  const data = samples(rate, seconds);
  const next = dice(seed);
  const wander = [next() * TAU, next() * TAU];
  overtones.forEach((gain, index) => {
    if (!gain || hz * (index + 1) > rate * 0.45) return;
    let phase = next() * TAU;
    let step = 0;
    let loud = 0;
    for (let at = 0; at < data.length; at += 1) {
      if (at % 32 === 0) {
        const time = at / rate;
        const swell = Math.min(1, Math.max(0, time - wait) / 0.7);
        const turn = Math.sin(time * vibrato[0] * TAU);
        step = (TAU * hz * (index + 1) * 2 ** ((turn * vibrato[1] * swell + Math.sin(time * 1.9 + wander[0]) * 4 - bend * Math.exp(-time / 0.05)) / 1200)) / rate;
        // Louder is brighter: the higher ones move more.
        loud = gain * (1 + turn * swell * 0.05 * Math.min(6, index + 1)) * (1 + Math.sin(time * 3.1 + wander[1] + index) * 0.06) * Math.min(1, time / (0.03 + index * 0.008));
      }
      phase += step;
      data[at] += Math.sin(phase) * loud;
    }
  });
  if (!breath) return data;
  const air = hiss(rate, seconds, seed + 1);
  const near = filter(air.slice(), rate, "band", hz * 2, 5);
  mix(near, filter(air, rate, "band", Math.min(9000, 2600 + hz), 0.7), 0.35);
  shaped(near, rate, (time) => 1 + 2.2 * Math.exp(-time / 0.05));
  return mix(data, near, breath);
}

// Overtones of a reed whose body is loud around some frequencies
export const formed = (hz, bands, roll, count = 24) => Array.from({ length: count }, (_, index) => {
  const at = hz * (index + 1);
  return (index + 1) ** -roll * bands.reduce((sum, [center, width, gain]) => sum + gain * Math.exp(-(((at - center) / width) ** 2)), 0.12);
});

// A synthesizer: saws through a filter that closes, with some resonance
export function analog(rate, seconds, hz, { count = 2, spread = 8, open, closed, time, q, vibrato, seed = 3 }) {
  const data = players(rate, seconds, hz, { count, spread, drift: 2, vibrato, seed });
  let [low, band] = [0, 0];
  for (let index = 0; index < data.length; index += 1) {
    const cut = Math.min(rate * 0.15, closed + (open - closed) * Math.exp(-index / rate / time));
    const f = 2 * Math.sin((Math.PI * cut) / rate);
    for (let twice = 0; twice < 2; twice += 1) {
      low += (f / 2) * band;
      band += (f / 2) * (data[index] - low - band / q);
    }
    data[index] = Math.tanh(low * 0.6);
  }
  return data;
}

// Things that swing at a few frequencies: [ratio, level, part of the fade]
export const bars = (rate, seconds, hz, tones, fade) => {
  const data = samples(rate, seconds);
  for (const [ratio, gain, part] of tones) ring(data, rate, hz * ratio, gain, fade * part);
  return shaped(data, rate, (time) => Math.min(1, time / 0.0008));
};

export const knock = (rate, { hz, q = 1, fade, seconds = fade * 7, type = "band", seed = 1 }) => shaped(filter(hiss(rate, seconds, seed), rate, type, hz, q), rate, (time) => Math.exp(-time / fade));

// Wind: noise through a throat that opens and closes slowly
export function gale(rate, seconds, { hz, swing, q = 4, seed }) {
  const data = hiss(rate, seconds, seed);
  let [low, band] = [0, 0];
  for (let index = 0; index < data.length; index += 1) {
    const time = index / rate;
    const f = 2 * Math.sin((Math.PI * (hz + swing * (0.65 * Math.sin(time * 0.9 + seed) + 0.35 * Math.sin(time * 2.3)))) / rate);
    low += f * band;
    band += f * (data[index] - low - band / q);
    data[index] = band;
  }
  return data;
}

// ---------- Kinds of instruments ----------
const HELD = [1.4, 4.6];
export const SUNG = [1.6, 5.3];
export const held = (attack, release, more) => ({ step: 3, loop: HELD, loud: 0.2, attack, release, ...more });
export const fixed = (hall, make, more) => ({ fixed: true, hall, make, ...more });
export const around = (attack, release, make, more) => ({ fixed: true, loop: [1, 6.9], loud: 0.1, attack, release, hall: 0, make, ...more });
// Many short sounds at chance places of a loop
export const scatter = (rate, count, seed, make) => {
  const data = samples(rate, 7);
  const next = dice(seed);
  for (let index = 0; index < count; index += 1) mix(data, make(next), 0.3 + next() * 0.7, Math.floor(next() * rate * 6.7));
  return data;
};
