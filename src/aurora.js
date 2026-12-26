// Curtains of light in the colours of a picture, as a ground for what belongs to
// that picture: a cover, a photo, a person. <aurora-light picture="url(…)"> lies
// behind its neighbours in a box with the class `on-aurora`, which gives them
// light ink. Without a picture, `colors="#rrggbb …"` names the colours; without
// either it takes the accent colour. It moves only with the attribute `moving`.
//
// It is drawn after the real thing. The light fills the whole box, from edge to
// edge. Seen along the sky it is uneven: broad folds, some wide and bright, some
// faint, each as high as it likes. Two curtains hang one before the other. The
// farther one hangs high: its waving lower edge is seen, and it is brightest just above
// that. The nearer one comes up from below the box, so that its own edge is never seen.
// Both melt away upwards while their colour changes with the height. The folds drift,
// and brightness runs along them. There are no thin lines in it.
//
// In a low box, a header or a card of up to about 140px, this would be a row of small
// folds with cut-off tops. `small` draws it for such places: folds twice as broad
// for the height, and one calm light over the box.
//
// The ground is a colour of the picture too, clear and as bright as it can be with
// the curtains still standing out from it: bright at the bottom, deep at the top. It
// is the same in every theme. No colour is lighter than LIGHTEST, however
// many curtains overlap, so that white words are readable anywhere on it.
import { hslToHex, parseColor, relativeLuminance, rgbToHsl } from "./color.js";

// Relative luminance; white on it has a contrast of 4.5 : 1.
export const LIGHTEST = 0.18;
// That of the ground at the bottom, where it is brightest: about half as light as
// the curtains. It gets deeper all the way up, to this part of its colour.
export const GROUND = 0.095;
export const TOP = 0.42;
// What the Visual Set in use says (--aurora-*): how strong the curtains are, how deep the
// ground is at the top, how broad the folds are and how fast they drift. Without
// curtains and with a top of 1 the part is filled with the one colour of the picture.
// With `shafts` it is drawn in the other manner (paintShafts).
export const USUAL = { light: 1, top: TOP, fold: 1, pace: 1, shafts: 0 };
const lookOf = (element) => {
  const style = getComputedStyle(element);
  return Object.fromEntries(Object.entries(USUAL).map(([name, usual]) => {
    const value = parseFloat(style.getPropertyValue(`--aurora-${name}`));
    return [name, Number.isFinite(value) ? value : usual];
  }));
};
const HUES = 24;
const apart = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

// A colour of the picture as light: vivid, but not too light for words on it
function asLight({ h, s }) {
  const color = { h, s: s < 0.12 ? s : Math.min(0.92, Math.max(0.55, s)), l: 0.62 };
  while (relativeLuminance(parseColor(hslToHex(color))) > LIGHTEST) color.l -= 0.01;
  return hslToHex(color);
}

// The same as the sky behind the light, equally bright in every hue
function asGround({ h, s }) {
  const color = { h, s: s < 0.15 ? s : Math.min(0.62, Math.max(0.5, s)), l: 0.05 };
  while (relativeLuminance(parseColor(hslToHex({ ...color, l: color.l + 0.005 }))) <= GROUND) color.l += 0.005;
  return hslToHex(color);
}

// Three colours for the curtains and one for the ground, from pixels as
// [r, g, b, a, r, …]. The curtains take the most vivid colours, the ground the hue
// that covers most of the picture, bright parts counting more than dark ones.
export function auroraColors(pixels) {
  const bins = Array.from({ length: HUES }, () => ({ vivid: 0, area: 0, shine: 0, x: 0, y: 0, s: 0 }));
  let count = 0;
  for (let at = 0; at < pixels.length; at += 4) {
    if (pixels[at + 3] < 128) continue;
    count += 1;
    const { h, s, l } = rgbToHsl({ r: pixels[at], g: pixels[at + 1], b: pixels[at + 2] });
    const chroma = s * (1 - Math.abs(2 * l - 1));
    if (chroma < 0.06) continue;
    const bin = bins[Math.floor((h / 360) * HUES) % HUES];
    bin.vivid += chroma ** 1.5;
    bin.area += 1;
    bin.shine += 0.3 + l;
    bin.x += chroma * Math.cos((h * Math.PI) / 180);
    bin.y += chroma * Math.sin((h * Math.PI) / 180);
    bin.s += s;
  }
  const found = bins.filter(({ area }) => area > count * 0.004)
    .map(({ vivid, area, shine, x, y, s }) => ({ vivid, shine, h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, s: s / area }))
    .sort((a, b) => b.vivid - a.vivid);
  // A picture without colours has the light of the moon.
  if (!found.length) return { curtains: [215, 235, 200].map((h) => asLight({ h, s: 0.1 })), ground: asGround({ h: 220, s: 0.12 }) };
  const chosen = [];
  for (const color of found) if (chosen.length < 3 && chosen.every(({ h }) => apart(h, color.h) >= 28)) chosen.push(color);
  // Too few: neighbours of the first
  for (const turn of [32, -32]) if (chosen.length < 3) chosen.push({ ...chosen[0], h: (chosen[0].h + turn + 360) % 360 });
  // Hues beside one another count together: two of nearly the same size would else take turns, as a picture is not drawn
  // to the last bit alike every time.
  const wide = found.map((color) => {
    const near = found.filter(({ h }) => apart(h, color.h) <= 24);
    const sum = (part) => near.reduce((all, one) => all + one.shine * part(one), 0);
    const shine = sum(() => 1);
    const turn = (one) => ((one.h - color.h + 540) % 360) - 180;
    return { shine, h: (color.h + sum(turn) / shine + 360) % 360, s: sum(({ s }) => s) / shine };
  }).reduce((most, color) => (color.shine > most.shine ? color : most));
  return { curtains: chosen.map(asLight), ground: asGround(wide) };
}

// The first of named colours counts most, so it is that of the ground.
const pixelsOf = (colors) => [colors[0], ...colors].flatMap((color) => {
  const { r, g, b } = parseColor(color) || { r: 0, g: 0, b: 0 };
  return [r, g, b, 255];
});

// The colours of a picture, once they are known, by its address
const known = new Map();
const SIDE = 32;
function colorsOf(picture) {
  if (!known.has(picture)) {
    known.set(picture, (async () => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.src = picture.replace(/^url\((['"]?)(.*)\1\)$/s, "$2");
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = SIDE;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, SIDE, SIDE);
      const colors = auroraColors(ctx.getImageData(0, 0, SIDE, SIDE).data);
      known.set(picture, colors);
      return colors;
    })());
  }
  return known.get(picture);
}

// ---------- Curtains ----------
// Lengths are in heights of the box, so that folds are as broad in a wide box as
// in a narrow one. `low` is the lower edge, from 0 at the top; that of the
// second is below the bottom of the box, at 1, however it bends. `tall` is how far the
// light reaches up from there at most; `colors` those of its foot, its body and its top.
export const CURTAINS = [
  { low: 0.52, bend: 0.09, tall: 0.75, strength: 0.62, turn: 8.3, pace: 0.7, colors: [1, 1, 2] },
  { low: 1.24, bend: 0.1, tall: 1.55, strength: 1, turn: 0, pace: 1, colors: [2, 0, 1] },
];
export const SMALL_CURTAINS = [
  { low: 0.66, bend: 0.06, tall: 1.2, strength: 0.6, turn: 8.3, pace: 0.6, broad: 2, colors: [1, 1, 2] },
  { low: 1.2, bend: 0.07, tall: 2.05, strength: 1.5, turn: 0, pace: 0.8, broad: 2, colors: [2, 0, 1] },
];
const EDGE = 0.035; // half of how long the lower edge takes to fade
const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};
// Uneven waves from 0 to 1
const waves = (x) => 0.5 + 0.29 * Math.sin(x) + 0.21 * Math.sin(1.63 * x + 1.3);

// One place along a curtain at a time in seconds: where it begins, how far
// it reaches up from there and how bright it is
export function foldAt({ low, bend, tall, strength, turn, pace, broad: wide = 1 }, place, seconds) {
  const x = place / wide;
  const time = seconds * pace;
  // The cloth is gathered here and spread there, so no two folds are alike.
  const along = x + 0.17 * Math.sin(1.7 * x + 0.31 * time + turn) + 0.06 * Math.sin(4.1 * x - 0.43 * time + turn);
  const broad = waves(2.7 * along + 0.24 * time + turn);
  const small = waves(5.6 * along - 0.37 * time + 2 * turn);
  const surge = 0.8 + 0.2 * Math.sin(1.3 * x - 0.6 * time + turn);
  return {
    end: low + bend * Math.sin(1.6 * x - 0.28 * time + turn) + 0.4 * bend * Math.sin(3.4 * along + 0.37 * time),
    reach: tall * (0.42 + 0.58 * waves(2.1 * along - 0.19 * time + 5 + turn)) * (0.62 + 0.38 * broad),
    light: Math.min(1, strength * surge * (0.16 + 1.3 * broad ** 1.8 + 0.36 * small * broad)),
  };
}

// How much of that light is at a height above the lower edge
export const lightAt = (up, reach) => (up <= -EDGE || up >= reach ? 0 : smooth((up + EDGE) / (2 * EDGE)) * (1 - Math.max(0, up) / reach) ** 1.6);

// Paints a moment into pixels [r, g, b, a, …]. Light is mixed in, not added, so
// nothing gets lighter than the lightest of the colours.
export function paintAurora(pixels, width, height, seconds, { curtains, ground }, cloth = CURTAINS, { light: strength, top: deep, fold } = USUAL) {
  const hung = strength > 0 ? cloth : [];
  for (let column = 0; column < width; column += 1) {
    const folds = hung.map((curtain) => foldAt(curtain, (column + 0.5) / height / fold, seconds));
    for (let row = 0; row < height; row += 1) {
      const y = (row + 0.5) / height;
      const night = deep + (1 - deep) * smooth(y);
      let [red, green, blue] = [ground[0] * night, ground[1] * night, ground[2] * night];
      for (let index = 0; index < folds.length; index += 1) {
        const { end, reach, light } = folds[index];
        const up = end - y;
        const much = Math.min(1, strength * light) * lightAt(up, reach);
        if (!much) continue;
        const [foot, body, top] = cloth[index].colors;
        const high = smooth((up / reach - 0.12) / 0.6);
        const below = 0.6 * (1 - smooth((up + EDGE) / 0.13));
        const part = (at) => (curtains[foot][at] * below + curtains[body][at] * (1 - below)) * (1 - high) + curtains[top][at] * high;
        red += (part(0) - red) * much;
        green += (part(1) - green) * much;
        blue += (part(2) - blue) * much;
      }
      const at = (row * width + column) * 4;
      pixels[at] = red;
      pixels[at + 1] = green;
      pixels[at + 2] = blue;
      pixels[at + 3] = 255;
    }
  }
}

// ---------- Shafts ----------
// The manner of the panels in the builds of 2003 and 2004: shafts of light from the upper edge to the lower one, broad
// and soft, with narrow ones in them, before a ground that is nearly black between them. There are no thin lines in it.
// One colour carries it, and turns slowly into the second along the panel.

// How bright the shafts are at a place
export function shaftAt(place, seconds) {
  const x = place + 0.12 * Math.sin(1.9 * place + 0.11 * seconds);
  const gate = 0.14 + 0.86 * smooth((waves(1.15 * x - 0.05 * seconds + 2) - 0.08) / 0.5);
  const broad = waves(3.1 * x + 0.09 * seconds) ** 2.1;
  const narrow = waves(9.7 * x - 0.13 * seconds + 0.8) ** 2;
  const fine = waves(23 * x + 0.17 * seconds + 4) ** 2;
  return Math.min(1, gate * (0.62 * broad + 0.42 * narrow * (0.35 + broad) + 0.16 * fine * narrow));
}

// `fine` is how many columns there are for each row's height.
export function paintShafts(pixels, width, height, seconds, { curtains, ground }, { light: strength, top: deep, fold } = USUAL, fine = 1) {
  const step = 1 / (height * fine); // of a column, in heights of the box
  const lean = Math.ceil(0.07 / step); // the shafts are not quite upright
  const shafts = Float32Array.from({ length: width + 2 * lean }, (_, column) => shaftAt(((column - lean + 0.5) * step) / fold, seconds));
  const bodies = new Float32Array(width * 3);
  for (let column = 0; column < width; column += 1) {
    const second = 0.6 * smooth(waves((0.42 * column * step) / fold + 0.03 * seconds) * 1.3 - 0.25);
    for (let part = 0; part < 3; part += 1) bodies[column * 3 + part] = curtains[0][part] + (curtains[1][part] - curtains[0][part]) * second;
  }
  const slants = Float32Array.from({ length: width }, (_, column) => lean * Math.sin(column * step * 1.7 + 0.6));
  for (let row = 0; row < height; row += 1) {
    const y = (row + 0.5) / height;
    const night = deep + (0.46 - deep) * smooth(y);
    const upright = 0.7 + 0.3 * Math.sin(Math.PI * (0.15 + 0.75 * y));
    for (let column = 0; column < width; column += 1) {
      const slant = Math.round((y - 0.5) * slants[column]);
      const much = Math.min(1, strength * upright * shafts[column + lean + slant]);
      const pixel = (row * width + column) * 4;
      for (let part = 0; part < 3; part += 1) {
        const dark = ground[part] * night;
        pixels[pixel + part] = dark + (bodies[column * 3 + part] - dark) * much;
      }
      pixels[pixel + 3] = 255;
    }
  }
}

// ---------- Elements ----------
const FINE = 2; // Shafts are narrow and tall, so they need more columns than rows.
const HIGH = 72; // rows that are painted; light this soft can be enlarged
const FRAME_MS = 1000 / 30;
const CHANGE = 0.9; // seconds from one set of colours to the next
const EASE = 0.8; // seconds until it moves, or stands still

const rgbOf = (color) => {
  const { r, g, b } = parseColor(color);
  return [r, g, b];
};
const between = (from, to, part) => from.map((value, at) => value + (to[at] - value) * part);

// `reduced(element)` says where nothing may move.
export function installAurora({ reduced = () => false } = {}) {
  const shown = new Set();
  // An aurora that is drawn again goes on where the last one was.
  let latest = 20;
  let before = 0;
  let asked = 0;

  const tick = (now) => {
    asked = 0;
    if (now - before < FRAME_MS - 2) {
      wake();
      return;
    }
    const seconds = Math.min(0.1, (now - before) / 1000);
    before = now;
    let busy = false;
    for (const aurora of shown) busy = aurora.step(seconds) || busy;
    if (busy) wake();
  };
  const wake = () => { asked ||= requestAnimationFrame(tick); };

  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) shown.add(target);
      else shown.delete(target);
    }
    wake();
  });
  const sized = new ResizeObserver((entries) => entries.forEach(({ target }) => target.fit()));

  class AuroraLight extends HTMLElement {
    static observedAttributes = ["picture", "colors", "moving"];

    connectedCallback() {
      this.setAttribute("aria-hidden", "true");
      this.innerHTML = "<canvas></canvas>";
      this.ctx = this.firstChild.getContext("2d");
      this.time = latest;
      this.look = lookOf(this);
      this.pace = this.hasAttribute("moving") && this.look.light > 0 ? 1 : 0;
      this.take();
      this.fit();
      seen.observe(this);
      sized.observe(this);
    }

    disconnectedCallback() {
      seen.unobserve(this);
      sized.unobserve(this);
      shown.delete(this);
    }

    attributeChangedCallback(name) {
      if (!this.isConnected || !this.ctx) return;
      if (name !== "moving") this.take();
      wake();
    }

    fit() {
      const { clientWidth, clientHeight } = this;
      if (!clientHeight) return;
      this.fine = this.look.shafts ? Math.max(1, Math.min(FINE, (HIGH * 20) / ((HIGH * clientWidth) / clientHeight))) : 1;
      const width = this.look.shafts ? Math.max(24, Math.round((HIGH * this.fine * clientWidth) / clientHeight)) : Math.min(HIGH * 8, Math.max(24, Math.round((HIGH * clientWidth) / clientHeight)));
      if (this.image?.width === width) return;
      this.firstChild.width = width;
      this.firstChild.height = HIGH;
      this.image = this.ctx.createImageData(width, HIGH);
      this.draw();
    }

    take() {
      const [picture, colors] = [this.getAttribute("picture"), this.getAttribute("colors")];
      if (!picture) {
        const own = colors?.trim().split(/\s+/) || [getComputedStyle(this).getPropertyValue("--system-accent").trim()];
        this.paint(auroraColors(pixelsOf(own)));
        return;
      }
      const found = colorsOf(picture);
      if (!(found instanceof Promise)) this.paint(found);
      // A picture that cannot be read leaves the colours as they are.
      else found.then((taken) => this.getAttribute("picture") === picture && this.paint(taken), () => {});
    }

    paint({ curtains, ground }) {
      const next = [...curtains, ground].map(rgbOf);
      // What stands on it can use the colour of the ground.
      this.parentElement?.style.setProperty("--aurora-ground", ground);
      this.from = this.now && !reduced(this) ? this.now : next;
      this.to = next;
      this.way = this.from === next ? 1 : 0;
      this.mix();
      this.draw();
      wake();
    }

    mix() {
      this.now = this.to.map((color, index) => between(this.from[index], color, smooth(this.way)));
    }

    // Goes on by some seconds; false once it is at rest
    step(seconds) {
      const still = reduced(this);
      const aim = this.hasAttribute("moving") && this.look.light > 0 && !still ? 1 : 0;
      const turn = still ? 1 : seconds / EASE;
      this.pace += Math.max(-turn, Math.min(turn, aim - this.pace));
      const changing = this.way < 1;
      if (changing) {
        this.way = still ? 1 : Math.min(1, this.way + seconds / CHANGE);
        this.mix();
      }
      if (this.pace) {
        this.time += seconds * smooth(this.pace) * this.look.pace;
        latest = this.time;
      }
      if (changing || this.pace) this.draw();
      return Boolean(changing || this.pace || aim);
    }

    draw() {
      if (!this.image || !this.now) return;
      const { data, width, height } = this.image;
      const colors = { curtains: this.now.slice(0, 3), ground: this.now[3] };
      if (this.look.shafts) paintShafts(data, width, height, this.time, colors, this.look, this.fine);
      else paintAurora(data, width, height, this.time, colors, this.hasAttribute("small") ? SMALL_CURTAINS : CURTAINS, this.look);
      this.ctx.putImageData(this.image, 0, 0);
    }
  }
  window.customElements.define("aurora-light", AuroraLight);
  // Where animations are switched on again, those that stood still go on.
  new MutationObserver(wake).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
}
