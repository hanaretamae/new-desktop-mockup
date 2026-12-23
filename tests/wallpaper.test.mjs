import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { auroraScene, renderSculpture, rgb, sculptureMesh } from "../src/prism-wallpaper.js";
import { parseColor, pickWallpaperAccent, relativeLuminance } from "../src/color.js";
import { WALLPAPERS } from "../src/data.js";
import { WALLPAPER_COLORS, groupPalettes, pictureSize } from "../src/wallpaper.js";

const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const worker = readFileSync(new URL("../src/wallpaper-worker.js", import.meta.url), "utf8");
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

test("the background composition is two deterministic glass ribbons and two pearls, leaving the centre to the flower", () => {
  const scene = auroraScene(1440, 900);
  assert.deepEqual(scene, auroraScene(1440, 900), "the same viewport gives the same still");
  assert.equal(scene.ribbons.length, 2);
  assert.equal(scene.pearls.length, 2);
  assert.ok(scene.ribbons[0].width > scene.ribbons[1].width, "the sky-blue ribbon leads");
  const accents = new Set(scene.ribbons.flatMap((ribbon) => ribbon.stops.map(([, name]) => name)));
  for (const name of ["bright", "ice", "under", "blush", "mint", "lemon"]) assert.ok(accents.has(name), name);
  for (const ribbon of scene.ribbons) {
    assert.ok(ribbon.path.startsWith("M"));
    assert.ok(ribbon.width > 0);
    for (const value of ribbon.path.match(/-?\d+(?:\.\d+)?/g) || []) assert.ok(Number.isFinite(Number(value)));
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

test("the worker composites sculpture, caustics, stardust and grain without the legacy flower renderer", () => {
  assert.ok(worker.includes("auroraScene(width, height)"));
  assert.ok(worker.includes("paintRibbon(ctx, size, colors, ribbon, dark)"));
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
    const rule = css.match(new RegExp(`#app\\[data-wallpaper="${id}"\\] \\.wallpaper \\{([^}]+)\\}`))?.[1] || "";
    for (const color of colors) assert.ok(rule.includes(color), `${id} uses ${color}`);
    assert.ok(pickWallpaperAccent(colors), `${id} gives an accent`);
  }
});
