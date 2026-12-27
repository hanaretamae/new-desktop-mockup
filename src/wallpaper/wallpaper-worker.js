// Paints the Aurora wallpaper away from the page, so that nothing stutters.
// Gets { size, colors: [a palette per picture] }, answers with a blob each.
// With `parts` it answers for the first palette with what moves on its own
// behind the sign-in: { sky, plate, flower, shade, balls } as bitmaps. `plate` is
// the sky with the sheets of light, so the difference of the two is their light.
import { auroraScene, hangSheet, renderPearl, renderSculpture, rgb, sculptureMesh } from "./prism-wallpaper.js";

const PEARL_SIZE = 240;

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

const mixed = (one, other, way) => rgb(one).map((part, index) => part + (rgb(other)[index] - part) * way);
const inkOf = (parts, alpha) => `rgb(${parts.map((part) => Math.round(part * 255)).join(" ")} / ${alpha})`;

// A sheet of thin glass with light in it: the light gathers at its lower edge and
// thins out upwards, folds are thicker and therefore stronger in colour, and the
// edge is one thin line.
function paintSheet(ctx, size, colors, ribbon, dark) {
  const unit = Math.min(size.width, size.height);
  const strips = hangSheet(ribbon, 260);
  const [first, second, third] = ribbon.colors.map((name) => colors[name]);
  const colorAt = (along) => (along < 0.5 ? mixed(first, second, along * 2) : mixed(second, third, along * 2 - 1));
  const ends = (along) => Math.min(1, along / 0.14, (1 - along) / 0.14);
  const sheet = new OffscreenCanvas(size.width, size.height);
  const own = sheet.getContext("2d");
  for (let index = 0; index < strips.length - 1; index += 1) {
    const [from, to] = [strips[index], strips[index + 1]];
    const color = colorAt(from.along);
    const amount = ribbon.strength * from.thick * ends(from.along) * (dark ? 0.62 : 0.6);
    const light = own.createLinearGradient(0, from.y, 0, from.y - from.height);
    [[0, 0.95], [0.06, 0.72], [0.28, 0.34], [0.62, 0.1], [1, 0]].forEach(([at, part]) => light.addColorStop(at, inkOf(color, amount * part)));
    own.fillStyle = light;
    own.beginPath();
    own.moveTo(from.x, from.y);
    own.lineTo(to.x + 0.6, to.y);
    own.lineTo(to.x + 0.6, to.y - to.height);
    own.lineTo(from.x, from.y - from.height);
    own.fill();
  }
  ctx.save();
  ctx.globalCompositeOperation = dark ? "screen" : "source-over";
  // Light that leaves the glass, then the glass
  ctx.filter = `blur(${Math.round(unit * 0.03)}px)`;
  ctx.globalAlpha = dark ? 0.55 : 0.4;
  ctx.drawImage(sheet, 0, unit * 0.012);
  ctx.filter = `blur(${Math.max(1, unit * 0.0022)}px)`;
  ctx.globalAlpha = 1;
  ctx.drawImage(sheet, 0, 0);
  ctx.filter = "none";
  for (const [lift, wide, strength] of [[0, 0.0017, 0.85], [0.011, 0.007, 0.13]]) {
    ctx.lineWidth = Math.max(1, unit * wide);
    ctx.lineCap = "butt";
    for (let index = 0; index < strips.length - 1; index += 1) {
      const [from, to] = [strips[index], strips[index + 1]];
      ctx.strokeStyle = inkOf([1, 1, 1], strength * ribbon.strength * ends(from.along) * (0.25 + 0.75 * from.thick));
      ctx.beginPath();
      ctx.moveTo(from.x, from.y - lift * unit);
      ctx.lineTo(to.x, to.y - lift * unit);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// A ball turns what lies behind it upside down, blurs it and tints it. Its light
// falls to the lower right, next to a neutral shadow.
function paintPearl(ctx, size, colors, pearl, dark, back = ctx.canvas) {
  const { x, y, radius, tint } = pearl;
  const glass = sculptureCanvas(renderPearl(PEARL_SIZE, [glassOf(colors)], tint)[0], { width: PEARL_SIZE, height: PEARL_SIZE });
  const box = [-radius, -radius, radius * 2, radius * 2];
  const wide = radius * 3;
  const behind = new OffscreenCanvas(Math.ceil(radius * 2), Math.ceil(radius * 2));
  behind.getContext("2d").drawImage(back, x - wide, y - wide, wide * 2, wide * 2, 0, 0, behind.width, behind.height);
  ctx.save();
  ctx.imageSmoothingQuality = "high";
  ctx.translate(x, y);
  ctx.save();
  ctx.translate(radius * 0.34, radius * 0.5);
  ctx.filter = `blur(${Math.max(4, Math.round(radius * 0.32))}px)`;
  ctx.fillStyle = dark ? "rgb(0 4 16 / 0.42)" : "rgb(38 62 104 / 0.24)";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = dark ? "screen" : "source-over";
  ctx.fillStyle = inkOf(mixed(colors.mint, colors.blush, tint), dark ? 0.4 : 0.5);
  ctx.beginPath();
  ctx.arc(radius * 0.42, radius * 0.46, radius * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.985, 0, Math.PI * 2);
  ctx.clip();
  ctx.scale(-1, -1);
  ctx.filter = `blur(${Math.max(2, Math.round(radius * 0.06))}px)`;
  ctx.drawImage(behind, ...box);
  ctx.restore();
  ctx.drawImage(glass, ...box);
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

const glassOf = (palette) => Object.fromEntries(["deep", "body", "bright", "ice", "under", "blush", "mint", "lemon"].map((name) => [name, rgb(palette[name])]));
const isDark = (colors) => rgb(colors["sky-0"]).reduce((sum, part) => sum + part, 0) < 0.8;

function sculptureCanvas(pixels, drawn) {
  const sculpture = new OffscreenCanvas(drawn.width, drawn.height);
  sculpture.getContext("2d").putImageData(new ImageData(pixels, drawn.width, drawn.height), 0, 0);
  return sculpture;
}

// Without a sculpture only what lies behind it is painted, and without `sheets`
// only the sky.
function paint(size, colors, sculpture, sheets = true) {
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
  if (sheets) for (const ribbon of scene.ribbons) paintSheet(ctx, size, colors, ribbon, dark);
  paintCaustics(ctx, size, colors, dark);

  if (sculpture) {
    ctx.imageSmoothingQuality = "high";
    // The floating body casts a broad, soft shadow into its own caustic light.
    castShade(ctx, size, sculpture, dark);
    ctx.drawImage(sculpture, 0, 0, width, height);
    for (const pearl of scene.pearls) paintPearl(ctx, size, colors, pearl, dark);
  }
  paintGrain(ctx, size, dark);
  return canvas;
}

// What the worker hands over must not live in its graphics memory: that goes when the
// worker ends, and at times before the picture has been taken from it. The flower and
// the balls were then missing. Made from pixels, the picture has memory of its own.
const handedOver = (canvas) => createImageBitmap(canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height));

function layer(size, draw) {
  const canvas = new OffscreenCanvas(size.width, size.height);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  draw(ctx);
  return handedOver(canvas);
}

self.onmessage = async ({ data: { size, colors, parts } }) => {
  // Supersample smaller screens so the sculpture's thin specular rims stay clean.
  const more = size.width <= 1600 ? 2 : size.width <= 2000 ? 1.5 : 1;
  const drawn = { width: Math.round(size.width * more), height: Math.round(size.height * more) };
  const palettes = colors.map(glassOf);
  const pictures = renderSculpture(drawn.width, drawn.height, palettes, sculptureMesh());
  const sculptures = pictures.map((pixels) => sculptureCanvas(pixels, drawn));
  if (parts) {
    const dark = isDark(colors[0]);
    const plate = paint(size, colors[0]);
    const balls = layer(size, (ctx) => auroraScene(size.width, size.height).pearls.forEach((pearl) => paintPearl(ctx, size, colors[0], pearl, dark, plate)));
    const layers = {
      sky: handedOver(paint(size, colors[0], null, false)),
      balls,
      plate: handedOver(plate),
      flower: layer(size, (ctx) => ctx.drawImage(sculptures[0], 0, 0, size.width, size.height)),
      shade: layer(size, (ctx) => castShade(ctx, size, sculptures[0], dark)),
    };
    const answer = Object.fromEntries(await Promise.all(Object.entries(layers).map(async ([name, picture]) => [name, await picture])));
    self.postMessage(answer, Object.values(answer));
    return;
  }
  self.postMessage(await Promise.all(colors.map((palette, index) => paint(size, palette, sculptures[index]).convertToBlob())));
};
