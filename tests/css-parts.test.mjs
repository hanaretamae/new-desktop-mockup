// Every part a stylesheet names exists: a rule for a class that nothing draws does nothing, and hides that the real part has no look.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const files = (end) => readdirSync(new URL("src/", root), { recursive: true }).filter((name) => name.endsWith(end)).map((name) => [name, readFileSync(new URL(`src/${name}`, root), "utf8")]);

test("no stylesheet names a class or an id that is drawn nowhere", () => {
  const drawn = [...files(".js").map(([, text]) => text), readFileSync(new URL("index.html", root), "utf8")].join("\n");
  const words = new Set(drawn.match(/[A-Za-z_][\w-]*/g));
  // Names put together from a fixed part and a value, as in `shelf-${side}`
  const starts = [...new Set([...drawn.matchAll(/([A-Za-z][\w-]*-)\$\{/g)].map(([, start]) => start))];
  const ends = [...new Set([...drawn.matchAll(/\}(-[\w-]+)/g)].map(([, end]) => end))];
  const exists = (name) => words.has(name)
    || starts.some((start) => name.startsWith(start) && (words.has(name.slice(start.length)) || /^\d+$/.test(name.slice(start.length))))
    || ends.some((end) => name.endsWith(end) && words.has(name.slice(0, -end.length)));
  for (const [file, text] of files(".css")) {
    const css = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"[^"\n]*"/g, "");
    const unknown = new Set();
    for (const [, selectors] of css.matchAll(/([^{};]+)\{/g)) {
      if (!selectors.trim().startsWith("@")) for (const [, name] of selectors.matchAll(/[.#]([A-Za-z_][\w-]*)/g)) if (!exists(name)) unknown.add(name);
    }
    assert.deepEqual([...unknown], [], file);
  }
});

test("the designs and the shared stylesheet stay apart", () => {
  const css = Object.fromEntries(files(".css"));
  // One exception: the ground of the lists on a shelf, which Bevel goes without
  const named = [...css["styles.css"].matchAll(/^.*\[data-visual-set="\w+"\].*$/gm)].map(([line]) => line);
  assert.deepEqual(named.filter((line) => !line.includes(".shelf-clipboard-back")), [], "what only one design has stands in its own file");
  for (const [file, text] of Object.entries(css)) {
    assert.doesNotMatch(text, /\[data-app-id="blokk"\], \[data-app-id="relay"\], \[data-app-id="tally"\]/, `${file}: .is-branded or .has-own-look says it`);
    assert.doesNotMatch(text, /:not\(\[data-theme="light"\], \[data-theme="system-dark"\]\)/, `${file}: [data-theme="dark"] says it`);
  }
});

test("a name in the bar of menus is lit under the pointer and while its menu is open, over the rule for plain buttons", () => {
  const css = Object.fromEntries(files(".css"))["styles.css"];
  assert.match(css, /\n#app#app \.window-menubar-button:is\(:hover, \.is-menu-open\) \{\s*background: [^;]*!important;/);
});

test("the bar of menus belongs to the title bar in every design", () => {
  const css = Object.fromEntries(files(".css"));
  const plain = css["styles.css"].match(/\.window\.has-menubar \.window-menubar \{([^}]*)\}/)[1];
  assert.doesNotMatch(plain, /background|border/, "in Aurora it is the glass of the title bar and nothing else");
  for (const id of ["pebble", "enamel", "aquarelle", "bevel"]) assert.match(css[`design/visual-sets/${id}.css`], /> \.window-menubar \{[^}]*background: /, id);
  const tone = (part) => css["design/visual-sets/pebble.css"].match(new RegExp(`"pebble"\\] \\.window\\.is-focused:not[^{]*${part} \\{\\s*background: ([^!]+)!`))[1];
  assert.equal(tone(" > \\.window-menubar"), tone(" \\.titlebar"), "one tone in Pebble");
});

test("the help speaks of what there is, in both languages", async () => {
  const { HELP_ART, HELP_TOPICS } = await import("../src/apps/help.js");
  const { default: ja } = await import("../src/locales/ja.js");
  const { ICON_SETS } = await import("../src/design/icons.js");
  for (const { id, items = [] } of HELP_TOPICS) {
    assert.ok(HELP_ART[id], id);
    for (const [icon, title, line] of items) {
      assert.ok(ICON_SETS[0].symbols[icon], icon);
      assert.ok(ja[title] && ja[line], title);
    }
  }
  const topics = JSON.stringify(HELP_TOPICS);
  for (const kind of ["Theme Set", "Visual Set", "Icon Set", "Cursor Set", "Sound Set"]) assert.ok(topics.includes(kind), kind);
});

test("Aurora starts with its logo alone", () => {
  const view = readFileSync(new URL("src/session/session-view.js", root), "utf8");
  assert.match(view, /class="session-boot" \$\{status\}>\$\{shorthornMark\(\)\}\$\{waitRing\(/);
  assert.match(view, /const status = `role="status" aria-label="\$\{label\}"`/, "the name is still read out");
});

test("the title in the status bar is lit and held down in the way of each design", () => {
  const css = Object.fromEntries(files(".css"));
  for (const id of ["pebble", "enamel", "aquarelle"]) assert.match(css[`design/visual-sets/${id}.css`], /\.statusbar :is\([^)]*\.focused-app-button[^{]*:hover \{/, `${id}: under the pointer`);
  for (const id of ["pebble", "enamel", "aquarelle", "bevel"]) {
    assert.match(css[`design/visual-sets/${id}.css`], /\.statusbar :is\([^{]*\.focused-app-button[^{]*\.is-menu-open, :active\) \{/, `${id}: held, or with its menu open`);
    assert.doesNotMatch(css[`design/visual-sets/${id}.css`], /\.statusbar[^{]*\.window-app-button/, `${id}: that is the title in a window`);
  }
  assert.match(css["styles.css"], /\.statusbar :is\(\.focused-app-button, \.lim-menu-button\)\.is-menu-open \{/);
});
