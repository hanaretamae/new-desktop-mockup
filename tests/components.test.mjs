import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";
import { readFileSync } from "node:fs";
import { APPS, APP_ABOUT } from "../src/data.js";
import { menuPlace } from "../src/ui/select.js";
import { attributes, backButton, choice, closeButton, levelSlider, menuHead, menuItem, menuItems, pushButton, seekBar, segment, settingRow, slider, stepButton, switchButton, textField, toolButton, optionList, popupCard, trayItem } from "../src/ui/components.js";
import { GALLERY_SECTIONS, galleryDefaults, galleryMarkup, nextGalleryIcon } from "../src/apps/gallery.js";
import { FILE_ART, ICONS } from "../src/design/icons.js";
import ja from "../src/locales/ja.js";

const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");

test("attributes leave out what is off and escape what is given", () => {
  assert.equal(attributes({ "data-a": 0, disabled: true, title: null, hidden: false }), ' data-a="0" disabled');
  assert.equal(attributes({ title: '"<b>' }), ' title="&quot;&lt;b&gt;"');
});

test("a push button has one look per tone", () => {
  assert.equal(pushButton({ label: "A & B" }), '<button class="push-button" type="button">A &amp; B</button>');
  assert.match(pushButton({ label: "Go", tone: "main", large: true, icon: "play" }), /class="push-button is-main is-large".*<svg/);
  assert.match(pushButton({ label: "Go", tone: "danger", attrs: { disabled: true } }), /is-danger" type="button" disabled>/);
});

test("many options go into a pull-down menu", () => {
  const options = ["A", "B", "C", "D"].map((text) => ({ text, active: text === "C", attrs: { "data-x": text } }));
  assert.match(choice({ label: "L", options: options.slice(0, 3) }), /menu-mode-segment/);
  assert.match(choice({ label: "L", options: ["Light", "Dark", "System dark"].map((text) => ({ text })) }), /select-button/, "long names, too");
  const select = choice({ label: "L", options });
  assert.match(select, /class="select-button"[^>]*aria-label="L: C"/);
  assert.match(select, /class="menu-item is-active"[^>]*role="menuitemradio" data-x="C" aria-checked="true"/);
  assert.equal(select.match(/aria-checked="false"/g).length, 3);
});

test("the menu lies with the chosen option over the button, within the window", () => {
  const view = { width: 800, height: 600 }, menu = { width: 200, height: 150 };
  assert.deepEqual(menuPlace({ right: 500, top: 300 }, menu, 40, view), { left: 300, top: 260 });
  assert.deepEqual(menuPlace({ right: 100, top: 590 }, menu, 0, view), { left: 8, top: 442 });
});

test("a window has its glass from the first frame", () => {
  const css = allStyles();
  for (const name of ["windowOpenIn", "windowWorkspaceIn"]) assert.doesNotMatch(css.match(new RegExp(`@keyframes ${name} \\{[\\s\\S]*?\\n\\}`))[0], /opacity/, "a fading window shows no glass");
});

test("glass blurs more towards the middle, but always a little", () => {
  const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
  const css = allStyles();
  const edge = Number(css.match(/--glass-edge-blur: (\d+)px/)[1]);
  const filter = read("index.html").match(/<filter id="transition-glass"[\s\S]*?<\/filter>/)[0];
  const blurs = [...filter.matchAll(/in="(?:SourceGraphic|filled)" stdDeviation="(\d+)"/g)].map(([, size]) => Number(size));
  assert.ok(edge > 0);
  assert.deepEqual([...blurs].sort((x, y) => x - y), blurs, "stronger from step to step");
  assert.equal(blurs.length, 2);
  assert.equal([...filter.matchAll(/<feGaussianBlur/g)].length, 3, "one mask for both, as blurs are what costs");
  for (const [, table] of filter.matchAll(/tableValues="([^"]+)"/g)) {
    const values = table.split(" ").map(Number);
    assert.deepEqual([values[0], values.at(-1)], [0, 1]);
    assert.deepEqual([...values].sort((x, y) => x - y), values, "no way back");
  }
  assert.match(filter, /<feMergeNode in="SourceGraphic" \/>\s*<feMergeNode in="middle" \/>\s*<feMergeNode in="strong" \/>/, "the slight blur lies below");
  assert.doesNotMatch(css, /backdrop-filter:[^;]*url\(#transition-glass/, "all glass follows the material that is set");
  for (const [, before] of css.matchAll(/--glass-lens(?:-small)?: ([^;]*?)url\(#transition-glass/g)) assert.equal(before.trim(), "blur(var(--glass-edge-blur))");
});

test("no clear glass lies on glass", () => {
  const css = allStyles();
  const [, rule] = css.match(/#app#app#app :is\(\s*\.files-sidebar[^{]+\{([^}]+)\}/);
  assert.match(rule, /background: var\(--pick-bg\)/);
  const picks = [...css.matchAll(/--pick-bg: ([^;]+);/g)];
  assert.equal(picks.length, 2, "dark and light");
  for (const [, look] of picks) assert.match(look, /var\(--system-accent\)/, "tinted");
  for (const [, look] of css.matchAll(/#app(?:\[data-theme="light"\][^{]*)? \{[^}]*--glass-rim[^}]*--button-plain:([^;]+);/g)) assert.doesNotMatch(look.split("linear-gradient")[1], /transparent|rgb\([^)]*\//, "plain buttons are solid below their light");
  assert.equal([...css.matchAll(/--knob-glass:/g)].length, 2, "knobs of glass in dark and light");
  assert.doesNotMatch(css.match(/\n\.launcher-palette \{([^}]+)\}/)[1], /backdrop-filter/, "the panel of the launcher is the glass");
});

test("a menu is parted into groups", () => {
  const menu = menuItems([{ label: "A", icon: "copy" }, null, { label: "B" }], (index) => ({ "data-i": index }));
  assert.match(menu, /data-i="0".*menu-icon.*menu-separator.*data-i="2"/);
  assert.equal(menu.match(/menu-icon/g).length, 1);
});

test("buttons with only an icon differ by their shape", () => {
  assert.match(closeButton({ label: "Close" }), /class="tool-button is-round".*title="Close"/);
  assert.match(closeButton({ label: "Close", shape: "corner", className: "x", attrs: { "data-a": 1 } }), /class="tool-button is-corner x" type="button".*data-a="1"/);
  assert.notEqual(stepButton({ step: -1, label: "S" }), stepButton({ step: 1, label: "S" }));
  assert.match(backButton({ text: "Home" }), /class="tool-button is-named".*<span>Home</);
  assert.match(toolButton({ icon: "x", label: "Go", attrs: { title: "Desk" } }), /aria-label="Go" title="Desk"/);
});

test("controls tell their state and their name", () => {
  assert.match(switchButton({ label: "S", on: true }), /class="mock-toggle is-on".*role="switch".*aria-checked="true" aria-label="S"/);
  assert.match(switchButton({ label: "S", on: undefined }), /aria-checked="false"/);
  const options = segment({ label: "L", options: [{ text: "One", active: true }, { text: "Two", icon: "list", disabled: true }] });
  assert.match(options, /is-active" type="button" aria-pressed="true">One</);
  assert.match(options, /aria-pressed="false" disabled aria-label="Two" title="Two"><svg/);
  assert.match(toolButton({ icon: "eye", label: "Look" }), /^<button class="tool-button" type="button" aria-label="Look" title="Look">/);
  assert.match(toolButton({ icon: "eye", label: "Look", active: true }), /aria-pressed="true"/);
  assert.match(slider({ label: "L", value: 4, max: 9, unit: "px" }), /--seek-progress:0\.4444[\s\S]*max="9" step="1" value="4" aria-label="L">[\s\S]*<output>4px</);
  assert.match(textField({ label: "Name" }), /aria-label="Name"/);
  assert.match(settingRow({ title: "T", unavailable: true }), /class="setting-row is-unavailable"><span><strong>T<\/strong><\/span></);
});

test("apps take their controls from the shared parts", () => {
  assert.doesNotMatch(main, /class="(mock-toggle|menu-mode-option|push-button|tool-button|setting-slider|level-slider|player-seek|menu-item|search-field|control-toggle|picture-option|tray-item|popup-card|popup-head|popover-head)/, "no control is written out by hand");
});

test("the gallery is an app that shows every shared part, all icons and all apps", () => {
  assert.ok(APPS.gallery);
  const all = GALLERY_SECTIONS.map((section) => galleryMarkup(section, galleryDefaults())).join("");
  for (const part of ["push-button is-main", "push-button is-danger", "is-large", "tool-button", "mock-toggle", "mock-toggle is-on\" type=\"button\" role=\"switch\" disabled", "menu-mode-option", "setting-slider", "level-slider", "player-seek", "search-field", "context-menu", "menu-item is-danger", "menu-separator", "text-field", "setting-row", "help-card", "control-toggle is-on", "tray-item is-active", "popup-card", "popup-row is-wide", "option-list", "color-field", "popover-head", "gallery-scroll", "wait-ring is-large", "class=\"check\"", "radio-group", "text-area", "form-field", "number-field", "date-field", "combo-field", "data-table", "tree-view", "disclosure", "class=\"way\"", "page-note", "empty-state", "dialog-card", "progress-bar\"", "progress-bar is-open", "browser-tabs", "code-tabs", "picture-option", "data-icon-tile-choice", "sidebar-row", "eyebrow", "<kbd>"]) {
    assert.ok(all.includes(part), part);
  }
  for (const name of Object.keys(ICONS)) assert.ok(all.includes(`data-gallery-zoom="symbol:${name}"`), name);
  for (const id of Object.keys(APPS)) assert.ok(all.includes(`data-app-glyph="${id}"`), id);
  assert.doesNotMatch(all, /undefined|\[object/);
});

test("bars show how far they are, menu entries what they do", () => {
  const bar = seekBar({ label: "L", value: 30, max: 120, start: "0:30", end: "2:00", playing: true, className: "mini" });
  assert.match(bar, /class="player-seek mini is-playing"/);
  assert.match(bar, /--seek-progress:0\.2500/);
  assert.match(seekBar({ label: "L", value: 5, max: 0 }), /--seek-progress:0\.0000/, "nothing to play");
  assert.match(levelSlider({ label: "L", icon: "sun", value: 60, min: 20 }), /--level:0\.5".*min="20" max="100" value="60"/);
  assert.match(menuItem({ label: "Go", hint: "⌘G", icon: "x", danger: true, disabled: true }), /^<button class="menu-item is-danger" type="button" role="menuitem" disabled><span class="menu-icon">.*⌘G/);
  assert.doesNotMatch(menuItem({ label: "Go" }), /menu-icon|menu-hint|disabled/);
});

test("a popup is built in one order, and only what can be switched has a state", () => {
  const card = popupCard({ icon: "wifi", title: "N", note: "S", control: "<b>c</b>", body: "<b>b</b>", actions: "<b>a</b>", hint: "H" });
  assert.match(card, /popup-icon is-on[\s\S]*<strong>N<\/strong><small>S<\/small>[\s\S]*<b>c<\/b>[\s\S]*<b>b<\/b>[\s\S]*popup-actions"><b>a<\/b>[\s\S]*popup-hint">H/);
  assert.doesNotMatch(popupCard({ icon: "wifi", on: false, title: "N", note: "S" }), /is-on|popup-actions|popup-hint/);
  assert.match(trayItem({ icon: "wifi", label: "W", on: false }), /class="tray-item is-off".*aria-pressed="false"/);
  assert.doesNotMatch(trayItem({ icon: "battery", label: "B" }), /is-off|is-active|aria-pressed/);
  assert.match(optionList({ label: "L", options: [{ text: "A", active: true }, { text: "B" }] }), /role="radiogroup".*role="radio" aria-checked="true".*aria-checked="false"/);
});

test("the theme can be switched on every page of the gallery", () => {
  for (const section of GALLERY_SECTIONS) assert.match(galleryMarkup(section, { ...galleryDefaults(), theme: "dark" }), /data-gallery-choice="theme:auto" aria-pressed="false"[\s\S]*data-gallery-choice="theme:light" aria-pressed="false"[\s\S]*data-gallery-choice="theme:dark" aria-pressed="true"/, section.id);
  assert.doesNotMatch(galleryMarkup(GALLERY_SECTIONS[0], galleryDefaults()), /data-theme-mode/, "the desktop keeps its theme");
});

test("every icon can be enlarged, and the next one follows", () => {
  const first = "app:files";
  const seen = new Set();
  for (let id = first; !seen.has(id); id = nextGalleryIcon(id, 1)) seen.add(id);
  assert.equal(seen.size, Object.keys(APPS).length + Object.keys(FILE_ART).length + Object.keys(ICONS).length);
  assert.equal(nextGalleryIcon(nextGalleryIcon(first, -1), 1), first);
  const icons = GALLERY_SECTIONS.find(({ id }) => id === "icons");
  const state = { ...galleryDefaults(), zoom: "symbol:bell", zoomSize: 300 };
  assert.match(galleryMarkup(icons, state), /gallery-zoom-stage" style="--zoom:300px"/);
  assert.doesNotMatch(galleryMarkup(icons, galleryDefaults()), /gallery-zoom-stage/);
  assert.doesNotMatch(galleryMarkup(GALLERY_SECTIONS[0], state), /gallery-zoom-stage/);
});

test("the colours in the gallery are those of the stylesheet, its texts are translated", () => {
  const css = allStyles();
  const source = readFileSync(new URL("../src/apps/gallery.js", import.meta.url), "utf8");
  for (const [, token] of source.matchAll(/"(--[a-z0-9-]+)"/g)) assert.ok(css.includes(`${token}:`), token);
  for (const { label, title } of GALLERY_SECTIONS) for (const value of [label, title]) assert.ok(ja[value], value);
  const icons = [...source.matchAll(/icon: "(\w+)"/g), ...source.matchAll(/^  \["([a-z]\w*)", "[A-Z]/gm)].map(([, name]) => name);
  assert.ok(icons.length > 10);
  for (const name of icons) assert.ok(ICONS[name], name);
});

test("a pull-down menu goes back into its button when it closes", () => {
  const css = allStyles();
  assert.match(css, /\.select-menu\[popover\] \{\s*transition:[^}]*opacity[^}]*display var\(--time-short\) allow-discrete, overlay var\(--time-short\) allow-discrete/);
  assert.match(css, /\.select-menu\[popover\]:not\(:popover-open\) \{\s*opacity: 0;\s*scale: 0\.9;\s*pointer-events: none;/);
});

test("no two samples of the gallery share a value", () => {
  for (const section of GALLERY_SECTIONS) {
    const markup = galleryMarkup(section, galleryDefaults());
    for (const kind of ["switch", "range", "tile"]) {
      // Tiles are drawn once for each theme, of which one is to be seen.
      const names = [...markup.matchAll(new RegExp(`data-gallery-${kind}="([^"]+)"`, "g"))].map(([, name]) => name);
      const shown = kind === "tile" ? [...new Set(names)] : names;
      assert.equal(new Set(shown).size, shown.length, `${section.id} ${kind}`);
    }
    const options = [...markup.matchAll(/data-gallery-choice="([^"]+)"/g)].map(([, option]) => option);
    assert.equal(new Set(options).size, options.length, section.id);
  }
});

test("a menu entry that is off leaves no room for its check mark", () => {
  const off = menuItem({ label: "L", checked: false });
  assert.match(off, /role="menuitemcheckbox" aria-checked="false"><span class="menu-label">L<\/span><\/button>/);
  assert.match(menuItem({ label: "L", checked: true }), /aria-checked="true"><span class="menu-label">L<\/span><span class="menu-icon menu-check">/);
});

test("every app has a sentence for its details, also in Japanese", () => {
  assert.deepEqual(Object.keys(APP_ABOUT).sort(), Object.keys(APPS).sort());
  for (const text of Object.values(APP_ABOUT)) assert.ok(ja[text], text);
});

test("the name at the top of a menu is a button only where it opens details", () => {
  assert.match(menuHead("files", "Files"), /^<div/);
  assert.match(menuHead("files", "Files", { hint: "About Files", attrs: { "data-app-about": "true" } }), /^<button class="menu-item popover-menu-head"[^>]* data-app-about="true"[^>]* aria-label="About Files"/);
});

test("a level follows the hand without lagging or stepping", async () => {
  const { levelSlider } = await import("../src/ui/components.js");
  assert.match(levelSlider({ label: "Volume", icon: "volume", value: 40 }), /<input type="range" step="any"/, "in between whole figures as well");
  const { systemStyles } = await import("./stylesheet.mjs");
  assert.match(systemStyles(), /\.level-slider:active :is\(\.level-fill, \.level-light\) \{\s*transition-duration: 0s;/);
  // At #app the value would have every element computed again with each movement.
  const main = (await import("node:fs")).readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(main, /els\.app\.style\.setProperty\("--screen-dim"/);
});

test("no constant hides the function it is made with", () => {
  // Such a line fails only when it runs: the lists of the launcher could not be opened.
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const hidden = [...main.matchAll(/^\s+(?:const|let) (\w+) = ([\s\S]{0,160}?);/gm)].filter(([, name, value]) => new RegExp(`(?<![.\\w"'\`-])${name}\\(`).test(value));
  assert.deepEqual(hidden.map(([, name]) => name), []);
});

test("the gallery shows the logo, all wallpapers, the status bar and the title bar of the design", async () => {
  const { WALLPAPERS } = await import("../src/data.js");
  const { ja } = { ja: (await import("../src/locales/ja.js")).default };
  const page = (id) => galleryMarkup(GALLERY_SECTIONS.find((section) => section.id === id), galleryDefaults());
  const wallpapers = page("wallpapers");
  for (const { id } of WALLPAPERS) assert.ok(wallpapers.includes(`data-scene="${id}"`), id);
  assert.doesNotMatch(wallpapers, /undefined/, "each has a line about it");
  const bars = galleryMarkup(GALLERY_SECTIONS.find(({ id }) => id === "statusbar"), { ...galleryDefaults(), barSample: (playing) => (playing ? "BAR WITH MUSIC" : "BAR") });
  assert.match(bars, /data-bar-sample="quiet">BAR<[\s\S]*data-bar-sample="playing">BAR WITH MUSIC</, "the bar of the desktop, not one written for the gallery");
  assert.match(page("decorations"), /<set-preview [^>]*>[\s\S]*class="titlebar"[\s\S]*window-menubar[\s\S]*window-app-button is-menu-open/, "real windows, with their bar of menus");
  assert.match(page("icons"), /class="gallery-logo"><svg class="shorthorn/);
  const source = readFileSync(new URL("../src/apps/gallery.js", import.meta.url), "utf8");
  for (const [, line] of source.slice(source.indexOf("const WALLPAPER_NOTES"), source.indexOf("const wallpaperSample")).matchAll(/: "([^"]+)"/g)) assert.ok(ja[line], line);
});

test("the round ring of the Aurora screens is not exchanged by a Visual Set", async () => {
  const { readFileSync } = await import("node:fs");
  const { waitRing: ring } = await import("../src/ui/components.js");
  assert.match(ring({ round: true }), /class="wait-ring is-round"/);
  assert.doesNotMatch(ring(), /is-round/);
  for (const id of ["pebble", "enamel", "aquarelle", "bevel"]) {
    const css = readFileSync(new URL(`../src/design/visual-sets/${id}.css`, import.meta.url), "utf8");
    assert.ok(css.includes(".wait-ring:not(.is-round)"));
    assert.doesNotMatch(css, /\.wait-ring(?!:not\(\.is-round\))/);
  }
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  for (const [call] of view.matchAll(/waitRing\([^;`]*?\}\)/g)) assert.match(call, /round: /);
});

test("a bar for loading says how far it is, or that nobody knows", async () => {
  const { progressBar } = await import("../src/ui/components.js");
  assert.match(progressBar({ label: "L", value: 30, max: 120 }), /role="progressbar" style="--done:0\.250" aria-label="L" aria-valuemin="0" aria-valuemax="120" aria-valuenow="30"/);
  assert.match(progressBar({ label: "L", value: 0 }), /class="progress-bar" [^>]*aria-valuenow="0"/);
  const open = progressBar({ label: "L" });
  assert.match(open, /class="progress-bar is-open"/);
  assert.doesNotMatch(open, /aria-value|--done/);
});

test("what fails to load stops where it was, says why, and offers a way on", async () => {
  const { loadStatus, progressBar, waitFailed } = await import("../src/ui/components.js");
  const bar = progressBar({ label: "L", value: 64, failed: "No <net>" });
  assert.match(bar, /class="progress-bar is-failed" [^>]*--done:0\.640/);
  assert.match(bar, /aria-valuenow="64" aria-valuetext="No &lt;net&gt;"/);
  assert.match(progressBar({ label: "L", value: 100 }), /class="progress-bar is-done"/);
  assert.match(progressBar({ label: "L", failed: "x" }), /class="progress-bar is-failed"/, "nothing runs on");
  const failed = loadStatus({ label: "a<b", value: 64, note: "Lost", failed: true, action: "<button></button>" });
  assert.match(failed, /class="load-status is-failed"><strong>a&lt;b<\/strong>.*<p role="alert">Lost<\/p><button>/);
  const running = loadStatus({ label: "a", value: 10, note: "10%" });
  assert.match(running, /role="status">10%/);
  assert.doesNotMatch(running, /is-failed|aria-valuetext/);
  assert.match(waitFailed({ size: "large" }), /class="wait-failed is-large" aria-hidden="true"/);
});

test("the tabs of the browser, of Orbit Code and of the gallery are one part", async () => {
  const { tabList, pageTabs } = await import("../src/ui/components.js");
  const list = tabList({ label: "Tabs", tabs: [{ title: "A <b>", color: "red", active: true, attrs: { "data-x": 1 }, close: { label: "Close A", attrs: { "data-y": 1 } } }, { title: "B", color: "blue" }] });
  assert.match(list, /role="tablist" aria-label="Tabs" aria-orientation="horizontal"><div class="browser-tab is-active">\s*<button class="browser-tab-main" type="button" role="tab" aria-selected="true" data-x="1" title="A &lt;b&gt;"/);
  assert.equal(list.match(/browser-tab-close/g).length, 1, "only where it can be closed");
  assert.match(pageTabs({ label: "Tabs", tabs: [{ title: "a.js", active: true }] }), /class="code-tab is-active" type="button" role="tab" aria-selected="true">a\.js</);
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(main, /class="(browser-tab|code-tab)/);
});

test("a copy for the gallery keeps the look of a part and none of what the desktop finds it by", async () => {
  const { isKept } = await import("../src/ui/still-copy.js");
  for (const name of ["class", "style", "hidden", "aria-label", "data-status-zone", "data-ink", "data-material", "data-island-side"]) assert.ok(isKept(name), name);
  for (const name of ["id", "title", "aria-controls", "data-tray-action", "data-control-detail", "data-status-app-menu", "data-status-win-action", "data-merged"]) assert.ok(!isKept(name), name);
  const source = readFileSync(new URL("../src/ui/still-copy.js", import.meta.url), "utf8");
  assert.match(source, /copy\.setAttribute\("inert", ""\)/);
});
