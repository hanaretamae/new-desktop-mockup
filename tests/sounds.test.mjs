import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

import { VOICES } from "../src/sound/audio.js";
import { keyToHz } from "../src/sound/synthesis.js";
import { EFFECTS, RAG, TUNES, barLength, barScore, barsOf } from "../src/burger/burger-sound.js";
import { INSTRUMENTS } from "../src/sound/instruments.js";
import { bloom, makeSystemSound, recordingsOf } from "../src/sound/cast-sound.js";
import { PLAYERS, loadRecordings, nearestNote, playRecording } from "../src/sound/recordings.js";
import { BEAT, SOUND_KINDS, SYSTEM_SOUNDS, soundForStage } from "../src/sound/sounds.js";
import { STAGES } from "../src/session/session.js";
import { filter } from "../src/sound/synthesis.js";

function checkScore(name, score) {
  assert.ok(score.length, name);
  for (const note of score) {
    assert.ok(note.made ? INSTRUMENTS[note.voice] : VOICES[note.voice], `${name}: ${note.voice}`);
    assert.ok(note.at >= 0 && note.len > 0 && note.gain > 0 && note.gain <= 0.5, name);
    const hz = [note.key, note.to ?? note.key].map((key) => (!note.made && !VOICES[note.voice].parts ? key : keyToHz(key)));
    for (const value of hz) assert.ok(value > 20 && value < 12000, `${name}: ${value} Hz`);
  }
}

const RATE = 22050;
const readNote = async (url) => new Uint8Array(await readFile(url)).buffer;
await loadRecordings(Object.keys(SYSTEM_SOUNDS).flatMap(recordingsOf), readNote);
const made = Object.fromEntries(Object.keys(SYSTEM_SOUNDS).map((name) => [name, makeSystemSound(name, RATE)]));

// How strong a pitch is just after a time
function strength(sides, at, key) {
  const length = Math.round(RATE * 0.05);
  const from = Math.max(0, Math.round(at * RATE));
  let [cos, sin] = [0, 0];
  for (let index = 0; index < length; index += 1) {
    const value = (sides[0][from + index] || 0) + (sides[1][from + index] || 0);
    cos += value * Math.cos((Math.PI * 2 * keyToHz(key) * index) / RATE);
    sin += value * Math.sin((Math.PI * 2 * keyToHz(key) * index) / RATE);
  }
  return Math.hypot(cos, sin) / length;
}
const power = (data, from, to) => Math.sqrt(data.slice(from * RATE, to * RATE).reduce((sum, value) => sum + value * value, 0) / ((to - from) * RATE));

test("the sounds of the game are playable", () => {
  for (const [name, score] of Object.entries(EFFECTS)) checkScore(name, score);
});

test("sounds of every day are short, only calls may last longer", () => {
  for (const [name, { label, kind, length, strokes, blooms }] of Object.entries(SYSTEM_SOUNDS)) {
    assert.ok(label && length <= SOUND_KINDS[kind].longest, name);
    assert.equal(Boolean(blooms), SOUND_KINDS[kind].bloom, name);
    for (const [at, , gain, { ring }] of strokes) assert.ok(at + ring <= Math.min(length, SOUND_KINDS[kind].played) && gain > 0 && gain <= 1, name);
  }
  assert.deepEqual(Object.keys(SYSTEM_SOUNDS).filter((name) => SYSTEM_SOUNDS[name].kind === "moment"), ["startup", "signIn", "signOut", "shutdown", "lock"]);
});

test("each stroke of a sound can be heard for itself", () => {
  for (const [name, { strokes }] of Object.entries(SYSTEM_SOUNDS)) {
    strokes.forEach(([at, key, , { swell = 0, bend = 0 }], index) => {
      if (!index) return;
      assert.ok(at - strokes[index - 1][0] >= 0.08, `${name}: strokes too close`);
      // The same tone again is heard as its strike: it was damped before.
      const before = strokes[index - 1][1];
      if (key === before) assert.ok(power(made[name][0], at - 0.008, at) < 0.6 * power(made[name][0], at, at + 0.06), `${name}: stroke ${index}`);
      // The tones of the error are too close for this; see its own test.
      else if (name !== "error") assert.ok(strength(made[name], at + Math.max(0.02, swell, bend && 0.09), key) > 2 * strength(made[name], at - 0.055, key), `${name}: stroke ${index}`);
    });
  }
});

test("a moment opens up and fades softly, and nothing clicks or distorts", () => {
  for (const [name, sides] of Object.entries(made)) {
    const { kind, length, strokes } = SYSTEM_SOUNDS[name];
    for (const data of sides) {
      assert.ok(data.every((value) => Number.isFinite(value) && Math.abs(value) <= 0.73), name);
      assert.ok(Math.abs(data[0]) < 0.02 && Math.abs(data.at(-1)) < 0.001, name);
    }
    if (kind !== "moment") continue;
    const last = strokes.at(-1)[0];
    // It swells after the last stroke has faded, and then only sinks.
    assert.ok(power(sides[0], last + 0.5, last + 0.9) > 0.03, name);
    const steps = [0.6, 0.7, 0.8, 0.9].map((part) => power(sides[0], length * part, length * (part + 0.09)));
    steps.forEach((step, index) => assert.ok(!index || step < steps[index - 1], `${name} sinks`));
  }
});

test("short sounds spread into the room as well, a little", () => {
  // What differs between left and right is the space around the sound.
  const width = ([left, right], from, to) => power(left.map((value, index) => value - right[index]), from, to) / power(left.map((value, index) => value + right[index]), from, to);
  for (const name of ["notify", "alert", "error"]) {
    const { strokes, length } = SYSTEM_SOUNDS[name];
    const [at, , , { ring }] = strokes.at(-1);
    const [played, after] = [power(made[name][0], at, at + 0.2), power(made[name][0], at + ring + 0.15, at + ring + 0.35)];
    assert.ok(after > 0.05 * played && after < 0.4 * played, `${name}: ${after / played}`);
    assert.ok(width(made[name], at + ring + 0.15, at + ring + 0.35) > 2 * width(made[name], at, at + 0.1), `${name} gets wider`);
    assert.ok(length >= at + ring + 0.5, name);
  }
});

test("light has one speed: every sound keeps an even beat", () => {
  for (const [name, { kind, strokes }] of Object.entries(SYSTEM_SOUNDS)) {
    const { beat } = SOUND_KINDS[kind];
    assert.ok(beat === BEAT || beat === BEAT / 2, kind);
    const gaps = strokes.slice(1).map(([at], index) => at - strokes[index][0]);
    const even = gaps.filter((gap) => Math.abs(gap - beat) < 0.002);
    // Only a call pauses, for whole beats, before it says the same again. A brief sound
    // may hold its breath for one beat, before its last stroke.
    if (kind === "brief" && strokes.length > 2 && Math.abs(gaps.at(-1) - 2 * beat) < 0.002) assert.equal(even.length, gaps.length - 1, name);
    else if (kind !== "call") assert.equal(even.length, gaps.length, name);
    else assert.deepEqual(gaps.filter((gap) => !even.includes(gap)).map((gap) => Number((gap / beat).toFixed(2))), [4], name);
  }
});

test("the beam moves in steps, fourths and fifths, never through a broken chord", () => {
  for (const [name, { strokes }] of Object.entries(SYSTEM_SOUNDS)) {
    const ways = strokes.slice(1).map(([, key], index) => Math.abs(key - strokes[index][1]) % 12);
    if (name === "error") assert.deepEqual(ways, [6], "the only place where nothing fits");
    // Only the alert knocks twice on the same spot.
    else assert.deepEqual(ways.filter((way) => ![2, 5, 7].includes(way)), name === "alert" ? [0] : [], name);
  }
});

test("sounds rise and fall in pitch and loudness", () => {
  for (const [name, { kind, strokes }] of Object.entries(SYSTEM_SOUNDS)) {
    if (strokes.length < 2) continue;
    const [keys, gains] = [1, 2].map((place) => strokes.map((stroke) => stroke[place]));
    assert.ok(Math.max(...keys) - Math.min(...keys) >= (kind === "brief" ? 5 : 7), `${name}: range`);
    assert.ok(Math.max(...gains) >= 1.3 * Math.min(...gains), `${name}: loudness`);
    if (strokes.length < 3) continue;
    const ways = new Set(keys.slice(1).map((key, index) => Math.sign(key - keys[index])));
    assert.ok(ways.has(1) && ways.has(-1), `${name}: goes both up and down`);
  }
});

test("the alert knocks twice, and is no signal of two tones to and fro", () => {
  const [first, second, aside, last] = SYSTEM_SOUNDS.alert.strokes.map(([, key]) => key);
  assert.ok(first === second && aside < second && last > first);
  assert.equal(new Set([first, aside, last]).size, 3);
  assert.notEqual(SYSTEM_SOUNDS.alert.player, SYSTEM_SOUNDS.notify.player);
});

test("the timer says twice the same: four quick strokes to and fro, and one that stays", () => {
  const { strokes } = SYSTEM_SOUNDS.timer;
  const [first, second] = [strokes.slice(0, 5), strokes.slice(5)].map((round) => round.map(([, key]) => key));
  assert.deepEqual(first, second);
  assert.ok(first[0] === first[2] && first[1] === first[3] && first[4] > first[1]);
  for (const round of [strokes.slice(0, 5), strokes.slice(5)]) assert.ok(round[4][3].ring > 4 * round[0][3].ring);
});

test("leaving is arriving backwards", () => {
  const keys = (name) => SYSTEM_SOUNDS[name].strokes.map(([, key]) => key);
  assert.deepEqual(keys("signOut").toSorted(), keys("signIn").toSorted());
  assert.deepEqual(keys("shutdown").slice(0, 3), keys("startup").reverse());
  assert.ok(keys("startup").at(-1) > keys("startup")[0] && keys("shutdown").at(-1) < keys("shutdown")[0]);
  assert.equal(keys("startup").length, 3, "the start stays simple");
});

test("system sounds can be told apart by rhythm and melody", () => {
  const melodies = Object.values(SYSTEM_SOUNDS).map(({ strokes }) => strokes.map(([at, key]) => `${at}:${key}`).join());
  assert.equal(new Set(melodies).size, melodies.length);
  // All keep to the scale of B flat, so that they fit each other.
  for (const [name, { strokes, blooms = [] }] of Object.entries(SYSTEM_SOUNDS)) {
    const strange = [...strokes.flatMap(([, key, , more]) => [key, ...(more.with ?? [])]), ...blooms.flatMap(({ keys }) => keys)].filter((key) => ![10, 0, 2, 3, 5, 7, 9].includes(key % 12));
    assert.deepEqual(strange, [], name);
  }
});

test("every stroke is a recorded touch that glass answers", async () => {
  for (const [name, { player, glass }] of Object.entries(SYSTEM_SOUNDS)) assert.ok(PLAYERS[player] && glass >= 0.3, name);
  // One touch for what the machine does, one for who comes and goes, one for what it says
  const players = (kind) => Object.entries(SYSTEM_SOUNDS).filter(([, { player }]) => player === kind).map(([name]) => name);
  assert.deepEqual([players("grand"), players("glass")], [["startup", "shutdown", "lock", "alert", "question", "warning", "trash"], ["signIn", "signOut", "message"]]);
  const files = Object.entries(PLAYERS).flatMap(([player, notes]) => notes.map(([key]) => `${player}-${key}.wav`)).sort();
  assert.deepEqual((await readdir(new URL("../assets/sounds/", import.meta.url))).filter((file) => file.endsWith(".wav")).sort(), files);
  // No note is taken further from its own pitch than an instrument bears.
  for (const [name, { player, strokes }] of Object.entries(SYSTEM_SOUNDS)) {
    if (player !== "glass") for (const key of strokes.flatMap(([, tone, , more]) => [tone, ...(more.with ?? [])])) assert.ok(Math.abs(nearestNote(player, key).tuned - key) <= 5, `${name}: ${key}`);
  }
  const note = playRecording(RATE, "fm", 62, 0.3);
  assert.ok(strength([note, note], 0.02, 62) > 5 * strength([note, note], 0.02, 66), "it has the pitch it is asked for");
});

test("nothing is piercing: the strokes lie in the range of a voice", () => {
  for (const [name, { strokes, blooms = [] }] of Object.entries(SYSTEM_SOUNDS)) {
    for (const [, key] of strokes) assert.ok(key <= 72 && key >= (SYSTEM_SOUNDS[name].kind === "moment" ? 46 : 60), `${name}: ${key}`);
    // What is struck together with a tone lies around it and in steps that stay open.
    for (const [, key, , { with: chord = [] }] of strokes) for (const tone of chord) assert.ok(tone < key && tone >= 46 && [2, 5, 7].includes(key - tone), `${name}: ${key} with ${tone}`);
    for (const { keys } of blooms) assert.ok(Math.max(...keys) <= 69, name);
    const [low, high] = ["low", "high"].map((type) => power(filter(filter(made[name][0].slice(), RATE, type, 900), RATE, type, 900), 0, SYSTEM_SOUNDS[name].length));
    assert.ok(high < low * 0.35, `${name}: ${high / low}`);
  }
});

test("the error is unlike all others: twice, falling and out of tune", () => {
  const { strokes } = SYSTEM_SOUNDS.error;
  for (const [name, sound] of Object.entries(SYSTEM_SOUNDS)) assert.equal(sound.strokes.some(([, , , more]) => more.clash), name === "error", name);
  assert.ok(strokes.length === 2 && strokes[1][1] < strokes[0][1]);
  assert.ok(["notify", "alert"].every((name) => SYSTEM_SOUNDS[name].strokes.at(-1)[1] > SYSTEM_SOUNDS[name].strokes.at(-2)[1]), "the others end upwards");
  // It stops between the two, so that they are heard as two.
  assert.ok(power(made.error[0], 0.118, 0.132) < 0.35 * power(made.error[0], 0.03, 0.1));
  // Small speakers leave out the depths; enough is left above them.
  const above = filter(made.error[0].slice(), RATE, "high", 250);
  assert.ok(power(above, 0.15, 0.3) > 0.25 * power(made.error[0], 0.15, 0.3));
});

test("the choir begins with nearly closed lips and opens to an ah", () => {
  const shape = SYSTEM_SOUNDS.startup.blooms.at(-1);
  const [choir] = bloom(RATE, shape, 1);
  // The resonances of "ah" against those of "oo"
  const openness = (time) => ["high", "low"].map((type) => power(filter(filter(choir.slice(), RATE, type, 700), RATE, type, 700), time, time + 0.2)).reduce((high, low) => high / low);
  const [begin, open, end] = [0.4, 1, 1 + (shape.fall / shape.rise) * 0.75].map((part) => openness(shape.rise * part));
  assert.ok(open > 1.5 * begin, `${begin} to ${open}`);
  assert.ok(end < open, `${open} to ${end}`);
  assert.ok(shape.at + shape.rise > SYSTEM_SOUNDS.startup.strokes.at(-1)[0], "it is loudest after the last stroke");
});

test("the same choir ends every moment, each time with another chord", () => {
  const chords = Object.values(SYSTEM_SOUNDS).filter(({ kind }) => kind === "moment").map(({ blooms }) => blooms.at(-1));
  assert.equal(new Set(chords.map(({ keys }) => keys.join())).size, chords.length);
  assert.equal(new Set(chords.map(({ to, end }) => `${to} ${end}`)).size, chords.length);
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
    for (let bar = 0; bar < barsOf(tune); bar += 1) {
      if (RAG[bar]) assert.equal(RAG[bar][1].length, 8);
      const score = barScore(tune, bar);
      checkScore(`${tune} ${bar}`, score);
      assert.ok(Math.max(...score.map((note) => note.at)) < barLength(tune, bar));
    }
    // What opens a piece comes once; the round after it returns.
    assert.deepEqual(barScore(tune, barsOf(tune, 2)), barScore(tune, barsOf(tune, 1)));
    assert.deepEqual(barScore(tune, barsOf(tune, 1) + 1), barScore(tune, barsOf(tune, 0) + 1));
  }
});

test("the effects of the game are played by the band of its music", () => {
  const band = new Set(Object.keys(TUNES).flatMap((tune) => Array.from({ length: 16 }, (_, bar) => barScore(tune, bar).map(({ voice }) => voice)).flat()));
  for (const [name, score] of Object.entries(EFFECTS)) for (const { voice } of score) assert.ok(band.has(voice), `${name}: ${voice}`);
});

test("the kitchen has tunes of its own", () => {
  const melody = (tune) => Array.from({ length: 16 }, (_, bar) => barScore(tune, bar).filter(({ voice }) => ["brass", "mallet"].includes(voice)).map(({ key }) => key % 12)).flat().join();
  const tunes = ["play", "menu", "boss", "secret", "title", "kitchen", "chef"].map(melody);
  assert.equal(new Set(tunes).size, tunes.length);
});

test("the title has a tune of its own, not the rag of the game", () => {
  const melody = (tune) => Array.from({ length: 16 }, (_, bar) => barScore(tune, bar).filter((note) => ["brass", "mallet"].includes(note.voice)).map((note) => note.key % 12)).flat().join();
  assert.notEqual(TUNES.title.beat, TUNES.menu.beat);
  assert.notEqual(melody("title"), melody("menu"));
  assert.notEqual(melody("title"), melody("play"));
});

test("sounds are sets of their own, and what one lacks comes from the first", async () => {
  const { SOUND_SETS, soundIn, soundKit, soundSet } = await import("../src/sound/sounds.js");
  const { recordingsOf } = await import("../src/sound/cast-sound.js");
  const [first] = SOUND_SETS;
  assert.equal(soundSet("nothing like it"), first.id);
  assert.equal(soundKit(first.id), "system");
  const own = { id: "plain", kinds: { brief: { echo: 1, wide: 2 } }, sounds: { notify: { kind: "brief", player: "fm", strokes: [] } } };
  const sets = [first, own];
  assert.deepEqual([soundIn("system-plain", "notify", sets).echo, soundIn("system-plain", "notify", sets).strokes], [1, []]);
  assert.equal(soundIn("system-plain", "error", sets).strokes, first.sounds.error.strokes);
  assert.equal(soundIn("system", "notify", sets).strokes, first.sounds.notify.strokes);
  for (const { id, sounds } of SOUND_SETS) for (const name of Object.keys(first.sounds)) {
    assert.ok(INSTRUMENTS[`${soundKit(id)}.${name}`], `${id} ${name}`);
    // What is computed needs no recordings.
    const { player } = soundIn(soundKit(id), name);
    assert.equal(recordingsOf(name, soundKit(id)).length > 0, ["grand", "fm", "glass"].includes(player), `${id} ${name}`);
    assert.ok(Object.keys(sounds).every((known) => known in first.sounds), "no set has sounds nobody asks for");
  }
});

test("each sound of the system can be switched off by itself", async () => {
  const { SOUND_USES, normalizeHeardSounds } = await import("../src/sound/sounds.js");
  const { default: ja } = await import("../src/locales/ja.js");
  assert.deepEqual(Object.keys(SOUND_USES).sort(), Object.keys(SYSTEM_SOUNDS).sort(), "the list has all of them");
  for (const [name, use] of Object.entries(SOUND_USES)) assert.ok(ja[use] && ja[SYSTEM_SOUNDS[name].label], name);
  assert.ok(Object.values(normalizeHeardSounds(null)).every(Boolean), "all sound at first");
  const heard = normalizeHeardSounds({ startup: false, notify: "no", unknown: false });
  assert.deepEqual([heard.startup, heard.notify, heard.lock, "unknown" in heard], [false, true, true, false]);
  const { settingsFromKdl, settingsToKdl } = await import("../src/config.js");
  const stored = settingsFromKdl(settingsToKdl({ layout: { systemSounds: true, heardSounds: heard } })).layout;
  assert.deepEqual([stored.systemSounds, stored.heardSounds], [true, heard]);
});

test("every sound has its place in the settings, and notifications sound like what they bring", async () => {
  const { SOUND_GROUPS, SOUND_USES, soundForNotice } = await import("../src/sound/sounds.js");
  const { default: ja } = await import("../src/locales/ja.js");
  assert.deepEqual(Object.keys(SOUND_USES).sort(), Object.keys(SYSTEM_SOUNDS).sort());
  for (const text of [...Object.keys(SOUND_GROUPS), ...Object.values(SOUND_USES), ...Object.values(SYSTEM_SOUNDS).map(({ label }) => label)]) assert.ok(ja[text], text);
  assert.deepEqual([{ appId: "mail" }, { appId: "messages" }, { appId: "calendar" }, { appId: "files" }, {}, { appId: "mail", alert: true }].map(soundForNotice), ["mail", "message", "reminder", "notify", "notify", "alert"]);
  const keys = (name) => SYSTEM_SOUNDS[name].strokes.map(([, key]) => key);
  assert.deepEqual(keys("deviceOut"), keys("deviceIn").reverse(), "taking out is putting in backwards");
  // What comes to rest or runs out sinks; what arrives, leaves or is done rises.
  const way = (name) => Math.sign(keys(name).at(-1) - keys(name)[0]);
  assert.deepEqual(["mail", "message", "charging", "done", "deviceOut"].map(way), [1, 1, 1, 1, 1]);
  assert.deepEqual(["batteryEmpty", "deviceIn", "trash"].map(way), [-1, -1, -1]);
  // Two tones up and two tones down are what another system has for its devices.
  for (const name of ["deviceIn", "deviceOut", "charging", "batteryLow"]) assert.notEqual(keys(name).length, 2, name);
});

test("each brief sound has a gesture of its own, which can be measured", () => {
  const last = (name) => SYSTEM_SOUNDS[name].strokes.at(-1);
  const own = ["mail", "message", "reminder", "question", "warning", "deviceIn", "deviceOut", "charging", "batteryLow", "batteryEmpty", "screenshot", "trash", "done"];
  // Rhythm, and what is done with the strokes, without looking at the notes
  const gestures = own.map((name) => SYSTEM_SOUNDS[name].strokes.map(([at, , , more]) => [at, more.ring < 0.1 ? "dry" : "", ...Object.keys(more).filter((key) => !["ring", "pan", "far"].includes(key)), more.with?.length].join()).join("|"));
  assert.equal(new Set(gestures).size, own.length);
  const both = (name) => made[name][0].map((value, index) => value + made[name][1][index]);
  const side = (name, from, to) => power(made[name][1], from, to) / power(made[name][0], from, to);
  const bright = (name, from, to) => power(filter(both(name), RATE, "high", 600), from, to) / power(both(name), from, to);
  // The letter and the pane come in from the left, and the pane leaves to there.
  assert.ok(side("mail", 0, 0.08) < 0.7 && side("mail", 0.5, 0.7) > 0.85);
  assert.ok(side("deviceIn", 0, 0.06) < 0.6 && side("deviceIn", 0.3, 0.5) > 0.85);
  assert.ok(side("deviceOut", 0, 0.1) > 0.85 && side("deviceOut", 0.4, 0.6) < 0.6);
  // Charging wells up and gets brighter; the low battery gets duller and sags.
  assert.ok(power(both("charging"), 0, 0.03) < 0.3 * power(both("charging"), 0.1, 0.14));
  assert.ok(power(both("charging"), 0.5, 0.6) > 1.3 * power(both("charging"), 0.1, 0.2) && bright("charging", 0.6, 0.75) > 1.1 * bright("charging", 0.12, 0.22));
  assert.ok(bright("batteryLow", 0.6, 0.75) < 0.8 * bright("batteryLow", 0.02, 0.12));
  const low = last("batteryLow")[1];
  const height = (at) => strength(made.batteryLow, at, low) / strength(made.batteryLow, at, low - 1);
  assert.ok(height(0.05) > 1.3 * height(0.72), `${height(0.05)} to ${height(0.72)}`);
  // The voice slides up to its tone.
  const slide = (at) => strength(made.message, at, 65) / strength(made.message, at, 63.5);
  assert.ok(slide(0.26) > slide(0.145), "bent");
  // The camera is calm: soft, dull and quieter than the other brief sounds but the volume.
  const others = own.filter((name) => name !== "screenshot");
  assert.ok(others.every((name) => SYSTEM_SOUNDS[name].loud > 1.2 * SYSTEM_SOUNDS.screenshot.loud));
  assert.ok(bright("screenshot", 0, 0.2) < Math.min(...["volume", "notify"].map((name) => bright(name, 0, 0.2))));
  // The last light of the battery flickers: it goes nearly out, and comes back.
  const flicker = Array.from({ length: 24 }, (_, index) => power(both("batteryEmpty"), 0.43 + index * 0.01, 0.44 + index * 0.01));
  const dip = Math.min(...flicker.slice(0, 7));
  assert.ok(Math.max(...flicker.slice(flicker.indexOf(dip), 14)) > 1.4 * dip);
});

test("the starts and ends of the designs with beds change their chord, are whole and end softly", async () => {
  const { SOUND_SETS, soundIn, soundKit } = await import("../src/sound/sounds.js");
  for (const id of ["pebble", "enamel", "aquarelle", "bevel"]) {
    const kit = soundKit(id);
    await loadRecordings(["startup", "shutdown"].flatMap((name) => recordingsOf(name, kit)), readNote);
    for (const name of ["startup", "shutdown"]) {
      const { pads, blooms, length } = soundIn(kit, name);
      assert.ok(new Set(pads.map(({ keys }) => keys.join())).size > 1 && blooms.length, `${id} ${name}`);
      const [left] = makeSystemSound(name, 12000, kit);
      assert.ok(left.length === Math.round(length * 12000) && left.every(Number.isFinite), `${id} ${name}`);
      const parts = Array.from({ length: Math.floor(length / 0.5) }, (_, part) => Math.sqrt(left.slice(part * 6000, (part + 1) * 6000).reduce((sum, value) => sum + value ** 2, 0) / 6000));
      const most = Math.max(...parts);
      // No hole between two chords, and quiet at the end
      const heard = parts.findLastIndex((part) => part > most * 0.3);
      assert.ok(parts.slice(2, heard).every((part) => part > most * 0.15), `${id} ${name}: ${parts.map((part) => (part / most).toFixed(2))}`);
      assert.ok(parts.at(-1) < most * 0.05, `${id} ${name} fades`);
    }
  }
  const lasts = (id, name) => soundIn(soundKit(id), name).length;
  assert.ok(lasts("bevel", "startup") > 10 && lasts("bevel", "shutdown") > 7, "machines of that kind took their time");
});

test("the sounds of Enamel and Pebble are complete, short and on their beat", async () => {
  const { SOUND_SETS } = await import("../src/sound/sounds.js");
  for (const id of ["enamel", "pebble"]) {
    const { sounds, kinds } = SOUND_SETS.find((set) => set.id === id);
    assert.deepEqual(Object.keys(sounds).sort(), Object.keys(SYSTEM_SOUNDS).sort(), id);
    for (const [name, { kind, strokes, length }] of Object.entries(sounds)) {
      const { beat, longest, played } = kinds[kind];
      assert.ok(length <= longest, `${id} ${name}`);
      for (const [at] of strokes) assert.ok(at <= played && Math.abs(at / beat - Math.round(at / beat)) < 0.02, `${id} ${name} ${at}`);
    }
    for (const name of ["notify", "error", "message", "trash", "volume", "timer"]) {
      const [left, right] = makeSystemSound(name, 12000, `system-${id}`);
      assert.ok(left.every(Number.isFinite) && right.every(Number.isFinite), `${id} ${name}`);
      assert.ok(left.some((value) => Math.abs(value) > 0.03) && Math.abs(left[0]) < 0.001 && Math.abs(left.at(-1)) < 0.005, `${id} ${name} is heard, and begins and ends in silence`);
    }
  }
});

test("the start and the end of Bevel share a theme: a call that sinks back, and then goes up", async () => {
  const { soundIn } = await import("../src/sound/sounds.js");
  const sung = (name, who) => soundIn("system-bevel", name).strokes.filter(([, , , { player }]) => player === who).map(([, key]) => key);
  const [A, D, E, Fs] = [57, 62, 64, 66];
  assert.deepEqual(sung("startup", "bottle").slice(0, 3), [A, E, D].map((key) => key + 12), "the pipe calls and nobody answers");
  const below = soundIn("system-bevel", "startup").pads.filter(({ at }) => at < 2).flatMap(({ keys }) => keys);
  assert.ok(Math.max(...below) < A, "the chord leaves the pipe its room");
  const [left] = makeSystemSound("startup", 12000, "system-bevel");
  const middle = filter(left.slice(), 12000, "high", 180);
  const strength = (from, to) => Math.sqrt(middle.slice(from * 12000, to * 12000).reduce((sum, value) => sum + value ** 2, 0) / ((to - from) * 12000));
  assert.ok(strength(0.5, 3) > strength(6, 8) * 0.4, "the beginning is heard on small speakers too");
  assert.deepEqual(sung("startup", "brass"), [A, E, Fs], "the horn takes it up and opens it");
  assert.deepEqual(sung("shutdown", "brass"), [Fs, E, A], "the way home");
  assert.deepEqual(sung("shutdown", "bottle"), [D, 58, A], "a shadow that sinks into the last chord");
});

test("the sounds of Bevel are one gesture each: complete, even, without clicks", async () => {
  const { SOUND_SETS, soundIn } = await import("../src/sound/sounds.js");
  const { isFound } = await import("../src/sound/found-sounds.js");
  const { sounds, kinds } = SOUND_SETS.find(({ id }) => id === "bevel");
  assert.deepEqual(Object.keys(sounds).sort(), Object.keys(SYSTEM_SOUNDS).sort());
  for (const [name, { kind, strokes, length }] of Object.entries(sounds)) {
    const { beat, longest } = kinds[kind];
    assert.ok(length <= longest, name);
    for (const [at] of strokes) assert.ok(Math.abs(at / beat - Math.round(at / beat)) < 0.02, `${name} ${at}`);
    assert.ok(isFound(soundIn("system-bevel", name).player), name);
    for (const [, , , more] of strokes) if (more.player) assert.ok(isFound(more.player) || more.player === "brass", `${name} ${more.player}`);
    if (["startup", "shutdown"].includes(name)) continue; // these two are composed
    // No tune: one thing never sounds at two heights one after the other, but for the bolt.
    const heights = strokes.reduce((all, [at, key, , more]) => all.set(at, (all.get(at) ?? new Set()).add(more.player ? "" : key)), new Map());
    if (name !== "lock") assert.equal(new Set([...heights.values()].map((keys) => [...keys].filter(Boolean).join()).filter(Boolean)).size, 1, name);
  }
  for (const name of ["notify", "error", "volume", "trash", "mail", "warning", "deviceIn"]) {
    const [left, right] = makeSystemSound(name, 22050, "system-bevel");
    assert.ok(left.every(Number.isFinite) && left.some((value) => Math.abs(value) > 0.05) && right.length === left.length, name);
    assert.ok(Math.abs(left[0]) < 0.001 && Math.abs(left.at(-1)) < 0.001, `${name} begins and ends in silence`);
  }
});

test("found things sound found: loudest at the blow, not alike in both ears, and never twice the same", async () => {
  const { found, isFound, windDown } = await import("../src/sound/found-sounds.js");
  const rate = 22050;
  const power = (data, from, to) => data.slice(from * rate, to * rate).reduce((sum, value) => sum + value * value, 0);
  assert.ok(!["grand", "fm", "glass"].some(isFound), "the names of the recordings stay theirs");
  for (const player of ["slab", "bowl", "bell", "tin", "gong", "skin"]) {
    const [left, right] = found(rate, 57, { player, ring: 0.6, seed: 1 });
    assert.ok(left.every(Number.isFinite), player);
    assert.ok(power(left, 0, 0.1) > 2 * power(left, 0.3, 0.4), `${player} dies away`);
    const apart = left.reduce((sum, value, index) => sum + (value - right[index]) ** 2, 0) / power(left, 0, 2);
    assert.ok(apart > 0.02, `${player} ${apart}`);
    assert.notDeepEqual(found(rate, 57, { player, ring: 0.6, seed: 2 })[0], left, player);
    assert.deepEqual(found(rate, 57, { player, ring: 0.6, seed: 1 })[0], left, "but the same blow stays the same");
  }
  // A tape that stops: the waves get longer.
  const tone = Float32Array.from({ length: rate }, (_, index) => Math.sin(index * 0.2));
  const waves = (data) => data.reduce((sum, value, index) => sum + (value >= 0 && data[index - 1] < 0 ? 1 : 0), 0);
  const slowed = windDown(tone, rate, { at: 0.3, to: 0.2 });
  assert.ok(waves(slowed.slice(rate * 0.8)) < 0.6 * waves(slowed.slice(0, rate * 0.2)));
});

test("a sound that is tried out is heard however long it takes, but only the last one", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/main.js"), /soundSample\.split\(":"\);\s*playSound\(name, set, \{ waits: true \}\);/);
  assert.match(read("../src/sound/audio.js"), /waits \? mine === turn : performance\.now\(\) - asked < LATE_MS/);
});

test("the sounds of Enamel share a theme, and each large one has something warm and something clear", async () => {
  const { SOUND_SETS, soundIn } = await import("../src/sound/sounds.js");
  const { sounds } = SOUND_SETS.find(({ id }) => id === "enamel");
  // What the piano plays as the highest tone or the lead, one after the other
  const lead = (name) => sounds[name].strokes.filter(([, , , { player }]) => !player).map(([, key]) => key);
  const [Fs, B, A, E, D] = [66, 71, 69, 76, 74];
  assert.deepEqual(lead("startup"), [Fs, B, A, E, D]);
  assert.deepEqual(lead("signIn"), [A, E], "its last leap");
  assert.deepEqual(lead("signOut"), [E, A], "and the same way back");
  assert.deepEqual(lead("shutdown"), [E, D, A, D - 12], "home from the highest tone");
  for (const name of ["startup", "signIn", "shutdown", "lock", "notify", "mail", "done"]) {
    const { player, strokes, pads } = sounds[name];
    const heard = new Set(strokes.map(([, , , more]) => more.player ?? player));
    assert.ok(pads.length && ["grand", "harp"].some((who) => heard.has(who)), `${name} is warm`);
    assert.ok(["crystal", "air"].some((who) => heard.has(who)), `${name} is clear`);
  }
  for (const [name, { kind, strokes }] of Object.entries(sounds)) if (kind === "brief") assert.ok(new Set(strokes.map(([at]) => at)).size <= 2, `${name} is one gesture`);
  // Glass and air begin softly.
  const beginning = (who) => {
    const [left] = makeSystemSound({ harp: "message", crystal: "volume", air: "charging" }[who], RATE, "system-enamel");
    const most = left.reduce((peak, value) => Math.max(peak, Math.abs(value)), 0);
    return left.findIndex((value) => Math.abs(value) > most * 0.5) / RATE;
  };
  assert.ok(beginning("air") > 0.08, `${beginning("air")}`);
  assert.ok(beginning("harp") < 0.06 && beginning("crystal") > 0.004, `${beginning("harp")} ${beginning("crystal")}`);
  assert.equal(soundIn("system-enamel", "error").player, "grand");
});
