// The recorded notes the sounds of the system are played on. They come from a
// library in the public domain (CC0); docs/design/aurora/SOUNDS.md names the files.
// Each is mono, cut to what is needed, and has its loudest point near 1.
//
// Notes are [key in the file name, key it really has].
export const PLAYERS = {
  glass: [[74, 74.07], [75, 75.33]],
  grand: [[46, 45.94], [58, 57.96], [66, 65.96], [72, 71.96]],
  fm: [[60, 59.98], [64, 64], [68, 67.98], [72, 71.98]],
};

const notes = new Map();

// The file nearest to a key, and the key it has
export function nearestNote(player, key) {
  const [file, tuned] = PLAYERS[player].reduce((best, note) => (Math.abs(note[1] - key) < Math.abs(best[1] - key) ? note : best));
  return { name: `${player}-${file}`, tuned };
}

// A WAV file with one channel of 16 bits
export function parseWav(buffer) {
  const view = new DataView(buffer);
  let [at, rate] = [12, 0];
  while (at + 8 <= view.byteLength) {
    const id = view.getUint32(at);
    const size = view.getUint32(at + 4, true);
    if (id === 0x666d7420) rate = view.getUint32(at + 12, true); // "fmt "
    if (id === 0x64617461) { // "data"
      const data = new Float32Array(size >> 1);
      for (let index = 0; index < data.length; index += 1) data[index] = view.getInt16(at + 8 + index * 2, true) / 32768;
      return { rate, data };
    }
    at += 8 + size + (size & 1);
  }
  throw new Error("Not a recording");
}

const fetchFile = async (url) => {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  return answer.arrayBuffer();
};

// Has to be done before makeSystemSound (cast-sound.js) needs the notes.
export function loadRecordings(names, read = fetchFile) {
  return Promise.all(names.map((name) => {
    if (!notes.has(name)) {
      const loading = read(new URL(`../../assets/sounds/${name}.wav`, import.meta.url)).then((buffer) => notes.set(name, parseWav(buffer)));
      // Another try is possible after a failure.
      notes.set(name, loading.catch((error) => {
        notes.delete(name);
        throw error;
      }));
    }
    return notes.get(name);
  }));
}

// `seconds` of a note at another pitch
export function playRecording(rate, player, key, seconds) {
  const { name, tuned } = nearestNote(player, key);
  const { rate: own, data } = notes.get(name);
  const out = new Float32Array(Math.round(rate * seconds));
  let at = 0;
  for (let index = 0; index < out.length && at < data.length - 2; index += 1) {
    const whole = Math.floor(at);
    const part = at - whole;
    const [a, b, c, d] = [data[whole - 1] || 0, data[whole], data[whole + 1], data[whole + 2]];
    // A curve through four points
    out[index] = b + 0.5 * part * (c - a + part * (2 * a - 5 * b + 4 * c - d + part * (3 * (b - c) + d - a)));
    at += (own / rate) * 2 ** ((key - tuned) / 12);
  }
  return out;
}
