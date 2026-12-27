// Pure colour helpers for the system accent colour: parsing, HSL
// conversion, picking an accent from wallpaper colours and adapting an
// accent to the light or dark theme.

export const ACCENT_MODES = ["wallpaper", "preset", "custom"];

export const ACCENT_PRESETS = [
  { id: "blue", label: "Blue", color: "#1f7ae0" },
  { id: "purple", label: "Purple", color: "#8a5cf6" },
  { id: "pink", label: "Pink", color: "#e0529c" },
  { id: "red", label: "Red", color: "#e5484d" },
  { id: "orange", label: "Orange", color: "#ec8a2c" },
  { id: "yellow", label: "Yellow", color: "#d8a106" },
  { id: "green", label: "Green", color: "#2fa36b" },
  { id: "teal", label: "Teal", color: "#14a3b8" },
  { id: "graphite", label: "Graphite", color: "#6b7280" },
];

export const DEFAULT_ACCENT = { mode: "wallpaper", value: ACCENT_PRESETS[0].color };

const HEX_RE = /^#([0-9a-f]{6})$/i;

export function isHexColor(value) {
  return typeof value === "string" && HEX_RE.test(value);
}

// Parses "#rrggbb", "rgb(r, g, b)" and "rgba(r, g, b, a)"; returns null otherwise.
export function parseColor(value) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  const hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return { r: parseInt(digits.slice(0, 2), 16), g: parseInt(digits.slice(2, 4), 16), b: parseInt(digits.slice(4, 6), 16), a: 1 };
  }
  const rgb = text.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (!rgb) return null;
  const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith("%") ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
  return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]), a: alpha };
}

export function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h * 60, s, l };
}

export function hslToHex({ h, s, l }) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  const hex = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, "0");
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`;
}

// Picks the most colourful of the wallpaper's colours (weighted by how often
// each appears) as the accent. Greys, near-white and near-black score low.
// Returns a "#rrggbb" string, or null when no colour is usable.
export function pickWallpaperAccent(colors) {
  let best = null;
  const weights = new Map();
  for (const value of colors || []) {
    const rgb = parseColor(value);
    if (!rgb || rgb.a < 0.2) continue;
    const key = `${rgb.r},${rgb.g},${rgb.b}`;
    weights.set(key, (weights.get(key) || 0) + 1);
  }
  for (const [key, count] of weights) {
    const [r, g, b] = key.split(",").map(Number);
    const hsl = rgbToHsl({ r, g, b });
    const chroma = hsl.s * (1 - Math.abs(2 * hsl.l - 1));
    const score = (chroma + hsl.s * 0.25) * (1 + Math.log2(count) * 0.25);
    if (hsl.s < 0.18 || chroma < 0.06) continue;
    if (!best || score > best.score) best = { score, hsl };
  }
  if (!best) return null;
  return hslToHex({ h: best.hsl.h, s: Math.max(0.62, best.hsl.s), l: 0.5 });
}

// WCAG relative luminance of an { r, g, b } colour, 0 (black) to 1 (white).
export function relativeLuminance({ r, g, b }) {
  const channel = (value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

// Adapts an accent to the theme: dark enough to read on light glass, light
// enough to read on dark glass. Lightness moves until the colour's
// luminance is inside the theme's band, so bright hues like cyan or yellow
// darken more than blue does. Greys keep their low saturation.
export function accentForTheme(color, theme) {
  const rgb = parseColor(color);
  if (!rgb) return null;
  const hsl = rgbToHsl(rgb);
  const dark = theme === "dark" || theme === "system-dark";
  const s = hsl.s < 0.18 ? hsl.s : Math.min(1, Math.max(0.6, hsl.s));
  const lum = (l) => relativeLuminance(parseColor(hslToHex({ h: hsl.h, s, l })));
  let l = dark ? Math.min(0.8, Math.max(0.62, hsl.l + 0.18)) : Math.min(0.52, Math.max(0.36, hsl.l));
  if (dark) {
    while (lum(l) < 0.38 && l < 0.86) l += 0.01;
  } else {
    while (lum(l) > 0.2 && l > 0.28) l -= 0.01;
  }
  return hslToHex({ h: hsl.h, s, l });
}

export function normalizeAccent(value) {
  if (!value || typeof value !== "object") return { ...DEFAULT_ACCENT };
  const mode = ACCENT_MODES.includes(value.mode) ? value.mode : DEFAULT_ACCENT.mode;
  const fallback = mode === "preset" ? ACCENT_PRESETS[0].color : DEFAULT_ACCENT.value;
  const colorValue = isHexColor(value.value) ? value.value.toLowerCase() : fallback;
  if (mode === "preset" && !ACCENT_PRESETS.some((preset) => preset.color === colorValue)) {
    return { mode, value: ACCENT_PRESETS[0].color };
  }
  return { mode, value: colorValue };
}

// The colour that lies `part` of the way between two of the form "#rrggbb"
export const mixHex = (from, to, part) => `#${[1, 3, 5].map((at) => Math.round(parseInt(from.slice(at, at + 2), 16) * (1 - part) + parseInt(to.slice(at, at + 2), 16) * part).toString(16).padStart(2, "0")).join("")}`;

// The stops of an SVG gradient: [place, colour, opacity] each
export const gradientStops = (list) => list.map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("");
