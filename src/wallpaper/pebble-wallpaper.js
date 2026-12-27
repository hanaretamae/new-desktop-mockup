// The Pebbles wallpaper, made for the design Pebble (docs/design/pebble/LOOK.md): a few very large flat
// shapes of src/design/shapes.js that lie over one another, cut off by the edges of the screen. No shadow and
// no gradient; a line of the ground runs around each, as around stickers. When it moves they turn, each
// at its own pace.
import { outline, shapePath } from "../design/shapes.js";

const [WIDTH, HEIGHT] = [1600, 1000];
const TONES = {
  light: { ground: "#ffe4e9", inks: ["#ffb7c8", "#ffd9a0", "#b23a74", "#ff9a7c", "#9fd9bd", "#5c1f49", "#ffc94d"] },
  dark: { ground: "#24101c", inks: ["#4a2038", "#5d3c1a", "#d45f96", "#8f3d2b", "#24604a", "#f0b3cf", "#b98518"] },
};
// [shape, x, y, size, turn, which ink, how fast it turns in degrees a second]; what lies behind first
const LIE = [
  ["cookie12", 1350, 160, 400, 0, 2, 1.2],
  ["clover", 250, 860, 420, 12, 1, -1.5],
  ["cookie9", 1330, 830, 330, 0, 0, 2],
  ["pill", 700, 1010, 300, 8, 3, -1.8],
  ["cookie4", 1010, 640, 150, 14, 4, 3],
  ["arch", 118, 300, 190, -14, 3, 0],
  ["flower", 1010, 640, 62, 0, 6, -5],
  ["sunny", 1486, 470, 118, 0, 6, 3.4],
  ["cookie7", 470, 640, 86, 0, 5, -4],
];
const LINE = 14;

// How far out each outline is, from `LEAST` (black) to 1 (white), once around from the left to the right:
// all the movement needs. One row for each shape.
const LEAST = 0.55;
export const PEBBLE_LAYERS = ["reach"];
function reach() {
  const rows = LIE.map(([name], row) => {
    const far = outline(name).map(([x, y]) => (Math.hypot(x, y) - LEAST) / (1 - LEAST));
    const stops = [...far, far[0]].map((value, index) => `<stop offset="${(index / far.length).toFixed(4)}" stop-color="rgb(${Array(3).fill((value * 100).toFixed(2) + "%").join(" ")})"/>`).join("");
    return `<linearGradient id="row-${row}">${stops}</linearGradient><path fill="url(#row-${row})" d="M0 ${row}h${LIE.length}v1H0z"/>`;
  });
  return `viewBox="0 0 ${LIE.length} ${LIE.length}" preserveAspectRatio="none">${rows.join("")}`;
}

// `only` "reach" gives the layer for the movement instead of the picture.
export function pebbleScene(tone, only = "", { width = WIDTH, height = HEIGHT } = {}) {
  const { ground, inks } = TONES[tone];
  const shapes = LIE.map(([name, x, y, size, turn, ink]) => `<path d="${shapePath(name, x, y, size, turn)}" fill="${inks[ink]}" stroke="${ground}" stroke-width="${LINE}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ${only ? reach() : `viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice"><path fill="${ground}" d="M0 0h${WIDTH}v${HEIGHT}H0z"/>${shapes.join("")}`}</svg>`;
}

const color = (value) => `vec3(${[1, 3, 5].map((from) => (parseInt(value.slice(from, from + 2), 16) / 255).toFixed(4)).join(", ")})`;
const number = (value) => value.toFixed(4);
export const PEBBLE_FRAGMENT = `
const float ROWS = ${LIE.length}.0;
// Where the outline of a shape is in this direction, as a share of its size
float reachOf(float row, float angle) { return ${LEAST} + ${number(1 - LEAST)} * texture2D(reach, vec2(fract(angle / 6.2831853), (row + 0.5) / ROWS)).r; }
vec3 lay(vec3 below, vec2 at, float row, vec3 where, float turn, vec3 ink, vec3 ground) {
  vec2 from = at - where.xy;
  float away = length(from);
  if (away > where.z + 20.0) return below;
  float edge = reachOf(row, atan(from.y, from.x) - turn) * where.z - away;
  float fine = 0.75 / unit();
  below = mix(below, ground, smoothstep(-fine, fine, edge + ${LINE / 2}.0));
  return mix(below, ink, smoothstep(-fine, fine, edge - ${LINE / 2}.0));
}
void main() {
  vec2 at = scene();
  vec3 ground = mix(${color(TONES.light.ground)}, ${color(TONES.dark.ground)}, dark);
  vec3 color = ground;
${LIE.map(([, x, y, size, turn, ink, pace], row) => `  color = lay(color, at + amount * look * ${number(2 + row)}, ${row}.0, vec3(${number(x)}, ${number(y)}, ${number(size)}), ${number((turn * Math.PI) / 180)} + amount * ${pace ? `time * ${number((pace * Math.PI) / 180)}` : "0.06 * sin(time * 0.5)"}, mix(${color(TONES.light.inks[ink])}, ${color(TONES.dark.inks[ink])}, dark), ground);`).join("\n")}
  finish(color);
}`;
