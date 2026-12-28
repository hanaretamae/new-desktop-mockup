// Movies of Sloppy Burger, told without a word. Before the first episode the golden sauce is
// stolen at night, and the burgers find a fork and a rubber band; before the second the count
// takes the sauce and a friend along to the big kitchen, and a can of soda goes after them.
import { drawBody, drawBottle, drawBurger, drawKitchen, drawPlace, line, shape } from "./burger-art.js";
import { faceFor } from "./burger-faces.js";
import { fourthMovies } from "./burger-fourth-story.js";
import { hardMovies, movieHelpers } from "./burger-hard-story.js";
import { laosMovies } from "./burger-laos-story.js";
import { STORIES } from "./burger-scenes.js";
import { WORLD } from "./burger.js";
import { clamp } from "../numbers.js";

const FLOOR = WORLD.ground + 14;

const ease = (value) => clamp(value) ** 2 * (3 - 2 * clamp(value));
const hop = (time, height, pace = 6) => Math.abs(Math.sin(time * pace)) * height;

const FAMILY = [["chicken", 250, 36], ["cheese", 350, 40], ["classic", 610, 46], ["big", 730, 54]];

function burger(ctx, type, x, r, up = 0, squash = 1, turn = 0, mood = "calm") {
  ctx.save();
  ctx.translate(x, FLOOR - up);
  ctx.scale(2 - squash, squash);
  drawBurger(ctx, type, 0, -r, r, turn, { face: faceFor(mood, type) });
  ctx.restore();
}

function foe(ctx, kind, x, r, up = 0, turn = 0, mood = "calm") {
  drawBody(ctx, { kind, x, y: FLOOR - r - up, r, a: turn, layers: 1, cloves: 1, health: 1, maxHealth: 1 }, { face: faceFor(mood, kind) });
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

// ---------- The first movie ----------

const ACTS = [
  // A sunny day around the golden sauce
  (ctx, time) => {
    plate(ctx);
    drawBottle(ctx, 480, FLOOR - 58 - hop(time, 5, 3), 48, time);
    FAMILY.forEach(([type, x, r], index) => {
      const up = hop(time + index * 0.35, 30, 5);
      burger(ctx, type, x, r, up, up < 5 ? 0.86 : 1.04, 0, "cheer");
    });
  },
  // Night. Thieves on tiptoe, and off they run with it.
  (ctx, time) => {
    plate(ctx);
    FAMILY.forEach(([type, x, r], index) => burger(ctx, type, x < 480 ? x - 90 : x - 480 + 60, r * 0.9, 0, 0.88 + Math.sin(time * 2 + index) * 0.05, 0.08, "asleep"));
    const come = ease(time / 2);
    const go = ease((time - 2.7) / 1.8);
    const x = 1060 - come * 480 + go * 560;
    const steps = time < 2 || time > 2.7 ? hop(time, go > 0 ? 22 : 9, go > 0 ? 13 : 7) : 0;
    foe(ctx, "eggplant", x + 92, 52, steps, go > 0 ? 0.14 : -0.06, go > 0 ? "smug" : "calm");
    foe(ctx, "onion", x + 190, 32, hop(time + 0.2, 10, 8), 0, go > 0 ? "smug" : "calm");
    foe(ctx, "pickle", x, 34, steps, go > 0 ? 0.3 : 0, go > 0 ? "smug" : "calm");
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
      burger(ctx, type, x, r, jump, awake ? (angry ? 1.05 : 0.94) : 0.86 + Math.sin(time * 3) * 0.03, 0, angry ? "fierce" : time > 1.5 ? "worried" : awake ? "startled" : "asleep");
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
    drawBigFork(ctx, x, lift, bend);
    const seat = { x: x - pull * 230, y: FLOOR - 226 + pull * 76 };
    const jump = clamp((time - 1.1) / 0.8);
    const shake = pull > 0.95 ? Math.sin(time * 70) * 3 : 0;
    if (time > 0.7) line(ctx, "#c23a2c", 13, () => {
      ctx.moveTo(x + 52 - bend, FLOOR - 230);
      ctx.lineTo(seat.x + shake, seat.y + 6);
      ctx.lineTo(x - 52 - bend, FLOOR - 230);
    });
    const from = { x: 760, y: FLOOR - 46 };
    drawBurger(ctx, "classic", from.x + (seat.x - from.x) * jump + shake, from.y + (seat.y - from.y) * jump - Math.sin(jump * Math.PI) * 130, 46, jump * -6.28, { face: faceFor(pull > 0.5 ? "strain" : "ready", "classic") });
    for (const [type, at, r] of [["chicken", 110, 34], ["cheese", 700, 38], ["big", 840, 52]]) burger(ctx, type, at, r, hop(time + at, 18, 7), 1, 0, "cheer");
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
    foe(ctx, "eggplant", x + fear, 40, 0, 0, near > 0.1 ? "scared" : "calm");
    foe(ctx, "pickle", x - fear, 28, 144, 0, near > 0.1 ? "scared" : "calm");
    drawBottle(ctx, x + 8, FLOOR - 246 - 40, 40, time);
    const size = 62 - near * 8;
    drawBurger(ctx, "classic", 250 + near * 210 + Math.sin(time * 9) * 6, 270 - Math.sin(clamp(time / 3.4) * Math.PI) * 90, size, 0.16 + Math.sin(time * 14) * 0.08, { face: faceFor("fierce", "classic") });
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
      drawBurger(ctx, "classic", 480, 280, 120 * back, Math.sin(time * 5) * 0.12, { face: faceFor("cheer", "classic") });
      drawBottle(ctx, 700, 270 + Math.sin(time * 6) * 8, 64 * back, time);
    }
  },
];

// ---------- The second movie ----------

const CREW = [["cheese", 610, 40], ["classic", 720, 46], ["big", 180, 52], ["fish", 850, 40]];

function count(ctx, x, y, r, time, mood, turn = 0) {
  const flap = Math.sin(time * 13);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  for (const side of [-1, 1]) shape(ctx, "#2a1530", () => {
    ctx.moveTo(side * r * 0.4, -r * 0.5);
    ctx.quadraticCurveTo(side * r * 1.6, -r * (1.5 + flap * 0.8), side * r * 2.9, -r * (0.5 + flap * 1.2));
    ctx.quadraticCurveTo(side * r * 2.3, -r * (0.1 + flap * 0.7), side * r * 2.1, r * (0.5 - flap * 0.6));
    ctx.quadraticCurveTo(side * r * 1.6, r * (0.1 - flap * 0.4), side * r * 1.3, r * (0.8 - flap * 0.3));
    ctx.quadraticCurveTo(side * r * 0.9, r * 0.4, side * r * 0.4, r * 0.8);
    ctx.closePath();
  }, "#12060f", 3);
  drawBody(ctx, { kind: "garlic", boss: true, cloves: 1, x: 0, y: 0, r, a: 0, layers: 1, health: 1, maxHealth: 1 }, { clock: time, face: faceFor(mood, "garlic-boss") });
  ctx.restore();
}

function chef(ctx, x, y, r, time, mood, turn = 0) {
  drawBody(ctx, { kind: "pumpkin", boss: true, x, y, r, a: turn, layers: 1, health: 1, maxHealth: 1 }, { clock: time, face: faceFor(mood, "pumpkin") });
}

// The fork that throws burgers, `lift` above its place
function drawBigFork(ctx, x, lift, bend = 0, [dark, light] = ["#4d5a66", "#dfe7ee"]) {
  for (const [color, width] of [[dark, 26], [light, 16]]) line(ctx, color, width, () => {
    ctx.moveTo(x, FLOOR + 10 + lift);
    ctx.quadraticCurveTo(x, FLOOR - 70 + lift, x - bend * 0.4, FLOOR - 130 + lift);
    for (const side of [-1, 1]) {
      ctx.moveTo(x - bend * 0.4, FLOOR - 130 + lift);
      ctx.quadraticCurveTo(x + side * 52 - bend * 0.5, FLOOR - 130 + lift, x + side * 52 - bend, FLOOR - 240 + lift);
    }
  });
}

function bunting(ctx, time) {
  const at = (part) => [-300 + part * 1560, 70 + Math.sin(part * Math.PI * 4 + Math.PI / 2) ** 2 * -46 + 40];
  line(ctx, "#5a2a1c", 3, () => {
    for (let step = 0; step <= 80; step += 1) ctx.lineTo(...at(step / 80));
  });
  for (let flag = 0; flag < 26; flag += 1) {
    const [x, y] = at((flag + 0.5) / 26);
    const sway = Math.sin(time * 4 + flag) * 5;
    shape(ctx, ["#e8402f", "#ffc928", "#7fcb45", "#5fb8dc"][flag % 4], () => {
      ctx.moveTo(x - 15, y);
      ctx.lineTo(x + 15, y);
      ctx.lineTo(x + sway, y + 34);
      ctx.closePath();
    });
  }
}

// Puffs of foam or steam that leave a place in a direction
function puffs(ctx, x, y, [dx, dy], time, { count: amount = 14, size = 20, far = 260, pace = 1.8, color = "#fffdf6", edge = "#cfe0ea" } = {}) {
  for (let puff = 0; puff < amount; puff += 1) {
    const way = (time * pace + puff / amount) % 1;
    const side = Math.sin(puff * 2.4) * way * size * 1.9;
    ctx.globalAlpha = 1 - way ** 3;
    shape(ctx, color, () => ctx.arc(x + dx * way * far - dy * side, y + dy * way * far + dx * side, size * (0.5 + way), 0, 7), edge, 1.5);
  }
  ctx.globalAlpha = 1;
}

// A can of soda, shaken well, is a rocket. Standing its turn is 0, and in flight its top, where
// the foam comes out, is behind. `riders` sit along it, from the back to the front.
const CAN = 4.8;
const FLYING = -2;
function drawRocket(ctx, x, y, turn, time, riders = [], foam = false) {
  const top = [Math.sin(turn), -Math.cos(turn)];
  if (foam) puffs(ctx, x + top[0] * 120, y + top[1] * 120, top, time, { size: 30, far: 420, count: 20 });
  for (const { type, mood, along, from, jump = 1 } of riders) {
    const r = 35;
    const above = 14 * CAN + r * 0.72;
    const seat = [x - top[0] * along - top[1] * above, y - top[1] * along + top[0] * above];
    const [atX, atY] = from ? [from[0] + (seat[0] - from[0]) * jump, from[1] + (seat[1] - from[1]) * jump - Math.sin(jump * Math.PI) * 150] : seat;
    drawBurger(ctx, type, atX, atY + (jump >= 1 ? Math.sin(time * 15 + along) * 2.5 : 0), r, jump * -0.32, { clock: time, face: faceFor(mood, type, { clock: time }) });
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(CAN, CAN);
  drawBody(ctx, { kind: "soda", x: 0, y: 0, a: 0, hw: 14, hh: 24, health: 1, maxHealth: 1 });
  ctx.restore();
}

function drawPot(ctx, x, time) {
  puffs(ctx, x, FLOOR - 150, [0, -1], time, { count: 7, size: 17, far: 190, pace: 0.45, color: "rgb(255 255 255 / 0.5)", edge: null });
  shape(ctx, "#8fc44a", () => ctx.ellipse(x, FLOOR - 148, 96, 17, 0, 0, 7));
  for (let bubble = 0; bubble < 4; bubble += 1) {
    const way = (time * 1.3 + bubble / 4) % 1;
    shape(ctx, "#b9e572", () => ctx.arc(x - 60 + bubble * 38, FLOOR - 148 - way * 9, 3 + way * 9, 0, 7), "#5e8f2a", 1.5);
  }
  for (const side of [-1, 1]) line(ctx, "#2b333b", 13, () => ctx.arc(x + side * 104, FLOOR - 96, 17, 0, 7));
  shape(ctx, "#5d6b78", () => {
    ctx.moveTo(x - 104, FLOOR - 150);
    ctx.quadraticCurveTo(x, FLOOR - 116, x + 104, FLOOR - 150);
    ctx.lineTo(x + 94, FLOOR - 18);
    ctx.quadraticCurveTo(x + 92, FLOOR, x + 70, FLOOR);
    ctx.lineTo(x - 70, FLOOR);
    ctx.quadraticCurveTo(x - 92, FLOOR, x - 94, FLOOR - 18);
    ctx.closePath();
  }, undefined, 3);
  line(ctx, "rgb(255 255 255 / 0.4)", 9, () => {
    ctx.moveTo(x - 78, FLOOR - 112);
    ctx.lineTo(x - 72, FLOOR - 36);
  });
}

function drawDome(ctx, x, lift) {
  shape(ctx, "rgb(205 238 250 / 0.42)", () => {
    ctx.moveTo(x - 72, FLOOR + 3 - lift);
    ctx.lineTo(x - 72, FLOOR - 74 - lift);
    ctx.arc(x, FLOOR - 74 - lift, 72, Math.PI, 0);
    ctx.lineTo(x + 72, FLOOR + 3 - lift);
    ctx.closePath();
  }, "#5f8ea3", 4);
  shape(ctx, "#cdeefa", () => ctx.arc(x, FLOOR - 156 - lift, 11, 0, 7), "#5f8ea3", 3);
  line(ctx, "rgb(255 255 255 / 0.85)", 7, () => ctx.arc(x, FLOOR - 74 - lift, 56, Math.PI * 1.08, Math.PI * 1.36));
}

// The kitchen from outside, with a light on. `x` and `y` are the middle of its window.
function drawHouse(ctx, x, y, size, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  puffs(ctx, 92, -150, [0.2, -1], time, { count: 5, size: 12, far: 90, pace: 0.6, color: "rgb(255 255 255 / 0.6)", edge: null });
  shape(ctx, "#8a4a38", () => ctx.rect(76, -150, 32, 70));
  shape(ctx, "#f3dcb4", () => ctx.rect(-120, -76, 270, 420));
  shape(ctx, "#c8432f", () => {
    ctx.moveTo(-146, -70);
    ctx.lineTo(-84, -128);
    ctx.lineTo(114, -128);
    ctx.lineTo(176, -70);
    ctx.closePath();
  });
  shape(ctx, "#7a4326", () => ctx.roundRect(-58, -50, 116, 100, 6));
  shape(ctx, "#ffe38a", () => ctx.rect(-49, -41, 98, 82));
  ctx.save();
  ctx.beginPath();
  ctx.rect(-49, -41, 98, 82);
  ctx.clip();
  const shake = size > 1 ? Math.sin(time * 45) * 1.2 : 0;
  chef(ctx, 22 + shake, 20, 22, time, size > 0.9 ? "startled" : "calm");
  drawBody(ctx, { kind: "garlic", boss: true, cloves: 1, x: -24 - shake, y: 24, r: 17, a: 0, layers: 1, health: 1, maxHealth: 1 }, { face: faceFor(size > 0.9 ? "scared" : "calm", "garlic-boss") });
  ctx.restore();
  line(ctx, "#7a4326", 5, () => {
    ctx.moveTo(0, -41);
    ctx.lineTo(0, 41);
  });
  ctx.restore();
}

const RESCUE = [
  // The sauce is back, and that calls for a party. But what is that shadow?
  (ctx, time) => {
    bunting(ctx, time);
    plate(ctx);
    const seen = time > 3.4;
    drawBottle(ctx, 480, FLOOR - 58 - (seen ? 0 : hop(time, 5, 3)), 48, time);
    [["chicken", 355, 36], ...CREW].forEach(([type, x, r], index) => {
      const up = seen ? Math.sin(clamp((time - 3.4) / 0.35) * Math.PI) * 34 : hop(time + index * 0.31, 34, 6);
      burger(ctx, type, x, r, up, up < 5 ? 0.88 : 1.04, seen ? 0 : Math.sin(time * 6 + index) * 0.1, seen ? "startled" : "cheer");
    });
    if (time < 3.4) for (let bit = 0; bit < 34; bit += 1) {
      const way = (time * 0.42 + bit * 0.137) % 1;
      ctx.save();
      ctx.translate((bit * 97) % 960 + Math.sin(time * 3 + bit) * 14, way * 480);
      ctx.rotate(time * 4 + bit);
      ctx.fillStyle = ["#e8402f", "#ffc928", "#7fcb45", "#5fb8dc", "#ff7ab0"][bit % 5];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
    // A shadow with wings comes over the cloth.
    const over = ease((time - 2.9) / 1.4);
    if (over > 0) shape(ctx, "rgb(24 8 36 / 0.5)", () => {
      const x = -280 + over * 760;
      ctx.moveTo(x, FLOOR - 14);
      for (const side of [1, -1]) for (const [at, up] of side > 0 ? [[90, -6], [250, -22], [205, 14], [150, 8], [110, 26], [60, 14]] : [[60, 14], [110, 26], [150, 8], [205, 14], [250, -22], [90, -6]]) ctx.lineTo(x + side * at, FLOOR + 14 + up);
      ctx.closePath();
    }, null);
  },
  // The count wants it. The chicken burger holds on, and is sorry for it soon.
  (ctx, time) => {
    plate(ctx);
    const come = ease((time - 0.2) / 1.2);
    const go = clamp((time - 2.7) / 1.7) ** 2;
    const tug = time > 1.4 && time < 2.7 ? 1 : 0;
    const x = -160 + come * 640 + go * 700 + tug * Math.sin(time * 24) * 6;
    const y = 90 + Math.sin(come * Math.PI * 0.5) * (FLOOR - 285) - go * 330 + tug * Math.sin(time * 17) * 8;
    const taken = time > 1.4;
    CREW.forEach(([type, at, r], index) => {
      const chase = go > 0 ? hop(time + index * 0.13, 40, 11) : 0;
      burger(ctx, type, at, r, chase, 1, 0, go > 0 ? "worried" : "startled");
    });
    const bottle = taken ? [x + 4, y + 92] : [480, FLOOR - 58];
    const hold = clamp((time - 1.35) / 0.3);
    const swing = go > 0 ? Math.sin(time * 9) * 0.4 : tug * Math.sin(time * 24) * 0.12;
    const seat = [bottle[0] - 34 - go * 26, bottle[1] + 30 + go * 32];
    drawBottle(ctx, ...bottle, 48, time);
    drawBurger(ctx, "chicken", 355 + (seat[0] - 355) * hold, FLOOR - 36 + (seat[1] - FLOOR + 36) * hold - Math.sin(hold * Math.PI) * 40, 36, swing, { face: faceFor(time < 1.35 ? "startled" : go > 0.02 ? "thrilled" : "fierce", "chicken") });
    count(ctx, x, y, 46, time, taken && go > 0 ? "smug" : tug ? "grin" : "calm", go * 0.25);
  },
  // Something is on the stove, and the chef misses just one thing.
  (ctx, time) => {
    const come = ease(time / 1.5);
    const given = ease((time - 1.7) / 0.8);
    const fall = clamp((time - 1.3) / 0.35) ** 2;
    const shut = clamp((time - 2.1) / 0.3) ** 2;
    const x = -200 + come * 580;
    const y = 120 + come * 80 + Math.sin(time * 5) * 6;
    const laugh = time > 2.7;
    const stir = Math.sin(time * 5) * 46 * (laugh ? 0 : 1);
    if (!laugh) line(ctx, "#8a5a33", 13, () => {
      ctx.moveTo(640 + stir * 0.5, FLOOR - 146);
      ctx.lineTo(712 + stir, FLOOR - 262);
    });
    drawPot(ctx, 610, time);
    chef(ctx, 820, FLOOR - 80 - (laugh ? hop(time, 16, 9) : 0), 80, time, laugh ? "smug" : time > 1.2 ? "grin" : "calm", laugh ? Math.sin(time * 9) * 0.05 : 0);
    // On the shelf it goes.
    drawBottle(ctx, x + 4 + (706 - x) * given, y + 92 - Math.sin(given * Math.PI) * 70 + (14 - y) * given, 46, time);
    shape(ctx, "#ffffff", () => ctx.ellipse(250, FLOOR + 3, 92, 11, 0, 0, 7), "#a9b6c2", 2);
    const hangs = [x - 30, y + 124];
    const lands = [250, FLOOR - 36];
    const bump = shut >= 1 ? Math.sin(time * 26) * 4 : 0;
    drawBurger(ctx, "chicken", hangs[0] + (lands[0] - hangs[0]) * fall + bump, hangs[1] + (lands[1] - hangs[1]) * fall, 36, (1 - fall) * Math.sin(time * 9) * 0.4, { face: faceFor(fall < 1 ? "thrilled" : shut < 1 ? "startled" : "sad", "chicken") });
    if (time > 1.7) drawDome(ctx, 250, (1 - shut) * 420);
    count(ctx, x, y - (laugh ? 10 : 0), 46, time * (laugh ? 0.7 : 1), laugh ? "smug" : "grin", 0);
  },
  // Shake well before use.
  (ctx, time) => {
    const angry = time > 0.9;
    const shaking = time > 1.1 && time < 2.4 ? 1 : 0;
    const tip = ease((time - 2.5) / 0.6);
    const go = clamp((time - 4.35) / 0.45) ** 2;
    const x = 480 + shaking * Math.sin(time * 46) * 20 + go * 420;
    const y = FLOOR - 115 + tip * 4 + shaking * (Math.sin(time * 38) * 16 - 22) - go * 190;
    if (time > 4.1) puffs(ctx, x + Math.sin(FLYING) * 120, y - Math.cos(FLYING) * 120, [Math.sin(FLYING), -Math.cos(FLYING)], time, { size: 26, far: 300 });
    const riders = [["big", 180, -96], ["cheese", 720, -32], ["fish", 850, 32], ["classic", 300, 96]].map(([type, at, along], index) => {
      const jump = ease((time - 2.95 - index * 0.17) / 0.5);
      const helps = type === "big" && shaking;
      return { type, along, jump, from: [helps ? 372 + Math.sin(time * 46) * 20 : type === "big" && time >= 2.4 ? 372 : at, FLOOR - 35 - (helps ? 40 + Math.sin(time * 38) * 16 : angry ? hop(time + index * 0.1, 18, 10) : 0)], mood: jump >= 1 ? "ready" : helps ? "strain" : angry ? "fierce" : "worried" };
    });
    drawRocket(ctx, x, y, tip * FLYING, time, riders);
  },
  // To the kitchen, at full foam
  (ctx, time) => {
    const near = ease((time - 0.5) / 2.9);
    drawHouse(ctx, 830 - near * 60, 330 - near * 60, 0.35 + near ** 2 * 1.55, time);
    for (let index = 0; index < 16; index += 1) {
      const x = 1100 - ((time * 1900 + index * 211) % 1500);
      line(ctx, "rgb(255 255 255 / 0.6)", 3 + (index % 3) * 2, () => {
        ctx.moveTo(x, 30 + index * 28);
        ctx.lineTo(x + 150, 30 + index * 28);
      });
    }
    const moods = { big: "thrilled", cheese: "thrilled", fish: "thrilled", classic: "thrilled" };
    drawRocket(ctx, 340 + near * 70 + Math.sin(time * 9) * 7, 300 + Math.cos(time * 7) * 9, FLYING + Math.sin(time * 12) * 0.04, time, ["big", "cheese", "fish", "classic"].map((type, index) => ({ type, mood: moods[type], along: -96 + index * 64 })), true);
  },
  // Through the window. The glass is off, the fork is in, and it is on.
  (ctx, time) => {
    const planted = clamp((time - 1.15) / 0.22) ** 2;
    const shock = time > 1.37 && time < 1.7 ? Math.sin(time * 70) * 5 : 0;
    ctx.save();
    ctx.translate(0, shock);
    drawPot(ctx, 600, time);
    const angry = time > 1.9;
    chef(ctx, 830, FLOOR - 80 - (angry ? hop(time, 12, 12) : 0), 80, time, angry ? "grin" : "startled");
    drawBottle(ctx, 710, 106, 46, time);
    count(ctx, 620, 235 + Math.sin(time * 5) * 7, 44, time, angry ? "grin" : "startled");
    drawBigFork(ctx, 400, (1 - planted) * -620);
    [["fish", 40, 36], ["big", 128, 48], ["cheese", 222, 38], ["chicken", 306, 34]].forEach(([type, x, r], index) => {
      const free = type === "chicken" && time < 2.3;
      burger(ctx, type, x, r, free || angry ? hop(time + index * 0.12, free ? 44 : 14, 10) : 0, 1, 0, free ? "cheer" : angry ? "fierce" : "ready");
    });
    const mount = ease((time - 1.8) / 0.5);
    if (time > 1.5) drawBurger(ctx, "classic", 480 - mount * 80, FLOOR - 46 - mount * 170 - Math.sin(mount * Math.PI) * 90, 46, mount * -6.28, { clock: time, face: faceFor(mount < 1 ? "ready" : "fierce", "classic") });
    // Shards of the dome
    if (time < 2) for (let shard = 0; shard < 12; shard += 1) {
      const out = Math.max(0, time - 0.55) * (0.7 + (shard % 4) * 0.2);
      const [x, y] = [300 + Math.cos(shard * 2.1) * out * 260, FLOOR - 110 - Math.sin(shard * 1.3 + 1) ** 2 * out * 420 + out * out * 420];
      if (y < FLOOR + 40) shape(ctx, "rgb(205 238 250 / 0.85)", () => {
        ctx.moveTo(x, y - 12);
        ctx.lineTo(x + 10, y + 7);
        ctx.lineTo(x - 8, y + 5);
        ctx.closePath();
      }, "#5f8ea3", 1.5);
    }
    ctx.restore();
    // At first there is nothing but foam, and that runs down.
    if (time < 1.2) {
      const grown = 1 - (1 - clamp(time / 0.3)) ** 3;
      const down = clamp((time - 0.35) / 0.85) ** 1.6 * 1400;
      for (let blob = 0; blob < 40; blob += 1) {
        const [x, y] = [480 + Math.cos(blob * 2.4) * Math.sqrt(blob / 40) * 900 * grown, 250 + Math.sin(blob * 2.4) * Math.sqrt(blob / 40) * 620 * grown + down * (1 + (blob % 5) * 0.12)];
        shape(ctx, blob % 3 ? "#fffdf6" : "#eef6fa", () => ctx.arc(x, y, 190 * grown, 0, 7), null);
      }
    }
  },
];

// The movies, by episode: what happens in each scene and where. From the third to the last all
// have the same cuts: melt, melt, then off and crash.
const HELPERS = { FLOOR, clamp, ease, hop, burger, foe, plate, puffs, drawBigFork, tear, ...movieHelpers({ FLOOR, clamp, ease, drawBigFork }) };
const MOVIES = [
  { acts: ACTS, places: [[drawPlace, "day"], [drawPlace, "night"], [drawPlace, "day"], [drawPlace, "day"], [drawPlace, "day"], [drawPlace, "day"]] },
  { acts: RESCUE, places: [[drawPlace, "dusk"], [drawPlace, "dusk"], [drawKitchen, "dusk"], [drawPlace, "dusk"], [drawPlace, "night"], [drawKitchen, "dusk"]] },
  null,
  ...laosMovies(HELPERS),
  null,
  ...hardMovies(HELPERS),
  ...fourthMovies(HELPERS),
];

// Between scenes something thick runs down over the picture and off again, so
// the eye always has something that moves on. `part` goes from 0 (above the
// picture) over 1 (covers it) to 2 (gone at the bottom).
export const MELT_SECONDS = 0.62;
const MELTS = { cheese: ["#ffc53a", "#ffe08a", "#e39a16"], sauce: ["#d8321f", "#ff7a5c", "#a81f12"], river: ["#3fb6b8", "#c9f5f0", "#1c7d86"], jaew: ["#8f2414", "#d8603a", "#5a120a"], frost: ["#c4e9f7", "#ffffff", "#6fb4d6"], brine: ["#3f9ab8", "#d3f1f4", "#1f6078"] };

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

// Draws a movie at a time into the given part of the world.
export function drawStory(ctx, story, time, left, top, right, bottom) {
  const scenes = STORIES[story];
  const now = Math.min(time, scenes.at(-1) - 0.01);
  const index = scenes.findIndex((end) => now < end);
  const start = index ? scenes[index - 1] : 0;
  const since = now - start;
  const rest = scenes[index] - now;
  const { acts, places, melts: [between, last] = ["cheese", "sauce"] } = MOVIES[story];
  // `scroll` says how far the place has gone past.
  const [draw, light, scroll] = places[index];
  const gone = scroll?.(since) ?? 0;
  ctx.save();
  ctx.translate(-gone, 0);
  draw(ctx, left + gone, top, right + gone, bottom, light);
  ctx.restore();
  ctx.lineCap = ctx.lineJoin = "round";
  acts[index](ctx, since);
  // From the sling to the crash it cuts. The last melt runs off over the stages
  // (burger-view.js).
  const area = [left, top, right, bottom];
  if ((index < 3 || index === 5) && rest < MELT_SECONDS) drawMelt(ctx, 1 - rest / MELT_SECONDS, area, index === 5 ? last : between);
  else if (index > 0 && index < 4) drawMelt(ctx, 1 + since / MELT_SECONDS, area, between);
}

// Without motion the scenes stand still, each at its clearest moment.
export function stillTime(story, time) {
  const scenes = STORIES[story];
  const index = scenes.findIndex((end) => time < end);
  if (index < 0) return time;
  const start = index ? scenes[index - 1] : 0;
  return start + (scenes[index] - start) * 0.72;
}
