import test from "node:test";
import assert from "node:assert/strict";

import { SHORTHORN_HEAD, glassMark } from "../src/design/brand.js";
import { coverUrl } from "../src/music/covers.js";
import { PLAYLISTS, TRACKS, stepTrack } from "../src/music/tracks.js";

test("every track has a cover that fits into a style attribute", () => {
  const covers = new Set(TRACKS.map((track) => coverUrl(track.cover)));
  assert.equal(covers.size, 34);
  for (const cover of covers) {
    assert.ok(!cover.includes("undefined"));
    assert.ok(!cover.includes('"'));
    assert.equal(cover.split("'").length, 3);
  }
});

test("the default playlist is silent, the soundtracks play for as long as they say", () => {
  assert.ok(PLAYLISTS[0].tracks.every((track) => !track.part));
  for (const track of TRACKS.filter(({ playlist }) => playlist)) {
    let length = 0;
    for (let index = 0, part = track.part(0); part; part = track.part((index += 1))) {
      assert.ok(part.score.length);
      length += part.length;
    }
    assert.ok(Math.abs(length - track.duration) <= 1, track.title);
  }
});

test("next and previous stay within the playlist", () => {
  const first = TRACKS.findIndex((track) => track.playlist === 1);
  const last = first + PLAYLISTS[1].tracks.length - 1;
  assert.equal(stepTrack(last, 1), first);
  assert.equal(stepTrack(first, -1), last);
  assert.equal(stepTrack(0, 1), 1);
});

test("the sounds of Enamel show the head in the glass of its logo, each name in the picture once", () => {
  const picture = decodeURIComponent(coverUrl("Shorthorn System Sounds (Enamel)"));
  assert.ok(picture.includes(SHORTHORN_HEAD) && picture.includes(glassMark("x").split("<defs>")[1]));
  const names = [...picture.matchAll(/ id="([^"]+)"/g)].map(([, name]) => name);
  assert.equal(new Set(names).size, names.length);
  for (const [, name] of picture.matchAll(/url\(#([^)]+)\)/g)) assert.ok(names.includes(name), name);
});
