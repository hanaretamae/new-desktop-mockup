// The Sound Set Pebble: round things that are set down (docs/design/pebble/SOUNDS.md). cast-sound.js
// makes the sounds from it and sounds.js puts a set to use.
//
// Soft mallets, close and nearly without a room. As the shapes on the screen swing a little beyond
// their goal, a tone begins a little beside its height and settles (`bend`). The chords are F, B flat and
// C with fourths in them instead of thirds, so they are neither merry nor sad. The terms are those of bevel.js and aurora.js.

const [F2, Bb2, C3, F3, G3, Bb3, C4, D4, F4, G4, A4, Bb4, C5, D5, F5] = [41, 46, 48, 53, 55, 58, 60, 62, 65, 67, 69, 70, 72, 74, 77];

const BEAT = 0.2;
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);
const steady = (...strokes) => paced(BEAT, strokes);
const quick = (...strokes) => paced(BEAT / 2, strokes);

// A small room with soft walls
export const PEBBLE_KINDS = {
  moment: { longest: 4.4, played: 3, bloom: false, beat: BEAT, echo: 0.9, wide: 0.7 },
  brief: { longest: 1.3, played: 0.8, bloom: false, beat: BEAT / 2, echo: 0.45, wide: 0.7 },
  call: { longest: 4.6, played: 3.6, bloom: false, beat: BEAT / 2, echo: 0.6, wide: 0.7 },
};

const sound = (kind, player, length, loud, strokes, { pads, blooms } = {}) => ({ player, glass: 0, kind, length, loud, strokes, ...(pads && { pads }), ...(blooms && { blooms }) });
const bed = (keys, gain, { at = 0, rise = 0.1, fall = 0.7 } = {}) => ({ at, rise, fall, keys, gain });

export const PEBBLE_SOUNDS = {
  // Four pebbles of different size are set down, not in a row but as they come, and the last lies
  // beside the first. Below them the ground changes once.
  startup: sound("moment", "mallet", 4.4, 1, steady(
    [0, F3, 0.95, { ring: 1, with: [F2], pan: -0.2, bend: -0.5 }],
    [2, C5, 0.6, { ring: 0.9, with: [G4], pan: 0.35, bend: 0.4 }],
    [3, Bb3, 0.8, { ring: 1, pan: -0.35, bend: -0.4 }],
    [6, G4, 0.95, { ring: 2, with: [C4, F4], bend: -0.4, far: 0.3 }],
  ), {
    pads: [bed([F2, C3, G3], 1.2, { rise: 0.25, fall: 1.5 }), bed([Bb2, F3, C4, G4], 1.5, { at: 1.1, rise: 0.3, fall: 2.9 })],
    blooms: [{ at: 1.1, rise: 0.4, fall: 2.3, keys: [F3, C4, G4], gain: 0.5, from: 0.2, to: 0.5, end: 0.1 }],
  }),
  signIn: sound("moment", "mallet", 1.9, 0.84, steady([0, F4, 0.8, { ring: 0.7, with: [C4], pan: -0.2, bend: -0.4 }], [1, C5, 0.7, { ring: 0.9, with: [G4], pan: 0.2, bend: 0.3 }]), { pads: [bed([F3, C4, G4], 0.9, { rise: 0.2, fall: 1.5 })] }),
  signOut: sound("moment", "mallet", 1.8, 0.78, steady([0, G4, 0.75, { ring: 0.9, with: [D4, Bb3], bend: 0.3 }]), { pads: [bed([Bb2, F3, D4], 0.8, { rise: 0.1, fall: 1.5 })] }),
  // Taken up again, the largest last
  shutdown: sound("moment", "mallet", 3.6, 0.9, steady(
    [0, G4, 0.8, { ring: 0.8, with: [C4], pan: 0.2, bend: 0.3 }],
    [2, Bb3, 0.75, { ring: 0.9, pan: -0.3, bend: 0.3 }],
    [5, F3, 0.95, { ring: 1.6, with: [F2, C4], bend: 0.4, far: 0.2 }],
  ), {
    pads: [bed([Bb2, F3, C4], 1.2, { rise: 0.15, fall: 1.4 }), bed([F2, C3, F3], 1.1, { at: 0.9, rise: 0.3, fall: 2.3 })],
    blooms: [{ at: 0.8, rise: 0.3, fall: 1.7, keys: [F3, C4], gain: 0.35, from: 0.4, to: 0.2, end: 0 }],
  }),
  lock: sound("moment", "mallet", 0.9, 0.62, steady([0, C4, 0.7, { ring: 0.25, with: [F3], shine: [0.5, 0] }])),
  notify: sound("brief", "mallet", 0.9, 0.66, quick([0, C5, 0.8, { ring: 0.5, with: [G4], bend: -0.5 }]), { pads: [bed([C4, G4], 0.25, { fall: 0.5 })] }),
  alert: sound("brief", "mallet", 1, 0.8, quick([0, G4, 0.9, { ring: 0.2, with: [F4] }], [2, G4, 1, { ring: 0.5, with: [F4, C4] }]), { pads: [bed([F3, C4], 0.4)] }),
  mail: sound("brief", "mallet", 1.1, 0.7, quick([0, F4, 0.7, { ring: 0.4, with: [Bb4, C5], strum: 0.05 }]), { pads: [bed([Bb3, F4], 0.3, { at: 0.05 })] }),
  message: sound("brief", "drop", 0.8, 0.62, quick([0, C5, 0.8, { ring: 0.24 }], [0, G4, 0.6, { ring: 0.4, player: "mallet" }])),
  reminder: sound("brief", "mallet", 1.2, 0.74, quick([0, D5, 0.6, { ring: 0.2 }], [2, D5, 0.7, { ring: 0.2 }], [4, D5, 0.85, { ring: 0.5, with: [G4] }])),
  question: sound("brief", "keys", 1.1, 0.72, quick([0, C4, 0.7, { ring: 0.6, with: [F4, Bb4], bend: 0.6 }]), { pads: [bed([F3, Bb3], 0.4, { rise: 0.2 })] }),
  warning: sound("brief", "keys", 1.1, 0.74, quick([0, F3, 0.8, { ring: 0.18, with: [G3] }], [2, F3, 0.9, { ring: 0.4, with: [G3, C4] }]), { pads: [bed([F3], 0.4, { at: 0.2, fall: 0.6 })] }),
  error: sound("brief", "mallet", 1, 0.88, quick([0, F2, 1, { ring: 0.4, with: [G3, Bb2], bend: 0.8 }], [0, F2, 0.6, { ring: 0.2, player: "drum" }]), { pads: [bed([F2, Bb2], 0.6, { rise: 0.04, fall: 0.6 })] }),
  deviceIn: sound("brief", "mallet", 0.9, 0.62, quick([0, Bb3, 0.85, { ring: 0.3, with: [F4], bend: -1 }], [0, F3, 0.4, { ring: 0.12, player: "wood" }]), { pads: [bed([F3, Bb3], 0.35, { rise: 0.15, fall: 0.5 })] }),
  deviceOut: sound("brief", "mallet", 0.8, 0.58, quick([0, Bb3, 0.75, { ring: 0.26, with: [F3], bend: 1, shine: [1, 0] }])),
  charging: sound("brief", "keys", 1.2, 0.6, quick([0, F3, 0.5, { ring: 0.7, with: [C4, G4], strum: 0.07 }]), { pads: [bed([F3, C4, G4], 0.8, { rise: 0.35, fall: 0.7 })] }),
  batteryLow: sound("brief", "keys", 1, 0.68, quick([0, G3, 0.7, { ring: 0.5, with: [C3], shine: [1, 0], sink: -1 }]), { pads: [bed([C3, G3], 0.4)] }),
  batteryEmpty: sound("brief", "keys", 1.3, 0.78, quick([0, G3, 0.8, { ring: 0.16, with: [C3] }], [2, F3, 0.7, { ring: 0.16 }], [4, F3, 0.75, { ring: 0.4, with: [Bb2] }]), { pads: [bed([Bb2, F3], 0.5, { at: 0.3, fall: 0.7 })] }),
  volume: sound("brief", "mallet", 0.4, 0.42, quick([0, G4, 0.6, { ring: 0.12 }])),
  screenshot: sound("brief", "wood", 0.5, 0.4, quick([0, G4, 0.6, { ring: 0.1 }]), { pads: [bed([C5], 0.12, { rise: 0.05, fall: 0.3 })] }),
  trash: sound("brief", "drop", 0.9, 0.66, quick([0, F4, 0.8, { ring: 0.35, sink: -12 }], [2, F2, 0.6, { ring: 0.2, player: "drum" }])),
  done: sound("brief", "mallet", 1.2, 0.74, quick([0, F4, 0.8, { ring: 0.6, with: [C4, G4, A4] }], [1, F5, 0.35, { ring: 0.6, bend: -0.4 }]), { pads: [bed([F3, C4], 0.5, { rise: 0.15 })] }),
  timer: sound("call", "mallet", 4.2, 0.88, quick(...[0, 12, 24].flatMap((from) => [0, 2, 3, 5].map((at) => [from + at, at === 3 ? G4 : C5, at === 5 ? 1 : 0.85, { ring: at === 5 ? 0.5 : 0.2, with: [F4] }])))),
};
