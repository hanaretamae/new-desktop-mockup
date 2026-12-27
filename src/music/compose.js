// What a longer piece is written with. Places and lengths are in beats; a line
// of notes is text: "D5.3 E5 -.2" is a D for three units, an E for one and a
// rest for two. The result has the parts that playPiece (audio.js) asks for.
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function keyOf(name) {
  const [, letter, sign, octave] = /^([A-G])([#b]?)(\d)$/.exec(name);
  return STEPS[letter] + (sign === "#" ? 1 : sign === "b" ? -1 : 0) + (Number(octave) + 1) * 12;
}

export const keys = (text) => text.split(" ").map(keyOf);

export function readLine(text) {
  let at = 0;
  const notes = [];
  for (const token of text.split(/[\s|]+/).filter(Boolean)) {
    const [name, units = "1"] = token.split(".");
    if (name !== "-") notes.push({ at, key: keyOf(name), units: Number(units) });
    at += Number(units);
  }
  return { notes, units: at };
}

// Seconds from the start to a beat. `tempo` is [[from beat, beats a minute], …].
export function clockOf(tempo) {
  return (beat) => tempo.reduce((time, [from, pace], index) => {
    const until = Math.min(beat, tempo[index + 1]?.[0] ?? Infinity);
    return until > from ? time + ((until - from) * 60) / pace : time;
  }, 0);
}

// `swing` is where the second eighth of a beat falls. `loose` lets notes come
// up to so many seconds late, always the same ones. With a `kit` the
// voices are those of this one in instruments.js, and `mixer` has how loud each of them is in the mix.
export function compose({ bar, beats, tempo, swing = 0.5, loose = 0, tail = 4, kit = "", mixer = {} }, write) {
  const clock = clockOf(tempo);
  const lean = (beat) => {
    const part = beat % 1;
    return beat - part + (part < 0.5 ? part * 2 * swing : swing + (part - 0.5) * 2 * (1 - swing));
  };
  const parts = Array.from({ length: Math.ceil(beats / bar) }, (_, index) => ({ score: [], length: clock(Math.min(beats, (index + 1) * bar)) - clock(index * bar) }));
  let count = 0;
  const song = {
    play(voice, beat, key, length, gain, more) {
      count += 1;
      const index = Math.floor(beat / bar + 1e-6);
      const from = clock(lean(beat));
      const late = loose * ((count * 0.618) % 1);
      parts[index].score.push({ voice: kit ? `${kit}.${voice}` : voice, at: Math.max(0, from - clock(index * bar)) + late, key, len: clock(beat + length) - clock(beat), gain, ...(kit && { made: true, trim: mixer[voice] ?? 1 }), ...more });
    },
    // `unit` in beats; `hold` stretches the notes, `up` moves them by half steps.
    line(voice, beat, text, gain, { unit = 0.5, hold = 1, up = 0, glide = false, ...more } = {}) {
      const { notes, units } = readLine(text);
      notes.forEach(({ at, key, units: long }, index) => {
        // Bound to the note before, the pitch slides over from it.
        const last = notes[index - 1];
        const slide = glide && last && last.at + last.units === at && { slide: last.key - key };
        song.play(voice, beat + at * unit, key + up, long * unit * hold, gain * (at % 4 ? 0.9 : 1), { ...slide, ...more });
      });
      return units * unit;
    },
    chord(voice, beat, names, length, gain, { up = 0, roll = 0, ...more } = {}) {
      const all = keys(names);
      all.forEach((key, index) => song.play(voice, beat + index * roll, key + up, length, gain, { pan: (index / Math.max(1, all.length - 1) - 0.5) * 0.9, ...more }));
    },
  };
  write(song);
  parts.at(-1).length += tail;
  // A bar without a new note belongs to the one before it.
  const filled = [];
  for (const part of parts) {
    if (part.score.length || !filled.length) filled.push(part);
    else filled.at(-1).length += part.length;
  }
  return { duration: Math.round(clock(beats) + tail), part: (index) => filled[index] || null };
}

// The same line some steps higher or lower in a scale, given by its notes
export function inScale(text, scale, steps) {
  const tones = scale.split(" ").map((name) => keyOf(`${name}4`) % 12).sort((one, other) => one - other);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return text.split(/([\s|]+)/).map((token) => {
    const [name, units] = token.split(".");
    if (!/^[A-G]/.test(name)) return token;
    const key = keyOf(name);
    const place = tones.indexOf(key % 12);
    if (place < 0) throw new Error(`${name} is not in ${scale}`);
    const moved = place + steps;
    const to = tones[((moved % tones.length) + tones.length) % tones.length] + 12 * (Math.floor(key / 12) + Math.floor(moved / tones.length));
    return `${names[to % 12]}${Math.floor(to / 12) - 1}${units ? `.${units}` : ""}`;
  }).join("");
}

// One note of a score that is written out in seconds
export const note = (voice, at, key, len, gain, more) => ({ voice, at, key, len, gain, ...more });
