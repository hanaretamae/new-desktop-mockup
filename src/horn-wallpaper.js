// The Shorthorn wallpaper. The app icons are cast glass (docs/design/aurora/ICONS.md), and
// this is the mould: the mark of the system has just been poured. As the system
// is a beta, the glass has not cooled yet and still glows where the light
// gathers. The terraces of the mould follow the outline of the mark.
import { SHORTHORN_HEAD } from "./brand.js";
import { MELTS } from "./icons.js";

const WIDTH = 1600;
const HEIGHT = 1000;
const HEAD = SHORTHORN_HEAD; // in a box of 24 by 24
const SIZE = 25;
const PLACE = `translate(800 478) rotate(-9) scale(${SIZE}) translate(-12 -12)`;
export const PRESSED = ["Shorthorn", "Longhorn took too long, so we cut it short."];

const TONES = {
  light: { near: "#f7f9fc", far: "#b9cbe0", edge: "#ffffff", edgeOpacity: 0.95, shade: "#3b5a80", shadeOpacity: 0.2, pit: "#6f8fb0", cast: 0.6, ink: "#2c4a6b", inkOpacity: 0.62, press: "#ffffff" },
  dark: { near: "#1d2b42", far: "#060b15", edge: "#a9c8ff", edgeOpacity: 0.2, shade: "#00030a", shadeOpacity: 0.62, pit: "#01040b", cast: 0.75, ink: "#c4d6f2", inkOpacity: 0.6, press: "#000000" },
};

const stops = (list) => list.map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("");
const between = (from, to, part) => `#${[1, 3, 5].map((at) => Math.round(parseInt(from.slice(at, at + 2), 16) * (1 - part) + parseInt(to.slice(at, at + 2), 16) * part).toString(16).padStart(2, "0")).join("")}`;

// A wide stroke of the outline is the outline further out: one terrace each,
// the lowest first. They grow wider towards the edge of the picture.
const TERRACES = 11;
const reach = (step) => 1.5 * step + 0.24 * step ** 2;

function terraces({ near, far, edge, edgeOpacity }) {
  return Array.from({ length: TERRACES }, (_, index) => {
    const step = TERRACES - index;
    const width = reach(step) * 2;
    const tone = between(near, far, (step / TERRACES) ** 0.9);
    return `<g filter="url(#lift)"><path d="${HEAD}" transform="${PLACE}" fill="${edge}" stroke="${edge}" stroke-width="${width.toFixed(2)}" fill-opacity="${edgeOpacity}" stroke-opacity="${edgeOpacity}"/><path d="${HEAD}" transform="translate(1.1 1.7) ${PLACE}" fill="${tone}" stroke="${tone}" stroke-width="${width.toFixed(2)}"/></g>`;
  }).join("");
}

// `only` draws one of HORN_LAYERS for the animation instead of all.
export function hornScene(tone, only = "", { width = WIDTH, height = HEIGHT } = {}) {
  const look = TONES[tone];
  const [shade, body, bright] = MELTS.tide;
  const [, hot, hottest] = MELTS.ember;
  const outline = (more) => `<path d="${HEAD}" transform="${PLACE}" ${more}/>`;
  const all = `width="${WIDTH}" height="${HEIGHT}"`;
  const parts = {
    ground: () => `<rect ${all} fill="${look.far}"/>${terraces(look)}${pressed(look)}`,
    // The same in the light that falls through the glass and out of its heat
    lit: () => `<rect ${all} fill="${look.far}"/>${terraces(look)}
      <g style="mix-blend-mode:${tone === "dark" ? "screen" : "multiply"}" opacity="${look.cast}"><g filter="url(#soft)">${outline(`fill="${tone === "dark" ? body : bright}" stroke="none" opacity="0.75"`).replace("translate(800 478)", "translate(850 548)")}</g><rect ${all} fill="url(#warm)"/></g>${pressed(look)}`,
    glass: () => `${outline(`fill="${look.pit}" stroke="${look.pit}" stroke-width="0.5" opacity="0.55"`)}<g mask="url(#glass)"><rect ${all} fill="url(#body)"/><rect ${all} fill="url(#light)"/></g>`,
    heat: () => `<rect ${all} fill="url(#heat)"/>`,
    rims: () => `<g mask="url(#glass)"><g filter="url(#near)">${outline(`fill="none" stroke="${shade}" stroke-width="1.5" opacity="0.5"`)}</g>
      ${outline('fill="none" stroke="url(#rim)" stroke-width="1" opacity="0.2"')}
      ${outline('fill="none" stroke="url(#rim)" stroke-width="0.2"')}</g>`,
    // Red: how far in a terrace lies. Green: the mark.
    steps: () => `<rect ${all} fill="#000"/>${Array.from({ length: TERRACES }, (_, index) => {
      const color = `rgb(${Math.round(((index + 1) / (TERRACES + 1)) * 255)} 0 0)`;
      return outline(`fill="${color}" stroke="${color}" stroke-width="${(reach(TERRACES - index) * 2).toFixed(2)}"`);
    }).join("")}${outline('fill="rgb(255 255 0)"')}`,
  };
  const box = `filterUnits="userSpaceOnUse" x="-200" y="-200" width="${WIDTH + 400}" height="${HEIGHT + 400}" color-interpolation-filters="sRGB"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round"><defs>
    <linearGradient id="body" gradientUnits="userSpaceOnUse" x1="560" y1="260" x2="960" y2="760">${stops([[0, shade], [0.45, body], [1, between(body, bright, 0.6)]])}</linearGradient>
    <radialGradient id="light" gradientUnits="userSpaceOnUse" cx="905" cy="655" r="330">${stops([[0, bright, 1], [0.5, bright, 0.42], [1, bright, 0]])}</radialGradient>
    <radialGradient id="heat" gradientUnits="userSpaceOnUse" cx="834" cy="716" r="225">${stops([[0, "#fff3c4", 1], [0.2, hottest, 1], [0.48, hot, 0.95], [0.72, MELTS.berry[1], 0.55], [1, MELTS.dusk[1], 0]])}</radialGradient>
    <linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="560" y1="260" x2="980" y2="780">${stops([[0, "#fff", 0.95], [0.4, "#fff", 0.25], [0.7, "#fff", 0.35], [1, "#fff", 1]])}</linearGradient>
    <radialGradient id="warm" gradientUnits="userSpaceOnUse" cx="840" cy="730" r="330">${stops([[0, hot, 0.75], [0.35, hot, 0.3], [1, hot, 0]])}</radialGradient>
    <filter id="lift" ${box}><feDropShadow dx="7" dy="12" stdDeviation="13" flood-color="${look.shade}" flood-opacity="${look.shadeOpacity}"/></filter>
    <filter id="soft" ${box}><feGaussianBlur stdDeviation="34"/></filter>
    <filter id="near" ${box}><feGaussianBlur stdDeviation="9"/></filter>
    <mask id="glass" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}">${outline('fill="#fff"')}</mask></defs>
    ${only ? parts[only]() : [parts.lit(), parts.glass(), `<g mask="url(#glass)">${parts.heat()}</g>`, parts.rims()].join("")}</svg>`;
}

// Pressed into the mould
const label = () => `<text x="96" y="838" font-size="34" font-weight="700">${PRESSED[0]}</text><text x="97" y="868" font-size="17" font-weight="500">${PRESSED[1]}</text>`;

const pressed = (look) => `<g font-family="Inter, 'Segoe UI', 'Noto Sans', sans-serif" letter-spacing="0.2"><g fill="${look.press}" fill-opacity="0.75" transform="translate(1.2 1.6)">${label()}</g><g fill="${look.ink}" fill-opacity="${look.inkOpacity}">${label()}</g></g>`;

// ---------- Its movement ----------
// The glass is still liquid: its heat turns over slowly. Now and then it wells up,
// and the light of that crosses the mould, one terrace after the other.
export const HORN_LAYERS = ["ground", "lit", "glass", "heat", "rims", "steps"];

export const HORN_FRAGMENT = `
const float PERIOD = 9.0;
const vec2 HEART = vec2(834.0, 716.0);

float welling() {
  float now = mod(time, PERIOD);
  return smoothstep(PERIOD - 2.2, PERIOD, now) + 1.0 - smoothstep(0.0, 3.4, now);
}

void main() {
  vec2 at = scene();
  float well = welling();
  vec2 deep = at + amount * look * 4.0;
  vec2 high = at + amount * look * 9.0;
  vec4 terrace = pick(steps, deep);

  // The light on the mould
  float bright = 1.0 + amount * (0.6 * well - 0.2 + 0.07 * sin(time * 0.9));
  vec3 below = pick(ground, deep).rgb;
  vec3 color = clamp(mix(below, pick(lit, deep).rgb, bright), 0.0, 1.0);
  float away = (1.0 - terrace.r) * ${TERRACES + 1}.0;
  float front = mod(time, PERIOD) * 2.0;
  float ring = exp(-(away - front) * (away - front) * 0.42) * (1.0 - smoothstep(4.0, 13.0, front)) * smoothstep(0.0, 1.0, front);
  color += amount * ring * mix(color * vec3(0.05, -0.05, -0.17), vec3(0.3, 0.13, 0.05), dark);

  color = over(color, pick(glass, high));

  // The heat turns over: it licks up from the muzzle towards the horns, wandering
  // from side to side, further when it wells up.
  float up = max(0.0, HEART.y - high.y);
  vec2 from = high + amount * vec2(
    (10.0 + 0.16 * up) * sin(up / 74.0 - time * 0.8 + 0.8 * sin(up / 41.0 - time * 1.3)),
    20.0 * sin(high.x / 47.0 + time * 0.6 + 1.2 * sin(up / 90.0 - time * 0.5)));
  vec2 stretch = vec2(1.0 + 0.12 * amount * well, 1.0 + amount * step(from.y, HEART.y) * (0.45 + 0.75 * well + 0.12 * sin(time * 0.7)));
  vec4 hot = pick(heat, HEART + (from - HEART) / stretch);
  color = over(color, hot * pick(steps, high).g);

  // Light runs along the rim.
  vec4 rim = pick(rims, high);
  float along = dot(at - vec2(800.0, 478.0), vec2(0.8, 0.6)) - (mod(time * 0.11, 1.0) * 1500.0 - 750.0);
  rim += amount * rim * 1.1 * exp(-along * along / 16000.0) * (1.0 - rim.a);
  color = over(color, min(rim, 1.0));
  finish(color);
}`;
