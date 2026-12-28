// Where Sloppy Burger looks. It steps back as far as a foe or a burger goes; when that would make
// everything too small it goes to the foe instead. A camera is { left, lift, zoom }: the world's x at the
// left end of the stage, how far it looks up, and how large things are. No DOM.
import { FOES, WORLD } from "./burger.js";

// All of a level, from the land behind the fork to that behind its last thing
export const VIEW = { left: -112, right: 1082 };
export const homeOf = (wide = 0) => ({ left: VIEW.left, lift: 0, zoom: WORLD.width / (VIEW.right + wide - VIEW.left), near: false });
export const HOME = homeOf();
// The smallest things get before the camera leaves the fork, and how large the foe is then
export const SMALLEST = 0.54;
const NEAR = 1.5;
const ROOM = 110;
// Looks ahead of what moves by this many seconds
const AHEAD = 0.25;
const SPEED = 4.6;

const isFoe = (body) => FOES.includes(body.kind);

// How small the stage has to be for all of `bodies` to be on it
function stepBack(bodies, right) {
  let [low, high, top] = [VIEW.left, right, 0];
  for (const { x, y, r, vx = 0 } of bodies) {
    if (x + r > right || x - r < VIEW.left) {
      low = Math.min(low, x - ROOM, x - ROOM + vx * AHEAD);
      high = Math.max(high, x + ROOM, x + ROOM + vx * AHEAD);
    }
    if (y < r) top = Math.min(top, y - ROOM);
  }
  const zoom = Math.min(WORLD.width / (high - low), WORLD.ground / (WORLD.ground - top));
  return { left: low, lift: 0, zoom, near: false };
}

// Where to look now. `free`: the player is not at the fork, so it may be left. `calm`: no moving pictures.
export function lookAt(game, { free = true, calm = false, near = false } = {}) {
  const home = homeOf(game.wide);
  const right = VIEW.right + game.wide;
  const smallest = Math.min(SMALLEST, home.zoom * 0.8);
  if (game.phase === "won" || game.phase === "lost") return home;
  const foes = game.bodies.filter(isFoe);
  const all = stepBack([...foes, ...game.bodies.filter((body) => body.thrown)], right);
  if (calm) return { ...all, left: Math.max(all.left, WORLD.width - WORLD.width / smallest), zoom: [home.zoom, 0.7, smallest].filter((zoom) => zoom <= Math.min(home.zoom, all.zoom))[0] ?? smallest };
  if (free && stepBack(foes, right).zoom < smallest * (near ? 1.12 : 1)) {
    const away = ({ x, y }) => Math.max(x - right, VIEW.left - x, -y);
    const foe = foes.reduce((one, other) => (away(other) > away(one) ? other : one));
    return { left: foe.x + foe.vx * AHEAD * 0.5 - WORLD.width / NEAR / 2, lift: Math.min(0, foe.y - WORLD.ground * 0.4), zoom: NEAR, near: true };
  }
  // The fork stays on the stage, whatever else does not.
  return { ...all, left: Math.max(all.left, WORLD.width - WORLD.width / smallest), zoom: Math.max(smallest, all.zoom) };
}

// One frame on the way to `goal`; `still` when it is there.
export function moveCamera(camera, goal, seconds, calm = false) {
  const way = calm ? 1 : 1 - Math.exp(-seconds * SPEED);
  const next = { near: goal.near };
  let rest = 0;
  for (const [part, size] of [["left", 0.5], ["lift", 0.5], ["zoom", 0.001]]) {
    const left = goal[part] - camera[part];
    const there = Math.abs(left) * (1 - way) < size;
    next[part] = there ? goal[part] : camera[part] + left * way;
    rest += there ? 0 : 1;
  }
  return { ...next, still: rest === 0 };
}

// The scale and shift of the canvas. The ground stays at its height while the camera steps back.
export function throughCamera({ scale, x, y }, { left, lift, zoom }) {
  const ground = y + WORLD.ground * scale;
  return { scale: scale * zoom, x: x - left * scale * zoom, y: ground - (WORLD.ground + lift) * scale * zoom };
}
