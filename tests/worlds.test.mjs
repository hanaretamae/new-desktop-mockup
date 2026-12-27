import test from "node:test";
import assert from "node:assert/strict";

import { VOICES } from "../src/sound/audio.js";
import { keyToHz } from "../src/sound/synthesis.js";
import ja from "../src/locales/ja.js";
import { WORLDS_OST, WORLDS_PLAYLIST } from "../src/music/worlds.js";

const partsOf = ({ part }) => {
  const parts = [];
  for (let index = 0, next = part(0); next; next = part((index += 1))) parts.push(next);
  return parts;
};

test("Six Worlds has six long, localized and playable scores", () => {
  assert.equal(WORLDS_PLAYLIST, "Six Worlds OST");
  assert.equal(WORLDS_OST.length, 6);
  assert.equal(new Set(WORLDS_OST.map(({ title }) => title)).size, 6);
  for (const track of WORLDS_OST) {
    assert.ok(track.duration >= 90, `${track.title}: ${track.duration}s`);
    assert.ok(ja[track.title], track.title);
    assert.ok(ja[track.subtitle], track.subtitle);
    const parts = partsOf(track);
    assert.ok(parts.length >= 10, track.title);
    assert.ok(Math.abs(parts.reduce((sum, { length }) => sum + length, 0) - track.duration) <= 1, track.title);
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

test("each world uses its own hand-picked instrument family", () => {
  const families = ["sky", "alibi", "orrery", "ash", "boats", "aurora"];
  const expectedSizes = [4, 4, 3, 4, 3, 4];
  const dedicated = Object.keys(VOICES).filter((voice) => families.some((family) => voice.startsWith(family)));
  assert.ok(dedicated.length >= 22);
  assert.equal(Object.keys(VOICES).filter((voice) => voice.startsWith("world")).length, 0);
  WORLDS_OST.forEach((track, index) => {
    const family = families[index];
    const voices = new Set(partsOf(track).flatMap(({ score }) => score.map(({ voice }) => voice)));
    for (const voice of voices) {
      if (voice !== "noise" && voice !== "breath") assert.ok(voice.startsWith(family), `${track.title}: ${voice}`);
    }
    assert.equal([...voices].filter((voice) => voice.startsWith(family)).length, expectedSizes[index], track.title);
  });
});

test("the six worlds differ in tempo, instrumentation and melody", () => {
  const parts = WORLDS_OST.map(partsOf);
  const bands = parts.map((track) => [...new Set(track.flatMap(({ score }) => score.map(({ voice }) => voice)))].sort().join());
  assert.equal(new Set(bands).size, 6);
  assert.equal(new Set(parts.map((track) => track[0].length.toFixed(2))).size, 6);
  const tunes = parts.map((track) => track.flatMap(({ score }) => score)
    .filter(({ voice }) => !["noise", "air", "kick", "drum"].includes(voice))
    .map(({ at, key, voice }) => `${voice}@${at.toFixed(2)}:${key}`)
    .join());
  assert.equal(new Set(tunes).size, 6);
});
