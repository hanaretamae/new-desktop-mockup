// Makes the sounds of the system (sounds.js) as samples: notes of recorded
// instruments (recordings.js), a choir that opens with the last of them and the
// space around both. How it should sound and why is in docs/design/aurora/SOUNDS.md. Runs without a
// browser.
import { isFound, found, windDown } from "./found-sounds.js";
import { nearestNote, playRecording } from "./recordings.js";
import { soundIn } from "./sounds.js";
import { TAU, dice, filter, samples } from "./synthesis.js";

// Low tones are answered by a glass an octave above them: large glasses are dull.
const glassKey = (key) => (key < 58 ? glassKey(key + 12) : key);

// Which recordings a sound needs
export function recordingsOf(name, kit = "system") {
  const { player, strokes } = soundIn(kit, name);
  // What is computed needs none.
  const recorded = strokes.filter(([, , , more]) => !isVoice(more.player ?? player));
  const played = recorded.flatMap(([, key, , { player: own = player, clash = 0, with: chord = [] }]) => [key, key + clash, ...chord].flatMap((tone) => [[own, tone], ["glass", glassKey(tone)]]));
  return [...new Set(played.map(([who, key]) => nearestNote(who, key).name))];
}

// Up to where a touch keeps its overtones, in Hz. Those of the FM piano are
// strong and would be sharp.
const BRIGHT = { grand: 2600, fm: 1000 };

const toHz = (key) => 440 * 2 ** ((key - 69) / 12);
// Grows for `rise` seconds and gives way for `fall`
const swelling = (time, rise, fall) => (time < rise ? smooth(time / rise) ** 1.3 : (0.5 + 0.5 * Math.cos((Math.PI * Math.min(fall, time - rise)) / fall)) ** 1.8);
const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};

// ---------- Notes ----------
// A stroke is a touch, played by `player`, and the glass that answers it, `glass`
// times as loud. It rings for `ring` seconds and is then damped. `clash` lets a
// second tone sound that many half steps away, `rough` times as loud.
//
// How it is played gives a sound its character: `with` are tones struck together with it,
// `swell` the seconds it takes to grow, `bend` from how many half steps away it slides to
// its tone, `sink` how many it leaves it by while it fades, `tremble` [times a second, how
// deep] a flicker, `shine` [from, to] how bright it is at its beginning and its end, and
// `travel` where it goes from `pan`.
const SLIDE = 0.1; // seconds until a bent tone has arrived
const DIM = 420; // Hz: what is left of a tone without any shine

// A recording whose pitch moves
function slid(rate, who, tone, seconds, bend, sink) {
  if (!bend && !sink) return playRecording(rate, who, tone, seconds);
  const source = playRecording(rate, who, tone, seconds * 1.3);
  let at = 0;
  return samples(rate, seconds).map((_, index) => {
    const time = index / rate;
    const whole = Math.floor(at);
    const value = (source[whole] ?? 0) + ((source[whole + 1] ?? 0) - (source[whole] ?? 0)) * (at - whole);
    at += 2 ** ((bend * (1 - smooth(time / SLIDE)) + sink * smooth(time / seconds)) / 12);
    return value;
  });
}

function stroke(rate, key, { player, glass = 0.5, touch = 1, ring = 1, pan = 0, clash = 0, rough = 0.5, with: chord = [], swell = 0, bend = 0, sink = 0, tremble, shine, travel = pan }) {
  const damped = Math.min(0.5, 0.03 + ring * 0.3);
  const data = samples(rate, ring + damped);
  const tones = [[key, 1], ...(clash ? [[key + clash, rough]] : []), ...chord.map((tone) => [tone, 0.62])];
  if (player !== "glass") {
    for (const [tone, share] of tones) slid(rate, player, tone, ring + damped, bend, sink).forEach((value, index) => { data[index] += value * share; });
    // What is touched lightly is not only softer but a little darker.
    filter(data, rate, "low", BRIGHT[player] * (0.5 + touch), 0.5);
  }
  for (const [tone, share] of tones) {
    // Its high partials would be the sharp part of it.
    filter(slid(rate, "glass", glassKey(tone), ring + damped, bend, sink), rate, "low", 1300, 0.5).forEach((value, index) => {
      const time = index / rate;
      // A glass takes a moment to answer and fades without a jolt.
      data[index] += value * share * glass * smooth(time / 0.016) * (0.35 * Math.exp(-time / 0.09) + 0.65 * Math.exp((-time * 2.4) / (ring + damped)));
    });
  }
  for (let place = 0; place < data.length; place += 1) data[place] *= smooth((ring + damped - place / rate) / damped);
  if (shine) {
    const dim = filter(data.slice(), rate, "low", DIM, 0.5);
    const [from, to] = shine;
    for (let place = 0; place < data.length; place += 1) data[place] = dim[place] + (data[place] - dim[place]) * (from + (to - from) * smooth(place / rate / ring));
  }
  for (let place = 0; place < data.length; place += 1) {
    const time = place / rate;
    if (swell) data[place] *= smooth(time / swell);
    if (tremble) data[place] *= 1 - tremble[1] * (0.5 - 0.5 * Math.cos(TAU * tremble[0] * time));
  }
  return [-1, 1].map((side) => {
    const loud = (place) => Math.cos(((place * -side + 1) * Math.PI) / 4) * Math.SQRT2;
    if (travel === pan) return data.map((value) => value * loud(pan));
    return data.map((value, index) => value * loud(pan + (travel - pan) * smooth(index / rate / ring)));
  });
}

// ---------- Synthesizer ----------
// The keys of a digital synthesizer: one wave bends another, `ratio` times as fast, by
// `depth`, which wanes in `wane` seconds, so a tone begins bright and gets round. `fade` is
// how quickly it dies away. Each is played twice, slightly apart in pitch and place.
const VOICES = {
  mallet: { ratio: 4, depth: 1.3, wane: 0.04, fade: 5.5 },
  bell: { ratio: 3.5, depth: 1.5, wane: 0.3, fade: 3.4 },
  keys: { ratio: 1, depth: 1.5, wane: 0.35, fade: 2.6 },
  horn: { ratio: 1, depth: 1.7, wane: 4, fade: 1.2 },
};
// Things that are struck, plucked or blown, as the tones they are made of: how high (times
// the key), how loud, and in how many seconds each dies away while it rings for one.
// `rise` is how long a tone takes to begin, the higher ones longer when it is blown.
const harmonics = (count, loud, last) => Array.from({ length: count }, (_, index) => [index + 1, loud(index + 1), last(index + 1)]);
const THINGS = {
  wood: { rise: 0.003, tones: [[1, 1, 0.5], [3.93, 0.3, 0.16], [9.2, 0.07, 0.06]] },
  cup: { rise: 0.003, tones: [[1, 1, 0.9], [2.32, 0.42, 0.5], [4.25, 0.18, 0.26], [6.63, 0.07, 0.12]] },
  drum: { rise: 0.004, tones: [[1, 1, 0.55], [1.59, 0.5, 0.3], [2.14, 0.34, 0.22], [2.65, 0.2, 0.16]] },
  string: { rise: 0.003, tones: harmonics(12, (n) => Math.abs(Math.sin(n * 0.7)) / n, (n) => 1.5 / (0.5 + n * 0.5)) },
  brass: { rise: 0.016, late: 0.007, tones: harmonics(12, (n) => 1 / n ** 0.9, () => 2.5) },
  drop: { rise: 0.008, tones: [[1, 1, 0.45], [2, 0.12, 0.2]] },
  // A finger on a long string, thin glass that begins softly, and a string that is drawn and hangs in the air
  harp: { rise: 0.005, tones: harmonics(10, (n) => Math.abs(Math.sin(n * 1.1)) / n ** 1.35, (n) => 1.1 / (0.45 + n * 0.4)) },
  crystal: { rise: 0.014, tones: [[1, 1, 0.9], [2.004, 0.3, 0.6], [3.01, 0.12, 0.35], [5.42, 0.05, 0.16]] },
  air: { rise: 0.16, late: 0.05, tones: harmonics(6, (n) => 1 / n ** 1.7, () => 3) },
};
const APART = 5; // cents
const isVoice = (player) => Object.hasOwn(VOICES, player) || Object.hasOwn(THINGS, player) || isFound(player);

// `strum` is the time from one tone of a chord to the next, as fingers go over strings.
function sounded(rate, key, { player, ring = 0.3, pan = 0, with: chord = [], bend = 0, sink = 0, strum = 0 }) {
  const { rise, late = 0, tones } = THINGS[player];
  const damped = 0.05 + ring * 0.25;
  const whole = ring + damped + strum * chord.length;
  return [-1, 1].map((side) => {
    const data = samples(rate, whole);
    const loud = Math.cos(((pan * -side + 1) * Math.PI) / 4) * Math.SQRT2;
    [key, ...chord].forEach((tone, order) => {
      const from = Math.round(order * strum * rate);
      for (const [height, share, last] of tones) {
        if (toHz(tone) * height > 7000) continue;
        let phase = 0;
        for (let index = from; index < data.length; index += 1) {
          const time = (index - from) / rate;
          const slide = bend * (1 - smooth(time / SLIDE)) + sink * smooth(time / ring) + (side * APART) / 200;
          phase += (TAU * toHz(tone + slide) * height) / rate;
          data[index] += Math.sin(phase) * share * loud * smooth(time / (rise + late * height)) * Math.exp(-time / (last * ring)) * smooth((whole - index / rate) / damped) * 0.5;
        }
      }
    });
    return data;
  });
}

function synthesized(rate, key, { player, touch = 1, ring = 0.3, pan = 0, with: chord = [], bend = 0, sink = 0 }) {
  const { ratio, depth, wane, fade } = VOICES[player];
  const damped = 0.06 + ring * 0.2;
  const tones = [[key, 1], ...chord.map((tone) => [tone, 0.7])];
  return [-1, 1].map((side) => {
    const data = samples(rate, ring + damped);
    const loud = Math.cos(((pan * -side + 1) * Math.PI) / 4) * Math.SQRT2;
    for (const [tone, share] of tones) {
      let phase = 0;
      for (let index = 0; index < data.length; index += 1) {
        const time = index / rate;
        const slide = bend * (1 - smooth(time / SLIDE)) + sink * smooth(time / ring) + (side * APART) / 200;
        phase += (TAU * toHz(tone + slide)) / rate;
        const bright = depth * (0.5 + touch * 0.5) * Math.exp(-time / wane);
        data[index] += Math.sin(phase + bright * Math.sin(phase * ratio)) * share * loud * smooth(time / 0.006) * Math.exp((-fade * time) / (ring + damped)) * smooth((ring + damped - time) / damped) * 0.5;
      }
    }
    return data;
  });
}

// Its strings: many overtones that open and close again with the swell
const OVERTONES = 9;
function strings(rate, { rise, fall, keys }) {
  return [-1, 1].map((side) => {
    const data = samples(rate, rise + fall);
    keys.forEach((key, voice) => {
      for (const apart of [side * 6 + voice, side * -3 - voice]) {
        const step = (TAU * toHz(key + apart / 100)) / rate;
        for (let overtone = 1; overtone <= OVERTONES && toHz(key) * overtone < 4000; overtone += 1) {
          // Each value of a sine follows from the two before it, and a swell is a line between two looks at it.
          const again = 2 * Math.cos(step * overtone);
          let [before, now] = [Math.sin(voice - step * overtone), Math.sin(voice)];
          const swell = (index) => swelling(Math.min(index / rate, rise + fall), rise, fall) ** (1 + overtone * 0.35) / overtone;
          for (let from = 0, loud = swell(0); from < data.length; from += BLOCK) {
            const next = swell(from + BLOCK);
            const end = Math.min(data.length, from + BLOCK);
            for (let index = from; index < end; index += 1) {
              data[index] += now * (loud + ((next - loud) * (index - from)) / BLOCK);
              const then = again * now - before;
              before = now;
              now = then;
            }
            loud = next;
          }
        }
      }
    });
    return data;
  });
}

// ---------- Choir ----------
// The throat of a woman and a man as [Hz, level, width in Hz], once with the
// mouth nearly closed ("oo") and once open ("ah").
const THROATS = {
  high: { closed: [[340, 1, 70], [720, 0.28, 90], [2700, 0.012, 170], [3800, 0.01, 200]], open: [[800, 1, 110], [1160, 0.55, 120], [2850, 0.07, 180], [3900, 0.05, 220]] },
  low: { closed: [[340, 1, 60], [620, 0.22, 80], [2500, 0.01, 150], [3300, 0.006, 180]], open: [[640, 1, 100], [1060, 0.5, 110], [2600, 0.06, 170], [3200, 0.045, 200]] },
};
const SINGERS = 6;
const BLOCK = 48;

// Everyone sings slightly differently: a little off, a vibrato of one's own that
// begins only after a while, and not from the same moment on.
function singers(rate, length, keys, { rise, fall }, seed) {
  const sides = [new Float32Array(length), new Float32Array(length)];
  const next = dice(seed);
  const row = (singer) => singer / (SINGERS - 1);
  keys.forEach((key, voice) => {
    for (let singer = 0; singer < SINGERS; singer += 1) {
      const off = (row(singer) - 0.5) * 15 + (next() - 0.5) * 4;
      const sway = [4.7 + next() * 1.1, 9 + next() * 9, next() * TAU];
      const drift = [0.3 + next() * 0.5, next() * TAU];
      const late = next() * rise * 0.3 + (voice / keys.length) * rise * 0.25;
      const place = (row(singer) * 2 - 1) * (voice % 2 ? -1 : 1);
      let phase = next();
      let speed = 0;
      for (let from = 0; from < length; from += BLOCK) {
        const time = from / rate;
        const wobble = smooth((time - 0.35) / 0.9) * sway[1] * Math.sin(TAU * sway[0] * time + sway[2]) + 3 * Math.sin(TAU * drift[0] * time + drift[1]);
        // One finds the tone from just below.
        const scoop = -28 * Math.exp(-Math.max(0, time - late) / 0.07);
        const step = (toHz(key) * 2 ** ((off + wobble + scoop) / 1200)) / rate;
        const wide = place * (0.3 + 0.65 * smooth(time / (rise + fall * 0.45)));
        const loud = smooth((time - late) / (rise * 0.5)) / Math.sqrt(keys.length * SINGERS);
        const left = loud * Math.sqrt((1 - wide) / 2);
        const right = loud * Math.sqrt((1 + wide) / 2);
        if (!speed) speed = step;
        const change = (step - speed) / BLOCK;
        const end = Math.min(length, from + BLOCK);
        for (let index = from; index < end; index += 1) {
          speed += change;
          phase += speed;
          if (phase >= 1) phase -= 1;
          // A saw whose edge is rounded, so that it has no false tones
          let value = 2 * phase - 1;
          if (phase < speed) {
            const x = phase / speed;
            value -= x + x - x * x - 1;
          } else if (phase > 1 - speed) {
            const x = (phase - 1) / speed;
            value -= x * x + x + x + 1;
          }
          sides[0][index] += value * left;
          sides[1][index] += value * right;
        }
      }
    }
  });
  return sides;
}

// Resonances that move while they sound
function throat(source, rate, { closed, open }, mouth) {
  const out = new Float32Array(source.length);
  closed.forEach(([hz, level, width], index) => {
    const [openHz, openLevel, openWidth] = open[index];
    let [one, two] = [0, 0];
    let [g, k, a, loud] = [0, 0, 0, 0];
    for (let place = 0; place < source.length; place += 1) {
      if (place % BLOCK === 0) {
        const now = mouth(place / rate);
        const middle = hz * (openHz / hz) ** now;
        g = Math.tan((Math.PI * middle) / rate);
        k = (width + (openWidth - width) * now) / middle;
        a = 1 / (1 + g * (g + k));
        loud = level * (openLevel / level) ** now * k;
      }
      const high = source[place] - two;
      const band = a * (one + g * high);
      const low = two + g * band;
      one = 2 * band - one;
      two = 2 * low - two;
      out[place] += band * loud;
    }
  });
  return out;
}

// The choir says "fwaa": breath first, then a tone from nearly closed lips, and
// the mouth opens with the swell.
export function bloom(rate, { rise, fall, keys, from = 0, to = 1, end = 0.5 }, seed) {
  const length = Math.round(rate * (rise + fall));
  const mouth = (time) => (time < rise * 1.1 ? from + (to - from) * smooth((time - rise * 0.15) / (rise * 0.95)) : to + (end - to) * smooth((time - rise * 1.1) / (fall * 0.8)));
  const breath = (time) => 0.02 + 0.16 * Math.exp(-(((time - rise * 0.32) / (rise * 0.3)) ** 2));
  const next = dice(seed + 9);
  const parts = [["low", keys.filter((key) => key < 60)], ["high", keys.filter((key) => key >= 60)]].filter(([, sung]) => sung.length);
  const sides = [new Float32Array(length), new Float32Array(length)];
  for (const [who, sung] of parts) {
    const share = Math.sqrt(sung.length / keys.length);
    singers(rate, length, sung, { rise, fall }, seed + sung.length).forEach((voice, side) => {
      // Lips and cheeks take the edge off, and air goes through the same throat.
      filter(voice, rate, "low", 1500, 0.5);
      const pure = filter(voice.slice(), rate, "low", 620, 0.6);
      for (let index = 0; index < length; index += 1) voice[index] += (next() * 2 - 1) * breath(index / rate);
      const formed = throat(voice, rate, THROATS[who], mouth);
      for (let index = 0; index < length; index += 1) sides[side][index] += share * (formed[index] * 1.7 + pure[index] * 0.2);
    });
  }
  for (const data of sides) {
    filter(data, rate, "high", 120);
    for (let index = 0; index < length; index += 1) data[index] *= swelling(index / rate, rise, fall);
  }
  return sides;
}

// ---------- Space ----------
// Wide and clear: the depths stay out, a few short paths blur what comes in, and
// twelve long ones feed each other. Two of them move, so that nothing rings.
const BLUR = [0.0047, 0.0083, 0.0127, 0.0191];
const PATHS = [0.0411, 0.0473, 0.0531, 0.0587, 0.0647, 0.0713, 0.0767, 0.0829, 0.0893, 0.0971, 0.1033, 0.1097];

function space(rate, sent, seconds) {
  sent.forEach((data, side) => {
    filter(data, rate, "high", 260);
    for (const path of BLUR) {
      const line = new Float32Array(Math.round(rate * path * (1 + side * 0.07)));
      for (let index = 0, at = 0; index < data.length; index += 1) {
        const old = line[at];
        const fresh = data[index] - 0.6 * old;
        data[index] = old + 0.6 * fresh;
        line[at] = fresh;
        at = at + 1 === line.length ? 0 : at + 1;
      }
    }
  });
  const count = PATHS.length;
  const lines = PATHS.map((path) => new Float32Array(Math.round(path * rate) + 40));
  const lengths = PATHS.map((path) => Math.round(path * rate));
  const keep = PATHS.map((path) => 10 ** ((-3 * path) / seconds));
  const dull = new Float32Array(count);
  const heard = new Float32Array(count);
  const out = [new Float32Array(sent[0].length), new Float32Array(sent[0].length)];
  const before = Math.round(rate * 0.035);
  const soft = 1 - Math.exp((-TAU * 6500) / rate);
  for (let index = 0; index < sent[0].length; index += 1) {
    let sum = 0;
    for (let path = 0; path < count; path += 1) {
      const line = lines[path];
      const back = lengths[path] + (path < 4 ? 12 + 11 * Math.sin((TAU * (0.31 + path * 0.09) * index) / rate) : 0);
      const whole = Math.floor(back);
      const part = back - whole;
      const at = index - whole;
      const now = at > 0 ? line[at % line.length] * (1 - part) + line[(at - 1) % line.length] * part : 0;
      dull[path] += soft * (now - dull[path]);
      heard[path] = dull[path] * keep[path];
      sum += heard[path];
    }
    for (let path = 0; path < count; path += 1) {
      const fresh = index < before ? 0 : sent[path % 2][index - before] * 0.3;
      lines[path][index % lines[path].length] = fresh + heard[path] - (sum * 2) / count;
      out[path % 2][index] += heard[path] * (path % 4 < 2 ? 1 : -1);
    }
  }
  return out;
}

// ---------- The whole ----------
const add = (into, sides, gain, from) => sides.forEach((data, side) => {
  const end = Math.min(data.length, into[side].length - from);
  for (let index = 0; index < end; index += 1) into[side][from + index] += data[index] * gain;
});

// The loudest third of a second, without the depths small speakers leave out
export function loudness(sides, rate) {
  const window = Math.round(rate * 0.3);
  const heard = sides.map((data) => filter(data.slice(), rate, "high", 180));
  let [sum, most] = [0, 0];
  for (let index = 0; index < heard[0].length; index += 1) {
    for (const data of heard) sum += data[index] ** 2 - (index >= window ? data[index - window] ** 2 : 0);
    most = Math.max(most, sum);
  }
  return Math.sqrt(most / window / 2);
}

const LOUD = 0.13;
const PEAK = 0.72;
// How loud the choir is beside the notes
const CHOIR = 0.2;

export function makeSystemSound(name, rate, kit = "system") {
  const { kind, player, glass, length, loud, strokes, blooms = [], pads = [], echo, wide, bright = 5200, winds } = soundIn(kit, name);
  const whole = [samples(rate, length), samples(rate, length)];
  const sent = [samples(rate, length), samples(rate, length)];
  strokes.forEach(([at, key, gain, more], index) => {
    const who = more?.player ?? player;
    const sides = isFound(who) ? found(rate, key, { player: who, touch: gain, seed: index + 1, ...more }) : isVoice(who) ? (THINGS[who] ? sounded : synthesized)(rate, key, { player, touch: gain, ...more }) : stroke(rate, key, { player, glass, touch: gain, ...more });
    const from = Math.round(at * rate);
    add(whole, sides, gain * 0.5, from);
    add(sent, sides, gain * 0.5 * (more.far ?? 0.16), from);
  });
  blooms.forEach((shape, index) => {
    const sides = bloom(rate, shape, 500 + index * 90);
    // All choirs are equally loud to begin with, however many sing.
    const level = (shape.gain * CHOIR) / loudness(sides, rate);
    const from = Math.round(shape.at * rate);
    add(whole, sides, level * 0.8, from);
    add(sent, sides, level * 0.75, from);
  });
  for (const shape of pads) {
    const sides = strings(rate, shape);
    const level = (shape.gain * CHOIR) / loudness(sides, rate);
    const from = Math.round(shape.at * rate);
    add(whole, sides, level * 0.8, from);
    add(sent, sides, level * 0.4, from);
  }
  add(whole, space(rate, sent, echo), wide, 0);
  // Nothing sharp is left.
  for (const data of whole) filter(data, rate, "low", bright, 0.6);
  if (winds) whole.forEach((data) => windDown(data, rate, winds));
  // Fades into silence instead of stopping
  const out = Math.round(rate * (kind === "brief" ? length * 0.5 : Math.min(1.6, length * 0.35)));
  for (const data of whole) for (let index = 0; index < out; index += 1) data[data.length - 1 - index] *= smooth(index / out);
  const highest = Math.max(...whole.map((data) => data.reduce((most, value) => Math.max(most, Math.abs(value)), 0)));
  const gain = Math.min((LOUD * loud) / loudness(whole, rate), PEAK / highest);
  for (const data of whole) for (let index = 0; index < data.length; index += 1) data[index] *= gain;
  return whole;
}
