// The logo of the system as other times would have had it. The head (SHORTHORN_HEAD) stays, the
// manner is that of the time; both have smooth edges, as a logo was drawn for paper first.
// `classicMark` is for the nineties (docs/design/bevel/LOOK.md): the head cut from a thick plate and
// turned a little, before a disc of two blues. `washMark` is for the years after them
// (docs/design/aquarelle/LOOK.md): as three simple
// shapes that wave. `logoPieces` is the first as polygons, from which the Icon Set Bevel sets it dot by dot. No DOM.
import { SHORTHORN_HEAD } from "./brand.js";

// The outline as a polygon
function outline() {
  const [x, y, ...rest] = SHORTHORN_HEAD.match(/-?[\d.]+/g).map(Number);
  const points = [[x, y]];
  for (let at = 0; at < rest.length; at += 6) {
    const [ax, ay, bx, by, cx, cy] = rest.slice(at, at + 6);
    const [ox, oy] = points.at(-1);
    for (let step = 1; step <= 8; step += 1) {
      const t = step / 8;
      const s = 1 - t;
      points.push([s ** 3 * ox + 3 * s * s * t * ax + 3 * s * t * t * bx + t ** 3 * cx, s ** 3 * oy + 3 * s * s * t * ay + 3 * s * t * t * by + t ** 3 * cy]);
    }
  }
  return points;
}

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
  const head = outline();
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

let pieces;
// [polygon, ink], what lies behind first, in a box of 24 by 24
export function logoPieces() {
  if (pieces) return pieces;
  const [left, right] = parts();
  pieces = [
    [round(0, 360, 72), "discDark"], [round(90, 270, 36), "disc"],
    ...edge(turned(outline()), [2.2, -1.1]),
    ...[["coat", left, "coat"], ["coat", right, "coatDark"], ["horn", left, "ivory"], ["horn", right, "ivoryDark"], ["nose", left, "ivory"], ["nose", right, "ivoryDark"]].map(([part, side, ink]) => [turned(side[part]), ink]),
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

// [light, full, edge] of the three parts, in friendly colours of the animal: the horns with the brow
// between them, the face with the ears, the muzzle. They are on the boot screen too (styles.css, .bands).
const PARTS = [["#ffd98a", "#f6ab2f", "#b4690f"], ["#f58a55", "#d9482a", "#8c2413"], ["#ffc9bd", "#f08f84", "#b0544f"]];
const GAP = 0.33;
// The lines between them: an arch below the brow, a flat one above the muzzle
const brow = (x) => Math.min(9.32, 6.7 + ((x - 12) / 4.7) ** 2 * 2.6);
const lip = (x) => 17 - Math.cos((x - 12) / 4) * 0.9;

// The outline with points close to each other, so that it can be bent
const fine = (points) => points.flatMap((to, index) => {
  const from = points.at(index - 1);
  const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.3));
  return Array.from({ length: steps }, (_, step) => to.map((value, axis) => from[axis] + ((value - from[axis]) * (step + 1)) / steps));
});
// What of it lies below a curve, or with `side` -1 above it
const beside = (points, curve, side) => fine(cut(points.map(([x, y]) => [x, y - curve(x)]), ([, y]) => side * y)).map(([x, y]) => [x, y + curve(x)]);
// It waves like a flag and leans a little.
const waving = (points) => points
  .map(([x, y]) => [x + Math.sin((y - 4) / 5.5) * 0.35, y + Math.sin((x - 3) / 3.3) * 0.6])
  .map(([x, y]) => [x + (13 - y) * 0.09, y - (x - 12) * 0.05]);

let washed = null;
// As marks of 2001 were made: few simple shapes with the ground between them, each in one full colour
// that is only a little lighter in its middle, and a thin dark edge at the lower right. Nothing
// shines and nothing is see-through. `id` names the colours. No two logos may share them, as a hidden
// one would take them along.
export function washShapes(id) {
  washed ??= (() => {
    const head = fine(outline());
    const above = (points, curve) => beside(points, (x) => curve(x) - GAP, -1);
    const below = (points, curve) => beside(points, (x) => curve(x) + GAP, 1);
    return [above(head, brow), above(below(head, brow), lip), below(head, lip)].map((part, index) => {
      const points = waving(part);
      const [left, right, top, end] = [0, 1].flatMap((axis) => [Math.min, Math.max].map((most) => most(...points.map((point) => point[axis]))));
      const middle = [(left + right) / 2 - 0.8, (top + end) / 2 - 1, Math.max(right - left, end - top) * 0.62].map((value) => value.toFixed(2));
      return { middle, colors: PARTS[index], shape: path(points, "").match(/ d="([^"]+)"/)[1] };
    });
  })();
  const defs = washed.map(({ middle: [x, y, radius], colors: [light, full] }, index) => `<radialGradient id="${id}-${index}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${radius}"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${full}"/></radialGradient>`).join("");
  const edges = washed.map(({ colors: [, , edge], shape }) => `<path fill="${edge}" d="${shape}"/>`).join("");
  return `<defs>${defs}</defs><g transform="translate(.22 .3)">${edges}</g>${washed.map(({ shape }, index) => `<path fill="url(#${id}-${index})" d="${shape}"/>`).join("")}`;
}

let washSequence = 0;
export function washMark(className = "") {
  washSequence += 1;
  return `<svg class="shorthorn is-wash ${className}" viewBox="0.9 2.2 22.2 22.2" aria-hidden="true" focusable="false">${washShapes(`wash-mark-${washSequence}`)}</svg>`;
}
