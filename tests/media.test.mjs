import assert from "node:assert/strict";
import test from "node:test";
import { FILMS, chapterAt, wordsAt } from "../src/apps/films.js";
import { MEDIA, createPlayer, mediaTime, playerMarkup } from "../src/apps/player.js";
import { ALBUMS } from "../src/apps/pictures.js";
import { createPhotos, photosMarkup, picturesIn } from "../src/apps/photos.js";
import { filesAt } from "../src/apps/folders.js";
import { appForFile } from "../src/apps/file-apps.js";

test("a film can be drawn at any moment", () => {
  for (const [name, film] of Object.entries(FILMS)) {
    for (let time = 0; time <= film.length; time += 0.5) assert.doesNotMatch(film.draw(time), /NaN|undefined|Infinity/, `${name} at ${time}`);
    assert.equal(chapterAt(film, 0), 0);
    assert.equal(chapterAt(film, film.length), film.chapters.length - 1);
    for (const [from, to, words] of film.words) {
      assert.ok(from < to && to <= film.length, name);
      assert.equal(wordsAt(film, from), words);
    }
  }
});

test("every film lies on the disk, has a sound and opens in the player", () => {
  for (const film of MEDIA.filter(({ draw }) => draw)) {
    const file = filesAt(film.path.slice(0, film.path.lastIndexOf("/")))?.find(({ name }) => name === film.id);
    assert.ok(file, film.path);
    assert.equal(appForFile(file), "player");
    assert.ok(film.track?.part, film.id);
  }
  assert.ok(MEDIA.some(({ group }) => group === "Music"));
  assert.equal(new Set(MEDIA.map(({ id }) => id)).size, MEDIA.length);
});

test("the player is drawn for every film and piece", () => {
  for (const item of MEDIA) assert.doesNotMatch(playerMarkup(item, { time: 3, playing: false, words: true, volume: 80 }), /undefined|NaN/, item.id);
  assert.equal(mediaTime(65), "1:05");
});

test("what the player shows is what was chosen", () => {
  const player = createPlayer({ entry: (win, entries) => entries[1], windows: () => [], redraw() {} });
  assert.equal(player.shown({ id: "w" }), MEDIA[1].title);
});

test("every album has pictures, and each of them can be shown large", () => {
  for (const album of ALBUMS) {
    const files = picturesIn(album);
    assert.ok(files.length, album.id);
    assert.doesNotMatch(photosMarkup(album), /undefined|NaN/);
    for (const file of files) assert.doesNotMatch(photosMarkup(album, file), /undefined|NaN/, file.path);
  }
  const all = picturesIn(ALBUMS[0]).map(({ path }) => path);
  assert.equal(new Set(all).size, all.length, "none is there twice");
});

test("the arrow keys go through the album a picture was opened from, also when nobody chose it", () => {
  const win = { id: "w", title: "Moodboard" };
  const chosen = new Set();
  const desk = { entry: (entry, entries) => entries.find(({ label }) => label === entry.title) ?? entries[0], chosen: ({ id }) => chosen.has(id), peeks: () => false, redraw() {}, root: () => null, windows: () => [] };
  const photos = createPhotos(desk);
  const files = picturesIn(ALBUMS.find(({ label }) => label === "Moodboard"));
  photos.act("picture", files[1].path, win);
  win.title = photos.shown(win); // as the title bar does
  assert.ok(photos.key({ key: "ArrowRight" }, win));
  assert.equal(photos.shown(win), files[2].name);
  assert.ok(photos.key({ key: "Escape" }, win));
  assert.equal(photos.shown(win), "Moodboard");
  assert.ok(!photos.key({ key: "ArrowLeft" }, win), "nothing is open");
});
