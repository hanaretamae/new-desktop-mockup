// The faces in Sloppy Burger: what everyone feels, and how that looks. No DOM.
//
// A face changes what the pictures in burger-art.js draw as eyes, brows and mouth:
// eyes: "open", "shut", "happy", "wince", "wink" or "dizzy"; wide: size of the eyes; pupil: size of what
// looks out of them; brow: 1 is angry, -1 is afraid (the one of the picture without it);
// lid: colour of lids that hang half down; shiny: stars in the eyes; apart: they look past each
// other; mouth: "laugh", "grin", "grit", "gasp", "wavy", "flat", "tongue" or the one of the picture; open: how far the bun
// of a burger is lifted, which is its mouth; tongue: it hangs out
// of the bun; sweat, stars, tears ("stream" for a lot), steam, blush, sparkle, bubbles: what else there is to see.
import { BURGERS, FOES, SLING } from "./burger.js";

export const FACES = {
  calm: {},
  // Burgers
  ready: { brow: 0.8, wide: 1.05 },
  strain: { brow: 1.1, eyes: "wince", open: 4, teeth: true, sweat: true },
  thrilled: { brow: -0.5, wide: 1.25, pupil: 0.8, open: 8 },
  fierce: { brow: 1.4, wide: 1.1, open: 6 },
  dizzy: { eyes: "dizzy", wide: 1.1, open: 3, stars: true, mouth: "wavy" },
  cheer: { eyes: "happy", brow: 0, open: 7, mouth: "laugh" },
  asleep: { eyes: "shut", brow: 0 },
  worried: { brow: -1, pupil: 1.1 },
  // Foes
  nervous: { brow: -0.7, wide: 1.08, pupil: 0.8, mouth: "wavy", sweat: true },
  scared: { brow: -1, wide: 1.35, pupil: 0.55, mouth: "gasp" },
  hurt: { eyes: "wince", brow: 0.6, mouth: "grit", open: 3, teeth: true },
  startled: { brow: -0.8, wide: 1.25, pupil: 0.65, mouth: "gasp" },
  smug: { eyes: "happy", brow: 0.9, mouth: "laugh" },
  grin: { brow: 1.2, mouth: "grin" },
  sad: { brow: -1, pupil: 1.1, mouth: "wavy", tears: true },
};

// Nobody takes things like the others. What is written here replaces parts of the face above.
const PINK = "rgb(255 90 90 / 0.5)";
export const CHARACTERS = {
  // Honest and heart and soul in everything: the tongue flies in the wind.
  classic: {
    thrilled: { tongue: true },
    cheer: { tongue: true, blush: PINK },
    sad: { tears: "stream" },
  },
  // In love with itself, and cool whatever happens
  cheese: {
    calm: { lid: "#f0a94f" },
    ready: { brow: 0, wide: 1, eyes: "wink" },
    strain: { eyes: "wink", brow: 0.5, sweat: false, sparkle: true },
    thrilled: { brow: 0, wide: 1.15, pupil: 1.3, shiny: true, open: 5, sparkle: true },
    fierce: { eyes: "wink", brow: 0.7, open: 5, sparkle: true },
    dizzy: { blush: PINK, sparkle: true },
    cheer: { eyes: "wink", sparkle: true, blush: PINK },
    startled: { brow: -0.4, wide: 1.1, pupil: 0.9 },
    sad: { eyes: "shut", brow: -1, tears: "stream" },
  },
  // Afraid of heights, which is a pity
  chicken: {
    calm: { brow: -0.5, wide: 1.08, pupil: 0.8 },
    ready: { brow: -0.9, wide: 1.15, pupil: 0.65, sweat: true },
    strain: { eyes: "open", brow: -1, wide: 1.4, pupil: 0.4, tears: true },
    thrilled: { brow: -1, wide: 1.45, pupil: 0.35, open: 10, tears: true, sweat: true },
    fierce: { eyes: "wince", brow: -0.8, open: 8, sweat: true },
    cheer: { brow: -0.8, tears: true },
    startled: { brow: -1, wide: 1.4, pupil: 0.4, open: 5 },
    sad: { eyes: "wince", brow: -1, tears: "stream", open: 6 },
  },
  // Gruff, of few words, and too proud to show that it is glad
  big: {
    calm: { brow: 1.1 },
    ready: { brow: 1.4, wide: 1 },
    strain: { eyes: "open", brow: 1.7, sweat: false, steam: true },
    thrilled: { brow: 1.3, wide: 1, pupil: 1, open: 3, teeth: true },
    fierce: { brow: 1.8, open: 7, steam: true },
    dizzy: { eyes: "open", brow: 1, pupil: 0.45, apart: 0.35, teeth: true },
    cheer: { eyes: "open", brow: 0.7, look: 0.45, open: 0, blush: PINK },
    startled: { brow: 0.9, wide: 1.1, pupil: 0.8 },
    sad: { brow: 1, tears: true, open: 2, teeth: true },
  },
  // Its thoughts are somewhere else, most likely under water.
  fish: {
    calm: { apart: 0.45, brow: 0 },
    ready: { apart: 0.45, brow: 0, wide: 1 },
    strain: { eyes: "open", apart: 0.5, brow: 0, wide: 1.1, open: 3, teeth: false, sweat: false, bubbles: true },
    thrilled: { apart: 0.4, brow: 0, wide: 1.15, pupil: 1, open: 4, bubbles: true },
    fierce: { apart: 0, brow: 0.6, wide: 1.2, pupil: 1.2, bubbles: true },
    dizzy: { eyes: "open", apart: 0.6, wide: 1.2, open: 2 },
    cheer: { eyes: "open", apart: 0.35, brow: 0, open: 5, bubbles: true },
    startled: { apart: 0.45, brow: 0, wide: 1.1, pupil: 1 },
    sad: { apart: 0.3, brow: -0.6 },
  },
  // A rascal: all cheek while nothing happens to it
  pickle: {
    calm: { mouth: "grin", brow: 0.9 },
    scared: { wide: 1.5, pupil: 0.4, tears: true },
    smug: { eyes: "wink", mouth: "tongue" },
  },
  // Cries at everything, at jokes too
  onion: {
    calm: { brow: -0.6, mouth: "wavy" },
    nervous: { tears: true, sweat: false },
    scared: { tears: "stream" },
    hurt: { brow: -0.9, mouth: "laugh", tears: "stream" },
    startled: { tears: "stream", mouth: "wavy" },
    smug: { brow: -0.7, tears: true },
  },
  // The baron looks down on all of them, as long as his eyeglass stays in place.
  "onion-boss": {
    calm: { lid: "#a8489f", brow: 0.4, mouth: "flat" },
    nervous: { sweat: true, wide: 1.1, mouth: "flat" },
    hurt: { eyes: "wink", brow: 0.9, mouth: "gasp" },
    startled: { mouth: "flat", wide: 1.1, pupil: 0.8 },
    smug: { eyes: "shut", brow: 0.5, mouth: "grin" },
    grin: { lid: "#a8489f", brow: 0.6 },
  },
  // Whatever it feels comes out as rage.
  chili: {
    calm: { brow: 1.4 },
    nervous: { brow: 1.6, wide: 1.1, pupil: 0.6, mouth: "grit", sweat: false, steam: true },
    scared: { brow: 1.4, wide: 1.3, pupil: 0.35, mouth: "grit", steam: true },
    hurt: { brow: 1.6, eyes: "open", pupil: 0.35, mouth: "laugh", steam: true },
    startled: { brow: 1.7, wide: 1.15, pupil: 0.5, mouth: "grit", steam: true },
    smug: { eyes: "open", brow: 1.5, mouth: "laugh" },
  },
  // A king, bored by all this until it concerns him
  eggplant: {
    calm: { lid: "#6a3aa0", brow: 0.4, mouth: "flat" },
    nervous: { lid: "#6a3aa0", brow: 0.9, wide: 1, mouth: "wavy" },
    hurt: { eyes: "open", wide: 1.3, pupil: 0.45, brow: 1.2, mouth: "gasp" },
    startled: { eyes: "wink", brow: 0.6, mouth: "flat", wide: 1 },
    smug: { eyes: "shut", brow: 0.6, mouth: "laugh" },
    grin: { lid: "#6a3aa0", brow: 0.7 },
  },
  // Gloomy; hardly anything stirs in its face.
  garlic: {
    calm: { lid: "#d9c4d6", brow: 0, mouth: "flat" },
    nervous: { lid: "#d9c4d6", brow: 0, wide: 1, mouth: "flat" },
    scared: { brow: 0, wide: 1.15, pupil: 0.35, mouth: "flat" },
    hurt: { eyes: "shut", brow: -0.6, mouth: "wavy" },
    startled: { brow: 0, wide: 1.05, pupil: 0.6, mouth: "flat" },
    smug: { eyes: "open", lid: "#d9c4d6", brow: 0.3, mouth: "grin" },
  },
  // The count does nothing without a great gesture.
  "garlic-boss": {
    calm: { brow: 1.2, pupil: 0.75, mouth: "grin" },
    nervous: { brow: -1, wide: 1.25, pupil: 0.5, mouth: "gasp" },
    hurt: { brow: -1, mouth: "laugh", tears: "stream" },
    startled: { wide: 1.45, pupil: 0.35 },
    smug: { brow: 1.3, blush: "rgb(190 20 70 / 0.4)" },
    grin: { brow: 1.6, pupil: 0.45 },
  },
  // Shouts at everyone in his kitchen
  pumpkin: {
    calm: { brow: 1.4, mouth: "grit" },
    nervous: { brow: 1.2, wide: 1.15, pupil: 0.5, mouth: "grit", steam: true },
    hurt: { eyes: "open", brow: 1.7, wide: 1.15, pupil: 0.4, mouth: "laugh", steam: true },
    startled: { brow: 1.5, wide: 1.15, mouth: "laugh", steam: true },
    smug: { brow: 1.2, blush: "rgb(200 50 0 / 0.45)" },
    grin: { brow: 1.6, steam: true },
  },
  // Has seen worse seas than this, and sings while it goes down
  shrimp: {
    calm: { brow: 0.3, blush: PINK },
    ready: { brow: 0.6, eyes: "wink", open: 2 },
    strain: { eyes: "open", brow: 1, wide: 1.1, open: 3, teeth: true, sweat: false, bubbles: true },
    thrilled: { eyes: "happy", brow: 0.4, open: 9, tongue: true },
    fierce: { brow: 1.3, wide: 1.15, open: 8, bubbles: true },
    dizzy: { apart: 0.4, open: 3, bubbles: true },
    cheer: { eyes: "wink", open: 8, tongue: true, blush: PINK },
    startled: { wide: 1.3, pupil: 0.6, bubbles: true },
    sad: { eyes: "shut", brow: -0.8, tears: "stream", bubbles: true },
  },
  // Keeps his countenance on the bridge, whatever pops off him
  corn: {
    calm: { brow: 1, mouth: "flat" },
    nervous: { brow: 0.5, wide: 1.15, pupil: 0.6, mouth: "grit", sweat: true },
    hurt: { eyes: "open", wide: 1.4, pupil: 0.35, brow: 1.4, mouth: "gasp", steam: true },
    startled: { wide: 1.25, brow: -0.5, mouth: "flat", sweat: true },
    smug: { eyes: "wink", brow: 0.8, mouth: "laugh" },
    grin: { brow: 1.5, mouth: "grin" },
  },
  // The stoker: shovels, sweats and swears
  "chili-boss": {
    calm: { brow: 1.6, mouth: "grit", steam: true },
    nervous: { brow: 1.2, wide: 1.2, pupil: 0.5, mouth: "wavy", sweat: true, steam: true },
    hurt: { eyes: "wince", brow: 1.7, mouth: "laugh", steam: true },
    startled: { brow: 1.4, wide: 1.2, mouth: "gasp", steam: true },
    smug: { eyes: "happy", brow: 1.3, mouth: "tongue" },
    grin: { brow: 1.8, mouth: "laugh", steam: true },
  },
  // Those of Laos. This one laughs before it sneezes, and has a joke for everyone.
  laap: {
    calm: { blush: PINK },
    ready: { brow: 0.3, eyes: "wink" },
    strain: { eyes: "shut", brow: 0.8, blush: PINK, sweat: false },
    thrilled: { eyes: "happy", open: 9, brow: 0 },
    fierce: { eyes: "wince", brow: 0.4, open: 10, blush: PINK },
    cheer: { open: 9, blush: PINK, sweat: true },
    sad: { eyes: "shut", brow: -1, open: 2 },
  },
  // Coiled up like a spring, it can hardly wait.
  saioua: {
    calm: { wide: 1.12, pupil: 1.15 },
    ready: { brow: 0.4, wide: 1.25, pupil: 1.25, sparkle: true },
    strain: { eyes: "open", brow: 1, wide: 1.2, pupil: 0.7, steam: true },
    thrilled: { wide: 1.35, pupil: 1.25, shiny: true, open: 9 },
    fierce: { wide: 1.3, pupil: 0.6, brow: 1.2, open: 9, teeth: true },
    dizzy: { open: 5, tongue: true },
    cheer: { eyes: "open", wide: 1.3, shiny: true, sparkle: true },
    startled: { wide: 1.45, pupil: 1.2 },
    sad: { wide: 1.2, pupil: 1.3, tears: true },
  },
  // Calm as the river at noon: steamed slowly, nothing hurries it
  mok: {
    calm: { lid: "#6dba48", brow: 0 },
    ready: { lid: "#6dba48", brow: 0.3, wide: 1 },
    strain: { eyes: "shut", brow: 0.2, sweat: false, open: 0, steam: true },
    thrilled: { lid: "#6dba48", brow: 0, wide: 1, pupil: 1, open: 3 },
    fierce: { brow: 0.9, wide: 1, open: 4 },
    dizzy: { eyes: "open", lid: "#6dba48", pupil: 0.6, open: 1 },
    cheer: { eyes: "shut", open: 3, blush: PINK },
    startled: { wide: 1.1, brow: -0.2, pupil: 0.8 },
    sad: { eyes: "shut", brow: -0.6, bubbles: true },
  },
  // Races everything that floats, and shouts the stroke
  jee: {
    calm: { brow: 0.6 },
    ready: { brow: 1.2, open: 3, teeth: true },
    strain: { eyes: "open", brow: 1.5, open: 6, sweat: true },
    thrilled: { brow: 0.8, wide: 1.1, open: 9, sweat: true },
    fierce: { brow: 1.7, wide: 1.1, open: 8, teeth: true, sweat: true },
    cheer: { brow: 0.8, open: 9, sweat: true },
    startled: { brow: 0.8, wide: 1.1, pupil: 0.6 },
    sad: { brow: -0.4, open: 3, teeth: true, tears: true },
  },
  // Feeds everyone, worries about everyone
  niao: {
    calm: { eyes: "happy", brow: -0.2 },
    ready: { eyes: "open", brow: 0.2, wide: 1 },
    strain: { eyes: "shut", brow: 1, open: 2, teeth: false },
    thrilled: { brow: -0.8, wide: 1.2, open: 5 },
    fierce: { brow: 1, wide: 1, open: 4, blush: PINK },
    dizzy: { blush: PINK, open: 2 },
    cheer: { brow: -0.4, open: 6, blush: PINK, tears: true },
    startled: { brow: -1, wide: 1.15, sweat: true },
    sad: { brow: -1, eyes: "open", tears: "stream", blush: PINK },
  },
  // Slurps, hums, and lets itself hang without a care
  poon: {
    calm: { eyes: "happy", brow: -0.1 },
    ready: { eyes: "open", brow: 0.3, wide: 1.1, sparkle: true },
    strain: { eyes: "shut", brow: 0.4, open: 2, tongue: true, sweat: false },
    thrilled: { wide: 1.25, pupil: 1.2, shiny: true, open: 8, tongue: true },
    fierce: { eyes: "wink", brow: 0.7, open: 9, blush: PINK },
    dizzy: { open: 5, tongue: true, blush: PINK },
    cheer: { eyes: "happy", open: 9, tongue: true, blush: PINK },
    startled: { wide: 1.3, pupil: 0.7, open: 3 },
    sad: { brow: -0.8, open: 2, tears: "stream" },
  },
  // Knows that nobody wants to stand beside him, and enjoys it
  durian: {
    calm: { brow: 0.9, lid: "#a5ad3e", mouth: "grin" },
    nervous: { brow: 0.2, wide: 1.1, pupil: 0.7, mouth: "wavy", sweat: true },
    hurt: { eyes: "wince", brow: 1.6, mouth: "gasp", stars: true },
    startled: { wide: 1.2, brow: 0.8, mouth: "grit" },
    smug: { eyes: "shut", brow: 0.9, mouth: "laugh", sparkle: true },
    grin: { lid: "#a5ad3e", brow: 1.5, mouth: "tongue" },
  },
  // Smiles, and has already thought of the way out
  "kheua-boss": {
    calm: { brow: 1, look: -0.4, mouth: "grin" },
    nervous: { look: 0.45, brow: -0.4, wide: 1.2, pupil: 0.6, mouth: "flat", sweat: true },
    hurt: { eyes: "wink", brow: 1.2, mouth: "grit", tears: true },
    startled: { wide: 1.4, pupil: 0.45, mouth: "gasp" },
    smug: { eyes: "wink", brow: 1.1, mouth: "tongue" },
    grin: { eyes: "wink", brow: 1.4, mouth: "grin" },
  },
  // Thinks it is well hidden among the others
  kheua: {
    calm: { brow: 0.2, look: -0.45, mouth: "flat" },
    nervous: { look: 0.45, wide: 1.15 },
    scared: { wide: 1.45, pupil: 0.7 },
    hurt: { eyes: "wince", mouth: "gasp", tears: true },
    startled: { wide: 1.3, pupil: 0.4, sweat: true },
    smug: { eyes: "shut", brow: 0.2, mouth: "grin" },
  },
  // Sour about everything
  lime: {
    calm: { eyes: "wince", brow: 0.7, mouth: "wavy" },
    nervous: { brow: 0.3, mouth: "wavy", sweat: true, eyes: "wink" },
    scared: { mouth: "wavy", tears: true },
    hurt: { eyes: "wince", brow: 1.2, mouth: "tongue" },
    startled: { mouth: "tongue", brow: 0.4 },
    smug: { eyes: "wink", brow: 1.2, mouth: "grin" },
    grin: { eyes: "wince", brow: 1.2 },
  },
  // Small, and knows exactly how hot it is
  phet: {
    calm: { brow: 1.2, mouth: "laugh" },
    nervous: { brow: 1, wide: 1.05, pupil: 0.7, mouth: "grit" },
    scared: { brow: 0.4, wide: 1.4, mouth: "gasp", steam: true },
    hurt: { brow: 1.3, mouth: "grit", steam: true },
    startled: { brow: 1.2, pupil: 0.5, mouth: "grin" },
    smug: { eyes: "happy", brow: 1.4, mouth: "tongue", steam: true },
    grin: { brow: 1.7, steam: true, mouth: "laugh" },
  },
  // Never ripe, always proud
  papaya: {
    calm: { lid: "#8cc04c", brow: 0.9, mouth: "grin" },
    nervous: { lid: "#8cc04c", brow: -0.4, wide: 1.1, mouth: "flat", sweat: true },
    hurt: { eyes: "open", wide: 1.35, pupil: 0.5, brow: -0.8, mouth: "grit" },
    startled: { wide: 1.2, brow: 0.4, mouth: "gasp", blush: PINK },
    smug: { eyes: "shut", brow: 1.1, mouth: "laugh", sparkle: true },
    grin: { lid: "#8cc04c", brow: 1.3 },
  },
  // Huge, heavy and slow to see what goes on
  jackfruit: {
    calm: { apart: 0.2, brow: 0.8, mouth: "grit" },
    nervous: { apart: 0.25, brow: 0, pupil: 0.8, mouth: "wavy" },
    hurt: { eyes: "open", apart: 0.4, pupil: 0.5, brow: 1.2, mouth: "gasp", stars: true },
    startled: { apart: 0.3, wide: 1.1, brow: 0.5, mouth: "flat" },
    smug: { eyes: "happy", brow: 0.6, mouth: "laugh", bubbles: true },
    grin: { apart: 0.2, brow: 1.1, mouth: "grit" },
  },
};

// How much of the pull it takes to make a foe nervous, where it is not `SHY`
const NERVES = { onion: 0.3, garlic: 0.85, chili: 0.45, kheua: 0.4, phet: 0.75 };

const TIMES = { hurt: 0.7, startled: 0.9, smug: 1.8, cheer: 1.3 };
const SHY = 0.55; // how much of the pull makes foes nervous
const CLOSE = 240; // how near a flying burger frightens them
const FALLING = 230;

// What has been felt lately: who was hurt, and what everyone has seen happen
export const createFeelings = () => ({ hurt: new Map(), health: new Map(), startled: 0, smug: 0, cheer: 0, phase: "aim", score: 0 });

export const isMoved = ({ hurt, startled, smug, cheer }) => hurt.size > 0 || startled > 0 || smug > 0 || cheer > 0;

// One frame on, with the game as it is now
export function feel(feelings, game, seconds) {
  for (const name of ["startled", "smug", "cheer"]) feelings[name] = Math.max(0, feelings[name] - seconds);
  for (const [id, left] of feelings.hurt) {
    if (left > seconds) feelings.hurt.set(id, left - seconds);
    else feelings.hurt.delete(id);
  }
  const foes = game.bodies.filter(({ kind }) => FOES.includes(kind));
  const health = new Map(foes.map((foe) => [foe.id, foe.health]));
  for (const [id, before] of feelings.health) {
    if (!health.has(id)) {
      // One of them is gone: the others start, and the burgers are glad.
      feelings.startled = TIMES.startled;
      feelings.cheer = TIMES.cheer;
      feelings.smug = 0;
    } else if (health.get(id) < before - 4) feelings.hurt.set(id, TIMES.hurt);
  }
  feelings.health = health;
  if (game.phase !== feelings.phase) {
    if (game.phase === "flying") feelings.score = game.score;
    // Nothing hit at all: they find that funny.
    else if (feelings.phase === "flying" && game.score === feelings.score) feelings.smug = TIMES.smug;
    feelings.phase = game.phase;
  }
}

export function foeMood(foe, game, feelings, pull = 0) {
  if (game.phase === "lost") return "smug";
  if (feelings.hurt.has(foe.id)) return "hurt";
  if (foe.bubble > 0 || foe.vy > FALLING) return "scared";
  const burger = game.phase === "flying" && game.bodies.find((body) => body.thrown && body.airborne);
  if (burger) {
    const [x, y] = [foe.x - burger.x, foe.y - burger.y];
    // Only one that comes nearer, not one that has gone past
    if (Math.hypot(x, y) < CLOSE + foe.r && x * (burger.vx - (foe.vx || 0)) + y * (burger.vy - (foe.vy || 0)) > 0) return foe.boss ? "nervous" : "scared";
  }
  if (feelings.startled > 0) return "startled";
  if (feelings.smug > 0) return "smug";
  const weak = foe.health < foe.maxHealth * 0.4;
  if (weak || (!foe.boss && pull > (NERVES[foe.kind] ?? SHY))) return "nervous";
  return foe.boss && pull > SHY ? "grin" : "calm";
}

// `place`: "fork" for the next one, "queue" for those that wait, or the body that flies
export function burgerMood(place, game, feelings, pull = 0) {
  if (game.phase === "won") return "cheer";
  if (game.phase === "lost") return "sad";
  if (place === "fork") return pull > 0.72 ? "strain" : pull > 0.1 ? "ready" : feelings.cheer > 0 ? "cheer" : "calm";
  if (place === "queue") return feelings.cheer > 0 ? "cheer" : pull > 0.72 ? "startled" : "calm";
  if (!place.airborne) return "dizzy";
  return game.ready ? "thrilled" : "fierce";
}

// Where the eyes go: from one place to another, in the turned picture of who looks
export function gaze({ x, y, a = 0 }, to) {
  const [dx, dy] = [to.x - x, to.y - y];
  const far = Math.hypot(dx, dy) || 1;
  const reach = 0.42 * Math.min(1, far / 60);
  return [((dx * Math.cos(a) + dy * Math.sin(a)) / far) * reach, ((dy * Math.cos(a) - dx * Math.sin(a)) / far) * reach];
}

// Every beat some of them blink: `seed` tells them apart.
export const blinks = (seed, beat) => (seed * 7 + beat * 3) % 5 === 0;

export const pullOf = ({ dx, dy }) => Math.hypot(dx, dy) / SLING.reach;

// Who someone is among CHARACTERS
export const nameOf = ({ kind, type, boss }) => type ?? (boss && CHARACTERS[`${kind}-boss`] ? `${kind}-boss` : kind);

// The face of a mood, as this character makes it
export const faceFor = (mood, who = "", more = {}) => ({ ...FACES[mood], ...CHARACTERS[who]?.[mood], ...more });

// Which foes and burgers there are to have a face
export const hasFace = ({ kind }) => kind === "burger" || FOES.includes(kind);
export const seedOf = ({ id, type }) => id ?? Object.keys(BURGERS).indexOf(type);
