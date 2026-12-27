// Moves the glass chip of a selection from the old item to the new one. It
// watches the page, so it works however the selection was changed and also
// where a click draws the items again.
//
// The chip is a thing with a weight on a spring. It is one and the same from the
// first item to the last: a new aim changes where it is drawn to, never how fast
// it is just then, so it does not stop and start on the way. While an item is held
// (hold-pick.js) it stays under the pointer.

// How long a swing takes in seconds, and how much of it is damped (1: no swing)
export const SPRINGS = {
  held: { response: 0.17, damping: 1 },
  free: { response: 0.42, damping: 0.84 },
};
const SIDES = ["left", "top", "width", "height"];
const STEP = 1 / 240;
const LIFT = 1.5; // pixels a held chip is larger on every side
const STRETCH = 0.09; // most of its size that speed adds along the way

// Groups in which one item is selected: container, item, selected item.
export const GLIDE_GROUPS = [
  [".workspace-track", ".workspace-slot"],
  [".menu-mode-segment", ".menu-mode-option"],
  [".palette-grouping", "button"],
  [".palette-view-toggle", ".palette-view-btn"],
  [".palette-results", ".result-row"],
  [".sidebar-list", ".sidebar-row, .note-item"],
  [".browser-tabs", ".browser-tab"],
  [".files-icons, .files-list", ".file-item"],
  [".option-list", ".menu-item"],
  // In a menu something is only marked while the pointer is held (hold-pick.js).
  [".context-menu", ".menu-item:not(.option-list *)"],
  [".popover", ".menu-item:not(.option-list *, .context-menu *), .power-item"],
  [".monitor-apps", ".monitor-row"],
  [".music-tracks", ".music-track"],
  [".island-cal-grid", ".island-cal-cell", ".is-selected"],
];
const ITEMS = GLIDE_GROUPS.map(([, item]) => item).join(", ");
const OWN = "glide-chip, pointer-light, dot-text";
// Thumbnails, copies and popups on their way out stand still.
const COPIES = ".shelf-live-content, .drag-layer, .is-leaving-popup, [hidden]";

// What stays the same when an item is drawn again.
export function itemKey(item, index) {
  const data = { ...item.firstElementChild?.dataset, ...item.dataset };
  return Object.keys(data).length ? JSON.stringify(data) : String(index);
}

// A place in the container, free of the scale and scroll it is shown with.
export function placeIn(box, containerBox, { width, scrollLeft = 0, scrollTop = 0, clientLeft = 0, clientTop = 0 }) {
  const scale = width ? containerBox.width / width : 1;
  return {
    left: (box.left - containerBox.left) / scale - clientLeft + scrollLeft,
    top: (box.top - containerBox.top) / scale - clientTop + scrollTop,
    width: box.width / scale,
    height: box.height / scale,
  };
}

function place(element, container) {
  const { offsetWidth: width, scrollLeft, scrollTop, clientLeft, clientTop } = container;
  return placeIn(element.getBoundingClientRect(), container.getBoundingClientRect(), { width, scrollLeft, scrollTop, clientLeft, clientTop });
}

// One moment of a spring: `at` and `speed` are moved towards `to`.
export function springStep(at, speed, to, { response, damping }, seconds) {
  const pull = (2 * Math.PI) / response;
  for (let left = seconds; left > 1e-6; left -= STEP) {
    const time = Math.min(STEP, left);
    for (const side of SIDES) {
      speed[side] += (pull * pull * (to[side] - at[side]) - 2 * damping * pull * speed[side]) * time;
      at[side] += speed[side] * time;
    }
  }
}

const mixed = (a, b, part) => Object.fromEntries(SIDES.map((side) => [side, a[side] + (b[side] - a[side]) * part]));

// How `next` lies to `box`: in the same line, the same column, or neither
export function lie(box, next) {
  const beside = Math.abs(next.top + next.height / 2 - box.top - box.height / 2) < box.height / 2;
  const below = Math.abs(next.left + next.width / 2 - box.left - box.width / 2) < box.width / 2;
  return beside === below ? "" : beside ? "beside" : "below";
}

// Where the chip belongs while it is held: on the item under the pointer, and the
// more on the way to the next one the closer the pointer is to it. Near the middle
// of an item it hardly moves; at the edge it lies half on either, whichever of the
// two is asked, so it never jumps.
export function heldPlace(boxes, index, { x, y }) {
  const box = boxes[index];
  for (const next of [boxes[index - 1], boxes[index + 1]]) {
    if (!next) continue;
    const way = lie(box, next);
    if (!way) continue;
    const [start, size, point] = way === "beside" ? ["left", "width", x] : ["top", "height", y];
    const middle = box[start] + box[size] / 2;
    const after = next[start] > box[start];
    const edge = after ? (box[start] + box[size] + next[start]) / 2 : (box[start] + next[start] + next[size]) / 2;
    const part = (point - middle) / (edge - middle);
    if (part > 0) return mixed(box, next, Math.min(1, part) ** 2 / 2);
  }
  return mixed(box, box, 0);
}

// Glass that is moved quickly gets longer that way and narrower across.
export function stretched({ left, top, width, height }, speed) {
  const [across, down] = [Math.abs(speed.left), Math.abs(speed.top)];
  const long = STRETCH * (1 - Math.exp(-Math.hypot(across, down) / 1600));
  const [x, y] = across > down ? [long, -long / 2] : [-long / 4, long];
  return { left: left - (width * x) / 2, top: top - (height * y) / 2, width: width * (1 + x), height: height * (1 + y) };
}

let hand = null;
let wake = () => {};
// The pointer holds `item` at a point of the screen; without an item it has let go.
export function holdGlide(item, x, y) {
  hand = item ? { item, x, y } : null;
  wake();
}

export function installGlide(root, { reduced }) {
  let known = new Map();
  let groups = new Map();
  const running = new Map();
  let before = 0;
  let frame = 0;

  // An item gets its look at once, without fading it in or out.
  const atOnce = (item, change = () => {}) => {
    item.style.transition = "none";
    change();
    void item.offsetWidth;
    item.style.transition = "";
  };

  const settle = (key) => {
    const glide = running.get(key);
    if (!glide) return;
    running.delete(key);
    glide.chip.remove();
    glide.container.classList.remove("has-glide", "has-glide-place");
    atOnce(glide.item, () => glide.item.classList.remove("is-gliding"));
  };

  // Draws the chip of a group to an item, from `from` if it is not under way.
  const aim = (key, container, item, from) => {
    const glide = running.get(key) || { at: { ...from }, speed: { left: 0, top: 0, width: 0, height: 0 } };
    if (glide.item === item && glide.chip.isConnected) return;
    const last = glide.item;
    item.style.transition = "none";
    const look = getComputedStyle(item);
    if (glide.container !== container || !glide.chip?.isConnected) {
      glide.chip?.remove();
      glide.chip = document.createElement("glide-chip");
      glide.chip.setAttribute("aria-hidden", "true");
      if (getComputedStyle(container).position === "static") container.classList.add("has-glide-place");
      container.classList.add("has-glide");
      container.append(glide.chip);
    }
    for (const name of ["background", "border", "borderRadius", "boxShadow"]) glide.chip.style[name] = look[name];
    item.classList.add("is-gliding");
    if (last && last !== item) atOnce(last, () => last.classList.remove("is-gliding"));
    Object.assign(glide, { container, item });
    running.set(key, glide);
    draw(glide);
    wake();
  };

  const draw = ({ chip, at, speed }) => {
    const { left, top, width, height } = stretched(at, speed);
    chip.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
    chip.style.width = `${width.toFixed(2)}px`;
    chip.style.height = `${height.toFixed(2)}px`;
  };

  const tick = (now) => {
    frame = 0;
    // After a pause the chip goes on instead of leaping.
    const seconds = Math.min(0.04, before ? (now - before) / 1000 : 1 / 60);
    before = now;
    // One that is held but has not been moved yet has no chip of its own.
    if (hand) {
      for (const [key, { container, item }] of groups) {
        if (item === hand.item && !running.has(key) && !reduced(container)) aim(key, container, item, place(item, container));
      }
    }
    for (const [key, glide] of running) {
      const { container, item, at, speed } = glide;
      if (!item.isConnected || !glide.chip.isConnected) continue; // scan() looks after it
      const held = hand?.item === item;
      let to = place(item, container);
      if (!to.width) {
        settle(key);
        continue;
      }
      if (held) {
        const items = groups.get(key)?.items.filter((other) => other === item || other.offsetWidth) || [item];
        const boxes = items.map((other) => other.getBoundingClientRect());
        const { offsetWidth: width, scrollLeft, scrollTop, clientLeft, clientTop } = container;
        to = placeIn(heldPlace(boxes, Math.max(0, items.indexOf(item)), hand), container.getBoundingClientRect(), { width, scrollLeft, scrollTop, clientLeft, clientTop });
        to = { left: to.left - LIFT, top: to.top - LIFT, width: to.width + 2 * LIFT, height: to.height + 2 * LIFT };
      }
      springStep(at, speed, to, held ? SPRINGS.held : SPRINGS.free, seconds);
      if (!held && SIDES.every((side) => Math.abs(to[side] - at[side]) < 0.15 && Math.abs(speed[side]) < 4)) settle(key);
      else draw(glide);
    }
    if (running.size || hand) wake();
    else before = 0;
  };
  wake = () => { frame ||= requestAnimationFrame(tick); };

  const scan = () => {
    const now = new Map();
    const found = new Map();
    for (const [containers, itemSelector, selected = ".is-active"] of GLIDE_GROUPS) {
      const counts = new Map();
      for (const container of root.querySelectorAll(containers)) {
        if (container.closest(COPIES)) continue;
        const scope = container.closest(".window")?.dataset.windowId || container.closest("[id]").id;
        const nth = counts.get(scope) || 0;
        counts.set(scope, nth + 1);
        const items = [...container.querySelectorAll(itemSelector)];
        const index = items.findIndex((item) => item.matches(selected));
        if (index < 0) continue;
        const key = `${scope}/${containers}/${nth}`;
        const id = itemKey(items[index], index);
        now.set(key, id);
        found.set(key, { container, item: items[index], items });
        const last = known.get(key);
        const glide = running.get(key);
        if (last === undefined || reduced(container)) continue;
        if (last !== id) {
          const origin = items.find((item, at) => itemKey(item, at) === last);
          if (!origin && !glide) continue;
          const from = glide ? null : place(origin, container);
          const to = place(items[index], container);
          if (!to.width || (from && (!from.width || (Math.abs(from.left - to.left) < 1 && Math.abs(from.top - to.top) < 1)))) {
            settle(key);
            continue;
          }
          if (origin) atOnce(origin);
          aim(key, container, items[index], from);
        } else if (glide && (!glide.item.isConnected || !glide.chip.isConnected)) {
          // Drawn again on the way: go on from there.
          aim(key, container, items[index]);
        }
      }
    }
    for (const key of [...running.keys()]) if (!now.has(key)) settle(key);
    known = now;
    groups = found;
  };

  const elements = (nodes) => [...nodes].some((node) => node.nodeType === 1 && !node.matches(OWN));
  new MutationObserver((mutations) => {
    if (mutations.some((mutation) => (mutation.type === "childList"
      ? elements(mutation.addedNodes) || elements(mutation.removedNodes)
      : mutation.attributeName === "hidden" || mutation.target.matches(ITEMS)))) scan();
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"] });
  scan();
}
