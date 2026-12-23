import test from "node:test";
import assert from "node:assert/strict";

import { SCENES } from "../src/burger-scenes.js";
import { MELT_SECONDS, STORY_LENGTH, drip, stillTime } from "../src/burger-story.js";
import ja from "../src/locales/ja.js";
import { PLAYLISTS, TRACKS, stepTrack } from "../src/tracks.js";
import { reach } from "../src/transitions.js";

test("playlists keep to themselves, and only the default one is silent", () => {
  TRACKS.forEach((track, index) => {
    assert.equal(TRACKS[stepTrack(index, 1)].playlist, track.playlist);
    assert.equal(stepTrack(stepTrack(index, 1), -1), index);
    assert.equal(Boolean(track.part), track.playlist !== 0, track.title);
    assert.ok(track.duration > 0, track.title);
  });
  for (const { name } of PLAYLISTS) assert.ok(ja[name], name);
});

test("the opening's scenes follow each other, and each has a still", () => {
  assert.deepEqual(SCENES, [...SCENES].sort((one, other) => one - other));
  assert.equal(STORY_LENGTH, SCENES.at(-1));
  for (const time of [0, ...SCENES.slice(0, -1)]) assert.ok(stillTime(time) >= time && stillTime(time) <= STORY_LENGTH);
});

test("what melts between the scenes fits into them and has no gaps", () => {
  SCENES.forEach((end, index) => assert.ok(end - (SCENES[index - 1] || 0) > MELT_SECONDS * 2));
  for (let x = -900; x < 900; x += 7) assert.ok(drip(x) >= 0 && drip(x) <= 1);
});

test("the wave of a new theme reaches the furthest corner", () => {
  assert.equal(reach(0, 0, 300, 400), 500);
  assert.equal(reach(150, 200, 300, 400), 250);
});
