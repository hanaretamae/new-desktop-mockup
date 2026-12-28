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
  freezer: [
    [[10, 40], [30, 118], [70, 140], [82, 190], [150, 219]], // snow against the wall
    [[6, 60], [18, 74], [26, 140], [60, 156], [66, 206], [140, 238]], // blocks of ice
    [[50, 21], [84, 55], [104, 111], [112, 179], [160, 205]], // a drift
    [[4, 100], [50, 120], [58, 168], [112, 191], [150, 223]], // two boxes with lids
    [[12, 18], [20, 96], [32, 110], [40, 188], [120, 222]], // icicles that grew together
    [[26, 60], [60, 78], [70, 130], [104, 146], [114, 194], [160, 214]], // heaps, one on the other
    [[8, 26], [34, 37], [42, 91], [76, 106], [86, 158], [130, 177], [150, 213]], // steps, blown over with snow
    [[90, 70], [104, 150], [150, 186]], // a long slide
    [[5, 130], [28, 142], [34, 200], [120, 237]], // the edge of a glacier
    [[18, 60], [28, 66], [44, 124], [58, 132], [76, 186], [150, 222]], // jagged
    [[20, 32], [32, 86], [56, 104], [68, 162], [108, 184], [150, 211]], // three scoops
  ],
  hills: [
    [[10, 30], [40, 43], [50, 81], [84, 96], [94, 138], [130, 154], [142, 200], [180, 216]], // terraces
    [[4, 54], [16, 130], [36, 168], [62, 190], [120, 215]], // a tower of limestone
    [[34, 26], [60, 37], [80, 91], [116, 107], [138, 167], [180, 185]], // wide fields
    [[8, 70], [48, 87], [56, 145], [90, 160], [98, 224], [150, 246]], // high dams
    [[16, 60], [30, 112], [70, 129], [84, 191], [130, 211], [150, 231]], // rock, field, rock
    [[60, 40], [100, 88], [124, 142], [160, 170]], // a soft shoulder
    [[4, 24], [26, 34], [32, 66], [58, 77], [64, 111], [90, 122], [98, 158], [126, 170], [134, 208], [170, 224]], // many narrow fields
    [[6, 150], [36, 172], [48, 224], [120, 255]], // a needle in the mist
    [[24, 80], [44, 90], [52, 116], [96, 135], [110, 191], [150, 211]], // a landing
    [[12, 90], [22, 160], [58, 176], [70, 228], [140, 258]], // the summit
    [[26, 20], [38, 74], [74, 92], [86, 148], [122, 166], [150, 206]], // grandmother's field
  ],
  galley: [
    [[8, 20], [16, 96], [48, 112], [56, 176], [130, 210]], // sacks against the side of the ship
    [[6, 50], [44, 66], [50, 116], [88, 132], [94, 182], [150, 208]], // three chests
    [[70, 40], [96, 92], [112, 156], [160, 188]], // the curve of the hull
    [[4, 34], [20, 42], [24, 76], [40, 84], [44, 118], [60, 126], [64, 160], [120, 192]], // a ladder of steps
    [[5, 124], [40, 140], [46, 206], [120, 238]], // the boiler
    [[30, 18], [44, 58], [74, 71], [88, 122], [120, 137], [134, 184], [170, 203]], // coils of rope
    [[4, 60], [18, 68], [22, 128], [36, 136], [40, 200], [110, 232]], // the foot of a mast
    [[24, 30], [32, 100], [70, 118], [78, 170], [140, 200]], // crates with nets over them
    [[80, 64], [90, 128], [130, 148], [140, 190], [180, 210]], // a gangway
    [[10, 80], [26, 150], [60, 168], [72, 220], [140, 250]], // the bridge of the captain
    [[36, 24], [48, 84], [84, 102], [92, 160], [150, 188]], // the cook's corner
  ],
  lagoon: [
    [[12, 50], [28, 104], [56, 118], [74, 180], [140, 210]], // a rock at the water
    [[50, 24], [70, 66], [106, 86], [122, 144], [160, 172]], // sand, then roots
    [[4, 70], [22, 142], [46, 158], [58, 214], [130, 246]], // the foot of a tower
    [[20, 28], [30, 78], [62, 94], [72, 146], [108, 164], [150, 202]], // steps in the stone
    [[8, 110], [38, 126], [52, 192], [120, 224]], // the mouth of a cave
    [[40, 44], [60, 98], [92, 114], [108, 166], [150, 188]], // boulders with moss
    [[6, 30], [24, 40], [32, 92], [60, 106], [70, 162], [100, 176], [140, 214]], // a path for goats
    [[66, 60], [84, 126], [120, 144], [136, 188], [170, 206]], // a long sandbank
    [[10, 64], [20, 134], [54, 150], [62, 198], [130, 230]], // two pillars
    [[16, 100], [30, 172], [64, 190], [78, 236], [140, 264]], // under the highest cliff
    [[30, 34], [44, 88], [80, 106], [94, 158], [150, 186]], // where the pot stands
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
const GAP = 154;
const LEFT = -104;

// Where the land begins at the right: behind what stands or lies there; `wide`: so much longer is the table
export const footOf = (bodies, wide = 0) => Math.min(1076 + wide, Math.max(1020 + wide, ...bodies.map(({ x, r = 0, w = 0, a = 0, move }) => x + (r || (w / 2) * Math.cos(a)) + (move?.dx ?? 0)).map((end) => end + GAP)));

// The shape at one end of a level, from its foot on; `index` counts the levels of the place
export function shapeOf(place, index) {
  const shape = SHAPES[place][index % SHAPES[place].length];
  const [far, high] = shape.at(-1);
  const ridge = high + NEXT * riseOf(index);
  return [[0, 0], ...shape, [far + NEXT, ridge], [FAR_OFF, ridge + (FAR_OFF - far - NEXT) * RISE]];
}

// The outlines, from the foot outwards, as points of the world
export function landOf(place, bodies, index = 0, wide = 0) {
  const foot = footOf(bodies, wide);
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
