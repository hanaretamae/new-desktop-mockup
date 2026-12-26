// Shapes that can become one another: every outline has the same number of points, each at the same
// angle from the middle, so any two of them can be blended. The design Pebble (docs/design/pebble/LOOK.md)
// draws its app icons, its wallpaper and its sign of waiting with them. No DOM.
const TAU = Math.PI * 2;
export const POINTS = 120;

// How far out an outline is at an angle (0: to the right, then clockwise), the farthest point at about 1
const waves = (count, deep, turn = -Math.PI / 2) => (angle) => 1 - deep + deep * Math.cos(count * (angle - turn));
// As many round lobes: circles with the radius `round` in a ring, with the notches between them filled a little
const lobes = (count, round, turn = -Math.PI / 2) => (angle) => {
  const middle = 1 - round;
  const far = (away) => middle * Math.cos(away) + Math.sqrt(Math.max(0, round * round - (middle * Math.sin(away)) ** 2));
  const away = Math.abs(((((angle - turn) * count) / TAU + 0.5) % 1 + 1) % 1 - 0.5) * (TAU / count);
  return (far(away) ** 22 + far(TAU / count - away) ** 22) ** (1 / 22);
};
// Straight sides with round corners: the rounder the smaller `sharp` is
const polygon = (sides, sharp, turn = -Math.PI / 2) => (angle) => Array.from({ length: sides }, (_, side) => Math.max(0, Math.cos(angle - turn - ((side + 0.5) * TAU) / sides)) ** sharp).reduce((sum, value) => sum + value) ** (-1 / sharp);
const oval = (wide, high, turn) => (angle) => (wide * high) / Math.hypot(high * Math.cos(angle - turn), wide * Math.sin(angle - turn));
// Two half circles and the straight lines between them, `long` from the middle to the end
const pill = (round, long, turn) => (angle) => {
  const [x, y] = [Math.abs(Math.cos(angle - turn)), Math.abs(Math.sin(angle - turn))];
  const side = round / Math.max(y, 1e-6);
  const straight = long - round;
  return side * x <= straight ? side : straight * x + Math.sqrt(round * round - (straight * y) ** 2);
};
const arch = (angle) => (Math.sin(angle) <= 0 ? 1 : (Math.abs(Math.cos(angle)) ** 9 + Math.sin(angle) ** 9) ** (-1 / 9));

const FORMS = {
  circle: () => 1,
  square: polygon(4, 7, -Math.PI / 4),
  pentagon: polygon(5, 9),
  gem: polygon(6, 10),
  oval: oval(1, 0.66, -Math.PI / 4),
  pill: pill(0.6, 1, -Math.PI / 4),
  arch,
  cookie4: lobes(4, 0.58, -Math.PI / 4),
  cookie6: lobes(6, 0.46),
  cookie7: lobes(7, 0.4),
  cookie9: lobes(9, 0.36),
  cookie12: lobes(12, 0.27),
  clover: lobes(4, 0.47, -Math.PI / 4),
  flower: lobes(8, 0.31),
  sunny: waves(8, 0.055),
  burst: waves(10, 0.085),
};
export const SHAPES = Object.keys(FORMS);

// Points of an outline that fits a circle with the radius 1 around 0, 0
const kept = new Map();
export function outline(name) {
  if (!kept.has(name)) {
    const far = Array.from({ length: POINTS }, (_, index) => FORMS[name]((index * TAU) / POINTS));
    const most = Math.max(...far);
    kept.set(name, far.map((value, index) => [Math.cos((index * TAU) / POINTS) * (value / most), Math.sin((index * TAU) / POINTS) * (value / most)]));
  }
  return kept.get(name);
}

const short = (value) => String(Number(value.toFixed(2)));
// As a path with round curves through all points, turned by `turn` degrees
export function shapePath(name, x, y, size, turn = 0) {
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180) * size, Math.sin((turn * Math.PI) / 180) * size];
  const points = outline(name).map(([a, b]) => [x + a * cos - b * sin, y + a * sin + b * cos]);
  const at = (index) => points[(index + POINTS) % POINTS];
  const curves = points.map((point, index) => {
    const [before, next, after] = [at(index - 1), at(index + 1), at(index + 2)];
    return `C${[point[0] + (next[0] - before[0]) / 6, point[1] + (next[1] - before[1]) / 6, next[0] - (after[0] - point[0]) / 6, next[1] - (after[1] - point[1]) / 6, ...next].map(short).join(" ")}`;
  });
  return `M${points[0].map(short).join(" ")}${curves.join("")}Z`;
}

// For clip-path in a stylesheet, which blends two of them
export const shapePolygon = (name) => `polygon(${outline(name).map((point) => point.map((value) => `${Number((50 + value * 50).toFixed(1))}%`).join(" ")).join(", ")})`;

// What waits goes through these, one after the other
export const WAITING_SHAPES = ["burst", "cookie9", "pentagon", "pill", "sunny", "cookie4", "oval"];
// The steps of @keyframes: each shape swings into the next, and it turns on meanwhile.
export const waitingSteps = () => [...WAITING_SHAPES, WAITING_SHAPES[0]].map((name, index, all) => {
  const step = all.length - 1;
  return `  ${Number(((index * 100) / step).toFixed(2))}% { clip-path: ${shapePolygon(name)}; rotate: ${Number(((index * 720) / step).toFixed(1))}deg; }`;
}).join("\n");
