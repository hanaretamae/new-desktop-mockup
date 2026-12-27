// The favorites and tags of the Files app
import test from "node:test";
import assert from "node:assert/strict";

import { FILES, FILE_TAGS, FILE_VIEWS } from "../src/data.js";
import { TAG_COLORS, addFavorite, addTag, favoriteViews, fileMarksDefaults, isFavorite, missingPlaces, removeFavorite, removeTag, restoreFileMarks, taggedFiles, tagsOf, toggleTag } from "../src/apps/file-marks.js";

const ids = (list) => list.map(({ id }) => id);
const start = fileMarksDefaults();

test("at first the favorites and tags are those the system comes with", () => {
  assert.deepEqual(favoriteViews(start), FILE_VIEWS.filter(({ group }) => group === "Favorites"));
  assert.deepEqual(start.tags, FILE_TAGS);
  for (const { id } of FILE_TAGS) assert.deepEqual(taggedFiles(start, id).map(({ name }) => name), FILES.filter(({ tags }) => tags.includes(id)).map(({ name }) => name));
});

test("a folder becomes a favorite and can be removed, and so can those of the system", () => {
  const more = addFavorite(start, "~/Projects/");
  assert.equal(favoriteViews(more).at(-1).path, "~/Projects");
  assert.equal(favoriteViews(more).at(-1).label, "Projects");
  assert.ok(isFavorite(more, "~/Projects"));
  assert.equal(addFavorite(more, "~/Projects"), more, "not twice");
  assert.equal(addFavorite(start, "~/Music"), start, "it is there as a place of the system");
  assert.deepEqual(removeFavorite(more, "~/Projects"), start);
  const less = removeFavorite(removeFavorite(start, "recents"), "~/Music");
  assert.deepEqual(ids(missingPlaces(less)), ["recents", "music"]);
  assert.equal(isFavorite(less, "~/Music"), false);
  assert.equal(addFavorite(less, "~/Music").favorites.at(-1), "music", "it comes back with its own icon");
});

test("a tag is made, given to files anywhere, and goes with all of its marks", () => {
  const made = addTag(start, "  For   later ", TAG_COLORS[3]);
  const { id, ...tag } = made.tags.at(-1);
  assert.deepEqual(tag, { label: "For later", color: TAG_COLORS[3], own: true });
  assert.equal(addTag(made, "for LATER"), made);
  assert.equal(addTag(made, "  "), made);
  const given = toggleTag(toggleTag(made, "~/Documents/brief.md", id), "~/Music", id);
  assert.deepEqual(ids(tagsOf(given, "~/Documents/brief.md")), ["concept", id], "it keeps those it had");
  assert.deepEqual(taggedFiles(given, id).map(({ path }) => path), ["~/Documents/brief.md", "~/Music"]);
  assert.deepEqual(ids(tagsOf(toggleTag(given, "~/Documents/brief.md", "concept"), "~/Documents/brief.md")), [id], "one of the system can be taken away");
  const gone = removeTag(given, id);
  assert.deepEqual(gone.tags, FILE_TAGS);
  assert.deepEqual(tagsOf(addTag(gone, "Other"), "~/Music"), [], "a later one with the same id has no files yet");
});

test("two files of one name are told apart", () => {
  const twice = ["~/Documents", "~/Music"].reduce((marks, folder) => toggleTag(marks, folder, "glass"), start);
  const keys = taggedFiles(twice, "glass").map((file) => file.key ?? file.name);
  assert.equal(new Set(keys).size, keys.length);
});

test("what was stored is checked before it is used", () => {
  const marks = toggleTag(addTag(addFavorite(removeFavorite(start, "recents"), "/etc"), "Mine", TAG_COLORS[1]), "/etc", "tag-1");
  assert.deepEqual(restoreFileMarks(JSON.parse(JSON.stringify(marks))), marks);
  for (const wrong of [null, 3, "x"]) assert.deepEqual(restoreFileMarks(wrong), start);
  const odd = restoreFileMarks({ favorites: ["home", "nowhere", "../x", 4, "home"], tags: [{ id: "tag-1", label: "A", color: "red;x" }, { id: "glass", label: "Other" }], tagged: { "~/Music": ["glass", "none"], "a b": ["glass"] } });
  assert.deepEqual(odd, { favorites: ["home"], tags: [FILE_TAGS[1]], tagged: { "~/Music": ["glass"] } });
  assert.deepEqual(restoreFileMarks({ favorites: [], tags: [] }), { favorites: [], tags: [], tagged: {} }, "none at all is a choice too");
});

test("the sidebar of Files has favorites, the system and two clouds, and no buttons beside its headings", async () => {
  const { readFileSync } = await import("node:fs");
  const { CLOUDS } = await import("../src/apps/file-tree.js");
  const { cloudOf, driveItems, folderAt } = await import("../src/apps/folders.js");
  assert.deepEqual([...new Set(FILE_VIEWS.map(({ group }) => group))], ["Favorites", "System", "Cloud storage"]);
  assert.deepEqual(FILE_VIEWS.filter(({ group }) => group === "Cloud storage").map(({ path }) => path), CLOUDS.map(({ path }) => path));
  for (const { path, name, used, size } of CLOUDS) {
    assert.ok(folderAt(path).length && used < size, name);
    assert.equal(cloudOf(`${path}/Team`).name, name);
  }
  assert.equal(cloudOf("~/Documents"), undefined);
  assert.ok(driveItems().every(({ name }) => !CLOUDS.some((cloud) => cloud.name === name)), "a cloud is no drive");
  assert.doesNotMatch(readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), /data-favorites-add|data-tag-new/);
});
