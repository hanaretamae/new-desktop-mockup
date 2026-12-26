// Pictures of Sloppy Burger Laos: its burgers, the runaways from the market, the things of the
// levels and the two places. burger-art.js hands over its brushes and puts them among its own.
import { WORLD } from "./burger-parts.js";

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
  const riceBase = (ctx, y = 10) => shape(ctx, "#f4e3b2", () => ctx.roundRect(-19, y, 38, 10, [3, 3, 9, 9]));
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
      riceBase(ctx, 11);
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
    boule(ctx) {
      dot(ctx, glow(ctx, 0, 0, 19, "#f4f8fb", "#6f7f8c"), 0, 0, 19, 19, 0, "#2b343c", 2);
      line(ctx, "rgb(40 55 65 / 0.5)", 1.8, () => {
        ctx.ellipse(0, 0, 18, 7, 0.4, 0, TURN);
        ctx.moveTo(7, 0);
        ctx.ellipse(0, 0, 7, 18, 0.4, 0, TURN);
      });
    },
  };

  // Tied up in a leaf by a mok burger
  function parcel(ctx) {
    shape(ctx, "rgb(74 150 52 / 0.92)", () => {
      ctx.moveTo(-21, -2);
      ctx.quadraticCurveTo(0, 9, 21, -2);
      ctx.quadraticCurveTo(22, 19, 0, 22);
      ctx.quadraticCurveTo(-22, 19, -21, -2);
    }, LEAF[2]);
    line(ctx, "#e6cf8a", 2.6, () => {
      ctx.moveTo(-20, 8);
      ctx.quadraticCurveTo(0, 17, 20, 8);
    });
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

  const RIVER = {
    day: { sky: ["#62c4d8", "#c9e8dc", "#ffe9c0"], sun: "#fff6c9", far: ["#8fc0b0", "#5fa287", "#3d8464"], water: ["#c9b58a", "#a98a5c"], shine: "rgb(255 250 225 / 0.65)", mat: ["#e2c078", "#cfa556"], boat: 1 },
    dusk: { sky: ["#6b3a78", "#ef7a4a", "#ffd07a"], sun: "#fff0a8", far: ["#a0607a", "#733f62", "#4c2c4c"], water: ["#e08a52", "#7a3f4e"], shine: "rgb(255 220 150 / 0.75)", mat: ["#b98148", "#8f5c34"], boat: 1 },
    night: { sky: ["#0e1440", "#26376e", "#4d6a94"], sun: "#f6f2d8", far: ["#2f4c74", "#203658", "#142440"], water: ["#2c4a76", "#16274a"], shine: "rgb(200 225 255 / 0.4)", mat: ["#4c4a62", "#38364e"], boat: 0.55 },
  };

  // A mat woven of reed, which one sits on to eat together
  function mat(ctx, left, right, bottom, [light, dark], rim) {
    ctx.fillStyle = light;
    ctx.fillRect(left, WORLD.ground, right - left, bottom - WORLD.ground);
    ctx.fillStyle = dark;
    for (let row = 0, y = WORLD.ground + 5; y < bottom; row += 1, y += 14) for (let x = Math.floor(left / 40) * 40 + (row % 2) * 20; x < right; x += 40) ctx.fillRect(x, y, 20, 12);
    ctx.fillStyle = rim;
    ctx.fillRect(left, WORLD.ground - 1, right - left, 5);
  }

  function palm(ctx, x, y, size, trunk, leaf) {
    line(ctx, trunk, 7 * size, () => {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 5 * size, y - 60 * size, x - 4 * size, y - 118 * size);
    });
    for (const turn of [-2.9, -2.3, -1.6, -0.9, -0.2]) shape(ctx, leaf, () => {
      const [fx, fy] = [x - 4 * size, y - 118 * size];
      const [tx, ty] = [fx + Math.cos(turn) * 62 * size, fy + Math.sin(turn) * 34 * size + 20 * size];
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo((fx + tx) / 2, fy + Math.sin(turn) * 50 * size - 12 * size, tx, ty);
      ctx.quadraticCurveTo((fx + tx) / 2, fy + Math.sin(turn) * 26 * size + 4 * size, fx, fy);
    }, null);
  }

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

  function drawMekong(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const look = RIVER[mood] ?? RIVER.day;
    const sky = ctx.createLinearGradient(0, Math.min(0, top), 0, 360);
    look.sky.forEach((color, at) => sky.addColorStop(at / 2, color));
    ctx.fillStyle = sky;
    ctx.fillRect(left, top, right - left, bottom - top);
    const [sx, sy] = mood === "dusk" ? [640, 250] : [770, 96];
    const sun = ctx.createRadialGradient(sx, sy, 10, sx, sy, 210);
    sun.addColorStop(0, look.sun);
    sun.addColorStop(0.2, "rgb(255 240 180 / 0.45)");
    sun.addColorStop(1, "rgb(255 240 180 / 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(left, top, right - left, 400 - top);
    dot(ctx, look.sun, sx, sy, mood === "night" ? 26 : 38);
    if (mood === "night") for (let index = 0; index < 60; index += 1) dot(ctx, `rgb(255 255 255 / ${0.35 + (index % 4) * 0.15})`, left + ((index * 137.5) % (right - left)), top + ((index * 83.3) % (260 - top)), 1 + (index % 3) * 0.5);
    // Steep limestone hills, one row behind the other, with mist between them. Each level (`turn`) has
    // others: slender or broad ones, in another order.
    look.far.forEach((color, row) => {
      const base = 362 + row * 8;
      const width = (170 - row * 22) * (turn ? 0.66 + ((turn * 3 + row) % 6) * 0.17 : 1);
      const tall = turn ? 0.75 + ((turn * 5 + row * 2) % 6) * 0.13 : 1;
      shape(ctx, color, () => {
        ctx.moveTo(left, base);
        for (let at = Math.floor(left / width) - 1; at <= Math.ceil(right / width); at += 1) {
          const high = (150 - row * 44) * tall * (0.55 + (((at * 7 + row * 3 + turn * at * at) % 5) + 5) % 5 * 0.12);
          const x = at * width + row * 37 + ((turn * 47) % width);
          ctx.bezierCurveTo(x + width * 0.22, base - high * 0.2, x + width * 0.24, base - high, x + width * 0.5, base - high);
          ctx.bezierCurveTo(x + width * 0.72, base - high, x + width * 0.78, base - high * 0.25, x + width, base - 6);
        }
        ctx.lineTo(right, base);
        ctx.closePath();
      }, null);
      const mist = ctx.createLinearGradient(0, base - 46, 0, base + 4);
      mist.addColorStop(0, "rgb(255 250 235 / 0)");
      mist.addColorStop(1, `rgb(255 250 235 / ${mood === "day" ? 0.5 : 0.14})`);
      ctx.fillStyle = mist;
      ctx.fillRect(left, base - 46, right - left, 50);
    });
    // The Mekong, wide and brown
    const water = ctx.createLinearGradient(0, 376, 0, WORLD.ground);
    look.water.forEach((color, at) => water.addColorStop(at, color));
    ctx.fillStyle = water;
    ctx.fillRect(left, 376, right - left, WORLD.ground - 376);
    line(ctx, look.shine, 2, () => {
      for (let index = 0; index < 44; index += 1) {
        const x = left + ((index * 161.8) % (right - left));
        const y = 382 + ((index * 29.3) % 80);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 14 + (index % 4) * 9, y);
      }
    });
    ctx.globalAlpha = look.boat;
    drawBoat(ctx, 700, 404, 0.42);
    ctx.globalAlpha = 1;
    // The near bank
    const green = mood === "night" ? ["#1c3a3a", "#2f5a48", "#16262c"] : mood === "dusk" ? ["#5a3a3e", "#7a5a44", "#3a2430"] : ["#4f9a48", "#7ec05a", "#7a5232"];
    shape(ctx, green[0], () => {
      ctx.moveTo(left, bottom);
      for (let x = left; x <= right + 20; x += 20) ctx.lineTo(x, 456 - Math.sin(x / 70) * 5 - Math.sin(x / 23) * 3);
      ctx.lineTo(right, bottom);
    }, null);
    for (let at = Math.floor(left / 960) * 960; at < right; at += 960) {
      palm(ctx, at + 52, 462, 1.05, green[2], green[0]);
      palm(ctx, at + 912, 464, 0.8, green[2], green[1]);
    }
    mat(ctx, left, right, bottom, look.mat, mood === "night" ? "#5a3550" : "#a83a2a");
  }

  const STALLS = [["#d23c3c", "#f4f0e4"], ["#2f6fb4", "#f4f0e4"], ["#d23c3c", "#f2b63c"], ["#2f8f7c", "#f4f0e4"]];

  // The night market: tents in a row, and lanterns over the street
  function drawMarket(ctx, left, top, right, bottom, mood = "day", turn = 0) {
    const late = mood === "dusk";
    const sky = ctx.createLinearGradient(0, Math.min(0, top), 0, 380);
    for (const [at, color] of late ? [[0, "#1a0f33"], [0.6, "#4a2352"], [1, "#8a3f52"]] : [[0, "#16275a"], [0.6, "#4a4a92"], [1, "#e08a7a"]]) sky.addColorStop(at, color);
    ctx.fillStyle = sky;
    ctx.fillRect(left, top, right - left, bottom - top);
    for (let index = 0; index < 34; index += 1) dot(ctx, `rgb(255 255 255 / ${0.3 + (index % 4) * 0.15})`, left + ((index * 137.5) % (right - left)), top + ((index * 61.3) % (190 - top)), 1 + (index % 3) * 0.5);
    dot(ctx, "#fff4cf", 820, 70, 24);
    // The hill in the middle of the town, trees upon trees, from another side in each level
    const [wide, tall] = turn ? [560 + ((turn * 5) % 7) * 120, 105 + ((turn * 3) % 5) * 22] : [960, 120];
    shape(ctx, late ? "#2a1838" : "#2b3568", () => {
      ctx.moveTo(left, 380);
      for (let x = left; x <= right + 16; x += 16) ctx.lineTo(x, 330 - Math.sin(((x + 260 + turn * 190) / wide) * Math.PI) ** 2 * tall - Math.abs(Math.sin(x / 19)) * 7);
      ctx.lineTo(right, 380);
    }, null);
    // Old houses with shutters
    for (let at = Math.floor(left / 214) * 214, index = 0; at < right; at += 214, index += 1) {
      shape(ctx, late ? "#6a4a5a" : "#b9a08e", () => ctx.rect(at + 8, 268, 196, 180), "rgb(30 15 40 / 0.6)");
      shape(ctx, late ? "#4a2430" : "#8a4a3a", () => {
        ctx.moveTo(at - 6, 272);
        ctx.lineTo(at + 34, 226);
        ctx.lineTo(at + 178, 226);
        ctx.lineTo(at + 218, 272);
        ctx.closePath();
      }, "rgb(30 15 40 / 0.6)");
      for (const x of [34, 88, 142]) {
        shape(ctx, "#ffd98a", () => ctx.rect(at + x, 286, 34, 40), "rgb(30 15 40 / 0.6)");
        for (const side of [-9, 34]) shape(ctx, late ? "#35505e" : "#4d8390", () => ctx.rect(at + x + side, 284, 9, 44), "rgb(30 15 40 / 0.6)", 1.2);
      }
    }
    // Tents, lit from within
    for (let at = Math.floor(left / 172) * 172; at < right; at += 172) {
      const [one, two] = STALLS[(((at / 172) % 4) + 4) % 4];
      const light = ctx.createRadialGradient(at + 86, 420, 6, at + 86, 420, 96);
      light.addColorStop(0, "rgb(255 226 150 / 0.95)");
      light.addColorStop(1, "rgb(255 190 90 / 0.15)");
      ctx.fillStyle = light;
      ctx.fillRect(at + 8, 374, 156, WORLD.ground - 374);
      line(ctx, "#5a3a2a", 4, () => {
        for (const x of [10, 162]) {
          ctx.moveTo(at + x, 380);
          ctx.lineTo(at + x, WORLD.ground);
        }
      });
      // Cloth and bowls for sale
      ["#c23a6a", "#3a7ab0", "#e0a030", "#4a9a5a", "#8a4ab0"].forEach((color, index) => shape(ctx, color, () => ctx.roundRect(at + 22 + index * 26, 432 + (index % 2) * 5, 22, 30, 3), "rgb(60 25 15 / 0.5)", 1.2));
      for (let part = 0; part < 6; part += 1) shape(ctx, part % 2 ? two : one, () => {
        const [from, to] = [at + part * 28.7, at + (part + 1) * 28.7];
        ctx.moveTo(at + 86 + (from - at - 86) * 0.55, 346);
        ctx.lineTo(at + 86 + (to - at - 86) * 0.55, 346);
        ctx.lineTo(to, 384);
        ctx.quadraticCurveTo((from + to) / 2, 396, from, 384);
        ctx.closePath();
      }, "rgb(60 25 15 / 0.6)", 1.4);
    }
    if (late) {
      ctx.fillStyle = "rgb(30 8 40 / 0.35)";
      ctx.fillRect(left, 200, right - left, WORLD.ground - 200);
    }
    // Lanterns on a line, high enough to stay out of the way
    const hangs = (x) => 26 + Math.sin(((x % 240) / 240) * Math.PI) * 26;
    line(ctx, "rgb(20 10 30 / 0.8)", 2, () => {
      for (let x = Math.floor(left / 240) * 240; x <= right; x += 12) ctx.lineTo(x, hangs(((x % 240) + 240) % 240));
    });
    for (let x = Math.floor(left / 60) * 60 + 30, index = 0; x < right; x += 60, index += 1) {
      const y = hangs(((x % 240) + 240) % 240) + 14;
      const shine = ctx.createRadialGradient(x, y, 2, x, y, 30);
      shine.addColorStop(0, "rgb(255 210 120 / 0.6)");
      shine.addColorStop(1, "rgb(255 190 90 / 0)");
      dot(ctx, shine, x, y, 30);
      dot(ctx, ["#ffcf5a", "#ff8a5a", "#ffe9a8", "#f56a8a"][((index % 4) + 4) % 4], x, y, 9, 11, 0, "rgb(120 40 20 / 0.7)", 1.4);
    }
    mat(ctx, left, right, bottom, late ? ["#7a4444", "#5f3238"] : ["#b9704a", "#9a5638"], "#f2b63c");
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

  return { burgers, foes, boxes, balls, parcel, drawPot, drawKhaen, champa, drawBoat, drawMekong, drawMarket, drawFalls };
}
