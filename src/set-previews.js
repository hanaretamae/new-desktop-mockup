// Pictures of the sets to choose from, side by side like the wallpapers: a Visual Set
// as a small desktop, an Icon Set by some of its icons, a Sound Set by the notes of
// its start, and the buttons to hear one without choosing it.
import { lightAndDark, pictureChoice, pushButton, selectButton, settingRow, waitRing } from "./components.js";
import { shorthornMark } from "./brand.js";
import { t } from "./i18n.js";
import { ICON_SETS, appIconArtwork, fileArtwork, svgIcon, tileValues } from "./icons.js";
import { SOUND_SETS } from "./sounds.js";
import { SCREEN_SETS, formOf, hasPanel, screenStyle } from "./screen-sets.js";
import { BOOT_SAMPLES, beams, CLOCK_SHAPE, faceShapes, pageSample } from "./paper-screens.js";
import { panelSample } from "./start-panel.js";
import { THEME_SETS } from "./theme-sets.js";
import { WALLPAPERS } from "./data.js";
import { VISUAL_SETS, setAddress } from "./visual-sets.js";

// Where nothing is to be chosen, `chosen` is null: then they are only pictures.
const optionsOf = (kind, sets, chosen, picture) => sets.map((set) => ({ text: set.label, picture: picture(set), active: set.id === chosen, attrs: { [`data-${kind}-set-choice`]: set.id } }));
const choiceOf = (label, kind, sets, chosen = sets[0].id, picture) => pictureChoice({ label: t(label), still: chosen === null, options: optionsOf(kind, sets, chosen, picture) });

export const visualSetChoice = (chosen) => choiceOf("Visual Set", "visual", VISUAL_SETS, chosen, ({ id }) =>
  lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="bloom" data-tone="${tone}"></i><set-preview set="${id}" tone="${tone}"></set-preview>`));

// All that belongs to a design at once: its bar and its window on its wallpaper, with some of its icons in it.
// `accentOf(wallpaper, tone)` is the accent colour that comes with a wallpaper, for as long as it is taken from there.
const themeSetPicture = (accentOf) => ({ sets, wallpaper }) => {
  const icons = ICON_SETS.find(({ id }) => id === sets.icon);
  return lightAndDark((tone) => `<i class="theme-picture"${accentOf ? ` style="--design-accent:${accentOf(wallpaper, tone)}"` : ""}><i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i><set-preview set="${sets.visual}" icons="${sets.icon}" tone="${tone}"><i class="theme-sample">${["folder", "image", "note"].map((name) => fileArtwork(name, undefined, icons)).join("")}</i></set-preview></i>`);
};
export const themeSetChoice = (chosen, accentOf) => choiceOf("Theme Set", "theme", THEME_SETS, chosen, themeSetPicture(accentOf));
// The same in a pull-down menu; `otherwise` is said when the parts belong to different designs
export const themeSetMenu = (chosen, accentOf, otherwise) => selectButton({ label: t("Theme Set"), otherwise: chosen ? undefined : otherwise, options: optionsOf("theme", THEME_SETS, chosen, themeSetPicture(accentOf)) });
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
// The clock on its shape, and people as rows of a panel
const shapesSample = (area, set, wallpaper) => lightAndDark((tone) => `<i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i><i class="screen-sample is-shapes" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}">${area === "lock"
  ? `<b style="${CLOCK_SHAPE}">09<br>41</b>`
  : `<b style="${CLOCK_SHAPE}">09<br>41</b><i class="shape-panel">${[0, 1, 2].map((index) => `<i><i class="screen-face" style="${faceShapes(index)}"></i></i>`).join("")}</i>`}</i>`);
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

// ---------- The small desktop ----------
// A set gives its values to #app, and its rules are for the parts of the system by their names. So that both are the
// real ones, the picture has an #app of its own in a shadow tree, with the stylesheet of the set, whichever is in use,
// and the same names in it: a bar, and a window with a sidebar and a page. It is laid out in a size of its own and
// made small as a whole. DRAWING has only the places of the parts and what a set without rules for them leaves open.
const DRAWING = `
:host { position: absolute; inset: 0; }
.stage { position: absolute; top: 0; left: 0; width: 400px; height: 250px; transform: scale(tan(atan2(100cqw, 400px))); transform-origin: 0 0; color: var(--ink); font-family: var(--font-sans); font-style: normal; --bar-size: 32px; --bar-border: 0px; --window-border: 0px; --titlebar-size: 32px; --wash-at: 14px; }
i, button { display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; font: inherit; }
.statusbar { position: absolute; inset: 0 0 auto; display: flex; align-items: center; gap: 5px; height: 26px; padding: 0 9px; box-shadow: var(--edge-bar); }
.stage:not([data-visual-set="aurora"]) .statusbar { background: rgb(var(--lg-tint) / var(--lg-alpha)); }
.workspace-slot, .status-icon-btn { width: 20px; height: 18px; border-radius: var(--round-chip); }
.workspace-slot.is-active { background: var(--pick-bg); box-shadow: var(--pick-shadow); }
.island-clock-button { display: grid; place-items: center; width: 58px; height: 18px; margin: 0 auto; border-radius: var(--round-full); background: var(--island-bg); box-shadow: var(--island-edge); color: var(--island-ink); font-size: 11px; font-weight: 600; }
.status-icon-btn { display: grid; place-items: center; }
.icon { width: 13px; height: 13px; }
.window { position: absolute; inset: 44px 34px -30px; display: grid; grid-template-rows: 32px 1fr; border-radius: var(--radius-window); overflow: hidden; box-shadow: var(--cast-top); }
.window-glass { position: absolute; inset: 0; border-radius: inherit; background: rgb(var(--lg-tint) / var(--lg-alpha)); backdrop-filter: blur(6px) saturate(1.6); box-shadow: inset 0 0 0 1px var(--lg-rim), var(--edge-window); }
.titlebar { position: relative; display: flex; align-items: center; gap: 10px; padding: 0 9px; }
.window-controls { display: flex; gap: min(var(--window-button-gap), 9px); }
.win-control { display: grid; place-items: center; width: min(var(--window-button-size), 22px); height: min(var(--window-button-size), 22px); border-radius: var(--window-button-round); background: rgb(var(--fill-rgb) / var(--window-button-fill)); box-shadow: var(--window-button-edge); color: var(--ink); }
.stage[data-visual-set="aurora"] .win-control .icon { opacity: 0; }
.window-app-button { display: flex; align-items: center; height: 22px; background: none; }
.has-centered-title .window-app-button { position: absolute; right: 0; left: 0; width: fit-content; margin-inline: auto; }
.window-title { font-size: 13px; font-weight: 600; }
.window-body { position: relative; margin: 0 3px; background: var(--window-content-bg); overflow: hidden; }
.content { display: grid; grid-template-columns: 92px 1fr; height: 100%; }
aside { display: grid; align-content: start; gap: 6px; padding: 10px 7px; }
.sidebar-row { display: flex; align-items: center; height: 19px; padding: 0 8px; border-radius: var(--round-chip); }
.sidebar-row.is-active { background: var(--pick-bg); box-shadow: var(--pick-shadow); }
.line { width: 100%; height: 4px; border-radius: 2px; background: var(--ink-muted); }
.sidebar-row.is-active .line { background: var(--pick-ink); }
.page { display: grid; align-content: start; gap: 11px; padding: 11px 13px; }
.card { display: grid; gap: 7px; padding: 11px; border-radius: var(--app-card-radius); background: var(--app-card-bg); box-shadow: var(--app-card-shadow); }
.card .line:first-child { width: 58%; height: 6px; background: var(--ink); }
.row { display: flex; align-items: center; gap: 9px; margin-top: 3px; }
.push-button { width: 48px; height: 20px; border-radius: var(--round-full); background: var(--button-plain); box-shadow: var(--button-plain-shadow); }
.push-button.is-main { background: var(--button-main); box-shadow: var(--button-main-shadow); }
.mock-toggle { position: relative; width: 32px; height: 19px; margin-left: auto; border-radius: var(--round-full); background: var(--button-main); box-shadow: var(--switch-on-edge); }
.mock-toggle::after { content: ""; position: absolute; top: 3px; right: 3px; width: 13px; height: 13px; border-radius: var(--round-full); background: var(--knob-glass); box-shadow: var(--knob-shadow); }`;
const line = (width) => `<i class="line" style="width:${width}"></i>`;
export const previewMarkup = (tone, set = VISUAL_SETS[0], icons = ICON_SETS[0]) => {
  const sign = (name) => svgIcon(name, "", icons);
  return `<div id="app" class="stage has-clear-bars${set.centeredTitle ? " has-centered-title" : ""}" data-visual-set="${set.id}" data-theme="${tone === "dark" ? "dark" : "light"}" data-window-material="glass"><div class="statusbar" data-ink="${tone === "dark" ? "light" : "dark"}"><i class="workspace-slot is-active"></i><i class="workspace-slot"></i><span class="island-clock-button">9:41</span><i class="status-icon-btn">${sign("wifi")}</i><i class="status-icon-btn">${sign("bell")}</i></div>
<div class="window is-focused"><div class="window-glass"></div><div class="titlebar"><div class="window-controls">${[["close", "x"], ["minimize", "minus"], ["maximize", "maximize"]].map(([name, icon]) => `<i class="win-control win-${name}">${sign(icon)}</i>`).join("")}</div><span class="window-app-button"><span class="window-title">${set.label}</span></span></div>
<div class="window-body"><div class="content"><aside><i class="sidebar-row is-active">${line("70%")}</i><i class="sidebar-row">${line("84%")}</i><i class="sidebar-row">${line("60%")}</i></aside><div class="page"><div class="card">${line("58%")}${line("86%")}<span class="row"><i class="push-button is-main"></i><i class="push-button"></i><i class="mock-toggle is-on"></i></span></div><slot></slot></div></div></div></div></div>`;
};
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
      const set = VISUAL_SETS.find(({ id }) => id === this.getAttribute("set")) ?? VISUAL_SETS[0];
      const values = await valuesOf(set);
      root.adoptedStyleSheets = [values, drawing];
      root.innerHTML = previewMarkup(this.getAttribute("tone"), set, ICON_SETS.find(({ id }) => id === (this.getAttribute("icons") ?? set.id)));
    }
  });
}
