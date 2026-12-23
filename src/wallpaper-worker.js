// Paints the Aurora wallpaper away from the page, so that nothing stutters.
// Gets { size, colors: [a palette per picture] }, answers with a blob each.
// With `parts` it answers for the first palette with what moves on its own
// behind the sign-in: { plate, flower, shade } as bitmaps.
import { auroraScene, renderSculpture, rgb, sculptureMesh } from "./prism-wallpaper.js";

const cssColor = (value, alpha = 1) => {
  const [red, green, blue] = rgb(value).map((part) => Math.round(part * 255));
  return `rgb(${red} ${green} ${blue} / ${alpha})`;
};

function radialWash(ctx, width, height, [x, y, radius, color, alpha]) {
  const glow = ctx.createRadialGradient(width * x, height * y, 0, width * x, height * y, Math.max(width, height) * radius);
  glow.addColorStop(0, cssColor(color, alpha));
  glow.addColorStop(0.48, cssColor(color, alpha * 0.42));
  glow.addColorStop(1, cssColor(color, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
}

// Quiet colour in the sky, with Aoi Yumemiya's ice aqua in the lead and the
// periwinkle, blush, mint and lemon accents gathering around the ribbons.
function paintPrismAtmosphere(ctx, size, colors, dark) {
  const { width, height } = size;
  const washes = [
    [0.04, -0.08, 0.78, colors.ice, dark ? 0.12 : 0.48],
    [0.96, 0.12, 0.56, colors.blush, dark ? 0.13 : 0.2],
    [0.06, 0.88, 0.58, colors.mint, dark ? 0.1 : 0.2],
    [0.88, 0.86, 0.54, colors.under, dark ? 0.17 : 0.14],
  ];
  ctx.save();
  ctx.globalCompositeOperation = dark ? "screen" : "source-over";
  for (const wash of washes) radialWash(ctx, width, height, wash);
  ctx.restore();
}

function paintRibbon(ctx, size, colors, ribbon, dark) {
  const { width, height } = size;
  const unit = Math.min(width, height);
  const path = new Path2D(ribbon.path);
  const pass = (offset, lineWidth, alpha, blur, specular = false) => {
    const gradient = ctx.createLinearGradient(0, height * 0.16, width, height * 0.76);
    const stops = specular
      ? [[0, "ice", 0], [0.24, "ice", 0.9], [0.5, "bright", 0.62], [0.76, "blush", 0.54], [1, "mint", 0]]
      : ribbon.stops;
    for (const [at, name, strength] of stops) gradient.addColorStop(at, cssColor(colors[name], strength));
    ctx.save();
    ctx.translate(0, offset);
    ctx.globalCompositeOperation = dark ? "screen" : "source-over";
    ctx.globalAlpha = alpha;
    ctx.filter = blur ? `blur(${Math.max(8, Math.round(blur))}px)` : "none";
    ctx.strokeStyle = gradient;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(path);
    ctx.restore();
  };

  // A soft transmitted halo, the acrylic body, then its two refracting rims.
  pass(0, ribbon.width * 1.5, dark ? 0.12 : 0.08, unit * 0.035);
  pass(0, ribbon.width, dark ? 0.42 : 0.34, 0);
  pass(-ribbon.width * 0.34, Math.max(1.2, unit * 0.006), dark ? 0.5 : 0.4, 0, true);
  pass(ribbon.width * 0.34, Math.max(1, unit * 0.004), dark ? 0.22 : 0.16, 0, true);
}

function paintPearl(ctx, size, colors, pearl, dark) {
  const unit = Math.min(size.width, size.height);
  const { x, y, radius: r } = pearl;
  const [ice, body, under, blush] = pearl.colors.map((name) => colors[name]);
  ctx.save();

  const shadow = ctx.createRadialGradient(x, y + r * 0.58, 0, x, y + r * 0.58, r * 1.3);
  shadow.addColorStop(0, cssColor(colors["sky-0"], dark ? 0.26 : 0.16));
  shadow.addColorStop(1, cssColor(colors["sky-0"], 0));
  ctx.fillStyle = shadow;
  ctx.fillRect(x - r * 1.5, y - r, r * 3, r * 3);

  ctx.globalCompositeOperation = dark ? "screen" : "source-over";
  ctx.globalAlpha = dark ? 0.86 : 0.74;
  const glass = ctx.createRadialGradient(x - r * 0.36, y - r * 0.4, r * 0.04, x, y, r * 1.08);
  glass.addColorStop(0, cssColor(ice, 0.96));
  glass.addColorStop(0.26, cssColor(ice, 0.78));
  glass.addColorStop(0.54, cssColor(body, 0.54));
  glass.addColorStop(0.82, cssColor(under, 0.48));
  glass.addColorStop(1, cssColor(blush, 0.5));
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  const rim = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  rim.addColorStop(0, cssColor(ice, 0.96));
  rim.addColorStop(0.36, cssColor(body, 0.68));
  rim.addColorStop(0.7, cssColor(blush, 0.62));
  rim.addColorStop(1, cssColor(ice, 0.74));
  ctx.globalAlpha = dark ? 0.9 : 0.74;
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(1, unit * 0.0035);
  ctx.stroke();

  ctx.translate(x - r * 0.24, y - r * 0.34);
  ctx.rotate(-0.46);
  ctx.scale(1, 0.44);
  ctx.globalAlpha = dark ? 0.62 : 0.56;
  ctx.fillStyle = cssColor(ice, 0.82);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.43, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintCaustics(ctx, size, colors, dark) {
  const unit = Math.min(size.width, size.height);
  const pools = [
    [0.58, 0.81, 0.3, colors.bright, dark ? 0.34 : 0.2],
    [0.64, 0.82, 0.23, colors.blush, dark ? 0.22 : 0.13],
    [0.51, 0.8, 0.2, colors.mint, dark ? 0.18 : 0.11],
  ];
  for (const [x, y, reach, color, alpha] of pools) {
    const radius = unit * reach;
    ctx.save();
    ctx.translate(size.width * x, size.height * y);
    ctx.scale(1, 0.22);
    ctx.globalCompositeOperation = dark ? "screen" : "source-over";
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    pool.addColorStop(0, cssColor(color, alpha));
    pool.addColorStop(0.48, cssColor(color, alpha * 0.38));
    pool.addColorStop(1, cssColor(color, 0));
    ctx.fillStyle = pool;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }
  // A thin spectral caustic at the brightest point of the light pool.
  const radius = unit * 0.22;
  ctx.save();
  ctx.translate(size.width * 0.59, size.height * 0.79);
  ctx.scale(1, 0.2);
  ctx.globalCompositeOperation = dark ? "screen" : "source-over";
  ctx.globalAlpha = dark ? 0.24 : 0.14;
  const arc = ctx.createLinearGradient(-radius, 0, radius, 0);
  arc.addColorStop(0, cssColor(colors.mint, 0));
  arc.addColorStop(0.3, cssColor(colors.ice, 0.8));
  arc.addColorStop(0.66, cssColor(colors.lemon, 0.56));
  arc.addColorStop(1, cssColor(colors.blush, 0));
  ctx.strokeStyle = arc;
  ctx.lineWidth = Math.max(1, unit * 0.004);
  ctx.beginPath();
  ctx.arc(0, 0, radius, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();
  ctx.restore();
}

function paintStardust(ctx, size, colors, dark) {
  if (!dark) return;
  const unit = Math.min(size.width, size.height);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let index = 0; index < 84; index += 1) {
    const x = ((index * 197 + 43) % 997) / 997 * size.width;
    const y = ((index * 83 + 29) % 491) / 491 * size.height * 0.72;
    const bright = index % 11 === 0;
    ctx.globalAlpha = 0.08 + (index % 5) * 0.024;
    ctx.fillStyle = cssColor(index % 7 === 0 ? colors.blush : colors.ice, 0.9);
    ctx.beginPath();
    ctx.arc(x, y, (bright ? 1.1 : 0.55) * unit / 900, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintGrain(ctx, size, dark) {
  const tile = new OffscreenCanvas(128, 128);
  const tileCtx = tile.getContext("2d");
  const image = tileCtx.createImageData(128, 128);
  for (let pixel = 0; pixel < 128 * 128; pixel += 1) {
    const value = (pixel * 73 + (pixel % 127) * 151) % 251;
    const to = pixel * 4;
    image.data[to] = image.data[to + 1] = image.data[to + 2] = value > 125 ? 255 : 0;
    image.data[to + 3] = 12;
  }
  tileCtx.putImageData(image, 0, 0);
  ctx.save();
  ctx.globalAlpha = dark ? 0.2 : 0.14;
  ctx.fillStyle = ctx.createPattern(tile, "repeat");
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.restore();
}

function castShade(ctx, size, sculpture, dark) {
  const { width, height } = size;
  ctx.save();
  ctx.filter = `blur(${Math.max(8, Math.round(height * 0.026))}px) brightness(0.42)`;
  ctx.globalAlpha = dark ? 0.38 : 0.22;
  ctx.drawImage(sculpture, width * 0.012, height * 0.035, width, height);
  ctx.restore();
}

const isDark = (colors) => rgb(colors["sky-0"]).reduce((sum, part) => sum + part, 0) < 0.8;

function sculptureCanvas(pixels, drawn) {
  const sculpture = new OffscreenCanvas(drawn.width, drawn.height);
  sculpture.getContext("2d").putImageData(new ImageData(pixels, drawn.width, drawn.height), 0, 0);
  return sculpture;
}

// Without a sculpture only what lies around it is painted.
function paint(size, colors, sculpture) {
  const { width, height } = size;
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const dark = isDark(colors);
  const sky = ctx.createLinearGradient(0, 0, width * 0.25, height);
  [0, 0.55, 1].forEach((at, index) => sky.addColorStop(at, colors[`sky-${index}`]));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  paintPrismAtmosphere(ctx, size, colors, dark);

  const glow = ctx.createRadialGradient(width * 0.58, height * 0.44, 0, width * 0.58, height * 0.44, Math.max(width, height) * 0.58);
  [[0, 0.56], [0.44, 0.24], [1, 0]].forEach(([at, alpha]) => glow.addColorStop(at, cssColor(colors.glow, alpha)));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const vignette = ctx.createRadialGradient(width / 2, height * 0.5, Math.min(width, height) * 0.2, width / 2, height * 0.5, Math.max(width, height) * 0.72);
  vignette.addColorStop(0, cssColor(colors["sky-0"], 0));
  vignette.addColorStop(1, cssColor(colors["sky-0"], dark ? 0.24 : 0.08));
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  const scene = auroraScene(width, height);
  paintStardust(ctx, size, colors, dark);
  for (const ribbon of scene.ribbons) paintRibbon(ctx, size, colors, ribbon, dark);
  paintCaustics(ctx, size, colors, dark);

  if (sculpture) {
    ctx.imageSmoothingQuality = "high";
    // The floating body casts a broad, soft shadow into its own caustic light.
    castShade(ctx, size, sculpture, dark);
    ctx.drawImage(sculpture, 0, 0, width, height);
  }
  for (const pearl of scene.pearls) paintPearl(ctx, size, colors, pearl, dark);
  paintGrain(ctx, size, dark);
  return canvas;
}

function layer(size, draw) {
  const canvas = new OffscreenCanvas(size.width, size.height);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  draw(ctx);
  return canvas.transferToImageBitmap();
}

self.onmessage = async ({ data: { size, colors, parts } }) => {
  // Supersample smaller screens so the sculpture's thin specular rims stay clean.
  const more = size.width <= 1440 ? 1.5 : 1;
  const drawn = { width: Math.round(size.width * more), height: Math.round(size.height * more) };
  const palettes = colors.map((palette) => Object.fromEntries(["deep", "body", "bright", "ice", "under", "blush", "mint", "lemon"].map((name) => [name, rgb(palette[name])])));
  const pictures = renderSculpture(drawn.width, drawn.height, palettes, sculptureMesh());
  const sculptures = pictures.map((pixels) => sculptureCanvas(pixels, drawn));
  if (parts) {
    const answer = {
      plate: paint(size, colors[0]).transferToImageBitmap(),
      flower: layer(size, (ctx) => ctx.drawImage(sculptures[0], 0, 0, size.width, size.height)),
      shade: layer(size, (ctx) => castShade(ctx, size, sculptures[0], isDark(colors[0]))),
    };
    self.postMessage(answer, Object.values(answer));
    return;
  }
  self.postMessage(await Promise.all(colors.map((palette, index) => paint(size, palette, sculptures[index]).convertToBlob())));
};
