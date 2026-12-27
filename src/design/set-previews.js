// Pictures of the sets to choose from, side by side like the wallpapers: a Visual Set
// as a small desktop, an Icon Set by some of its icons, a Sound Set by the notes of
// its start, and the buttons to hear one without choosing it.
import { appIcon, lightAndDark, menuBar, pictureChoice, pushButton, selectButton, settingRow, tabList, waitRing, windowButton, windowTitleButton } from "../ui/components.js";
import { shorthornMark } from "./brand.js";
import { t } from "../i18n.js";
import { ICON_SETS, appIconArtwork, barIcon, fileArtwork, svgIcon, tileValues } from "./icons.js";
import { SOUND_SETS } from "../sound/sounds.js";
import { SCREEN_SETS, formOf, groundMoves, hasPanel, screenStyle } from "../session/screen-sets.js";
import { BOOT_SAMPLES, beams, CLOCK_SHAPE, faceShapes, pageSample } from "../session/paper-screens.js";
import { sampleSilk } from "../session/silk-light.js";
import { panelSample } from "../session/start-panel.js";
import { CURSOR_SETS } from "./cursor-sets.js";
import { pointerMarkup } from "../ui/pointer.js";
import { THEME_SETS } from "./theme-sets.js";
import { WALLPAPERS } from "../data.js";
import { VISUAL_SETS, setAddress } from "./visual-sets.js";

// Where nothing is to be chosen, `chosen` is null: then they are only pictures.
const optionsOf = (kind, sets, chosen, picture) => sets.map((set) => ({ text: set.label, picture: picture(set), active: set.id === chosen, attrs: { [`data-${kind}-set-choice`]: set.id } }));
const choiceOf = (label, kind, sets, chosen = sets[0].id, picture) => pictureChoice({ label: t(label), still: chosen === null, options: optionsOf(kind, sets, chosen, picture) });

// A picture belongs to its set alone: it is the same in the settings and in the gallery, whichever design, accent colour or
// wallpaper is in use. So it lies in a shadow tree (installSetPreviews), on the wallpaper of its design and in the accent
// colour that comes with it. `accentOf(wallpaper, tone)` is given by main.js.
let accentOf = null;
const wallpaperFor = (id) => (THEME_SETS.find(({ sets }) => sets.visual === id) ?? THEME_SETS[0]).wallpaper;
const inOwnColor = (id, tone) => {
  const accent = accentOf?.(wallpaperFor(id), tone);
  return accent ? ` style="--accent:${accent};--system-accent:${accent};--lively-accent:${accent}"` : "";
};
const scene = (wallpaper, tone) => `<i class="wallpaper-scene" data-scene="${wallpaper}" data-tone="${tone}"></i>`;
// Parts of the system as they are, with the stylesheets of the system and of the set `id`
const inSet = (id, tone, markup) => `<set-preview set="${id}" tone="${tone}"${inOwnColor(id, tone)}><template>${markup}</template></set-preview>`;

export const visualSetChoice = (chosen) => choiceOf("Visual Set", "visual", VISUAL_SETS, chosen, ({ id }) =>
  lightAndDark((tone) => `${scene(wallpaperFor(id), tone)}<set-preview set="${id}" tone="${tone}"${inOwnColor(id, tone)}></set-preview>`));

// All that belongs to a design at once: its bar and its window on its wallpaper, with some of its icons in it
const themeSetPicture = ({ sets, wallpaper }) => lightAndDark((tone) => `${scene(wallpaper, tone)}<set-preview set="${sets.visual}" icons="${sets.icon}" tone="${tone}"${inOwnColor(sets.visual, tone)}></set-preview>`);
export const themeSetChoice = (chosen) => choiceOf("Theme Set", "theme", THEME_SETS, chosen, themeSetPicture);
// The same in a pull-down menu; `otherwise` is said when the parts belong to different designs
export const themeSetMenu = (chosen, otherwise) => selectButton({ label: t("Theme Set"), otherwise: chosen ? undefined : otherwise, options: optionsOf("theme", THEME_SETS, chosen, themeSetPicture) });
// What a Theme Set chooses, in words
export const themeSetParts = ({ sets, wallpaper }) => `${Object.entries(sets).map(([kind, id]) => `${kind}: ${id}`).join(", ")}, wallpaper: ${t(WALLPAPERS.find(({ id }) => id === wallpaper).label)}`;

// The same things in both halves, so that they can be compared
export const iconSetChoice = (chosen) => choiceOf("Icon Set", "icon", ICON_SETS, chosen, (set) => {
  const tiles = Object.entries(tileValues(set)).map(([name, value]) => `${name}:${value}`).join(";");
  const app = (id) => `<span class="app-icon">${appIconArtwork(id, "window", set)}</span>`;
  return lightAndDark((tone) => inSet(set.id, tone, `<i class="icon-tile-sample icon-set-sample" data-tone="${tone}" data-tile="${tone}" style="${tiles}"><span>${app("files")}${app("music")}${fileArtwork("folder", undefined, set)}${fileArtwork("image", undefined, set)}${svgIcon("search", "", set)}${svgIcon("bell", "", set)}</span></i>`));
});

// The arrow, the hand, the mark in a text and the one for a width, on a light and a dark ground
export const cursorSetChoice = (chosen) => choiceOf("Cursor Set", "cursor", CURSOR_SETS, chosen, (set) =>
  lightAndDark((tone) => `<i class="icon-tile-sample cursor-set-sample" data-tone="${tone}"><span>${["default", "pointer", "text", "ew-resize"].map((kind) => pointerMarkup(kind, "auto", 32, "", set)).join("")}</span></i>`));

// The start as it is, the lock screen as it is, the sign-in screen while one chooses who one is, small
const PERSON = '<i class="screen-face"></i>';
const quoted = (area, set) => screenStyle(area, set).replace(/"/g, "&quot;");
// Words on a wallpaper that is dark in both themes are white in both.
const toneOn = (wallpaper) => (WALLPAPERS.find(({ id }) => id === wallpaper)?.dark ? ";--session-tone:255 255 255" : "");
// The clock on its shape, and people as rows of a panel
const shapesSample = (area, set, wallpaper) => lightAndDark((tone) => scene(wallpaper, tone) + inSet(set.id, tone, `<i class="screen-sample is-shapes" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}">${area === "lock"
  ? `<b style="${CLOCK_SHAPE}">09<br>41</b>`
  : `<b style="${CLOCK_SHAPE}">09<br>41</b><i class="shape-panel">${[0, 1, 2].map((index) => `<i><i class="screen-face" style="${faceShapes(index)}"></i></i>`).join("")}</i>`}</i>`));
// A band along the foot with the people on it, and on the lock screen one of them above it
const ledgeSample = (area, set, wallpaper) => lightAndDark((tone) => scene(wallpaper, tone) + inSet(set.id, tone, `<i class="screen-sample is-ledge" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}">${beams}<i class="session-ledge"></i>${area === "lock" ? '<i class="screen-face"></i><i class="screen-line"></i>' : `<i class="screen-people">${PERSON.repeat(3)}</i>`}<i class="screen-round"></i><b>9:41</b></i>`));
// A window with its title bar and its bar of menus as they are, by day and by night, in the look of a Visual Set. Beside the
// pictures of the sets it has the accent colour in use.
export const windowSample = (id = VISUAL_SETS[0].id, { focused = true, open = "", tabs } = {}) => `<i class="window-samples">${["light", "dark"].map((tone) => `<i class="window-sample">${scene(wallpaperFor(id), tone)}<set-preview set="${id}" tone="${tone}" style="--accent:inherit;--system-accent:inherit;--lively-accent:inherit"><template><section class="window ${tabs ? "is-csd" : "has-menubar"}${focused ? " is-focused" : ""}" data-app-id="${tabs ? "browser" : "notes"}" style="position:absolute;inset:14px 14px -20px;width:auto;height:auto;animation:none"><div class="window-glass"></div><header class="titlebar"><div class="window-controls" data-end="left">${["close", "minimize", "maximize"].map((name) => windowButton({ name })).join("")}</div>${tabs ? `<div class="csd-header is-roomy">${tabList({ label: t("Tabs"), tabs })}</div>` : windowTitleButton({ picture: appIcon("notes"), title: t("Window title"), open: open === "title" })}<div class="window-controls" data-end="right"></div></header>${tabs ? "" : menuBar({ label: t("Menu bar"), items: ["File", "Edit", "View"].map((label) => ({ label: t(label), open: open === label })) })}<div class="window-body"></div></section></template></set-preview></i>`).join("")}</i>`;
export const SCREEN_SET_NAMES = { boot: "Boot Set", login: "Login Set", lock: "Lock Set" };
const bootSample = (area, set) => inSet(set.id, "dark", `<i class="boot-sample" style="${quoted(area, set)}">${hasPanel(area, set) ? panelSample() : formOf(area, set) ? BOOT_SAMPLES[formOf(area, set)]() : `${shorthornMark()}${waitRing({ round: true })}`}</i>`);
const screenSample = (area, set, wallpaper) => lightAndDark((tone) => scene(wallpaper, tone) + inSet(set.id, tone, `<i class="screen-sample${formOf(area, set) ? ` is-page is-${formOf(area, set)}` : ""}" data-tone="${tone}" style="${quoted(area, set)}${toneOn(wallpaper)}"><b>9:41</b>${formOf(area, set) ? pageSample({ asks: area === "login" }) : area === "lock"
  ? '<i class="screen-line"></i>'
  : `<i class="screen-people">${PERSON.repeat(3)}</i><i class="screen-round"></i>`}</i>`));
// The ground a set has of its own instead of the wallpaper, and nothing on it
export const screenGroundChoice = (area, id) => {
  const set = SCREEN_SETS[area].find((one) => one.id === id);
  return pictureChoice({ label: t("Wallpaper"), still: true, options: [{ text: t("Ground of the set {name}", { name: set.label }), picture: lightAndDark((tone) => inSet(set.id, tone, `<i class="screen-sample${formOf(area, set) ? ` is-${formOf(area, set)}` : ""}" data-tone="${tone}" style="${quoted(area, set)}">${groundMoves(area, set) ? beams : ""}</i>`)) }] });
};
const SCREEN_SAMPLES = { shapes: shapesSample, ledge: ledgeSample };
export const screenSetChoice = (area, chosen) => choiceOf(SCREEN_SET_NAMES[area], area, SCREEN_SETS[area], chosen, (set) =>
  (area === "boot" ? bootSample : SCREEN_SAMPLES[formOf(area, set)] ?? screenSample)(area, set, wallpaperFor(set.id)));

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
  const times = notes.map(([at]) => at);
  const [low, high, start, end] = [Math.min(...keys), Math.max(...keys), Math.min(...times), Math.max(...times)];
  const points = notes.map(([at, key, gain]) => [14 + ((at - start) / Math.max(0.1, end - start)) * 132, 78 - ((key - low) / (high - low || 1)) * 56, 2.5 + gain * 3.5].map((value) => Number(value.toFixed(1))));
  return `<svg class="sound-picture" viewBox="0 0 160 100" fill="none" aria-hidden="true"><path d="M${points.map(([x, y]) => `${x} ${y}`).join("L")}"/>${points.map(([x, y, size]) => `<circle cx="${x}" cy="${y}" r="${size}"/>`).join("")}</svg>`;
}

export const soundSetChoice = (chosen) => choiceOf("Sound Set", "sound", SOUND_SETS, chosen, (set) => lightAndDark((tone) => inSet(set.id, tone, soundPicture(set))));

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
:host { all: initial; position: absolute; inset: 0; pointer-events: none; }
.stage { position: absolute; top: 0; left: 0; width: 400px; height: 250px; transform: scale(tan(atan2(100cqw, 400px))); transform-origin: 0 0; color: var(--ink); font-family: var(--font-sans); font-style: normal; --bar-size: 32px; --bar-border: 0px; --window-border: 0px; --titlebar-size: 32px; --wash-at: 14px; }
i, button { display: block; box-sizing: border-box; margin: 0; padding: 0; border: 0; font: inherit; }
.statusbar { position: absolute; inset: 0 0 auto; display: flex; align-items: center; gap: 5px; height: 26px; padding: 0 9px; box-shadow: var(--edge-bar); }
.stage:not([data-visual-set="aurora"]) .statusbar { background: rgb(var(--lg-tint) / var(--lg-alpha)); }
.workspace-slot { display: grid; place-items: center; width: 20px; height: 18px; border-radius: var(--round-chip); color: var(--ink); font-size: 11px; font-weight: 600; }
.workspace-slot.is-active { color: var(--pick-ink); background: var(--pick-bg); box-shadow: var(--pick-shadow); }
.island-clock-button { position: absolute; left: 50%; translate: -50%; display: grid; place-items: center; width: 58px; height: 18px; border-radius: var(--round-full); background: var(--island-bg); box-shadow: var(--island-edge); color: var(--island-ink); font-size: 11px; font-weight: 600; }
.status-right { display: flex; align-items: center; gap: 6px; margin-left: auto; zoom: 0.7; }
.task-tray, .permission-summary { display: flex; align-items: center; }
.tray-item, .permission-summary i { display: grid; place-items: center; width: 27px; height: 26px; color: inherit; }
.permission-list { color: #ffffff; }
.stage[data-theme="dark"] .permission-list { color: #0b1526; }
.permission-summary { box-sizing: border-box; height: 28px; padding: 0 7px; border-radius: var(--round-full); background: var(--system-accent); box-shadow: var(--island-edge); }
.icon { width: 13px; height: 13px; }
.status-right .icon { width: 17px; height: 17px; }
.window { position: absolute; inset: 44px 34px -30px; display: grid; grid-template-rows: 32px 1fr; border-radius: var(--radius-window); overflow: hidden; box-shadow: var(--cast-top); }
.window-glass { position: absolute; inset: 0; border-radius: inherit; background: rgb(var(--lg-tint) / var(--lg-alpha)); backdrop-filter: blur(6px) saturate(1.6); box-shadow: inset 0 0 0 1px var(--lg-rim), var(--edge-window); }
.titlebar { position: relative; display: flex; align-items: center; gap: 10px; padding: 0 9px; }
.window-controls { display: flex; gap: min(var(--window-button-gap), 9px); }
.win-control { display: grid; place-items: center; width: min(var(--window-button-size), 22px); height: min(var(--window-button-size), 22px); border: var(--window-button-border, 1px solid rgb(var(--fill-rgb) / var(--window-button-line))); border-radius: var(--window-button-round); background: var(--window-button-bg, rgb(var(--fill-rgb) / var(--window-button-fill))); box-shadow: var(--window-button-shadow, var(--window-button-edge)); color: var(--window-button-ink, var(--ink)); }
.win-control .icon { width: min(var(--window-button-sign), 14px); height: min(var(--window-button-sign), 14px); opacity: var(--window-button-clear, 0.7); stroke-width: 2.6; }
.window-app-button { display: flex; align-items: center; height: 22px; background: none; }
.has-centered-title .window-app-button { position: absolute; right: 0; left: 0; width: fit-content; margin-inline: auto; }
.window-title { font-size: 13px; font-weight: 600; }
.window-body { position: relative; margin: 0 3px; background: var(--window-content-bg); overflow: hidden; }
.content { display: grid; grid-template-columns: 92px 1fr; height: 100%; }
aside { display: grid; padding: 10px 7px; }
.sidebar-list { display: grid; align-content: start; gap: 6px; }
#app#app .sidebar-list { overflow: visible !important; }
.sidebar-row { display: flex; align-items: center; height: 19px; padding: 0 8px; border-radius: var(--round-chip); }
.sidebar-row.is-active { color: var(--pick-ink); background: var(--pick-bg); box-shadow: var(--pick-shadow); }
.line { width: 100%; height: 4px; border-radius: 2px; background: var(--ink-muted); }
.sidebar-row.is-active .line { background: currentColor; }
.page { display: grid; align-content: start; gap: 11px; padding: 11px 13px; }
.card { display: grid; gap: 7px; padding: 11px; border-radius: var(--app-card-radius); background: var(--app-card-bg); box-shadow: var(--app-card-shadow); }
.card .line:first-child { width: 58%; height: 6px; background: var(--ink); }
.row { display: flex; align-items: center; gap: 9px; margin-top: 3px; }
.push-button { width: 48px; height: 20px; border-radius: var(--round-full); background: var(--button-plain); box-shadow: var(--button-plain-shadow); }
.push-button.is-main { background: var(--button-main); box-shadow: var(--button-main-shadow); }
.mock-toggle { position: relative; width: 32px; height: 19px; margin-left: auto; border-radius: var(--round-full); background: var(--button-main); box-shadow: var(--switch-on-edge); }
.theme-sample { display: flex; justify-content: space-around; }
.theme-sample .file-art { display: block; width: 52px; height: 52px; }
.mock-toggle::after { content: ""; position: absolute; top: 3px; right: 3px; width: 13px; height: 13px; border-radius: var(--round-full); background: var(--knob-glass); box-shadow: var(--knob-shadow); }`;
const line = (width) => `<i class="line" style="width:${width}"></i>`;
// `files`: with some files of the Icon Set on the page
export const previewMarkup = (tone, set = VISUAL_SETS[0], icons = ICON_SETS[0], files = false) => {
  const sign = (name) => svgIcon(name, "", icons);
  // On the bar as there: signs in colour where the set has them, the task tray, and beside it what is in use
  const barSign = (name) => barIcon(name, icons);
  return `<div id="app" class="stage has-clear-bars${set.centeredTitle ? " has-centered-title" : ""}" data-visual-set="${set.id}" data-theme="${tone === "dark" ? "dark" : "light"}" data-window-material="glass"><div class="statusbar" data-ink="${tone === "dark" ? "light" : "dark"}">${[1, 2, 3].map((number) => `<i class="workspace-slot${number === 1 ? " is-active" : ""}"><span>${number}</span></i>`).join("")}<span class="island-clock-button">9:41</span><div class="status-right"><div class="task-tray">${["wifi", "volume"].map((name) => `<i class="tray-item">${barSign(name)}</i>`).join("")}</div><div class="status-permissions"><div class="permission-list"><span class="permission-summary">${["clipboard", "bell"].map((name) => `<i>${barSign(name)}</i>`).join("")}</span></div></div></div></div>
<div class="window is-focused"><div class="window-glass"></div><div class="titlebar"><div class="window-controls">${[["close", "x"], ["minimize", "minus"], ["maximize", "maximize"]].map(([name, icon]) => `<i class="win-control win-${name}">${sign(icon)}</i>`).join("")}</div><span class="window-app-button"><span class="window-title">${set.label}</span></span></div>
<div class="window-body"><div class="content"><aside><div class="sidebar-list"><i class="sidebar-row is-active">${line("70%")}</i><i class="sidebar-row">${line("84%")}</i><i class="sidebar-row">${line("60%")}</i></div></aside><div class="page"><div class="card">${line("58%")}${line("86%")}<span class="row"><i class="push-button is-main"></i><i class="push-button"></i><i class="mock-toggle is-on"></i></span></div>${files ? `<i class="theme-sample" style="--folder-front:var(--system-accent);--folder-back:color-mix(in oklab, var(--system-accent) 58%, #000000)">${["folder", "image", "note"].map((name) => fileArtwork(name, undefined, icons)).join("")}</i>` : ""}</div></div></div></div></div>`;
};
// An #app around parts of the system that only holds them: it has the values of the system and the set, and no place of its own.
const PART = `
:host { all: initial; position: absolute; inset: 0; pointer-events: none; }
#app#app#app#app#app#app { position: absolute; inset: 0; display: block; width: auto; min-width: 0; height: auto; min-height: 0; margin: 0; padding: 0; overflow: visible; background: none; font-family: var(--font-sans); isolation: auto; }`;
// The values that stand at the root of a page stand at the root of the picture.
export const forPreview = (css) => css.replace(/:root\b/g, ":host");

export function installSetPreviews({ accentOf: accents } = {}) {
  accentOf = accents;
  const made = new Map();
  const sheetOf = (css) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    return sheet;
  };
  const drawing = sheetOf(DRAWING);
  const part = sheetOf(PART);
  let system = null; // styles.css, read once for all pictures
  const read = (address) => fetch(address).then((answer) => (answer.ok ? answer.text() : "")).then((css) => sheetOf(forPreview(css)));
  const valuesOf = (set) => {
    if (!made.has(set.id)) made.set(set.id, read(setAddress(set)));
    return made.get(set.id);
  };
  window.customElements.define("set-preview", class extends HTMLElement {
    async connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({ mode: "open" });
      const set = VISUAL_SETS.find(({ id }) => id === this.getAttribute("set")) ?? VISUAL_SETS[0];
      const values = await valuesOf(set);
      const tone = this.getAttribute("tone");
      const parts = this.querySelector(":scope > template");
      if (parts) {
        system ??= read(new URL("../styles.css", import.meta.url).href);
        root.adoptedStyleSheets = [values, await system, part];
        root.innerHTML = `<div id="app" data-visual-set="${set.id}" data-theme="${tone}" data-window-material="glass" data-app-menu-mode="disabled" data-icon-tile="${tone}" style="${this.getAttribute("style") ?? ""}">${parts.innerHTML}</div>`;
        // The ground of signing in and of the lock screen is drawn as it is there.
        for (const ground of root.querySelectorAll(".session-beams")) sampleSilk(ground);
        return;
      }
      root.adoptedStyleSheets = [values, drawing];
      const icons = this.getAttribute("icons");
      root.innerHTML = previewMarkup(tone, set, ICON_SETS.find(({ id }) => id === (icons ?? set.id)), Boolean(icons));
    }
  });
}
