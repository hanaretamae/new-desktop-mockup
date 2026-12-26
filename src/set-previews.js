// Pictures of the sets to choose from, side by side like the wallpapers: a Visual Set
// as a small window, an Icon Set by some of its icons, a Sound Set by the notes of
// its start, and the buttons to hear one without choosing it.
import { lightAndDark, pictureChoice, pushButton, settingRow, waitRing } from "./components.js";
import { shorthornMark } from "./brand.js";
import { t } from "./i18n.js";
import { ICON_SETS, appIconArtwork, fileArtwork, svgIcon, tileValues } from "./icons.js";
import { SOUND_SETS } from "./sounds.js";
import { SCREEN_SETS, formOf, hasPanel, screenStyle } from "./screen-sets.js";
import { BOOT_SAMPLES, beams, faceShapes, pageSample } from "./paper-screens.js";
import { panelSample } from "./start-panel.js";
import { THEME_SETS } from "./theme-sets.js";
import { WALLPAPERS } from "./data.js";
import { VISUAL_SETS, setAddress } from "./visual-sets.js";

// Where nothing is to be chosen, `chosen` is null: then they are only pictures.
const choiceOf = (label, kind, sets, chosen = sets[0].id, picture) => pictureChoice({
  label: t(label),
  still: chosen === null,
  options: sets.map((set) => ({ text: set.label, picture: picture(set), active: set.id === chosen, attrs: { [`data-${kind}-set-choice`]: set.id } })),
});

export const visualSetChoice = (chosen) => choiceOf("Visual Set", "visual", VISUAL_SETS, chosen, ({ id }) =>
  lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="bloom" data-tone="${tone}"></i><set-preview set="${id}" tone="${tone}"></set-preview>`));

// All that belongs to a design at once: its window on its wallpaper, and some of its icons
export const themeSetChoice = (chosen) => choiceOf("Theme Set", "theme", THEME_SETS, chosen, ({ sets, wallpaper }) => {
  const icons = ICON_SETS.find(({ id }) => id === sets.icon);
  return lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i><set-preview set="${sets.visual}" tone="${tone}"></set-preview><i class="theme-sample">${fileArtwork("folder", undefined, icons)}${fileArtwork("image", undefined, icons)}</i>`);
});
// What a Theme Set chooses, in words
export const themeSetParts = ({ sets, wallpaper }) => `${Object.entries(sets).map(([kind, id]) => `${kind}: ${id}`).join(", ")}, wallpaper: ${t(WALLPAPERS.find(({ id }) => id === wallpaper).label)}`;

// The same things in both halves, so that they can be compared
export const iconSetChoice = (chosen) => choiceOf("Icon Set", "icon", ICON_SETS, chosen, (set) => {
  const tiles = Object.entries(tileValues(set)).map(([name, value]) => `${name}:${value}`).join(";");
  const app = (id) => `<span class="app-icon">${appIconArtwork(id, "window", set)}</span>`;
  return lightAndDark((tone) => `<i class="icon-tile-sample icon-set-sample" data-tone="${tone}" data-tile="${tone}" style="${tiles}"><span>${app("files")}${app("music")}${fileArtwork("folder", undefined, set)}${fileArtwork("image", undefined, set)}${svgIcon("search", "", set)}${svgIcon("bell", "", set)}</span></i>`);
});

// The start as it is, the lock screen as it is, the sign-in screen while one chooses who one is, small
const PERSON = '<i class="screen-face"></i>';
const quoted = (area, set) => screenStyle(area, set).replace(/"/g, "&quot;");
// Words on a wallpaper that is dark in both themes are white in both.
const toneOn = (wallpaper) => (WALLPAPERS.find(({ id }) => id === wallpaper)?.dark ? ";--session-tone:255 255 255" : "");
// The clock large, and people in shapes
const shapesSample = (area, set, wallpaper) => lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i><i class="screen-sample is-shapes" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}">${area === "lock"
  ? "<b>09<br>41</b>"
  : `<b>9:41</b><i class="screen-people">${[0, 1, 2].map((index) => `<i class="screen-face" style="${faceShapes(index)}"></i>`).join("")}</i><i class="screen-round"></i>`}</i>`);
// A band along the foot with the people on it, and on the lock screen one of them above it
const ledgeSample = (area, set, wallpaper) => lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i><i class="screen-sample is-ledge" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}">${beams}<i class="session-ledge"></i>${area === "lock" ? '<i class="screen-face"></i><i class="screen-line"></i>' : `<i class="screen-people">${PERSON.repeat(3)}</i>`}<i class="screen-round"></i><b>9:41</b></i>`);
export const SCREEN_SET_NAMES = { boot: "Boot Set", login: "Login Set", lock: "Lock Set" };
export const screenSetChoice = (area, chosen, wallpaper = "bloom") => choiceOf(SCREEN_SET_NAMES[area], area, SCREEN_SETS[area], chosen, (set) => area === "boot"
  ? `<i class="boot-sample" style="${quoted(area, set)}">${hasPanel(area, set) ? panelSample() : formOf(area, set) ? BOOT_SAMPLES[formOf(area, set)]() : `${shorthornMark()}${waitRing({ round: true })}`}</i>`
  : formOf(area, set) === "shapes" ? shapesSample(area, set, wallpaper) : formOf(area, set) === "ledge" ? ledgeSample(area, set, wallpaper) : lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i><i class="screen-sample${formOf(area, set) ? ` is-page is-${formOf(area, set)}` : ""}" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}"><b>9:41</b>${formOf(area, set) ? pageSample({ asks: area === "login" }) : area === "lock"
    ? '<i class="screen-line"></i>'
    : `<i class="screen-people">${PERSON.repeat(3)}</i><i class="screen-round"></i>`}</i>`));

// How a set sounds when it starts and when one signs in: from left to right the
// strokes, high ones above, loud ones larger
export function soundPicture({ sounds }) {
  const first = { ...SOUND_SETS[0].sounds, ...sounds };
  let begin = 0;
  const notes = ["startup", "signIn"].flatMap((name) => {
    const { strokes } = first[name];
    const own = strokes.map(([at, key, gain]) => [begin + at, key, gain]);
    begin = Math.max(begin, ...own.map(([at]) => at)) + 0.4;
    return own;
  });
  const keys = notes.map(([, key]) => key);
  const [low, high, end] = [Math.min(...keys), Math.max(...keys), Math.max(0.1, ...notes.map(([at]) => at))];
  const points = notes.map(([at, key, gain]) => [14 + (at / end) * 132, 78 - ((key - low) / (high - low || 1)) * 56, 2.5 + gain * 3.5].map((value) => Number(value.toFixed(1))));
  return `<svg class="sound-picture" viewBox="0 0 160 100" fill="none" aria-hidden="true"><path d="M${points.map(([x, y]) => `${x} ${y}`).join("L")}"/>${points.map(([x, y, size]) => `<circle cx="${x}" cy="${y}" r="${size}"/>`).join("")}</svg>`;
}

export const soundSetChoice = (chosen) => choiceOf("Sound Set", "sound", SOUND_SETS, chosen, soundPicture);

// A row for each set: its sounds can be heard one after the other, whichever is in use.
export const soundSamples = () => SOUND_SETS.map((set) => settingRow({
  title: t("Listen to {name}", { name: set.label }),
  className: "setting-row-wide sound-row",
  control: `<span class="sound-samples">${Object.entries(SOUND_SETS[0].sounds).map(([name, { label }]) => pushButton({ label: t(label), attrs: { "data-sound-sample": `${set.id}:${name}` } })).join("")}</span>`,
})).join("");

// ---------- The small window ----------
// A set gives its values to #app. So that they are the real ones, the picture has an
// #app of its own in a shadow tree, with the stylesheet of the set, whichever is in use.
const DRAWING = `
:host, .stage { position: absolute; inset: 0; }
.window { position: absolute; inset: 13% 9% -6%; display: grid; grid-template-rows: 17cqw 1fr; border-radius: calc(var(--radius-window) * 0.7); background: rgb(var(--lg-tint) / var(--lg-alpha)); backdrop-filter: blur(4px) saturate(1.6); box-shadow: inset 0 0 0 0.75px var(--lg-rim), var(--edge-window), var(--cast-top); overflow: hidden; }
.bar, .row { display: flex; align-items: center; justify-content: space-between; }
.bar { padding: 0 5cqw; }
.pick { width: 17cqw; height: 8cqw; border-radius: calc(var(--round-chip) * 0.6); background: var(--pick-bg); box-shadow: var(--pick-shadow); }
.page { display: grid; grid-template-columns: 1fr 1fr; gap: 4cqw; align-content: start; padding: 4cqw 5cqw; background: var(--window-content-bg); }
.card { display: grid; gap: 3cqw; padding: 3.5cqw; border-radius: calc(var(--app-card-radius) * 0.6); background: var(--app-card-bg); box-shadow: var(--app-card-shadow); }
.line { height: 2cqw; border-radius: 9px; background: var(--ink); }
.line.is-note { width: 70%; height: 1.6cqw; background: var(--ink-faint); }
.switch { width: 11cqw; height: 6.4cqw; border-radius: var(--round-full); background: var(--button-main); box-shadow: var(--switch-on-edge); }
.close { width: 5.4cqw; height: 5.4cqw; border-radius: var(--window-button-round); background: rgb(var(--fill-rgb) / var(--window-button-fill)); box-shadow: var(--window-button-edge); }
.main, .plain { width: 45%; height: 8cqw; border-radius: var(--round-full); }
.main { background: var(--button-main); box-shadow: var(--button-main-shadow); }
.plain { background: var(--button-plain); box-shadow: var(--button-plain-shadow); }`;
const CARD = '<div class="card"><i class="line"></i><i class="line is-note"></i><span class="row"><i class="main"></i><i class="switch"></i></span></div>';
export const previewMarkup = (tone) => `<div id="app" class="stage" data-theme="${tone === "dark" ? "dark" : "light"}" data-window-material="glass"><div class="window is-focused"><div class="bar"><i class="pick"></i><i class="close"></i></div><div class="page">${CARD}${CARD}</div></div></div>`;
// The values that stand at the root of a page stand at the root of the picture.
export const forPreview = (css) => css.replace(/:root\b/g, ":host");

export function installSetPreviews() {
  const made = new Map();
  const sheetOf = (css) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    return sheet;
  };
  const drawing = sheetOf(DRAWING);
  const valuesOf = (set) => {
    if (!made.has(set.id)) made.set(set.id, fetch(setAddress(set)).then((answer) => (answer.ok ? answer.text() : "")).then((css) => sheetOf(forPreview(css))));
    return made.get(set.id);
  };
  window.customElements.define("set-preview", class extends HTMLElement {
    async connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: "open" });
      const values = await valuesOf(VISUAL_SETS.find(({ id }) => id === this.getAttribute("set")) ?? VISUAL_SETS[0]);
      root.adoptedStyleSheets = [values, drawing];
      root.innerHTML = previewMarkup(this.getAttribute("tone"));
    }
  });
}
