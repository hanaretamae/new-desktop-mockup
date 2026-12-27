// Whether what lies directly on the wallpaper is black or white: the status bar
// the switcher over a shelf
// and the pill of the launcher. The wallpaper is looked at where they lie, not
// guessed from the theme. Each third of the status bar has an ink of its own, as a
// picture can be bright on one side and dark on the other.
import { wallpaperAddress } from "./drawn-wallpaper.js";
import { relativeLuminance } from "../design/color.js";
import { backgroundPicture, drawCovering, loadPicture } from "./scenery.js";

const WHITE = 1;
const BLACK = relativeLuminance({ r: 19, g: 28, b: 46 }); // the dark ink, #131c2e
const WIDE = 320; // the wallpaper is looked at this small

// "light" or "dark": the ink with the higher contrast on pixels [r, g, b, a, …].
// Contrasts are ratios, so it is their logarithms that are averaged.
export function inkOn(pixels) {
  let sum = 0;
  for (let at = 0; at < pixels.length; at += 4) sum += Math.log(relativeLuminance({ r: pixels[at], g: pixels[at + 1], b: pixels[at + 2] }) + 0.05);
  const middle = (Math.log(WHITE + 0.05) + Math.log(BLACK + 0.05)) / 2;
  return sum / (pixels.length / 4) < middle ? "light" : "dark";
}

// Where to look, in pixels of the screen. The thirds stay the same whatever the
// status bar shows, so that a longer title never changes the ink.
export function inkAreas(width, height, bar, pill) {
  const third = width / 3;
  return {
    left: { x: 0, y: 0, width: third, height: bar },
    center: { x: third, y: 0, width: third, height: bar },
    right: { x: 2 * third, y: 0, width: third, height: bar },
    pill: { x: (width - pill.width) / 2, y: height - pill.height, ...pill },
  };
}

// Returns what tells the ink for an area of the screen.
async function look(wallpaper, drawn) {
  const { innerWidth, innerHeight } = window;
  const pictures = [await loadPicture(backgroundPicture(getComputedStyle(wallpaper), innerWidth, innerHeight))];
  if (drawn) pictures.push(await loadPicture(drawn));
  const scale = WIDE / innerWidth;
  const canvas = Object.assign(document.createElement("canvas"), { width: WIDE, height: Math.max(1, Math.round(innerHeight * scale)) });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  for (const picture of pictures) drawCovering(context, picture, canvas.width, canvas.height);
  return (area) => {
    const [x, y] = [Math.floor(area.x * scale), Math.min(canvas.height - 1, Math.floor(area.y * scale))];
    const [width, height] = [Math.max(1, Math.round(area.width * scale)), Math.max(1, Math.min(canvas.height - y, Math.round(area.height * scale)))];
    return inkOn(context.getImageData(x, y, width, height).data);
  };
}

// Sets `data-ink` on the three zones of `statusbar` and on `launcher`. `usual()` is
// the ink that suits the theme and the wallpaper as a whole: it is taken until the
// picture has been looked at, and in the overview, which veils it. `covered()` is the
// ink for the pill while a window lies behind it, and `merged()` that of the bar over a maximized window, if it is not that of the theme. Returns the ink for any other area that shows the wallpaper.
export function installBackdropInk({ app, wallpaper, statusbar, launcher, usual, covered, merged = () => null }) {
  const known = new Map();
  let inks = null; // { at(area), left, center, right, pill }
  let shown = "";

  const set = (element, ink) => {
    if (element.dataset.ink !== ink) element.dataset.ink = ink;
  };
  const show = () => {
    // A maximized window or, without transparency, the bar itself is the ground.
    const over = statusbar.dataset.merged === "true";
    const solid = over || app.classList.contains("no-transparency");
    const seen = app.classList.contains("is-overview") ? null : inks;
    const themed = (over && merged()) || (app.dataset.theme === "light" ? "dark" : "light");
    for (const zone of statusbar.querySelectorAll("[data-status-zone]")) set(zone, solid ? themed : seen?.[zone.dataset.statusZone] || usual());
    // The button that shows the desktop stands beside the zone at the right.
    const end = statusbar.querySelector(".statusbar-show-desktop-edge");
    if (end) set(end, solid ? themed : seen?.right || usual());
    set(launcher, app.classList.contains("has-hidden-launcher") ? covered() : seen?.pill || usual());
  };
  const update = () => {
    const drawn = wallpaperAddress(app) || null;
    const { innerWidth, innerHeight } = window;
    const bar = statusbar.offsetHeight;
    const key = [app.dataset.theme, app.dataset.wallpaper, drawn, innerWidth, innerHeight, bar].join("|");
    if (key !== shown) {
      shown = key;
      inks = known.get(key) || null;
      if (!inks) {
        look(wallpaper, drawn).then((at) => {
          const areas = inkAreas(innerWidth, innerHeight, bar, { width: 100, height: 16 });
          const found = { at, ...Object.fromEntries(Object.entries(areas).map(([name, area]) => [name, at(area)])) };
          known.set(key, found);
          if (key !== shown) return;
          inks = found;
          show();
        }, () => {}); // The usual ink stays.
      }
    }
    show();
  };

  const watcher = new MutationObserver(update);
  watcher.observe(app, { attributes: true, attributeFilter: ["data-theme", "data-wallpaper", "class", "style"] });
  watcher.observe(statusbar, { attributes: true, attributeFilter: ["data-merged"] });
  watcher.observe(launcher, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", update);
  update();
  return (area) => inks?.at(area) ?? usual();
}
