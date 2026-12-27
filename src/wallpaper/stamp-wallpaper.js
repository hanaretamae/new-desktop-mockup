// The Stamps wallpaper (its id is "weave", after the one it took the place of), made for the
// design Bevel (docs/design/bevel/LOOK.md): one flat colour, and pressed into it again and again
// the head of the ox, in tones of the same colour. So the desktops of the nineties did it, when a
// picture had to be a small tile (docs/design/REFERENCES.md, Backgrounds). It is drawn for the
// size of the screen, so that a dot is a whole pixel. When it moves, the stamps are pushed in one
// after the other, by steps, as buttons are.
import { headOutline } from "../design/classic-logo.js";

const [WIDE, HIGH] = [128, 144]; // from one stamp to the next; every other column is half a step lower
const HEAD = 74; // the width of a head
const LEAN = 0.14; // how far it is turned, to one side and in the next column to the other
const DEEP = 3; // dots of a slope, each paler than the one before

// `lit` and `dim` from the edge of a slope outwards
const TONES = {
  light: { ground: "#6592a0", lit: ["#a3c4cd", "#86adb9", "#739eab"], dim: ["#3d6573", "#4d7785", "#5a8694"] },
  dark: { ground: "#1d3640", lit: ["#41616d", "#304d58", "#25414c"], dim: ["#0c1a20", "#13262e", "#182e37"] },
};

const inside = (polygon, x, y) => polygon.reduce((is, [ax, ay], index) => {
  const [bx, by] = polygon.at(index - 1);
  return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !is : is;
}, false);
const round = (x, y, wide, high) => Array.from({ length: 16 }, (_, index) => [x + Math.cos((index * Math.PI) / 8) * wide, y + Math.sin((index * Math.PI) / 8) * high]);

// The slopes of a stamp as paths of whole dots: [is it lit, how far out, path]
function stamp(turn) {
  const scale = HEAD / 21.2;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const set = (points) => points.map(([x, y]) => [(x - 12) * scale, (y - 12.7) * scale]).map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
  const head = set(headOutline());
  const holes = [round(9.5, 12.3, 0.62, 0.95), round(14.5, 12.3, 0.62, 0.95), round(10.7, 19.3, 0.5, 0.65), round(13.3, 19.3, 0.5, 0.65)].map(set);
  const reach = Math.ceil(HEAD * 0.66);
  const solid = (x, y) => inside(head, x + 0.5, y + 0.5) && !holes.some((hole) => inside(hole, x + 0.5, y + 0.5));
  const size = 2 * reach + 1;
  const mask = Array.from({ length: size * size }, (_, index) => solid((index % size) - reach, Math.floor(index / size) - reach));
  const at = (x, y) => Math.abs(x) <= reach && Math.abs(y) <= reach && mask[(y + reach) * size + x + reach];
  const slopes = [];
  for (const lit of [true, false]) {
    for (let far = 0; far < DEEP; far += 1) {
      let path = "";
      for (let y = -reach; y <= reach; y += 1) {
        let from = null;
        for (let x = -reach; x <= reach + 1; x += 1) {
          // The light comes from the upper left: there the slope inside the edge is lit, and the one
          // at the other end lies in the shade.
          const way = lit ? -1 : 1;
          const here = at(x, y) && !at(x + way * (far + 1), y + way * (far + 1)) && (far === 0 || at(x + way * far, y + way * far));
          if (here && from === null) from = x;
          if (!here && from !== null) {
            path += `M${from} ${y}h${x - from}v1h${from - x}z`;
            from = null;
          }
        }
      }
      slopes.push([lit, far, path]);
    }
  }
  return slopes;
}
let stamps = null;

// `only` "form" gives the layer for the movement instead of the picture: the turn of a stamp in red
// and in green which of the six tones a dot has.
export const STAMP_TURNS = 16;
export const stampTurn = (column, row) => (((column + 2 * row + (Math.abs(column) % 2)) % STAMP_TURNS) + STAMP_TURNS) % STAMP_TURNS;
export function stampScene(tone, only = "", { width = 1600, height = 1000 } = {}) {
  stamps ??= [stamp(-LEAN), stamp(LEAN)];
  const { ground, lit, dim } = TONES[tone];
  const [across, down] = [Math.ceil(width / 2 / WIDE) + 1, Math.ceil(height / 2 / HIGH) + 1];
  const [middleX, middleY] = [Math.floor(width / 2), Math.floor(height / 2)];
  const parts = [];
  for (let column = -across; column <= across; column += 1) {
    const odd = Math.abs(column) % 2;
    for (let row = -down; row <= down; row += 1) {
      const place = `x="${middleX + column * WIDE}" y="${middleY + row * HIGH + (odd * HIGH) / 2}"`;
      if (!only) parts.push(`<use href="#stamp-${odd}" ${place}/>`);
      else stamps[odd].forEach(([isLit, far], index) => parts.push(`<use href="#slope-${odd}-${index}" ${place} fill="rgb(${stampTurn(column, row) * 16 + 8} ${(isLit ? 40 : 160) + far * 30} 0)"/>`));
    }
  }
  const shapes = stamps.map((slopes, odd) => only
    ? slopes.map(([, , path], index) => `<path id="slope-${odd}-${index}" d="${path}"/>`).join("")
    : `<g id="stamp-${odd}">${slopes.map(([isLit, far, path]) => `<path fill="${(isLit ? lit : dim)[far]}" d="${path}"/>`).join("")}</g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" shape-rendering="crispEdges"><defs>${shapes}</defs><path fill="${only ? "#000" : ground}" d="M0 0h${width}v${height}H0z"/>${parts.join("")}</svg>`;
}

export const STAMP_LAYERS = ["form"];
const vector = (color) => `vec3(${[1, 3, 5].map((at) => (parseInt(color.slice(at, at + 2), 16) / 255).toFixed(4)).join(", ")})`;
const palette = (tones) => tones.map((color, index) => (index < DEEP - 1 ? `if (far < ${index}.5) return ${vector(color)}; ` : `return ${vector(color)};`)).join("");
// Pushed in, a stamp is the same with the light on the other side. Two of the sixteen are at a time.
export const STAMP_FRAGMENT = `
vec3 lightDim(float far) { ${palette(TONES.light.dim)} }
vec3 lightLit(float far) { ${palette(TONES.light.lit)} }
vec3 darkDim(float far) { ${palette(TONES.dark.dim)} }
vec3 darkLit(float far) { ${palette(TONES.dark.lit)} }
void main() {
  vec3 color = texture2D(still, place).rgb;
  vec4 mark = texture2D(form, place);
  float turn = mod(floor(time * 4.0) - floor(mark.r * 255.0 / 16.0), ${STAMP_TURNS}.0);
  if (amount > 0.0 && mark.g > 0.1 && turn < 2.0) {
    float level = mark.g * 255.0;
    bool isLit = level < 130.0;
    float far = floor((level - (isLit ? 40.0 : 160.0)) / 30.0 + 0.5);
    if (isLit) color = dark > 0.5 ? darkDim(far) : lightDim(far);
    else color = dark > 0.5 ? darkLit(far) : lightLit(far);
  }
  gl_FragColor = vec4(color, 1.0);
}`;
