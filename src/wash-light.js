// The light of the Wash wallpaper (wash-wallpaper.js), worked out dot by dot, without the DOM: an aurora
// that never was, seen by day through a lens that is out of focus and lets in too much light. Tall curtains
// hang from the upper edge. One side of a fold is drawn together, the other runs out softly; downwards all
// of them dissolve in a white that is too bright to have a colour. There is no line and no grain in it.

// A band at the upper edge, then nearly nothing; `clouds`: [x, y, how far across, how far down, colour, how much]
const SKIES = {
  light: {
    top: [62, 104, 206], under: [170, 194, 250], air: [240, 245, 255], low: [214, 228, 254],
    clouds: [[0.4, 0.66, 0.27, 0.22, [184, 210, 253], 0.75], [-0.03, 0.62, 0.17, 0.3, [142, 172, 247], 0.85], [1.04, 0.72, 0.2, 0.34, [176, 200, 252], 0.7], [0.14, 0.97, 0.24, 0.14, [226, 226, 254], 0.7]],
    core: [[0.67, 0.9, 0.3, 0.36, [255, 255, 255], 1], [0.2, 0.52, 0.2, 0.17, [255, 255, 255], 0.42]],
  },
  dark: {
    top: [20, 48, 124], under: [14, 32, 84], air: [9, 17, 42], low: [10, 20, 50],
    clouds: [[0.4, 0.66, 0.27, 0.22, [15, 34, 80], 0.8], [-0.03, 0.62, 0.17, 0.3, [24, 56, 132], 0.75], [1.04, 0.72, 0.2, 0.34, [18, 42, 102], 0.7]],
    core: [[0.67, 0.92, 0.3, 0.3, [54, 98, 186], 0.55]],
  },
};
// The colours of the curtains: three depths of the one blue, and the amber and the peach of the logo
const COLORS = {
  light: { deep: [52, 100, 212], blue: [98, 146, 240], pale: [164, 190, 252], amber: [255, 206, 128], peach: [255, 204, 194] },
  dark: { deep: [40, 92, 214], blue: [66, 124, 236], pale: [48, 76, 172], amber: [226, 158, 74], peach: [190, 112, 122] },
};
// Each: where it hangs, how it leans and bows on its way down, how broad it is, to which side it is drawn
// together (-1 left, 1 right) and how sharply, how far down it reaches, how much there is of it
const CURTAINS = [
  { color: "pale", at: 0.08, lean: -0.16, bow: 0.2, broad: 0.2, side: -1, tight: 0.55, reach: 1.05, much: 0.6 },
  { color: "blue", at: 0.29, lean: 0.26, bow: -0.42, broad: 0.2, side: 1, tight: 0.2, reach: 0.95, much: 0.72 },
  { color: "deep", at: 0.32, lean: 0.27, bow: -0.44, broad: 0.09, side: 1, tight: 0.42, reach: 0.72, much: 0.5 },
  { color: "pale", at: 0.43, lean: 0.12, bow: -0.06, broad: 0.1, side: -1, tight: 0.9, reach: 0.62, much: 0.55 },
  { color: "blue", at: 0.505, lean: -0.02, bow: 0.3, broad: 0.15, side: -1, tight: 0.2, reach: 0.98, much: 0.7 },
  { color: "deep", at: 0.52, lean: -0.02, bow: 0.32, broad: 0.07, side: -1, tight: 0.4, reach: 0.66, much: 0.4 },
  { color: "peach", at: 0.632, lean: 0, bow: 0.33, broad: 0.042, side: 1, tight: 0.8, reach: 0.8, much: 0.44 },
  { color: "amber", at: 0.672, lean: 0.01, bow: 0.34, broad: 0.028, side: 1, tight: 0.55, reach: 0.7, much: 0.5 },
  { color: "pale", at: 0.71, lean: 0.02, bow: 0.34, broad: 0.15, side: -1, tight: 0.24, reach: 0.9, much: 0.6 },
];

const soft = (from, to, value) => {
  const way = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return way * way * (3 - 2 * way);
};
const cloudAt = ([x, y, across, down, , much], u, v) => much * Math.exp(-(((u - x) / across) ** 2) - ((v - y) / down) ** 2);

// How much of a curtain is at a place: its fold, a few broad rays in it, and how it dissolves
function curtainAt({ at, lean, bow, broad, side, tight, reach, much }, u, v, index) {
  const way = Math.max(0, v);
  const wide = broad * (0.75 + 0.7 * way);
  const off = ((u - at - lean * way - bow * way * way) / wide) * side;
  const fold = Math.exp(-((off > 0 ? off / tight : off) ** 2));
  if (fold < 0.002) return 0;
  const rays = 0.86 + Math.min(1, broad / 0.15) * (0.1 * Math.sin(off * 4.3 + index * 2.3 + v * 1.7) + 0.04 * Math.sin(off * 8.1 + index * 4.1 - v * 2.9));
  const hem = reach * (1 + 0.1 * Math.sin(u * 17 + index * 1.9));
  return much * fold * rays * (1 - soft(hem * 0.1, hem, v)) ** 1.2;
}

// So that no steps are seen in such soft tones: less than one of 255, never the same beside each other
const scatter = (x, y) => {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return value - Math.floor(value) - 0.5;
};

// The picture as red, green, blue and alpha, on 1600 by 1000, cut to cover the size. `layer` is "whole", or
// for the movement "sky" or "veil", the curtains alone. `top` and `bottom` are the rows of a part of it, as
// several helpers work at once.
export function washLight(tone, width, height, { layer = "whole", top = 0, bottom = height } = {}) {
  const out = new Uint8ClampedArray(width * (bottom - top) * 4);
  const sky = SKIES[tone];
  const unit = Math.max(width / 1600, height / 1000);
  const lights = [...sky.clouds, ...sky.core];
  const color = [0, 0, 0];
  const over = (other, much) => {
    for (let part = 0; part < 3; part += 1) color[part] += (other[part] - color[part]) * much;
  };
  for (let row = top, at = 0; row < bottom; row += 1) {
    const v = ((row + 0.5 - height / 2) / unit + 500) / 1000;
    for (let column = 0; column < width; column += 1, at += 4) {
      const u = ((column + 0.5 - width / 2) / unit + 800) / 1600;
      let alpha = 1;
      if (layer === "veil") {
        color.fill(0);
        alpha = 0;
      } else {
        const sag = v + 0.035 * Math.sin(u * 4.4 + 0.6) + 0.018 * Math.sin(u * 9.7 + 2) + 0.09 * soft(0.62, 0.95, u);
        for (let part = 0; part < 3; part += 1) color[part] = sky.top[part];
        over(sky.under, soft(-0.04, 0.15, sag));
        over(sky.air, soft(0.06, 0.32, sag));
        over(sky.low, soft(0.45, 1.1, sag));
        for (const cloud of lights) over(cloud[4], cloudAt(cloud, u, v));
      }
      if (layer !== "sky") CURTAINS.forEach((curtain, index) => {
        let much = curtainAt(curtain, u, v, index);
        // Where it is too bright the colour is gone.
        for (const core of sky.core) much *= 1 - 0.85 * cloudAt(core, u, v);
        if (much <= 0) return;
        const own = COLORS[tone][curtain.color];
        const sum = alpha + much * (1 - alpha);
        for (let part = 0; part < 3; part += 1) color[part] += (own[part] - color[part]) * (much / sum);
        alpha = sum;
      });
      const loose = scatter(column, row);
      for (let part = 0; part < 3; part += 1) out[at + part] = color[part] + loose;
      out[at + 3] = alpha * 255 + (layer === "veil" ? loose : 0);
    }
  }
  return out;
}
