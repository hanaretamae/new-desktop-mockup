// The movies of Sloppy Burger Laos, without a word like those of the first game. Before the first
// episode the jar of jaew bong is taken from a boat on the Mekong; before the second the khaen
// goes missing in the middle of a dance on the night market. burger-story.js plays them and hands
// over its helpers.
import { drawBoat, drawBody, drawBurger, drawFalls, drawKhaen, drawMarket, drawMekong, drawPot, champa, line, shape } from "./burger-art.js";
import { faceFor } from "./burger-faces.js";

const BAMBOO = ["#46561a", "#b4c558"];

export function laosMovies({ FLOOR, clamp, ease, hop, burger, foe, puffs, drawBigFork, tear }) {
  const BOAT = { x: 470, y: 424, size: 1.9 };
  const rock = (time) => Math.sin(time * 1.4) * 2.5 * BOAT.size;
  const deck = (time) => BOAT.y - 15 + rock(time);
  const CREW = [["jee", 262, 25], ["saioua", 388, 29], ["mok", 566, 27], ["laap", 668, 32]];

  function aboard(ctx, type, x, r, time, up, mood, turn = 0) {
    drawBurger(ctx, type, x, deck(time) - r * 0.96 - up, r, turn, { clock: time, face: faceFor(mood, type) });
  }
  function thing(ctx, kind, x, y, w, h, a = 0, more = {}) {
    drawBody(ctx, { kind, x, y, hw: w / 2, hh: h / 2, a, health: 1, maxHealth: 1, ...more });
  }
  function rough(ctx, kind, x, y, r, time, mood, turn = 0) {
    drawBody(ctx, { kind, x, y, r, a: turn, cloves: 1, health: 1, maxHealth: 1 }, { clock: time, face: faceFor(mood, kind) });
  }
  function spray(ctx, x, y, time, amount, far) {
    for (let bit = 0; bit < amount; bit += 1) {
      const angle = -Math.PI * (0.12 + (((bit * 0.618) % 1) * 0.76));
      const speed = far * (0.5 + ((bit * 0.377) % 1) * 0.6);
      const [dx, dy] = [Math.cos(angle) * speed * time, Math.sin(angle) * speed * time + 700 * time * time];
      shape(ctx, bit % 3 ? "#8fe0e0" : "#ffffff", () => ctx.ellipse(x + dx, y + dy, 6 + (bit % 4) * 3, 8 + (bit % 3) * 4, angle, 0, 7), "#1c7d86", 1.4);
    }
  }
  function petals(ctx, time) {
    for (let bit = 0; bit < 12; bit += 1) {
      const way = (time * 0.11 + bit * 0.137) % 1;
      champa(ctx, ((bit * 97) % 960) + Math.sin(time * 1.6 + bit) * 26, way * 500 - 20, 11, time + bit);
    }
  }

  const RIVER = [
    // Morning on the Mekong, and breakfast is on board
    (ctx, time) => {
      drawBoat(ctx, BOAT.x, BOAT.y, BOAT.size, time);
      CREW.forEach(([type, x, r], index) => aboard(ctx, type, x, r, time, hop(time + index * 0.4, 9, 4), "cheer"));
      aboard(ctx, "niao", 324, 33, time, 0, "calm");
      drawPot(ctx, 478, deck(time) - 26, 25, time);
      petals(ctx, time);
    },
    // Noon is for sleeping. Not for everyone, though.
    (ctx, time) => {
      drawBoat(ctx, BOAT.x, BOAT.y, BOAT.size, time);
      [...CREW, ["niao", 324, 33]].forEach(([type, x, r], index) => aboard(ctx, type, x, r, time, Math.sin(time * 2 + index) * 1.5, "asleep", 0.1));
      const come = ease(time / 2.2);
      const go = clamp((time - 3) / 1.7) ** 2;
      const x = -170 + come * 610 + go * 820;
      const y = 462 + Math.sin(time * 5) * 3;
      const held = ease((time - 2.25) / 0.55);
      const happy = held > 0.9;
      const mood = happy ? "smug" : "calm";
      rough(ctx, "papaya", x + 22, y - 50, 42, time, mood, happy ? Math.sin(time * 10) * 0.06 : -0.05);
      rough(ctx, "kheua", x - 60, y - 30, 21, time, mood);
      rough(ctx, "lime", x + 94, y - 32, 23, time, mood);
      thing(ctx, "raft", x, y, 270, 22);
      const [fromX, fromY] = [478, deck(time) - 26];
      drawPot(ctx, fromX + (x + 24 - fromX) * held, fromY + (y - 118 - fromY) * held - Math.sin(held * Math.PI) * 34, 25, time);
      if (go > 0) for (let drop = 0; drop < 6; drop += 1) shape(ctx, "#e8fbfa", () => ctx.ellipse(x - 150 - drop * 22, y + 6 - Math.abs(Math.sin(time * 11 + drop)) * 24, 6, 8, 0, 0, 7), "#1c7d86", 1.4);
    },
    // An empty place on the deck
    (ctx, time) => {
      drawBoat(ctx, BOAT.x, BOAT.y, BOAT.size, time);
      const awake = time > 1;
      const angry = time > 2.7;
      const mood = angry ? "fierce" : time > 1.5 ? "worried" : awake ? "startled" : "asleep";
      [...CREW, ["niao", 324, 33]].forEach(([type, x, r], index) => {
        const up = awake && time < 1.5 ? Math.sin((time - 1) * 2 * Math.PI) * 34 : angry ? hop(time + index * 0.1, 14, 12) : 0;
        aboard(ctx, type, x, r, time, up, mood);
        if (time > 1.5 && !angry) for (const side of [-1, 1]) tear(ctx, x + side * r * 0.42, deck(time) - r * 1.1, time + index * 0.3 + side * 0.2);
      });
      // The ring it left behind
      if (awake && !angry) for (let mark = 0; mark < 12; mark += 1) {
        const turn = (mark / 12) * Math.PI * 2 + time;
        line(ctx, "#fff3c4", 4, () => {
          ctx.moveTo(478 + Math.cos(turn) * 27, deck(time) - 26 + Math.sin(turn) * 27);
          ctx.lineTo(478 + Math.cos(turn + 0.22) * 27, deck(time) - 26 + Math.sin(turn + 0.22) * 27);
        });
      }
    },
    // On the bank grows bamboo. Bend it, tie a band to it, and one climbs in.
    (ctx, time) => {
      const grown = ease(time / 0.9);
      const pull = ease((time - 2.4) / 1.9);
      const x = 470;
      const bend = pull * 44;
      for (const [at, size, late] of [[120, 1, 0.1], [160, 0.8, 0.25], [872, 0.9, 0.2]]) {
        const up = ease((time - late) / 0.7) * 270 * size;
        thing(ctx, "bamboo", at, FLOOR - up / 2, 20, Math.max(4, up), Math.sin(time * 1.5 + at) * 0.02);
      }
      drawBigFork(ctx, x, (1 - grown) * 320, bend, BAMBOO);
      const seat = { x: x - pull * 230, y: FLOOR - 226 + pull * 76 };
      const jump = clamp((time - 1.4) / 0.8);
      const shake = pull > 0.95 ? Math.sin(time * 70) * 3 : 0;
      if (time > 1.1) line(ctx, "#c23a2c", 13, () => {
        ctx.moveTo(x + 52 - bend, FLOOR - 230);
        ctx.lineTo(seat.x + shake, seat.y + 6);
        ctx.lineTo(x - 52 - bend, FLOOR - 230);
      });
      const from = { x: 760, y: FLOOR - 46 };
      drawBurger(ctx, "laap", from.x + (seat.x - from.x) * jump + shake, from.y + (seat.y - from.y) * jump - Math.sin(jump * Math.PI) * 130, 46, jump * -6.28, { clock: time, face: faceFor(pull > 0.5 ? "strain" : "ready", "laap") });
      for (const [type, at, r] of [["mok", 230, 34], ["saioua", 670, 38], ["niao", 790, 50]]) burger(ctx, type, at, r, hop(time + at, 18, 7), 1, 0, "cheer");
    },
    // Over the hills, to where the water falls
    (ctx, time) => {
      const near = ease((time - 1.6) / 2.4);
      const x = 1230 - near * 520;
      for (const [step, wide, high] of [[0, 190, 60], [70, 150, 130], [130, 110, 210]]) thing(ctx, "stone", x + 130 + step, FLOOR - high / 2, wide, high);
      drawFalls(ctx, { x: x + 250, y: 230, w: 130, h: 500 }, time);
      const fear = near > 0.15;
      const shiver = fear ? Math.sin(time * 40) * 3 * near : 0;
      thing(ctx, "raft", x - 50, FLOOR - 8, 210, 20);
      rough(ctx, "papaya", x - 20 + shiver, FLOOR - 62, 44, time, fear ? "startled" : "smug");
      rough(ctx, "kheua", x - 112 - shiver, FLOOR - 40, 22, time, fear ? "scared" : "smug");
      rough(ctx, "lime", x + 84, FLOOR - 82, 23, time, fear ? "scared" : "calm");
      drawPot(ctx, x - 18, FLOOR - 146, 27, time);
      for (let streak = 0; streak < 14; streak += 1) {
        const at = 1100 - ((time * 1500 + streak * 211) % 1300);
        line(ctx, "rgb(255 255 255 / 0.7)", 3 + (streak % 3) * 2, () => {
          ctx.moveTo(at, 36 + streak * 25);
          ctx.lineTo(at + 130, 36 + streak * 25);
        });
      }
      drawBurger(ctx, "laap", 230 + near * 210, 280 - Math.sin(clamp(time / 4.2) * Math.PI) * 120, 60 - near * 8, 0.16 + Math.sin(time * 13) * 0.08, { clock: time, face: faceFor(near > 0.4 ? "fierce" : "thrilled", "laap") });
    },
    // Splash! And then nobody blinks.
    (ctx, time) => {
      const rise = Math.sin(clamp(time / 1.1) * Math.PI);
      const met = time > 0.7;
      thing(ctx, "stone", 480, FLOOR - 22, 190, 44);
      drawPot(ctx, 480, FLOOR - 78 - (met ? hop(time, 4, 3) : rise * 90), 36, time);
      const step = ease((time - 0.5) / 0.8);
      burger(ctx, "laap", 120 + step * 150, 66, met ? 0 : 60, 1, met ? 0.06 : 0, met ? "fierce" : "dizzy");
      foe(ctx, "papaya", 850 - step * 150, 74, met ? 0 : 40, met ? -0.06 : 0, met ? "grin" : "startled");
      foe(ctx, "kheua", 868, 26, hop(time, 12, 9), 0, "nervous");
      foe(ctx, "lime", 926, 28, hop(time + 0.3, 12, 9), 0, "nervous");
      spray(ctx, 480, FLOOR - 10, time, 40, 900);
      if (rise > 0 && time < 1.1) shape(ctx, "rgb(143 224 224 / 0.92)", () => {
        ctx.moveTo(-60, 560);
        for (let at = -60; at <= 1020; at += 12) ctx.lineTo(at, FLOOR + 40 - rise * (270 + Math.sin(at / 58) * 60 + Math.sin(at / 23 + 1) * 22));
        ctx.lineTo(1020, 560);
      }, "#1c7d86", 4);
    },
  ];

  // ---------- The night market ----------

  // A three-wheeler, x at its middle. `on`: who rides along
  function tukTuk(ctx, x, time, on, tilt = 0) {
    const shake = Math.sin(time * 34) * 1.6;
    ctx.save();
    ctx.translate(x, FLOOR - 6 + shake);
    ctx.rotate(tilt);
    puffs(ctx, -150, -28, [-1, -0.15], time, { count: 6, size: 9, far: 110, pace: 1.5, color: "rgb(255 255 255 / 0.75)", edge: null });
    line(ctx, "#3a1d12", 6, () => {
      for (const at of [-122, -20, 62]) {
        ctx.moveTo(at, -60);
        ctx.lineTo(at, -164);
      }
    });
    for (const { type, at, r, mood, up = 0 } of on) drawBurger(ctx, type, at, -66 - r * 0.7 - up, r, 0, { clock: time, face: faceFor(mood, type) });
    shape(ctx, "#2f8f86", () => {
      ctx.moveTo(-142, -78);
      ctx.lineTo(56, -78);
      ctx.quadraticCurveTo(74, -88, 92, -92);
      ctx.quadraticCurveTo(140, -72, 146, -26);
      ctx.lineTo(-142, -26);
      ctx.closePath();
    }, undefined, 3);
    shape(ctx, "#f2b63c", () => ctx.rect(-142, -58, 214, 11), "#3a1d12", 2);
    for (const at of [-116, -66, -16, 34]) champa(ctx, at, -40, 10, 0.3);
    shape(ctx, "#d23c3c", () => {
      ctx.moveTo(-146, -160);
      ctx.quadraticCurveTo(-40, -190, 88, -164);
      ctx.lineTo(82, -150);
      ctx.lineTo(-142, -146);
      ctx.closePath();
    }, undefined, 3);
    line(ctx, "#3a1d12", 5, () => {
      ctx.moveTo(84, -92);
      ctx.lineTo(70, -116);
      ctx.lineTo(54, -112);
    });
    shape(ctx, "#fff3b8", () => ctx.arc(138, -62, 11, 0, 7), undefined, 3);
    for (const [at, r] of [[-92, 25], [106, 25]]) {
      shape(ctx, "#2b2b33", () => ctx.arc(at, -20, r, 0, 7), undefined, 2);
      shape(ctx, "#cfd8dd", () => ctx.arc(at, -20, r * 0.52, 0, 7));
      line(ctx, "#5d6b78", 3, () => {
        for (let spoke = 0; spoke < 3; spoke += 1) {
          const turn = time * 16 + (spoke * Math.PI) / 3;
          ctx.moveTo(at + Math.cos(turn) * r * 0.5, -20 + Math.sin(turn) * r * 0.5);
          ctx.lineTo(at - Math.cos(turn) * r * 0.5, -20 - Math.sin(turn) * r * 0.5);
        }
      });
    }
    ctx.restore();
  }
  // Notes that rise from the pipes
  function notes(ctx, x, y, time) {
    for (let index = 0; index < 5; index += 1) {
      const way = (time * 0.5 + index / 5) % 1;
      const [nx, ny] = [x + 20 + way * 90 + Math.sin(way * 9 + index) * 12, y - way * 130];
      ctx.globalAlpha = Math.sin(way * Math.PI);
      line(ctx, "#fff3b8", 4, () => {
        ctx.moveTo(nx + 6, ny);
        ctx.lineTo(nx + 6, ny - 25);
        ctx.lineTo(nx + 17, ny - 19);
      });
      shape(ctx, "#fff3b8", () => ctx.ellipse(nx, ny, 7, 5, -0.4, 0, 7), "#8a4a12", 1.4);
      ctx.globalAlpha = 1;
    }
  }
  // The thief as he runs, with the pipes over his shoulder
  function thief(ctx, x, time, mood, up = hop(time, 26, 10)) {
    drawKhaen(ctx, x - 6, FLOOR - 108 - up, 92, 0.7 + Math.sin(time * 10) * 0.08);
    foe(ctx, "jackfruit", x, 54, up, Math.sin(time * 10) * 0.12, mood);
  }

  const DANCERS = ["saioua", "mok", "laap", "jee"];
  const MARKET = [
    // Lam vong: round and round, with the khaen in the middle
    (ctx, time) => {
      const ring = DANCERS.map((type, index) => {
        const turn = time * 0.9 + (index / DANCERS.length) * Math.PI * 2;
        return { type, x: 480 + Math.cos(turn) * 290, deep: Math.sin(turn), index };
      }).sort((one, other) => one.deep - other.deep);
      const dance = ({ type, x, deep, index }) => {
        ctx.save();
        ctx.translate(0, deep * 16);
        burger(ctx, type, x, 38 + deep * 7, hop(time + index * 0.35, 13, 3.6), 1, Math.sin(time * 3.6 + index) * 0.16, "cheer");
        ctx.restore();
      };
      ring.filter(({ deep }) => deep < 0).forEach(dance);
      burger(ctx, "niao", 470, 56, 0, 1 + Math.sin(time * 7.2) * 0.03, 0, "asleep");
      drawKhaen(ctx, 526, FLOOR - 74, 104, 0.22 + Math.sin(time * 3.6) * 0.06);
      notes(ctx, 540, FLOOR - 170, time);
      ring.filter(({ deep }) => deep >= 0).forEach(dance);
      petals(ctx, time);
      // Someone looks on from behind the baskets.
      thing(ctx, "basket", 905, FLOOR - 34, 84, 70);
      if (time > 3) foe(ctx, "phet", 880, 25, 66 * ease((time - 3) / 0.5), 0, "grin");
    },
    // The last note is a long one, and then it runs away.
    (ctx, time) => {
      const come = ease(time / 1.3);
      const go = clamp((time - 1.9) / 2) ** 1.6;
      const x = 1120 - come * 510 + go * 640;
      const shocked = time > 1.4;
      DANCERS.forEach((type, index) => burger(ctx, type, [130, 236, 336, 780][index], 38, shocked && time < 1.9 ? Math.sin((time - 1.4) * 2 * Math.PI) * 40 : shocked ? 0 : hop(time + index * 0.35, 13, 3.6), 1, 0, shocked ? "startled" : "cheer"));
      const tug = time > 1.3 && time < 1.9 ? Math.sin(time * 40) * 6 : 0;
      burger(ctx, "niao", 470 + tug, 56, 0, 1, 0, shocked ? "worried" : "asleep");
      if (time < 1.9) {
        foe(ctx, "jackfruit", x, 54, come < 1 ? hop(time, 20, 9) : 0, tug * 0.02, "grin");
        drawKhaen(ctx, 526 + tug, FLOOR - 74, 104, 0.22);
        if (!shocked) notes(ctx, 540, FLOOR - 170, time);
      } else {
        thief(ctx, x, time, "smug");
        foe(ctx, "phet", x + 92, 26, hop(time + 0.2, 34, 12), 0.2, "smug");
      }
    },
    // It is so quiet. But what is that on three wheels?
    (ctx, time) => {
      const come = ease((time - 1.9) / 1.2);
      const aboard = time > 3.4;
      if (time < 1.9) shape(ctx, "rgb(20 8 44 / 0.34)", () => ctx.rect(-600, -600, 2200, 1500), null);
      const board = clamp((time - 3.2) / 0.5);
      const drive = clamp((time - 3.9) / 0.7) ** 2;
      const x = -260 + come * 690 + drive * 800;
      const seats = [["mok", -96, 30], ["saioua", -36, 32], ["jee", 34, 26], ["laap", -66, 33]];
      if (come > 0) tukTuk(ctx, x, time, aboard ? seats.map(([type, at, r], index) => ({ type, at, r, mood: "fierce", up: type === "laap" ? 118 : hop(time + index, 4, 12) })) : [{ type: "jee", at: 34, r: 26, mood: "ready" }], drive > 0 ? -0.05 : 0);
      if (!aboard) for (const [type, at, r] of [["mok", 650, 36], ["saioua", 740, 39], ["laap", 840, 42]]) burger(ctx, type, at, r, board > 0 ? Math.sin(board * Math.PI) * 120 : time > 2.4 ? hop(time + at, 22, 8) : 0, 1, 0, time < 1.9 ? "sad" : board > 0 ? "fierce" : "cheer");
      burger(ctx, "niao", 560 - (aboard ? 90 : 0), 56, 0, time < 1.9 ? 0.92 : 1, 0, time < 1.9 ? "sad" : aboard ? "ready" : "startled");
    },
    // Along the whole street
    (ctx, time) => {
      const sway = Math.sin(time * 2.3) * 26;
      tukTuk(ctx, 270 + sway, time, [{ type: "mok", at: -96, r: 30, mood: "strain" }, { type: "saioua", at: -36, r: 32, mood: "thrilled" }, { type: "jee", at: 34, r: 26, mood: "fierce" }, { type: "laap", at: -70, r: 34, mood: "fierce", up: 118 }, { type: "niao", at: 10, r: 40, mood: "worried", up: 116 }], Math.sin(time * 5) * 0.025);
      const x = 800 - ease(time / 4.8) * 90 - sway;
      thief(ctx, x, time, time > 2.4 ? "nervous" : "smug");
      foe(ctx, "phet", x + 100, 26, hop(time + 0.2, 40, 12), 0.2, time > 2.4 ? "scared" : "smug");
      // What he upsets on the way comes flying back.
      for (let bit = 0; bit < 4; bit += 1) {
        const way = (time * 0.62 + bit * 0.25) % 1;
        const at = 860 - way * 1000;
        const high = FLOOR - 40 - Math.sin(way * Math.PI) * (120 + (bit % 3) * 60);
        if (bit % 2) thing(ctx, "basket", at, high, 50, 44, way * 7);
        else thing(ctx, "lantern", at, high, 34, 38, way * -8);
      }
    },
    // Sticky rice is good for more than eating.
    (ctx, time) => {
      const near = ease(time / 2.2);
      const throwing = clamp((time - 2.1) / 0.4);
      tukTuk(ctx, 230 + near * 60, time, [{ type: "mok", at: -96, r: 30, mood: "cheer" }, { type: "saioua", at: -36, r: 32, mood: "thrilled" }, { type: "jee", at: 34, r: 26, mood: "fierce" }, { type: "laap", at: -84, r: 34, mood: "fierce", up: 118 }, { type: "niao", at: 10, r: 44, mood: "fierce", up: 118 + (throwing > 0 ? 6 : 0) }], -0.03);
      const x = 790 - near * 60;
      thief(ctx, x, time, throwing > 0.9 ? "startled" : "nervous", throwing > 0.9 ? 6 : undefined);
      foe(ctx, "phet", x + 106, 26, hop(time + 0.2, 40, 12), 0.2, "scared");
      if (throwing > 0) {
        const [from, to] = [[290 + near * 30, FLOOR - 240], [x - 24, FLOOR - 92]];
        const at = [from[0] + (to[0] - from[0]) * throwing, from[1] + (to[1] - from[1]) * throwing];
        for (const [color, width] of [["#8f7c4e", 20], ["#fffdf2", 14]]) line(ctx, color, width, () => {
          ctx.moveTo(...from);
          ctx.quadraticCurveTo((from[0] + at[0]) / 2, (from[1] + at[1]) / 2 + 50 * (1 - throwing), ...at);
        });
        shape(ctx, "#fffdf2", () => ctx.arc(...at, 22 + throwing * 6, 0, 7), "#8f7c4e", 3);
      }
    },
    // Among baskets and lanterns they come to a stop.
    (ctx, time) => {
      const still = ease((time - 0.6) / 0.8);
      const heap = [[700, 38, 0], [780, 38, 0.1], [862, 38, -0.08], [742, 104, -0.12], [826, 106, 0.14]];
      heap.forEach(([x, y, a], index) => thing(ctx, "basket", x, FLOOR - y - Math.sin(clamp(time / 0.6) * Math.PI) * (60 + index * 26), 82, 72, a + (1 - clamp(time / 0.6)) * (index - 2)));
      thing(ctx, "lantern", 905, FLOOR - 120, 40, 46, 0.3);
      foe(ctx, "jackfruit", 780, 62, 142 - (1 - still) * 30, -0.06, still > 0.9 ? "grin" : "hurt");
      drawKhaen(ctx, 860, FLOOR - 196, 110, 0.35);
      foe(ctx, "phet", 640, 28, 0, 0, "grin");
      [["jee", 110, 34], ["mok", 186, 36], ["saioua", 270, 40]].forEach(([type, x, r], index) => burger(ctx, type, x, r, hop(time + index * 0.2, 10, 8), 1, 0, "fierce"));
      burger(ctx, "niao", 384, 56, 0, 1, 0, "fierce");
      burger(ctx, "laap", 200 + still * 290, 50, Math.sin(still * Math.PI) * 110, 1, still * 6.28, still > 0.9 ? "fierce" : "thrilled");
    },
  ];

  const LIGHTS = [drawMarket, "day"];
  const rush = (from, pace) => (time) => from + time * pace;
  return [
    { acts: RIVER, melts: ["river", "jaew"], places: [[drawMekong, "day"], [drawMekong, "day"], [drawMekong, "day"], [drawMekong, "day"], [drawMekong, "day", rush(0, 160)], [drawMekong, "dusk"]] },
    { acts: MARKET, melts: ["river", "jaew"], places: [LIGHTS, LIGHTS, LIGHTS, [...LIGHTS, rush(0, 620)], [...LIGHTS, rush(2976, 520)], [drawMarket, "dusk"]] },
  ];
}
