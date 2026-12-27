// The deep freeze of Sloppy Burger: a cold store behind the big kitchen, and what is made of ice in it.
// burger-art.js hands over the brushes.
import { WORLD } from "./burger-parts.js";

const TURN = Math.PI * 2;
const EDGE = "#2f6f96";

const LOOKS = {
  day: { wall: ["#8fd0ec", "#d9f3fb"], rib: "rgb(70 140 180 / 0.22)", shelf: "#6fa9c4", box: ["#f0826a", "#ffd769", "#8fce7a", "#b99ae0", "#f6a8c8"], pale: 0.62, floor: ["#ffffff", "#b9e0f0"], lamp: "255 255 255", mist: "255 255 255", door: ["#e9f6fb", "#b7d5e2"] },
  dusk: { wall: ["#17305e", "#4f6fae"], rib: "rgb(8 20 60 / 0.3)", shelf: "#2f4d7e", box: ["#8a4660", "#96803e", "#4a7a62", "#64509a", "#8a5a86"], pale: 0.7, floor: ["#9fc4e6", "#4a6fa6"], lamp: "255 120 110", mist: "170 205 255", door: ["#5a7ab0", "#36528a"] },
};

export function freezerArt({ shape, line, dot }) {
  function flake(ctx, x, y, r, color, turn = 0) {
    line(ctx, color, Math.max(1, r * 0.16), () => {
      for (let arm = 0; arm < 6; arm += 1) {
        const at = turn + (arm * TURN) / 6;
        const [cx, cy] = [Math.cos(at), Math.sin(at)];
        ctx.moveTo(x, y);
        ctx.lineTo(x + cx * r, y + cy * r);
        for (const side of [-0.6, 0.6]) {
          ctx.moveTo(x + cx * r * 0.55, y + cy * r * 0.55);
          ctx.lineTo(x + cx * r * 0.55 + Math.cos(at + side) * r * 0.36, y + cy * r * 0.55 + Math.sin(at + side) * r * 0.36);
        }
      }
    });
  }

  function icicles(ctx, left, right, y, step, long, turn) {
    for (let at = Math.floor(left / step); at * step < right; at += 1) {
      const deep = long * (0.35 + ((((at * 7 + turn * 3) % 5) + 5) % 5) * 0.16);
      const x = at * step;
      const paint = ctx.createLinearGradient(0, y, 0, y + deep);
      paint.addColorStop(0, "rgb(236 250 255 / 0.95)");
      paint.addColorStop(1, "rgb(150 214 240 / 0.75)");
      shape(ctx, paint, () => {
        ctx.moveTo(x, y - 2);
        ctx.quadraticCurveTo(x + step * 0.36, y + deep * 0.35, x + step * 0.46, y + deep);
        ctx.quadraticCurveTo(x + step * 0.56, y + deep * 0.35, x + step, y - 2);
        ctx.closePath();
      }, null);
      line(ctx, "rgb(255 255 255 / 0.9)", 1.4, () => {
        ctx.moveTo(x + step * 0.36, y + 3);
        ctx.lineTo(x + step * 0.45, y + deep * 0.66);
      });
    }
  }

  // What is kept on the shelves: tubs, lollies, bags of peas
  function goods(ctx, x, bottom, kind, color) {
    if (kind === 0) {
      shape(ctx, color, () => {
        ctx.moveTo(x - 17, bottom - 36);
        ctx.lineTo(x + 17, bottom - 36);
        ctx.lineTo(x + 14, bottom);
        ctx.lineTo(x - 14, bottom);
        ctx.closePath();
      }, null);
      shape(ctx, "rgb(255 255 255 / 0.85)", () => ctx.roundRect(x - 19, bottom - 42, 38, 9, 4), null);
    } else if (kind === 1) for (const at of [-10, 8]) {
      line(ctx, "rgb(220 180 120 / 0.95)", 4, () => {
        ctx.moveTo(x + at, bottom);
        ctx.lineTo(x + at, bottom - 14);
      });
      shape(ctx, color, () => ctx.roundRect(x + at - 7, bottom - 42, 14, 30, [7, 7, 2, 2]), null);
    } else {
      shape(ctx, color, () => {
        ctx.moveTo(x - 15, bottom - 34);
        ctx.quadraticCurveTo(x, bottom - 28, x + 15, bottom - 34);
        ctx.quadraticCurveTo(x + 21, bottom - 12, x + 16, bottom);
        ctx.lineTo(x - 16, bottom);
        ctx.quadraticCurveTo(x - 21, bottom - 12, x - 15, bottom - 34);
      }, null);
      for (const [dx, dy] of [[-6, 10], [2, 14], [8, 8], [-1, 6]]) dot(ctx, "rgb(255 255 255 / 0.6)", x + dx, bottom - dy, 3.4);
    }
  }

  function drawFreezer(ctx, left, top, right, bottom, wanted = "day", turn = 0) {
    const look = LOOKS[wanted === "day" ? "day" : "dusk"];
    const wall = ctx.createLinearGradient(0, Math.min(0, top), 0, WORLD.ground);
    look.wall.forEach((color, at) => wall.addColorStop(at, color));
    ctx.fillStyle = wall;
    ctx.fillRect(left, top, right - left, bottom - top);
    // Panels of the wall
    line(ctx, look.rib, 3, () => {
      for (let x = Math.floor(left / 34) * 34; x < right; x += 34) {
        ctx.moveTo(x, top);
        ctx.lineTo(x, WORLD.ground);
      }
    });
    for (let part = Math.floor(left / 1040) - 1; part <= Math.floor(right / 1040); part += 1) {
      const at = part * 1040 + ((turn * 157) % 520);
      // The door, with frost on its round window
      shape(ctx, look.door[1], () => ctx.roundRect(at + 92, 132, 176, WORLD.ground - 132, [14, 14, 0, 0]), EDGE, 3);
      shape(ctx, look.door[0], () => ctx.roundRect(at + 104, 144, 152, WORLD.ground - 144, [9, 9, 0, 0]), null);
      dot(ctx, look.wall[0], at + 180, 214, 35, 35, 0, EDGE, 5);
      flake(ctx, at + 180, 214, 26, "rgb(255 255 255 / 0.9)", 0.3);
      shape(ctx, look.shelf, () => ctx.roundRect(at + 224, 300, 17, 62, 8), EDGE, 2.4);
      const lamp = ctx.createRadialGradient(at + 180, 104, 2, at + 180, 104, 70);
      lamp.addColorStop(0, `rgb(${look.lamp} / 0.95)`);
      lamp.addColorStop(1, `rgb(${look.lamp} / 0)`);
      dot(ctx, lamp, at + 180, 104, 70);
      // Shelves, pale enough to stay behind
      ctx.globalAlpha = look.pale;
      [150, 244, 338].forEach((y, row) => {
        shape(ctx, look.shelf, () => ctx.roundRect(at + 370, y, 560, 11, 4), null);
        for (let item = 0; item < 11; item += 1) if ((item * 3 + row * 2 + turn) % 7) goods(ctx, at + 402 + item * 49, y, (item + row + turn) % 3, look.box[(item * 2 + row + turn) % 5]);
        for (let heap = 0; heap < 8; heap += 1) dot(ctx, "rgb(255 255 255 / 0.95)", at + 380 + heap * 77, y + 2, 30 - (heap % 3) * 6, 5);
      });
      ctx.globalAlpha = 1;
    }
    icicles(ctx, left, right, 0, 27, 76, turn);
    ctx.fillStyle = "rgb(236 250 255 / 0.95)";
    if (top < 0) ctx.fillRect(left, top, right - left, -top + 1);
    // Cold air lies over the floor.
    for (let row = 0; row < 3; row += 1) for (let x = Math.floor(left / 150) * 150 - 150; x < right + 150; x += 150) dot(ctx, `rgb(${look.mist} / ${0.2 + row * 0.08})`, x + row * 53 + ((turn * 31) % 90), WORLD.ground - 44 + row * 19, 128, 26 - row * 4);
    for (let index = 0; index < 44; index += 1) flake(ctx, left + ((index * 137.5) % (right - left)), top + ((index * 83.3) % (WORLD.ground - 20 - top)), 3 + (index % 4) * 1.6, `rgb(255 255 255 / ${0.45 + (index % 3) * 0.2})`, index);
    const floor = ctx.createLinearGradient(0, WORLD.ground, 0, WORLD.ground + 90);
    look.floor.forEach((color, at) => floor.addColorStop(at, color));
    ctx.fillStyle = floor;
    ctx.fillRect(left, WORLD.ground, right - left, bottom - WORLD.ground);
    // Tracks somebody left on the ice
    ctx.lineCap = "round";
    line(ctx, "rgb(255 255 255 / 0.8)", 2.4, () => {
      for (let x = Math.floor(left / 130) * 130; x < right; x += 130) for (const [dx, y, long] of [[10, 24, 70], [64, 39, 48], [30, 56, 84]]) {
        ctx.moveTo(x + dx, WORLD.ground + y);
        ctx.quadraticCurveTo(x + dx + long / 2, WORLD.ground + y - 7, x + dx + long, WORLD.ground + y + 3);
      }
    });
    line(ctx, EDGE, 3, () => {
      ctx.moveTo(left, WORLD.ground);
      ctx.lineTo(right, WORLD.ground);
    });
  }

  const frozen = (ctx, { hw, hh }, round, light, dark) => {
    const paint = ctx.createLinearGradient(-hw, -hh, hw * 0.6, hh);
    paint.addColorStop(0, light);
    paint.addColorStop(1, dark);
    shape(ctx, paint, () => ctx.roundRect(-hw + 1, -hh + 1, hw * 2 - 2, hh * 2 - 2, round), EDGE, 2);
  };
  const boxes = {
    // Clear, with cracks and air shut in
    ice(ctx, body) {
      const { hw, hh } = body;
      frozen(ctx, body, 5, "rgb(240 252 255 / 0.96)", "rgb(122 200 236 / 0.86)");
      ctx.save();
      ctx.beginPath();
      ctx.rect(-hw + 2, -hh + 2, hw * 2 - 4, hh * 2 - 4);
      ctx.clip();
      for (const [at, wide] of [[-0.9, 0.34], [-0.2, 0.14]]) shape(ctx, "rgb(255 255 255 / 0.6)", () => {
        const [x, w, slant] = [at * hw, wide * hw * 1.4, Math.min(hw, hh)];
        ctx.moveTo(x + slant, -hh);
        ctx.lineTo(x + slant + w, -hh);
        ctx.lineTo(x - slant + w, hh);
        ctx.lineTo(x - slant, hh);
        ctx.closePath();
      }, null);
      for (const [x, y, r] of [[0.4, 0.3, 3.4], [0.6, -0.1, 2], [0.15, 0.62, 2.4]]) dot(ctx, "rgb(255 255 255 / 0.35)", x * hw, y * hh, r, r, 0, "rgb(255 255 255 / 0.9)", 1);
      ctx.restore();
    },
    // A shelf that is all ice, with icicles below. Nothing breaks it.
    floe(ctx, body) {
      const { hw, hh } = body;
      if (Math.abs(body.a) < 0.02) icicles(ctx, -hw + 6, hw - 14, hh, 15, 24, Math.round(hw));
      frozen(ctx, body, hh, "#ffffff", "#79c3e6");
      line(ctx, "rgb(255 255 255 / 0.95)", 3, () => {
        ctx.moveTo(-hw + hh, -hh + 5);
        ctx.lineTo(hw - hh * 1.6, -hh + 5);
      });
    },
  };

  return { boxes, drawFreezer };
}
