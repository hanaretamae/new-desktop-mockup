import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkBox, comboField, dataTable, dateField, dayAfterKey, disclosure, fitNumber, formField, inOrder, isFine, matching, monthPicker, numberField, pageNotice, radioGroup, readTime, stepTime, textArea, treeView } from "../src/ui/form-parts.js";
import { placeBelow } from "../src/ui/part-moves.js";
import { dialogCard, pagesOf, wayTo } from "../src/ui/dialogs.js";
import { breadcrumbs, textField } from "../src/ui/components.js";

test("marks are real fields, so that keys and forms know them", () => {
  assert.match(checkBox({ label: "A <b>", checked: true }), /<input type="checkbox" checked>[\s\S]*A &lt;b&gt;/);
  assert.match(checkBox({ label: "A", mixed: true }), /aria-checked="mixed"/);
  assert.doesNotMatch(checkBox({ label: "A" }), /aria-checked| checked/);
  const group = radioGroup({ label: "L", name: "n", options: [{ text: "One", value: "1", active: true }, { text: "Two", value: "2", note: "More", disabled: true }] });
  assert.equal(group.match(/type="radio"/g).length, 2);
  assert.match(group, /name="n" value="1" checked/);
  assert.match(group, /value="2" disabled/);
});

test("a figure becomes the nearest one that is allowed", () => {
  const steps = { min: 0, max: 10, step: 0.5 };
  assert.equal(fitNumber("7,3", steps), 7.5);
  assert.equal(fitNumber(99, steps), 10);
  assert.equal(fitNumber(-4, steps), 0);
  assert.equal(fitNumber("nothing", steps, 3), 3, "what is no figure leaves the one before");
  assert.equal(fitNumber(99, { min: 1, max: 10, step: 4 }), 9, "the last step, not the end");
  assert.equal(fitNumber(0.1 + 0.2, { step: 0.1 }), 0.3);
  assert.match(numberField({ label: "L", value: 4, min: 0, max: 20 }), /role="spinbutton"[^>]*aria-valuenow="4" aria-valuemin="0" aria-valuemax="20"/);
});

test("a time can be written as one likes, and goes round the clock", () => {
  assert.deepEqual(["930", "0930", "9", "9:3", "21.05", " 7 15 "].map(readTime), ["09:30", "09:30", "09:00", "09:03", "21:05", "07:15"]);
  assert.deepEqual(["25", "12:61", "soon", ""].map(readTime), [null, null, null, null]);
  assert.equal(stepTime("23:58", 1, 5), "00:03");
  assert.equal(stepTime("00:10", -1), "23:10");
});

test("days are reached with keys, over the ends of months and years", () => {
  assert.equal(dayAfterKey("2026-12-31", "ArrowRight"), "2027-01-01");
  assert.equal(dayAfterKey("2027-01-31", "PageDown"), "2027-02-28");
  assert.equal(dayAfterKey("2026-12-30", "Home"), "2026-12-27");
  assert.equal(dayAfterKey("2026-12-30", "Home", 1), "2026-12-28", "with weeks from Monday");
  assert.equal(dayAfterKey("2026-12-30", "x"), null);
  const month = monthPicker({ value: "2026-12-27", shown: "2027-01-05", today: "2027-01-01" });
  assert.equal(month.match(/data-day=/g).length, 42);
  assert.match(month, /class="date-day is-today"/);
  assert.equal(month.match(/tabindex="0"/g).length, 1, "one day is reached with Tab");
  assert.match(dateField({ label: "L", value: "2026-12-27" }), /data-value="2026-12-27"/);
});

test("options suit what is typed when they have all its words", () => {
  assert.deepEqual(matching(["Tokyo Station", "Osaka"], "sta TOK"), ["Tokyo Station"]);
  assert.equal(matching(["A", "B"], " ").length, 2);
  assert.match(comboField({ id: "c", label: "L", options: ["A"] }), /role="combobox"[^>]*aria-controls="c-options"[\s\S]*id="c-options"[\s\S]*role="option"/);
});

test("a table is put in order by figures and by words, and what is equal stays", () => {
  assert.deepEqual(inOrder([812, 4, 18]), [1, 2, 0]);
  assert.deepEqual(inOrder(["b10", "b9", "a"]), [2, 1, 0]);
  assert.deepEqual(inOrder([1, 1, 0], true), [0, 1, 2]);
  const table = dataTable({ label: "L", picks: true, sort: { by: "size", down: true }, columns: [{ id: "name", label: "Name" }, { id: "size", label: "Size", number: true }], rows: [{ cells: { name: "a", size: { text: "4 KB", value: 4 } } }, { cells: { name: "b", size: { text: "18 KB", value: 18 } }, active: true }] });
  assert.match(table, /aria-sort="descending"/);
  assert.match(table, /<tbody><tr class="is-active" tabindex="0" aria-selected="true"><td data-value="b">b/);
});

test("Tab leads to one branch of a tree: the chosen one, or else the first", () => {
  const items = (active) => [{ label: "A", items: [{ label: "B", active }] }, { label: "C" }];
  assert.match(treeView({ label: "L", items: items(true) }), /tabindex="0" aria-selected="true"/);
  assert.equal(treeView({ label: "L", items: items(false) }).match(/tabindex="0"/g).length, 1);
  assert.match(treeView({ label: "L", items: items(false) }), /tabindex="0" aria-expanded="false"/);
});

test("a field says what is wrong and is tied to those words", () => {
  const field = formField({ id: "f", label: "Mail", check: "mail", wrong: true, hint: "H", error: "E", field: (attrs) => textField({ label: "Mail", attrs }) });
  assert.match(field, /<label for="f">Mail<\/label>[\s\S]*id="f"[^>]*aria-describedby="f-note" aria-invalid="true"[\s\S]*id="f-note"/);
  assert.ok(isFine("mail", "a@b.jp") && !isFine("mail", "a@b") && !isFine("name", "a/b") && !isFine("required", " ") && isFine(undefined, ""));
  assert.match(textArea({ label: "L", value: "🙂a", max: 9 }), /maxlength="9"[\s\S]*<output>2 \/ 9/);
  assert.match(pageNotice({ tone: "danger", title: "T" }), /role="alert"/);
  assert.match(disclosure({ title: "T", body: "<p>x</p>", open: true }), /^<details class="disclosure" open>/);
});

test("what opens at a field stays within the window", () => {
  const view = { width: 1000, height: 600 };
  const menu = { width: 200, height: 180 };
  assert.deepEqual(placeBelow({ left: 100, top: 100, bottom: 130 }, menu, view), { left: 100, top: 134, room: 458 });
  assert.equal(placeBelow({ left: 100, top: 500, bottom: 530 }, menu, view).top, 316, "above, where there is room");
  assert.equal(placeBelow({ left: 950, top: 100, bottom: 130 }, menu, view).left, 792);
});

test("dialogs name themselves, and a question is told from a form", () => {
  const actions = [{ id: "cancel", label: "Cancel" }, { id: "main", label: "Delete", tone: "danger" }];
  const question = dialogCard({ title: "Sure?", text: "Gone for good.", actions });
  const id = question.match(/aria-labelledby="([^"]+)"/)[1];
  assert.ok(question.includes(`<h2 id="${id}">Sure?`));
  assert.match(question, /role="alertdialog" aria-modal="true"/);
  assert.match(dialogCard({ title: "T", body: "<p></p>", actions }), /role="dialog"/);
  const source = readFileSync(new URL("../src/ui/dialogs.js", import.meta.url), "utf8");
  assert.match(source, /event\.key === "Escape"\) answer\("cancel"\)/);
  assert.match(source, /part\.inert = false/, "the window can be used again");
});

test("pages to print are read as people write them", () => {
  assert.deepEqual(pagesOf("1-3, 5、2", 6), [1, 2, 3, 5]);
  for (const text of ["", "0", "5-3", "1-9", "a"]) assert.equal(pagesOf(text, 6), null, text);
});

test("the way to a folder begins at the nearest place", () => {
  const places = [{ label: "Home", path: "~" }, { label: "Pictures", path: "~/Pictures" }];
  assert.deepEqual(wayTo(places, "~/Pictures/Moodboard"), [{ label: "Pictures", path: "~/Pictures" }, { label: "Moodboard", path: "~/Pictures/Moodboard" }]);
  assert.deepEqual(wayTo(places, "~").map(({ label }) => label), ["Home"]);
  const way = breadcrumbs({ label: "L", steps: [{ label: "A", attrs: { "data-x": 1 } }, { label: "B" }] });
  assert.match(way, /<button type="button" data-x="1" title="A">[\s\S]*<strong aria-current="location">/);
});

test("all words of the new parts are there in Japanese", async () => {
  const ja = (await import("../src/locales/ja.js")).default;
  for (const name of ["ui/form-parts", "ui/dialogs", "ui/part-moves"]) {
    const source = readFileSync(new URL(`../src/${name}.js`, import.meta.url), "utf8");
    for (const [, words] of source.matchAll(/\bt\("([^"]+)"/g)) assert.ok(ja[words], words);
  }
});
