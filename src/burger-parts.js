// What the levels of the Sloppy Burger games are put together from, in world units
export const WORLD = { width: 960, height: 540, ground: 470 };

export const box = (kind, x, bottom, w, h, extra) => ({ kind, x, y: WORLD.ground - bottom - h / 2, w, h, ...extra });
export const foe = (kind, x, bottom, r) => ({ kind, x, y: WORLD.ground - bottom - r, r, ...(kind === "onion" && { layers: 1 }), ...(kind === "garlic" && { cloves: 3 }) });
// The master of a level: larger, tougher, and an onion has more skins.
export const boss = (kind, x, bottom, r, more) => ({ ...foe(kind, x, bottom, r), boss: true, ...more });
export const pickle = (x, bottom, r = 17) => foe("pickle", x, bottom, r);
export const toast = (x, bottom = 0, h = 84) => box("wafer", x, bottom, 14, h);
export const board = (x, bottom, w, h = 14, extra) => box("board", x, bottom, w, h, extra);
export const glass = (x, bottom, h) => box("glass", x, bottom, 12, h);
export const pin = (x, bottom, r = 20) => ({ kind: "pin", x, y: WORLD.ground - bottom - r, r });
// On a string from a hook `high` above the ground. It tears when something hits harder than `hold`.
export const hung = (spec, high, hold = Infinity) => ({ ...spec, hang: { x: spec.x, y: WORLD.ground - high, length: WORLD.ground - high > spec.y ? 0 : spec.y - (WORLD.ground - high), hold } });
// A wooden spoon on a pivot, its right end down with `load` in it, held by a peg.
export function spoonful(x, load, { high = 44, long = 230 } = {}) {
  const [half, thick] = [long / 2, 12];
  const a = Math.asin((high - thick / 2) / half);
  const peg = x + half * Math.cos(a) + 2;
  const at = peg - 7 - load.r;
  const y = WORLD.ground - high + (at - x) * Math.tan(a) - (thick / 2 + load.r) / Math.cos(a);
  return [{ kind: "spoon", x, y: WORLD.ground - high, w: long, h: thick, a }, board(peg, 0, 14, 44), { ...load, x: at, y }];
}
