// The Wash wallpaper, made for the design Aquarelle (docs/design/aquarelle/LOOK.md): an aurora that never
// was, in broad daylight. Curtains of blue light, with a trace of the amber and the peach of the logo at
// one fold, dissolve in a white that is too bright. The light itself is in wash-light.js; here are the ox
// of the title bar, which goes at the upper right in the same squares, and the movement: the curtains sway
// and flare up slowly, while the ox stays.

const TONES = {
  light: { squares: ["#a9c6f5", "#86adee", "#8ea8d4", "#5e92e2"], shadow: "#0b2a66", fade: ["#6f9af0", "#d3e0fd", "#f2f6ff"] },
  dark: { squares: ["#7fa9ee", "#5f8cd8", "#5873a6", "#416fc0"], shadow: "#030815", fade: ["#1c3b8c", "#10204c", "#1a3068"] },
};

// The ox in the squares of the bar (aquarelle.css): which of the four tones each has
const OX = ["0.0..3.", "00121.3", ".011.2.", "...1..3"];
const CELL = 36;
const LEFT = 1306;

// The ox alone, or with `sky` on simple tones, which are there until the light is
export function washOx(tone, { width = 1600, height = 1000 } = {}, sky = false) {
  const { squares, shadow, fade } = TONES[tone];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"><defs><filter id="lie" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="3" dy="3" stdDeviation="2.5" flood-color="${shadow}" flood-opacity=".3"/></filter></defs>
${sky ? `<linearGradient id="fade" x2="0" y2="1">${fade.map((color, at) => `<stop offset="${[0, 0.25, 1][at]}" stop-color="${color}"/>`).join("")}</linearGradient><path fill="url(#fade)" d="M0 0h1600v1000H0z"/>` : ""}<g filter="url(#lie)" shape-rendering="crispEdges">${OX.flatMap((line, row) => [...line].map((ink, column) => ink === "." ? "" : `<path fill="${squares[ink]}" d="M${LEFT + column * CELL} ${92 + row * CELL}h${CELL - 7}v${CELL - 7}h${7 - CELL}z"/>`)).join("")}</g></svg>`;
}

// Bands of rows, worked out by as many helpers at once, joined to one canvas
const HELPERS = 3;
let helpers = null;
let asked = 0;
function dotsOf(layer, tone, { width, height }) {
  helpers ||= Array.from({ length: HELPERS }, () => new Worker(new URL("./wash-worker.js", import.meta.url), { type: "module" }));
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  const ctx = canvas.getContext("2d");
  return Promise.all(helpers.map((helper, index) => new Promise((done, fail) => {
    const [top, bottom] = [index, index + 1].map((part) => Math.round((height * part) / HELPERS));
    const id = (asked += 1);
    const heard = ({ data }) => {
      if (data.id !== id) return;
      helper.removeEventListener("message", heard);
      ctx.putImageData(new ImageData(data.dots, width, bottom - top), 0, top);
      done();
    };
    helper.addEventListener("message", heard);
    helper.addEventListener("error", fail, { once: true });
    helper.postMessage({ id, layer, tone, width, height, top, bottom });
  }))).then(() => canvas);
}

// One canvas of each layer is kept, as the same is asked for again when the still picture changes.
const kept = new Map();
export function washDots(layer, tone, size) {
  const name = `${tone} ${size.width} ${size.height}`;
  if (kept.get(layer)?.name !== name) {
    const canvas = dotsOf(layer, tone, size);
    kept.set(layer, { name, canvas });
    canvas.catch(() => kept.delete(layer));
  }
  return kept.get(layer).canvas;
}

export const WASH_LAYERS = ["sky", "veil", "ox"];
// Long waves run down the curtains, the lower the further, and never come round in the same way; one part
// after the other flares up. The sky breathes a little.
export const WASH_FRAGMENT = `
void main() {
  vec2 at = scene();
  float late = time - at.y * 0.0042;
  float down = 0.35 + at.y * 0.0011;
  float sway = 46.0 * sin(at.x * 0.0031 - late * 0.31 + 0.8) + 24.0 * sin(at.x * 0.0067 + late * 0.23 + 2.1) + 9.0 * sin(at.x * 0.013 - late * 0.52);
  float hem = 30.0 * sin(at.x * 0.0043 + time * 0.27) + 16.0 * sin(at.x * 0.0091 - time * 0.36 + 1.3);
  vec4 light = pick(veil, at + amount * vec2(sway * down, hem));
  float slow = sin(at.x * 0.0046 - late * 0.42 + 1.4 * sin(at.x * 0.0019 + time * 0.17));
  float flare = max(0.0, sin(at.x * 0.0027 - late * 0.26 + 2.0));
  light = min(light * (1.0 + amount * (0.16 * slow + 0.2 * flare * flare * flare)), vec4(1.0));
  vec3 color = pick(sky, at + amount * vec2(22.0 * sin(time * 0.13 + at.y * 0.003), 14.0 * sin(time * 0.17 + at.x * 0.0024))).rgb;
  color = over(color, light);
  vec4 above = pick(ox, at);
  float cell = floor((at.x - ${LEFT}.0) / ${CELL}.0);
  float within = step(0.0, cell) * step(cell, 6.0) * step(at.y, 240.0);
  above *= 1.0 - within * amount * 0.32 * (0.5 + 0.5 * sin(time * 0.9 - cell * 0.8));
  color = over(color, above);
  // So that no steps are seen in such soft tones
  color += (fract(sin(dot(place * size, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  finish(color);
}`;
