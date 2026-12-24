// The land at both ends of a level of the Sloppy Burger games: slopes that send foes back on to
// the stage, where they can be hit again. Pure, without the DOM.
import { WORLD } from "./burger-parts.js";

// How the land rises from its foot, [how far, how high]: a grassy hill, the wall behind a
// worktop with its sloping top, rocks at the river, stairs. No part of it is level, and it goes
// on so far that nothing gets over it.
const FAR_OFF = [[640, 440], [2400, 1300]];
export const SHAPES = {
  picnic: [[0, 0], [16, 24], [36, 72], [58, 124], [92, 168], [150, 204], ...FAR_OFF],
  kitchen: [[0, 0], [14, 10], [22, 150], [40, 176], [110, 206], ...FAR_OFF],
  mekong: [[0, 0], [22, 38], [34, 92], [64, 116], [82, 172], [140, 204], ...FAR_OFF],
  market: [[0, 0], [5, 42], [40, 58], [45, 100], [80, 116], [85, 158], [120, 174], [125, 216], ...FAR_OFF],
};
const THICK = 120;
// Between the last thing of the level and the slope
const GAP = 8;
const LEFT = -6;

// Where the land begins at the right: behind what stands or lies there
export const footOf = (bodies) => Math.min(950, Math.max(880, ...bodies.map(({ x, r = 0, w = 0, a = 0, move }) => x + (r || (w / 2) * Math.cos(a)) + (move?.dx ?? 0)).map((end) => end + GAP)));

// The outlines, from the foot outwards, as points of the world
export function landOf(place, bodies) {
  const foot = footOf(bodies);
  const outline = (at, way) => SHAPES[place].map(([far, high]) => ({ x: at + far * way, y: WORLD.ground - high }));
  return [outline(foot, 1), outline(LEFT, -1)];
}

// The same as solid boxes, one below each piece of an outline
export function landBoxes(outlines) {
  return outlines.flatMap((points, side) => points.slice(1).map((to, index) => {
    const from = points[index];
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const long = Math.hypot(dx, dy);
    const way = side ? -1 : 1;
    return {
      id: -2, kind: "land", a: Math.atan2(dy * way, dx * way), vx: 0, vy: 0, w: 0, r: 0, hw: long / 2, hh: THICK / 2, invMass: 0, invInertia: 0, friction: 0.5,
      x: (from.x + to.x) / 2 - ((dy * way) / long) * (THICK / 2), y: (from.y + to.y) / 2 + ((dx * way) / long) * (THICK / 2),
    };
  }));
}
