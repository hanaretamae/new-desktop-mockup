// How the whole screen changes its look, be it the theme or the wallpaper: the new
// one spreads like light from where it was chosen. The browser holds a picture of
// the old screen meanwhile (View Transitions); without that, or without motion,
// the change is immediate. A new language always changes at once.

import { shapePolygon } from "./shapes.js";

// How far the light has to go from a point to fill the screen.
export function reach(x, y, width, height) {
  return Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
}

let latest = 0;

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// Whether the screen keeps up again: the last frames each took no longer than `most` milliseconds.
export const isCalm = (frames, most = 50, count = 3) => frames.length >= count && frames.slice(-count).every((time) => time <= most);

async function untilCalm(limit = 2000) {
  const frames = [];
  const start = performance.now();
  for (let last = start; !isCalm(frames) && last - start < limit;) {
    await nextFrame();
    const now = performance.now();
    frames.push(now - last);
    last = now;
  }
}

let curtain = null;

const CURTAIN_PARTS = ["ground", "ink", "sheet", "sheet-edge", "round", "groove", "groove-edge", "sign"].map((name) => `--curtain-${name}`);

// A new design draws everything again, which takes the browser a while. A screen with `text` and the `sign` for
// waiting lies over it meanwhile, in the design that is left. It is no part of `app` and takes the values from it
// beforehand, so that it does not change with the design. `calm`: it comes and goes at once, `still`: the sign too
// stands still. Resolves to false if one is already under way.
export async function changeBehindCurtain(change, { app, text, sign = "ring", calm = false, still = false } = {}) {
  if (curtain) return false;
  if (document.hidden) {
    await change();
    return true;
  }
  const own = document.createElement("div");
  curtain = own;
  own.className = still ? "change-curtain is-still" : "change-curtain";
  own.dataset.sign = sign;
  own.setAttribute("role", "status");
  const look = getComputedStyle(app);
  for (const name of CURTAIN_PARTS) own.style.setProperty(name, look.getPropertyValue(name));
  own.style.fontFamily = look.getPropertyValue("--font-display");
  own.style.colorScheme = look.colorScheme;
  const waits = document.createElement("i");
  const moves = waits.appendChild(document.createElement("b"));
  if (sign === "shape") moves.style.clipPath = shapePolygon("cookie9");
  const sheet = document.createElement("div");
  sheet.append(waits, Object.assign(document.createElement("span"), { textContent: text }));
  own.append(sheet);
  const fade = (from, to, duration) => own.animate([{ opacity: from }, { opacity: to }], { duration: calm ? 0 : duration, easing: "ease-out", fill: "both" }).finished;
  const hold = (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  window.addEventListener("keydown", hold, true);
  document.body.append(own);
  try {
    await fade(0, 1, 160);
    await nextFrame();
    await nextFrame();
    // Long enough to be read, however quick the change is
    await Promise.all([Promise.resolve(change()).then(() => untilCalm()), new Promise((resolve) => setTimeout(resolve, 600))]);
    await fade(1, 0, 260);
  } finally {
    window.removeEventListener("keydown", hold, true);
    own.remove();
    curtain = null;
  }
  return true;
}

// Resolves when the new look fills the screen.
export async function changeWithWave(app, change, { anchor, calm = false } = {}) {
  if (calm || typeof document.startViewTransition !== "function" || document.hidden) {
    change();
    return;
  }
  const box = anchor?.isConnected ? anchor.getBoundingClientRect() : null;
  const { innerWidth: width, innerHeight: height } = window;
  const x = box?.width ? box.left + box.width / 2 : width / 2;
  const y = box?.width ? box.top + box.height / 2 : height / 2;
  latest += 1;
  const own = latest;
  const root = document.documentElement;
  root.style.setProperty("--wave-x", `${x}px`);
  root.style.setProperty("--wave-y", `${y}px`);
  root.style.setProperty("--wave-reach", `${reach(x, y, width, height)}px`);
  root.dataset.changing = "";
  const light = document.createElement("i");
  light.className = "change-light";
  light.setAttribute("aria-hidden", "true");
  const transition = document.startViewTransition(() => {
    change();
    app.append(light);
  });
  // A skipped transition has still changed everything.
  transition.ready.catch(() => {});
  await transition.finished.catch(() => {});
  light.remove();
  // A later one may be under way.
  if (own === latest) delete root.dataset.changing;
}
