import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { parseColor, relativeLuminance } from "../src/color.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const scene = html.match(/<svg class="wallpaper-scene"[\s\S]*?<\/svg>/)?.[0] || "";

function variable(block, name) {
  return block.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();
}

function contrastRatio(first, second) {
  const light = Math.max(first, second);
  const dark = Math.min(first, second);
  return (light + 0.05) / (dark + 0.05);
}

test("the static glass-object wallpaper resolves every local SVG reference", () => {
  assert.ok(scene, "the inline wallpaper scene exists");
  const ids = new Set([...scene.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const references = [
    ...[...scene.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]),
    ...[...scene.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]),
  ];
  for (const reference of references) {
    assert.ok(ids.has(reference), `#${reference} has a definition`);
  }
  for (const id of ["wpOrb", "wpOrbitBack", "wpOrbitFront", "wpSatellite", "wpPetalPink", "wpPetalMint", "wpPetalLemon"]) {
    assert.ok(ids.has(id), `${id} belongs to the fictional glass object`);
  }
  assert.doesNotMatch(scene, /<animate(?:Transform)?\b/, "the wallpaper remains static");
});

test("light and dark skies preserve foreground and object contrast", () => {
  const finalPalette = css.slice(css.lastIndexOf("/* Aoi's official sky-blue"));
  const dark = finalPalette.match(/#app\s*\{([^}]+)\}/)?.[1] || "";
  const light = finalPalette.match(/#app\[data-theme="light"\]\s*\{([^}]+)\}/)?.[1] || "";
  assert.ok(dark && light, "both final theme palettes exist");

  const darkSky = relativeLuminance(parseColor(variable(dark, "wp-sky-0")));
  const lightSky = relativeLuminance(parseColor(variable(light, "wp-sky-0")));
  const white = relativeLuminance(parseColor("#f7f9ff"));
  const darkInk = relativeLuminance(parseColor("#131c2e"));
  assert.ok(contrastRatio(darkSky, white) >= 10, "night sky keeps light status text readable");
  assert.ok(contrastRatio(lightSky, darkInk) >= 8, "pale sky keeps dark status text readable");

  assert.ok(relativeLuminance(parseColor(variable(light, "bloom-0"))) < 0.35, "light petals retain a deep blue face");
  assert.ok(relativeLuminance(parseColor(variable(dark, "bloom-2"))) > 0.45, "dark petals retain a luminous cyan face");
  assert.ok(Number(variable(light, "wp-glow-core-opacity")) < Number(variable(dark, "wp-glow-core-opacity")), "light reduces washing glow");
  assert.ok(Number(variable(light, "wp-vignette-opacity")) < Number(variable(dark, "wp-vignette-opacity")), "edge shading is tuned independently");
});
