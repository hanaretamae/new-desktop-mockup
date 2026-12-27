import test from "node:test";
import assert from "node:assert/strict";

import { keyToHz } from "../src/sound/synthesis.js";
import { INSTRUMENTS, KITS as WINDOWS_KITS, madeKey, makeSound } from "../src/sound/instruments.js";
import ja from "../src/locales/ja.js";
import { TRIO } from "../src/music/trio.js";
import { KITS as CLAUDE } from "../src/music/trio-claude.js";
import { KITS as DEEPSEEK } from "../src/music/trio-deepseek.js";
import { KITS as KIMI } from "../src/music/trio-kimi.js";

const KITS = { ...CLAUDE, ...DEEPSEEK, ...KIMI };
const notesOf = ({ part }) => {
  const notes = [];
  let begin = 0;
  for (let index = 0, next = part(0); next; next = part((index += 1))) {
    notes.push(...next.score.map((note) => ({ ...note, begin: begin + note.at })));
    begin += next.length;
  }
  return notes;
};
const PIECES = TRIO.map((track) => ({ ...track, notes: notesOf(track) }));

test("three composers wrote two long pieces each, with translated titles", () => {
  assert.deepEqual(TRIO.map(({ composer }) => composer).sort().filter((name, index, all) => all.indexOf(name) === index), ["Claude Opus 5.6", "DeepSeek V4.1 Flash", "Kimi K3.1 Pro"]);
  for (const { title, ja: translated, duration } of TRIO) {
    assert.ok(duration >= 120, title);
    assert.equal(ja[title], translated);
  }
});

test("every piece has a kit of its own, uses all of it and can be played", () => {
  assert.equal(new Set([...Object.keys(KITS), ...Object.keys(WINDOWS_KITS)]).size, 12);
  const kits = PIECES.map(({ title, notes }) => {
    const names = new Set(notes.map(({ voice }) => voice.split(".")[0]));
    assert.equal(names.size, 1, title);
    const [kit] = names;
    assert.deepEqual([...new Set(notes.map(({ voice }) => voice))].sort(), Object.keys(KITS[kit]).map((name) => `${kit}.${name}`).sort());
    for (const { voice, key, len, gain, begin } of notes) {
      assert.ok(len > 0 && gain > 0 && gain <= 1 && begin >= 0, `${title}: ${voice}`);
      assert.ok(keyToHz(key) > 20 && keyToHz(key) < 12000, `${title}: ${voice} ${key}`);
    }
    return kit;
  });
  assert.equal(new Set(kits).size, 6);
});

test("the common theme is heard in every piece", () => {
  // A fourth up, a second up, a third down, a fourth up; in minor a third higher down
  const themes = ["5,2,-3,5", "5,2,-4,5"];
  for (const { title, notes } of PIECES) {
    const lines = Map.groupBy(notes.filter(({ voice }) => !INSTRUMENTS[voice].fixed), ({ voice }) => voice);
    const found = [...lines.values()].some((line) => {
      const tune = line.sort((one, other) => one.begin - other.begin);
      return tune.some((_, index) => themes.includes([1, 2, 3, 4].map((step) => tune[index + step]?.key - tune[index + step - 1]?.key).join()));
    });
    assert.ok(found, title);
  }
});

test("their instruments sound and fit their loops", () => {
  const rate = 22050;
  for (const [kit, players] of Object.entries(KITS)) {
    for (const [name, { loop }] of Object.entries(players)) {
      const voice = `${kit}.${name}`;
      for (const data of makeSound(voice, madeKey(voice, 60), rate)) {
        assert.ok(data.every((value) => Math.abs(value) <= 1.0001), voice);
        assert.ok(data.some((value) => Math.abs(value) > 0.05), voice);
        if (loop) assert.ok(data.length >= loop[1] * rate, voice);
      }
    }
  }
});

test("covers draw only themselves", () => {
  for (const { title, cover } of TRIO) assert.ok(!/<script|<image|<foreignObject|href|https?:|\son\w+=/i.test(cover), title);
});
