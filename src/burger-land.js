// The land at both ends of a level of the Sloppy Burger games: slopes that send foes back on to
// the stage, where they can be hit again. Pure, without the DOM.
import { WORLD } from "./burger-parts.js";

// How the land rises from its foot, [how far, how high], one shape for each level of a place and the
// last for its secret one: grassy banks, what stands against the wall behind a worktop, rocks at the
// river, stairs and terraces. No part of it is level, so that round things roll back.
export const SHAPES = {
  picnic: [
    [[16, 24], [36, 72], [58, 124], [92, 168], [150, 204]], // a round hill
    [[8, 30], [18, 84], [34, 138], [70, 176], [150, 214]], // a steep bank
    [[40, 20], [74, 52], [100, 98], [118, 150], [150, 204]], // a hollow
    [[14, 34], [34, 62], [70, 78], [84, 116], [104, 150], [150, 172]], // one hill behind the other
    [[40, 24], [80, 52], [120, 84], [170, 122], [230, 160]], // a long meadow
    [[6, 70], [20, 104], [60, 122], [68, 176], [96, 206], [150, 232]], // a bank with a ledge
    [[16, 20], [34, 62], [50, 110], [84, 126], [116, 142], [132, 182], [170, 202]], // a wave
    [[12, 30], [40, 43], [52, 74], [82, 88], [96, 122], [128, 137], [146, 170], [190, 191]], // molehills
    [[60, 84], [120, 170], [160, 206]], // a slope to slide down
    [[4, 40], [14, 86], [32, 130], [60, 168], [100, 196], [150, 219]], // a dome
    [[30, 16], [42, 64], [66, 100], [78, 148], [126, 170], [150, 208]], // folds in the grass
  ],
  kitchen: [
    [[14, 10], [22, 150], [40, 176], [110, 206]], // the wall with its sloping top
    [[4, 78], [44, 96], [48, 176], [120, 208]], // two cupboards
    [[4, 52], [40, 68], [44, 118], [80, 134], [84, 186], [150, 216]], // three crates
    [[100, 90], [108, 180], [160, 204]], // a board that leans there
    [[5, 34], [60, 59], [66, 214], [120, 238]], // a ledge before a high wall
    [[4, 24], [18, 31], [22, 55], [36, 62], [40, 86], [54, 93], [58, 117], [72, 124], [76, 148], [150, 182]], // a pile of trays
    [[30, 44], [38, 150], [68, 194], [140, 226]], // a cut corner
    [[6, 110], [70, 168], [130, 196]], // the hood of a stove
    [[3, 40], [10, 210], [90, 246]], // nothing but wall
    [[4, 28], [24, 38], [28, 84], [56, 98], [60, 164], [110, 188]], // boxes, each larger
    [[40, 26], [46, 92], [90, 116], [96, 182], [150, 208]], // two desks
  ],
  mekong: [
    [[22, 38], [34, 92], [64, 116], [82, 172], [140, 204]], // rocks
    [[4, 36], [12, 74], [34, 106], [72, 126], [84, 168], [140, 196]], // a boulder
    [[10, 56], [52, 76], [60, 132], [98, 152], [108, 206], [150, 228]], // shelves of stone
    [[46, 30], [86, 62], [112, 104], [134, 160], [180, 186]], // the bank of the river
    [[8, 88], [22, 170], [40, 216], [110, 250]], // a needle
    [[6, 44], [46, 64], [54, 104], [92, 124], [100, 166], [146, 190]], // steps of a waterfall
    [[78, 96], [90, 158], [150, 190]], // a slab that leans
    [[18, 48], [40, 60], [56, 108], [80, 121], [96, 170], [122, 184], [150, 222]], // a steep path
    [[6, 40], [20, 70], [48, 85], [54, 124], [70, 156], [104, 174], [150, 198]], // two boulders
    [[12, 30], [20, 118], [44, 140], [52, 212], [130, 248]], // a cliff
    [[30, 22], [40, 74], [78, 92], [110, 150], [150, 176]], // behind grandmother's garden
  ],
  market: [
    [[5, 42], [40, 58], [45, 100], [80, 116], [85, 158], [120, 174], [125, 216]], // stairs
    [[4, 28], [44, 46], [48, 76], [88, 94], [92, 124], [132, 142], [136, 172], [176, 190]], // broad, low steps
    [[4, 96], [52, 118], [56, 212], [120, 242]], // two terraces
    [[70, 50], [75, 94], [115, 112], [120, 158], [160, 176]], // a ramp, then steps
    [[5, 150], [24, 162], [28, 186], [110, 224]], // a wall with a ledge
    [[4, 30], [20, 38], [24, 68], [40, 76], [44, 106], [60, 114], [64, 144], [80, 152], [84, 182], [140, 208]], // steep, narrow steps
    [[4, 22], [30, 34], [34, 74], [60, 86], [64, 146], [90, 158], [95, 224], [140, 246]], // each step higher
    [[110, 82], [114, 140], [170, 166]], // a ramp to a wall
    [[4, 64], [80, 100], [86, 200], [140, 226]], // a wide terrace
    [[5, 80], [40, 96], [45, 146], [75, 160], [79, 190], [100, 200], [103, 216], [150, 238]], // each step lower
    [[50, 34], [54, 88], [96, 108], [102, 176], [150, 198]], // the way to the back door
  ],
};
// From there it goes on, now steeper and now less so, so far that nothing gets over it.
const RISE = 0.49;
const riseOf = (index) => 0.42 + ((index * 5 + 2) % 11) * 0.04;
const NEXT = 420;
const FAR_OFF = 2400;
// Behind the fork it is that of another level.
const OTHER_END = 4;
const THICK = 120;
// Between the last thing of the level and the slope, and behind the last burger that waits: enough to see both apart,
// and for a foe to roll
const GAP = 84;
const LEFT = -76;

// Where the land begins at the right: behind what stands or lies there
export const footOf = (bodies) => Math.min(1006, Math.max(950, ...bodies.map(({ x, r = 0, w = 0, a = 0, move }) => x + (r || (w / 2) * Math.cos(a)) + (move?.dx ?? 0)).map((end) => end + GAP)));

// The shape at one end of a level, from its foot on; `index` counts the levels of the place
export function shapeOf(place, index) {
  const shape = SHAPES[place][index % SHAPES[place].length];
  const [far, high] = shape.at(-1);
  const ridge = high + NEXT * riseOf(index);
  return [[0, 0], ...shape, [far + NEXT, ridge], [FAR_OFF, ridge + (FAR_OFF - far - NEXT) * RISE]];
}

// The outlines, from the foot outwards, as points of the world
export function landOf(place, bodies, index = 0) {
  const foot = footOf(bodies);
  const outline = (at, way, which) => shapeOf(place, which).map(([far, high]) => ({ x: at + far * way, y: WORLD.ground - high }));
  return [outline(foot, 1, index), outline(LEFT, -1, index + OTHER_END)];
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
