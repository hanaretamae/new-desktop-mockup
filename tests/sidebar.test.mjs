import test from "node:test";
import assert from "node:assert/strict";

import { FILES, FILE_TAGS, FILE_VIEWS, MAILBOXES, NOTES } from "../src/data.js";
import { driveItems, folderAt } from "../src/apps/folders.js";
import { ICONS } from "../src/design/icons.js";
import ja from "../src/locales/ja.js";

test("every sidebar entry has contents and an own id", () => {
  for (const entries of [[...FILE_VIEWS, ...FILE_TAGS], NOTES, MAILBOXES]) {
    assert.equal(new Set(entries.map((entry) => entry.id)).size, entries.length);
  }
  for (const { id, path } of FILE_VIEWS) assert.ok(id === "drives" ? driveItems().length : path ? folderAt(path)?.length : FILES.some((file) => file.views.includes(id)), id);
  for (const { id } of FILE_TAGS) assert.ok(FILES.some((file) => file.tags.includes(id)), id);
  for (const { id, messages } of MAILBOXES) assert.ok(messages.length, id);
  for (const { id, points } of NOTES) assert.ok(points.length, id);
});

test("sidebar entries and files use icons that exist", () => {
  for (const { icon } of [...FILE_VIEWS, ...MAILBOXES, ...FILES.filter((file) => !file.count)]) assert.ok(ICONS[icon], icon);
});

test("the contents behind the sidebars are translated", () => {
  const texts = [
    ...[...FILE_VIEWS, ...FILE_TAGS, ...MAILBOXES].map((entry) => entry.label),
    ...FILES.filter((file) => file.count).map((file) => file.name),
    ...FILES.flatMap((file) => [file.kind, file.modified]),
    ...NOTES.flatMap((note) => [note.title, note.time, note.date, note.intro, note.callout, ...note.points]),
    ...MAILBOXES.flatMap(({ messages }) => messages.flatMap((message) => [message.subject, message.preview])),
  ];
  for (const text of texts) assert.ok(ja[text], text);
});

test("without title bars the button for the sidebar is in the status bar", async () => {
  const { readFileSync } = await import("node:fs");
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.ok(main.includes("(maximized || !ui.frame.titlebar) && !app?.csd"));
  assert.ok(main.includes("state.maximizedWindowId || state.focusedWindowId"), "and works on the window in use");
  assert.match(readFileSync(new URL("../src/styles.css", import.meta.url), "utf8"), /\.statusbar \.sidebar-toggle\.is-needed[^{]*\{\s*display: grid;/);
});
