// The first Sound Set, Aurora: the sounds of the system, written in the language of
// docs/design/aurora/SOUNDS.md. cast-sound.js makes the sounds from it
// and sounds.js puts a set to use.
//
// The system is a room of glass, and each sound follows one beam of light through
// it; the comments say where the beam goes. Light has one speed: all strokes of a
// sound lie on an even beat, on which one may be left out. What tells the sounds apart is how high and how far
// the beam goes, how brightly it lands and what it lands on.
//
// Every stroke is a touch and the glass that answers it, both recorded
// (recordings.js). `player` plays all touches of a sound, and `glass` is how loud the
// answer is. A stroke is [beat, key, gain, more] with keys as MIDI numbers; a lower
// gain is softer and a little darker. `more` has `ring` (how many seconds it sounds
// before it is damped), `pan`, `far` (how much of it goes into the space), `clash` (a
// second tone that many half steps away) and `rough` (how loud that one is). How it is
// played gives a sound its character: `with`, `swell`, `bend`, `sink`, `tremble`, `shine`
// and `travel` are explained at stroke() in cast-sound.js.
//
// A `bloom` is the choir that opens with the last stroke: { at, rise, fall, keys,
// gain, from, to, end }. The mouth is open `from`, `to` and at the `end` that far, 0
// to 1. It is the same choir everywhere; its chord and its mouth differ.

const [Bb2, Eb3, F3, G3, A3, Bb3, C4, D4, Eb4, F4, G4, A4, Bb4, C5] = [46, 51, 53, 55, 57, 58, 60, 62, 63, 65, 67, 69, 70, 72];

// The one speed of light, in seconds from stroke to stroke. What is heard all day
// takes half as long, as its way is short, and so does the timer, which is in a hurry.
export const BEAT = 0.28;
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);
const steady = (...strokes) => paced(BEAT, strokes);
const quick = (...strokes) => paced(BEAT / 2, strokes);

// `played` is how long the strokes may last; what follows is the light that spreads
// in the room, for `echo` seconds and `wide` times as strong as usual.
export const SOUND_KINDS = {
  // Heard once in a while: every stroke can be heard, and the end opens up.
  moment: { longest: 7, played: 4, bloom: true, beat: BEAT, echo: 3.4, wide: 0.8 },
  // Heard all day: over at once, with a breath of space behind it
  brief: { longest: 1.5, played: 0.8, bloom: false, beat: BEAT / 2, echo: 1.5, wide: 2.2 },
  // Calls someone who is elsewhere, so it says everything twice
  call: { longest: 5, played: 3.8, bloom: false, beat: BEAT / 2, echo: 2.4, wide: 1.7 },
};

export const SOUNDS = {
  // The beam comes in. It enters at the height of a window, meets the floor and is
  // thrown up through all storeys; the whole room is lit.
  startup: {
    label: "Startup", player: "grand", glass: 0.5, kind: "moment", length: 6.6, loud: 1,
    strokes: steady([0, F4, 0.62, { ring: 1.1, pan: -0.25 }], [1, Bb3, 0.74, { ring: 1.8, pan: 0 }], [2, C5, 1, { ring: 2.6, pan: 0.2, far: 0.5 }]),
    blooms: [{ at: 0.5, rise: 1.5, fall: 4.4, keys: [Bb2, F3, C4, D4, F4], gain: 1, from: 0, to: 0.75, end: 0.35 }],
  },
  // A pane turns towards you. It gives way a little, and then the beam it catches
  // climbs, pane by pane, until it falls on your face.
  signIn: {
    label: "Sign in", player: "glass", glass: 1.7, kind: "moment", length: 4.8, loud: 0.9,
    strokes: steady([0, D4, 0.6, { ring: 0.5, pan: 0.2 }], [1, C4, 0.55, { ring: 0.8, pan: -0.2 }], [2, F4, 0.78, { ring: 1.2, pan: -0.05 }], [3, Bb4, 1, { ring: 2, pan: 0.15, far: 0.5 }]),
    blooms: [{ at: 0.75, rise: 0.8, fall: 3.1, keys: [F3, Bb3, C4, F4], gain: 0.75, from: 0.15, to: 0.55, end: 0.45 }],
  },
  // The pane turns away again: the way in, backwards. The beam does not go out, it
  // goes on elsewhere, so the end is left open.
  signOut: {
    label: "Log out", player: "glass", glass: 1.7, kind: "moment", length: 4.8, loud: 0.84,
    strokes: steady([0, Bb4, 0.85, { ring: 0.6, pan: 0.15 }], [1, F4, 0.72, { ring: 0.8, pan: -0.05 }], [2, C4, 0.62, { ring: 0.5, pan: -0.2, far: 0.3 }], [3, D4, 0.8, { ring: 1.8, pan: 0.2, far: 0.6 }]),
    blooms: [{ at: 0.75, rise: 0.9, fall: 3, keys: [Eb3, Bb3, D4, F4], gain: 0.8, from: 0.1, to: 0.5, end: 0.1 }],
  },
  // The beam leaves the way it came: from the top storey to the floor, up to the
  // window and out. What is left is the dark floor.
  shutdown: {
    label: "Shut down", player: "grand", glass: 0.5, kind: "moment", length: 6.4, loud: 0.9,
    strokes: steady([0, C5, 0.85, { ring: 0.8, pan: 0.2 }], [1, Bb3, 0.7, { ring: 1.2, pan: 0 }], [2, F4, 0.6, { ring: 1.2, pan: -0.25, far: 0.4 }], [3, Bb2, 1, { ring: 2.8, pan: 0, far: 0.3 }]),
    blooms: [{ at: 0.75, rise: 1, fall: 4.3, keys: [Bb2, F3, Bb3, D4], gain: 0.85, from: 0.55, to: 0.6, end: 0 }],
  },
  // The glass turns to frost. The beam drops and stays inside; behind the pane one
  // still sees that there is light.
  lock: {
    label: "Lock", player: "grand", glass: 0.6, kind: "moment", length: 2.6, loud: 0.7,
    strokes: steady([0, F4, 0.6, { ring: 0.35, pan: 0.15 }], [1, Bb3, 1, { ring: 0.9, pan: -0.05, far: 0.3 }]),
    blooms: [{ at: 0.2, rise: 0.5, fall: 1.75, keys: [F3, C4], gain: 0.6, from: 0, to: 0.25, end: 0 }],
  },
  // A glint: the beam strikes an edge and springs up.
  notify: { label: "Notification", player: "fm", glass: 0.8, kind: "brief", length: 1.5, loud: 0.68, strokes: quick([0, D4, 0.62, { ring: 0.1, pan: -0.1 }], [1, A4, 0.9, { ring: 0.35, pan: 0.1, far: 0.22 }]) },
  // A knock on the pane: twice on the same spot. The pane gives way a little, and
  // light springs through. It is the building that knocks, so it has its touch.
  alert: {
    label: "Alert", player: "grand", glass: 0.7, kind: "brief", length: 1.5, loud: 0.86,
    strokes: quick([0, D4, 0.8, { ring: 0.08, pan: -0.08 }], [1, D4, 0.66, { ring: 0.08, pan: -0.08 }], [2, C4, 0.55, { ring: 0.1, pan: 0 }], [3, G4, 0.75, { ring: 0.22, pan: 0.1, far: 0.3 }]),
  },
  // A letter: two short taps as it slides through the slot, from one side to the other. For
  // one beat it is in the air; then it lies there, and opens.
  mail: {
    label: "Mail", player: "fm", glass: 0.8, kind: "brief", length: 1.5, loud: 0.68,
    strokes: quick([0, F4, 0.6, { ring: 0.05, pan: -0.6, far: 0.06 }], [1, C4, 0.55, { ring: 0.05, pan: -0.2, far: 0.06 }], [3, G4, 0.9, { ring: 0.36, pan: 0.25, travel: 0, far: 0.26, with: [C4] }]),
  },
  // Someone on the other side of the pane: breath first, then a voice that slides up to
  // its tone, as one says "hey". Only people slide like this.
  message: {
    label: "Message", player: "glass", glass: 1.7, kind: "brief", length: 1.5, loud: 0.66,
    strokes: quick([0, C4, 0.55, { ring: 0.16, swell: 0.05, pan: -0.15 }], [1, F4, 0.95, { ring: 0.55, swell: 0.03, bend: -1.5, pan: 0.1, far: 0.24 }]),
  },
  // A clock: tick, tock, dry and small, a beat of silence, and then it strikes.
  reminder: {
    label: "Reminder", player: "fm", glass: 0.7, kind: "brief", length: 1.5, loud: 0.76,
    strokes: quick([0, G4, 0.55, { ring: 0.03, pan: -0.35, far: 0.03 }], [1, D4, 0.5, { ring: 0.03, pan: 0.35, far: 0.03 }], [3, G4, 1, { ring: 0.38, pan: 0, far: 0.34, with: [D4, C4] }]),
  },
  // The building clears its throat and holds the door: two soft steps, a beat in which it
  // looks at you, and an open fifth that hangs in the air.
  question: {
    label: "Question", player: "grand", glass: 0.6, kind: "brief", length: 1.5, loud: 0.76,
    strokes: quick([0, D4, 0.5, { ring: 0.12, pan: -0.15 }], [1, G4, 0.46, { ring: 0.2, pan: 0 }], [3, F4, 0.8, { ring: 0.38, pan: 0.1, far: 0.36, with: [Bb3], shine: [0.7, 0.4] }]),
  },
  // A cloud before the sun: a firm stroke, the light falls, and what comes back of
  // it flickers and stays dim.
  warning: {
    label: "Warning", player: "grand", glass: 0.7, kind: "brief", length: 1.5, loud: 0.86,
    strokes: quick([0, F4, 1, { ring: 0.07, pan: 0, far: 0.08 }], [1, C4, 0.68, { ring: 0.1, pan: -0.1 }], [2, D4, 0.8, { ring: 0.5, pan: 0.05, far: 0.26, with: [G3], tremble: [9, 0.7], shine: [0.9, 0.1] }]),
  },
  // A pane is lifted over the sill, from the side, and sinks into its frame, where it sits
  // firmly: down, not up, for it has come to rest. Taken out, the same backwards: it comes
  // free, goes up and leaves to where it came from.
  deviceIn: {
    label: "Device connected", player: "fm", glass: 0.7, kind: "brief", length: 1.2, loud: 0.64,
    strokes: quick([0, G4, 0.5, { ring: 0.05, pan: -0.8, far: 0.05 }], [1, A4, 0.6, { ring: 0.07, pan: -0.45, far: 0.05 }], [2, D4, 1, { ring: 0.3, pan: 0, far: 0.14, with: [A3], shine: [1, 0.3] }]),
  },
  deviceOut: {
    label: "Device removed", player: "fm", glass: 0.7, kind: "brief", length: 1.3, loud: 0.6,
    strokes: quick([0, D4, 0.85, { ring: 0.06, pan: 0, far: 0.05, with: [A3] }], [1, A4, 0.6, { ring: 0.07, pan: -0.4, far: 0.12 }], [2, G4, 0.5, { ring: 0.34, pan: -0.5, travel: -0.95, far: 0.4, shine: [0.8, 0.1] }]),
  },
  // Light flows in: nothing is struck. Three tones well up into each other and get brighter,
  // like a day that breaks.
  charging: {
    label: "Charging", player: "fm", glass: 1.3, kind: "brief", length: 1.5, loud: 0.62,
    strokes: quick([0, D4, 0.6, { ring: 0.6, swell: 0.12, pan: -0.2, shine: [0, 0.4] }], [1, C4, 0.7, { ring: 0.6, swell: 0.12, pan: 0.2, shine: [0, 0.4] }], [2, G4, 1, { ring: 0.5, swell: 0.12, pan: 0, far: 0.24, shine: [0.1, 1] }]),
  },
  // The lamp tires: one single tone that wavers, cannot hold its height and goes dull.
  batteryLow: {
    label: "Low battery", player: "fm", glass: 0.8, kind: "brief", length: 1.4, loud: 0.72,
    strokes: quick([0, G4, 0.8, { ring: 0.78, pan: 0, far: 0.18, sink: -1.2, tremble: [3.6, 0.55], shine: [0.9, 0] }]),
  },
  // Its last flicker: it flares up once, a beat of dark, and what is left gutters out.
  batteryEmpty: {
    label: "Battery almost empty", player: "fm", glass: 0.7, kind: "brief", length: 1.5, loud: 0.88,
    strokes: quick([0, F4, 0.8, { ring: 0.05, pan: 0, far: 0.06 }], [1, G4, 1, { ring: 0.06, pan: 0, far: 0.08 }], [3, C4, 0.72, { ring: 0.38, pan: 0, far: 0.3, sink: -2, tremble: [13, 0.85], shine: [0.9, 0] }]),
  },
  // A camera, heard from outside: the shutter closes softly and opens again. Two muffled
  // touches close together in pitch and place, without a click and without a flourish.
  screenshot: {
    label: "Screenshot", player: "fm", glass: 0.5, kind: "brief", length: 0.9, loud: 0.42,
    strokes: quick([0, G4, 0.7, { ring: 0.04, swell: 0.012, pan: 0, far: 0.06, shine: [0.5, 0.2] }], [1, C4, 0.5, { ring: 0.12, swell: 0.012, pan: 0, far: 0.16, shine: [0.4, 0.1] }]),
  },
  // Thrown in a bow: two light touches, a beat in the air, and it lands, heavy and dull.
  trash: {
    label: "Trash emptied", player: "grand", glass: 0.4, kind: "brief", length: 1.4, loud: 0.68,
    strokes: quick([0, D4, 0.45, { ring: 0.05, pan: -0.6, far: 0.06 }], [1, G4, 0.55, { ring: 0.07, pan: -0.1, far: 0.1 }], [3, C4, 1, { ring: 0.26, pan: 0.35, far: 0.26, with: [F3], shine: [0.6, 0] }]),
  },
  // Up the stairs with light feet, left and right and each step stronger, and arms thrown
  // up at the top.
  done: {
    label: "Task finished", player: "fm", glass: 0.8, kind: "brief", length: 1.5, loud: 0.72,
    strokes: quick([0, C4, 0.5, { ring: 0.05, pan: -0.5, far: 0.06 }], [1, G4, 0.6, { ring: 0.05, pan: 0.5, far: 0.06 }], [2, D4, 0.7, { ring: 0.06, pan: -0.25, far: 0.1 }], [3, A4, 1, { ring: 0.38, pan: 0, far: 0.32, with: [D4, G4] }]),
  },
  // The beam is broken. The pane does not let it through and bends it aside, to the
  // one place where nothing fits, and two edges rub.
  error: {
    label: "Error", player: "fm", glass: 0.8, kind: "brief", length: 1.2, loud: 0.86,
    strokes: quick([0, A4, 0.7, { ring: 0.07 }], [1, Eb4, 1, { ring: 0.26, far: 0.26, clash: -1, rough: 0.55 }]),
  },
  // A beacon: the beam flits to and fro between two panes and stays on the one
  // above. Then the same again, for who did not look up.
  timer: {
    label: "Timer", player: "fm", glass: 0.6, kind: "call", length: 4.2, loud: 0.92,
    strokes: quick(...[0, 8].flatMap((from) => [
      [from, F4, 0.72, { ring: 0.1, pan: -0.2 }], [from + 1, G4, 0.66, { ring: 0.1, pan: 0.2 }], [from + 2, F4, 0.72, { ring: 0.1, pan: -0.2 }], [from + 3, G4, 0.66, { ring: 0.1, pan: 0.2 }],
      [from + 4, C5, 1, { ring: from ? 0.9 : 0.45, pan: 0, far: from ? 0.4 : 0.2 }],
    ])),
  },
  // One spark, to see how bright it is
  volume: { label: "Volume", player: "fm", glass: 0.8, kind: "brief", length: 0.6, loud: 0.4, strokes: quick([0, F4, 0.7, { ring: 0.11 }]) },
};
