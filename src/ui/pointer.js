// The pointer of the system. Its shapes are bold and round, drawn as strokes in
// layers: an edge all round and the body on it. Small ones are given to the
// browser as cursors, which follow the hand without delay. Browsers drop larger
// cursors near the edge of the page, so those, and the one that grows when it
// is shaken, are drawn on a layer of their own.
import { CURSOR_SETS, POINTER_KINDS, cursorPart } from "../design/cursor-sets.js";

// "auto" is the look the Cursor Set in use has of its own.
export const POINTER_LOOKS = [["auto", "As in the set"], ["black", "Black"], ["white", "White"], ["contrast", "High contrast"], ["system", "From the browser"]];
export const POINTER_SIZES = [["small", "Small"], ["medium", "Medium"], ["large", "Large"], ["huge", "Extra large"]];
export const POINTER_PIXELS = { small: 24, medium: 32, large: 52, huge: 80 };
const CURSOR_LIMIT = 32;
const GROWN = 132;

export const defaultPointer = () => ({ look: "auto", size: "medium", shake: true });

const known = (list, value) => list.some(([id]) => id === value);

export function normalizePointer(value) {
  const fallback = defaultPointer();
  return {
    look: known(POINTER_LOOKS, value?.look) ? value.look : fallback.look,
    size: known(POINTER_SIZES, value?.size) ? value.size : fallback.size,
    shake: typeof value?.shake === "boolean" ? value.shake : fallback.shake,
  };
}

export { POINTER_KINDS };
// Shapes and colours come from the Cursor Set in use, or from `set`.
const shapeOf = (kind, set) => cursorPart("shapes", kind, set) ?? cursorPart("shapes", "default", set);

const lookOf = (look, set) => (look === "auto" ? cursorPart("line", "own", set) : look);
// The looks that are drawn here, each as it is: neither that of the browser nor what follows the design
export const DRAWN_LOOKS = POINTER_LOOKS.filter(([id]) => !["auto", "system"].includes(id));

// `gloss`, a name of its own for each picture on the page, adds what shows while the pointer is large: light on the upper half
// and a glow in the lower one, as on a drop of gel.
function glossMarkup({ strokes }, look, name, set) {
  const [light, opacity, glow] = cursorPart("shine", look, set);
  if (!light) return ""; // the set has none
  const drawn = (color, inset) => strokes.map(([path, width, filled]) => `<path d="${path}" stroke="${color}" stroke-width="${Math.max(0.3, width - inset)}" fill="${filled ? color : "none"}"/>`).join("");
  // Of a filled shape the stroke lies half inside, so it is cut from the fill.
  const cap = strokes.map(([path, width, filled]) => (filled ? `<path d="${path}" fill="#fff" stroke="#000" stroke-width="0.6"/>` : `<path d="${path}" stroke="#fff" stroke-width="${width * 0.56}"/>`)).join("");
  return `<defs><mask id="body-${name}">${drawn("#fff", 0)}</mask><mask id="cap-${name}">${cap}</mask><linearGradient id="light-${name}" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="18"><stop offset="0" stop-color="${light}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${light}" stop-opacity="${opacity * 0.08}"/></linearGradient><radialGradient id="glow-${name}" gradientUnits="userSpaceOnUse" cx="15" cy="27" r="17"><stop offset="0" stop-color="${glow}" stop-opacity="0.95"/><stop offset="0.5" stop-color="${glow}" stop-opacity="0.4"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><g class="pointer-gloss"><rect width="32" height="32" fill="url(#glow-${name})" mask="url(#body-${name})"/><path d="M0 0H32V14C24 18.5 14 17.5 0 13.5z" fill="url(#light-${name})" mask="url(#cap-${name})"/></g>`;
}

export function pointerMarkup(kind, chosen, pixels, gloss = "", set) {
  const look = lookOf(chosen, set);
  const { spot, strokes, lines, facet, turn = 0 } = shapeOf(kind, set);
  const [away, cast] = [facet && cursorPart("facet", look, set), cursorPart("line", "cast", set)];
  const looks = cursorPart("layers", look, set);
  const layers = looks.map(([color, out]) => strokes.map(([path, width, filled]) => `<path d="${path}" stroke="${color}" stroke-width="${+(width + out).toFixed(2)}" fill="${filled ? color : "none"}"/>`).join("")).join("");
  const rendering = cursorPart("line", "rendering", set);
  const between = lines ? `<path d="${lines}" stroke="${looks.at(-2)[0]}" stroke-width="1.1"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="0 0 32 32" fill="none" stroke-linecap="${cursorPart("line", "cap", set)}" stroke-linejoin="${cursorPart("line", "join", set)}"${rendering ? ` shape-rendering="${rendering}"` : ""} style="overflow:visible;transform-origin:${(spot[0] / 32) * 100}% ${(spot[1] / 32) * 100}%"${cast ? `><g style="filter:${cast}"` : ""}><g${turn ? ` transform="rotate(${turn} 16 16)"` : ""}>${layers}${away ? `<path d="${facet}" fill="${away}"/>` : ""}${gloss ? glossMarkup(shapeOf(kind, set), look, gloss, set) : ""}${between}</g>${cast ? "</g>" : ""}</svg>`;
}

const asCursor = (svg, [x, y], kind) => `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.round(x)} ${Math.round(y)}, ${kind}`;

// The value of a cursor property. A blank one ends with the kind as well, so
// that the layer can read from an element which shape it wants.
export function cursorValue(kind, look, pixels, blank = false, set) {
  if (blank) return asCursor('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>', [0, 0], kind);
  return asCursor(pointerMarkup(kind, look, pixels, "", set), shapeOf(kind, set).spot.map((value) => (value / 32) * pixels), kind);
}

export function cursorKind(value) {
  const kind = value.split(",").at(-1).trim();
  return POINTER_KINDS.includes(kind) ? kind : "default";
}

// Shaking is going to and fro: three turns, each after a clear stretch, within
// half a second.
export const SHAKE_MS = 500;
const STRETCH = 60;
export function isShake(points) {
  return ["x", "y"].some((axis) => {
    let turns = 0;
    let way = 0;
    let edge = points[0]?.[axis] ?? 0;
    for (const point of points) {
      const step = point[axis] - edge;
      if (way && Math.sign(step) === way) edge = point[axis];
      else if (Math.abs(step) >= STRETCH) {
        if (way) turns += 1;
        way = Math.sign(step);
        edge = point[axis];
      }
    }
    return turns >= 3;
  });
}

// A sample of a pointer, in the gallery or among the choices in Settings: over it
// the pointer itself looks like that. What a sample does not say stays as chosen.
const SAMPLES = "[data-sample-look], [data-sample-size], [data-pointer-look], [data-pointer-size], [data-cursor-set-choice]";
const setNamed = (id) => CURSOR_SETS.find((set) => set.id === id);
export function withSample(chosen, { sampleLook, sampleSize, sampleSet, pointerLook, pointerSize, cursorSetChoice } = {}) {
  const set = sampleSet || cursorSetChoice;
  // A set shows in the look it has of its own, unless one is chosen for the eyes.
  const own = cursorSetChoice && ["black", "white"].includes(chosen.look) ? "auto" : chosen.look;
  return { ...normalizePointer({ ...chosen, look: sampleLook || pointerLook || own, size: sampleSize || pointerSize || chosen.size }), ...(set && { set }) };
}

const CALM_MS = 240;
// It swells like a drop, a little beyond its size, and sinks back softly.
const SWELL = { stiffness: 210, damping: 17 };
const SINK = { stiffness: 120, damping: 20 };
const SWING = { stiffness: 260, damping: 15 };
const MOST_SWING = 16;

// One step of a spring. `state` is { value, speed }, `seconds` the time.
export function springStep({ value, speed }, target, seconds, { stiffness, damping }) {
  const parts = Math.max(1, Math.ceil(seconds / 0.004));
  const step = seconds / parts;
  for (let index = 0; index < parts; index += 1) {
    speed += (stiffness * (target - value) - damping * speed) * step;
    value += speed * step;
  }
  return { value, speed };
}

// The wilder the shaking, the larger, between 0.6 and 1
export function shakeForce(points) {
  if (points.length < 2) return 0.6;
  const way = points.slice(1).reduce((sum, point, index) => sum + Math.hypot(point.x - points[index].x, point.y - points[index].y), 0);
  const time = Math.max(1, points.at(-1).time - points[0].time);
  return Math.min(1, Math.max(0.6, 0.45 + (way / time) * 0.14));
}

// `rests`: whether the pointer is not that of the system just now, so that shaking does nothing
export function installPointer(root, { reduced = () => false, rests = () => false } = {}) {
  const layer = document.createElement("div");
  layer.className = "pointer-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.popover = "manual";
  root.append(layer);
  let chosen = defaultPointer();
  let options = chosen; // the same, or what a sample under the pointer shows
  let sample = null;
  let grown = false;
  let shown = "";
  let place = null;
  let trail = [];
  let shaken = 0;
  let force = 1;
  let size = { value: 1, speed: 0 };
  let swing = { value: 0, speed: 0 };
  let pace = 0;
  let last = 0;

  const pixels = () => POINTER_PIXELS[options.size];
  const drawn = () => options.look !== "system" && (pixels() > CURSOR_LIMIT || grown);

  const setCursors = () => {
    for (const kind of POINTER_KINDS) {
      if (options.look === "system") root.style.removeProperty(`--cursor-${kind}`);
      else root.style.setProperty(`--cursor-${kind}`, cursorValue(kind, options.look, pixels(), drawn(), setNamed(options.set)));
    }
  };

  const draw = (target) => {
    if (!drawn() || !place) {
      if (layer.matches(":popover-open")) layer.hidePopover();
      return;
    }
    const kind = cursorKind(getComputedStyle(target?.isConnected ? target : root).cursor);
    const key = `${kind} ${options.look} ${options.size} ${options.set}`;
    if (key !== shown) {
      shown = key;
      layer.innerHTML = pointerMarkup(kind, options.look, pixels(), "pointer", setNamed(options.set));
    }
    const [x, y] = shapeOf(kind, setNamed(options.set)).spot;
    layer.style.transform = `translate(${place.x - (x / 32) * pixels()}px, ${place.y - (y / 32) * pixels()}px)`;
    if (!layer.matches(":popover-open")) layer.showPopover();
  };

  const trySample = (target) => {
    const found = target?.closest?.(SAMPLES) || null;
    if (found === sample) return;
    sample = found;
    const next = withSample(chosen, found?.dataset);
    if (next.look === options.look && next.size === options.size && next.set === options.set) return;
    options = next;
    setCursors();
    draw(target);
  };

  const pose = () => {
    const most = GROWN / pixels();
    layer.style.setProperty("--pointer-size", size.value.toFixed(3));
    layer.style.setProperty("--pointer-swing", `${swing.value.toFixed(2)}deg`);
    layer.style.setProperty("--pointer-gloss", Math.min(1, Math.max(0, (size.value - 1) / (most - 1))).toFixed(3));
  };

  const rest = () => {
    grown = false;
    size = { value: 1, speed: 0 };
    swing = { value: 0, speed: 0 };
    pose();
    setCursors();
    draw(place && document.elementFromPoint(place.x, place.y));
  };

  const move = (now) => {
    if (!grown) return;
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    const swelling = now - shaken < CALM_MS;
    const target = swelling ? 1 + (GROWN / pixels() - 1) * force : 1;
    if (reduced()) {
      if (!swelling) return rest();
      size = { value: target, speed: 0 };
    } else {
      size = springStep(size, target, seconds, swelling ? SWELL : SINK);
      // It hangs from its tip and lags behind the hand.
      pace *= 0.86;
      swing = springStep(swing, Math.max(-MOST_SWING, Math.min(MOST_SWING, pace * 7)), seconds, SWING);
      if (!swelling && Math.abs(size.value - 1) < 0.006 && Math.abs(size.speed) < 0.04) return rest();
    }
    pose();
    window.requestAnimationFrame(move);
  };

  const grow = (target) => {
    shaken = performance.now();
    force = shakeForce(trail);
    if (grown) return;
    grown = true;
    last = shaken;
    setCursors();
    draw(target);
    window.requestAnimationFrame(move);
  };

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") {
      place = null;
      trySample(null);
      draw();
      return;
    }
    if (place) pace = pace * 0.6 + ((event.clientX - place.x) / Math.max(8, event.timeStamp - (place.time || 0))) * 0.4;
    place = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    if (options.shake && options.look !== "system" && !event.buttons && !rests()) {
      trail = [...trail.filter((point) => event.timeStamp - point.time < SHAKE_MS), place];
      if (isShake(trail)) grow(event.target);
    } else trail = [];
    trySample(event.target);
    if (drawn()) draw(event.target);
  }, true);
  // What is under a resting pointer may ask for another shape.
  for (const type of ["pointerdown", "pointerup", "keydown", "scroll"]) {
    window.addEventListener(type, () => drawn() && place && window.requestAnimationFrame(() => place && draw(document.elementFromPoint(place.x, place.y))), true);
  }
  document.documentElement.addEventListener("pointerleave", () => {
    place = null;
    trySample(null);
    draw();
  });
  // A pull-down menu opens above everything, so the layer goes above it again.
  document.addEventListener("toggle", (event) => {
    if (event.target === layer || event.newState !== "open" || !layer.matches(":popover-open")) return;
    layer.hidePopover();
    layer.showPopover();
  }, true);

  return (next) => {
    chosen = normalizePointer(next);
    options = withSample(chosen, sample?.isConnected ? sample.dataset : {});
    shown = "";
    setCursors();
    draw(place && document.elementFromPoint(place.x, place.y));
  };
}
