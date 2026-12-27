// The shared parts of the apps, as markup. Every app builds its controls with
// these; the Design Gallery shows them. Their look is in styles.css under
// "Shared parts". Texts come in translated and are escaped here.
import { APPS } from "../data.js";
import { t } from "../i18n.js";
import { appIconArtwork, barIcon, svgIcon } from "../design/icons.js";
import { classes, escapeText } from "./text.js";

// { "data-x": "1", disabled: true, title: null } → ` data-x="1" disabled`
export function attributes(values = {}) {
  return Object.entries(values)
    .filter(([, value]) => value !== false && value !== null && value !== undefined)
    .map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${escapeText(value)}"`))
    .join("");
}

// The rounded tile of an app with its symbol
export function appIcon(appId, extraClass = "") {
  const app = APPS[appId] || { color: "#9aa4b2", glyph: "window" };
  return `<span class="app-icon ${extraClass}" style="--app-color:${app.color}">${appIconArtwork(appId, app.glyph)}</span>`;
}

// ---------- Buttons ----------

// `tone`: "main" for the one main action of a page, "danger" for what cannot
// be undone, otherwise plain. `iconAttrs` and `labelAttrs` mark parts that
// change while the button is shown.
export function pushButton({ label, icon, tone = "", large = false, small = false, className, attrs, iconAttrs, labelAttrs }) {
  const symbol = icon ? `<span class="push-icon"${attributes(iconAttrs)}>${svgIcon(icon)}</span>` : "";
  const text = labelAttrs ? `<span${attributes(labelAttrs)}>${escapeText(label)}</span>` : escapeText(label);
  return `<button class="${classes("push-button", tone && `is-${tone}`, large && "is-large", small && "is-small", className)}" type="button"${attributes(attrs)}>${symbol}${text}</button>`;
}

// A button with only an icon, its name as the tooltip. `shape`: "" in a
// toolbar, "round", "small" inside a row, "corner" on the corner of something
// that it removes, "bare" on the wallpaper.
export function toolButton({ icon, label, active, hint = "", shape = "", className, attrs }) {
  return `<button class="${classes("tool-button", shape && `is-${shape}`, active && "is-active", className)}" type="button"${attributes({ "aria-pressed": active === undefined ? null : String(active), "aria-label": label, title: `${label}${hint}`, ...attrs })}>${svgIcon(icon)}</button>`;
}

// Something takes a while, and nobody knows how long: light runs round a
// groove. It cannot be held, so it has no knob or bead: only light. It has the colour of the text around it.
// How long a banner stays, as a bar and in figures; both read --time-left (1 to 0)
export const bannerCountdown = () => `<span class="banner-time" aria-hidden="true"><i><b></b></i><span>${escapeText(t("{count} s left", { count: "\u0000" })).replace("\u0000", "<em></em>")}</span></span>`;

// What a banner shows below its words while the pointer is over it, in sets where its time runs down
export const bannerOptions = () => `<span class="banner-options"><button type="button" data-banner="options" aria-haspopup="menu">${escapeText(t("More options"))}${svgIcon("chevronDown")}</button></span>`;

// A Visual Set can have another sign of waiting in its place, but not where it is `round`.
// In one ink with `round`, the same in every design, for the screens where the system starts and ends; <b> is the head of its light, <i> how that opens behind it
export const waitRing = ({ size = "", round = false } = {}) => `<i class="${classes("wait-ring", size && `is-${size}`, round && "is-round")}" aria-hidden="true"><b><i></i><i></i></b></i>`;
// In its place when it did not work; the words for it stand beside it.
export const waitFailed = ({ size = "" } = {}) => `<i class="${classes("wait-failed", size && `is-${size}`)}" aria-hidden="true">!</i>`;

export const closeButton = ({ label, shape = "round", ...rest }) => toolButton({ icon: "x", label, shape, ...rest });

// Back to where one came from; with `text` it names the place.
export function backButton({ label, text, shape = "round", className, attrs }) {
  if (!text) return toolButton({ icon: "chevronLeft", label, shape, className, attrs });
  return `<button class="${classes("tool-button is-named", className)}" type="button"${attributes(attrs)}>${svgIcon("chevronLeft")}<span>${escapeText(text)}</span></button>`;
}

// One further (1) or back (-1)
export const stepButton = ({ step, label, shape = "round", ...rest }) => toolButton({ icon: step < 0 ? "chevronLeft" : "chevronRight", label, shape, ...rest });

// ---------- Choices ----------

export function switchButton({ label, on, attrs }) {
  return `<button class="${classes("mock-toggle", on && "is-on")}" type="button" role="switch"${attributes({ ...attrs, "aria-checked": String(Boolean(on)), "aria-label": label })}></button>`;
}

// One of a few options, side by side. Options with an icon show only that.
export function segment({ label, options, className }) {
  const items = options.map(({ text, icon, active, disabled, attrs }) =>
    `<button class="${classes("menu-mode-option", active && "is-active")}" type="button"${attributes({ ...attrs, "aria-pressed": String(Boolean(active)), disabled: Boolean(disabled), "aria-label": icon ? text : null, title: icon ? text : null })}>${icon ? svgIcon(icon) : escapeText(text)}</button>`,
  );
  return `<span class="${classes("menu-mode-segment", className)}" role="group" aria-label="${escapeText(label)}">${items.join("")}</span>`;
}

// The bar all sliders and seek bars share: a line that is lit up to the knob.
function track({ label, value, min = 0, max, step = 1, attrs }) {
  const progress = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  return `<span class="player-range-wrap" style="--seek-progress:${progress.toFixed(4)}">
      <input class="player-range" type="range"${attributes({ min, max, step, value, ...attrs, "aria-label": label })}>
      <span class="player-range-dot" aria-hidden="true"></span><span class="player-range-comet" aria-hidden="true"></span>
    </span>`;
}

// One of several options: the chosen one on a button, all of them in a menu
// that opens over it. The menu is a popover inside the button's row, so a click
// on an option arrives where one on a segment does. See select.js.
// `picture` is markup, as in pictureChoice, and stands before the words.
const checkedOption = (role) => ({ text, picture, active, attrs }) =>
  `<button class="${classes("menu-item", active && "is-active")}" type="button" role="${role}"${attributes({ ...attrs, "aria-checked": String(Boolean(active)) })}><span class="menu-icon">${svgIcon("check")}</span>${picture ? `<span class="picture" aria-hidden="true">${picture}</span>` : ""}<span class="menu-label">${escapeText(text)}</span></button>`;

// `otherwise`: what it says when none of the options is the chosen one
export function selectButton({ label, options, className, otherwise }) {
  const chosen = options.find(({ active }) => active) || (otherwise ? { text: otherwise } : options[0]);
  const disabled = options.every((option) => option.disabled);
  const items = options.map(checkedOption("menuitemradio"));
  return `<span class="${classes("select", className)}"><button class="select-button" type="button" aria-haspopup="menu" aria-expanded="false"${attributes({ "aria-label": `${label}: ${chosen.text}`, "data-select-label": label, "data-select-otherwise": otherwise ?? null, disabled })}><span>${escapeText(chosen.text)}</span>${svgIcon("chevronUpDown")}</button><div class="context-menu select-menu" popover role="menu" aria-label="${escapeText(label)}">${items.join("")}</div></span>`;
}

// Up to three short options lie side by side, others go into a menu, so that
// the words beside them keep their room. A wide letter counts as one.
const textWidth = (text) => [...text].reduce((sum, letter) => sum + (letter > "\u2e80" ? 1 : 0.55), 0);
export const choice = (values) => (values.options.length > 3 || textWidth(values.options.map(({ text }) => text).join("")) > 9 ? selectButton(values) : segment(values));

// Options that are picked by their look. `picture` is markup. With `still` they are only to be looked at.
export function pictureChoice({ label, options, still = false }) {
  const items = options.map(({ text, picture, active, attrs }) => still
    ? `<span class="picture-sample"><span class="picture">${picture}</span><span>${escapeText(text)}</span></span>`
    : `<button class="${classes("picture-option", active && "is-active")}" type="button"${attributes({ ...attrs, "aria-pressed": String(Boolean(active)) })}><span class="picture">${picture}</span><span>${escapeText(text)}</span></button>`,
  );
  return `<span class="picture-choice" role="group" aria-label="${escapeText(label)}">${items.join("")}</span>`;
}

// A picture in two halves for what looks different in the dark theme
export const lightAndDark = (half) => `<i class="picture-half">${half("light")}</i><i class="picture-half is-dark">${half("dark")}</i>`;

// What lies behind the coloured symbols of the apps: white, dark, or either
// after the theme
export const ICON_TILES = [["light", "Light"], ["dark", "Dark"], ["auto", "Like the theme"]];

export function iconTileChoice(chosen) {
  const sample = (tile, tone) => `<i class="icon-tile-sample" data-tile="${tile}" data-tone="${tone}">${appIcon("files")}</i>`;
  const options = ICON_TILES.map(([value, label]) => ({ text: t(label), picture: lightAndDark((tone) => sample(value === "auto" ? tone : value, tone)), active: value === chosen, attrs: { "data-icon-tile-choice": value } }));
  return pictureChoice({ label: t("Background of app icons"), options });
}

// A round control of the Control Center. `on` is left out where there is
// nothing to switch.
export function controlTile({ label, detail, icon, on, attrs }) {
  return `<button class="${classes("control-toggle", on && "is-on")}" type="button"${attributes({ ...attrs, "aria-pressed": on === undefined ? null : String(on) })}>${svgIcon(icon)}<span>${escapeText(label)}</span><small>${escapeText(detail)}</small></button>`;
}

// A colour of one's own, with its value beside it
export const colorField = ({ label, value, disabled = false, attrs }) => `<label class="color-field"><input type="color"${attributes({ ...attrs, value, disabled, "aria-label": label })}><output>${escapeText(value)}</output></label>`;

export function slider({ label, value, min = 0, max, step = 1, unit = "", attrs }) {
  return `<label class="setting-slider">${track({ label, value, min, max, step, attrs })}<output>${escapeText(`${value}${unit}`)}</output></label>`;
}

// The seek bar of a player: elapsed time, a light that has come this far, and
// the full length. `value` and `max` are in the same unit.
export function seekBar({ label, value, max, start, end, playing = false, className, attrs, startAttrs, endAttrs }) {
  return `<div class="${classes("player-seek", className, playing ? "is-playing" : "is-paused")}">
    <span class="player-time"${attributes(startAttrs)}>${escapeText(start)}</span>
    ${track({ label, value: Math.round(value), max, attrs })}
    <span class="player-time"${attributes(endAttrs)}>${escapeText(end)}</span>
  </div>`;
}

// A thick bar that fills up to its level, with its sign inside.
// How much of something is used. Only to be read, so nothing in it can be held.
export function usageBar({ label, used, size }) {
  const share = Math.min(1, Math.max(0, used / size));
  return `<span class="${classes("usage-bar", share >= 0.9 && "is-full")}" style="--used:${share.toFixed(3)}" role="meter"${attributes({ "aria-label": label, "aria-valuemin": 0, "aria-valuemax": size, "aria-valuenow": used })}><i></i></span>`;
}

// How far something has come. Without a value nobody knows how long it takes, and a piece runs along instead.
// `failed` says why it stopped; the bar stays where it was.
export function progressBar({ label, value = null, max = 100, failed = "" }) {
  const known = value !== null;
  const share = known ? Math.min(1, Math.max(0, value / max)) : 0;
  return `<span class="${classes("progress-bar", failed ? "is-failed" : !known ? "is-open" : value >= max && "is-done")}" role="progressbar"${known ? ` style="--done:${share.toFixed(3)}"` : ""}${attributes({ "aria-label": label, "aria-valuemin": known && 0, "aria-valuemax": known && max, "aria-valuenow": known && value, "aria-valuetext": failed || null })}><i></i></span>`;
}

// Something that loads: its name, the bar, and in words how it goes. With `failed` the note says what went wrong, is read
// out at once, and `action` (markup) offers a way on.
export const loadStatus = ({ label, value, max, note, failed = false, action = "" }) => `<div class="${classes("load-status", failed && "is-failed")}"><strong>${escapeText(label)}</strong>${progressBar({ label, value, max, failed: failed ? note : "" })}<p role="${failed ? "alert" : "status"}">${escapeText(note)}</p>${action}</div>`;

// It has come further. Only what is new is changed, so that its light runs on.
export function moveLoadStatus(status, { value, max = 100, note }) {
  const bar = status.querySelector(".progress-bar");
  bar.style.setProperty("--done", Math.min(1, value / max).toFixed(3));
  bar.setAttribute("aria-valuenow", value);
  bar.classList.toggle("is-done", value >= max);
  status.querySelector("p").textContent = note;
}

// The way to where one is, each step but the last leading back there. `steps`: { label, attrs }
export const breadcrumbs = ({ label, className, steps }) => `<nav class="${classes("way", className)}" aria-label="${escapeText(label)}">${steps.map((step, index) => {
  const name = `<middle-name>${escapeText(step.label)}</middle-name>`;
  return index === steps.length - 1 ? `<strong aria-current="location">${name}</strong>` : `<button type="button"${attributes({ ...step.attrs, title: step.label })}>${name}</button>${svgIcon("chevronRight")}`;
}).join("")}</nav>`;

// Tabs in the header of a window or beside its page. With `close` each has a button for that: { label, attrs }.
export const tabList = ({ label, beside = false, tabs }) => `<div class="browser-tabs" role="tablist" aria-label="${escapeText(label)}" aria-orientation="${beside ? "vertical" : "horizontal"}">${tabs.map(({ title, color, active, attrs, close }) => `<div class="${classes("browser-tab", active && "is-active")}">
        <button class="browser-tab-main" type="button" role="tab"${attributes({ "aria-selected": String(Boolean(active)), ...attrs, title })}><i style="--tab-color:${color}"></i><span>${escapeText(title)}</span></button>
        ${close ? closeButton({ label: close.label, shape: "small", className: "browser-tab-close", attrs: close.attrs }) : ""}
      </div>`).join("")}</div>`;

// Tabs over a page, for what is open in it
export const pageTabs = ({ label, tabs }) => `<div class="code-tabs" role="tablist"${attributes({ "aria-label": label })}>${tabs.map(({ title, active, attrs }) => `<button class="${classes("code-tab", active && "is-active")}" type="button" role="tab"${attributes({ "aria-selected": String(Boolean(active)), ...attrs })}>${escapeText(title)}</button>`).join("")}</div>`;

export function levelSlider({ label, icon, value, min = 0, max = 100, attrs }) {
  return `<label class="level-slider" style="--level:${(value - min) / (max - min)}" title="${escapeText(label)}"><i class="level-fill" aria-hidden="true"></i><i class="level-light" aria-hidden="true"></i><span class="level-icon">${svgIcon(icon)}</span><input type="range" step="any"${attributes({ min, max, value, ...attrs, "aria-label": label })}><output class="level-value">${value}%</output></label>`;
}

export function searchField({ label, className, attrs }) {
  return `<span class="${classes("search-field", className)}">${svgIcon("search")}<input type="text"${attributes({ autocomplete: "off", spellcheck: "false", placeholder: label, "aria-label": label, ...attrs })}></span>`;
}

export function textField({ label, attrs }) {
  return `<input class="text-field" type="text"${attributes({ autocomplete: "off", "aria-label": label, ...attrs })}>`;
}

// ---------- Menus ----------

// An entry of a click menu or an app menu. `hint` is its shortcut. An icon is
// for what has a well-known sign; within a group all entries have one or none.
// One with `checked` can be switched on and off and has a check mark at
// its end, so that nothing is left free before the words of one that is off.
export function menuItem({ label, icon, hint, danger = false, disabled = false, checked, attrs }) {
  const switches = checked !== undefined;
  return `<button class="${classes("menu-item", danger && "is-danger")}" type="button" role="${switches ? "menuitemcheckbox" : "menuitem"}"${attributes({ ...attrs, disabled, "aria-checked": switches ? String(Boolean(checked)) : null })}>${icon ? `<span class="menu-icon">${svgIcon(icon)}</span>` : ""}<span class="menu-label">${escapeText(label)}</span>${hint ? `<span class="menu-hint">${escapeText(hint)}</span>` : ""}${checked ? `<span class="menu-icon menu-check">${svgIcon("check")}</span>` : ""}</button>`;
}

// Entries of a click menu; null puts a line between two groups.
export const menuItems = (items, attrs = () => ({})) => items.map((item, index) => (item ? menuItem({ ...item, attrs: attrs(index) }) : menuSeparator())).join("");

export const menuSeparator = () => '<div class="menu-separator" role="separator"></div>';

// With `attrs` the name can be pressed for more about the app.
export function menuHead(appId, label, { hint, attrs } = {}) {
  const name = `${appIcon(appId)}<span>${escapeText(label)}</span>`;
  if (!attrs) return `<div class="popover-menu-head">${name}</div>`;
  return `<button class="menu-item popover-menu-head" type="button" role="menuitem"${attributes({ ...attrs, title: hint, "aria-label": hint })}>${name}<span class="menu-icon">${svgIcon("chevronRight")}</span></button>`;
}


// ---------- Popups ----------

// What a popup of the system holds, always in this order: symbol, name and
// state with an optional switch, then rows, a list or a bar, then the actions
// and a note. `body` and `control` are markup.
export function popupCard({ icon, on = true, title, note, control = "", body = "", actions = "", hint }) {
  return `<div class="popup-card">
    <div class="popup-head"><span class="${classes("popup-icon", on && "is-on")}">${svgIcon(icon)}</span><div><strong>${escapeText(title)}</strong><small>${escapeText(note)}</small></div>${control}</div>
    ${body}
    ${actions ? `<div class="popup-actions">${actions}</div>` : ""}
    ${hint ? `<p class="popup-hint">${escapeText(hint)}</p>` : ""}
  </div>`;
}

// A name with its control at the right, or below it when that is `wide`
export const popupRow = ({ label, control, wide = false }) => `<div class="${classes("popup-row", wide && "is-wide")}"><span>${escapeText(label)}</span>${control}</div>`;

// The options of a pull-down menu, lying open
export const optionList = ({ label, options }) => `<div class="option-list" role="radiogroup" aria-label="${escapeText(label)}">${options.map(checkedOption("radio")).join("")}</div>`;

// The heading of a part that lies on the wallpaper, with words to press
export function popupTitle({ title, actions = [], className, attrs }) {
  const words = actions.map(({ label, attrs }) => `<button class="notices-clear" type="button"${attributes(attrs)}>${escapeText(label)}</button>`);
  return `<div class="${classes("popover-head", className)}"${attributes(attrs)}><strong>${escapeText(title)}</strong>${words.length ? `<span class="notices-actions">${words.join("")}</span>` : ""}</div>`;
}

// A symbol in the status bar. `on` is left out where there is nothing to
// switch; what is off is pale.
// The time in the status bar. Its parts have names, as a Visual Set may set them differently.
export const barClock = ({ date, hours, minutes }) => `<span class="clock-date">${escapeText(date)}</span> <span class="clock-time"><span class="clock-hours">${hours}</span><span class="clock-colon">:</span><span class="clock-minutes">${minutes}</span></span>`;

export function trayItem({ icon, label, title = label, on, attrs }) {
  return `<button class="${classes("tray-item", on === true && "is-active", on === false && "is-off")}" type="button"${attributes({ ...attrs, "aria-pressed": on === undefined ? null : String(on), "aria-label": label, title })}>${barIcon(icon)}</button>`;
}

// ---------- Windows and the status bar ----------

// A button of a window. `content` is what it shows, if that is not its usual symbol.
const WINDOW_SIGNS = { close: "x", minimize: "minus", maximize: "maximize" };
export const windowButton = ({ name, label, content, attrs }) => `<button class="win-control win-${name}" type="button"${attributes({ ...attrs, "aria-label": label })}>${content ?? svgIcon(WINDOW_SIGNS[name])}</button>`;

// The title in a title bar, which opens the menu of the app. An app that shows its name elsewhere has no `title`.
export const windowTitleButton = ({ picture, title, open = false, attrs }) => `<button class="${classes("window-app-button", open && "is-menu-open")}" type="button"${attributes(attrs)}>${picture}${title === undefined ? "" : `<span class="window-title">${escapeText(title)}</span>`}<span class="window-menu-arrow">${svgIcon("chevronDown")}</span></button>`;

// The bar of menus under a title bar. `items`: [{ label, attrs, open }]
export const menuBar = ({ label, items }) => `<div class="window-menubar" role="menubar" aria-label="${escapeText(label)}">${items.map(({ label: name, attrs, open }) => `<button class="${classes("window-menubar-button", open && "is-menu-open")}" type="button" role="menuitem"${attributes(attrs)}>${escapeText(name)}</button>`).join("")}</div>`;

// The number of a workspace in the status bar
export const workspaceSlot = ({ number, active, dynamic = false, className, attrs }) => `<button class="${classes("workspace-slot", active && "is-active", dynamic && "is-dynamic", className)}" type="button"${attributes(attrs)}><span>${number}</span>${dynamic ? '<i class="dynamic-dot" aria-hidden="true"></i>' : ""}</button>`;

// ---------- Rows, cards, headings ----------

// A row of an .app-sheet: what it is about on the left, its control on the
// right, the note under the name. `control` is markup.
export function settingRow({ title, note, control = "", className, unavailable = false }) {
  return `<div class="${classes("setting-row", className, unavailable && "is-unavailable")}"><span><strong>${escapeText(title)}</strong>${note ? `<small>${escapeText(note)}</small>` : ""}</span>${control}</div>`;
}

// An entry of the list at the side of a window. `content` is markup.
export function sidebarButton(className, id, active, content) {
  return `<button class="${className} ${active ? "is-active" : ""}" type="button" data-sidebar-entry="${escapeText(id)}" ${active ? 'aria-current="true"' : ""}>${content}</button>`;
}

export const sidebarRow = ({ id, label, icon, active }) => sidebarButton("sidebar-row", id, active, `${svgIcon(icon)}<span>${escapeText(label)}</span>`);

export const pageHead = (section, title) => `<span class="eyebrow">${escapeText(section)}</span><h2>${escapeText(title)}</h2>`;

// `text` is markup, so that it can hold keys and emphasis.
export const infoCard = ({ icon, title, text }) => `<article class="help-card"><span class="help-card-icon">${svgIcon(icon)}</span><h3>${escapeText(title)}</h3><p>${text}</p></article>`;

export const keyCaps = (keys) => keys.map((key) => `<kbd>${escapeText(key)}</kbd>`).join("");
