import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { APPS } from "../src/data.js";
import { MAKER_NAME, makerMark, shorthornMark } from "../src/brand.js";
import { appIconArtwork, svgIcon } from "../src/icons.js";

const ORIGINAL_SILHOUETTES = {
  files: [
    'M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z',
  ],
  browser: ['<circle cx="12" cy="12" r="9"', '<ellipse cx="12" cy="12" rx="4" ry="9"', "M3.5 12h17"],
  code: ["m8 7-5 5 5 5", "m16 7 5 5-5 5", "m13.5 4-3 16"],
  notes: ['<rect x="4" y="3.5" width="16" height="17" rx="3"', "M8 8.5h8M8 12.5h8M8 16.5h5"],
  music: ["M9 18V6l10-2v12", '<circle cx="6.5" cy="18" r="2.5"', '<circle cx="16.5" cy="16" r="2.5"'],
  terminal: ['<rect x="3" y="4" width="18" height="16" rx="3"', "m7 9 3 3-3 3", "M12.5 15H17"],
  mail: ['<rect x="3" y="5" width="18" height="14" rx="3"', "m4 7 8 6 8-6"],
  calendar: [
    '<rect x="3" y="5" width="18" height="16" rx="3"',
    "M3 10h18",
    "M8 3v4M16 3v4",
    "M7.5 14h2M11 14h2M14.5 14h2M7.5 17h2M11 17h2",
  ],
  photos: ['<rect x="3" y="4" width="18" height="16" rx="3"', '<circle cx="8.5" cy="9" r="1.5"', "m5 18 5-5 3 3 2.5-2.5L20 18"],
  settings: [
    "M4 7h10M18 7h2M4 12h2M10 12h10M4 17h7M15 17h5",
    '<circle cx="16" cy="7" r="2"',
    '<circle cx="8" cy="12" r="2"',
    '<circle cx="13" cy="17" r="2"',
  ],
  help: [
    '<circle cx="12" cy="12" r="9"',
    "M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7",
  ],
  relay: ["M7.3 8.6h9.4M7.3 12.2h5.6", '<circle cx="16.2" cy="12.2" r="1.15"'],
  blokk: ["M3.6 3.6h16v16h-16z", "M8.1 7.4h7v3.7h-7z", "M8.1 12.1h7v3.7h-7z"],
  timer: ['<circle cx="12" cy="13" r="7"', "M12 9v4l2.5 2.5", "M9 3h6M12 3v2"],
};

const EXPECTED_ACCENTS = {
  files: "#eaa43d",
  browser: "#3b9ee8",
  code: "#7379dc",
  notes: "#f3d679",
  music: "#ef5f98",
  terminal: "#46d7a5",
  mail: "#4b9fe1",
  calendar: "#ef7868",
  photos: "#927cc9",
  settings: "#6e8093",
  help: "#438ed8",
  relay: "#0f8a6d",
  tally: "#a4462f",
  burger: "#e2542b",
  blokk: "#ffe500",
  timer: "#ee984b",
  winver: "#5b6675",
  notifier: "#f0654f",
};

test("every application adds colored layered detail without replacing its original symbol", () => {
  for (const [appId, app] of Object.entries(APPS)) {
    const markup = appIconArtwork(appId, app.glyph);
    assert.ok(markup.startsWith(`<svg class="icon app-glyph app-glyph-${appId}"`), `${appId} renders a dedicated logo`);
    assert.equal((markup.match(/<svg /g) || []).length, 1, `${appId} leaves the background to the shared glass tile`);
    assert.ok(markup.includes(`data-app-glyph="${appId}"`), `${appId} has its own glyph`);
    // Third-party icons are in the style of their app.
    if (!app.thirdParty) assert.ok(markup.includes("<linearGradient"), `${appId} has painted detail`);
    assert.ok(markup.includes(EXPECTED_ACCENTS[appId]), `${appId} uses its app-specific color in the shared glass tile`);
    for (const silhouette of ORIGINAL_SILHOUETTES[appId] || []) {
      assert.ok(markup.includes(silhouette), `${appId} keeps ${silhouette}`);
    }
  }
});

test("all app symbols sit in the same prismatic liquid-glass material", () => {
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const material = css.slice(css.indexOf(".app-icon {"), css.indexOf("/* Wallpaper */"));
  assert.ok(material.includes("radial-gradient"), "the tile has layered internal light");
  assert.ok(material.includes("color-mix(in srgb, var(--app-color"), "the app colour tints the glass");
  assert.ok(material.includes(".app-icon::before"), "the prism rim is present");
  assert.ok(material.includes(".app-icon::after"), "the softbox reflection is present");
  assert.ok(material.includes("drop-shadow"), "the symbol has depth");
});

test("repeated icons have unique, completely resolved SVG paint references", () => {
  const allIds = [];
  for (const appId of [...Object.keys(APPS), "files", "browser"]) {
    const markup = appIconArtwork(appId, APPS[appId].glyph);
    const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${appId} has no duplicate IDs within one instance`);
    for (const [, reference] of markup.matchAll(/url\(#([^)]+)\)/g)) {
      assert.ok(ids.includes(reference), `${appId} resolves #${reference}`);
    }
    allIds.push(...ids);
  }
  assert.equal(new Set(allIds).size, allIds.length, "IDs stay unique across apps and repeated renders");
});

test("an unknown application keeps the generic icon fallback", () => {
  assert.equal(appIconArtwork("unknown", "mail"), svgIcon("mail"));
  assert.equal(appIconArtwork("unknown"), svgIcon("window"));
});

test("the Shorthorn mark is symmetrical, monochrome and readable through negative space", () => {
  const markup = shorthornMark("boot-mark");
  assert.ok(markup.startsWith('<svg class="shorthorn boot-mark"'));
  assert.ok(markup.includes('viewBox="0 0 120 120"'));
  assert.ok(markup.includes('fill="currentColor"'));
  assert.ok(markup.includes('transform="matrix(-1 0 0 1 120 0)"'), "horns and ears are mirrored");
  assert.equal((markup.match(/fill-rule="evenodd"/g) || []).length, 2, "the blaze, eyes and nostrils are cut out");
  assert.doesNotMatch(markup, /linearGradient|radialGradient|stop-color|#[0-9a-f]{3,8}/i, "no colour or gradient is embedded");
  assert.doesNotMatch(markup, /opacity=/, "the mark uses one solid ink, not translucent extra tones");
});

test("the mark of the made-up maker is one solid, mirrored shape", () => {
  const markup = makerMark();
  assert.ok(markup.startsWith('<svg class="maker-mark" viewBox="0 0 120 120" fill="currentColor"'));
  assert.equal(MAKER_NAME, "TSUBAMEX");
  assert.equal((markup.match(/<path /g) || []).length, 1);
  const points = markup.match(/ d="([^"]+)"/)[1].match(/\d+/g).map(Number);
  const corners = Array.from({ length: points.length / 2 }, (_, index) => [points[index * 2], points[index * 2 + 1]]);
  for (const [x, y] of corners) assert.ok(corners.some(([a, b]) => a === 120 - x && b === y), `${x} ${y} has its mirror image`);
  assert.ok(!markup.includes("<text"), "it does not depend on a font");
  assert.doesNotMatch(markup, /gradient|stop-color|#[0-9a-f]{3,8}|opacity=/i, "one ink");
});
