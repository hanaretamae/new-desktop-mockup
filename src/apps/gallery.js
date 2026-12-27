// Design Gallery: the design language of the apps and the shared parts, shown
// with the parts themselves (components.js), so it cannot differ from them.
import { avatarUrl } from "../session/avatars.js";
import { SYSTEM_LIGHT, glassMark, osName, shapeMark, shorthornMark } from "../design/brand.js";
import { classicMark, washMark } from "../design/classic-logo.js";
import { pictureCard } from "../ui/picture-card.js";
import { coverUrl } from "../music/covers.js";
import { APPS, WALLPAPERS } from "../data.js";
import COMMON from "../design/design-texts/common.js";
import { dial, timerRing } from "./clock.js";
import { appIcon, backButton, bannerCountdown, bannerOptions, breadcrumbs, closeButton, loadStatus, moveLoadStatus, waitFailed, waitRing, colorField, controlTile, iconTileChoice, infoCard, keyCaps, levelSlider, lightAndDark, menuHead, menuItem, menuItems, menuSeparator, optionList, pageHead, pageTabs, popupCard, popupRow, popupTitle, progressBar, pushButton, searchField, seekBar, segment, selectButton, settingRow, sidebarRow, slider, stepButton, switchButton, tabList, textField, toolButton, trayItem, usageBar } from "../ui/components.js";
import { t } from "../i18n.js";
import { FILE_ART, ICONS, ICON_SETS, fileArtwork, svgIcon } from "../design/icons.js";
import { pace, styleValue } from "../ui/pace.js";
import { DRAWN_LOOKS, POINTER_KINDS, POINTER_PIXELS, POINTER_SIZES, pointerMarkup } from "../ui/pointer.js";
import { NOTICE_SAMPLES, RANDOM_SENDER } from "../desktop/notices.js";
import { noticeMore, noticeOlder, noticeTools, noticeWords } from "../desktop/notice-view.js";
import { grouped, hitsMarkup, sidebar } from "../ui/sidebar-search.js";
import { WINDOW_MATERIALS } from "../wallpaper/scenery.js";
import { SCREEN_PARTS, SCREEN_SETS } from "../session/screen-sets.js";
import { cursorSetChoice, iconSetChoice, screenSetChoice, soundSamples, soundSetChoice, themeSetChoice, themeSetParts, visualSetChoice, windowSample } from "../design/set-previews.js";
import { checkBox, comboField, dataTable, dateField, disclosure, emptyState, formField, numberField, pageNotice, radioGroup, textArea, timeField, treeView } from "../ui/form-parts.js";
import { dialogCard } from "../ui/dialogs.js";
import { THEME_SETS } from "../design/theme-sets.js";
import { CURSOR_SETS } from "../design/cursor-sets.js";
import { SOUND_SETS } from "../sound/sounds.js";
import { SET_PARTS, VISUAL_SETS, designTexts, hasCountdown, runsDown, logoManner } from "../design/visual-sets.js";
import { APP_ICON_SIZES, CORNERS, DISTANCES, ICON_SIZES, TEXT_SIZES, TIMES } from "../design/scale.js";
import { escapeText } from "../ui/text.js";

// What the samples are set to; each has a value of its own. `display` has the
// display options of the gallery, or null where they are those of the desktop.
export const galleryDefaults = () => ({ on: true, trayOn: true, tileOn: true, popupOn: true, size: "medium", popupSize: "medium", listSize: "medium", view: "grid", amount: 40, popupAmount: 40, level: 60, seek: 72, miniSeek: 72, display: null, unfocused: false, zoom: null, zoomSize: 192, iconTile: "light", theme: "auto", sets: {}, visualSet: null, iconSet: null, cursorSet: null });

export const seekTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const text = (value) => escapeText(t(value));
// Over a sample the pointer is that of the set the gallery shows.
const sampleSet = ({ cursor }) => (cursor ? ` data-sample-set="${cursor}"` : "");
const loadNote = (value) => (value === null ? t("Connecting…") : value < 100 ? t("{count}% loaded", { count: value }) : t("Loaded"));
// Where the download among the samples fails
export const FAILS_AT = 64;
// A download that failed, or how it goes on when it is tried again: null while nobody knows how much there is
export function loadSample(value) {
  const label = "wallpapers.zip";
  if (value === undefined) return loadStatus({ label, value: FAILS_AT, failed: true, note: t("The connection was lost."), action: pushButton({ label: t("Try again"), attrs: { "data-load-again": true } }) });
  return loadStatus({ label, value, note: loadNote(value) });
}
// Shows in `place` how far it is. A bar that is there already goes on; it is drawn anew only to begin again.
export function showLoading(place, value) {
  const status = place.querySelector(".load-status");
  const now = status?.querySelector('.progress-bar:not(.is-failed)[aria-valuenow]')?.getAttribute("aria-valuenow");
  if (now && Number(now) <= value) moveLoadStatus(status, { value, note: loadNote(value) });
  else place.innerHTML = loadSample(value);
}
// The sample that goes on by itself: uneven steps, a rest at the end, and again from the start
export function runLoading(place) {
  const now = Number(place.querySelector("[aria-valuenow]")?.getAttribute("aria-valuenow") ?? 0);
  const rest = Number(place.dataset.galleryRunning) || 0;
  if (now >= 100 && rest < 3) place.dataset.galleryRunning = rest + 1;
  else {
    place.dataset.galleryRunning = "";
    showLoading(place, now >= 100 ? 0 : Math.min(100, now + [9, 4, 12, 6, 3][Math.floor(now / 7) % 5]));
  }
}

const sheet = (...rows) => `<div class="app-sheet">${rows.join("")}</div>`;
const heading = (value) => `<h3 class="gallery-heading">${text(value)}</h3>`;
const grid = (kind, items) => `<div><div class="gallery-grid is-${kind}">${items.join("")}</div></div>`;
// A sample with the name of the function that draws it
const sample = (title, note, part, control) => settingRow({ title: t(title), note: t(note), className: "gallery-sample", control: `<span class="gallery-part"><span>${control}</span><code>${part}</code></span>` });


// What the design in use says, and what holds for every one
const own = (name) => designTexts()[name];
const note = (name) => own("notes")[name];
const rules = (...lists) => grid("cards", lists.flat().map(([icon, title, line]) => infoCard({ icon, title: t(title), text: text(line) })));

const COLORS = [
  ["Page", "--window-content-bg"],
  ["Sheet and card", "--app-card-bg"],
  ["Accent", "--system-accent"],
  ["Danger", "--danger-ink"],
  ["Text", "--ink"],
  ["Secondary text", "--ink-muted"],
  ["Small notes", "--ink-faint"],
];
// Each has one meaning and is no decoration: name, colour, what it is for
const MEANINGS = [
  ["Alarm", "--danger", "Badges, and what has failed"],
  ["Danger as text", "--danger-ink", "What cannot be undone"],
  ["Warning", "--warn", "What wants a look"],
  ["First kind of entry", "--event-warm", "Entries of the calendar"],
  ["Second kind of entry", "--event-cool", "Entries of the calendar"],
  ["Third kind of entry", "--event-green", "Entries of the calendar"],
];
const HEIGHTS = [["Pressed", "--cast-press"], ["Lying", "--cast-lie"], ["Lifted", "--cast-lift"], ["Floating", "--cast-float"], ["On top", "--cast-top"]];
const CORNER_USES = { line: "Bars and strokes", small: "Keys and marks", chip: "Chips and fields", card: "Windows, menus and cards", panel: "Large tiles", sheet: "Large panels", full: "Buttons" };
const TIME_USES = { press: "Going down when pressed", short: "Colors, and what appears under the pointer", move: "Changing place or size", long: "Large things, and coming to rest", light: "Light and whole surfaces" };
const CURVES = [["Movement", "--ease-apple", "Sets off gently and comes to rest without a jolt."], ["Spring", "--ease-spring", "Goes a little too far and comes back."], ["Press", "--ease-press", "A button let go."]];
const track = (time, curve) => `<span class="gallery-track" style="--time:${time};--curve:${curve}"><i></i></span>`;
const TEXT_USES = {
  caption: "Figures, sections and shortcuts",
  note: "Notes, menus and the status bar",
  body: "Rows, buttons and running text",
  lead: "What a list or toolbar is about",
  heading: "The head of a panel",
  title: "The title of a page",
  large: "Large figures",
  huge: "Months and scores",
  display: "Clocks and timers",
  poster: "One thing on its own",
};
const ICON_USES = { mark: "Chevrons and close marks", small: "Beside text", medium: "In buttons and tiles", large: "On their own" };
const DISTANCE_USES = { touch: "A title and the line that explains it", near: "A picture and its words, a heading and what it heads", apart: "Things of the same kind: cards, samples", part: "Another kind of thing: rules and examples, the next heading" };
const APP_ICON_USES = { bar: "Title bars", row: "Menus and the status bar", tile: "Lists and cards", dock: "Dock and icon grid" };

// Parts that lie on the wallpaper by themselves. Both tones are drawn, the theme shows its own.
const onWallpaper = (content) => ["light", "dark"].map((tone) => `<div class="popover popover-control" data-tone="${tone}"><div class="control-main" data-tone="${tone}">${content(tone)}</div></div>`).join("");
const inPopup = (content) => `<div class="popover popover-detail">${content}</div>`;
const stage = (content, part, note) => `<div><div class="gallery-menus is-single"><figure><div class="gallery-stage">${content}</div><figcaption>${text(note)}<code>${part}</code></figcaption></figure></div></div>`;
const popupTray = ({ trayOn: on }) => `<div class="gallery-tray">${trayItem({ icon: "wifi", label: t("Wi-Fi"), on, attrs: { "data-gallery-tile": "trayOn" } })}${trayItem({ icon: "volume", label: t("Volume") })}${trayItem({ icon: "battery", label: t("Battery") })}</div>`;
const popupTiles = ({ tileOn: on }) => (tone) => `${popupTitle({ title: t("Control Center"), attrs: { "data-tone": tone } })}<div class="control-tiles">
    ${controlTile({ label: t("Focus"), detail: on ? t("On") : t("Off"), icon: "moon", on, attrs: { "data-gallery-tile": "tileOn" } })}
    ${controlTile({ label: t("Battery"), detail: "86%", icon: "battery" })}
  </div>`;
const popupSample = (state) => popupCard({
  icon: "columns",
  title: t("Name"),
  note: t("Its state in a few words"),
  control: switchButton({ label: t("Switch"), on: state.popupOn, attrs: { "data-gallery-switch": "popupOn" } }),
  body: popupRow({ label: t("Options"), wide: true, control: segment({ label: t("Options"), options: sizes(state, "popupSize") }) })
    + popupRow({ label: t("Slider"), control: slider({ label: t("Slider"), value: state.popupAmount, max: 100, unit: "%", attrs: { "data-gallery-range": "popupAmount" } }) }),
  actions: pushButton({ label: t("Action") }),
  hint: t("A note in one or two lines."),
});
const scrollArea = () => `<div class="gallery-scroll" tabindex="0" role="group" aria-label="${text("Scroll bar")}">${COMMON.principles.map(([, title, note]) => `<p><strong>${text(title)}</strong>${text(note)}</p>`).join("")}</div>`;

const sizes = (state, name = "size") => ["small", "medium", "large"].map((id) => ({ text: t({ small: "Small", medium: "Medium", large: "Large" }[id]), active: state[name] === id, attrs: { "data-gallery-choice": `${name}:${id}` } }));
const views = ({ view }) => [["grid", "Icons"], ["list", "List"]].map(([id, label]) => ({ text: t(label), icon: id, active: view === id, attrs: { "data-gallery-choice": `view:${id}` } }));

export const galleryMenuItems = () => [
  { label: t("Open it"), icon: "open" },
  { label: t("Copy"), icon: "copy" },
  { label: t("Not available"), icon: "lock", disabled: true },
  null,
  { label: t("Remove"), icon: "trash", danger: true },
];

export const FILE_ART_NAMES = { folder: "Folder", emptyFolder: "Empty folder", desktopFolder: "Desktop", documentsFolder: "Documents", downloadsFolder: "Downloads", musicFolder: "Music", picturesFolder: "Pictures", projectsFolder: "Projects", publicFolder: "Public", templatesFolder: "Templates", videosFolder: "Videos", note: "Text", code: "Code", image: "Image", music: "Audio", play: "Video", archive: "Archive", drive: "Drive", externalDrive: "External drive", file: "File" };
// Icons by a name such as "app:files" or "symbol:folder"
const iconNames = () => [...Object.keys(APPS).map((id) => `app:${id}`), ...Object.keys(FILE_ART).map((name) => `file:${name}`), ...Object.keys(ICONS).map((name) => `symbol:${name}`)];
const iconMarkup = (id) => {
  const [kind, name] = id.split(":");
  if (kind === "file") return fileArtwork(name);
  return kind === "app" ? appIcon(name) : svgIcon(name);
};
const iconLabel = (id) => {
  const [kind, name] = id.split(":");
  if (kind === "file") return t(FILE_ART_NAMES[name]);
  return kind === "app" ? t(APPS[name].name) : name;
};
const iconButton = (id, label) => `<button type="button" data-gallery-zoom="${id}" title="${text("Enlarge")}">${iconMarkup(id)}<span>${escapeText(label)}</span></button>`;

// The icon before or after another, round and round
export function nextGalleryIcon(id, step) {
  const names = iconNames();
  return names[(names.indexOf(id) + step + names.length) % names.length];
}

export function galleryZoomMarkup({ zoom, zoomSize }) {
  const label = iconLabel(zoom);
  return `<div class="gallery-zoom" role="dialog" aria-label="${escapeText(label)}">
    <div class="gallery-zoom-stage" style="--zoom:${zoomSize}px">${iconMarkup(zoom)}</div>
    <footer>
      ${toolButton({ icon: "chevronLeft", label: t("Previous"), attrs: { "data-gallery-zoom-step": -1 } })}
      <strong>${escapeText(label)}</strong>
      ${toolButton({ icon: "chevronRight", label: t("Next"), attrs: { "data-gallery-zoom-step": 1 } })}
      ${slider({ label: t("Size"), value: zoomSize, min: 24, max: 384, step: 4, unit: "px", attrs: { "data-gallery-range": "zoomSize" } })}
      ${toolButton({ icon: "x", label: t("Close"), attrs: { "data-gallery-zoom-step": 0 } })}
    </footer>
  </div>`;
}

// The display options of Settings, for the gallery alone
export const GALLERY_OPTIONS = ["transparency", "opaqueUnfocused", "effects", "animations"];
const OPTION_TITLES = { transparency: "Transparency", opaqueUnfocused: "Opaque unfocused", effects: "Effects", animations: "Animations" };
const lookSwitch = (name, title, note, on) => settingRow({ title: t(title), note: note && t(note), control: switchButton({ label: t(title), on, attrs: { "data-gallery-look": name } }) });
const lookSheets = ({ display, unfocused, look = display || { material: "glass", ...Object.fromEntries(GALLERY_OPTIONS.map((name) => [name, true])) } }) => `
    ${sheet(settingRow({ title: t("Show as not in use"), note: t("Only the window in use has the accent color. In the others buttons, switches, fields and what is selected are almost gray."), control: switchButton({ label: t("Show as not in use"), on: unfocused, attrs: { "data-gallery-switch": "unfocused" } }) }))}
    ${sheet(lookSwitch("follow", "Like the desktop", "The gallery follows Settings › Display. Any change below is for the gallery alone.", !display))}
    ${sheet(
      settingRow({ title: t("Material"), control: selectButton({ label: t("Material"), options: WINDOW_MATERIALS.map(([id, label]) => ({ text: t(label), active: look.material === id, attrs: { "data-gallery-look": `material:${id}` } })) }) }),
      ...GALLERY_OPTIONS.map((name) => lookSwitch(name, OPTION_TITLES[name], null, look[name])),
    )}`;

const DECORATIONS = [
  ["Drawn by", "The system", "The app"],
  ["Look", "The same in every app", "The app's own, with tabs or tools in it"],
  ["Room it takes", "A row of its own for the title", "The row of the title also holds the tools"],
  ["Settings › Windows", "Height, and whether it is shown", "At least 44px, always shown"],
  ["Taking hold of it", "Anywhere on the bar", "Where the header is free"],
];
const decorationTable = () => {
  const apps = (own) => Object.values(APPS).filter((app) => Boolean(app.csd) === own).map(({ id, name }) => `<i title="${text(name)}">${appIcon(id)}</i>`).join("");
  const row = (head, system, app) => `<tr><th scope="row">${text(head)}</th><td>${system}</td><td>${app}</td></tr>`;
  return `<table class="deco-table"><thead><tr><td></td><th scope="col">SSD</th><th scope="col">CSD</th></tr></thead><tbody>${DECORATIONS.map(([head, ...cells]) => row(head, ...cells.map(text))).join("")}${row("Apps", `<span class="deco-apps">${apps(false)}</span>`, `<span class="deco-apps">${apps(true)}</span>`)}</tbody></table>`;
};

// The status bar of the desktop itself, copied so that it cannot be used (barSample in main.js, still-copy.js)
const statusBar = ({ barSample }, kind) => `<div class="gallery-bar" data-bar-sample="${kind}">${barSample?.(kind === "playing") ?? ""}</div>`;

const SAMPLE_TABS = [["Inbox", "#4d8dff"], ["Calendar", "#ff8a5c"], ["Notes", "#e6b422"]];
const tabSamples = () => {
  const tabs = (close) => SAMPLE_TABS.map(([name, color], index) => ({ title: t(name), color, active: !index, attrs: { "data-gallery-tab": "choose" }, close: close && { label: t("Close tab {name}", { name: t(name) }), attrs: { "data-gallery-tab": "close" } } }));
  const list = (beside) => tabList({ label: t("Tabs"), beside, tabs: tabs(true) });
  return `
    ${stage(`<header class="titlebar button-board gallery-header"><div class="csd-header is-roomy">${list(false)}</div></header>`, "tabList", "In the header of a window. Try them: they can be chosen and closed.")}
    ${stage(`<div class="gallery-tabs-beside browser-sidebar">${list(true)}</div>`, "tabList · beside", "Beside the page, where there are many")}
    ${stage(`<div class="gallery-page-tabs">${pageTabs({ label: t("Tabs"), tabs: tabs(false) })}</div>`, "pageTabs", "Over a page, for what is open in it")}
    <p class="setting-note">${text("A tab changes what is shown and nothing else. To choose a value, use options.")}</p>`;
};

const TABLE = {
  columns: [["name", "Name"], ["kind", "Kind"], ["size", "Size", true]].map(([id, label, number]) => ({ id, label, number })),
  rows: [["sketch.webp", "Image", 812], ["brief.md", "Markdown", 4], ["layout.tsx", "TypeScript", 18], ["easing-curves.svg", "Image", 6]],
};
const tableSample = () => dataTable({ label: t("Files"), picks: true, sort: { by: "name" }, columns: TABLE.columns.map((column) => ({ ...column, label: t(column.label) })), rows: TABLE.rows.map(([name, kind, size]) => ({ active: name === "brief.md", cells: { name, kind: t(kind), size: { text: `${size} KB`, value: size } } })) });
const treeSample = () => {
  const branch = (label, icon, more = {}) => ({ label: t(label), icon, ...more });
  return treeView({ label: t("Folders"), items: [
    branch("Projects", "folder", { open: true, items: [branch("Documents", "folder", { items: [branch("Notes", "file")] }), branch("Pictures", "folder", { active: true, items: [branch("Photos", "image")] })] }),
    branch("Music", "music", { items: [branch("Favorites", "file")] }),
    branch("Trash", "trash"),
  ] });
};
const placesSample = () => breadcrumbs({ label: t("Folder"), steps: ["Home folder", "Documents", "Projects", "Notes"].map((label) => ({ label: t(label) })) });

const DIALOG_RULES = [
  ["info", "Ask only when needed", "What can be undone is simply done."],
  ["check", "Buttons say what they do", "Delete and Save, not Yes and OK. The main one is at the right."],
  ["window", "One window waits", "The others go on. Escape always calls it off."],
];
const answered = '<output class="gallery-answer" data-gallery-answer></output>';
const dialogButtons = (title, note, part, ...buttons) => sample(title, note, part, `${answered}${buttons.map(([id, label]) => pushButton({ label: t(label), attrs: { "data-gallery-dialog": id, "aria-haspopup": "dialog" } })).join("")}`);
const dialogSample = () => `<div class="gallery-dialog" inert>${dialogCard({ icon: "trash", tone: "danger", title: t("Delete “{name}”?", { name: "sketch.webp" }), text: t("This cannot be undone."), actions: [{ id: "cancel", label: t("Cancel") }, { id: "main", label: t("Delete"), tone: "danger" }] })}</div>`;

const WALLPAPER_NOTES = {
  bloom: "A flower of glass and two balls before curtains of light. All of it can move.",
  horn: "The mark of the system, just cast and still warm, in its mould. The heat can move.",
  meadow: "One tuft of grass is cast in glass, all else is solid. The wind can move it.",
  weave: "The head of the ox pressed into one flat color, tile by tile. The stamps can be pushed in, one after the other.",
  wash: "Soft curtains of blue light, an aurora by day that dissolves in too bright a white, with a trace of the amber and peach of the logo. The ox of the title bar goes at the upper right. The curtains can move.",
  stage: "Folds of blue light that hang down to a polished floor, where they are seen again. The head of the ox stands on it as a plate of glass. The folds can move.",
  pebbles: "A few large flat shapes that lie over one another. Each can turn at its own pace.",
  vivid: "Loud colors, to see how glass and text hold up.",
  "vivid-dark": "The same on a dark ground, in both themes.",
  test: "Stripes, checks and ramps, to find mistakes in glass and contrast.",
};
const wallpaperSample = ({ id, label, colors }) => {
  const scene = (tone = "") => `<i class="wallpaper-scene" data-scene="${id}" data-tone="${tone}"></i>`;
  const design = THEME_SETS.find(({ wallpaper }) => wallpaper === id);
  return `<figure><i class="gallery-wallpaper">${colors ? scene() : lightAndDark(scene)}</i><figcaption>${text(label)}${design ? ` <small>${text("Goes with {name}").replace("{name}", design.label)}</small>` : ""}<small>${text(WALLPAPER_NOTES[id])}</small></figcaption></figure>`;
};

const POINTER_NAMES = { default: "Arrow", pointer: "Link", text: "Text", grab: "Can be moved", grabbing: "Is being moved", "ew-resize": "Width", "ns-resize": "Height", "nwse-resize": "Corner down", "nesw-resize": "Corner up" };

const AURORA_COVERS = ["Tidal Drift", "Glass Halls", "Shorthorn System Sounds"];
const auroraSample = (from, name, part, cover, small) => `<div class="gallery-aurora on-aurora${small ? " is-small" : ""}"><aurora-light ${from} ${small ? "small " : ""}moving></aurora-light>${cover ? pictureCard(cover, { className: "is-cover", swaying: true }) : ""}<span><strong>${escapeText(name)}</strong><small><code>${part}</code></small></span></div>`;


// Pictures of sidebars, made by the function that makes the real ones. The search
// is left out where it would not work.
const sidebarSamples = () => {
  const row = (label, icon, active = false) => sidebarRow({ id: "sample", icon, label: t(label), active }).replace(" data-sidebar-entry=\"sample\"", ' tabindex="-1"');
  const field = searchField({ label: t("Search"), className: "sidebar-search" });
  const list = (groups) => sidebar({ label: t("Example"), className: "settings-sidebar", search: false, groups }).replace(">", `>${field}`);
  const hits = hitsMarkup([{ id: "sample", label: t("Appearance"), hits: [{ name: t("Theme"), place: 0 }, { name: t("Accent color"), place: 1 }] }]).replace(/ data-sidebar-hit="[^"]*" data-hit-place="[^"]*"/g, ' tabindex="-1"');
  return [
    ["One group", "sidebar", list([["", [row("Inbox", "mail", true), row("Sent", "archive")]]])],
    ["Several groups", "sidebar · grouped", list([[t("Favorites"), [row("Desktop", "desktop", true), row("Documents", "folder")]], [t("Tags"), [row("Work", "file"), row("Photos", "photos")]]])],
    ["While searching", "hitsMarkup", list([["", [`<div class="sidebar-label">${text("Sidebar")}</div>`, row("Appearance", "brush"), `<div class="sidebar-hits">${hits}</div>`]]])],
  ];
};

// Notifications as they are, but nothing happens in them
const noticeSample = (index, { draft, more = 0, now = 1, timed = false, older } = {}) => {
  const notice = { ...NOTICE_SAMPLES[index], code: NOTICE_SAMPLES[index].code && "482913", until: now + 21000 };
  return `<article class="banner${more ? " is-stack" : ""}" inert><div class="banner-main">${noticeWords(notice)}<time>${text("now")}</time></div>${noticeTools(notice, { draft, now })}${older ? noticeOlder(older.map((other) => NOTICE_SAMPLES[other])) : ""}${noticeMore(older ? older.length : more, {}, Boolean(older))}${!timed ? "" : hasCountdown() ? bannerCountdown() + (runsDown() ? bannerOptions() : "") : '<span class="banner-light" aria-hidden="true"><i></i></span>'}</article>`;
};
export const noticePlaceholder = (sender, name) => (sender === RANDOM_SENDER ? t("Random") : t(NOTICE_SAMPLES[sender][name]));
export const notifierDefaults = () => ({ sender: 0, style: "banner", delay: 0 });
const NOTICE_DELAYS = [0, 3, 10];
const NOTICE_COUNTS = [[10, "Send 10"], [3, "Send 3 in a row"], [1, "Send"]];
// Sends real notifications (sendTestNotices in main.js)
const noticeForm = ({ sender, style, delay }) => {
  const option = (name, value, label, chosen) => ({ text: label, active: chosen === value, attrs: { "data-notifier": `${name}:${value}` } });
  const field = (name, label) => settingRow({ title: t(label), control: textField({ label: t(label), attrs: { name, maxlength: 120, placeholder: noticePlaceholder(sender, name) } }) });
  const senders = NOTICE_SAMPLES.map(({ appId, kind }, index) => option("sender", index, kind ? `${t(APPS[appId].name)} · ${t(kind)}` : t(APPS[appId].name), sender));
  return `<div class="gallery-notifier">${sheet(
    settingRow({ title: t("From"), note: t("Random takes another app and text each time."), control: selectButton({ label: t("From"), options: [option("sender", RANDOM_SENDER, t("Random"), sender), ...senders] }) }),
    field("title", "Title"),
    field("text", "Message"),
    settingRow({ title: t("Style"), note: t("A banner leaves by itself, an alert waits for you. Focus keeps both off the screen."), control: segment({ label: t("Style"), options: [option("style", "banner", t("Banner"), style), option("style", "alert", t("Alert"), style)] }) }),
    settingRow({ title: t("When"), control: segment({ label: t("When"), options: NOTICE_DELAYS.map((seconds) => option("delay", seconds, seconds ? t("In {count} s", { count: seconds }) : t("At once"), delay)) }) }),
  )}<div class="page-actions">${NOTICE_COUNTS.map(([count, label]) => pushButton({ label: t(label), tone: count === 1 ? "main" : "", attrs: { "data-notifier-send": count } })).join("")}</div></div>`;
};


// The sets of one kind with their pictures, and where the design of each is written down
const setRow = (title, choice, sets) => settingRow({ title: t(title), note: sets.map(({ label, guide }) => `${label}: ${guide}`).join("  "), className: "setting-row-wide", control: choice });

const partRows = (parts) => sheet(...Object.entries(parts).map(([kind, names]) => settingRow({ title: t(kind), note: names.map((name) => `--${name}`).join("  ") })));

export const GALLERY_SECTIONS = [
  { id: "principles", group: "Basics", label: "Principles", icon: "sparkle", title: "How apps look", body: () => `
    ${heading(t("Of the design {name}", { name: VISUAL_SETS.find(({ texts }) => texts === designTexts()).label }))}
    ${rules(own("principles"))}
    ${heading("In every design")}
    ${rules(COMMON.principles)}` },
  { id: "display", group: "Basics", label: "Display", icon: "eye", title: "Glass and movement", body: lookSheets },
  { id: "visual-sets", group: "Basics", label: "Sets", icon: "brush", title: "Look, icons and sounds as sets", body: ({ sets }) => `
    <p class="setting-note">${text("A Visual Set is the look of the system as a set of values that can be exchanged as a whole. Apps only use the values, so a new set needs no change in them.")}</p>
    <p class="setting-note">${text("The pictures are drawn with the values of each set.")}</p>
    <p class="setting-note">${text("These four change the gallery alone, so that a design can be looked at in all its parts. That of the system is chosen in Settings › Appearance.")}</p>
    ${sheet(settingRow({ title: t("Theme Set"), note: THEME_SETS.map((set) => `${set.label} – ${themeSetParts(set)}`).join("\n"), className: "setting-row-wide", control: themeSetChoice(sets.theme) }))}
    ${sheet(setRow("Visual Set", visualSetChoice(sets.visual), VISUAL_SETS), setRow("Icon Set", iconSetChoice(sets.icon), ICON_SETS), setRow("Cursor Set", cursorSetChoice(sets.cursor), CURSOR_SETS))}
    ${heading("Sounds")}
    <p class="setting-note">${text("These and the screens below are samples to hear and to look at. They are chosen in the settings.")}</p>
    ${sheet(setRow("Sound Set", soundSetChoice(null), SOUND_SETS), soundSamples())}
    ${heading("Screens outside the desktop")}
    <p class="setting-note">${text("They follow the programs that draw them. A Boot Set belongs to the boot screen, a Login Set to the login manager, a Lock Set to the lock screen of the shell. What the computer shows before is set in the setup of its firmware.")}</p>
    ${sheet(setRow("Boot Set", screenSetChoice("boot", null), SCREEN_SETS.boot), setRow("Login Set", screenSetChoice("login", null), SCREEN_SETS.login), setRow("Lock Set", screenSetChoice("lock", null), SCREEN_SETS.lock))}
    ${heading("What a Visual Set decides")}
    ${partRows(SET_PARTS)}
    ${heading("What a Boot Set decides")}
    ${partRows(SCREEN_PARTS.boot)}
    ${heading("What a Login Set decides")}
    ${partRows(SCREEN_PARTS.login)}
    ${heading("What a Lock Set decides")}
    ${partRows(SCREEN_PARTS.lock)}
    ${heading("What stays the same")}
    <p class="setting-note">${text("The layout of apps, sizes and distances, the accent color and the wallpaper. Apps of other makers look the same in every set.")}</p>` },
  { id: "surfaces", group: "Basics", label: "Colors and surfaces", icon: "sliders", title: "Colors, height and corners", body: () => `
    ${heading("Colors")}
    ${grid("tiles", COLORS.map(([name, token]) => `<figure><i style="background:var(${token})"></i><figcaption>${text(name)}<code>${token}</code></figcaption></figure>`))}
    ${heading("Colors with a meaning")}
    ${grid("tiles", MEANINGS.map(([name, token, use]) => `<figure><i style="background:var(${token})"></i><figcaption>${text(name)}<small>${text(use)}</small><code>${token}</code></figcaption></figure>`))}
    ${heading("Ink on the wallpaper")}
    <p class="setting-note">${text("What lies directly on the wallpaper is black or white after the picture behind it, not after the theme: each third of the status bar and the pill of the launcher for itself.")}</p>
    ${grid("tiles", [["White on dark", "light", "#16305c"], ["Black on bright", "dark", "#cfe8f7"]].map(([name, ink, ground]) => `<figure data-ink="${ink}"><i class="gallery-ink" style="background:${ground}"><span class="pill-grip"></span></i><figcaption>${text(name)}<code>data-ink="${ink}"</code></figcaption></figure>`))}
    ${heading("Height")}
    ${rules(own("shadows"))}
    ${grid("tiles", HEIGHTS.map(([name, token]) => `<figure><i class="is-raised" style="box-shadow:var(${token})"></i><figcaption>${text(name)}<code>${token}</code></figcaption></figure>`))}
    ${heading("Corners")}
    ${grid("tiles", Object.entries(CORNERS).map(([name, radius]) => `<figure><i class="is-raised" style="border-radius:var(--round-${name})"></i><figcaption>${text(CORNER_USES[name])}<code>${styleValue(`round-${name}`) || `${radius}px`} · --round-${name}</code></figcaption></figure>`))}` },
  { id: "aurora", group: "Basics", label: "Aurora", icon: "sparkle", title: "Light in the colors of a picture", body: () => `
    ${rules(own("aurora"))}
    ${heading("From a picture")}
    ${AURORA_COVERS.map((name) => auroraSample(`picture="${coverUrl(name)}"`, t(name), "aurora-light picture", coverUrl(name))).join("")}
    ${heading("From named colors, or the accent color")}
    ${auroraSample('colors="#19c37d #1f7ae0 #8a5cf6"', "#19c37d #1f7ae0 #8a5cf6", "aurora-light colors")}
    ${auroraSample("", t("Accent color"), "aurora-light")}
    ${heading("Small aurora")}
    <p class="setting-note">${text(note("smallAurora"))}</p>
    ${auroraSample(`colors="${SYSTEM_LIGHT.join(" ")}"`, "osver", "aurora-light small", null, true)}
    ${heading("With or without it")}
    <p class="setting-note">${text("The Visual Set decides whether there are curtains at all. Without them the part is filled with the color that covers most of the picture; words on it stay white.")}</p>
    ${[["--aurora-light: 0; --aurora-top: 1", "Filled with one color"], ["--aurora-light: 0", "Only the ground, deeper towards the top"]].map(([look, name]) => `<div style="${look}">${auroraSample(`picture="${coverUrl(AURORA_COVERS[0])}"`, t(name), look, coverUrl(AURORA_COVERS[0]))}</div>`).join("")}` },
  { id: "wallpapers", group: "Basics", label: "Wallpapers", icon: "photos", title: "What lies behind everything", body: () => `
    ${rules(own("wallpaper"))}
    ${heading("All wallpapers")}
    <p class="setting-note">${text("The wallpaper belongs to the user. A design comes with one, but each goes with every design.")}</p>
    ${grid("wallpapers", WALLPAPERS.map(wallpaperSample))}` },
  { id: "type", group: "Basics", label: "Type and sizes", icon: "text", title: "Sizes and distances", body: () => `
    ${heading("Sizes of text")}
    ${sheet(...Object.entries(TEXT_SIZES).map(([name, size]) => settingRow({ title: `${size}px`, note: t(TEXT_USES[name]), control: `<span class="gallery-part"><span class="gallery-type" style="font-size:var(--text-${name})">${size < 28 ? text("On the page") : "12:34"}</span><code>--text-${name}</code></span>` })))}
    ${heading("Sizes of symbols")}
    ${sheet(...Object.entries(ICON_SIZES).map(([name, [size]]) => settingRow({ title: `${size}px`, note: t(ICON_USES[name]), control: `<span class="gallery-part"><span class="gallery-size" style="--size:var(--icon-${name});--line:var(--line-${name})">${["search", "folder", "bell", "gear"].map((icon) => svgIcon(icon)).join("")}</span><code>--icon-${name}</code></span>` })))}
    ${heading("Sizes of app icons")}
    ${sheet(...Object.entries(APP_ICON_SIZES).map(([name, size]) => settingRow({ title: `${size}px`, note: t(APP_ICON_USES[name]), control: `<span class="gallery-part"><span class="gallery-size" style="--size:var(--app-icon-${name})">${["files", "music", "gallery"].map((id) => appIcon(id)).join("")}</span><code>--app-icon-${name}</code></span>` })))}
    ${heading("Distances")}
    ${sheet(...Object.entries(DISTANCES).map(([name, size]) => settingRow({ title: `${size}px`, note: t(DISTANCE_USES[name]), control: `<span class="gallery-part"><span class="gallery-distance" style="gap:var(--room-${name})"><i></i><i></i></span><code>--room-${name}</code></span>` })))}
    ${heading("Keys")}
    ${sheet(settingRow({ title: t("Keys"), control: `<span class="gallery-part"><span>${keyCaps(["Mod", "Space"])}</span><code>keyCaps</code></span>` }))}` },
  { id: "motion", group: "Basics", label: "Motion", icon: "timer", title: "Times and curves", body: () => `
    ${sheet(settingRow({ title: t("See it move"), note: t("Everything goes to the other side and back."), control: pushButton({ label: t("Play"), icon: "play", tone: "main", attrs: { "data-gallery-motion": true } }) }), sample("Opening a window", note("window"), "is-window-entering", pushButton({ label: t("Open again"), icon: "window", attrs: { "data-gallery-entry": true } })), sample("A new look", note("change"), "changeWithWave", pushButton({ label: t("Play"), icon: "theme", attrs: { "data-gallery-change": true } })))}
    ${rules(COMMON.staying)}
    ${heading("Times")}
    ${sheet(...Object.keys(TIMES).map((name) => settingRow({ title: `${pace(name) / 1000}s`, note: t(TIME_USES[name]), control: `<span class="gallery-part"><span>${track(`var(--time-${name})`, "var(--ease-apple)")}</span><code>--time-${name}</code></span>` })))}
    ${heading("Curves")}
    ${sheet(...CURVES.map(([name, token, note]) => settingRow({ title: t(name), note: t(note), control: `<span class="gallery-part"><span>${track("var(--time-light)", `var(${token})`)}</span><code>${token}</code></span>` })))}` },
  { id: "buttons", group: "Parts", label: "Buttons", icon: "plus", title: "Buttons", body: () => sheet(
    sample("Main action", "The one thing a page is for.", "pushButton · main", pushButton({ label: t("Send"), tone: "main" })),
    sample("Plain", "Everything else.", "pushButton", pushButton({ label: t("Later") })),
    sample("Danger", "What cannot be undone.", "pushButton · danger", pushButton({ label: t("Remove"), tone: "danger" })),
    sample("Large, with an icon", "When the button is the page.", "pushButton · large", pushButton({ label: t("Start"), icon: "play", tone: "main", large: true })),
    sample("Not available", "Pale, without light under the pointer.", "pushButton · disabled", pushButton({ label: t("Send"), attrs: { disabled: true } })),
    sample("Small", "Beside a heading or inside a panel.", "pushButton · small", pushButton({ label: t("Today"), small: true })),
    sample("Back and further", "Round, for steps through something.", "backButton · stepButton", `${backButton({ label: t("Back") })}${stepButton({ step: -1, label: t("Previous") })}${stepButton({ step: 1, label: t("Next") })}`),
    sample("Back to a place", "With the name of where it leads.", "backButton · text", backButton({ text: t("Control Center") })),
    sample("Close", "Round in panels, small inside a row.", "closeButton", `${closeButton({ label: t("Close") })}${closeButton({ label: t("Close"), shape: "small" })}`),
    sample("In a toolbar", "Only an icon, its name is the tooltip.", "toolButton", `${toolButton({ icon: "eye", label: t("Preview") })}${toolButton({ icon: "paneRight", label: t("Preview pane"), attrs: { disabled: true } })}`),
  ) },
  { id: "controls", group: "Parts", label: "Controls", icon: "check", title: "Choices and input", body: (state) => sheet(
    sample("Switch", "On or off, at once.", "switchButton", switchButton({ label: t("Switch"), on: state.on, attrs: { "data-gallery-switch": "on" } })),
    sample("Switch that cannot be moved", note("switchOff"), "switchButton · disabled", `${switchButton({ label: t("Off"), on: false, attrs: { disabled: true } })}${switchButton({ label: t("On"), on: true, attrs: { disabled: true } })}`),
    sample("Options", note("options"), "segment", segment({ label: t("Options"), options: sizes(state) })),
    sample("Options with icons", "Where the symbols are well known.", "segment · icon", segment({ label: t("Options with icons"), options: views(state) })),
    sample("Pull-down menu", "For more than three options, or long ones.", "selectButton", selectButton({ label: t("Material"), options: [["glass", "Glass"], ["page", "Page"], ["sheet", "Sheet"], ["wallpaper", "Wallpaper"]].map(([id, name]) => ({ text: t(name), active: id === "glass", attrs: { "data-gallery-material": id } })) })),
    sample("Text field", "In a colour of its own; lit at the edge while typing.", "textField", textField({ label: t("Text field"), attrs: { maxlength: 60, placeholder: t("Type here") } })),
    sample("Color", note("color"), "colorField", colorField({ label: t("Color"), value: "#3d8bff" })),
    sample("Search field", "The same colour as every field for typing. In the launcher it has no surface.", "searchField", searchField({ label: t("Search"), attrs: { maxlength: 60 } })),
  ) },
  { id: "forms", group: "Parts", label: "Forms", icon: "text", title: "Asking for more", body: () => `
    ${heading("Marks")}
    ${sheet(
      sample("Check boxes", "Several things that count once the page is confirmed. What works at once is a switch.", "checkBox", `<span class="gallery-column">${checkBox({ label: t("Pictures"), checked: true })}${checkBox({ label: t("Music"), note: t("Only what is on this computer") })}${checkBox({ label: t("Documents"), mixed: true })}${checkBox({ label: t("Not available"), disabled: true })}</span>`),
      sample("Radio buttons", "One of several, all in view, with room for a note.", "radioGroup", radioGroup({ label: t("Radio buttons"), name: "gallery-radio", options: [{ text: t("Every day"), value: "day", active: true }, { text: t("Every week"), value: "week", note: t("On Mondays") }, { text: t("Not at all"), value: "never" }] })),
    )}
    ${heading("Fields")}
    ${sheet(
      sample("Several lines", "It can be made higher at its corner, and says how much room is left.", "textArea", textArea({ label: t("Several lines"), max: 120, value: t("Type here") })),
      sample("Field with a check", "What is wrong is said once the field is left, and goes as soon as it is right.", "formField", formField({ id: "gallery-mail", label: t("Mail address"), check: "mail", wrong: true, hint: t("Only for the answer."), error: t("An address has an @ and a dot behind it."), field: (attrs) => textField({ label: t("Mail address"), attrs: { ...attrs, value: "mina@example", maxlength: 60 } }) })),
      sample("Number", "Typed, or changed with the arrows. What is not allowed becomes the nearest that is.", "numberField", numberField({ label: t("Number"), value: 4, min: 0, max: 20, unit: t("pieces") })),
      sample("Day", "Chosen from a month. The arrow keys go by day and week, Page Up and Page Down by month.", "dateField", dateField({ label: t("Day"), value: "2026-12-27" })),
      sample("Time of day", "The arrows change the hour, or the minutes while the cursor stands there. 930 is 09:30.", "timeField", timeField({ label: t("Time of day"), value: "09:30" })),
      sample("Field with options", "Anything can be typed, and what suits it is offered. Where only an option will do, take a pull-down menu.", "comboField", comboField({ id: "gallery-city", label: t("City"), value: "", options: ["Tokyo", "Kyoto", "Osaka", "Sapporo", "Vientiane", "Lisbon", "Helsinki"].map((city) => t(city)), attrs: { placeholder: t("City") } })),
    )}` },
  { id: "bars", group: "Parts", label: "Sliders and bars", icon: "slidersVertical", title: "Sliders and seek bars", body: ({ amount, level, seek, miniSeek }) => sheet(
    sample("Slider", "A value in a range, with its figure.", "slider", slider({ label: t("Slider"), value: amount, max: 100, unit: "%", attrs: { "data-gallery-range": "amount" } })),
    sample("Level", "Brightness and volume. The whole bar can be dragged.", "levelSlider", levelSlider({ label: t("Level"), icon: "volume", value: level, attrs: { "data-gallery-range": "level" } })),
    ...[["Seek bar", note("seek"), "seekBar", "", "seek", seek], ["Small seek bar", "In widgets and thumbnails.", "seekBar · mini", "mini", "miniSeek", miniSeek]].map(([title, note, part, className, name, value]) =>
      sample(title, note, part, seekBar({ label: t(title), value, max: 200, start: seekTime(value), end: seekTime(200), className, attrs: { "data-gallery-range": name }, startAttrs: { "data-gallery-time": true } }))),
    sample("Usage", "How full something is. It has no knob, as it cannot be held; from nine tenths on it turns red.", "usageBar", `<span class="gallery-usage">${usageBar({ label: t("Usage"), used: 212, size: 511 })}${usageBar({ label: t("Usage"), used: 119, size: 128 })}</span>`),
    sample("Loading", "How far something has come, such as a download.", "progressBar", `<span class="gallery-usage">${progressBar({ label: t("Loading"), value: 64 })}</span>`),
    sample("Loading, under way", "It goes on by itself here. Where the design has light, it runs to the end of what is done, and goes out when all is there.", "loadStatus", `<span class="gallery-usage" data-gallery-running>${loadSample(8)}</span>`),
    sample("Loading, length unknown", "A piece runs along until it is known how much there is.", "progressBar · no value", `<span class="gallery-usage">${progressBar({ label: t("Loading") })}</span>`),
    sample("Loading failed", "The bar stops where it was and its light goes out. Words say what happened, and a button tries again. Here it fails every time.", "loadStatus · failed", `<span class="gallery-usage" data-gallery-load>${loadSample()}</span>`),
    sample("Time left", "A ring that empties. Its end is a light only while the timer runs; stopped, it has the gloss alone.", "timerRing", `<span class="gallery-clocks">${timerRing({ running: true, left: 0.72, time: "3:36", note: t("Running") })}${timerRing({ running: false, left: 0.4, time: "2:00", note: t("Stopped") })}</span>`),
    sample("Dial", "The time in a place. By day it is a light sheet, by night a dark one.", "dial", `<span class="gallery-clocks">${dial(new Date(2026, 0, 1, 10, 9))}${dial(new Date(2026, 0, 1, 22, 9))}</span>`),
    sample("Waiting", note("waiting"), "waitRing", `${waitRing()}${waitRing({ size: "large" })}`),
    sample("Waiting, in one ink", "On the screens where the system starts and ends, unless they have a sign of their own.", "waitRing · round", `<span class="gallery-start">${waitRing({ size: "large", round: true })}</span>`),
    sample("Waiting in vain", "The ring is closed and stands still. What happened stands beside it.", "waitFailed", `${waitFailed()}${waitFailed({ size: "large" })}`),
    sample("Scroll bar", "Over the contents, only while of use. It grows under the pointer and can be dragged.", "scroll-bar", scrollArea()),
  ) },
  { id: "tabs", group: "Parts", label: "Tabs", icon: "tabsTop", title: "Several pages in one place", body: tabSamples },
  { id: "menus", group: "Parts", label: "Menus", icon: "menu", title: "Click menus and app menus", body: () => `
    <div><div class="gallery-menus">
      <figure><div class="context-menu">${menuItems(galleryMenuItems())}</div><figcaption>${text("Click menu")}<code>menuItem</code></figcaption></figure>
      <figure><div class="context-menu">${menuHead("gallery", t("Design Gallery"))}${menuItem({ label: t("Minimize"), hint: "⌘M" })}${menuItem({ label: t("Maximize"), hint: "⌃⌘F" })}${menuSeparator()}${menuItem({ label: t("Close"), hint: "⌘W" })}</div><figcaption>${text("App menu")}<code>menuHead · menuItem · menuSeparator</code></figcaption></figure>
    </div></div>
    <p class="setting-note">${text(note("menus"))}</p>
    ${sheet(sample("Try it", "The same menu as with a right click.", "renderContextMenu", pushButton({ label: t("Open the menu"), icon: "menu", attrs: { "data-gallery-menu": true } })))}` },
  { id: "cards", group: "Parts", label: "Picture cards", icon: "photos", title: "Covers and people", body: () => `
    ${stage(`<div class="gallery-cards">${pictureCard(coverUrl("Tidal Drift"), { className: "is-cover", swaying: true })}${pictureCard(coverUrl("Glass Halls"), { className: "is-cover" })}${pictureCard(avatarUrl("sora"), { className: "is-cover", swaying: true })}</div>`, "pictureCard", "Drag and fling them. The middle one rests, as when the music is paused.")}
    ${heading("As plain thumbnails")}
    <p class="setting-note">${text("The Visual Set decides whether pictures are cards one can turn or stay as they are. For the picture beside the password the Login Set and the Lock Set decide.")}</p>
    ${[["--card-moves: 0", "The same look, but fixed"], ["--card-moves: 0; --card-round: 6px; --card-cast: 0 0 transparent", "Fixed and flat, with small corners"]].map(([look, name]) => stage(`<div class="gallery-cards" style="${look}">${["Tidal Drift", "Glass Halls"].map((cover) => pictureCard(coverUrl(cover), { className: "is-cover", swaying: true })).join("")}</div>`, look, name)).join("")}
    ${rules(own("cards"))}` },
  { id: "popups", group: "Parts", label: "Popups", icon: "pip", title: "What opens from the status bar", body: (state) => `
    ${rules(own("popups"), COMMON.popups)}
    ${heading("Status bar")}
    ${stage(popupTray(state), "trayItem", "Press the first one: off is pale.")}
    ${heading("Popup")}
    ${stage(inPopup(popupSample(state)), "popupCard · popupRow", "The order of every popup")}
    ${heading("Options in a popup")}
    ${stage(inPopup(popupCard({ icon: "sliders", title: t("Options"), note: t("Its state in a few words"), body: optionList({ label: t("Options"), options: sizes(state, "listSize") }) })), "optionList", "The same as an open pull-down menu")}
    ${heading("Control Center")}
    ${stage(onWallpaper(popupTiles(state)), "popupTitle · controlTile", note("controlCenter"))}` },
  { id: "dialogs", group: "Parts", label: "Dialogs", icon: "window", title: "What a window asks", body: () => `
    ${rules(DIALOG_RULES)}
    ${stage(dialogSample(), "dialogCard", "Over the window that asks, which rests until it is answered")}
    ${heading("Try them")}
    ${sheet(
      dialogButtons("Question", "Only where something would be lost. With what cannot be undone, Cancel comes first.", "confirmFirst", ["confirm", "Delete"], ["unsaved", "Close"]),
      dialogButtons("Choosing a file", "Places at the left, the way above, and a warning before something is replaced.", "chooseFile", ["open", "Choose a file"], ["save", "Save a file"]),
      dialogButtons("Sharing", "People first, then other ways.", "shareThing", ["share", "Share"]),
      dialogButtons("Printing", "How many sheets it takes is always in view.", "printPages", ["print", "Print"]),
    )}
    <p class="setting-note">${text("Here nothing is deleted, saved, sent or printed.")}</p>` },
  { id: "messages", group: "Parts", label: "Words on a page", icon: "chat", title: "Notes and empty places", body: () => `
    ${heading("Notes in the page")}
    <div class="gallery-notes">${pageNotice({ title: t("A new version is ready"), text: t("It is put in place at the next start."), close: true })}${pageNotice({ tone: "warn", title: t("Little room is left"), text: t("What is in the trash takes 12 GB."), action: pushButton({ label: t("Open the trash"), small: true }) })}${pageNotice({ tone: "danger", title: t("No connection"), text: t("What you write is sent later.") })}</div>
    <p class="setting-note">${text("They stay as long as their reason. What passes is a notification.")}<code>pageNotice</code></p>
    ${heading("Nothing here")}
    ${sheet(emptyState({ icon: "photos", title: t("No pictures yet"), text: t("Drag some here, or take them from a folder."), action: pushButton({ label: t("Choose pictures") }) }))}
    <p class="setting-note">${text("What is missing, why, and what can be done about it.")}<code>emptyState</code></p>` },
  { id: "statusbar", group: "Parts", label: "Status bar", icon: "menubar", title: "Workspaces, clock and Dynamic Island", body: (state) => `
    ${rules(own("statusbar"))}
    ${stage(statusBar(state, "quiet"), "workspace-slot · island-clock-button · tray-item", "Nothing goes on: the clock alone")}
    ${stage(statusBar(state, "playing"), "dynamic-island", "Music and a timer beside the clock, in the order in which they began")}` },
  { id: "tooltips", group: "Parts", label: "Tooltips", icon: "info", title: "The name of a thing under the pointer", body: () => `
    ${stage(`<div class="tooltip is-sample">${text("Overview")}</div><div class="tooltip is-sample">${text("Preview")}<kbd>Space</kbd></div><div class="tooltip is-sample" data-side="above">${text("Below the thing, above it where there is no room, and never beyond the screen.")}</div>`, "title → tooltip.js", note("tooltip"))}
    ${sheet(sample("Try it", "Rest on one, then go along the row.", "toolButton", `${toolButton({ icon: "eye", label: t("Preview"), hint: " (Space)" })}${toolButton({ icon: "copy", label: t("Copy"), hint: " (Ctrl+C)" })}${toolButton({ icon: "trash", label: t("Remove") })}`))}
    ${rules(COMMON.tooltips)}` },
  { id: "notices", group: "Parts", label: "Notifications", icon: "bell", title: "Answers and groups", body: ({ notifier = notifierDefaults() }) => `
    ${heading("Send a notification")}
    ${noticeForm(notifier)}
    ${heading("Samples")}
    ${stage(onWallpaper(() => `<div class="gallery-notices">${noticeSample(0)}${noticeSample(0, { draft: "" })}${noticeSample(1)}${noticeSample(2)}${noticeSample(4, { more: 2 })}${noticeSample(4, { older: [4, 4] })}${noticeSample(5)}</div>`), "noticeWords · noticeTools · noticeMore", "A reply, its open field, choices, a code, a group, the same spread out, and one with nothing to do")}
    ${stage(onWallpaper(() => `<div class="gallery-notices is-timed">${noticeSample(4, { timed: true })}</div>`), hasCountdown() ? "bannerCountdown" : "banner-light", runsDown() ? "Time running out: the color in the bar runs down like sand, for 4 seconds with one line of text and for 8 with more. Under the pointer it rests. Here it begins again and again." : hasCountdown() ? "Time running out: in 5.2 seconds the bar empties and the seconds are counted down. Then the pop-up goes. Here it begins again and again." : "Time running out: in 5.2 seconds the light goes from left to right. When it has arrived, the pop-up goes. Here it begins again and again.")}
    ${rules(COMMON.notices)}` },
  { id: "decorations", group: "Windows and lists", label: "Title bars", icon: "window", title: "Who draws the title bar", body: ({ sets = {} }) => `
    ${rules(own("titlebars"))}
    ${stage(windowSample(sets.visual), "windowButton · windowTitleButton · menuBar", "Of the window in use")}
    ${stage(windowSample(sets.visual, { focused: false }), "windowSample", "Of the other windows")}
    ${stage(windowSample(sets.visual, { open: "title" }), "titlebar · is-menu-open", "While the menu of the title is open")}
    ${stage(windowSample(sets.visual, { open: "Edit" }), "window-menubar · is-menu-open", "While a menu of the bar is open")}
    ${heading("Two kinds")}
    ${stage(windowSample(sets.visual), "Server-side decorations", "SSD: title bar of the system")}
    ${stage(windowSample(sets.visual, { tabs: SAMPLE_TABS.slice(0, 2).map(([name, color], index) => ({ title: t(name), color, active: !index })) }), "Client-side decorations", "CSD: header of the app")}
    ${sheet(decorationTable())}` },
  { id: "lists", group: "Windows and lists", label: "Lists and cards", icon: "list", title: "Sheets, rows and cards", body: () => `
    ${heading("Sheet with rows")}
    ${sheet(
      settingRow({ title: t("What it is about"), note: t("A note in one or two lines."), control: "<code>settingRow</code>" }),
      settingRow({ title: t("Not available"), note: t("Pale while something else rules it out."), unavailable: true, control: segment({ label: t("Not available"), options: [{ text: t("Small"), active: true, disabled: true }, { text: t("Large"), disabled: true }] }) }),
    )}
    ${heading("Card")}
    ${grid("cards", [infoCard({ icon: "file", title: t("A thing of its own"), text: "<code>infoCard</code>" }), infoCard({ icon: "folder", title: t("Next to others"), text: text("Cards share a grid and never touch.") })])}
    <p class="setting-note">${text("The list at the left is made of sidebarRow, the heading above of pageHead.")}</p>` },
  { id: "tables", group: "Windows and lists", label: "Tables and trees", icon: "stack", title: "Order, levels and the way", body: () => `
    ${heading("Table")}
    ${sheet(tableSample())}
    <p class="setting-note">${text("Press a heading to put the rows in its order, and again to turn it round. The arrow keys go from row to row.")}<code>dataTable</code></p>
    ${heading("Tree")}
    ${sheet(treeSample())}
    <p class="setting-note">${text("The arrow keys to the right and left open and close a branch.")}<code>treeView</code></p>
    ${heading("Folded")}
    ${sheet(disclosure({ title: t("Advanced"), body: `<p>${text("What few people need stays out of the way.")}</p>` }), disclosure({ title: t("About this file"), open: true, body: `<p>${text("It opens in its place and pushes the rest down.")}</p>` }))}
    <p class="setting-note"><code>disclosure</code></p>
    ${heading("The way here")}
    ${sheet(settingRow({ title: t("Path"), note: t("Each step but the last leads back. It is the same as in Files."), control: placesSample() }))}
    <p class="setting-note"><code>breadcrumbs</code></p>` },
  { id: "sidebars", group: "Windows and lists", label: "Sidebars", icon: "columns", title: "Search, entries and headings", body: () => `
    ${rules(COMMON.sidebars, own("sidebars"))}
    <div><div class="gallery-menus">${sidebarSamples().map(([title, part, sample]) => `<figure><div class="gallery-stage gallery-sidebar">${sample}</div><figcaption>${text(title)}<code>${part}</code></figcaption></figure>`).join("")}</div></div>` },
  { id: "pointer", group: "Symbols and pointer", label: "Pointer", icon: "pointer", title: "Shapes, looks and sizes", body: ({ sets }) => `
    ${DRAWN_LOOKS.map(([look, label]) => `${heading(label)}${grid("pointers", POINTER_KINDS.map((kind) => `<figure data-sample-look="${look}"${sampleSet(sets)} style="cursor:var(--cursor-${kind}, ${kind})"><i>${pointerMarkup(kind, look, 48)}</i><figcaption>${text(POINTER_NAMES[kind])}</figcaption></figure>`))}`).join("")}
    ${heading("Size")}
    ${grid("pointers", POINTER_SIZES.map(([id, label]) => `<figure data-sample-look="auto"${sampleSet(sets)} data-sample-size="${id}"><i>${pointerMarkup("default", "auto", POINTER_PIXELS[id])}</i><figcaption>${text(label)}<code>${POINTER_PIXELS[id]}px</code></figcaption></figure>`))}
    ${heading("While shaken")}
    ${grid("pointers", DRAWN_LOOKS.map(([look, label]) => `<figure data-sample-look="${look}"${sampleSet(sets)} data-sample-size="huge"><i>${pointerMarkup("default", look, 68, `shaken-${look}`)}</i><figcaption>${text(label)}</figcaption></figure>`))}
    <p class="setting-note">${text("Over a shape the pointer takes it on. Shake the mouse to see it swell; its look is chosen in Settings.")}</p>` },
  { id: "icons", group: "Symbols and pointer", label: "Icons", icon: "grid", title: "Symbols and app icons", body: ({ iconTile }) => `
    ${heading("Logo")}
    <div><div class="gallery-logo">${({ classic: classicMark, wash: washMark, glass: () => glassMark("ox-gallery"), shape: shapeMark })[logoManner()]?.() ?? shorthornMark()}<p>${osName({ manner: logoManner() })}</p></div></div>
    <p class="setting-note">${text(note("logo"))}</p>
    ${heading("Background of app icons")}
    ${sheet(settingRow({ title: t("Pictures to choose from"), note: t("Split in two where the dark theme looks different. This is the setting itself."), className: "setting-row-wide gallery-sample", control: `<span class="gallery-part">${iconTileChoice(iconTile)}<code>pictureChoice · iconTileChoice</code></span>` }))}
    ${heading("App icons")}
    ${grid("icons", Object.values(APPS).map(({ id, name }) => iconButton(`app:${id}`, t(name))))}
    ${heading("Files and folders")}
    ${grid("icons", Object.keys(FILE_ART).map((name) => iconButton(`file:${name}`, t(FILE_ART_NAMES[name]))))}
    ${heading("Symbols")}
    ${grid("symbols", Object.keys(ICONS).map((name) => iconButton(`symbol:${name}`, name)))}` },
];

// The theme of the gallery alone, so that every page can be seen in both
const THEMES = [["auto", "Like the desktop", "desktop"], ["light", "Light", "sun"], ["dark", "Dark", "moon"]];

export function galleryMarkup(section, state) {
  return `<div class="content content-settings content-gallery">
    ${sidebar({
      label: t("Design Gallery"),
      className: "settings-sidebar",
      groups: grouped(GALLERY_SECTIONS, ({ id, label, icon }) => sidebarRow({ id, icon, label: t(label), active: id === section.id })),
      foot: `<div class="gallery-theme">${segment({ label: t("Theme"), options: THEMES.map(([id, label, icon]) => ({ text: t(label), icon, active: id === state.theme, attrs: { "data-gallery-choice": `theme:${id}` } })) })}</div>`,
    })}
    <div class="settings-pane">
      ${pageHead(t(section.label), t(section.title))}
      ${section.body(state)}
    </div>
    ${section.id === "icons" && state.zoom ? galleryZoomMarkup(state) : ""}
  </div>`;
}
