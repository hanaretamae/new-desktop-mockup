// Pictures of Sloppy Burger Laos: its burgers, the runaways from the market, the things of the
// levels and what their abilities look like; the places are in burger-laos-places.js. burger-art.js hands over its
// brushes and puts them among its own.
import { laosPlaces } from "./burger-laos-places.js";

const TURN = Math.PI * 2;
const INK = "#3a1d12";

export function laosArt({ shape, line, dot, glow, eyes, mouth, gape, lettuce, star }) {
  // ---------- Burgers ----------

  // A patty of sticky rice, dipped in egg and grilled (khao jee), is the bun.
  function riceBun(ctx, top, wide = 20) {
    gape(ctx, top);
    shape(ctx, glow(ctx, 0, top - 8, 21, "#fffdf0", "#eed9a0"), () => {
      ctx.moveTo(-wide, top);
      ctx.bezierCurveTo(-wide - 3, top - 22, wide + 3, top - 22, wide, top);
      ctx.closePath();
    });
    // Grains, and where the embers were
    for (const [x, y, turn] of [[-13, -8, 0.6], [-6, -13.5, -0.4], [3, -15, 0.2], [11, -11.5, 0.8], [16, -5, 1.2], [-16, -3.5, -0.9]]) dot(ctx, "#ffffff", x, top + y, 2.4, 1.3, turn, "rgb(150 110 50 / 0.45)", 0.7);
    line(ctx, "rgb(176 104 38 / 0.6)", 1.8, () => {
      ctx.moveTo(-10, top - 14.5);
      ctx.lineTo(-4, top - 16.8);
      ctx.moveTo(6, top - 17);
      ctx.lineTo(12, top - 14.5);
    });
  }
  // A silk ribbon with diamonds woven in, as on the hem of a sinh
  function ribbon(ctx, y, color, half = 19, high = 5) {
    shape(ctx, color, () => ctx.roundRect(-half, y, half * 2, high, 1.5), "#35103c", 0.9);
    for (let x = -half + 4; x < half - 2; x += 6) shape(ctx, "#f1c766", () => {
      ctx.moveTo(x - 2.4, y + high / 2);
      ctx.lineTo(x, y + 0.8);
      ctx.lineTo(x + 2.4, y + high / 2);
      ctx.lineTo(x, y + high - 0.8);
      ctx.closePath();
    }, null);
  }
  function riceBase(ctx, y = 10, color = "#b3263c") {
    shape(ctx, "#f4e3b2", () => ctx.roundRect(-19, y, 38, 10, [3, 3, 9, 9]));
    ribbon(ctx, y + 2.6, color, 18.4);
  }
  // Folded over and pinned with a sliver of bamboo
  const LEAF = ["#5fae3f", "#3b8030", "#2a5c22"];
  function leafRibs(ctx, y, h) {
    line(ctx, "rgb(220 245 170 / 0.55)", 1, () => {
      for (let x = -16; x <= 16; x += 5.4) {
        ctx.moveTo(x, y);
        ctx.lineTo(x * 0.86, y + h);
      }
    });
  }

  const burgers = {
    // Khao poon: rice noodles in red coconut curry. They hang out on both sides, and one is thrown like a rope.
    poon(ctx) {
      riceBase(ctx, 11, "#1f7f86");
      shape(ctx, glow(ctx, 0, 6, 22, "#ff9a4a", "#c8401c"), () => {
        ctx.moveTo(-22, 2);
        ctx.lineTo(22, 2);
        ctx.quadraticCurveTo(23, 10, 17, 12);
        ctx.quadraticCurveTo(11, 9, 7, 13);
        ctx.quadraticCurveTo(0, 10, -6, 13);
        ctx.quadraticCurveTo(-12, 9, -17, 12);
        ctx.quadraticCurveTo(-23, 10, -22, 2);
      });
      // Skeins of noodle, each strand by itself
      for (const [x, wide, long] of [[-13, 9, 13], [1, 10, 10], [14, 8, 14]]) {
        for (const [color, width] of [[INK, 3.6], ["#fffaf0", 2.2]]) line(ctx, color, width, () => {
          for (let strand = 0; strand < 4; strand += 1) {
            const at = x - wide / 2 + (strand * wide) / 3;
            ctx.moveTo(at, 0);
            ctx.bezierCurveTo(at - 2, long * 0.4, at + 3, long * 0.7, at + (strand % 2 ? 1.6 : -1.6), long);
          }
        });
      }
      for (const [x, y, color] of [[-20, 5, "#5fae3f"], [-5, 7, "#c3272a"], [8, 6, "#5fae3f"], [20.5, 5, "#c3272a"]]) dot(ctx, color, x, y, 2.8, 1.7, x, INK, 0.8);
      riceBun(ctx, -1);
      // A topknot of noodles, held by two chopsticks
      for (const [from, to] of [[[-12, -30], [10, -15]], [[13, -31], [-7, -15]]]) for (const [color, width] of [[INK, 3.4], ["#a8482a", 2]]) line(ctx, color, width, () => {
        ctx.moveTo(...from);
        ctx.lineTo(...to);
      });
      dot(ctx, glow(ctx, 0, -20, 8, "#fffdf4", "#ecdcae"), 0, -20.5, 8, 6, 0, INK, 1.5);
      line(ctx, "rgb(150 110 50 / 0.7)", 1.1, () => {
        for (const r of [2.2, 4.4, 6.2]) {
          ctx.moveTo(r, -20.5);
          ctx.ellipse(0, -20.5, r, r * 0.72, 0.3, 0, Math.PI * 1.7);
        }
      });
      eyes(ctx, 3, -8, 4.4);
    },
    // Laap: chopped meat with mint, shallots, chili and toasted rice
    laap(ctx) {
      riceBase(ctx);
      shape(ctx, "#a55a34", () => {
        ctx.moveTo(-21, 11);
        for (let step = 0; step <= 8; step += 1) ctx.quadraticCurveTo(-23.5 + step * 5.5, 0 + (step % 2) * 2, -19 + step * 4.9, 3 + (step % 2));
        ctx.lineTo(21, 11);
        ctx.closePath();
      });
      for (const [color, x, y, turn] of [["#e03a26", -14, 7, 0.5], ["#d88ab8", -7, 5.5, -0.6], ["#fff3cf", 0, 8.5, 0], ["#e03a26", 8, 6, -0.4], ["#d88ab8", 14, 8, 0.5], ["#fff3cf", -11, 9.5, 0.3]]) dot(ctx, color, x, y, 2.2, 1.2, turn, INK, 0.5);
      lettuce(ctx, 0);
      riceBun(ctx, -2);
      // A sprig of mint behind the ear
      for (const [x, y, turn] of [[-15, -17, -0.7], [-10, -21, -1.5]]) dot(ctx, "#58b04a", x, y, 5, 2.6, turn, "#24591f", 1.1);
      eyes(ctx, 3, -8, 4.4);
    },
    // Sai oua: the coiled sausage of Luang Prabang, with lemongrass in it
    saioua(ctx) {
      riceBase(ctx, 11, "#27599c");
      const coil = () => {
        for (let step = 0; step <= 60; step += 1) {
          const turn = step / 60;
          ctx.lineTo(Math.cos(turn * TURN * 2.2 + 0.4) * (24 - turn * 19), 5 + Math.sin(turn * TURN * 2.2 + 0.4) * (8.5 - turn * 6.5));
        }
      };
      ctx.lineCap = "round";
      line(ctx, INK, 9, coil);
      line(ctx, "#b0482a", 6.2, coil);
      line(ctx, "rgb(255 190 130 / 0.6)", 1.6, () => {
        ctx.translate(0, -1.6);
        coil();
        ctx.translate(0, 1.6);
      });
      for (const [x, y] of [[-20, 6], [-6, 11], [9, 11.5], [20, 7]]) dot(ctx, "#7fcb45", x, y, 1.5, 1, 0.5);
      riceBun(ctx, -2);
      eyes(ctx, 2, -8, 4.4, { look: 0.15 });
    },
    // Mok: fish with herbs, steamed in a banana leaf
    mok(ctx) {
      shape(ctx, glow(ctx, 0, 10, 24, LEAF[0], LEAF[1]), () => {
        ctx.moveTo(-23, 3);
        ctx.lineTo(23, 3);
        ctx.quadraticCurveTo(24, 20, 10, 20);
        ctx.lineTo(-10, 20);
        ctx.quadraticCurveTo(-24, 20, -23, 3);
      }, LEAF[2]);
      leafRibs(ctx, 5, 13);
      shape(ctx, "#f6ddb0", () => {
        ctx.moveTo(-21, 4);
        for (let x = -21; x < 20; x += 8.4) ctx.quadraticCurveTo(x + 4.2, -4, x + 8.4, 3);
        ctx.closePath();
      });
      for (const [x, y] of [[-12, 1.5], [2, 0.5], [13, 1.5]]) dot(ctx, "#58b04a", x, y, 2.2, 1.1, 0.5);
      gape(ctx, -1);
      // The upper leaf, folded to a point
      shape(ctx, glow(ctx, 0, -10, 22, "#86cc58", LEAF[1]), () => {
        ctx.moveTo(-21, -1);
        ctx.quadraticCurveTo(-19, -17, -3, -23);
        ctx.quadraticCurveTo(2, -26, 7, -22);
        ctx.quadraticCurveTo(20, -16, 21, -1);
        ctx.closePath();
      }, LEAF[2]);
      line(ctx, "#e6cf8a", 2.4, () => {
        ctx.moveTo(-7, -20);
        ctx.lineTo(10, -17.5);
      });
      eyes(ctx, 3, -8, 4.6, { lid: "#6dba48" });
    },
    // Khao jee: a baguette with pâté, papaya, carrot and coriander
    jee(ctx) {
      shape(ctx, "#d58a3c", () => ctx.roundRect(-29, 9, 58, 10, [4, 4, 10, 10]));
      shape(ctx, "#a86a50", () => ctx.roundRect(-28, 4, 56, 6, 3));
      line(ctx, "#ff8a2e", 2, () => {
        for (let x = -24; x < 24; x += 7) {
          ctx.moveTo(x, 4.5);
          ctx.lineTo(x + 5, 1.5);
        }
      });
      line(ctx, "#d9ecb0", 2, () => {
        for (let x = -20; x < 26; x += 7) {
          ctx.moveTo(x, 4.5);
          ctx.lineTo(x - 3.5, 1);
        }
      });
      for (const x of [-26, -9, 8, 25]) dot(ctx, "#5fb03f", x, 2.5, 3.4, 1.8, x, "#2c6a22", 0.8);
      gape(ctx, -1);
      shape(ctx, glow(ctx, 0, -8, 30, "#f9c36c", "#c9742a"), () => {
        ctx.moveTo(-30, -1);
        ctx.bezierCurveTo(-33, -17, -18, -19, 0, -19);
        ctx.bezierCurveTo(18, -19, 33, -17, 30, -1);
        ctx.closePath();
      });
      line(ctx, "#ffe6b0", 2.6, () => {
        for (const x of [-22, -12, 16]) {
          ctx.moveTo(x, -15);
          ctx.quadraticCurveTo(x + 4, -12, x + 5, -7);
        }
      });
      eyes(ctx, 4, -8, 4.4, { brow: 0.4 });
    },
    // Khao niao: sticky rice, heaped up in its basket
    niao(ctx) {
      weave(ctx, 0, 11, 20, 9.5, true);
      gape(ctx, 1);
      shape(ctx, glow(ctx, 0, -8, 23, "#ffffff", "#e9e2c8"), () => {
        ctx.moveTo(-19, 1);
        for (const [x, y, bx, by] of [[-19, -9, -25, -4], [-12, -17, -20, -15], [0, -21, -7, -22], [12, -17, 7, -22], [19, -9, 20, -15], [19, 1, 25, -4]]) ctx.quadraticCurveTo(bx, by, x, y);
        ctx.closePath();
      });
      for (const [x, y, turn] of [[-13, -10, 0.4], [-7, -16, -0.6], [2, -17.5, 0.2], [10, -13.5, 0.9], [15, -6, 1.3], [-15, -3, -1]]) dot(ctx, "#ffffff", x, y, 2.6, 1.4, turn, "rgb(140 120 80 / 0.55)", 0.8);
      eyes(ctx, 2, -7, 4.2, { brow: 0.3 });
    },
  };

  // Plaited bamboo between two rims
  function weave(ctx, x, y, hw, hh, foot = false) {
    shape(ctx, "#d9b36a", () => {
      ctx.moveTo(x - hw, y - hh);
      ctx.lineTo(x + hw, y - hh);
      ctx.quadraticCurveTo(x + hw, y + hh * 0.7, x + hw * 0.72, y + hh);
      ctx.lineTo(x - hw * 0.72, y + hh);
      ctx.quadraticCurveTo(x - hw, y + hh * 0.7, x - hw, y - hh);
    }, "#6e4a1a");
    ctx.save();
    ctx.clip();
    const cell = Math.max(5, hw / 4);
    for (let row = 0; row * cell < hh * 2; row += 1) for (let column = 0; column * cell < hw * 2; column += 1) {
      ctx.fillStyle = (row + column) % 2 ? "#b98a3f" : "#ecd08c";
      ctx.fillRect(x - hw + column * cell + 0.6, y - hh + row * cell + 0.6, cell - 1.2, cell - 1.2);
    }
    ctx.restore();
    line(ctx, "#8a5c22", 3, () => {
      ctx.moveTo(x - hw, y - hh + 1);
      ctx.lineTo(x + hw, y - hh + 1);
    });
    if (foot) line(ctx, "#8a5c22", 2.4, () => {
      ctx.moveTo(x - hw * 0.72, y + hh);
      ctx.lineTo(x + hw * 0.72, y + hh);
    });
  }

  // ---------- Foes ----------

  const cap = (ctx, y, color = "#4f8f34", ink = "#244a18") => shape(ctx, color, () => {
    ctx.moveTo(-13, y + 3);
    for (const [x, up] of [[-9, 6], [-5, 1], [0, 7], [5, 1], [9, 6], [13, 3]]) ctx.lineTo(x, y + up);
    ctx.quadraticCurveTo(8, y - 5, 2, y - 5);
    ctx.lineTo(3, y - 10);
    ctx.lineTo(-2, y - 10);
    ctx.lineTo(-2, y - 5);
    ctx.quadraticCurveTo(-8, y - 5, -13, y + 3);
  }, ink, 1.6);

  const foes = {
    // The small round eggplant, green and white
    kheua(ctx) {
      const ink = "#24451a";
      dot(ctx, glow(ctx, 0, 0, 19, "#f6fbe6", "#8fbf5c"), 0, 1, 19, 18, 0, ink, 2);
      line(ctx, "rgb(70 130 50 / 0.5)", 2, () => {
        for (const x of [-13, -6, 6, 13]) {
          ctx.moveTo(x * 0.5, -14);
          ctx.quadraticCurveTo(x * 1.25, 0, x * 0.6, 15);
        }
      });
      cap(ctx, -14);
      eyes(ctx, -1, -2, 5, { brow: 1, ink });
      mouth(ctx, -1, 9, 6, ink);
    },
    // Sour. In two halves it is no sweeter.
    lime(ctx, body) {
      const ink = "#2f5212";
      dot(ctx, glow(ctx, 0, 0, 19, "#c9ec5a", "#5d9c22"), 0, 0, 19.5, 18.5, 0, ink, 2);
      if (body.cloves) {
        for (const [x, y] of [[-11, 8], [-4, 14], [7, 13], [13, 5], [-13, -6], [12, -8]]) dot(ctx, "rgb(40 90 20 / 0.35)", x, y, 1.1);
        dot(ctx, "#5fae3f", 6, -20, 8, 3.6, -0.5, ink, 1.4);
        line(ctx, "rgb(255 255 255 / 0.55)", 2.4, () => ctx.arc(0, 0, 14.5, Math.PI * 1.08, Math.PI * 1.32));
      } else {
        // Cut open
        dot(ctx, "#f3fbd0", 0, 0, 16.5, 15.5);
        for (let part = 0; part < 8; part += 1) shape(ctx, "#cbe76a", () => {
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, 14, (part / 8) * TURN + 0.08, ((part + 1) / 8) * TURN - 0.08);
          ctx.closePath();
        }, null);
      }
      eyes(ctx, -1, -2, 5.2, { brow: 0.9, ink });
      mouth(ctx, -1, 9, 6, ink);
    },
    // Small, and hotter than it looks
    phet(ctx) {
      const ink = "#5a0f0a";
      shape(ctx, glow(ctx, -2, -2, 20, "#ff7a4a", "#c3170f"), () => {
        ctx.moveTo(-13, -13);
        ctx.bezierCurveTo(-23, 2, -14, 19, 3, 19);
        ctx.bezierCurveTo(13, 19, 20, 14, 23, 6);
        ctx.bezierCurveTo(16, 9, 15, 2, 14, -5);
        ctx.bezierCurveTo(13, -17, -6, -20, -13, -13);
      }, ink);
      shape(ctx, "#4f9a34", () => {
        ctx.moveTo(-14, -11);
        ctx.quadraticCurveTo(-2, -20, 13, -9);
        ctx.quadraticCurveTo(8, -18, 1, -18.5);
        ctx.quadraticCurveTo(0, -25, -6, -27);
        ctx.lineTo(-8, -24);
        ctx.quadraticCurveTo(-5, -22, -5, -18);
        ctx.quadraticCurveTo(-12, -17, -14, -11);
      }, "#24451a", 1.6);
      line(ctx, "rgb(255 235 210 / 0.75)", 2.4, () => ctx.arc(-1, 2, 13.5, Math.PI * 0.86, Math.PI * 1.12));
      eyes(ctx, -1, -1, 4.8, { brow: 1.3, ink });
      mouth(ctx, 0, 10, 5.5, ink);
    },
    // Green papaya, long and proud, its leaves on end
    papaya(ctx) {
      const ink = "#1f4418";
      for (const [x, turn] of [[-7, -0.5], [0, 0], [7, 0.5]]) {
        line(ctx, "#6aa33a", 2.4, () => {
          ctx.moveTo(0, -17);
          ctx.lineTo(x, -25);
        });
        star(ctx, x + turn * 5, -28, 7.5, "#4c9a35", ink, 7);
      }
      shape(ctx, glow(ctx, 0, 0, 21, "#b9dc62", "#3f8a34"), () => {
        ctx.moveTo(0, -20);
        ctx.bezierCurveTo(12, -20, 14, -9, 19, 3);
        ctx.bezierCurveTo(22, 15, 11, 20, 0, 20);
        ctx.bezierCurveTo(-11, 20, -22, 15, -19, 3);
        ctx.bezierCurveTo(-14, -9, -12, -20, 0, -20);
      }, ink);
      line(ctx, "rgb(30 90 30 / 0.35)", 1.6, () => {
        for (const x of [-10, 10]) {
          ctx.moveTo(x * 0.6, -15);
          ctx.quadraticCurveTo(x * 1.5, 0, x, 17);
        }
      });
      line(ctx, "rgb(255 255 255 / 0.5)", 2.6, () => {
        ctx.moveTo(-9, -11);
        ctx.quadraticCurveTo(-14, -2, -15, 6);
      });
      eyes(ctx, 0, -2, 4.6, { brow: 1.1, ink, lid: "#8cc04c" });
      mouth(ctx, 0, 10, 6, ink);
    },
    // Jackfruit: the largest there is, and all bumps
    // King Durian: spines all round, a crown of gold leaf, a sash of silk, and an air about him that nobody stands
    durian(ctx, body, { clock = 0 } = {}) {
      const ink = "#33380e";
      if (body.boss) for (let puff = 0; puff < 3; puff += 1) {
        const way = (clock * 0.5 + puff / 3) % 1;
        const [x, y] = [[-15, 1, 16][puff] + Math.sin(clock * 3 + puff) * 2, -16 - way * 15];
        line(ctx, `rgb(176 196 70 / ${0.8 * Math.sin(way * Math.PI)})`, 2.4, () => {
          ctx.moveTo(x, y + 5);
          ctx.bezierCurveTo(x + 5, y + 2, x - 5, y - 2, x, y - 5);
        });
      }
      line(ctx, "#6e5320", 5.4, () => {
        ctx.moveTo(0, -16);
        ctx.quadraticCurveTo(-1, -22, -5, -25);
      });
      shape(ctx, glow(ctx, 0, 0, 21, "#cfd46a", "#66761c"), () => {
        for (let step = 0; step < 36; step += 1) {
          const angle = (step / 36) * TURN;
          const r = step % 2 ? 15.8 : 20.8;
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
      }, ink, 1.7);
      // Every spine has its light and its shaded side.
      for (let ring = 0; ring < 3; ring += 1) for (let spine = 0; spine < 6 + ring * 5; spine += 1) {
        const angle = (spine / (6 + ring * 5)) * TURN + ring * 0.4;
        const [x, y] = [Math.cos(angle) * (4 + ring * 5), Math.sin(angle) * (4 + ring * 5)];
        shape(ctx, "rgb(82 94 20 / 0.62)", () => {
          ctx.moveTo(x + 0.2, y - 3);
          ctx.lineTo(x + 2.8, y + 2);
          ctx.lineTo(x, y + 2);
          ctx.closePath();
        }, null);
        shape(ctx, "rgb(240 240 160 / 0.6)", () => {
          ctx.moveTo(x + 0.2, y - 3);
          ctx.lineTo(x - 2.5, y + 2);
          ctx.lineTo(x, y + 2);
          ctx.closePath();
        }, null);
      }
      if (body.boss) {
        // A silk sash across, with a woven hem and folds
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 16.4, 0, TURN);
        ctx.clip();
        ctx.rotate(0.5);
        shape(ctx, "#a81f45", () => ctx.rect(-22, 8.5, 44, 7), "#4a0c22", 1);
        line(ctx, "rgb(255 170 180 / 0.5)", 0.8, () => {
          for (const y of [10.6, 13.4]) {
            ctx.moveTo(-22, y);
            ctx.quadraticCurveTo(0, y + 1.6, 22, y);
          }
        });
        for (let x = -20; x < 20; x += 5) star(ctx, x, 12, 1.9, "#f6cd70", null, 4);
        ctx.restore();
        shape(ctx, "#f6cd70", () => {
          ctx.moveTo(-10, -14);
          for (const [x, y] of [[-13, -23], [-7.5, -19], [-5.5, -27], [-1, -20.5], [1, -31], [3, -20.5], [7, -27], [8.5, -19], [14, -23], [11, -14]]) ctx.lineTo(x, y);
          ctx.quadraticCurveTo(0, -18, -10, -14);
        }, "#7a4a0a", 1.4);
        for (const [x, y, color] of [[-6, -17.2, "#1f7f86"], [0.5, -18.6, "#c3272a"], [7, -17.2, "#1f7f86"]]) dot(ctx, color, x, y, 1.7, 1.7, 0, "#7a4a0a", 0.7);
      }
      eyes(ctx, 0, -4, 5, { brow: 1.3, ink });
      mouth(ctx, 0, 8, 6.5, ink);
    },
    jackfruit(ctx) {
      const ink = "#4a3c0c";
      line(ctx, "#6e5320", 5, () => {
        ctx.moveTo(0, -17);
        ctx.quadraticCurveTo(1, -23, 6, -26);
      });
      shape(ctx, glow(ctx, 0, 0, 21, "#e6d558", "#8d8a1e"), () => {
        for (let step = 0; step <= 52; step += 1) {
          const turn = (step / 52) * TURN;
          const r = step % 2 ? 20.5 : 18.3;
          ctx.lineTo(Math.cos(turn) * r, Math.sin(turn) * r);
        }
        ctx.closePath();
      }, ink);
      for (let row = -3; row <= 3; row += 1) for (let column = -3; column <= 3; column += 1) {
        const [x, y] = [column * 5.4 + (row % 2) * 2.7, row * 4.9];
        if (Math.hypot(x, y) < 16) shape(ctx, "rgb(110 106 20 / 0.5)", () => {
          ctx.moveTo(x - 1.9, y + 1.3);
          ctx.lineTo(x, y - 1.7);
          ctx.lineTo(x + 1.9, y + 1.3);
          ctx.closePath();
        }, null);
      }
      eyes(ctx, 0, -4, 5, { brow: 1.2, ink });
      mouth(ctx, 0, 9, 7, ink);
    },
  };

  // ---------- Things ----------

  const wood = (light, dark) => (ctx, { hw, hh }) => {
    shape(ctx, light, () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 4), dark);
    const along = hw > hh;
    line(ctx, "rgb(60 25 5 / 0.35)", 1.4, () => {
      for (const at of [-0.35, 0.3]) {
        ctx.moveTo(along ? -hw + 6 : at * hw, along ? at * hh : -hh + 6);
        ctx.lineTo(along ? hw - 6 : at * hw, along ? at * hh : hh - 6);
      }
    });
  };
  const teak = wood("#8f4e28", "#3a1a08");

  const boxes = {
    teak,
    shuttle(ctx, { hw, hh }) {
      shape(ctx, "#c98a4a", () => {
        ctx.moveTo(-hw, 0);
        ctx.quadraticCurveTo(-hw * 0.5, -hh * 1.3, hw * 0.5, -hh);
        ctx.quadraticCurveTo(hw * 0.8, -hh * 0.8, hw, 0);
        ctx.quadraticCurveTo(hw * 0.5, hh * 1.3, -hw * 0.5, hh);
        ctx.quadraticCurveTo(-hw * 0.8, hh * 0.8, -hw, 0);
      }, "#4a2508");
      // Silk on its bobbin
      shape(ctx, "#d2347c", () => ctx.roundRect(-hw * 0.4, -hh * 0.45, hw * 0.8, hh * 0.9, 3), "#5a0f30", 1.4);
    },
    stone(ctx, { hw, hh }) {
      shape(ctx, "#cfd8c8", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, [10, 10, 3, 3]), "#59685a");
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#8fc26a";
      ctx.fillRect(-hw, -hh, hw * 2, 8);
      for (let x = -hw; x < hw; x += 18) dot(ctx, "#8fc26a", x + 9, -hh + 8, 9, 5);
      line(ctx, "rgb(80 100 85 / 0.4)", 2, () => {
        for (let y = -hh + 28; y < hh; y += 24) {
          ctx.moveTo(-hw, y);
          ctx.quadraticCurveTo(0, y + 7, hw, y - 2);
        }
      });
      ctx.restore();
    },
    basket: (ctx, { hw, hh }) => weave(ctx, 0, 0, hw - 1, hh - 1, true),
    bamboo(ctx, { hw, hh }) {
      shape(ctx, "#a9bd4a", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 3), "#46561a");
      line(ctx, "rgb(255 255 220 / 0.6)", 2, () => {
        ctx.moveTo(-hw * 0.4, -hh + 5);
        ctx.lineTo(-hw * 0.4, hh - 5);
      });
      line(ctx, "#5f7424", 2.6, () => {
        for (let y = -hh + 26; y < hh - 6; y += 30) {
          ctx.moveTo(-hw - 1, y);
          ctx.lineTo(hw + 1, y);
        }
      });
    },
    // Lashed bamboo on the water
    raft(ctx, { hw, hh }) {
      for (let x = -hw; x < hw - 4; x += 15) dot(ctx, "#a9bd4a", x + 8, 0, 8, hh, 0, "#46561a", 1.8);
      shape(ctx, "#c2d266", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 0.9, 4), "#46561a", 1.8);
      line(ctx, "#8a5c22", 4, () => {
        for (const x of [-hw * 0.6, hw * 0.6]) {
          ctx.moveTo(x, -hh);
          ctx.lineTo(x, hh);
        }
      });
    },
    lantern(ctx, { hw, hh }) {
      const shine = ctx.createRadialGradient(0, 0, 4, 0, 0, hw * 2.4);
      shine.addColorStop(0, "rgb(255 214 110 / 0.7)");
      shine.addColorStop(1, "rgb(255 190 80 / 0)");
      dot(ctx, shine, 0, 0, hw * 2.4);
      // Folded of mulberry paper, as a star
      star(ctx, 0, 0, hh * 1.12, "#ffd45e", "#a4481c", 8);
      dot(ctx, "#fff6cf", 0, 0, hw * 0.42, hw * 0.42, 0, "#e08a2a", 1.4);
    },
    // Skin above, a painted barrel below
    drum(ctx, { hw, hh }, { jiggle = 0 }) {
      const dip = Math.sin(jiggle * 26) * jiggle * 9;
      shape(ctx, "#b03a22", () => {
        ctx.moveTo(-hw + 3, -hh + 5);
        ctx.quadraticCurveTo(-hw - 3, 0, -hw + 7, hh);
        ctx.lineTo(hw - 7, hh);
        ctx.quadraticCurveTo(hw + 3, 0, hw - 3, -hh + 5);
        ctx.closePath();
      }, "#4a1208");
      line(ctx, "#f2c14e", 2.4, () => {
        const step = (hw * 2 - 10) / 8;
        for (let part = 0; part <= 8; part += 1) ctx.lineTo(-hw + 5 + part * step, part % 2 ? hh - 5 : -hh + 13);
      });
      shape(ctx, "#f6e6c4", () => ctx.ellipse(0, -hh + 5 + dip * 0.4, hw, 7 + dip * 0.3, 0, 0, TURN), "#4a1208");
      dot(ctx, "#6b4a2a", 0, -hh + 5 + dip * 0.4, hw * 0.3, 2.6);
    },
    parasol(ctx, { hw, hh }, { jiggle = 0 }) {
      const dip = Math.sin(jiggle * 26) * jiggle * 8;
      line(ctx, "#8a5c22", 5, () => {
        ctx.moveTo(0, -hh);
        ctx.lineTo(0, hh);
      });
      const colors = ["#e4573a", "#f4b13c"];
      for (let part = 0; part < 6; part += 1) shape(ctx, colors[part % 2], () => {
        const [from, to] = [-hw + (part * hw) / 3, -hw + ((part + 1) * hw) / 3];
        ctx.moveTo(0, -hh + dip);
        ctx.quadraticCurveTo(from * 0.75, -hh + dip, from, hh * 0.5);
        ctx.quadraticCurveTo((from + to) / 2, hh * 0.15, to, hh * 0.5);
        ctx.quadraticCurveTo(to * 0.75, -hh + dip, 0, -hh + dip);
      }, "#6a1f10", 1.6);
    },
    // Wood in a mortar's rhythm
    pestle(ctx, { hw, hh }) {
      line(ctx, INK, 13, () => {
        ctx.moveTo(0, -hh);
        ctx.lineTo(0, -hh - 330);
      });
      line(ctx, "#b77742", 8, () => {
        ctx.moveTo(0, -hh - 4);
        ctx.lineTo(0, -hh - 330);
      });
      shape(ctx, "#c98d4e", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, [8, 8, hw, hw]), "#4a2508");
      line(ctx, "rgb(255 235 200 / 0.6)", 3, () => {
        ctx.moveTo(-hw * 0.4, -hh + 14);
        ctx.lineTo(-hw * 0.4, hh * 0.5);
      });
    },
    wheel(ctx, { hw, hh }) {
      shape(ctx, "#b77742", () => ctx.roundRect(-hw, -hh * 0.6, hw * 2, hh * 1.2, 4), "#4a2508");
      for (const side of [-1, 1]) shape(ctx, "#d9a866", () => ctx.roundRect(side * hw - (side > 0 ? 22 : 0), -hh, 22, hh * 2, 4), "#4a2508");
      dot(ctx, "#8a5c22", 0, 0, 11, 11, 0, "#3a1a08", 2);
      dot(ctx, "#e6c88a", 0, 0, 4);
    },
    // Water that runs, in a trough of split bamboo
    river(ctx, { hw, hh, belt }, { clock = 0 }) {
      const way = Math.sign(belt);
      shape(ctx, "#3fb6b8", () => ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 6), "#1c5a62");
      ctx.save();
      ctx.clip();
      line(ctx, "rgb(255 255 255 / 0.85)", 3, () => {
        for (let at = -hw - 48 + ((clock * belt) % 48); at < hw + 48; at += 48) {
          ctx.moveTo(at, -hh + 4);
          ctx.quadraticCurveTo(at + way * 12, -hh + 9, at + way * 26, -hh + 4);
        }
      });
      line(ctx, "rgb(20 90 110 / 0.5)", 2.4, () => {
        for (let at = -hw - 60 + ((clock * belt * 0.8) % 60); at < hw + 60; at += 60) {
          ctx.moveTo(at, 3);
          ctx.lineTo(at + way * 24, 3);
        }
      });
      ctx.restore();
    },
  };

  const balls = {
    // Kataw: woven of rattan
    kataw(ctx) {
      dot(ctx, "#e6b45c", 0, 0, 19, 19, 0, "#6e4312", 2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, TURN);
      ctx.clip();
      for (const turn of [0, TURN / 6, TURN / 3]) {
        ctx.save();
        ctx.rotate(turn);
        for (const y of [-7, 0, 7]) {
          line(ctx, "#8a5518", 5.4, () => ctx.ellipse(0, y * 3.2, 24, 21, 0, Math.PI * 0.1, Math.PI * 0.9));
          line(ctx, "#f3cc7e", 3.2, () => ctx.ellipse(0, y * 3.2, 24, 21, 0, Math.PI * 0.1, Math.PI * 0.9));
        }
        ctx.restore();
      }
      ctx.restore();
    },
    // Of bronze, with its boss in the middle. The hem of a cloth is wound round its rim.
    gong(ctx) {
      dot(ctx, glow(ctx, 0, 0, 20, "#ffe9a0", "#a86a1c"), 0, 0, 19.4, 19.4, 0, "#4a2a0a", 2);
      for (const [r, color] of [[15.6, "rgb(110 60 10 / 0.6)"], [12, "rgb(255 244 190 / 0.8)"], [9.4, "rgb(110 60 10 / 0.45)"]]) line(ctx, color, 1.3, () => ctx.arc(0, 0, r, 0, TURN));
      for (let mark = 0; mark < 16; mark += 1) dot(ctx, mark % 2 ? "#b3203a" : "#fff0b8", Math.cos((mark / 16) * TURN) * 17.6, Math.sin((mark / 16) * TURN) * 17.6, 1.7);
      dot(ctx, glow(ctx, 0, 0, 6, "#fffbe0", "#c98a2c"), 0, 0, 5.4, 5.4, 0, "#6e4312", 1.3);
    },
    // Of silk in gores, sewn with gold thread, and a small flame below
    balloon(ctx, body, { clock = 0 } = {}) {
      const flicker = Math.sin(clock * 17 + (body.id ?? 0)) * 1.2;
      line(ctx, "#6e4312", 1.4, () => {
        for (const x of [-6, 6]) {
          ctx.moveTo(x, 17);
          ctx.lineTo(x * 0.6, 24);
        }
      });
      shape(ctx, "#ffd25e", () => {
        ctx.moveTo(-2.6, 23);
        ctx.quadraticCurveTo(-3, 19, 0, 15.5 + flicker);
        ctx.quadraticCurveTo(3, 19, 2.6, 23);
        ctx.closePath();
      }, "#d8541c", 0.9);
      shape(ctx, "#8a5a24", () => ctx.roundRect(-4.5, 22.5, 9, 4, 1.5), "#3a1a08", 1);
      const skin = () => {
        ctx.moveTo(-6.5, 18);
        ctx.bezierCurveTo(-12, 12, -20, 7, -19.5, -3);
        ctx.bezierCurveTo(-19, -25, 19, -25, 19.5, -3);
        ctx.bezierCurveTo(20, 7, 12, 12, 6.5, 18);
        ctx.closePath();
      };
      shape(ctx, "#d8324a", skin, null);
      ctx.save();
      ctx.beginPath();
      skin();
      ctx.clip();
      [[19, "#f0a43a"], [13, "#2a8f96"], [7.5, "#f7e2a4"], [2.8, "#c3274a"]].forEach(([wide, color]) => dot(ctx, color, 0, -2, wide, 23, 0, "rgb(90 30 20 / 0.6)", 0.8));
      ctx.setLineDash([1.8, 1.6]);
      line(ctx, "#fff0b8", 0.9, () => {
        for (const wide of [16, 10.2, 5.1]) ctx.ellipse(0, -2, wide, 22.5, 0, 0, TURN);
      });
      ctx.setLineDash([]);
      shape(ctx, "#4a1f5c", () => ctx.rect(-21, 1, 42, 5.6), "#f6cd70", 0.9);
      for (let x = -18; x <= 18; x += 6) star(ctx, x, 3.8, 2, "#f6cd70", null, 4);
      dot(ctx, "rgb(255 255 255 / 0.4)", -9, -11, 3.6, 7, 0.5);
      ctx.restore();
      line(ctx, "#4a1a14", 1.7, skin);
    },
    boule(ctx) {
      dot(ctx, glow(ctx, 0, 0, 19, "#f4f8fb", "#6f7f8c"), 0, 0, 19, 19, 0, "#2b343c", 2);
      line(ctx, "rgb(40 55 65 / 0.5)", 1.8, () => {
        ctx.ellipse(0, 0, 18, 7, 0.4, 0, TURN);
        ctx.moveTo(7, 0);
        ctx.ellipse(0, 0, 7, 18, 0.4, 0, TURN);
      });
    },
  };

  // ---------- What the burgers do ----------

  const part = (value, from, to) => {
    const way = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return way * way * (3 - 2 * way);
  };

  // A banana leaf closes around a foe, `done` from 0 to 1: it opens below it, four flaps fold over one after the
  // other, and a strip of bamboo is tied around them. Drawn in two parts, behind the foe and in `front` of it.
  function leaf(ctx, done, front) {
    const open = part(done, 0, 0.18);
    if (!front) dot(ctx, LEAF[1], 0, 0, 22 * open, 22 * open, 0, LEAF[2], 1.8);
    ctx.save();
    if (front) {
      // The eyes still look out.
      ctx.beginPath();
      ctx.rect(-60, -60, 120, 120);
      ctx.ellipse(0, -3.5, 12.5, 6.6, 0, 0, TURN, true);
      ctx.clip();
    }
    for (const [turn, from, to] of [[0, 0.14, 0.34], [Math.PI, 0.27, 0.47], [TURN / 4, 0.38, 0.58], [-TURN / 4, 0.5, 0.7]]) {
      const fold = -Math.cos(part(done, from, to) * Math.PI);
      if (fold > 0 !== front) continue;
      ctx.save();
      ctx.rotate(turn);
      ctx.translate(0, 21 * open);
      ctx.scale(open, open * (Math.abs(fold) < 0.04 ? 0.04 : fold));
      // Pale on its lower side, which is seen until it has turned over
      shape(ctx, fold > 0 ? glow(ctx, 0, -10, 24, "#86cc58", LEAF[1]) : "#a9d480", () => {
        ctx.moveTo(-21, 0);
        ctx.quadraticCurveTo(-19, -19, 0, -28);
        ctx.quadraticCurveTo(19, -19, 21, 0);
        ctx.quadraticCurveTo(0, 7, -21, 0);
      }, LEAF[2], 1.8);
      line(ctx, "rgb(226 246 176 / 0.7)", 1.1, () => {
        ctx.moveTo(0, 2);
        ctx.lineTo(0, -25);
        for (const y of [-2, -8, -14]) for (const side of [-1, 1]) {
          ctx.moveTo(0, y);
          ctx.lineTo(side * (15 + y * 0.45), y - 5);
        }
      });
      ctx.restore();
    }
    ctx.restore();
    const tied = part(done, 0.7, 0.88);
    if (!front || !tied) return;
    for (const [color, width] of [[LEAF[2], 4.4], ["#f0d998", 2.5]]) line(ctx, color, width, () => {
      for (const side of [-1, 1]) {
        ctx.moveTo(side * 22 * (1 - tied), 9 + 3 * tied);
        ctx.quadraticCurveTo(side * 13, 12, side * 22, 6);
        // The bow
        ctx.moveTo(0, 12);
        ctx.bezierCurveTo(side * 13 * tied, 12 - 10 * tied, side * 15 * tied, 12 + 8 * tied, 0, 12);
        ctx.lineTo(side * 7 * tied, 12 + 9 * tied);
      }
    });
    dot(ctx, "#f0d998", 0, 12, 2.6 * tied, 2.6 * tied, 0, LEAF[2], 1.2);
  }

  const RICE = "#fffdf2";
  const HUSK = "#b89a5c";
  const grain = (ctx, x, y, turn, size = 1) => dot(ctx, RICE, x, y, 4.2 * size, 2.2 * size, turn, HUSK, 0.9);

  // Lumps that hang on whatever the rice has caught. They stay.
  function clump(ctx, { r, hw, hh, id, riced }) {
    const [wide, high] = r ? [r, r] : [hw, hh];
    const count = Math.round(part(riced, 0.14, 1) * Math.min(16, 7 + (wide + high) / 14));
    for (let index = 0; index < count; index += 1) {
      const turn = index * 2.4 + id;
      const [x, y] = r ? [Math.cos(turn) * r * 0.88, Math.sin(turn) * r * 0.88] : [Math.max(-hw, Math.min(hw, Math.cos(turn) * hw * 1.4)), Math.max(-hh, Math.min(hh, Math.sin(turn) * hh * 1.4))];
      dot(ctx, glow(ctx, x, y, 6, "#ffffff", "#ece0bd"), x, y, 5.4 + (index % 3), 4.4 + (index % 2), turn, HUSK, 1.1);
      grain(ctx, x + 1.5, y - 1.5, turn * 1.7, 0.62);
    }
  }

  // Strands of sticky rice from the burger to all it holds: they are thrown out, stretch, and get shorter and thicker.
  function drawRice(ctx, { rice, bodies }, reach) {
    const from = bodies.find((body) => body.id === rice.from);
    if (!from) return;
    const { done } = rice;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    // The air is drawn in, too.
    for (const start of [0, 0.34, 0.67]) {
      const way = (done * 2.4 + start) % 1;
      ctx.setLineDash([16, 13]);
      ctx.lineDashOffset = done * 90 * (start ? 1 : -1);
      line(ctx, `rgb(255 246 206 / ${Math.sin(way * Math.PI) * 0.75})`, 2 + way * 4, () => ctx.arc(from.x, from.y, from.r + (reach - from.r) * (1 - way), 0, TURN));
    }
    ctx.setLineDash([]);
    const out = part(done, 0, 0.18);
    for (const body of bodies) {
      if (!rice.to.includes(body.id)) continue;
      const [dx, dy] = [(body.x - from.x) * out, (body.y - from.y) * out];
      const far = Math.hypot(dx, dy) || 1;
      const swing = Math.sin(done * 26 + body.id) * 13 * (1 - done);
      const [mx, my] = [dx / 2 - (dy / far) * swing, dy / 2 + (dx / far) * swing + 12 * (1 - done)];
      const thick = 7 + done * 7;
      for (const [color, width] of [[HUSK, thick + 3], ["#f6ecd0", thick], [RICE, thick * 0.45]]) line(ctx, color, width, () => {
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(from.x + mx, from.y + my, from.x + dx, from.y + dy);
      });
      for (let bead = 1; bead < far / 13; bead += 1) {
        const at = bead / (far / 13);
        const [x, y] = [2 * at * (1 - at) * mx + at * at * dx, 2 * at * (1 - at) * my + at * at * dy];
        grain(ctx, from.x + x + Math.sin(bead * 2.1) * thick * 0.4, from.y + y + Math.cos(bead * 2.1) * thick * 0.4, Math.atan2(dy, dx) + (bead % 3) - 1);
      }
      // A hand of rice at the end of each
      for (let finger = 0; finger < 5; finger += 1) dot(ctx, RICE, from.x + dx + Math.cos(finger * 1.26) * 6, from.y + dy + Math.sin(finger * 1.26) * 6, 6.5, 5, finger, HUSK, 1.1);
    }
    // The heap around the burger swells, and is pressed at the very end.
    const swell = from.r * (0.55 + 0.75 * part(done, 0, 0.85) - 0.55 * part(done, 0.88, 1));
    for (let index = 0; index < 13; index += 1) {
      const turn = (index / 13) * TURN + done * 1.6;
      const [x, y] = [from.x + Math.cos(turn) * swell, from.y + Math.sin(turn) * swell];
      dot(ctx, glow(ctx, x, y, 12, "#ffffff", "#eadfba"), x, y, from.r * 0.52, from.r * 0.45, turn, HUSK, 1.4);
      grain(ctx, x + Math.cos(turn) * 4, y + Math.sin(turn) * 4, turn * 2);
    }
    ctx.restore();
  }

  // ---------- What is hidden and found ----------

  // A small clay pot with a cloth over it: jaew bong as grandmother makes it
  function drawPot(ctx, x, y, r, clock = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r / 20, r / 20);
    ctx.lineCap = ctx.lineJoin = "round";
    const shine = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    shine.addColorStop(0, "rgb(255 200 110 / 0.8)");
    shine.addColorStop(1, "rgb(255 160 60 / 0)");
    dot(ctx, shine, 0, 0, 34);
    shape(ctx, glow(ctx, 0, 5, 18, "#d98a56", "#8a3f1e"), () => {
      ctx.moveTo(-9, -6);
      ctx.bezierCurveTo(-22, 0, -19, 19, -8, 19);
      ctx.lineTo(8, 19);
      ctx.bezierCurveTo(19, 19, 22, 0, 9, -6);
      ctx.closePath();
    });
    line(ctx, "#f4d09a", 2, () => {
      for (let step = 0; step <= 10; step += 1) ctx.lineTo(-15 + step * 3, step % 2 ? 9 : 5);
    });
    shape(ctx, "#f6ead0", () => {
      ctx.moveTo(-13, -3);
      ctx.quadraticCurveTo(-12, -13, 0, -14);
      ctx.quadraticCurveTo(12, -13, 13, -3);
      ctx.quadraticCurveTo(6, -6, 0, -3);
      ctx.quadraticCurveTo(-6, -6, -13, -3);
    });
    line(ctx, "#c3272a", 2.4, () => {
      ctx.moveTo(-10.5, -7);
      ctx.quadraticCurveTo(0, -4.5, 10.5, -7);
    });
    const glint = 0.7 + Math.sin(clock * 3) * 0.3;
    star(ctx, 14, -13, 6 * glint, "#fffbe0", null, 4);
    ctx.restore();
  }

  // The khaen: two rows of bamboo pipes through a wooden chest
  function drawKhaen(ctx, x, y, size, turn = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(size / 60, size / 60);
    for (let pipe = 0; pipe < 8; pipe += 1) {
      const long = 62 - pipe * 3.6;
      shape(ctx, pipe % 2 ? "#e3c77a" : "#d4b25c", () => ctx.roundRect(-20 + pipe * 5, -long, 5, long + 34 - pipe * 1.5, 2), "#5a3d12", 1.2);
    }
    shape(ctx, "#6e3a1a", () => ctx.ellipse(0, 6, 25, 7.5, 0, 0, TURN), "#2a1206", 1.8);
    line(ctx, "#a4481c", 2.6, () => {
      for (const at of [-34, 24]) {
        ctx.moveTo(-21, at);
        ctx.lineTo(19, at);
      }
    });
    ctx.restore();
  }

  // The flower of the country, white with a yellow heart
  function champa(ctx, x, y, r, turn = 0) {
    for (let petal = 0; petal < 5; petal += 1) {
      const at = turn + (petal / 5) * TURN;
      dot(ctx, "#fffdf4", x + Math.cos(at) * r * 0.55, y + Math.sin(at) * r * 0.55, r * 0.55, r * 0.34, at + 0.35, "rgb(190 150 90 / 0.8)", Math.max(0.6, r * 0.05));
    }
    dot(ctx, "#ffc93a", x, y, r * 0.27);
  }

  // ---------- The places ----------

  // A long wooden river boat with a roof
  function drawBoat(ctx, x, y, size, time = 0, roof = true) {
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 1.4) * 2.5 * size);
    ctx.rotate(Math.sin(time * 1.1) * 0.008);
    ctx.scale(size, size);
    if (roof) {
      line(ctx, "#5a2f14", 4, () => {
        for (const at of [-70, -25, 20, 65]) {
          ctx.moveTo(at, -8);
          ctx.lineTo(at, -48);
        }
      });
      shape(ctx, "#3f8f86", () => {
        ctx.moveTo(-92, -44);
        ctx.quadraticCurveTo(0, -62, 88, -44);
        ctx.lineTo(84, -38);
        ctx.quadraticCurveTo(0, -54, -88, -38);
        ctx.closePath();
      }, INK, 1.8);
    }
    shape(ctx, "#a2572c", () => {
      ctx.moveTo(-150, -20);
      ctx.quadraticCurveTo(-110, -6, 0, -6);
      ctx.quadraticCurveTo(120, -6, 172, -28);
      ctx.quadraticCurveTo(140, 16, 90, 18);
      ctx.lineTo(-96, 18);
      ctx.quadraticCurveTo(-136, 14, -150, -20);
    }, INK, 2.4);
    line(ctx, "#f2c14e", 3, () => {
      ctx.moveTo(-138, -10);
      ctx.quadraticCurveTo(-96, 3, 0, 3);
      ctx.quadraticCurveTo(110, 3, 156, -14);
    });
    ctx.restore();
  }

  // Water that falls in front of everything
  function drawFalls(ctx, { x, w, y, h }, clock) {
    const [top, deep] = [y - h / 2, y + h / 2];
    const water = ctx.createLinearGradient(0, top, 0, deep);
    water.addColorStop(0, "rgb(214 250 246 / 0.15)");
    water.addColorStop(0.25, "rgb(150 232 226 / 0.62)");
    water.addColorStop(1, "rgb(70 200 200 / 0.72)");
    ctx.fillStyle = water;
    ctx.fillRect(x - w / 2, top, w, h);
    ctx.lineCap = "round";
    for (let index = 0; index < 13; index += 1) {
      const at = (index * 0.618 + clock * 1.3) % 1;
      const across = x - w / 2 + 6 + ((index * 0.381) % 1) * (w - 12);
      line(ctx, `rgb(255 255 255 / ${0.85 * Math.sin(at * Math.PI)})`, 4, () => {
        ctx.moveTo(across, top + at * (h - 44));
        ctx.lineTo(across, top + at * (h - 44) + 34);
      });
    }
    for (let foam = 0; foam < 7; foam += 1) dot(ctx, "rgb(255 255 255 / 0.9)", x - w / 2 + (foam / 6) * w, deep - 2 - Math.abs(Math.sin(clock * 6 + foam * 1.7)) * 8, 11, 8);
  }

  // The noodle a burger swings on, wound round its cloud twice
  function drawNoodle(ctx, { noodle, bodies }, clock) {
    const burger = bodies.find((body) => body.id === noodle.from);
    if (!burger) return;
    const { x, y } = noodle;
    const bow = Math.max(-26, Math.min(26, -burger.vx * 0.03));
    ctx.lineCap = "round";
    shape(ctx, "rgb(255 252 240 / 0.94)", () => {
      for (const [dx, dy, r] of [[-26, 3, 15], [-9, -9, 19], [13, -7, 18], [29, 4, 13]]) {
        ctx.moveTo(x + dx + r, y + dy);
        ctx.arc(x + dx, y + dy, r, 0, TURN);
      }
      ctx.rect(x - 28, y - 2, 58, 18);
    }, null);
    line(ctx, "#e3b24a", 2, () => {
      for (const [dx, dy, r] of [[-26, 3, 8], [-9, -9, 11], [13, -7, 10], [29, 4, 7]]) {
        ctx.moveTo(x + dx + r, y + dy);
        ctx.arc(x + dx, y + dy, r, 0, Math.PI * 1.5);
      }
    });
    const strands = () => {
      for (const shift of [-2.6, 2.6]) {
        const wave = Math.sin(clock * 22 + shift) * 3;
        ctx.moveTo(x + shift, y + 14);
        ctx.quadraticCurveTo((x + burger.x) / 2 + bow + wave, (y + burger.y) / 2, burger.x + shift, burger.y - burger.r * 0.9);
      }
      for (const dy of [4, 11]) {
        ctx.moveTo(x + 9, y + dy);
        ctx.ellipse(x, y + dy, 9, 4.5, 0, 0, TURN);
      }
    };
    line(ctx, INK, 5.6, strands);
    line(ctx, "#fffaf0", 3.4, strands);
  }

  return { burgers, foes, boxes, balls, drawNoodle, leaf, clump, drawRice, drawPot, drawKhaen, champa, drawBoat, drawFalls, ...laosPlaces({ shape, line, dot, star, champa, drawBoat }) };
}
