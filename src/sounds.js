// The sound scheme of the system. Coming, going and locking are moments: they
// begin with a few clear strokes, and the last one swells and floats off into
// a wide hall. All the others are heard many times a day, so they are over at
// once. Original, calm pieces in the mood of the airy XP-era themes.

const bell = (at, key, len, gain, pan) => ({ voice: "bell", at, key, len, gain, ...(pan && { pan }) });
const touch = (at, key, len, gain, to) => ({ voice: "touch", at, key, len, gain, ...(to && { to }) });
const buzz = (at, key, len, gain, to) => ({ voice: "buzz", at, key, len, gain, ...(to && { to }) });
const choir = (at, keys, len, gain) => keys.map((key) => ({ voice: "choir", at, key, len, gain }));
const halo = (at, keys, len, gain) => keys.map((key) => ({ voice: "halo", at, key, len, gain }));
// A chord brushed from the lowest string to the highest
const strum = (at, keys, apart, len, gain, space) => keys.map((key, index) => ({ voice: "string", at: at + index * apart, key, len, gain: gain * (index ? 0.8 : 1.3), pan: ((index / (keys.length - 1)) * 2 - 1) * 0.5, space }));
const breath = (at, key, to, len, gain) => ({ voice: "breath", at, key, to, len, gain });

// The strokes on the way stay close, with a hint of the hall. The last one is
// hardly struck: it swells, drifts apart and floats off into the hall.
const phrase = (way, last) => [...way.map((note) => ({ ...note, space: 0.2 })), ...last.map((note) => ({ ...note, space: 1.7 }))];

// For every day: small strokes with the faintest trace of the hall
const brief = (notes) => notes.map((note) => ({ ...note, space: 0.015 }));

// The long ones move on one pulse. Before the last stroke comes a light pickup,
// so they swing into it instead of ticking along.
const PULSE = 0.125;
const on = (pulses) => pulses * PULSE;

const WRITTEN = {
  // Two chords brushed over soft strings. The first one leans, the second one
  // opens, and the room fills with it.
  startup: {
    label: "Startup",
    score: [
      ...strum(0, [41, 53, 60, 67, 69], 0.055, 1.5, 0.2, 0.3),
      ...strum(1.05, [36, 48, 55, 62, 64, 71], 0.07, 3, 0.2, 1.5),
      ...halo(1.3, [55, 62, 64], 3.3, 0.12),
      ...choir(1.45, [48, 55], 3.2, 0.17),
      breath(1.05, 380, 1500, 3, 0.035),
    ],
  },
  // Long, short, home
  signIn: { label: "Sign in", score: phrase([bell(on(0), 60, 0.6, 0.21, -0.25), bell(on(3), 64, 0.35, 0.13)], [bell(on(4), 67, 1.4, 0.11), ...halo(on(4), [60, 67, 71], 2.8, 0.13), ...choir(on(4.4), [53, 60], 2.8, 0.18)]) },
  // The same way back
  signOut: { label: "Log out", score: phrase([bell(on(0), 67, 0.6, 0.19, 0.25), bell(on(3), 64, 0.35, 0.12)], [bell(on(4), 60, 1.4, 0.11), ...halo(on(4), [53, 60, 64], 2.7, 0.13), ...choir(on(4.4), [48, 55], 2.7, 0.17)]) },
  shutdown: { label: "Shut down", score: phrase([bell(on(0), 64, 0.8, 0.19, 0.3), bell(on(3), 60, 0.8, 0.17), bell(on(6), 55, 0.7, 0.18, -0.3), bell(on(8), 52, 0.5, 0.1)], [bell(on(9), 48, 1.8, 0.13), ...halo(on(9), [48, 55, 62], 2.9, 0.13), ...choir(on(9.4), [43, 48], 2.8, 0.18), breath(on(9), 1600, 230, 2.2, 0.03)]) },
  // A latch
  lock: { label: "Lock", score: phrase([touch(on(0), 67, 0.14, 0.17)], [touch(on(1), 55, 0.45, 0.24), ...halo(on(1), [55, 60], 1.6, 0.09)]) },
  notify: { label: "Notification", score: brief([bell(0, 67, 0.14, 0.16, -0.2), bell(0.08, 72, 0.32, 0.22)]) },
  // Knocks twice and rises
  alert: { label: "Alert", score: brief([bell(0, 64, 0.1, 0.27), bell(0.09, 64, 0.1, 0.22), bell(0.2, 69, 0.3, 0.27)]) },
  // The only one that is no bell: a buzzer, short and then long and sagging
  error: { label: "Error", score: brief([buzz(0, 58, 0.1, 0.26), buzz(0.15, 53, 0.3, 0.26, 50), buzz(0.15, 54, 0.26, 0.12, 51)]) },
  timer: { label: "Timer", score: brief([0, 0.4].flatMap((at) => [bell(at, 60, 0.12, 0.25, -0.3), bell(at + 0.09, 64, 0.12, 0.2), bell(at + 0.18, 67, 0.26, 0.24, 0.3)])) },
  volume: { label: "Volume", score: brief([touch(0, 72, 0.09, 0.32)]) },
};

// Written in C major, but played a whole tone lower. Noise has no key.
const LOWER = 2;
const lower = (note) => (["breath", "noise"].includes(note.voice) ? note : { ...note, key: note.key - LOWER, ...(note.to && { to: note.to - LOWER }) });
export const SYSTEM_SOUNDS = Object.fromEntries(Object.entries(WRITTEN).map(([name, { label, score }]) => [name, { label, score: score.map(lower) }]));

// The sound of a stage of the session (session.js) that follows another. The
// start of the computer has one, so the first sign-in after it is silent;
// signing in sounds for those who come back, from the lock screen or, with
// `returning`, after logging out.
export function soundForStage(stage, previous, returning = false) {
  if (stage === "desktop") return previous === "lock" ? "signIn" : null;
  if (stage === "login") return previous === "boot" ? "startup" : null;
  if (stage === "welcome") return returning ? "signIn" : null;
  return { lock: "lock", logout: "signOut", shutdown: "shutdown", restart: "shutdown" }[stage] || null;
}
