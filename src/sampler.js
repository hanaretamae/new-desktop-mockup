// Plays the computed instruments (instruments.js). They are made when a piece
// needs them and kept for as long as it is the last one played.
import { INSTRUMENTS, madeKey } from "./instruments.js";

const SOON = 16;
const HELPERS = 3;
const sounds = new Map();
const nameOf = (voice, key) => `${voice} ${key}`;
// What is still to be computed, the most urgent first; every worker does one at a time.
let waiting = [];
let workers = null;

// The sounds a piece needs, [voice, key] of each once. Those that are heard
// within the first seconds from `from` on come first; `soon` is their number.
export function soundsOf(part, from = 0) {
  const found = new Map();
  const near = new Set();
  let begin = 0;
  for (let index = 0, next = part(0); next; next = part((index += 1))) {
    for (const { voice, key, at, len, made: computed } of next.score) {
      if (!computed) continue;
      const made = madeKey(voice, key);
      const name = nameOf(voice, made);
      found.set(name, [voice, made]);
      if (begin + at < from + SOON && begin + at + len > from) near.add(name);
    }
    begin += next.length;
  }
  const order = [...near, ...[...found.keys()].filter((name) => !near.has(name))];
  return { wanted: order.map((name) => found.get(name)), soon: near.size };
}

// Ready when the first `soon` of them are; the others follow in time.
export function prepareSounds(ctx, { wanted, soon = wanted.length }) {
  const names = new Set(wanted.map(([voice, key]) => nameOf(voice, key)));
  for (const [name, sound] of sounds) if (!names.has(name)) {
    sound.done(); // nobody waits for it any longer
    sounds.delete(name);
  }
  const made = wanted.map(([voice, key]) => {
    const name = nameOf(voice, key);
    if (!sounds.has(name)) {
      const sound = { voice, key, buffer: null, asked: false };
      sound.ready = new Promise((done, fail) => Object.assign(sound, { done, fail }));
      sounds.set(name, sound);
    }
    return sounds.get(name);
  });
  // Another piece or another place in it: what was asked for before can wait or is dropped.
  waiting = made.filter(({ asked }) => !asked);
  workers ||= Array.from({ length: HELPERS }, () => ({ worker: new Worker(new URL("./instrument-worker.js", import.meta.url), { type: "module" }), busy: false }));
  for (const helper of workers) if (!helper.busy) askNext(helper, ctx);
  return Promise.all(made.slice(0, soon).map(({ ready }) => ready));
}

// Ready when those a score needs are, as far as they were asked for
export const madeFor = (score) => Promise.all(score.filter(({ made }) => made).map(({ voice, key }) => sounds.get(nameOf(voice, madeKey(voice, key)))?.ready));

function askNext(helper, ctx) {
  const sound = waiting.shift();
  helper.busy = Boolean(sound);
  if (!sound) return;
  sound.asked = true;
  helper.worker.onmessage = ({ data }) => {
    sound.buffer = ctx.createBuffer(data.channels.length, data.channels[0].length, data.rate);
    data.channels.forEach((channel, index) => sound.buffer.copyToChannel(channel, index));
    sound.done();
    askNext(helper, ctx);
  };
  helper.worker.onerror = (error) => {
    sound.fail(error);
    askNext(helper, ctx);
  };
  helper.worker.postMessage({ name: sound.voice, key: sound.key, rate: 44100 });
}

export function playMade({ ctx, dry, master, hall, echo }, note, from, amount) {
  const instrument = INSTRUMENTS[note.voice];
  const made = madeKey(note.voice, note.key);
  const buffer = sounds.get(nameOf(note.voice, made))?.buffer;
  if (!buffer) return;
  const { loop, fixed, touch, attack = 0, release = 0 } = instrument;
  const peak = note.gain * (note.trim ?? 1) * amount;
  const end = from + note.len;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = 2 ** ((note.key - made) / 12);
  if (note.slide) {
    source.playbackRate.setValueAtTime(source.playbackRate.value * 2 ** (note.slide / 12), from);
    source.playbackRate.exponentialRampToValueAtTime(2 ** ((note.key - made) / 12), from + Math.min(0.075, note.len * 0.4));
  }
  if (loop) [source.loop, source.loopStart, source.loopEnd] = [true, ...loop];
  const gain = ctx.createGain();
  let out = source;
  // What is touched lightly is not only softer but darker.
  if (touch && note.gain < touch) {
    const felt = ctx.createBiquadFilter();
    felt.type = "lowpass";
    felt.Q.value = 0.4;
    felt.frequency.value = 900 + 13000 * (note.gain / touch) ** 1.4;
    out = source.connect(felt);
  }
  out.connect(gain);
  if (loop) {
    // A held note grows a little and gives way again.
    const risen = from + Math.min(attack, note.len * 0.6);
    gain.gain.setValueAtTime(0, from);
    gain.gain.linearRampToValueAtTime(peak * 0.88, risen);
    gain.gain.linearRampToValueAtTime(peak, risen + (end - risen) * 0.45);
    gain.gain.linearRampToValueAtTime(peak * 0.84, end);
  } else gain.gain.setValueAtTime(peak, from);
  let last = from + buffer.duration / 2 ** ((note.key - made) / 12);
  if (loop || (!fixed && end + release * 1.4 < last)) {
    if (!loop) gain.gain.setValueAtTime(peak, end);
    gain.gain.setTargetAtTime(0, end, release / 4);
    last = end + release * 1.6;
  }
  let place = gain;
  if (note.pan) {
    place = ctx.createStereoPanner();
    place.pan.value = note.pan;
    gain.connect(place);
  }
  place.connect(dry || master);
  for (const [space, part] of [[hall, instrument.hall], [echo, instrument.echo]]) {
    if (!part || !space) continue;
    const send = ctx.createGain();
    send.gain.value = part * (note.space ?? 1);
    place.connect(send).connect(space);
  }
  source.start(from);
  source.stop(last);
}
