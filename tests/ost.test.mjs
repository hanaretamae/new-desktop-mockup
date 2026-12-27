import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { keyToHz } from "../src/sound/synthesis.js";
import { INSTRUMENTS, KITS, madeKey, makeSound } from "../src/sound/instruments.js";
import { clockOf, compose, inScale, keyOf, readLine } from "../src/music/compose.js";
import ja from "../src/locales/ja.js";
import { OST } from "../src/music/ost.js";
import { recordingsOf } from "../src/sound/cast-sound.js";
import { loadRecordings } from "../src/sound/recordings.js";
import { SOUND_SETS, SYSTEM_SOUNDS, soundKit } from "../src/sound/sounds.js";

const partsOf = ({ part }) => {
  const parts = [];
  for (let index = 0, next = part(0); next; next = part((index += 1))) parts.push(next);
  return parts;
};

test("lines of notes are read with their lengths and rests", () => {
  assert.deepEqual([keyOf("A4"), keyOf("C4"), keyOf("Bb3"), keyOf("F#5")], [69, 60, 58, 78]);
  assert.deepEqual(readLine("D5.3 E5 | -.2 C4"), { notes: [{ at: 0, key: 74, units: 3 }, { at: 3, key: 76, units: 1 }, { at: 6, key: 60, units: 1 }], units: 7 });
  assert.equal(inScale("C5.3 B4 | -.2 E5", "A B C D E F G", -2), "A4.3 G4 | -.2 C5");
  assert.throws(() => inScale("F#5", "A B C D E F G", 2));
});

test("bound notes slide over from the one before", () => {
  const piece = compose({ bar: 4, beats: 4, tempo: [[0, 60]] }, (song) => song.line("ney", 0, "C4 E4 - G4", 0.1, { glide: true }));
  assert.deepEqual(partsOf(piece)[0].score.map(({ slide }) => slide), [undefined, -4, undefined]);
});

test("tempo and swing move the beats, and every note falls into its bar", () => {
  const clock = clockOf([[0, 60], [4, 120]]);
  assert.deepEqual([clock(2), clock(4), clock(6)], [2, 4, 5]);
  const piece = compose({ bar: 4, beats: 8, tempo: [[0, 60]], swing: 0.6, tail: 1 }, (song) => song.line("piano", 0, "C4 D4 E4.6 F4.8", 0.1));
  const parts = partsOf(piece);
  assert.deepEqual(parts.map(({ score }) => score.map(({ at }) => at)), [[0, 0.6, 1], [0]]);
  assert.deepEqual([parts.length, piece.duration], [2, 9]);
});

test("the soundtrack has six long pieces that can be played", () => {
  assert.equal(OST.length, 6);
  for (const track of OST) {
    assert.ok(track.duration >= 90, `${track.title}: ${track.duration}s`);
    assert.ok(ja[track.title], track.title);
    for (const { score, length } of partsOf(track)) {
      for (const note of score) {
        assert.ok(note.made && INSTRUMENTS[note.voice], note.voice);
        assert.ok(note.at >= 0 && note.at < length + 0.05 && note.len > 0 && note.gain > 0 && note.gain <= 1, track.title);
        for (const key of [note.key, note.to ?? note.key]) {
          const hz = keyToHz(key);
          assert.ok(hz > 20 && hz < 12000, `${track.title}: ${note.voice} ${hz} Hz`);
        }
      }
    }
  }
});

test("the pieces differ in tempo, instruments and melody", () => {
  const parts = OST.map(partsOf);
  const bands = parts.map((track) => [...new Set(track.flatMap(({ score }) => score.map(({ voice }) => voice)))].sort().join());
  assert.equal(new Set(bands).size, OST.length);
  assert.equal(new Set(parts.map((track) => track[0].length.toFixed(2))).size, OST.length);
  // Every piece has a kit of its own and uses all of it.
  const kits = parts.map((track) => new Set(track.flatMap(({ score }) => score.map(({ voice }) => voice))));
  Object.entries(KITS).forEach(([kit, players], index) => assert.deepEqual([...kits[index]].sort(), Object.keys(players).map((name) => `${kit}.${name}`).sort()));
  const tunes = parts.map((track) => track.flatMap(({ score }) => score)
    .filter(({ voice }) => !INSTRUMENTS[voice].fixed)
    .map(({ at, key, voice }) => `${voice}@${at.toFixed(2)}:${key}`)
    .join());
  assert.equal(new Set(tunes).size, OST.length);
  for (const track of parts) assert.ok(track.flatMap(({ score }) => score).filter(({ voice }) => !INSTRUMENTS[voice].fixed).length > 100);
});

test("computed instruments sound, fit their loops and are in tune", async () => {
  await loadRecordings(SOUND_SETS.flatMap(({ id }) => Object.keys(SYSTEM_SOUNDS).flatMap((name) => recordingsOf(name, soundKit(id)))), async (url) => new Uint8Array(await readFile(url)).buffer);
  const rate = 22050;
  for (const [name, { fixed, loop }] of Object.entries(INSTRUMENTS)) {
    const key = madeKey(name, 60);
    const channels = makeSound(name, key, rate);
    for (const data of channels) {
      assert.ok(data.every((value) => Math.abs(value) <= 1.0001), name);
      assert.ok(data.some((value) => Math.abs(value) > 0.05), name);
      if (loop) assert.ok(data.length >= loop[1] * rate, name);
    }
    if (fixed) continue;
    const hz = keyToHz(key);
    const at = (cents) => {
      const turn = (Math.PI * 2 * hz * 2 ** (cents / 1200)) / rate;
      const size = Math.min(16000, channels[0].length - 500);
      let [across, up] = [0, 0];
      for (let index = 0; index < size; index += 1) {
        const value = channels[0][index + 400] * (0.5 - 0.5 * Math.cos((Math.PI * 2 * index) / size));
        across += value * Math.cos(turn * index);
        up += value * Math.sin(turn * index);
      }
      return Math.hypot(across, up);
    };
    assert.ok(at(0) > at(-70) && at(0) > at(70), name);
  }
});
