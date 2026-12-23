// The opening of Sloppy Burger, told without a word: the golden sauce is
// stolen at night, and the burgers find a fork and a rubber band.
import { drawBody, drawBottle, drawBurger, drawPlace, line, shape } from "./burger-art.js";
import { SCENES } from "./burger-scenes.js";
import { WORLD } from "./burger.js";

const FLOOR = WORLD.ground + 14;
export const STORY_LENGTH = SCENES.at(-1);

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => clamp(value) ** 2 * (3 - 2 * clamp(value));
const hop = (time, height, pace = 6) => Math.abs(Math.sin(time * pace)) * height;

const FAMILY = [["chicken", 250, 36], ["cheese", 350, 40], ["classic", 610, 46], ["big", 730, 54]];

function burger(ctx, type, x, r, up = 0, squash = 1, turn = 0) {
  ctx.save();
  ctx.translate(x, FLOOR - up);
  ctx.scale(2 - squash, squash);
  drawBurger(ctx, type, 0, -r, r, turn);
  ctx.restore();
}

function foe(ctx, kind, x, r, up = 0, turn = 0) {
  drawBody(ctx, { kind, x, y: FLOOR - r - up, r, a: turn, layers: 1, health: 1, maxHealth: 1 });
}

function plate(ctx) {
  shape(ctx, "#c9d3dc", () => ctx.ellipse(480, FLOOR + 4, 92, 15, 0, 0, 7));
  shape(ctx, "#ffffff", () => ctx.ellipse(480, FLOOR, 78, 10, 0, 0, 7), "#a9b6c2", 1.5);
}

function tear(ctx, x, y, time) {
  const way = (time * 1.3) % 1;
  shape(ctx, "#7fd0ff", () => ctx.ellipse(x, y + way * 50, 4, 7, 0, 0, 7), "#2f7fb5", 1.2);
}

function tower(ctx, x) {
  const box = (kind, at, bottom, w, h) => drawBody(ctx, { kind, x: x + at, y: FLOOR - bottom - h / 2, a: 0, hw: w / 2, hh: h / 2, health: 1, maxHealth: 1 });
  for (const at of [-60, 60]) box("wafer", at, 0, 22, 120);
  box("cheese", 0, 120, 170, 24);
  for (const at of [-44, 44]) box("wafer", at, 144, 20, 84);
  box("wafer", 0, 228, 132, 18);
}

const ACTS = [
  // A sunny day around the golden sauce
  (ctx, time) => {
    plate(ctx);
    drawBottle(ctx, 480, FLOOR - 58 - hop(time, 5, 3), 48, time);
    FAMILY.forEach(([type, x, r], index) => {
      const up = hop(time + index * 0.35, 30, 5);
      burger(ctx, type, x, r, up, up < 5 ? 0.86 : 1.04);
    });
  },
  // Night. Thieves on tiptoe, and off they run with it.
  (ctx, time) => {
    plate(ctx);
    FAMILY.forEach(([type, x, r], index) => burger(ctx, type, x < 480 ? x - 90 : x - 480 + 60, r * 0.9, 0, 0.88 + Math.sin(time * 2 + index) * 0.05, 0.08));
    const come = ease(time / 2);
    const go = ease((time - 2.7) / 1.8);
    const x = 1060 - come * 480 + go * 560;
    const steps = time < 2 || time > 2.7 ? hop(time, go > 0 ? 22 : 9, go > 0 ? 13 : 7) : 0;
    foe(ctx, "eggplant", x + 92, 52, steps, go > 0 ? 0.14 : -0.06);
    foe(ctx, "onion", x + 190, 32, hop(time + 0.2, 10, 8));
    foe(ctx, "pickle", x, 34, steps, go > 0 ? 0.3 : 0);
    const held = ease((time - 2.1) / 0.5);
    drawBottle(ctx, 480 + go * 560 + held * 100 * (1 - go), FLOOR - 58 - held * 60 - steps, 48, time);
  },
  // Morning: an empty plate, tears, and then enough of that.
  (ctx, time) => {
    plate(ctx);
    const awake = time > 1;
    const angry = time > 2.7;
    FAMILY.forEach(([type, x, r], index) => {
      const jump = awake && time < 1.5 ? Math.sin(((time - 1) / 0.5) * Math.PI) * 60 : angry ? hop(time + index * 0.1, 22, 11) : 0;
      burger(ctx, type, x, r, jump, awake ? (angry ? 1.05 : 0.94) : 0.86 + Math.sin(time * 3) * 0.03);
      if (time > 1.5 && !angry) for (const side of [-1, 1]) tear(ctx, x + side * r * 0.42, FLOOR - r * 1.1, time + index * 0.3 + side * 0.2);
    });
    if (awake && time < 1.7) for (const turn of [-2.4, -1.9, -1.24, -0.74]) line(ctx, "#ffdf4a", 9, () => {
      ctx.moveTo(480 + Math.cos(turn) * 70, FLOOR - 20 + Math.sin(turn) * 70);
      ctx.lineTo(480 + Math.cos(turn) * 120, FLOOR - 20 + Math.sin(turn) * 120);
    });
  },
  // A fork, a rubber band, and one who climbs in
  (ctx, time) => {
    const planted = ease(time / 0.6);
    const pull = ease((time - 2.2) / 1.7);
    const x = 470;
    const bend = pull * 44;
    const lift = (1 - planted) * -420;
    for (const [color, width] of [["#4d5a66", 26], ["#dfe7ee", 16]]) line(ctx, color, width, () => {
      ctx.moveTo(x, FLOOR + 10 + lift);
      ctx.quadraticCurveTo(x, FLOOR - 70 + lift, x - bend * 0.4, FLOOR - 130 + lift);
      for (const side of [-1, 1]) {
        ctx.moveTo(x - bend * 0.4, FLOOR - 130 + lift);
        ctx.quadraticCurveTo(x + side * 52 - bend * 0.5, FLOOR - 130 + lift, x + side * 52 - bend, FLOOR - 240 + lift);
      }
    });
    const seat = { x: x - pull * 230, y: FLOOR - 226 + pull * 76 };
    const jump = clamp((time - 1.1) / 0.8);
    const shake = pull > 0.95 ? Math.sin(time * 70) * 3 : 0;
    if (time > 0.7) line(ctx, "#c23a2c", 13, () => {
      ctx.moveTo(x + 52 - bend, FLOOR - 230);
      ctx.lineTo(seat.x + shake, seat.y + 6);
      ctx.lineTo(x - 52 - bend, FLOOR - 230);
    });
    const from = { x: 760, y: FLOOR - 46 };
    drawBurger(ctx, "classic", from.x + (seat.x - from.x) * jump + shake, from.y + (seat.y - from.y) * jump - Math.sin(jump * Math.PI) * 130, 46, jump * -6.28);
    for (const [type, at, r] of [["chicken", 110, 34], ["cheese", 700, 38], ["big", 840, 52]]) burger(ctx, type, at, r, hop(time + at, 18, 7));
  },
  // Up, up and towards the thieves
  (ctx, time) => {
    for (let index = 0; index < 16; index += 1) {
      const x = 1100 - ((time * 1700 + index * 211) % 1300);
      line(ctx, "rgb(255 255 255 / 0.75)", 3 + (index % 3) * 2, () => {
        ctx.moveTo(x, 40 + index * 27);
        ctx.lineTo(x + 150, 40 + index * 27);
      });
    }
    const near = ease((time - 1.4) / 1.9);
    tower(ctx, 1150 - near * 440);
    const x = 1150 - near * 440;
    const fear = Math.sin(time * 40) * 3 * near;
    foe(ctx, "eggplant", x + fear, 40);
    foe(ctx, "pickle", x - fear, 28, 144);
    drawBottle(ctx, x + 8, FLOOR - 246 - 40, 40, time);
    const size = 62 - near * 8;
    drawBurger(ctx, "classic", 250 + near * 210 + Math.sin(time * 9) * 6, 270 - Math.sin(clamp(time / 3.4) * Math.PI) * 90, size, 0.16 + Math.sin(time * 14) * 0.08);
  },
  // Splat!
  (ctx, time) => {
    const grown = 1 - (1 - clamp(time / 0.5)) ** 3;
    shape(ctx, "#d8321f", () => {
      for (let step = 0; step <= 72; step += 1) {
        const turn = (step / 72) * Math.PI * 2;
        const r = grown * (560 + Math.sin(turn * 11) * 90 + Math.sin(turn * 5 + 1) * 60);
        ctx.lineTo(480 + Math.cos(turn) * r, 250 + Math.sin(turn) * r);
      }
    }, null);
    const back = ease((time - 0.55) / 0.4);
    if (back > 0) {
      drawBurger(ctx, "classic", 480, 280, 120 * back, Math.sin(time * 5) * 0.12);
      drawBottle(ctx, 700, 270 + Math.sin(time * 6) * 8, 64 * back, time);
    }
  },
];

// Between scenes something thick runs down over the picture and off again, so
// the eye always has something that moves on. `part` goes from 0 (above the
// picture) over 1 (covers it) to 2 (gone at the bottom).
export const MELT_SECONDS = 0.62;
const MELTS = { cheese: ["#ffc53a", "#ffe08a", "#e39a16"], sauce: ["#d8321f", "#ff7a5c", "#a81f12"] };

// How far it hangs down at a place, 0 to 1: round drips of unlike length
const DRIP = 74;
const LENGTHS = [0.55, 1, 0.35, 0.8, 0.45, 0.95, 0.6, 0.3];
export function drip(x) {
  const column = Math.floor(x / DRIP);
  const side = (x / DRIP - column) * 2 - 1;
  return LENGTHS[((column % LENGTHS.length) + LENGTHS.length) % LENGTHS.length] * Math.sqrt(1 - side ** 4);
}

export function drawMelt(ctx, part, [left, top, right, bottom], kind = "cheese") {
  if (part <= 0 || part >= 2) return;
  const [body, shine, rim] = MELTS[kind];
  const hang = 120;
  const way = bottom - top + hang + 20;
  const steps = Math.ceil((right - left) / 6);
  const at = (step) => left + ((right - left) * step) / steps;
  // Drips in front; the end that follows is only a soft wave.
  const front = part < 1 ? (x) => top - hang - 10 + ease(part) * way + drip(x) * hang : () => bottom + 20;
  const back = part > 1 ? (x) => top - 30 + ease(part - 1) * (way + 40) + Math.sin(x / 90) * 16 + Math.sin(x / 37 + 1) * 5 : () => top - 20;
  ctx.beginPath();
  for (let step = 0; step <= steps; step += 1) ctx.lineTo(at(step), back(at(step)));
  for (let step = steps; step >= 0; step -= 1) ctx.lineTo(at(step), front(at(step)));
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  // A lit upper side and a darker lip, so that it looks thick
  for (const [color, width, along, off] of [[rim, 9, front, -4], [shine, 9, back, 4]]) {
    line(ctx, color, width, () => {
      for (let step = 0; step <= steps; step += 1) ctx.lineTo(at(step), along(at(step)) + off);
    });
  }
}

// Draws the opening at a time into the given part of the world.
export function drawStory(ctx, time, left, top, right, bottom) {
  const now = Math.min(time, STORY_LENGTH - 0.01);
  const index = SCENES.findIndex((end) => now < end);
  const start = index ? SCENES[index - 1] : 0;
  const since = now - start;
  const rest = SCENES[index] - now;
  drawPlace(ctx, left, top, right, bottom, index === 1 ? "night" : "day");
  ctx.lineCap = ctx.lineJoin = "round";
  ACTS[index](ctx, since);
  // From the sling to the crash it cuts. The last melt runs off over the stages
  // (burger-view.js).
  const area = [left, top, right, bottom];
  if ((index < 3 || index === 5) && rest < MELT_SECONDS) drawMelt(ctx, 1 - rest / MELT_SECONDS, area, index === 5 ? "sauce" : "cheese");
  else if (index > 0 && index < 4) drawMelt(ctx, 1 + since / MELT_SECONDS, area);
}

// Without motion the scenes stand still, each at its clearest moment.
export function stillTime(time) {
  const index = SCENES.findIndex((end) => time < end);
  if (index < 0) return time;
  const start = index ? SCENES[index - 1] : 0;
  return start + (SCENES[index] - start) * 0.72;
}
