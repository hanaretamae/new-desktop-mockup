// The Icon Set Aquarelle: things painted with a wash and a pen (docs/design/aquarelle/ICONS.md).
// Each part is one colour, light at the upper left and full at the lower right, with a line in
// its own deep tone around it, and the whole thing throws a soft shade to the lower right.
// icons.js puts a set to use.
import { washShapes } from "../classic-logo.js";
import { ICONS } from "./aurora.js";
import { barSigns } from "./bar-signs.js";
import { disc, GROUND, path, slab } from "./outlines.js";

// [light, full, line] of each paint
export const PAINTS = {
  blue: ["#b9d6fb", "#3f7fdc", "#17418c"],
  deep: ["#6d9fe8", "#1f4fa3", "#10295c"],
  sky: ["#eef8ff", "#9ccdf2", "#2f6da6"],
  yellow: ["#fff3b0", "#f4c33c", "#8f6310"],
  orange: ["#ffdca8", "#ee8a2a", "#8a4208"],
  red: ["#ffb7a3", "#d8402c", "#7c1a10"],
  green: ["#d6f2b4", "#57ad3f", "#23601d"],
  teal: ["#c3f0e6", "#35a08f", "#125548"],
  violet: ["#ddd2fb", "#7d62cf", "#3a2a80"],
  rose: ["#ffd3e0", "#d95f8c", "#7d2148"],
  paper: ["#ffffff", "#e6ebf5", "#5f6f8e"],
  ivory: ["#ffffff", "#ddd9c8", "#76705c"],
  grey: ["#f7f8fb", "#aeb8c9", "#4c586f"],
  night: ["#5c6780", "#1c2333", "#0b0f1a"],
};

function paintBox(id) {
  const defs = new Map();
  const fill = (paint) => {
    const name = `${id}-${paint}`;
    if (!defs.has(name)) defs.set(name, `<linearGradient id="${name}" x1=".1" y1="0" x2=".8" y2="1"><stop offset=".08" stop-color="${PAINTS[paint][0]}"/><stop offset="1" stop-color="${PAINTS[paint][1]}"/></linearGradient>`);
    return `url(#${name})`;
  };
  const box = {
    // A part: an SVG element without its fill
    part: (shape, paint, line = 0.8) => `<${shape} fill="${fill(paint)}" stroke="${PAINTS[paint][2]}" stroke-width="${line}"/>`,
    // Pen strokes in the line of a paint, and in any colour
    pen: (d, paint, width = 0.9) => `<path d="${d}" stroke="${PAINTS[paint][2]}" stroke-width="${width}"/>`,
    ink: (d, color, width = 1) => `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`,
    glint: (d, width = 0.8) => `<path d="${d}" stroke="#ffffff" stroke-opacity=".85" stroke-width="${width}"/>`,
    // Where it stands
    shade(x = 13, y = 21.4, wide = 8.6) {
      const name = `${id}-shade`;
      defs.set(name, `<radialGradient id="${name}"><stop stop-color="#0a142d" stop-opacity=".42"/><stop offset="1" stop-color="#0a142d" stop-opacity="0"/></radialGradient>`);
      return `<ellipse cx="${x}" cy="${y}" rx="${wide}" ry="1.9" fill="url(#${name})"/>`;
    },
    clip(shape, inside) {
      const name = `${id}-clip-${defs.size}`;
      defs.set(name, `<clipPath id="${name}"><${shape}/></clipPath>`);
      return `<g clip-path="url(#${name})">${inside}</g>`;
    },
    done: (art) => `<defs>${[...defs.values()].join("")}</defs>${art}`,
  };
  return box;
}
const painted = (draw) => (id, facts) => {
  const box = paintBox(id);
  return box.done(draw(box, facts, id));
};

// ---------- Folders: a sheet of yellow card, folded, seen a little from the left ----------
const BACK = path("M2.6 6.2l1.1-1.7h5.2l1.5 1.7h8.4c.7 0 1.1.4 1.1 1.1v11.4H2.6z");
const FRONT = path("M1.9 19.7 4.6 9.9h18l-2.9 9.800z");
const CLOSED = path("M2.6 8.400h17.300c.6 0 1 .4 1 1v9.600c0 .6-.4 1-1 1H3.600c-.6 0-1-.4-1-1z");
const PAPERS = { image: "sky", music: "rose", play: "orange", code: "violet", note: "paper", archive: "ivory", folder: "yellow" };

const openFolder = painted(({ part, glint, shade }, { inside = [{ name: "note" }, { name: "image" }] } = {}) => {
  if (!inside.length) return `${shade()}${part(BACK, "yellow")}${part(CLOSED, "yellow")}${glint("M3.6 9.400h16")}`;
  const things = inside.slice(0, 3);
  const sheets = things.map(({ name }, index) => part(`rect x="${5 + index * 4}" y="${3.2 + index * 0.9}" width="8" height="13" rx=".5" transform="rotate(${index * 5 - 4} ${9 + index * 4} 12)"`, PAPERS[name] ?? "paper", 0.6)).join("");
  return `${shade()}${part(BACK, "yellow")}${sheets}${part(FRONT, "yellow")}${glint("M5.2 10.700h16.2")}`;
});
const signedFolder = (sign) => painted((box) => `${box.shade()}${box.part(BACK, "yellow")}${box.part(CLOSED, "yellow")}${box.glint("M3.6 9.400h16")}<g transform="translate(5.6 8.4)">${sign(box)}</g>`);
// Drawn on 12 by 12
const FOLDER_SIGNS = {
  desktopFolder: ({ part, pen }) => part(slab(1.5, 2, 9, 6.2), "blue", 0.7) + pen("M6 8.500v1.300M3.8 10h4.4", "deep", 0.9),
  documentsFolder: ({ part, ink }) => part(slab(2.5, 1, 7, 9.5, 0.4), "paper", 0.7) + ink("M4 3.500h4M4 5.500h4M4 7.500h2.6", "#3f7fdc", 0.8),
  downloadsFolder: ({ part }) => part(path("M4.5 1.200h3v4h2.300L6 9.9 2.2 5.200h2.300z"), "green", 0.7),
  musicFolder: ({ part, pen }) => pen("M4.2 8.200V2.600l5-1.200v5.8", "violet", 1.1) + part(disc(3.2, 8.4, 1.5), "violet", 0.6) + part(disc(8.2, 7.4, 1.5), "violet", 0.6),
  picturesFolder: ({ part, clip }) => part(slab(1, 1.8, 10, 7.8, 0.4), "sky", 0.7) + clip(slab(1.3, 2.1, 9.4, 7.2, 0.3), part(path("M0 10 4 5l3 3 1.5-1.500L12 10z"), "green", 0.5)) + part(disc(8.4, 4, 1.1), "yellow", 0.4),
  projectsFolder: ({ pen }) => pen("M4 2.5.900 5.7 4 8.900M8 2.500l3.1 3.200L8 8.900M6.9 1.4 5.1 10", "deep", 1.2),
  publicFolder: ({ part }) => part(path("M1.5 10.200C1.7 7.2 3.5 6 6 6s4.3 1.2 4.5 4.200z"), "blue", 0.7) + part(disc(6, 3.4, 2.3), "blue", 0.7),
  templatesFolder: ({ part }) => part("path fill-rule=\"evenodd\" d=\"M2 10V1.200L10.8 10zM4 8.300h2.700L4 5.600z\"", "teal", 0.7),
  videosFolder: ({ part }) => part(slab(1, 1.8, 10, 7.8, 0.4), "night", 0.7) + part(path("M4.6 3.600v4.200l3.6-2.100z"), "orange", 0.4),
};

// ---------- Files: a sheet with a folded corner ----------
const SHEET = path("M4.6 2h10.200l4.6 4.600V21c0 .5-.3.8-.8.800H4.600c-.5 0-.8-.3-.8-.8V2.800c0-.5.3-.8.8-.8z");
const sheet = ({ part, shade }) => `${shade(12.8, 21.8, 8.4)}${part(SHEET, "paper")}${part(path("M14.8 2v3.800c0 .5.3.800.8.800h3.800z"), "grey", 0.6)}`;
// Drawn on 16 by 12, from 3.8 and 6.5
const KINDS = {
  file: ["grey", ({ ink }) => ink("M3 3h7M3 5.500h9.500M3 8h9.500M3 10.500h6", "#98a4ba")],
  note: ["blue", ({ ink }) => ink("M3 1.500h6", "#17418c", 1.4) + ink("M3 4.500h9.500M3 7h9.500M3 9.500h6.5", "#6f8fc4")],
  code: ["violet", ({ pen }) => pen("M5.5 2 2.5 5.5 5.5 9M10 2l3 3.500L10 9M8.6 1.3 6.9 9.7", "violet", 1.3)],
  image: ["green", ({ part, clip }) => part(slab(2, 0.8, 11.6, 9.2, 0.3), "sky", 0.6) + clip(slab(2.3, 1.1, 11, 8.6, 0.2), part(path("M0 11 5.5 5l3.5 4 2-2L16 11z"), "green", 0.5)) + part(disc(10.6, 3.3, 1.3), "yellow", 0.4)],
  music: ["rose", ({ part, pen }) => pen("M5.4 8.400V2l6-1.300v6.3", "rose", 1.2) + part(disc(4.2, 8.6, 1.8), "rose", 0.7) + part(disc(10.2, 7.2, 1.8), "rose", 0.7)],
  play: ["orange", ({ part }) => part(slab(2, 0.8, 11.6, 9.2, 0.4), "night", 0.6) + part(path("M6 2.800v5.200l4.6-2.600z"), "orange", 0.5)],
  archive: ["orange", ({ part, ink }) => ink("M7 -3.500v1M9 -1.900v1M7 -.300v1M9 1.300v1M7 2.900v1", "#8a4208", 1.3) + part(slab(5.9, 4.6, 4.4, 5.2, 0.7), "yellow", 0.7) + ink("M8.1 6.600v1.6", "#8f6310", 1.1)],
};
const lettering = (label, color) => `<rect x="1.2" y="14.6" width="${Math.min(17, 4 + label.length * 3.3).toFixed(1)}" height="6" rx=".8" fill="${color}"/><text x="${(1.2 + Math.min(17, 4 + label.length * 3.3) / 2).toFixed(2)}" y="19.2" text-anchor="middle" font-size="${Math.min(4.8, 16 / label.length).toFixed(2)}" font-weight="700" stroke="none" fill="#ffffff">${label}</text>`;
const fileArt = (name) => painted((box, { photo, cover, label } = {}, id) => {
  const [paint, sign] = KINDS[name];
  if (photo) {
    // The same picture may be on the page several times, so its names get a prefix.
    const own = photo.replace(/(\bid="|url\(#)/g, `$1${id}-`);
    return `${box.shade(12.8, 20.6, 10)}${box.part(slab(1.4, 4, 20.6, 16, 0.4), "paper")}<svg x="2.9" y="5.5" width="17.6" height="13" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">${own}</svg>`;
  }
  if (cover) return `${box.shade(12.8, 21.4, 9.6)}<image href="${cover}" x="2.8" y="2.8" width="18" height="18"/><rect x="2.8" y="2.8" width="18" height="18" stroke="#0a142d" stroke-opacity=".55" stroke-width=".7"/>`;
  const art = `<g transform="translate(3.8 ${label ? 4.6 : 7.8})${label ? " translate(1.6 0) scale(.8)" : ""}">${sign(box)}</g>`;
  return `${sheet(box)}${art}${label ? lettering(label, PAINTS[paint][2]) : ""}`;
});

const FILES = {
  folder: openFolder,
  emptyFolder: (id) => openFolder(id, { inside: [] }),
  ...Object.fromEntries(Object.entries(FOLDER_SIGNS).map(([name, sign]) => [name, signedFolder(sign)])),
  ...Object.fromEntries(Object.keys(KINDS).map((name) => [name, fileArt(name)])),
  drive: painted(({ part, shade, ink, glint }) => `${shade(12.5, 19.8, 10)}${part(path("M4.6 6.500h14.800l3 7v4.700c0 .5-.3.8-.8.800H2.400c-.5 0-.8-.3-.8-.8v-4.700z"), "grey")}${part(path("M1.6 13.500h20.800v4.700c0 .5-.300.8-.800.800H2.400c-.5 0-.8-.300-.800-.800z"), "ivory", 0.7)}${glint("M5.4 7.500h13.2")}${ink("M4 16.300h9", "#76705c", 1.2)}${part(disc(19.6, 16.3, 0.9), "green", 0.4)}`),
  // What is carried from one machine to another
  externalDrive: painted(({ part, shade, glint, ink }) => `${shade(12.5, 21, 8)}${part(slab(4.5, 2.5, 15, 18, 1.6), "deep")}${glint("M6 4h12")}${part(slab(6.5, 6, 11, 6.5, 0.5), "paper", 0.6)}${ink("M8 8h8M8 10.300h5", "#6f8fc4")}${part(disc(16.5, 17.3, 0.9), "green", 0.4)}`),
};

// ---------- Apps ----------
const APPS = {
  // The folder one works in, with a sheet on its way
  files: painted(({ part, shade, glint, ink }) => `${shade()}${part(BACK, "yellow")}${part('rect x="7" y="2.6" width="10" height="13" rx=".5" transform="rotate(6 12 9)"', "paper", 0.7)}${ink("M9.6 5.700l5.8.6M9.4 7.700l5.8.600", "#6f8fc4", 0.9)}${part(FRONT, "yellow")}${glint("M5.2 10.700h16.2")}`),
  // The window of a ship, with the sea outside
  browser: painted(({ part, shade, clip, ink }) => `${shade()}${part(disc(11.5, 11.5, 9.7), "grey")}${part(disc(11.5, 11.5, 7.1), "sky", 0.7)}${clip(disc(11.5, 11.5, 6.8), `${part(disc(14.2, 9.2, 1.9), "yellow", 0.5)}${part(path("M3 12.600c2-1.3 3.6-1.3 5.6 0s3.8 1.3 5.8 0 3.6-1.3 5.6 0V20H3z"), "blue", 0.6)}`)}${ink("M11.5 3.100h.010M11.5 19.900h.010M3.1 11.500h.010M19.9 11.500h.010M5.56 5.560h.010M17.44 5.560h.010M5.56 17.440h.010M17.44 17.440h.010", "#4c586f", 1.3)}${part(path("M13.6 12.600v9l2.3-2 1.5 3.3 1.8-.8-1.5-3.200h3z"), "paper", 0.8)}`),
  code: painted(({ part, shade, ink }) => `${shade()}${part(slab(2, 3, 20, 17, 0.8), "paper")}${part(path("M2 3.800c0-.5.3-.800.8-.800h18.400c.5 0 .800.3.800.800V7H2z"), "deep", 0.8)}${ink("M8.7 9.7 5.2 13.300l3.5 3.600M15.3 9.700l3.5 3.6-3.5 3.6", "#d8402c", 1.5)}${ink("m13.2 8.9-2.4 9", "#3f7fdc", 1.4)}`),
  notes: painted(({ part, shade, ink }) => `${shade()}${part(slab(3.2, 2.8, 14.6, 18, 0.6), "yellow")}${part(slab(3.2, 2.8, 14.6, 3, 0.6), "orange", 0.7)}${ink("M5.7 9h9.600M5.7 11.700h9.600M5.7 14.400h6", "#b98a1e", 0.9)}${part(path("m20.6 7.3 1.8 1.6-8.2 9.5-2.7 1.3.900-2.900z"), "blue", 0.8)}${part(path("m19.2 8.9 1.4-1.6 1.8 1.6-1.4 1.600z"), "red", 0.6)}`),
  // A disc before its sleeve
  music: painted(({ part, shade, clip, ink }) => `${shade()}${part(slab(2, 3, 14.5, 15.5, 0.5), "violet")}${clip(slab(2.4, 3.4, 13.7, 14.7, 0.3), part(path("M0 14c5-5 8 1 18-5v12H0z"), "rose", 0.5))}${part(disc(15.2, 13.4, 7.2), "grey", 0.8)}${ink("M10.2 11.200a5.4 5.4 0 0 1 3-2.900M20.2 15.600a5.4 5.4 0 0 1-3 2.9", "#ffffff", 1.5)}${part(disc(15.2, 13.4, 2), "sky", 0.7)}`),
  terminal: painted(({ part, shade, ink }) => `${shade()}${part(slab(2, 3, 20, 16.5, 1), "ivory")}${part(slab(3.9, 4.9, 16.2, 12.7, 0.5), "night", 0.7)}${ink("m6.3 8.2 2.9 2.6-2.9 2.6", "#ffffff", 1.5)}${ink("M11 14.600h5", "#9fe07c", 1.5)}`),
  // Two sheets of paper that speak to each other
  messages: painted(({ part, shade, ink }) => `${shade()}${part(path("M3 3.500h12.500c.6 0 1 .4 1 1v7.300c0 .6-.4 1-1 1H8.200l-3.7 3.400v-3.400H3c-.6 0-1-.4-1-1V4.500c0-.6.4-1 1-1z"), "sky")}${ink("M4.7 6.700h8.800M4.7 9.300h6", "#2f6da6", 1)}${part(path("M9.5 10.500H21c.6 0 1 .4 1 1v6c0 .6-.4 1-1 1h-1.300v3l-3.4-3H9.500c-.6 0-1-.4-1-1v-6c0-.6.4-1 1-1z"), "green")}${ink("M11.3 13.300h8M11.3 15.700h5", "#23601d", 1)}`),
  mail: painted(({ part, shade, pen }) => `${shade()}${part(slab(2, 5, 20, 14.5, 0.6), "paper")}${pen("m2.5 19 7.3-7.400M21.5 19l-7.3-7.4", "paper", 0.7)}${part(path("M2.3 5.3 12 14l9.7-8.700z"), "sky", 0.8)}${part(disc(12, 13.3, 2.3), "red", 0.7)}`),
  calendar: painted(({ part, shade, ink }) => `${shade()}${part(slab(2.5, 4, 18.5, 16.5, 0.6), "paper")}${part(path("M2.5 4.600c0-.4.2-.600.6-.600h17.300c.4 0 .600.2.600.600V9H2.500z"), "red", 0.8)}${ink("M6.8 2.500v3.200M16.7 2.500v3.2", "#4c586f", 1.5)}${ink("M5.7 12h1.700M9.9 12h1.700M14.1 12h1.700M5.7 15h1.700M9.9 15h1.700M5.7 18h1.7", "#7f8ca6", 1.5)}${part(slab(13.3, 13.5, 5.4, 5, 0.5), "yellow", 0.7)}`),
  photos: painted(({ part, shade, clip }) => `${shade()}${part('rect x="5" y="3" width="16" height="13.5" rx=".4" transform="rotate(7 13 10)"', "paper")}${part('rect x="2" y="5.5" width="17.5" height="14.5" rx=".4"', "paper")}${part(slab(3.6, 7.1, 14.3, 11.3, 0.2), "sky", 0.6)}${clip(slab(3.9, 7.4, 13.7, 10.7, 0.1), `${part(path("M2 19l6-7.5 4.5 5.5 2.5-2.500L20 19z"), "green", 0.6)}${part(disc(14.5, 10.3, 1.6), "yellow", 0.5)}`)}`),
  // A sheet of switches and the tool for them
  settings: painted(({ part, shade, ink }) => `${shade()}${part(slab(2.5, 3, 14, 17.5, 0.6), "paper")}${ink("M5 7.500h9M5 12h9M5 16.500h9", "#98a4ba", 1.2)}${part(slab(6, 5.9, 2.4, 3.2, 0.4), "blue", 0.7)}${part(slab(10.7, 10.4, 2.4, 3.2, 0.4), "blue", 0.7)}${part(slab(5.6, 14.9, 2.4, 3.2, 0.4), "orange", 0.7)}${part(path("M20.3 3.200c1.3.700 2 2 1.9 3.5-.1 1.3-.800 2.3-1.7 2.900l-.3 9.900c0 1-.700 1.7-1.5 1.700s-1.5-.700-1.5-1.700l-.3-9.900c-1-.600-1.6-1.6-1.7-2.9-.1-1.5.6-2.8 1.9-3.500v3.600h3.200z"), "grey")}`),
  help: painted(({ part, shade, ink }) => `${shade()}${part(disc(11.8, 11.5, 9.5), "blue")}${ink("M8.7 9.200a3.2 3.2 0 1 1 5 2.700c-1.2.8-1.8 1.3-1.8 2.6", "#ffffff", 2.2)}${ink("M11.9 17.700h.010", "#ffffff", 2.5)}`),
  clock: painted(({ part, shade, ink }) => `${shade()}${part(slab(9.7, 1.6, 4, 2.7, 0.6), "orange", 0.7)}${part(path("m18.2 4.9 1.8 1.7-1.7 1.9-1.9-1.700z"), "orange", 0.7)}${part(disc(11.7, 12.5, 8.7), "orange")}${part(disc(11.7, 12.5, 6.3), "paper", 0.7)}${ink("M11.7 7.400v1M11.7 16.600v1M6.6 12.500h1M15.8 12.500h1", "#5f6f8e", 0.9)}${ink("M11.7 12.500V9M11.7 12.500l2.6 1.7", "#17418c", 1.3)}`),
  // A strip of film, and the sign that starts it
  player: painted(({ part, shade, ink }) => `${shade()}${part('rect x="2.500" y="3.500" width="16.500" height="16" rx=".6" transform="rotate(-5 11 12)"', "night")}${ink("M5 6.400v.8M4.800 10v.8M5.100 13.500v.8M5.500 17v.8M16.100 5.400v.8M16.300 9v.8M16.600 12.500v.8M16.900 16v.8", "#eef8ff", 1.700)}${part(path("M8.500 6.500 22 13.200 9.500 20.500z"), "orange")}`),
  // A parcel with a string around it
  archiver: painted(({ part, shade, ink }) => `${shade()}${part(path("M2.500 8.500 12 5l9.500 3.500v9.800L12 21.500l-9.500-3.200z"), "yellow")}${part(path("M2.500 8.500 12 5l9.500 3.500L12 12z"), "ivory", 0.6)}${ink("M12 12v9.300", "#8f6310", 0.7)}${ink("M7 6.900l9.700 3.500v9.300M16.800 6.900 7.200 10.300v9.500", "#d8402c", 1.300)}${part(path("M9.500 14.200l5.500 1.900v3.400l-5.500-1.900z"), "paper", 0.5)}`),
  calculator: painted(({ part, shade }) => `${shade()}${part(slab(4, 2, 15.500, 19, 1), "deep")}${part(slab(5.700, 3.700, 12.100, 4.300, 0.4), "green", 0.6)}${[0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => part(slab(5.700 + column * 4.200, 9.700 + row * 3.600, 3.500, 2.700, 0.4), column === 2 && row === 2 ? "orange" : "paper", 0.5))).join("")}`),
  // The computer, and the sheet that says what is in it
  sysinfo: painted(({ part, shade, ink }) => `${shade()}${part(slab(2.500, 2.500, 10, 18.200, 0.7), "ivory")}${part(slab(4.200, 4.500, 6.600, 2.200, 0.3), "grey", 0.6)}${ink("M4.600 9h5.800M4.600 11h5.800", "#76705c", 0.8)}${part(disc(7.500, 17.300, 1.100), "green", 0.5)}${part(disc(15.800, 14.200, 6.300), "blue")}${ink("M15.800 13.500v4M15.800 10.900v.010", "#ffffff", 2)}`),
  // The head before a square of colour, as on the logo
  // The logo itself
  winver: painted(({ shade }, facts, id) => `${shade(12.5, 22, 7)}<g transform="translate(12 12) scale(.94) translate(-12.3 -12.9)">${washShapes(`${id}-logo`)}</g>`),
  // A box of paints and the brush
  gallery: painted(({ part, shade }) => `${shade()}${part(slab(2, 7.5, 19, 12.8, 0.9), "paper")}${part(slab(3.6, 9.2, 4.3, 4, 0.5), "red", 0.6)}${part(slab(9.3, 9.2, 4.3, 4, 0.5), "yellow", 0.6)}${part(slab(15, 9.2, 4.3, 4, 0.5), "green", 0.6)}${part(slab(3.6, 14.7, 4.3, 4, 0.5), "blue", 0.6)}${part(slab(9.3, 14.7, 4.3, 4, 0.5), "violet", 0.6)}${part(slab(15, 14.7, 4.3, 4, 0.5), "teal", 0.6)}${part(path("M20.9 1.7 22.4 3l-7 8-2-1.700z"), "orange", 0.7)}${part(path("m13.4 9.3 2 1.700c-.7 1.6-2.2 2.6-4.7 2.4 1.2-1 1.3-2.9 2.7-4.100z"), "night", 0.7)}`),
  monitor: painted(({ part, shade, ink }) => `${shade()}${part(path("M8.5 17.500h7l1.3 3H7.200z"), "ivory", 0.7)}${part(slab(2, 2.8, 20, 15, 1), "ivory")}${part(slab(3.9, 4.7, 16.2, 11.2, 0.4), "night", 0.7)}${ink("M5 11.500h2.700l1.7-3.7 2.5 6 2-4.3 1 2h4.1", "#9fe07c", 1.3)}`),
};
const SEATS = Object.fromEntries(Object.keys(APPS).map((name) => [name, [0, 0, 0.86]]));

// ---------- Users: a small picture that fills its frame, painted wet ----------
const USERS = {
  // A kite over a cloud
  sora: painted(({ part, pen, glint, ink }) => `${part(GROUND, "blue", 0)}${ink("M-1 5.500c5-2.500 9 1 14-.5s8-3 12-1.500", "#dcebff66", 3.4)}${ink("M-1 11c6-1.500 9 .5 13 0", "#dcebff4d", 2.6)}${part(path("M4 22.500a4 4 0 0 1 0-8 5.400 5.400 0 0 1 10-1.800 4.400 4.400 0 0 1 5.600 3.900c3.600.2 4.200 5.900.4 5.900z"), "paper", 0.7)}${pen("M10.500 13.800c-1.900.8-1 2.300-2.700 3.200-1.300.7-2.300.2-3.300 1.300", "red", 0.8)}${part(path("M19.600 2.200 18 10.900l-7.700 3.200-1.900-6.300z"), "red", 0.8)}${part(path("M19.600 2.200 10.300 14.100 8.400 7.800z"), "orange", 0.8)}${glint("M17.400 3.900 10.300 7.800")}`),
  // The sun over a calm sea
  nagi: painted(({ part, ink, glint }) => `${part(GROUND, "orange", 0)}${ink("M-1 3.500c8-2 14 1.500 26-.5", "#7d62cf80", 5)}${ink("M-1 8c7 1.500 13-1 26 .5", "#d95f8c4d", 2.8)}${part(disc(13.500, 12.500, 5.600), "yellow", 0.8)}${part(path("M-1 14.500c4-1 6 .6 9.500.2s5-1 8.500 0 5 .2 8-.3V25H-1z"), "deep", 0.8)}${ink("M10 17.500h7.500M11.500 20h5M9.500 22.300h7", "#fff3b0", 1)}${glint("M1 17.800h5M18.800 20.300h4.200", 0.7)}`),
  // A flower
  guest: painted(({ part, ink }) => `${part(GROUND, "green", 0)}${ink("M-1 6c5 3 6-4 12-5M14 25c2-5 6-5 11-9", "#ffffff40", 4)}${Array.from({ length: 8 }, (_, index) => part(`ellipse cx="12" cy="6.400" rx="2.500" ry="4.600" transform="rotate(${index * 45} 12 12)"`, "paper", 0.6)).join("")}${part(disc(12, 12, 3.700), "yellow", 0.8)}${ink("M10.800 11.200h.1M12.800 10.900h.1M12 12.900h.1M13.700 12.700h.1", "#8f6310", 0.8)}`),
};

// ---------- Symbols: those of Aurora with a thinner line and corners as of a frame ----------
const SYMBOLS = Object.fromEntries(Object.entries(ICONS).map(([name, markup]) => [name, markup.replace(/ rx="[\d.]+"(?! ry)/g, ' rx="1"')]));

// An app stands by itself, on the ground there is.
const TILE = {
  round: "0px",
  seatRound: "var(--round-chip)",
  light: { bg: "transparent", edge: "transparent", ink: "#17418c", seat: "#ffffff", "seat-edge": "#b9c0cc" },
  dark: { bg: "transparent", edge: "transparent", ink: "#e8eefb", seat: "#2d323d", "seat-edge": "#4d5464" },
};

// On the status bar: flat colours in a thin line of the ink, with the yellow loudspeaker of build 2257
const SIGNS = barSigns({
  edge: "currentColor",
  colours: { paper: "#ffffff", sheet: "#ffffff", print: "#6d83ad", box: "#f0c53a", cone: "#ffe27a", light: "#fff6cf", steel: "#c9ccd2", blue: "#5b8fe0", wave: "#5b8fe0", green: "#5fb35a", red: "#d8483a", yellow: "#ffd75c", orange: "#f0964a", wood: "#d9a262" },
});

export const AQUARELLE_ICONS = { symbols: SYMBOLS, signs: SIGNS, line: { width: 1.6, cap: "round", join: "round" }, apps: APPS, seats: SEATS, files: FILES, users: USERS, tile: TILE };
