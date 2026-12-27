import assert from "node:assert/strict";
import test from "node:test";
import { ARCHIVES, archiveMarkup, archiveName, bytesOf, createArchiver, entriesOf, folderName, freeName, isArchive, secondsFor, sizeText, takenOut, totals } from "../src/apps/archives.js";
import { filesAt, nodeAt, putAt } from "../src/apps/folders.js";
import { appForFile } from "../src/apps/file-apps.js";

const PATH = Object.keys(ARCHIVES)[0];

test("every archive is a file on the disk that opens in Bale", () => {
  for (const path of Object.keys(ARCHIVES)) {
    const folder = path.slice(0, path.lastIndexOf("/")) || "/";
    const file = filesAt(folder)?.find(({ name }) => name === archiveName(path));
    assert.ok(file, path);
    assert.equal(appForFile(file), "archiver", path);
    const { files, bytes } = totals(ARCHIVES[path][1]);
    assert.ok(files > 0 && Number.isFinite(bytes) && bytes > 0, path);
    assert.doesNotMatch(archiveMarkup(path), /undefined|NaN/, path);
  }
  assert.ok(!isArchive("~/Downloads/nothing.zip"));
});

test("sizes are read and written alike", () => {
  assert.equal(sizeText(bytesOf("24.8 MB")), "24.8 MB");
  assert.equal(sizeText(bytesOf("212 B")), "212 B");
  assert.ok(secondsFor(1e15) <= 9, "nobody waits long");
});

test("a name that is taken gets a number", () => {
  assert.equal(freeName([], "web"), "web");
  assert.equal(freeName(["web", "web (2)"], "web"), "web (3)");
  assert.equal(folderName("~/x/backup.tar.zst"), "backup");
});

test("all of it comes in a folder of its own, one chosen folder as itself", () => {
  const [folder] = entriesOf(PATH).filter((entry) => entry.folder);
  const all = takenOut(PATH);
  assert.equal(all.name, folderName(PATH));
  assert.equal(Object.keys(all.content).length, entriesOf(PATH).length);
  assert.equal(takenOut(PATH, { names: [folder.name] }).name, folder.name);
  assert.equal(takenOut(PATH, { way: [folder.name] }).name, folder.name, "all of an opened folder comes under its name");
});

test("what is taken out lies on the disk until it is forgotten", () => {
  const stored = { archives: [{ path: PATH, way: [], names: [], folder: "~/Documents", name: "taken-out" }] };
  const desk = { read: (name) => stored[name] ?? null, write() {}, windows: () => [], redraw() {}, filesChanged() {} };
  const app = createArchiver(desk);
  assert.ok(nodeAt("~/Documents/taken-out"));
  assert.ok(filesAt("~/Documents").some(({ name }) => name === "taken-out"));
  app.reset();
  assert.ok(!nodeAt("~/Documents/taken-out"));
});

test("nothing is put into what is no folder", () => {
  assert.equal(putAt("~/Nowhere", "x", {}), false);
});
