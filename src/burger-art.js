// Pictures of everything in Sloppy Burger, painted on a canvas. Each round
// thing is drawn as if its radius were 20 and scaled from there.
import { WORLD } from "./burger.js";

const INK = "#3a1d12";
const TURN = Math.PI * 2;

export function shape(ctx, fill, draw, stroke = INK, width = 2) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  if (!stroke) return;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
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

// brow: how far the inner ends of the brows are pulled down; 0 has none.
function eyes(ctx, x, y, size, { brow = 0, ink = "#24130c", lid = "", look = -0.2 } = {}) {
  for (const side of [-1, 1]) {
    const at = x + side * size * 1.02;
    dot(ctx, "#ffffff", at, y, size, size * 1.08, 0, ink, size * 0.22);
    dot(ctx, "#24130c", at + size * look, y + size * 0.12, size * 0.46);
    dot(ctx, "#ffffff", at + size * (look - 0.16), y - size * 0.1, size * 0.15);
    if (lid) {
      shape(ctx, lid, () => ctx.arc(at, y, size * 1.02, Math.PI * (side < 0 ? 1.12 : 0.98), Math.PI * (side < 0 ? 2.02 : 1.88)), ink, size * 0.18);
    }
    if (brow) line(ctx, ink, size * 0.55, () => {
      ctx.moveTo(at + side * size * 1.05, y - size * (1.35 + brow * 0.3));
      ctx.lineTo(at - side * size * 0.75, y - size * (1.35 - brow * 0.65));
    });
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

function bun(ctx, top, light = "#ffcf7d", dark = "#e0893a") {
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
    shape(ctx, "#e8402f", () => {
      ctx.moveTo(-9, -16);
      ctx.bezierCurveTo(-13, -27, -4, -27, -3, -21);
      ctx.bezierCurveTo(-2, -30, 6, -29, 5, -21);
      ctx.bezierCurveTo(9, -27, 15, -21, 9, -14);
      ctx.closePath();
    });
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
};

// ---------- Foes ----------

const mouth = (ctx, x, y, size, ink) => {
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

// Melted cheese between two bodies; it sags less the tighter it is.
export function drawString(ctx, from, to, left) {
  const sag = 26 * (1 - left);
  for (const [color, width] of [[INK, 10], ["#ffc928", 6.5], ["#fff0a0", 1.8]]) line(ctx, color, width, () => {
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + sag, to.x, to.y);
  });
}

// ---------- Boxes ----------

const BOX_ART = {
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

export function drawBody(ctx, body, { jiggle = 0 } = {}) {
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.a);
  ctx.lineJoin = ctx.lineCap = "round";
  if (body.r) {
    ctx.scale(body.r / 20, body.r / 20);
    const art = body.kind === "burger" ? BURGER_ART[body.type] : FOE_ART[body.kind];
    art(ctx, body);
  } else {
    BOX_ART[body.kind](ctx, body, { jiggle });
    if (body.health < body.maxHealth * 0.6) crack(ctx, body);
  }
  if (body.sauced) coat(ctx, body.r ? { hw: 19, hh: 19 } : body);
  ctx.restore();
}

export function drawBurger(ctx, type, x, y, r, a = 0) {
  drawBody(ctx, { kind: "burger", type, x, y, r, a });
}

const icons = new Map();

// A picture of a burger ("classic", …) or foe for the buttons and signs.
export function burgerIcon(name) {
  if (!icons.has(name)) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 144;
    const ctx = canvas.getContext("2d");
    ctx.scale(2.6, 2.6);
    drawBody(ctx, { kind: BURGER_ART[name] ? "burger" : name, type: name, x: 27.7, y: 32, r: 20, a: 0, layers: 1, health: 1, maxHealth: 1 });
    icons.set(name, canvas.toDataURL());
  }
  return icons.get(name);
}

// ---------- The place ----------

const DAY = { sky: ["#3fb2e3", "#a9e2ee", "#fff0c9"], cloud: "rgb(255 255 255 / 0.88)", hills: ["#a8dd86", "#6fbd5a"], trees: ["#7cc161", "#4fa045"] };
const NIGHT = { sky: ["#150f3f", "#41327f", "#a4588f"], cloud: "rgb(190 178 240 / 0.3)", hills: ["#3b4a86", "#28346a"], trees: ["#33407a", "#1f2a5a"] };
const DUSK = { sky: ["#5b2a6e", "#e0604a", "#ffc36a"], cloud: "rgb(255 214 190 / 0.6)", hills: ["#8a5a5e", "#5c3f58"], trees: ["#6b4656", "#432f4a"] };

// `mood`: "day", "night" for the secret level, "dusk" for the masters
export function drawPlace(ctx, left, top, right, bottom, mood = "day") {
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
  for (const [x, y, size] of [[190, 96, 1], [520, 60, 0.75], [930, 150, 0.85]]) {
    shape(ctx, cloud, () => {
      ctx.ellipse(x, y, 54 * size, 15 * size, 0, 0, 7);
      ctx.ellipse(x - 14 * size, y - 13 * size, 24 * size, 18 * size, 0, 0, 7);
      ctx.ellipse(x + 16 * size, y - 9 * size, 19 * size, 14 * size, 0, 0, 7);
    }, null);
  }
  for (const [color, base, height, length] of [[hills[0], 400, 46, 330], [hills[1], 440, 34, 250]]) {
    const hill = (x) => base - Math.sin((x + base) / (length / 6.28)) * height * 0.5;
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
const CAST = [
  ["pickle", 742, 32], ["onion", 812, 34], ["chili", 672, 34], ["eggplant", 898, 46],
  ["chicken", 92, 38], ["cheese", 178, 42], ["big", 294, 58], ["classic", 482, 84],
];
// How long everyone is busy after a click
export const POKE_SECONDS = 1.1;
const SLAM = 0.55; // when the big one comes down again

export function titleFigureAt(x, y) {
  return [...CAST].reverse().find(([, at, r]) => Math.hypot(x - at, y - (FLOOR - r)) < r * 1.1)?.[0] ?? null;
}

export function titleFigure(name) {
  const [, x, r] = CAST.find(([kind]) => kind === name);
  return { x, y: FLOOR - r, r };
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
  pickle: (way) => ({ up: arc(way) * 130, turn: way * TURN * 2 }),
  onion: (way) => ({ side: Math.sin(way * 60) * 6 * (1 - way), tall: 1 - arc(way) * 0.14 }),
  chili: (way) => ({ wide: 1 + arc(way) * 0.42, tall: 1 + arc(way) * 0.42, side: Math.sin(way * 90) * 4 }),
  eggplant: (way) => ({ turn: swing(way, 3) * 0.42, up: Math.abs(swing(way, 3)) * 18 }),
};

// `pokes` says when who was clicked last, on the same clock.
export function drawTitle(ctx, clock = 0, pokes = {}) {
  dot(ctx, "rgb(58 29 18 / 0.22)", 480, WORLD.ground + 18, 400, 14);
  const slam = clock - (pokes.big ?? -9) - SLAM;
  CAST.forEach(([kind, x, r], index) => {
    const way = (clock - (pokes[kind] ?? -9)) / POKE_SECONDS;
    const { up = 0, wide = 1, tall = 1, turn = 0, side = 0 } = way < 1 ? TRICKS[kind](way) : {};
    const hop = way < 1 ? 0 : Math.abs(Math.sin(clock * 2.4 + index * 0.8)) * 9;
    // Everyone else is thrown up when the big one lands.
    const thrown = kind !== "big" && slam > 0 && slam < 0.5 ? Math.sin(slam * 2 * Math.PI) * 60 : 0;
    ctx.save();
    ctx.translate(x + side, FLOOR - up - hop - thrown);
    ctx.scale(wide, tall);
    if (BURGER_ART[kind]) drawBurger(ctx, kind, 0, -r, r, turn - (kind === "classic" ? 0.05 : 0));
    else drawBody(ctx, { kind, x: 0, y: -r, r, a: turn + 0.04, layers: 1, health: 1, maxHealth: 1 });
    ctx.restore();
  });
}
