import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { COMPONENTS, appSettings, configText, defaultSettings, defaultText, exportedKdl, loadDefaults, loadSettings, saveSettings, settingsFromKdl, settingsToKdl } from "../src/config.js";
import { readKdl, writeKdl } from "../src/kdl.js";
import { nodeAt } from "../src/apps/folders.js";

const settings = {
  language: "ja",
  appearance: { theme: "dark", accent: { mode: "custom", value: "#12abef" }, wallpaper: "meadow", screenWallpapers: { login: "horn", lock: "bloom" }, wallpaperMoves: true, screenMoves: { login: false, lock: null }, display: { transparency: true, animations: false, notificationBadge: false }, pointer: { look: "contrast", size: "huge", shake: false } },
  layout: { tilingGap: 0, frame: { titlebar: false, titlebarSize: 40, focusedColor: "#3d8bff" }, bars: { statusbar: 42, dock: 70, shelf: 250 }, filesView: "list" },
  customization: { tray: ["wifi"], center: ["wifi", "theme"], dock: [], status: { left: ["app"], center: [], right: ["tray"] } },
  desktop: { appMenuMode: "lim", shelves: "left" },
};
const storage = (start = {}) => {
  const items = new Map(Object.entries(start));
  return { items, getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value), removeItem: (key) => items.delete(key) };
};

test("KDL 2.0 is read as its specification says", () => {
  const nodes = readKdl(`/- kdl-version 2
// a comment
package {
  name my-pkg; version "1.2.3"
  dependencies { lodash "^3.2.1" optional=#true alias=underscore }
}
the-matrix 1 2 \\ // goes on
  3 0x1F -1_000.5 1e3
/-gone { entire { node; } }
"two words" /-1 #null #"C:\\raw"# "a\\n\\u{1F402}" /* in /* nested */ line */ x=#false
Mod+Space { launcher; }`);
  assert.deepEqual(nodes.map(({ name }) => name), ["package", "the-matrix", "two words", "Mod+Space"]);
  assert.deepEqual(nodes[0].children[2].children[0], { name: "lodash", args: ["^3.2.1"], props: { optional: true, alias: "underscore" }, children: [] });
  assert.deepEqual(nodes[1].args, [1, 2, 3, 31, -1000.5, 1000]);
  assert.deepEqual(nodes[2].args, [null, "C:\\raw", "a\n\u{1F402}"]);
  assert.deepEqual(nodes[2].props, { x: false });
  for (const wrong of ["a {", "a }", "a true", "a \"b", "a 1b", "/* a", "a\"b\"", "a x=", "a \"\"\"\nb\n\"\"\""]) assert.throws(() => readKdl(wrong), SyntaxError, wrong);
});

test("what is written is read back the same", () => {
  const nodes = [{ name: "true", args: ["", 'q"\\\n', "#x", -2.5, true, null], props: { "a b": "=" }, children: [{ name: "-1", args: [], props: {}, children: [] }] }];
  assert.deepEqual(readKdl(writeKdl(nodes)), nodes);
});

test("settings go through the files of the programs and come back", () => {
  const texts = settingsToKdl(settings);
  assert.deepEqual(Object.keys(texts), COMPONENTS.map(({ id }) => id));
  assert.deepEqual(settingsFromKdl(texts), settings);
  assert.match(texts.aurora, /^\/- kdl-version 2\n/);
  assert.match(texts.aurora, /layout \{\n {4}gaps 0\n\}/);
  assert.match(texts["long-login"], /wallpaper "horn"/);
  assert.doesNotMatch(texts.horness, /"horn"/);
  // One broken file does not take the others with it.
  assert.equal(settingsFromKdl({ ...texts, horness: "theme {" }).layout.tilingGap, 0);
});

test("the export has a node for each program and all they have", () => {
  const texts = settingsToKdl(settings);
  const nodes = readKdl(exportedKdl(texts));
  assert.deepEqual(nodes.map(({ name }) => name), COMPONENTS.map(({ id }) => id).filter((id) => readKdl(texts[id]).length));
  for (const { name, children } of nodes) assert.deepEqual(children, readKdl(texts[name]));
});

test("former settings in JSON are taken over once", () => {
  const old = storage({ "new-desktop-mockup/appearance-v1": JSON.stringify({ theme: "dark" }), "new-desktop-mockup/layout-v1": "{", "new-desktop-mockup/language-v1": "ja" });
  const found = loadSettings(old);
  assert.deepEqual(found, { appearance: { theme: "dark" }, language: "ja" });
  saveSettings(old, found);
  assert.deepEqual([...old.items.keys()].sort(), COMPONENTS.map(({ id }) => `new-desktop-mockup/config/${id}`).sort());
  assert.deepEqual(loadSettings(old), found);
});

test("Files and the Terminal see the files as they are stored", () => {
  saveSettings(storage(), settings);
  for (const { id, path } of COMPONENTS) assert.equal(nodeAt(path).text, configText(id));
  assert.match(nodeAt("~/.config/shorthorn/horness.kdl").text, /mode "dark"/);
  readKdl(nodeAt("~/.config/shorthorn/keys.kdl").text);
});

const defaultFile = (id) => readFileSync(new URL(`../assets/defaults/${id}.kdl`, import.meta.url), "utf8");

test("the defaults are KDL files with every setting, and what the user has goes over them", async () => {
  await loadDefaults(async (id) => defaultFile(id));
  const first = defaultSettings();
  // Written out again nothing is missing: each file has all nodes that there are.
  for (const [id, text] of Object.entries(settingsToKdl(first))) {
    const names = (nodes, at = "") => nodes.flatMap(({ name, children }) => [at + name, ...names(children, `${at}${name}/`)]);
    assert.deepEqual(names(readKdl(defaultText(id))), names(readKdl(text)), id);
    assert.equal(nodeAt(`/usr/share/shorthorn/defaults/${id}.kdl`).text, defaultFile(id));
  }
  for (const [place, value] of [["tilingGap", 8], ["filesView", "icons"], ["browserTabs", "top"], ["gameSound", true], ["gameAngle", false]]) assert.equal(first.layout[place], value, place);
  assert.equal(loadSettings(storage()).layout.tilingGap, 8);
  assert.equal(first.appearance.theme, "light", "whatever the browser prefers");
  assert.doesNotMatch(readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), /prefers-color-scheme/);
  const own = loadSettings(storage({ "new-desktop-mockup/config/aurora": "layout { gaps 3; }", "new-desktop-mockup/config/horness": "theme { mode #null; }" }));
  assert.equal(own.layout.tilingGap, 3);
  assert.equal(own.layout.filesView, "icons");
  // Another default counts for those who have not chosen, and #null is a choice.
  await loadDefaults(async (id) => defaultFile(id).replace("gaps 8", "gaps 20").replace("lock-screen #null", 'lock-screen "horn"'));
  assert.equal(loadSettings(storage()).layout.tilingGap, 20);
  assert.equal(loadSettings(storage({ "new-desktop-mockup/config/horness": "wallpaper { lock-screen #null; }" })).appearance.screenWallpapers.lock, null);
  await loadDefaults(async () => { throw new Error("404"); });
  assert.deepEqual(loadSettings(storage()), {});
});

test("files under the former names of the programs are taken over", () => {
  const old = storage({ "new-desktop-mockup/config/compositor": "layout { gaps 5; }", "new-desktop-mockup/config/greeter": 'wallpaper "horn"' });
  const { layout, appearance } = loadSettings(old);
  assert.deepEqual([layout.tilingGap, appearance.screenWallpapers.login], [5, "horn"]);
  assert.deepEqual([...old.items.keys()].sort(), ["new-desktop-mockup/config/aurora", "new-desktop-mockup/config/long-login"]);
});

test("each app has a file of its own; the one they shared is parted once", () => {
  assert.equal(appSettings("burger").id, "sloppy-burger");
  assert.equal(appSettings("notes"), null);
  const shared = storage({ "new-desktop-mockup/config/apps": 'files { view "list"; }\nbrowser { tabs "side"; }' });
  assert.deepEqual(loadSettings(shared).layout, { filesView: "list", browserTabs: "side" });
  assert.deepEqual([...shared.items.keys()].sort(), ["new-desktop-mockup/config/browser", "new-desktop-mockup/config/files"]);
  assert.match(shared.getItem("new-desktop-mockup/config/files"), /^view "list"/);
});

test("the files of the defaults agree with what the parts begin with", async () => {
  const { defaultBars } = await import("../src/desktop/bars.js");
  const { defaultFrame } = await import("../src/desktop/window-frame.js");
  const { defaultPointer } = await import("../src/ui/pointer.js");
  await loadDefaults(async (id) => defaultFile(id));
  const { layout, appearance } = defaultSettings();
  assert.deepEqual(layout.bars, defaultBars());
  assert.deepEqual({ ...defaultFrame(), ...layout.frame }, defaultFrame());
  assert.deepEqual({ ...defaultPointer(), ...appearance.pointer }, defaultPointer());
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.equal(layout.shelfTilt, Number(main.match(/DEFAULT_SHELF_TILT = (\d+)/)[1]));
  assert.equal(layout.tilingGap, Number(main.match(/tilingGap: (\d+)/)[1]));
  for (const [, tilt] of css.matchAll(/--shelf-tilt, (\d+)deg/g)) assert.equal(Number(tilt), layout.shelfTilt);
});
