// What the wallpapers that are drawn have in common (horn-, meadow-, pebble-, stage-, stamp- and
// wash-wallpaper.js): their still pictures, and the layers
// and the shader for their movement (wallpaper-motion.js).
import { pictureUrl } from "../design/brand.js";
import { screenSize } from "./wallpaper.js";
import { HORN_FRAGMENT, HORN_LAYERS, hornScene } from "./horn-wallpaper.js";
import { MEADOW_FRAGMENT, MEADOW_LAYERS, meadowScene } from "./meadow-wallpaper.js";
import { PEBBLE_FRAGMENT, PEBBLE_LAYERS, pebbleScene } from "./pebble-wallpaper.js";
import { STAGE_FRAGMENT, STAGE_LAYERS, stageScene } from "./stage-wallpaper.js";
import { STAMP_FRAGMENT, STAMP_LAYERS, stampScene } from "./stamp-wallpaper.js";
import { WASH_FRAGMENT, WASH_LAYERS, washDots, washOx } from "./wash-wallpaper.js";

const TONES = ["light", "dark"];
const PICTURE = { width: 2400, height: 1500 };
const PAINTED = { width: 1920, height: 1200 };
const SMALL = { width: 480, height: 300 };
const RESIZE_DELAY = 400;

// All are drawn on 1600 by 1000 and cover the screen. `scene()` is the place in
// the drawing, `pick` the colour of a layer there. Colours carry their alpha.
const COMMON = (layers) => `
precision highp float;
${["still", ...layers].map((name) => `uniform sampler2D ${name};`).join("\n")}
uniform vec2 size;
uniform vec2 look;
uniform float time;
uniform float amount;
uniform float dark;
varying vec2 place;
float unit() { return max(size.x / 1600.0, size.y / 1000.0); }
vec2 scene() { return (place - 0.5) * size / unit() + vec2(800.0, 500.0); }
vec4 pick(sampler2D layer, vec2 at) { return texture2D(layer, (at - vec2(800.0, 500.0)) * unit() / size + 0.5); }
vec3 over(vec3 below, vec4 above) { return below * (1.0 - above.a) + above.rgb; }
void finish(vec3 color) { gl_FragColor = vec4(mix(texture2D(still, place).rgb, color, smoothstep(0.0, 0.05, amount)), 1.0); }
`;

const DRAWN = {
  horn: { scene: hornScene, layers: HORN_LAYERS, fragment: HORN_FRAGMENT },
  meadow: { scene: meadowScene, layers: MEADOW_LAYERS, fragment: MEADOW_FRAGMENT },
  // `dots`: it is drawn for the size of the screen, so that no dot is blurred or cut.
  weave: { scene: stampScene, layers: STAMP_LAYERS, fragment: STAMP_FRAGMENT, dots: true },
  // `painted`: worked out dot by dot; the SVG is only what lies on it, on simple tones at first.
  wash: { scene: (tone, name, size) => washOx(tone, size, !name), layers: WASH_LAYERS, fragment: WASH_FRAGMENT, painted: (tone, name, size) => (name === "ox" ? null : washDots(name, tone, size)), over: washOx },
  stage: { scene: stageScene, layers: STAGE_LAYERS, fragment: STAGE_FRAGMENT },
  pebbles: { scene: pebbleScene, layers: PEBBLE_LAYERS, fragment: PEBBLE_FRAGMENT },
};

const cssSize = () => ({ width: window.innerWidth, height: window.innerHeight });
const toneOf = (app) => (app.dataset.theme === "light" ? "light" : "dark");

async function raster(svg, { width, height }) {
  const picture = new Image();
  picture.src = pictureUrl(svg).slice(5, -2);
  await picture.decode();
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  canvas.getContext("2d").drawImage(picture, 0, 0, width, height);
  return canvas;
}

// The picture of a painted one with what lies on it
async function painting({ painted, over }, tone, size) {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, size);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(await painted(tone, "whole", size), 0, 0);
  ctx.drawImage(await raster(over(tone, size), size), 0, 0);
  return canvas;
}
const blobOf = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.95));

// How each moves. `paint` gives the bitmaps of its layers for the current theme.
export const DRAWN_MOTIONS = Object.fromEntries(Object.entries(DRAWN).map(([id, { scene, layers, fragment, dots, painted }]) => [id, {
  layers,
  fragment: COMMON(layers) + fragment,
  isDark: (app) => toneOf(app) === "dark",
  async paint(app) {
    const size = screenSize();
    const drawn = dots ? cssSize() : size;
    const tone = toneOf(app);
    const parts = {};
    for (const name of layers) parts[name] = await createImageBitmap(await (painted?.(tone, name, size) ?? raster(scene(tone, name, drawn), size)));
    return parts;
  },
}]));

// Filters are slow to draw again and again, as the overview shows the picture once
// for each workspace. So the one that is the wallpaper is drawn once into pixels
// (--horn-light and so on). That itself takes a while: the others stay SVG, which is
// quick at the size of the little pictures in Settings, until they are chosen.
export function installDrawnPictures(root) {
  const show = (name, blob) => {
    const before = root.style.getPropertyValue(name).trim().slice(5, -2);
    root.style.setProperty(name, `url("${URL.createObjectURL(blob)}")`);
    // Whoever is reading the old one has it by then.
    if (before) window.setTimeout(() => URL.revokeObjectURL(before), 10000);
  };
  const drawn = new Set();
  const sketch = (id) => {
    for (const tone of TONES) {
      const name = `--${id}-${tone}`;
      drawn.delete(name);
      show(name, new Blob([DRAWN[id].scene(tone, "", DRAWN[id].dots && cssSize() || undefined)], { type: "image/svg+xml" }));
    }
  };
  Object.keys(DRAWN).forEach(sketch);
  // For the little pictures in Settings, one after the other, unless the large one is there by then
  const paintSmall = async () => {
    for (const [id, entry] of Object.entries(DRAWN)) for (const tone of entry.painted ? TONES : []) {
      const blob = await blobOf(await painting(entry, tone, SMALL), "image/webp");
      if (blob && !drawn.has(`--${id}-${tone}`)) show(`--${id}-${tone}`, blob);
    }
  };
  const draw = async () => {
    const id = root.dataset.wallpaper;
    const tone = toneOf(root);
    const name = `--${id}-${tone}`;
    if (!DRAWN[id] || drawn.has(name)) return;
    drawn.add(name);
    const { scene, dots, painted } = DRAWN[id];
    const { innerWidth, innerHeight } = window;
    try {
      const canvas = await (painted ? painting(DRAWN[id], tone, PAINTED) : dots ? raster(scene(tone, "", cssSize()), screenSize()) : raster(scene(tone, "", PICTURE), PICTURE));
      const blob = await blobOf(canvas, dots ? "image/png" : "image/webp");
      if (blob && (!dots || (innerWidth === window.innerWidth && innerHeight === window.innerHeight))) show(name, blob);
    } catch {
      // The SVG stays.
    }
  };
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-wallpaper"] });
  let timer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      Object.keys(DRAWN).filter((id) => DRAWN[id].dots).forEach(sketch);
      draw();
    }, RESIZE_DELAY);
  });
  draw();
  paintSmall().catch(() => {}); // the simple tones stay
}

// The address of the picture that is the wallpaper now; "" if it is only CSS.
export function wallpaperAddress(app) {
  const { wallpaper } = app.dataset;
  const name = wallpaper === "bloom" ? "--wallpaper-picture" : DRAWN[wallpaper] ? `--${wallpaper}-${toneOf(app)}` : "";
  return name ? app.style.getPropertyValue(name).trim().slice(5, -2) : "";
}
