// The marks of the operating system and of the made-up computer it runs on.
import { OS_LINES } from "./session.js";
import { shapePath } from "./shapes.js";

// The head of a Shorthorn from the front, in a box of 24 by 24: the left half, from
// the poll down to the chin. As its breeders want it (docs/design/REFERENCES.md),
// the horns are short and thick and grow outwards, not much upwards, no longer than
// the ears below them; the forehead is broad, the face short, the muzzle wide. The
// logo, the wallpaper and the icon of osver are all this one outline.
const HALF = [[12, 3.9],
  [10.7, 3.9, 9.8, 4.5, 8.7, 5.2], [7.3, 6, 5.3, 6, 3.9, 4.9], [3.3, 4.5, 2.7, 4.8, 2.8, 5.5], [3.1, 7.7, 4.9, 9.1, 7.3, 9.3],
  [5.3, 9.4, 3, 10.3, 1.9, 12.2], [1.7, 12.6, 1.9, 13, 2.4, 13.1], [4.3, 13.6, 6.2, 13.2, 7.5, 12.2],
  [7.8, 14, 8.3, 15.3, 8.4, 16.6], [7.6, 17.3, 7.2, 18.1, 7.3, 19], [7.5, 20.8, 9.6, 21.6, 12, 21.6]];
const mirrored = (value) => Number((24 - value).toFixed(2));
export const SHORTHORN_HEAD = `M${HALF[0].join(" ")}${HALF.slice(1).map((curve) => `C${curve.join(" ")}`).join("")}${HALF.slice(1).map(([ax, ay, bx, by], index) => {
  const [x, y] = HALF[index].slice(-2);
  return `C${mirrored(bx)} ${by} ${mirrored(ax)} ${ay} ${mirrored(x)} ${y}`;
}).reverse().join("")}Z`;

// The cast glass of the wallpaper in one ink: nothing but the solid outline, so the
// gaps between horns, ears and muzzle alone show the head.
export const shorthornMark = (className = "") => `<svg class="shorthorn ${className}" viewBox="1.4 2.1 21.2 21.2" fill="currentColor" aria-hidden="true" focusable="false"><path d="${SHORTHORN_HEAD}"/></svg>`;

// The logo of the design Enamel: the head cast from thick white glass. It is white at the brow and in the muzzle, where
// the light gathers; between them a pale blue shade lies along its wall, and a fine line runs where the wall ends within.
// No ball and no gloss with an edge.
// `id` goes before the names within it: a page may show several, and a hidden one must not lend its own.
const HEAD = `<path d="${SHORTHORN_HEAD}" stroke-linejoin="round"`;
const stops = (list) => list.map(([offset, color, opacity = 1]) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("");
const GLASS = {
  body: [[0, "#ffffff"], [0.34, "#f1f7ff"], [0.66, "#c3dafa"], [0.84, "#dcecff"], [1, "#ffffff"]],
  wall: [[0, "#c9defb", 0.75], [0.5, "#7fabe8", 0.85], [0.8, "#8fbcf2", 0.7], [1, "#c4e6ff", 0.4]],
  line: [[0, "#fff"], [0.3, "#fff", 0.95], [0.6, "#fff", 0.6], [1, "#fff", 0.9]],
};
export const glassMark = (id = "ox") => `<svg class="shorthorn is-glass" viewBox="1.1 1.8 21.8 21.8" aria-hidden="true" focusable="false"><defs>
  ${Object.entries(GLASS).map(([name, list]) => `<linearGradient id="${id}-${name}" x2="0" y2="1">${stops(list)}</linearGradient>`).join("")}
  <radialGradient id="${id}-pool" cx=".5" cy="1" r=".62">${stops([[0, "#ffffff", 0.95], [0.45, "#eaf6ff", 0.6], [1, "#eaf6ff", 0]])}</radialGradient>
  <radialGradient id="${id}-brow" cx=".5" cy=".02" r=".5" gradientTransform="scale(1 .62)">${stops([[0, "#fff", 0.6], [1, "#fff", 0]])}</radialGradient>
  <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".34"/></filter>
  <mask id="${id}-within" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">${HEAD} fill="none" stroke="#fff" stroke-width="2.3"/>${HEAD} fill="none" stroke="#000" stroke-width="1.7"/></mask>
  <clipPath id="${id}-shape">${HEAD}/></clipPath></defs>
  <g clip-path="url(#${id}-shape)">${HEAD} fill="url(#${id}-body)"/>${HEAD} fill="url(#${id}-pool)"/>${HEAD} fill="none" stroke="url(#${id}-wall)" stroke-width="2" filter="url(#${id}-soft)"/>${HEAD} fill="url(#${id}-brow)"/>${HEAD} fill="url(#${id}-line)" mask="url(#${id}-within)"/>${HEAD} fill="none" stroke="#d6f0ff" stroke-opacity=".9" stroke-width=".7"/></g>
  ${HEAD} fill="none" stroke="#4a7ccb" stroke-opacity=".9" stroke-width=".3"/></svg>`;

// The logo of the design Pebble: the same head put together from few round shapes, in flat tones. One bow for both horns,
// two pills for the ears, a face and a broad muzzle. The colours are given, or come from the stylesheet.
export const roundHead = (head = "var(--mark-head)", nose = "var(--mark-nose)", hole = "var(--mark-hole)") => `<path d="M4.2 5.4C5.6 8.6 8.6 8.9 12 8.9s6.4-.3 7.8-3.5M6.8 12.4l-2.9 1.2M17.2 12.4l2.9 1.2" fill="none" stroke="${head}" stroke-width="3.3" stroke-linecap="round"/><rect x="7.1" y="7.3" width="9.8" height="12.6" rx="4.9" fill="${head}"/><rect x="6.7" y="15.2" width="10.6" height="6.2" rx="3.1" fill="${nose}"/><path d="M9.9 18.3h.01M14.1 18.3h.01" stroke="${hole}" stroke-width="1.7" stroke-linecap="round"/>`;
export const roundMark = () => `<svg class="shorthorn is-round" viewBox="1.4 2.1 21.2 21.2" aria-hidden="true" focusable="false">${roundHead()}</svg>`;
// On a shape of its own, where it stands beside the name
export const shapeMark = () => `<svg class="shorthorn is-shape" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="mark-ground" d="${shapePath("cookie9", 12, 12, 12)}"/><g transform="translate(12 12) scale(.62) translate(-12 -12.6)">${roundHead()}</g></svg>`;

// The name as set in the logo: the lines end together, the n of Shorthorn under
// the last e of Codename (styles.css).
// Set as in other times (`manner`), it goes with the logos of classic-logo.js: "classic", a narrow face
// with serifs below the maker on a bar of ink; "wash", the maker and, a little apart
// from it, the code name on one line above the name.
const [OS_MAKER, OS_CODENAME] = OS_LINES[0].split(" ");
const OS_NAMES = {
  classic: `<small><b>${OS_MAKER}</b> <i>${OS_CODENAME}</i></small><strong class="shorthorn-word">${OS_LINES[1]}</strong>`,
  wash: `<small><b>${OS_MAKER}</b> <i>${OS_CODENAME}</i></small><strong class="shorthorn-word">${OS_LINES[1]}</strong>`,
};
export const osName = ({ manner } = {}) => `<span class="os-name${manner ? ` is-${manner}` : ""}">${OS_NAMES[manner] ?? `<small>${OS_LINES[0]}</small><strong class="shorthorn-word">${OS_LINES[1]}</strong>`}</span>`;

// The same mark in block characters, for hornfetch in the terminal
export const SHORTHORN_TEXT = [
  "              ▄▄████▄▄",
  "  ██▄       ▄██████████▄       ▄██",
  "  █████▄▄▟████████████████▙▄▄█████",
  "  ▐██████████████████████████████▌",
  "   ▜████████████████████████████▛",
  "    ▝▜████████████████████████▛▘",
  "       ▀████████████████████▀",
  "    ▄▄████████████████████████▄▄",
  "  ▄██████████████████████████████▄",
  " ▟████████████████████████████████▙",
  "▟████████▀████████████████▀████████▙",
  "▝▀▀▀▀▀▀▘  ▐██████████████▌  ▝▀▀▀▀▀▀▘",
  "          ▝██████████████▘",
  "           ██████████████",
  "           ▐████████████▌",
  "           ▐████████████▌",
  "          ▗██████████████▖",
  "          ████████████████",
  "         ▐████████████████▌",
  "          ████████████████",
  "          ▝▜████████████▛▘",
  "            ▝▀▜██████▛▀▘",
].join("\n");

// The maker of the computer, which does not exist: Tsubamex, after tsubame, the
// swallow. The bird darts to the upper right with swept wings and a forked
// tail, as one solid shape in the same ink as the OS mark.
export const MAKER_NAME = "TSUBAMEX";

const SWALLOW = "M60 13C65 16 67 23 67 31C86 32 105 45 116 71C100 58 83 53 69 57C69 64 68 70 67 75C70 89 77 100 86 111C74 105 64 96 60 87C56 96 46 105 34 111C43 100 50 89 53 75C52 70 51 64 51 57C37 53 20 58 4 71C15 45 34 32 53 31C53 23 55 16 60 13z";

// In colour it is the swallow itself: blue above, a red throat, a pale belly. The
// outline stays the same.
export function makerMark({ colored = false } = {}) {
  const bird = colored
    ? `<defs><linearGradient id="maker-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa2ff"/><stop offset=".45" stop-color="#2f6df6"/><stop offset="1" stop-color="#2447c9"/></linearGradient><clipPath id="maker-bird"><path d="${SWALLOW}"/></clipPath></defs><g transform="rotate(42 60 60)"><path fill="url(#maker-blue)" d="${SWALLOW}"/><g clip-path="url(#maker-bird)"><path fill="#f7f1e6" d="M53 33C56 36 64 36 67 33C67.5 45 67 55 65 63C64 70 62.5 77 60 84C57.5 77 56 70 55 63C53 55 52.5 45 53 33z"/><path fill="#f0532d" d="M51 24C56 20.5 64 20.5 69 24V31C66.5 36.5 63.5 39 60 39.5C56.5 39 53.5 36.5 51 31z"/></g></g>`
    : `<path transform="rotate(42 60 60)" d="${SWALLOW}"/>`;
  return `<svg class="maker-mark" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true" focusable="false">${bird}</svg>`;
}

// Its name in letters of its own, all of one stroke, leaning forward as the bird
// flies: an E of three beams, an A that stands on the forked tail, and an X whose
// long stroke is the wing, drawn out beyond the line.
const LETTERS = [
  [0, "M0 4H35M17.5 4V40"], // T
  [43, "M33 4H12a8 8 0 0 0 0 16H22a8 8 0 0 1 0 16H1"], // S
  [84, "M4 0V25a11 11 0 0 0 11 11h4a11 11 0 0 0 11-11V0"], // U
  [128, "M4 40V4H22a8 8 0 0 1 0 16H11M22 20a8 8 0 0 1 0 16H4"], // B
  [270, "M0 4H31M0 20H27M0 36H31"], // E
];

export function makerWord({ colored = false } = {}) {
  const [tail, wing] = colored ? [' fill="#4b8dff"', ' fill="#f0532d"'] : ["", ""];
  return `<svg class="maker-word" viewBox="-10 -20 386 62" fill="currentColor" role="img" aria-label="${MAKER_NAME}" focusable="false"><g transform="skewX(-12)"><g fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="miter">${LETTERS.map(([x, d]) => `<path transform="translate(${x})" d="${d}"/>`).join("")}</g><path d="M167 40L183.5 0H191.5L208 40H199.4L187.5 11 175.6 40zM217 40V0H223.5L238 17.5 252.5 0H259V40H251V14L238 29.5 225 14V40z"/><path${tail} d="M187.5 21L195 40 187.5 34 180 40z"/><g transform="translate(6)"><path d="M301 0H312L320.5 12.5 314.5 19.5zM325 21.5L338 40H327L319 28.5z"/><path${wing} d="M299 40C318 27 334 8 351-19 347 7 333 27 311 40z"/></g></g></svg>`;
}

export const pictureUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// The colours of the aurora behind the name in osver (aurora.js), those of the
// system itself, whatever the wallpaper and the accent are
export const SYSTEM_LIGHT = ["#3f8cff", "#3fd6d0", "#7a5cff"];
