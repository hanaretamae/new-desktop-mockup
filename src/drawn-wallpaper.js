// What the wallpapers that are drawn as SVG in Cast Glass have in common
// (horn-wallpaper.js, meadow-wallpaper.js): their still pictures, and the layers
// and the shader for their movement (wallpaper-motion.js).
import { pictureUrl } from "./brand.js";
import { screenSize } from "./wallpaper.js";
import { HORN_FRAGMENT, HORN_LAYERS, hornScene } from "./horn-wallpaper.js";
import { MEADOW_FRAGMENT, MEADOW_LAYERS, meadowScene } from "./meadow-wallpaper.js";
import { washScene } from "./wash-wallpaper.js";

const TONES = ["light", "dark"];
const PICTURE = { width: 2400, height: 1500 };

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
  // Without layers: it does not move.
  wash: { scene: washScene },
};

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

// How each moves. `paint` gives the bitmaps of its layers for the current theme.
export const DRAWN_MOTIONS = Object.fromEntries(Object.entries(DRAWN).filter(([, { layers }]) => layers).map(([id, { scene, layers, fragment }]) => [id, {
  layers,
  fragment: COMMON(layers) + fragment,
  isDark: (app) => toneOf(app) === "dark",
  async paint(app) {
    const size = screenSize();
    const tone = toneOf(app);
    const parts = {};
    for (const name of layers) parts[name] = await createImageBitmap(await raster(scene(tone, name, size), size));
    return parts;
  },
}]));

// Filters are slow to draw again and again, as the overview shows the picture once
// for each workspace. So the one that is the wallpaper is drawn once into pixels
// (--horn-light and so on). That itself takes a while: the others stay SVG, which is
// quick at the size of the little pictures in Settings, until they are chosen.
export function installDrawnPictures(root) {
  for (const [id, { scene }] of Object.entries(DRAWN)) {
    for (const tone of TONES) root.style.setProperty(`--${id}-${tone}`, `url("${URL.createObjectURL(new Blob([scene(tone)], { type: "image/svg+xml" }))}")`);
  }
  const drawn = new Set();
  const draw = async () => {
    const id = root.dataset.wallpaper;
    const tone = toneOf(root);
    const name = `--${id}-${tone}`;
    if (!DRAWN[id] || drawn.has(name)) return;
    drawn.add(name);
    try {
      const canvas = await raster(DRAWN[id].scene(tone, "", PICTURE), PICTURE);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.95));
      if (blob) root.style.setProperty(name, `url("${URL.createObjectURL(blob)}")`);
    } catch {
      // The SVG stays.
    }
  };
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-wallpaper"] });
  draw();
}

// The address of the picture that is the wallpaper now; "" if it is only CSS.
export function wallpaperAddress(app) {
  const { wallpaper } = app.dataset;
  const name = wallpaper === "bloom" ? "--wallpaper-picture" : DRAWN[wallpaper] ? `--${wallpaper}-${toneOf(app)}` : "";
  return name ? app.style.getPropertyValue(name).trim().slice(5, -2) : "";
}
