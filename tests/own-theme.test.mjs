import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";

import { ownRootSelectors, ownSetSelectors, ownThemeSelectors, splitSelectors } from "../src/design/own-theme.js";

const without = ":where(:not([data-own-theme], [data-own-theme] *))";
const only = ":where([data-own-theme], [data-own-theme] *)";

test("lists of selectors are split only between selectors", () => {
  assert.deepEqual(splitSelectors("a, b:is(c, d:not(e, f)) g, [x=\"1,2\"]"), ["a", "b:is(c, d:not(e, f)) g", "[x=\"1,2\"]"]);
});

test("a rule for a theme passes by windows with their own and gets a twin for them", () => {
  assert.equal(ownThemeSelectors('#app[data-theme="dark"] .window .x::before'), `#app[data-theme="dark"] .window .x${without}::before, #app[data-window-theme="dark"] .window .x${only}::before`);
  assert.equal(ownThemeSelectors('#app:is([data-theme="light"], [data-theme="system-dark"]) .y, .z'), `#app:is([data-theme="light"], [data-theme="system-dark"]) .y${without}, #app:is([data-window-theme="light"], [data-window-theme="system-dark"]) .y${only}, .z`);
});

test("other rules stay as they are", () => {
  assert.equal(ownThemeSelectors(".x, #app .y"), null);
  assert.equal(ownThemeSelectors("[data-theme-mode] .x"), null);
  assert.equal(ownThemeSelectors('#app[data-theme="light"]'), null, "#app keeps the theme of the desktop");
});

test("the colours of #app are set on the window", () => {
  assert.equal(ownRootSelectors('#app:not([data-theme="light"])'), '#app:not([data-window-theme="light"]) [data-own-theme]');
  assert.equal(ownRootSelectors(':root, .x, #app[data-theme="light"]'), ':root [data-own-theme], #app[data-window-theme="light"] [data-own-theme]');
  assert.equal(ownRootSelectors("#app .x"), null);
  assert.equal(ownRootSelectors("#app::before"), null);
  assert.equal(ownRootSelectors("#app-shell"), null);
});

test("no rule of the stylesheet for a theme is missed", () => {
  const css = allStyles().replace(/\/\*[\s\S]*?\*\//g, "");
  let themed = 0;
  for (const [, text] of css.matchAll(/([^{};]+)\{/g)) {
    if (!/\[data-theme[\]=]/.test(text)) continue;
    themed += 1;
    assert.ok(ownThemeSelectors(text) || ownRootSelectors(text), text.trim());
  }
  assert.ok(themed > 50);
});

test("display options and the material of windows can differ too", () => {
  assert.equal(ownThemeSelectors("#app.no-animations .x"), `#app.no-animations .x${without}, #app.own-no-animations .x${only}`);
  assert.equal(ownThemeSelectors('#app[data-window-material="scenery"]:not(.no-transparency) .x'), `#app[data-window-material="scenery"]:not(.no-transparency) .x${without}, #app[data-own-material="scenery"]:not(.own-no-transparency) .x${only}`);
  assert.equal(ownThemeSelectors("#app.no-notificationBadge .x"), null);
});

test("windows that are not in use make every colour of the accent anew", () => {
  const css = allStyles().replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, text, rules] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const selectors = splitSelectors(text).map((selector) => selector.trim());
    for (const root of selectors.filter((selector) => /^#app(\[data-theme="\w+"\])?$/.test(selector))) {
      if (!/--(button|field|pick|glass|knob)[\w-]*:[^;]*--system-accent/.test(rules)) continue;
      assert.ok(selectors.includes(`${root} .window:not(.is-focused)`), text.trim());
    }
  }
  assert.match(css, /#app \.window:not\(\.is-focused\) \{[^}]*--system-accent: color-mix\(in srgb, var\(--lively-accent\)/);
});

test("a window can have another Visual Set than the desktop", () => {
  const guard = ':where([data-own-visual-set="bevel"] *)';
  const rule = '#app[data-visual-set="bevel"] .x::before';
  const twin = `#app[data-own-visual-set="bevel"] .x${only}${guard}::before`;
  assert.equal(ownSetSelectors(rule, "bevel"), `#app[data-visual-set="bevel"] .x${without}::before, ${twin}`);
  // Loaded for that window alone it is for nothing else, not even #app.
  assert.equal(ownSetSelectors(rule, "bevel", true), twin);
  assert.equal(ownSetSelectors("#app, :root", "bevel", true), ":not(*)");
  assert.equal(ownSetSelectors("#app .window:not(.is-focused)", "aurora", true), `#app .window:not(.is-focused)${only}:where([data-own-visual-set="aurora"] *)`);
  assert.equal(ownRootSelectors("#app", "bevel"), `#app [data-own-theme]${guard}`);
});

test("the sets chosen in the gallery never reach the system", async () => {
  const { readFile } = await import("node:fs/promises");
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /if \(look\.closest\('\[data-app-id="gallery"\]'\) && \(whole \|\| visual \|\| icon \|\| cursor\)\) \{\s*chooseGallerySet\([^\n]+\);\s*return;/);
  const choose = main.slice(main.indexOf("async function chooseGallerySet"), main.indexOf("function redrawGallery"));
  assert.doesNotMatch(choose, /setVisualSet|setIconSet|setSoundSet|setScreenSet|persistSettings/);
});
