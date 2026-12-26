// How the card with a user's picture flies between its place among the
// tiles and its place beside the password. No DOM: rectangles in, keyframes out.
const STEPS = 30;
const mix = (from, to, part) => from + (to - from) * part;
const ease = (part) => 1 - (1 - part) ** 3;
const smooth = (part) => part * part * (3 - 2 * part);

// Keyframes for an element that rests at `rest` and starts at `tile`
// ({ left, top, width, height } each). It first gathers itself on the spot,
// then rises in an arc, a little ahead in height, and settles.
export function slabFlight(tile, rest) {
  const middle = ({ left, top, width, height }) => [left + width / 2, top + height / 2];
  const [fromX, fromY] = middle(tile);
  const [toX, toY] = middle(rest);
  const small = tile.width / rest.width;
  const wait = 0.2;
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const offset = step / STEPS;
    const gathering = Math.min(1, offset / wait);
    const flight = Math.max(0, (offset - wait) / (1 - wait));
    const x = (1 - smooth(Math.min(1, flight * 1.25))) * (fromX - toX);
    const y = (1 - ease(flight)) * (fromY - toY) + Math.sin(gathering * Math.PI) * 5;
    const size = flight ? mix(small * 1.08, 1, ease(flight)) + Math.sin(flight * Math.PI) * 0.07 : small * (1 + 0.08 * gathering);
    return { offset, transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${size.toFixed(4)})` };
  });
}

// The way back to `tile`: it sets off softly, turns back once and slows down long
// before it lies in its place. `turn` are the keyframes of the turn.
export function slabReturn(tile, rest) {
  const x = tile.left + tile.width / 2 - rest.left - rest.width / 2;
  const y = tile.top + tile.height / 2 - rest.top - rest.height / 2;
  const small = tile.width / rest.width;
  const flight = [];
  const turn = [];
  for (let step = 0; step <= STEPS * 2; step += 1) {
    const offset = step / (STEPS * 2);
    const way = smooth(1 - (1 - offset) ** 1.5);
    flight.push({ offset, transform: `translate(${(x * way).toFixed(2)}px, ${(y * way ** 1.2).toFixed(2)}px) scale(${(small ** way).toFixed(4)})` });
    turn.push({ offset, transform: `rotateY(${(-360 * way).toFixed(1)}deg)` });
  }
  return { flight, turn };
}

// How far the card leans, in degrees about its upright and its level axis.
// By itself it turns slowly from side to side; under the pointer ({ x, y } from
// -1 to 1 across it) the side that is pointed at gives way.
export function slabLean(seconds, pointer = null) {
  if (pointer) return { turn: pointer.x * 22, nod: -pointer.y * 18 };
  return { turn: Math.sin(seconds * 0.7) * 17, nod: Math.sin(seconds * 0.43) * 2.5 };
}

// After signing in the card goes off to a small place ({ x, y } from where it is,
// `size` of its own). One curve without a corner: it sinks back a little,
// gathers way, banks as it rises and slows down into its place, where it fades.
// `turn` are the keyframes of its one turn on the way.
export function slabExit({ x, y, size }) {
  const flight = [];
  const turn = [];
  for (let step = 0; step <= STEPS * 2; step += 1) {
    const offset = step / (STEPS * 2);
    const way = offset * offset * offset * (offset * (offset * 6 - 15) + 10);
    const left = 1 - way;
    // A Bézier curve: first against the way, then up, and in from below
    const across = 3 * left * left * way * (x * -0.03) + 3 * left * way * way * (x * 0.62) + way ** 3 * x;
    const up = 3 * left * left * way * (y * -0.12) + 3 * left * way * way * (y * 0.72) + way ** 3 * y;
    const bank = Math.sin(way * Math.PI) * 9 * Math.sign(x);
    flight.push({
      offset,
      transform: `translate(${across.toFixed(2)}px, ${up.toFixed(2)}px) scale(${(size ** (way ** 1.25)).toFixed(4)}) rotate(${bank.toFixed(2)}deg)`,
      opacity: Number((1 - smooth(Math.max(0, (way - 0.86) / 0.14))).toFixed(3)),
    });
    turn.push({ offset, transform: `rotateY(${(way * 360).toFixed(1)}deg)` });
  }
  return { flight, turn };
}

// Flung with a speed in pixels per millisecond it spins: how many whole turns,
// with their direction. Let go slowly it only comes back.
export function slabTurns(speed) {
  if (Math.abs(speed) < 0.5) return 0;
  return Math.sign(speed) * Math.min(6, Math.max(2, Math.round(Math.abs(speed) * 1.6)));
}

// The block of glass on the ledge: it is up after a third of the time, while it turns round once at an even
// pace, and gets its full size as it faces the front again. `shine` is how bright it is on
// the way: dark from the side, and a flash as the front comes round.
export function blockRise(tile, rest) {
  const x = tile.left + tile.width / 2 - rest.left - rest.width / 2;
  const y = tile.top + tile.height / 2 - rest.top - rest.height / 2;
  const small = tile.width / rest.width;
  const [flight, turn] = [[], []];
  for (let step = 0; step <= STEPS * 2; step += 1) {
    const offset = step / (STEPS * 2);
    const part = Math.max(0, (offset - 0.06) / 0.94);
    const up = ease(Math.min(1, part / 0.46));
    flight.push({ offset, transform: `translate(${(x * (1 - up)).toFixed(2)}px, ${(y * (1 - up)).toFixed(2)}px) scale(${(small + (1 - small) * (up * 0.86 + smooth(part) * 0.14)).toFixed(4)})` });
    turn.push({ offset, transform: `rotateY(${(360 * (1 - (1 - part) ** 1.35)).toFixed(1)}deg)` });
  }
  const bright = [[0, 1], [0.2, 0.45], [0.4, 1.3], [0.52, 0.8], [0.66, 0.4], [0.76, 1.7], [0.86, 1.4], [1, 1]];
  return { flight, turn, shine: bright.map(([offset, value]) => ({ offset, filter: `brightness(${value})` })) };
}

// One turn about the upright axis on the way, slowing down as it arrives
export function slabTurn() {
  const wait = 0.2;
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const offset = step / STEPS;
    const flight = Math.max(0, (offset - wait) / (1 - wait));
    return { offset, transform: `rotateY(${(-360 * (1 - flight) ** 2.4).toFixed(1)}deg)` };
  });
}
