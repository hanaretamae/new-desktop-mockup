// The logos of SloppyBurgerKitchen and Animees, on their buttons and at the head of their pages. As inline SVG, without
// the DOM and without ids, since the same picture may be on the page several times.

const INK = "#3a1d12";
const LOOKS = {
  sloppy: { pot: ["#e8452c", "#ff8a6a", "#a82a1a"], spoon: "#e8b76d", first: "#fff6df", kitchen: "#ffc928", play: ["#ff6a4a", "#ffc928", "#7fcb45", "#58c3e6", "#ff9a2e", "#f28ac0", "#ffe066"], film: "#3a1d12", hole: "#fff6df", set: "#e8452c", knob: "#ffc928", shell: "#fffaf0" },
  // Clay and silk instead of enamel and tin
  laos: { pot: ["#b8683a", "#f0cf86", "#7c3f1c"], spoon: "#c98d4e", first: "#fff6df", kitchen: "#f6c445", play: ["#ff8a6a", "#f6c445", "#9fd05a", "#6fd0c4", "#f6c445", "#ff9ab0", "#fff0b8"], film: "#7a1a34", hole: "#f6c445", set: "#1f7a6c", knob: "#f6c445", shell: "#fff3d6" },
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

// A burger with the hat of a cook looks out of a steaming pot and holds up its spoon.
function kitchenSign(look) {
  const [mid, light, dark] = look.pot;
  const steam = [[13, 27, 0], [66, 30, 1]].map(([x, y, turn]) => `<path d="M${x} ${y}c${turn ? 5 : -5}-5 ${turn ? -4 : 4}-8 0-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`).join("");
  const cook = `<g class="burger-sign-moves" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round">
    <path d="M60 41L69 15" fill="none" stroke-width="6"/><path d="M60 41L69 15" fill="none" stroke="${look.spoon}" stroke-width="2.800"/><ellipse cx="70.500" cy="10" rx="5" ry="7" transform="rotate(20 70.500 10)" fill="${look.spoon}"/>
    <path d="M18 43C16 28 25 20 38 20s22 8 20 23z" fill="#e9a04a"/><path d="M23 32c2-4 5-6 8-7" fill="none" stroke="#ffd894"/>
    <path d="M27 23l-1-7c-8-1-8-12 1-12 2-6 19-6 21 0 9 0 9 11 1 12l-1 7c-6-2-15-2-21 0z" fill="${look.shell}"/><path d="M33 17v-4M42 17v-4" fill="none" stroke-width="1.500"/>
    <path d="M27 29l7 2.500M49 29l-7 2.500" fill="none" stroke-width="2.600"/></g><g class="burger-sign-moves">${eyes(38, 36, 5.4, 6.4)}</g>`;
  const pot = `<g stroke="${INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M9 51H3v7h6M67 51h6v7h-6" fill="${dark}"/><path d="M8 46h60l-3 22c-.6 4-3 6-7 6H18c-4 0-6.400-2-7-6z" fill="${mid}"/><rect x="5" y="42" width="66" height="7" rx="3.500" fill="${light}"/></g>
    <path d="M15 54l2 12" stroke="${light}" stroke-width="3.400" stroke-linecap="round"/><path d="M26 56c4 4 20 4 24 0" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/>`;
  return picture("kitchen", 226, 76, "SloppyBurgerKitchen", `${steam}${cook}${pot}
    ${word("SloppyBurger", 84, 27, 23, 134, look.first, [0, -1.5, 1, -1])}${word("Kitchen", 84, 65, 37, 136, look.kitchen, [0, 1.5, -2, 1])}`);
}

// A television that is pleased with itself, and the name on a strip of film
function animeesSign(look) {
  const holes = Array.from({ length: 13 }, (_, index) => [18, 58].map((y) => `<rect x="${72 + index * 12}" y="${y}" width="6" height="4.600" rx="1.200" fill="${look.hole}"/>`).join("")).join("");
  const set = `<g class="burger-sign-moves"><g stroke="${INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M34 18L22 4M36 18L51 5" fill="none"/><circle cx="21" cy="4.500" r="3" fill="${look.knob}"/><circle cx="52" cy="4.500" r="3" fill="${look.knob}"/><path d="M18 66l-4 7M54 66l4 7" fill="none" stroke-width="4"/>
    <rect x="3" y="17" width="66" height="50" rx="13" fill="${look.set}"/><rect x="9" y="23" width="44" height="38" rx="10" fill="#c9f0f6"/><circle cx="61" cy="32" r="3.200" fill="${look.knob}" stroke-width="1.600"/><circle cx="61" cy="43" r="3.200" fill="${look.knob}" stroke-width="1.600"/><path d="M58 53h6M58 57h6" stroke-width="1.600"/>
    <path d="M18 45c4 12 22 12 26 0z" fill="#8f2018"/><path d="M20 27l7 3M42 27l-7 3" fill="none"/></g><path d="M25 52c3-3 9-3 12 0-3 3-9 3-12 0z" fill="#ff8a7a"/>${eyes(31, 36, 6, 7)}</g>`;
  return picture("animees", 232, 76, "Animees", `<path d="M60 14C110 10 180 18 228 13V66C180 71 110 63 60 67z" fill="${look.film}" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/>${holes}${set}${word("Animees", 77, 52, 37, 146, look.play, [0, -2, 1, -1.5, 1.5])}`);
}

const SIGNS = { kitchen: kitchenSign, animees: animeesSign };
export const burgerSign = (name, game) => SIGNS[name](LOOKS[game]);
