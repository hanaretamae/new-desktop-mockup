import test from "node:test";
import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";
import { readFileSync } from "node:fs";
import { OS_LINES } from "../src/session/session.js";

import { auroraScene, hangSheet, renderPearl, renderSculpture, rgb, sculptureMesh } from "../src/wallpaper/prism-wallpaper.js";
import { parseColor, pickWallpaperAccent, relativeLuminance } from "../src/design/color.js";
import { WALLPAPERS } from "../src/data.js";
import { auroraColors } from "../src/wallpaper/aurora.js";
import { SYSTEM_LIGHT } from "../src/design/brand.js";
import { MEADOW_LAYERS, meadowScene } from "../src/wallpaper/meadow-wallpaper.js";
import { STAMP_FRAGMENT, STAMP_TURNS, stampScene, stampTurn } from "../src/wallpaper/stamp-wallpaper.js";
import { washLight } from "../src/wallpaper/wash-light.js";
import { washOx } from "../src/wallpaper/wash-wallpaper.js";
import { HORN_LAYERS, PRESSED, hornScene } from "../src/wallpaper/horn-wallpaper.js";
import { WALLPAPER_COLORS, groupPalettes, pictureSize } from "../src/wallpaper/wallpaper.js";

const css = allStyles();
const worker = readFileSync(new URL("../src/wallpaper/wallpaper-worker.js", import.meta.url), "utf8");
const palettes = css.slice(css.indexOf("Aurora wallpaper (prism-wallpaper.js)"));
const paletteOf = (selector) => {
  const block = palettes.match(new RegExp(`${selector} \\{([^}]+)\\}`))[1];
  return Object.fromEntries(WALLPAPER_COLORS.map((name) => [name, block.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1]]));
};
const dark = paletteOf("#app");
const light = paletteOf('#app\\[data-theme="light"\\]');
const luminance = (color) => relativeLuminance(parseColor(color));
const contrast = (first, second) => (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
const glassPalette = (palette) => Object.fromEntries(["deep", "body", "bright", "ice", "under", "blush", "mint", "lemon"].map((name) => [name, rgb(palette[`bloom-${name}`])]));

test("both palettes are complete, and text on their skies is readable", () => {
  for (const palette of [dark, light]) for (const name of WALLPAPER_COLORS) assert.ok(palette[name], name);
  assert.ok(contrast(luminance(dark["wp-sky-0"]), luminance("#f7f9ff")) >= 10);
  assert.ok(contrast(luminance(light["wp-sky-0"]), luminance("#131c2e")) >= 8);
  for (const palette of [dark, light]) {
    const steps = ["bloom-deep", "bloom-body", "bloom-bright", "bloom-ice"].map((name) => luminance(palette[name]));
    assert.deepEqual(steps, [...steps].sort((one, other) => one - other), "the palette goes from deep azure to ice");
  }
});

test("two sheets of light hang behind the flower with two balls beside them", () => {
  const scene = auroraScene(1440, 900);
  assert.deepEqual(scene, auroraScene(1440, 900), "the same viewport gives the same still");
  assert.equal(scene.pearls.length, 2);
  assert.deepEqual(scene.ribbons.map(({ id }) => id), ["far", "near"], "the nearer one is painted over the other");
  for (const ribbon of scene.ribbons) {
    for (const name of ribbon.colors) assert.ok(glassPalette(dark)[name], name);
    const strips = hangSheet(ribbon, 200);
    assert.ok(strips[0].x < 0 && strips.at(-1).x > 1440, "it goes beyond both sides");
    strips.forEach(({ x, y, height, thick }, index) => {
      assert.ok(y > 0 && y < 900 && height > 0 && thick > 0.3 && thick <= 1);
      assert.ok(!index || (x > strips[index - 1].x && Math.abs(y - strips[index - 1].y) < 12), "it neither turns back nor breaks");
    });
    const thickness = strips.map(({ thick }) => thick);
    assert.ok(Math.max(...thickness) > 2 * Math.min(...thickness), "it has folds");
  }
  for (const pearl of scene.pearls) {
    assert.ok(pearl.x > 0 && pearl.x < 1440);
    assert.ok(pearl.y > 0 && pearl.y < 900);
    assert.ok(pearl.radius > 0);
  }
  assert.equal(auroraScene(2880, 1800).pearls[0].radius, scene.pearls[0].radius * 2, "geometry scales without changing the composition");
});

test("the glass flower is a finite mesh of rounded petals and an orb with unit surface normals", () => {
  const along = 10;
  const across = 6;
  const mesh = sculptureMesh(along, across);
  const petalVertices = 2 * (along + 1) * (across + 1) + 8 * (along + across);
  const vertices = 6 * petalVertices + 25 * 48;
  assert.equal(mesh.data.length, vertices * 8);
  assert.equal(mesh.indices.length, 6 * (2 * along * across * 6 + (2 * along + 2 * across) * 6) + 24 * 48 * 6);
  assert.ok(mesh.data.every(Number.isFinite));
  assert.ok(mesh.indices.every((index) => index < vertices));
  for (let at = 0; at < mesh.data.length; at += 8) {
    const length = Math.hypot(mesh.data[at + 3], mesh.data[at + 4], mesh.data[at + 5]);
    assert.ok(Math.abs(length - 1) < 0.001, `normal at ${at / 8}`);
  }
});

test("front and back glass produce the same translucent silhouette and different light in each theme", () => {
  const pictures = renderSculpture(120, 75, [glassPalette(light), glassPalette(dark)], sculptureMesh(16, 10));
  const alpha = pictures.map((picture) => picture.filter((_, index) => index % 4 === 3));
  assert.deepEqual(alpha[0], alpha[1], "material colour never changes the geometry");
  const covered = alpha[0].filter(Boolean).length / (120 * 75);
  assert.ok(covered > 0.03 && covered < 0.7, String(covered));
  assert.ok(alpha[0].some((value) => value > 0 && value < 180), "clear glass stays translucent");
  assert.ok(pictures[0].some((value, index) => index % 4 !== 3 && value !== pictures[1][index]), "the palettes change rendered glass pixels");
});

test("the balls are cast glass: light gathers at the lower right, the rim is one thin line", () => {
  const [picture] = renderPearl(60, [glassPalette(dark)], 0.1);
  const at = (x, y) => picture.slice((y * 60 + x) * 4, (y * 60 + x) * 4 + 4);
  assert.equal(at(1, 1)[3], 0);
  assert.ok(at(30, 30)[3] > 120 && at(30, 30)[3] < 250, "what lies behind shows through");
  const light = ([red, green, blue]) => red + green + blue;
  assert.ok(light(at(40, 42)) > 1.3 * light(at(20, 18)));
  // From the middle to the lower right: the line is brighter than what is inside it.
  const way = Array.from({ length: 21 }, (_, step) => light(at(30 + step, 30 + step)));
  assert.ok(Math.max(...way.slice(17)) > Math.max(...way.slice(0, 16)));
  const covered = picture.filter((value, index) => index % 4 === 3 && value).length;
  assert.ok(Math.abs(covered - Math.PI * 28 ** 2) < 120, String(covered));
});

test("the worker composites sculpture, caustics, stardust and grain without the legacy flower renderer", () => {
  assert.ok(worker.includes("auroraScene(width, height)"));
  assert.ok(worker.includes("paintSheet(ctx, size, colors, ribbon, dark)"));
  assert.ok(worker.includes("paintPearl(ctx, size, colors, pearl, dark)"));
  assert.ok(worker.includes("paintPrismAtmosphere(ctx, size, colors, dark)"));
  assert.ok(worker.includes("renderSculpture(drawn.width, drawn.height, palettes, sculptureMesh())"));
  assert.ok(worker.includes("paintCaustics(ctx, size, colors, dark)"));
  assert.ok(worker.includes("paintStardust(ctx, size, colors, dark)"));
  assert.ok(worker.includes("paintGrain(ctx, size, dark)"));
  assert.ok(!worker.includes("renderFlower"));
});

test("themes with the same colours share a picture", () => {
  const { palettes: painted, place } = groupPalettes([["dark", dark], ["light", light], ["system-dark", dark]]);
  assert.equal(painted.length, 2);
  assert.equal(place.get("dark"), place.get("system-dark"));
});

test("the picture is sharp but not needlessly large", () => {
  assert.deepEqual(pictureSize(1440, 900, 1), { width: 1440, height: 900 });
  assert.equal(pictureSize(1440, 900, 3).width, 2880);
  assert.equal(pictureSize(3840, 2160, 2).width, 3200);
});

test("the plain wallpapers are drawn with the colours the accent is picked from", () => {
  for (const { id, colors } of WALLPAPERS.filter((wallpaper) => wallpaper.colors)) {
    const rule = css.match(new RegExp(`#app\\[data-wallpaper="${id}"\\] \\.wallpaper,[^{]+\\{([^}]+)\\}`))?.[1] || "";
    for (const color of colors) assert.ok(rule.includes(color), `${id} uses ${color}`);
    assert.ok(pickWallpaperAccent(colors), `${id} gives an accent`);
  }
});

test("the Shorthorn wallpaper has a light and a dark picture, both complete", () => {
  assert.notEqual(hornScene("light"), hornScene("dark"));
  assert.equal(hornScene("dark"), hornScene("dark"), "it never changes");
  for (const svg of ["light", "dark"].flatMap((tone) => ["", ...HORN_LAYERS].map((only) => hornScene(tone, only)))) {
    assert.doesNotMatch(svg, /undefined|NaN/);
    for (const [, id] of svg.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(svg.includes(`id="${id}"`), id);
  }
  assert.ok(PRESSED.every((line) => hornScene("dark").includes(line)));
  assert.match(css, /data-wallpaper="horn"\]\[data-theme="light"\] \.wallpaper/);
  assert.ok(pickWallpaperAccent(WALLPAPERS.find(({ id }) => id === "horn").accents));
});

test("the watermark is on every wallpaper and can be switched off", () => {
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(readFileSync(new URL("../index.html", import.meta.url), "utf8"), /class="wallpaper"[^>]*><\/div>\s*<p class="watermark"/);
  assert.match(main, /DISPLAY_OPTIONS = \[[^\]]*"watermark"/);
  assert.match(main, /displayOptionRow\("watermark"/);
  assert.match(css, /#app\.no-watermark \.watermark \{\s*display: none/);
  assert.doesNotMatch(css, /data-wallpaper[^{]*watermark/);
});

test("osver has an aurora of its own colours behind white words", () => {
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /<header class="on-aurora"><aurora-light colors="\$\{SYSTEM_LIGHT[^>]* small moving>/);
  const { curtains, ground } = auroraColors(SYSTEM_LIGHT.flatMap((color) => [...Object.values(parseColor(color)).slice(0, 3), 255]));
  assert.equal(new Set(curtains).size, 3);
  for (const color of [...curtains, ground]) assert.ok(contrast(luminance(color), 1) >= 4.5, color);
  const rules = css.match(/\.content-winver header \{[^}]*\}/g).join("");
  assert.doesNotMatch(rules, /wallpaper-picture|--horn|color:/);
});

test("theme and wallpaper spread in one way, a language changes at once", () => {
  // The solid part of the last frame goes beyond the furthest corner.
  const [, beyond, soft] = css.match(/#000 calc\(var\(--wave\) \* \(var\(--wave-reach\) \+ (\d+)px\) - (\d+)px/).map(Number);
  assert.ok(beyond >= soft);
  assert.doesNotMatch(css, /data-changing=|--sweep|drops-light/);
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const body = (name) => main.slice(main.indexOf(`function ${name}(`), main.indexOf("\n}\n", main.indexOf(`function ${name}(`)));
  for (const name of ["setThemeFromUser", "setWallpaperFromUser"]) assert.match(body(name), /changeWithWave\(els\.app/);
  assert.doesNotMatch(body("chooseLanguage"), /changeWith/);
});

test("the Meadow wallpaper is the same meadow every time, whole and in layers", () => {
  for (const tone of ["light", "dark"]) {
    assert.equal(meadowScene(tone), meadowScene(tone));
    for (const only of ["", ...MEADOW_LAYERS]) {
      const svg = meadowScene(tone, only);
      assert.doesNotMatch(svg, /undefined|NaN/, only);
      for (const [, id] of svg.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(svg.includes(`id="${id}"`), id);
    }
  }
  assert.match(css, /data-wallpaper="meadow"\]\[data-theme="light"\] \.wallpaper/);
  assert.ok(pickWallpaperAccent(WALLPAPERS.find(({ id }) => id === "meadow").accents));
});

test("the Stage and Pebbles wallpapers are the same every time, whole and in layers", async () => {
  const { STAGE_LAYERS, stageScene } = await import("../src/wallpaper/stage-wallpaper.js");
  const { PEBBLE_FRAGMENT, PEBBLE_LAYERS, pebbleScene } = await import("../src/wallpaper/pebble-wallpaper.js");
  for (const [id, scene, layers] of [["stage", stageScene, STAGE_LAYERS], ["pebbles", pebbleScene, PEBBLE_LAYERS]]) {
    for (const tone of ["light", "dark"]) for (const only of ["", ...layers]) {
      const svg = scene(tone, only);
      assert.equal(svg, scene(tone, only));
      assert.doesNotMatch(svg, /undefined|NaN/, `${id} ${only}`);
      for (const [, name] of svg.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(svg.includes(`id="${name}"`), name);
    }
    assert.ok(css.includes(`data-wallpaper="${id}"][data-theme="light"] .wallpaper`), id);
    assert.ok(pickWallpaperAccent(WALLPAPERS.find((wallpaper) => wallpaper.id === id).accents), id);
  }
  const plate = stageScene("light", "plate");
  assert.equal(plate.match(/<path transform="translate\(/g).length, 2 * OS_LINES[1].length, "each letter of the name, and its glow");
  assert.doesNotMatch(plate, /<text/, "a picture has no fonts to rely on");
  assert.doesNotMatch(PEBBLE_FRAGMENT, /undefined|NaN/);
  assert.equal(WALLPAPERS.find(({ id }) => id === "stage").dark, true, "words on it are white in both themes");
});

test("the worker hands over pictures that outlive it", () => {
  assert.doesNotMatch(worker, /transferToImageBitmap/, "such a picture can be lost when the worker ends");
});

test("a window on its way out of a shelf does not hide that shelf", () => {
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  const occlusion = main.slice(main.indexOf("function updateShelfOcclusion"), main.indexOf("function revealLauncherFromEdge"));
  assert.match(occlusion, /if \(!element\.classList\.contains\("is-from-shelf"\)\) \{\s*const rect = element\.getBoundingClientRect/);
  assert.match(main, /onfinish = flight\.oncancel = \(\) => \{\s*element\.classList\.remove\("is-from-shelf"\);\s*scheduleShelfOcclusion\(\)/);
});

test("the Wash wallpaper is soft blue light with a trace of the warm colours of the logo", async () => {
  const { DRAWN_MOTIONS } = await import("../src/wallpaper/drawn-wallpaper.js");
  const [width, height] = [320, 200];
  for (const tone of ["light", "dark"]) {
    const whole = washLight(tone, width, height);
    assert.deepEqual(washLight(tone, width, height), whole, "the same every time");
    let [blue, warm, jump] = [0, 0, 0];
    for (let at = 0; at < whole.length; at += 4) {
      const more = whole[at + 2] - whole[at];
      if (more > 20) blue += 1;
      else if (more < 0) warm += 1;
      if ((at / 4) % width) for (let part = 0; part < 3; part += 1) jump = Math.max(jump, Math.abs(whole[at + part] - whole[at + part - 4]));
    }
    const all = width * height;
    assert.ok(blue / all > 0.5, `${tone}: blue ${blue / all}`);
    assert.ok(warm / all > 0.001 && warm / all < 0.04, `${tone}: warm ${warm / all}`);
    assert.ok(jump < 24, `${tone}: nothing in it has an edge, ${jump}`);
    // Several helpers work out a part of the rows each; the layers of the movement lie over each other as the whole does.
    const lower = washLight(tone, width, height, { top: 70 });
    assert.ok(lower.every((value, at) => Math.abs(value - whole[70 * width * 4 + at]) <= 1));
    const [sky, veil] = ["sky", "veil"].map((layer) => washLight(tone, width, height, { layer }));
    assert.ok(whole.every((value, at) => {
      if (at % 4 === 3) return value === 255;
      const alpha = veil[at - (at % 4) + 3] / 255;
      return Math.abs(sky[at] * (1 - alpha) + veil[at] * alpha - value) <= 3;
    }), tone);
    assert.doesNotMatch(washOx(tone, undefined, true), /NaN|undefined/);
  }
  assert.deepEqual(DRAWN_MOTIONS.wash.layers, ["sky", "veil", "ox"]);
  assert.match(washOx("light", { width: 1432, height: 830 }), /^<svg [^>]*width="1432" height="830"/, "a layer has the shape of the screen, or it would be squashed");
  assert.match(washOx("light"), /M1306 92h29/, "the ox stays at the upper right");
  assert.match(css, /data-wallpaper="wash"\]\[data-theme="light"\] \.wallpaper/);
  assert.ok(pickWallpaperAccent(WALLPAPERS.find(({ id }) => id === "wash").accents));
});

test("the Stamps are one colour in few tones and whole dots, for any size of screen, and are pushed in by steps", async () => {
  const { DRAWN_MOTIONS } = await import("../src/wallpaper/drawn-wallpaper.js");
  for (const tone of ["light", "dark"]) {
    const scene = stampScene(tone, "", { width: 1441, height: 901 });
    assert.equal(scene, stampScene(tone, "", { width: 1441, height: 901 }));
    assert.match(scene, /^<svg [^>]*viewBox="0 0 1441 901" width="1441" height="901" shape-rendering="crispEdges">/);
    assert.doesNotMatch(scene, /NaN|undefined|Gradient|filter|opacity|d=""/);
    for (const [, x, y] of scene.matchAll(/<use [^>]*x="([^"]+)" y="([^"]+)"/g)) assert.ok(Number.isInteger(+x) && Number.isInteger(+y));
    assert.equal(new Set(scene.match(/fill="#\w+"/g)).size, 7, "the ground, three lit and three dim");
  }
  assert.notEqual(stampTurn(0, 0), stampTurn(1, 0));
  for (const [column, row] of [[-9, -7], [0, 0], [30, 12]]) assert.ok(stampTurn(column, row) >= 0 && stampTurn(column, row) < STAMP_TURNS);
  assert.match(STAMP_FRAGMENT, /floor\(time \* 4\.0\)/, "by steps");
  assert.deepEqual(DRAWN_MOTIONS.weave.layers, ["form"]);
});

test("a design without animations lets the wallpaper move once that is asked for", () => {
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /function wallpaperRests\(\) \{\s*if \(setHas\("animations"\)\) return prefersReducedMotion\(\);\s*const moves = ui\.wallpaperPlace === "desktop" \? ui\.wallpaperMoves : screenMoves\(ui\.wallpaperPlace\);\s*return !moves/);
  assert.match(main, /reduced: wallpaperRests,\s*cuts: prefersReducedMotion/);
});

test("the clock on a solid bar can be read whatever the wallpaper is like", () => {
  const css = ["aquarelle", "bevel"].map((id) => readFileSync(new URL(`../src/design/visual-sets/${id}.css`, import.meta.url), "utf8")).join("");
  for (const id of ["aquarelle", "bevel"]) {
    assert.match(css, new RegExp(`data-visual-set="${id}"\\] \\.statusbar :is\\(\\.dynamic-island, \\.island-clock-button\\) \\{\\s*--ink: inherit;`), "in the ink of the bar");
    assert.match(css, new RegExp(`data-visual-set="${id}"\\] \\.statusbar \\.island-clock-button\\.island-clock-button \\{[^}]*background: color-mix[^}]*color: var\\(--ink\\)`), "in a field of its own");
  }
  assert.match(css, /\.is-menu-open :is\(\.icon, \.window-title\) \{[^}]*color: var\(--ink\)/, "nor is the title white on paper while its menu is open");
  assert.match(css, /data-visual-set="bevel"\]\[data-theme="light"\] \.popover-island \{[^}]*--ink: #000000;[^}]*--island-bg: #c6c6c6/, "black on grey in the panel of the clock too");
});
