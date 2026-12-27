import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";

import { avatarUrl } from "../src/session/avatars.js";
import { readFileSync } from "node:fs";

import { APPS, FAVORITE_APPS } from "../src/data.js";
import { MAKER_NAME, SHORTHORN_HEAD, SHORTHORN_TEXT, makerMark, makerWord, shorthornMark } from "../src/design/brand.js";
import { hornScene } from "../src/wallpaper/horn-wallpaper.js";
import { ICONS, MELTS, SEATS, appIconArtwork, svgIcon } from "../src/design/icons.js";

// The leading melt of the first-party icons (docs/design/aurora/ICONS.md), and the
// brand colour of the flat third-party ones, which stay as they are.
const LEADING = {
  browser: "iris",
  code: "dusk",
  notes: "honey",
  music: "berry",
  terminal: "tide",
  mail: "lagoon",
  messages: "aurora",
  calendar: "berry",
  photos: "honey",
  settings: "slate",
  help: "fern",
  clock: "ember",
  player: "iris",
  archiver: "honey",
  calculator: "slate",
  sysinfo: "aurora",
  winver: "tide",
  gallery: "berry",
  monitor: "fern",
};

const BRANDS = {
  relay: ["#0f8a6d", "M7.3 8.6h9.4M7.3 12.2h5.6", '<circle cx="16.2" cy="12.2" r="1.15"'],
  blokk: ["#ffe500", "M3.6 3.6h16v16h-16z", "M8.1 7.4h7v3.7h-7z", "M8.1 12.1h7v3.7h-7z"],
  tally: ["#a4462f"],
  burger: ["#e2542b"],
  "burger-laos": ["#fbf2d6"],
};

test("every application has a symbol of its own", () => {
  const drawn = new Set();
  for (const [appId, app] of Object.entries(APPS)) {
    const markup = appIconArtwork(appId, app.glyph);
    assert.ok(markup.startsWith(`<svg class="icon app-glyph app-glyph-${appId}"`), `${appId} renders a dedicated logo`);
    assert.equal((markup.match(/<svg /g) || []).length, 1, `${appId} leaves the background to the shared tile`);
    assert.ok(markup.includes(`data-app-glyph="${appId}"`), `${appId} has its own glyph`);
    drawn.add(markup.replaceAll(/app-(?:icon|glyph)-[a-z]+[-\d]*/g, ""));
    for (const part of BRANDS[appId] || []) assert.ok(markup.includes(part), `${appId} keeps ${part}`);
  }
  assert.equal(drawn.size, Object.keys(APPS).length);
  assert.deepEqual(Object.keys(APPS).sort(), ["files", ...Object.keys(LEADING), ...Object.keys(BRANDS)].sort());
});

test("Files and plain folders have the accent colour of the user", () => {
  const app = appIconArtwork("files");
  assert.match(app, /var\(--lively-accent, #2174ea\)/, "also in a window that is not in use");
  assert.ok(!MELTS.lagoon.filter((color) => color !== "#2174ea").some((color) => app.includes(color)));
  assert.match(allStyles(), /--folder-front: var\(--system-accent\);/);
  assert.match(APPS.files.color, /^var\(--lively-accent/);
});

test("first-party symbols are cast in the melts of the system", () => {
  for (const [appId, melt] of Object.entries(LEADING)) {
    const markup = appIconArtwork(appId);
    assert.ok(MELTS[melt].some((color) => markup.includes(color)), `${appId} is led by ${melt}`);
    assert.equal(APPS[appId].color, MELTS[melt][1], `${appId} glows in the colour of its symbol`);
    const pieces = (markup.match(/<g clip-path="url\(#[^)]*-clip-\d+\)">/g) || []).length;
    assert.equal(pieces, 1, `${appId} has one piece of glass`);
    assert.match(markup, /<feGaussianBlur/, `${appId} shows what lies behind its glass`);
    // Light gathers at the lower right, away from where it enters.
    for (const [, x, y] of markup.matchAll(/<radialGradient[^>]* cx="([\d.]+)" cy="([\d.]+)"/g)) assert.ok(Number(x) > 0.5 && Number(y) > 0.5, appId);
  }
  const dock = FAVORITE_APPS.map((appId) => LEADING[appId]);
  dock.slice(1).forEach((melt, index) => assert.notEqual(melt, dock[index], "neighbours in the dock differ"));
});

test("every symbol is seated in the middle of its tile, third-party ones too", () => {
  assert.deepEqual(Object.keys(SEATS).sort(), Object.keys(APPS).sort());
  for (const [appId, [x, y, size]] of Object.entries(SEATS)) {
    assert.ok(Math.hypot(x, y) < 1.5 && size > 0.9 && size <= 1, appId);
    assert.ok(appIconArtwork(appId).includes(`translate(${12 + x} ${12 + y})`), appId);
  }
});

test("the icon design language lists the melts as they are", () => {
  const spec = readFileSync(new URL("../docs/design/aurora/ICONS.md", import.meta.url), "utf8");
  for (const [name, tones] of Object.entries(MELTS)) {
    const row = spec.split("\n").find((line) => line.toLowerCase().startsWith(`| ${name} | \`#`));
    assert.ok(row, name);
    for (const tone of tones) assert.ok(row.includes(tone), `${name} ${tone}`);
  }
});

test("all app symbols sit on the same plain tile, white or dark", () => {
  const css = allStyles();
  const material = css.slice(css.indexOf(".app-icon {"), css.indexOf("/* Wallpaper */"));
  assert.doesNotMatch(material, /gradient|inset/, "the tile has no light of its own");
  assert.match(material, /background: var\(--icon-tile-bg\);/, "white behind the coloured symbols");
  assert.match(css, /#app\[data-icon-tile="dark"\],\s*#app\[data-icon-tile="auto"\]:not\(\[data-theme="light"\]\) \{[^}]*--icon-tile-bg: var\(--tile-dark-bg\)/, "or dark, always or with the theme");
  assert.doesNotMatch(css, /\.app-icon::(before|after)/, "and nothing shines on it");
  assert.ok(material.includes("drop-shadow"), "the symbol has depth");
});

test("repeated icons have unique, completely resolved SVG paint references", () => {
  const allIds = [];
  for (const appId of [...Object.keys(APPS), "files", "browser"]) {
    const markup = appIconArtwork(appId, APPS[appId].glyph);
    const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${appId} has no duplicate IDs within one instance`);
    for (const [, reference] of markup.matchAll(/url\(#([^)]+)\)/g)) {
      assert.ok(ids.includes(reference), `${appId} resolves #${reference}`);
    }
    allIds.push(...ids);
  }
  assert.equal(new Set(allIds).size, allIds.length, "IDs stay unique across apps and repeated renders");
});

test("an unknown application keeps the generic icon fallback", () => {
  assert.equal(appIconArtwork("unknown", "mail"), svgIcon("mail"));
  assert.equal(appIconArtwork("unknown"), svgIcon("window"));
});

test("the mark is a Shorthorn: symmetrical, in one ink, with horns no longer than its ears", () => {
  const markup = shorthornMark("boot-mark");
  assert.ok(markup.startsWith('<svg class="shorthorn boot-mark"'));
  assert.ok(markup.includes('fill="currentColor"'));
  assert.doesNotMatch(markup, /Gradient|stop-color|#[0-9a-f]{6}|opacity/i, "one ink");
  assert.equal(markup.match(/<[a-z]+ /g).length, 2, "one plain shape without a line in it");
  assert.doesNotMatch(markup, /stroke|mask/);
  const numbers = SHORTHORN_HEAD.match(/-?[\d.]+/g).map(Number);
  const points = Array.from({ length: numbers.length / 2 }, (_, index) => [numbers[index * 2], numbers[index * 2 + 1]]);
  for (const [x, y] of points) assert.ok(points.some(([a, b]) => Math.abs(a - 24 + x) < 0.02 && b === y), `${x} ${y} has its mirror image`);
  const reachOf = (from, to) => Math.min(...points.filter(([, y]) => y >= from && y < to).map(([x]) => x));
  assert.ok(reachOf(4.8, 8) >= reachOf(9, 13) - 0.3, "short horns");
  assert.ok(Math.min(...points.map(([, y]) => y)) === 3.9 && points.filter(([x]) => x < 5).every(([, y]) => y >= 4.5), "that do not rise above the poll");
  // The wallpaper and the icon of osver are the same outline.
  assert.ok(appIconArtwork("winver").includes('fill-opacity="0.9"'), "dense enough to be told from the window behind");
  assert.ok(hornScene("light").includes(SHORTHORN_HEAD) && appIconArtwork("winver").includes(SHORTHORN_HEAD));
  for (const line of SHORTHORN_TEXT.split("\n")) {
    const lead = line.length - line.trimStart().length;
    assert.equal(lead * 2 + line.trim().length, 36, "the mark in block characters is centred");
  }
  assert.ok(SHORTHORN_TEXT.split("\n").slice(2).every((line) => !line.slice(12, 24).includes(" ")), "and the head is solid");
});

test("the sign for tiling is two equal columns", () => {
  const columns = [...ICONS.columns.matchAll(/x="([\d.]+)" y="5" width="([\d.]+)"/g)].map(([, x, width]) => [Number(x), Number(width)]);
  assert.equal(columns.length, 2);
  assert.equal(columns[0][1], columns[1][1]);
  assert.equal(columns[0][0], 24 - columns[1][0] - columns[1][1], "centred");
});

test("the mark of the made-up maker is one solid, mirrored shape", () => {
  const markup = makerMark();
  assert.ok(markup.startsWith('<svg class="maker-mark" viewBox="0 0 120 120" fill="currentColor"'));
  assert.equal(MAKER_NAME, "TSUBAMEX");
  assert.equal((markup.match(/<path /g) || []).length, 1);
  const points = markup.match(/ d="([^"]+)"/)[1].match(/\d+/g).map(Number);
  const corners = Array.from({ length: points.length / 2 }, (_, index) => [points[index * 2], points[index * 2 + 1]]);
  for (const [x, y] of corners) assert.ok(corners.some(([a, b]) => a === 120 - x && b === y), `${x} ${y} has its mirror image`);
  assert.ok(!markup.includes("<text"), "it does not depend on a font");
  assert.doesNotMatch(markup, /gradient|stop-color|#[0-9a-f]{3,8}|opacity=/i, "one ink");
});

test("the users have pictures cast like the app icons, with one glass piece each", () => {
  const pictures = ["sora", "nagi", "guest"].map((id) => decodeURIComponent(avatarUrl(id)));
  assert.equal(new Set(pictures).size, 3);
  for (const picture of pictures) {
    assert.doesNotMatch(picture, /undefined|NaN|<text/);
    assert.equal(picture.match(/<clipPath/g).length, 1);
    // Every colour it refers to is there.
    for (const [, name] of picture.matchAll(/url\(#([^)]+)\)/g)) assert.ok(picture.includes(`id="${name}"`), name);
  }
});

test("the maker's logo in colour has the same outline as the plain one", () => {
  const outline = (markup) => markup.match(/ d="(M60 13[^"]+)"/)[1];
  const colored = makerMark({ colored: true });
  assert.equal(outline(colored), outline(makerMark()));
  assert.match(colored, /maker-blue/);
  assert.doesNotMatch(makerMark(), /#[0-9a-f]{6}/);
});

test("the maker's name has letters of its own, in one ink unless in colour", () => {
  const plain = makerWord();
  assert.match(plain, /aria-label="TSUBAMEX"/);
  assert.equal((plain.match(/translate\(/g) || []).length, 6, "five of one stroke, and the X");
  assert.doesNotMatch(plain, /<text|#[0-9a-f]{6}|undefined/);
  assert.match(makerWord({ colored: true }), /#[0-9a-f]{6}/);
});

test("files and folders are cast like the app icons, with one glass piece each", async () => {
  const { FILE_ART, TAB_END, fileArtwork } = await import("../src/design/icons.js");
  const { FILE_ART_NAMES } = await import("../src/apps/gallery.js");
  assert.deepEqual(Object.keys(FILE_ART_NAMES), Object.keys(FILE_ART), "all are in the gallery");
  for (const name of Object.keys(FILE_ART)) {
    const markup = fileArtwork(name);
    assert.equal((markup.match(/<clipPath /g) || []).length, 1, name);
    assert.doesNotMatch(markup, /undefined|NaN|<text/, name);
    const ids = [...markup.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    assert.ok(ids.every((id) => !fileArtwork(name).includes(`id="${id}"`)), "each drawing has ids of its own");
  }
  // All closed folders have one outline and all open ones another; each kind of file has its own.
  const outline = (name, inside) => fileArtwork(name, inside).match(/<clipPath [^>]*><([^>]+)>/)[1];
  const outlines = (names, inside) => new Set(names.map((name) => outline(name, inside)));
  const folders = Object.keys(FILE_ART).filter((name) => /folder$/i.test(name));
  const files = ["note", "code", "image", "music", "play", "archive", "file"];
  assert.equal(outlines(folders.filter((name) => name !== "folder")).size, 1, "those with a sign are closed like an empty one");
  assert.notEqual(outline("folder", { inside: [] }), outline("folder", { inside: [{ name: "note" }] }), "a folder with something in it is open");
  for (const name of folders) assert.match(fileArtwork(name, { inside: [] }), /<path d="M1\.6 5\.5[^>]*fill="[^"]+"[^>]*>/, `${name}: the back with its tab stands behind the cover`);
  assert.equal(outlines(files).size, files.length);
  // Whatever looks out of a folder is seen, is no second piece of glass, and leaves the tab free.
  for (const inside of [["note"], ["note", "code"], ["image", "play", "archive"], ["music", "file", "folder"], ["note", "note", "note", "note"], ["unheard of"]]) {
    const markup = fileArtwork("folder", { inside: inside.map((name) => ({ name })) });
    assert.ok((markup.match(/<clipPath /g) || []).length === 1 && !/undefined|NaN/.test(markup), inside.join());
    const places = [...markup.matchAll(/translate\([\d.-]+ ([\d.-]+)\) scale\((0\.\d+)\)/g)].slice(0, 3).map(([, y, size]) => Number(y) + 2 * Number(size));
    assert.equal(places.length, Math.min(3, inside.length));
    assert.ok(places.every((top) => top >= TAB_END - 1), `${inside}: ${places}`);
  }
  // With an extension the kind can still be seen, in one piece of glass.
  for (const name of files) {
    const markup = fileArtwork(name, { label: "WEBM" });
    assert.ok(markup.includes(">WEBM</text>") && (markup.match(/<clipPath /g) || []).length === 1, name);
  }
  for (const name of [...folders, ...files]) assert.doesNotMatch(fileArtwork(name), /rotate|skew/, name);
  assert.match(fileArtwork("folder"), /var\(--folder-front\)/, "folders have the accent colour");
  const fronts = Object.keys(FILE_ART).filter((name) => /^[a-z]+Folder$/.test(name) && name !== "emptyFolder").map((name) => fileArtwork(name).match(/tint-(\w+)"/)[1]);
  assert.ok(fronts.length === 9 && new Set(fronts).size === 9 && !fronts.includes("folder"), "those at home each have a colour of their own");
  assert.ok(fileArtwork("nothing known").includes("file-art-file-"));
});

test("every Icon Set has a picture of each user", async () => {
  const { ICON_SETS } = await import("../src/design/icons.js");
  const pictures = ICON_SETS.flatMap((set) => ["sora", "nagi", "guest"].map((id) => decodeURIComponent(avatarUrl(id, set))));
  assert.equal(new Set(pictures).size, ICON_SETS.length * 3);
  for (const picture of pictures) {
    assert.doesNotMatch(picture, /undefined|NaN|<text/);
    for (const [, name] of picture.matchAll(/url\(#([^)]+)\)/g)) assert.ok(picture.includes(`id="${name}"`), name);
  }
});

test("things in Bevel stand on the floor: only their shadow has a tone that depends on the theme", async () => {
  const { appIconArtwork, fileArtwork, ICON_SETS } = await import("../src/design/icons.js");
  const bevel = ICON_SETS.find(({ id }) => id === "bevel");
  const markup = [...Object.keys(bevel.apps).map((id) => appIconArtwork(id, "window", bevel)), ...Object.keys(bevel.files).map((name) => fileArtwork(name, undefined, bevel))];
  for (const one of markup) assert.equal(one.match(/class="dot-shade"/g)?.length, 1);
  const { readFileSync } = await import("node:fs");
  assert.match(readFileSync(new URL("../src/design/visual-sets/bevel.css", import.meta.url), "utf8"), /\.dot-shade \{\s*fill:/);
});

test("each picture of Enamel names its own paints once and uses only those", async () => {
  const { ENAMEL_ICONS } = await import("../src/design/icon-sets/enamel.js");
  for (const kind of ["apps", "files", "users"]) for (const [name, draw] of Object.entries(ENAMEL_ICONS[kind])) {
    const art = draw("one");
    const names = [...art.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(names).size, names.length, name);
    for (const [, id] of art.matchAll(/url\(#([^)]+)\)/g)) assert.ok(names.includes(id), `${name}: ${id}`);
    assert.doesNotMatch(art, /NaN|undefined/, name);
    assert.ok(!draw("two").includes('id="one'), name);
  }
});

test("folders of the home differ in colour in Enamel, and glass has an aurora in it", async () => {
  const { ENAMEL_ICONS } = await import("../src/design/icon-sets/enamel.js");
  const homes = Object.keys(ENAMEL_ICONS.files).filter((name) => name.endsWith("Folder") && name !== "emptyFolder");
  // The first paint is that of the shadow, the second that of the back cover.
  const covers = homes.map((name) => ENAMEL_ICONS.files[name]("one").match(/<linearGradient id="one-1"[^>]*>(.*?)<\/linearGradient>/)[1]);
  assert.ok(homes.length >= 9);
  assert.equal(new Set(covers).size, homes.length);
  const { LIGHTS } = await import("../src/design/icon-sets/enamel.js");
  const lit = Object.entries(ENAMEL_ICONS.apps).filter(([, draw]) => Object.values(LIGHTS).some(([light]) => draw("one").includes(`stop-color="${light}"`) && light !== "#ffffff")).map(([name]) => name);
  assert.deepEqual(Object.keys(ENAMEL_ICONS.apps).filter((name) => !lit.includes(name)), ["winver"], "all but the logo");
});

test("the places in the sidebar of Files are in colour where the Icon Set draws them, else symbols", async () => {
  const { ICON_SETS, placeIcon, svgIcon } = await import("../src/design/icons.js");
  const { FILE_VIEWS } = await import("../src/data.js");
  const [first, enamel] = ["aurora", "enamel"].map((name) => ICON_SETS.find(({ id }) => id === name));
  for (const { id, icon } of FILE_VIEWS) {
    assert.equal(placeIcon(id, icon, first), svgIcon(icon, "", first), id);
    assert.match(placeIcon(id, icon, enamel), /class="icon place-art"/, id);
    assert.doesNotMatch(placeIcon(id, icon, enamel), /NaN|undefined/, id);
  }
});

test("Bevel, Enamel and Aquarelle have small pictures in colour for all that stands on the status bar, the other sets their symbols", async () => {
  const { barIcon, ICON_SETS, svgIcon } = await import("../src/design/icons.js");
  const { PERMISSIONS_ITEMS } = await import("../src/data.js");
  const [first, bevel] = ["aurora", "bevel"].map((name) => ICON_SETS.find(({ id }) => id === name));
  for (const name of ["columns", "wifi", "volume", "volumeX", "battery", "moon", "sunset", "theme", "globe", "stack", "slidersVertical", "desktop", ...PERMISSIONS_ITEMS.map(({ icon }) => icon)]) {
    const art = barIcon(name, bevel);
    assert.match(art, /bar-sign.*currentColor/, name);
    for (const id of ["enamel", "aquarelle"]) {
      const own = barIcon(name, ICON_SETS.find((set) => set.id === id));
      assert.match(own, /bar-sign.*fill="#/, `${id} ${name}`);
      assert.doesNotMatch(own, /undefined|NaN/, `${id} ${name}`);
    }
    assert.doesNotMatch(art, /undefined|NaN/, name);
    assert.equal(barIcon(name, first), svgIcon(name, "", first), name);
  }
});
