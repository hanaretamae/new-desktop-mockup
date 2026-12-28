// Plays scores: lists of notes that are made on the spot, so there are no
// sound files. burger-sound.js has those of the
// game; the sounds of the system are made in cast-sound.js.
//
// A note is { at, key, len, gain, voice, to, pan, space, wobble } with times in seconds, keys as
// MIDI numbers and `to` as the key it slides to. With `made` its voice is one of instruments.js. `space` scales how much of
// it goes into the room around it. The voice "noise" has filter
// frequencies in Hz in place of keys.

import { madeFor, playMade, prepareSounds, soundsOf } from "./sampler.js";
import { soundKit } from "./sounds.js";
import { keyToHz } from "./synthesis.js";

// Overtones [ratio, level, how much of the length it lasts, place from left to
// right]. Voices with a `hall` level sound into the wide one instead of the room.
export const VOICES = {
  // The orchestra of the soundtrack. `hold` keeps a note at this part of its
  // loudness until it ends, as a bow or breath does.
  piano: { type: "triangle", parts: [[1, 1, 1], [2.001, 0.42, 0.65], [4.01, 0.14, 0.3], [7.03, 0.05, 0.08]], attack: 0.003, hall: 0.4, echo: 0.02 },
  epiano: { type: "sine", parts: [[1, 1, 1], [2, 0.2, 0.6], [14, 0.05, 0.07]], attack: 0.004, hall: 0.4, echo: 0.2 },
  koto: { type: "sawtooth", parts: [[1, 0.8, 1], [2.003, 0.25, 0.5]], attack: 0.002, hall: 0.6, echo: 0.06, filter: { start: 12, peak: 9, end: 1.2, q: 0.8 } },
  upright: { type: "triangle", parts: [[1, 1, 1], [2, 0.35, 0.4], [3.01, 0.12, 0.15]], attack: 0.008, hall: 0.08, echo: 0 },
  strings: { type: "sawtooth", parts: [[0.996, 0.5, 1, -0.5], [1.004, 0.5, 1, 0.5]], attack: 0.3, hold: 0.85, hall: 0.8, echo: 0, filter: { start: 2, peak: 3.5, end: 2.5, q: 0.3 } },
  spiccato: { type: "sawtooth", parts: [[0.997, 0.5, 1, -0.3], [1.003, 0.5, 1, 0.3]], attack: 0.008, hall: 0.45, echo: 0, filter: { start: 5, peak: 6, end: 2, q: 0.4 } },
  violin: { type: "sawtooth", parts: [[1, 0.6, 1], [1.003, 0.4, 1]], attack: 0.09, hold: 0.85, hall: 0.8, echo: 0.05, filter: { start: 2, peak: 5, end: 3.5, q: 0.4 }, wobble: [5.6, 13] },
  cello: { type: "sawtooth", parts: [[1, 0.6, 1], [0.997, 0.4, 1]], attack: 0.12, hold: 0.85, hall: 0.7, echo: 0, filter: { start: 2, peak: 6, end: 4, q: 0.4 }, wobble: [5.1, 11] },
  horn: { type: "sawtooth", parts: [[0.998, 0.5, 1], [1.002, 0.5, 1]], attack: 0.05, hold: 0.8, hall: 0.8, echo: 0, filter: { start: 1.2, peak: 4, end: 2.2, q: 0.6 } },
  muted: { type: "sawtooth", parts: [[1, 0.8, 1]], attack: 0.03, hold: 0.7, hall: 0.35, echo: 0.04, filter: { start: 2, peak: 6, end: 3, q: 2.2 }, wobble: [5.4, 12] },
  flute: { type: "sine", parts: [[1, 1, 1], [2, 0.24, 1], [3, 0.07, 0.9]], attack: 0.07, hold: 0.8, hall: 0.7, echo: 0.12, wobble: [4.8, 16] },
  organ: { type: "sine", parts: [[1, 1, 1], [2, 0.55, 1], [3, 0.25, 1], [4, 0.2, 1]], attack: 0.05, hold: 1, hall: 0.9, echo: 0 },
  lead: { type: "sawtooth", parts: [[0.997, 0.5, 1], [1.003, 0.5, 1]], attack: 0.012, hold: 0.75, hall: 0.35, echo: 0.3, filter: { start: 3, peak: 7, end: 3.5, q: 1 }, wobble: [5.5, 10] },
  pulse: { type: "square", parts: [[1, 1, 1]], attack: 0.003, hall: 0.25, echo: 0.25, filter: { start: 5, peak: 4, end: 1.2, q: 1.5 } },
  growl: { type: "sawtooth", parts: [[1, 0.7, 1], [0.5, 0.45, 1]], attack: 0.005, hall: 0.03, echo: 0, filter: { start: 7, peak: 5, end: 1.3, q: 2 } },
  kick: { type: "sine", parts: [[1, 1, 1]], attack: 0.002, hall: 0.12, echo: 0 },
  air: { attack: 1.2, hold: 0.9, hall: 0.3, echo: 0 },
  // Voices of "Small Wonders", chosen for each piece.
  // Copper Meadow: a wooden harp, a mellow copper horn and a clover pad.
  meadowHarp: { type: "triangle", parts: [[1, 1, 1], [2.01, 0.28, 0.55], [3.04, 0.12, 0.3], [4.1, 0.05, 0.15]], attack: 0.004, hold: 0.35, hall: 0.55, echo: 0.12, filter: { start: 2.5, peak: 5, end: 1.3, q: 0.5 } },
  copperHorn: { type: "sawtooth", parts: [[0.995, 0.45, 1, -0.25], [1, 0.3, 1], [1.005, 0.45, 1, 0.25]], attack: 0.06, hold: 0.82, hall: 0.75, echo: 0.05, filter: { start: 1.4, peak: 4, end: 2.2, q: 0.6 }, wobble: [5.2, 10] },
  cloverPad: { type: "triangle", parts: [[0.994, 0.35, 1, -0.6], [1.006, 0.35, 1, 0.6], [1, 0.3, 1], [2, 0.08, 0.8]], attack: 0.55, hold: 0.85, hall: 0.9, echo: 0.15, filter: { start: 1.8, peak: 3, end: 2.2, q: 0.4 } },
  // Juniper Caravan: an oud, a breathy ney and a darbuka.
  oud: { type: "sawtooth", parts: [[1, 0.8, 1], [2.004, 0.22, 0.4], [3.01, 0.08, 0.2]], attack: 0.003, hold: 0.25, hall: 0.35, echo: 0.08, filter: { start: 7, peak: 9, end: 1.2, q: 1.2 } },
  ney: { type: "sine", parts: [[1, 1, 1], [2, 0.22, 1], [3, 0.08, 0.9]], attack: 0.05, hold: 0.85, hall: 0.75, echo: 0.18, wobble: [4.6, 20] },
  darbuka: { type: "sine", parts: [[1, 1, 1], [1.51, 0.5, 0.6], [2.42, 0.22, 0.3]], attack: 0.002, hold: 0.35, hall: 0.3, echo: 0.04 },
  // Velvet Aquarium: round bass, glassy bubbles, sea keys and a slow pad.
  velvetBass: { type: "sine", parts: [[1, 1, 1], [0.5, 0.35, 0.9], [2, 0.22, 0.6], [3, 0.08, 0.4]], attack: 0.012, hold: 0.75, hall: 0.08, echo: 0 },
  bubble: { type: "sine", parts: [[1, 1, 1], [2.4, 0.3, 0.5], [4.1, 0.12, 0.2], [6.2, 0.05, 0.1]], attack: 0.008, hold: 0.4, hall: 0.5, echo: 0.28 },
  seaKeys: { type: "sine", parts: [[1, 1, 1], [2, 0.3, 0.7], [4.02, 0.09, 0.3], [7, 0.03, 0.15]], attack: 0.006, hold: 0.5, hall: 0.45, echo: 0.2 },
  aquaPad: { type: "triangle", parts: [[0.993, 0.35, 1, -0.7], [1.007, 0.35, 1, 0.7], [1, 0.3, 1], [2, 0.08, 0.85]], attack: 0.7, hold: 0.85, hall: 1, echo: 0.2, filter: { start: 1.6, peak: 2.8, end: 2, q: 0.35 } },
  // Tin Fox Trot: honky-tonk piano, toy trumpet and a bouncy tin bass.
  tinPiano: { type: "triangle", parts: [[0.997, 1, 1, -0.35], [1.003, 1, 1, 0.35], [2.01, 0.3, 0.55], [4.02, 0.1, 0.25]], attack: 0.003, hold: 0.3, hall: 0.35, echo: 0.08, filter: { start: 2.5, peak: 5, end: 1.3, q: 0.5 } },
  toyTrumpet: { type: "square", parts: [[0.994, 0.4, 1, -0.2], [1.006, 0.4, 1, 0.2], [2, 0.15, 0.8]], attack: 0.02, hold: 0.72, hall: 0.4, echo: 0.08, filter: { start: 2.5, peak: 6.5, end: 2.8, q: 2.2 }, wobble: [6.2, 16] },
  tinBass: { type: "triangle", parts: [[1, 1, 1], [0.5, 0.4, 0.9], [2, 0.25, 0.5]], attack: 0.008, hold: 0.55, hall: 0.08, echo: 0 },
  // Ironwood Lullaby: bowed ironwood, hollow flute, hearth pad and ash chimes.
  ironwood: { type: "triangle", parts: [[1, 1, 1], [2.01, 0.35, 0.6], [3.02, 0.16, 0.3], [5.1, 0.06, 0.15]], attack: 0.02, hold: 0.55, hall: 0.55, echo: 0.12, filter: { start: 1.8, peak: 4, end: 1.1, q: 0.6 } },
  hollowFlute: { type: "sine", parts: [[1, 1, 1], [2, 0.18, 0.9], [3, 0.06, 0.8]], attack: 0.09, hold: 0.82, hall: 0.85, echo: 0.2, wobble: [4.4, 24] },
  hearthPad: { type: "sawtooth", parts: [[0.996, 0.35, 1, -0.5], [1.004, 0.35, 1, 0.5], [1, 0.25, 1], [0.5, 0.15, 0.9]], attack: 0.8, hold: 0.88, hall: 0.95, echo: 0.1, filter: { start: 1.4, peak: 2.4, end: 1.7, q: 0.35 } },
  emberChime: { type: "sine", parts: [[1, 1, 1], [2.76, 0.2, 0.35], [5.4, 0.08, 0.12]], attack: 0.004, hold: 0.4, hall: 0.7, echo: 0.3 },
  // Sundial Festival: bright brass, sun chimes, festival drum and squeezebox.
  sunBrass: { type: "sawtooth", parts: [[0.995, 0.4, 1, -0.45], [1, 0.28, 1], [1.005, 0.4, 1, 0.45], [2, 0.1, 0.7]], attack: 0.025, hold: 0.8, hall: 0.65, echo: 0.06, filter: { start: 1.3, peak: 5.5, end: 2.2, q: 0.7 }, wobble: [5.4, 9] },
  sunChime: { type: "triangle", parts: [[1, 1, 1], [2.01, 0.35, 0.6], [3.03, 0.16, 0.35], [4.2, 0.07, 0.2]], attack: 0.002, hold: 0.45, hall: 0.65, echo: 0.22 },
  sunDrum: { type: "sine", parts: [[1, 1, 1], [0.5, 0.45, 0.9], [1.51, 0.3, 0.4], [2.4, 0.12, 0.25]], attack: 0.002, hold: 0.3, hall: 0.22, echo: 0.04 },
  sunReed: { type: "sawtooth", parts: [[0.997, 0.45, 1, -0.2], [1.003, 0.45, 1, 0.2], [2, 0.12, 0.8]], attack: 0.04, hold: 0.8, hall: 0.5, echo: 0.06, filter: { start: 1.8, peak: 4, end: 2.2, q: 0.8 }, wobble: [5.2, 8] },
  // Kimi K3.1 Pro's Six Worlds: a hand-picked instrument family for each
  // piece. No melodic instrument is shared between different worlds.
  skyHorn: { type: "sawtooth", parts: [[0.996, 0.34, 1, -0.45], [1.004, 0.34, 1, 0.45], [1, 0.32, 1], [2, 0.08, 0.7]], attack: 0.06, hold: 0.86, hall: 0.9, echo: 0.04, filter: { start: 1.2, peak: 4.2, end: 2.2, q: 0.45 }, wobble: [4.5, 4] },
  skyStrings: { type: "triangle", parts: [[0.995, 0.28, 1, -0.7], [1.005, 0.28, 1, 0.7], [1, 0.34, 1], [2.001, 0.1, 0.75]], attack: 0.35, hold: 0.8, hall: 1, echo: 0.08 },
  skyFlute: { type: "sine", parts: [[1, 1, 1], [2, 0.18, 0.9], [3.01, 0.05, 0.65]], attack: 0.1, hold: 0.85, hall: 0.8, echo: 0.1, wobble: [4.6, 10] },
  skyDrum: { type: "sine", parts: [[1, 1, 1], [0.5, 0.3, 0.8], [1.51, 0.16, 0.35]], attack: 0.003, hall: 0.8, echo: 0.02 },
  alibiBass: { type: "triangle", parts: [[1, 1, 1], [0.5, 0.24, 0.75], [2.003, 0.2, 0.35]], attack: 0.006, hall: 0.06, echo: 0, filter: { start: 3, peak: 5, end: 1.2, q: 0.55 } },
  alibiKeys: { type: "sine", parts: [[1, 1, 1], [2.002, 0.25, 0.55], [3.98, 0.09, 0.22], [14, 0.035, 0.06]], attack: 0.004, hall: 0.3, echo: 0.22 },
  alibiLead: { type: "sawtooth", parts: [[1, 0.75, 1], [1.003, 0.2, 1]], attack: 0.06, hold: 0.78, hall: 0.4, echo: 0.08, filter: { start: 1.8, peak: 4.5, end: 2.1, q: 2 }, wobble: [5.2, 12], formants: [[900, 0.7, 3], [1600, 0.35, 5]] },
  alibiDrum: { type: "sine", parts: [[1, 1, 1], [1.6, 0.18, 0.4]], attack: 0.002, hall: 0.12, echo: 0 },
  orreryBox: { type: "sine", parts: [[1, 1, 1], [2.76, 0.3, 0.5], [5.4, 0.15, 0.22], [8.9, 0.06, 0.1]], attack: 0.001, hall: 0.6, echo: 0.12 },
  orreryPluck: { type: "triangle", parts: [[1, 1, 1], [2.004, 0.3, 0.42], [3.02, 0.1, 0.2]], attack: 0.003, hall: 0.25, echo: 0.04, filter: { start: 5, peak: 7, end: 1.2, q: 0.5 } },
  orreryChime: { type: "sine", parts: [[1, 1, 1], [2, 0.28, 0.7], [3.93, 0.2, 0.35], [9.2, 0.06, 0.1]], attack: 0.002, hall: 0.8, echo: 0.35 },
  ashStrings: { type: "sawtooth", parts: [[0.996, 0.4, 1, -0.4], [1.004, 0.4, 1, 0.4], [0.5, 0.28, 0.85]], attack: 0.01, hold: 0.9, hall: 0.5, echo: 0, filter: { start: 3, peak: 8, end: 2.2, q: 0.7 } },
  ashBrass: { type: "sawtooth", parts: [[0.994, 0.3, 1, -0.5], [1.006, 0.3, 1, 0.5], [1, 0.4, 1], [0.5, 0.2, 0.8]], attack: 0.04, hold: 0.85, hall: 0.75, echo: 0, filter: { start: 1.5, peak: 5.5, end: 2.2, q: 0.55 } },
  ashChoir: { type: "sawtooth", parts: [[0.994, 0.35, 1, -0.7], [1.006, 0.35, 1, 0.7], [1, 0.25, 1]], attack: 0.5, hold: 0.8, hall: 1, echo: 0, formants: [[360, 1, 4], [700, 0.65, 5], [1800, 0.18, 7]] },
  ashDrum: { type: "sine", parts: [[1, 1, 1], [0.5, 0.4, 0.85], [1.49, 0.2, 0.4], [2.03, 0.09, 0.2]], attack: 0.002, hall: 0.6, echo: 0.03 },
  boatsPiano: { type: "triangle", parts: [[1, 1, 1], [2.001, 0.3, 0.55], [3.99, 0.1, 0.2], [6.02, 0.035, 0.08]], attack: 0.007, hall: 0.5, echo: 0.06, filter: { start: 2.2, peak: 3.8, end: 1.3, q: 0.25 } },
  boatsPad: { type: "triangle", parts: [[0.995, 0.3, 1, -0.75], [1.005, 0.3, 1, 0.75], [1, 0.3, 1], [2, 0.05, 0.75]], attack: 0.7, hold: 0.7, hall: 1, echo: 0.25 },
  boatsBell: { type: "sine", parts: [[1, 1, 1], [2.01, 0.2, 0.55], [4.2, 0.08, 0.18]], attack: 0.003, hall: 0.9, echo: 0.2 },
  auroraBass: { type: "square", parts: [[1, 0.5, 1], [0.5, 0.5, 1], [2, 0.12, 0.4]], attack: 0.003, hold: 0.85, hall: 0.05, echo: 0, filter: { start: 2, peak: 7, end: 1.4, q: 1.1 } },
  auroraLead: { type: "sawtooth", parts: [[0.993, 0.27, 1, -0.7], [0.998, 0.24, 1, -0.25], [1.002, 0.24, 1, 0.25], [1.007, 0.27, 1, 0.7]], attack: 0.015, hold: 0.82, hall: 0.25, echo: 0.35, filter: { start: 3, peak: 8.5, end: 3, q: 0.65 }, wobble: [5.5, 5] },
  auroraPad: { type: "sawtooth", parts: [[0.995, 0.26, 1, -0.7], [1.005, 0.26, 1, 0.7], [1, 0.2, 1]], attack: 0.25, hold: 0.65, hall: 0.6, echo: 0.3, filter: { start: 1.3, peak: 3.2, end: 1.6, q: 0.3 } },
  auroraKick: { type: "sine", parts: [[1, 1, 1], [0.5, 0.22, 0.6]], attack: 0.001, hall: 0.08, echo: 0 },
  // The game's: a cartoon band. `filter` opens to `peak` and closes to `end`,
  // in multiples of the note; `wobble` is [Hz, cents].
  glass: { type: "sine", parts: [[1, 1, 1], [2, 0.22, 0.55], [3.01, 0.09, 0.3], [5.4, 0.035, 0.12]], attack: 0.004, wet: 0.5 },
  brass: { type: "sawtooth", parts: [[0.996, 0.45, 1, -0.4], [1.004, 0.45, 1, 0.4], [1, 0.3, 1]], attack: 0.025, wet: 0.35, filter: { start: 1.2, peak: 7, end: 2.2, q: 1.2 }, wobble: [5.5, 14] },
  tuba: { type: "sawtooth", parts: [[1, 0.7, 1], [0.5, 0.3, 0.8]], attack: 0.018, wet: 0.12, filter: { start: 1.5, peak: 5, end: 1.4, q: 1.5 } },
  banjo: { type: "sawtooth", parts: [[1, 0.8, 1], [2.002, 0.3, 0.6]], attack: 0.002, wet: 0.15, filter: { start: 14, peak: 12, end: 1.5, q: 2 } },
  mallet: { type: "sine", parts: [[1, 1, 1], [3.93, 0.4, 0.3], [9.2, 0.14, 0.08]], attack: 0.002, wet: 0.3 },
  whistle: { type: "sine", parts: [[1, 1, 1], [2, 0.12, 1]], attack: 0.03, wet: 0.45, wobble: [7, 45] },
  drum: { type: "sine", parts: [[1, 1, 1], [1.5, 0.45, 0.6], [2.2, 0.2, 0.3]], attack: 0.003, wet: 0.35 },
  // Laos. A khaen (free reeds in bamboo pipes), a phin (a lute with metal strings), a lanat (wooden
  // bars), a khong (a gong with a boss) and sing (two small cymbals)
  khaen: { type: "sawtooth", parts: [[0.998, 0.42, 1, -0.2], [1.002, 0.42, 1, 0.2], [2.001, 0.3, 1], [3, 0.12, 0.95]], attack: 0.02, hold: 0.9, hall: 0.4, echo: 0, filter: { start: 3, peak: 6.5, end: 4.5, q: 0.6 } },
  phin: { type: "sawtooth", parts: [[1, 0.7, 1], [2.003, 0.35, 0.65], [3.008, 0.16, 0.4]], attack: 0.002, wet: 0.2, filter: { start: 11, peak: 9, end: 2, q: 0.9 } },
  lanat: { type: "sine", parts: [[1, 1, 1], [2.71, 0.32, 0.32], [5.15, 0.16, 0.12]], attack: 0.002, wet: 0.25 },
  khong: { type: "sine", parts: [[1, 1, 1], [1.004, 0.4, 0.9], [2.02, 0.45, 0.6], [2.93, 0.22, 0.4], [4.1, 0.1, 0.2]], attack: 0.006, hall: 0.6, echo: 0 },
  sing: { type: "sine", parts: [[1, 1, 1], [1.007, 0.7, 0.9], [2.62, 0.5, 0.5], [4.3, 0.2, 0.3]], attack: 0.001, wet: 0.35 },
  // Someone who takes it badly: a voice that says "waah"
  toon: { type: "sawtooth", parts: [[1, 0.8, 1], [1.01, 0.4, 1]], attack: 0.02, wet: 0.3, wobble: [9, 60], formants: [[820, 1.4, 4], [1350, 1.1, 6], [2900, 0.6, 7]] },
  noise: { attack: 0.006, wet: 0.2 },
  // Air that rises slowly
  breath: { attack: 0.4, hall: 0.8, echo: 0 },
};

export const scoreLength = (score) => Math.max(0, ...score.map((note) => note.at + note.len));

let output = null;
let level = 1;
// Noise is the same for everyone.
// By sample rate: prepared effects have another one than the speakers.
const roomBuffers = new Map();
const hallBuffers = new Map();
const hisses = new Map();
function cached(buffers, { sampleRate }, make) {
  if (!buffers.has(sampleRate)) buffers.set(sampleRate, make());
  return buffers.get(sampleRate);
}

function noiseBuffer(ctx, seconds, fade) {
  const buffer = ctx.createBuffer(fade ? 2 : 1, Math.round(ctx.sampleRate * seconds), ctx.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * (fade ? (1 - index / data.length) ** 3.2 : 1);
  }
  return buffer;
}

// A wide, bright hall. It opens up a moment after the sound, so the sound
// itself stays clear, and grows darker as it fades.
function hallBuffer(ctx) {
  const { sampleRate } = ctx;
  const buffer = ctx.createBuffer(2, Math.round(sampleRate * 4), sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let smooth = 0;
    for (let index = 0; index < data.length; index += 1) {
      const time = index / sampleRate;
      smooth += (0.12 + 0.6 * Math.exp(-time * 1.4)) * (Math.random() * 2 - 1 - smooth);
      data[index] = smooth * (1 - Math.exp(-time / 0.14)) * Math.exp(-time * 1.45) * (1 - time / 4);
    }
  }
  return buffer;
}

function createHall(ctx, master) {
  const input = ctx.createGain();
  const before = ctx.createDelay(0.1);
  before.delayTime.value = 0.035;
  const space = ctx.createConvolver();
  space.buffer = cached(hallBuffers, ctx, () => hallBuffer(ctx));
  const air = ctx.createBiquadFilter();
  air.type = "highpass";
  air.frequency.value = 260;
  const amount = ctx.createGain();
  amount.gain.value = 1.5;
  input.connect(before).connect(space).connect(air).connect(amount).connect(master);
  return input;
}

// Repeats that wander from side to side into the hall
function createEcho(ctx, master, hall) {
  const input = ctx.createGain();
  const [left, right] = [-0.85, 0.85].map((side) => {
    const delay = ctx.createDelay(1);
    delay.delayTime.value = side < 0 ? 0.17 : 0.23;
    const pan = ctx.createStereoPanner();
    pan.pan.value = side;
    delay.connect(pan).connect(master);
    pan.connect(hall);
    return delay;
  });
  const across = ctx.createGain();
  across.gain.value = 0.55;
  const back = ctx.createGain();
  back.gain.value = 0.5;
  input.connect(left).connect(across).connect(right).connect(back).connect(left);
  return input;
}

// Keeps many sounds at once from distorting, gently enough that none of them
// is heard to duck another.
function createLimiter(ctx, end) {
  const input = ctx.createGain();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.knee.value = 18;
  limiter.ratio.value = 5;
  limiter.attack.value = 0.004;
  limiter.release.value = 0.28;
  input.connect(limiter).connect(end);
  return input;
}

// What makes sounds linger: a small room, a hall and an echo
function createSpaces(ctx, master, plain = false) {
  const room = ctx.createConvolver();
  room.buffer = cached(roomBuffers, ctx, () => noiseBuffer(ctx, 1.8, true));
  const roomLevel = ctx.createGain();
  roomLevel.gain.value = 0.6;
  room.connect(roomLevel).connect(master);
  // Prepared sounds do not use the hall.
  const hall = plain ? null : createHall(ctx, master);
  return { room, hall, echo: plain ? null : createEcho(ctx, master, hall) };
}

// The way out of a context. Music has a limiter of its own, so that loud
// effects do not push it away. `plain` leaves the limiters out, for sounds
// that are only prepared.
export function createOutput(ctx, plain = false) {
  const volume = ctx.createGain();
  volume.connect(ctx.destination);
  const master = plain ? volume : createLimiter(ctx, volume);
  const music = plain ? volume : createLimiter(ctx, volume);
  const hiss = cached(hisses, ctx, () => noiseBuffer(ctx, 1, false));
  return { ctx, volume, master, music, ...createSpaces(ctx, master, plain), noise: hiss };
}

// Browsers allow sound only after the first click or key, and what comes
// earlier stays silent rather than being caught up on.
function liveOutput() {
  if (!output) {
    const Context = window.AudioContext;
    if (!Context || window.navigator.userActivation?.hasBeenActive === false) return null;
    // A little more time for each step than the shortest there is, so that a busy moment is not heard
    output = createOutput(new Context({ latencyHint: "balanced" }));
    output.volume.gain.value = level;
  }
  if (output.ctx.state === "suspended") output.ctx.resume().catch(() => {});
  return output;
}

// 0 to 100, as the volume slider has it.
export function setAudioVolume(volume) {
  level = (volume / 100) ** 1.6 * 0.9;
  output?.volume.gain.setTargetAtTime(level, output.ctx.currentTime, 0.02);
}

// The music's way in, which can be faded out as a whole. With `own` spaces it
// can also be cut off at once, without anything lingering in them.
function openBus(own) {
  const out = liveOutput();
  if (!out) return null;
  const lingering = own ? out.ctx.createGain() : null;
  lingering?.connect(out.master);
  const spaces = own ? createSpaces(out.ctx, lingering) : out;
  const dry = out.ctx.createGain();
  const wet = out.ctx.createGain();
  const hall = out.ctx.createGain();
  const echo = out.ctx.createGain();
  dry.connect(out.music);
  wet.connect(spaces.room);
  hall.connect(spaces.hall);
  echo.connect(spaces.echo);
  return {
    ...out,
    // How loud all of it is, with what lingers
    level(value) {
      for (const node of [dry, lingering]) node?.gain.setTargetAtTime(value, out.ctx.currentTime, 0.02);
    },
    dry,
    wet,
    hall,
    echo,
    close(seconds = 0.35) {
      for (const { gain } of [dry, wet, hall, echo]) gain.setTargetAtTime(0, out.ctx.currentTime, seconds / 4);
      window.setTimeout(() => {
        for (const node of [dry, wet, hall, echo]) node.disconnect();
      }, seconds * 1000 + 100);
      if (own) window.setTimeout(() => lingering.disconnect(), 6000);
    },
    // Within a few milliseconds, as a step would click
    cut() {
      for (const { gain } of [dry, lingering]) gain.setTargetAtTime(0, out.ctx.currentTime, 0.003);
      window.setTimeout(() => {
        for (const node of [dry, wet, hall, echo, lingering]) node.disconnect();
      }, 100);
    },
  };
}

export function scheduleScore(target, score, start, amount = 1) {
  const { ctx, noise } = target;
  const dry = target.dry || target.master;
  const wetBus = target.wet || target.room;
  for (const note of score) {
    const voice = VOICES[note.voice];
    const from = start + note.at;
    if (note.made) {
      playMade(target, note, from, amount);
      continue;
    }
    const shape = ctx.createGain();
    let end = shape;
    if (note.pan) {
      end = ctx.createStereoPanner();
      end.pan.value = note.pan;
      shape.connect(end);
    }
    end.connect(dry);
    // An output without the wide hall has its room in place of it.
    for (const [space, wet] of voice.hall ? [[target.hall || wetBus, voice.hall], [target.echo, voice.echo]] : [[wetBus, voice.wet]]) {
      if (!wet || !space) continue;
      const send = ctx.createGain();
      send.gain.value = wet * (note.space ?? 1);
      end.connect(send).connect(space);
    }
    let throat = shape;
    if (voice.formants) {
      throat = ctx.createGain();
      for (const [hz, loud, q] of voice.formants) {
        const formant = ctx.createBiquadFilter();
        formant.type = "bandpass";
        formant.frequency.value = hz;
        formant.Q.value = q;
        const part = ctx.createGain();
        part.gain.value = loud;
        throat.connect(formant).connect(part).connect(shape);
      }
    }
    const envelope = (gain, peak, len) => {
      gain.setValueAtTime(0.0001, from);
      gain.linearRampToValueAtTime(peak, from + Math.min(voice.attack, len / 2));
      // Floating ones hang in the air before they go.
      if (voice.float) gain.exponentialRampToValueAtTime(peak * 0.16, from + len * 0.72);
      if (voice.hold) gain.linearRampToValueAtTime(peak * voice.hold, from + len * 0.85);
      gain.exponentialRampToValueAtTime(0.0001, from + len);
    };
    if (!voice.parts) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = note.q ?? 0.8;
      filter.frequency.setValueAtTime(note.key, from);
      filter.frequency.exponentialRampToValueAtTime(note.to ?? note.key, from + note.len);
      envelope(shape.gain, note.gain * amount, note.len);
      source.connect(filter).connect(shape);
      source.start(from);
      source.stop(from + note.len);
      continue;
    }
    for (const [ratio, overtone, lasting, side = 0] of voice.parts) {
      const len = note.len * lasting;
      const tone = ctx.createOscillator();
      tone.type = voice.type;
      tone.frequency.setValueAtTime(keyToHz(note.key) * ratio, from);
      if (note.to) tone.frequency.exponentialRampToValueAtTime(keyToHz(note.to) * ratio, from + len);
      const wobble = note.wobble || voice.wobble;
      if (wobble) {
        const sway = ctx.createOscillator();
        sway.frequency.value = wobble[0];
        const depth = ctx.createGain();
        depth.gain.value = wobble[1];
        sway.connect(depth).connect(tone.detune);
        sway.start(from);
        sway.stop(from + len);
      }
      let source = tone;
      if (voice.filter) {
        const { start: low, peak, end: last, q } = voice.filter;
        const hz = (times) => Math.min(14000, keyToHz(Math.max(note.key, note.to || 0)) * times);
        source = ctx.createBiquadFilter();
        source.type = "lowpass";
        // Moved once every 3 ms: for every single sample it costs more than all the rest.
        source.frequency.automationRate = "k-rate";
        source.Q.value = q;
        source.frequency.setValueAtTime(hz(low), from);
        source.frequency.exponentialRampToValueAtTime(hz(peak), from + Math.min(0.07, len * 0.3));
        source.frequency.exponentialRampToValueAtTime(hz(last), from + len);
        tone.connect(source);
      }
      const part = ctx.createGain();
      envelope(part.gain, note.gain * overtone * amount, len);
      if (side) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = side;
        if (voice.float) {
          pan.pan.setValueAtTime(side * 0.15, from);
          pan.pan.linearRampToValueAtTime(side, from + len * 0.6);
        }
        source.connect(part).connect(pan).connect(throat);
      } else source.connect(part).connect(throat);
      tone.start(from);
      tone.stop(from + len);
    }
  }
}

// ---------- Prepared sounds ----------
// A sound that is needed often and with others is rendered once and then only
// played back, which costs next to nothing.
const prepared = new Map();
const RATE = 44100;

// Work that is done one after the other: several at once would take the time that the sound
// itself needs.
export function inTurn() {
  let last = Promise.resolve();
  return (job) => {
    const mine = last.then(job);
    last = mine.catch(() => {});
    return mine;
  };
}
const effectsTurn = inTurn();
const musicTurn = inTurn();

export function prepareScores(entries) {
  return Promise.all(entries.filter(([name]) => !prepared.has(name)).map(([name, score, amount]) => {
    prepared.set(name, null);
    return effectsTurn(async () => {
      const ctx = new OfflineAudioContext(2, Math.ceil((scoreLength(score) + 0.9) * RATE), RATE);
      scheduleScore(createOutput(ctx, true), score, 0, amount);
      prepared.set(name, await ctx.startRendering());
    });
  }));
}

// Parts of the music of a game, rendered ahead: what is heard directly in two channels and in
// one more each what goes into the room, the hall and the echo, so that these stay the live ones.
const SENDS = ["wet", "hall", "echo"];
const KEPT = 38; // as many parts as the longest tune has before it repeats, and some more
const parts = new Map(); // by their notes: { sound, buffer }

function renderPart(score, amount, wanted) {
  const name = JSON.stringify([amount, score]);
  const known = parts.get(name);
  if (known) {
    parts.delete(name);
    parts.set(name, known);
    return known;
  }
  const part = { name, buffer: null };
  parts.set(name, part);
  part.sound = madeFor(score).then(() => musicTurn(async () => {
    // The piece has ended before its turn came.
    if (!wanted()) return parts.delete(name);
    const channels = 2 + SENDS.length;
    const ctx = new OfflineAudioContext(channels, Math.ceil((Math.max(0.1, scoreLength(score)) + (score.some(({ made }) => made) ? 0.25 : 0)) * RATE), RATE);
    Object.assign(ctx.destination, { channelInterpretation: "discrete" });
    const merger = ctx.createChannelMerger(channels);
    merger.connect(ctx.destination);
    const dry = new GainNode(ctx, { channelCount: 2, channelCountMode: "explicit" });
    const sides = ctx.createChannelSplitter(2);
    dry.connect(sides);
    sides.connect(merger, 0, 0);
    sides.connect(merger, 1, 1);
    const sends = Object.fromEntries(SENDS.map((send, index) => {
      const into = new GainNode(ctx, { channelCount: 1, channelCountMode: "explicit" });
      into.connect(merger, 0, 2 + index);
      return [send, into];
    }));
    scheduleScore({ ctx, dry, ...sends, noise: cached(hisses, ctx, () => noiseBuffer(ctx, 1, false)) }, score, 0, amount);
    part.buffer = await ctx.startRendering();
    for (const old of parts.keys()) {
      if (parts.size <= KEPT) break;
      if (parts.get(old).buffer) parts.delete(old);
    }
    return part;
  }));
  return part;
}

function playPart(bus, buffer, at) {
  const { ctx } = bus;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const split = ctx.createChannelSplitter(buffer.numberOfChannels);
  const front = ctx.createChannelMerger(2);
  source.connect(split);
  split.connect(front, 0, 0);
  split.connect(front, 1, 1);
  front.connect(bus.dry);
  SENDS.forEach((send, index) => split.connect(bus[send], 2 + index));
  source.start(Math.max(at, ctx.currentTime), Math.max(0, ctx.currentTime - at));
}

// Plays one of them, at a slightly different speed each time.
export function playPrepared(name, spread = 0) {
  const buffer = prepared.get(name);
  if (!buffer) return false;
  const out = liveOutput();
  if (!out || level <= 0) return true;
  const source = out.ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = 1 + (Math.random() * 2 - 1) * spread;
  source.connect(out.master);
  source.start();
  return true;
}

// ---------- Sounds of the system ----------
// They are computed once, away from the page (cast-sound.js), and then kept. One helper gets all
// of them ready, another makes what is to be heard now, so that nothing waits in line.
const system = new Map(); // by their names among the instruments: { sound, ready }
const makers = {};
let kit = soundKit(); // of the Sound Set in use
let turn = 0; // which sound was asked for last to try it out

export function useSoundSet(id) {
  kit = soundKit(id);
}

function make(voice, who) {
  const maker = (makers[who] ||= new Worker(new URL("./instrument-worker.js", import.meta.url), { type: "module" }));
  return new Promise((done) => {
    const heard = ({ data }) => {
      if (data.name !== voice) return;
      maker.removeEventListener("message", heard);
      system.get(voice).ready = true;
      done(data);
    };
    maker.addEventListener("message", heard);
    maker.postMessage({ name: voice, key: 60, rate: 44100 });
  });
}

// `set` is another Sound Set than that in use, to hear it.
export function prepareSystemSounds(names, set) {
  for (const voice of names.map((name) => `${set ? soundKit(set) : kit}.${name}`)) {
    if (system.has(voice)) continue;
    system.set(voice, { ready: false });
    system.get(voice).sound = make(voice, "ahead");
  }
}

// What would come much too late is left out, unless somebody asked for it to try it out
// (`waits`): that is heard however long it takes, but not after another one was asked for.
// The sound of a stage (`over`) sends away the one of the stage before, however long that is.
const LATE_MS = 1500;
let lasting = null;
export async function playSystemSound(name, set, { waits = false, over = false } = {}) {
  const voice = `${set ? soundKit(set) : kit}.${name}`;
  if (!system.get(voice)?.ready) {
    const before = system.get(voice);
    if (!before?.now) {
      const entry = { ready: false, now: true };
      system.set(voice, entry);
      entry.sound = make(voice, "now");
    }
  }
  const asked = performance.now();
  const mine = waits ? (turn += 1) : 0;
  if (waits) liveOutput(); // while the browser still knows that a button was pressed
  const { channels, rate } = await system.get(voice).sound;
  const inTime = waits ? mine === turn : performance.now() - asked < LATE_MS;
  const out = inTime && level > 0 ? liveOutput() : null;
  if (!out) return;
  const buffer = out.ctx.createBuffer(channels.length, channels[0].length, rate);
  channels.forEach((channel, side) => buffer.copyToChannel(channel, side));
  const source = out.ctx.createBufferSource();
  source.buffer = buffer;
  if (over && lasting) {
    lasting.fade.gain.setTargetAtTime(0, out.ctx.currentTime, 0.3);
    lasting.source.stop(out.ctx.currentTime + 2);
  }
  const fade = out.ctx.createGain();
  source.connect(fade).connect(out.master);
  source.start();
  if (over) lasting = { source, fade, end: performance.now() + buffer.duration * 1000 };
}

// How many milliseconds the sound of the last stage goes on
export const stageSoundRests = () => Math.max(0, (lasting?.end ?? 0) - performance.now());

// ---------- Music ----------

// A piece in slices of equal length: a note belongs to the one it begins in and may reach beyond it.
// Every note that is handed over costs time until it has ended, also before it begins, so a long
// piece must not be handed over as a whole.
const SLICE = 2;
export function inSlices(part, seconds = SLICE) {
  const scores = [];
  const slices = new Map(); // the same object each time
  let index = 0;
  let begin = 0; // of the part that is read next
  let ended = false;
  return (wanted) => {
    while (!ended && begin <= (wanted + 1) * seconds + 0.5) {
      const next = part(index);
      if (!next) {
        ended = true;
        break;
      }
      for (const note of next.score) {
        const at = begin + note.at;
        const place = Math.max(0, Math.floor(at / seconds));
        (scores[place] ||= []).push({ ...note, at: at - place * seconds });
      }
      begin += next.length;
      index += 1;
    }
    const from = wanted * seconds;
    if (ended && from >= begin) return null;
    if (!slices.has(wanted)) slices.set(wanted, { score: scores[wanted] ?? [], length: ended ? Math.min(seconds, begin - from) : seconds });
    return slices.get(wanted);
  };
}

// Plays a piece from `from` seconds on. `part(index)` gives its parts, each
// { score, length }, or null after the last; they are handed over shortly
// before they are due. A piece with `made` instruments begins when these are
// ready. One with `own` spaces is music to listen to: it is rendered in slices before they are due and
// begins when the first is ready; its `volume` can be changed while it plays, and it is cut off when it is
// stopped, unless it may `ring` out. With `ahead` the parts are rendered before they are due, and only what is
// not ready in time is made live, as is the first part, since such a piece begins at once: its
// `made` instruments join in with the first part they are ready for. `made` may be the part that
// names all of the instruments, for a piece that never ends. Returns null while
// the browser allows no sound.
export function playPiece(part, { from = 0, amount = 1, volume = 1, made = false, own = false, ahead = own } = {}) {
  const bus = openBus(own);
  if (!bus) return null;
  const instruments = made && soundsOf(made === true ? part : made, from);
  if (own) {
    part = inSlices(part);
    bus.level(volume);
  }
  let begin = null;
  let due = 0;
  let index = 0;
  let timer = null;
  let stopped = false;
  const wanted = () => !stopped;
  const feed = () => {
    const now = bus.ctx.currentTime;
    if (ahead) return feedAhead(now);
    for (let next = part(index); next && due < now + 1.6; next = part(index)) {
      // Notes that should have begun already are left out.
      if (due + next.length > now) scheduleScore(bus, next.score.filter((note) => due + note.at > now), due, amount);
      due += next.length;
      index += 1;
    }
  };
  const feedAhead = (now) => {
    for (let next = part(index); next && due < now + 1.6; next = part(index)) {
      if (due + next.length > now) {
        const { name, buffer } = renderPart(next.score, amount, wanted);
        // The first part of a movie, or one that takes too long
        if (buffer) {
          playPart(bus, buffer, due);
          if (own) parts.delete(name); // a tune of the game comes round again, this does not
        }
        else if (due < now + 0.45) scheduleScore(bus, next.score.filter((note) => due + note.at > now), due, amount);
        else break;
      }
      due += next.length;
      index += 1;
    }
    for (let later = index, to = due; to < now + 6 && part(later); later += 1) {
      renderPart(part(later).score, amount, wanted);
      to += part(later).length;
    }
  };
  const start = () => {
    if (stopped) return;
    begin = bus.ctx.currentTime + 0.12;
    due = begin - from;
    feed();
    timer = window.setInterval(feed, 300);
  };
  const people = instruments && prepareSounds(bus.ctx, instruments);
  if (own) {
    const first = part(Math.floor(from / SLICE));
    Promise.resolve(people).then(() => !stopped && first && renderPart(first.score, amount, wanted).sound).then(start);
  } else if (people && !ahead) people.then(start);
  else start();
  return {
    position: () => (begin === null ? from : bus.ctx.currentTime - begin + from),
    volume: (value) => bus.level(value),
    stop({ ring = false } = {}) {
      stopped = true;
      window.clearInterval(timer);
      if (own && !ring) bus.cut();
      else bus.close();
    },
  };
}

export function playScore(score, amount) {
  const out = liveOutput();
  if (out && level > 0) scheduleScore(out, score, out.ctx.currentTime + 0.03, amount);
}
