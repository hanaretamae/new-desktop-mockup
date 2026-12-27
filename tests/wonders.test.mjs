import test from "node:test";
import assert from "node:assert/strict";

import { VOICES } from "../src/sound/audio.js";
import { keyToHz } from "../src/sound/synthesis.js";
import ja from "../src/locales/ja.js";
import { WONDERS } from "../src/music/ost-wonders.js";

const partsOf = ({ part }) => {
  const parts = [];
  for (let index = 0, next = part(0); next; next = part((index += 1))) parts.push(next);
  return parts;
};

const NEUTRAL = ["noise", "air", "kick"];
const PALETTES = [
  ["meadowHarp", "copperHorn", "cloverPad"],
  ["oud", "ney", "darbuka"],
  ["velvetBass", "bubble", "seaKeys", "aquaPad"],
  ["tinPiano", "toyTrumpet", "tinBass"],
  ["ironwood", "hollowFlute", "hearthPad", "emberChime"],
  ["sunBrass", "sunChime", "sunDrum", "sunReed"],
];

test("Small Wonders has six long, localized and playable scores", () => {
  assert.equal(WONDERS.length, 6);
  assert.equal(new Set(WONDERS.map(({ title }) => title)).size, 6);
  for (const track of WONDERS) {
    assert.ok(ja[track.title], track.title);
    assert.ok(track.duration >= 90, `${track.title}: ${track.duration}s`);
    const parts = partsOf(track);
    assert.ok(parts.length >= 12, track.title);
    const total = parts.reduce((sum, { length }) => sum + length, 0);
    assert.ok(Math.abs(total - track.duration) <= 1, track.title);
    for (const { score, length } of parts) {
      assert.ok(score.length, track.title);
      for (const note of score) {
        const voice = VOICES[note.voice];
        assert.ok(voice, note.voice);
        assert.ok(note.at >= 0 && note.at < length + 0.05 && note.len > 0 && note.gain > 0 && note.gain <= 0.5, track.title);
        for (const key of [note.key, note.to ?? note.key]) {
          const hz = voice.parts ? keyToHz(key) : key;
          assert.ok(hz > 20 && hz < 12000, `${track.title}: ${note.voice} ${hz} Hz`);
        }
      }
    }
  }
});

test("each piece uses its own dedicated voices chosen for it", () => {
  WONDERS.forEach((track, index) => {
    const palette = PALETTES[index];
    for (const voice of palette) assert.ok(VOICES[voice], voice);
    const heard = partsOf(track).flatMap(({ score }) => score.map(({ voice }) => voice));
    for (const voice of palette) assert.ok(heard.includes(voice), `${track.title}: ${voice}`);
    const allowed = new Set([...palette, ...NEUTRAL]);
    for (const voice of heard) assert.ok(allowed.has(voice), `${track.title}: unexpected ${voice}`);
  });
  const flattened = PALETTES.flat();
  assert.equal(new Set(flattened).size, flattened.length);
});

test("the six Small Wonders differ in tempo, instruments and melody", () => {
  const parts = WONDERS.map(partsOf);
  const bands = parts.map((track) => [...new Set(track.flatMap(({ score }) => score.map(({ voice }) => voice)))].sort().join());
  assert.equal(new Set(bands).size, 6);
  assert.equal(new Set(parts.map((track) => track.map(({ length }) => length.toFixed(2)).join(","))).size, 6);
  const tunes = parts.map((track) => track.flatMap(({ score }) => score)
    .filter(({ voice }) => !NEUTRAL.includes(voice))
    .map(({ at, key, voice }) => `${voice}@${at.toFixed(2)}:${key}`)
    .join());
  assert.equal(new Set(tunes).size, 6);
});
