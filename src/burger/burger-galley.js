// The galley of a ship in a storm: the place of the fourth episode of Sloppy Burger, what is stowed in it, the shrimp
// burger that tips it over, and its captain. burger-art.js hands over the brushes.
import { WORLD } from "./burger-parts.js";

const TURN = Math.PI * 2;
const INK = "#3a1d12";

const LOOKS = {
  day: { wall: ["#c98a52", "#e2b27a"], seam: "rgb(90 44 16 / 0.42)", grain: "rgb(110 58 22 / 0.2)", beam: ["#8a5228", "#5f3416"], sky: ["#7fb4cc", "#d3e6e4"], sea: ["#3f8fa8", "#256a86", "#154a66"], foam: "#f2fbfa", brass: ["#ffe08a", "#b5761c"], floor: ["#b87440", "#8a4f26"], lamp: "255 226 140", tin: ["#e9eef1", "#9fb0bb"], rope: "#e0bd7c" },
  dusk: { wall: ["#6a3a34", "#97563c"], seam: "rgb(40 12 16 / 0.5)", grain: "rgb(40 12 16 / 0.24)", beam: ["#4a2424", "#2e1418"], sky: ["#4a3466", "#ef8a58"], sea: ["#5a4a78", "#3c2f5e", "#241c42"], foam: "#ffd9b0", brass: ["#ffc468", "#8f4a1a"], floor: ["#7a4430", "#4c2624"], lamp: "255 190 90", tin: ["#c9a698", "#7a5c62"], rope: "#c09462" },
  night: { wall: ["#30304e", "#45486a"], seam: "rgb(10 10 34 / 0.55)", grain: "rgb(10 10 34 / 0.26)", beam: ["#23233e", "#14142a"], sky: ["#0c1236", "#3a4f86"], sea: ["#2a4672", "#1b3158", "#0f1f3e"], foam: "#c9dcf6", brass: ["#e8c06a", "#6e4a24"], floor: ["#3a3854", "#232440"], lamp: "255 206 110", tin: ["#8a98b8", "#4f5c7e"], rope: "#7d7488" },
};

export function galleyArt({ shape, line, dot, glow, eyes, mouth, gape, star }) {
  const fade = (ctx, from, to, colors) => {
    const paint = ctx.createLinearGradient(0, from, 0, to);
    colors.forEach((color, at) => paint.addColorStop(at / (colors.length - 1), color));
    return paint;
  };

  // ---------- The place ----------

  // A round window in brass. The waves outside stand higher in one than in the next.
  function porthole(ctx, x, y, r, look, wave) {
    dot(ctx, fade(ctx, y - r, y + r, look.brass), x, y, r + 15, r + 15, 0, INK, 3);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TURN);
    ctx.clip();
    ctx.fillStyle = fade(ctx, y - r, y + r * 0.4, look.sky);
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    look.sea.forEach((color, row) => {
      const level = y + Math.sin(wave * 1.7 + row) * r * 0.22 + (row - 0.5) * r * 0.42;
      const crest = (at) => level + Math.sin(at / (r * 0.3) + wave * 2.3 + row * 1.9) * r * 0.14 + (at - x) * Math.sin(wave) * 0.12;
      shape(ctx, color, () => {
        ctx.moveTo(x - r, y + r);
        for (let at = x - r; at <= x + r + 8; at += 8) ctx.lineTo(at, crest(at));
        ctx.lineTo(x + r, y + r);
        ctx.closePath();
      }, null);
      line(ctx, look.foam, 3 - row * 0.6, () => {
        for (let at = x - r; at <= x + r + 8; at += 8) ctx.lineTo(at, crest(at));
      });
    });
    // Rain runs over the glass
    line(ctx, "rgb(255 255 255 / 0.5)", 1.6, () => {
      for (let drop = 0; drop < 9; drop += 1) {
        const [dx, dy] = [((drop * 61.8 + wave * 40) % (r * 2)) - r, ((drop * 38.2 + wave * 23) % (r * 2)) - r];
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx - 5, y + dy + 15);
      }
    });
    ctx.restore();
    line(ctx, INK, 3, () => ctx.arc(x, y, r, 0, TURN));
    line(ctx, "rgb(255 255 255 / 0.65)", 5, () => ctx.arc(x, y, r - 9, Math.PI * 1.08, Math.PI * 1.36));
    for (let bolt = 0; bolt < 8; bolt += 1) dot(ctx, look.brass[1], x + Math.cos((bolt / 8) * TURN + 0.2) * (r + 7.5), y + Math.sin((bolt / 8) * TURN + 0.2) * (r + 7.5), 2.8, 2.8, 0, INK, 1);
  }

  // Pans, ladles and strings of garlic swing from a rail, all to the same side.
  function rail(ctx, x, y, long, look, lean, turn) {
    line(ctx, INK, 9, () => {
      ctx.moveTo(x, y);
      ctx.lineTo(x + long, y);
    });
    line(ctx, look.brass[0], 5, () => {
      ctx.moveTo(x, y);
      ctx.lineTo(x + long, y);
    });
    for (let item = 0; item < Math.floor(long / 44); item += 1) {
      ctx.save();
      ctx.translate(x + 24 + item * 44, y);
      ctx.rotate(lean + Math.sin(item * 2.1) * 0.03);
      const kind = (item * 3 + turn) % 4;
      line(ctx, look.tin[1], 4, () => {
        ctx.moveTo(0, 0);
        ctx.lineTo(0, kind === 3 ? 14 : 34);
      });
      if (kind === 0) dot(ctx, fade(ctx, 30, 66, look.tin), 0, 50, 18, 18, 0, INK, 2);
      else if (kind === 1) shape(ctx, fade(ctx, 34, 60, look.tin), () => {
        ctx.moveTo(-17, 34);
        ctx.lineTo(17, 34);
        ctx.quadraticCurveTo(16, 60, 0, 60);
        ctx.quadraticCurveTo(-16, 60, -17, 34);
      }, INK, 2);
      else if (kind === 2) dot(ctx, look.tin[0], 0, 41, 9, 11, 0, INK, 2);
      else for (const [dx, dy] of [[-5, 18], [6, 24], [-4, 32], [5, 40], [0, 49]]) dot(ctx, "rgb(244 230 222 / 0.9)", dx, dy, 7, 6.4, 0, INK, 1.4);
      ctx.restore();
    }
  }

  function drawGalley(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const look = LOOKS[mood] ?? LOOKS.day;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.fillStyle = fade(ctx, Math.min(0, top), WORLD.ground, look.wall);
    ctx.fillRect(left, top, right - left, bottom - top);
    // Planks bend with the side of the ship.
    for (let row = Math.floor(top / 38); row * 38 < WORLD.ground; row += 1) {
      const y = row * 38;
      const bend = (x) => y + Math.sin((x + turn * 90) / 420) * 5;
      line(ctx, look.seam, 2.4, () => {
        for (let x = left; x <= right + 40; x += 40) ctx.lineTo(x, bend(x));
      });
      line(ctx, look.grain, 1.4, () => {
        for (let x = Math.floor(left / 170) * 170 + ((row * 61) % 170); x < right; x += 170) {
          ctx.moveTo(x, bend(x) + 12);
          ctx.quadraticCurveTo(x + 40, bend(x) + 18, x + 84, bend(x) + 13);
          ctx.moveTo(x + 30, bend(x) + 25);
          ctx.lineTo(x + 96, bend(x) + 26);
        }
      });
      for (let x = Math.floor(left / 340) * 340 + ((row * 131) % 340); x < right; x += 340) {
        line(ctx, look.seam, 2, () => {
          ctx.moveTo(x, bend(x));
          ctx.lineTo(x, bend(x) + 38);
        });
        for (const side of [-7, 7]) dot(ctx, look.seam, x + side, bend(x) + 19, 2);
      }
    }
    const step = 620;
    for (let part = Math.floor((left - 200) / step); part * step < right + 200; part += 1) {
      const x = part * step + ((turn * 137) % 240);
      porthole(ctx, x + 150, 205 + ((turn * 23) % 30), 74, look, turn * 0.9 + part * 1.3);
      porthole(ctx, x + 440, 190 + ((turn * 41) % 36), 56, look, turn * 0.7 + part * 2.1 + 2);
      // A shelf with a rail, so that nothing slides off it
      const [sx, sy] = [x + 246, 342 + ((turn * 17) % 24)];
      ctx.globalAlpha = 0.75;
      for (let jar = 0; jar < 5; jar += 1) {
        const wide = 24 + ((jar * 7 + turn) % 3) * 4;
        const high = 30 + ((jar * 5 + turn) % 4) * 6;
        shape(ctx, ["#c9553c", "#d9a53a", "#6f9a4a", "#4f8aa4", "#a8628a"][(jar + turn) % 5], () => ctx.roundRect(sx + 14 + jar * 38, sy - high, wide, high, 5), INK, 1.6);
        shape(ctx, look.tin[0], () => ctx.roundRect(sx + 12 + jar * 38, sy - high - 7, wide + 4, 8, 3), INK, 1.4);
      }
      ctx.globalAlpha = 1;
      shape(ctx, look.beam[0], () => ctx.roundRect(sx, sy, 212, 12, 3), INK, 2);
      line(ctx, look.rope, 3.4, () => {
        ctx.moveTo(sx + 2, sy - 15);
        ctx.quadraticCurveTo(sx + 106, sy - 10, sx + 210, sy - 15);
      });
    }
    // Ribs of the ship, and the beam under the deck
    for (let x = Math.floor(left / 310) * 310 + ((turn * 53) % 120); x < right + 60; x += 310) {
      shape(ctx, fade(ctx, 0, WORLD.ground, look.beam), () => {
        ctx.moveTo(x - 13, top);
        ctx.lineTo(x + 13, top);
        ctx.lineTo(x + 13, 60);
        ctx.quadraticCurveTo(x + 24, 260, x + 12, WORLD.ground);
        ctx.lineTo(x - 14, WORLD.ground);
        ctx.quadraticCurveTo(x - 2, 260, x - 13, 60);
        ctx.closePath();
      }, INK, 2);
    }
    ctx.fillStyle = fade(ctx, 26, 62, look.beam);
    ctx.fillRect(left, 26, right - left, 32);
    line(ctx, INK, 2.4, () => {
      for (const y of [26, 58]) {
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
      }
    });
    const lean = Math.sin(turn * 1.3 + 0.7) * 0.17;
    for (let x = Math.floor(left / 780) * 780 + 60 + ((turn * 71) % 180); x < right; x += 780) rail(ctx, x, 72, 230, look, lean, turn);
    // A lamp for each part, that hangs aslant, too
    for (let x = Math.floor(left / 780) * 780 + 560 + ((turn * 71) % 180); x < right + 160; x += 780) {
      ctx.save();
      ctx.translate(x, 58);
      ctx.rotate(lean);
      const shine = ctx.createRadialGradient(0, 62, 4, 0, 62, 130);
      shine.addColorStop(0, `rgb(${look.lamp} / 0.75)`);
      shine.addColorStop(1, `rgb(${look.lamp} / 0)`);
      dot(ctx, shine, 0, 62, 130);
      line(ctx, INK, 3, () => {
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 32);
      });
      shape(ctx, `rgb(${look.lamp})`, () => ctx.roundRect(-13, 40, 26, 36, 8), INK, 2.4);
      line(ctx, look.brass[1], 3, () => {
        for (const at of [-5, 5]) {
          ctx.moveTo(at, 42);
          ctx.lineTo(at, 74);
        }
      });
      for (const [y, wide] of [[34, 18], [74, 17]]) shape(ctx, fade(ctx, y, y + 9, look.brass), () => ctx.roundRect(-wide, y, wide * 2, 9, 4), INK, 2);
      ctx.restore();
    }
    // The deck, with a wet shine on it
    ctx.fillStyle = fade(ctx, WORLD.ground, WORLD.ground + 80, look.floor);
    ctx.fillRect(left, WORLD.ground, right - left, bottom - WORLD.ground);
    line(ctx, look.seam, 2.4, () => {
      for (let x = Math.floor((left - 300) / 74) * 74; x < right + 300; x += 74) {
        ctx.moveTo(x, WORLD.ground + 4);
        ctx.lineTo(480 + (x - 480) * 1.5, WORLD.ground + 220);
      }
    });
    for (let x = Math.floor(left / 260) * 260 + ((turn * 37) % 200); x < right + 80; x += 260) dot(ctx, "rgb(220 245 255 / 0.26)", x, WORLD.ground + 34, 74, 7, 0);
    ctx.fillStyle = look.beam[0];
    ctx.fillRect(left, WORLD.ground, right - left, 6);
    line(ctx, INK, 3, () => {
      ctx.moveTo(left, WORLD.ground);
      ctx.lineTo(right, WORLD.ground);
    });
  }

  // ---------- What is stowed ----------

  const boxes = {
    // Slats between two boards, and one across
    crate(ctx, { hw, hh }) {
      shape(ctx, "#d79a58", () => ctx.roundRect(-hw + 1, -hh + 1, hw * 2 - 2, hh * 2 - 2, 3), INK, 2);
      const edge = Math.min(7, hw * 0.3, hh * 0.3);
      line(ctx, "rgb(90 44 16 / 0.55)", 1.6, () => {
        const rows = Math.max(2, Math.round(hh / 9));
        for (let row = 1; row < rows; row += 1) {
          ctx.moveTo(-hw + edge, -hh + (row * hh * 2) / rows);
          ctx.lineTo(hw - edge, -hh + (row * hh * 2) / rows);
        }
      });
      ctx.save();
      ctx.beginPath();
      ctx.rect(-hw + edge, -hh + edge, (hw - edge) * 2, (hh - edge) * 2);
      ctx.clip();
      for (const [color, width] of [[INK, edge * 1.5], ["#eab878", edge * 0.95]]) line(ctx, color, width, () => {
        ctx.moveTo(-hw, hh);
        ctx.lineTo(hw, -hh);
      });
      ctx.restore();
      for (const y of [-hh + 1, hh - 1 - edge]) shape(ctx, "#eab878", () => ctx.rect(-hw + 1, y, hw * 2 - 2, edge), INK, 1.5);
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) dot(ctx, "#6b3a18", sx * (hw - edge * 0.7), sy * (hh - 1 - edge / 2), 1.5);
    },
    // A lid with a ring, on two runners of brass
    hatch(ctx, { hw, hh }) {
      shape(ctx, "#a8683a", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 3), INK, 2);
      line(ctx, "rgb(60 25 5 / 0.5)", 1.6, () => {
        for (let x = -hw + 20; x < hw - 6; x += 20) {
          ctx.moveTo(x, -hh + 2);
          ctx.lineTo(x, hh - 4);
        }
      });
      shape(ctx, "#ffcf5e", () => ctx.rect(-hw, hh - 4.5, hw * 2, 4.5), "#6e4312", 1.3);
      line(ctx, "#6e4312", 4.5, () => ctx.arc(0, hh + 2, 6, 0, Math.PI));
      line(ctx, "#ffcf5e", 2.2, () => ctx.arc(0, hh + 2, 6, 0, Math.PI));
    },
  };

  const balls = {
    // From its end, with the hoop round it and the bung
    barrel(ctx) {
      dot(ctx, "#5f6b75", 0, 0, 19.4, 19.4, 0, INK, 2);
      dot(ctx, glow(ctx, 0, 0, 17, "#e0a05a", "#a8632c"), 0, 0, 15.6, 15.6, 0, INK, 1.4);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, TURN);
      ctx.clip();
      line(ctx, "rgb(74 34 10 / 0.7)", 1.5, () => {
        for (const x of [-10, -4, 2.5, 9]) {
          ctx.moveTo(x, -16);
          ctx.lineTo(x, 16);
        }
      });
      ctx.restore();
      dot(ctx, "#5a2f14", 5.6, 5, 3, 3, 0, INK, 1);
      line(ctx, "rgb(255 255 255 / 0.5)", 1.8, () => ctx.arc(0, 0, 17.6, Math.PI * 1.1, Math.PI * 1.45));
    },
    // The ship's bell, with its rope. It swings after a stroke.
    bell(ctx, body, { clock = 0 } = {}) {
      const since = clock - (body.rung ?? -9);
      const swing = since < 2.4 ? Math.sin(since * 16) * 0.5 * Math.exp(-since * 1.8) : 0;
      line(ctx, INK, 5, () => {
        ctx.moveTo(0, -22);
        ctx.lineTo(0, -14);
      });
      ctx.rotate(swing);
      dot(ctx, "#ffe9a8", -swing * 9, 16, 4.4, 4.4, 0, "#6e4312", 1.6);
      shape(ctx, glow(ctx, -3, 0, 22, "#fff0b0", "#c07f1c"), () => {
        ctx.moveTo(-5, -16);
        ctx.quadraticCurveTo(0, -20, 5, -16);
        ctx.bezierCurveTo(13, -11, 10, 4, 18, 12);
        ctx.lineTo(-18, 12);
        ctx.bezierCurveTo(-10, 4, -13, -11, -5, -16);
      }, "#6e4312", 2);
      line(ctx, "#8a5514", 2, () => {
        ctx.moveTo(-13.5, 6);
        ctx.quadraticCurveTo(0, 9, 13.5, 6);
      });
      line(ctx, "rgb(255 255 255 / 0.8)", 2.4, () => {
        ctx.moveTo(-6, -11);
        ctx.quadraticCurveTo(-9, -5, -9, 1);
      });
      line(ctx, "#f3e2bd", 2.4, () => {
        ctx.moveTo(-swing * 9, 20);
        ctx.quadraticCurveTo(3, 27, -1, 33);
      });
    },
    popcorn(ctx) {
      for (const [x, y, r] of [[-8, 3, 10], [7, 6, 10], [8, -7, 9], [-5, -9, 10], [0, 0, 9]]) dot(ctx, glow(ctx, x, y, r, "#ffffff", "#ffe9b0"), x, y, r, r, 0, "#a8762c", 1.6);
      dot(ctx, "#ffb52e", 1, 2, 4.4, 3.4, 0.4, "#a8660c", 1.2);
    },
  };

  // ---------- Who sails on it ----------

  const burgers = {
    // Three shrimps look out between the halves, and the cap is that of a sailor.
    shrimp(ctx) {
      shape(ctx, "#e39a48", () => ctx.roundRect(-19, 11, 38, 9, [3, 3, 9, 9]), INK);
      shape(ctx, "#fff3d6", () => {
        ctx.moveTo(-21, 8);
        for (let x = -21; x < 20; x += 7) ctx.quadraticCurveTo(x + 3.5, 16, x + 7, 9);
        ctx.lineTo(21, 5);
        ctx.lineTo(-21, 5);
        ctx.closePath();
      }, INK, 1.4);
      for (const [x, turn] of [[-15, -0.25], [0, 0], [15, 0.25]]) {
        ctx.save();
        ctx.translate(x, 3.5);
        ctx.rotate(turn);
        line(ctx, INK, 9.4, () => ctx.arc(0, 0, 5.4, Math.PI * 0.95, Math.PI * 2.25));
        line(ctx, "#ff8f6b", 6.4, () => ctx.arc(0, 0, 5.4, Math.PI * 0.95, Math.PI * 2.25));
        line(ctx, "#ffd9c4", 1.6, () => {
          for (const at of [1.15, 1.45, 1.75, 2.05]) {
            ctx.moveTo(Math.cos(Math.PI * at) * 3, Math.sin(Math.PI * at) * 3);
            ctx.lineTo(Math.cos(Math.PI * at) * 8, Math.sin(Math.PI * at) * 8);
          }
        });
        shape(ctx, "#ff6f4f", () => {
          ctx.moveTo(5, 3);
          ctx.lineTo(10, 7);
          ctx.lineTo(4, 9);
          ctx.closePath();
        }, INK, 1.2);
        ctx.restore();
      }
      gape(ctx, -3);
      shape(ctx, glow(ctx, 0, -12, 22, "#ffd98f", "#dd8c38"), () => {
        ctx.moveTo(-20, -3);
        ctx.bezierCurveTo(-22, -24, 22, -24, 20, -3);
        ctx.closePath();
      }, INK);
      // Two long feelers, and the cap
      line(ctx, "#ff7f5c", 1.8, () => {
        ctx.moveTo(-9, -17);
        ctx.quadraticCurveTo(-20, -29, -27, -20);
        ctx.moveTo(-6, -18);
        ctx.quadraticCurveTo(-14, -34, -24, -30);
      });
      shape(ctx, "#ffffff", () => {
        ctx.moveTo(-9, -18);
        ctx.quadraticCurveTo(-13, -28, 1, -28);
        ctx.quadraticCurveTo(15, -28, 12, -17);
        ctx.quadraticCurveTo(2, -21, -9, -18);
      }, INK, 1.6);
      shape(ctx, "#2f6fb0", () => {
        ctx.moveTo(-10, -20);
        ctx.quadraticCurveTo(1, -24, 13, -19);
        ctx.lineTo(12.5, -15.5);
        ctx.quadraticCurveTo(1, -20, -9.5, -16.5);
        ctx.closePath();
      }, INK, 1.3);
      eyes(ctx, 3, -9, 4.4);
    },
  };

  const foes = {
    // Captain Corn. Row by row his grains pop off, and there is less and less behind the moustache.
    corn(ctx, body) {
      const ink = "#5a3a08";
      const bare = Math.min(3, body.bursts ?? 0);
      // The husk stands open like a coat.
      for (const side of [-1, 1]) shape(ctx, glow(ctx, side * 14, 4, 20, "#b6d85a", "#5f942c"), () => {
        ctx.moveTo(side * 3, 20);
        ctx.quadraticCurveTo(side * 25, 17, side * 21, -6);
        ctx.quadraticCurveTo(side * 26, -12, side * 24, -18);
        ctx.quadraticCurveTo(side * 13, -8, side * 10, 6);
        ctx.closePath();
      }, "#2c4a14", 1.6);
      shape(ctx, glow(ctx, 0, 0, 20, "#fff0b0", "#e3b24a"), () => {
        ctx.moveTo(0, -20);
        ctx.bezierCurveTo(14, -20, 16, -4, 13, 8);
        ctx.quadraticCurveTo(10, 20, 0, 20);
        ctx.quadraticCurveTo(-10, 20, -13, 8);
        ctx.bezierCurveTo(-16, -4, -14, -20, 0, -20);
      }, ink, 1.8);
      for (let row = 0; row < 8; row += 1) {
        const y = -15.5 + row * 4.6;
        const half = Math.sqrt(Math.max(0, 1 - ((y + 1) / 21) ** 2)) * 13;
        const columns = Math.max(2, Math.round(half / 2.4));
        for (let column = 0; column < columns; column += 1) {
          // What has popped has left its hole.
          const gone = (row * 5 + column * 3) % 7 < bare * 2;
          const x = -half + ((column + 0.5) * half * 2) / columns;
          dot(ctx, gone ? "rgb(168 118 44 / 0.45)" : row % 2 ? "#ffd23c" : "#ffc21c", x, y, half / columns + 0.2, 2.5, 0, gone ? null : "rgb(150 90 10 / 0.7)", 0.8);
        }
      }
      line(ctx, "#f6e7a8", 1.6, () => {
        for (const [x, to] of [[-3, -9], [0, 1], [3, 10]]) {
          ctx.moveTo(x, -19);
          ctx.quadraticCurveTo(x, -26, to, -28);
        }
      });
      if (body.boss) {
        // Cap and stripes, as on the bridge
        shape(ctx, "#fffaf0", () => {
          ctx.moveTo(-13, -16);
          ctx.quadraticCurveTo(-20, -27, 0, -29);
          ctx.quadraticCurveTo(20, -27, 13, -16);
          ctx.closePath();
        }, INK, 1.6);
        shape(ctx, "#1f3a6e", () => ctx.roundRect(-13, -19.5, 26, 5, 2), INK, 1.3);
        shape(ctx, "#12203f", () => {
          ctx.moveTo(-13, -14.5);
          ctx.quadraticCurveTo(-2, -9, 12, -14.5);
          ctx.closePath();
        }, INK, 1.2);
        star(ctx, 0, -22.5, 4, "#ffce3a", "#8a5a0c", 5);
      }
      eyes(ctx, -1, -5, 4.2, { brow: 1.1, ink });
      // A white moustache, which is all his pride
      if (body.boss) shape(ctx, "#fffaf0", () => {
        ctx.moveTo(-1, 2);
        ctx.quadraticCurveTo(-8, 0, -14, 6);
        ctx.quadraticCurveTo(-8, 9, -1, 5);
        ctx.quadraticCurveTo(6, 9, 12, 6);
        ctx.quadraticCurveTo(6, 0, -1, 2);
      }, ink, 1.2);
      mouth(ctx, -1, 11, 5, ink);
    },
  };

  return { burgers, foes, boxes, balls, drawGalley };
}
