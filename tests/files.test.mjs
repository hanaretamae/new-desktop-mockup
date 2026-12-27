import test from "node:test";
import assert from "node:assert/strict";

import { FILES } from "../src/data.js";
import { FILE_PICTURES } from "../src/apps/file-art.js";
import { appForFile, linesOf, withOpened } from "../src/apps/file-apps.js";
import { FILE_CODE, FILE_TEXTS, filePreviewMarkup, previewPlace, stepFile } from "../src/apps/file-preview.js";
import ja from "../src/locales/ja.js";

test("every file has something to preview", () => {
  for (const file of FILES) {
    if (!file.count) assert.ok(FILE_TEXTS[file.name] || FILE_CODE[file.name] || FILE_PICTURES[file.name], file.name);
    assert.ok(filePreviewMarkup(file).length > 40, file.name);
  }
});

test("code is shown as text, not as markup", () => {
  const markup = filePreviewMarkup(FILES.find(({ name }) => name === "layout.tsx"));
  assert.ok(markup.includes("&lt;aside"));
  assert.ok(!markup.includes("<aside"));
});

test("the notes in the preview are translated", () => {
  for (const line of Object.values(FILE_TEXTS).flat()) assert.ok(ja[line.replace(/^(#+|-) /, "")], line);
});

test("arrow keys move through the grid and stop at its ends", () => {
  assert.equal(stepFile(0, "ArrowRight", 6, 4), 1);
  assert.equal(stepFile(0, "ArrowLeft", 6, 4), 0);
  assert.equal(stepFile(1, "ArrowDown", 6, 4), 5);
  assert.equal(stepFile(3, "ArrowDown", 6, 4), 3);
  assert.equal(stepFile(5, "ArrowUp", 6, 4), 1);
  assert.equal(stepFile(-1, "ArrowRight", 6, 4), 0);
});

test("the small preview opens beside the pointer and stays in the window", () => {
  const card = { width: 200, height: 160 };
  const area = { width: 600, height: 400 };
  assert.deepEqual(previewPlace({ x: 100, y: 50 }, card, area), { left: 114, top: 64 });
  assert.deepEqual(previewPlace({ x: 580, y: 390 }, card, area), { left: 366, top: 216 });
  const tight = previewPlace({ x: 100, y: 80 }, card, { width: 210, height: 170 });
  assert.ok(tight.left >= 0 && tight.top >= 0);
});

test("files are opened by the app for their kind", () => {
  const app = (name, facts = {}) => appForFile({ name, path: `~/${name}`, ...facts });
  for (const [name, id] of [["brief.md", "notes"], ["list.txt", "notes"], ["layout.tsx", "code"], ["tilt.js", "code"], ["package.json", "code"], ["sketch.webp", "photos"], ["IMG_2041.JPG", "photos"], ["run.mp4", "player"], ["fonts.zip", "archiver"], ["backup.tar.zst", "archiver"], ["index.html", "browser"], ["notes.pdf", "browser"], ["playlist.m3u8", "music"]]) assert.equal(app(name), id, name);
  assert.equal(app("config.kdl", { text: "a" }), "code", "a text of no known type");
  assert.equal(app(".profile", { text: "a" }), "code");
  assert.deepEqual([app("Documents", { count: 2 }), app("a.desktop", { app: "mail" }), app("01.flac", { track: 0 })], ["files", "mail", "music"]);
  for (const name of ["cat", "hostname", "Inter.ttf"]) assert.equal(app(name), null, name);
});

test("an opened file shows its text, and is opened once", () => {
  assert.deepEqual(linesOf({ name: "a.conf", text: "one\ntwo\n" }), ["one", "two"]);
  assert.equal(linesOf({ name: "brief.md" }), FILE_TEXTS["brief.md"]);
  assert.ok(linesOf({ name: "nothing.js" })[0].includes("nothing.js"));
  const list = withOpened(undefined, { path: "~/a.js" });
  assert.equal(withOpened(list, { path: "~/./a.js" }), list);
  assert.equal(withOpened(list, { path: "~/b.js" }).length, 2);
});
