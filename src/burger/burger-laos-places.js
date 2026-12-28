// The four places of Sloppy Burger Laos, as if embroidered on silk: rings of gold thread around the sun, hills with
// stitched contours, water woven of scallops, stalls full of patterned cloth, fields in steps
// above a sea of cloud, a lagoon between rocks. burger-laos-art.js hands over the brushes.
import { WORLD } from "./burger-parts.js";

const TURN = Math.PI * 2;
const GOLD = (alpha) => `rgb(246 205 112 / ${alpha})`;
const wrapped = (value, size) => ((value % size) + size) % size;

// A place that looks the same as in the frame before is kept as a picture: it has thousands of stitches.
function kept(draw) {
  let [last, key, picture] = ["", "", null];
  return (ctx, ...wanted) => {
    const { a, b, c, d, e, f } = ctx.getTransform();
    const now = [a, b, c, d, e, f, ctx.canvas.width, ctx.canvas.height, ...wanted].join(" ");
    if (now !== key && now === last) {
      picture ??= document.createElement("canvas");
      [picture.width, picture.height] = [ctx.canvas.width, ctx.canvas.height];
      const inside = picture.getContext("2d");
      inside.setTransform(a, b, c, d, e, f);
      draw(inside, ...wanted);
      key = now;
    }
    last = now;
    if (now !== key) return draw(ctx, ...wanted);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(picture, 0, 0);
    ctx.restore();
  };
}

export function laosPlaces({ shape, line, dot, star, champa, drawBoat }) {
  const RIVER = {
    day: { sky: ["#2f9db4", "#a5dccd", "#ffe2ae"], sun: "#fff3c0", far: [["#9cc9b4", "#6fae9a"], ["#5fa78a", "#3b8570"], ["#358061", "#1f5c4a"]], field: ["#a8c95a", "#6fa544"], water: ["#d9bd84", "#a07a4e"], shine: "255 248 220", bank: ["#5aa04a", "#2c6636"], trunk: "#6a4327", mat: ["#c23b3a", "#8f2436", "#f2c14e", "#2c4a78"], mist: 0.55, boat: 1, cloud: "255 252 238" },
    dusk: { sky: ["#4a2468", "#e2644e", "#ffcb74"], sun: "#fff0a8", far: [["#c0708a", "#8f4a72"], ["#87456f", "#5c2f5a"], ["#5a2c56", "#361c40"]], field: ["#a8764a", "#6e4640"], water: ["#ef9a58", "#6d3450"], shine: "255 224 150", bank: ["#5c3a48", "#38202f"], trunk: "#2e1828", mat: ["#8f2c3e", "#5c1c34", "#e8a94a", "#2e2a58"], mist: 0.2, boat: 1, cloud: "255 205 160" },
    night: { sky: ["#0b1038", "#22356e", "#51709a"], sun: "#f8f2d4", far: [["#3a5a86", "#274470"], ["#264068", "#182c50"], ["#172c4c", "#0d1c38"]], field: ["#2d5560", "#1b3a4a"], water: ["#33557f", "#12203f"], shine: "196 222 255", bank: ["#234c4c", "#122a34"], trunk: "#101c2a", mat: ["#4a2c5c", "#331c46", "#c79a4c", "#1c2a55"], mist: 0.16, boat: 0.7, cloud: "150 176 226" },
  };

  const fade = (ctx, from, to, colors) => {
    const paint = ctx.createLinearGradient(0, from, 0, to);
    colors.forEach((color, at) => paint.addColorStop(at / (colors.length - 1), color));
    return paint;
  };

  // The sun or moon, in rings of running stitch
  function rings(ctx, x, y, r, color) {
    const shine = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 6);
    shine.addColorStop(0, "rgb(255 236 170 / 0.6)");
    shine.addColorStop(1, "rgb(255 236 170 / 0)");
    dot(ctx, shine, x, y, r * 6);
    ctx.lineCap = "round";
    for (let ring = 0; ring < 5; ring += 1) {
      ctx.setLineDash(ring % 2 ? [2, 9] : [13, 8]);
      line(ctx, GOLD(0.75 - ring * 0.13), 2.2, () => ctx.arc(x, y, r * 1.35 + ring * r * 0.42, 0, TURN));
    }
    ctx.setLineDash([]);
    dot(ctx, color, x, y, r, r, 0, GOLD(0.95), 1.7);
  }

  // A cloud that curls in on itself, as woven ones do
  function cloud(ctx, x, y, size, color) {
    ctx.fillStyle = `rgb(${color} / 0.42)`;
    ctx.beginPath();
    for (const [dx, dy, r] of [[-34, 2, 13], [-14, -8, 19], [10, -4, 16], [30, 3, 11]]) {
      ctx.moveTo(x + (dx + r) * size, y + dy * size);
      ctx.arc(x + dx * size, y + dy * size, r * size, 0, TURN);
    }
    ctx.rect(x - 34 * size, y + 2 * size, 66 * size, 13 * size);
    ctx.fill();
    line(ctx, `rgb(${color} / 0.85)`, 1.7, () => {
      for (const [dx, dy, r, way] of [[-14, -6, 14, 1], [11, -2, 11, -1]]) for (let step = 0; step <= 26; step += 1) {
        const at = step / 26;
        const [px, py] = [x + (dx + way * Math.cos(at * TURN * 1.45) * r * (1 - at * 0.82)) * size, y + (dy + Math.sin(at * TURN * 1.45) * r * (1 - at * 0.82)) * size];
        if (step) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.moveTo(x - 52 * size, y + 16 * size);
      ctx.lineTo(x + 48 * size, y + 16 * size);
    });
  }

  // The hem of a sinh: diamonds within diamonds between two gold lines
  function hem(ctx, left, right, y, high, [ground, , gold, blue]) {
    ctx.fillStyle = ground;
    ctx.fillRect(left, y, right - left, high);
    const [step, middle] = [high * 1.5, y + high / 2];
    const diamonds = (size) => {
      for (let x = Math.floor(left / step) * step; x < right + step; x += step) {
        ctx.moveTo(x - step * size, middle);
        ctx.lineTo(x, middle - high * size * 0.8);
        ctx.lineTo(x + step * size, middle);
        ctx.lineTo(x, middle + high * size * 0.8);
        ctx.closePath();
      }
    };
    for (const [color, size] of [[blue, 0.46], [gold, 0.32], [ground, 0.2], ["#fff3cf", 0.08]]) shape(ctx, color, () => diamonds(size), null);
    line(ctx, gold, 2, () => {
      for (const at of [y + 1, y + high - 1]) {
        ctx.moveTo(left, at);
        ctx.lineTo(right, at);
      }
    });
  }

  // A long cloth to sit on: its hem, and plain rows with small stars woven in
  function mat(ctx, left, right, bottom, colors) {
    const [light, dark, gold] = colors;
    ctx.fillStyle = fade(ctx, WORLD.ground, WORLD.ground + 80, [light, dark]);
    ctx.fillRect(left, WORLD.ground, right - left, bottom - WORLD.ground);
    line(ctx, "rgb(255 235 200 / 0.1)", 1, () => {
      for (let y = WORLD.ground + 26; y < bottom; y += 3.4) {
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
      }
    });
    ctx.globalAlpha = 0.6;
    for (let row = 0, y = WORLD.ground + 40; y < bottom; row += 1, y += 22) for (let x = Math.floor(left / 44) * 44 + (row % 2) * 22; x < right + 8; x += 44) star(ctx, x, y, 4.6, gold, null, 4);
    ctx.globalAlpha = 1;
    hem(ctx, left, right, WORLD.ground, 22, colors);
  }

  // Fronds with all their leaflets
  function palm(ctx, x, y, size, trunk, [light, dark]) {
    const [fx, fy] = [x - 4 * size, y - 118 * size];
    shape(ctx, trunk, () => {
      ctx.moveTo(x - 6 * size, y);
      ctx.quadraticCurveTo(x + 3 * size, y - 60 * size, fx - 3 * size, fy);
      ctx.lineTo(fx + 3 * size, fy);
      ctx.quadraticCurveTo(x + 11 * size, y - 60 * size, x + 6 * size, y);
    }, null);
    line(ctx, GOLD(0.32), 1.2, () => {
      for (let at = 0.05; at < 0.95; at += 0.07) {
        const cx = x + Math.sin(at * Math.PI) * 7 * size - at * 4 * size;
        ctx.moveTo(cx - 4.4 * size, y - at * 118 * size);
        ctx.quadraticCurveTo(cx, y - (at * 118 - 3) * size, cx + 4.4 * size, y - at * 118 * size);
      }
    });
    ctx.lineCap = "round";
    [-3.05, -2.5, -1.95, -1.45, -0.95, -0.45, 0.05].forEach((turn, index) => {
      const [tx, ty] = [fx + Math.cos(turn) * 66 * size, fy + (Math.sin(turn) * 36 + 24) * size];
      const [mx, my] = [(fx + tx) / 2, fy + (Math.sin(turn) * 52 - 14) * size];
      const on = (at) => [(1 - at) ** 2 * fx + 2 * at * (1 - at) * mx + at * at * tx, (1 - at) ** 2 * fy + 2 * at * (1 - at) * my + at * at * ty];
      line(ctx, index % 2 ? light : dark, 2.6 * size, () => {
        for (let at = 0.12; at <= 1; at += 0.075) {
          const [px, py] = on(at);
          const long = (20 * Math.sin(at * 2.6) + 4) * size;
          for (const side of [-1, 1]) {
            ctx.moveTo(px, py);
            ctx.lineTo(px + side * long * 0.45 + Math.cos(turn) * long * 0.4, py + long * (side > 0 ? 0.8 : 0.62));
          }
        }
      });
      line(ctx, GOLD(0.5), 1.1 * size, () => {
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(mx, my, tx, ty);
      });
    });
    for (const [dx, dy] of [[-5, 4], [4, 5], [0, 9]]) dot(ctx, "#d98a3a", fx + dx * size, fy + dy * size, 4.4 * size, 4.4 * size, 0, trunk, 1);
  }

  // A house on stilts on the other bank, with light in its window
  function stiltHouse(ctx, x, y, size, wall, roof) {
    line(ctx, roof, 1.6 * size, () => {
      for (const at of [-12, -4, 4, 12]) {
        ctx.moveTo(x + at * size, y - 9 * size);
        ctx.lineTo(x + at * size, y);
      }
    });
    shape(ctx, wall, () => ctx.rect(x - 14 * size, y - 21 * size, 28 * size, 12 * size), null);
    shape(ctx, "#ffd98a", () => ctx.rect(x - 3 * size, y - 18 * size, 6 * size, 6 * size), null);
    shape(ctx, roof, () => {
      ctx.moveTo(x - 20 * size, y - 19 * size);
      ctx.quadraticCurveTo(x - 9 * size, y - 24 * size, x - 7 * size, y - 34 * size);
      ctx.lineTo(x + 7 * size, y - 34 * size);
      ctx.quadraticCurveTo(x + 9 * size, y - 24 * size, x + 20 * size, y - 19 * size);
      ctx.closePath();
    }, GOLD(0.5), 0.9);
  }

  function drawMekong(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const look = RIVER[mood] ?? RIVER.day;
    ctx.fillStyle = fade(ctx, Math.min(0, top), 360, look.sky);
    ctx.fillRect(left, top, right - left, bottom - top);
    const [sx, sy] = mood === "dusk" ? [640, 236] : [770, 100];
    if (mood === "night") for (let index = 0; index < 70; index += 1) star(ctx, left + ((index * 137.5) % (right - left)), top + ((index * 83.3) % (260 - top)), 1.6 + (index % 4) * 0.9, `rgb(255 244 206 / ${0.4 + (index % 4) * 0.15})`, null, 4);
    rings(ctx, sx, sy, mood === "night" ? 25 : 36, look.sun);
    for (let at = Math.floor(left / 270); at * 270 < right + 80; at += 1) cloud(ctx, at * 270 + 70 + ((turn * 53) % 120), 78 + wrapped(at * 47 + turn * 19, 90), 0.8 + wrapped(at, 3) * 0.22, look.cloud);
    // Egrets on their way home
    if (mood !== "night") line(ctx, "rgb(255 255 255 / 0.95)", 2.2, () => {
      for (const [x, y] of [[404, 150], [428, 138], [452, 146], [476, 134], [380, 164]]) {
        ctx.moveTo(x - 9, y - 4);
        ctx.quadraticCurveTo(x - 4, y - 7, x, y);
        ctx.quadraticCurveTo(x + 4, y - 7, x + 9, y - 4);
      }
    });
    // Steep limestone hills, one row behind the other, with stitched contours and mist between them. Each level
    // (`turn`) has others: slender or broad ones, in another order.
    look.far.forEach((colors, row) => {
      const base = 362 + row * 8;
      const width = (170 - row * 22) * (turn ? 0.66 + ((turn * 3 + row) % 6) * 0.17 : 1);
      const tall = turn ? 0.75 + ((turn * 5 + row * 2) % 6) * 0.13 : 1;
      const ridge = (sink = 0) => {
        ctx.moveTo(left - width, base + sink);
        for (let at = Math.floor(left / width) - 1; at <= Math.ceil(right / width); at += 1) {
          const high = (158 - row * 42) * tall * (0.55 + wrapped(at * 7 + row * 3 + turn * at * at, 5) * 0.12);
          const x = at * width + row * 37 + ((turn * 47) % width);
          ctx.bezierCurveTo(x + width * 0.22, base - high * 0.2 + sink, x + width * 0.24, base - high + sink, x + width * 0.5, base - high + sink);
          ctx.bezierCurveTo(x + width * 0.72, base - high + sink, x + width * 0.78, base - high * 0.25 + sink, x + width, base - 6 + sink);
        }
      };
      const hills = () => {
        ridge();
        ctx.lineTo(right + width, base + 2);
        ctx.closePath();
      };
      shape(ctx, fade(ctx, base - 140 * tall, base, colors), hills, null);
      ctx.save();
      ctx.beginPath();
      hills();
      ctx.clip();
      // Forest hangs on the steep sides
      ctx.fillStyle = "rgb(10 50 40 / 0.16)";
      ctx.beginPath();
      for (let tree = 0; tree < 150; tree += 1) {
        const [x, y] = [left + ((tree * 61.803) % (right - left)), base - ((tree * 23.7) % 90)];
        ctx.moveTo(x + 7, y);
        ctx.ellipse(x, y, 7, 4.5, 0, 0, TURN);
      }
      ctx.fill();
      [11, 25, 42].forEach((sink, index) => {
        ctx.setLineDash(index % 2 ? [3, 6] : [9, 6]);
        line(ctx, GOLD(0.42 - index * 0.1), 1.5, () => ridge(sink));
      });
      ctx.setLineDash([]);
      ctx.restore();
      line(ctx, GOLD(0.55), 1.5, () => ridge());
      ctx.fillStyle = fade(ctx, base - 50, base + 4, ["rgb(255 250 232 / 0)", `rgb(255 250 232 / ${look.mist})`]);
      ctx.fillRect(left, base - 50, right - left, 54);
    });
    // Rice in steps, and a village
    [366, 372, 378].forEach((y, step) => {
      shape(ctx, look.field[step % 2], () => {
        ctx.moveTo(left, 392);
        for (let x = left; x <= right + 24; x += 24) ctx.lineTo(x, y + Math.sin(x / 90 + step * 1.4 + turn) * 3);
        ctx.lineTo(right, 392);
      }, null);
    });
    for (let at = Math.floor(left / 310); at * 310 < right + 40; at += 1) for (const [dx, size] of [[96, 0.9], [134, 1.1], [186, 0.8]]) stiltHouse(ctx, at * 310 + dx + ((turn * 71) % 200), 384, size, look.field[0], look.trunk);
    // The Mekong, wide and brown: scallops that grow towards the near bank
    ctx.fillStyle = fade(ctx, 384, WORLD.ground, look.water);
    ctx.fillRect(left, 384, right - left, WORLD.ground - 384);
    for (let row = 0, y = 390; row < 9; row += 1, y += 6 + row * 1.3) {
      const wide = 13 + row * 3.4;
      line(ctx, `rgb(${look.shine} / ${0.2 + (row % 3) * 0.1})`, 1.3, () => {
        for (let x = Math.floor(left / wide) * wide + (row % 2) * (wide / 2); x < right + wide; x += wide) {
          ctx.moveTo(x - wide / 2, y);
          ctx.quadraticCurveTo(x, y + 2.4 + row * 0.6, x + wide / 2, y);
        }
      });
    }
    // The sun lies on it in pieces
    for (let piece = 0; piece < 13; piece += 1) dot(ctx, `rgb(${look.shine} / ${0.75 - piece * 0.045})`, sx + Math.sin(piece * 2.3) * (4 + piece * 2.4), 390 + piece * 5.6, 26 - Math.abs(piece - 5) * 1.4, 1.7);
    ctx.globalAlpha = look.boat;
    drawBoat(ctx, 700, 408, 0.42);
    drawBoat(ctx, 372, 398, 0.2, 0, false);
    ctx.globalAlpha = 1;
    // The near bank, in blades
    shape(ctx, fade(ctx, 446, WORLD.ground, look.bank), () => {
      ctx.moveTo(left, bottom);
      for (let x = left; x <= right + 20; x += 20) ctx.lineTo(x, 456 - Math.sin(x / 70) * 5 - Math.sin(x / 23) * 3);
      ctx.lineTo(right, bottom);
    }, null);
    ctx.lineCap = "round";
    for (const [color, from] of [[look.bank[1], 0], [look.bank[0], 5]]) line(ctx, color, 2.2, () => {
      for (let x = Math.floor(left / 10) * 10 + from; x < right; x += 10) {
        const tall = 12 + wrapped(x * 7, 11);
        ctx.moveTo(x, WORLD.ground);
        ctx.quadraticCurveTo(x + 1, WORLD.ground - tall * 0.7, x + wrapped(x * 3, 13) - 6, WORLD.ground - tall);
      }
    });
    for (let x = Math.floor(left / 118) * 118 + 40, index = 0; x < right; x += 118, index += 1) champa(ctx, x + (index % 3) * 21, WORLD.ground - 9 - (index % 2) * 4, 6.5, index);
    for (let at = Math.floor(left / 960) * 960; at < right; at += 960) {
      palm(ctx, at + 52, 464, 1.1, look.trunk, look.bank);
      palm(ctx, at + 912, 466, 0.85, look.trunk, look.bank);
    }
    mat(ctx, left, right, bottom, look.mat);
  }

  // ---------- The night market ----------

  const STALLS = [["#c92f43", "#f6e6c4", "#f2b63c"], ["#27599c", "#f6e6c4", "#e8693c"], ["#8a2c6a", "#f2b63c", "#f6e6c4"], ["#1f7d72", "#f6e6c4", "#f2b63c"]];
  const CLOTHS = [["#b92e5e", "#f4c65a"], ["#2b5f9e", "#f6e6c4"], ["#d8922c", "#7a1f3c"], ["#2f8058", "#f4c65a"], ["#6a3a98", "#f2a0b8"]];

  // A folded sinh over a pole
  function cloth(ctx, x, y, wide, high, [ground, thread]) {
    shape(ctx, ground, () => ctx.rect(x, y, wide, high), "rgb(40 10 40 / 0.55)", 1);
    line(ctx, thread, 1.2, () => {
      for (const at of [0.62, 0.92]) {
        ctx.moveTo(x, y + high * at);
        ctx.lineTo(x + wide, y + high * at);
      }
      for (let step = 0; step <= 6; step += 1) {
        const [px, py] = [x + (step / 6) * wide, y + high * (step % 2 ? 0.68 : 0.86)];
        if (step) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      for (const at of [0.25, 0.5, 0.75]) {
        ctx.moveTo(x + wide * at, y + 3);
        ctx.lineTo(x + wide * at, y + high * 0.54);
      }
    });
  }

  // Of mulberry paper: a star, or a melon with ribs and a tassel
  function lantern(ctx, x, y, size, color, kind) {
    const shine = ctx.createRadialGradient(x, y, 2, x, y, size * 3.4);
    shine.addColorStop(0, "rgb(255 214 130 / 0.7)");
    shine.addColorStop(1, "rgb(255 190 90 / 0)");
    dot(ctx, shine, x, y, size * 3.4);
    if (kind) {
      star(ctx, x, y, size * 1.35, color, "#7a2a1c", kind === 1 ? 5 : 8);
      star(ctx, x, y, size * 0.7, "#fff3c4", null, kind === 1 ? 5 : 8);
    } else {
      dot(ctx, color, x, y, size * 0.86, size, 0, "#7a2a1c", 1.3);
      line(ctx, "rgb(122 42 28 / 0.55)", 1, () => {
        for (const rib of [0.3, 0.62]) ctx.ellipse(x, y, size * 0.86 * rib, size, 0, 0, TURN);
      });
      dot(ctx, "rgb(255 250 214 / 0.7)", x, y, size * 0.34, size * 0.52);
    }
    line(ctx, "#f2b63c", 1.6, () => {
      for (const at of [-2.5, 0, 2.5]) {
        ctx.moveTo(x, y + size);
        ctx.lineTo(x + at, y + size + 9);
      }
    });
  }

  function drawMarket(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const late = mood === "dusk";
    ctx.fillStyle = fade(ctx, Math.min(0, top), 380, late ? ["#170b32", "#4c1f58", "#a8425a"] : ["#101f56", "#4a4596", "#f0907a"]);
    ctx.fillRect(left, top, right - left, bottom - top);
    for (let index = 0; index < 46; index += 1) star(ctx, left + ((index * 137.5) % (right - left)), top + ((index * 61.3) % (210 - top)), 1.5 + (index % 4) * 0.8, `rgb(255 244 206 / ${0.35 + (index % 4) * 0.15})`, null, 4);
    rings(ctx, 820, 104, 24, "#fff4cf");
    for (let at = Math.floor(left / 330); at * 330 < right + 80; at += 1) cloud(ctx, at * 330 + 60 + ((turn * 41) % 140), 128 + wrapped(at * 31, 50), 0.9, late ? "214 130 170" : "190 176 236");
    // The hill in the middle of the town, trees upon trees, from another side in each level
    const [wide, tall] = turn ? [560 + ((turn * 5) % 7) * 120, 105 + ((turn * 3) % 5) * 22] : [960, 120];
    const crest = (x) => 330 - Math.sin(((x + 260 + turn * 190) / wide) * Math.PI) ** 2 * tall;
    for (const [row, color] of (late ? ["#3a1f4c", "#2a1540", "#1d0e30"] : ["#3f4888", "#2f3a74", "#222b5e"]).entries()) {
      shape(ctx, color, () => {
        ctx.moveTo(left, 400);
        for (let x = left; x <= right + 8; x += 8) ctx.lineTo(x, crest(x) + row * 26 - Math.abs(Math.sin(x / 19 + row * 1.7)) * 9);
        ctx.lineTo(right, 400);
      }, null);
      ctx.setLineDash([6, 7]);
      line(ctx, GOLD(0.3), 1.2, () => {
        for (let x = left; x <= right + 8; x += 8) ctx.lineTo(x, crest(x) + 5 + row * 26 - Math.abs(Math.sin(x / 19 + row * 1.7)) * 9);
      });
      ctx.setLineDash([]);
    }
    // Old houses with tiles, shutters and balconies
    const dark = "rgb(30 12 44 / 0.65)";
    for (let at = Math.floor(left / 214) * 214, index = Math.floor(left / 214); at < right; at += 214, index += 1) {
      const wall = late ? ["#7a4a62", "#5a3a5c"] : ["#d9b48e", "#b7a6a4"];
      shape(ctx, wall[wrapped(index, 2)], () => ctx.rect(at + 8, 268, 196, 180), dark);
      const roof = () => {
        ctx.moveTo(at - 8, 274);
        ctx.quadraticCurveTo(at + 22, 258, at + 34, 222);
        ctx.lineTo(at + 178, 222);
        ctx.quadraticCurveTo(at + 190, 258, at + 220, 274);
        ctx.closePath();
      };
      shape(ctx, late ? "#5a2436" : "#a04a38", roof, dark);
      ctx.save();
      ctx.beginPath();
      roof();
      ctx.clip();
      line(ctx, late ? "rgb(255 170 150 / 0.22)" : "rgb(255 220 180 / 0.4)", 1.3, () => {
        for (let row = 0; row < 7; row += 1) for (let x = at - 10 + (row % 2) * 6; x < at + 226; x += 12) {
          ctx.moveTo(x, 226 + row * 8);
          ctx.quadraticCurveTo(x + 6, 233 + row * 8, x + 12, 226 + row * 8);
        }
      });
      ctx.restore();
      for (const x of [34, 88, 142]) {
        shape(ctx, fade(ctx, 284, 328, ["#fff0b4", "#ffb95a"]), () => ctx.roundRect(at + x, 284, 34, 44, [17, 17, 0, 0]), dark);
        line(ctx, "rgb(90 40 30 / 0.6)", 1.4, () => {
          ctx.moveTo(at + x + 17, 284);
          ctx.lineTo(at + x + 17, 328);
          ctx.moveTo(at + x, 304);
          ctx.lineTo(at + x + 34, 304);
        });
        for (const side of [-10, 34]) {
          shape(ctx, late ? "#2f5666" : "#3c8290", () => ctx.rect(at + x + side, 286, 10, 42), dark, 1.2);
          line(ctx, "rgb(255 255 255 / 0.28)", 1, () => {
            for (let y = 291; y < 326; y += 5) {
              ctx.moveTo(at + x + side + 2, y);
              ctx.lineTo(at + x + side + 8, y);
            }
          });
        }
      }
      line(ctx, late ? "#3a1c34" : "#6e3c30", 2.2, () => {
        ctx.moveTo(at + 10, 334);
        ctx.lineTo(at + 202, 334);
        for (let x = 16; x < 200; x += 9) {
          ctx.moveTo(at + x, 334);
          ctx.lineTo(at + x, 348);
        }
      });
    }
    // Tents, lit from within, each hung with cloth
    for (let at = Math.floor(left / 172) * 172; at < right; at += 172) {
      const number = wrapped(at / 172, 4);
      const [one, two, edge] = STALLS[number];
      const light = ctx.createRadialGradient(at + 86, 410, 6, at + 86, 420, 100);
      light.addColorStop(0, "#fff0b8");
      light.addColorStop(0.55, "#ffc46a");
      light.addColorStop(1, "#8a3a48");
      ctx.fillStyle = light;
      ctx.fillRect(at + 8, 374, 156, WORLD.ground - 374);
      line(ctx, "#4a2430", 4, () => {
        for (const x of [10, 162]) {
          ctx.moveTo(at + x, 380);
          ctx.lineTo(at + x, WORLD.ground);
        }
      });
      for (let piece = 0; piece < 6; piece += 1) cloth(ctx, at + 17 + piece * 23.6, 396, 20, 32 + ((piece * 5 + number * 3) % 3) * 4, CLOTHS[(piece + number) % 5]);
      // The table: a cloth to the ground, bowls and baskets on it
      shape(ctx, one, () => ctx.rect(at + 12, 450, 148, WORLD.ground - 448), "rgb(40 10 40 / 0.55)", 1.2);
      line(ctx, edge, 1.5, () => {
        for (let step = 0; step <= 24; step += 1) ctx.lineTo(at + 12 + step * (148 / 24), step % 2 ? 456 : 463);
      });
      for (let piece = 0; piece < 6; piece += 1) shape(ctx, CLOTHS[(piece * 2 + number) % 5][0], () => {
        const x = at + 28 + piece * 23;
        ctx.moveTo(x - 8, 442);
        ctx.quadraticCurveTo(x, 459, x + 8, 442);
        ctx.closePath();
      }, "rgb(40 10 40 / 0.55)", 1);
      for (let part = 0; part < 8; part += 1) shape(ctx, part % 2 ? two : one, () => {
        const [from, to] = [at + part * 21.5, at + (part + 1) * 21.5];
        ctx.moveTo(at + 86 + (from - at - 86) * 0.5, 342);
        ctx.lineTo(at + 86 + (to - at - 86) * 0.5, 342);
        ctx.lineTo(to, 382);
        ctx.quadraticCurveTo((from + to) / 2, 398, from, 382);
        ctx.closePath();
      }, "rgb(40 10 40 / 0.6)", 1.3);
      line(ctx, edge, 1.8, () => {
        for (let part = 0; part < 8; part += 1) {
          ctx.moveTo(at + part * 21.5, 379);
          ctx.quadraticCurveTo(at + (part + 0.5) * 21.5, 395, at + (part + 1) * 21.5, 379);
        }
      });
    }
    // Dimmed, so that whoever plays in front of it stands out
    const dim = late ? "30 8 44" : "50 24 80";
    ctx.fillStyle = fade(ctx, 200, 300, [`rgb(${dim} / 0)`, `rgb(${dim} / ${late ? 0.42 : 0.3})`]);
    ctx.fillRect(left, 200, right - left, WORLD.ground - 200);
    // Lanterns on a line, high enough to stay out of the way
    const hangs = (x) => 26 + Math.sin((wrapped(x, 240) / 240) * Math.PI) * 26;
    line(ctx, "rgb(20 8 34 / 0.85)", 2, () => {
      for (let x = Math.floor(left / 240) * 240; x <= right + 12; x += 12) ctx.lineTo(x, hangs(x));
    });
    for (let index = Math.floor(left / 30); index * 30 < right; index += 1) {
      const x = index * 30 + 15;
      if (index % 2) shape(ctx, CLOTHS[wrapped(index, 5)][0], () => {
        ctx.moveTo(x - 6, hangs(x) - 0.5);
        ctx.lineTo(x + 6, hangs(x) + 0.5);
        ctx.lineTo(x, hangs(x) + 13);
        ctx.closePath();
      }, GOLD(0.7), 1);
      else lantern(ctx, x, hangs(x) + 15, 10, ["#ffcf5a", "#ff8a5a", "#ffe9a8", "#f56a8a"][wrapped(index / 2, 4)], wrapped(index / 2, 3));
    }
    mat(ctx, left, right, bottom, late ? ["#6a2440", "#46162f", "#e8a94a", "#27305e"] : ["#a33248", "#74203c", "#f2c14e", "#28487a"]);
  }

  // ---------- Above the clouds ----------

  const HEIGHTS = {
    day: { sky: ["#3f8fd0", "#a9dcec", "#ffedc4"], sun: "#fff6cc", rock: [["#a5c8cf", "#7ba9ae"], ["#74a898", "#4c8272"], ["#4a8a5e", "#2a6044"]], sea: "255 255 252", water: ["#d6f2f2", "#8fcfe0"], rice: ["#b4dc5a", "#6fae3c"], dam: "#7a5a34", trunk: "#5a3a22", mat: ["#7a3a94", "#54246c", "#f2c14e", "#1f6a5c"], cloud: "255 255 250" },
    dusk: { sky: ["#33205e", "#c4527a", "#ffbe6e"], sun: "#ffe39a", rock: [["#a8688e", "#7a4674"], ["#724068", "#4a284e"], ["#4a2a50", "#2c1838"]], sea: "255 190 170", water: ["#ffcf9a", "#b0607c"], rice: ["#a8904a", "#6a5a3a"], dam: "#4a2c34", trunk: "#2e1828", mat: ["#5c2468", "#3a1448", "#e8a94a", "#1f4a55"], cloud: "255 190 190" },
    night: { sky: ["#0a1036", "#243a78", "#5f7fae"], sun: "#f8f2d4", rock: [["#4a6a98", "#33507e"], ["#2e4f74", "#1d3658"], ["#1c3a52", "#10243a"]], sea: "150 175 220", water: ["#6f90c0", "#2f4c80"], rice: ["#4a8a6a", "#2c6050"], dam: "#2a2c44", trunk: "#1a1c30", mat: ["#3c2460", "#221440", "#d8a94a", "#1a3f55"], cloud: "120 145 195" },
  };

  // Billows of cloud from bank to bank, their upper edge stitched in gold
  function sea(ctx, left, right, y, size, color, alpha, shift) {
    const from = Math.floor((left - shift) / size) - 1;
    const billows = () => {
      ctx.moveTo(left - size, y + size * 1.4);
      for (let at = from; at * size + shift < right + size; at += 1) {
        const [x, r] = [at * size + shift, size * (0.5 + wrapped(at * 3, 4) * 0.09)];
        ctx.arc(x + size / 2, y + size * 0.36, r, Math.PI * 1.04, Math.PI * 1.96);
      }
      ctx.lineTo(right + size, y + size * 1.4);
      ctx.closePath();
    };
    shape(ctx, fade(ctx, y - size * 0.4, y + size * 1.2, [`rgb(${color} / ${alpha})`, `rgb(${color} / ${alpha * 0.45})`]), billows, null);
    ctx.setLineDash([8, 6]);
    line(ctx, GOLD(0.5), 1.3, billows);
    ctx.setLineDash([]);
  }

  function drawHills(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const look = HEIGHTS[mood] ?? HEIGHTS.day;
    ctx.fillStyle = fade(ctx, Math.min(0, top), 350, look.sky);
    ctx.fillRect(left, top, right - left, bottom - top);
    if (mood === "night") for (let index = 0; index < 60; index += 1) star(ctx, left + ((index * 137.5) % (right - left)), top + ((index * 83.3) % (250 - top)), 1.6 + (index % 4) * 0.9, `rgb(255 246 214 / ${0.4 + (index % 3) * 0.2})`);
    rings(ctx, 210 + ((turn * 137) % 560), 96, mood === "night" ? 25 : 34, look.sun);
    for (let at = Math.floor(left / 290); at * 290 < right + 80; at += 1) cloud(ctx, at * 290 + 110 + ((turn * 67) % 130), 58 + wrapped(at * 41 + turn * 23, 70), 0.75 + wrapped(at, 3) * 0.2, look.cloud);
    // Towers of limestone stand out of the clouds, each row nearer and darker.
    look.rock.forEach((colors, row) => {
      const step = 236 - row * 34;
      const base = 300 + row * 40;
      for (let at = Math.floor(left / step) - 1; at * step < right + step; at += 1) {
        const seed = wrapped(at * 7 + row * 5 + turn * (at + 11), 6);
        const [x, wide, high] = [at * step + row * 61 + ((turn * 59) % step), step * (0.3 + seed * 0.03), 92 + seed * 21 - row * 12];
        const tower = () => {
          ctx.moveTo(x - wide, base + 60);
          ctx.bezierCurveTo(x - wide * 0.9, base - high * 0.5, x - wide * 0.62, base - high, x - wide * 0.1, base - high);
          ctx.bezierCurveTo(x + wide * 0.34, base - high * 1.02, x + wide * 0.4, base - high * 0.66, x + wide * 0.62, base - high * 0.58);
          ctx.bezierCurveTo(x + wide * 0.86, base - high * 0.5, x + wide * 0.86, base, x + wide, base + 60);
          ctx.closePath();
        };
        shape(ctx, fade(ctx, base - high, base + 40, colors), tower, GOLD(0.5), 1.4);
        ctx.save();
        ctx.beginPath();
        tower();
        ctx.clip();
        ctx.fillStyle = "rgb(16 60 40 / 0.2)";
        ctx.beginPath();
        for (let tree = 0; tree < 16; tree += 1) {
          const [tx, ty] = [x - wide + ((tree * 61.8) % (wide * 2)), base - high + 6 + ((tree * 23.7) % high)];
          ctx.moveTo(tx + 9, ty);
          ctx.ellipse(tx, ty, 9, 5, 0, 0, TURN);
        }
        ctx.fill();
        ctx.setLineDash([9, 6]);
        line(ctx, GOLD(0.34), 1.4, () => {
          for (const at of [0.3, 0.55, 0.8]) {
            ctx.moveTo(x - wide, base - high + high * at + 8);
            ctx.quadraticCurveTo(x, base - high + high * at - 12, x + wide, base - high + high * at + 10);
          }
        });
        ctx.setLineDash([]);
        ctx.restore();
      }
      sea(ctx, left, right, base + 6, 74 - row * 8, look.sea, 0.72 - row * 0.1, row * 29 + ((turn * 43) % 70));
    });
    // Rice in steps up to the feet of the players: water between dams, and young rice in rows
    for (let step = 0; step < 4; step += 1) {
      const y = 398 + step * 18;
      const edge = (x) => y + Math.sin(x / (96 + step * 22) + step * 1.9 + turn * 0.8) * (9 - step * 1.5);
      const field = (sink) => {
        for (let x = left; x <= right + 16; x += 16) ctx.lineTo(x, edge(x) + sink);
      };
      shape(ctx, look.dam, () => {
        field(0);
        ctx.lineTo(right + 16, WORLD.ground + 4);
        ctx.lineTo(left, WORLD.ground + 4);
        ctx.closePath();
      }, null);
      shape(ctx, fade(ctx, y, y + 18, look.water), () => {
        field(4);
        ctx.lineTo(right + 16, WORLD.ground + 4);
        ctx.lineTo(left, WORLD.ground + 4);
        ctx.closePath();
      }, null);
      line(ctx, look.rice[step % 2], 4, () => field(0));
      line(ctx, look.rice[(step + 1) % 2], 1.8, () => {
        for (let x = Math.floor(left / 9) * 9 + step * 3; x < right; x += 9) {
          const low = edge(x) + 13;
          ctx.moveTo(x, low);
          ctx.lineTo(x - 2, low - 7);
          ctx.moveTo(x, low);
          ctx.lineTo(x + 3, low - 6);
        }
      });
    }
    // A hut where the farmers rest, and palms
    for (let at = Math.floor(left / 620); at * 620 < right + 40; at += 1) stiltHouse(ctx, at * 620 + 330 + ((turn * 83) % 260), 412, 1.5, look.dam, look.trunk);
    for (let at = Math.floor(left / 960) * 960; at < right; at += 960) {
      palm(ctx, at + 30 + ((turn * 29) % 60), 470, 0.9, look.trunk, look.rice);
      palm(ctx, at + 936, 470, 1.05, look.trunk, look.rice);
    }
    for (let x = Math.floor(left / 142) * 142 + 60, index = 0; x < right; x += 142, index += 1) champa(ctx, x, WORLD.ground - 8 - (index % 2) * 5, 6.5, index);
    mat(ctx, left, right, bottom, look.mat);
  }

  const BLUE = {
    day: { sky: ["#ffb27a", "#ffdcae", "#fff4d6"], sun: "#fffbe4", rock: [["#c9a9b8", "#a988a4"], ["#7f9a8e", "#5b7c70"], ["#4f8a52", "#2c5e3c"]], face: "255 240 214", water: ["#1fb7b4", "#36d3c4", "#a8f2dc"], deep: "#0f8a96", shine: "255 255 255", bank: ["#7cc24e", "#3f8a38"], trunk: "#6a4327", mat: ["#1f7f86", "#125a66", "#f6cd70", "#c3274a"], silk: ["#d8324a", "#f0a43a", "#2a8f96", "#7a3a94"], cloud: "255 250 240", mist: 0.5 },
    dusk: { sky: ["#3a2468", "#d85a78", "#ffc07a"], sun: "#fff0b4", rock: [["#9a5a86", "#744272"], ["#643a68", "#46284f"], ["#40294e", "#271736"]], face: "255 190 150", water: ["#3f4f8a", "#a85a86", "#ffb48a"], deep: "#2c2f62", shine: "255 226 180", bank: ["#5c4a58", "#332438"], trunk: "#2a1626", mat: ["#1f4a5c", "#122f44", "#e8a94a", "#8f2440"], silk: ["#b8284a", "#d8842c", "#2a6a80", "#5c2a78"], cloud: "255 196 180", mist: 0.26 },
    night: { sky: ["#070d30", "#1c3470", "#4a78a8"], sun: "#f8f2d4", rock: [["#3a5688", "#283f6e"], ["#23406a", "#162c50"], ["#16344a", "#0b2034"]], face: "176 206 250", water: ["#114a6a", "#1c7a8c", "#5cc0c0"], deep: "#0a2c4a", shine: "200 246 250", bank: ["#1f4e4a", "#0f2c32"], trunk: "#0f1a28", mat: ["#143c50", "#0a2438", "#d8a94a", "#5c1c3c"], silk: ["#8f2448", "#b87428", "#22607a", "#4a2468"], cloud: "140 168 214", mist: 0.2 },
  };

  // A balloon far away, of silk in gores, its lamp lit
  function balloonFar(ctx, x, y, size, colors, lit) {
    ctx.save();
    // Paler than the balloons of the game, which are to be hit
    ctx.globalAlpha *= 0.42;
    const skin = () => {
      ctx.moveTo(x - 9 * size, y + 26 * size);
      ctx.bezierCurveTo(x - 16 * size, y + 16 * size, x - 28 * size, y + 10 * size, x - 27 * size, y - 4 * size);
      ctx.bezierCurveTo(x - 26 * size, y - 35 * size, x + 26 * size, y - 35 * size, x + 27 * size, y - 4 * size);
      ctx.bezierCurveTo(x + 28 * size, y + 10 * size, x + 16 * size, y + 16 * size, x + 9 * size, y + 26 * size);
      ctx.closePath();
    };
    if (lit) dot(ctx, "rgb(255 220 130 / 0.26)", x, y, 46 * size);
    shape(ctx, colors[0], skin, null);
    ctx.save();
    ctx.beginPath();
    skin();
    ctx.clip();
    [20, 12, 4.5].forEach((wide, index) => dot(ctx, colors[(index + 1) % colors.length], x, y - 3 * size, wide * size, 33 * size, 0, GOLD(0.7), 1));
    shape(ctx, colors[3], () => ctx.rect(x - 30 * size, y + 1 * size, 60 * size, 6 * size), GOLD(0.9), 1);
    ctx.restore();
    line(ctx, GOLD(0.9), 1.4, skin);
    line(ctx, GOLD(0.8), 0.9, () => {
      for (const side of [-1, 1]) {
        ctx.moveTo(x + side * 8 * size, y + 26 * size);
        ctx.lineTo(x + side * 5 * size, y + 36 * size);
      }
    });
    shape(ctx, "#8a5a24", () => ctx.rect(x - 5.5 * size, y + 36 * size, 11 * size, 7 * size), GOLD(0.7), 0.8);
    ctx.restore();
  }

  // The lagoon of Vang Vieng: sheer rocks with bare faces and trees on their heads, water of a blue seen nowhere else,
  // that shows them again upside down, a bridge of bamboo, and balloons above it all
  function drawLagoon(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const look = BLUE[mood] ?? BLUE.day;
    const shore = 356;
    ctx.fillStyle = fade(ctx, Math.min(0, top), shore, look.sky);
    ctx.fillRect(left, top, right - left, bottom - top);
    if (mood === "night") for (let index = 0; index < 70; index += 1) star(ctx, left + ((index * 137.5) % (right - left)), top + ((index * 71.3) % (260 - top)), 1.5 + (index % 4) * 0.8, `rgb(255 246 214 / ${0.4 + (index % 3) * 0.2})`);
    rings(ctx, 700 - ((turn * 151) % 520), 150, mood === "night" ? 26 : 40, look.sun);
    for (let at = Math.floor(left / 340); at * 340 < right + 80; at += 1) cloud(ctx, at * 340 + 90 + ((turn * 71) % 150), 74 + wrapped(at * 37 + turn * 19, 66), 0.65 + wrapped(at, 3) * 0.2, look.cloud);
    // Rocks like the teeth of a comb: straight sides, round heads, with bare limestone where nothing can hold
    look.rock.forEach((colors, row) => {
      const step = 196 - row * 10;
      for (let at = Math.floor(left / step) - 1; at * step < right + step; at += 1) {
        const seed = wrapped(at * 5 + row * 3 + turn * (at + 7), 7);
        // Between the nearest ones the lagoon opens out.
        if (row === 2 && wrapped(at + turn, 3) === 1) continue;
        const [x, wide, high] = [at * step + row * 83 + ((turn * 47) % step), step * (0.24 + (seed % 3) * 0.055), 116 + seed * 19 - row * 26];
        const crag = () => {
          ctx.moveTo(x - wide * 1.15, shore + 2);
          ctx.bezierCurveTo(x - wide, shore - high * 0.4, x - wide * 1.04, shore - high * 0.7, x - wide * 0.72, shore - high * 0.9);
          ctx.quadraticCurveTo(x - wide * 0.3, shore - high * 1.12, x + wide * 0.06, shore - high * 0.98);
          ctx.quadraticCurveTo(x + wide * 0.3, shore - high * 0.98, x + wide * 0.46, shore - high * 0.78);
          ctx.bezierCurveTo(x + wide * 0.98, shore - high * 0.7, x + wide * 0.8, shore - high * 0.3, x + wide * 1.15, shore + 2);
          ctx.closePath();
        };
        shape(ctx, fade(ctx, shore - high, shore, colors), crag, GOLD(0.5), 1.4);
        ctx.save();
        ctx.beginPath();
        crag();
        ctx.clip();
        // The bare face, with the lines rain has drawn
        shape(ctx, `rgb(${look.face} / 0.34)`, () => {
          ctx.moveTo(x - wide * 0.1, shore - high * 0.86);
          ctx.quadraticCurveTo(x + wide * 0.4, shore - high * 0.6, x + wide * 0.26, shore - high * 0.12);
          ctx.quadraticCurveTo(x - wide * 0.2, shore - high * 0.2, x - wide * 0.34, shore - high * 0.5);
          ctx.closePath();
        }, null);
        ctx.setLineDash([11, 5]);
        line(ctx, GOLD(0.36), 1.3, () => {
          for (let fold = -2; fold <= 3; fold += 1) {
            ctx.moveTo(x + fold * wide * 0.3, shore - high * (0.94 - Math.abs(fold) * 0.1));
            ctx.quadraticCurveTo(x + fold * wide * 0.36 + 5, shore - high * 0.5, x + fold * wide * 0.33, shore);
          }
        });
        ctx.setLineDash([]);
        ctx.restore();
        // Trees on the head, one scallop beside the other
        shape(ctx, row === 2 ? look.bank[1] : colors[1], () => {
          for (let tree = 0; tree < 6; tree += 1) {
            const [tx, ty] = [x - wide * 0.72 + tree * wide * 0.24, shore - high * (0.9 + Math.sin((tree / 5) * Math.PI) * 0.12)];
            ctx.moveTo(tx + 9, ty);
            ctx.ellipse(tx, ty, 9, 7, 0, 0, TURN);
          }
        }, GOLD(0.4), 0.9);
      }
      ctx.fillStyle = fade(ctx, shore - 44, shore, [`rgb(${look.cloud} / 0)`, `rgb(${look.cloud} / ${look.mist * (1 - row * 0.3)})`]);
      ctx.fillRect(left, shore - 44, right - left, 44);
    });
    // The lagoon, with the rocks upside down in it
    ctx.fillStyle = fade(ctx, shore, WORLD.ground, look.water);
    ctx.fillRect(left, shore, right - left, WORLD.ground - shore);
    for (let at = Math.floor(left / 176) - 1; at * 176 < right + 176; at += 1) {
      const seed = wrapped(at * 5 + 6 + turn * (at + 7), 7);
      const x = at * 176 + 166 + ((turn * 47) % 176);
      shape(ctx, `${look.deep}66`, () => {
        ctx.moveTo(x - 58, shore);
        for (let y = shore; y <= shore + 30 + seed * 7; y += 7) ctx.lineTo(x - 58 + (y - shore) * 0.5 + Math.sin(y * 0.9 + at) * 5, y);
        for (let y = shore + 30 + seed * 7; y >= shore; y -= 7) ctx.lineTo(x + 58 - (y - shore) * 0.5 + Math.sin(y * 0.8 + at) * 5, y);
        ctx.closePath();
      }, null);
    }
    ctx.lineCap = "round";
    for (let row = 0; row < 7; row += 1) {
      const y = shore + 9 + row * row * 2.6;
      line(ctx, `rgb(${look.shine} / ${0.5 - row * 0.035})`, 1.5 + row * 0.25, () => {
        for (let x = Math.floor(left / 92) * 92 + wrapped(row * 47 + turn * 31, 92); x < right; x += 92) {
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 11 + row, y - 3, x + 22 + row * 2, y);
          ctx.quadraticCurveTo(x + 34 + row * 2, y + 3, x + 44 + row * 3, y);
        }
      });
    }
    line(ctx, GOLD(0.7), 1.6, () => {
      ctx.moveTo(left, shore);
      ctx.lineTo(right, shore);
    });
    // Balloons over the valley. No two hang at the same height.
    for (let at = Math.floor(left / 250); at * 250 < right + 100; at += 1) balloonFar(ctx, at * 250 + 60 + wrapped(at * 53 + turn * 61, 120), 112 + wrapped(at * 67 + turn * 29, 120), 0.62 + wrapped(at * 3 + turn, 4) * 0.2, [0, 1, 2, 3].map((color) => look.silk[wrapped(color + at + turn, 4)]), mood !== "day");
    // A bridge of bamboo, on trestles
    const bridge = (x) => 409 - Math.sin(((x - left) / 190) * 0.9 + turn) * 3;
    line(ctx, look.trunk, 3, () => {
      for (let x = Math.floor(left / 46) * 46; x < right + 46; x += 46) {
        ctx.moveTo(x - 7, 436);
        ctx.lineTo(x + 5, bridge(x) - 17);
        ctx.moveTo(x + 9, 436);
        ctx.lineTo(x - 3, bridge(x) - 17);
      }
    });
    for (const [color, width, up] of [[look.trunk, 7, 0], ["#e2bd74", 3.6, 0.5], [look.trunk, 2.4, 16]]) line(ctx, color, width, () => {
      for (let x = left - 10; x <= right + 20; x += 24) ctx.lineTo(x, bridge(x) - up);
    });
    // The bank, with grass in stitches, palms, and a swing that waits for bathers
    const edge = (x) => 441 + Math.sin(x / 130 + turn * 1.7) * 8;
    shape(ctx, fade(ctx, 430, WORLD.ground, look.bank), () => {
      for (let x = left; x <= right + 20; x += 20) ctx.lineTo(x, edge(x));
      ctx.lineTo(right + 20, WORLD.ground + 4);
      ctx.lineTo(left, WORLD.ground + 4);
      ctx.closePath();
    }, GOLD(0.6), 1.5);
    line(ctx, GOLD(0.32), 1.3, () => {
      for (let x = Math.floor(left / 15) * 15, index = 0; x < right; x += 15, index += 1) {
        const y = edge(x) + 9 + (index % 4) * 7;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2, y - 7);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 3, y - 6);
      }
    });
    for (let at = Math.floor(left / 1010) * 1010; at < right; at += 1010) {
      palm(ctx, at + 24 + ((turn * 37) % 70), 474, 1.15, look.trunk, look.bank);
      palm(ctx, at + 74 + ((turn * 37) % 70), 478, 0.8, look.trunk, look.bank);
      palm(ctx, at + 950 - ((turn * 23) % 60), 474, 1.05, look.trunk, look.bank);
    }
    for (let x = Math.floor(left / 126) * 126 + 30, index = 0; x < right; x += 126, index += 1) champa(ctx, x, WORLD.ground - 9 - (index % 3) * 6, 6.5, index * 0.7);
    mat(ctx, left, right, bottom, look.mat);
  }

  return { hem, drawMekong: kept(drawMekong), drawMarket: kept(drawMarket), drawHills: kept(drawHills), drawLagoon: kept(drawLagoon) };
}
