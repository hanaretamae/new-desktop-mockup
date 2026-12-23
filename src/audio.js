// Plays scores: lists of notes that are made on the spot, so there are no
// sound files. sounds.js has those of the system, burger-sound.js the game's.
//
// A note is { at, key, len, gain, voice, to, pan, space, wobble } with times in seconds, keys as
// MIDI numbers and `to` as the key it slides to. `space` scales how much of
// it goes into the room around it. The voice "noise" has filter
// frequencies in Hz in place of keys.

// Overtones [ratio, level, how much of the length it lasts, place from left to
// right]. Voices with a `hall` level sound into the wide one instead of the room.
export const VOICES = {
  // The system's: a bell with a clear stroke, a soft touch, and a choir. The
  // choir is a bright tone behind the resonances [Hz, level, Q] of a throat.
  bell: { type: "sine", parts: [[1, 1, 1], [2, 0.34, 0.6, 0.35], [2.76, 0.14, 0.22, -0.4], [5.4, 0.13, 0.07], [8.9, 0.08, 0.03]], attack: 0.002, hall: 0.75, echo: 0.3 },
  touch: { type: "sine", parts: [[1, 1, 1], [2, 0.42, 0.4], [4.1, 0.16, 0.12]], attack: 0.003, hall: 0.4, echo: 0.12 },
  // A tone that swells and drifts apart to both sides as it fades
  halo: { type: "triangle", parts: [[0.9955, 0.4, 1, -1], [1.0045, 0.4, 1, 1], [1, 0.45, 0.9], [2.003, 0.1, 0.8, 0.7], [1.997, 0.1, 0.8, -0.7]], attack: 0.38, hall: 1, echo: 0.25, float: true },
  choir: { type: "sawtooth", parts: [[0.994, 0.4, 1, -0.8], [1.006, 0.4, 1, 0.8], [1, 0.3, 1]], attack: 0.6, hall: 1, echo: 0, float: true, formants: [[480, 1, 4], [900, 0.6, 6], [2450, 0.16, 8]] },
  // For errors alone: a buzzer, rounded off
  buzz: { type: "square", parts: [[1, 0.6, 1], [1.013, 0.4, 1]], attack: 0.004, hall: 0.2, echo: 0, filter: { start: 4, peak: 8, end: 3, q: 0.8 } },
  breath: { attack: 0.4, hall: 0.8, echo: 0 },
  // A soft string, plucked with the fingertip
  string: { type: "triangle", parts: [[1, 1, 1], [2.001, 0.35, 0.6], [3.003, 0.16, 0.35], [4.006, 0.07, 0.2]], attack: 0.006, hall: 0.8, echo: 0.08, filter: { start: 3, peak: 7, end: 1.2, q: 0.5 } },
  // The game's: a cartoon band. `filter` opens to `peak` and closes to `end`,
  // in multiples of the note; `wobble` is [Hz, cents].
  glass: { type: "sine", parts: [[1, 1, 1], [2, 0.22, 0.55], [3.01, 0.09, 0.3], [5.4, 0.035, 0.12]], attack: 0.004, wet: 0.5 },
  brass: { type: "sawtooth", parts: [[0.996, 0.45, 1, -0.4], [1.004, 0.45, 1, 0.4], [1, 0.3, 1]], attack: 0.025, wet: 0.35, filter: { start: 1.2, peak: 7, end: 2.2, q: 1.2 }, wobble: [5.5, 14] },
  tuba: { type: "sawtooth", parts: [[1, 0.7, 1], [0.5, 0.3, 0.8]], attack: 0.018, wet: 0.12, filter: { start: 1.5, peak: 5, end: 1.4, q: 1.5 } },
  banjo: { type: "sawtooth", parts: [[1, 0.8, 1], [2.002, 0.3, 0.6]], attack: 0.002, wet: 0.15, filter: { start: 14, peak: 12, end: 1.5, q: 2 } },
  mallet: { type: "sine", parts: [[1, 1, 1], [3.93, 0.4, 0.3], [9.2, 0.14, 0.08]], attack: 0.002, wet: 0.3 },
  whistle: { type: "sine", parts: [[1, 1, 1], [2, 0.12, 1]], attack: 0.03, wet: 0.45, wobble: [7, 45] },
  drum: { type: "sine", parts: [[1, 1, 1], [1.5, 0.45, 0.6], [2.2, 0.2, 0.3]], attack: 0.003, wet: 0.35 },
  // Someone who takes it badly: a voice that says "waah"
  toon: { type: "sawtooth", parts: [[1, 0.8, 1], [1.01, 0.4, 1]], attack: 0.02, wet: 0.3, wobble: [9, 60], formants: [[820, 1.4, 4], [1350, 1.1, 6], [2900, 0.6, 7]] },
  noise: { attack: 0.006, wet: 0.2 },
};

export const keyToHz = (key) => 440 * 2 ** ((key - 69) / 12);
export const scoreLength = (score) => Math.max(0, ...score.map((note) => note.at + note.len));

let output = null;
let level = 1;
// Noise is the same for everyone.
// By sample rate: prepared effects have another one than the speakers.
const roomBuffers = new Map();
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
  space.buffer = hallBuffer(ctx);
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

// The way out of a context. Music has a limiter of its own, so that loud
// effects do not push it away. `plain` leaves the limiters out, for sounds
// that are only prepared.
export function createOutput(ctx, plain = false) {
  const volume = ctx.createGain();
  volume.connect(ctx.destination);
  const master = plain ? volume : createLimiter(ctx, volume);
  const music = plain ? volume : createLimiter(ctx, volume);
  const room = ctx.createConvolver();
  room.buffer = cached(roomBuffers, ctx, () => noiseBuffer(ctx, 1.8, true));
  const roomLevel = ctx.createGain();
  roomLevel.gain.value = 0.6;
  room.connect(roomLevel).connect(master);
  const hiss = cached(hisses, ctx, () => noiseBuffer(ctx, 1, false));
  // Only the system sounds use the hall, and they are not prepared.
  const hall = plain ? null : createHall(ctx, master);
  return { ctx, volume, master, music, room, hall, echo: plain ? null : createEcho(ctx, master, hall), noise: hiss };
}

// Browsers allow sound only after the first click or key, and what comes
// earlier stays silent rather than being caught up on.
function liveOutput() {
  if (!output) {
    const Context = window.AudioContext;
    if (!Context || window.navigator.userActivation?.hasBeenActive === false) return null;
    output = createOutput(new Context());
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

// The music's way in, which can be faded out as a whole.
function openBus() {
  const out = liveOutput();
  if (!out) return null;
  const dry = out.ctx.createGain();
  const wet = out.ctx.createGain();
  const hall = out.ctx.createGain();
  const echo = out.ctx.createGain();
  dry.connect(out.music);
  wet.connect(out.room);
  hall.connect(out.hall);
  echo.connect(out.echo);
  return {
    ...out,
    dry,
    wet,
    hall,
    echo,
    close(seconds = 0.35) {
      for (const { gain } of [dry, wet, hall, echo]) gain.setTargetAtTime(0, out.ctx.currentTime, seconds / 4);
      window.setTimeout(() => {
        for (const node of [dry, wet, hall, echo]) node.disconnect();
      }, seconds * 1000 + 100);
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
    const shape = ctx.createGain();
    let end = shape;
    if (note.pan) {
      end = ctx.createStereoPanner();
      end.pan.value = note.pan;
      shape.connect(end);
    }
    end.connect(dry);
    for (const [space, wet] of voice.hall ? [[target.hall, voice.hall], [target.echo, voice.echo]] : [[wetBus, voice.wet]]) {
      if (!wet) continue;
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

export async function prepareScores(entries) {
  for (const [name, score, amount] of entries) {
    if (prepared.has(name)) continue;
    prepared.set(name, null);
    const rate = 44100;
    const ctx = new OfflineAudioContext(2, Math.ceil((scoreLength(score) + 0.9) * rate), rate);
    scheduleScore(createOutput(ctx, true), score, 0, amount);
    prepared.set(name, await ctx.startRendering());
  }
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

// ---------- Music ----------

// Plays a piece from `from` seconds on. `part(index)` gives its parts, each
// { score, length }, or null after the last; they are handed over shortly
// before they are due. Returns null while the browser allows no sound.
export function playPiece(part, { from = 0, amount = 1 } = {}) {
  const bus = openBus();
  if (!bus) return null;
  const begin = bus.ctx.currentTime + 0.12;
  let due = begin - from;
  let index = 0;
  const feed = () => {
    const now = bus.ctx.currentTime;
    for (let next = part(index); next && due < now + 1.6; next = part(index)) {
      // Notes that should have begun already are left out.
      if (due + next.length > now) scheduleScore(bus, next.score.filter((note) => due + note.at > now), due, amount);
      due += next.length;
      index += 1;
    }
  };
  feed();
  const timer = window.setInterval(feed, 300);
  return {
    position: () => bus.ctx.currentTime - begin + from,
    stop() {
      window.clearInterval(timer);
      bus.close();
    },
  };
}

export function playScore(score, amount) {
  const out = liveOutput();
  if (out && level > 0) scheduleScore(out, score, out.ctx.currentTime + 0.03, amount);
}
