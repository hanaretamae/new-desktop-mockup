// The Sound Set Enamel: a glossy surface under a lamp (docs/design/enamel/SOUNDS.md). cast-sound.js
// makes the sounds from it and sounds.js puts a set to use.
//
// A struck thing with a hard, clear tone stands before horns that swell and give way to one another,
// as the folds of a curtain do. The harmony stays on one low tone while the chord above it changes:
// E below everything, with A and with B on it, open and bright. The terms are those of bevel.js and aurora.js.

const [E2, A2, B2, E3, Fs3, Gs3, A3, B3, Cs4, Ds4, E4, Fs4, Gs4, A4, B4, Cs5, E5, Fs5] = [40, 45, 47, 52, 54, 56, 57, 59, 61, 63, 64, 66, 68, 69, 71, 73, 76, 78];

const BEAT = 0.32;
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);
const steady = (...strokes) => paced(BEAT, strokes);
const quick = (...strokes) => paced(BEAT / 2, strokes);

// A hall with a polished floor
export const ENAMEL_KINDS = {
  moment: { longest: 6.6, played: 4.6, bloom: false, beat: BEAT, echo: 2.6, wide: 1.2 },
  brief: { longest: 1.5, played: 0.9, bloom: false, beat: BEAT / 2, echo: 1, wide: 1.4 },
  call: { longest: 5.4, played: 4.2, bloom: false, beat: BEAT / 2, echo: 1.4, wide: 1.2 },
};

const sound = (kind, player, length, loud, strokes, { pads, blooms, bell = 0 } = {}) => ({ player, glass: bell, kind, length, loud, strokes, ...(pads && { pads }), ...(blooms && { blooms }) });
const bed = (keys, gain, { at = 0, rise = 0.12, fall = 0.9 } = {}) => ({ at, rise, fall, keys, gain });

export const ENAMEL_SOUNDS = {
  // The curtain is lit fold by fold: the low tone, the chord of A on it, and with the horns that of E,
  // on whose top the enamel is struck once.
  startup: sound("moment", "bell", 6.6, 1, steady(
    [0, E2, 0.6, { player: "brass", ring: 1.6, with: [B2], far: 0.5 }],
    [4, Cs4, 0.4, { player: "brass", ring: 1.3, with: [E3, A3], pan: -0.3, far: 0.7 }],
    [8, Ds4, 0.55, { player: "brass", ring: 2, with: [Gs3, B3, Fs4], pan: 0.2, far: 0.6 }],
    [8, B4, 0.8, { ring: 2.4, with: [E4, Gs4], pan: 0.1, far: 0.5 }],
    [11, Fs5, 0.3, { ring: 2, pan: 0.5, travel: -0.4, far: 1 }],
  ), {
    pads: [bed([E2, B2, E3, B3], 1.4, { rise: 0.8, fall: 1.7 }), bed([E2, A2, E3, A3, Cs4], 1.5, { at: 1.1, rise: 0.7, fall: 1.7 }), bed([E2, B2, Gs3, B3, Ds4, Fs4], 1.9, { at: 2.2, rise: 0.5, fall: 4.3 })],
    blooms: [{ at: 1.9, rise: 1, fall: 3.6, keys: [Gs3, B3, E4, Gs4], gain: 0.9, from: 0.1, to: 0.8, end: 0.2 }],
  }),
  signIn: sound("moment", "bell", 3, 0.86, steady([0, E4, 0.7, { ring: 1.3, with: [B3], pan: -0.2, far: 0.4 }], [1, Gs4, 0.8, { ring: 1.5, with: [B4], pan: 0.2, far: 0.5 }]), { pads: [bed([E3, B3, Fs4], 1.3, { rise: 0.35, fall: 2.3 })] }),
  signOut: sound("moment", "bell", 2.9, 0.8, steady([0, Fs4, 0.7, { ring: 1.4, with: [Cs4, A3], far: 0.5 }]), { pads: [bed([A2, E3, Cs4, Fs4], 1.2, { rise: 0.15, fall: 2.4 })] }),
  // The folds go out from the right to the left; the floor is dark last.
  shutdown: sound("moment", "bell", 5.6, 0.9, steady(
    [0, Gs4, 0.65, { ring: 1.4, with: [E4, B3], pan: 0.3, far: 0.5 }],
    [3, Cs4, 0.45, { player: "brass", ring: 1.4, with: [A3], far: 0.7 }],
    [6, B3, 0.4, { player: "brass", ring: 1.8, with: [E3], pan: -0.3, far: 0.8 }],
  ), {
    pads: [bed([E2, B2, Gs3, Ds4], 1.4, { rise: 0.2, fall: 1.7 }), bed([E2, A2, A3, Cs4], 1.3, { at: 0.9, rise: 0.4, fall: 1.9 }), bed([E2, B2, E3, Fs3], 1.1, { at: 1.8, rise: 0.5, fall: 3.5 })],
    blooms: [{ at: 0.9, rise: 0.8, fall: 3.2, keys: [A3, Cs4, E4], gain: 0.45, from: 0.6, to: 0.3, end: 0 }],
  }),
  lock: sound("moment", "bell", 1.4, 0.62, steady([0, E3, 0.7, { ring: 0.5, with: [B3], shine: [0.7, 0] }]), { pads: [bed([E3, B3], 0.4, { rise: 0.05, fall: 0.8 })] }),
  notify: sound("brief", "bell", 1.4, 0.66, quick([0, B4, 0.7, { ring: 0.8, with: [E4], far: 0.35 }]), { pads: [bed([E4, B4], 0.3)] }),
  alert: sound("brief", "bell", 1.3, 0.8, quick([0, A4, 0.8, { ring: 0.22, with: [E4] }], [1, A4, 0.95, { ring: 0.6, with: [E4, Ds4] }]), { pads: [bed([A3, E4], 0.6)] }),
  // Paper on the glossy counter, and the ring
  mail: sound("brief", "bell", 1.4, 0.7, quick([0, E4, 0.7, { ring: 0.7, with: [A4, Cs5], strum: 0.03 }]), { pads: [bed([A3, E4], 0.45, { at: 0.05 })] }),
  message: sound("brief", "keys", 1.1, 0.66, quick([0, Cs5, 0.8, { ring: 0.45, with: [Gs4] }]), { pads: [bed([Gs4], 0.2, { fall: 0.6 })] }),
  reminder: sound("brief", "bell", 1.5, 0.74, quick([0, E5, 0.55, { ring: 0.25, with: [B4] }], [2, E5, 0.75, { ring: 0.6, with: [B4] }]), { pads: [bed([E4, B4], 0.3, { at: 0.3 })] }),
  question: sound("brief", "keys", 1.4, 0.74, quick([0, Fs3, 0.75, { ring: 0.75, with: [B3, E4, A4] }]), { pads: [bed([Fs3, B3, E4], 0.6, { rise: 0.25 })] }),
  warning: sound("brief", "brass", 1.3, 0.74, quick([0, E3, 0.8, { ring: 0.6, with: [A3, B3] }]), { pads: [bed([E3, A3], 0.5, { fall: 0.8 })] }),
  error: sound("brief", "keys", 1.3, 0.88, quick([0, E2, 0.95, { ring: 0.6, with: [B2, Fs3, A3] }]), { pads: [bed([E2, B2, Fs3], 0.8, { rise: 0.05 })] }),
  deviceIn: sound("brief", "keys", 1, 0.62, quick([0, E4, 0.8, { ring: 0.4, with: [B3, Fs4], pan: -0.4, travel: 0.4 }]), { pads: [bed([E3, B3, Fs4], 0.6, { rise: 0.24, fall: 0.6 })] }),
  deviceOut: sound("brief", "keys", 1, 0.6, quick([0, B3, 0.8, { ring: 0.4, with: [E3, Cs4], travel: -0.5, shine: [1, 0] }]), { pads: [bed([E3, Cs4], 0.3, { rise: 0.04, fall: 0.6 })] }),
  charging: sound("brief", "brass", 1.4, 0.6, quick([0, E3, 0.4, { ring: 0.8, with: [B3] }]), { pads: [bed([E3, B3, Fs4, Gs4], 1, { rise: 0.5, fall: 0.8 })] }),
  batteryLow: sound("brief", "brass", 1.3, 0.68, quick([0, Fs3, 0.7, { ring: 0.6, with: [A2], shine: [1, 0] }]), { pads: [bed([Fs3, A3], 0.5)] }),
  batteryEmpty: sound("brief", "brass", 1.5, 0.78, quick([0, Fs3, 0.8, { ring: 0.2, with: [A2] }], [2, E3, 0.8, { ring: 0.5, with: [Fs3, A2] }]), { pads: [bed([A2, E3], 0.6, { at: 0.3, fall: 0.8 })] }),
  volume: sound("brief", "bell", 0.6, 0.42, quick([0, E4, 0.6, { ring: 0.2 }])),
  screenshot: sound("brief", "cup", 0.7, 0.4, quick([0, B3, 0.6, { ring: 0.16 }]), { pads: [bed([E4, B4], 0.25, { rise: 0.08, fall: 0.45 })] }),
  trash: sound("brief", "drop", 1.1, 0.66, quick([0, B3, 0.8, { ring: 0.4, sink: -9 }], [0, E2, 0.7, { ring: 0.3, player: "drum" }]), { pads: [bed([E3], 0.3, { fall: 0.6 })] }),
  done: sound("brief", "bell", 1.5, 0.74, quick([0, E4, 0.8, { ring: 0.9, with: [B3, Gs4, B4] }]), { pads: [bed([E3, B3, Gs4], 0.7, { rise: 0.2 })] }),
  timer: sound("call", "bell", 4.6, 0.88, quick(...[0, 8, 16].flatMap((from) => [0, 1, 3].map((at) => [from + at, E5, at === 3 ? 1 : 0.8, { ring: at === 3 ? 0.7 : 0.3, with: [B4] }])))),
};
