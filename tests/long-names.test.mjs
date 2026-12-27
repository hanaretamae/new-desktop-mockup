import test from "node:test";
import assert from "node:assert/strict";

import { fitted, runTime, withoutMiddle } from "../src/ui/long-names.js";

test("a long name loses its middle and keeps its beginning and its ending", () => {
  assert.equal(withoutMiddle("short.md", 20), "short.md");
  assert.equal(withoutMiddle("shorthorn-4075-release-notes.pdf", 18), "shorthorn…otes.pdf");
  assert.equal(withoutMiddle("Screenshot 2026-12-18 21-04-11.png", 16), "Screensh…-11.png");
  assert.equal([...withoutMiddle("とても長い名前の書類がここにあります.md", 12)].length, 12);
});

test("as much as fits is shown", () => {
  const name = "blokk-3.2.0-x86_64.tar.zst";
  for (const room of [8, 12, 19, 25, 26]) {
    const shown = fitted(name, (text) => [...text].length <= room);
    assert.ok([...shown].length <= room);
    assert.equal([...shown].length, Math.min(room, name.length));
  }
  assert.equal(fitted(name, () => false).length, 2, "it ends where nothing fits");
});

test("a longer name runs longer, at the same speed", () => {
  assert.equal(Math.round(runTime(72) - runTime(36)), 1000);
});
