// The Icon Set Enamel: things of glass with an aurora in it, as in Windows Vista (docs/design/enamel/ICONS.md). What is
// solid stands in perspective, seen from a little above; paper and pictures face the front. The light comes from the
// upper left and the front, so that shadows fall to the right. icons.js puts a set to use.
import { glassMark } from "../brand.js";
import { ICONS } from "./aurora.js";
import { barSigns } from "./bar-signs.js";
import { disc, GROUND, path, slab } from "./outlines.js";

// Each material from the top to the foot: light, above the middle, below the middle, foot; then its edge and its side
// that is turned away from the light. On glass the light breaks in the middle and shines through at the foot.
export const TONES = {
  blue: ["#c3def6", "#6fa5dd", "#2c66b0", "#7dbcee", "#1f4a86", "#1d4884"],
  deep: ["#8fb0dc", "#3f69a8", "#1c3c78", "#4f86c8", "#122a58", "#142c5c"],
  ice: ["#f4faff", "#cfe3f6", "#a9cbea", "#e2f2fd", "#6b92bf", "#87abd2"],
  yellow: ["#fff3c4", "#f9dc86", "#ecbd4c", "#fbe5a0", "#94691c", "#dba338"],
  orange: ["#fddcae", "#eda65a", "#cf7324", "#f6bd78", "#864711", "#a2571a"],
  red: ["#f6bfb2", "#d9715f", "#ab3426", "#e58c74", "#6e1d14", "#7f2419"],
  green: ["#d3efbb", "#8dc76e", "#4a963b", "#a6dc84", "#2c6424", "#33702a"],
  teal: ["#c5ece6", "#6cb9b2", "#2b817e", "#8ad6ca", "#17534f", "#1c5d5a"],
  violet: ["#d8cdf4", "#9583cf", "#5c469f", "#ac9ae0", "#382870", "#3d2c79"],
  rose: ["#f7cddd", "#d67fa3", "#a93f6c", "#e79bb9", "#6d2243", "#7c2a4e"],
  orchid: ["#f0cdf2", "#c07fc9", "#87408f", "#dd9fe2", "#552260", "#642a6e"],
  white: ["#ffffff", "#fafcfe", "#eaf0f7", "#dbe4ef", "#8394ab", "#b7c4d5"],
  steel: ["#fbfcfe", "#ccd5e0", "#9aa7b8", "#dbe3ec", "#566478", "#6d7b90"],
  night: ["#6b7a94", "#2c3750", "#0b1122", "#253657", "#070b16", "#0a0f1d"],
};
const INK = "#1c2c48";
// The two lights of the aurora in glass of each colour; else those of blue
export const LIGHTS = {
  blue: ["#a4f4ff", "#8cf6e6"], deep: ["#7fdcff", "#7dffc4"], ice: ["#ffffff", "#b9ffe6"], yellow: ["#fffbe0", "#fff0b0"], orange: ["#fff0a8", "#ffb0a0"],
  red: ["#ffd9a0", "#ffa6d0"], green: ["#f0ffa0", "#8dffe0"], teal: ["#d0fff0", "#a0e4ff"], violet: ["#a6d8ff", "#ffb4f0"], rose: ["#ffd8b8", "#d9b4ff"],
  orchid: ["#ffc8dc", "#b4c8ff"], night: ["#4fe0ff", "#5dffb0"],
};

function desk(id) {
  const defs = new Map();
  // The same definition is drawn once in each picture.
  const use = (kind, attrs, inside) => {
    const key = `${kind} ${attrs} ${inside}`;
    if (!defs.has(key)) defs.set(key, `${id}-${defs.size}`);
    return `url(#${defs.get(key)})`;
  };
  // "color place opacity, …"
  const stops = (list) => list.split(",").map((stop) => {
    const [color, at = 0, opacity] = stop.trim().split(" ");
    return `<stop offset="${at}" stop-color="${color}"${opacity ? ` stop-opacity="${opacity}"` : ""}/>`;
  }).join("");
  const WAYS = { down: 'x2="0" y2="1"', across: 'x2="1" y2="0"', aslant: 'x2="1" y2="1"' };
  const run = (list, way = "down") => use("linearGradient", WAYS[way], stops(list));
  const glow = (list, cx = 0.5, cy = 0.5, r = 0.5) => use("radialGradient", `cx="${cx}" cy="${cy}" r="${r}"`, stops(list));
  const within = (shape) => use("clipPath", "", `<${shape}/>`);
  const clip = (shape, inside) => `<g clip-path="${within(shape)}">${inside}</g>`;
  const fill = (shape, paint, opacity = 1) => `<${shape} fill="${paint}"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
  const line = (shape, color, width = 0.35, opacity = 1) => `<${shape} stroke="${color}" stroke-width="${width}"${opacity < 1 ? ` stroke-opacity="${opacity}"` : ""}/>`;
  const rim = (shape, opacity = 0.6, width = 1) => clip(shape, line(shape, "#fff", width, opacity));
  const at = (x, y, wide, high) => (across, down) => `${round(x + wide * across)} ${round(y + high * down)}`;
  // Two sheets of light that sweep up to the right, both with soft edges, and a glow at the foot. They are rings of
  // large circles around a point above at the left.
  const aurora = (shape, tone, strength = 1) => {
    const [near, far] = LIGHTS[tone] ?? LIGHTS.blue;
    const lit = (color, ...places) => places.map(([place, opacity]) => `${color} ${place} ${round(opacity * strength)}`).join(", ");
    return fill(shape, glow(lit(near, [0, 0.8], [1, 0]), 0.4, 1.1, 0.7)) + fill(shape, glow(lit(far, [0.6, 0], [0.72, 0.52], [0.8, 0.2], [0.9, 0]), -0.1, -0.6, 1.9)) + fill(shape, glow(lit(near, [0.78, 0], [0.87, 0.7], [0.98, 0]), -0.1, -0.6, 1.9));
  };
  // The bright upper part, which ends in a bent edge
  const shine = (shape, room, opacity = 0.42) => {
    const p = at(...room);
    return clip(shape, fill(path(`M${p(-0.05, -0.05)}H${p(1.05, 0).split(" ")[0]}V${p(0, 0.28).split(" ")[1]}C${p(0.7, 0.36)} ${p(0.35, 0.44)} ${p(-0.05, 0.6)}z`), run(`#ffffff 0 ${opacity}, #ffffff 1 .06`)));
  };
  // The edge of a thing is soft: what is behind it shows through.
  const edge = (shape, color, width = 0.32) => line(shape, color, width, 0.62);
  return {
    run, glow, clip, fill, line, edge, rim, aurora, shine,
    // Glass with an aurora in it. `room` is the place it takes: x, y, width, height; what is `clear` lets the ground through.
    aero: (shape, tone, room, { clear = 1, light = 1, gloss = 0.42 } = {}) => fill(shape, run(`${TONES[tone][1]} 0, ${TONES[tone][2]} .45, ${TONES[tone][5]} .7, ${TONES[tone][2]} 1`), clear) + aurora(shape, tone, light) + shine(shape, room, gloss) + rim(shape, 0.6, 0.8) + edge(shape, TONES[tone][4]),
    // Smooth, as paper or lacquer
    matte: (shape, tone, way = "down") => fill(shape, run(`${TONES[tone][0]} 0, ${TONES[tone][1]} .55, ${TONES[tone][2]} 1`, way)) + edge(shape, TONES[tone][4]),
    // Glass: the light breaks in the middle, and a bright rim runs within the edge
    glossy: (shape, tone, way = "down") => fill(shape, run(`${TONES[tone][0]} 0, ${TONES[tone][1]} .46, ${TONES[tone][2]} .54, ${TONES[tone][3]} 1`, way)) + rim(shape) + edge(shape, TONES[tone][4]),
    // The shadow of what stands, to the right and the back of its foot
    stands: (x = 13.6, y = 20.6, wide = 10, high = 1.9) => fill(`ellipse cx="${x}" cy="${y}" rx="${wide}" ry="${high}"`, glow("#081428 0 .5, #081428 .45 .32, #081428 1 0")),
    // The shadow of what faces the front
    lies: (shape) => `<g transform="translate(.75 .95)">${fill(shape, "#081428", 0.12)}</g><g transform="translate(.35 .45)">${fill(shape, "#081428", 0.2)}</g>`,
    done: (art) => `<defs>${[...defs].map(([key, name]) => {
      const [, kind, attrs, inside] = /^(\S+) ((?:\w+="[^"]*" ?)*) ?([\s\S]*)$/.exec(key);
      return `<${kind} id="${name}" ${attrs}>${inside}</${kind}>`;
    }).join("")}</defs>${art}`,
  };
}
const drawn = (draw) => (id, facts) => {
  const tools = desk(id);
  return tools.done(draw(tools, facts, id));
};
const round = (value) => Number(value.toFixed(2));
const oval = (x, y, rx, ry) => `ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`;
const corners = (...points) => path(`M${points.map((point) => point.map(round).join(" ")).join("L")}z`);
const turned = (angle, inside, x = 12, y = 12) => `<g transform="rotate(${angle} ${x} ${y})">${inside}</g>`;

// A box in perspective: its nearest edge stands at `x + wide`, and from there the front runs back to the left and the
// side to the right. `front` is drawn on `wide` by `high` and lies on the front.
function box({ fill, edge: outline, run, rim, clip, aurora, shine }, { x = 2.2, y = 4.8, wide = 15.2, high = 14, deep = 3.8, tone, glass = false }, front = "") {
  const [light, above, below, , edge, side] = TONES[tone];
  const near = x + wide;
  const top = y + wide * 0.105;
  const end = y + high + wide * 0.17;
  const face = corners([x, y], [near, top], [near, end], [x, y + high]);
  const right = corners([near, top], [near + deep, top - deep * 0.46], [near + deep, end - deep * 0.95], [near, end]);
  const lid = corners([x, y], [near, top], [near + deep, top - deep * 0.46], [x + deep * 1.2, y - deep * 0.36]);
  const room = [x, y, wide, end - y];
  const body = glass ? `${above} 0, ${below} .5, ${side} .75, ${below} 1` : `${light} 0, ${above} .5, ${below} 1`;
  return `${fill(right, run(`${below} 0, ${side} 1`))}${outline(right, edge)}${fill(lid, run(`${light} 0, #ffffff .5, ${light} 1`, "across"))}${outline(lid, edge)}${fill(face, run(body))}${glass ? aurora(face, tone) : ""}${clip(face, `<g transform="matrix(1 .135 0 1 ${x} ${y})">${front}</g>`)}${glass ? shine(face, room, 0.36) : ""}${rim(face, 0.65, 0.9)}${outline(face, edge)}`;
}
// Light that lies on glass and ends in a bent edge, over the upper left
const sheen = ({ clip, fill, run }, shape, d, opacity = 0.75) => clip(shape, fill(path(d), run(`#ffffff 0 ${opacity}, #ffffff 1 .08`)));

// ---------- Folders: two covers of glass that stand like an open book ----------
// The back one is upright, the front one is swung towards us, and what is in it shows between and through them.
const BACK = path("M4.200 4.600c0-.6.300-1 .9-1.100L13 2.300l1.300-1.100 5.200-.7c.8-.1 1.300.3 1.300 1.100v16.200c0 .6-.4 1-1 1.100L4.200 20.900z");
const FRONT = path("M3.200 4.900c0-.7.5-1.100 1.200-.9l11.400 2.700c.7.2 1.100.6 1.100 1.300v14.300c0 .8-.5 1.200-1.300 1L4.200 20.600c-.6-.2-1-.6-1-1.200z");
const behind = ({ fill, run, edge, rim }, tone) => fill(BACK, run(`${TONES[tone][1]} 0, ${TONES[tone][2]} .55, ${TONES[tone][5]} 1`)) + rim(BACK, 0.5, 0.8) + edge(BACK, TONES[tone][4]);
const before = ({ aero }, tone, clear = 0.9) => aero(FRONT, tone, [3.2, 4, 13.7, 19.3], { clear, light: 0.9, gloss: 0.46 });
const INSIDE = { image: "teal", music: "rose", play: "night", code: "violet", note: "white", archive: "orange", folder: "yellow" };
// Each sheet stands a little further forward than the one before it.
const sheets = (tools, inside) => inside.slice(0, 3).map(({ name }, index) => {
  const x = 6.8 - index * 0.7;
  const y = 1 + index * 1.7;
  const tone = INSIDE[name] ?? "white";
  const page = slab(x, y, 12.9 - index * 0.3, 15.4, 0.3);
  return `<g transform="matrix(1 ${round(-0.1 + index * 0.1)} 0 1 0 ${round(1.2 - index * 1.1)})">${tools.matte(page, "white", "aslant")}${tone === "white" ? tools.line(path(`M${round(x + 6)} ${round(y + 2)}h5.300m-5.300 1.800h5.300m-5.300 1.800h5.300`), "#7f9cc4", 0.5) : tools.glossy(slab(round(x + 1), round(y + 1), round(10.9 - index * 0.3), 8, 0.2), tone)}</g>`;
}).join("");
const openFolder = drawn((tools, { inside = [{ name: "note" }, { name: "image" }] } = {}) => `${tools.stands(13.5, 21.6, 9.5, 1.7)}${behind(tools, "yellow")}${sheets(tools, inside)}${before(tools, "yellow")}`);
// Those of the home have the colour of their place, as the bar over what is in them, and their sign on the front.
const signedFolder = ([tone, sign]) => drawn((tools) => `${tools.stands(13.5, 21.6, 9.5, 1.7)}${behind(tools, tone)}${sheets(tools, [{ name: "note" }])}${before(tools, tone, 0.94)}<g transform="matrix(1 .235 0 1 4.300 7.900)">${sign(tools)}</g>`);
const scenery = ({ fill, run, clip, line, glow }, x, y, wide, high, corner = 0.2) => {
  const at = (across, down) => `${round(x + wide * across)} ${round(y + high * down)}`;
  const frame = slab(x, y, wide, high, corner);
  return fill(frame, run("#5f9fdc 0, #b9dcf3 .55, #f7efd8 .75, #7fb0d4 1")) + clip(frame, `${fill(disc(round(x + wide * 0.76), round(y + high * 0.28), round(high * 0.34)), glow("#fffbe0 0, #fff3b8 .3 .9, #ffffff 1 0"))}${fill(path(`M${at(0, 0.78)}L${at(0.3, 0.32)}L${at(0.5, 0.6)}L${at(0.66, 0.42)}L${at(1, 0.8)}V${round(y + high)}H${x}z`), run("#7d93b4 0, #4d7a5e .6, #3f7a3c 1"))}${fill(path(`M${at(0, 0.8)}Q${at(0.5, 0.66)} ${at(1, 0.84)}V${round(y + high)}H${x}z`), run("#9ccf6c 0, #4d8f39 1"))}`) + line(frame, "#34506f", 0.25);
};
// Drawn on 11 by 11, of white glass
const cut = (tools, shape) => `<g transform="translate(.3 .45)">${tools.fill(shape, "#081428", 0.35)}</g>${tools.fill(shape, tools.run("#ffffff 0, #f4f9ff .48, #cfe0f2 .54, #ffffff 1"))}${tools.line(shape, "#ffffff", 0.3)}`;
const drawnLine = (tools, d, width) => `<g transform="translate(.3 .45)">${tools.line(path(d), "#081428", width, 0.35)}</g>${tools.line(path(d), "#ffffff", width)}`;
const FOLDER_SIGNS = {
  desktopFolder: ["blue", (tools) => cut(tools, path("M4 8.200h4l.9 2H3.100z")) + cut(tools, slab(0.8, 1, 10.4, 7.4, 0.6)) + tools.aero(slab(1.700, 1.900, 8.600, 5.600, 0.2), "deep", [1.7, 1.9, 8.6, 5.6])],
  documentsFolder: ["yellow", (tools) => cut(tools, path("M2.200.6h5.400L10 3v7.600H2.200z")) + tools.line(path("M3.700 3.700h3.200M3.700 5.600h4.800M3.700 7.500h4.800"), "#8a621d", 0.7)],
  downloadsFolder: ["green", (tools) => cut(tools, path("M4 .8h4v4.400h2.800L6 10.600 1.200 5.200H4z"))],
  musicFolder: ["rose", (tools) => cut(tools, path("M3.700 7.200V2.200L10.300.7v6.700a1.900 1.500 0 1 1-1.300-1.400V3.300L5 4.200v4.500a1.900 1.500 0 1 1-1.300-1.500z"))],
  picturesFolder: ["orchid", (tools) => cut(tools, slab(0.6, 1.2, 10.8, 8.6, 0.3)) + scenery(tools, 1.4, 2, 9.2, 7)],
  projectsFolder: ["violet", (tools) => drawnLine(tools, "M3.700 2.300.900 5.500l2.800 3.200M8.300 2.300l2.800 3.200-2.800 3.200M7 1.200 5 9.800", 1.3)],
  publicFolder: ["orange", (tools) => cut(tools, path("M1.200 10.400c.1-3.400 1.900-5 4.800-5s4.700 1.600 4.800 5z")) + cut(tools, disc(6, 2.900, 2.400))],
  templatesFolder: ["teal", (tools) => cut(tools, 'path fill-rule="evenodd" d="M1.500 10.400V.7l9.700 9.700zM3.700 8.400h2.900L3.700 5.500z"')],
  videosFolder: ["red", (tools) => cut(tools, slab(0.7, 1.2, 10.6, 8.6, 0.6)) + tools.line(path("M2 2.500v6.500M10 2.500v6.500"), "#7f2419", 0.8, 0.8) + tools.glossy(path("M4.500 3v5l4.200-2.500z"), "red")],
};

// ---------- Files: a sheet that faces the front, with its upper right corner turned over ----------
const SHEET = path("M4.500 1.8h10l5 5v14.500c0 .3-.2.5-.5.5H4.500c-.3 0-.5-.2-.5-.5v-19c0-.3.2-.5.5-.5z");
// At its foot an aurora in the colour of its kind shines through.
const sheet = ({ lies, fill, run, line, rim, aurora }, tone) => `${lies(SHEET)}${fill(SHEET, run(`#ffffff 0, #f8fbfe .5, ${TONES[tone][0]} 1`))}${aurora(SHEET, tone, 0.55)}${rim(SHEET, 1, 0.9)}${line(SHEET, "#7d8fa9")}${fill(path("M12.500 7.900 14.500 6.800l5 0v2.300z"), "#5f7596", 0.16)}${fill(path("M14.500 1.800c.5 1.700.4 3.300 0 4.900 1.700-.3 3.300-.3 5 .1z"), run(`#ffffff 0, ${TONES[tone][0]} 1`, "aslant"))}${line(path("M14.500 1.800c.5 1.700.4 3.300 0 4.900 1.700-.3 3.300-.3 5 .1z"), "#7d8fa9", 0.3)}`;
// Drawn on 16 by 12, from 3.9 and 7.8
const KINDS = {
  file: ["steel", ({ line }) => line(path("M2 .8h7M2 3.3h11.500M2 5.8h11.500M2 8.3h11.500M2 10.8h7"), "#9babc1", 0.7)],
  note: ["blue", ({ line }) => line(path("M2 .8h6"), "#3a6fb5", 1.2) + line(path("M2 3.6h11.500M2 5.9h11.500M2 8.2h11.500M2 10.5h7"), "#93a7c4", 0.7)],
  code: ["violet", (tools) => tools.aero(slab(1.6, 0.4, 12.6, 9.8, 1.2), "violet", [1.6, 0.4, 12.6, 9.8]) + tools.line(path("M5.700 2.9 3.5 5.3l2.200 2.4M10.100 2.9l2.200 2.4-2.2 2.4M8.900 2.3 6.9 8.3"), "#ffffff", 1)],
  image: ["green", (tools) => tools.lies(slab(1.4, 0.3, 13, 10, 0.2)) + tools.matte(slab(1.4, 0.3, 13, 10, 0.2), "white") + scenery(tools, 2.1, 1, 11.6, 8.6)],
  music: ["rose", (tools) => tools.fill(path("M5.500 8.7V1.700L12.200.1v7h-1.5V3L7 3.9v4.800z"), tools.run("#d67fa3 0, #8a2c55 1")) + tools.glossy(oval(4.8, 9, 2.3, 1.8), "rose") + tools.glossy(oval(10, 7.4, 2.3, 1.8), "rose")],
  play: ["orange", (tools) => tools.aero(slab(1.4, 0.3, 13, 10, 0.8), "night", [1.4, 0.3, 13, 10]) + tools.line(path("M2.500 1.8v7M13.300 1.8v7"), "#dbe3ec", 0.8, 0.9) + tools.glossy(path("M6 2.4v5.900l5.200-3z"), "orange")],
  archive: ["yellow", (tools) => box(tools, { x: 2.3, y: 1.6, wide: 8.3, high: 7.3, deep: 3, tone: "yellow", glass: true }, tools.fill(slab(3.3, -1, 1.9, 5.6, 0), "#8a621d", 0.75) + tools.matte(slab(2.9, 3.5, 2.7, 2.3, 0.3), "steel"))],
};
const plate = (label, tone, tools) => {
  const wide = Math.min(17, 4.5 + label.length * 3.2);
  return `${tools.lies(slab(1, 14.8, round(wide), 6.2, 1))}${tools.aero(slab(1, 14.8, round(wide), 6.2, 1.4), tone, [1, 14.8, wide, 6.2], { light: 0.7, gloss: 0.5 })}<text x="${(1 + wide / 2).toFixed(2)}" y="19.5" text-anchor="middle" font-size="${Math.min(4.6, 15.5 / label.length).toFixed(2)}" font-weight="700" fill="#ffffff" stroke="${TONES[tone][4]}" stroke-width=".8" paint-order="stroke">${label}</text>`;
};
const fileArt = (name) => drawn((tools, { photo, cover, label } = {}, id) => {
  const [tone, sign] = KINDS[name];
  if (photo) {
    // The same picture may be on the page several times, so its names get a prefix.
    const own = photo.replace(/(\bid="|url\(#)/g, `$1${id}-`);
    const print = slab(1.2, 4, 21.2, 16.2, 0.2);
    return `${tools.lies(print)}${tools.matte(print, "white", "aslant")}<svg x="2.3" y="5.1" width="19" height="14" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">${own}</svg>${tools.line(slab(2.3, 5.1, 19, 14, 0), "#34506f", 0.25)}`;
  }
  if (cover) {
    const sleeve = slab(2.7, 2.7, 18.6, 18.6, 0.3);
    return `${tools.lies(sleeve)}<image href="${cover}" x="2.7" y="2.7" width="18.6" height="18.6"/>${tools.rim(sleeve, 0.5, 0.8)}${tools.line(sleeve, "#122a58")}`;
  }
  return `${sheet(tools, tone)}<g transform="translate(3.9 ${label ? 4.2 : 8.2})${label ? " translate(1.3 0) scale(.86)" : ""}">${sign(tools)}</g>${label ? plate(label, tone === "yellow" ? "orange" : tone, tools) : ""}`;
});

const FILES = {
  folder: openFolder,
  emptyFolder: (id) => openFolder(id, { inside: [] }),
  ...Object.fromEntries(Object.entries(FOLDER_SIGNS).map(([name, sign]) => [name, signedFolder(sign)])),
  ...Object.fromEntries(Object.keys(KINDS).map((name) => [name, fileArt(name)])),
  // A plate of steel with a front of dark glass
  drive: drawn((tools) => `${tools.stands(14, 19.6, 10, 2)}${box(tools, { x: 1.4, y: 10.6, wide: 13.5, high: 5.6, deep: 7.5, tone: "steel" }, `${tools.aero(slab(0.8, 0.8, 11.9, 4, 0.6), "deep", [0.8, 0.8, 11.9, 4])}${tools.glossy(disc(10.900, 2.900, 0.700), "green")}`)}`),
  externalDrive: drawn((tools) => `${tools.stands(14.5, 20.6, 7.5)}${box(tools, { x: 5, y: 3.6, wide: 9, high: 16, deep: 4.8, tone: "blue", glass: true }, tools.fill(disc(4.5, 13.3, 2.200), tools.glow("#b8ffd8 0, #b8ffd8 1 0")) + tools.glossy(disc(4.5, 13.3, 0.900), "green"))}`),
};

// ---------- Apps ----------
const APPS = {
  // A folder in a case of clear blue glass
  files: drawn((tools) => {
    const wall = path("M1.600 12.700c0-.7.500-1.200 1.200-1.200h3.600c.6 0 .9.2 1.200.7l.6 1h7.600l.6-1c.3-.5.6-.7 1.200-.7h3.600c.7 0 1.200.5 1.200 1.200v7.600c0 1-.8 1.800-1.800 1.800H3.400c-1 0-1.800-.8-1.800-1.800z");
    return `${tools.stands(13, 21.6, 10.5, 1.6)}<g transform="translate(2.300 .1) scale(.8)">${behind(tools, "yellow")}${sheets(tools, [{ name: "note" }, { name: "image" }])}${before(tools, "yellow")}</g>${tools.aero(wall, "blue", [1.6, 11.5, 20.8, 10.6], { clear: 0.66 })}`;
  }),
  // A porthole: a thick ring of steel, and the sea behind its glass
  browser: drawn((tools) => {
    const ring = 'path fill-rule="evenodd" d="M11 2.1a9.500 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM11 4.9a6.700 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4z"';
    const pane = disc(11, 11.6, 6.7);
    const bolts = [0, 60, 120, 180, 240, 300].map((angle) => tools.fill(disc(round(11 + 8.1 * Math.cos((angle * Math.PI) / 180)), round(11.6 + 8.1 * Math.sin((angle * Math.PI) / 180)), 0.7), tools.glow("#ffffff 0, #8a97a9 .6, #4b586b 1", 0.35, 0.3, 0.8))).join("");
    return `${tools.stands(13.5, 20.7, 8.5)}${tools.matte(disc(13.1, 10.9, 9.4), "steel")}${tools.fill(disc(13.1, 10.9, 9.4), "#28364c", 0.5)}${tools.fill(pane, tools.run("#081a4c 0, #14499c .35, #3fb4d8 .56, #1f6cb0 .57, #07265a 1"))}${tools.clip(pane, `${tools.aurora(slab(4, 2, 14.500, 12.500, 0), "blue")}${tools.fill(path("M3 13.8c1.800-1 3.2-1 5 0s3.300 1 5 0 3.3-1 5 0V20H3z"), tools.run("#66aee0 0, #1a4d8c 1"))}${tools.line(path("M3 13.8c1.800-1 3.2-1 5 0s3.300 1 5 0 3.3-1 5 0"), "#e6f5ff", 0.35, 0.8)}`)}${sheen(tools, pane, "M3 4h15v4.500C13 8 7.5 10.5 4.5 15.5H3z", 0.4)}${tools.fill(ring, tools.run("#ffffff 0, #c9dcf2 .3, #6f94c4 .6, #d9ecfb 1", "aslant"))}${tools.edge(disc(11, 11.6, 9.5), "#2c4a78")}${tools.line(pane, "#364359", 0.5)}${tools.line(disc(11, 11.6, 9.1), "#fff", 0.35, 0.8)}${bolts}`;
  }),
  // A plate of violet glass and the orbit round it
  code: drawn((tools) => {
    const signs = path("M5.300 4 2.200 7.300l3.100 3.300M9.900 4l3.100 3.300-3.100 3.300M8.700 2.900 6.500 11.700");
    const orbit = (d) => `${tools.line(path(d), "#281a58", 1.700, 0.85)}${tools.line(path(d), "#e9deff", 1)}${tools.line(path(d), "#ffffff", 0.35)}`;
    return `${tools.stands()}${orbit("M2.600 16C-1.500 10.500 17.500 2 21.800 6.500")}${box(tools, { x: 3.4, y: 4.4, wide: 13.6, high: 13.4, deep: 2.6, tone: "violet", glass: true }, `<g transform="translate(-.7 -.2)">${tools.line(signs, "#281a58", 2, 0.5)}${tools.line(signs, "#ffffff", 1.500)}</g>`)}${orbit("M21.800 6.500C26 13 7.500 24.500 2.600 16")}${tools.glossy(disc(20.900, 13.300, 1.700), "orange")}`;
  }),
  // A pad with a pencil on it
  notes: drawn((tools) => {
    const pad = slab(3, 3.2, 15, 17.8, 0.5);
    const pencil = `${tools.fill(slab(0, 0, 2.6, 12, 0.3), tools.run("#9cc4ec 0, #ffffff .25, #4a86c8 .5, #1f4a86 1", "across"))}${tools.fill(slab(0, -1.9, 2.6, 2, 0.6), tools.run("#f6bfb2 0, #ffffff .3, #c25646 1", "across"))}${tools.fill(slab(0, -0.3, 2.6, 0.9, 0), tools.run("#ccd5e0 0, #ffffff .3, #6d7b90 1", "across"))}${tools.fill(path("M0 12h2.600L1.300 15.8z"), tools.run("#fde9c6 0, #d9ac72 1", "across"))}${tools.fill(path("M.87 14.5h.86L1.300 15.8z"), INK)}`;
    return `${tools.lies(slab(3.7, 4, 15, 17.5, 0.5))}${tools.matte(slab(3.8, 4, 15, 17.5, 0.5), "yellow")}${tools.matte(slab(3.4, 3.6, 15, 17.6, 0.5), "white")}${tools.fill(pad, tools.run("#fffbe2 0, #fdeea9 .6, #f3d778 1", "aslant"))}${tools.line(path("M4.500 10h12M4.500 12.3h12M4.500 14.6h12M4.500 16.9h12M4.500 19.2h12"), "#8aa3c6", 0.3)}${tools.line(path("M6.400 7.5v13.300"), "#d9715f", 0.3)}${tools.line(pad, "#a47a2a")}${tools.aero(path("M3 8.200V3.700c0-.4.300-.7.7-.7h13.600c.4 0 .7.300.7.700v4.500z"), "blue", [3, 3, 15, 5.2])}<g transform="translate(20.2 5.9) rotate(38)">${tools.fill(slab(0.9, 0.5, 2.6, 14, 1), "#081428", 0.18)}${pencil}</g>`;
  }),
  // A disc with an aurora on it, and a note of glass in front
  music: drawn((tools) => {
    const plate = disc(10.800, 10.900, 9.300);
    const wedge = (angle, list) => turned(angle, tools.fill(path("M10.800 10.900 7.400 2.250A9.300 9.300 0 0 1 14.200 2.250z"), tools.run(list, "across")), 10.8, 10.9);
    const rainbow = "#e87fa8 0 .05, #f3d06a .3 .8, #86e4a0 .5 .85, #6cc6f6 .7 .8, #a98af0 1 .05";
    const note = path("M12.400 17V8.300c0-.5.3-.8.7-.9l7.700-1.900c.6-.1 1 .2 1 .8v11.200a2.800 2.300 0 1 1-1.900-2.200V10.300l-5.600 1.400v7.600a2.800 2.300 0 1 1-1.900-2.300z");
    return `${tools.stands(12.8, 20.900, 9, 1.500)}${tools.fill(plate, tools.run("#ffffff 0, #c3cedb .45, #8d9bae .6, #eef2f7 1", "aslant"))}${wedge(38, rainbow)}${wedge(218, rainbow)}${wedge(-52, "#ffffff 0 0, #ffffff .5 .95, #ffffff 1 0")}${wedge(128, "#ffffff 0 0, #ffffff .5 .95, #ffffff 1 0")}${tools.edge(plate, "#566478")}${tools.line(disc(10.8, 10.9, 8.8), "#fff", 0.3, 0.8)}${tools.fill(disc(10.8, 10.9, 3), "#eef3f9", 0.85)}${tools.line(disc(10.8, 10.9, 3), "#7f8da2", 0.3)}${tools.fill(disc(10.8, 10.9, 1.1), "#7c2a4e")}<g transform="translate(.5 .6)">${tools.fill(note, "#081428", 0.3)}</g>${tools.aero(note, "rose", [8, 5.5, 14, 17])}`;
  }),
  // A window, and so it faces the front
  terminal: drawn((tools) => {
    const frame = slab(1.6, 3.2, 20.4, 17, 1.3);
    const pane = slab(2.8, 6.6, 18, 12.4, 0.3);
    return `${tools.lies(frame)}${tools.aero(frame, "blue", [1.6, 3.2, 20.4, 17], { clear: 0.9 })}${tools.fill(pane, tools.run("#1a2540 0, #0b1122 .5, #050810 1"))}${tools.aurora(pane, "night", 0.6)}${tools.line(path("m5.200 9.5 3 2.5-3 2.5"), "#ffffff", 1.4)}${tools.line(path("M10 15.3h5"), "#a6dc84", 1.4)}${sheen(tools, pane, "M2 6h20C17 10 9 11.5 2 12z", 0.42)}${tools.line(pane, "#2a3446")}${[0, 1, 2].map((index) => tools.glossy(slab(round(2.8 + index * 2.3), 4.100, 1.700, 1.700, 0.300), "ice")).join("")}`;
  }),
  messages: drawn((tools) => {
    const far = path("M13.500 7.7c4.900 0 8.7 2.7 8.7 6.2 0 1.9-1.1 3.5-2.8 4.6.1 1.2.6 2.3 1.5 3.3-1.9-.2-3.5-.9-4.7-2-.8.2-1.7.3-2.7.3-4.9 0-8.7-2.7-8.7-6.2s3.800-6.2 8.7-6.2z");
    const near = path("M10 2.1c4.800 0 8.5 2.6 8.5 6s-3.7 6-8.5 6c-.7 0-1.4-.1-2.1-.2-1.2 1.2-2.8 1.9-4.7 2.1.9-1 1.4-2.1 1.5-3.3C2.700 11.6 1.5 10 1.5 8.1c0-3.4 3.7-6 8.5-6z");
    const over = (shape, x, y) => tools.clip(shape, tools.fill(oval(x, y, 7, 2.7), tools.run("#ffffff 0 .9, #ffffff 1 .12")));
    return `${tools.stands(14, 21.3, 8, 1.2)}${tools.aero(far, "green", [4.8, 7.7, 17.4, 14.6], { gloss: 0 })}${over(far, 13.5, 10.9)}${tools.fill(path("M10.700 2.6c4.800 0 8.5 2.6 8.5 6s-3.7 6-8.5 6c-3 0-6-1-7.5-3z"), "#081428", 0.2)}${tools.aero(near, "blue", [1.5, 2.1, 17, 14], { clear: 0.86, gloss: 0 })}${over(near, 10, 5.2)}`;
  }),
  mail: drawn((tools) => {
    const cover = slab(1.7, 5, 20.2, 14.2, 0.5);
    const flap = path("M1.900 5.2c.1-.1.2-.2.4-.2h19c.2 0 .3.1.400.200l-8.7 8c-.7.6-1.7.6-2.4 0z");
    return turned(-5, `${tools.lies(cover)}${tools.fill(cover, tools.run("#ffffff 0, #eef4fb .5, #c5d7ec 1", "aslant"))}${tools.edge(path("M2 19 9.3 12M21.600 19 14.3 12"), "#8aa3c6")}${tools.fill(path("M1.800 6.2 11.8 15l10-8.8V5H1.800z"), "#3a5a88", 0.14)}${tools.aurora(cover, "blue", 0.5)}${tools.rim(cover, 0.8, 0.8)}${tools.aero(flap, "blue", [1.9, 4, 19.8, 10], { clear: 0.9 })}${tools.line(cover, "#6b86ab")}${tools.aero(disc(11.8, 13, 2.500), "red", [9.300, 10.500, 5, 5])}`);
  }),
  // A block of days that stands on the desk
  calendar: drawn((tools) => {
    const days = [0, 1, 2, 3].flatMap((column) => [0, 1, 2].map((row) => (column === 2 && row === 1 ? "" : tools.fill(slab(round(1.7 + column * 3.1), round(5.8 + row * 2.9), 2.2, 1.9, 0.2), "#a9b8cc", 0.8)))).join("");
    const rings = [3.3, 7.3, 11.3].map((x) => tools.line(path(`M${x + 2.2} ${round(5.9 + (x - 2.2) * 0.105)}v-2.2c0-1 1.5-1 1.5 0`), "#566478", 0.7) + tools.line(path(`M${x + 2} ${round(5.5 + (x - 2.2) * 0.105)}v-1.8`), "#ffffff", 0.3)).join("");
    return `${tools.stands()}${box(tools, { tone: "white", y: 5, deep: 3.4 }, `${tools.aero(slab(-1, -1, 18, 5.9, 0), "red", [0, 0, 15.2, 4.9])}${days}${tools.aero(slab(7.4, 8.1, 3.2, 2.900, 0.4), "blue", [7.4, 8.1, 3.2, 2.9])}`)}${rings}`;
  }),
  // A picture of an aurora, sealed in a block of glass
  photos: drawn((tools) => {
    const [block, view] = [slab(1.6, 3.6, 18.6, 15.4, 1.4), slab(3.5, 5.5, 14.8, 11.6, 0.3)];
    const print = slab(4, 5.4, 17, 13.6, 0.2);
    return `${turned(11, `${tools.lies(print)}${tools.matte(print, "white", "aslant")}${scenery(tools, 5.2, 6.6, 14.6, 10.2, 0)}`, 6, 20)}${turned(-5, `${tools.lies(block)}${tools.aero(block, "ice", [1.6, 3.6, 18.6, 15.4], { clear: 0.9 })}${tools.fill(view, tools.run("#0a1a48 0, #1c4f9c .6, #5fc0dc 1"))}${tools.aurora(view, "deep")}${tools.clip(view, tools.fill(path("M3 14.500 7 11l3 2.700 3.500-3.900 5.500 4.700v3H3z"), tools.run("#2a4a78 0, #0a1a36 1")) + tools.fill(path("M3 15.300c5-1 10-1 16 0v2.500H3z"), tools.run("#3f86a8 0, #0c2748 1")))}${sheen(tools, view, "M3 5h16C14 8 8 9.500 3 13z", 0.4)}${tools.line(view, "#122a58", 0.35)}`, 11, 12)}`;
  }),
  // A desk of slides: a pane of blue glass in a box of steel
  settings: drawn((tools) => {
    const pane = slab(1.2, 1.3, 12.8, 11.2, 0.5);
    const slides = [[2.9, 7.5], [6.7, 3.2], [10.5, 5.8]].map(([x, y]) => `${tools.line(path(`M${x + 0.9} 3v7.800`), "#0e2752", 1)}${tools.line(path(`M${x + 1.2} 3v7.800`), "#cfe6fa", 0.25)}${tools.fill(slab(x - 0.35, y + 0.5, 2.7, 2.2, 0.4), "#081428", 0.35)}${tools.glossy(slab(x - 0.5, y, 2.7, 2.2, 0.4), "steel")}`).join("");
    return `${tools.stands()}${box(tools, { tone: "steel" }, `${tools.aero(pane, "blue", [1.2, 1.3, 12.8, 11.2])}${slides}`)}`;
  }),
  help: drawn((tools) => {
    const ball = disc(11.8, 11.5, 9.5);
    const sign = "M8.800 8.9a3.200 3.2 0 1 1 5 2.7c-1.3.9-1.9 1.4-1.9 2.8M11.900 17.6h.01";
    return `${tools.stands(13.8, 20.7, 8.5)}${tools.fill(ball, tools.glow("#8fe4f8 0, #3a86cc .45, #1b4688 .85, #16386f 1", 0.5, 0.95, 0.95))}${tools.aurora(ball, "blue")}<g transform="translate(.25 .45)">${tools.edge(path(sign), "#0d2550", 2.5, 0.5)}</g>${tools.line(path(sign), "#ffffff", 2.2)}${tools.fill(path("M11.800 2.6c4.200 0 7.5 2.3 8 5.3-2.2 1.9-5.2 2.6-8 2.6s-5.8-.7-8-2.6c.5-3 3.8-5.3 8-5.3z"), tools.run("#ffffff 0 .9, #ffffff 1 .1"))}${tools.rim(ball, 0.5, 0.8)}${tools.line(ball, "#16386f")}`;
  }),
  clock: drawn((tools) => {
    const dial = disc(11.3, 13, 6.3);
    const marks = Array.from({ length: 12 }, (_, index) => turned(index * 30, tools.line(path(`M11.300 7.6v${index % 3 ? 0.6 : 1.2}`), "#ffffff", index % 3 ? 0.4 : 0.8), 11.3, 13)).join("");
    return `<g transform="translate(-1.300 -2.500) scale(1.120)">${tools.stands(13.5, 21.2, 8, 1.6)}${tools.fill(disc(12.9, 12.5, 8.5), tools.run("#8d9bae 0, #4b586b 1"))}${tools.fill(disc(11.3, 13, 8.6), tools.run("#ffffff 0, #d3dbe5 .35, #8997aa .6, #e8edf3 1", "aslant"))}${tools.edge(disc(11.3, 13, 8.6), "#4d5b70")}${tools.line(disc(11.3, 13, 8.2), "#fff", 0.35, 0.8)}${tools.fill(dial, tools.run("#3f69a8 0, #173a78 .5, #0c2350 1"))}${tools.aurora(dial, "deep")}${marks}${tools.line(path("M11.300 13V8.300"), "#ffffff", 1.300)}${tools.line(path("M11.300 13l3.400 2"), "#ffffff", 1.300)}${tools.line(path("M10.200 14.800 14 8.600"), "#ffb45e", 0.6)}${tools.fill(disc(11.3, 13, 0.9), tools.glow("#ffffff 0, #566478 1", 0.35, 0.3, 0.8))}${sheen(tools, dial, "M4 6h15v3.500C14 9 9 11.5 6 17H4z", 0.55)}${tools.line(dial, "#43536e", 0.5)}</g>`;
  }),
  // A box of dark glass, and in it the light that starts the film
  player: drawn((tools) => {
    const sign = path("M5.400 3.400c0-.7.7-1.100 1.300-.7l5.300 3.700c.5.4.5 1 0 1.400l-5.300 3.700c-.6.4-1.300 0-1.300-.7z");
    const holes = [1.6, 4.9, 8.2, 11.5].map((y) => `${tools.fill(slab(0.9, y, 1.5, 1.700, 0.3), "#dff2ff", 0.9)}${tools.fill(slab(12.900, y, 1.500, 1.700, 0.3), "#dff2ff", 0.9)}`).join("");
    return `${tools.stands()}${box(tools, { tone: "violet", glass: true }, `${holes}${tools.fill(sign, "#160c38", 0.35)}${tools.glossy(sign, "white")}`)}`;
  }),
  // A box with a band, and the pull that opens it
  archiver: drawn((tools) => {
    const teeth = Array.from({ length: 7 }, (_, index) => tools.fill(slab(index % 2 ? 7.700 : 6.300, 0.3 + index * 1.05, 1.300, 0.8, 0.2), "#7b5310")).join("");
    return `${tools.stands()}${box(tools, { tone: "yellow", glass: true }, `${tools.fill(slab(5.700, -1, 3.900, 17, 0), "#fff6d4", 0.55)}${teeth}${tools.glossy(slab(5.900, 7.500, 3.500, 4.300, 0.7), "steel")}${tools.fill(slab(7.100, 9.700, 1.100, 1.500, 0.4), "#3b4a62")}`)}`;
  }),
  calculator: drawn((tools) => {
    const pane = slab(1.300, 1.300, 9.900, 3.900, 0.3);
    const keys = Array.from({ length: 9 }, (_, index) => tools.glossy(slab(1.300 + (index % 3) * 3.500, 6.600 + Math.floor(index / 3) * 3.200, 2.900, 2.500, 0.5), index === 8 ? "orange" : "white")).join("");
    return `${tools.stands(13, 21, 8)}${box(tools, { x: 4, y: 2.600, wide: 12.500, high: 16.500, deep: 3.200, tone: "steel" }, `${tools.aero(pane, "blue", [1.300, 1.300, 9.900, 3.900])}${tools.line(path("M7.600 3.300h2.400"), "#ffffff", 0.9)}${keys}`)}`;
  }),
  // The chip a computer is built around
  sysinfo: drawn((tools) => {
    const chip = slab(3.900, 3.300, 15.200, 15.200, 1.300);
    const pins = [6.500, 10, 13.500, 17].map((at) => `${tools.matte(slab(at - 0.7, 1.100, 1.300, 19.600, 0.3), "steel")}${tools.matte(slab(1.700, at - 1.300, 19.600, 1.300, 0.3), "steel")}`).join("");
    const sign = "M11.500 10.100v5M11.500 6.900h.010";
    return `${tools.stands(13, 21, 8.500)}${pins}${tools.lies(chip)}${tools.aero(chip, "teal", [3.900, 3.300, 15.200, 15.200])}${tools.line(path(sign), "#0c3431", 2.800, 0.4)}${tools.line(path(sign), "#ffffff", 2.200)}`;
  }),
  // The logo itself
  winver: drawn(({ stands }, facts, id) => `${stands(12.8, 20.8, 6, 1.2)}<svg x="1" y="0" width="22" height="22" viewBox="1.1 1.8 21.8 21.8">${glassMark(id).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`),
  // Samples of glass in a fan, and a brush
  gallery: drawn((tools) => {
    const sample = slab(3.2, 5, 7, 15.5, 0.8);
    const fan = [["violet", 48], ["green", 25], ["blue", 2]].map(([tone, angle]) => turned(angle - 8, `${tools.fill(slab(3.8, 5.5, 7, 15.5, 0.8), "#081428", 0.16)}${tools.aero(sample, tone, [3.2, 5, 7, 15.5], { clear: 0.82 })}${tools.fill(disc(6.7, 18.3, 0.7), "#ffffff", 0.9)}${tools.line(disc(6.7, 18.3, 0.7), TONES[tone][4], 0.3)}`, 6.7, 18.3)).join("");
    return `<g transform="translate(-.4 .6)">${fan}</g><g transform="translate(20.6 2.2) rotate(24)">${tools.fill(path("M.6.6h2.200l.5 11.5H.4z"), "#081428", 0.15)}${tools.fill(path("M0 .8C0-.3 2-.3 2 .8l.5 8.7h-3z"), tools.run("#f6bfb2 0, #ffffff .28, #c4503f .55, #7f2419 1", "across"))}${tools.fill(slab(-0.6, 9.3, 3.2, 2.6, 0.2), tools.run("#ccd5e0 0, #ffffff .3, #6d7b90 1", "across"))}${tools.fill(path("M-.6 11.9h3.200c.5 2.3-.1 4.3-1.6 6-1.5-1.7-2.1-3.7-1.6-6z"), tools.run("#a5835c 0, #5f4427 .55, #f0a24e .8, #cf7324 1"))}</g>`;
  }),
  monitor: drawn((tools) => {
    const pane = slab(1, 1, 13.8, 9.9, 0.2);
    const curve = path("M1 7.3h2.700L5.300 3.6l2.300 5.7 1.9-4.3 1.2 2.3h4.500");
    return `${tools.stands(13.5, 21, 9)}${tools.matte(path("M10.500 16.5h3.800l.5 3.3-4.5-.2z"), "steel", "across")}${tools.matte(path("M6.500 20.2c0-1 2.8-1.7 6.2-1.5 3.3.2 5.7 1.1 5.6 2.1-.1.9-2.8 1.5-6.2 1.3-3.2-.2-5.6-1-5.6-1.9z"), "steel")}${box(tools, { y: 3.2, high: 11.8, wide: 15.8, deep: 2.6, tone: "night" }, `${tools.fill(pane, tools.run("#1c3a66 0, #0c1f40 .5, #061024 1"))}${tools.aurora(pane, "night", 0.75)}${tools.line(path("M1 3.5h14M1 6h14M1 8.5h14M4.500 1v10M8 1v10M11.500 1v10"), "#7fb0d4", 0.2, 0.5)}${tools.line(curve, "#a6dc84", 1.8, 0.35)}${tools.line(curve, "#d9f7bf", 0.9)}${sheen(tools, pane, "M0 0h16C12 4 6 6 0 7z", 0.34)}`)}`;
  }),
};

// ---------- Places in the sidebar of Files: the same things, clear at 20 pixels ----------
const PLACES = {
  recents: drawn((tools) => `${tools.fill(disc(12, 12, 10), tools.run("#ffffff 0, #c9dcf2 .4, #6f94c4 1", "aslant"))}${tools.line(disc(12, 12, 10), "#2c4a78", 0.8)}${tools.fill(disc(12, 12, 7.6), "#ffffff")}${tools.line(disc(12, 12, 7.6), "#6b86ab", 0.6)}${tools.line(path("M12 7v5.200l3.600 2.200"), "#1d4884", 1.800)}`),
  home: drawn((tools) => `${tools.matte(path("M4.500 11h15v10.500h-15z"), "white")}${tools.glossy(path("M10 14.500h4.200v7H10z"), "blue")}${tools.glossy(path("M12 2.200 22.600 11.600 20.800 13.500 12 5.800 3.200 13.500 1.400 11.600z"), "red")}`),
  ...Object.fromEntries(["desktop", "documents", "downloads", "music", "pictures", "videos"].map((name) => [name, FILES[`${name}Folder`]])),
  computer: drawn((tools) => `${tools.matte(path("M9.500 17h5l1 3.500h-7z"), "steel")}${tools.matte(slab(5.500, 20, 13, 1.800, 0.900), "steel")}${tools.matte(slab(1.500, 2.500, 21, 15, 1.200), "steel")}${tools.aero(slab(3.300, 4.300, 17.400, 11.200, 0.400), "blue", [3.3, 4.3, 17.4, 11.2])}`),
  drives: FILES.drive,
  trash: drawn((tools) => `${tools.aero(path("M4.500 6.500h15l-1.600 14.200c-.1.700-.6 1.100-1.300 1.100H7.400c-.7 0-1.200-.4-1.300-1.100z"), "ice", [4.5, 6.500, 15, 15.300], { clear: 0.85 })}${tools.line(path("M9 10l.6 8.500M12 10v8.500M15 10l-.6 8.500"), "#4c74a8", 1)}${tools.matte(slab(3.200, 4, 17.600, 2.900, 1.200), "steel")}${tools.line(path("M9.500 3.800V2.300h5v1.500"), "#566478", 1.200)}`),
  ...Object.fromEntries([["onedrove", "blue"], ["haybox", "orange"]].map(([name, tone]) => [name, drawn((tools) => tools.glossy(path("M6.5 19.5a5.3 5.3 0 0 1-.6-10.5 7 7 0 0 1 13.4 1.4 4.7 4.7 0 0 1-.6 9.1z"), tone))])),
};

// ---------- Users: a scene that fills its frame ----------
const USERS = {
  sora: drawn((tools) => {
    const cloud = path("M4 23a4.300 4.3 0 0 1 0-8.5 5.8 5.8 0 0 1 11-1.7 4.7 4.7 0 0 1 5.8 4.3c3.200.5 3.4 5.9.200 5.9z");
    return `${tools.fill(GROUND, tools.run("#2f6fb8 0, #6fb0e4 .55, #cfe9f8 1"))}${tools.fill(disc(4, 3, 9), tools.glow("#ffffff 0 .75, #ffffff 1 0"))}${tools.fill(oval(19, 17, 7, 2.2), "#ffffff", 0.45)}${tools.fill(cloud, tools.run("#ffffff 0, #f4f9fd .5, #b8cfe6 1"))}${tools.line(path("M10.300 14.2c-1.9.8-1 2.3-2.7 3.3"), "#7f2419", 0.7)}${tools.fill(path("M20 2 10.2 14.3 8.2 7.6z"), tools.run("#f9cabd 0, #dc7a66 1", "aslant"))}${tools.fill(path("M20 2 18.2 11l-8 3.3z"), tools.run("#c94c3a 0, #8e2a1d 1"))}${tools.line(path("M18.200 11 8.2 7.6"), "#6e1d14", 0.35, 0.7)}${tools.line(path("M20 2 18.2 11l-8 3.3L8.200 7.6z"), "#6e1d14", 0.35)}`;
  }),
  nagi: drawn((tools) => `${tools.fill(GROUND, tools.run("#8a4a6c 0, #e58a55 .4, #fbd48a .6, #fbd48a 1"))}${tools.fill(disc(13, 12.5, 11), tools.glow("#fff6cf 0 .95, #ffe29a .4 .6, #ffd07a 1 0"))}${tools.fill(disc(13, 12, 5), tools.run("#fffdf0 0, #ffe9a8 .6, #f8bf62 1"))}${tools.fill(path("M-1 14.8c4-1 6.2.5 9.7.2s5-.8 8.6 0 5 .2 8-.3V25.500H-1z"), tools.run("#7a93bd 0, #35588f .35, #142f60 1"))}${tools.line(path("M-1 14.8c4-1 6.2.5 9.7.2s5-.8 8.6 0 5 .2 8-.3"), "#ffeec2", 0.4, 0.9)}${tools.line(path("M9.500 17h7.500M10.800 19.2h5M9 21.4h6.500M12 23.3h3"), "#ffe3a0", 0.8, 0.85)}`),
  guest: drawn((tools) => `${tools.fill(GROUND, tools.run("#cfe9ae 0, #7db565 .5, #3d7d35 1", "aslant"))}${tools.fill(disc(5, 5, 8), tools.glow("#ffffff 0 .6, #ffffff 1 0"))}<g transform="translate(.5 .8)" opacity=".22">${Array.from({ length: 10 }, (_, index) => turned(index * 36, tools.fill(oval(12, 6, 2.3, 5), "#123312"))).join("")}</g>${Array.from({ length: 10 }, (_, index) => turned(index * 36, tools.fill(oval(12, 6, 2.3, 5), tools.run("#ffffff 0, #f7fafd .5, #b9cbdf 1")) + tools.line(oval(12, 6, 2.3, 5), "#8ba0ba", 0.25))).join("")}${tools.fill(disc(12, 12, 3.7), tools.glow("#fff3b8 0, #f0bb3f .6, #a86f17 1", 0.38, 0.3, 0.8))}${tools.line(disc(12, 12, 3.7), "#8a5a12", 0.3)}`),
};

const SYMBOLS = Object.fromEntries(Object.entries(ICONS).map(([name, markup]) => [name, markup.replace(/ rx="[\d.]+"(?! ry)/g, ' rx="1.5"')]));
const SEATS = Object.fromEntries(Object.keys(APPS).map((name) => [name, [0, 0, 0.87]]));
// An app stands by itself, on the ground there is.
const TILE = {
  round: "0px",
  seatRound: "var(--round-chip)",
  light: { bg: "transparent", edge: "transparent", ink: "#173f85", seat: "linear-gradient(#ffffff, #e6eefa)", "seat-edge": "#a9bedd" },
  dark: { bg: "transparent", edge: "transparent", ink: "#e8eefb", seat: "linear-gradient(#34507f, #22375c)", "seat-edge": "#6f8fc4" },
};

// On the status bar: bright things with a deep blue edge, as in builds 3683 and 3718
const SIGNS = barSigns({
  edge: "#0f2350",
  edgeOpacity: 0.85,
  colours: { paper: "#f4f8ff", sheet: "#ffffff", print: "#5f7fb4", box: "#c3cede", cone: "#e9eff8", light: "#ffffff", steel: "#c3cede", blue: "#4fa4f2", wave: "#8fe2ff", green: "#5fcf4a", red: "#ff5a48", yellow: "#ffcf4d", orange: "#ff9838", wood: "#e3a65c" },
});

export const ENAMEL_ICONS = { symbols: SYMBOLS, signs: SIGNS, line: { width: 1.9, cap: "round", join: "round" }, apps: APPS, seats: SEATS, files: FILES, places: PLACES, users: USERS, tile: TILE };
