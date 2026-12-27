import assert from "node:assert/strict";
import test from "node:test";
import { canSet, pixelLine, pixelText } from "../src/design/pixel-font.js";
import { OS_BUILD, OS_NAME } from "../src/session/session.js";
import { VISUAL_SETS, hasPixelText, useVisualSet } from "../src/design/visual-sets.js";

test("the lines of the watermark can be set dot by dot", () => {
  for (const line of [OS_NAME, `For testing purposes only. ${OS_BUILD}`]) {
    assert.ok(canSet(line), line);
    const { path, width, height } = pixelLine(line);
    assert.match(path, /^(M\d+ \d+h\d+v1h-\d+z)+$/, "whole dots only");
    for (const [, x, y, long] of path.matchAll(/M(\d+) (\d+)h(\d+)/g)) assert.ok(Number(x) + Number(long) <= width && Number(y) < height, line);
  }
  assert.equal(canSet("あ"), false);
  assert.match(pixelText("a"), /shape-rendering="crispEdges"/);
});

test("only Bevel sets them so", () => {
  assert.equal(hasPixelText(), false);
  useVisualSet("bevel");
  assert.equal(hasPixelText(), true);
  useVisualSet(VISUAL_SETS[0].id);
});

test("the logo of the nineties is the head of the logo in flat inks, with smooth edges", async () => {
  const { classicMark, logoPieces } = await import("../src/design/classic-logo.js");
  const markup = classicMark("here");
  assert.match(markup, /^<svg class="shorthorn is-classic here" viewBox="1\.2 0\.7 24 24"/);
  assert.doesNotMatch(markup, /Gradient|opacity|crispEdges|undefined|NaN/);
  assert.equal(new Set([...markup.matchAll(/fill="(#[0-9a-f]{6})"/g)].map(([, ink]) => ink)).size, 8);
  for (const [points] of logoPieces()) for (const [x, y] of points) assert.ok(x >= 1.2 && x <= 25.2 && y >= 0.7 && y <= 24.7, `${x} ${y} is inside the picture`);
  assert.equal(classicMark("here"), markup);
});

test("the logo after them is few shapes in blue and warm colours without shine, each logo with colours of its own", async () => {
  const { washMark } = await import("../src/design/classic-logo.js");
  const [one, other] = [washMark(), washMark()];
  assert.doesNotMatch(one, /undefined|NaN/);
  const names = (markup) => [...markup.matchAll(/id="([^"]+)"/g)].map(([, name]) => name);
  assert.equal(names(one).length, 10);
  assert.match(one, /#2f6fd0[\s\S]*<ellipse/, "a blue face with eyes");
  assert.doesNotMatch(one, /opacity|#fff\b|filter/);
  for (const [, name] of one.matchAll(/url\(#([^)]+)\)/g)) assert.ok(names(one).includes(name), name);
  assert.ok(names(one).every((name) => !names(other).includes(name)), "a hidden logo would take the colours along");
});

test("the name is set in the manner of its time, and always says the same", async () => {
  const { osName } = await import("../src/design/brand.js");
  const words = (markup) => markup.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  for (const manner of ["classic", "wash"]) {
    assert.match(osName({ manner }), new RegExp(`class="os-name is-${manner}"`));
    assert.equal(words(osName({ manner })), words(osName()));
  }
});

test("tabs in a title bar never reach over the buttons beside them", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.csd-header \.browser-tabs \{\s*flex: 0 1 auto;\s*min-width: 0;[^}]*overflow: hidden;/);
  // Its padding counts for what sticks in it: any inset on top moves the tab in use over the next one.
  assert.match(css, /\.csd-header \.browser-tab\.is-active \{\s*position: sticky;[^}]*right: 0;\s*left: 0;/);
  assert.match(css, /#app#app \.browser-tab:not\(\.is-active, :hover, :focus-within\) \.browser-tab-close \{\s*display: none;/);
});

test("code can be read in both themes of Bevel, and a reset draws the icons anew", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/design/visual-sets/bevel.css", import.meta.url), "utf8");
  const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, index) => sum + v * [0.2126, 0.7152, 0.0722][index], 0);
  const inks = [...css.matchAll(/--code-\w+: (#[0-9a-f]{6});/g)].map(([, ink]) => ink).slice(0, 5);
  assert.equal(inks.length, 5);
  for (const ink of inks) assert.ok(1.05 / (light(ink) + 0.05) >= 4.5, ink);
  assert.match(css, /:is\(\.content-terminal, \.mini-terminal\) \{\s*background: #000000/);
  for (const line of css.split("\n").filter((one) => /^#app.*\.window[^ ]* .*\.titlebar/.test(one))) assert.ok(/\.is-branded|\[data-app-id="tally"\]/.test(line), line);
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main.slice(main.indexOf("function resetMockup")), /if \(ui\.iconSet !== iconsBefore \|\| ui\.iconOneHue !== oneHueBefore\) redrawIcons\(\);/);
});
