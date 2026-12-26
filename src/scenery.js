// Scenery Glass: looks like Transition Glass, but shows the wallpaper alone. It is
// blurred once, as much as the glass does at its edge, on the way in and in the
// middle, instead of blurring what lies behind the windows again and again. The
// stylesheet lays the three pictures over each other in .window-scenery.
import { wallpaperAddress } from "./drawn-wallpaper.js";

// The more a picture is blurred, the smaller it can be. `blur` is in pixels of
// the screen and follows the filter #transition-glass in index.html.
export const SCENERY_STEPS = [
  { name: "edge", blur: 2, scale: 0.5 },
  { name: "middle", blur: 5, scale: 0.34 },
  { name: "strong", blur: 17, scale: 0.16 },
];
const COLORS = "saturate(1.9) brightness(1.05)"; // as the glass
const PARTS = ["background-color", "background-image", "background-position", "background-size", "background-repeat"];

export const WINDOW_MATERIALS = [["glass", "Transition Glass"], ["light", "Light Glass"], ["scenery", "Scenery Glass"], ["basic", "Basic"]];
export const windowMaterial = (value) => (WINDOW_MATERIALS.some(([id]) => id === value) ? value : "glass");

export const scenerySize = ({ blur, scale }, width, height) => ({ width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)), blur: +(blur * scale).toFixed(2) });

export const pictureAddress = (value) => value.match(/^url\("?([^")]+)"?\)$/)?.[1] || null;

// A CSS background as a picture that a canvas can draw
export function backgroundPicture(style, width, height) {
  const look = PARTS.map((name) => `${name}:${style.getPropertyValue(name)}`).join(";").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;${look}"></div></foreignObject></svg>`)}`;
}

export async function loadPicture(address) {
  const picture = new Image();
  picture.src = address;
  await picture.decode();
  return picture;
}

// As `background-size: cover`, in the middle
export function drawCovering(context, picture, width, height) {
  const size = Math.max(width / picture.width, height / picture.height);
  const [across, down] = [picture.width * size, picture.height * size];
  context.drawImage(picture, (width - across) / 2, (height - down) / 2, across, down);
}

async function paint(wallpaper, drawn) {
  const { innerWidth, innerHeight } = window;
  const pictures = [await loadPicture(backgroundPicture(getComputedStyle(wallpaper), innerWidth, innerHeight))];
  if (drawn) pictures.push(await loadPicture(drawn));
  return Promise.all(SCENERY_STEPS.map((step) => paintStep(pictures, scenerySize(step, innerWidth, innerHeight))));
}

// Larger than the canvas, as the blur would fade its edges. `part` is the part of
// the source to take, if not all of it.
function drawBlurred(canvas, source, blur, part = []) {
  const context = canvas.getContext("2d");
  const over = 2 * blur;
  context.filter = `blur(${blur}px) ${COLORS}`;
  context.drawImage(source, ...part, -over, -over, canvas.width + 2 * over, canvas.height + 2 * over);
}

async function paintStep(pictures, { width, height, blur }) {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  const whole = document.createElement("canvas");
  Object.assign(whole, { width, height });
  for (const picture of pictures) drawCovering(whole.getContext("2d"), picture, width, height);
  drawBlurred(canvas, whole, blur);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve));
  return URL.createObjectURL(blob);
}

// `app` carries data-window-material (data-own-material: own-theme.js), data-theme and data-wallpaper, and gets
// --scenery-edge, --scenery-middle and --scenery-strong. Until then the window is solid.
export function installScenery(app, wallpaper) {
  const pictures = new Map();
  let shown = "";

  const update = async () => {
    if (app.dataset.windowMaterial !== "scenery" && app.dataset.ownMaterial !== "scenery") return;
    const drawn = wallpaperAddress(app) || null;
    const key = [app.dataset.theme, app.dataset.wallpaper, drawn, window.innerWidth, window.innerHeight].join("|");
    if (key === shown) return;
    shown = key;
    if (!pictures.has(key)) pictures.set(key, paint(wallpaper, drawn).catch(() => null));
    const addresses = await pictures.get(key);
    if (key !== shown) return;
    if (!addresses) pictures.delete(key);
    SCENERY_STEPS.forEach(({ name }, index) => {
      if (addresses) app.style.setProperty(`--scenery-${name}`, `url("${addresses[index]}")`);
      else app.style.removeProperty(`--scenery-${name}`);
    });
  };

  new MutationObserver(update).observe(app, { attributes: true, attributeFilter: ["data-window-material", "data-own-material", "data-theme", "data-wallpaper", "class", "style"] });
  window.addEventListener("resize", update);
  update();
}

// ---------- While the wallpaper moves ----------
// Blurring it anew for every window and frame would cost what Scenery Glass is
// there to save. So a film of it is made a little ahead of time: five pictures a
// second, each blurred once for all windows. In between, one fades into the next.
export const FILM_STEP = 0.2; // seconds between two pictures
const AHEAD = 1.5; // pictures that lie ready

// The time of the picture to make next, or null while enough are ready
export function nextPicture(last, time) {
  if (last === undefined) return time;
  if (last >= time + FILM_STEP * AHEAD) return null;
  return Math.max(last, time) + FILM_STEP;
}

// Which two pictures show at a time, and how far the second has come
export function shownPictures(times, time) {
  const after = times.findIndex((at) => at > time);
  if (after < 0) return { from: times.length - 1, to: times.length - 1, mix: 0 };
  if (!after) return { from: 0, to: 0, mix: 0 };
  return { from: after - 1, to: after, mix: (time - times[after - 1]) / (times[after] - times[after - 1]) };
}

export function createSceneryFilm(app) {
  let film = []; // { time, steps }: a canvas for each of SCENERY_STEPS
  let spare = [];
  let panes = [];
  let looked = 0;
  let size = "";

  const makeSteps = () => SCENERY_STEPS.map((step) => {
    const { width, height, blur } = scenerySize(step, window.innerWidth, window.innerHeight);
    return { canvas: Object.assign(document.createElement("canvas"), { width, height }), blur };
  });

  const clear = () => {
    if (!film.length && !panes.length) return;
    film = [];
    spare = [];
    for (const pane of app.querySelectorAll(".window-scenery")) {
      pane.style.removeProperty("--wallpaper-drift");
      for (const canvas of pane.querySelectorAll("canvas")) canvas.remove();
    }
    panes = [];
  };

  return {
    clear,
    // Windows have come or gone, so the next look is due at once.
    lookAgain() {
      looked = -Infinity;
    },
    // Whether there is a window that shows it. Looked up now and then.
    wanted(now) {
      if (now - looked > 250) {
        looked = now;
        const scenery = app.dataset.windowMaterial === "scenery" || app.dataset.ownMaterial === "scenery" || app.querySelector("[data-own-material=scenery]");
        panes = scenery ? [...app.querySelectorAll(".window > .window-glass > .window-scenery")].filter((pane) => pane.checkVisibility()) : [];
      }
      if (size !== `${window.innerWidth} ${window.innerHeight}`) {
        clear();
        size = `${window.innerWidth} ${window.innerHeight}`;
        looked = 0;
      }
      if (!panes.length) clear();
      return panes.length > 0;
    },
    due: (time) => nextPicture(film.at(-1)?.time, time),
    // `part` of `source` is the wallpaper as it will be at `time`.
    take(time, source, part) {
      const steps = spare.pop() || makeSteps();
      for (const { canvas, blur } of steps) drawBlurred(canvas, source, blur, part);
      film.push({ time, steps });
    },
    // What was made ahead no longer comes true.
    forget(time) {
      while (film.length > 1 && film.at(-1).time > time) spare.push(film.pop().steps);
    },
    show(time) {
      if (!film.length) return;
      const { from, to, mix } = shownPictures(film.map((picture) => picture.time), time);
      for (const pane of panes) {
        [...pane.children].forEach((layer, index) => {
          let canvas = layer.firstElementChild;
          const { width, height } = film[from].steps[index].canvas;
          if (!canvas) layer.append(canvas = Object.assign(document.createElement("canvas"), { width, height }));
          const context = canvas.getContext("2d", { alpha: false });
          context.globalAlpha = 1;
          context.drawImage(film[from].steps[index].canvas, 0, 0);
          if (!mix) return;
          context.globalAlpha = mix;
          context.drawImage(film[to].steps[index].canvas, 0, 0);
        });
      }
      for (const { steps } of film.splice(0, from)) spare.push(steps);
    },
    // Without WebGL the wallpaper drifts as a whole, and so do the pictures.
    drift(transform) {
      for (const pane of panes) pane.style.setProperty("--wallpaper-drift", transform);
    },
  };
}
