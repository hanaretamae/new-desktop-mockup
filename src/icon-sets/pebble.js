// The Icon Set Pebble: flat signs on shapes that differ from app to app (docs/design/pebble/ICONS.md).
// A shape has the pale tone of a hue and the sign on it the deep one, so both can be told from any
// ground. The shapes are those of src/shapes.js. icons.js puts a set to use.
import { SHORTHORN_HEAD } from "../brand.js";
import { shapePath } from "../shapes.js";
import { ICONS } from "./aurora.js";

// [pale, middle, deep] of each hue
export const HUES = {
  rose: ["#ffd9e4", "#f07aa6", "#7a1246"],
  coral: ["#ffdad2", "#f5836a", "#7c2513"],
  apricot: ["#ffdcbd", "#f29a45", "#6b3400"],
  butter: ["#ffe58f", "#e0b21a", "#564100"],
  leaf: ["#c9f0b8", "#6cbb58", "#164f12"],
  mint: ["#b5f1dc", "#3fb797", "#004d3d"],
  sky: ["#cbe6ff", "#5aa9ec", "#0a4370"],
  iris: ["#dfe0ff", "#8a90f0", "#2b3290"],
  plum: ["#f3daff", "#bd82e0", "#58207c"],
  sand: ["#f1e4cf", "#bfa77c", "#4f3f1f"],
};

const fill = (d, color, more = "") => `<path d="${d}" fill="${color}"${more}/>`;
const ink = (d, color, width = 2) => `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const slab = (x, y, width, height, round, color, more = "") => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${round}" fill="${color}"${more}/>`;

// ---------- Apps: [shape, hue, turn of the shape, the sign with the three tones] ----------
const APPS = {
  files: ["square", "butter", 0, ([pale, middle, deep]) => fill("M6.3 8.2c0-.9.7-1.6 1.6-1.6h2.8l1.6 1.7h4c.9 0 1.6.7 1.6 1.6v.9H6.3z", middle) + slab(5.7, 10, 12.7, 7.5, 1.8, deep) + slab(14, 14.2, 2.5, 1.4, 0.7, pale)],
  // The round window of a ship, with the sea
  browser: ["cookie12", "sky", 0, ([pale, middle, deep]) => dot(12, 12, 6.3, deep) + dot(12, 12, 4.4, pale) + fill("M7.7 12.6c1.4-1 2.7-1 4.1 0s2.8 1 4.5 0a4.4 4.4 0 0 1-8.6 0z", middle)],
  code: ["pentagon", "iris", 0, ([, middle, deep]) => ink("M9.2 9.4 6.5 12.3l2.7 2.9M14.8 9.4l2.7 2.9-2.7 2.9", deep, 2) + ink("m13 8.3-2 8", middle, 1.8)],
  notes: ["cookie4", "apricot", 0, ([pale, middle, deep]) => slab(7, 6.3, 10, 11.6, 2.2, deep) + ink("M9.6 9.6h4.8M9.6 12.2h4.8M9.6 14.8h2.4", pale, 1.3) + dot(16.7, 16.9, 2.3, middle)],
  music: ["flower", "rose", 0, ([, middle, deep]) => ink("M10.3 15.4V8.2l5.3-1.2v7", deep, 1.8) + dot(8.8, 15.5, 2.1, deep) + dot(14.1, 14.2, 2.1, middle)],
  terminal: ["gem", "sand", 0, ([, middle, deep]) => ink("m7.7 9 3.2 3-3.2 3", deep, 2.2) + ink("M12.7 15.6h4", middle, 2.2)],
  messages: ["cookie7", "leaf", 0, ([pale, middle, deep]) => fill("M8.3 7h5.9c1.2 0 2.1.9 2.1 2.1v2.6c0 1.2-.9 2.1-2.1 2.1H10l-2.6 2.3v-2.5a2.1 2.1 0 0 1-1.2-1.9V9.1C6.2 7.9 7.1 7 8.3 7z", deep) + fill("M17.3 10.5c.9.2 1.5 1 1.5 1.9v2.3c0 .8-.4 1.4-1.1 1.7v1.9L15.5 16.7h-3.4c-.7 0-1.3-.3-1.6-.9h3.9a3 3 0 0 0 3-3z", middle)],
  mail: ["pill", "coral", 0, ([pale, , deep]) => slab(6.3, 8, 11.4, 8.2, 2, deep) + ink("m8.3 10.4 3.7 2.6 3.7-2.6", pale, 1.4)],
  calendar: ["arch", "mint", 0, ([pale, middle, deep]) => slab(7, 8, 10, 10, 2.2, deep) + slab(7, 8, 10, 3.2, 1.6, middle) + dot(14.3, 14.7, 1.5, pale) + ink("M9.5 13.6h1.6M9.5 15.9h1.6", pale, 1.2)],
  photos: ["clover", "plum", 0, ([pale, middle, deep]) => slab(6.6, 7.3, 10.8, 9.6, 2.2, deep) + dot(14.4, 10.3, 1.3, middle) + fill("M8 15.6 10.7 11.7l2 2.6 1-1.1 2.3 2.4z", pale)],
  settings: ["cookie9", "iris", 0, ([pale, middle, deep]) => ink("M7.5 9.6h9M7.5 14.6h9", middle, 2.2) + dot(14.2, 9.6, 2.2, deep) + dot(9.8, 14.6, 2.2, deep)],
  help: ["burst", "sky", 0, ([, , deep]) => ink("M9.7 10a2.4 2.4 0 1 1 3.7 2c-1 .7-1.4 1.1-1.4 2.1", deep, 2) + dot(12, 16.7, 1.25, deep)],
  timer: ["sunny", "coral", 0, ([pale, middle, deep]) => dot(12, 12.6, 5.5, deep) + ink("M12 12.6V9.7M12 12.6l2 1.2", pale, 1.4) + ink("M10.7 5.5h2.6", middle, 1.8)],
  winver: ["circle", "rose", 0, ([, , deep]) => `<g transform="translate(12 12) scale(.62) translate(-12 -12.7)">${fill(SHORTHORN_HEAD, deep)}</g>`],
  // The shapes themselves
  gallery: ["square", "plum", 0, ([, middle, deep]) => fill(shapePath("clover", 9.3, 9.3, 3.1), deep) + fill(shapePath("cookie9", 14.9, 9.3, 2.9), middle) + fill(shapePath("circle", 9.3, 14.9, 2.5), middle) + fill(shapePath("pill", 14.9, 14.9, 3.2), deep)],
  monitor: ["cookie6", "mint", 0, ([, middle, deep]) => slab(6.6, 12.5, 2.5, 4.5, 1.25, middle) + slab(10.75, 7, 2.5, 10, 1.25, deep) + slab(14.9, 10, 2.5, 7, 1.25, middle)],
};
const tidy = (markup) => markup.replace(/(\.\d*?[1-9])0+(?=\D)/g, "$1");
const appArt = ([shape, hue, turn, sign]) => () => `${fill(shapePath(shape, 12, 12, 10.9, turn), HUES[hue][0])}${tidy(sign(HUES[hue]))}`;
const SEATS = Object.fromEntries(Object.keys(APPS).map((name) => [name, [0, 0, 0.92]]));

// ---------- Folders: two flat pieces, and what is in one looks out of it ----------
const FOLD = HUES.butter;
const back = fill("M3 6.3C3 5 4 4 5.3 4h3.9c.6 0 1.2.3 1.6.7l1.3 1.3h6.6c1.3 0 2.3 1 2.3 2.3V12H3z", FOLD[1]);
const front = slab(2.2, 9, 19.6, 11.8, 3, "#ffd75e");
const INSIDE = { image: "sky", music: "rose", play: "coral", code: "iris", note: "sand", archive: "apricot", folder: "butter" };
const openFolder = (_, { inside = [{ name: "note" }, { name: "image" }] } = {}) => `${back}${inside.slice(0, 3).map(({ name }, index) => slab(4.8 + index * 4.3, 5.8 + (index % 2) * 0.8, 6, 8, 1.4, HUES[INSIDE[name] ?? "sand"][index % 2 ? 1 : 0])).join("")}${front}`;
const signedFolder = (sign) => () => tidy(`${back}${front}<g transform="translate(6.5 9.4)">${sign(FOLD[2])}</g>`);
// Drawn on 11 by 11
const FOLDER_SIGNS = {
  desktopFolder: (deep) => slab(1.2, 1.8, 8.6, 5.8, 1.4, deep) + ink("M4 9.3h3", deep, 1.4),
  documentsFolder: (deep) => slab(2.3, 1.2, 6.4, 8.6, 1.5, deep) + ink("M4 4h3M4 6.3h3", "#ffd75e", 1.1),
  downloadsFolder: (deep) => ink("M5.5 1.8v5M2.8 4.6l2.7 2.7 2.7-2.7M2.8 9.5h5.4", deep, 1.7),
  musicFolder: (deep) => ink("M4.2 8.1V2.4l4.3-1v5.7", deep, 1.4) + dot(3.1, 8.2, 1.6, deep) + dot(7.4, 7.2, 1.6, deep),
  picturesFolder: (deep) => slab(1.2, 1.6, 8.6, 7.8, 1.7, deep) + fill("M2.4 8.2 4.7 5l1.7 2.1.8-.9 1.5 2z", "#ffd75e") + dot(7.4, 3.9, 0.9, "#ffd75e"),
  projectsFolder: (deep) => ink("M3.7 2.8 1.3 5.5l2.4 2.7M7.3 2.8l2.4 2.7-2.4 2.7", deep, 1.7),
  publicFolder: (deep) => dot(5.5, 3.3, 2, deep) + fill("M1.7 9.3C1.9 7.2 3.3 6.2 5.5 6.2s3.6 1 3.8 3.1z", deep),
  templatesFolder: (deep) => slab(1.3, 1.5, 3.6, 3.6, 1, deep) + dot(7.9, 3.3, 1.8, deep) + dot(3.1, 7.9, 1.8, deep) + slab(6.1, 6.1, 3.6, 3.6, 1, deep),
  videosFolder: (deep) => slab(1.2, 1.8, 8.6, 7.4, 1.9, deep) + fill("M4.5 3.7v3.6l3-1.8z", "#ffd75e"),
};

// ---------- Files: a sheet with a cut corner and a shape for the kind ----------
const KINDS = {
  file: ["circle", "sand", ([, , deep]) => ink("M9.7 11.2h4.6M9.7 13.7h3", deep, 1.3)],
  note: ["cookie4", "sky", ([, , deep]) => ink("M9.2 10.3h5.6M9.2 12.5h5.6M9.2 14.7h3.4", deep, 1.3)],
  code: ["pentagon", "iris", ([, , deep]) => ink("M10.5 10.3 8.7 12.4l1.8 2.1M13.5 10.3l1.8 2.1-1.8 2.1", deep, 1.4)],
  image: ["clover", "leaf", ([, , deep]) => fill("M8.5 15 11 11.3l1.8 2.4.9-1L15.6 15z", deep) + dot(14.2, 10.2, 1, deep)],
  music: ["flower", "rose", ([, , deep]) => ink("M11 14.5v-4.4l3.3-.8v4.2", deep, 1.2) + dot(10, 14.5, 1.3, deep) + dot(13.3, 13.6, 1.3, deep)],
  play: ["cookie7", "coral", ([, , deep]) => fill("M10.3 9.5v6l5-3z", deep, ` stroke="${deep}" stroke-width="1"`)],
  archive: ["cookie9", "apricot", ([, , deep]) => ink("M12 8.9v1M12 11v1", deep, 1.5) + slab(10.5, 13, 3, 3, 1, deep)],
};
const page = `${fill("M7.5 1.8h6.3c.6 0 1.2.2 1.6.7l3.9 3.9c.5.4.7 1 .7 1.6v11.2a3 3 0 0 1-3 3H7.5a3 3 0 0 1-3-3v-14.4a3 3 0 0 1 3-3z", "#ffffff", ' stroke="#8a8590" stroke-opacity=".45" stroke-width=".5"')}`;
const fileArt = (name) => (id, { photo, cover, label } = {}) => {
  const [shape, hue, sign] = KINDS[name];
  const hold = (markup) => `<defs><clipPath id="${id}-in"><rect x="1.5" y="3.8" width="21" height="16.4" rx="3.6"/></clipPath><clipPath id="${id}-square"><rect x="2.5" y="2.5" width="19" height="19" rx="4"/></clipPath></defs>${markup}`;
  // The same picture may be on the page several times, so its names get a prefix.
  if (photo) return tidy(hold(`<g clip-path="url(#${id}-in)"><svg x="1.5" y="3.8" width="21" height="16.4" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">`)) + photo.replace(/(\bid="|url\(#)/g, `$1${id}-`) + "</svg></g>";
  if (cover) return tidy(hold(`<image href="${cover}" x="2.5" y="2.5" width="19" height="19" clip-path="url(#${id}-square)"/>`));
  const tones = HUES[hue];
  const middle = label ? 9.8 : 12.4;
  const kind = `<g transform="translate(12 ${middle}) scale(${label ? 0.78 : 1}) translate(-12 -12.4)">${fill(shapePath(shape, 12, 12.4, 5.7), tones[0])}${sign(tones)}</g>`;
  const wide = label ? Math.min(17, 5 + label.length * 3) : 0;
  return tidy(`${page}${kind}${label ? `${slab(Number((12.2 - wide / 2).toFixed(1)), 15.3, Number(wide.toFixed(1)), 6, 3, tones[2])}<text x="12.2" y="19.8" text-anchor="middle" font-size="${Math.min(4.3, 14 / label.length).toFixed(2)}" font-weight="700" fill="${tones[0]}">${label}</text>` : ""}`);
};

const FILES = {
  folder: (id, facts) => tidy(openFolder(id, facts)),
  emptyFolder: () => tidy(openFolder("", { inside: [] })),
  ...Object.fromEntries(Object.entries(FOLDER_SIGNS).map(([name, sign]) => [name, signedFolder(sign)])),
  ...Object.fromEntries(Object.keys(KINDS).map((name) => [name, fileArt(name)])),
  drive: () => tidy(`${slab(2, 6.5, 20, 11.5, 3.6, HUES.iris[1])}${slab(2, 11, 20, 7, 3.4, HUES.iris[0])}${dot(18, 14.5, 1.3, HUES.leaf[1])}${ink("M5.5 14.5h5", HUES.iris[2], 1.5)}`),
  externalDrive: () => tidy(`${slab(5, 2, 14, 20, 4, HUES.mint[1])}${fill(shapePath("cookie9", 12, 9.5, 4.6), HUES.mint[0])}${dot(12, 18, 1.3, HUES.mint[2])}`),
};

// ---------- Users: big flat shapes that fill the frame ----------
const ground = (color) => fill("M-1-1h26v26H-1z", color);
const USERS = {
  // A kite in the sky
  sora: () => tidy(`${ground(HUES.sky[0])}${fill(shapePath("cookie7", 6, 21, 9), "#ffffff")}${fill(shapePath("cookie9", 19, 23, 7), "#ffffff")}${ink("M10 14.5c-2 1.5 0 2.5-2 4.5", HUES.coral[2], 1.2)}${fill("M19.5 2.5 18 11.5l-8 3L8 7.5z", HUES.coral[1], ` stroke="${HUES.coral[1]}" stroke-width="1.5"`)}${ink("M19.5 2.5 10 14.5", HUES.coral[2], 0.9)}`),
  // The sun over a calm sea
  nagi: () => tidy(`${ground(HUES.apricot[0])}${fill(shapePath("sunny", 13.5, 11.5, 7.2), HUES.coral[1])}${slab(-1, 14.5, 26, 12, 0, HUES.iris[2])}${ink("M6 18h12", HUES.apricot[0], 1.6)}${ink("M9.5 21.3h9", HUES.iris[1], 1.6)}`),
  guest: () => tidy(`${ground(HUES.leaf[0])}${fill(shapePath("flower", 12, 12, 9.8), "#ffffff")}${fill(shapePath("cookie9", 12, 12, 4), HUES.butter[1])}`),
};

// Lines with a filled part of the same ink, a little thicker than those of Aurora
const SYMBOLS = Object.fromEntries(Object.entries(ICONS).map(([name, markup]) => [name, markup.replace(/ rx="([\d.]+)"(?! ry)/g, (_, round) => ` rx="${Math.min(4.5, Number(round) * 1.4).toFixed(1)}"`)]));
// The shape is the tile.
const TILE = { round: "0px", light: { bg: "transparent", edge: "transparent", ink: "#58207c" }, dark: { bg: "transparent", edge: "transparent", ink: "#f3daff" } };

export const PEBBLE_ICONS = { symbols: SYMBOLS, line: { width: 2.1, cap: "round", join: "round" }, apps: Object.fromEntries(Object.entries(APPS).map(([name, drawing]) => [name, appArt(drawing)])), seats: SEATS, files: FILES, users: USERS, tile: TILE };
