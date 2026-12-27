import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GALLERY_SECTIONS, galleryDefaults, galleryMarkup } from "../src/apps/gallery.js";
import { POINTER_KINDS } from "../src/ui/pointer.js";
import { grouped, hasWords, hitsMarkup, partName, sidebar, sidebarSearch, wordsOf } from "../src/ui/sidebar-search.js";

test("all words have to be there, however they are written", () => {
  assert.deepEqual(wordsOf("  Window　GAP "), ["window", "gap"]);
  assert.ok(hasWords("Space between windows: the gap", wordsOf("gap window")));
  assert.ok(!hasWords("Window border", wordsOf("window gap")));
  assert.ok(hasWords("ウィンドウの間隔", wordsOf("ｳｨﾝﾄﾞｳ")), "half-width kana as well");
  assert.ok(hasWords("anything", wordsOf("")));
});

test("every sidebar is made by one function, with the search on top", () => {
  assert.match(sidebarSearch(), /search-field sidebar-search.*data-sidebar-search/);
  const list = sidebar({ label: "L", className: "c", groups: [["One", ["<b>1</b>"]], ["Two", ["<b>2</b>"]]] });
  assert.match(list, /^<aside class="c" aria-label="L">\s*<label[^>]*sidebar-search|^<aside class="c" aria-label="L">\s*<\w+ class="search-field sidebar-search/);
  assert.ok(list.indexOf("data-sidebar-search") < list.indexOf("sidebar-label"));
  const [main, ...apps] = ["main", ...["archives", "clock", "gallery", "mail", "monitor", "photos", "player", "sysinfo"].map((name) => `apps/${name}`)].map((name) => readFileSync(new URL(`../src/${name}.js`, import.meta.url), "utf8"));
  for (const source of [main, ...apps]) assert.doesNotMatch(source, /<aside class="[^"]*(sidebar|notes-list)/);
  assert.equal(main.match(/\$\{sidebar\(\{/g).length, 6);
  for (const source of apps) assert.match(source, /\bsidebar\(\{/);
  assert.equal(main.match(/search: false/g).length, 1, "only the tabs of the browser have none");
});

test("one group has no heading, several have one each", () => {
  const labels = (groups) => (sidebar({ label: "L", className: "c", groups }).match(/sidebar-label/g) || []).length;
  assert.equal(labels([["One", ["x"]]]), 0);
  assert.equal(labels([["One", ["x"]], ["Two", ["y"]]]), 2);
  assert.deepEqual(grouped([{ id: 1, group: "A" }, { id: 2, group: "B" }, { id: 3, group: "A" }], ({ id }) => id), [["A", [1, 3]], ["B", [2]]]);
  const page = galleryMarkup(GALLERY_SECTIONS[0], galleryDefaults());
  assert.equal(page.match(/sidebar-label/g).length, new Set(GALLERY_SECTIONS.map(({ group }) => group)).size);
  assert.ok(GALLERY_SECTIONS.every(({ group }) => group));
});

test("what is found on the pages is listed under the name of each page", () => {
  const hits = Array.from({ length: 8 }, (_, place) => ({ name: `<${place}>`, place: place + 1 }));
  const list = hitsMarkup([{ id: "a", label: "First", hits: hits.slice(0, 2) }, { id: "b", label: "Second", hits }]);
  assert.match(list, /First.*data-sidebar-hit="a" data-hit-place="1".*Second.*data-sidebar-hit="b"/s);
  assert.equal(list.match(/sidebar-label/g).length, 2);
  assert.equal(list.match(/data-sidebar-hit="b"/g).length, 7, "six, and one that leads to the rest");
  assert.match(list, /is-more" type="button" data-sidebar-hit="b" data-hit-place="7"[^>]*><span>2 more/);
  assert.doesNotMatch(list, /<0>/, "names are escaped");
});

test("a found part has the name that stands on it", () => {
  const part = (thing, texts, all) => ({ matches: () => thing, querySelector: (query) => (texts[query.split(",")[0]] ? { textContent: texts[query.split(",")[0]] } : null), textContent: all });
  assert.equal(partName(part(true, { strong: " Theme " }, "Theme Light Dark")), "Theme");
  assert.equal(partName(part(false, { strong: "bold" }, "A  whole\n sentence")), "A whole sentence");
});

test("the gallery shows every pointer in every look", () => {
  const page = galleryMarkup(GALLERY_SECTIONS.find(({ id }) => id === "pointer"), galleryDefaults());
  for (const kind of POINTER_KINDS) assert.equal(page.split(`--cursor-${kind}, ${kind}`).length - 1, 3, kind);
  assert.doesNotMatch(page, /undefined/);
});
