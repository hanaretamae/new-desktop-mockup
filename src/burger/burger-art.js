// Pictures of everything in Sloppy Burger, painted on a canvas. Each round
// thing is drawn as if its radius were 20 and scaled from there.
import { blinks, faceFor } from "./burger-faces.js";
import { freezerArt } from "./burger-freezer.js";
import { galleyArt } from "./burger-galley.js";
import { laosArt } from "./burger-laos-art.js";
import { TILT, WORLD, tiltOf } from "./burger.js";

const INK = "#3a1d12";
const TURN = Math.PI * 2;

// The game of Laos is painted in another manner: every form is a piece of silk with folds of light and shade and a fine
// weave, and a gold thread runs in its outline. `paintFor` chooses the manner and returns the one before.
let manner = "sloppy";
export function paintFor(game) {
  const before = manner;
  manner = game;
  return before;
}

const THREAD = "#f1c766";
let weave = null;
function silk(ctx) {
  if (!weave) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 16;
    const threads = tile.getContext("2d");
    for (const [x, y, wide, high, color] of [[0, 0, 7, 3, "rgb(255 255 255 / 0.3)"], [8, 8, 7, 3, "rgb(255 255 255 / 0.3)"], [8, 1, 3, 6, "rgb(50 10 60 / 0.18)"], [0, 9, 3, 6, "rgb(50 10 60 / 0.18)"]]) {
      threads.fillStyle = color;
      threads.fillRect(x, y, wide, high);
    }
    weave = ctx.createPattern(tile, "repeat");
    weave.setTransform(new DOMMatrix().scale(0.17));
  }
  return weave;
}

function folds(ctx, draw, width) {
  ctx.save();
  ctx.clip();
  ctx.fillStyle = silk(ctx);
  ctx.fill();
  ctx.lineJoin = "round";
  for (const [color, wide, x, y] of [["rgb(62 12 70 / 0.24)", 6.4, -1.1, -1.5], ["rgb(62 12 70 / 0.2)", 3, -0.5, -0.8], ["rgb(255 248 218 / 0.6)", 2.6, 0.9, 1.1]]) {
    ctx.save();
    ctx.translate(x * width, y * width);
    ctx.beginPath();
    draw();
    ctx.restore();
    ctx.strokeStyle = color;
    ctx.lineWidth = wide * width;
    ctx.stroke();
  }
  ctx.restore();
  // Whoever called goes on with the path of the form.
  ctx.beginPath();
  draw();
}

export function shape(ctx, fill, draw, stroke = INK, width = 2) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  if (!stroke) return;
  const silken = manner === "laos" && width >= 1.8;
  if (silken) folds(ctx, draw, width);
  ctx.strokeStyle = silken && stroke === INK ? "#35103c" : stroke;
  ctx.lineWidth = silken ? width * 1.35 : width;
  ctx.stroke();
  if (!silken) return;
  ctx.strokeStyle = THREAD;
  ctx.lineWidth = width * 0.42;
  ctx.stroke();
}

export function line(ctx, color, width, draw) {
  ctx.beginPath();
  draw();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

const dot = (ctx, fill, x, y, rx, ry = rx, turn = 0, stroke = null, width = 1.6) => shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, turn, 0, TURN), stroke, width);

function glow(ctx, x, y, r, light, dark) {
  const paint = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15);
  paint.addColorStop(0, light);
  paint.addColorStop(1, dark);
  return paint;
}

// The face of what is being drawn, one of burger-faces.js. drawBody sets it.
let face = {};

// A star with five points, or a glint with four
function star(ctx, x, y, r, fill, stroke = null, points = 5) {
  shape(ctx, fill, () => {
    for (let tip = 0; tip < points * 2; tip += 1) ctx.lineTo(x + Math.sin((tip * Math.PI) / points) * r * (tip % 2 ? (points === 4 ? 0.28 : 0.44) : 1), y - Math.cos((tip * Math.PI) / points) * r * (tip % 2 ? (points === 4 ? 0.28 : 0.44) : 1));
    ctx.closePath();
  }, stroke, 0.9);
}

// brow: how far the inner ends of the brows are pulled down; 0 has none.
function eyes(ctx, x, y, size, { brow = 0, ink = "#24130c", lid = "", look = -0.2 } = {}) {
  const { eyes: chosen = "open", wide = 1, pupil = 1, gaze: to, apart = 0, shiny } = face;
  const cover = face.lid ?? lid;
  const frown = face.brow ?? brow;
  const big = size * wide;
  for (const side of [-1, 1]) {
    const at = x + side * size * 1.02;
    const kind = chosen === "wink" ? (side > 0 ? "happy" : "open") : chosen;
    if (kind === "shut" || kind === "happy") {
      line(ctx, ink, size * 0.5, () => {
        const deep = kind === "happy" ? -1.1 : 0.7;
        ctx.moveTo(at - size * 0.8, y + size * (kind === "happy" ? 0.35 : 0));
        ctx.quadraticCurveTo(at, y + size * deep, at + size * 0.8, y + size * (kind === "happy" ? 0.35 : 0));
      });
    } else if (kind === "wince") {
      line(ctx, ink, size * 0.5, () => {
        ctx.moveTo(at + side * size * 0.75, y - size * 0.7);
        ctx.lineTo(at - side * size * 0.55, y);
        ctx.lineTo(at + side * size * 0.75, y + size * 0.7);
      });
    } else {
      dot(ctx, "#ffffff", at, y, big, big * 1.08, 0, ink, size * 0.22);
      if (kind === "dizzy") {
        line(ctx, ink, size * 0.24, () => {
          for (let step = 0; step <= 22; step += 1) ctx.lineTo(at + Math.cos(step * 0.6 * side) * big * 0.034 * step, y + Math.sin(step * 0.6 * side) * big * 0.034 * step);
        });
      } else {
        const [ahead, dy] = face.look === undefined ? to || [look, 0.12] : [face.look, 0.25];
        const dx = ahead * (apart ? 0.4 : 1) + side * apart;
        dot(ctx, "#24130c", at + size * dx * wide, y + size * dy * wide, size * 0.46 * pupil);
        dot(ctx, "#ffffff", at + size * (dx * wide - 0.16 * pupil), y + size * (dy * wide - 0.22 * pupil), size * 0.15 * pupil);
        if (shiny) star(ctx, at + size * dx * wide, y + size * dy * wide, size * 0.42, "#fff3a0");
        if (cover && wide === 1) shape(ctx, cover, () => ctx.arc(at, y, size * 1.02, Math.PI * (side < 0 ? 1.12 : 0.98), Math.PI * (side < 0 ? 2.02 : 1.88)), ink, size * 0.18);
      }
    }
    if (frown) line(ctx, ink, size * 0.55, () => {
      const up = (big - size) * 0.9;
      ctx.moveTo(at + side * size * 1.05, y - up - size * (1.35 + frown * 0.3));
      ctx.lineTo(at - side * size * 0.75, y - up - size * (1.35 - frown * 0.65));
    });
  }
  if (face.blush) for (const side of [-1, 1]) dot(ctx, face.blush, x + side * size * 2.3, y + size * 1.1, size * 0.85, size * 0.5);
  if (face.tears === "stream") for (const side of [-1, 1]) shape(ctx, "#7fd0ff", () => {
    const from = x + side * size * 1.2;
    ctx.moveTo(from - size * 0.4, y + size * 0.8);
    ctx.lineTo(from + size * 0.4, y + size * 0.8);
    ctx.quadraticCurveTo(from + side * size * 0.9 + size * 0.5, y + size * 2, from + side * size * 0.8 + size * 0.45, y + size * 3.6);
    ctx.quadraticCurveTo(from + side * size * 0.8, y + size * 4.1, from + side * size * 0.8 - size * 0.45, y + size * 3.6);
    ctx.quadraticCurveTo(from + side * size * 0.5 - size * 0.4, y + size * 2, from - size * 0.4, y + size * 0.8);
  }, "#2f7fb5", 0.8);
  else if (face.tears) for (const side of [-1, 1]) dot(ctx, "#7fd0ff", x + side * size * 1.9, y + size * 1.5, size * 0.36, size * 0.6, 0, "#2f7fb5", 0.8);
}

// What else there is to see over a face: sweat, steam, glints, bubbles, or stars that go round
function extras(ctx) {
  const { clock = 0, open = 0 } = face;
  if (face.steam) for (const side of [-1, 1]) for (let puff = 0; puff < 3; puff += 1) {
    const way = (clock * 1.6 + puff / 3) % 1;
    dot(ctx, `rgb(255 255 255 / ${0.95 * (1 - way * 0.8)})`, side * (19 + way * 11), -11 - open - way * 9, 2.4 + way * 3, undefined, 0, "rgb(90 70 70 / 0.35)", 0.8);
  }
  if (face.sparkle) [[19, -17, 5], [-20, -12, 3.4]].forEach(([x, y, r], glint) => star(ctx, x, y - open, r * (0.75 + Math.sin(clock * 6 + glint * 2) * 0.25), "#fffbe0", "#c98a10", 4));
  if (face.bubbles) for (let bubble = 0; bubble < 3; bubble += 1) {
    const way = (clock * 0.7 + bubble / 3) % 1;
    dot(ctx, "rgb(200 238 255 / 0.55)", 15 + Math.sin(way * 9 + bubble) * 3, -8 - way * 24, 1.8 + bubble * 0.7, undefined, 0, "#ffffff", 1);
  }
  if (face.sweat) shape(ctx, "#8fdcff", () => {
    ctx.moveTo(-15, -21);
    ctx.quadraticCurveTo(-20, -13, -15, -12);
    ctx.quadraticCurveTo(-10, -13, -15, -21);
  }, "#2f7fb5", 1);
  if (!face.stars) return;
  for (let index = 0; index < 3; index += 1) {
    const turn = clock * 5 + (index * TURN) / 3;
    const [x, y] = [Math.cos(turn) * 17, -26 - open + Math.sin(turn) * 4];
    star(ctx, x, y, 4, "#ffd93a", "#a86a00");
  }
}

// ---------- Burgers ----------

function sauce(ctx, color, depth = 1) {
  shape(ctx, color, () => {
    ctx.moveTo(-20, 1);
    ctx.lineTo(20, 1);
    ctx.quadraticCurveTo(20, 13 * depth, 15, 12 * depth);
    ctx.quadraticCurveTo(11, 11, 10, 6);
    ctx.quadraticCurveTo(6, 5, 4, 9 * depth);
    ctx.quadraticCurveTo(1, 18 * depth, -3, 14 * depth);
    ctx.quadraticCurveTo(-5, 6, -9, 7);
    ctx.quadraticCurveTo(-12, 12 * depth, -16, 8);
    ctx.quadraticCurveTo(-19, 6, -20, 1);
  });
}

// The mouth of a burger is the burger: its lid goes up, and what is drawn from here on with it.
function gape(ctx, top) {
  const { open = 0, teeth } = face;
  if (!open) return;
  shape(ctx, "#5a1410", () => {
    ctx.moveTo(-17, top + 2);
    ctx.lineTo(-19, top - open);
    ctx.lineTo(19, top - open);
    ctx.lineTo(17, top + 2);
    ctx.quadraticCurveTo(0, top + 4, -17, top + 2);
  }, INK, 1.4);
  if (teeth) {
    shape(ctx, "#ffffff", () => ctx.rect(-14, top - open, 28, open + 1), INK, 1);
    line(ctx, INK, 0.9, () => {
      for (let x = -9; x < 14; x += 5) {
        ctx.moveTo(x, top - open);
        ctx.lineTo(x, top + 1);
      }
    });
  } else if (face.tongue) {
    // Out over the lettuce, and it flaps
    const flap = Math.sin((face.clock ?? 0) * 16) * 1.6;
    shape(ctx, "#f0705c", () => {
      ctx.moveTo(-1, top - 1);
      ctx.bezierCurveTo(-3, top + 6, -2 + flap, top + 13, 4 + flap, top + 13);
      ctx.bezierCurveTo(10 + flap, top + 13, 10, top + 6, 9, top - 1);
      ctx.closePath();
    }, INK, 1.2);
  } else if (open > 4) dot(ctx, "#f0705c", 3, top + 0.5, 8, open * 0.36);
  ctx.translate(0, -open);
}

function bun(ctx, top, light = "#ffcf7d", dark = "#e0893a") {
  gape(ctx, top);
  shape(ctx, glow(ctx, 0, top - 9, 22, light, dark), () => {
    ctx.moveTo(-20, top);
    ctx.bezierCurveTo(-22, top - 24, 22, top - 24, 20, top);
    ctx.closePath();
  });
  for (const [x, y] of [[-10, -11], [-2, -15], [8, -13], [14, -7]]) dot(ctx, "#fff3cf", x, top + y, 2, 1.2, 0.4);
}

function lettuce(ctx, y) {
  shape(ctx, "#7fcb45", () => {
    ctx.moveTo(-22, y);
    for (let x = -22; x < 22; x += 11) ctx.quadraticCurveTo(x + 5.5, y + 8, x + 11, y);
    ctx.lineTo(20, y - 4);
    ctx.lineTo(-20, y - 4);
    ctx.closePath();
  });
}

const BURGER_ART = {
  classic(ctx) {
    shape(ctx, "#e39a48", () => ctx.roundRect(-19, 9, 38, 11, [3, 3, 9, 9]));
    shape(ctx, "#6b3418", () => ctx.roundRect(-21, 3, 42, 8, 4));
    sauce(ctx, "#d8321f");
    lettuce(ctx, 0);
    bun(ctx, -2);
    eyes(ctx, 3, -8, 4.4);
  },
  // Cheese runs down on both sides, and it is in love with itself.
  cheese(ctx) {
    shape(ctx, "#e39a48", () => ctx.roundRect(-19, 10, 38, 10, [3, 3, 9, 9]));
    shape(ctx, "#6b3418", () => ctx.roundRect(-21, 4, 42, 8, 4));
    shape(ctx, "#ffc928", () => {
      ctx.moveTo(-23, -2);
      ctx.lineTo(23, -2);
      ctx.lineTo(21, 7);
      ctx.quadraticCurveTo(18, 19, 14, 9);
      ctx.lineTo(4, 5);
      ctx.quadraticCurveTo(1, 20, -4, 7);
      ctx.lineTo(-12, 6);
      ctx.quadraticCurveTo(-16, 15, -20, 6);
      ctx.closePath();
    });
    bun(ctx, -2, "#ffd98f", "#e79a3f");
    eyes(ctx, 2, -8, 4.4, { lid: "#f0a94f" });
  },
  // Crumbed fillet, a comb and a beak
  chicken(ctx) {
    ctx.translate(0, -(face.open ?? 0));
    shape(ctx, "#e8402f", () => {
      ctx.moveTo(-9, -16);
      ctx.bezierCurveTo(-13, -27, -4, -27, -3, -21);
      ctx.bezierCurveTo(-2, -30, 6, -29, 5, -21);
      ctx.bezierCurveTo(9, -27, 15, -21, 9, -14);
      ctx.closePath();
    });
    ctx.translate(0, face.open ?? 0);
    shape(ctx, "#eebc72", () => ctx.roundRect(-19, 10, 38, 10, [3, 3, 9, 9]));
    shape(ctx, "#d98a2b", () => {
      ctx.moveTo(-23, 6);
      for (let step = 0; step <= 12; step += 1) ctx.lineTo(-23 + step * 3.8, 1 + (step % 2) * 2.4);
      for (let step = 12; step >= 0; step -= 1) ctx.lineTo(-23 + step * 3.8, 12 + (step % 2) * 2.4);
      ctx.closePath();
    });
    for (const [x, y] of [[-14, 7], [-5, 9], [4, 6], [13, 9]]) dot(ctx, "#f6bd5c", x, y, 1.8);
    lettuce(ctx, 0);
    bun(ctx, -2, "#fff0cf", "#efb765");
    eyes(ctx, 4, -8, 4.2, { brow: 0.7 });
    shape(ctx, "#ffa01f", () => {
      ctx.moveTo(12, -8);
      ctx.lineTo(25, -3);
      ctx.lineTo(12, 0);
      ctx.closePath();
    });
  },
  // Two of everything, and a flag
  big(ctx) {
    ctx.translate(0, -(face.open ?? 0));
    line(ctx, "#8a5a2b", 1.6, () => {
      ctx.moveTo(-3, -17);
      ctx.lineTo(-3, -29);
    });
    shape(ctx, "#e8402f", () => {
      ctx.moveTo(-3, -30);
      ctx.lineTo(9, -26.5);
      ctx.lineTo(-3, -23);
      ctx.closePath();
    }, INK, 1.2);
    ctx.translate(0, face.open ?? 0);
    shape(ctx, "#d98a3a", () => ctx.roundRect(-19, 13, 38, 8, [2, 2, 8, 8]), INK, 1.6);
    for (const y of [8, -2]) {
      shape(ctx, "#6b3418", () => ctx.roundRect(-21, y, 42, 6, 3), INK, 1.6);
      shape(ctx, "#ffc928", () => {
        ctx.moveTo(-21, y);
        ctx.lineTo(21, y);
        ctx.lineTo(12, y + 5);
        ctx.lineTo(3, y);
        ctx.lineTo(-7, y + 5);
        ctx.lineTo(-14, y);
      }, INK, 1.2);
    }
    shape(ctx, "#eeb061", () => ctx.roundRect(-20, 3.5, 40, 5, 2), INK, 1.4);
    lettuce(ctx, -4);
    bun(ctx, -5, "#ffc56b", "#cf7428");
    eyes(ctx, 2, -10, 4, { brow: 1 });
  },
  // A crumbed fish that looks out at both ends
  fish(ctx) {
    shape(ctx, "#4fa3c7", () => {
      ctx.moveTo(-18, 5);
      ctx.quadraticCurveTo(-27, -6, -31, -5);
      ctx.quadraticCurveTo(-27, 4, -31, 14);
      ctx.quadraticCurveTo(-25, 14, -18, 8);
      ctx.closePath();
    });
    shape(ctx, "#e39a48", () => ctx.roundRect(-19, 10, 38, 10, [3, 3, 9, 9]));
    shape(ctx, "#5fb8dc", () => {
      ctx.moveTo(-20, 3);
      ctx.lineTo(20, 1);
      ctx.quadraticCurveTo(29, 5, 25, 11);
      ctx.lineTo(-20, 11);
      ctx.closePath();
    });
    line(ctx, "#2f7fa5", 1.4, () => {
      for (const x of [-12, -4, 4, 12]) {
        ctx.moveTo(x, 4);
        ctx.quadraticCurveTo(x + 4, 7, x, 10);
      }
    });
    shape(ctx, "#fff6df", () => {
      ctx.moveTo(-21, 0);
      ctx.lineTo(21, 0);
      ctx.quadraticCurveTo(17, 8, 12, 3);
      ctx.quadraticCurveTo(5, 10, 0, 3);
      ctx.quadraticCurveTo(-9, 9, -13, 3);
      ctx.quadraticCurveTo(-18, 5, -21, 0);
    });
    bun(ctx, -1, "#ffe0a0", "#d99040");
    eyes(ctx, 3, -8, 4.8, { look: 0.1 });
  },
};

// ---------- Foes ----------

const MOUTHS = {
  laugh(ctx, x, y, size, ink) {
    shape(ctx, "#5a1420", () => {
      ctx.moveTo(x - size, y - size * 0.35);
      ctx.quadraticCurveTo(x, y - size * 0.1, x + size, y - size * 0.35);
      ctx.quadraticCurveTo(x + size * 0.7, y + size * 0.95, x, y + size * 0.95);
      ctx.quadraticCurveTo(x - size * 0.7, y + size * 0.95, x - size, y - size * 0.35);
    }, ink, 1.6);
    dot(ctx, "#f0705c", x, y + size * 0.62, size * 0.42, size * 0.24);
  },
  grin(ctx, x, y, size, ink) {
    shape(ctx, "#ffffff", () => {
      ctx.moveTo(x - size, y - size * 0.3);
      ctx.quadraticCurveTo(x, y + size * 0.1, x + size, y - size * 0.45);
      ctx.quadraticCurveTo(x + size * 0.5, y + size * 0.8, x - size * 0.2, y + size * 0.65);
      ctx.quadraticCurveTo(x - size * 0.8, y + size * 0.5, x - size, y - size * 0.3);
    }, ink, 1.5);
    line(ctx, ink, 0.9, () => {
      for (const at of [-0.45, 0, 0.45]) {
        ctx.moveTo(x + size * at, y - size * 0.1);
        ctx.lineTo(x + size * at, y + size * 0.55);
      }
    });
  },
  grit(ctx, x, y, size, ink) {
    shape(ctx, "#ffffff", () => ctx.roundRect(x - size, y - size * 0.35, size * 2, size * 0.85, size * 0.3), ink, 1.5);
    line(ctx, ink, 1, () => {
      ctx.moveTo(x - size, y + size * 0.08);
      ctx.lineTo(x + size, y + size * 0.08);
      for (const at of [-0.5, 0, 0.5]) {
        ctx.moveTo(x + size * at, y - size * 0.35);
        ctx.lineTo(x + size * at, y + size * 0.5);
      }
    });
  },
  gasp(ctx, x, y, size, ink) {
    dot(ctx, "#5a1420", x, y + size * 0.15, size * 0.5, size * 0.72, 0, ink, 1.5);
  },
  flat(ctx, x, y, size, ink) {
    line(ctx, ink, 2.2, () => {
      ctx.moveTo(x - size * 0.7, y + size * 0.15);
      ctx.lineTo(x + size * 0.7, y + size * 0.1);
    });
  },
  // Bah!
  tongue(ctx, x, y, size, ink) {
    line(ctx, ink, 2, () => {
      ctx.moveTo(x - size, y - size * 0.3);
      ctx.quadraticCurveTo(x, y + size * 0.4, x + size, y - size * 0.4);
    });
    shape(ctx, "#f0705c", () => {
      ctx.moveTo(x - size * 0.3, y);
      ctx.bezierCurveTo(x - size * 0.45, y + size * 1.3, x + size * 0.75, y + size * 1.3, x + size * 0.55, y - size * 0.05);
      ctx.closePath();
    }, ink, 1.3);
    line(ctx, ink, 0.8, () => {
      ctx.moveTo(x + size * 0.12, y + size * 0.1);
      ctx.lineTo(x + size * 0.14, y + size * 0.6);
    });
  },
  wavy(ctx, x, y, size, ink) {
    line(ctx, ink, 2, () => {
      ctx.moveTo(x - size, y + size * 0.2);
      for (let step = 0; step < 4; step += 1) ctx.quadraticCurveTo(x + size * (step * 0.5 - 0.75), y + size * (step % 2 ? 0.75 : -0.35), x + size * (step * 0.5 - 0.5), y + size * 0.2);
    });
  },
};

const mouth = (ctx, x, y, size, ink) => {
  if (MOUTHS[face.mouth]) return MOUTHS[face.mouth](ctx, x, y, size, ink);
  // A scowl with one tooth
  shape(ctx, "#5a1420", () => {
    ctx.moveTo(x - size, y + size * 0.5);
    ctx.quadraticCurveTo(x, y - size * 0.7, x + size, y + size * 0.5);
    ctx.quadraticCurveTo(x, y + size * 0.1, x - size, y + size * 0.5);
  }, ink, 1.6);
  shape(ctx, "#ffffff", () => ctx.rect(x - size * 0.45, y - size * 0.05, size * 0.4, size * 0.4), ink, 0.9);
};

const FOE_ART = {
  pickle(ctx) {
    const ink = "#1f3b12";
    shape(ctx, glow(ctx, 0, 0, 19, "#a9d94f", "#4c8a1f"), () => {
      for (let step = 0; step <= 40; step += 1) {
        const turn = (step / 40) * TURN;
        const r = 18.6 + Math.sin(turn * 9) * 1;
        ctx.lineTo(Math.cos(turn) * r, Math.sin(turn) * r);
      }
      ctx.closePath();
    }, ink);
    for (const [x, y] of [[-12, 6], [-6, 14], [8, 13], [14, 4], [-11, -10], [11, -11], [0, -15]]) dot(ctx, "#cdeb7c", x, y, 1.9, 1.4, 0.6);
    line(ctx, "rgb(255 255 255 / 0.5)", 2.4, () => ctx.arc(0, 0, 14.5, Math.PI * 1.08, Math.PI * 1.36));
    eyes(ctx, -1, -3, 5.2, { brow: 1, ink });
    mouth(ctx, -1, 8, 6.5, ink);
  },
  onion(ctx, body) {
    const ink = "#451540";
    const bare = !body.layers;
    line(ctx, "#5fa83a", 3.4, () => {
      ctx.moveTo(0, -17);
      ctx.quadraticCurveTo(-3, -23, -8, -25);
      ctx.moveTo(1, -17);
      ctx.quadraticCurveTo(3, -24, 7, -26);
    });
    shape(ctx, bare ? glow(ctx, 0, 0, 19, "#ffffff", "#e3c4e6") : glow(ctx, 0, 0, 19, "#e48bd3", "#8e2f86"), () => {
      ctx.moveTo(0, -20);
      ctx.bezierCurveTo(8, -17, 19, -14, 19, 1);
      ctx.bezierCurveTo(19, 14, 9, 19, 0, 19);
      ctx.bezierCurveTo(-9, 19, -19, 14, -19, 1);
      ctx.bezierCurveTo(-19, -14, -8, -17, 0, -20);
    }, ink);
    for (const bend of [7, 14]) {
      for (const side of [-1, 1]) line(ctx, bare ? "rgb(160 90 170 / 0.4)" : "rgb(255 214 247 / 0.55)", 1.5, () => {
        ctx.moveTo(side * 1.5, -17);
        ctx.quadraticCurveTo(side * bend * 1.5, 0, side * bend * 0.5, 17);
      });
    }
    eyes(ctx, -1, -1, 5, { brow: bare ? -0.8 : 0.8, ink });
    if (body.boss) {
      // The baron: a top hat, an eyeglass and a moustache
      shape(ctx, "#2a1230", () => {
        ctx.roundRect(-8, -36, 16, 17, 2);
        ctx.roundRect(-13, -21, 26, 4, 2);
      }, ink, 1);
      shape(ctx, "#d8321f", () => ctx.rect(-8, -25, 16, 3.4), null);
      line(ctx, "#ffce3a", 1.6, () => {
        ctx.arc(5, -1, 6.4, 0, 7);
        ctx.moveTo(11, 1);
        ctx.quadraticCurveTo(14, 8, 11, 14);
      });
      line(ctx, ink, 2.2, () => {
        ctx.moveTo(-1, 6);
        ctx.quadraticCurveTo(-7, 10, -12, 4);
        ctx.moveTo(-1, 6);
        ctx.quadraticCurveTo(5, 10, 10, 4);
      });
      mouth(ctx, -1, 12, 5, ink);
      return;
    }
    // Its own tears
    for (const side of [-1, 1]) dot(ctx, "#7fd0ff", -1 + side * 8.5, 6.5, 1.8, 2.8, 0, "#2f7fb5", 0.8);
    mouth(ctx, -1, 10, 5, ink);
  },
  chili(ctx) {
    const ink = "#5a0d0b";
    // Hot air over the head
    shape(ctx, "#ffb52e", () => {
      ctx.moveTo(-9, -13);
      ctx.quadraticCurveTo(-12, -22, -5, -21);
      ctx.quadraticCurveTo(-4, -31, 3, -26);
      ctx.quadraticCurveTo(10, -29, 9, -19);
      ctx.quadraticCurveTo(14, -18, 9, -12);
    }, "#c8400f", 1.6);
    shape(ctx, glow(ctx, 0, 0, 19, "#ff7a4f", "#c4170f"), () => {
      ctx.moveTo(-14, -12);
      ctx.bezierCurveTo(-4, -21, 12, -19, 17, -6);
      ctx.bezierCurveTo(22, 8, 11, 19, 0, 19);
      ctx.bezierCurveTo(-10, 19, -16, 14, -21, 17);
      ctx.bezierCurveTo(-18, 9, -23, -3, -14, -12);
    }, ink);
    shape(ctx, "#4f9a2c", () => {
      ctx.moveTo(-9, -15);
      ctx.quadraticCurveTo(1, -22, 12, -13);
      ctx.quadraticCurveTo(6, -12, 3, -9);
      ctx.quadraticCurveTo(0, -14, -4, -10);
      ctx.closePath();
    }, "#24400f", 1.4);
    line(ctx, "rgb(255 255 255 / 0.55)", 2.4, () => ctx.arc(2, 2, 12.5, -0.7, 0.1));
    eyes(ctx, -2, -1, 4.8, { brow: 1.3, ink });
    mouth(ctx, -2, 9, 7, ink);
  },
  eggplant(ctx, body) {
    const ink = "#1d0c33";
    shape(ctx, glow(ctx, 0, 0, 20, "#9a62d6", "#3c1766"), () => {
      ctx.moveTo(0, -19);
      ctx.bezierCurveTo(12, -19, 14, -9, 18, 0);
      ctx.bezierCurveTo(22, 13, 11, 19.6, 0, 19.6);
      ctx.bezierCurveTo(-11, 19.6, -22, 13, -18, 0);
      ctx.bezierCurveTo(-14, -9, -12, -19, 0, -19);
    }, ink, 1.6);
    line(ctx, "rgb(255 255 255 / 0.42)", 2, () => ctx.arc(1, 2, 14.5, Math.PI * 1.02, Math.PI * 1.28));
    shape(ctx, "#5aa63a", () => {
      ctx.moveTo(-12, -13);
      ctx.quadraticCurveTo(0, -25, 12, -13);
      ctx.lineTo(8, -8);
      ctx.lineTo(4, -13);
      ctx.lineTo(0, -8);
      ctx.lineTo(-4, -13);
      ctx.lineTo(-8, -8);
      ctx.closePath();
    }, "#24400f", 1.2);
    // The crown of the host
    shape(ctx, "#ffce3a", () => {
      ctx.moveTo(-8, -18);
      ctx.lineTo(-9, -28);
      ctx.lineTo(-4, -23.5);
      ctx.lineTo(0, -30);
      ctx.lineTo(4, -23.5);
      ctx.lineTo(9, -28);
      ctx.lineTo(8, -18);
      ctx.quadraticCurveTo(0, -20.5, -8, -18);
    }, "#8a5a0c", 1.2);
    for (const x of [-4.5, 0, 4.5]) dot(ctx, "#e8402f", x, -21.3, 1);
    eyes(ctx, -1, -1, 4, { brow: 1.1, ink, lid: "#6a3aa0" });
    // Curled moustache
    line(ctx, ink, 1.8, () => {
      ctx.moveTo(-1, 6);
      ctx.quadraticCurveTo(-6, 9, -10, 5);
      ctx.moveTo(-1, 6);
      ctx.quadraticCurveTo(4, 9, 8, 5);
    });
    mouth(ctx, -1, 11, 5, ink);
    if (body.health < body.maxHealth * 0.6) {
      for (const turn of [0.5, -0.5]) {
        ctx.save();
        ctx.translate(10, -9);
        ctx.rotate(turn);
        shape(ctx, "#ffdfb8", () => ctx.roundRect(-5, -1.5, 10, 3, 1.5), "#a87443", 0.6);
        ctx.restore();
      }
    }
  },
  garlic(ctx, body) {
    const ink = "#5a4a5e";
    if (!body.cloves) {
      // One clove
      shape(ctx, glow(ctx, 0, 0, 19, "#fffdf4", "#e2cfe0"), () => {
        ctx.moveTo(2, -21);
        ctx.bezierCurveTo(14, -12, 22, 4, 13, 16);
        ctx.quadraticCurveTo(0, 23, -13, 16);
        ctx.bezierCurveTo(-22, 4, -10, -10, 2, -21);
      }, ink);
      eyes(ctx, -1, 0, 5.4, { brow: 1.1, ink });
      mouth(ctx, -1, 11, 5, ink);
      return;
    }
    line(ctx, "#b9a77e", 5, () => {
      ctx.moveTo(0, -15);
      ctx.quadraticCurveTo(1, -22, 5, -26);
    });
    shape(ctx, glow(ctx, 0, 0, 19, "#fffdf4", "#d9c2dc"), () => {
      ctx.moveTo(0, -20);
      ctx.bezierCurveTo(5, -12, 20, -11, 20, 3);
      ctx.bezierCurveTo(20, 13, 13, 19, 7, 17);
      ctx.quadraticCurveTo(0, 21, -7, 17);
      ctx.bezierCurveTo(-13, 19, -20, 13, -20, 3);
      ctx.bezierCurveTo(-20, -11, -5, -12, 0, -20);
    }, ink);
    for (const side of [-1, 1]) line(ctx, "rgb(150 100 155 / 0.45)", 1.5, () => {
      ctx.moveTo(side * 1, -16);
      ctx.bezierCurveTo(side * 12, -7, side * 13, 9, side * 7, 17);
    });
    eyes(ctx, -1, 0, 5, { brow: 1, ink });
    mouth(ctx, -1, 11, 5.5, ink);
    if (!body.boss) return;
    // The count: a cape with a high collar, and a widow's peak
    for (const side of [-1, 1]) shape(ctx, "#8f1430", () => {
      ctx.moveTo(side * 9, 19);
      ctx.quadraticCurveTo(side * 24, 12, side * 27, -9);
      ctx.quadraticCurveTo(side * 21, -4, side * 18, 6);
      ctx.quadraticCurveTo(side * 14, 13, side * 9, 19);
    }, "#2a0a16", 1.4);
    shape(ctx, "#1f1524", () => {
      ctx.moveTo(-14, -8);
      ctx.quadraticCurveTo(-6, -20, 0, -18);
      ctx.quadraticCurveTo(6, -20, 14, -8);
      ctx.quadraticCurveTo(6, -12, 0, -5);
      ctx.quadraticCurveTo(-6, -12, -14, -8);
    }, null);
    for (const x of [-4, 2]) shape(ctx, "#ffffff", () => {
      ctx.moveTo(x - 1.4, 11);
      ctx.lineTo(x + 1.4, 11);
      ctx.lineTo(x, 15.5);
      ctx.closePath();
    }, ink, 0.8);
  },
  pumpkin(ctx, body) {
    const ink = "#5a2208";
    for (const x of [-12, 12, 0]) shape(ctx, glow(ctx, x * 0.6, 0, 17, "#ffb347", "#d9640f"), () => ctx.ellipse(x * 0.7, 3, x ? 11.5 : 9.5, 16.5, 0, 0, TURN), ink, 1.5);
    eyes(ctx, -1, 0, 4.4, { brow: 1.2, ink });
    mouth(ctx, -1, 10, 6.5, ink);
    // A chef's hat, dented once things go badly
    const low = body.health < body.maxHealth * 0.5;
    ctx.save();
    ctx.translate(0, -12);
    ctx.rotate(low ? 0.28 : 0);
    shape(ctx, "#ffffff", () => {
      ctx.moveTo(-9, 1);
      ctx.lineTo(-9, -8);
      ctx.bezierCurveTo(-18, -10, -15, -21, -7, low ? -15 : -19);
      ctx.bezierCurveTo(-3, low ? -18 : -25, 5, low ? -18 : -25, 8, -19);
      ctx.bezierCurveTo(16, -21, 18, -10, 9, -8);
      ctx.lineTo(9, 1);
      ctx.quadraticCurveTo(0, 3, -9, 1);
    }, "#6b6470", 1.4);
    ctx.restore();
    line(ctx, "#2f1206", 2.2, () => {
      ctx.moveTo(-1, 6);
      ctx.quadraticCurveTo(-7, 3, -12, 8);
      ctx.moveTo(-1, 6);
      ctx.quadraticCurveTo(5, 3, 10, 8);
    });
  },
};

// What it is all about: the golden sauce
export function drawBottle(ctx, x, y, r, clock = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r / 20, r / 20);
  ctx.lineCap = ctx.lineJoin = "round";
  const shine = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
  shine.addColorStop(0, "rgb(255 240 150 / 0.85)");
  shine.addColorStop(1, "rgb(255 220 90 / 0)");
  dot(ctx, shine, 0, 0, 34);
  shape(ctx, glow(ctx, 0, 3, 18, "#fff3a6", "#e79a12"), () => {
    ctx.moveTo(-4, -11);
    ctx.quadraticCurveTo(-11, -8, -11, 1);
    ctx.lineTo(-11, 15);
    ctx.quadraticCurveTo(-11, 19, -7, 19);
    ctx.lineTo(7, 19);
    ctx.quadraticCurveTo(11, 19, 11, 15);
    ctx.lineTo(11, 1);
    ctx.quadraticCurveTo(11, -8, 4, -11);
    ctx.closePath();
  });
  shape(ctx, "#e8402f", () => {
    ctx.moveTo(-5, -10);
    ctx.lineTo(-1.6, -20);
    ctx.lineTo(1.6, -20);
    ctx.lineTo(5, -10);
    ctx.closePath();
  });
  shape(ctx, "#fffaf0", () => ctx.roundRect(-11, 1, 22, 11, 1), INK, 1.4);
  // A crown on the label
  shape(ctx, "#f2b01e", () => {
    ctx.moveTo(-5, 10);
    ctx.lineTo(-6, 4);
    ctx.lineTo(-2.4, 6.6);
    ctx.lineTo(0, 3);
    ctx.lineTo(2.4, 6.6);
    ctx.lineTo(6, 4);
    ctx.lineTo(5, 10);
    ctx.closePath();
  }, INK, 0.9);
  line(ctx, "rgb(255 255 255 / 0.85)", 2, () => {
    ctx.moveTo(-7.5, -3);
    ctx.lineTo(-7.5, -1);
  });
  for (const [at, up, late] of [[-17, -12, 0], [17, -4, 2.1], [12, -19, 4.2]]) {
    const size = 5 * Math.max(0, Math.sin(clock * 3 + late));
    if (size < 0.4) continue;
    shape(ctx, "#ffffff", () => {
      for (let step = 0; step < 8; step += 1) {
        const reach = step % 2 ? size * 0.28 : size;
        ctx.lineTo(at + Math.cos((step * Math.PI) / 4) * reach, up + Math.sin((step * Math.PI) / 4) * reach);
      }
      ctx.closePath();
    }, null);
  }
  ctx.restore();
}

// Melted cheese between two bodies; it sags less the tighter it is. Three threads that swing against each other,
// drops that run along below, and a lump around whoever is caught.
export function drawString(ctx, from, to, left) {
  const sag = 34 * (1 - left);
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const far = Math.hypot(dx, dy) || 1;
  const at = (way, thread) => {
    const swing = Math.sin(way * Math.PI) * (thread * 11 + Math.sin(left * 38 + way * 7 + thread * 2) * 5);
    return [from.x + dx * way - (dy / far) * swing, from.y + dy * way + (dx / far) * swing + Math.sin(way * Math.PI) * sag];
  };
  ctx.lineCap = ctx.lineJoin = "round";
  const size = to.r || Math.min(to.hw, to.hh);
  const hold = Math.min(1, (0.9 - left) * 7);
  shape(ctx, "#ffc928", () => {
    for (let step = 0; step <= 40; step += 1) {
      const turn = (step / 40) * TURN;
      const r = (size + 7 + Math.sin(turn * 5 + left * 9) * 4) * hold;
      ctx.lineTo(to.x + Math.cos(turn) * r, to.y + Math.sin(turn) * r + Math.max(0, Math.sin(turn)) * (6 + (step % 5) * 3) * hold);
    }
    ctx.closePath();
  }, "#a8660c", 2.4);
  for (const [color, width] of [[INK, 5], ["#ffc928", 0], ["#fff0a0", -1]]) for (const thread of [-1, 1, 0]) {
    line(ctx, color, width < 0 ? 1.8 : (thread ? 5 : 9) + width, () => {
      for (let step = 0; step <= 16; step += 1) ctx.lineTo(...at(step / 16, thread));
    });
  }
  for (let drop = 0; drop < 5; drop += 1) {
    const way = (drop + 1) / 6;
    const [x, y] = at(way, 0);
    const long = 7 + ((drop * 7) % 5) * 2.4 + (1 - left) * 12;
    shape(ctx, "#ffc928", () => {
      ctx.moveTo(x - 4.5, y + 2);
      ctx.quadraticCurveTo(x - 1.6, y + long * 0.6, x - 4, y + long);
      ctx.arc(x, y + long, 4, Math.PI, 0, true);
      ctx.quadraticCurveTo(x + 1.6, y + long * 0.6, x + 4.5, y + 2);
    }, "#a8660c", 1.4);
  }
}

// ---------- Kitchen things ----------

function drawPin(ctx) {
  // From its end: a rolling pin
  dot(ctx, glow(ctx, 0, 0, 20, "#f1cf97", "#b0793c"), 0, 0, 19.4, 19.4, 0, INK, 2);
  line(ctx, "rgb(110 66 26 / 0.5)", 1.5, () => {
    for (const r of [14, 9.5]) {
      ctx.moveTo(r, 0);
      ctx.arc(0, 0, r, 0, TURN * 0.86);
    }
  });
  dot(ctx, "#c8382b", 0, 0, 5.5, 5.5, 0, INK, 1.6);
  dot(ctx, "#ffffff", 13, -4, 1.8);
}

// What hangs has its string and hook, and what floats its bubble.
export function drawHold(ctx, body) {
  const { hang } = body;
  if (!hang) return;
  const top = body.r || body.hh;
  if (hang.tied) return drawTied(ctx, body, top);
  for (const [color, width] of [[INK, 4.5], ["#f3e2bd", 2.2]]) line(ctx, color, width, () => {
    ctx.moveTo(hang.x, hang.y);
    ctx.lineTo(body.x + Math.sin(body.a) * top, body.y - Math.cos(body.a) * top * 0.85);
  });
  if (hang.ride) {
    // The wheel that runs along the line
    dot(ctx, "#ffce3a", hang.x, hang.y, 7.5, 7.5, 0, INK, 2);
    dot(ctx, INK, hang.x, hang.y, 2.4);
  } else line(ctx, "#8a9aa8", 4, () => ctx.arc(hang.x, hang.y + 4, 5, Math.PI * 0.9, Math.PI * 2.4));
  // A latch holds until the bell rings.
  if (hang.latch) {
    shape(ctx, "#ffcf5e", () => ctx.roundRect(hang.x - 8, hang.y + 8, 16, 11, 3), "#6e4312", 1.8);
    dot(ctx, "#6e4312", hang.x, hang.y + 13.5, 2);
  }
}

// Below a balloon: two cords and what it carries
function drawTied(ctx, body, top) {
  const { hang } = body;
  const half = body.r ? body.r * 0.5 : body.hw * 0.7;
  for (const [color, width] of [["#6e4312", 3.2], ["#f6cd70", 1.5]]) line(ctx, color, width, () => {
    for (const side of [-1, 1]) {
      ctx.moveTo(hang.x + side * 5, hang.y + 30);
      ctx.lineTo(body.x + side * half * Math.cos(body.a) + Math.sin(body.a) * top * 0.86, body.y + side * half * Math.sin(body.a) - Math.cos(body.a) * top * 0.86);
    }
  });
}

// The lines loads run down. They stay when the load is off.
export function drawLines(ctx, bodies) {
  for (const { hang } of bodies) {
    if (!hang?.ride) continue;
    const [to, low] = [hang.x + hang.ride.dx, hang.y + hang.ride.dy];
    for (const [color, width] of [["#4a2a12", 5], ["#e2bd74", 2.4]]) line(ctx, color, width, () => {
      ctx.moveTo(hang.x, hang.y);
      ctx.quadraticCurveTo((hang.x + to) / 2, (hang.y + low) / 2 + 7, to, low);
    });
    for (const [x, y] of [[hang.x, hang.y], [to, low]]) {
      line(ctx, INK, 3.4, () => {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 15);
      });
      dot(ctx, "#c3274a", x, y - 15, 5, 5, 0, INK, 1.6);
    }
  }
}

function drawBubble(ctx, { x, y, r, hw, hh, bubble }) {
  const size = (r || Math.hypot(hw, hh)) + 9 + Math.sin(bubble * 14) * 1.5;
  const paint = ctx.createRadialGradient(x - size * 0.3, y - size * 0.4, size * 0.1, x, y, size);
  paint.addColorStop(0, "rgb(255 255 255 / 0.2)");
  paint.addColorStop(0.75, "rgb(150 220 255 / 0.18)");
  paint.addColorStop(1, "rgb(120 200 255 / 0.6)");
  dot(ctx, paint, x, y, size, size, 0, "rgb(255 255 255 / 0.95)", 2);
  // The colours of a thin film go round in it.
  ["rgb(255 150 210 / 0.75)", "rgb(255 236 140 / 0.7)", "rgb(140 255 214 / 0.7)", "rgb(150 190 255 / 0.8)"].forEach((color, band) => line(ctx, color, 3.4, () => ctx.arc(x, y, size - 4 - (band % 2) * 3, bubble * 2.6 + band * 1.57, bubble * 2.6 + band * 1.57 + 1.15)));
  line(ctx, "rgb(255 255 255 / 0.9)", 3, () => ctx.arc(x, y, size * 0.76, Math.PI * 1.1, Math.PI * 1.4));
}

// The extractor fan and its wind
export function drawWind(ctx, wind, clock) {
  if (wind.down) return LAOS.drawFalls(ctx, wind, clock);
  const { x, y, w, h, push } = wind;
  const way = Math.sign(push);
  const from = x - (way * w) / 2;
  ctx.lineCap = "round";
  for (let index = 0; index < 12; index += 1) {
    const at = (index * 0.618 + clock * 0.9) % 1;
    const height = y - h / 2 + ((index * 0.381) % 1) * h;
    line(ctx, `rgb(255 255 255 / ${0.75 * Math.sin(at * Math.PI)})`, 4, () => {
      const start = from + way * at * w;
      ctx.moveTo(start, height);
      ctx.quadraticCurveTo(start + way * 16, height - 5, start + way * 34, height);
    });
  }
  // The fan stands where the wind comes from.
  ctx.save();
  ctx.translate(from - way * 10, y);
  shape(ctx, "#8a9aa8", () => ctx.roundRect(-9, -h / 2, 18, h, 7));
  for (const side of [-0.25, 0.25]) shape(ctx, "#dfe7ee", () => ctx.ellipse(way * 9, side * h, 5, Math.abs(Math.sin(clock * 14 + side * 4)) * h * 0.2 + 4, 0, 0, TURN), INK, 1.6);
  ctx.restore();
}

// ---------- Boxes ----------

const BOX_ART = {
  glass(ctx, { hw, hh }) {
    shape(ctx, "rgb(200 236 246 / 0.55)", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 5), "#4f7f92");
    line(ctx, "rgb(255 255 255 / 0.9)", 2.4, () => {
      ctx.moveTo(-hw * 0.3, -hh + 8);
      ctx.lineTo(-hw * 0.3, hh * 0.3);
    });
  },
  spoon(ctx, { hw, hh }) {
    shape(ctx, "#c98d4e", () => {
      ctx.roundRect(-hw, -hh * 0.8, hw * 2, hh * 1.6, hh);
    });
    shape(ctx, "#dba564", () => ctx.ellipse(hw - 22, 0, 26, hh, 0, 0, TURN));
    shape(ctx, "#b0763a", () => ctx.ellipse(hw - 22, -hh * 0.35, 18, hh * 0.45, 0, 0, TURN), null);
    dot(ctx, "#dfe7ee", 0, 0, 4, 4, 0, INK, 1.4);
  },
  pan(ctx, { hw, hh }) {
    const flat = hw > hh;
    shape(ctx, "#3f474f", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, flat ? [3, 3, 11, 11] : 7), "#14181c");
    shape(ctx, "#6a7680", () => (flat ? ctx.roundRect(-hw + 4, -hh + 2, hw * 2 - 8, 4, 2) : ctx.roundRect(-hw + 3, -hh + 6, 4, hh * 2 - 12, 2)), null);
  },
  belt(ctx, { hw, hh, belt }, { clock = 0 }) {
    shape(ctx, "#4a535c", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, hh));
    shape(ctx, "#2b3138", () => ctx.roundRect(-hw + 4, -hh + 4, hw * 2 - 8, hh * 2 - 8, hh - 4), null);
    for (let x = -hw + hh; x <= hw - hh + 1; x += (hw - hh) / 3) dot(ctx, "#9fb0bd", x, 0, hh * 0.52, hh * 0.52, 0, INK, 1.4);
    // Which way it runs
    const way = Math.sign(belt);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, hw * 2, hh * 2, hh);
    ctx.clip();
    line(ctx, "#ffce3a", 3, () => {
      for (let at = -hw - 30 + ((clock * belt) % 30); at < hw + 30; at += 30) {
        ctx.moveTo(at - way * 4, -hh);
        ctx.lineTo(at + way * 2, -hh + 4);
      }
    });
    ctx.restore();
  },
  toaster(ctx, { hw, hh }, { jiggle }) {
    const up = Math.max(0, Math.sin(jiggle * 5)) * 16;
    for (const x of [-hw * 0.38, hw * 0.38]) shape(ctx, "#e8b76d", () => ctx.roundRect(x - 13, -hh - 5 - up, 26, 26, 5), "#7a4a1c");
    shape(ctx, glow(ctx, 0, 0, hw, "#f8fbfd", "#9fb0bd"), () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, [16, 16, 5, 5]));
    shape(ctx, "#e8402f", () => ctx.roundRect(-hw + 8, hh - 16, hw * 2 - 16, 8, 4), INK, 1.4);
    dot(ctx, "#2b3138", 0, -hh * 0.05, 7, 7, 0, INK, 1.4);
    line(ctx, "#ffffff", 2, () => {
      ctx.moveTo(0, -hh * 0.05);
      ctx.lineTo(3, -hh * 0.05 - 4);
    });
  },
  wafer(ctx, { hw, hh }) {
    shape(ctx, "#e8b76d", () => ctx.roundRect(-hw + 1, -hh + 1, hw * 2 - 2, hh * 2 - 2, 3), "#7a4a1c");
    ctx.save();
    ctx.clip();
    line(ctx, "rgb(122 74 28 / 0.38)", 1.5, () => {
      for (let at = -hw - hh; at < hw + hh; at += 10) {
        ctx.moveTo(at - hh, -hh);
        ctx.lineTo(at + hh, hh);
        ctx.moveTo(at + hh, -hh);
        ctx.lineTo(at - hh, hh);
      }
    });
    ctx.restore();
  },
  cheese(ctx, { hw, hh }) {
    shape(ctx, "#ffcb40", () => ctx.roundRect(-hw + 1, -hh + 1, hw * 2 - 2, hh * 2 - 2, 4), "#a8660c");
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgb(255 246 190 / 0.55)";
    ctx.fillRect(-hw, -hh, hw * 2, 5);
    for (const [x, y, size] of [[-0.5, -0.4, 4], [0.45, 0.1, 5], [-0.2, 0.55, 3]]) dot(ctx, "#eda821", x * hw, y * hh, Math.min(size, hw * 0.4, hh * 0.4));
    ctx.restore();
  },
  soda(ctx, { hw, hh }) {
    shape(ctx, "#d8dfe6", () => ctx.roundRect(-hw + 3, -hh, hw * 2 - 6, hh * 2, 3));
    shape(ctx, "#e8402f", () => ctx.roundRect(-hw + 1, -hh + 5, hw * 2 - 2, hh * 2 - 10, 3));
    ctx.fillStyle = "rgb(255 255 255 / 0.35)";
    ctx.fillRect(-hw + 4, -hh + 7, 4, hh * 2 - 14);
    // A bolt: it goes off
    shape(ctx, "#ffdf4a", () => {
      ctx.moveTo(3, -12);
      ctx.lineTo(-6, 2);
      ctx.lineTo(-1, 2);
      ctx.lineTo(-3, 12);
      ctx.lineTo(7, -3);
      ctx.lineTo(1, -3);
      ctx.closePath();
    }, INK, 1.4);
  },
  jelly(ctx, { hw, hh }, { jiggle }) {
    const dip = Math.sin(jiggle * 26) * jiggle * 16;
    shape(ctx, "rgb(255 84 142 / 0.82)", () => {
      ctx.moveTo(-hw, hh);
      ctx.quadraticCurveTo(-hw - 2 - dip * 0.4, -hh + dip, -hw + 16, -hh + dip);
      ctx.lineTo(hw - 16, -hh + dip);
      ctx.quadraticCurveTo(hw + 2 + dip * 0.4, -hh + dip, hw, hh);
      ctx.closePath();
    }, "#8f1f49");
    line(ctx, "rgb(255 255 255 / 0.7)", 3, () => {
      ctx.moveTo(-hw + 18, -hh + 6 + dip);
      ctx.lineTo(hw * 0.1, -hh + 6 + dip);
    });
    for (let x = -hw + 24; x < hw - 14; x += 34) dot(ctx, "rgb(170 24 80 / 0.5)", x, hh * 0.35, 4.5);
  },
  board(ctx, { hw, hh }) {
    shape(ctx, "#b77742", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 6));
    const along = hw > hh;
    line(ctx, "rgb(90 48 18 / 0.45)", 1.4, () => {
      for (const at of [-0.35, 0.3]) {
        ctx.moveTo(along ? -hw + 8 : at * hw, along ? at * hh : -hh + 8);
        ctx.lineTo(along ? hw - 8 : at * hw, along ? at * hh : hh - 8);
      }
    });
    for (const side of [-1, 1]) dot(ctx, "#dfe7ee", along ? side * (hw - 9) : 0, along ? 0 : side * (hh - 9), 3, 3, 0, INK, 1.2);
  },
  spatula(ctx, { hw, hh }) {
    line(ctx, INK, 12, () => {
      ctx.moveTo(0, hh);
      ctx.lineTo(0, hh + 330);
    });
    line(ctx, "#d8392b", 7, () => {
      ctx.moveTo(0, hh + 4);
      ctx.lineTo(0, hh + 330);
    });
    shape(ctx, "#cfd8e0", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 6));
    for (const y of [-0.55, -0.1, 0.35]) shape(ctx, "#7f909e", () => ctx.roundRect(-3, y * hh, 6, hh * 0.32, 3), INK, 1.4);
  },
};

function crack(ctx, { hw, hh }) {
  line(ctx, "#5c3310", 2, () => {
    ctx.moveTo(-hw * 0.7, -hh);
    ctx.lineTo(-hw * 0.1, -hh * 0.2);
    ctx.lineTo(-hw * 0.4, hh * 0.3);
    ctx.lineTo(hw * 0.4, hh);
  });
}

// Sauce over the top, running down
function coat(ctx, { hw, hh }) {
  const drips = Math.max(2, Math.round(hw / 9));
  const wide = (hw * 2) / drips;
  shape(ctx, "rgb(216 50 31 / 0.92)", () => {
    ctx.moveTo(-hw, -hh * 0.6);
    ctx.quadraticCurveTo(-hw, -hh - 3, -hw * 0.6, -hh - 3);
    ctx.lineTo(hw * 0.6, -hh - 3);
    ctx.quadraticCurveTo(hw, -hh - 3, hw, -hh * 0.6);
    for (let index = drips - 1; index >= 0; index -= 1) {
      const at = -hw + index * wide;
      const deep = -hh + Math.min(hh * 1.5, 10 + ((index * 7) % 5) * 5);
      ctx.quadraticCurveTo(at + wide * 0.9, deep, at + wide * 0.5, deep);
      ctx.quadraticCurveTo(at + wide * 0.1, deep, at, -hh * 0.6);
    }
  }, "#7d160c", 1.2);
}

const LAOS = laosArt({ shape, line, dot, glow, eyes, mouth, gape, lettuce, star });
export const { drawPot, drawKhaen, champa, drawBoat, drawMekong, drawMarket, drawHills, drawLagoon, drawFalls, drawRice, drawNoodle } = LAOS;
const COLD = freezerArt({ shape, line, dot });
export const { drawFreezer } = COLD;
const SHIP = galleyArt({ shape, line, dot, glow, eyes, mouth, gape, star });
export const { drawGalley } = SHIP;
const OF_LAOS = new Set([LAOS.burgers, LAOS.foes].flatMap(Object.keys));
Object.assign(BURGER_ART, LAOS.burgers, SHIP.burgers);
Object.assign(FOE_ART, LAOS.foes, SHIP.foes);
Object.assign(BOX_ART, LAOS.boxes, COLD.boxes, SHIP.boxes);
const BALLS = { pin: drawPin, ...LAOS.balls, ...SHIP.balls };

export function drawBody(ctx, body, { jiggle = 0, clock = 0, face: wanted = {} } = {}) {
  const before = OF_LAOS.has(body.type ?? body.kind) ? paintFor("laos") : manner;
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.a);
  ctx.lineJoin = ctx.lineCap = "round";
  if (body.r) {
    ctx.scale(body.r / 20, body.r / 20);
    const art = body.kind === "burger" ? BURGER_ART[body.type] : BALLS[body.kind] ?? FOE_ART[body.kind];
    face = { ...wanted, clock };
    if (body.wrapped !== undefined) LAOS.leaf(ctx, body.wrapped, false);
    ctx.save();
    art(ctx, body, { clock });
    ctx.restore();
    if (body.wrapped !== undefined) LAOS.leaf(ctx, body.wrapped, true);
    extras(ctx);
    face = {};
  } else {
    BOX_ART[body.kind](ctx, body, { jiggle, clock });
    if (body.health < body.maxHealth * 0.6) crack(ctx, body);
  }
  if (body.sauced) coat(ctx, body.r ? { hw: 19, hh: 19 } : body);
  ctx.restore();
  if (body.riced !== undefined) {
    ctx.save();
    ctx.translate(body.x, body.y);
    ctx.rotate(body.a);
    LAOS.clump(ctx, body);
    ctx.restore();
  }
  paintFor(before);
  if (body.bubble > 0) drawBubble(ctx, body);
}

export function drawBurger(ctx, type, x, y, r, a = 0, look = {}) {
  drawBody(ctx, { kind: "burger", type, x, y, r, a }, look);
}

const icons = new Map();

// The square that shows all of a picture: `usual` where that is enough, and larger round what
// sticks out of it, such as a flag, a comb or a long bun. All in pixels of `data`, `size` to a side.
export function frameOf(data, size, usual) {
  let [left, top, right, bottom] = [size, size, -1, -1];
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    if (!data[(y * size + x) * 4 + 3]) continue;
    [left, right, top, bottom] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(bottom, y)];
  }
  if (right < 0 || (left >= usual.x && top >= usual.y && right < usual.x + usual.side && bottom < usual.y + usual.side)) return usual;
  const side = Math.max(usual.side, right - left + 5, bottom - top + 5);
  const place = (from, to, at) => Math.min(from - 2, Math.max(to + 3 - side, at - (side - usual.side) / 2));
  return { x: place(left, right, usual.x), y: place(top, bottom, usual.y), side };
}

// A picture of a burger ("classic", …) or foe for the buttons and signs, in a mood.
export function burgerIcon(name, mood = "calm") {
  const key = `${name}-${mood}`;
  if (!icons.has(key)) {
    const [wide, canvas] = [document.createElement("canvas"), document.createElement("canvas")];
    canvas.width = canvas.height = 144;
    wide.width = wide.height = 288;
    const ctx = wide.getContext("2d", { willReadFrequently: true });
    ctx.scale(2.6, 2.6);
    drawBody(ctx, { kind: BURGER_ART[name] ? "burger" : name, type: name, x: 27.7 + 72 / 2.6, y: 32 + 72 / 2.6, r: 20, a: 0, layers: 1, cloves: 1, health: 1, maxHealth: 1 }, { face: faceFor(mood, name) });
    const { x, y, side } = frameOf(ctx.getImageData(0, 0, 288, 288).data, 288, { x: 72, y: 72, side: 144 });
    canvas.getContext("2d").drawImage(wide, x, y, side, side, 0, 0, 144, 144);
    icons.set(key, canvas.toDataURL());
  }
  return icons.get(key);
}

// The cover of an episode: its place, with a burger that has met its master. While it is locked
// only their shapes can be made out.
const COVERS = {
  picnic: ["classic", "onion", "eggplant"], kitchen: ["fish", "garlic", "pumpkin"], "picnic-secret": ["big", "chili", "eggplant"],
  mekong: ["laap", "kheua", "papaya"], market: ["niao", "phet", "jackfruit"], "mekong-secret": ["mok", "lime", "papaya"],
  freezer: ["cheese", "pumpkin", "eggplant"], hills: ["saioua", "papaya", "jackfruit"],
  galley: ["shrimp", "onion", "corn"], lagoon: ["poon", "kheua", "durian"],
};

export function episodePicture({ place, secret }, open = true) {
  const cover = secret ? `${place}-secret` : place;
  const name = `episode-${cover}-${open}`;
  if (!icons.has(name)) {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [640, 400];
    const ctx = canvas.getContext("2d");
    ctx.scale(1.6, 1.6);
    ctx.translate(-220, -275);
    const before = paintFor(COVERS[cover].some((name) => OF_LAOS.has(name)) ? "laos" : "sloppy");
    PLACES[place](ctx, 220, 275, 620, 525, secret ? "night" : "day");
    const [hero, helper, master] = COVERS[cover];
    const crew = () => {
      const foe = { a: 0, health: 1, maxHealth: 1, layers: 1, cloves: 1, boss: true };
      drawBody(ctx, { ...foe, kind: master, x: 522, y: WORLD.ground - 60, r: 60 });
      drawBody(ctx, { ...foe, boss: false, kind: helper, x: 424, y: WORLD.ground - 27, r: 27 });
      drawBurger(ctx, hero, 312, WORLD.ground - 74, 42, -0.24);
    };
    if (open) crew();
    else {
      ctx.filter = "brightness(0)";
      crew();
      ctx.filter = "none";
      ctx.fillStyle = "rgb(16 8 40 / 0.5)";
      ctx.fillRect(220, 275, 400, 250);
    }
    paintFor(before);
    icons.set(name, canvas.toDataURL());
  }
  return icons.get(name);
}

// ---------- The place ----------

const DAY = { sky: ["#3fb2e3", "#a9e2ee", "#fff0c9"], cloud: "rgb(255 255 255 / 0.88)", hills: ["#a8dd86", "#6fbd5a"], trees: ["#7cc161", "#4fa045"] };
const NIGHT = { sky: ["#150f3f", "#41327f", "#a4588f"], cloud: "rgb(190 178 240 / 0.3)", hills: ["#3b4a86", "#28346a"], trees: ["#33407a", "#1f2a5a"] };
const DUSK = { sky: ["#5b2a6e", "#e0604a", "#ffc36a"], cloud: "rgb(255 214 190 / 0.6)", hills: ["#8a5a5e", "#5c3f58"], trees: ["#6b4656", "#432f4a"] };

// The big kitchen by day, or with only the stove on for its masters
const TILES = { day: { wall: ["#cfeee6", "#f7f3df"], joint: "rgb(120 170 160 / 0.35)", shelf: "#b77742", jars: ["#e8604a", "#ffc928", "#7fcb45", "#5fb8dc"], glass: "#aee3f5", top: ["#f4f7f9", "#cbd8e0"] }, dusk: { wall: ["#3a2350", "#8a4a5c"], joint: "rgb(20 8 30 / 0.4)", shelf: "#5e3528", jars: ["#8f3140", "#a8761f", "#4f7a34", "#356f90"], glass: "#241a48", top: ["#b3a4b8", "#7d6b88"] } };

export function drawKitchen(ctx, left, top, right, bottom, wanted = "day") {
  const mood = wanted === "day" ? "day" : "dusk";
  const look = TILES[mood];
  const wall = ctx.createLinearGradient(0, Math.min(0, top), 0, WORLD.ground);
  look.wall.forEach((color, at) => wall.addColorStop(at, color));
  ctx.fillStyle = wall;
  ctx.fillRect(left, top, right - left, bottom - top);
  line(ctx, look.joint, 2, () => {
    for (let x = Math.floor(left / 60) * 60; x < right; x += 60) {
      ctx.moveTo(x, top);
      ctx.lineTo(x, WORLD.ground);
    }
    for (let y = WORLD.ground - 50; y > top; y -= 60) {
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
    }
  });
  for (let part = Math.floor(left / 980); part <= Math.floor(right / 980); part += 1) {
    const at = part * 980;
    // A window on the garden
    shape(ctx, look.shelf, () => ctx.roundRect(at + 236, 70, 176, 150, 8));
    shape(ctx, look.glass, () => ctx.roundRect(at + 248, 82, 152, 126, 4));
    dot(ctx, mood === "dusk" ? "#fff3b8" : "#fff7c4", at + 366, 112, 15);
    if (mood !== "dusk") shape(ctx, "#8fd06f", () => {
      ctx.moveTo(at + 248, 208);
      ctx.quadraticCurveTo(at + 300, 158, at + 400, 190);
      ctx.lineTo(at + 400, 208);
      ctx.closePath();
    }, null);
    line(ctx, look.shelf, 7, () => {
      ctx.moveTo(at + 324, 82);
      ctx.lineTo(at + 324, 208);
      ctx.moveTo(at + 248, 145);
      ctx.lineTo(at + 400, 145);
    });
    // A shelf with jars, pale enough to stay behind
    ctx.globalAlpha = 0.55;
    shape(ctx, look.shelf, () => ctx.roundRect(at + 560, 150, 300, 12, 4), null);
    look.jars.forEach((color, index) => {
      const x = at + 584 + index * 68;
      shape(ctx, "rgb(255 255 255 / 0.75)", () => ctx.roundRect(x, 96, 42, 54, 9), null);
      shape(ctx, color, () => ctx.roundRect(x + 4, 112 + (index % 2) * 9, 34, 34 - (index % 2) * 9, 6), null);
      shape(ctx, look.shelf, () => ctx.roundRect(x + 4, 88, 34, 10, 3), null);
    });
    ctx.globalAlpha = 1;
  }
  const table = ctx.createLinearGradient(0, WORLD.ground, 0, Math.max(bottom, WORLD.ground + 1));
  look.top.forEach((color, at) => table.addColorStop(at, color));
  ctx.fillStyle = table;
  ctx.fillRect(left, WORLD.ground, right - left, bottom - WORLD.ground);
  ctx.fillStyle = mood === "dusk" ? "#54425f" : "#8fa3b0";
  ctx.fillRect(left, WORLD.ground - 1, right - left, 5);
  // Drawers under the worktop
  for (let x = Math.floor(left / 240) * 240; x < right && bottom > WORLD.ground + 40; x += 240) {
    shape(ctx, mood === "dusk" ? "#6a4a5a" : "#e9f0ee", () => ctx.roundRect(x + 10, WORLD.ground + 40, 220, 400, 8), mood === "dusk" ? "#3b2636" : "#9db4b0");
    shape(ctx, "#b7c4cc", () => ctx.roundRect(x + 90, WORLD.ground + 62, 60, 9, 4.5), INK, 1.4);
  }
}

// `mood`: "day", "night" for the secret level, "dusk" for the masters. `turn` tells which level of the
// place it is: the hills far off lie otherwise in each.
export function drawPlace(ctx, left, top, right, bottom, mood = "day", turn = 0) {
  const night = mood === "night";
  const { sky: air, cloud, hills, trees } = { day: DAY, night: NIGHT, dusk: DUSK }[mood];
  const sky = ctx.createLinearGradient(0, Math.min(0, top), 0, WORLD.ground);
  [0, 0.6, 1].forEach((at, index) => sky.addColorStop(at, air[index]));
  ctx.fillStyle = sky;
  ctx.fillRect(left, top, right - left, bottom - top);
  const sun = ctx.createRadialGradient(790, 92, 10, 790, 92, 190);
  sun.addColorStop(0, "rgb(255 246 190 / 0.95)");
  sun.addColorStop(0.24, "rgb(255 243 176 / 0.5)");
  sun.addColorStop(1, "rgb(255 243 176 / 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(left, top, right - left, WORLD.ground - top);
  dot(ctx, "#fff7c4", 790, 92, 40);
  if (night) {
    dot(ctx, air[0], 806, 84, 34);
    for (let index = 0; index < 46; index += 1) dot(ctx, `rgb(255 255 255 / ${0.4 + (index % 4) * 0.15})`, left + ((index * 137.5) % (right - left)), top + ((index * 83.3) % (380 - top)), 1 + (index % 3) * 0.5);
  }
  const clouds = [];
  for (let part = Math.floor(left / 1100); part <= Math.floor(right / 1100); part += 1) clouds.push([190 + part * 1100, 96, 1], [520 + part * 1100, 60, 0.75], [930 + part * 1100, 150, 0.85]);
  for (const [x, y, size] of clouds) {
    shape(ctx, cloud, () => {
      ctx.ellipse(x, y, 54 * size, 15 * size, 0, 0, 7);
      ctx.ellipse(x - 14 * size, y - 13 * size, 24 * size, 18 * size, 0, 0, 7);
      ctx.ellipse(x + 16 * size, y - 9 * size, 19 * size, 14 * size, 0, 0, 7);
    }, null);
  }
  for (const [color, base, height, length] of [[hills[0], 400, 46, 330], [hills[1], 440, 34, 250]]) {
    const high = turn ? 0.7 + ((turn * 4 + base) % 7) * 0.24 : 1;
    const wide = turn ? 0.7 + ((turn * 3) % 5) * 0.22 : 1;
    // Higher ones stand further up, or the valleys would be below the cloth.
    const hill = (x) => base - Math.max(0, high - 1) * height * 0.45 - Math.sin((x + base + turn * 173) / ((length * wide) / 6.28)) * height * 0.5 * high - (turn ? Math.sin((x + turn * 61) / (length * 0.075)) * height * 0.14 : 0);
    shape(ctx, color, () => {
      ctx.moveTo(left, bottom);
      for (let x = left; x <= right + 20; x += 20) ctx.lineTo(x, hill(x));
      ctx.lineTo(right, bottom);
    }, null);
    // Round trees on the ridges
    for (let x = Math.ceil(left / 190) * 190 + (base % 90); x < right; x += 190) {
      shape(ctx, "#8a5a33", () => ctx.rect(x - 2, hill(x) - 14, 4, 18), null);
      dot(ctx, trees[base < 420 ? 0 : 1], x, hill(x) - 24, 13, 15);
    }
  }
  // Gingham cloth
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(left, WORLD.ground, right - left, bottom - WORLD.ground);
  ctx.fillStyle = "rgb(214 48 40 / 0.5)";
  const first = Math.floor(left / 48) * 48;
  for (let x = first; x < right; x += 48) ctx.fillRect(x, WORLD.ground, 24, bottom - WORLD.ground);
  for (let y = WORLD.ground; y < bottom; y += 48) ctx.fillRect(left, y, right - left, 24);
  ctx.fillStyle = "#b3261c";
  ctx.fillRect(left, WORLD.ground - 1, right - left, 4);
  if (night) {
    ctx.fillStyle = "rgb(24 14 74 / 0.42)";
    ctx.fillRect(left, WORLD.ground - 1, right - left, bottom - WORLD.ground + 1);
  }
}

// The place of an episode
// The land at both ends of a level (burger-land.js), as it looks in each place
const LANDS = {
  picnic: { day: ["#7cc152", "#5a9a3c", "#a6de74"], dusk: ["#6a7a4a", "#4a5638", "#9aa860"], night: ["#2f5a4a", "#1f4038", "#4a8068"] },
  kitchen: { day: ["#e9f0ee", "#b9cbc8", "#ffffff"], dusk: ["#6a4a5a", "#4a3046", "#8a6878"], night: ["#6a4a5a", "#4a3046", "#8a6878"] },
  mekong: { day: ["#b8b49a", "#8f8a70", "#7ec05a"], dusk: ["#7a5c5c", "#583f48", "#8a7a4c"], night: ["#4a5262", "#343a4a", "#2f5a48"] },
  market: { day: ["#c9a888", "#9a7458", "#e8cdb0"], dusk: ["#6a4a54", "#4a303e", "#8a6468"] },
  freezer: { day: ["#cfeaf6", "#8fc4de", "#ffffff"], dusk: ["#6f92c4", "#4a6a9e", "#a8c8ec"], night: ["#6f92c4", "#4a6a9e", "#a8c8ec"] },
  hills: { day: ["#9a8a5c", "#6e6040", "#8fcf52"], dusk: ["#70505a", "#4c3444", "#9a8a4a"], night: ["#444a66", "#2c3150", "#3a7058"] },
  galley: { day: ["#a8683a", "#7a4420", "#d79a58"], dusk: ["#6a3c30", "#46242a", "#9a6044"], night: ["#35365a", "#212244", "#5a5e8a"] },
  lagoon: { day: ["#b8a888", "#8a7a62", "#7cc24e"], dusk: ["#70506a", "#4a3050", "#a87a5a"], night: ["#2f4a66", "#1c304a", "#2f7a72"] },
};
export function drawLand(ctx, outlines, place, mood = "day") {
  const [body, shade, edge] = LANDS[place][mood] ?? LANDS[place].day;
  outlines.forEach((points, side) => {
    const way = side ? -1 : 1;
    const last = points.at(-1);
    const along = () => points.forEach(({ x, y }) => ctx.lineTo(x, y));
    const outline = () => {
      ctx.moveTo(points[0].x, WORLD.ground + 2);
      along();
      ctx.lineTo(last.x, WORLD.ground + 2);
      ctx.closePath();
    };
    shape(ctx, body, outline, null);
    ctx.save();
    ctx.beginPath();
    outline();
    ctx.clip();
    const foot = points[0].x;
    if (place === "kitchen") line(ctx, shade, 2, () => {
      // Tiles
      for (let at = 0; at < 1500; at += 60) {
        ctx.moveTo(foot + (at + 44) * way, WORLD.ground);
        ctx.lineTo(foot + (at + 44) * way, last.y);
      }
      for (let y = WORLD.ground - 50; y > WORLD.ground - 800; y -= 50) {
        ctx.moveTo(foot, y);
        ctx.lineTo(foot + 1500 * way, y);
      }
    });
    else if (place === "market") line(ctx, shade, 2, () => {
      // Bricks, each row begins half a brick on
      for (let row = 0; row < 32; row += 1) {
        const y = WORLD.ground - row * 21;
        ctx.moveTo(foot, y);
        ctx.lineTo(foot + 1500 * way, y);
        for (let at = row % 2 ? 24 : 0; at < 1500; at += 48) {
          ctx.moveTo(foot + at * way, y);
          ctx.lineTo(foot + at * way, y - 21);
        }
      }
    });
    else for (let bit = 0; bit < 90; bit += 1) {
      // Tufts on the hill, cracks in the rock
      const at = foot + (14 + ((bit * 61.8) % 1100)) * way;
      const y = WORLD.ground - 12 - ((bit * 37.7) % 420);
      line(ctx, shade, 3, () => {
        if (place === "picnic") {
          ctx.moveTo(at - 6, y - 7);
          ctx.lineTo(at - 2, y);
          ctx.lineTo(at + 1, y - 9);
          ctx.moveTo(at + 2, y);
          ctx.lineTo(at + 7, y - 6);
        } else {
          ctx.moveTo(at - 14, y - 4);
          ctx.lineTo(at - 2, y);
          ctx.lineTo(at + 10, y - 8);
        }
      });
    }
    ctx.restore();
    line(ctx, INK, 13, along);
    line(ctx, edge, 8, along);
    if (manner !== "laos") return;
    // A seam of gold
    ctx.setLineDash([9, 7]);
    line(ctx, THREAD, 2, along);
    ctx.setLineDash([]);
  });
}

export const PLACES = { picnic: drawPlace, kitchen: drawKitchen, mekong: drawMekong, market: drawMarket, freezer: drawFreezer, hills: drawHills, galley: drawGalley, lagoon: drawLagoon };

// A pot whose steam carries burgers up
export function drawSteam(ctx, { x, w, top }, clock) {
  const column = ctx.createLinearGradient(0, top, 0, WORLD.ground);
  column.addColorStop(0, "rgb(255 255 255 / 0)");
  column.addColorStop(1, "rgb(255 255 255 / 0.6)");
  ctx.fillStyle = column;
  ctx.fillRect(x - w / 2, top, w, WORLD.ground - top);
  ctx.lineCap = "round";
  for (let index = 0; index < 9; index += 1) {
    const way = (index / 9 + clock * 0.42) % 1;
    const y = WORLD.ground - 40 - way * (WORLD.ground - 40 - top);
    const at = x + ((index % 3) - 1) * w * 0.28;
    line(ctx, `rgb(255 255 255 / ${0.85 * Math.sin(way * Math.PI)})`, 6, () => {
      ctx.moveTo(at, y + 24);
      ctx.bezierCurveTo(at + 14, y + 12, at - 14, y, at, y - 14);
    });
  }
  shape(ctx, "#51606d", () => ctx.roundRect(x - w / 2 + 2, WORLD.ground - 34, w - 4, 34, [4, 4, 12, 12]));
  shape(ctx, "#8a9aa8", () => ctx.roundRect(x - w / 2 - 4, WORLD.ground - 40, w + 8, 9, 4));
}

// ---------- The title ----------

const FLOOR = WORLD.ground + 14;
// All burgers of a game stand on the table,
const CASTS = {
  sloppy: [["cheese", 92, 42], ["big", 238, 60], ["fish", 776, 40], ["chicken", 872, 40], ["shrimp", 662, 50], ["classic", 482, 84]],
  laos: [["saioua", 88, 40], ["niao", 236, 57], ["mok", 776, 37], ["jee", 874, 33], ["poon", 662, 49], ["laap", 476, 80]],
};
// and all its foes march past in front of them, round and round, the masters among the others. In Laos they dance.
const MARCH = {
  sloppy: [["pickle", 28], ["eggplant", 38], ["onion", 29], ["pumpkin", 40], ["chili", 28], ["corn", 40], ["garlic", 29]],
  laos: [["kheua", 28], ["papaya", 38], ["phet", 25], ["durian", 40], ["lime", 28], ["jackfruit", 40]],
};
const FRONT = WORLD.ground + 58;
const MARCH_SPEED = 34;
const EDGE = 64; // so far beyond the picture they turn round

// Where they are at a time. `span`: from where to where the picture goes; `still`: nobody moves, and all can be seen.
export function marchers(game, clock = 0, { span: [left, right] = [0, WORLD.width], still = false } = {}) {
  const cast = MARCH[game];
  const [start, long] = still ? [right, right - left] : [right + EDGE, right - left + EDGE * 2];
  return cast.map(([kind, r], index) => {
    const place = (index + 0.5) / cast.length;
    // Who stands still leaves the middle to the button.
    const gone = still ? (place < 0.5 ? place * 0.76 : 1 - (1 - place) * 0.76) * long : (place * long + clock * MARCH_SPEED) % long;
    return { kind, r, x: start - gone + (still || game !== "laos" ? 0 : Math.sin(clock * 2.4 + index * 0.8) * 11), y: FRONT - r };
  });
}
// Who throws up everyone else by landing
const HEAVY = { sloppy: "big" };
// How long everyone is busy after a click
export const POKE_SECONDS = 1.1;
// Sticky rice does what it does in the game: it hangs in the air, its strands take hold of whoever stands near and draw
// them up, and at the end of this time the rice is pressed and lets go.
export const RICE_SECONDS = 0.95;
const LET_GO = 0.55;
const CLINGS = 330;
export const RICE_LIFT = 168;
export const riceTime = (kind) => ({ niao: RICE_SECONDS + LET_GO, fish: BUBBLE_SECONDS + DROP_SECONDS, poon: SWING_SECONDS, shrimp: TILT.seconds })[kind] ?? POKE_SECONDS;
// The noodle holds so far above the khao poon burger, which swings on it to both sides and comes down where it stood.
export const SWING_SECONDS = 1.7;
const ROPE = 230;
// How far the table tips for the shrimp burger, from 0 to 1, as in the game
export const titleTilt = (since) => (since >= 0 && since < TILT.seconds ? tiltOf({ tilt: { side: 1, done: since / TILT.seconds } }) : 0);
// The bubble of the fish burger also does what it does in the game: it lifts the next foe, bursts and drops it.
export const BUBBLE_SECONDS = 1.4;
const DROP_SECONDS = 0.45;
const FLOATS = 190;
const floats = (since) => {
  if (since < 0 || since > BUBBLE_SECONDS + DROP_SECONDS) return 0;
  if (since > BUBBLE_SECONDS) return FLOATS * (1 - ((since - BUBBLE_SECONDS) / DROP_SECONDS) ** 2);
  const way = since / BUBBLE_SECONDS;
  return FLOATS * way * way * (3 - 2 * way);
};
const nearestTo = (x, all) => all.reduce((one, other) => (Math.abs(other.x - x) < Math.abs(one.x - x) ? other : one));
// Who that foe is, and where, `since` seconds after a click on the fish burger at the time `at`
export function liftedWhere(since, at = 0, where = {}) {
  const { kind } = nearestTo(titleFigure("fish").x, marchers("sloppy", at, where));
  const { x, y } = titleFigure(kind, at + since, where);
  return { kind, x, y: y - floats(since) };
}

// How far everyone is drawn towards the rice `since` seconds after a click: 0 where they stand, 1 at its side
export function clung(since) {
  if (since < RICE_SECONDS * 0.18 || since > RICE_SECONDS + LET_GO) return 0;
  if (since <= RICE_SECONDS) {
    const way = (since / RICE_SECONDS - 0.18) / 0.82;
    return way * way * (3 - 2 * way);
  }
  // Back again, a little too far and to rest
  const back = (since - RICE_SECONDS) / LET_GO;
  return (1 - back) ** 2 * Math.cos(back * Math.PI * 1.5);
}

// How high the rice is, from 0 to 1: up at once, and down again when it has let go
export function hangs(since) {
  if (since <= 0) return 0;
  if (since < RICE_SECONDS) return 1 - (1 - Math.min(1, since / 0.24)) ** 3;
  return Math.max(0, 1 - ((since - RICE_SECONDS) / (LET_GO * 0.62)) ** 2);
}

// Who is caught, each with how far there is to go, aside and upwards, until it touches the rice. The large one is heavy.
// `at`: when it was clicked
export function caughtOnTitle(game, at = 0, where = {}) {
  const cast = CASTS[game].map(([kind, x, r]) => ({ kind, x, r, y: FLOOR - r }));
  const rice = cast.find(({ kind }) => kind === "niao");
  if (!rice) return [];
  return [...cast, ...marchers(game, at, where)].filter(({ kind, x }) => kind !== "niao" && Math.abs(x - rice.x) < CLINGS)
    .map(({ kind, x, y, r }) => ({ kind, x, r, go: Math.sign(rice.x - x) * Math.max(2, Math.abs(rice.x - x) - (rice.r + r) * 0.72), up: (r > 60 ? 64 : RICE_LIFT * 0.62) + y + r - FLOOR }));
}
const SLAM = 0.55; // when the big one comes down again

// Who is there: what is in front first
export function titleFigureAt(x, y, game = "sloppy", clock = 0, where = {}) {
  const there = CASTS[game].map(([kind, at, r]) => ({ kind, x: at, y: FLOOR - r, r }));
  return [...there, ...marchers(game, clock, where)].reverse().find((one) => Math.hypot(x - one.x, y - one.y) < one.r * 1.1)?.kind ?? null;
}

export function titleFigure(name, clock = 0, where = {}) {
  const burger = Object.values(CASTS).flat().find(([kind]) => kind === name);
  if (burger) return { x: burger[1], y: FLOOR - burger[2], r: burger[2] };
  const game = Object.keys(MARCH).find((one) => MARCH[one].some(([kind]) => kind === name));
  const { x, y, r } = marchers(game, clock, where).find(({ kind }) => kind === name);
  return { x, y, r };
}

// Where the middle of somebody is on the title, `since` seconds after a click
export function titleWhere(name, since, clock = 0, where = {}) {
  const { x, y } = titleFigure(name, clock, where);
  const way = since / riceTime(name);
  const { up = 0, side = 0 } = way < 1 ? TRICKS[name](way) : {};
  return { x: x + side, y: y - up };
}

// What each of them does, `way` from 0 to 1: up, wide, tall, turn, side
const arc = (way) => Math.sin(way * Math.PI);
const swing = (way, times) => Math.sin(way * Math.PI * 2 * times) * (1 - way);
const TRICKS = {
  classic: (way) => ({ tall: 1 - swing(way, 2.5) * 0.3, wide: 1 + swing(way, 2.5) * 0.24 }),
  cheese: (way) => ({ tall: 1 + arc(way) * 0.7 + swing(way, 4) * 0.12, wide: 1 - arc(way) * 0.26 }),
  chicken: (way) => ({ up: arc(way) * 230 + Math.abs(Math.sin(way * 19)) * 16, turn: Math.sin(way * 38) * 0.2 }),
  big: (way) => {
    const fall = SLAM / POKE_SECONDS;
    return way < fall ? { up: Math.sin((way / fall) * Math.PI) * 150 } : { tall: 1 - (1 - way) * 0.8, wide: 1 + (1 - way) * 0.6 };
  },
  // Deep breath, and blow
  fish: (way) => ({ wide: 1 + swing(way, 2.5) * 0.2, tall: 1 - swing(way, 2.5) * 0.18, side: -arc(Math.min(1, way * 3)) * 10, up: arc(way) * 14 }),
  pickle: (way) => ({ up: arc(way) * 130, turn: way * TURN * 2 }),
  onion: (way) => ({ side: Math.sin(way * 60) * 6 * (1 - way), tall: 1 - arc(way) * 0.14 }),
  chili: (way) => ({ wide: 1 + arc(way) * 0.42, tall: 1 + arc(way) * 0.42, side: Math.sin(way * 90) * 4 }),
  eggplant: (way) => ({ turn: swing(way, 3) * 0.42, up: Math.abs(swing(way, 3)) * 18 }),
};

Object.assign(TRICKS, {
  laap: (way) => ({ tall: 1 + swing(way, 4) * 0.22, up: Math.abs(swing(way, 2)) * 30, turn: swing(way, 5) * 0.14 }),
  saioua: (way) => ({ up: Math.abs(Math.sin(way * Math.PI * 4)) * 90 * (1 - way), tall: 1 - Math.abs(Math.cos(way * Math.PI * 4)) * 0.35 * (1 - way), wide: 1 + Math.abs(Math.cos(way * Math.PI * 4)) * 0.25 * (1 - way) }),
  mok: (way) => ({ up: arc(way) * 90, turn: way * -TURN, side: arc(way) * 14 }),
  niao: (way) => {
    // It swells while it draws everyone in, and is pressed flat at the end.
    const press = RICE_SECONDS / riceTime("niao");
    if (way < press) return { wide: 1 + 0.14 * Math.sin((way / press) * Math.PI * 0.5), tall: 1 + 0.1 * Math.sin((way / press) * Math.PI * 0.5) };
    const after = (way - press) / (1 - press);
    return { wide: 1.14 - 0.14 * after + swing(after, 2) * 0.2, tall: 1.1 - 0.1 * after - swing(after, 2) * 0.26 };
  },
  jee: (way) => ({ side: Math.sin(way * TURN) * 34, turn: Math.sin(way * TURN * 2) * 0.24, up: arc(way) * 26 }),
  kheua: TRICKS.pickle,
  lime: (way) => ({ wide: 1 + swing(way, 3) * 0.3, tall: 1 - swing(way, 3) * 0.3 }),
  phet: TRICKS.chili,
  papaya: TRICKS.eggplant,
  // It leans the way the table tips.
  shrimp: (way) => ({ side: arc(way) * 30, turn: arc(way) * 0.24 + swing(way, 4) * 0.08, tall: 1 - swing(way, 3) * 0.1 }),
  poon: (way) => {
    const turn = 0.85 * Math.sin(way * TURN) * Math.min(1, way / 0.14, (1 - way) / 0.14);
    const long = ROPE * (1 - 0.2 * arc(way));
    return { side: Math.sin(turn) * long, up: ROPE - Math.cos(turn) * long, turn: -turn * 0.6 };
  },
  garlic: (way) => ({ side: swing(way, 3) * 22, turn: swing(way, 3) * 0.4 }),
  // A heavy jump
  pumpkin: (way) => (way < 0.5 ? { up: arc(way * 2) * 80, tall: 1.08, wide: 0.95 } : { tall: 1 - swing((way - 0.5) * 2, 2) * 0.3, wide: 1 + swing((way - 0.5) * 2, 2) * 0.24 }),
  corn: (way) => ({ up: Math.abs(Math.sin(way * Math.PI * 3)) * 46 * (1 - way), turn: Math.sin(way * 40) * 0.14 * (1 - way), tall: 1 + arc(way) * 0.12 }),
  durian: (way) => ({ wide: 1 + arc(way) * 0.3 + swing(way, 5) * 0.05, tall: 1 + arc(way) * 0.24 }),
});
TRICKS.jackfruit = TRICKS.pumpkin;

// `pokes` says when who was clicked last, on the same clock.
// `where` is the picture, as for `marchers`.
export function drawTitle(ctx, clock = 0, pokes = {}, game = "sloppy", where = {}) {
  const heavy = HEAVY[game];
  dot(ctx, "rgb(58 29 18 / 0.22)", 480, WORLD.ground + 18, 400, 14);
  const slam = heavy ? clock - (pokes[heavy] ?? -9) - SLAM : -1;
  const riced = clock - (pokes.niao ?? -9);
  const blown = game === "sloppy" ? clock - (pokes.fish ?? -9) : -1;
  const lifted = floats(blown) > 0 ? liftedWhere(blown, pokes.fish, where).kind : null;
  const march = marchers(game, clock, where);
  const tilted = titleTilt(clock - (pokes.shrimp ?? -9)) * 110;
  const caught = game === "laos" && riced < RICE_SECONDS + LET_GO ? caughtOnTitle(game, pokes.niao, where) : [];
  const cling = clung(riced);
  const [sideOf, upOf] = ["go", "up"].map((way) => (kind) => (caught.find((one) => one.kind === kind)?.[way] ?? 0) * cling);
  const lift = caught.length ? hangs(riced) * RICE_LIFT : 0;
  if (caught.length && riced < RICE_SECONDS) {
    const rice = titleFigure("niao");
    const bodies = caught.map(({ kind, r }, id) => {
      const { x, y } = titleFigure(kind, clock, where);
      return { id, r, x: x + sideOf(kind), y: y - upOf(kind) };
    });
    drawRice(ctx, { rice: { from: "rice", to: bodies.map(({ id }) => id), done: riced / RICE_SECONDS }, bodies: [...bodies, { id: "rice", ...rice, y: rice.y - lift }] }, CLINGS);
  }
  const burgers = CASTS[game].map(([kind, x, r]) => ({ kind, x, r, y: FLOOR - r }));
  // Whoever swings on a noodle is in front of all others.
  const swings = burgers.find(({ kind }) => kind === "poon" && clock - (pokes.poon ?? -9) < SWING_SECONDS);
  const all = [...burgers, ...march].map((one, index) => ({ ...one, index }));
  for (const { kind, x, y, r, index } of swings ? [...all.filter((one) => one.kind !== "poon"), all.find((one) => one.kind === "poon")] : all) {
    const way = (clock - (pokes[kind] ?? -9)) / riceTime(kind);
    const burger = Boolean(BURGER_ART[kind]);
    const afloat = kind === lifted ? floats(blown) : 0;
    const held = afloat > 0 || (Boolean(caught.find((one) => one.kind === kind)) && riced < RICE_SECONDS + LET_GO);
    const { up = 0, wide = 1, tall = 1, turn = 0, side = 0 } = way < 1 ? TRICKS[kind](way) : {};
    const step = where.still ? 0 : clock * (burger ? 2.4 : 4.2 - r * 0.03) + index * 0.8;
    const hop = way < 1 || held ? 0 : Math.abs(Math.sin(step)) * (burger ? 9 : 12);
    // They waddle, and slide where the table tips.
    const waddle = burger || way < 1 ? 0 : Math.sin(step) * (game === "laos" ? 0.16 : 0.1);
    const slid = burger ? 0 : tilted;
    // Everyone else is thrown up when the big one lands.
    const thrown = kind !== heavy && slam > 0 && slam < 0.5 ? Math.sin(slam * 2 * Math.PI) * 60 : 0;
    if (!burger) dot(ctx, "rgb(58 29 18 / 0.24)", x + sideOf(kind) + slid, FRONT + 2, r * 0.9, 5);
    if (kind === swings?.kind) drawNoodle(ctx, { noodle: { from: kind, x, y: y - ROPE }, bodies: [{ id: kind, x: x + side, y: y - up, r, vx: Math.cos(way * TURN) * 500 }] }, clock);
    ctx.save();
    ctx.translate(x + side + slid + sideOf(kind), y + r - up - hop - thrown - afloat - (kind === "niao" ? lift : Math.max(0, upOf(kind))));
    ctx.scale(wide, tall);
    // Clicked, thrown up, next to a burger that has been, or only looking about and blinking now and then
    const scared = !burger && burgers.some((one) => Math.abs(one.x - x) < 150 && clock - (pokes[one.kind] ?? -9) < 0.9);
    const mood = way < 1 ? (burger ? "cheer" : "hurt") : thrown || held || scared || (slid && !burger) ? "startled" : !burger && !where.still && (Math.floor(clock / 4) + index) % 4 === 0 ? "smug" : "calm";
    const shut = mood === "calm" && clock % 1.3 < 0.13 && blinks(index, Math.floor(clock / 1.3));
    const look = { clock, face: faceFor(mood, kind, shut ? { eyes: "shut" } : {}) };
    if (burger) drawBurger(ctx, kind, 0, -r, r, turn - (["classic", "laap"].includes(kind) ? 0.05 : 0), look);
    else drawBody(ctx, { kind, x: 0, y: -r, r, a: turn + waddle, layers: 1, cloves: 1, health: 1, maxHealth: 1 }, look);
    if (afloat && blown < BUBBLE_SECONDS) drawBubble(ctx, { x: 0, y: -r, r, bubble: BUBBLE_SECONDS - blown });
    ctx.restore();
  }
}
