import test from "node:test";
import assert from "node:assert/strict";

import { APPS } from "../src/data.js";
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
  timer: "#ee984b",
};

test("every application adds colored layered detail without replacing its original symbol", () => {
  for (const [appId, app] of Object.entries(APPS)) {
    const markup = appIconArtwork(appId, app.glyph);
    assert.ok(markup.startsWith(`<svg class="icon app-glyph app-glyph-${appId}"`), `${appId} renders a dedicated logo`);
    assert.equal((markup.match(/<svg /g) || []).length, 1, `${appId} leaves the background to the plain tile`);
    assert.ok(markup.includes(`data-app-glyph="${appId}"`), `${appId} has its own glyph`);
    assert.ok(markup.includes("<linearGradient"), `${appId} has painted detail`);
    assert.ok(markup.includes(EXPECTED_ACCENTS[appId]), `${appId} uses its app-specific color on the white tile`);
    for (const silhouette of ORIGINAL_SILHOUETTES[appId] || []) {
      assert.ok(markup.includes(silhouette), `${appId} keeps ${silhouette}`);
    }
  }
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
