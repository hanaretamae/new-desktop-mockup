// The word "Laos" in the logo of Sloppy Burger Laos: plain letters of one light cloth, so that it can be
// read, with a fine woven thread; the L is tied like the pipes of a khaen and a champa flower lies in the o.
// As inline SVG, without the DOM and without ids, since the same picture may be on the page several times.

const INK = "#3a1d12";
const GOLD = "#f6c445";
const path = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${more}/>`;

// A pattern as it comes off a loom, in steps: dashes of different width over each other are diamonds
// that follow the cloth wherever it bends. [how wide, how long]
const DIAMOND = [[3, 9], [7, 6], [11, 3]];
const EVERY = 15;
const woven = (d, color, heart) => [...DIAMOND.map(([wide, long]) => path(d, color, wide, `stroke-dasharray="${long} ${EVERY - long}" stroke-dashoffset="${long / 2 - EVERY / 2}"`)), path(d, heart, 3, `stroke-dasharray="3 ${EVERY - 3}" stroke-dashoffset="${1.5 - EVERY / 2}"`)].join("");
// Cloth along a line: the dark edge and its shadow, and the cloth
const CLOTH = "#fff3d6";
const cloth = (d, more = "") => `<g stroke-linecap="round" stroke-linejoin="round" ${more}>${path(d, INK, 34, 'transform="translate(0 6)"')}${path(d, INK, 34)}${path(d, CLOTH, 18)}</g>`;
// Small stitches in the middle of it
const thread = (d, color) => path(d, color, 3, 'stroke-dasharray="5 6" stroke-dashoffset="-3"');

const L = "M20 22V84H60";
const tied = `${cloth(L)}${thread("M20 52V84H60", "#d8485c")}<path d="M10 34h20" stroke="#c8283c" stroke-width="9"/><path d="M10 34h20" stroke="${GOLD}" stroke-width="9" stroke-dasharray="2.500 4"/>`;

// Five petals that lie one over the other all the way round, inside the ring of the o
function champa() {
  const petal = "M0 2C-18 -6 -20 -28 -5 -36C10 -39 19 -20 0 2z";
  const round = (draw) => [0, 1, 2, 3, 4].map((index) => `<g transform="rotate(${index * 72})">${draw(index)}</g>`).join("");
  const leaf = round(() => `<path d="${petal}" fill="#fffaf0" stroke="#e8c9a0" stroke-width="1.500"/><path d="M0 1C-10 -5 -10 -17 -3 -24C5 -22 9 -10 0 1z" fill="#ffd54a"/><path d="M0 1C-5 -3 -5 -10 -1 -14C3 -12 4 -6 0 1z" fill="#ff9a2e"/>`);
  return `<g transform="translate(40 61) scale(0.420)">${leaf}<circle r="3.500" fill="#d9601c"/></g>`;
}

const stitched = (d, color) => `${cloth(d)}${thread(d, color)}`;

// [width, picture] in hundredths of the height of the L
const LETTERS = {
  L: [74, tied],
  a: [80, stitched("M59 60A22 24 0 1 1 58.900 59M61 36V84", "#d8485c")],
  o: [80, `${cloth("M40 36A25 25 0 1 1 39.900 36")}<circle cx="40" cy="61" r="16" fill="${INK}"/>${champa()}`],
  s: [74, stitched("M59 42C51 28 19 28 19 45C19 62 60 56 60 72C60 89 25 90 15 76", "#d8485c")],
};
export const laosLetter = (letter) => {
  const [width, picture] = LETTERS[letter];
  return `<svg viewBox="0 0 ${width} 100" style="width:${width / 100}em" aria-hidden="true">${picture}</svg>`;
};

// The hem of a sinh that they dance on, with its fringe
const HEM = "M10 14Q160 34 310 14";
export const LAOS_SASH = `<svg class="burger-sash" viewBox="0 0 320 44" aria-hidden="true">${[0, 1].map((end) => [0, 1, 2, 3].map((thread) => `<path d="M${end ? 312 : 8} ${6 + thread * 6}l${end ? 11 : -11} ${thread * 1.5 + 1}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${end ? 312 : 8} ${6 + thread * 6}l${end ? 11 : -11} ${thread * 1.5 + 1}" stroke="${GOLD}" stroke-width="2.500" stroke-linecap="round"/>`).join("")).join("")}${path(HEM, INK, 32)}${path(HEM, GOLD, 24)}${path(HEM, "#1f7a6c", 19)}${woven(HEM, "#ffe08a", "#c8283c")}</svg>`;
