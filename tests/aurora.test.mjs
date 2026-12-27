import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { allStyles } from "./stylesheet.mjs";
import test from "node:test";
import { CURTAINS, GROUND, LIGHTEST, SMALL_CURTAINS, auroraColors, foldAt, lightAt, paintAurora, paintShafts, shaftAt } from "../src/wallpaper/aurora.js";
import { parseColor, relativeLuminance, rgbToHsl } from "../src/design/color.js";
import { GALLERY_SECTIONS, galleryDefaults, galleryMarkup } from "../src/apps/gallery.js";

const picture = (...parts) => parts.flatMap(([color, count]) => {
  const { r, g, b } = parseColor(color);
  return Array.from({ length: count }, () => [r, g, b, 255]).flat();
});
const hue = (color) => rgbToHsl(parseColor(color)).h;
const near = (a, b, most) => Math.abs(((a - b + 540) % 360) - 180) <= most;

test("the curtains take the vivid colors, the ground the widest one", () => {
  const { curtains, ground } = auroraColors(picture(["#1b2a55", 700], ["#ff3b30", 160], ["#19c37d", 120], ["#808080", 44]));
  assert.equal(curtains.length, 3);
  assert.ok(near(hue(curtains[0]), hue("#ff3b30"), 8), curtains[0]);
  assert.ok(curtains.some((color) => near(hue(color), hue("#19c37d"), 8)));
  assert.ok(near(hue(ground), hue("#1b2a55"), 12), ground);
});

test("white words are readable on it, whatever the picture is", () => {
  for (const color of ["#ffff00", "#ffffff", "#000000", "#00ffff", "#ffd9b8", "#777777", "#ff00ff"]) {
    const { curtains, ground } = auroraColors(picture([color, 1024]));
    for (const light of [...curtains, ground]) {
      const luminance = relativeLuminance(parseColor(light));
      assert.ok(luminance <= LIGHTEST && 1.05 / (luminance + 0.05) >= 4.5, `${color}: ${light}`);
    }
  }
});

test("the ground is a clear colour of the picture, not nearly black", () => {
  for (const color of ["#1b2a55", "#ff3b30", "#f5d020", "#19c37d", "#8a5cf6"]) {
    const { curtains, ground } = auroraColors(picture([color, 1024]));
    const light = relativeLuminance(parseColor(ground));
    assert.ok(light > 0.06 && light <= GROUND, `${color}: ${ground}`);
    assert.ok(near(hue(ground), hue(color), 8) && rgbToHsl(parseColor(ground)).s >= 0.45, ground);
    for (const curtain of curtains) assert.ok(relativeLuminance(parseColor(curtain)) > 1.6 * light, "the light stands out");
  }
});

test("the ground is bright at the bottom and gets deeper all the way up", () => {
  const [width, height, ground] = [4, 40, [40, 90, 160]];
  const pixels = new Uint8ClampedArray(width * height * 4);
  paintAurora(pixels, width, height, 0, { curtains: [ground, ground, ground], ground }, []);
  const blue = Array.from({ length: height }, (_, row) => pixels[row * width * 4 + 2]);
  blue.slice(1).forEach((value, at) => assert.ok(value >= blue[at]));
  assert.ok(blue.at(-1) > 155 && blue[0] < 75 && blue[0] > 55, `${blue[0]} to ${blue.at(-1)}`);
});

test("few colors get neighbours, no colors stay pale, clear pixels do not count", () => {
  assert.equal(new Set(auroraColors(picture(["#1f7ae0", 1024])).curtains).size, 3);
  for (const color of auroraColors(picture(["#888888", 1024])).curtains) assert.ok(rgbToHsl(parseColor(color)).s < 0.15, color);
  const clear = picture(["#ff0000", 900]).map((value, index) => (index % 4 === 3 ? 0 : value));
  assert.ok(near(hue(auroraColors([...clear, ...picture(["#1f7ae0", 100])]).curtains[0]), hue("#1f7ae0"), 8));
});

const columns = Array.from({ length: 401 }, (_, index) => (index / 400) * 3);
const moments = [0, 7, 23, 60, 200];

test("folds differ in width, height and brightness, and none is a thin line", () => {
  for (const curtain of [...CURTAINS, ...SMALL_CURTAINS]) {
    for (const seconds of moments) {
      const folds = columns.map((x) => foldAt(curtain, x * (curtain.broad || 1), seconds));
      const spread = (name) => Math.max(...folds.map((fold) => fold[name])) / Math.min(...folds.map((fold) => fold[name]));
      assert.ok(spread("light") > 1.8 && spread("reach") > 1.3, `${seconds}: ${spread("light")} ${spread("reach")}`);
      const peaks = folds.filter(({ light }, at) => at && at < 400 && light > folds[at - 1].light && light >= folds[at + 1].light);
      assert.ok(peaks.length <= 7, `${peaks.length} folds`);
      folds.slice(1).forEach(({ light, end }, at) => assert.ok(Math.abs(light - folds[at].light) < 0.03 && Math.abs(end - folds[at].end) < 0.01));
    }
  }
});

test("the farther curtain shows its lower edge, the nearer one never does", () => {
  for (const [far, close] of [CURTAINS, SMALL_CURTAINS]) {
    for (let seconds = 0; seconds < 600; seconds += 7) {
      for (const x of columns) {
        assert.ok(foldAt(close, x * 3, seconds).end > 1.05, "it begins below the box");
        const { end } = foldAt(far, x * 3, seconds);
        assert.ok(end > 0.35 && end < 0.8, String(end));
      }
    }
  }
  const steps = Array.from({ length: 1101 }, (_, index) => index / 1000 - 0.1);
  const lights = steps.map((up) => lightAt(up, 1));
  const brightest = steps[lights.indexOf(Math.max(...lights))];
  assert.ok(brightest > 0 && brightest < 0.08);
  assert.equal(lightAt(-0.05, 1), 0);
  assert.ok(lightAt(0.35, 1) > 0.35 && lightAt(0.9, 1) < 0.05);
  // Below the edge of the farther one, every column only gets brighter to the bottom.
  const [width, height, tone] = [90, 45, [60, 120, 200]];
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (const cloth of [CURTAINS, SMALL_CURTAINS]) {
    for (const seconds of moments) {
      paintAurora(pixels, width, height, seconds, { curtains: [tone, tone, tone], ground: [30, 60, 100] }, cloth);
      for (let at = Math.ceil(height * 0.86) * width * 4; at < pixels.length - width * 4; at += 4) assert.ok(pixels[at + 2] <= pixels[at + width * 4 + 2]);
    }
  }
});

test("it moves, slowly, and is the same again at the same time", () => {
  for (const curtain of CURTAINS) {
    const change = (seconds) => columns.reduce((sum, x) => sum + Math.abs(foldAt(curtain, x, 30 + seconds).light - foldAt(curtain, x, 30).light), 0) / columns.length;
    assert.equal(change(0), 0);
    assert.ok(change(1 / 30) < 0.01, "no flicker");
    assert.ok(change(4) > 0.05, `${change(4)}`);
  }
});

test("no pixel is too light for white words, and height changes the colour", () => {
  const { curtains, ground } = auroraColors(picture(["#ffff00", 400], ["#00ffff", 300], ["#ff80ff", 300]));
  const rgb = (color) => Object.values(parseColor(color)).slice(0, 3);
  const [width, height] = [120, 48];
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (const [seconds, cloth] of moments.flatMap((moment) => [[moment, CURTAINS], [moment, SMALL_CURTAINS]])) {
    paintAurora(pixels, width, height, seconds, { curtains: curtains.map(rgb), ground: rgb(ground) }, cloth);
    let most = 0;
    for (let at = 0; at < pixels.length; at += 4) most = Math.max(most, relativeLuminance({ r: pixels[at], g: pixels[at + 1], b: pixels[at + 2] }));
    assert.ok(most <= LIGHTEST + 0.003 && most > 0.09, String(most));
  }
  const [, body, top] = CURTAINS.at(-1).colors;
  assert.notEqual(body, top);
});

test("the aurora is a part of its own that the gallery shows", () => {
  const page = galleryMarkup(GALLERY_SECTIONS.find(({ id }) => id === "aurora"), galleryDefaults());
  assert.match(page, /is-small"><aurora-light [^>]*small moving/);
  for (const [at, small] of SMALL_CURTAINS.entries()) assert.ok(small.broad > 1 && small.tall > CURTAINS[at].tall, "made for low boxes");
  assert.match(page, /<aurora-light picture="url\('data:.*colors="#/s);
  const css = allStyles();
  for (const box of ["#app .music-now.on-aurora", "#app#app .content-gallery .gallery-aurora", ".content-winver header"]) {
    const rules = css.split(`\n${box} {`).slice(1).map((rest) => rest.slice(0, rest.indexOf("}"))).join("");
    assert.ok(rules && !/border-radius/.test(rules), `${box} goes up to the edges`);
  }
});

test("a set can do without the curtains and fill the part with one colour", async () => {
  const { USUAL } = await import("../src/wallpaper/aurora.js");
  const colors = { curtains: [[32, 138, 80], [42, 92, 192], [128, 64, 160]], ground: [29, 58, 110] };
  const draw = (look, seconds = 0) => {
    const pixels = new Uint8ClampedArray(24 * 12 * 4);
    paintAurora(pixels, 24, 12, seconds, colors, CURTAINS, { ...USUAL, ...look });
    return pixels;
  };
  const tones = (pixels) => new Set(Array.from({ length: pixels.length / 4 }, (_, i) => pixels.slice(i * 4, i * 4 + 3).join()));
  const filled = tones(draw({ light: 0, top: 1 }));
  assert.equal(filled.size, 1);
  assert.deepEqual([...filled], [colors.ground.join()]);
  assert.ok(tones(draw({ light: 0 })).size > 3, "only the ground is deeper towards the top");
  assert.deepEqual(draw({ light: 0 }), draw({ light: 0 }, 9), "without curtains nothing moves");
  assert.notDeepEqual(draw({}), draw({ fold: 2 }));
});

test("shafts stand upright from edge to edge, dark between them, and leave white words readable", () => {
  const { curtains, ground } = auroraColors(picture(["#2a6fd0", 700], ["#ffff00", 324]));
  const rgb = (color) => Object.values(parseColor(color)).slice(0, 3);
  const [width, height, fine] = [540, 36, 3];
  const light = (seconds, look = { light: 1, top: 0.26, fold: 1 }) => {
    const pixels = new Uint8ClampedArray(width * height * 4);
    paintShafts(pixels, width, height, seconds, { curtains: curtains.map(rgb), ground: rgb(ground) }, look, fine);
    return Array.from({ length: width * height }, (_, at) => relativeLuminance({ r: pixels[at * 4], g: pixels[at * 4 + 1], b: pixels[at * 4 + 2] }));
  };
  for (const seconds of moments) {
    const seen = light(seconds);
    assert.ok(Math.max(...seen) <= LIGHTEST + 0.003 && Math.max(...seen) > 0.08, String(Math.max(...seen)));
    assert.ok(Math.min(...seen) < 0.03, "nearly black between them");
    // Along a shaft the light changes much less than from one shaft to the next.
    const at = (row, column) => seen[row * width + column];
    let [down, across] = [0, 0];
    for (let column = 0; column < width - 30; column += 5) {
      down += Math.abs(at(14, column) - at(24, column));
      across += Math.abs(at(18, column) - at(18, column + 30));
    }
    assert.ok(across > 1.8 * down, `${across} ${down}`);
  }
  assert.deepEqual(light(5), light(5));
  assert.notDeepEqual(light(5), light(9));
  assert.ok(Math.abs(shaftAt(1, 10) - shaftAt(1, 10 + 1 / 30)) < 0.01, "no flicker");
});

test("in Pebble it is a card in the colour of the picture, with round corners and room around it", () => {
  const css = readFileSync(new URL("../src/design/visual-sets/pebble.css", import.meta.url), "utf8");
  const of = (selector) => css.split(`[data-visual-set="pebble"] ${selector} {`)[1].split("}")[0];
  assert.match(of(".window .on-aurora"), /border-radius: var\(--round-sheet\);\s*background: oklch\(from var\(--aurora-ground/);
  assert.match(of(".music-now.on-aurora"), /margin: 12px 16px;/);
  assert.match(of(".content-winver header.on-aurora"), /margin: 12px 16px 0;/);
  assert.match(of(".content-gallery .gallery-aurora"), /width: 100%;/);
});

test("two hues beside one another are one ground, so that it does not change from one drawing to the next", () => {
  const at = (violet, blue) => hue(auroraColors(picture(["#7a4fd0", violet], ["#5a4fd8", blue], ["#e08040", 380])).ground);
  assert.ok(near(at(320, 324), at(324, 320), 4), `${at(320, 324)} ${at(324, 320)}`);
  assert.ok(near(at(320, 324), 252, 14), "and not the orange, which is larger than each of them");
});
