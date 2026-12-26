// The Stage wallpaper, made for the design Enamel (docs/design/enamel/LOOK.md): a tall curtain of blue
// light that ends at a straight horizon, and a polished floor in which it is seen again. Each fold has
// one sharp side and one that runs out. The head of the ox stands on the floor as a plate of glass, no
// more than a shade of the light, and beside it is the name in white. When it moves the folds sway, and
// their reflections with them.
import { SHORTHORN_HEAD } from "./brand.js";
import { OS_LINES } from "./session.js";

const [WIDTH, HEIGHT, HORIZON] = [1600, 1000, 742];
const TONES = {
  light: { ground: ["#2446c6", "#1b2f9d", "#12207a"], floor: ["#1b3f9f", "#2c4aa6", "#4560b4"], folds: ["#aab8f4", "#7f9be8", "#5f82dc", "#8fb0e6", "#4a6ede"], deep: "#101d74", shine: 1, plate: 0.34, word: 0.95 },
  dark: { ground: ["#101f66", "#0b154a", "#070d32"], floor: ["#0c1c50", "#122253", "#1c2f62"], folds: ["#5a70c8", "#4263ba", "#335aa8", "#5279b8", "#2c4cae"], deep: "#050a2c", shine: 0.72, plate: 0.22, word: 0.78 },
};
// [left end of the soft side, sharp side, lean, which light, how strong, how far down]
const FOLDS = [
  [90, 330, 60, 4, 0.55, 0.95], [230, 300, 44, 1, 0.3, 0.9], [330, 492, 52, 0, 0.95, 1], [470, 590, 16, 0, 0.72, 1.04],
  [640, 588, 6, 2, 0.55, 1], [650, 712, -8, 3, 0.8, 0.98], [700, 742, -10, 3, 0.4, 0.92], [905, 838, -14, 1, 0.42, 0.9],
  [880, 1000, -40, 3, 0.62, 0.86], [1060, 1190, -90, 2, 0.7, 0.8], [1330, 1210, -140, 1, 0.34, 0.74], [1330, 1450, -150, 4, 0.2, 0.7],
];
const at = (value) => Number(value.toFixed(1));

function fold([soft, sharp, lean, tone, strong, long], index) {
  const foot = HORIZON * long;
  const id = `fold-${index}`;
  return { id, tone, strong, long, soft, sharp, shape: `M${soft} -80L${sharp} -80L${at(sharp + lean)} ${at(foot + 60)}L${at(soft + lean)} ${at(foot + 60)}Z` };
}
const folds = FOLDS.map(fold);

// The name, drawn as lines: a picture has no fonts of its own to rely on. [path, width], on a baseline at 0
const ARCH = "M2.2-13C2.2-18 5.5-20.2 9.2-20.2 13.6-20.2 16-17.6 16-12.6V0";
const GLYPHS = {
  S: ["M18.4-28.2C16.4-29.5 14-30 11.4-30 6.5-30 3.4-27.4 3.4-23.4 3.4-19 7-17.6 11-16 15.2-14.3 18.9-12.6 18.9-8.3 18.9-4.1 15.6-1.8 10.8-1.8 7.4-1.8 4.6-2.8 2.4-4.4", 24],
  h: [`M2.2-34V0${ARCH}`, 22],
  o: ["M10.6-20.4C16-20.4 19.4-16.6 19.4-11S16-1.6 10.6-1.6 1.8-5.4 1.8-11 5.2-20.4 10.6-20.4Z", 24.4],
  r: ["M2.2-22.4V0M2.2-12.4C3-17.6 6.4-20.8 11.6-20", 13.4],
  t: ["M5.6-28.6V-7.4C5.6-3.4 7.4-1.8 10.2-1.8 11.5-1.8 12.6-2.1 13.4-2.6M.6-20.4H12.8", 16.6],
  n: [`M2.2-22.4V0${ARCH}`, 18.2],
};
let wide = 0;
const word = [...OS_LINES[1]].map((letter) => {
  const [path, width] = GLYPHS[letter];
  const drawn = `<path transform="translate(${at(wide)})" d="${path}"/>`;
  wide += width;
  return drawn;
}).join("");
// Head and name together are in the middle of the picture, so that a narrow or high screen has both.
const [HEAD_WIDTH, WORD_SCALE, WORD_GAP] = [110, 1.5, 22];
const HEAD_LEFT = (WIDTH - HEAD_WIDTH - WORD_GAP - wide * WORD_SCALE) / 2;

const PARTS = {
  // Behind the light: deeper at the sides and towards the horizon
  back: () => `<rect x="-60" y="-60" width="${WIDTH + 120}" height="${HORIZON + 60}" fill="url(#ground)"/><rect x="-60" y="-60" width="${WIDTH + 120}" height="${HORIZON + 60}" fill="url(#sides)"/>
    <rect x="-60" y="${HORIZON}" width="${WIDTH + 120}" height="400" fill="url(#floor)"/><rect x="-60" y="${HORIZON}" width="${WIDTH + 120}" height="400" fill="url(#sides)" opacity=".7"/>`,
  light: ({ shine }) => `<g clip-path="url(#above)"><g mask="url(#down)" opacity="${shine}"><g filter="url(#haze)">${folds.map(({ id, shape, strong }) => `<path d="${shape}" fill="url(#${id})" opacity="${at(strong * 0.8 + 0.1)}"/>`).join("")}</g><g filter="url(#silk)">${folds.map(({ id, shape, strong }) => `<path d="${shape}" fill="url(#${id})" opacity="${strong}"/>`).join("")}</g></g></g>
    <g clip-path="url(#below)"><g opacity="${at(shine * 0.62)}"><g filter="url(#wet)" transform="translate(0 ${HORIZON * 1.42}) scale(1 -.42)">${folds.map(({ id, shape, strong }) => `<path d="${shape}" fill="url(#${id})" opacity="${strong}"/>`).join("")}</g></g>
    <g filter="url(#haze)" opacity="${at(shine * 0.34)}"><path d="M-60 772 1700 1010V1090L-60 800Z" fill="#9fb4f4"/><path d="M500 760 1700 850V880L500 772Z" fill="#7d8ff0"/></g>
    <rect x="-60" y="${HORIZON}" width="${WIDTH + 120}" height="26" fill="url(#edge)"/></g>`,
  plate: ({ plate, word: strong }) => {
    const head = `<g transform="translate(${at(HEAD_LEFT + HEAD_WIDTH / 2)} ${HORIZON + 6}) scale(5.4) translate(-12 -21.6)"><path d="${SHORTHORN_HEAD}" fill="url(#glass)" stroke="#ffffff" stroke-opacity=".7" stroke-width=".22"/></g>`;
    return `<g opacity="${plate * 2}">${head}</g><g clip-path="url(#below)"><g transform="translate(0 ${2 * (HORIZON + 6)}) scale(1 -1)" opacity="${plate * 0.8}" mask="url(#fade)">${head}</g></g>
    <g transform="translate(${at(HEAD_LEFT + HEAD_WIDTH + WORD_GAP)} ${HORIZON - 30}) scale(${WORD_SCALE})" fill="none" stroke-width="4.1" stroke-linejoin="round"><g stroke="#9fc0ff" opacity="${at(strong * 0.8)}" filter="url(#shine)">${word}</g><g stroke="#ffffff" opacity="${strong}">${word}</g></g>`;
  },
};

const stops = (list) => list.map(([offset, color, opacity = 1]) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("");
const definitions = ({ ground, floor, folds: lights, deep }) => `<linearGradient id="ground" x2="0" y2="1">${stops([[0, ground[0]], [0.55, ground[1]], [1, ground[2]]])}</linearGradient>
  <linearGradient id="floor" x2="0" y2="1">${stops([[0, floor[0]], [0.4, floor[1]], [0.8, floor[2]]])}</linearGradient>
  <linearGradient id="sides">${stops([[0, deep, 0.85], [0.16, deep, 0.2], [0.35, deep, 0], [0.62, deep, 0.1], [0.86, deep, 0.7], [1, deep, 0.95]])}</linearGradient>
  <linearGradient id="edge" x2="0" y2="1">${stops([[0, "#a9bdf6", 0.3], [1, "#a9bdf6", 0]])}</linearGradient>
  <linearGradient id="glass" x2=".5" y2="1">${stops([[0, "#ffffff", 0.75], [0.48, "#dbe6ff", 0.35], [0.5, "#b7c9ff", 0.12], [1, "#ffffff", 0.5]])}</linearGradient>
  ${folds.map(({ id, tone, soft, sharp }) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${soft}" y1="0" x2="${sharp}" y2="0">${stops([[0, lights[tone], 0], [0.5, lights[tone], 0.45], [1, lights[tone], 1]])}</linearGradient>`).join("")}
  <linearGradient id="down-tone" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${HORIZON}">${stops([[0, "#fff"], [0.35, "#fff", 0.95], [0.72, "#fff", 0.6], [1, "#fff", 0.1]])}</linearGradient><mask id="down" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1800" height="1000"><rect x="-100" y="-100" width="1800" height="1000" fill="url(#down-tone)"/></mask>
  <linearGradient id="fade-tone" gradientUnits="userSpaceOnUse" x1="0" y1="${HORIZON + 6}" x2="0" y2="${HORIZON - 90}">${stops([[0, "#fff"], [1, "#fff", 0]])}</linearGradient><mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000"><rect width="1600" height="1000" fill="url(#fade-tone)"/></mask>
  <clipPath id="above"><path d="M-100-100H1700V${HORIZON}H-100z"/></clipPath><clipPath id="below"><path d="M-100 ${HORIZON}H1700V1100H-100z"/></clipPath>
  <filter id="haze" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="26 34"/></filter>
  <filter id="silk" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4 30"/></filter>
  <filter id="shine" x="-20%" y="-60%" width="140%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.4"/></filter>
  <filter id="wet" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="10 34"/></filter>`;

// `only` draws a layer for the movement (wallpaper-motion.js) instead of all.
export function stageScene(tone, only = "", { width = WIDTH, height = HEIGHT } = {}) {
  const look = TONES[tone];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"><defs>${definitions(look)}</defs>${only ? PARTS[only](look) : Object.values(PARTS).map((draw) => draw(look)).join("")}</svg>`;
}

export const STAGE_LAYERS = ["back", "light", "plate"];
// The folds hang: they move more the further down they are, and the floor shows the same from below.
export const STAGE_FRAGMENT = `
void main() {
  vec2 at = scene();
  float under = step(${HORIZON}.0, at.y);
  float hang = mix(at.y / ${HORIZON}.0, 1.0 - (at.y - ${HORIZON}.0) / 420.0, under);
  float late = time - hang * 1.6;
  float sway = 30.0 * sin(at.x * 0.0038 - late * 0.34) + 15.0 * sin(at.x * 0.0083 + late * 0.27 + 1.7) + 6.0 * sin(at.x * 0.017 - late * 0.6);
  sway += under * 5.0 * sin(at.y * 0.11 - time * 1.3);
  vec4 glow = pick(light, at + amount * vec2(sway * (0.25 + 0.75 * hang), 0.0));
  float flare = 0.5 + 0.5 * sin(at.x * 0.0044 - late * 0.45 + 1.3 * sin(at.x * 0.0021 + time * 0.19));
  glow = min(glow * (1.0 + amount * (0.34 * flare - 0.12)), vec4(1.0));
  vec3 color = over(pick(back, at).rgb, glow);
  color = over(color, pick(plate, at));
  // So that no steps are seen in such soft tones
  color += (fract(sin(dot(place * size, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  finish(color);
}`;
