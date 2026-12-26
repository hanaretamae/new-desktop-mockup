import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SET_PARTS, VISUAL_SETS, designTexts, useVisualSet, visualSet } from "../src/visual-sets.js";
import { splitSelectors } from "../src/own-theme.js";
import ja from "../src/locales/ja.js";
import { setStyles, systemStyles } from "./stylesheet.mjs";

const parts = Object.values(SET_PARTS).flat();
const plain = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
// [selectors, names of the custom properties] of each rule
const rulesOf = (css) => [...plain(css).matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, text, body]) => [splitSelectors(text), [...body.matchAll(/(?:^|[\s;])--([\w-]+):/g)].map(([, name]) => name)]);
const isRoot = (selector) => /^(:root|#app(\[[^\]]+\])*( :is\(\.window, \.shelf-live-content\))?)$/.test(selector);

test("every set gives all values a set decides, and no others", () => {
  assert.equal(new Set(parts).size, parts.length);
  for (const set of VISUAL_SETS) {
    assert.ok(existsSync(new URL(`../src/visual-sets/${set.stylesheet}`, import.meta.url)), set.id);
    const rules = rulesOf(setStyles(set));
    assert.deepEqual([...new Set(rules.flatMap(([, names]) => names))].sort(), [...parts].sort(), set.id);
    // Without a theme asked for there is a value for each, so that none is ever missing.
    const always = rules.filter(([selectors]) => selectors.some((selector) => [":root", "#app", "#app :is(.window, .shelf-live-content)"].includes(selector))).flatMap(([, names]) => names);
    assert.deepEqual(parts.filter((name) => !always.includes(name)), [], set.id);
    assert.ok(rules.some(([selectors]) => selectors.some((selector) => selector.startsWith('#app[data-theme="light"]'))), "the light theme has values of its own");
    assert.ok(set.label, set.id);
  }
});

test("the styles of the system leave these values to the set", () => {
  for (const [selectors, names] of rulesOf(systemStyles())) {
    if (selectors.some(isRoot)) assert.deepEqual(names.filter((name) => parts.includes(name)), [], selectors.join());
  }
});

test("the page has the first set from the start, before the styles of the system", () => {
  const page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const [first] = VISUAL_SETS;
  const at = page.indexOf(`<link id="visual-set" rel="stylesheet" href="./src/visual-sets/${first.stylesheet}"`);
  assert.ok(at > 0 && at < page.indexOf('href="./src/styles.css"'));
  assert.equal(visualSet("nothing like it"), first.id);
  assert.equal(visualSet(undefined), first.id);
  for (const { id } of VISUAL_SETS) assert.equal(visualSet(id), id);
  for (const kind of Object.keys(SET_PARTS)) assert.ok(ja[kind], kind);
});

test("icons are sets of their own, and what one lacks comes from the first", async () => {
  const { ICON_SETS, iconSet, useIconSet, svgIcon, appIconArtwork, fileArtwork } = await import("../src/icons.js");
  const [first] = ICON_SETS;
  assert.equal(iconSet("nothing like it"), first.id);
  const plainSet = { id: "plain", symbols: { window: '<path d="M1 1h2"/>' }, apps: { files: () => "<b/>" }, files: { note: (id, facts) => `<i id="${id}" title="${facts?.label}"/>` } };
  assert.equal(useIconSet(first.id), false, "it is in use already");
  assert.equal(useIconSet("plain", [first, plainSet]), true);
  assert.ok(svgIcon("window").includes('d="M1 1h2"') && svgIcon("trash").includes(first.symbols.trash));
  assert.ok(appIconArtwork("files").includes("<b/>") && appIconArtwork("mail").includes("clipPath"));
  assert.ok(fileArtwork("note", { label: "MD" }).includes('title="MD"') && fileArtwork("folder").includes("clipPath"));
  // So do the tiles and the pointers.
  const { tileValues } = await import("../src/icons.js");
  const { cursorValue } = await import("../src/pointer.js");
  assert.deepEqual(tileValues(), tileValues(first));
  const own = tileValues({ tile: { round: "50%", dark: { bg: "#000" } } });
  assert.deepEqual([own["--tile-round"], own["--tile-dark-bg"], own["--tile-dark-ink"], own["--tile-light-bg"]], ["50%", "#000", first.tile.dark.ink, first.tile.light.bg]);
  const usual = cursorValue("default", "black", 32);
  useIconSet("other", [first, { id: "other", pointers: { shapes: { default: { spot: [0, 0], strokes: [["M1 1h9", 2]] } } } }]);
  assert.ok(cursorValue("default", "black", 32).includes(encodeURIComponent("M1 1h9")) && cursorValue("text", "black", 32).includes("16 16, text"));
  assert.equal(useIconSet(first.id), true);
  assert.equal(cursorValue("default", "black", 32), usual);
  assert.ok(!svgIcon("window").includes('d="M1 1h2"'));
});

test("each set has its design written down, and the gallery says what is its own", async () => {
  const { ICON_SETS } = await import("../src/icons.js");
  const { SOUND_SETS } = await import("../src/sounds.js");
  const { default: common } = await import("../src/design-texts/common.js");
  const { GALLERY_SECTIONS, galleryDefaults, galleryMarkup } = await import("../src/gallery.js");
  const overview = readFileSync(new URL("../docs/design/README.md", import.meta.url), "utf8");
  for (const { id, guide } of [...VISUAL_SETS, ...ICON_SETS, ...SOUND_SETS]) {
    assert.ok(existsSync(new URL(`../${guide}`, import.meta.url)), `${id}: ${guide}`);
    assert.ok(overview.includes(guide.replace("docs/design/", "")), `${guide} is in the overview`);
  }
  const linesOf = (texts) => Object.values(texts).flatMap((part) => (Array.isArray(part) ? part.flatMap(([, title, line]) => [title, line]) : Object.values(part)));
  const [first] = VISUAL_SETS;
  for (const { texts, id } of VISUAL_SETS) {
    assert.deepEqual(Object.keys(texts).sort(), Object.keys(first.texts).sort(), id);
    assert.deepEqual(Object.keys(texts.notes).sort(), Object.keys(first.texts.notes).sort(), id);
    for (const [icon] of Object.values(texts).filter(Array.isArray).flat()) assert.ok(ICON_SETS[0].symbols[icon], icon);
    for (const line of linesOf(texts)) assert.ok(ja[line], line);
  }
  for (const line of linesOf(common)) assert.ok(ja[line], line);
  const page = () => galleryMarkup(GALLERY_SECTIONS.find(({ id }) => id === "principles"), galleryDefaults());
  const other = { id: "plain", label: "Plain", texts: { ...first.texts, principles: [["file", "Paper", "All is paper."]] } };
  assert.ok(page().includes(first.texts.principles[0][1]) && !page().includes("All is paper."));
  assert.equal(useVisualSet("plain", [first, other]), true);
  assert.equal(designTexts(), other.texts);
  useVisualSet(first.id);
});

test("sets can be compared as pictures and heard without choosing them", async () => {
  const { forPreview, iconSetChoice, previewMarkup, soundPicture, soundSamples, soundSetChoice, visualSetChoice } = await import("../src/set-previews.js");
  const { SOUND_SETS } = await import("../src/sounds.js");
  const { ICON_SETS } = await import("../src/icons.js");
  const [first] = VISUAL_SETS;
  assert.match(visualSetChoice(first.id), new RegExp(`is-active" type="button" data-visual-set-choice="${first.id}"[\\s\\S]*set-preview set="${first.id}" tone="light"[\\s\\S]*tone="dark"`));
  assert.equal((iconSetChoice(first.id).match(/class="file-art"/g) || []).length, 4 * ICON_SETS.length, "the same in both halves");
  assert.match(soundSetChoice(first.id), /data-sound-set-choice="aurora"[\s\S]*sound-picture/);
  assert.match(soundSetChoice(null), /picture-sample[\s\S]*sound-picture/);
  assert.doesNotMatch(soundSetChoice(null), /<button|data-sound-set-choice/, "in the gallery only to be looked at");
  assert.doesNotMatch(soundPicture({ sounds: { startup: { strokes: [[0, 60, 1]] }, signIn: { strokes: [[0, 60, 1]] } } }), /NaN|undefined/);
  for (const { id, sounds } of SOUND_SETS) for (const name of Object.keys(sounds)) assert.ok(soundSamples().includes(`data-sound-sample="${id}:${name}"`), name);
  assert.doesNotMatch(forPreview(setStyles(first)), /:root/);
  // Whatever the picture uses is a value of a set, or one that all have.
  const drawn = readFileSync(new URL("../src/set-previews.js", import.meta.url), "utf8").match(/const DRAWING = `([\s\S]*?)`;/)[1];
  for (const [, name] of drawn.matchAll(/var\(--([\w-]+)/g)) assert.ok(parts.includes(name) || name.startsWith("round-"), name);
  assert.match(previewMarkup("dark"), /id="app"[^>]* data-theme="dark"/);
});

test("the login manager and the lock screen have sets of their own", async () => {
  const { SCREEN_PARTS, SCREEN_SETS, areaOf, screenSet, screenStyle, screenValues, useScreenSet } = await import("../src/screen-sets.js");
  const { STAGES } = await import("../src/session.js");
  const { milliseconds } = await import("../src/pace.js");
  assert.deepEqual(Object.keys(STAGES).filter((stage) => areaOf(stage) === "lock"), ["lock"]);
  assert.deepEqual(Object.keys(STAGES).filter((stage) => areaOf(stage) === "login"), ["login", "welcome", "desktop", "logout"]);
  for (const [area, sets] of Object.entries(SCREEN_SETS)) {
    const [first] = sets;
    const names = Object.values(SCREEN_PARTS[area]).flat();
    assert.deepEqual(Object.keys(first.values).sort(), [...names].sort(), area);
    for (const set of sets) {
      assert.ok(existsSync(new URL(`../${set.guide}`, import.meta.url)), set.guide);
      assert.deepEqual(Object.keys(set.values).filter((name) => !names.includes(name)), [], set.id);
    }
    for (const kind of Object.keys(SCREEN_PARTS[area])) assert.ok(ja[kind], kind);
    assert.equal(screenSet(area, "nothing like it"), first.id);
    // What a set does not say comes from the first.
    const ground = names[0];
    useScreenSet(area, "plain", [first, { id: "plain", values: { [ground]: "#123456" } }]);
    assert.deepEqual(screenValues(area), { ...first.values, [ground]: "#123456" });
    assert.ok(screenStyle(area).includes(`--${ground}:#123456;`));
    useScreenSet(area, first.id);
    assert.equal(screenValues(area)[ground], first.values[ground]);
  }
  // Scripts wait for these times on the screen they belong to.
  const view = readFileSync(new URL("../src/session-view.js", import.meta.url), "utf8");
  for (const [, name] of view.matchAll(/timeOf\("([\w]+)"/g)) assert.ok(["login", "lock"].some((area) => milliseconds(screenValues(area)[`screen-${name}`]) > 0), name);
  // Every value the styles of the screens use is in a set, and the other way round.
  const used = new Set([...systemStyles().matchAll(/var\(--(screen-[\w-]+)/g)].map(([, name]) => name).filter((name) => name !== "screen-dim"));
  const known = new Set(Object.values(SCREEN_PARTS).flatMap((kinds) => Object.values(kinds).flat()));
  assert.deepEqual([...used].filter((name) => !known.has(name)), []);
  assert.deepEqual([...known].filter((name) => !used.has(name) && !view.includes(`timeOf("${name.slice(7)}"`)), []);
});

test("a Theme Set names one set of each kind and a wallpaper", async () => {
  const { SET_KINDS, THEME_SETS, themeSetOf } = await import("../src/theme-sets.js");
  const { ICON_SETS } = await import("../src/icons.js");
  const { SOUND_SETS } = await import("../src/sounds.js");
  const { SCREEN_SETS } = await import("../src/screen-sets.js");
  const { WALLPAPERS } = await import("../src/data.js");
  const { themeSetChoice } = await import("../src/set-previews.js");
  const all = { visual: VISUAL_SETS, icon: ICON_SETS, sound: SOUND_SETS, ...SCREEN_SETS };
  assert.deepEqual([...SET_KINDS].sort(), Object.keys(all).sort());
  for (const { id, sets, wallpaper } of THEME_SETS) {
    for (const [kind, set] of Object.entries(sets)) assert.ok(all[kind].some((known) => known.id === set), `${id} ${kind}`);
    assert.ok(WALLPAPERS.some((known) => known.id === wallpaper), wallpaper);
    assert.equal(themeSetOf(sets), id);
    assert.ok(themeSetChoice(id).includes(`data-theme-set-choice="${id}"`));
  }
  assert.equal(themeSetOf({ ...THEME_SETS[0].sets, icon: THEME_SETS[1].sets.icon }), null, "a mixture is none of them");
});

test("Bevel has nothing see-through, blurred, round, shining or moving", async () => {
  const { setHas } = await import("../src/visual-sets.js");
  const css = setStyles(VISUAL_SETS.find(({ id }) => id === "bevel")).replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(css, /blur\(|url\(|rgba\(|radial-gradient|rgb\([^)]*\/ /, "no blur, lens, alpha or light");
  const values = (name) => [...css.matchAll(new RegExp(`--${name}: ([^;]+);`, "g"))].map(([, value]) => value);
  for (const name of parts.filter((part) => /^(round|radius)-|-round$/.test(part))) assert.deepEqual([...new Set(values(name))], ["0px"], name);
  for (const name of parts.filter((part) => part.startsWith("time-"))) assert.deepEqual(values(name), ["0.01s"], name);
  for (const name of ["aurora-light", "shelf-lean", "card-moves", "card-lean", "glow", "dock-zoom"]) assert.deepEqual(values(name), ["0"], name);
  assert.deepEqual([values("lg-alpha"), values("window-button-near"), values("window-button-under")], [["1"], ["1"], ["1"]]);
  // Whatever has a shadow has a hard one: no third length.
  for (const [shadow] of css.matchAll(/--(?:cast|edge)-[\w-]+: [^;]+;/g)) assert.doesNotMatch(shadow, /\dpx -?\d+px [1-9]\d*px/, shadow);
  assert.ok(setHas("animations"), "the first has all of it");
  useVisualSet("bevel");
  assert.ok(["transparency", "effects", "animations", "shelfTilt"].every((option) => !setHas(option)));
  useVisualSet(VISUAL_SETS[0].id);
});

test("every halo takes its size from the set", () => {
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const own = /burger|blokk|relay|tally|session-boot|gallery/; // brands and the screen of the start
  for (const [, selector, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    if (own.test(selector)) continue;
    for (const [, shadow] of body.matchAll(/box-shadow:([^;]*)/g)) assert.doesNotMatch(shadow, /(?:^|,|inset)\s*0 0 (?:[5-9]|\d\d+)px /, selector.trim());
  }
  for (const set of VISUAL_SETS) assert.match(setStyles(set), /--glow: [01];/, set.id);
});

test("a frame goes from the one place to the other in growing steps", async () => {
  const { framesBetween } = await import("../src/window-frames.js");
  const { hasFrames } = await import("../src/visual-sets.js");
  const [from, to] = [{ left: 20, top: 300, width: 160, height: 100 }, { left: 300, top: 50, width: 800, height: 700 }];
  const way = framesBetween(from, to, 6);
  assert.equal(way.length, 6);
  assert.deepEqual(way.at(-1), to);
  assert.ok(way[0].left > from.left && way[0].left < 60, "it begins close to where it comes from");
  const steps = way.map(({ width }, index) => width - (way[index - 1] ?? from).width);
  assert.ok(steps.every((step, index) => !index || step >= steps[index - 1]));
  assert.equal(hasFrames(), false);
  useVisualSet("bevel");
  assert.equal(hasFrames(), true);
  useVisualSet(VISUAL_SETS[0].id);
});

test("the icons of Bevel are flat dots, and all there are but the brands", async () => {
  const { ICON_SETS, appIconArtwork, fileArtwork } = await import("../src/icons.js");
  const { DOTS } = await import("../src/icon-sets/bevel.js");
  const [first, bevel] = [ICON_SETS[0], ICON_SETS.find(({ id }) => id === "bevel")];
  assert.deepEqual(Object.keys(first.apps).filter((name) => !bevel.apps[name]).sort(), ["blokk", "burger", "burger-laos", "relay", "tally"]);
  assert.deepEqual(Object.keys(first.files).filter((name) => !bevel.files[name]), []);
  const seen = new Set();
  for (const markup of [...Object.keys(bevel.apps).map((name) => appIconArtwork(name, "window", bevel)), ...Object.keys(bevel.files).map((name) => fileArtwork(name, undefined, bevel))]) {
    assert.doesNotMatch(markup, /Gradient|filter|opacity|undefined|NaN/);
    for (const [, color] of markup.matchAll(/fill="(#\w+)"/g)) assert.ok(Object.values(DOTS).includes(color), color);
    seen.add(markup.replace(/^<svg[^>]*>/, ""));
  }
  assert.equal(seen.size, Object.keys(bevel.apps).length + Object.keys(bevel.files).length, "each looks different");
  assert.notEqual(fileArtwork("note", { label: "MD" }, bevel), fileArtwork("note", { label: "TXT" }, bevel));
});

test("a design without animations does not stop the apps of other makers", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const main = read("../src/main.js");
  const own = main.match(/function makersReducedMotion\(\) \{[^}]*\}/)[0];
  assert.match(own, /ui\.display\.animations/);
  assert.doesNotMatch(own, /setHas/);
  assert.match(main, /installBurger\(\{[^}]*reduced: makersReducedMotion,/);
  const css = read("../src/styles.css");
  const stop = css.match(/#app#app#app\.no-animations [^{]*\{\s*transition-duration: 0s/)[0];
  for (const app of ['="blokk"', '="relay"', '="tally"', '^="burger"']) assert.equal(stop.split(`[data-app-id${app}]`).length, 4, app);
  assert.equal(stop.split(".is-still-design").length, 4);
});

test("no list in :is() or :where() has a pseudo-element, which would match nothing", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const folder = new URL("../src/visual-sets/", import.meta.url);
  const sheets = readdirSync(folder).filter((name) => name.endsWith(".css")).map((name) => new URL(name, folder));
  for (const sheet of [...sheets, new URL("../src/styles.css", import.meta.url)]) {
    assert.doesNotMatch(readFileSync(sheet, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""), /:(?:is|where)\([^(){}]*::/, sheet.pathname);
  }
});

test("a field and a button on a screen have an ink that goes with their ground, in every theme", async () => {
  const { SCREEN_SETS, screenValues } = await import("../src/screen-sets.js");
  for (const area of ["login", "lock"]) {
    for (const set of SCREEN_SETS[area]) {
      const values = screenValues(area, set);
      // Either both follow the theme, or neither does.
      for (const part of ["field", "button"]) assert.equal(values[`screen-${part}-bg`].includes("var("), values[`screen-${part}-ink`].includes("var("), `${set.id}: ${part}`);
    }
  }
  const css = systemStyles();
  assert.match(css, /\.session-password \{[^}]*color: var\(--screen-field-ink\)/);
  assert.match(css, /\.session-password::placeholder \{[^}]*var\(--screen-field-ink\)/);
});

test("the title of a window in Bevel keeps its plate under the pointer, and is pushed in while its menu is open", () => {
  const css = plain(setStyles(VISUAL_SETS.find(({ id }) => id === "bevel")));
  for (const [, selectors, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    if (selectors.includes(".window-app-button") && selectors.includes(":hover")) assert.doesNotMatch(body, /background: none/, selectors);
  }
  assert.match(css, /\.window-app-button[^{}]*\.is-menu-open\) \{[^}]*var\(--app-card-shadow\)/);
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /function closePopover\(\) \{[^}]*markMenuButton\(null\)/);
});

test("Aquarelle draws no glass, and has orange only where the pointer or the keyboard is", () => {
  const css = plain(setStyles(VISUAL_SETS.find(({ id }) => id === "aquarelle")));
  assert.doesNotMatch(css, /(?:^|[\s;])(?:-webkit-)?backdrop-filter: (?!none)/);
  assert.match(css, /--glow: 0;/);
  for (const [, selectors, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    if (/#f5b75a|#f0a030|#e0922a|#d98a1c/.test(body)) assert.match(selectors, /:hover|:focus|\.browser-tab/, selectors);
  }
});

test("in Aquarelle the bar of a window travels, and the entry that was chosen outlives its menu", async () => {
  const { barFlight } = await import("../src/window-frames.js");
  const { setMoves } = await import("../src/visual-sets.js");
  const [start, end] = barFlight({ left: 10.4, top: 20, width: 100 }, { left: 300, top: 50, width: 800 }, 30);
  assert.deepEqual([start.transform, start.width, start.height], ["translate(10px, 20px)", "100px", "30px"]);
  assert.deepEqual([end.transform, end.width, end.height], ["translate(300px, 50px)", "800px", "30px"]);
  for (const { id } of VISUAL_SETS) {
    useVisualSet(id);
    assert.deepEqual([setMoves("bar"), setMoves("choice")], [id === "aquarelle", id === "aquarelle"], id);
  }
  useVisualSet(VISUAL_SETS[0].id);
  // Nothing of the time took longer than a fifth of a second.
  const css = plain(setStyles(VISUAL_SETS.find(({ id }) => id === "aquarelle")));
  for (const name of ["press", "short", "move"]) assert.ok(Number(css.match(new RegExp(`--time-${name}: ([\\d.]+)s`))[1]) <= 0.2, name);
});

test("the button that shows the desktop has a picture where the design or the user wants it", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const { VISUAL_SETS } = await import("../src/visual-sets.js");
  assert.deepEqual(VISUAL_SETS.filter(({ desktopButton }) => desktopButton).map(({ id }) => id), ["aquarelle", "bevel"]);
  assert.match(read("../src/main.js"), /ui\.desktopButton === "always" \|\| \(ui\.desktopButton === "auto" && hasDesktopButton\(\)\)/);
  assert.match(read("../src/config.js"), /"bar\/show-desktop", "layout\/desktopButton"/);
  assert.match(read("../src/styles.css"), /\.has-desktop-button \.statusbar-show-desktop-edge::before \{\s*content: none/);
});

test("nothing lies over the scroll bar of a window", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /#app \.window-resize:is\(\[data-resize-dir="e"\], \[data-resize-dir="w"\]\) \{\s*width: max\(6px, var\(--window-border\)\);/);
  assert.match(css, /#app \.shelf\.is-passed :is\(\.shelf-scroll, \.shelf-groups\) \{\s*pointer-events: none;/);
});

test("the sets stand in the same order everywhere", async () => {
  const [{ ICON_SETS }, { SOUND_SETS }, { THEME_SETS }, { SCREEN_SETS }] = await Promise.all(["icons", "sounds", "theme-sets", "screen-sets"].map((name) => import(`../src/${name}.js`)));
  for (const sets of [VISUAL_SETS, ICON_SETS, SOUND_SETS, THEME_SETS, SCREEN_SETS.boot, SCREEN_SETS.login, SCREEN_SETS.lock]) assert.deepEqual(sets.map(({ id }) => id), ["aurora", "pebble", "enamel", "aquarelle", "bevel"]);
});

test("Enamel coats everything in the accent, and clipboard cards have the inks of a page by day", () => {
  const css = readFileSync(new URL("../src/visual-sets/enamel.css", import.meta.url), "utf8");
  const tints = [...css.matchAll(/--lg-tint: ([^;]+);/g)].map(([, value]) => value).filter((value) => !value.startsWith("inherit"));
  assert.equal(tints.length, 4);
  for (const tint of tints) assert.match(tint, /^from oklch\(from var\(--system-accent\) .* r g b$/);
  assert.match(css, /\[data-theme="light"\] :is\([^)]*\.shelf-card-clip:not\(\.has-image\)\),[^{]*\{[^}]*--ink: #0c121d;/);
});

test("sets with a light page for code give its numbers and tabs dark inks", () => {
  for (const id of ["pebble", "enamel", "aquarelle"]) {
    const css = readFileSync(new URL(`../src/visual-sets/${id}.css`, import.meta.url), "utf8");
    assert.match(css, /\[data-theme="light"\] \.code-gutter \{\s*color: #[4-6][0-9a-f]{5} !important;/, id);
  }
});

test("Enamel has an aurora and thick pictures, and hides only the light under the pointer", () => {
  const css = readFileSync(new URL("../src/visual-sets/enamel.css", import.meta.url), "utf8");
  assert.match(css, /--aurora-light: 1;/);
  assert.match(css, /--card-moves: 1;/);
  assert.doesNotMatch(css, /aurora-light\) \{|\.on-aurora \{\s*background/, "nothing covers it");
});

test("the pictures of the screens have white words on a wallpaper that is dark in both themes", async () => {
  const { screenSetChoice } = await import("../src/set-previews.js");
  assert.match(screenSetChoice("lock", "aurora", "stage"), /data-tone="light" style="[^"]*--session-tone:255 255 255"/);
  assert.doesNotMatch(screenSetChoice("lock", "aurora", "bloom"), /--session-tone:255/);
});

test("the buttons of a maximized window have the colours of the design in the status bar", () => {
  const base = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  for (const name of ["close", "minimize", "maximize"]) assert.ok(!base.includes(`\n.window-controls:hover .win-${name} {`), name);
  assert.match(base, /\.statusbar-window-controls:hover \.win-control \{[^}]*var\(--system-accent\)/);
  for (const { id, stylesheet } of VISUAL_SETS.slice(1)) {
    const css = readFileSync(new URL(`../src/visual-sets/${stylesheet}`, import.meta.url), "utf8");
    assert.match(css, /\.statusbar \.statusbar-window-controls \.win-control[^{]*\{[^}]*background: [^;]*!important/, id);
  }
});

test("the mark at the edge that shows the desktop lies in the status bar", () => {
  // It is drawn in a box that is higher than the bar, so a place in percent would be below it.
  for (const { id, stylesheet } of VISUAL_SETS) {
    const css = readFileSync(new URL(`../src/visual-sets/${stylesheet}`, import.meta.url), "utf8");
    for (const [, value] of css.matchAll(/--desktop-edge: ([^;]*);/g)) assert.match(value, /\/ 100% 42px no-repeat|var\(--statusbar-height\)/, id);
  }
});

test("Enamel: window buttons take two thirds of the bar, and the permissions in use are a lit pane", () => {
  const css = readFileSync(new URL("../src/visual-sets/enamel.css", import.meta.url), "utf8");
  assert.match(css, /\.titlebar \{\s*--window-button-size: round\(calc\(var\(--titlebar-size\) \* 0\.68\), 2px\);/);
  assert.match(css, /\.permission-summary \{[^}]*border-radius: 3px;/);
});
