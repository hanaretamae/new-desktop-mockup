// The Sound Set Aquarelle: a chord that breathes in, and one touch of a piano with a bell in it
// (docs/design/aquarelle/SOUNDS.md). cast-sound.js makes the sounds from it and sounds.js puts
// a set to use.
//
// It belongs between two times. Before it, systems breathed: soft beds with added sixths and
// ninths, far away and quiet. After it they spoke clearly: a piano and an orchestra, close and
// short. Here the bed carries and the piano speaks, once. No tones run up or down. The harmony is
// of its own: chords on D and B with a second or a sixth in them. The terms are those of bevel.js and aurora.js.

const [B1, D2, Fs2, G2, A2, B2, D3, Ds3, E3, Fs3, G3, A3, B3, C4, Cs4, D4, Ds4, E4, Fs4, G4, A4, B4, Cs5, D5, E5] = [35, 38, 42, 43, 45, 47, 50, 51, 52, 54, 55, 57, 59, 60, 61, 62, 63, 64, 66, 67, 69, 71, 73, 74, 76];

const BEAT = 0.3;
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);
const steady = (...strokes) => paced(BEAT, strokes);
const quick = (...strokes) => paced(BEAT / 2, strokes);

// A bright room with a wooden floor, wide at both sides
export const AQUARELLE_KINDS = {
  moment: { longest: 5.6, played: 4.2, bloom: false, beat: BEAT, echo: 2.1, wide: 1.1 },
  brief: { longest: 1.5, played: 0.9, bloom: false, beat: BEAT / 2, echo: 0.8, wide: 1.3 },
  call: { longest: 5, played: 3.8, bloom: false, beat: BEAT / 2, echo: 1.1, wide: 1.1 },
};

// `bell` is how much of a glass there is in the piano.
const sound = (kind, player, length, loud, strokes, { pads, blooms, bell = 0 } = {}) => ({ player, glass: bell, kind, length, loud, strokes, ...(pads && { pads }), ...(blooms && { blooms }) });
const bed = (keys, gain, { at = 0, rise = 0.12, fall = 0.9 } = {}) => ({ at, rise, fall, keys, gain });

export const AQUARELLE_SOUNDS = {
  // Breathing in on D, and out on the bright chord of B, which lies far from it: light comes into the
  // room. The piano is touched there, low and wide, horns fill its middle and a bell answers once.
  startup: sound("moment", "grand", 5.6, 1, steady(
    [4, B1, 0.9, { ring: 3, with: [Fs2, B2, Fs3], far: 0.35 }],
    [4, Ds4, 0.7, { ring: 2.8, with: [Fs3, B3], pan: -0.15, far: 0.45 }],
    [4, B2, 0.3, { player: "brass", ring: 1.7, with: [Fs3, Ds4], far: 0.7 }],
    [7, Cs5, 0.34, { ring: 2.2, with: [Fs4], pan: 0.45, travel: -0.2, far: 1 }],
  ), {
    bell: 0.6,
    pads: [bed([D2, A2, Fs3, Cs4, E4], 1.5, { rise: 1.05, fall: 1.1 }), bed([B1, Fs2, Ds3, Fs3, B3, Cs4], 1.9, { at: 1, rise: 0.5, fall: 4.6 })],
    blooms: [{ at: 0.7, rise: 1.3, fall: 3.5, keys: [Fs3, B3, Ds4, Fs4], gain: 1, from: 0, to: 0.9, end: 0.25 }],
  }),
  signIn: sound("moment", "grand", 2.9, 0.86, steady([0, D4, 0.8, { ring: 1.5, with: [A3, Fs4], far: 0.3 }], [0, B4, 0.4, { ring: 1.4, pan: 0.3, far: 0.6 }]), { bell: 0.5, pads: [bed([D3, A3, B3, Fs4], 1.3, { rise: 0.3, fall: 2.2 })] }),
  // The same touch lower, and the bed goes first
  signOut: sound("moment", "grand", 2.8, 0.8, steady([0, B3, 0.72, { ring: 1.4, with: [E3, Fs3], far: 0.35 }]), { bell: 0.4, pads: [bed([E3, B3, D4], 1.1, { rise: 0.12, fall: 2.2 })] }),
  // The way back: from the bright chord to the soft one on D, where the voices close
  shutdown: sound("moment", "grand", 4.8, 0.9, steady(
    [0, Ds4, 0.72, { ring: 1.2, with: [Fs3, B3], far: 0.4 }],
    [4, D2, 0.5, { ring: 2.5, with: [A2, Fs3], far: 0.4 }],
    [4, Cs4, 0.28, { ring: 2.4, with: [A3], pan: 0.2, far: 0.7 }],
  ), {
    bell: 0.45,
    pads: [bed([B1, Fs2, Ds3, B3, Cs4], 1.3, { rise: 0.2, fall: 1.5 }), bed([D2, A2, Fs3, A3, Cs4], 1.05, { at: 0.9, rise: 0.5, fall: 3.8 })],
    blooms: [{ at: 0.8, rise: 0.7, fall: 3, keys: [Fs3, A3, Cs4], gain: 0.45, from: 0.7, to: 0.4, end: 0 }],
  }),
  lock: sound("moment", "grand", 1.4, 0.64, steady([0, D3, 0.6, { ring: 0.35, with: [A3], shine: [0.6, 0] }]), { pads: [bed([D3, A3], 0.4, { rise: 0.06, fall: 0.8 })] }),
  notify: sound("brief", "grand", 1.4, 0.66, quick([0, Fs4, 0.7, { ring: 0.75, with: [B4], far: 0.3 }]), { bell: 0.9, pads: [bed([B3, Fs4], 0.35)] }),
  alert: sound("brief", "grand", 1.3, 0.8, quick([0, E4, 0.9, { ring: 0.55, with: [A3, D4] }]), { bell: 0.6, pads: [bed([A2, E3, D4], 0.6)] }),
  // Plucked, for what is written
  mail: sound("brief", "string", 1.3, 0.7, quick([0, B3, 0.8, { ring: 0.6, with: [E4, Fs4], strum: 0.022 }]), { pads: [bed([E3, B3], 0.45, { at: 0.04 })] }),
  message: sound("brief", "string", 1.1, 0.64, quick([0, Fs4, 0.8, { ring: 0.4, with: [B4], strum: 0.02 }]), { pads: [bed([B3, Fs4], 0.25, { at: 0.04, fall: 0.6 })] }),
  reminder: sound("brief", "grand", 1.5, 0.74, quick([0, A4, 0.6, { ring: 0.28, with: [D4] }], [2, A4, 0.8, { ring: 0.55, with: [D4] }]), { bell: 1, pads: [bed([D4, A4], 0.3, { at: 0.3 })] }),
  // A chord that does not say yet where it goes
  question: sound("brief", "grand", 1.4, 0.74, quick([0, E3, 0.75, { ring: 0.7, with: [A3, D4, G4] }]), { bell: 0.4, pads: [bed([E3, A3, D4], 0.6, { rise: 0.25 })] }),
  warning: sound("brief", "horn", 1.3, 0.74, quick([0, D3, 0.7, { ring: 0.16, with: [A3] }], [2, D3, 0.85, { ring: 0.4, with: [A3, B3] }]), { pads: [bed([D3, A3], 0.5, { at: 0.3, fall: 0.7 })] }),
  error: sound("brief", "grand", 1.3, 0.88, quick([0, G2, 0.95, { ring: 0.6, with: [D3, Fs3, C4] }]), { pads: [bed([G2, D3, Fs3], 0.8, { rise: 0.05 })] }),
  // One round touch each: the chord opens with the one and closes with the other.
  deviceIn: sound("brief", "mallet", 1, 0.62, quick([0, D4, 0.85, { ring: 0.4, with: [A3, E4] }]), { pads: [bed([D3, A3, E4], 0.6, { rise: 0.24, fall: 0.6 })] }),
  deviceOut: sound("brief", "mallet", 1, 0.6, quick([0, A3, 0.8, { ring: 0.4, with: [D3, B3], shine: [1, 0] }]), { pads: [bed([D3, B3], 0.3, { rise: 0.04, fall: 0.6 })] }),
  charging: sound("brief", "horn", 1.4, 0.6, quick([0, D3, 0.35, { ring: 0.7, with: [A3] }]), { pads: [bed([D3, A3, E4], 1, { rise: 0.45, fall: 0.85 })] }),
  batteryLow: sound("brief", "horn", 1.3, 0.68, quick([0, E3, 0.7, { ring: 0.6, with: [B2], shine: [1, 0] }]), { pads: [bed([E3, G3], 0.5)] }),
  batteryEmpty: sound("brief", "horn", 1.5, 0.78, quick([0, E3, 0.8, { ring: 0.2, with: [B2] }], [2, C4, 0.75, { ring: 0.5, with: [E3, G2] }]), { pads: [bed([G2, E3], 0.6, { at: 0.3, fall: 0.8 })] }),
  volume: sound("brief", "grand", 0.6, 0.42, quick([0, B4, 0.6, { ring: 0.18 }]), { bell: 0.8 }),
  // A sheet laid upon another
  screenshot: sound("brief", "drum", 0.7, 0.38, quick([0, C4, 0.5, { ring: 0.14, sink: 1 }]), { pads: [bed([B3, Fs4], 0.25, { rise: 0.08, fall: 0.45 })] }),
  trash: sound("brief", "drop", 1.1, 0.66, quick([0, D4, 0.8, { ring: 0.4, sink: -12 }], [0, G2, 0.7, { ring: 0.3, player: "drum" }]), { pads: [bed([D3], 0.3, { fall: 0.6 })] }),
  done: sound("brief", "grand", 1.5, 0.74, quick([0, D4, 0.8, { ring: 0.8, with: [A3, Fs4, Cs5] }]), { bell: 0.7, pads: [bed([D3, A3, Fs4], 0.7, { rise: 0.2 })] }),
  timer: sound("call", "grand", 4.4, 0.88, quick(...[0, 8, 16].flatMap((from) => [0, 2, 4].map((at) => [from + at, D5, at === 4 ? 1 : 0.85, { ring: at === 4 ? 0.7 : 0.4, with: [A4] }]))), { bell: 1 }),
};
