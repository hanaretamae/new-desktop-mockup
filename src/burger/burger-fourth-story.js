// The movies of the fourth episodes, without a word like the others. A captain fires popcorn over the picnic, and while
// everybody looks up the golden sauce rolls away in a barrel; and by the blue lagoon the pot of noodle soup goes up
// under a balloon, to a king whom nobody can bear to be near. burger-story.js plays them and hands over its helpers.
import { drawBody, drawBottle, drawBurger, drawGalley, drawLagoon, drawNoodle, drawPlace, drawPot, line, shape } from "./burger-art.js";
import { faceFor } from "./burger-faces.js";

const TURN = Math.PI * 2;
const TRIDENT = ["#6e4312", "#ffcf5e"];
const BAMBOO = ["#46561a", "#b4c558"];

export function fourthMovies({ FLOOR, clamp, ease, hop, burger, tear, plate, sling, streaks, thing, rough }) {
  const round = (ctx, kind, x, y, r, a = 0, more = {}, look = {}) => drawBody(ctx, { kind, x, y, r, a, health: 1, maxHealth: 1, ...more }, look);
  // Popcorn that comes down from a salvo: each grain up in a curve of its own
  const popcorn = (ctx, x, y, time, count, wide = 420, high = 380) => {
    for (let grain = 0; grain < count; grain += 1) {
      const way = time - (grain % 6) * 0.12;
      if (way <= 0) continue;
      const at = x + (((grain * 0.618) % 1) - 0.5) * 2 * wide * Math.min(1, way * 0.9);
      const up = Math.sin(Math.min(Math.PI, way * 2)) * high * (0.6 + ((grain * 0.37) % 1) * 0.5);
      round(ctx, "popcorn", at, Math.min(FLOOR - 9, y - up + Math.max(0, way * 2 - Math.PI) * 300), 11 + (grain % 3) * 2, way * 5 + grain);
    }
  };

  // ---------- The stormy galley ----------

  const CREW = [["chicken", 96, 36], ["cheese", 190, 40], ["classic", 290, 46], ["big", 660, 54]];

  const GALLEY = [
    // Bang! Popcorn for everyone. And nobody looks at the barrel.
    (ctx, time) => {
      const fired = time - 1.1;
      const taken = ease((time - 2.1) / 0.5);
      const go = clamp((time - 2.9) / 1.9) ** 1.5;
      plate(ctx);
      CREW.forEach(([type, x, r], index) => burger(ctx, type, x, r, fired > 0.2 ? hop(time + index * 0.25, 30, 7) : hop(time + index * 0.3, 14, 4), 1, fired > 0.2 ? -0.16 : 0, fired > 0.2 ? "thrilled" : "cheer"));
      if (taken < 1) drawBottle(ctx, 480 + taken * 72, FLOOR - 58 - Math.sin(taken * Math.PI) * 90, 48 - taken * 14, time);
      round(ctx, "barrel", 556 + go * 560, FLOOR - 40, 40, go * 14);
      rough(ctx, "onion", 640 + go * 600, FLOOR - 30 - (go > 0 ? hop(time, 16, 12) : 0), 30, time, go > 0 ? "smug" : "calm", go * 0.2);
      rough(ctx, "corn", 850, FLOOR - 74 - (fired > 0 ? Math.max(0, Math.sin(fired * 5)) * 14 * Math.exp(-fired) : 0), 74, time, fired > 0 ? "grin" : "calm", fired > 0 && fired < 0.4 ? -0.1 : 0);
      if (fired > 0) popcorn(ctx, 560, FLOOR - 150, fired, 46);
    },
    // Below deck the lid comes off. The ship rolls, and so does everything else.
    (ctx, time) => {
      const roll = Math.sin(time * 1.9);
      const come = ease(time / 1.3);
      const open = time > 1.8;
      const slide = roll * 26;
      thing(ctx, "crate", 130 + slide * 0.4, FLOOR - 50, 100, 100);
      thing(ctx, "crate", 126 + slide * 0.5, FLOOR - 134, 72, 68);
      thing(ctx, "crate", 880 + slide * 0.4, FLOOR - 60, 120, 120);
      round(ctx, "bell", 480, 120, 34, roll * 0.3, { rung: time > 2.6 ? 2.6 : -9 }, { clock: time });
      round(ctx, "barrel", 1080 - come * 520 + slide, FLOOR - 46, 46, -come * 11 + roll * 0.4);
      const lift = ease((time - 1.8) / 0.7);
      if (open) drawBottle(ctx, 560 + slide, FLOOR - 92 - lift * 96, 44, time);
      rough(ctx, "corn", 350 + slide, FLOOR - 82 - (time > 2.6 ? hop(time, 18, 8) : 0), 82, time, time > 2.6 ? "smug" : open ? "startled" : "grin", roll * 0.07);
      rough(ctx, "onion", 690 + slide * 1.4, FLOOR - 32 - (time > 2.6 ? hop(time + 0.2, 26, 10) : 0), 32, time, "smug", roll * 0.1);
      rough(ctx, "chili", 770 + slide * 1.4, FLOOR - 34 - (time > 2.6 ? hop(time + 0.5, 26, 10) : 0), 34, time, time > 2.6 ? "smug" : "calm", roll * 0.1);
    },
    // An empty plate, a track of popcorn, and a bucket with somebody in it who knows that ship
    (ctx, time) => {
      plate(ctx);
      const sad = time < 1.7;
      const out = ease((time - 1.7) / 0.6);
      for (let grain = 0; grain < 17; grain += 1) round(ctx, "popcorn", 520 + grain * 29, FLOOR - 8 - (grain % 3) * 2, 9 + (grain % 2) * 3, grain);
      CREW.forEach(([type, x, r], index) => {
        const far = type === "big" ? 390 : x;
        burger(ctx, type, far, r, sad ? 0 : time < 2.4 ? Math.sin(clamp((time - 1.8) / 0.6) * Math.PI) * 46 : hop(time + index * 0.1, 22, 11), 1, 0, sad ? "sad" : time < 2.8 ? "startled" : "fierce");
        if (sad) tear(ctx, far + r * 0.5, FLOOR - r * 1.1, time + index * 0.3);
      });
      const rock = sad ? Math.sin(time * 24) * 0.05 * clamp(time - 0.8) : 0;
      if (out > 0) burger(ctx, "shrimp", 720, 48, 70 + Math.sin(out * Math.PI) * 120 + (out >= 1 ? hop(time, 12, 9) : 0), 1, 0, time > 2.9 ? "fierce" : "cheer");
      ctx.save();
      ctx.translate(720, FLOOR);
      ctx.rotate(rock);
      thing(ctx, "crate", 0, -44, 128, 88);
      ctx.restore();
      // Water runs out between the slats.
      shape(ctx, "rgb(120 200 224 / 0.75)", () => ctx.ellipse(720, FLOOR + 6, 60 + out * 60, 8, 0, 0, TURN), null);
    },
    // A trident out of the sea, a band, and a sailor's salute
    (ctx, time) => {
      const planted = clamp(time / 0.5) ** 2;
      sling(ctx, time, "shrimp", TRIDENT, 760, (1 - planted) * -460);
      for (const [type, x, r] of [["chicken", 96, 34], ["classic", 690, 42], ["big", 850, 54], ["cheese", 184, 38]]) burger(ctx, type, x, r, hop(time + x, 20, 7), 1, 0, "cheer");
    },
    // Through the hold, past everything that is not lashed down
    (ctx, time) => {
      const near = ease((time - 1.4) / 2.2);
      streaks(ctx, time, "rgb(200 236 244 / 0.8)");
      const x = 1200 - near * 470;
      for (let index = 0; index < 5; index += 1) round(ctx, "barrel", 1150 - ((time * 620 + index * 330) % 1500), FLOOR - 26, 26 + (index % 2) * 8, -time * 14 + index);
      for (const [at, bottom, w, h] of [[-76, 0, 74, 78], [2, 0, 74, 78], [80, 0, 74, 78], [-38, 78, 74, 70], [44, 78, 74, 70]]) thing(ctx, "crate", x + at, FLOOR - bottom - h / 2, w, h);
      const fear = Math.sin(time * 40) * 3 * near;
      rough(ctx, "corn", x + fear, FLOOR - 148 - 54, 54, time, near > 0.2 ? "startled" : "smug");
      drawBottle(ctx, x + 84, FLOOR - 188, 36, time);
      rough(ctx, "chili", x + 160 - fear, FLOOR - 28, 28, time, near > 0.2 ? "scared" : "calm");
      drawBurger(ctx, "shrimp", 236 + near * 210, 290 - Math.sin(clamp(time / 3.6) * Math.PI) * 120, 60 - near * 6, 0.16 + Math.sin(time * 14) * 0.08, { clock: time, face: faceFor(near > 0.4 ? "fierce" : "thrilled", "shrimp") });
    },
    // The whole ship lies on its side. Then it rights itself, and they look each other in the eye.
    (ctx, time) => {
      const heel = Math.sin(clamp(time / 1.5) * Math.PI) * (1 - clamp(time / 3)) * 0.2;
      const step = ease((time - 0.7) / 0.8);
      ctx.save();
      ctx.translate(480, FLOOR);
      ctx.rotate(heel);
      ctx.translate(-480, -FLOOR);
      const slip = heel * 260;
      for (const [x, y, w, h, a] of [[620, 40, 84, 80, 0.06], [866, 48, 96, 96, -0.05], [880, 128, 64, 62, 0.2]]) thing(ctx, "crate", x + slip * 0.5, FLOOR - y, w, h, a);
      round(ctx, "barrel", 560 + slip * 1.6, FLOOR - 26, 26, slip * 0.06);
      rough(ctx, "corn", 742 + slip * 0.3, FLOOR - 88, 88, time, time < 1.2 ? "hurt" : "grin", time < 1.2 ? 0.16 : 0.02);
      drawBottle(ctx, 872 + slip * 0.5, FLOOR - 208 + Math.sin(time * 5) * 5, 40, time);
      if (time < 1.8) popcorn(ctx, 742, FLOOR - 180, time, 26, 260, 240);
      [["chicken", 66, 36], ["cheese", 146, 38], ["classic", 240, 46], ["big", 346, 54]].forEach(([type, x, r], index) => burger(ctx, type, x + slip * 0.4, r, hop(time + index * 0.15, 12, 9), 1, 0, "fierce"));
      burger(ctx, "shrimp", 280 + step * 180, 56, Math.sin(step * Math.PI) * 120, 1, step * TURN, step > 0.9 ? "fierce" : "thrilled");
      ctx.restore();
      // The sea that has come in with them
      const run = time * 1400 - 300;
      if (time < 1.3) shape(ctx, "rgb(130 208 226 / 0.7)", () => {
        ctx.moveTo(run - 900, FLOOR + 10);
        for (let at = -900; at <= 0; at += 30) ctx.lineTo(run + at, FLOOR - 34 - Math.sin(at / 60 + time * 20) * 9 + (at / 900) ** 2 * 30);
        ctx.quadraticCurveTo(run + 50, FLOOR - 46, run + 40, FLOOR + 10);
        ctx.closePath();
      }, "#2f7f9c", 3);
      if (time < 0.45) shape(ctx, `rgb(255 255 255 / ${0.95 * (1 - time / 0.45)})`, () => ctx.rect(-600, -600, 2200, 1700), null);
    },
  ];

  // ---------- The blue lagoon ----------

  const FEAST = [["jee", 90, 34], ["laap", 196, 44], ["niao", 320, 54], ["saioua", 660, 40]];
  // A balloon with the pot below it
  function carried(ctx, x, y, r, time, pot = true) {
    line(ctx, "#f6cd70", 3, () => {
      for (const side of [-1, 1]) {
        ctx.moveTo(x + side * r * 0.28, y + r * 1.1);
        ctx.lineTo(x + side * 26, y + r * 1.1 + 52);
      }
    });
    round(ctx, "balloon", x, y, r, Math.sin(time * 1.6) * 0.06, { id: 3 }, { clock: time });
    if (pot) drawPot(ctx, x, y + r * 1.1 + 74, 34, time);
  }
  const reek = (ctx, x, y, time, count = 7, far = 260) => {
    ctx.lineCap = "round";
    for (let curl = 0; curl < count; curl += 1) {
      const way = (time * 0.42 + curl / count) % 1;
      const [cx, cy] = [x - way * far, y - 30 + ((curl * 41) % 80) + Math.sin(way * 9 + curl) * 14];
      for (const [color, width] of [["rgb(82 94 20 / 0.7)", 6.5], ["#e8ec9a", 3.6]]) {
        ctx.globalAlpha = Math.sin(way * Math.PI);
        line(ctx, color, width, () => {
          ctx.moveTo(cx + 30, cy);
          ctx.bezierCurveTo(cx + 16, cy - 13, cx - 2, cy + 13, cx - 14, cy);
          ctx.arc(cx - 8, cy - 4, 7, Math.PI - 0.5, Math.PI * 2.2);
        });
      }
      ctx.globalAlpha = 1;
    }
  };

  const LAGOON = [
    // Noodles by the water, and the pot in the middle. A balloon comes down behind it, as if by chance.
    (ctx, time) => {
      const come = ease((time - 0.8) / 1.5);
      const go = clamp((time - 3) / 1.9) ** 1.7;
      const y = -120 + come * 270 - go * 520;
      const x = 640 - come * 160 + go * 330;
      const eats = (index) => Math.max(0, Math.sin(time * 5 + index * 1.1));
      if (go <= 0) drawPot(ctx, 480, FLOOR - 40, 40, time);
      carried(ctx, x, y, 62, time, go > 0);
      FEAST.forEach(([type, at, r], index) => {
        const seen = time > 3.5;
        burger(ctx, type, at, r, seen ? Math.sin(clamp((time - 3.5) / 0.6) * Math.PI) * 44 : eats(index) * 10, seen ? 1 : 0.95 + eats(index) * 0.07, seen ? -0.12 : 0, seen ? "startled" : "cheer");
      });
      const sly = clamp((time - 1.9) / 0.6);
      if (come > 0.5) rough(ctx, "kheua", x + 6, go > 0 ? y + 152 : FLOOR - 26 - (1 - sly) * 260, 26, time, go > 0 ? "smug" : "calm");
    },
    // On top of his rock the king lifts the lid. Those beside him would rather be elsewhere.
    (ctx, time) => {
      const come = ease(time / 1.6);
      const open = time > 2.2;
      for (const [x, w, h] of [[560, 220, 60], [700, 280, 120], [860, 180, 190]]) thing(ctx, "stone", x, FLOOR - h / 2, w, h);
      const y = -160 + come * 230;
      if (!open) carried(ctx, 560, y, 54, time);
      else {
        carried(ctx, 560 - (time - 2.2) * 40, y - (time - 2.2) * 120, 54, time, false);
        drawPot(ctx, 580, FLOOR - 94, 36, time);
      }
      rough(ctx, "durian", 722, FLOOR - 206 - (open ? hop(time, 12, 7) : 0), 88, time, open ? "smug" : "calm", Math.sin(time * 3) * 0.03);
      if (time > 1.2) reek(ctx, 660, FLOOR - 230, time, 8, 420);
      const flee = ease((time - 2.6) / 1.6);
      rough(ctx, "kheua", 440 - flee * 330, FLOOR - 28 - (flee > 0 ? hop(time, 26, 13) : 0), 28, time, flee > 0 ? "scared" : "smug", -flee * 0.2);
      rough(ctx, "phet", 350 - flee * 360, FLOOR - 24 - (flee > 0 ? hop(time + 0.3, 26, 13) : 0), 24, time, flee > 0 ? "scared" : "calm", -flee * 0.2);
      rough(ctx, "lime", 868, FLOOR - 220, 30, time, open ? "hurt" : "calm");
    },
    // Nothing in the bowls, and what is that smell? One of them rolls up a noodle and looks at the sky.
    (ctx, time) => {
      const smells = time > 1.1;
      const idea = time > 2.6;
      shape(ctx, "rgb(40 60 40 / 0.4)", () => ctx.ellipse(480, FLOOR + 2, 46, 7, 0, 0, TURN), null);
      FEAST.forEach(([type, x, r], index) => {
        burger(ctx, type, type === "saioua" ? 420 : x, r, idea ? hop(time + index * 0.1, 24, 10) : 0, smells && !idea ? 0.92 : 1, smells && !idea ? -0.1 : 0, idea ? "fierce" : smells ? "dizzy" : "sad");
        if (!smells) tear(ctx, x + r * 0.45, FLOOR - r * 1.1, time + index * 0.3);
      });
      if (smells && !idea) reek(ctx, 1040, FLOOR - 170, time, 11, 980);
      // Round and round it goes over its head.
      const spin = clamp((time - 2.4) / 0.5);
      const [px, up] = [700, idea ? hop(time, 14, 8) : 0];
      burger(ctx, "poon", px, 50, up, 1, 0, idea ? "ready" : smells ? "calm" : "sad");
      if (spin > 0) for (const [color, width] of [["#3a1d12", 7], ["#fffaf0", 4.4]]) line(ctx, color, width, () => {
        ctx.moveTo(px, FLOOR - 96 - up);
        ctx.quadraticCurveTo(px + Math.cos(time * 13) * 40, FLOOR - 170 - up, px + Math.cos(time * 13) * 92 * spin, FLOOR - 206 - up + Math.sin(time * 13) * 22);
        ctx.ellipse(px, FLOOR - 206 - up, 92 * spin, 22 * spin, 0, time * 13, time * 13 + 4.6);
      });
    },
    // Two canes, a band, and a last slurp
    (ctx, time) => {
      sling(ctx, time, "poon", BAMBOO, 760, (1 - ease(time / 0.9)) * 320);
      for (const [type, x, r] of [["jee", 90, 34], ["saioua", 180, 38], ["laap", 690, 44], ["niao", 846, 54]]) burger(ctx, type, x, r, hop(time + x, 20, 7), 1, 0, "cheer");
    },
    // From cloud to cloud on a noodle, between the balloons
    (ctx, time) => {
      streaks(ctx, time, "rgb(255 255 255 / 0.55)", 1100);
      for (let index = 0; index < 5; index += 1) round(ctx, "balloon", 1180 - ((time * (240 + index * 46) + index * 310) % 1500), 90 + ((index * 83) % 210), 34 + (index % 3) * 13, Math.sin(time * 2 + index) * 0.08, { id: index }, { clock: time });
      const near = ease((time - 2.1) / 1.6);
      const x = 1240 - near * 480;
      thing(ctx, "stone", x + 20, FLOOR - 70, 240, 140);
      const fear = Math.sin(time * 40) * 3 * near;
      rough(ctx, "durian", x + 30 + fear, FLOOR - 140 - 62, 62, time, near > 0.2 ? "startled" : "smug");
      drawPot(ctx, x - 62, FLOOR - 170, 30, time);
      // Two swings, each on a noodle of its own
      const swing = (time % 1.9) / 1.9;
      const angle = Math.cos(swing * Math.PI) * 1.05;
      const hold = { x: 380 + near * 110, y: 60 };
      const [bx, by] = [hold.x - Math.sin(angle) * 230, hold.y + Math.cos(angle) * 230];
      drawNoodle(ctx, { noodle: { from: 1, ...hold }, bodies: [{ id: 1, x: bx, y: by, r: 46, vx: Math.sin(swing * Math.PI) * 600 }] }, time);
      drawBurger(ctx, "poon", bx, by, 50, angle * 0.5, { clock: time, face: faceFor(near > 0.4 ? "fierce" : "thrilled", "poon") });
    },
    // It lets go and lands in the middle of them. Hold your noses!
    (ctx, time) => {
      const down = clamp(time / 0.6);
      const back = ease((time - 0.6) / 0.8);
      for (const [x, w, h] of [[660, 170, 50], [800, 190, 110], [916, 110, 180]]) thing(ctx, "stone", x, FLOOR - h / 2, w, h);
      rough(ctx, "durian", 806, FLOOR - 110 - 80 - (time > 0.6 && time < 1.1 ? Math.sin(((time - 0.6) / 0.5) * Math.PI) * 50 : 0), 80, time, time < 0.6 ? "startled" : time < 1.4 ? "hurt" : "grin", time > 0.6 && time < 1.2 ? 0.16 : 0);
      rough(ctx, "kheua", 920, FLOOR - 180 - 30, 30, time, time < 1.4 ? "startled" : "grin");
      rough(ctx, "lime", 650, FLOOR - 50 - 28, 28, time, time < 1.4 ? "startled" : "grin");
      drawPot(ctx, 706, FLOOR - 86, 32, time);
      if (time > 1.3) reek(ctx, 760, FLOOR - 220, time, 7, 380);
      [["jee", 66, 34], ["saioua", 146, 38], ["laap", 240, 46], ["niao", 350, 54]].forEach(([type, x, r], index) => burger(ctx, type, x, r, hop(time + index * 0.15, 12, 9), 1, 0, "fierce"));
      const [x, y] = back > 0 ? [760 - back * 290, FLOOR - 250 + back * 204 - Math.sin(back * Math.PI) * 90] : [300 + down * 460, 60 + down ** 2 * (FLOOR - 310)];
      drawBurger(ctx, "poon", x, y, 48, back > 0 ? back * -TURN : down * 0.8, { clock: time, face: faceFor(back <= 0 ? "thrilled" : back < 1 ? "dizzy" : "fierce", "poon") });
      if (time > 0.6 && time < 1) shape(ctx, `rgb(255 252 236 / ${0.8 * (1 - (time - 0.6) / 0.4)})`, () => ctx.rect(-600, -600, 2200, 1700), null);
    },
  ];

  return [
    { acts: GALLEY, melts: ["brine", "sauce"], places: [[drawPlace, "day"], [drawGalley, "night"], [drawPlace, "day"], [drawPlace, "dusk"], [drawGalley, "day", (time) => time * 240], [drawGalley, "dusk"]] },
    { acts: LAGOON, melts: ["river", "jaew"], places: [[drawLagoon, "day"], [drawLagoon, "dusk"], [drawLagoon, "day"], [drawLagoon, "day"], [drawLagoon, "day", (time) => time * 150], [drawLagoon, "dusk"]] },
  ];
}
