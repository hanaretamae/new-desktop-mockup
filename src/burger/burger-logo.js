// What the words of the Sloppy Burger logo do when they are clicked, as keyframes: the letters of
// the first hop one after the other, those of the second become a burger. No DOM.

const HOP = [{ transform: "none" }, { transform: "translateY(-46%) rotate(-9deg) scale(1.12, 1.2)", offset: 0.35 }, { transform: "scale(1.22, 0.72)", offset: 0.68 }, { transform: "none" }];

// From the lid down: colour, width and height of each layer in em, and its corners
const LAYERS = [
  ["#f0a94f", 2.1, 0.46, "50% 50% 10% 10% / 92% 92% 14% 14%"],
  ["#7fcb45", 2.4, 0.13, "40% / 50%"],
  ["#e8402f", 2.06, 0.13, "10% / 50%"],
  ["#ffc928", 2.34, 0.12, "4% / 40%"],
  ["#7a3d1c", 2.24, 0.2, "8% / 50%"],
  ["#e39a48", 2.1, 0.27, "6% 6% 20% 20% / 20% 20% 90% 90%"],
];
export const STACK_MS = 1500;
export const PRESSED = 0.5; // when all of it is squeezed, as a part of the time
const BURST = PRESSED + 0.2; // when it is letters again

// When a layer lies: the lowest first, the lid last
const lies = (index) => 0.12 + (LAYERS.length - 1 - index) * 0.045;

// A letter jumps to the middle, is a layer for a while, and falls back into its place.
// `middle` is how far it has to go, in em.
const letterFrames = (index, middle) => [
  { transform: "none", opacity: 1, easing: "ease-in-out" },
  { transform: `translate(${(middle * 0.6).toFixed(3)}em, ${(-0.35 - (5 - index) * 0.08).toFixed(3)}em) rotate(${index % 2 ? 14 : -14}deg)`, opacity: 1, offset: lies(index) * 0.7, easing: "ease-in" },
  { transform: `translate(${middle.toFixed(3)}em, 0em) scale(1.3, 0.3)`, opacity: 1, offset: lies(index) - 0.001 },
  { transform: `translate(${middle.toFixed(3)}em, 0em) scale(1.3, 0.3)`, opacity: 0, offset: lies(index) },
  { transform: `translate(${(middle * 0.8).toFixed(3)}em, -0.1em) scale(0.6)`, opacity: 0, offset: BURST - 0.001 },
  { transform: `translate(${(middle * 0.8).toFixed(3)}em, -0.1em) scale(0.6)`, opacity: 1, offset: BURST, easing: "ease-out" },
  { transform: "translateY(-0.18em) scale(0.92, 1.14)", opacity: 1, offset: 0.84, easing: "ease-in" },
  { transform: "scale(1.12, 0.84)", opacity: 1, offset: 0.92, easing: "ease-out" },
  { transform: "none", opacity: 1 },
];

// The layers that stand in for the letters: how each looks and moves
export function logoLayers(word, game = "sloppy") {
  if (game === "laos") return word === "burger" ? parcelLayers() : [];
  if (word !== "burger") return [];
  return LAYERS.map(([color, width, height, corners], index) => {
    const below = LAYERS.slice(index + 1).reduce((sum, [, , other]) => sum + other, 0);
    const lying = (wide, flat) => ({ transform: `translate(-50%, ${(-below * flat).toFixed(3)}em) scale(${wide}, ${flat})` });
    return {
      style: { background: color, width: `${width}em`, height: `${height}em`, borderRadius: corners, zIndex: LAYERS.length - index },
      frames: [
        { ...lying(1, 1), opacity: 0 },
        { ...lying(1, 1), opacity: 0, offset: lies(index) - 0.001 },
        { ...lying(1.12, 0.8), opacity: 1, offset: lies(index), easing: "ease-out" },
        { ...lying(1, 1), opacity: 1, offset: lies(index) + 0.05 },
        { ...lying(1, 1), opacity: 1, offset: PRESSED - 0.06, easing: "ease-in" },
        { ...lying(1.4, 0.4), opacity: 1, offset: PRESSED },
        { ...lying(1.36, 0.44), opacity: 1, offset: PRESSED + 0.07, easing: "ease-out" },
        { ...lying(0.85, 1.35), opacity: 1, offset: BURST - 0.001 },
        { ...lying(0.85, 1.35), opacity: 0, offset: BURST },
        { ...lying(1, 1), opacity: 0 },
      ],
      timing: { duration: STACK_MS },
    };
  });
}

// In the game set in Laos the first word rows: a wave goes through the letters, and each leans into
// the stroke as the paddles of a racing boat do.
const ROW = Array.from({ length: 25 }, (_, step) => {
  const [turn, calm] = [(step / 24) * Math.PI * 6, Math.sin((step / 24) * Math.PI)];
  return { transform: step % 24 ? `translate(${(Math.cos(turn) * 0.1 * calm).toFixed(3)}em, ${(Math.sin(turn) * 0.2 * calm).toFixed(3)}em) rotate(${(Math.cos(turn) * 13 * calm).toFixed(1)}deg)` : "none" };
});

// The second is wrapped in a banana leaf, steamed, and unwrapped again.
export const WRAP_MS = 2100;
export const OPENED = 0.72; // when the leaf opens, as a part of the time
const CLOSED = 0.34;
const wrapLetter = (index, middle) => [
  { transform: "none", opacity: 1, easing: "ease-in-out" },
  { transform: `translate(${(middle * 0.5).toFixed(3)}em, -0.3em) rotate(${index % 2 ? 10 : -10}deg)`, opacity: 1, offset: 0.1 + index * 0.012, easing: "ease-in" },
  { transform: `translate(${(middle * 0.72).toFixed(3)}em, 0em) scale(0.5, 0.62)`, opacity: 1, offset: 0.24 + index * 0.012 },
  { transform: `translate(${(middle * 0.72).toFixed(3)}em, 0em) scale(0.5, 0.62)`, opacity: 1, offset: CLOSED },
  { transform: `translate(${(middle * 0.72).toFixed(3)}em, 0em) scale(0.5, 0.62)`, opacity: 0, offset: CLOSED + 0.001 },
  { transform: `translate(${(middle * 0.72).toFixed(3)}em, 0em) scale(0.5, 0.62)`, opacity: 0, offset: OPENED - 0.001 },
  { transform: `translate(${(middle * 0.72).toFixed(3)}em, 0em) scale(0.5, 0.62)`, opacity: 1, offset: OPENED, easing: "ease-out" },
  { transform: `translate(0em, ${(-0.3 - (index % 2) * 0.1).toFixed(2)}em) scale(1.06)`, opacity: 1, offset: 0.86, easing: "ease-in" },
  { transform: "scale(1.1, 0.86)", opacity: 1, offset: 0.94, easing: "ease-out" },
  { transform: "none", opacity: 1 },
];
// [colour, width, height, corners, how it lies open, how it lies closed], a leaf below, one from
// each side, and what ties them
const LEAVES = [
  ["#3b8030", 3.5, 0.34, "20% 20% 50% 50% / 30% 30% 90% 90%", "translate(-50%, 0em)", "translate(-50%, 0em) scale(0.8, 1.2)"],
  ["#5fae3f", 1.75, 0.92, "80% 12% 12% 60%", "translate(-104%, 0em) rotate(-68deg)", "translate(-86%, 0em) rotate(0deg)"],
  ["#6dba48", 1.75, 0.92, "12% 80% 60% 12%", "translate(4%, 0em) rotate(68deg)", "translate(-14%, 0em) rotate(0deg)"],
  ["#e6cf8a", 0.24, 1, "30%", "translate(-50%, -0.9em) scale(1, 0)", "translate(-50%, 0em)"],
];
function parcelLayers() {
  return LEAVES.map(([color, width, height, corners, open, closed], index) => {
    const shut = CLOSED - 0.08 + index * 0.025;
    const tremble = [0.46, 0.5, 0.54, 0.58, 0.62].map((offset, step) => ({ transform: `${closed} translateY(${step % 2 ? 0 : -0.05}em)`, opacity: 1, offset }));
    return {
      style: { background: color, width: `${width}em`, height: `${height}em`, borderRadius: corners, zIndex: index + 1 },
      frames: [
        { transform: `${open} scale(0.2)`, opacity: 0 },
        { transform: open, opacity: 1, offset: 0.12, easing: "ease-in-out" },
        { transform: open, opacity: 1, offset: shut - 0.08, easing: "ease-in" },
        { transform: closed, opacity: 1, offset: shut },
        ...tremble,
        { transform: closed, opacity: 1, offset: OPENED - 0.05, easing: "ease-out" },
        { transform: open, opacity: 1, offset: OPENED + 0.04, easing: "ease-in" },
        { transform: `${open} scale(0.2)`, opacity: 0, offset: 0.9 },
        { transform: `${open} scale(0.2)`, opacity: 0 },
      ],
      timing: { duration: WRAP_MS },
    };
  });
}

// The third word of the game set in Laos dances the lam vong: round and round, one behind the other.
const DANCE = Array.from({ length: 17 }, (_, step) => {
  const turn = (step / 16) * Math.PI * 4;
  return { transform: step % 16 ? `translate(${(Math.sin(turn) * 0.16).toFixed(3)}em, ${((Math.cos(turn) - 1) * 0.12).toFixed(3)}em) rotate(${(Math.sin(turn) * 9).toFixed(1)}deg)` : "none" };
});

// The flower in it turns while it dances.
const BLOOM = [...DANCE.map(({ transform }, step) => ({ transform: step ? `${step % 16 ? transform : "translate(0em, 0em)"} rotate(${step * 45}deg)` : "none", transformOrigin: "50% 61%", offset: (step / 16) * 0.999 })), { transform: "none", transformOrigin: "50% 61%" }];

export function logoMove(word, index, middle = 0, game = "sloppy") {
  if (game === "laos" && word === "sloppy") return { frames: ROW, timing: { duration: 1500, delay: index * 70, easing: "linear" } };
  if (game === "laos" && word === "burger") return { frames: wrapLetter(index, middle), timing: { duration: WRAP_MS } };
  if (word === "laos") return { frames: index === 2 ? BLOOM : DANCE, timing: { duration: 1900, delay: index * 90, easing: "linear" } };
  if (word === "burger") return { frames: letterFrames(index, middle), timing: { duration: STACK_MS } };
  return { frames: HOP, timing: { duration: 620, delay: index * 48, easing: "ease-out" } };
}
