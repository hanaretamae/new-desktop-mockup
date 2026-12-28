// What the abilities of the burgers look like: pictures that run over the stage for a moment, behind everybody or in
// front. They change nothing in a game (burger.js does that). burger-view.js starts one for each event of these names.
import { line, shape } from "./burger-art.js";
import { WORLD } from "./burger-parts.js";
import { clamp } from "../numbers.js";

const TURN = Math.PI * 2;
const out = (value) => 1 - (1 - clamp(value)) ** 3;
const part = (value, from, to) => {
  const way = clamp((value - from) / (to - from));
  return way * way * (3 - 2 * way);
};
// Always the same numbers for the same `index`, spread over 0 to 1
const spread = (index, by = 0.618) => (index * by + 0.13) % 1;
const dot = (ctx, fill, x, y, rx, ry = rx, turn = 0, stroke = null, width = 1.4) => shape(ctx, fill, () => ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), turn, 0, TURN), stroke, width);
const seen = (ctx, alpha, draw) => {
  if (alpha <= 0.01) return;
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * Math.min(1, alpha);
  draw();
  ctx.globalAlpha = before;
};

// A splash with arms of unlike length that run down as they hang there
function splat(ctx, x, y, r, arms, fill, edge, sag) {
  shape(ctx, fill, () => {
    for (let step = 0; step < 144; step += 1) {
      const turn = (step / 144) * TURN;
      const arm = Math.floor((turn / TURN) * arms);
      const long = 0.55 + spread(arm) * 0.45;
      const peak = Math.sin(((turn / TURN) * arms - arm) * Math.PI) ** 2.4;
      const reach = r * (0.46 + 0.54 * peak * long);
      ctx.lineTo(x + Math.cos(turn) * reach, y + Math.sin(turn) * reach + Math.max(0, Math.sin(turn)) * peak * long * sag);
    }
    ctx.closePath();
  }, edge, 3);
}

function feather(ctx, x, y, size, turn, fill = "#ffffff", edge = "#c98a3a") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  shape(ctx, fill, () => {
    ctx.moveTo(-size, 0);
    ctx.quadraticCurveTo(-size * 0.2, -size * 0.55, size, 0);
    ctx.quadraticCurveTo(-size * 0.2, size * 0.42, -size, 0);
  }, edge, 1.3);
  line(ctx, edge, 1, () => {
    ctx.moveTo(-size * 1.25, 0);
    ctx.lineTo(size * 0.6, 0);
  });
  ctx.restore();
}

function leaf(ctx, x, y, size, turn, fill = "#5fae3f") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  shape(ctx, fill, () => {
    ctx.moveTo(-size, 0);
    ctx.quadraticCurveTo(0, -size * 0.75, size, 0);
    ctx.quadraticCurveTo(0, size * 0.75, -size, 0);
  }, "#24451a", 1.3);
  line(ctx, "rgb(226 246 176 / 0.85)", 1, () => {
    ctx.moveTo(-size * 0.8, 0);
    ctx.lineTo(size * 0.8, 0);
  });
  ctx.restore();
}

function glint(ctx, x, y, r, fill = "#ffffff") {
  shape(ctx, fill, () => {
    for (let step = 0; step < 8; step += 1) ctx.lineTo(x + Math.cos((step * Math.PI) / 4) * r * (step % 2 ? 0.26 : 1), y + Math.sin((step * Math.PI) / 4) * r * (step % 2 ? 0.26 : 1));
    ctx.closePath();
  }, null);
}

// A wing of five feathers, its shoulder at 0, 0
function wing(ctx, side, lift, size) {
  ctx.save();
  ctx.scale(side, 1);
  ctx.rotate(lift);
  for (let quill = 4; quill >= 0; quill -= 1) {
    const turn = 0.62 - quill * 0.3;
    const long = size * (0.72 + quill * 0.11);
    feather(ctx, Math.cos(turn) * long * 0.62, Math.sin(turn) * long * 0.62, long * 0.62, turn, quill % 2 ? "#fff6e0" : "#ffffff");
  }
  dot(ctx, "#ffe2a8", size * 0.12, 0, size * 0.24, size * 0.18, 0, "#c98a3a", 1.6);
  ctx.restore();
}

// A little fish that swims to the right
function fry(ctx, x, y, size, turn, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  shape(ctx, color, () => {
    ctx.moveTo(-size * 0.7, 0);
    ctx.lineTo(-size * 1.35, -size * 0.55);
    ctx.lineTo(-size * 1.35, size * 0.55);
    ctx.closePath();
    ctx.ellipse(0, 0, size, size * 0.56, 0, 0, TURN);
  }, "#1d4f78", 1.4);
  dot(ctx, "#ffffff", size * 0.45, -size * 0.12, size * 0.2);
  dot(ctx, "#12263a", size * 0.5, -size * 0.12, size * 0.1);
  ctx.restore();
}

// Each has its time in seconds and draws `back`, `front` or both. `way` goes from 0 to 1, `x` and `y` follow whoever it
// belongs to, and `from` stays where it began.
const MOVES = {
  // Ketchup and mustard burst open, hang in the air and run down.
  spill: {
    seconds: 1.25,
    back(ctx, { from: { x, y }, radius, way }) {
      const sag = part(way, 0.22, 1) * 74;
      seen(ctx, 1 - part(way, 0.62, 1), () => {
        splat(ctx, x, y, radius * out(way / 0.26), 13, "#d8321f", "#86170c", sag);
        splat(ctx, x, y, radius * 0.66 * out((way - 0.05) / 0.26), 9, "#f2b01e", "#a8660c", sag * 0.7);
        line(ctx, "rgb(255 255 255 / 0.6)", 5, () => ctx.arc(x, y, radius * 0.3 * out(way / 0.3), Math.PI * 1.1, Math.PI * 1.5));
      });
    },
    // Two jets wind out of it.
    front(ctx, { from: { x, y }, radius, way }) {
      ctx.lineCap = "round";
      seen(ctx, 1 - part(way, 0.34, 0.6), () => {
        for (const [color, edge, start] of [["#ff5a3c", "#86170c", 0], ["#ffd34a", "#a8660c", Math.PI]]) for (let bit = 0; bit < 26; bit += 1) {
          const along = clamp(way / 0.42) - bit * 0.022;
          if (along <= 0) continue;
          const turn = start + along * 7.4;
          dot(ctx, color, x + Math.cos(turn) * radius * 1.12 * along, y + Math.sin(turn) * radius * 1.12 * along, 11 - bit * 0.36, undefined, 0, bit % 3 ? null : edge, 1.2);
        }
      });
    },
  },

  // Threads of cheese shoot out to all sides and spring back into the one that holds.
  string: {
    seconds: 0.6,
    back(ctx, { x, y, way }) {
      const reach = Math.sin(clamp(way / 0.9) * Math.PI) * 92;
      ctx.lineCap = "round";
      for (let thread = 0; thread < 9; thread += 1) {
        const turn = (thread / 9) * TURN + 0.3;
        const long = reach * (0.6 + spread(thread) * 0.55);
        const [tx, ty] = [x + Math.cos(turn) * long, y + Math.sin(turn) * long + 18 * way];
        for (const [color, width] of [["#a8660c", 9], ["#ffc928", 6], ["#fff0a0", 1.8]]) line(ctx, color, width * (1 - way * 0.5), () => {
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo((x + tx) / 2, (y + ty) / 2 + 20 * Math.sin(way * 14 + thread), tx, ty);
        });
        dot(ctx, "#ffc928", tx, ty, 6.5 * (1 - way * 0.6), undefined, 0, "#a8660c", 1.6);
      }
    },
    front(ctx, { x, y, way }) {
      for (let spark = 0; spark < 6; spark += 1) glint(ctx, x + Math.cos(spark * 1.05 + way * 3) * (30 + way * 46), y + Math.sin(spark * 1.05 + way * 3) * (30 + way * 46), 9 * Math.sin(way * Math.PI), "#fff6c0");
    },
  },

  // Real wings, for one beat. The air goes down, and feathers are left behind.
  flap: {
    seconds: 1.1,
    back(ctx, { x, y, from, way }) {
      const beat = clamp(way / 0.46);
      const shown = Math.min(1, beat * 6) * (1 - part(way, 0.36, 0.5));
      seen(ctx, shown, () => {
        ctx.save();
        ctx.translate(x, y - 4);
        for (const side of [-1, 1]) wing(ctx, side, -1.05 + part(beat, 0.08, 0.55) * 1.75 - part(beat, 0.6, 1) * 0.8, 52);
        ctx.restore();
      });
      ctx.lineCap = "round";
      seen(ctx, 1 - part(way, 0.15, 0.55), () => {
        for (let gust = 0; gust < 3; gust += 1) {
          const far = 24 + out(way / 0.5) * (56 + gust * 22);
          for (const side of [-1, 1]) line(ctx, "rgb(255 255 255 / 0.9)", 5 - gust, () => {
            ctx.moveTo(from.x + side * far * 0.34, from.y + far * 0.6);
            ctx.quadraticCurveTo(from.x + side * far * 0.95, from.y + far * 0.95, from.x + side * far * 1.15, from.y + far * 0.3);
          });
        }
      });
    },
    front(ctx, { from, way }) {
      seen(ctx, 1 - part(way, 0.7, 1), () => {
        for (let bit = 0; bit < 7; bit += 1) {
          const side = bit % 2 ? 1 : -1;
          const sway = Math.sin(way * 9 + bit * 1.7);
          feather(ctx, from.x + side * (14 + spread(bit) * 54) * out(way * 2.4) + sway * 13, from.y + 4 + way * (46 + spread(bit, 0.381) * 74), 7 + (bit % 3) * 2, sway * 0.8 + bit, bit % 3 ? "#ffffff" : "#ffe2a8");
        }
      });
    },
  },

  // Bubbles run over to the foe, and small fish swim around the large one until it bursts.
  bubble: {
    seconds: 1.5,
    back(ctx, { x, y, way }) { school(ctx, x, y, way, false); },
    front(ctx, { x, y, from, way }) {
      const [dx, dy] = [x - from.x, y - from.y];
      for (let bit = 0; bit < 20; bit += 1) {
        const at = way * 3.6 - bit * 0.055;
        if (at <= 0 || at >= 1) continue;
        const swell = Math.sin(at * Math.PI);
        dot(ctx, "rgb(190 236 255 / 0.55)", from.x + dx * at - dy * 0.12 * Math.sin(bit * 2.1) * swell, from.y + dy * at - swell * (34 + (bit % 4) * 9), 4 + (bit % 5) * 2.2, undefined, 0, "#ffffff", 1.6);
      }
      school(ctx, x, y, way, true);
    },
  },
  // A crown of water
  pop: {
    seconds: 0.55,
    front(ctx, { x, y, radius = 24, way }) {
      const r = radius + out(way) * 46;
      seen(ctx, 1 - way, () => {
        ctx.setLineDash([12, 10]);
        line(ctx, "#ffffff", 4 * (1 - way) + 1, () => ctx.arc(x, y, r, 0, TURN));
        ctx.setLineDash([]);
        for (let drop = 0; drop < 14; drop += 1) {
          const turn = (drop / 14) * TURN;
          const far = r * (0.84 + (drop % 2) * 0.3);
          dot(ctx, drop % 2 ? "#8fdcff" : "#e6f8ff", x + Math.cos(turn) * far, y + Math.sin(turn) * far + way * way * 60, 7 * (1 - way * 0.6), 4 * (1 - way * 0.6), turn, "#2f7fb5", 1.2);
        }
      });
    },
  },

  // He comes down like a stone out of the sky, and the ground knows where.
  flop: {
    seconds: 0.75,
    back(ctx, { x, y, way }) {
      const heat = part(way, 0, 0.25);
      const tail = 230 * heat;
      for (const [wide, long, color] of [[42, 1, "255 122 46"], [30, 0.78, "255 196 66"], [17, 0.52, "255 250 220"]]) {
        const paint = ctx.createLinearGradient(0, y, 0, y - tail * long);
        paint.addColorStop(0, `rgb(${color} / 0.9)`);
        paint.addColorStop(1, `rgb(${color} / 0)`);
        shape(ctx, paint, () => {
          ctx.moveTo(x - wide, y + 6);
          ctx.quadraticCurveTo(x - wide * 0.7, y - tail * long * 0.5, x + Math.sin(way * 40) * 7, y - tail * long);
          ctx.quadraticCurveTo(x + wide * 0.7, y - tail * long * 0.5, x + wide, y + 6);
          ctx.closePath();
        }, null);
      }
      ctx.lineCap = "round";
      line(ctx, "rgb(255 255 255 / 0.85)", 3, () => {
        for (const side of [-58, -47, 47, 58]) {
          ctx.moveTo(x + side, y - 30 - Math.abs(side) + (way * 300) % 40);
          ctx.lineTo(x + side, y - 110 - Math.abs(side) + (way * 300) % 40);
        }
      });
      // Where he will land
      const near = clamp(1 - (WORLD.ground - y) / 420);
      ctx.setLineDash([10, 7]);
      line(ctx, `rgb(232 64 47 / ${0.35 + near * 0.6})`, 4, () => ctx.ellipse(x, WORLD.ground + 5, 96 - near * 48, 13 - near * 5, 0, 0, TURN));
      ctx.setLineDash([]);
    },
    front(ctx, { x, y }) {
      line(ctx, "rgb(255 255 255 / 0.95)", 6, () => ctx.arc(x, y - 6, 40, Math.PI * 0.18, Math.PI * 0.82));
    },
  },
  // The ground cracks, and dust rolls away to both sides.
  quake: {
    seconds: 1.2,
    front(ctx, { from: { x }, radius, way }) {
      const ground = WORLD.ground;
      const grown = out(way / 0.3);
      ctx.lineCap = ctx.lineJoin = "round";
      seen(ctx, 1 - part(way, 0.6, 1), () => {
        for (const [color, width] of [["#3a1d12", 7], ["#ff9a2e", 2.6]]) line(ctx, color, width, () => {
          for (let split = 0; split < 7; split += 1) {
            const side = split % 2 ? 1 : -1;
            const long = radius * 0.62 * grown * (0.4 + spread(split) * 0.6);
            ctx.moveTo(x, ground + 4);
            for (let step = 1; step <= 5; step += 1) ctx.lineTo(x + side * long * (step / 5), ground + 5 + (split * 9 + 6) * (step / 5) + (step % 2 ? 7 : -5));
          }
        });
      });
      for (const side of [-1, 1]) for (let puff = 0; puff < 13; puff += 1) {
        const lead = out(way * 1.15 - puff * 0.012);
        const r = (12 + spread(puff) * 24) * Math.sin(clamp(way * 1.1 + 0.08) * Math.PI);
        if (r > 1) seen(ctx, 0.92 - way * 0.5, () => dot(ctx, puff % 3 ? "#f6e6cf" : "#e3c8a2", x + side * (24 + lead * radius * (0.45 + puff * 0.045)), ground - 2 - r * 0.6 - spread(puff, 0.381) * 34 * way, r, undefined, 0, "rgb(120 78 44 / 0.45)", 1.6));
      }
      // Bits of what he landed on
      for (let bit = 0; bit < 16; bit += 1) {
        const side = bit % 2 ? 1 : -1;
        const high = Math.sin(clamp(way * 1.3) * Math.PI) * (70 + spread(bit) * 150);
        const at = x + side * (20 + spread(bit, 0.381) * radius * 0.7) * out(way * 1.3);
        if (way * 1.3 < 1) {
          ctx.save();
          ctx.translate(at, ground - high);
          ctx.rotate(way * 9 * side + bit);
          shape(ctx, ["#d9a155", "#e8402f", "#fff6e0"][bit % 3], () => ctx.rect(-6, -4, 12, 8), "#3a1d12", 1.5);
          ctx.restore();
        }
      }
    },
  },

  // Whatever springs back draws rings in the air.
  bounce: {
    seconds: 0.42,
    front(ctx, { from: { x, y }, way }) {
      seen(ctx, 1 - way, () => {
        for (const late of [0, 0.22]) {
          const r = 12 + out(way - late) * 48;
          line(ctx, late ? "#ffd08a" : "#ffffff", 5 * (1 - way) + 1, () => ctx.ellipse(x, y, r * 1.25, r * 0.5, 0, 0, TURN));
        }
        for (let ray = 0; ray < 8; ray += 1) {
          const turn = (ray / 8) * TURN + 0.2;
          line(ctx, "#fff0c0", 3.5, () => {
            ctx.moveTo(x + Math.cos(turn) * (26 + way * 30), y + Math.sin(turn) * (20 + way * 24));
            ctx.lineTo(x + Math.cos(turn) * (36 + way * 44), y + Math.sin(turn) * (28 + way * 34));
          });
        }
      });
    },
  },

  // ---------- Laos ----------

  // A pinch of toasted rice, with mint and dried chili in it, goes round and round, and then: hatschi
  sneeze: {
    seconds: 1.3,
    back(ctx, { from: { x, y }, radius, way }) {
      const grown = out(way / 0.5);
      seen(ctx, 1 - part(way, 0.5, 1), () => {
        for (let puff = 0; puff < 30; puff += 1) {
          const turn = puff * 2.4 + way * 3.4;
          const far = radius * 0.92 * grown * Math.sqrt((puff + 1) / 30);
          dot(ctx, ["rgb(244 227 178 / 0.62)", "rgb(255 250 232 / 0.7)", "rgb(214 170 104 / 0.5)"][puff % 3], x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.86 - way * 22, 17 + (puff % 5) * 5 + way * 14);
        }
      });
      // The sneeze itself, as a star with many points
      const bang = part(way, 0.06, 0.16) * (1 - part(way, 0.2, 0.42));
      if (bang > 0.02) seen(ctx, bang, () => shape(ctx, "#fff6cf", () => {
        for (let tip = 0; tip < 36; tip += 1) {
          const r = radius * (tip % 2 ? 0.52 : 0.78 + spread(tip) * 0.24) * (0.7 + bang * 0.3);
          ctx.lineTo(x + Math.cos((tip / 36) * TURN) * r, y + Math.sin((tip / 36) * TURN) * r);
        }
        ctx.closePath();
      }, "#d08a2a", 4));
    },
    front(ctx, { from: { x, y }, radius, way }) {
      seen(ctx, 1 - part(way, 0.66, 1), () => {
        for (let bit = 0; bit < 46; bit += 1) {
          const turn = bit * 2.4 + way * (5.5 - (bit % 3));
          const far = radius * (0.35 + spread(bit) * 0.85) * out(way / 0.55);
          const [bx, by] = [x + Math.cos(turn) * far, y + Math.sin(turn) * far + way * way * 70];
          if (bit % 6 === 0) leaf(ctx, bx, by, 10, turn * 2, bit % 12 ? "#7fcb45" : "#3f8f4a");
          else if (bit % 7 === 0) {
            dot(ctx, "#e0301e", bx, by, 5.5, 4, turn, "#7a120a", 1.4);
            dot(ctx, "#ffcf7a", bx, by, 2.2, 1.5, turn);
          } else dot(ctx, bit % 2 ? "#fff3cf" : "#c99a4e", bx, by, 4.4, 2.2, turn * 1.7, "rgb(110 66 26 / 0.7)", 0.9);
        }
      });
    },
  },

  // The sausage uncoils once around itself. While it springs, rings stay behind on its way.
  coil: {
    seconds: 3.2,
    back(ctx, move) {
      const { trail, way } = move;
      trail.forEach(([tx, ty], index) => seen(ctx, (index / trail.length) * 0.75 * (1 - part(way, 0.85, 1)), () => {
        for (const [color, width] of [["#6e2412", 7], ["#d0603a", 4], ["#f4b070", 1.4]]) line(ctx, color, width * (0.4 + (index / trail.length) * 0.6), () => ctx.ellipse(tx, ty, 13 + index * 0.9, 8 + index * 0.6, 0.5, 0, TURN));
      }));
      rope(ctx, move, false);
    },
    front(ctx, move) { rope(ctx, move, true); },
  },

  // Young leaves fly over, circle around whoever is caught, and lie down on them.
  wrap: {
    seconds: 1,
    front(ctx, { x, y, from, way }) {
      for (let bit = 0; bit < 14; bit += 1) {
        const at = clamp(way * 2.6 - bit * 0.07);
        if (at <= 0) continue;
        const circle = clamp(way * 1.5 - bit * 0.03);
        const turn = bit * 0.9 + circle * 8;
        const r = 62 * (1 - part(circle, 0.45, 1)) + 14;
        const [tx, ty] = [x + Math.cos(turn) * r, y + Math.sin(turn) * r * 0.62];
        const swell = Math.sin(at * Math.PI) * 52;
        const go = part(at, 0, 1);
        seen(ctx, 1 - part(circle, 0.82, 1), () => leaf(ctx, from.x + (tx - from.x) * go, from.y + (ty - from.y) * go - swell, 10 + (bit % 3) * 3, turn + Math.PI / 2, bit % 2 ? "#5fae3f" : "#86cc58"));
      }
    },
  },
  // Done: the parcel steams.
  tied: {
    seconds: 0.9,
    front(ctx, { from: { x, y }, way }) {
      ctx.lineCap = "round";
      seen(ctx, 1 - way, () => {
        for (const side of [-1, 0, 1]) line(ctx, "rgb(255 255 255 / 0.9)", 7 * (1 - way) + 2, () => {
          ctx.moveTo(x + side * 16, y - 20 - way * 34);
          ctx.bezierCurveTo(x + side * 16 + 13, y - 34 - way * 44, x + side * 16 - 13, y - 48 - way * 54, x + side * 20, y - 62 - way * 66);
        });
        for (let spark = 0; spark < 8; spark += 1) glint(ctx, x + Math.cos(spark * 0.785) * (30 + out(way) * 44), y + Math.sin(spark * 0.785) * (30 + out(way) * 44), 10 * (1 - way), "#ffe9a0");
      });
    },
  },

  // A wave of the river rolls over the ground, higher than anybody there, its crest curling over.
  wave: {
    seconds: 1.35,
    front(ctx, { from: { x }, radius, way }) {
      const ground = WORLD.ground;
      const at = x - 30 + (radius + 40) * out(way * 1.05);
      const high = 132 * Math.sin(clamp(way * 0.98 + 0.12) * Math.PI) ** 0.8;
      const tail = 90 + 210 * part(way, 0, 0.4);
      if (high < 3) return;
      ctx.lineCap = ctx.lineJoin = "round";
      const water = ctx.createLinearGradient(0, ground - high, 0, ground);
      water.addColorStop(0, "rgb(214 250 246 / 0.95)");
      water.addColorStop(0.3, "rgb(86 200 204 / 0.92)");
      water.addColorStop(1, "rgb(24 112 134 / 0.88)");
      const back = (step) => [at - tail * (1 - step), ground - high * step ** 2.1];
      shape(ctx, water, () => {
        ctx.moveTo(at - tail, ground + 3);
        for (let step = 0; step <= 1.001; step += 0.1) ctx.lineTo(...back(step));
        // Over the top, and curling in on itself
        ctx.bezierCurveTo(at + high * 0.34, ground - high * 1.08, at + high * 0.62, ground - high * 0.72, at + high * 0.42, ground - high * 0.46);
        ctx.bezierCurveTo(at + high * 0.42, ground - high * 0.66, at + high * 0.12, ground - high * 0.74, at + high * 0.06, ground - high * 0.46);
        ctx.quadraticCurveTo(at + high * 0.04, ground - high * 0.14, at + high * 0.3, ground + 3);
        ctx.closePath();
      }, "#155a70", 3.4);
      // Threads of light along its back
      for (let row = 1; row <= 4; row += 1) line(ctx, `rgb(255 255 255 / ${0.7 - row * 0.12})`, 3.4 - row * 0.4, () => {
        for (let step = 0.2; step <= 0.98; step += 0.06) {
          const [bx, by] = back(step);
          ctx.lineTo(bx + row * 7, Math.min(ground - 2, by + row * high * 0.16 * step));
        }
      });
      for (let foam = 0; foam < 17; foam += 1) {
        const step = foam / 16;
        const curl = step > 0.6;
        const [fx, fy] = curl ? [at + high * 0.5 * ((step - 0.6) / 0.4), ground - high * (1 - ((step - 0.6) / 0.4) ** 2 * 0.5)] : back(0.55 + step * 0.75);
        dot(ctx, "#ffffff", fx + Math.sin(way * 30 + foam) * 2, fy - 2, 5 + spread(foam) * 6, undefined, 0, "rgb(60 160 172 / 0.6)", 1.2);
      }
      for (let drop = 0; drop < 16; drop += 1) {
        const life = (way * 3 + spread(drop)) % 1;
        dot(ctx, drop % 3 ? "#c9f5f0" : "#ffffff", at - 20 + life * 80 + drop * 2, ground - high - Math.sin(life * Math.PI) * (26 + (drop % 5) * 9), 4.4 * (1 - life), 6 * (1 - life), 0.5, "#1c7d86", 1);
      }
    },
  },

  // The table tips: a sea comes over it from the side that rises, and runs off on the other.
  tilt: {
    seconds: 1.5,
    front(ctx, { from: { x, y }, side = 1, way }) {
      const ground = WORLD.ground;
      ctx.lineCap = ctx.lineJoin = "round";
      // Shrimps thrown out to one side, a fan of them
      seen(ctx, 1 - part(way, 0.3, 0.56), () => {
        for (let index = 0; index < 7; index += 1) {
          const far = 170 * out(way * 2.4) * (0.6 + spread(index) * 0.5);
          const turn = (index - 3) * 0.24 + way * 1.4;
          const [sx, sy] = [x + side * Math.cos(turn) * far, y + Math.sin(turn) * far + way * way * 260];
          for (const [color, width] of [["#3a1d12", 9], ["#ff8f6b", 6]]) line(ctx, color, width, () => ctx.arc(sx, sy, 7, way * 14 + index, way * 14 + index + 3.9));
        }
      });
      const front = side > 0 ? -140 + 1500 * way ** 1.25 : 1100 - 1500 * way ** 1.25;
      const deep = 30 * Math.sin(clamp(way * 1.05) * Math.PI) + 2;
      const level = (step) => ground - deep * (1 - (1 - step) ** 3) - Math.sin(step * 26 - way * 30) * 3.4 * step;
      const water = ctx.createLinearGradient(0, ground - deep, 0, ground + 6);
      water.addColorStop(0, "rgb(190 236 240 / 0.86)");
      water.addColorStop(1, "rgb(44 124 156 / 0.7)");
      seen(ctx, 1 - part(way, 0.84, 1), () => {
        shape(ctx, water, () => {
          ctx.moveTo(front - side * 620, ground + 4);
          for (let step = 0; step <= 1.001; step += 0.05) ctx.lineTo(front - side * 620 * (1 - step), level(step));
          ctx.quadraticCurveTo(front + side * 34, ground - deep * 0.9, front + side * 26, ground + 4);
          ctx.closePath();
        }, "#1f6784", 2.4);
        line(ctx, "rgb(255 255 255 / 0.85)", 3, () => {
          for (let step = 0.1; step <= 1.001; step += 0.05) ctx.lineTo(front - side * 620 * (1 - step), level(step) + 3);
        });
        for (let foam = 0; foam < 13; foam += 1) dot(ctx, "#ffffff", front - side * foam * 9 + side * 22, level(1 - foam / 60) + Math.sin(way * 40 + foam) * 3, 4 + spread(foam) * 6, undefined, 0, "rgb(60 140 172 / 0.6)", 1.2);
        for (let drop = 0; drop < 18; drop += 1) {
          const life = (way * 4 + spread(drop)) % 1;
          dot(ctx, drop % 3 ? "#cdeff4" : "#ffffff", front + side * (life * 70 - drop * 3), ground - deep - Math.sin(life * Math.PI) * (34 + (drop % 5) * 12), 4.4 * (1 - life), 5.6 * (1 - life), 0.5, "#2c7c9c", 1);
        }
      });
    },
  },

  // The noodle flies up in rings before it holds.
  noodle: {
    seconds: 0.7,
    back(ctx, { from: { x, y }, side = 1, way }) {
      ctx.lineCap = "round";
      const reach = out(way * 2.2);
      const [tx, ty] = [x + side * 132 * reach, y - 99 * reach];
      seen(ctx, 1 - part(way, 0.5, 1), () => {
        for (const [color, width] of [["#c98a2c", 5], ["#fffaf0", 3]]) for (let loop = 0; loop < 3; loop += 1) line(ctx, color, width, () => ctx.ellipse(tx, ty + 6, (16 + loop * 15) * (1.5 - reach * 0.7), (7 + loop * 7) * (1.4 - reach * 0.6), loop * 0.5 + way * 5, 0, TURN * 0.9));
      });
    },
    front(ctx, { from: { x, y }, way }) {
      seen(ctx, 1 - way, () => {
        for (let drop = 0; drop < 12; drop += 1) {
          const turn = spread(drop) * TURN;
          const far = 74 * out(way) * (0.5 + spread(drop, 0.37) * 0.6);
          dot(ctx, drop % 3 ? "#f0762e" : "#7fcb45", x + Math.cos(turn) * far, y + Math.sin(turn) * far + way * way * 60, 5 * (1 - way) + 1, 3.4 * (1 - way) + 1, turn, "#8a2c10", 1);
        }
      });
    },
  },

  // Let go: a ring of noodle stays behind, and what flies draws lines of silk.
  letgo: {
    seconds: 0.75,
    back(ctx, { trail, way }) {
      if (trail.length < 2) return;
      ctx.lineCap = ctx.lineJoin = "round";
      seen(ctx, 1 - part(way, 0.5, 1), () => {
        for (const [color, width, shift] of [["#c3274a", 5, -9], ["#f6cd70", 6, 0], ["#2a8f96", 5, 9]]) line(ctx, color, width, () => {
          trail.forEach(([px, py], at) => ctx.lineTo(px, py + shift * (at / trail.length)));
        });
      });
    },
    front(ctx, { from: { x, y }, way }) {
      seen(ctx, 1 - way, () => {
        for (const [color, width] of [["#c98a2c", 4.6], ["#fffaf0", 2.6]]) line(ctx, color, width, () => ctx.ellipse(x, y - 16, 20 + 50 * out(way), 8 + 20 * out(way), way * 2, 0, TURN * 0.86));
      });
    },
  },

  // A salvo off the captain's cob
  salvo: {
    seconds: 0.7,
    front(ctx, { from: { x, y }, way }) {
      seen(ctx, 1 - part(way, 0.5, 1), () => {
        ctx.lineCap = "round";
        for (let ray = 0; ray < 9; ray += 1) {
          const turn = -Math.PI * (0.08 + (ray / 8) * 0.84);
          const near = 26 + 90 * out(way);
          line(ctx, ray % 2 ? "#ffd23c" : "#ffffff", 7 * (1 - way) + 1, () => {
            ctx.moveTo(x + Math.cos(turn) * near, y + Math.sin(turn) * near);
            ctx.lineTo(x + Math.cos(turn) * (near + 30 * (1 - way)), y + Math.sin(turn) * (near + 30 * (1 - way)));
          });
        }
        for (let puff = 0; puff < 7; puff += 1) dot(ctx, "rgb(255 250 236 / 0.9)", x + (puff - 3) * 15 * (1 + way), y - 8 - spread(puff) * 24 * out(way), 15 * (1 - way * 0.5), undefined, 0, "rgb(168 118 44 / 0.4)", 1.2);
      });
    },
  },

  // What comes off a durian: rings that nobody can see through, curling at their edge
  stink: {
    seconds: 1.1,
    back(ctx, { from: { x, y }, radius = 190, way }) {
      seen(ctx, 0.7 * (1 - part(way, 0.35, 1)), () => {
        for (let puff = 0; puff < 14; puff += 1) {
          const turn = (puff / 14) * TURN + way * 0.7;
          const far = radius * 0.78 * out(way * 1.4);
          dot(ctx, puff % 2 ? "#cfd46a" : "#a8b84a", x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.72, 34 * (0.4 + out(way) * 0.7), undefined, 0, "rgb(82 94 20 / 0.5)", 1.6);
        }
      });
    },
    front(ctx, { from: { x, y }, radius = 190, way }) {
      ctx.lineCap = "round";
      seen(ctx, 1 - part(way, 0.45, 1), () => {
        for (let curl = 0; curl < 10; curl += 1) {
          const turn = (curl / 10) * TURN + 0.3;
          const far = radius * (0.3 + 0.62 * out(way * 1.2));
          ctx.save();
          ctx.translate(x + Math.cos(turn) * far, y + Math.sin(turn) * far * 0.76);
          ctx.rotate(turn);
          for (const [color, width] of [["#525e14", 5.4], ["#e8ec9a", 3]]) line(ctx, color, width, () => {
            ctx.moveTo(-26, 0);
            ctx.bezierCurveTo(-14, -11, 2, 11, 12, 0);
            ctx.arc(8, -3, 6, 0.5, -Math.PI * 1.2, true);
          });
          ctx.restore();
        }
      });
    },
  },

  // The rice is one piece now, and small ones jump off it.
  press: {
    seconds: 0.8,
    front(ctx, { from: { x, y }, radius, way }) {
      seen(ctx, 1 - part(way, 0.6, 1), () => {
        for (let ray = 0; ray < 16; ray += 1) {
          const turn = (ray / 16) * TURN;
          const near = radius * (0.35 + out(way) * 0.55);
          line(ctx, ray % 2 ? "#f1c766" : "#fffdf2", 6 * (1 - way) + 1, () => {
            ctx.moveTo(x + Math.cos(turn) * near, y + Math.sin(turn) * near);
            ctx.lineTo(x + Math.cos(turn) * (near + 34 * (1 - way)), y + Math.sin(turn) * (near + 34 * (1 - way)));
          });
        }
        for (let ball = 0; ball < 9; ball += 1) {
          const turn = -Math.PI * (0.1 + (ball / 8) * 0.8);
          const far = radius * 1.1 * out(way);
          dot(ctx, "#fffdf2", x + Math.cos(turn) * far, y + Math.sin(turn) * far + way * way * 130, 10 - way * 3, 8 - way * 2, turn, "#b89a5c", 1.6);
        }
      });
    },
  },
};

// Three small fish that swim around, `front` on the near side of their ring
function school(ctx, x, y, way, front) {
  const come = part(way, 0.14, 0.34) * (1 - part(way, 0.9, 1));
  for (let index = 0; index < 3; index += 1) {
    const turn = way * 9 + (index * TURN) / 3;
    if (Math.sin(turn) > 0 !== front) continue;
    const left = Math.sin(turn) > 0;
    ctx.save();
    ctx.translate(x + Math.cos(turn) * 46, y + Math.sin(turn) * 13);
    if (left) ctx.scale(-1, 1);
    seen(ctx, come, () => fry(ctx, 0, 0, 8.5, 0, ["#ff9a4a", "#ffd34a", "#6fd0f0"][index]));
    ctx.restore();
  }
}

// The sausage around the burger that throws itself: a helix, drawn in halves
function rope(ctx, { x, y, way }, front) {
  const time = way * 3.2;
  const wound = part(time, 0, 0.2) * (1 - part(time, 0.42, 0.7));
  if (wound <= 0.01) return;
  const r = 30 + part(time, 0.36, 0.7) * 46;
  ctx.lineCap = ctx.lineJoin = "round";
  seen(ctx, wound, () => {
    for (const [color, width] of [["#5a1c0e", 13], ["#b8482a", 9.5], ["#e88a58", 3]]) line(ctx, color, width, () => {
      let drawing = false;
      for (let step = 0; step <= 90; step += 1) {
        const turn = (step / 90) * TURN * 3 + time * 11;
        const near = Math.sin(turn) > 0;
        const [px, py] = [x + Math.cos(turn) * r, y - 26 + (step / 90) * 52 + Math.sin(turn) * 9];
        if (near !== front) drawing = false;
        else if (drawing) ctx.lineTo(px, py);
        else {
          ctx.moveTo(px, py);
          drawing = true;
        }
      }
    });
    if (front) for (let herb = 0; herb < 8; herb += 1) leaf(ctx, x + Math.cos(herb * 0.8 + time * 7) * (r + 20), y + Math.sin(herb * 0.8 + time * 7) * (r * 0.7 + 14), 6, herb + time * 9, "#7fcb45");
  });
}

export const MOVE_NAMES = Object.keys(MOVES);
const LONGEST_TRAIL = 14;

// `body` is whom it follows, if anybody
export const startMove = ({ type, x, y, radius, side }, origin = { x, y }, body = null) => ({ type, radius, side, body, x, y, from: { x: origin.x, y: origin.y }, trail: [], age: 0 });

// Moves all of them on and gives back those that still run.
export function runMoves(moves, seconds) {
  for (const move of moves) {
    move.age += seconds;
    if (!move.body) continue;
    [move.x, move.y] = [move.body.x, move.body.y];
    move.trail.push([move.x, move.y]);
    if (move.trail.length > LONGEST_TRAIL) move.trail.shift();
  }
  return moves.filter(({ type, age, body }) => age < MOVES[type].seconds && !(type === "flop" && body && !body.flop) && !(type === "coil" && body && age > 0.7 && !body.springs));
}

export function drawMoves(ctx, moves, layer) {
  for (const move of moves) MOVES[move.type][layer]?.(ctx, { ...move, way: move.age / MOVES[move.type].seconds });
}
