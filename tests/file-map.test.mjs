import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { filesThere, firstSentence, readMap, writeMap } from "../scripts/file-map.mjs";

test("a new file is added with its first sentence, one that is gone is taken out, the rest stays", () => {
  const before = readMap("src/a.js  Written by hand, over\n          two lines\nsrc/gone.js  Was here\n");
  const map = writeMap(before, ["src/a.js", "src/new.js"], () => "// Does one thing. And more.\nexport {};\n");
  assert.equal(map, "src/a.js    Written by hand, over two lines\nsrc/new.js  Does one thing\n");
  assert.equal(firstSentence("// Goes on\n// here: and there\n"), "Goes on here");
});

test("the map in the specification lists every file with a description", () => {
  const spec = readFileSync(new URL("../docs/SPEC.md", import.meta.url), "utf8");
  const map = readMap(spec.match(/## File Layout\n\n```text\n([\s\S]*?)```/)[1]);
  assert.deepEqual([...map.keys()], filesThere());
  for (const [path, text] of map) assert.ok(text && !text.startsWith("(no"), path);
});
