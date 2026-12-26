// The screens outside the desktop as systems had them between the nineties and today, for the sets
// with a `form` (screen-sets.js, docs/design/aquarelle/): "bands", the start and the end as a name on
// black with four strokes of colour that light up in turn, and "page", signing in and the lock
// screen on a sheet of paper with a coloured strip at its edge. In the form "plates" (docs/design/bevel/)
// the same things are grey plates on a ground that gets dark in steps. "run" (docs/design/enamel/) is a start with lit blocks that run through
// a groove, and "shapes" (docs/design/pebble/) one with the logo on a shape that becomes the next.
// No DOM; session-view.js draws it.
import { glassMark, osName, roundMark } from "./brand.js";
import { washMark } from "./classic-logo.js";
import { OS_BUILD, OS_LINES } from "./session.js";
import { t } from "./i18n.js";
import { shapePolygon } from "./shapes.js";

export const bands = `<div class="bands" aria-hidden="true">${[0, 1, 2, 3].map((index) => `<i style="--at:${index}"></i>`).join("")}</div>`;

// What it does is written below them only at the end, and else read out. At the end they go out one by one.
const bandsMarkup = ({ label, takes, ending = false }) => `<div class="bands-screen${ending ? " is-ending" : ""}" style="--takes:${takes}ms">
  <div class="bands-plate" role="status" aria-label="${label}">${washMark()}<div>${osName({ manner: "wash" })}${bands}<p>${ending ? label : ""}</p></div></div></div>`;

// A long rod of glass; one light glides through it for as long as something takes. What it does is written
// below it only at the end, and else read out.
export const runBar = '<div class="run-bar" aria-hidden="true"><i></i></div>';
const runMarkup = ({ label, takes, ending = false }) => `<div class="run-screen${ending ? " is-ending" : ""}" style="--takes:${takes}ms">
  <div class="run-plate" role="status" aria-label="${label}">${glassMark("ox-boot")}${osName()}${runBar}<p>${ending ? label : ""}</p></div></div>`;
// Nothing but the logo on its shape, and the name
const shapesMarkup = ({ label, takes, ending = false }) => `<div class="shape-screen${ending ? " is-ending" : ""}" style="--takes:${takes}ms">
  <div class="shape-plate" role="status" aria-label="${label}"><div class="shape-mark"><i></i>${roundMark()}</div>${osName({ manner: "shape" })}<p>${ending ? label : ""}</p></div></div>`;
// The start and the end in the form of a Boot Set
// The ground of signing in on the ledge: bundles of light that rise aslant from the lower left, on a picture of
// 1600 × 1000. Each has a soft glow and fine fibres beside one another, pointed at both ends.
// From, bend and to, how wide, how many fibres, how strong, and which of the three tones
const BUNDLES = [
  [40, 560, 470, 400, 1120, 250, 120, 8, 0.4, 1],
  [-120, 850, 380, 600, 1330, 350, 180, 10, 0.62, 2],
  [-160, 1080, 520, 730, 1680, 400, 170, 8, 0.5, 2],
  [-60, 730, 330, 560, 960, 420, 130, 6, 0.32, 1],
];
// The same on every start, but without a pattern
const scatter = (seed) => (Math.sin(seed * 127.1) * 43758.5453) % 1;
const beam = ([x1, y1, cx, cy, x2, y2], half, strength, tone) => {
  const long = Math.hypot(x2 - x1, y2 - y1);
  const [across, down] = [((y1 - y2) / long) * half * 2, ((x2 - x1) / long) * half * 2];
  const at = (...point) => point.map(Math.round).join(" ");
  return `<path class="beam-${tone}" opacity="${strength.toFixed(2)}" d="M${at(x1, y1)}Q${at(cx + across, cy + down)} ${at(x2, y2)}Q${at(cx - across, cy - down)} ${at(x1, y1)}"/>`;
};
const fibres = ([x1, y1, cx, cy, x2, y2, width, count, strength, tone], bundle) => Array.from({ length: count }, (_, index) => {
  const seed = bundle * 40 + index + 1;
  const beside = ((index + 0.5 + scatter(seed) * 0.5) / count - 0.5) * width;
  const [late, early] = [Math.abs(scatter(seed + 0.3)) * 0.3, Math.abs(scatter(seed + 0.7)) * 0.4];
  const line = [x1 + (cx - x1) * late, y1 + (cy - y1) * late + beside * 1.3, cx, cy + beside, x2 + (cx - x2) * early, y2 + (cy - y2) * early + beside * 0.5];
  return beam(line, 2 + Math.abs(scatter(seed + 0.5)) ** 2 * 17, strength * (0.35 + Math.abs(scatter(seed + 0.9)) * 0.9), tone);
}).join("");
const glow = ([x1, y1, cx, cy, x2, y2, width, , strength, tone]) => beam([x1, y1, cx, cy, x2, y2], width * 0.7, strength, tone === 2 ? 0 : tone);
// What shows in the samples of the settings, and where silk-light.js cannot draw
export const beams = `<i class="session-beams" aria-hidden="true"><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><g>${BUNDLES.map(glow).join("")}</g><g>${BUNDLES.map(fibres).join("")}</g></svg></i>`;

export const BOOT_FORMS = { shapes: shapesMarkup, run: runMarkup, bands: bandsMarkup };

// People in shapes: the one a picture has, and the one it takes when it is pointed at
const FACES = [["cookie9", "sunny"], ["clover", "cookie4"], ["cookie7", "flower"]];
export const CLOCK_SHAPE = `--clock-shape:${shapePolygon("cookie12")}`;
export const faceShapes = (index) => {
  const [rest, lit] = FACES[Math.max(0, index) % FACES.length];
  return `--face:${shapePolygon(rest)};--face-lit:${shapePolygon(lit)}`;
};

export const pageStrip = () => `<div class="page-strip" aria-hidden="true"><strong>${OS_LINES[1]}</strong></div>`;
// The strip with the name, the heading and what is to be done. Everything else lies on the page
// where styles.css puts it.
export const pageMarkup = ({ heading, note = "", then = "", mark = washMark() }) => `${pageStrip()}
  <header class="page-head">${mark}<h1>${heading}</h1><p>${note}</p>${then ? `<p class="page-then">${then}</p>` : ""}</header>`;
export const pageFoot = () => `<p class="page-foot">${t("Evaluation copy")}<br>${OS_BUILD}</p>`;

// The same, still and small, in the pictures of the sets
const bandsSample = () => `<span class="bands-plate">${washMark()}<span><strong class="shorthorn-word">${OS_LINES[1]}</strong>${bands}</span></span>`;
const runSample = () => `<span class="run-plate">${glassMark("ox-sample")}<strong class="shorthorn-word">${OS_LINES[1]}</strong>${runBar}</span>`;
const shapesSample = () => `<span class="shape-mark" style="clip-path:${shapePolygon("cookie9")}">${roundMark()}</span>`;
export const BOOT_SAMPLES = { shapes: shapesSample, run: runSample, bands: bandsSample };
export const pageSample = ({ asks }) => `<i class="page-strip"></i><i class="page-word"></i><i class="page-rows">${(asks ? [0, 1, 2] : [0]).map(() => "<i><b></b></i>").join("")}</i>`;
