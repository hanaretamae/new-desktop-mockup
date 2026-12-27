// The categories of the apps: main ones first, every app once, found by them
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { APP_CATEGORIES, MAIN_CATEGORIES, NO_CATEGORY, appsByCategory, appsByName, categoryName } from "../src/apps/app-categories.js";
import { APP_ABOUT, APPS } from "../src/data.js";
import { setLanguage, t } from "../src/i18n.js";
import { defaultSettings, loadDefaults } from "../src/config.js";
import { ICONS } from "../src/design/icons.js";
import ja from "../src/locales/ja.js";
import { createInitialState, searchState } from "../src/state.js";

test("every app has a main category of the specification first", () => {
  assert.deepEqual(Object.keys(APP_CATEGORIES).sort(), Object.keys(APPS).sort());
  for (const [id, [main]] of Object.entries(APP_CATEGORIES)) assert.ok(MAIN_CATEGORIES[main], id);
  for (const name of [...Object.values(MAIN_CATEGORIES), NO_CATEGORY]) assert.ok(ja[name], name);
});

test("the menu shows every app once and no empty category", () => {
  const groups = appsByCategory();
  assert.deepEqual(groups.flatMap(({ apps }) => apps).sort(), Object.keys(APPS).sort());
  assert.ok(groups.every(({ apps }) => apps.length));
  assert.deepEqual(groups.map(({ name }) => name), ["Internet", "Office", "Graphics", "Sound and video", "Development", "Games", "Accessories", "System", "Settings"]);
  assert.equal(categoryName("unheard-of"), NO_CATEGORY);
});

test("without categories the apps stand in one list by the names they have", async () => {
  await loadDefaults(async (id) => readFileSync(new URL(`../assets/defaults/${id}.kdl`, import.meta.url), "utf8"));
  const names = { calendar: "カレンダー", files: "ファイル", mail: "Mail" };
  assert.deepEqual(appsByName((id) => names[id], "ja", ["mail", "files", "calendar"]).filter((id) => id !== "mail"), ["calendar", "files"]);
  const all = appsByName((id) => APPS[id].name, "en");
  assert.deepEqual([...all].sort(), Object.keys(APPS).sort());
  assert.equal(defaultSettings().layout.launcherCategories, true, "by category from the start");
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  for (const [label, icon] of [["By name", "byName"], ["By category", "byCategory"]]) assert.ok(ICONS[icon] && ja[label] && main.includes(`"${label}", "${icon}"`), label);
  assert.ok(all.indexOf("calendar") < all.indexOf("files") && all.indexOf("files") < all.indexOf("mail"));
});

test("apps are found by what they are for and by their category", () => {
  const found = (query) => searchState(createInitialState(), query).filter(({ type }) => type === "app");
  assert.deepEqual(found("games").map(({ targetId }) => targetId).sort(), ["burger", "burger-laos"]);
  const [tally] = found("what you spend");
  assert.equal(tally.targetId, "tally");
  assert.equal(tally.subtitle, t(APP_ABOUT.tally));
  // A name still comes before a description.
  assert.equal(found("mail")[0].targetId, "mail");
  setLanguage("ja");
  assert.ok(found("オフィス").some(({ targetId }) => targetId === "calendar"));
  setLanguage("en");
});

test("in the grid of the launcher each category has rows of its own over the whole width", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../src/styles.css"), /\.is-grid\.has-categories \{\s*grid-template-columns: repeat\(5, /);
});
