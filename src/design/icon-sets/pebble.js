// The Icon Set Pebble: large flat shapes seen through a round window (docs/design/pebble/ICONS.md).
// Every ground is a circle, and what lies in it is larger than the window and is cut off by its edge.
// icons.js puts a set to use.
import { roundHead } from "../brand.js";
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

// The full tone of each, for grounds and large shapes. Cream shows on all of them (3:1 and more) but butter and sand,
// which take a deep tone.
const FULL = { rose: "#e83a7c", coral: "#e54527", apricot: "#de6a00", butter: "#ffc72e", leaf: "#2f9440", mint: "#0a9176", sky: "#1c7fdf", iris: "#6d70f2", plum: "#a95fdc", sand: "#e6d6b8" };
const CREAM = "#fff7ea";

const fill = (d, color, more = "") => `<path d="${d}" fill="${color}"${more}/>`;
const ink = (d, color, width = 2) => `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const slab = (x, y, width, height, round, color, more = "") => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${round}" fill="${color}"${more}/>`;

const turned = (angle, x, y, markup) => `<g transform="rotate(${angle} ${x} ${y})">${markup}</g>`;

// ---------- Apps: [the ground, what lies in the window] ----------
const APPS = {
  files: [FULL.butter, () => fill("M2.600 27V8.200a2.600 2.600 0 0 1 2.600-2.600h4.200l2.200 2.400H21.400v19z", "#9a5a00") + turned(8, 14, 13, slab(10.4, 7.2, 8, 13, 1.8, HUES.apricot[0])) + turned(-6, 10, 13, slab(5.6, 8, 8.600, 13, 1.8, CREAM)) + slab(0, 13.6, 24, 14, 3.4, HUES.butter[2])],
  // The round window of a ship, with the sun over the sea
  browser: [HUES.sky[2], () => dot(12, 12, 8.4, HUES.sky[0]) + dot(14.8, 9.6, 3, FULL.coral) + fill("M3.700 13.300c2-1.600 3.700-1.600 5.500-.2s3.700 1.400 5.600 0 3.600-1.300 5.500-.2A8.400 8.400 0 0 1 3.700 13.300z", FULL.sky)],
  code: [HUES.iris[2], () => ink("M10 6.500 4.700 12l5.300 5.500", HUES.iris[0], 3.6) + ink("M14 6.500 19.300 12 14 17.500", HUES.coral[1], 3.6)],
  notes: [FULL.apricot, () => turned(-9, 12, 14, slab(5.6, 5.6, 13, 22, 2.4, CREAM) + ink("M8.900 10.300h6.400M8.900 14h6.400M8.900 17.700h3.400", HUES.apricot[2], 1.7)) + turned(38, 18, 15, slab(16.4, 7, 3.6, 13, 1.8, "#4d2500"))],
  // A record that is larger than the window, and the arm on it
  music: [FULL.rose, () => dot(9.6, 14.6, 9, "#4a0a2a") + dot(9.6, 14.6, 3.6, FULL.butter) + dot(9.6, 14.6, 1, "#4a0a2a") + ink("M19.300 4.500v6.200l-4.100 4.300", CREAM, 2.2) + dot(19.3, 5, 2, CREAM)],
  terminal: [FULL.sand, () => ink("m6 7.200 5 4.800-5 4.800", HUES.sand[2], 3.4) + slab(12.8, 14.7, 6.6, 3.6, 1.6, "#c43416")],
  messages: [FULL.leaf, () => fill("M4.600 17.600l.4-3A6 6 0 1 1 8.200 15.700z", HUES.leaf[0]) + slab(9.6, 11.8, 16, 7.8, 3.9, "#0a3008") + dot(13.3, 15.7, 1.1, CREAM) + dot(16.4, 15.7, 1.1, CREAM) + dot(19.5, 15.7, 1.1, CREAM)],
  mail: [FULL.coral, () => slab(-1, 8.6, 26, 18, 2, CREAM) + fill("M-1 8.600h26L13.500 17.400a2.500 2.500 0 0 1-3 0z", HUES.coral[2]) + dot(12, 16.6, 2.7, FULL.butter)],
  calendar: [FULL.mint, () => slab(4.4, 6.2, 15.2, 21, 3, CREAM) + fill("M4.400 11.200v-2a3 3 0 0 1 3-3h9.200a3 3 0 0 1 3 3v2z", HUES.mint[2]) + [[8.2, 14.3], [12, 14.3], [8.2, 18.2]].map(([x, y]) => dot(x, y, 1.2, FULL.mint)).join("") + dot(15, 17.2, 2.7, FULL.coral)],
  photos: [HUES.plum[0], () => fill(shapePath("sunny", 15.2, 8.6, 4.2), FULL.coral) + dot(18.6, 23.4, 9.4, FULL.plum) + dot(6.8, 22.6, 9.4, HUES.plum[2])],
  settings: [FULL.iris, () => fill(shapePath("cookie7", 17.8, 6.6, 5), "#171c5e") + dot(17.8, 6.6, 1.7, FULL.iris) + fill(shapePath("cookie9", 9.6, 14.2, 7.8), HUES.iris[0]) + dot(9.6, 14.2, 2.9, FULL.iris)],
  help: [FULL.sky, () => ink("M8.700 9a3.500 3.500 0 1 1 5.400 2.900c-1.400 1-2.100 1.600-2.100 3", CREAM, 3.2) + dot(12, 18.6, 1.9, CREAM)],
  clock: [HUES.coral[0], () => dot(12, 12, 8.2, FULL.coral) + fill("M12 12V3.800a8.200 8.200 0 0 1 7.100 12.300z", HUES.coral[2]) + ink("M12 12 8.200 14.600", CREAM, 2.2) + dot(12, 12, 1.5, CREAM)],
  // A film that is wider than the window, and the sign that starts it
  player: [HUES.rose[2], () => slab(-2, 4.6, 28, 14.8, 0, FULL.rose) + [0.6, 5, 9.4, 13.8, 18.2].map((x) => slab(x, 5.9, 2.4, 2, 0.7, HUES.rose[2]) + slab(x + 1.6, 16.1, 2.4, 2, 0.7, HUES.rose[2])).join("") + fill("M9.400 8.800c0-.8.8-1.200 1.500-.8l4.900 3.200c.6.400.6 1.200 0 1.600l-4.900 3.200c-.7.4-1.500 0-1.500-.8z", CREAM)],
  archiver: [HUES.apricot[0], () => turned(-7, 12, 13, slab(3.2, 7.4, 17.6, 20, 3, FULL.apricot) + slab(9.6, 5.2, 4.8, 24, 1.4, HUES.apricot[2]) + ink("M5.600 11.400h2M5.600 15h2M16.400 12.600h2M16.400 16.200h2", HUES.apricot[2], 1.5))],
  calculator: [HUES.sand[2], () => slab(5, 4.6, 14, 5.2, 2.2, HUES.sand[0]) + [[7.2, 13.4], [12, 13.4], [7.2, 18], [12, 18]].map(([x, y]) => dot(x, y, 1.8, HUES.sand[1])).join("") + slab(15, 11.6, 3.8, 10, 1.9, FULL.butter)],
  sysinfo: [HUES.iris[0], () => ink("M8.500 0v24M12 0v24M15.500 0v24M0 8.500h24M0 12h24M0 15.500h24", HUES.iris[2], 1.3) + slab(5.4, 5.4, 13.2, 13.2, 3.2, FULL.iris) + ink("M12 11.800v3.400", CREAM, 2.300) + dot(12, 8.6, 1.35, CREAM)],
  winver: [HUES.rose[2], () => `<g transform="translate(12 12.400) scale(.86) translate(-12 -12.700)">${roundHead(HUES.rose[0], HUES.rose[1], HUES.rose[2])}</g>`],
  // The shapes themselves
  gallery: [HUES.plum[2], () => fill(shapePath("clover", 7.6, 7.8, 5), HUES.coral[1]) + fill(shapePath("cookie9", 16.9, 8.2, 4.4), HUES.sky[1]) + dot(8.2, 17, 4, FULL.butter) + fill(shapePath("pill", 16.8, 16.9, 5), HUES.leaf[1])],
  monitor: [HUES.mint[2], () => slab(4, 13.4, 4.6, 14, 2.3, HUES.mint[1]) + slab(9.7, 5, 4.6, 22, 2.3, FULL.butter) + slab(15.4, 9.4, 4.6, 18, 2.3, HUES.mint[0])],
};
const tidy = (markup) => markup.replace(/(\.\d*?[1-9])0+(?=\D)/g, "$1");
const appArt = ([ground, shapes]) => (id = "pebble") => `${dot(12, 12, 10.9, ground)}<clipPath id="${id}-window">${dot(12, 12, 10.9, "#000")}</clipPath><g clip-path="url(#${id}-window)">${tidy(shapes())}</g>`;

// ---------- Apps in one hue: one sign in one tone on the ground, whole and well inside the window ----------
// The tones are those of the accent colour (styles.css), so nothing is drawn again when that changes.
const GROUND = "var(--icon-one-ground)";
const SIGN = "var(--icon-one-sign)";
const ONE_HUE = {
  files: () => slab(4.8, 5.8, 7.6, 6, 1.9, SIGN) + slab(4.8, 7.6, 14.4, 10.8, 2.4, SIGN) + ink("M7.600 11.100h8.800", GROUND, 1.6),
  browser: () => dot(12, 12, 7.6, SIGN) + dot(14.4, 9.2, 2, GROUND) + ink("M4 13.900c1.900-1.500 3.500-1.500 5.200-.2s3.500 1.300 5.300 0 3.500-1.300 5.500-.2", GROUND, 1.7),
  code: () => ink("M9.900 7.400 5.400 12l4.500 4.600M14.100 7.400 18.600 12l-4.500 4.600", SIGN, 2.8),
  notes: () => slab(6, 4.6, 12, 14.8, 2.6, SIGN) + ink("M9 9h6M9 12.300h6M9 15.600h3", GROUND, 1.6),
  music: () => dot(10.8, 13, 6.6, SIGN) + dot(10.8, 13, 1.9, GROUND) + ink("M18.300 5.400v5.200l-3.500 3.600", GROUND, 4.6) + ink("M18.300 5.400v5.200l-3.500 3.600", SIGN, 2),
  terminal: () => ink("m6.500 7.600 4.600 4.400-4.600 4.400", SIGN, 2.9) + ink("M13.700 16.400h4", SIGN, 2.9),
  messages: () => fill("M5 16.600l.4-2.700a5.400 5.400 0 1 1 2.900 1.500z", SIGN) + slab(9.4, 10.8, 11, 8, 4, GROUND) + slab(10.6, 12, 8.600, 5.6, 2.8, SIGN),
  mail: () => slab(4.4, 6.6, 15.2, 11, 2.8, SIGN) + ink("M7.400 10.200 12 13.500l4.600-3.300", GROUND, 1.7),
  calendar: () => slab(5.2, 5.2, 13.6, 14, 3, SIGN) + ink("M7.600 9.700h8.800", GROUND, 1.6) + dot(9, 13.4, 1.1, GROUND) + dot(12, 13.4, 1.1, GROUND) + dot(14.8, 16, 1.5, GROUND),
  photos: () => dot(15.4, 8.2, 2.7, SIGN) + dot(17.8, 22.2, 7.6, SIGN) + dot(7.4, 21.4, 9.8, GROUND) + dot(7.4, 21.4, 8.4, SIGN),
  settings: () => fill(shapePath("cookie9", 12, 12, 7.8), SIGN) + dot(12, 12, 2.7, GROUND),
  help: () => ink("M8.900 9.200a3.200 3.200 0 1 1 5 2.700c-1.300.9-1.900 1.500-1.900 2.700", SIGN, 2.7) + dot(12, 18.1, 1.6, SIGN),
  clock: () => dot(12, 12, 7.6, SIGN) + ink("M12 7.900V12l2.800 2", GROUND, 1.9),
  player: () => fill("M7.800 6.400c0-1.300 1.300-2 2.400-1.300l8 5.300c1 .7 1 2.100 0 2.800l-8 5.300c-1.100.7-2.400 0-2.400-1.300z", SIGN),
  archiver: () => slab(4.4, 6.8, 15.2, 10.8, 2.6, SIGN) + ink("M9.700 6v12.500M14.300 6v12.500", GROUND, 1.5),
  calculator: () => slab(6, 4.4, 12, 15.2, 2.8, SIGN) + ink("M8.900 8.200h6.200", GROUND, 2) + [9, 12, 15].map((x) => dot(x, 12.6, 1, GROUND) + dot(x, 16, 1, GROUND)).join(""),
  sysinfo: () => ink("M9.500 4.400v15.200M14.500 4.400v15.200M4.400 9.500h15.200M4.400 14.500h15.200", SIGN, 1.7) + slab(6.4, 6.400, 11.2, 11.2, 2.6, SIGN) + ink("M12 11.900v2.700", GROUND, 1.8) + dot(12, 9.2, 1.1, GROUND),
  winver: () => `<g transform="translate(12 12.300) scale(.72) translate(-12 -12.700)">${roundHead(SIGN, SIGN, GROUND)}</g>`,
  gallery: () => fill(shapePath("clover", 8.2, 8.2, 3.8), SIGN) + fill(shapePath("cookie9", 15.9, 8.2, 3.6), SIGN) + dot(8.2, 15.9, 3.4, SIGN) + fill(shapePath("pill", 15.9, 15.9, 4), SIGN),
  monitor: () => ink("M7.300 13.600v3.400M12 7v10M16.700 10.300V17", SIGN, 3),
};
// Those of other makers in the lines of their symbols, as they have no other drawing in one tone
const LINED = { blokk: "blokk", relay: "relay", tally: "tally", burger: "burger", "burger-laos": "burgerLaos" };
const lined = (name) => () => `<g transform="translate(12 12) scale(.62) translate(-12 -12)" stroke="${SIGN}" stroke-width="2.6">${ICONS[name]}</g>`;
const inOneHue = Object.fromEntries([...Object.entries(ONE_HUE), ...Object.entries(LINED).map(([app, name]) => [app, lined(name)])].map(([name, sign]) => [name, appArt([GROUND, sign])]));
const SEATS = Object.fromEntries(Object.keys(APPS).map((name) => [name, [0, 0, 0.94]]));

// ---------- Folders: two round pieces, and what is in one looks out of it ----------
const back = (color) => slab(2.4, 3.2, 10.4, 9, 3.2, color) + slab(2.4, 5.6, 19.2, 13, 4, color);
const front = (color) => slab(1.6, 9.4, 20.8, 12, 4.6, color);
const INSIDE = { image: "sky", music: "rose", play: "coral", code: "iris", note: "sand", archive: "apricot", folder: "butter" };
const openFolder = (_, { inside = [{ name: "note" }, { name: "image" }] } = {}) => `${back("#d98a00")}${inside.slice(0, 3).map(({ name }, index) => turned([-7, 5, 9][index], 7 + index * 4.6, 10, slab(4.2 + index * 4.4, 4.6 + (index % 2) * 0.9, 6.6, 9, 1.8, name === "note" ? CREAM : FULL[INSIDE[name] ?? "sand"]))).join("")}${front(FULL.butter)}`;
// Those of the home: [hue, the sign, in the pale tone and drawn on 11 by 11]
const FOLDER_SIGNS = {
  desktopFolder: ["iris", (pale) => slab(0.9, 1, 9.2, 6.4, 1.7, pale) + ink("M3.600 9.700h3.800", pale, 1.7)],
  documentsFolder: ["sky", (pale, deep) => slab(2, 0.6, 7, 9.8, 1.8, pale) + ink("M4 3.700h3M4 6.300h3", deep, 1.3)],
  downloadsFolder: ["leaf", (pale) => ink("M5.500 1v5.600M2.300 4.200l3.200 3.200 3.200-3.200M2 10.100h7", pale, 2)],
  musicFolder: ["rose", (pale) => ink("M4.200 8.400V2.200l4.900-1.200v6", pale, 1.7) + dot(2.8, 8.5, 1.9, pale) + dot(7.7, 7.2, 1.9, pale)],
  picturesFolder: ["mint", (pale, deep) => slab(0.8, 0.9, 9.4, 9, 2, pale) + fill("M2.200 8.500 4.700 4.900l1.800 2.300.8-1 1.600 2.300z", deep) + dot(7.6, 3.5, 1.1, deep)],
  projectsFolder: ["plum", (pale) => ink("M3.600 2 .8 5.400l2.800 3.400M7.400 2l2.800 3.400-2.800 3.400", pale, 2)],
  publicFolder: ["apricot", (pale) => dot(5.5, 2.8, 2.3, pale) + fill("M.9 10C1.100 7.300 2.800 6 5.500 6s4.400 1.300 4.600 4z", pale)],
  templatesFolder: ["sand", (pale, deep) => slab(0.9, 0.9, 4.1, 4.1, 1.2, deep) + dot(8.1, 3, 2.1, deep) + dot(3, 8.1, 2.1, deep) + slab(6, 6, 4.1, 4.1, 1.2, deep)],
  videosFolder: ["coral", (pale, deep) => slab(0.7, 1.2, 9.6, 8.2, 2.2, pale) + fill("M4.300 3.200v4.200l3.500-2.100z", deep)],
};
// The back is darker than the front, in its own hue.
const signedFolder = ([hue, sign]) => () => tidy(`${back(`color-mix(in oklab, ${FULL[hue]} 62%, ${HUES[hue][2]})`)}${front(FULL[hue])}<g transform="translate(6.900 10.350) scale(.93)">${sign(CREAM, HUES[hue][2])}</g>`);

// ---------- Files: a sheet in the pale tone with a bite out of its corner, where a pebble lies ----------
const KINDS = {
  file: ["sand", (deep) => ink("M8.500 11h7M8.500 14.400h4.500", deep, 1.9)],
  note: ["sky", (deep) => ink("M8.200 9.600h5.800M8.200 12.800h7.600M8.200 16h4.600", deep, 1.8)],
  code: ["iris", (deep) => ink("M9.900 9.600 6.900 12.800l3 3.200M14.100 9.600l3 3.200-3 3.200", deep, 2.1)],
  image: ["leaf", (deep, full) => dot(14.9, 11.2, 1.9, full) + fill("M6.400 17.200l3.900-6 3 4 1.500-1.700 2.800 3.700z", deep, ` stroke="${deep}" stroke-width=".8"`)],
  music: ["rose", (deep) => ink("M10.300 15.600V9.500l5.400-1.300v5.900", deep, 1.8) + dot(8.7, 15.7, 2.1, deep) + dot(14.1, 14.3, 2.1, deep)],
  play: ["coral", (deep) => fill("M9.600 9v7.600l6.400-3.800z", deep, ` stroke="${deep}" stroke-width="1.6"`)],
  archive: ["apricot", (deep, full) => ink("M12 3.200v1.600M12 6.800v1.600M12 10.400v1", deep, 2) + slab(9.6, 12.6, 4.8, 5, 1.6, deep) + dot(12, 15.4, 1, full)],
};
const page = (color) => fill("M7.200 1.900h6.800A4.700 4.700 0 0 0 20 8.200V18.900a3.200 3.200 0 0 1-3.200 3.200H7.200A3.200 3.200 0 0 1 4 18.900V5.100a3.200 3.200 0 0 1 3.200-3.200z", color);
const fileArt = (name) => (id, { photo, cover, label } = {}) => {
  const [hue, sign] = KINDS[name];
  const hold = (markup) => `<defs><clipPath id="${id}-in"><rect x="1.5" y="3.8" width="21" height="16.4" rx="4.4"/></clipPath><clipPath id="${id}-square"><rect x="2.5" y="2.5" width="19" height="19" rx="4.6"/></clipPath></defs>${markup}`;
  // The same picture may be on the page several times, so its names get a prefix.
  if (photo) return tidy(hold(`<g clip-path="url(#${id}-in)"><svg x="1.5" y="3.8" width="21" height="16.4" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">`)) + photo.replace(/(\bid="|url\(#)/g, `$1${id}-`) + "</svg></g>";
  if (cover) return tidy(hold(`<image href="${cover}" x="2.5" y="2.5" width="19" height="19" clip-path="url(#${id}-square)"/>`));
  const [pale, , deep] = HUES[hue];
  const kind = label ? `<g transform="translate(11.300 9.600) scale(.72) translate(-12 -12.800)">${sign(deep, FULL[hue])}</g>` : sign(deep, FULL[hue]);
  const wide = label ? Math.min(17, 5 + label.length * 3) : 0;
  return tidy(`${page(pale)}${dot(18.6, 4.5, 3, FULL[hue])}${kind}${label ? `${slab(Number((12 - wide / 2).toFixed(1)), 14.6, Number(wide.toFixed(1)), 6, 3, deep)}<text x="12" y="19.1" text-anchor="middle" font-size="${Math.min(4.3, 14 / label.length).toFixed(2)}" font-weight="700" fill="${pale}">${label}</text>` : ""}`);
};

const FILES = {
  folder: (id, facts) => tidy(openFolder(id, facts)),
  emptyFolder: () => tidy(openFolder("", { inside: [] })),
  ...Object.fromEntries(Object.entries(FOLDER_SIGNS).map(([name, sign]) => [name, signedFolder(sign)])),
  ...Object.fromEntries(Object.keys(KINDS).map((name) => [name, fileArt(name)])),
  drive: () => tidy(`${slab(1.8, 5.6, 20.4, 13, 5.4, HUES.iris[2])}${slab(1.8, 5.6, 20.4, 9.6, 4.8, FULL.iris)}${ink("M6 10.400h6", HUES.iris[0], 2)}${dot(17.6, 10.4, 1.7, FULL.butter)}`),
  externalDrive: () => tidy(`${slab(4.6, 1.8, 14.8, 20.4, 5.6, FULL.mint)}${fill(shapePath("cookie9", 12, 9.4, 5), HUES.mint[0])}${dot(12, 9.4, 1.6, HUES.mint[2])}${dot(12, 18.2, 1.5, FULL.butter)}`),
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
// The circle is the tile: own icons fill it, the pictures of other makers lie on a nearly white one.
const TILE = { round: "50%", light: { bg: "#f7f2f7", edge: "transparent", ink: "#58207c" }, dark: { bg: "#3a363c", edge: "transparent", ink: "#f3daff" } };

export const PEBBLE_ICONS = { whole: true, symbols: SYMBOLS, line: { width: 2.1, cap: "round", join: "round" }, apps: Object.fromEntries(Object.entries(APPS).map(([name, drawing]) => [name, appArt(drawing)])), oneHue: inOneHue, seats: SEATS, files: FILES, users: USERS, tile: TILE };
