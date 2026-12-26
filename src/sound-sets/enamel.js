// The Sound Set Enamel: warm strings in a hall, answered by glass (docs/design/enamel/SOUNDS.md). cast-sound.js
// makes the sounds from it and sounds.js puts a set to use.
//
// It stands between two ages. From the older one come wood and strings: a piano, a harp and an orchestra
// that breathes below them. From the younger one come thin glass, which begins softly, and `air`, a tone that is
// drawn and not struck and hangs in the room after the rest. Every sound has something of both.
// The key is D, and its chords leave room: most have a second or a fourth in them. The terms are those of bevel.js
// and aurora.js.

const [D2, G2, A2, D3, E3, Fs3, G3, A3, B3, Cs4, D4, E4, Fs4, G4, A4, B4, Cs5, D5, E5, Fs5, A5] = [38, 43, 45, 50, 52, 54, 55, 57, 59, 61, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 81];

const BEAT = 0.36;
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);
const steady = (...strokes) => paced(BEAT, strokes);
const quick = (...strokes) => paced(BEAT / 2, strokes);

// A hall of wood with much air in it
export const ENAMEL_KINDS = {
  moment: { longest: 7, played: 4.6, bloom: false, beat: BEAT, echo: 2.8, wide: 1.3 },
  brief: { longest: 1.6, played: 0.9, bloom: false, beat: BEAT / 2, echo: 1.2, wide: 1.5 },
  call: { longest: 5.4, played: 4.4, bloom: false, beat: BEAT / 2, echo: 1.5, wide: 1.3 },
};

const sound = (kind, player, length, loud, strokes, { pads, blooms, glass = 0 } = {}) => ({ player, glass, kind, length, loud, strokes, ...(pads && { pads }), ...(blooms && { blooms }) });
const bed = (keys, gain, { at = 0, rise = 0.14, fall = 0.9 } = {}) => ({ at, rise, fall, keys, gain });
// Glass that answers a stroke of something else, at the same moment
const lit = (more = {}) => ({ player: "crystal", far: 0.6, ...more });
const air = (more = {}) => ({ player: "air", far: 0.9, ...more });

export const ENAMEL_SOUNDS = {
  // A window is opened in the morning. The theme goes up a fourth, leans back a step and then rises a fifth: once it
  // has the height, it settles, the orchestra opens to the whole chord of D, and one glass high above is left in the air.
  startup: sound("moment", "grand", 6.9, 1, steady(
    [0, Fs4, 0.62, { ring: 1.1, with: [D3, B3], pan: -0.2, far: 0.35 }],
    [2, B4, 0.7, { ring: 1.1, with: [Fs4], pan: -0.1, far: 0.35 }],
    [3, A4, 0.6, { ring: 1.1, with: [E4, Cs4], far: 0.35 }],
    [3, A3, 0.26, air({ ring: 1.9, with: [E4], pan: -0.4, travel: 0.3 })],
    [5, E5, 0.8, { ring: 1.4, with: [A4], pan: 0.15, far: 0.4 }],
    [5, E5, 0.3, lit({ ring: 1.4, pan: 0.4 })],
    [7, D5, 1, { ring: 2.4, with: [D3, A3, Fs4, A4], pan: 0.05, far: 0.45 }],
    [7, D4, 0.5, { player: "harp", ring: 2.2, with: [Fs4, A4, D5], strum: 0.045, pan: -0.25, far: 0.6 }],
    [7, Fs4, 0.3, air({ ring: 2.4, with: [A4, E5], pan: 0.3, travel: -0.3 })],
    [10, A5, 0.36, lit({ ring: 2.4, with: [E5], pan: 0.35, travel: -0.2, far: 1 })],
  ), {
    glass: 0.35,
    pads: [
      bed([G2, D3, B3, Fs4], 1.1, { rise: 0.5, fall: 1.3 }),
      bed([A2, E3, A3, Cs4], 1.3, { at: 0.9, rise: 0.5, fall: 1.5 }),
      bed([D2, A2, Fs3, A3, D4, E4], 2, { at: 1.9, rise: 0.8, fall: 4.1 }),
    ],
    blooms: [{ at: 1.9, rise: 1, fall: 3.8, keys: [A3, D4, Fs4, A4], gain: 0.5, from: 0.05, to: 0.55, end: 0.1 }],
  }),
  // The fifth of the theme alone: one is let in.
  signIn: sound("moment", "grand", 3.2, 0.84, steady([0, A4, 0.6, { ring: 1, with: [D4], pan: -0.15, far: 0.35 }], [1, E5, 0.8, { ring: 1.7, with: [A4, Fs4], pan: 0.15, far: 0.4 }], [1, E5, 0.3, lit({ ring: 1.7, with: [A5], pan: 0.35 })]), { glass: 0.35, pads: [bed([D3, A3, Fs4], 1.3, { rise: 0.4, fall: 2.4 })] }),
  // And the same way back
  signOut: sound("moment", "grand", 3.1, 0.78, steady([0, E5, 0.6, { ring: 1, with: [A4], pan: 0.15, far: 0.35 }], [1, A4, 0.7, { ring: 1.7, with: [D4, B3], pan: -0.15, far: 0.45 }]), { glass: 0.35, pads: [bed([G2, D3, B3], 1.2, { rise: 0.3, fall: 2.4 })] }),
  // The window is closed: the theme goes home by the steps it came.
  shutdown: sound("moment", "grand", 5.8, 0.9, steady(
    [0, E5, 0.75, { ring: 1, with: [A4, Cs4], pan: 0.2, far: 0.4 }],
    [0, E5, 0.26, lit({ ring: 1.3, pan: 0.4 })],
    [2, D5, 0.66, { ring: 1, with: [B4, G4], pan: 0.1, far: 0.4 }],
    [3, A4, 0.6, { ring: 1.2, with: [E4], far: 0.45 }],
    [6, D4, 0.7, { ring: 2, with: [D3, A3, Fs3], pan: -0.1, far: 0.55 }],
    [6, D3, 0.36, { player: "harp", ring: 2, with: [A3, D4], strum: 0.05, pan: -0.3, far: 0.7 }],
    [6, A4, 0.24, air({ ring: 1.8, with: [E4], pan: 0.3, travel: -0.4 })],
  ), {
    glass: 0.3,
    pads: [bed([A2, E3, Cs4], 1.2, { rise: 0.25, fall: 1.4 }), bed([G2, D3, B3, E4], 1.3, { at: 0.8, rise: 0.4, fall: 1.7 }), bed([D2, A2, Fs3, A3], 1.4, { at: 1.8, rise: 0.6, fall: 3.3 })],
    blooms: [{ at: 0.9, rise: 0.9, fall: 3.2, keys: [B3, D4, Fs4], gain: 0.3, from: 0.4, to: 0.2, end: 0 }],
  }),
  lock: sound("moment", "harp", 1.7, 0.62, steady([0, A3, 0.75, { ring: 0.7, with: [E4], far: 0.35 }], [0, E4, 0.2, lit({ ring: 0.7 })]), { pads: [bed([D3, A3], 0.5, { rise: 0.08, fall: 1 })] }),

  // Glass is the system.
  notify: sound("brief", "crystal", 1.5, 0.66, quick([0, D5, 0.75, { ring: 0.8, with: [A4, E5], far: 0.4 }], [0, D4, 0.4, { player: "harp", ring: 0.7, with: [A4] }]), { pads: [bed([D4, A4], 0.35, { rise: 0.18 })] }),
  alert: sound("brief", "crystal", 1.4, 0.8, quick([0, B4, 0.8, { ring: 0.24, with: [Fs4] }], [1, B4, 0.95, { ring: 0.65, with: [Fs4, Cs5] }], [1, B3, 0.5, { player: "harp", ring: 0.6, with: [Fs4] }]), { pads: [bed([B3, Fs4], 0.6, { at: 0.1 })] }),
  reminder: sound("brief", "crystal", 1.6, 0.72, quick([0, Fs5, 0.55, { ring: 0.3, with: [D5] }], [2, Fs5, 0.75, { ring: 0.7, with: [D5, A4] }]), { pads: [bed([D4, A4], 0.35, { at: 0.3 })] }),
  timer: sound("call", "crystal", 5, 0.88, quick(...[0, 8, 16].flatMap((from) => [0, 1, 3].map((at) => [from + at, Fs5, at === 3 ? 1 : 0.8, { ring: at === 3 ? 0.8 : 0.3, with: [A4, D5] }])))),
  done: sound("brief", "crystal", 1.6, 0.74, quick([0, Fs5, 0.7, { ring: 1, with: [D5, A5], far: 0.45 }], [0, D4, 0.6, { player: "harp", ring: 0.9, with: [A4, D5] }]), { pads: [bed([D3, A3, Fs4], 0.8, { rise: 0.22, fall: 1 })] }),
  volume: sound("brief", "crystal", 0.6, 0.42, quick([0, A4, 0.6, { ring: 0.22 }])),

  // The harp is what people write and what is asked.
  mail: sound("brief", "harp", 1.5, 0.7, quick([0, A3, 0.75, { ring: 0.8, with: [E4, A4, Cs5], strum: 0.028, far: 0.35 }], [0, E5, 0.22, lit({ ring: 0.9 })]), { pads: [bed([A3, E4], 0.4, { at: 0.05 })] }),
  message: sound("brief", "harp", 1.2, 0.66, quick([0, E5, 0.8, { ring: 0.5, with: [A4], far: 0.3 }], [0, E5, 0.25, lit({ ring: 0.5 })]), { pads: [bed([A4], 0.2, { fall: 0.7 })] }),
  question: sound("brief", "harp", 1.5, 0.74, quick([0, E4, 0.75, { ring: 0.85, with: [A4, D5], strum: 0.02, far: 0.35 }]), { pads: [bed([E3, A3, D4], 0.7, { rise: 0.3, fall: 1 })] }),
  screenshot: sound("brief", "harp", 0.8, 0.4, quick([0, A4, 0.6, { ring: 0.18, with: [E5] }]), { pads: [bed([A4], 0.2, { rise: 0.08, fall: 0.5 })] }),
  // A hand over the strings, downwards, and what was there sinks
  trash: sound("brief", "harp", 1.3, 0.64, quick([0, D4, 0.75, { ring: 0.4, with: [B3, G3, D3], strum: 0.035, sink: -3 }]), { pads: [bed([G3, D3], 0.4, { rise: 0.06, fall: 0.8 })] }),

  // The piano, low, is what needs care.
  warning: sound("brief", "grand", 1.4, 0.76, quick([0, E4, 0.75, { ring: 0.7, with: [B3, A3], far: 0.3 }]), { glass: 0.2, pads: [bed([E3, A3, B3], 0.6, { rise: 0.1, fall: 0.9 })] }),
  error: sound("brief", "grand", 1.4, 0.86, quick([0, G3, 0.9, { ring: 0.65, with: [D3, Cs4], far: 0.25 }]), { glass: 0.12, pads: [bed([G2, D3, Cs4], 0.8, { rise: 0.06, fall: 0.9 })] }),
  batteryLow: sound("brief", "grand", 1.4, 0.68, quick([0, D4, 0.65, { ring: 0.7, with: [G3], shine: [1, 0], far: 0.3 }]), { glass: 0.15, pads: [bed([G3, D4], 0.5)] }),
  batteryEmpty: sound("brief", "grand", 1.6, 0.78, quick([0, D4, 0.7, { ring: 0.26, with: [G3] }], [2, B3, 0.85, { ring: 0.6, with: [E3, G3] }]), { glass: 0.12, pads: [bed([E3, B3], 0.6, { at: 0.3, fall: 0.9 })] }),

  // Air is current and what is plugged in: it comes from the side and stays, or goes away.
  deviceIn: sound("brief", "air", 1.2, 0.62, quick([0, A4, 0.7, { ring: 0.6, with: [E4], bend: -2, pan: -0.5, travel: 0.2, far: 0.4 }], [0, A3, 0.55, { player: "harp", ring: 0.5, with: [E4], pan: -0.3 }]), { pads: [bed([A3, E4], 0.4, { rise: 0.24, fall: 0.7 })] }),
  deviceOut: sound("brief", "air", 1.2, 0.58, quick([0, A4, 0.65, { ring: 0.5, with: [E4], sink: -2, travel: -0.6, far: 0.5 }], [0, E4, 0.5, { player: "harp", ring: 0.35, with: [A3] }]), { pads: [bed([E3, A3], 0.3, { rise: 0.05, fall: 0.7 })] }),
  charging: sound("brief", "air", 1.6, 0.6, quick([0, D4, 0.6, { ring: 0.8, with: [A4, E5], far: 0.5 }]), { pads: [bed([D3, A3, Fs4], 1, { rise: 0.5, fall: 0.9 })] }),
};
