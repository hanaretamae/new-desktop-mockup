import test from "node:test";
import assert from "node:assert/strict";

import { CODE_FILES, highlightCode } from "../src/apps/code-files.js";
import { permissionsInUse } from "../src/state.js";

test("every open file has code of its own, coloured without losing text", () => {
  assert.equal(new Set(CODE_FILES.map(({ code }) => code)).size, CODE_FILES.length);
  const text = (html) => html.replace(/<[^>]+>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&");
  for (const { code } of CODE_FILES) for (const line of code.split("\n")) assert.equal(text(highlightCode(line)), line);
  assert.ok(highlightCode('const a = "b<c";').includes('<b class="str">'));
});

test("only the permissions of open apps are in use", () => {
  const items = [{ title: "Files", apps: ["files", "code"] }, { title: "Clipboard", apps: ["mail"] }];
  const state = { windows: { a: { appId: "code" }, b: { appId: "notes" } } };
  assert.deepEqual(permissionsInUse(state, items), [{ title: "Files", apps: ["code"] }]);
  assert.deepEqual(permissionsInUse({ windows: {} }, items), []);
});
