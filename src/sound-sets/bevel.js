// The Sound Set Bevel: the sounds of the system as a drawer full of short recordings, the way
// the machines of the nineties had them (docs/design/bevel/SOUNDS.md). cast-sound.js makes the
// sounds from it and sounds.js puts a set to use.
//
// One sound is one thing to which something happens once, or twice in the same way. What tells
// them apart is the thing, never a tune. Only the start and the end are composed.
//
// The things are in found-sounds.js: `slab`, `bowl`, `bell`, `tin`, `gong` and `skin` are
// struck, `pluck` is a pair of strings, `bottle` is blown, `water` is a bubble, `tongue` a jaw harp and
// `honk` a horn with a reed. A stroke is [beat, key, gain, more] with `ring`, `pan`, `with` (struck
// together with it), `strum` (how far apart those are), `bend`, `sink`, `swell`, `far` and a
// `player` of its own. `pads` are the strings of a synthesizer: { at, rise, fall, keys, gain }, and
// `blooms` a choir with the same terms, whose mouths open `from` one width `to` another.
// `winds` stops the sound like a tape.

const [E1, D2, E2, G2, A2, Bb2, B2, C3, D3, E3, F3, Fs3, G3, A3, Bb3, B3, C4, D4, E4, Fs4, G4, A4, B4, D5, E5, Fs5] =
  [28, 38, 40, 43, 45, 46, 47, 48, 50, 52, 53, 54, 55, 57, 58, 59, 60, 62, 64, 66, 67, 69, 71, 74, 76, 78];

const BEAT = 0.26;
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);
const steady = (...strokes) => paced(BEAT, strokes);
const quick = (...strokes) => paced(BEAT / 2, strokes);

// Recorded close by: next to no room around it
export const BEVEL_KINDS = {
  moment: { longest: 15, played: 3.5, bloom: false, beat: BEAT, echo: 1.3, wide: 0.6, bright: 6800 },
  brief: { longest: 1.9, played: 1, bloom: false, beat: BEAT / 2, echo: 0.4, wide: 0.45, bright: 6000 },
  call: { longest: 5, played: 3.8, bloom: false, beat: BEAT / 2, echo: 0.5, wide: 0.5, bright: 6000 },
};

const sound = (kind, player, length, loud, strokes, more) => ({ player, kind, length, loud, strokes, ...more });

export const BEVEL_SOUNDS = {
  // The two long ones are small pieces with a story (docs/design/bevel/SOUNDS.md). Eight beats are a
  // bar, and three tones are their theme: A, E and where it goes from there.
  //
  // Before dawn, over one soft chord, a pipe calls high above it into a dark hall: A, E, and it sinks back to D. Nobody answers, and the
  // dark gets deeper (B flat, G minor). Then steps come nearer, a horn takes up the call (C), and this time it
  // goes up: to the F sharp that makes it D major. The doors are open, everything sounds at once.
  // The day looks far into the distance once (G) and is there.
  startup: sound("moment", "gong", 14.6, 1, steady(
    [0, D3, 0.32, { player: "pluck", ring: 1.6, with: [F3, A3], strum: 0.05, far: 0.6 }],
    [0, D2, 0.3, { ring: 3, swell: 0.5, far: 0.6 }],
    [2, A4, 1.1, { player: "bottle", ring: 0.75, pan: -0.15, far: 0.5 }],
    [4, E5, 1.05, { player: "bottle", ring: 1.2, pan: -0.15, far: 0.5 }],
    [8, D5, 1.15, { player: "bottle", ring: 1.8, pan: -0.15, sink: -0.12, far: 0.6 }],
    [16, D2, 0.22, { player: "skin", ring: 0.6, far: 0.5 }],
    [17, D2, 0.5, { ring: 2.2, swell: 1.8, far: 0.5 }],
    [18, D2, 0.28, { player: "skin", ring: 0.6, far: 0.5 }],
    [19, A3, 0.6, { player: "brass", ring: 0.55, with: [E3], pan: 0.2, far: 0.6 }],
    [20, D2, 0.34, { player: "skin", ring: 0.6, far: 0.5 }],
    [21, E4, 0.72, { player: "brass", ring: 0.8, with: [G3], pan: 0.2, far: 0.6 }],
    [22, D2, 0.42, { player: "skin", ring: 0.6, far: 0.5 }],
    [24, Fs4, 1, { player: "brass", ring: 2.2, with: [D4, A3], pan: 0.1, far: 0.6 }],
    [24, D2, 0.6, { ring: 5, far: 0.5 }],
    [24, D2, 0.65, { player: "skin", ring: 1.1, far: 0.5 }],
    [24, D3, 0.95, { player: "pluck", ring: 4, with: [A3, D4, Fs4, A4, E5], strum: 0.028, far: 0.45 }],
    [32, A4, 0.6, { player: "bottle", ring: 1.6, pan: -0.3, far: 1 }],
    [40, D3, 0.6, { player: "pluck", ring: 3.6, with: [A3, D4, E4, A4], strum: 0.06, far: 0.8 }],
    [41, Fs5, 0.13, { player: "bowl", ring: 3, pan: 0.35, far: 1 }],
  ), {
    echo: 2.6,
    pads: [
      { at: 0, rise: 0.5, fall: 3, keys: [D2, Bb2, D3, F3], gain: 0.7 },
      { at: 1.7, rise: 0.8, fall: 3.6, keys: [D2, G2, Bb2, D3, F3], gain: 0.7 },
      { at: 3, rise: 3, fall: 1.3, keys: [E2, G2, C3, G3, D4], gain: 1.15 },
      { at: 5.9, rise: 0.4, fall: 4.4, keys: [D2, A2, D3, Fs3, A3, E4], gain: 1.7 },
      { at: 7.8, rise: 1, fall: 3.2, keys: [G2, D3, Fs3, B3, E4], gain: 1.15 },
      { at: 9.6, rise: 1.1, fall: 4.6, keys: [D2, A2, D3, Fs3, A3], gain: 1.05 },
    ],
    blooms: [
      { at: 5.6, rise: 1, fall: 3.6, keys: [D3, A3, D4, Fs4], gain: 1.05, from: 0, to: 0.9, end: 0.3 },
      { at: 8, rise: 1.2, fall: 4.4, keys: [D3, B3, D4, Fs4], gain: 0.5, from: 0.2, to: 0.4, end: 0 },
    ],
  }),
  signIn: sound("moment", "pluck", 2.8, 0.84, steady([0, D3, 0.9, { ring: 1.9, with: [A3, E4, Fs4, B4], strum: 0.04, far: 0.25 }])),
  signOut: sound("moment", "pluck", 2.4, 0.78, steady([0, B4, 0.8, { ring: 1.2, with: [Fs4, E4, A3, D3], strum: 0.04, far: 0.25 }])),
  // Evening in the same hall. The theme goes home the other way round: F sharp, E, A, and the hand comes down
  // over the strings. A shadow passes (B flat, G minor): the pipe is alone again, as before dawn. But
  // it knows the way now. B flat sinks into A, the chord turns to major, very softly, and the last
  // lamp goes out.
  shutdown: sound("moment", "gong", 10.4, 0.88, steady(
    [0, Fs4, 0.8, { player: "pluck", ring: 2.8, with: [D4, A3, Fs3, D3], strum: 0.036, far: 0.5 }],
    [0, Fs4, 0.5, { player: "brass", ring: 0.95, with: [D4], pan: 0.2, far: 0.6 }],
    [4, E4, 0.46, { player: "brass", ring: 0.5, pan: 0.2, far: 0.6 }],
    [6, A3, 0.48, { player: "brass", ring: 1, pan: 0.2, far: 0.7 }],
    [10, D4, 0.62, { player: "bottle", ring: 1.5, pan: -0.25, far: 0.9 }],
    [17, Bb3, 0.46, { player: "bottle", ring: 1.5, pan: -0.25, far: 0.9 }],
    [24, A3, 0.75, { player: "bottle", ring: 1.8, pan: -0.25, far: 1 }],
    [24, D2, 0.24, { ring: 3.6, swell: 0.5, far: 0.7 }],
    [24, D3, 0.3, { player: "pluck", ring: 3, with: [A3, D4, Fs4], strum: 0.07, far: 0.8 }],
    [32, Fs5, 0.08, { player: "bowl", ring: 2, pan: 0.35, far: 1 }],
  ), {
    echo: 2.6,
    pads: [
      { at: 0, rise: 0.25, fall: 3.2, keys: [D2, A2, D3, Fs3, A3], gain: 1.2 },
      { at: 1.8, rise: 1, fall: 2.8, keys: [D2, Bb2, F3, A3], gain: 0.85 },
      { at: 3.7, rise: 1, fall: 2.7, keys: [D2, G2, Bb2, D3, F3], gain: 0.75 },
      { at: 5.7, rise: 0.9, fall: 4, keys: [D2, A2, D3, Fs3], gain: 0.7 },
    ],
    blooms: [{ at: 5.5, rise: 1.2, fall: 3.8, keys: [D3, A3, D4], gain: 0.34, from: 0.3, to: 0.3, end: 0 }],
  }),
  // The bolt of a heavy door, and the door that takes it
  lock: sound("moment", "slab", 0.9, 0.66, steady([0, A3, 0.6, { ring: 0.16 }], [1, D3, 1, { ring: 0.3 }], [1, D2, 0.7, { player: "skin", ring: 0.3 }])),
  notify: sound("brief", "bowl", 1.5, 0.66, quick([0, G4, 0.9, { ring: 1.1, far: 0.2 }])),
  alert: sound("brief", "slab", 0.8, 0.8, quick([0, A3, 1, { ring: 0.4, with: [B3 - 0.4] }], [0, G2, 0.6, { player: "skin", ring: 0.3 }])),
  // The flap of a letter box
  mail: sound("brief", "tin", 0.8, 0.66, quick([0, D4, 0.8, { ring: 0.4 }], [0, G3, 0.7, { player: "slab", ring: 0.2 }])),
  message: sound("brief", "water", 0.8, 0.66, quick([0, G4, 1, { ring: 0.45, drops: 3 }])),
  // The bell on a counter
  reminder: sound("brief", "bell", 1.7, 0.74, quick([0, B4, 0.8, { ring: 0.7 }], [2, B4, 1, { ring: 1.1 }])),
  question: sound("brief", "tongue", 1, 0.72, quick([0, G2, 1, { ring: 0.75 }])),
  warning: sound("brief", "honk", 0.9, 0.74, quick([0, A3, 0.9, { ring: 0.13, with: [C4] }], [2, A3, 1, { ring: 0.26, with: [C4] }])),
  // A sheet of tin falls on a big drum.
  error: sound("brief", "skin", 1.2, 0.84, quick([0, E2, 1, { ring: 0.7, with: [G2] }], [0, G3, 0.55, { player: "tin", ring: 0.6 }])),
  // A cork goes into a bottle, and out of it.
  deviceIn: sound("brief", "bottle", 0.7, 0.64, quick([0, G3, 0.8, { ring: 0.22, sink: 5 }], [1, D3, 0.9, { player: "slab", ring: 0.2 }])),
  deviceOut: sound("brief", "water", 0.7, 0.64, quick([0, D4, 1, { ring: 0.3, drops: 1, bend: -14 }], [0, A2, 0.5, { player: "slab", ring: 0.14 }])),
  // A bottle is filled: the less air is left in it, the higher it sounds. Then it runs empty.
  charging: sound("brief", "bottle", 1.5, 0.66, quick([0, D4, 0.8, { ring: 1, sink: 7 }], [0, D4, 0.3, { player: "water", ring: 0.8, drops: 5, sink: 5 }])),
  batteryLow: sound("brief", "bottle", 1.4, 0.7, quick([0, B4, 0.9, { ring: 0.9, sink: -7 }])),
  // A tape that stops
  batteryEmpty: sound("brief", "honk", 1.6, 0.76, quick([0, E3, 0.9, { ring: 1.5, with: [B3, E4] }]), { winds: { at: 0.15, to: 0.12 } }),
  volume: sound("brief", "slab", 0.35, 0.42, quick([0, A4, 0.6, { ring: 0.12 }])),
  // Quiet and low, not a camera
  screenshot: sound("brief", "skin", 0.6, 0.42, quick([0, B2, 0.7, { ring: 0.24 }])),
  // Into an empty can
  trash: sound("brief", "tin", 1, 0.68, quick([0, C4, 1, { ring: 0.6, sink: -0.6 }], [2, C4, 0.45, { ring: 0.4, sink: -0.6 }])),
  done: sound("brief", "gong", 1.8, 0.7, quick([0, D4, 0.8, { ring: 1.3, far: 0.25 }])),
  // The clapper of an alarm clock between two bells that are nearly alike
  timer: sound("call", "bell", 4.4, 0.9, quick(...[0, 10, 20].flatMap((from) => [0, 1, 2, 3, 4, 5].map((stroke) => [from + stroke, B4, stroke % 2 ? 0.75 : 0.95, { ring: stroke === 5 ? 0.9 : 0.4, with: [B4 + 0.35], pan: stroke % 2 ? 0.3 : -0.3 }])))),
};
