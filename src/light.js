// A light under the pointer, after the reveal highlight of the early Fluent
// Design: a round light follows the pointer, clipped by the button or item it
// is on, and the edges near it light up, also those of the neighbours.
// Holding the button down spreads the light from the pointer over the whole
// element; letting go draws it back.

import { milliseconds, styleValue } from "./pace.js";

export const LIGHT_RADIUS = 96; // unless the Visual Set says --light-size
const LIGHT_RADIUS_MIN = 30;
// How far from the pointer the edge of a neighbour still lights up.
const LIGHT_REACH = 72; // or --light-near
const LIGHT_NEIGHBOURS = 60;
// A press shorter than this is a click and spreads nothing.
export const LIGHT_HOLD_MS = 130;
// A length of the set in use
const pixels = (name, usual) => {
  const value = parseFloat(styleValue(name));
  return Number.isFinite(value) ? value : usual;
};
// A little longer than it takes to go out
const fadeTime = () => (milliseconds(styleValue("light-out").match(/[\d.]+m?s/)?.[0] ?? "") || 500) + 200;

// Only what reacts to a click or can be taken in the hand; rows and cards that just show something do not
// light up, even if they look like a list.
const ITEMS = [
  "button",
  "[role=button]",
  "[role=option]",
  "[role=menuitem]",
  "a[href]",
  ".browser-tab",
  ".shelf-card",
  ".shelf-clipboard-item",
  ".picture-card", // covers and people that can be turned (picture-card.js)
].join(",");
// A third-party app draws its own feedback, and so does the firmware. Whole workspaces, the bare launcher grip, the Show Desktop edge (which has
// its own light), and switches, whose knob is the feedback.
const EXCLUDED = ".firmware-setup *, .session-firmware *, .boot-menu *, .picture-card.is-still, [data-app-id=blokk] *, [data-app-id=relay] :is(.csd-header, .window-body) *, [data-app-id=tally] *, [data-app-id=burger] .window-body *, .overview-workspace, .launcher-pill, .island-back, .statusbar-show-desktop-edge, .shortcut-backdrop, .mock-toggle, :disabled, [aria-disabled=true]";

// Items whose visible shape is one of their parts: the light goes there.
const SHAPES = { "dock-item": ".app-icon", "session-user": ".user-avatar", "session-round": "i", "picture-card": ".slab-face", "picture-option": ".picture" };

// What is one piece of glass with buttons in it is lit as one piece, wherever the
// pointer is on it: its light goes on beneath the buttons and has no edge at them.
const GROUNDS = ".banner, .notification-row";
// Buttons on it that have a surface, and so a light, of their own.
const ON_GROUND = ".push-button, .tool-button, .notice-more";

export const lightGround = (node) => node?.closest?.(GROUNDS) ?? null;

export function lightHost(target) {
  const name = Object.keys(SHAPES).find((className) => target.classList.contains(className));
  return (name && target.querySelector(SHAPES[name])) || target;
}

export function lightTarget(node) {
  const ground = lightGround(node);
  const item = node?.closest?.(ITEMS) ?? ground;
  if (ground && !item.matches(ON_GROUND)) return ground;
  if (!item || item.matches(EXCLUDED)) return null;
  // The label of a tab is a button of its own; the tab lights up as a whole.
  return item.matches(".browser-tab-main") ? item.closest(".browser-tab") : item;
}

// Where the pointer is in the element (percent, so it also holds for scaled
// and tilted elements; outside of it for a neighbour), how far away it is, the
// radius of the light and the distance to the farthest corner.
export function lightGeometry(rect, size, clientX, clientY, most = LIGHT_RADIUS) {
  const ratio = (value, start, length) => (length > 0 ? (value - start) / length : 0.5);
  const x = ratio(clientX, rect.left, rect.width);
  const y = ratio(clientY, rect.top, rect.height);
  const outside = (value, start, length) => Math.max(start - value, value - start - length, 0);
  return {
    x: x * 100,
    y: y * 100,
    distance: Math.hypot(outside(clientX, rect.left, rect.width), outside(clientY, rect.top, rect.height)),
    radius: Math.round(Math.min(most, Math.max(LIGHT_RADIUS_MIN, Math.max(size.width, size.height) * 0.9))),
    cover: Math.ceil(Math.hypot(Math.max(x, 1 - x) * size.width, Math.max(y, 1 - y) * size.height)),
  };
}

export function installPointerLight(root, isBlocked = () => false) {
  // By item: { host, light }. The one under the pointer is `current`.
  const lights = new Map();
  let current = null;
  let timer = 0;
  let mouse = null;
  let frame = 0;

  const remove = (target) => {
    const { host, light } = lights.get(target);
    lights.delete(target);
    light.classList.remove("is-lit", "is-spread");
    window.setTimeout(() => {
      light.remove();
      if (![...lights.values()].some((entry) => entry.host === host)) host.classList.remove("has-pointer-light");
    }, fadeTime());
  };

  const leave = () => {
    window.clearTimeout(timer);
    current = null;
    mouse = null;
    for (const target of [...lights.keys()]) remove(target);
  };

  const measure = (host, event) =>
    lightGeometry(host.getBoundingClientRect(), { width: host.offsetWidth, height: host.offsetHeight }, event.clientX, event.clientY, pixels("light-size", LIGHT_RADIUS));

  const show = (target, shape, host, near = false) => {
    let entry = lights.get(target);
    // Content that was rendered again has lost its light.
    if (entry && !entry.light.isConnected) {
      lights.delete(target);
      entry = null;
    }
    const isNew = !entry;
    if (isNew) {
      const style = getComputedStyle(host);
      if (style.position === "static") host.classList.add("has-pointer-light");
      const light = document.createElement("pointer-light");
      light.setAttribute("aria-hidden", "true");
      // Out to the outer edge of the border, so the corners match.
      light.style.inset = ["Top", "Right", "Bottom", "Left"].map((side) => `-${style[`border${side}Width`]}`).join(" ");
      host.append(light);
      entry = { host, light };
      lights.set(target, entry);
    }
    const { light } = entry;
    light.style.setProperty("--light-x", `${shape.x}%`);
    light.style.setProperty("--light-y", `${shape.y}%`);
    light.style.setProperty("--light-radius", `${shape.radius}px`);
    light.style.setProperty("--light-cover", `${shape.cover}px`);
    if (isNew) void light.offsetWidth;
    light.classList.toggle("is-near", near);
    light.classList.add("is-lit");
  };

  const follow = (event) => {
    if (isBlocked()) return leave();
    const target = lightTarget(event.target);
    if (!target) return leave();
    if (current !== target) {
      window.clearTimeout(timer);
      lights.get(current)?.light.classList.remove("is-spread");
      current = target;
    }
    const lit = new Set([target]);
    show(target, measure(lightHost(target), event), lightHost(target));
    const ground = lightGround(event.target);
    if (ground && ground !== target) {
      lit.add(ground);
      show(ground, measure(ground, event), ground);
    }
    // Tilted, overlapping thumbnails have no neighbours to light.
    if (!target.matches(".shelf-card")) {
      for (const sibling of [...target.parentElement.children].slice(0, LIGHT_NEIGHBOURS)) {
        if (sibling === target || sibling.matches(GROUNDS) || lightTarget(sibling) !== sibling) continue;
        const host = lightHost(sibling);
        const shape = measure(host, event);
        if (shape.distance > pixels("light-near", LIGHT_REACH) || !host.offsetWidth) continue;
        lit.add(sibling);
        show(sibling, shape, host, true);
      }
    }
    for (const other of [...lights.keys()]) if (!lit.has(other)) remove(other);
  };

  const release = () => {
    window.clearTimeout(timer);
    lights.get(current)?.light.classList.remove("is-spread");
  };

  root.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    follow(event);
    mouse = { clientX: event.clientX, clientY: event.clientY };
  }, { passive: true, capture: true });
  // What scrolls moves on under a resting pointer, and its light with it.
  root.addEventListener("scroll", () => {
    if (!lights.size || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (!mouse) return leave();
      const point = mouse;
      follow({ ...point, target: document.elementFromPoint(point.clientX, point.clientY) });
      mouse = point;
    });
  }, { passive: true, capture: true });
  root.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    follow(event);
    const light = lights.get(current)?.light;
    if (!light) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => light.classList.add("is-spread"), LIGHT_HOLD_MS);
  }, { passive: true, capture: true });
  for (const type of ["pointerup", "pointercancel"]) {
    window.addEventListener(type, (event) => {
      release();
      if (event.pointerType === "touch") leave();
    }, { passive: true, capture: true });
  }
  document.documentElement.addEventListener("pointerleave", leave);
}
