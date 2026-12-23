import test from "node:test";
import assert from "node:assert/strict";

import { VOICES, keyToHz, scoreLength } from "../src/audio.js";
import { EFFECTS, RAG, TUNES, barLength, barScore } from "../src/burger-sound.js";
import { SYSTEM_SOUNDS, soundForStage } from "../src/sounds.js";
import { STAGES } from "../src/session.js";

function checkScore(name, score) {
  assert.ok(score.length, name);
  for (const note of score) {
    assert.ok(VOICES[note.voice], `${name}: ${note.voice}`);
    assert.ok(note.at >= 0 && note.len > 0 && note.gain > 0 && note.gain <= 0.5, name);
    const hz = [note.key, note.to ?? note.key].map((key) => (!VOICES[note.voice].parts ? key : keyToHz(key)));
    for (const value of hz) assert.ok(value > 20 && value < 12000, `${name}: ${value} Hz`);
  }
}

test("sounds are playable, and those of every day are over at once", () => {
  for (const [name, { label, score }] of Object.entries(SYSTEM_SOUNDS)) {
    checkScore(name, score);
    assert.ok(label);
    assert.ok(scoreLength(score) <= 5, name);
  }
  const moments = ["startup", "signIn", "signOut", "shutdown", "lock"];
  for (const [name, { score }] of Object.entries(SYSTEM_SOUNDS)) {
    if (moments.includes(name)) continue;
    assert.ok(scoreLength(score) <= (name === "timer" ? 0.9 : 0.5), name);
    for (const note of score) assert.ok(note.space <= 0.05, `${name} leaves the hall alone`);
  }
  assert.ok(scoreLength(SYSTEM_SOUNDS.volume.score) < 0.1);
  for (const [name, score] of Object.entries(EFFECTS)) checkScore(name, score);
});

test("system sounds can be told apart by their first strokes", () => {
  const strokes = Object.values(SYSTEM_SOUNDS).map(({ score }) => score.filter((note) => ["bell", "touch", "string"].includes(note.voice)).map((note) => `${note.at}:${note.key}>${note.to}`).join());
  assert.equal(new Set(strokes).size, strokes.length);
  // The strokes on the way stay close; what opens the hall comes last.
  for (const { score } of Object.values(SYSTEM_SOUNDS)) {
    const strokes = score.filter((note) => ["bell", "touch"].includes(note.voice) && note.space);
    const near = strokes.filter((note) => note.space < 1);
    const wide = strokes.filter((note) => note.space > 1);
    for (const note of near) for (const last of wide) assert.ok(note.at < last.at);
  }
  for (const { score } of Object.values(SYSTEM_SOUNDS)) for (const note of score) if (note.voice === "choir") assert.ok(note.at > 0);
});

test("the session sounds at its stages", () => {
  assert.equal(soundForStage("login", "boot"), "startup");
  assert.equal(soundForStage("login", "logout"), null);
  assert.equal(soundForStage("desktop", "lock"), "signIn");
  assert.equal(soundForStage("desktop", "welcome"), null, "signing in has sounded already");
  for (const stage of Object.keys(STAGES)) {
    const sound = soundForStage(stage, "desktop");
    assert.ok(sound === null || SYSTEM_SOUNDS[sound], stage);
  }
});

test("the game's music fits its bars", () => {
  for (const tune of Object.keys(TUNES)) {
    for (let bar = 0; bar < RAG.length; bar += 1) {
      assert.equal(RAG[bar][1].length, 8);
      const score = barScore(tune, bar);
      checkScore(`${tune} ${bar}`, score);
      assert.ok(Math.max(...score.map((note) => note.at)) < barLength(tune));
    }
    assert.deepEqual(barScore(tune, RAG.length), barScore(tune, 0));
  }
});

test("the title has a tune of its own, not the rag of the game", () => {
  const melody = (tune) => Array.from({ length: 16 }, (_, bar) => barScore(tune, bar).filter((note) => ["brass", "mallet"].includes(note.voice)).map((note) => note.key % 12)).flat().join();
  assert.notEqual(TUNES.title.beat, TUNES.menu.beat);
  assert.notEqual(melody("title"), melody("menu"));
  assert.notEqual(melody("title"), melody("play"));
});
