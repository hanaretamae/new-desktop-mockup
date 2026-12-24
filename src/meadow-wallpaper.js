// The Meadow wallpaper, in the language of the app icons (docs/design/aurora/ICONS.md).
// Sky, sun and hills are solid; one tuft of grass is cast in glass. Its job is to
// show the wind, and the light gathers low in its blades.
import { MELTS } from "./icons.js";

export const WIDTH = 1600;
export const HEIGHT = 1000;
// Where the tuft stands, and how high it is. Its movement needs both.
// The sun, or the moon at night, stands behind it.
export const SUN = { x: 790, y: 372, size: 138 };
export const ROOT = { x: 890, y: 905, height: 780 };

const TONES = {
  light: { sky: ["#a9d9f5", "#d9f0f6", "#fdf6df"], disc: ["#fff3b8", "#ffd45e"], halo: "#fff0b0", far: ["#d5ecdf", "#bfe2d0"], mid: ["#b5dfbf", "#8fcfa8"], near: ["#7ccb97", "#2f9468"], blade: 0.1, flower: ["#ffffff", MELTS.honey[2]], shade: "#0b4a3a", shadeOpacity: 0.24, body: 0.64 },
  dark: { sky: ["#070d22", "#12264a", "#2a4d6e"], disc: ["#ffffff", "#cfdcf2"], halo: "#9cc4f5", far: ["#1d3f5a", "#173650"], mid: ["#15424c", "#0f343f"], near: ["#0f3f3c", "#041a1b"], blade: 0.12, flower: ["#b9cbe6", "#7f97c4"], shade: "#00060c", shadeOpacity: 0.5, body: 0.7 },
};

// The same meadow every time
function chance(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const stops = (list) => list.map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("");
const between = (from, to, part) => `#${[1, 3, 5].map((at) => Math.round(parseInt(from.slice(at, at + 2), 16) * (1 - part) + parseInt(to.slice(at, at + 2), 16) * part).toString(16).padStart(2, "0")).join("")}`;
const at = (value) => value.toFixed(1);

const ridges = {
  far: (x) => 610 - 62 * Math.sin(x / 330 + 0.7) - 16 * Math.sin(x / 122 + 2),
  mid: (x) => 706 + 54 * Math.sin(x / 390 + 0.5) + 10 * Math.sin(x / 140),
  near: (x) => 812 - 38 * Math.sin(x / 420 - 1.1) - 9 * Math.sin(x / 150 + 1),
};

const ground = (ridge, down = 0) => `M-60 ${HEIGHT + 80}${Array.from({ length: 87 }, (_, index) => `L${index * 20 - 60} ${at(ridge(index * 20 - 60) + down)}`).join("")}V${HEIGHT + 80}Z`;

// A row of blades that stand on a line, all as one shape
function row(ridge, down, height, gap, seed) {
  const next = chance(seed);
  const blades = [];
  for (let x = -40; x < WIDTH + 40; x += gap * (0.6 + 0.8 * next())) {
    const tall = height * (0.45 + 0.75 * next() * next() + 0.2 * Math.sin(x / 90 + seed));
    const lean = tall * (0.1 + 0.55 * next()) * (next() < 0.22 ? -0.6 : 1);
    const half = Math.min(gap * 0.55, 1.2 + height * 0.05);
    const y = ridge(x) + down + 4;
    blades.push(`M${at(x - half)} ${at(y)}Q${at(x - half * 0.4)} ${at(y - tall * 0.62)} ${at(x + lean)} ${at(y - tall)}Q${at(x + half + lean * 0.12)} ${at(y - tall * 0.5)} ${at(x + half)} ${at(y)}Z`);
  }
  return blades;
}

const ROWS = 5;
const nearRows = () => Array.from({ length: ROWS }, (_, index) => ({ shape: ground(ridges.near, index * 40), blades: row(ridges.near, index * 40, 58 + index * 13, 10 + index * 2, 20 + index) }));

// ---------- The tuft ----------

// Root, the point it bends towards, tip, and half its width; the hindmost first
const BLADES = [
  [[842, 915], [742, 600], [676, 470], 12],
  [[934, 915], [1040, 590], [1392, 706], 15],
  [[856, 915], [768, 470], [872, 128], 16],
  [[922, 915], [968, 430], [1486, 492], 18],
  [[884, 915], [846, 560], [958, 372], 13],
  [[868, 915], [826, 330], [1124, 158], 19],
  [[908, 915], [930, 540], [1206, 424], 16],
  [[892, 915], [886, 310], [1348, 262], 21],
];

function bladeShape([root, turn, tip, half], inside = 0) {
  const sides = [[], []];
  const count = 36;
  for (let index = 0; index <= count; index += 1) {
    const part = index / count;
    const rest = 1 - part;
    const point = [0, 1].map((axis) => rest * rest * root[axis] + 2 * rest * part * turn[axis] + part * part * tip[axis]);
    const way = [0, 1].map((axis) => 2 * rest * (turn[axis] - root[axis]) + 2 * part * (tip[axis] - turn[axis]));
    const long = Math.hypot(...way);
    // Slim at the root, widest below the middle, then running to a point
    const wide = Math.max(0, half * (0.5 + 0.95 * Math.sin(Math.PI * Math.min(1, part * 0.9 + 0.12))) * Math.sqrt(1 - part ** 2.4) - inside);
    sides[0].push([point[0] - way[1] / long * wide, point[1] + way[0] / long * wide]);
    sides[1].unshift([point[0] + way[1] / long * wide, point[1] - way[0] / long * wide]);
  }
  return `M${[...sides[0], ...sides[1]].map((point) => point.map(at).join(" ")).join("L")}Z`;
}

const shapes = BLADES.map((blade) => bladeShape(blade));
const tuftShape = (more) => `<path d="${shapes.join("")}" ${more}/>`;

function tuft(look) {
  const [shade, , bright] = MELTS.fern;
  return shapes.map((shape, index) => `<g>
      <path d="${shape}" fill="url(#body)" fill-opacity="${look.body}"/>
      <path d="${shape}" fill="url(#gather)"/>
      <path d="${bladeShape(BLADES[index], 4)}" fill="none" stroke="${bright}" stroke-width="3.6" stroke-opacity="0.16"/>
      <path d="${shape}" fill="none" stroke="${shade}" stroke-width="1.8" stroke-opacity="0.5"/>
      <path d="${bladeShape(BLADES[index], 1.5)}" fill="none" stroke="url(#rim)" stroke-width="1.5"/></g>`).join("");
}

// ---------- The picture ----------

const shadow = (color, opacity) => `<g filter="url(#shade)"><g transform="translate(14 20)">${tuftShape(`fill="${color}" fill-opacity="${opacity}"`)}</g></g>`;

// The parts lie over each other in this order. What is seen through the glass is
// `behind`: all that lies further back, blurred.
const PARTS = {
  sky: () => `<rect x="-60" y="-60" width="${WIDTH + 120}" height="${HEIGHT + 120}" fill="url(#sky)"/><circle cx="${SUN.x}" cy="${SUN.y}" r="620" fill="url(#halo)"/><circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.size}" fill="url(#disc)"/>`,
  far: () => `<path d="${ground(ridges.far)}" fill="url(#far)"/>`,
  mid: (look) => `<path d="${ground(ridges.mid)}" fill="url(#mid)"/><path d="${row(ridges.mid, 0, 17, 5, 5).join("")}" fill="${look.mid[0]}"/>${[34, 74].map((down, index) => `<path d="${row(ridges.mid, down, 19, 6, 50 + index).join("")}" fill="${between(...look.mid, 0.3 + 0.3 * index)}" opacity="0.8"/>`).join("")}`,
  near(look) {
    const next = chance(77);
    const flowers = Array.from({ length: 34 }, () => {
      const x = next() * WIDTH;
      const y = ridges.near(x) - 20 + next() * 150;
      const size = 3.4 + next() * 3.4;
      return `<circle cx="${at(x)}" cy="${at(y)}" r="${at(size)}" fill="${look.flower[next() < 0.3 ? 1 : 0]}"/>`;
    });
    return nearRows().map(({ shape, blades }, index) => {
      const color = between(...look.near, index / (ROWS - 1));
      const own = flowers.filter((_, flower) => flower % ROWS === index).join("");
      return `<g><path d="${shape}${blades.join("")}" fill="${color}"/>${index < ROWS - 1 ? own : ""}</g>`;
    }).join("");
  },
  // It falls on the hills, not on the sky.
  shade: (look) => `<g clip-path="url(#hills)">${shadow(look.shade, look.shadeOpacity)}</g>`,
  tuft,
};

function definitions(look) {
  const [shade, body, bright] = MELTS.fern;
  const across = 'gradientUnits="userSpaceOnUse"';
  return `<linearGradient id="sky" x2="0" y2="1">${stops([[0, look.sky[0]], [0.4, look.sky[1]], [0.68, look.sky[2]]])}</linearGradient>
    <linearGradient id="disc" x2="0.6" y2="1">${stops([[0, look.disc[0]], [1, look.disc[1]]])}</linearGradient>
    <radialGradient id="halo">${stops([[0, look.halo, 0.8], [0.24, look.halo, 0.5], [0.45, look.halo, 0.2], [0.7, look.halo, 0.06], [1, look.halo, 0]])}</radialGradient>
    ${["far", "mid"].map((name) => `<linearGradient id="${name}" ${across} x1="300" y1="560" x2="900" y2="900">${stops([[0, look[name][0]], [1, look[name][1]]])}</linearGradient>`).join("")}
    <linearGradient id="body" ${across} x1="760" y1="150" x2="1000" y2="900">${stops([[0, between(shade, body, 0.45)], [0.45, body], [1, between(body, bright, 0.3)]])}</linearGradient>
    <radialGradient id="gather" ${across} cx="944" cy="780" r="400">${stops([[0, "#f6ffd0", 0.95], [0.22, bright, 0.9], [0.6, bright, 0.35], [1, bright, 0]])}</radialGradient>
    <linearGradient id="rim" ${across} x1="640" y1="180" x2="1100" y2="900">${stops([[0, "#fff", 0.95], [0.45, "#fff", 0.35], [0.75, "#fff", 0.45], [1, "#fff", 1]])}</linearGradient>
    <filter id="blur" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="shade" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="13"/></filter>
    <clipPath id="hills"><path d="${ground(ridges.far)}${ground(ridges.mid)}"/></clipPath>
    <linearGradient id="free" x2="0" y2="1">${stops([[0, "#00f"], [1, "#000"]])}</linearGradient>
    <filter id="near" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/></filter>
    <mask id="glass" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}">${tuftShape('fill="#fff"')}</mask>`;
}

// `only` draws a layer for the animation (wallpaper-motion.js) instead of all.
export function meadowScene(tone, only = "", { width = WIDTH, height = HEIGHT } = {}) {
  const look = TONES[tone];
  const draw = (...names) => names.map((name) => PARTS[name](look)).join("");
  const behind = () => `<g filter="url(#blur)">${draw("sky", "far", "mid")}</g>`;
  const whole = () => `${draw("sky", "far", "mid", "shade")}<g mask="url(#glass)">${behind()}</g>${draw("tuft", "near")}`;
  const layers = {
    behind,
    back: () => draw("sky", "far"),
    // Red: the shadow of the tuft. Green: the tuft. Blue: how free the grass is to
    // move, from the root of a blade to its tip.
    form: () => `<rect width="${WIDTH}" height="${HEIGHT}" fill="#000"/><g clip-path="url(#hills)">${shadow("#f00", 1)}</g><g style="mix-blend-mode:screen">${tuftShape('fill="#0f0"')}</g><g filter="url(#near)" style="mix-blend-mode:screen">${nearRows().map(({ shape, blades }) => `<path d="${shape}" fill="#000"/>${blades.map((blade) => `<path d="${blade}" fill="url(#free)"/>`).join("")}`).join("")}</g>`,
  };
  const content = only ? (layers[only] || (() => draw(only)))() : whole();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round"><defs>${definitions(look)}</defs>${content}</svg>`;
}

// ---------- Its movement ----------
// Gusts cross the meadow from the left. The grass bows and shines where one passes,
// the glass bends as a whole from its root. By day seeds drift by, at night
// fireflies glow above the grass.
export const MEADOW_LAYERS = ["back", "mid", "near", "behind", "tuft", "form"];

export const MEADOW_FRAGMENT = `
const vec2 ROOT = vec2(${ROOT.x}.0, ${ROOT.y}.0);

// From 0, calm, to 1, the middle of a gust
float gust(vec2 at) {
  float way = at.x / 250.0 - time * 1.05 + 1.3 * sin(at.x / 610.0 + at.y / 150.0 - time * 0.33);
  float wave = 0.5 + 0.5 * sin(way);
  float strength = 0.62 + 0.38 * sin(time * 0.19 + at.x / 1300.0);
  return wave * wave * strength;
}

// Where a point of the tuft comes from. What is further from the root bends more
// and later.
vec2 tuftFrom(vec2 at) {
  vec2 arm = at - ROOT;
  float reach = length(arm) / ${ROOT.height}.0;
  float wind = gust(ROOT + vec2(arm.x * 0.35 - reach * 130.0, -300.0));
  float quiver = sin(time * 2.7 - reach * 5.0 + arm.x / 170.0) * (0.25 + wind);
  float angle = -amount * reach * (0.15 * wind - 0.035 + 0.011 * quiver + 0.02 * sin(time * 0.8 + arm.x / 260.0));
  return ROOT + mat2(cos(angle), sin(angle), -sin(angle), cos(angle)) * arm;
}

float chance(float seed) { return fract(sin(seed * 91.7) * 4375.85); }

void main() {
  vec2 at = scene();
  float wind = gust(at);
  vec3 color = pick(back, at + amount * look * 2.0).rgb;

  vec4 hill = pick(mid, at + amount * (look * 4.0 + vec2(-2.4 * wind * sin(at.x / 7.0 + at.y / 5.0), 0.0)));
  hill.rgb += amount * hill.a * wind * mix(vec3(0.08, 0.075, 0.03), vec3(0.02, 0.045, 0.05), dark);
  color = over(color, hill);

  vec2 here = at + amount * look * 7.0;
  vec2 from = mix(here, tuftFrom(here), step(0.001, amount));
  float shadow = pick(form, mix(here, from, 0.8)).r * mix(${TONES.light.shadeOpacity}, ${TONES.dark.shadeOpacity}, dark);
  color = mix(color, mix(vec3(0.043, 0.29, 0.227), vec3(0.0, 0.024, 0.047), dark), shadow);

  vec4 glass = pick(tuft, from);
  float inside = pick(form, from).g;
  color = mix(color, pick(behind, at + amount * vec2(12.0, 0.0) * gust(from)).rgb, inside);
  // The bent blades gather more light, and it runs up in them.
  float reach = distance(from, ROOT) / ${ROOT.height}.0;
  float run = reach - mod(time * 0.17, 1.9) + 0.25;
  glass.rgb += amount * glass.rgb * (0.2 * gust(from) * (1.1 - reach) + 0.38 * exp(-run * run * 60.0));
  color = over(color, vec4(min(glass.rgb, vec3(glass.a)), glass.a));

  // The grass in front: the tips go far, the roots stay.
  vec2 field = at + amount * look * 11.0;
  float free = pick(form, field).b;
  float bow = free * (22.0 * wind - 4.0 + 2.0 * sin(time * 3.1 + at.x / 31.0));
  vec4 grass = pick(near, field - amount * vec2(bow, -0.16 * abs(bow)));
  grass.rgb += amount * grass.a * wind * (0.35 + free) * mix(vec3(0.1, 0.1, 0.03), vec3(0.015, 0.055, 0.05), dark);
  color = over(color, grass);

  for (int index = 0; index < 14; index += 1) {
    float own = float(index) + 1.0;
    float a = chance(own);
    float b = chance(own + 40.0);
    // By day with the wind, at night each its own way
    vec2 seed = vec2(mod(a * 1800.0 + time * (20.0 + 26.0 * b), 1800.0) - 100.0, 260.0 + 480.0 * b + 26.0 * sin(time * 0.5 + own) + 60.0 * sin(time * 0.13 + own * 2.0));
    vec2 fly = vec2(120.0 + 1360.0 * a + 70.0 * sin(time * 0.31 + own * 1.7) + 26.0 * sin(time * 0.83 + own), 690.0 + 210.0 * b + 30.0 * sin(time * 0.47 + own * 2.3));
    float far = distance(at, mix(seed, fly, dark));
    float dot = 1.0 - smoothstep(2.0 + 1.6 * a, 3.4 + 1.8 * a, far);
    float glow = pow(max(0.0, sin(time * (0.5 + 0.3 * b) + own * 2.1)), 2.0);
    color = mix(color, vec3(1.0), amount * (1.0 - dark) * 0.85 * dot);
    color += amount * dark * glow * (vec3(1.0, 0.95, 0.55) * dot + vec3(0.62, 0.72, 0.2) * 0.55 * exp(-far * far / 420.0));
  }
  finish(min(color, 1.0));
}`;
