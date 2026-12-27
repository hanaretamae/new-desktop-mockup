import test from "node:test";
import assert from "node:assert/strict";

import { collectDroppedEntries, externalDragTypes } from "../src/desktop/dropped-entries.js";

const transfer = (data, more = {}) => ({ getData: (type) => data[type] || "", ...more });

test("only files and addresses from other programs are taken", () => {
  assert.equal(externalDragTypes({ dataTransfer: { types: ["Files"] } }), true);
  assert.equal(externalDragTypes({ dataTransfer: { types: ["text/uri-list"] } }), true);
  assert.equal(externalDragTypes({ dataTransfer: { types: ["text/plain"] } }), false);
  assert.equal(externalDragTypes({}), false);
});

test("addresses become files, folders and links, each once", () => {
  const list = "# a comment\r\nfile:///home/me/My%20notes.md\r\nfile:///home/me/Pictures/\r\nhttps://example.org/page\r\nfile:///home/me/My%20notes.md";
  assert.deepEqual(collectDroppedEntries(transfer({ "text/uri-list": list })), [
    { name: "My notes.md", path: "/home/me/My notes.md", kind: "file" },
    { name: "Pictures", path: "/home/me/Pictures/", kind: "directory" },
    { name: "example.org/page", path: "https://example.org/page", kind: "link" },
  ]);
});

test("paths in plain text count only when there is nothing else", () => {
  const text = { "text/plain": "~/music/\nnot a path" };
  assert.deepEqual(collectDroppedEntries(transfer(text)), [{ name: "music", path: "~/music/", kind: "directory" }]);
  assert.deepEqual(collectDroppedEntries(transfer(text, { files: [{ name: "a.txt" }] })), [{ name: "a.txt", path: "a.txt", kind: "file" }]);
});
