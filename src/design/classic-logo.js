// The logo of the system as other times would have had it. Each is in the
// manner of its time; both have smooth edges, as a logo was drawn for paper first.
// `classicMark` is for the nineties (docs/design/bevel/LOOK.md): the head (SHORTHORN_HEAD) cut from a thick plate and
// turned a little, before a disc of two blues. `washMark` is for the years after them
// (docs/design/aquarelle/LOOK.md): a head of its own
// in few simple shapes. `logoPieces` is the first as polygons, from which the Icon Set Bevel sets it dot by dot. No DOM.
import { SHORTHORN_HEAD } from "./brand.js";

// An outline of curves as a polygon with `fine` points for each
export function pointsOf(path, fine = 8) {
  const [x, y, ...rest] = path.match(/-?[\d.]+/g).map(Number);
  const points = [[x, y]];
  for (let at = 0; at < rest.length; at += 6) {
    const [ax, ay, bx, by, cx, cy] = rest.slice(at, at + 6);
    const [ox, oy] = points.at(-1);
    for (let step = 1; step <= fine; step += 1) {
      const t = step / fine;
      const s = 1 - t;
      points.push([s ** 3 * ox + 3 * s * s * t * ax + 3 * s * t * t * bx + t ** 3 * cx, s ** 3 * oy + 3 * s * s * t * ay + 3 * s * t * t * by + t ** 3 * cy]);
    }
  }
  return points;
}

export const headOutline = () => pointsOf(SHORTHORN_HEAD);

// What of a polygon lies on the side of a line where `side` is not negative
function cut(points, side) {
  return points.flatMap((point, index) => {
    const before = points.at(index - 1);
    const [now, then] = [side(point), side(before)];
    const share = then / (then - now);
    const crossing = now < 0 !== then < 0 ? [[before[0] + (point[0] - before[0]) * share, before[1] + (point[1] - before[1]) * share]] : [];
    return now < 0 ? crossing : [...crossing, point];
  });
}

// The parts of the head, each once for the side in the light and once for the other
function parts() {
  const head = headOutline();
  const half = (points, side) => cut(points, ([x]) => (x - 12) * side);
  const away = ([x]) => Math.abs(x - 12);
  return [-1, 1].map((side) => ({
    coat: half(head, side),
    horn: cut(cut(half(head, side), (point) => away(point) - 3.2 - (point[1] - 3.9) * 0.36), ([, y]) => 9.32 - y),
    nose: half(cut(head, ([, y]) => y - 16.6), side),
  }));
}

// Turned to the left: what stood upright leans down to the right.
const turned = (points) => points.map(([x, y]) => [0.86 * (x - 12) + 12, 0.3 * (x - 12) + 0.96 * (y - 14) + 14]);

// The edge of a plate as thick as `deep`: the sides one sees, the furthest first
function edge(points, [right, down]) {
  const size = points.reduce((sum, [x, y], index) => sum + points.at(index - 1)[0] * y - x * points.at(index - 1)[1], 0);
  return points.flatMap((to, index) => {
    const from = points.at(index - 1);
    const out = [(to[1] - from[1]) * Math.sign(size), (from[0] - to[0]) * Math.sign(size)];
    if (out[0] * right + out[1] * down <= 1e-6) return [];
    return [{ far: (from[0] + to[0]) * right + (from[1] + to[1]) * down, ink: -out[1] > out[0] * 0.6 ? "top" : "side", points: [from, to, [to[0] + right, to[1] + down], [from[0] + right, from[1] + down]] }];
  }).sort((one, other) => other.far - one.far).map(({ ink, points: shape }) => [shape, ink]);
}

const round = (from, to, steps) => Array.from({ length: steps + 1 }, (_, index) => {
  const angle = ((from + ((to - from) * index) / steps) * Math.PI) / 180;
  return [12.9 + Math.cos(angle) * 10.2, 14 + Math.sin(angle) * 10.2];
});

// The eyes and the nostrils, each once for both sides, before the head is turned
const spot = (x, y, wide, high) => Array.from({ length: 24 }, (_, index) => [x + Math.cos((index * Math.PI) / 12) * wide, y + Math.sin((index * Math.PI) / 12) * high]);
const EYES = [-1, 1].map((side) => spot(12 + side * 2.35, 12.3, 0.52, 0.8));
const NOSTRILS = [-1, 1].map((side) => spot(12 + side * 1.25, 19.2, 0.42, 0.58));

let pieces;
// [polygon, ink], what lies behind first, in a box of 24 by 24
export function logoPieces() {
  if (pieces) return pieces;
  const [left, right] = parts();
  pieces = [
    [round(0, 360, 72), "discDark"], [round(90, 270, 36), "disc"],
    ...edge(turned(headOutline()), [2.2, -1.1]),
    ...[["coat", left, "coat"], ["coat", right, "coatDark"], ["horn", left, "ivory"], ["horn", right, "ivoryDark"], ["nose", left, "ivory"], ["nose", right, "ivoryDark"]].map(([part, side, ink]) => [turned(side[part]), ink]),
    ...[...EYES, ...NOSTRILS].map((points) => [turned(points), "side"]),
  ];
  return pieces;
}

const INKS = { disc: "#6f8cf0", discDark: "#2b3fb0", top: "#ffc23c", side: "#1b1050", coat: "#e8382a", coatDark: "#b01c24", ivory: "#fff3d6", ivoryDark: "#f0c878" };

// `seam` closes the hair of a gap between two polygons of one ink.
const path = (points, color, seam = "") => `<path fill="${color}"${seam && ` stroke="${color}" stroke-width=".14"`} d="M${points.map((point) => point.map((value) => Number(value.toFixed(2))).join(" ")).join("L")}Z"/>`;

let classic = "";
export function classicMark(className = "") {
  classic ||= `viewBox="1.2 0.7 24 24" aria-hidden="true" focusable="false">${logoPieces().map(([points, ink]) => path(points, INKS[ink], ink === "top" || ink === "side" ? "seam" : "")).join("")}</svg>`;
  return `<svg class="shorthorn is-classic ${className}" ${classic}`;
}

// [light, full, edge] of the parts of the other one, what lies behind first: the horns, the two ears,
// the face and the muzzle, with the middle and the reach of the lighter spot in each. The blues are
// those of a title bar in Aquarelle, pale at the left and full at the right; the horns and the muzzle
// are the warm side of them. They are on the boot screen too (styles.css, .bands).
const PARTS = [
  { colors: ["#ffe09a", "#f6ab2f", "#b4690f"], middle: [9, 6, 12], shape: "M2.4 2.4C3.6 6.2 7.2 8 12 7.8C16.8 7.6 20.3 5.6 21.4 1.8C23.2 7.4 18.6 11.1 12.2 11.2C5.8 11.3 1 8.1 2.4 2.4Z" },
  { colors: ["#d6e8ff", "#9cc4f6", "#4a78bd"], middle: [3, 13, 4], shape: "M4.6 11.8C2.8 11.4 1.4 12.1 .6 13.8C2.2 15.7 4 15.8 5.2 15.2Z" },
  { colors: ["#4d8ae4", "#2355ab", "#122f6e"], middle: [21, 12, 4], shape: "M19.6 11.2C21.4 10.6 22.8 11.2 23.8 12.8C22.4 14.8 20.6 15.2 19.3 14.7Z" },
  { colors: ["#7fb4f6", "#2f6fd0", "#163a86"], middle: [9, 13, 11], shape: "M5.2 11.4C7.2 12.4 9.4 12.4 12 12.3C14.8 12.2 17 12 18.9 10.9C20 14.6 18 20.6 12.2 20.8C6.4 21 4.2 15.2 5.2 11.4Z" },
  { colors: ["#ffe3d2", "#f7b79c", "#b8705a"], middle: [11, 19, 7], shape: "M12.2 16.6C15.8 16.5 18 18.2 17.9 20.3C17.8 22.6 15.4 23.9 12.4 23.9C9.2 23.9 6.9 22.7 6.8 20.5C6.7 18.3 8.8 16.7 12.2 16.6Z" },
];
const SPOTS = [[9, 14.8, 0.55, 0.85, "#0f2a63"], [15.3, 14.6, 0.55, 0.85, "#0f2a63"], [10.6, 20.3, 0.45, 0.62, "#8f4a3c"], [14, 20.2, 0.45, 0.62, "#8f4a3c"]];
const GAP = 0.4;

// As marks of 2001 were made: few simple shapes with the ground between them, each in one full colour
// that is only a little lighter in its middle, and a thin dark edge at the lower right. Nothing
// shines and nothing is see-through. What lies behind keeps its distance from what is before it.
// `id` names the colours. No two logos may share them, as a hidden one would take them along.
export function washShapes(id) {
  const defs = PARTS.map(({ colors: [light, full], middle: [x, y, reach] }, index) => `<radialGradient id="${id}-${index}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${reach}"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${full}"/></radialGradient>
<mask id="${id}-gap-${index}" maskUnits="userSpaceOnUse" x="-1" y="-1" width="27" height="27"><path fill="white" d="M-1-1h27v27h-27z"/>${PARTS.slice(index + 1).map(({ shape }) => `<path stroke="black" stroke-width="${GAP * 2}" d="${shape}"/>`).join("")}</mask>`).join("");
  const parts = PARTS.map(({ colors: [, , edge], shape }, index) => `<g mask="url(#${id}-gap-${index})"><path transform="translate(.22 .3)" fill="${edge}" d="${shape}"/><path fill="url(#${id}-${index})" d="${shape}"/></g>`).join("");
  const face = SPOTS.map(([x, y, wide, high, ink]) => `<ellipse cx="${x}" cy="${y}" rx="${wide}" ry="${high}" fill="${ink}"/>`).join("");
  return `<defs>${defs}</defs><g transform="rotate(-4 12 13)">${parts}${face}</g>`;
}

let washSequence = 0;
export function washMark(className = "") {
  washSequence += 1;
  return `<svg class="shorthorn is-wash ${className}" viewBox="0.1 0.7 24.4 24.4" aria-hidden="true" focusable="false">${washShapes(`wash-mark-${washSequence}`)}</svg>`;
}
