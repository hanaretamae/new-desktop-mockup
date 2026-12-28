// The movies of the third episodes, without a word like the others. The golden sauce is put on ice and thaws somebody
// who should have stayed there; and the gong of the rice fields is rolled away, up above the clouds. burger-story.js
// plays them and hands over its helpers.
import { drawBody, drawBottle, drawBurger, drawFreezer, drawHills, drawKitchen, line, shape } from "./burger-art.js";
import { faceFor } from "./burger-faces.js";

const TURN = Math.PI * 2;
const ICE = ["#3f7fa6", "#dff4fc"];
const BAMBOO = ["#46561a", "#b4c558"];

// What the movies from the third episodes on share
export function movieHelpers({ FLOOR, clamp, ease, drawBigFork }) {
  const thing = (ctx, kind, x, y, w, h, a = 0) => drawBody(ctx, { kind, x, y, hw: w / 2, hh: h / 2, a, health: 1, maxHealth: 1 });
  const rough = (ctx, kind, x, y, r, time, mood, turn = 0) => drawBody(ctx, { kind, x, y, r, a: turn, layers: 1, cloves: 1, boss: r > 40, health: 1, maxHealth: 1 }, { clock: time, face: faceFor(mood, kind) });
  const streaks = (ctx, time, color, pace = 1700) => {
    for (let index = 0; index < 16; index += 1) {
      const x = 1100 - ((time * pace + index * 211) % 1400);
      line(ctx, color, 3 + (index % 3) * 2, () => {
        ctx.moveTo(x, 30 + index * 28);
        ctx.lineTo(x + 150, 30 + index * 28);
      });
    }
  };
  // The band around a burger that is pulled back, with the burger in it
  function sling(ctx, time, type, colors, from, lift) {
    const pull = ease((time - 2.3) / 1.8);
    const [x, bend] = [470, pull * 44];
    drawBigFork(ctx, x, lift, bend, colors);
    const seat = { x: x - pull * 230, y: FLOOR - 226 + pull * 76 };
    const jump = clamp((time - 1.3) / 0.8);
    const shake = pull > 0.95 ? Math.sin(time * 70) * 3 : 0;
    if (time > 0.9) line(ctx, "#c23a2c", 13, () => {
      ctx.moveTo(x + 52 - bend, FLOOR - 230);
      ctx.lineTo(seat.x + shake, seat.y + 6);
      ctx.lineTo(x - 52 - bend, FLOOR - 230);
    });
    drawBurger(ctx, type, from + (seat.x - from) * jump + shake, FLOOR - 46 + (seat.y - FLOOR + 46) * jump - Math.sin(jump * Math.PI) * 130, 46, jump * -6.28, { clock: time, face: faceFor(pull > 0.5 ? "strain" : "ready", type) });
  }

  return { thing, rough, streaks, sling };
}

export function hardMovies({ FLOOR, clamp, ease, hop, burger, puffs, tear, thing, rough, streaks, sling }) {
  // ---------- The deep freeze ----------

  // The door of the cold store in the kitchen. `open` from 0 to 1 shows the cold behind it.
  function door(ctx, x, open, time) {
    shape(ctx, "#12315c", () => ctx.roundRect(x - 96, FLOOR - 300, 192, 300, [12, 12, 0, 0]), "#2f6f96", 5);
    const light = ctx.createLinearGradient(0, FLOOR - 300, 0, FLOOR);
    light.addColorStop(0, "#5fb4e0");
    light.addColorStop(1, "#e6f8ff");
    shape(ctx, light, () => ctx.rect(x - 84, FLOOR - 288, 168, 288), null);
    if (open > 0.05) puffs(ctx, x, FLOOR - 24, [-1, -0.12], time, { count: 12, size: 24 * open, far: 260, pace: 0.7, color: "rgb(236 250 255 / 0.85)", edge: null });
    const wide = 184 * (1 - open * 0.86);
    shape(ctx, "#dcecf3", () => ctx.roundRect(x + 92 - wide, FLOOR - 296, wide, 296, 8), "#2f6f96", 4);
    if (open < 0.5) {
      const window = 34 * (1 - open);
      shape(ctx, "#8fd0ec", () => ctx.ellipse(x + 92 - wide / 2, FLOOR - 212, window, 34, 0, 0, TURN), "#2f6f96", 5);
      shape(ctx, "#6fa9c4", () => ctx.roundRect(x + 102 - wide, FLOOR - 150, 15, 58, 7), "#2f6f96", 3);
    }
  }
  const sweat = (ctx, x, y, time) => shape(ctx, "#8fdcff", () => ctx.ellipse(x, y + ((time * 34) % 26), 4, 6.5, 0, 0, TURN), "#2f7fb5", 1.2);
  const CREW = [["chicken", 96, 36], ["classic", 186, 46], ["fish", 286, 38], ["cheese", 380, 42]];

  const FREEZER = [
    // The hottest day of the year. Quick, into the cold with it!
    (ctx, time) => {
      const go = ease((time - 1.1) / 1.7);
      const shut = clamp((time - 3.7) / 0.35) ** 2;
      door(ctx, 800, 1 - shut, time);
      CREW.forEach(([type, x, r], index) => {
        burger(ctx, type, x, r, shut > 0.9 ? hop(time + index * 0.2, 26, 8) : 0, 0.92 + Math.sin(time * 5 + index) * 0.04, 0, shut > 0.9 ? "cheer" : "worried");
        if (shut < 0.9) sweat(ctx, x + r * 0.7, FLOOR - r * 1.6, time + index * 0.3);
      });
      const back = ease((time - 3) / 0.7);
      const x = 500 + go * 250 - back * 190;
      if (go < 1 || back < 0.2) drawBottle(ctx, 500 + go * 296, FLOOR - 58 - Math.sin(go * Math.PI) * 22, 46, time);
      burger(ctx, "big", x - 76, 54, hop(time, go > 0 && go < 1 ? 14 : 0, 11), 1, go * 0.08 * (1 - back), go > 0 && back < 1 ? "strain" : "cheer");
      // The sun burns through the window.
      for (let wave = 0; wave < 5; wave += 1) line(ctx, "rgb(255 214 110 / 0.7)", 5, () => {
        for (let step = 0; step <= 12; step += 1) ctx.lineTo(150 + wave * 90 + Math.sin(step * 0.9 + time * 5 + wave) * 7, 250 + step * 11);
      });
    },
    // It is warm, that sauce. And who is that in the ice?
    (ctx, time) => {
      const melt = ease((time - 0.9) / 2.6);
      const free = time > 3.5;
      const glow = ctx.createRadialGradient(330, FLOOR - 70, 10, 330, FLOOR - 70, 330);
      glow.addColorStop(0, `rgb(255 214 90 / ${0.5 + Math.sin(time * 4) * 0.12})`);
      glow.addColorStop(1, "rgb(255 190 60 / 0)");
      shape(ctx, glow, () => ctx.arc(330, FLOOR - 70, 330, 0, TURN), null);
      drawBottle(ctx, 330, FLOOR - 60, 50, time);
      const up = free ? hop(time - 3.5, 40, 8) : 0;
      rough(ctx, "eggplant", 610, FLOOR - 92 - up, 80, time, free ? "grin" : time > 2.7 ? "smug" : time > 1.9 ? "startled" : "asleep", free ? Math.sin(time * 9) * 0.06 : 0);
      if (!free) {
        ctx.globalAlpha = 0.9 - melt * 0.5;
        thing(ctx, "ice", 610, FLOOR - 105 * (1 - melt * 0.24), 236 - melt * 40, 210 * (1 - melt * 0.24));
        ctx.globalAlpha = 1;
        for (let drop = 0; drop < 9; drop += 1) if (melt > 0.05) shape(ctx, "#bfeaff", () => ctx.ellipse(510 + drop * 25, FLOOR - 150 + ((time * 190 + drop * 47) % 150), 4, 8, 0, 0, TURN), "#3f7fa6", 1.2);
      } else for (let bit = 0; bit < 16; bit += 1) {
        const out = (time - 3.5) * (0.8 + (bit % 4) * 0.25);
        ctx.save();
        ctx.translate(610 + Math.cos(bit * 2.1) * out * 330, FLOOR - 110 - Math.abs(Math.sin(bit * 1.3)) * out * 460 + out * out * 520);
        ctx.rotate(bit + time * 5);
        shape(ctx, "rgb(214 242 252 / 0.95)", () => ctx.rect(-12, -9, 24 - (bit % 3) * 5, 18), "#3f7fa6", 2);
        ctx.restore();
      }
      shape(ctx, "rgb(170 224 246 / 0.8)", () => ctx.ellipse(610, FLOOR + 6, 60 + melt * 110, 5 + melt * 7, 0, 0, TURN), null);
      for (const [kind, x, r] of [["onion", 800, 32], ["garlic", 872, 34]]) rough(ctx, kind, x, FLOOR - r - (free ? hop(time + x, 26, 10) : 0), r, time, free ? "smug" : "asleep");
    },
    // A little taste? Behind the door there is only wind. And a laugh.
    (ctx, time) => {
      const open = ease((time - 0.7) / 0.6);
      door(ctx, 800, open, time);
      const angry = time > 3;
      const seen = time > 1.4;
      [...CREW, ["big", 520, 54]].forEach(([type, x, r], index) => {
        const mood = angry ? "fierce" : seen ? "startled" : "ready";
        const cold = seen && !angry ? Math.sin(time * 60 + index) * 3 : 0;
        burger(ctx, type, x + cold, r, angry ? hop(time + index * 0.1, 22, 11) : seen && time < 1.9 ? Math.sin((time - 1.4) * TURN) * 40 : 0, 1, 0, mood);
        if (seen && !angry) tear(ctx, x + r * 0.5, FLOOR - r * 1.1, time + index * 0.3);
      });
      if (seen) for (const [x, y, late] of [[780, 170, 0], [826, 216, 0.4], [768, 262, 0.8]]) {
        const big = 0.6 + Math.sin((time - late) * 6) * 0.4;
        for (const side of [-1, 1]) shape(ctx, "#ffd34a", () => ctx.ellipse(x + side * 11, y, 7, 5 * Math.max(0.1, big), side * 0.4, 0, TURN), "#12315c", 2);
      }
    },
    // A fork of ice, and the one who sticks to everything
    (ctx, time) => {
      const planted = clamp(time / 0.5) ** 2;
      sling(ctx, time, "cheese", ICE, 760, (1 - planted) * -460);
      if (time > 0.5 && time < 1.1) puffs(ctx, 470, FLOOR, [0, -1], time, { count: 10, size: 14, far: 70, pace: 2 });
      for (const [type, x, r] of [["chicken", 96, 34], ["classic", 690, 42], ["big", 850, 54], ["fish", 180, 36]]) burger(ctx, type, x, r, hop(time + x, 20, 7), 1, 0, "cheer");
    },
    // Between the shelves, down the coldest aisle there is
    (ctx, time) => {
      streaks(ctx, time, "rgb(255 255 255 / 0.85)");
      const near = ease((time - 1.3) / 2.1);
      const x = 1180 - near * 440;
      for (const [at, bottom, w, h] of [[-66, 0, 44, 130], [66, 0, 44, 130], [0, 130, 190, 26], [0, 156, 90, 70]]) thing(ctx, "ice", x + at, FLOOR - bottom - h / 2, w, h);
      const fear = Math.sin(time * 40) * 3 * near;
      rough(ctx, "eggplant", x + fear, FLOOR - 226 - 46, 46, time, near > 0.2 ? "startled" : "smug");
      rough(ctx, "garlic", x + 150 - fear, FLOOR - 30, 30, time, near > 0.2 ? "scared" : "calm");
      rough(ctx, "onion", x - 140 + fear, FLOOR - 28, 28, time, near > 0.2 ? "scared" : "calm");
      drawBottle(ctx, x + 72, FLOOR - 196, 36, time);
      drawBurger(ctx, "cheese", 240 + near * 210, 280 - Math.sin(clamp(time / 3.4) * Math.PI) * 100, 62 - near * 8, 0.16 + Math.sin(time * 14) * 0.08, { clock: time, face: faceFor("fierce", "cheese") });
    },
    // It rains ice, and when that is over they look each other in the eye.
    (ctx, time) => {
      const met = time > 0.8;
      const step = ease((time - 0.6) / 0.8);
      for (const [x, w, h, a] of [[620, 120, 70, 0.1], [740, 150, 90, -0.06], [860, 120, 60, 0.14]]) thing(ctx, "ice", x, FLOOR - h / 2 + 4, w, h, a);
      rough(ctx, "eggplant", 750, FLOOR - 162 + (met ? 0 : -40), 82, time, met ? "grin" : "hurt", met ? 0.03 : 0.2);
      rough(ctx, "onion", 610, FLOOR - 100, 28, time, "grin");
      rough(ctx, "garlic", 880, FLOOR - 92, 30, time, "grin");
      drawBottle(ctx, 910, FLOOR - 186 + Math.sin(time * 5) * 5, 44, time);
      [["fish", 60, 36], ["chicken", 134, 36], ["classic", 218, 46], ["big", 322, 54]].forEach(([type, x, r], index) => burger(ctx, type, x, r, hop(time + index * 0.15, 12, 9), 1, 0, "fierce"));
      burger(ctx, "cheese", 250 + step * 190, 58, Math.sin(step * Math.PI) * 120, 1, step * TURN, step > 0.9 ? "fierce" : "thrilled");
      if (time < 1.6) for (let bit = 0; bit < 34; bit += 1) {
        const fall = time * 620 * (0.7 + (bit % 5) * 0.12) - 160 + (bit % 7) * 60;
        if (fall < FLOOR) shape(ctx, bit % 2 ? "#e6f8ff" : "#a9dcf2", () => {
          const x = (bit * 97) % 960;
          ctx.moveTo(x, fall - 14);
          ctx.lineTo(x + 11, fall + 6);
          ctx.lineTo(x - 9, fall + 10);
          ctx.closePath();
        }, "#3f7fa6", 1.6);
      }
      if (time < 0.5) shape(ctx, `rgb(255 255 255 / ${0.95 * (1 - time * 2)})`, () => ctx.rect(-600, -600, 2200, 1700), null);
    },
  ];

  // ---------- Above the clouds ----------

  // The gong in its frame of teak, or without it. `ring`: seconds since it was struck
  function gong(ctx, x, y, r, ring = 9, turn = 0, frame = true) {
    if (frame) {
      for (const side of [-1, 1]) thing(ctx, "teak", x + side * r * 1.45, FLOOR - (FLOOR - y + r * 1.5) / 2, 16, FLOOR - y + r * 1.5);
      thing(ctx, "teak", x, y - r * 1.5, r * 3.5, 16);
      line(ctx, "#f3e2bd", 4, () => {
        for (const side of [-1, 1]) {
          ctx.moveTo(x + side * r * 0.6, y - r * 1.45);
          ctx.lineTo(x + side * r * 0.6, y - r * 0.7);
        }
      });
    }
    const shiver = Math.sin(ring * 60) * 5 * Math.exp(-ring * 2.2);
    drawBody(ctx, { kind: "gong", x: x + shiver, y, r, a: turn });
    for (let wave = 0; wave < 4; wave += 1) {
      const since = ring - wave * 0.22;
      if (since > 0 && since < 1.3) line(ctx, `rgb(255 226 130 / ${0.9 * (1 - since / 1.3)})`, 6 * (1 - since / 1.3) + 1, () => ctx.arc(x, y, r + since * 260, 0, TURN));
    }
  }
  const sprout = (ctx, x, time) => line(ctx, "#8fcf52", 4, () => {
    for (const lean of [-9, 0, 9]) {
      ctx.moveTo(x, FLOOR + 2);
      ctx.quadraticCurveTo(x + lean * 0.4, FLOOR - 14, x + lean + Math.sin(time * 2 + x) * 3, FLOOR - 24);
    }
  });
  const FIELD = [["jee", 96, 34], ["laap", 206, 44], ["niao", 330, 54], ["saioua", 462, 40]];

  const HILLS = [
    // Row by row the young rice goes into the ground, and then the gong calls: dinner!
    (ctx, time) => {
      const struck = time - 3.1;
      for (let x = 60; x < 560; x += 46) if (time * 170 > x - 60) sprout(ctx, x, time);
      gong(ctx, 760, FLOOR - 150, 62, Math.max(0, struck) || 9);
      FIELD.forEach(([type, x, r], index) => burger(ctx, type, x, r, struck > 0 ? hop(time + index * 0.2, 34, 8) : Math.max(0, Math.sin(time * 4 + index * 1.2)) * 12, struck > 0 ? 1 : 0.94 + Math.sin(time * 4 + index * 1.2) * 0.06, struck > 0 ? 0 : Math.sin(time * 4 + index * 1.2) * 0.12, "cheer"));
      const swing = struck < 0 ? ease((time - 2.3) / 0.8) : 1 - ease(struck / 0.5);
      burger(ctx, "mok", 640 + swing * 34, 38, 70 * swing, 1, swing * 0.5, "cheer");
    },
    // At dusk two come down from the mountain, and up it goes with them, rolling.
    (ctx, time) => {
      const come = ease(time / 1.6);
      const go = clamp((time - 2.7) / 1.9) ** 1.5;
      for (let x = 60; x < 560; x += 46) sprout(ctx, x, time);
      [...FIELD, ["mok", 566, 38]].forEach(([type, x, r], index) => burger(ctx, type, x, r, 0, 0.88 + Math.sin(time * 2 + index) * 0.04, 0.07, "asleep"));
      const loose = clamp((time - 1.9) / 0.6);
      const [gx, gy] = [760 + go * 420, FLOOR - 150 + loose * 88 - go * 130];
      gong(ctx, 760, FLOOR - 150, loose > 0 ? 0.01 : 62);
      if (loose > 0) gong(ctx, gx, gy, 62, 9, go * 9, false);
      const steps = come < 1 || go > 0 ? hop(time, 14, 9) : 0;
      rough(ctx, "jackfruit", 1130 - come * 250 + go * 380, FLOOR - 66 - steps - go * 120, 64, time, go > 0 ? "smug" : loose > 0 ? "grin" : "calm", go * 0.2);
      rough(ctx, "papaya", 1040 - come * 392 + go * 440, FLOOR - 48 - hop(time + 0.2, come < 1 || go > 0 ? 14 : 0, 9) - go * 120, 48, time, go > 0 ? "smug" : loose > 0 ? "grin" : "calm", go * 0.2);
    },
    // Dinner time, and not a sound. Then, from far above: bong.
    (ctx, time) => {
      const awake = time > 0.8;
      const heard = time > 2.4;
      for (let x = 60; x < 560; x += 46) sprout(ctx, x, time);
      for (const side of [-1, 1]) thing(ctx, "teak", 760 + side * 90, FLOOR - 121, 16, 242);
      thing(ctx, "teak", 760, FLOOR - 243, 216, 16);
      for (const side of [-1, 1]) line(ctx, "#f3e2bd", 4, () => {
        ctx.moveTo(760 + side * 36, FLOOR - 238);
        ctx.quadraticCurveTo(760 + side * 40 + Math.sin(time * 2) * 8, FLOOR - 210, 760 + side * 30 + Math.sin(time * 2) * 14, FLOOR - 186);
      });
      if (heard) for (let wave = 0; wave < 5; wave += 1) {
        const since = ((time - 2.4) * 0.8 + wave * 0.3) % 1.5;
        line(ctx, `rgb(255 226 130 / ${0.9 * (1 - since / 1.5)})`, 7 * (1 - since / 1.5) + 1, () => ctx.arc(610, 96, 20 + since * 230, 0.2, Math.PI - 0.2));
      }
      [...FIELD, ["mok", 566, 38]].forEach(([type, x, r], index) => {
        burger(ctx, type, x, r, heard ? hop(time + index * 0.1, 22, 11) : awake && time < 1.3 ? Math.sin((time - 0.8) * TURN) * 40 : 0, 1, heard ? -0.16 : 0, heard ? "fierce" : awake ? "worried" : "ready");
        if (awake && !heard) tear(ctx, x + r * 0.45, FLOOR - r * 1.1, time + index * 0.3);
      });
    },
    // Two shoots of bamboo, one band, and a sausage with a spring in it
    (ctx, time) => {
      sling(ctx, time, "saioua", BAMBOO, 760, (1 - ease(time / 0.9)) * 320);
      for (const [type, x, r] of [["jee", 90, 34], ["mok", 180, 36], ["laap", 690, 44], ["niao", 846, 54]]) burger(ctx, type, x, r, hop(time + x, 20, 7), 1, 0, "cheer");
    },
    // Through the clouds and out above them
    (ctx, time) => {
      const near = ease((time - 1.4) / 2.2);
      streaks(ctx, time, "rgb(255 255 255 / 0.8)", 1500);
      const x = 1240 - near * 500;
      for (const [at, w, h] of [[-90, 120, 70], [10, 120, 140], [110, 120, 210]]) thing(ctx, "stone", x + at, FLOOR - h / 2, w, h);
      const fear = near > 0.2;
      const shiver = fear ? Math.sin(time * 40) * 3 * near : 0;
      gong(ctx, x + 110, FLOOR - 262, 50, 9, 0, false);
      rough(ctx, "jackfruit", x + 10 + shiver, FLOOR - 194, 54, time, fear ? "startled" : "smug");
      rough(ctx, "papaya", x - 90 - shiver, FLOOR - 112, 42, time, fear ? "scared" : "smug");
      for (let bank = 0; bank < 7; bank += 1) {
        const at = 1200 - ((time * (520 + bank * 60) + bank * 240) % 1600);
        const y = 90 + bank * 62;
        shape(ctx, "rgb(255 255 252 / 0.85)", () => {
          for (const [dx, r] of [[-54, 22], [-18, 34], [26, 28], [60, 18]]) {
            ctx.moveTo(at + dx + r, y);
            ctx.arc(at + dx, y, r, 0, TURN);
          }
        }, null);
      }
      drawBurger(ctx, "saioua", 240 + near * 200, 290 - Math.sin(clamp(time / 3.8) * Math.PI) * 130, 58 - near * 6, 0.16 + Math.sin(time * 13) * 0.08, { clock: time, face: faceFor(near > 0.4 ? "fierce" : "thrilled", "saioua") });
    },
    // Bong. That was heard down to the river.
    (ctx, time) => {
      const back = ease((time - 0.25) / 0.9);
      for (const [x, w, h] of [[640, 150, 50], [790, 170, 104], [900, 110, 160]]) thing(ctx, "stone", x, FLOOR - h / 2, w, h);
      gong(ctx, 700, FLOOR - 190, 78, time);
      rough(ctx, "jackfruit", 836, FLOOR - 170 - (time < 0.7 ? Math.sin((time / 0.7) * Math.PI) * 60 : 0), 66, time, time < 1 ? "startled" : "grin");
      rough(ctx, "papaya", 924, FLOOR - 208, 46, time, time < 1 ? "startled" : "grin");
      [["mok", 70, 36], ["jee", 150, 34], ["laap", 240, 46], ["niao", 350, 54]].forEach(([type, x, r], index) => burger(ctx, type, x, r, hop(time + index * 0.15, 12, 9), 1, 0, "fierce"));
      drawBurger(ctx, "saioua", 640 - back * 170, FLOOR - 190 + back * 142 - Math.sin(back * Math.PI) * 120, 46, back * -TURN, { clock: time, face: faceFor(back < 1 ? "dizzy" : "fierce", "saioua") });
    },
  ];

  return [
    { acts: FREEZER, melts: ["frost", "sauce"], places: [[drawKitchen, "day"], [drawFreezer, "dusk"], [drawKitchen, "day"], [drawFreezer, "day"], [drawFreezer, "day"], [drawFreezer, "dusk"]] },
    { acts: HILLS, melts: ["river", "jaew"], places: [[drawHills, "day"], [drawHills, "dusk"], [drawHills, "day"], [drawHills, "day"], [drawHills, "day", (time) => time * 170], [drawHills, "dusk"]] },
  ];
}
