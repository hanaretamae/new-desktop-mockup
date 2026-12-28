import test from "node:test";
import assert from "node:assert/strict";

import { STORIES, isNewTo, storyLength } from "../src/burger/burger-scenes.js";
import { MELT_SECONDS, drip, stillTime } from "../src/burger/burger-story.js";
import ja from "../src/locales/ja.js";
import { PLAYLISTS, TRACKS, stepTrack } from "../src/music/tracks.js";
import { isCalm, reach } from "../src/design/transitions.js";

test("playlists keep to themselves, and only the default one is silent", () => {
  TRACKS.forEach((track, index) => {
    assert.equal(TRACKS[stepTrack(index, 1)].playlist, track.playlist);
    assert.equal(stepTrack(stepTrack(index, 1), -1), index);
    assert.equal(Boolean(track.part), track.playlist !== 0, track.title);
    assert.ok(track.duration > 0, track.title);
    const composer = { "Six Worlds OST": "Kimi K3.1 Pro", "Small Wonders OST": "DeepSeek V4.1 Flash 1214" }[PLAYLISTS[track.playlist].name] ?? "Claude Opus 5.6";
    // The album of the three has two pieces by each.
    if (PLAYLISTS[track.playlist].name === "Common Thread OST") assert.equal(PLAYLISTS[track.playlist].tracks.filter((other) => other.composer === track.composer).length, 2);
    else assert.equal(track.composer, track.part && composer, track.title);
  });
  for (const { name } of PLAYLISTS) assert.ok(ja[name], name);
});

test("the playlists stand in order: the first one, the sounds of each Sound Set, the soundtracks", async () => {
  const { SOUND_SETS } = await import("../src/sound/sounds.js");
  const groups = PLAYLISTS.map(({ group }) => group);
  assert.deepEqual(groups, ["Playlists", ...SOUND_SETS.map(() => "System sounds"), ...Array(6).fill("Soundtracks")]);
  assert.equal(PLAYLISTS.at(-1).name, "Sloppy Burger Laos OST", "those of the games after the albums");
  for (const group of groups) assert.ok(ja[group], group);
});

test("another place in a track is there at once", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/main.js"), /classList\.toggle\("is-jumping", ahead < 0 \|\| ahead > 1\.5\)/);
  assert.match(read("../src/styles.css"), /\.player-range-wrap\.is-jumping \{\s*transition: none;/);
});

test("every Sound Set has a playlist of its own, played with its own sounds", async () => {
  const { SOUND_SETS, SYSTEM_SOUNDS, soundKit } = await import("../src/sound/sounds.js");
  const { INSTRUMENTS } = await import("../src/sound/instruments.js");
  const lists = PLAYLISTS.filter(({ name }) => name.startsWith("Shorthorn System Sounds"));
  assert.equal(lists.length, SOUND_SETS.length);
  SOUND_SETS.forEach(({ id }, index) => {
    const { tracks } = lists[index];
    assert.equal(tracks.length, Object.keys(SYSTEM_SOUNDS).length + 1);
    const day = tracks[0].part(0).score.map(({ voice }) => voice.split(".")[1]);
    assert.deepEqual([...day].sort(), Object.keys(SYSTEM_SOUNDS).sort(), "a day has every sound once");
    for (const track of tracks) for (const { voice } of track.part(0).score) assert.ok(voice.startsWith(`${soundKit(id)}.`) && INSTRUMENTS[voice], voice);
  });
});

test("the scenes of the movies follow each other, and each has a still", async () => {
  const { STORY_SCORES } = await import("../src/burger/burger-sound.js");
  assert.equal(STORY_SCORES.length, STORIES.length);
  STORIES.forEach((scenes, story) => {
    if (!scenes) return;
    assert.deepEqual(scenes, [...scenes].sort((one, other) => one - other));
    assert.equal(storyLength(story), scenes.at(-1));
    for (const time of [0, ...scenes.slice(0, -1)]) assert.ok(stillTime(story, time) >= time && stillTime(story, time) <= storyLength(story));
    // The music is there from scene to scene and begins nothing after the end.
    scenes.forEach((end, index) => assert.ok(STORY_SCORES[story].some(({ at }) => at >= (scenes[index - 1] ?? 0) && at < end), `${story}/${index}`));
    for (const { at } of STORY_SCORES[story]) assert.ok(at >= 0 && at < storyLength(story));
  });
});

test("every episode but the secret one has a movie, seen once before the levels and again from there", async () => {
  const { EPISODES } = await import("../src/burger/burger.js");
  assert.deepEqual(EPISODES.map((_, episode) => Boolean(STORIES[episode])), [true, true, false, true, true, false, true, true, true, true]);
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/burger/burger-view.js"), /STORIES\[episode\] && !progress\.seen\.includes\(episode\) \? "story" : "levels"/);
  assert.equal(read("../src/burger/burger-hud.js").split('data-burger-screen="story"').length, 2, "only among the levels");
  assert.ok(ja["Watch the movie"]);
  // All of them can be watched in Animees, one or all in a row, whether the levels are played or not.
  assert.match(read("../src/burger/burger-view.js"), /moviesOf = \(game\) => episodesOf\(game\)\.filter\(\(episode\) => STORIES\[episode\]\)/);
  assert.match(read("../src/burger/burger-hud.js"), /data-burger-screen="animees"/);
});

test("somebody new to a game begins with the movie and the first level", async () => {
  const { readBest, LEVELS } = await import("../src/burger/burger.js");
  const none = readBest(null);
  assert.deepEqual([isNewTo("sloppy", [], none), isNewTo("laos", [], none), isNewTo("laos", [0, 1], none)], [true, true, true]);
  assert.deepEqual([isNewTo("sloppy", [0], none), isNewTo("laos", [3], none)], [false, false]);
  const played = readBest({ [LEVELS[12].name]: { stars: 1, score: 10 } });
  assert.deepEqual([isNewTo("sloppy", [], played), isNewTo("laos", [], played)], [false, true]);
});

test("what melts between the scenes fits into them and has no gaps", () => {
  for (const scenes of STORIES.filter(Boolean)) scenes.forEach((end, index) => assert.ok(end - (scenes[index - 1] || 0) > MELT_SECONDS * 2));
  for (let x = -900; x < 900; x += 7) assert.ok(drip(x) >= 0 && drip(x) <= 1);
});

test("the curtain of a new design stays until the screen keeps up again", () => {
  assert.equal(isCalm([]), false);
  assert.equal(isCalm([16, 17]), false);
  assert.equal(isCalm([16, 900, 17]), false);
  assert.equal(isCalm([900, 16, 17, 16]), true);
  assert.ok(ja["Please wait"]);
});

test("the wave of a new theme reaches the furthest corner", () => {
  assert.equal(reach(0, 0, 300, 400), 500);
  assert.equal(reach(150, 200, 300, 400), 250);
});
