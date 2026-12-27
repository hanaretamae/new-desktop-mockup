import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";

import ja from "../src/locales/ja.js";
import { BORDER_STYLES, BORDERS, borderSize, borderWidth, PLAIN_BORDER, BUTTON_LAYOUTS, buttonGroups, defaultFrame, dropButton, dropTitle, frameProperties, frameSettingWorks, isBordered, moveButton, normalizeFrame, popupLeft, layoutGroups, readLayout, removeButton, stepButton, stepTitle, TITLE_PLACES, titleAt, titleBalance } from "../src/desktop/window-frame.js";

test("stored frames are repaired", () => {
  assert.deepEqual(normalizeFrame(undefined), defaultFrame());
  assert.deepEqual(normalizeFrame({ titlebarSize: 900, borderWidth: -3, borderStyle: "x", focusedColor: "red;}", otherColor: "#ABCDEF" }), { ...defaultFrame(), titlebarSize: 56, borderSize: 1, otherColor: "#abcdef" });
  assert.equal(normalizeFrame({ titlebar: false }).titlebar, false);
  assert.deepEqual(normalizeFrame(normalizeFrame({ border: false })), { ...defaultFrame(), border: "never" });
  assert.equal(normalizeFrame({ border: true }).border, "auto", "what everyone had before");
  assert.equal(normalizeFrame({ border: "always" }).border, "always");
});

test("a design can go without borders until the user wants them", () => {
  const frame = defaultFrame();
  assert.equal(frameProperties(frame, false)["--window-border"], "0px");
  assert.equal(frameSettingWorks(frame, "borderSize", false), false);
  assert.equal(frameProperties({ ...frame, border: "always" }, false)["--window-border"], "4px");
  assert.equal(isBordered({ ...frame, border: "never" }), false);
  for (const [, label] of BORDERS) assert.ok(ja[label], label);
});

test("a border that is off takes no room but keeps its width for later", () => {
  const frame = { ...defaultFrame(), borderSize: 7 };
  assert.equal(frameProperties(frame)["--window-border"], "7px");
  assert.equal(frameProperties({ ...frame, border: "never" })["--window-border"], "0px");
});

test("own colours are used only when chosen", () => {
  const own = { ...defaultFrame(), focusedColor: "#ff0000", otherColor: "#00ff00" };
  assert.equal(frameProperties({ ...own, borderStyle: "custom" })["--border-focused"], "#ff0000");
  assert.equal(frameProperties({ ...own, borderStyle: "custom" })["--border-other"], "#00ff00");
  assert.equal(frameProperties({ ...own, borderStyle: "accent" })["--border-focused"], "var(--border-accent)");
});

test("settings without effect are known", () => {
  const frame = defaultFrame();
  assert.equal(frameSettingWorks(frame, "titlebarSize"), true);
  assert.equal(frameSettingWorks({ ...frame, titlebar: false }, "titlebarSize"), false);
  assert.equal(frameSettingWorks(frame, "focusedColor"), false);
  assert.equal(frameSettingWorks({ ...frame, borderStyle: "custom" }, "focusedColor"), true);
  assert.equal(frameSettingWorks({ ...frame, borderStyle: "custom", border: "never" }, "focusedColor"), false);
});

test("the default frame is that of the stylesheet, its names are translated", () => {
  const css = allStyles();
  assert.match(css, new RegExp(`--window-border: ${PLAIN_BORDER}px;`));
  assert.match(css, new RegExp(`--titlebar-size: ${defaultFrame().titlebarSize}px;`));
  for (const [, label] of BORDER_STYLES) assert.ok(ja[label], label);
});

test("a layout of the window buttons has none of them twice and may leave some out", () => {
  assert.equal(readLayout(" close|minimize,maximize "), "close | minimize maximize");
  assert.equal(readLayout("| minimize maximize close"), "| minimize maximize close");
  for (const wrong of ["close minimize maximize", "close | close maximize", "a | b c", "close | minimize | maximize", 3, undefined]) assert.equal(readLayout(wrong), null, String(wrong));
  assert.equal(normalizeFrame({ buttons: "close | close" }).buttons, "close minimize maximize |");
  assert.equal(normalizeFrame({ buttons: "close | minimize,maximize" }).buttons, "close | minimize maximize");
  assert.equal(normalizeFrame({ titlePlace: "x" }).titlePlace, "auto");
  for (const [id, label] of [...BUTTON_LAYOUTS, ...TITLE_PLACES]) assert.ok(ja[label], label);
  for (const [id] of BUTTON_LAYOUTS) assert.equal(readLayout(id), id);
});

test("buttons can be left out and return", () => {
  assert.equal(readLayout("|"), "|");
  assert.equal(normalizeFrame({ buttons: "close |" }).buttons, "close |");
  assert.equal(removeButton("close | maximize minimize", "maximize"), "close | minimize");
  assert.equal(removeButton("close |", "close"), "|");
  assert.deepEqual(layoutGroups("close | minimize"), [["close"], ["minimize"], ["maximize"]]);
  assert.equal(dropButton("close | minimize", "maximize", 300, [["close", 10], ["minimize", 390]], 200), "close | maximize minimize");
  assert.equal(stepButton("close | minimize", "maximize", -1), "close maximize | minimize");
  assert.equal(stepButton("close | minimize", "maximize", 1), "close | minimize maximize");
});

test("a dragged button goes to the end and place it is held over", () => {
  const layout = "close minimize maximize |";
  assert.equal(moveButton(layout, "close", 1, 0), "minimize maximize | close");
  assert.equal(dropButton(layout, "close", 50, [["minimize", 30], ["maximize", 60]], 200), "minimize close maximize |");
  assert.equal(dropButton(layout, "maximize", 380, [["close", 10], ["minimize", 30]], 200), "close minimize | maximize");
  assert.equal(dropButton("close | maximize minimize", "close", 385, [["maximize", 370], ["minimize", 390]], 200), "| maximize close minimize");
});

test("the arrow keys lead through both ends and stop at the last place", () => {
  assert.equal(stepButton("close minimize | maximize", "close", 1), "minimize close | maximize");
  assert.equal(stepButton("minimize close | maximize", "close", 1), "minimize | close maximize");
  assert.equal(stepButton("minimize | close maximize", "close", -1), "minimize close | maximize");
  assert.equal(stepButton("| minimize maximize close", "close", 1), "| minimize maximize close");
});

test("the title is in the middle on its own when there are buttons at both ends", () => {
  assert.equal(titleAt(defaultFrame(), "close | maximize minimize"), "center");
  assert.equal(titleAt(defaultFrame(), "| minimize maximize close"), "start");
  assert.equal(titleAt({ ...defaultFrame(), titlePlace: "center" }, "| minimize maximize close"), "center");
  assert.equal(titleAt({ ...defaultFrame(), titlePlace: "end" }, "close | maximize minimize"), "end");
  // A design can have it in the middle until the user decides.
  assert.equal(titleAt(defaultFrame(), "close minimize maximize |", true), "center");
  assert.equal(titleAt({ ...defaultFrame(), titlePlace: "start" }, "close minimize maximize |", true), "start");
});

test("a menu opens on the axis of a title in the middle, else at its side, and stays on the screen", () => {
  assert.equal(popupLeft({ left: 400, right: 500 }, 240, 1280, true), 330);
  assert.equal(popupLeft({ left: 400, right: 500 }, 240, 1280, false), 400);
  assert.equal(popupLeft({ left: 900, right: 1000 }, 240, 1280, false), 760);
  assert.equal(popupLeft({ left: 20, right: 60 }, 240, 1280, true), 8);
  assert.equal(popupLeft({ left: 1200, right: 1270 }, 240, 1280, true), 1032);
});

test("the title goes to the third of the bar it is held over, and by steps with the keys", () => {
  const bar = { left: 100, width: 300 };
  assert.deepEqual([0, 150, 250, 390, 900].map((x) => dropTitle(x, bar)), ["start", "start", "center", "end", "end"]);
  assert.deepEqual([stepTitle("start", -1), stepTitle("start", 1), stepTitle("center", 1), stepTitle("end", 1)], ["start", "center", "end", "end"]);
});

test("the board shows the icon and the title, and names what is left out", async () => {
  const { buttonBoard } = await import("../src/desktop/button-board.js");
  const markup = buttonBoard({ layout: "close |", label: "a", title: "b", hint: "c", picture: "<i>picture</i>", at: "end", buttons: ["close", "minimize", "maximize"].map((name) => [name, `Name of ${name}`, "x"]) });
  assert.match(markup, /data-title-at="end"/);
  assert.match(markup, /data-board-title><i>picture<\/i><span class="window-title">b/);
  assert.match(markup.slice(markup.indexOf("button-pool")), /Name of minimize.*Name of maximize/);
});

test("no design moves the window buttons; an app with a header of its own names a whole layout", async () => {
  const { VISUAL_SETS } = await import("../src/design/visual-sets.js");
  const { APPS } = await import("../src/data.js");
  for (const set of VISUAL_SETS) assert.equal(set.buttons, undefined, set.id);
  assert.deepEqual(buttonGroups(defaultFrame().buttons), [["close", "minimize", "maximize"], []]);
  for (const { id, buttons } of Object.values(APPS)) if (buttons) assert.equal(readLayout(buttons), buttons, id);
});

test("the buttons of Aquarelle are evenly apart, on two blues", async () => {
  const { VISUAL_SETS } = await import("../src/design/visual-sets.js");
  const { setStyles } = await import("./stylesheet.mjs");
  const set = VISUAL_SETS.find(({ id }) => id === "aquarelle");
  const css = setStyles(set);
  assert.doesNotMatch(css, /\.win-(close|minimize|maximize) \{[^}]*margin/);
  const idle = css.match(/\.window:not\(\.is-focused\):not\(\.is-maximized\)[^{]*\.window-glass \{[^}]*\}/)[0];
  assert.match(idle, /background: color-mix\(in srgb, var\(--lively-accent\)/, "blue, not ivory");
});

test("the squares in the bar of Aquarelle follow its height, also in the header of an app", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const squares = read("../src/design/visual-sets/aquarelle.css").match(/\.button-board\.titlebar::before \{[^}]*\}/)[0];
  assert.match(squares, /width: calc\(7 \* round\(down, \(var\(--bar-size\) - 4px\) \/ 4, 1px\)\);[\s\S]*aspect-ratio: 7 \/ 4;/, "four rows share the height");
  assert.match(squares, /right: var\(--wash-at\)/);
  const cells = [...squares.matchAll(/ ([\d.]+)% ([\d.]+)% \/ 11\.43% 20% no-repeat/g)].map(([, x, y]) => [Math.round(x / 16.129), y / 31.25]);
  assert.equal(cells.length, 15);
  assert.deepEqual([0, 1, 2, 3].map((row) => [0, 1, 2, 3, 4, 5, 6].map((column) => (cells.some(([x, y]) => x === column && y === row) ? "#" : ".")).join("")), ["#.#..#.", "#####.#", ".###.#.", "...#..#"], "an ox from the side, going to the left");
  assert.match(read("../src/wallpaper/wash-wallpaper.js"), /"0\.0\.\.3\.", "00121\.3", "\.011\.2\.", "\.\.\.1\.\.3"/, "the same one is on the wallpaper");
  assert.match(read("../src/styles.css"), /#app \.window\.is-csd \{\s*--bar-size: max\(44px, var\(--titlebar-size\)\);/);
  assert.match(read("../src/design/visual-sets/bevel.css"), /--window-button-size: round\(calc\(var\(--bar-size\) \* 0\.74\), 2px\)/);
});

test("in the header of an app the squares have a place of their own", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/design/visual-sets/aquarelle.css", import.meta.url), "utf8");
  assert.match(css, /\.window\.is-csd\.is-focused \.window-glass::before \{\s*display: none;/);
  assert.match(css, /\.csd-drag-space \{\s*position: relative;\s*flex: 1 0 calc\(7 \* round\(down, \(var\(--bar-size\) - 4px\) \/ 4, 1px\) \+ 2px \+ var\(--to-wash\)\);/, "as wide as the squares, which are as large as on any bar");
  assert.match(css, /@container window \(max-width: 410px\)/);
});

test("the tab in use stays in sight in a very narrow window", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const narrow = css.slice(css.indexOf("@container window (max-width: 300px)"), css.indexOf("@container window (max-width: 250px)"));
  assert.match(narrow, /\.browser-tab\.is-active \{\s*flex: 1 1 100%;/);
  assert.match(narrow, /\.browser-tabs \+ \.browser-button\) \{\s*display: none;/);
});

test("a long title ends before the squares", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/design/visual-sets/aquarelle.css", import.meta.url), "utf8");
  assert.match(css, /> \.window-app-button \{\s*margin-inline-end: calc\(var\(--wash-at\) \+ 7 \* round\(down, \(var\(--bar-size\) - 4px\) \/ 4, 1px\)/);
});

test("each design has a width of its own for borders, which gives way to that of the user", async () => {
  const frame = normalizeFrame(undefined);
  assert.equal(borderWidth(frame, 6), 6);
  assert.equal(frameProperties(frame, true, 6)["--window-border"], "6px");
  assert.equal(frameProperties(normalizeFrame({ borderSize: 4 }), true, 6)["--window-border"], "4px", "4px can be chosen");
  assert.equal(normalizeFrame({ borderWidth: 4 }).borderSize, "auto", "what everyone had before");
  assert.equal(normalizeFrame({ borderWidth: 7, borderSize: "auto" }).borderSize, 7, "what somebody had chosen before");
  assert.deepEqual([borderSize(6, 6), borderSize(3, 6)], ["auto", 3]);
  const { VISUAL_SETS } = await import("../src/design/visual-sets.js");
  const widths = Object.fromEntries(VISUAL_SETS.map((set) => [set.id, set.borderWidth ?? PLAIN_BORDER]));
  assert.deepEqual(widths, { aurora: 4, pebble: 1, enamel: 5, aquarelle: 6, bevel: 6 });
});

test("the title bars have the heights of their designs, and nothing in them is higher", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  for (const [id, more, joins] of [["bevel", "-10px", 0], ["aquarelle", "-10px", 1], ["pebble", "2px", 0]]) {
    assert.ok(read(`../src/design/visual-sets/${id}.css`).includes(`--titlebar-more: ${more};\n  --titlebar-joins: ${joins};`), id);
    assert.match(read(`../src/design/visual-sets/${id}.css`), /> \.titlebar \{\s*(box-sizing: border-box;\s*)?flex-basis: (var|calc\(var)\(--bar-size\)/, id);
  }
});

test("a title is balanced by the room that one side of its bar has more than the other", () => {
  assert.equal(titleBalance(110, 12, 8), 90, "buttons at the left: room after the title");
  assert.equal(titleBalance(12, 110, 8), -90, "buttons at the right: room before it");
  assert.equal(Math.abs(titleBalance(60, 60, 8)), 0);
  assert.equal(Math.abs(titleBalance(60, 56, 8)), 0, "never less than nothing");
});
