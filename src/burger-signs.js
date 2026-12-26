// The logos of SloppyBurgerNest and Animees, on their buttons and at the head of their pages. As inline SVG, without
// the DOM and without ids, since the same picture may be on the page several times.

const INK = "#3a1d12";
const LOOKS = {
  sloppy: { twig: ["#a8672f", "#d99a55", "#7c4520"], first: "#fff6df", nest: "#ffc928", play: ["#ff6a4a", "#ffc928", "#7fcb45", "#58c3e6", "#ff9a2e", "#f28ac0", "#ffe066"], film: "#3a1d12", hole: "#fff6df", set: "#e8452c", knob: "#ffc928", shell: "#fffaf0" },
  // Rattan and silk instead of twigs and tin
  laos: { twig: ["#c08a3c", "#f0cf86", "#8a5a24"], first: "#fff6df", nest: "#f6c445", play: ["#ff8a6a", "#f6c445", "#9fd05a", "#6fd0c4", "#f6c445", "#ff9ab0", "#fff0b8"], film: "#7a1a34", hole: "#f6c445", set: "#1f7a6c", knob: "#f6c445", shell: "#fff3d6" },
};

// Letters that stand unevenly, each with a dark edge that is heavier below. `long` keeps the word as wide in any font.
function word(text, x, y, size, long, colors, hops) {
  const list = (values) => [...text].map((_, index) => values[index % values.length]);
  const at = list(hops);
  // Every hop is told from the one before it.
  const dy = at.map((hop, index) => hop - (at[index - 1] ?? 0)).join(" ");
  const turn = list([-5, 3, -2, 5, -3, 4]).join(" ");
  const letters = (down, inside, edge) => `<text x="${x}" y="${y + down}" dy="${dy}" rotate="${turn}" textLength="${long}" lengthAdjust="spacingAndGlyphs" font-size="${size}" font-weight="900" stroke="${INK}" stroke-width="${edge}" stroke-linejoin="round" paint-order="stroke">${inside}</text>`;
  return letters(size * 0.09, `<tspan fill="${INK}">${text}</tspan>`, size * 0.24) + letters(0, typeof colors === "string" ? `<tspan fill="${colors}">${text}</tspan>` : [...text].map((letter, index) => `<tspan fill="${colors[index % colors.length]}">${letter}</tspan>`).join(""), size * 0.24);
}

const eyes = (x, y, r, apart) => [-1, 1].map((side) => `<circle cx="${x + side * apart}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="1.600"/><circle cx="${x + side * apart * 0.7}" cy="${y + r * 0.1}" r="${r * 0.42}" fill="${INK}"/>`).join("");
const picture = (name, width, height, label, inside) => `<svg class="burger-sign is-${name}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${inside}</svg>`;

// A burger that has just hatched, with a piece of the shell for a hat, in a nest
function nestSign(look) {
  const [mid, light, dark] = look.twig;
  const chick = `<g class="burger-sign-moves" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round">
    <path d="M17 41C15 24 24 15 38 15S61 24 59 41z" fill="#e9a04a"/><path d="M22 27C26 20 31 18 36 18" fill="none" stroke="#ffd894" stroke-linecap="round"/>
    <path d="M14 41c4-3 8 2 12 0s8 3 12 0 8 2 12 0 8 2 12-1l-3 8H17z" fill="#7fcb45"/>
    <path d="M23 19C24 9 31 3 38 3s14 6 15 16l-5-4-5 5-5-5-5 5-5-5z" fill="${look.shell}"/>
    <path d="M27 25l7 3M49 25l-7 3" fill="none" stroke-width="2.600" stroke-linecap="round"/></g><g class="burger-sign-moves">${eyes(38, 33, 5.4, 6.4)}</g>`;
  const twigs = (color, width, list) => `<path d="${list}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const bowl = `<path d="M4 45c12 6 56 6 68 0-1 15-12 25-34 25S5 60 4 45z" fill="${mid}" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/>`;
  const sticks = "M1 47l17 4M75 46l-16 6M9 55l19 3M30 51l20 2M53 58l15-3M16 62l17 1M38 60l18 2M28 67l19-1";
  return picture("nest", 226, 76, "SloppyBurgerNest", `${chick}${bowl}${twigs(INK, 5.4, sticks)}${twigs(light, 2.8, sticks)}${twigs(dark, 1.8, "M22 55l14 2M44 57l12-2M20 66l10 1M46 65l12-3")}
    ${word("SloppyBurger", 82, 27, 23, 136, look.first, [0, -1.5, 1, -1])}${word("Nest", 92, 65, 40, 112, look.nest, [0, 1.5, -2, 1])}`);
}

// A television that is pleased with itself, and the name on a strip of film
function animeesSign(look) {
  const holes = Array.from({ length: 13 }, (_, index) => [18, 58].map((y) => `<rect x="${72 + index * 12}" y="${y}" width="6" height="4.600" rx="1.200" fill="${look.hole}"/>`).join("")).join("");
  const set = `<g class="burger-sign-moves"><g stroke="${INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M34 18L22 4M36 18L51 5" fill="none"/><circle cx="21" cy="4.500" r="3" fill="${look.knob}"/><circle cx="52" cy="4.500" r="3" fill="${look.knob}"/><path d="M18 66l-4 7M54 66l4 7" fill="none" stroke-width="4"/>
    <rect x="3" y="17" width="66" height="50" rx="13" fill="${look.set}"/><rect x="9" y="23" width="44" height="38" rx="10" fill="#c9f0f6"/><circle cx="61" cy="32" r="3.200" fill="${look.knob}" stroke-width="1.600"/><circle cx="61" cy="43" r="3.200" fill="${look.knob}" stroke-width="1.600"/><path d="M58 53h6M58 57h6" stroke-width="1.600"/>
    <path d="M18 45c4 12 22 12 26 0z" fill="#8f2018"/><path d="M20 27l7 3M42 27l-7 3" fill="none"/></g><path d="M25 52c3-3 9-3 12 0-3 3-9 3-12 0z" fill="#ff8a7a"/>${eyes(31, 36, 6, 7)}</g>`;
  return picture("animees", 232, 76, "Animees", `<path d="M60 14C110 10 180 18 228 13V66C180 71 110 63 60 67z" fill="${look.film}" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/>${holes}${set}${word("Animees", 77, 52, 37, 146, look.play, [0, -2, 1, -1.5, 1.5])}`);
}

const SIGNS = { nest: nestSign, animees: animeesSign };
export const burgerSign = (name, game) => SIGNS[name](LOOKS[game]);
