import {
  APPS,
  BROWSER_PAGES,
  BROWSER_START_TABS,
  CLIPBOARD_DEFS,
  PERMISSIONS_ITEMS,
  STORAGE_KEY,
  BLOKK_IDEAS,
  BLOKK_TASKS,
  CALENDAR_EVENTS,
  RELAY_CHANNELS,
  WALLPAPERS,
  FILES,
  FILE_TAGS,
  FILE_VIEWS,
  MAILBOXES,
  NOTES,
  TALLY_CATEGORIES,
  TALLY_ENTRIES,
} from "./data.js";
import { playPiece, playScore, setAudioVolume } from "./audio.js";
import { levelTune, playBurgerSound, prepareBurgerSounds, setBurgerTune } from "./burger-sound.js";
import { SYSTEM_SOUNDS, soundForStage } from "./sounds.js";
import { PLAYLISTS, TRACKS, stepTrack } from "./tracks.js";
import { changeWithSweep, changeWithWave } from "./transitions.js";
import { LEVELS as BURGER_LEVELS } from "./burger.js";
import { burgerHudMarkup, countUp } from "./burger-hud.js";
import { burgerSession, forgetBurgerBest, installBurger, keepBurgerSessions, pokeBurgerLogo, showBurgerScreen, startBurgerLevel } from "./burger-view.js";
import { MAKER_NAME, SHORTHORN_TEXT, osName, shorthornMark } from "./brand.js";
import { coverUrl } from "./covers.js";
import { CODE_FILES, highlightCode } from "./code-files.js";
import { filePreviewMarkup, previewPlace, stepFile } from "./file-preview.js";
import { installGlide } from "./glide.js";
import { installSwipe } from "./swipe.js";
import { NOTICE_SAMPLES, addNotice, initialNotices, noticeAge, removeNotice, surplusBanners } from "./notices.js";
import { OS_BUILD, OS_NAME } from "./session.js";
import { avatarMarkup, currentUser, installSession, isDesktopShown, isLocked, redrawPowerScreen, sessionAction, setLockRevealed } from "./session-view.js";
import { appIconArtwork, fileArtwork, svgIcon } from "./icons.js";
import { installWallpaperPicture } from "./wallpaper.js";
import { installWallpaperMotion } from "./wallpaper-motion.js";
import { CSS_SPRINGS, createMotion, ghostOrientation, springEasing } from "./motion.js";

// Web Animations share the CSS spring curves (see CSS_SPRINGS).
const EASE_SPRING = springEasing(CSS_SPRINGS["ease-spring"]);
const EASE_OUT = springEasing(CSS_SPRINGS["ease-apple"]);
import {
  OVERVIEW_ZOOM,
  insertHintRect,
  overviewHit,
  overviewPitch,
  overviewTransform,
  screenCornerAt,
} from "./overview.js";
import { ACCENT_PRESETS, accentForTheme, normalizeAccent, pickWallpaperAccent } from "./color.js";
import {
  SUPPORTED_LANGUAGES,
  getLanguage,
  setLanguage,
  t,
  translateDom,
} from "./i18n.js";
import { addDays, addMonths, dayKey, monthDays } from "./calendar.js";
import { installPointerLight } from "./light.js";
import { installPress } from "./press.js";
import * as State from "./state.js";

function appName(appId) {
  const app = APPS[appId];
  return app ? t(app.name) : t("Application");
}

function workspaceName(name) {
  if (typeof name !== "string") return "";
  const match = name.match(/^Workspace (\d+)$/);
  return match ? `${t("Workspace")} ${match[1]}` : t(name);
}

function windowTitle(title) {
  if (typeof title !== "string") return "";
  const translated = t(title);
  if (translated !== title) return translated;
  const match = title.match(/^(.*) — New Window$/);
  if (match) return `${t(match[1])} — ${t("New Window")}`;
  return title;
}

function clipText(clip) {
  return {
    title: t(clip.title),
    preview: t(clip.preview),
    detail: t(clip.detail),
    source: t(clip.source),
  };
}

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function appIcon(appId, extraClass = "") {
  const app = APPS[appId] || { color: "#9aa4b2", glyph: "window" };
  return `<span class="app-icon ${extraClass}" style="--app-color:${app.color}">${appIconArtwork(appId, app.glyph)}</span>`;
}

function clipboardKindIcon(kind) {
  return (
    {
      text: "text",
      code: "code",
      link: "link",
      image: "image",
      files: "folder",
      file: "file",
      folder: "folder",
      directory: "folder",
    }[kind] || "clipboard"
  );
}

const DISPLAY_STORAGE_KEY = "new-desktop-mockup/display-v1";
const CUSTOMIZATION_STORAGE_KEY = "new-desktop-mockup/customization-v1";
const LAYOUT_STORAGE_KEY = "new-desktop-mockup/layout-v1";
const LANGUAGE_STORAGE_KEY = "new-desktop-mockup/language-v1";
const APPEARANCE_STORAGE_KEY = "new-desktop-mockup/appearance-v1";
// light: everything light · dark: everything dark ·
// system-dark: system UI (shelves, menus, launcher, dock, overlays) dark while
// application windows stay light. Until one is chosen the browser's is used.
const THEME_MODES = ["light", "dark", "system-dark"];
const browserDark = window.matchMedia("(prefers-color-scheme: dark)");
const browserTheme = () => (browserDark.matches ? "dark" : "light");
const DEFAULT_SHELF_TILT = 26;
const MAX_SHELF_TILT = 40;

function normalizeTheme(value) {
  return THEME_MODES.includes(value) ? value : browserTheme();
}

function normalizeWallpaper(value) {
  return WALLPAPERS.some((wallpaper) => wallpaper.id === value) ? value : WALLPAPERS[0].id;
}

function loadAppearance() {
  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    const stored = raw ? JSON.parse(raw) : null;
    ui.theme = normalizeTheme(stored?.theme);
    ui.themeChosen = ui.theme === stored?.theme;
    ui.accent = normalizeAccent(stored?.accent);
    ui.wallpaper = normalizeWallpaper(stored?.wallpaper);
    ui.display = normalizeDisplayOptions(stored?.display);
  } catch {
    ui.theme = browserTheme();
    ui.accent = normalizeAccent(null);
    ui.wallpaper = normalizeWallpaper(null);
  }
}

function persistAppearance() {
  try {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify({ theme: ui.themeChosen ? ui.theme : null, accent: ui.accent, wallpaper: ui.wallpaper, display: ui.display }));
  } catch {
    // Appearance persistence is best-effort.
  }
}

function applyTheme(mode = ui.theme) {
  ui.theme = normalizeTheme(mode);
  // Everything changes in the same frame, without colour transitions.
  els.app.classList.add("is-theme-changing");
  els.app.dataset.theme = ui.theme;
  els.app.dataset.wallpaper = ui.wallpaper;
  els.app.dataset.desktopTone = desktopTone();
  document.documentElement.style.colorScheme = ui.theme === "dark" ? "dark" : "light";
  document.querySelectorAll("[data-theme-mode]").forEach((button) => {
    const active = button.dataset.themeMode === ui.theme;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  applyAccent();
  if (ui.popover?.kind === "control") renderControlBlur();
  void els.app.offsetWidth;
  window.requestAnimationFrame(() => els.app.classList.remove("is-theme-changing"));
}

// Each of these can be switched off in Settings.
// On #app, "no-<option>" stands for an option that is off.
const DISPLAY_OPTIONS = ["transparency", "effects", "animations", "opaqueUnfocused", "notificationBadge"];

function normalizeDisplayOptions(value) {
  return Object.fromEntries(DISPLAY_OPTIONS.map((option) => [option, value?.[option] !== false]));
}

function applyDisplayOptions(options = ui.display) {
  ui.display = normalizeDisplayOptions(options);
  for (const option of DISPLAY_OPTIONS) {
    const on = ui.display[option];
    els.app.classList.toggle(`no-${option}`, !on);
    document.querySelectorAll(`[data-display-option="${option}"]`).forEach((toggle) => {
      toggle.classList.toggle("is-on", on);
      toggle.setAttribute("aria-checked", String(on));
    });
  }
  // The lens at the rim of the glass is an SVG filter.
  document.querySelector("#liquid-glass feDisplacementMap")?.setAttribute("scale", ui.display.effects ? "34" : "0");
  if (ui.popover?.kind === "control") renderControlBlur();
}

function setShelfTilt(degrees) {
  ui.shelfTilt = clamp(Math.round(Number(degrees) || 0), 0, MAX_SHELF_TILT);
  els.app.style.setProperty("--shelf-tilt", `${ui.shelfTilt}deg`);
  document.querySelectorAll("[data-shelf-tilt]").forEach((range) => {
    range.value = String(ui.shelfTilt);
    range.parentElement.querySelector("output").textContent = `${ui.shelfTilt}°`;
  });
}

// A black layer over the screen; even the lowest level stays readable.
function applyBrightness() {
  els.app.style.setProperty("--screen-dim", String(((100 - ui.control.brightness) / 100) * 0.85));
}

function soundOptionRow(option, title, note) {
  return `<div class="setting-row"><span><strong>${escapeHtml(t(title))}</strong><small>${escapeHtml(t(note))}</small></span><button class="mock-toggle ${ui[option] ? "is-on" : ""}" type="button" role="switch" data-sound-option="${option}" aria-checked="${ui[option]}" aria-label="${escapeHtml(t(title))}"></button></div>`;
}

function displayOptionRow(option, title, note) {
  const on = ui.display[option];
  return `<div class="setting-row"><span><strong>${escapeHtml(t(title))}</strong><small>${escapeHtml(t(note))}</small></span><button class="mock-toggle ${on ? "is-on" : ""}" type="button" role="switch" data-display-option="${option}" aria-checked="${on}" aria-label="${escapeHtml(t(title))}"></button></div>`;
}

function setOverviewBackdrop(mode) {
  ui.overviewBackdrop = mode === "plain" ? "plain" : "blur";
  els.app.dataset.overviewBackdrop = ui.overviewBackdrop;
  document.querySelectorAll("[data-overview-backdrop-choice]").forEach((button) => {
    const active = button.dataset.overviewBackdropChoice === ui.overviewBackdrop;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function setWallpaperFromUser(id) {
  ui.wallpaper = normalizeWallpaper(id);
  document.querySelectorAll("[data-wallpaper-choice]").forEach((button) => {
    const active = button.dataset.wallpaperChoice === ui.wallpaper;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  applyTheme();
  persistAppearance();
  refreshAccentSettings();
}

// Colours the wallpaper is drawn with: listed for the plain ones, read from
// the scene's gradient stops (they follow the theme through CSS variables)
// for the drawn one.
function wallpaperColors() {
  const { colors } = WALLPAPERS.find((wallpaper) => wallpaper.id === ui.wallpaper);
  if (colors) return colors;
  const style = getComputedStyle(els.app);
  return ["bloom-body", "bloom-bright", "bloom-ice", "wp-sky-1"].map((name) => style.getPropertyValue(`--${name}`).trim());
}

// The accent the user chose (wallpaper-derived, a template or a custom
// colour), adapted to the current theme and set as --accent on #app.
function resolvedAccentBase() {
  if (ui.accent.mode === "wallpaper") return pickWallpaperAccent(wallpaperColors()) || ACCENT_PRESETS[0].color;
  return ui.accent.value;
}

function applyAccent() {
  if (!els.app) return;
  const base = resolvedAccentBase();
  const color = accentForTheme(base, ui.theme) || base;
  els.app.style.setProperty("--accent", color);
  els.app.style.setProperty("--system-accent", color);
  els.app.dataset.accentMode = ui.accent.mode;
}

document.addEventListener("input", (event) => {
  const input = event.target.closest?.("[data-accent-custom]");
  if (!input) return;
  ui.accent = normalizeAccent({ mode: "custom", value: input.value });
  applyAccent();
  input.closest(".accent-setting")?.querySelectorAll(".is-active").forEach((el) => el.classList.remove("is-active"));
  input.closest(".accent-custom")?.classList.add("is-active");
});

document.addEventListener("change", (event) => {
  if (event.target.closest?.("[data-accent-custom]")) setAccentFromUser("custom", event.target.value);
});

function setAccentFromUser(mode, value) {
  ui.accent = normalizeAccent({ mode, value: value ?? ui.accent.value });
  applyAccent();
  persistAppearance();
  refreshAccentSettings();
}

function refreshAccentSettings() {
  document.querySelectorAll(".accent-setting").forEach((element) => {
    element.outerHTML = accentSettingMarkup();
  });
}

function accentSettingMarkup() {
  const base = resolvedAccentBase();
  const swatches = ACCENT_PRESETS.map((preset) => {
    const active = ui.accent.mode === "preset" && ui.accent.value === preset.color;
    return `<button type="button" class="accent-swatch ${active ? "is-active" : ""}" data-accent-preset="${preset.color}" style="--swatch:${preset.color}" aria-pressed="${active}" title="${escapeHtml(t(preset.label))}" aria-label="${escapeHtml(t(preset.label))}"></button>`;
  }).join("");
  const wallpaperActive = ui.accent.mode === "wallpaper";
  const customActive = ui.accent.mode === "custom";
  return `<div class="accent-setting" role="group" aria-label="${escapeHtml(t("Accent color"))}">
    <button type="button" class="accent-wallpaper ${wallpaperActive ? "is-active" : ""}" data-accent-wallpaper aria-pressed="${wallpaperActive}" style="--swatch:${accentForTheme(pickWallpaperAccent(wallpaperColors()) || ACCENT_PRESETS[0].color, ui.theme)}">${svgIcon("desktop")}<span>${escapeHtml(t("From wallpaper"))}</span></button>
    <div class="accent-swatches">${swatches}</div>
    <label class="accent-custom ${customActive ? "is-active" : ""}" title="${escapeHtml(t("Custom color"))}"><input type="color" value="${customActive ? ui.accent.value : base}" data-accent-custom aria-label="${escapeHtml(t("Custom color"))}"><span>${escapeHtml(t("Custom"))}</span></label>
  </div>`;
}

function themeLabel(mode) {
  return mode === "dark" ? t("Dark") : mode === "system-dark" ? t("System dark") : t("Light");
}

function loadLanguage() {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored) return setLanguage(stored);
  } catch {
    // Storage can be unavailable; fall back to English.
  }
  return setLanguage("en");
}

function persistLanguage() {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, getLanguage());
  } catch {
    // Language persistence is best-effort.
  }
}

function applyLanguage(language) {
  const next = setLanguage(language);
  persistLanguage();
  document.documentElement.lang = next === "ja" ? "ja" : "en";
  translateDom(document);
  for (const element of windowEls.values()) element.remove();
  windowEls.clear();
  ui.windowLayouts.clear();
  ui.tilingLayout = null;
  render();
  translateDom(document);
}

function loadLayoutPreferences() {
  try {
    const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Number.isFinite(parsed?.tilingGap)) {
      ui.tilingGap = Math.max(0, Math.min(32, Math.round(parsed.tilingGap)));
    }
    if (parsed?.filesView === "list") ui.filesView = "list";
    if (parsed?.filePane === true) ui.filePane = true;
    if (parsed?.systemSounds === false) ui.systemSounds = false;
    if (parsed?.gameSound === false) ui.gameSound = false;
    if (APP_NAME_DISPLAYS.includes(parsed?.appNameDisplay)) ui.appNameDisplay = parsed.appNameDisplay;
    if (parsed?.browserTabs === "side") ui.browserTabs = "side";
    if (parsed?.focusFollowsPointer === false) ui.focusFollowsPointer = false;
    if (Number.isFinite(parsed?.shelfTilt)) ui.shelfTilt = clamp(Math.round(parsed.shelfTilt), 0, MAX_SHELF_TILT);
    if (parsed?.overviewBackdrop === "plain") ui.overviewBackdrop = "plain";
  } catch {
    // Ignore malformed layout preferences.
  }
}

function persistLayoutPreferences() {
  try {
    window.localStorage.setItem(
      LAYOUT_STORAGE_KEY,
      JSON.stringify({ tilingGap: ui.tilingGap, browserTabs: ui.browserTabs, focusFollowsPointer: ui.focusFollowsPointer, overviewBackdrop: ui.overviewBackdrop, shelfTilt: ui.shelfTilt, filesView: ui.filesView, filePane: ui.filePane, appNameDisplay: ui.appNameDisplay, systemSounds: ui.systemSounds, gameSound: ui.gameSound }),
    );
  } catch {
    // Layout preference persistence is best-effort.
  }
}

function loadCustomization() {
  try {
    const raw = window.localStorage.getItem(CUSTOMIZATION_STORAGE_KEY);
    if (!raw) return State.normalizeCustomization(null);
    return State.restoreCustomization(JSON.parse(raw));
  } catch {
    return State.normalizeCustomization(null);
  }
}

function persistCustomization() {
  try {
    window.localStorage.setItem(CUSTOMIZATION_STORAGE_KEY, JSON.stringify({ ...ui.customization, known: State.CUSTOMIZABLE_CONTROLS }));
  } catch {
    // Customization persistence is best-effort (storage can be unavailable).
  }
}

function loadState() {
  try {
    return State.deserializeState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return State.createInitialState();
  }
}

function loadDisplayGeometry() {
  try {
    const raw = window.localStorage.getItem(DISPLAY_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    for (const [id, size] of Object.entries(parsed?.sizes || {})) {
      if (Number.isFinite(size?.width) && Number.isFinite(size?.height) && size.width > 0 && size.height > 0) {
        ui.windowDisplaySizes.set(id, { width: size.width, height: size.height });
      }
    }
    for (const [id, position] of Object.entries(parsed?.positions || {})) {
      if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
        ui.windowDisplayPositions.set(id, { x: position.x, y: position.y });
      }
    }
  } catch {
    // Ignore malformed geometry cache; thumbnails fall back to window definitions.
  }
}

function persistDisplayGeometry() {
  try {
    window.localStorage.setItem(
      DISPLAY_STORAGE_KEY,
      JSON.stringify({
        sizes: Object.fromEntries(ui.windowDisplaySizes),
        positions: Object.fromEntries(ui.windowDisplayPositions),
      }),
    );
  } catch {
    // Display geometry caching is best-effort (storage can be unavailable).
  }
}

function formatPlayerTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const remainder = String(total % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

let state = loadState();
const ui = {
  theme: "light",
  // Otherwise it follows the browser.
  themeChosen: false,
  accent: normalizeAccent(null),
  player: { index: 0, position: 102, playing: true },
  timer: { running: true, seconds: 12 },
  terminalHistory: [],
  launcherOpen: false,
  launcherQuery: "",
  launcherActiveIndex: 0,
  launcherResults: [],
  aiResponse: null,
  blokk: { tasks: BLOKK_TASKS },
  mediaSession: true,
  // Sidebar entry chosen in a window, by window id; without one the first.
  sidebar: new Map(),
  // Month shown by the Calendar app; null is the current one.
  calendarMonth: null,
  relay: { channelId: RELAY_CHANNELS[0].id, channels: RELAY_CHANNELS },
  // Entries of the third-party ledger Tally and the category it shows.
  tally: { category: null, entries: TALLY_ENTRIES },
  // How the Files app shows its items: "icons" or "list".
  filesView: "icons",
  // Name of the item selected in a Files window, by window id.
  fileSelection: new Map(),
  aiOpen: false,
  workspaceOverviewOpen: false,
  popover: null,
  contextMenu: null,
  drag: null,
  dragTarget: null,
  clipboardFocusId: null,
  control: {
    wifi: true,
    focus: false,
    nightShift: false,
    brightness: 100,
    volume: 54,
    lastVolume: 54,
  },
  selection: new Set(),
  groupLongPress: null,
  launcherMorph: null,
  minimizing: new Set(),
  launcherPanel: null,
  launcherView: "list",
  // Window list / Clipboard list view: "all", "workspace" or "group".
  launcherGrouping: "all",
  suppressClickUntil: 0,
  toastTimer: null,
  flipTimers: { left: null, right: null },
  shelfWorkspaceSwitchTimer: null,
  shelfWorkspaceSwitchVisible: false,
  timerTickHandle: null,
  customization: State.normalizeCustomization(null),
  // The controls of the task tray and the Control Center are being edited.
  customizing: false,
  // The permissions in use are open as a popup in the status bar.
  permissionsOpen: false,
  // Control being dragged: { id, from, base, preview, target, ghost }.
  customDrag: null,
  display: { transparency: true, effects: true, animations: true, opaqueUnfocused: true, notificationBadge: true },
  // How far shelf thumbnails turn towards the centre, in degrees.
  shelfTilt: DEFAULT_SHELF_TILT,
  // How the status bar shows the focused app: "full", "name" or "icon".
  appNameDisplay: "full",
  systemSounds: true,
  gameSound: true,
  notices: initialNotices(Date.now()),
  // On screen as banners: { id, alert }.
  banners: [],
  noticeCount: 0,
  // Choices in the notification test app.
  notifier: { sender: 0, style: "banner", delay: 0 },
  // Files windows that show a small preview of the selected file, and where
  filePreview: new Map(),
  // The open file in each window of the code editor
  codeTab: new Map(),
  // Files shows the selected file beside the list as well.
  filePane: false,
  // Behind the workspaces in the overview: "blur" (wallpaper) or "plain".
  overviewBackdrop: "blur",
  shortcutOverlayOpen: false,
  paletteOpenedAt: 0,
  revealOccluded: false,
  revealTimer: null,
  occludedWindowIds: new Set(),
  tilingLayout: null,
  tilingGap: 8,
  focusFollowsPointer: true,
  islandSides: {},
  wallpaper: WALLPAPERS[0].id,
  islandGhost: null,
  browser: new Map(),
  browserTabs: "top",
  tileResizePreview: null,
  tilingKey: "",
  tilingWorkspace: null,
  tilingScroll: 0,
  tilingScrollTarget: 0,
  tilingEdgeTimer: null,
  tilingEdgeDirection: 0,
  windowLayouts: new Map(),
  windowDisplaySizes: new Map(),
  windowDisplayPositions: new Map(),
  shelfWorkspace: { left: state.activeWorkspaceId, right: state.activeWorkspaceId },
  shelfScrollWorkspaces: { left: state.activeWorkspaceId, right: state.activeWorkspaceId },
  shelfKnownKeys: null,
  shelfEnteringKeys: new Set(),
  shelfSuppressEnter: false,
  shelfClipboard: null,
  shelfPeekTimer: null,
  launcherEdgeDwellTimer: null,
  dragOverview: false,
  workspaceAnimationTimer: null,
  workspaceScrollStart: 0,
  workspaceScrollActive: null,
  workspaceScrollTotal: 0,
  workspaceEdgeTimer: null,
  workspaceEdgeDirection: 0,
  dockCloseTimer: null,
  launcherEdgeRevealed: false,
  launcherRevealTimer: null,
  peekWorkspaceId: null,
  peekSuppressUntil: 0,
  externalDragDepth: 0,
  externalDropTarget: null,
};

const els = {};
const windowEls = new Map();

function cacheElements() {
  const ids = [
    "app",
    "desktop",
    "window-layer",
    "shelf-layer",
    "shelf-left-scroll",
    "shelf-left-groups",
    "shelf-right-scroll",
    "shelf-right-groups",
    "clipboard-stage",
    "statusbar",
    "statusbar-show-desktop-edge",
    "status-center",
    "workspace-strip",
    "focused-app",
    "island-media-pill",
    "island-timer-pill",
    "island-clock-button",
    "island-clock",
    "island-media",
    "island-timer",
    "control-center-button",
    "task-tray",
    "status-permissions",
    "launcher-zone",
    "launcher-dock",
    "launcher-pill",
    "workspace-drop-bar",
    "workspace-overlay",
    "shortcut-overlay",
    "launcher-palette",
    "launcher-input",
    "launcher-results",
    "launcher-ai",
    "launcher-back-slot",
    "launcher-tools",
    "popover",
    "context-menu",
    "drag-layer",
    "control-blur",
    "toast",
    "banners",
    "session",
    "workspace-peek",
    "shelf-workspace-switch",
    "shelf-peek-left",
    "shelf-peek-right",
    "edge-reveal-bottom",
    "external-drop-hint",
  ];
  for (const id of ids) {
    const key = id.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    els[key] = document.getElementById(id);
  }
}

function persistState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, State.serializeState(state));
  } catch {
    // Storage can be unavailable in restricted browser profiles.
  }
}

function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(ui.toastTimer);
  ui.toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 2400);
}

function playSystemSound(name) {
  if (name && ui.systemSounds) playScore(SYSTEM_SOUNDS[name].score);
}

const isBurgerShown = (win) => win?.content === "burger" && win.open && win.workspaceId === state.activeWorkspaceId;

// The game is heard while it can be seen; closing it ends it.
function syncBurgerSound() {
  keepBurgerSessions((id) => Boolean(state.windows[id]?.open || state.windows[id]?.workspaceId));
  const heard = ui.gameSound && !playerSound && isDesktopShown() && !document.hidden && !state.showDesktop;
  const shown = heard ? [state.windows[state.focusedWindowId], ...Object.values(state.windows)].find(isBurgerShown) : null;
  if (!shown) return setBurgerTune(null);
  const { game, screen, clock } = burgerSession(shown.id);
  prepareBurgerSounds();
  // The result has a tune of its own.
  if (screen === "story") return setBurgerTune("story", clock);
  setBurgerTune(screen !== "play" ? "menu" : game.phase === "won" || game.phase === "lost" ? null : levelTune(BURGER_LEVELS[game.levelIndex]));
}

function handleBurgerSound(windowId, name) {
  if (ui.gameSound && isBurgerShown(state.windows[windowId])) playBurgerSound(name);
}

function setSoundOption(option, on) {
  ui[option] = on;
  persistLayoutPreferences();
  syncBurgerSound();
  for (const toggle of document.querySelectorAll(`[data-sound-option="${option}"]`)) {
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
}

function commit(next, options = {}) {
  if (!next || next === state) return false;
  const previous = state;
  state = next;
  ui.mediaSession = State.nextMediaSession(previous, state, ui.mediaSession);
  syncPlayerSound();
  persistState();
  const workspaceChanged = previous.activeWorkspaceId !== state.activeWorkspaceId;
  const flip = options.flip ?? workspaceChanged;
  if (workspaceChanged) {
    window.clearTimeout(ui.revealTimer);
    ui.revealOccluded = false;
    ui.shelfClipboard = null;
    ui.selection.clear();
    ui.shelfWorkspace = { left: state.activeWorkspaceId, right: state.activeWorkspaceId };
    ui.shelfSuppressEnter = true;
    hideShelfWorkspaceSwitch();
  }
  hideWorkspacePeek();
  render({ flip, workspaceChanged });
  if (options.toast) showToast(options.toast);
  return true;
}

function render(options = {}) {
  renderStatusBar();
  renderShelves();
  renderWindows();
  renderClipboardStage();
  renderLauncherDock();
  renderWorkspaceOverlay();
  renderShortcutOverlay();
  renderLauncherPalette();
  renderPopover();
  renderContextMenu();
  updatePlayerUI();
  updateTimerUI();
  if (options.flip) {
    triggerShelfFlip(Array.isArray(options.flip) ? options.flip : ["left", "right"]);
  }
  if (options.workspaceChanged) triggerWorkspaceSwitchAnimation();
  syncBurgerSound();
}

function hydrateStaticIcons() {
  $$("[data-icon]").forEach((element) => {
    element.innerHTML = svgIcon(element.dataset.icon);
  });
}

function triggerShelfFlip(sides = ["left", "right"]) {
  for (const side of sides) {
    const shelf = document.querySelector(`.shelf[data-side="${side}"]`);
    if (!shelf) continue;
    shelf.classList.remove("is-flipping");
    void shelf.offsetWidth;
    shelf.classList.add("is-flipping");
    window.clearTimeout(ui.flipTimers[side]);
    ui.flipTimers[side] = window.setTimeout(() => {
      shelf.classList.remove("is-flipping");
      ui.flipTimers[side] = null;
    }, 640);
  }
}

function triggerWorkspaceSwitchAnimation() {
  const layer = els.windowLayer;
  if (!layer) return;
  layer.classList.remove("is-workspace-entering");
  void layer.offsetWidth;
  layer.classList.add("is-workspace-entering");
  window.clearTimeout(ui.workspaceAnimationTimer);
  ui.workspaceAnimationTimer = window.setTimeout(() => {
    layer.classList.remove("is-workspace-entering");
  }, 520);
}

function updateClock() {
  const now = new Date();
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekday = now.toLocaleDateString(locale, { weekday: "short" });
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  if (els.islandClock) {
    els.islandClock.textContent = getLanguage() === "ja"
      ? `${month}/${day}(${weekday}) ${hours}:${minutes}`
      : `${month}/${day}(${weekday}) ${hours}:${minutes}`;
  }
  if (els.islandClockButton) {
    els.islandClockButton.title = now.toLocaleString(locale, {
      dateStyle: "full",
      timeStyle: "short",
    });
  }
  if (els.islandMediaPill) {
    els.islandMediaPill.title = now.toLocaleString(locale, {
      dateStyle: "full",
      timeStyle: "short",
    });
  }
  if (els.islandTimerPill) {
    els.islandTimerPill.title = now.toLocaleString(locale, {
      dateStyle: "full",
      timeStyle: "short",
    });
  }
}

function renderStatusBar() {
  const merged = State.isStatusBarMerged(state);
  const material = State.getStatusBarMaterial(state);
  els.app.dataset.appMenuMode = state.appMenuMode;
  els.app.dataset.appMenuReveal = state.appMenuReveal || "always";
  els.statusbar.dataset.merged = String(merged);
  els.statusbar.dataset.material = material;
  els.app.dataset.statusbarMaterial = material;
  els.app.classList.toggle("has-maximized", merged);
  els.app.classList.toggle("is-warm", ui.control.nightShift);
  els.app.classList.toggle("is-focus-mode", ui.control.focus);
  document.querySelectorAll("[data-focus-mode]").forEach((toggle) => {
    toggle.classList.toggle("is-on", ui.control.focus);
    toggle.setAttribute("aria-checked", String(ui.control.focus));
  });
  if (!merged && !document.querySelector(".shelf.is-peeking.is-obscured")) {
    window.clearTimeout(ui.shelfPeekTimer);
    ui.shelfPeekTimer = null;
    endShelfPeek();
  }
  els.statusbarShowDesktopEdge.classList.toggle("is-active", state.showDesktop);
  els.statusbarShowDesktopEdge.setAttribute("aria-pressed", String(state.showDesktop));
  els.app.classList.toggle("is-show-desktop", state.showDesktop);
  renderWorkspaceStrip();
  if (!ui.permissionsOpen || !els.statusPermissions.querySelector(".permission-popup")?.getAnimations({ subtree: true }).length) renderPermissions();
  renderTaskTray();
  renderFocusedApp();
  updateIslandVisibility();
  updateClock();
}

const SYSTEM_CONTROLS = {
  wifi: {
    label: "Wi-Fi",
    icon: "wifi",
    isOn: () => ui.control.wifi,
    status: (on) => (on ? t("Connected · Studio North") : t("Off")),
    note: "Mock wireless network control. State is shared with the task tray.",
  },
  focus: {
    label: "Focus",
    icon: "sparkle",
    isOn: () => ui.control.focus,
    status: (on) => (on ? t("Do Not Disturb on") : t("Off")),
    note: "Calms notifications and keeps the desktop quiet.",
  },
  nightShift: {
    label: "Warm glass",
    icon: "monitor",
    isOn: () => ui.control.nightShift,
    status: (on) => (on ? t("Warm tint on") : t("Off")),
    note: "Shifts the whole screen to warmer colors for the evening.",
  },
};

function customControlMeta(id) {
  if (id === "volume") {
    return { label: t("Volume"), icon: ui.control.volume <= 0 ? "volumeX" : "volume" };
  }
  if (id === "battery") return { label: t("Battery"), icon: "battery" };
  if (id === "tiling") return { label: t("Tiling"), icon: "columns" };
  if (CYCLE_CONTROLS[id]) return { label: t(CYCLE_CONTROLS[id].label), icon: CYCLE_CONTROLS[id].icon };
  const meta = SYSTEM_CONTROLS[id];
  return meta ? { label: t(meta.label), icon: meta.icon } : null;
}

function trayButtonMarkup(id) {
  if (id === "volume") {
    const muted = ui.control.volume <= 0;
    return `<button class="tray-item ${muted ? "is-muted" : ""}" type="button" data-tray-action="volume" data-control-detail="volume" title="${escapeHtml(t("Volume: {value}%", { value: ui.control.volume }))}" aria-label="${escapeHtml(t("Volume details"))}">${svgIcon(muted ? "volumeX" : "volume")}</button>`;
  }
  if (id === "battery") {
    return `<button class="tray-item tray-battery" type="button" data-tray-action="battery" data-control-detail="battery" title="${escapeHtml(t("Battery {value}% · Details", { value: 86 }))}" aria-label="${escapeHtml(t("Battery details"))}">${svgIcon("battery")}</button>`;
  }
  if (id === "tiling") {
    return `<button class="tray-item" type="button" data-tray-action="tiling" data-control-detail="tiling" title="${escapeHtml(t("Tiling"))}" aria-label="${escapeHtml(t("Tiling adjustments"))}">${svgIcon("columns")}</button>`;
  }
  if (CYCLE_CONTROLS[id]) {
    const { label, icon, value } = CYCLE_CONTROLS[id];
    const text = escapeHtml(`${t(label)}: ${value()}`);
    return `<button class="tray-item" type="button" data-tray-action="${id}" data-control-cycle="${id}" title="${text}" aria-label="${text}">${svgIcon(icon)}</button>`;
  }
  const meta = SYSTEM_CONTROLS[id];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  const label = t(meta.label);
  return `<button class="tray-item ${on ? "is-active" : ""}" type="button" data-tray-action="${id}" data-control-detail="${id}" aria-pressed="${on}" title="${escapeHtml(`${label}: ${on ? t("On") : t("Off")}`)}" aria-label="${escapeHtml(t("{name} details", { name: label }))}">${svgIcon(meta.icon)}</button>`;
}

function renderTaskTray() {
  if (!els.taskTray) return;
  const editing = ui.customizing || Boolean(ui.customDrag);
  els.taskTray.classList.toggle("is-editing", editing);
  els.taskTray.innerHTML = shownCustomization()
    .tray.map((id) => (editing ? editedControlMarkup(id, "tray", trayButtonMarkup(id)) : trayButtonMarkup(id)))
    .join("");
}

// While a control is dragged, the areas already show where it would land.
function shownCustomization() {
  return ui.customDrag?.preview || ui.customization;
}

function editedControlMarkup(id, scope, markup) {
  const name = customControlMeta(id).label;
  const dragged = ui.customDrag?.id === id && ui.customDrag.target?.scope === scope;
  return `<div class="edit-item ${dragged ? "is-dragged" : ""}" data-edit-control="${id}" data-edit-scope="${scope}">${markup}${
    ui.customizing ? `<button class="edit-remove" type="button" data-edit-remove aria-label="${escapeHtml(t("Remove {name}", { name }))}">${svgIcon("minus")}</button>` : ""
  }</div>`;
}

function controlGridMarkup() {
  const { center } = shownCustomization();
  if (!ui.customizing) return center.map(centerButtonMarkup).join("");
  if (!center.length) return `<p class="control-grid-empty">${escapeHtml(t("Drag controls here"))}</p>`;
  return center.map((id) => editedControlMarkup(id, "center", centerButtonMarkup(id))).join("");
}

function centerButtonMarkup(id) {
  if (id === "volume") {
    const muted = ui.control.volume <= 0;
    return `<button class="control-toggle" type="button" data-control-detail="volume" aria-label="${escapeHtml(t("Volume details"))}">${svgIcon(muted ? "volumeX" : "volume")}<span>${escapeHtml(t("Volume"))}</span><small>${muted ? escapeHtml(t("Muted")) : `${ui.control.volume}%`}</small></button>`;
  }
  if (id === "battery") {
    return `<button class="control-toggle" type="button" data-control-detail="battery" aria-label="${escapeHtml(t("Battery details"))}">${svgIcon("battery")}<span>${escapeHtml(t("Battery"))}</span><small>86%</small></button>`;
  }
  if (id === "tiling") {
    return `<button class="control-toggle" type="button" data-control-detail="tiling" aria-label="${escapeHtml(t("Tiling adjustments"))}">${svgIcon("columns")}<span>${escapeHtml(t("Tiling"))}</span><small>${ui.tilingGap}px</small></button>`;
  }
  if (CYCLE_CONTROLS[id]) {
    const { label, icon, value } = CYCLE_CONTROLS[id];
    return `<button class="control-toggle" type="button" data-control-detail="${id}">${svgIcon(icon)}<span>${escapeHtml(t(label))}</span><small>${escapeHtml(value())}</small></button>`;
  }
  const meta = SYSTEM_CONTROLS[id];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  const label = t(meta.label);
  const detail = id === "wifi" ? (on ? t("Connected") : t("Off")) : on ? t("On") : t("Off");
  return `<button class="control-toggle ${on ? "is-on" : ""}" type="button" data-control-detail="${id}" aria-pressed="${on}" aria-label="${escapeHtml(t("{name} details", { name: label }))}">${svgIcon(meta.icon)}<span>${escapeHtml(label)}</span><small>${escapeHtml(detail)}</small></button>`;
}

function languageSwitcherMarkup() {
  return `<div class="language-switch" role="group" aria-label="${escapeHtml(t("Language"))}">
    ${SUPPORTED_LANGUAGES.map((language) => {
      const active = getLanguage() === language.code;
      return `<button type="button" class="language-option ${active ? "is-active" : ""}" data-language="${language.code}" aria-pressed="${active}">${escapeHtml(language.label)}</button>`;
    }).join("")}
  </div>`;
}

// Controls that go on to their next value with each click.
const CYCLE_CONTROLS = {
  theme: { label: "Theme", icon: "theme", value: () => themeLabel(ui.theme), next: (anchor) => setThemeFromUser(following(THEME_MODES, ui.theme), anchor), pick: "data-theme-choice", choices: () => THEME_MODES.map((mode) => [mode, themeLabel(mode), mode === ui.theme]) },
  language: {
    label: "Language",
    icon: "globe",
    value: () => SUPPORTED_LANGUAGES.find(({ code }) => code === getLanguage()).label,
    next: () => chooseLanguage(following(SUPPORTED_LANGUAGES.map(({ code }) => code), getLanguage())),
    pick: "data-language-choice",
    choices: () => SUPPORTED_LANGUAGES.map(({ code, label }) => [code, label, code === getLanguage()]),
  },
};

function following(list, value) {
  return list[(list.indexOf(value) + 1) % list.length];
}

function cycleControl(id, anchor) {
  CYCLE_CONTROLS[id].next(anchor);
}

// A thick bar that fills up to its level, with its sign inside.
function levelSliderMarkup(kind) {
  const value = ui.control[kind];
  const label = escapeHtml(t(kind === "volume" ? "Volume" : "Brightness"));
  const min = kind === "brightness" ? 20 : 0;
  return `<label class="level-slider" style="--level:${(value - min) / (100 - min)}" title="${label}"><i class="level-fill" aria-hidden="true"></i><i class="level-light" aria-hidden="true"></i><span class="level-icon">${svgIcon(levelIcon(kind))}</span><input type="range" min="${min}" max="100" value="${value}" data-control-range="${kind}" aria-label="${label}" /><output class="level-value">${value}%</output></label>`;
}

function levelIcon(kind) {
  if (kind === "brightness") return "sun";
  return ui.control.volume <= 0 ? "volumeX" : "volume";
}

function notificationIcon(notice) {
  return notice.appId
    ? `<span class="notification-icon notification-app-icon">${appIcon(notice.appId)}</span>`
    : `<span class="notification-icon" style="--n:${notice.color}">${svgIcon(notice.icon)}</span>`;
}

function setThemeFromUser(mode, anchor) {
  ui.themeChosen = true;
  if (normalizeTheme(mode) === ui.theme) return persistAppearance();
  changeWithWave(els.app, () => {
    applyTheme(mode);
    persistAppearance();
    renderTaskTray();
    renderChoiceAgain("data-theme-choice", mode);
    refreshAccentSettings();
    redrawPowerScreen();
  }, { anchor, calm: prefersReducedMotion() });
}

// The open choice shows the new state and keeps the focus.
function renderChoiceAgain(attribute, value) {
  if (ui.popover?.kind !== "detail") return;
  renderPopover();
  els.popover.querySelector(`[${attribute}="${value}"]`)?.focus({ preventScroll: true });
}

function chooseLanguage(language) {
  if (language === getLanguage()) return;
  changeWithSweep(els.app, () => {
    applyLanguage(language);
    renderChoiceAgain("data-language-choice", language);
    redrawPowerScreen();
  }, { calm: prefersReducedMotion() });
}

// Takes the place of the notifications while the controls are edited.
function renderControlGallery() {
  return `<section class="control-notifications">
    <div class="popover-head"><strong>${escapeHtml(t("Controls"))}</strong></div>
    <div class="control-gallery">
      <div class="control-gallery-grid" role="group" aria-label="${escapeHtml(t("Controls"))}">
        ${State.CUSTOMIZABLE_CONTROLS.map((id) => {
          const meta = customControlMeta(id);
          return `<button class="gallery-control" type="button" data-edit-control="${id}" data-edit-scope="gallery" title="${escapeHtml(t("Click to add to the Control Center, Shift-click for the status bar"))}"><span class="gallery-icon">${svgIcon(meta.icon)}</span><span>${escapeHtml(meta.label)}</span></button>`;
        }).join("")}
      </div>
      <p>${escapeHtml(t("Drag controls to the status bar or the Control Center, and drag them there to rearrange. Drag one out, or press −, to remove it."))} ${escapeHtml(t("The parts of the status bar can be dragged to another place too."))}</p>
    </div>
  </section>`;
}

function setCustomizing(on) {
  if (ui.customizing === on) return;
  ui.customizing = on;
  els.app.classList.toggle("is-customizing", on);
  renderTaskTray();
  renderPopover();
  if (prefersReducedMotion()) return;
  els.popover.querySelectorAll(".control-gallery, .notification-row").forEach((tile, index) => {
    tile.animate(
      [{ opacity: 0, transform: "translateY(10px) scale(0.97)" }, { opacity: 1, transform: "none" }],
      { duration: 380, delay: index * 40, easing: EASE_OUT, fill: "backwards" },
    );
  });
}

// The places of the shown controls in both areas, by "scope:id".
function editedControls() {
  return new Map(
    [...els.taskTray.children, ...els.popover.querySelectorAll(".control-grid > *")]
      .filter((element) => element.dataset.editControl)
      .map((element) => [`${element.dataset.editScope}:${element.dataset.editControl}`, element]),
  );
}

// Draws both areas again; controls glide from where they were.
function renderEditedControls() {
  const before = new Map([...editedControls()].map(([key, element]) => [key, element.getBoundingClientRect()]));
  renderTaskTray();
  const grid = els.popover.querySelector(".control-grid");
  if (grid && ui.popover?.kind === "control") {
    grid.innerHTML = controlGridMarkup();
    renderControlBlur();
  }
  if (prefersReducedMotion()) return;
  for (const [key, element] of editedControls()) {
    const from = before.get(key);
    const to = element.getBoundingClientRect();
    if (from && Math.abs(from.left - to.left) + Math.abs(from.top - to.top) < 1) continue;
    element.animate(
      [
        from
          ? { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }
          : { transform: "scale(0.6)", opacity: 0 },
        { transform: "none" },
      ],
      { duration: 320, easing: EASE_OUT },
    );
  }
}

function setCustomization(next) {
  ui.customization = next;
  persistCustomization();
  renderEditedControls();
}

// Clicks while editing: − removes, a control of the gallery is added.
function handleEditClick(event) {
  const item = ui.customizing && event.target.closest("[data-edit-control]");
  if (!item) return false;
  event.stopPropagation();
  if (Date.now() < ui.suppressClickUntil) return true;
  const { editControl: id, editScope: scope } = item.dataset;
  if (event.target.closest("[data-edit-remove]")) {
    setCustomization(State.removeCustomizationControl(ui.customization, scope, id));
  } else if (scope === "gallery") {
    const area = event.shiftKey ? "tray" : "center";
    if (!ui.customization[area].includes(id)) setCustomization(State.placeCustomizationControl(ui.customization, area, id));
    else if (!prefersReducedMotion()) {
      editedControls().get(`${area}:${id}`)?.animate([{ transform: "none" }, { transform: "scale(1.14)" }, { transform: "none" }], { duration: 420, easing: EASE_OUT });
    }
  }
  return true;
}

// Arrow keys move a placed control, Delete removes it.
function handleEditKey(event) {
  const item = ui.customizing && event.target.closest("[data-edit-control]");
  if (!item || item.dataset.editScope === "gallery") return;
  const { editControl: id, editScope: scope } = item.dataset;
  const list = ui.customization[scope];
  const index = list.indexOf(id);
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  let focusId = id;
  if (step) {
    setCustomization(State.placeCustomizationControl(ui.customization, scope, id, index + step));
  } else if (event.key === "Delete" || event.key === "Backspace") {
    focusId = list[index + 1] || list[index - 1];
    setCustomization(State.removeCustomizationControl(ui.customization, scope, id));
  } else return;
  event.preventDefault();
  event.stopPropagation();
  editedControls().get(`${scope}:${focusId}`)?.querySelector("button")?.focus();
}

// Where a dragged control would land: the slot under the pointer. Uses layout
// positions, which running animations do not change.
function controlDropTarget(x, y) {
  const slot = (area, columns) => {
    const items = [...area.children].filter((element) => element.dataset.editControl);
    if (!items.length) return 0;
    const [first] = items;
    const { left, top } = area.getBoundingClientRect();
    const style = getComputedStyle(area);
    const column = Math.floor((x - left - first.offsetLeft) / (first.offsetWidth + parseFloat(style.columnGap)));
    const row = columns === Infinity ? 0 : Math.floor((y - top - first.offsetTop) / (first.offsetHeight + parseFloat(style.rowGap)));
    return clamp((row > 0 ? row * columns : 0) + clamp(column, 0, columns - 1), 0, items.length);
  };
  const tray = els.taskTray.getBoundingClientRect();
  if (y < els.statusbar.offsetHeight + 8 && x > tray.left - 60 && x < tray.right + 30) {
    return { scope: "tray", index: slot(els.taskTray, Infinity) };
  }
  const grid = ui.popover?.kind === "control" ? els.popover.querySelector(".control-grid") : null;
  const area = grid?.getBoundingClientRect();
  if (!area || x < area.left - 24 || x > area.right + 24 || y < area.top - 16 || y > area.bottom + 16) return null;
  return { scope: "center", index: slot(grid, getComputedStyle(grid).gridTemplateColumns.split(" ").length) };
}

// Drags a control within and between the gallery, the status bar and the
// Control Center. With Mod held, status bar icons also move without editing.
function startControlDrag(event) {
  const inTray = els.taskTray.contains(event.target);
  if (event.button !== 0 || !(ui.customizing || (inTray && event.metaKey))) return;
  const source = event.target.closest("[data-edit-control], [data-tray-action]");
  if (!source || event.target.closest("[data-edit-remove]")) return;
  event.preventDefault();
  const id = source.closest("[data-edit-control]")?.dataset.editControl || source.dataset.trayAction;
  const from = source.closest("[data-edit-scope]")?.dataset.editScope || "tray";
  const base = ui.customization;

  const show = (target) => {
    const drag = ui.customDrag;
    if (drag.target?.scope === target?.scope && drag.target?.index === target?.index) return;
    drag.target = target;
    // Leaving its area takes the control out of it.
    const without = from === "gallery" ? base : State.removeCustomizationControl(base, from, id);
    drag.preview = target ? State.placeCustomizationControl(without, target.scope, id, target.index) : without;
    drag.ghost.dataset.over = target?.scope || (from === "gallery" ? "gallery" : "remove");
    renderEditedControls();
  };
  const finish = (next) => {
    const { ghost, target } = ui.customDrag;
    ui.customDrag = null;
    ui.suppressClickUntil = Date.now() + 260;
    setCustomization(next);
    const landing = target && next !== base ? editedControls().get(`${target.scope}:${id}`) || els.taskTray.querySelector(`[data-tray-action="${id}"]`) : null;
    if (prefersReducedMotion()) return ghost.remove();
    const rect = ghost.getBoundingClientRect();
    const to = landing?.getBoundingClientRect();
    ghost
      .animate(
        [
          { transform: "translate(-50%, -50%)", opacity: 1 },
          to
            ? { transform: `translate(-50%, -50%) translate(${to.left + to.width / 2 - rect.left - rect.width / 2}px, ${to.top + to.height / 2 - rect.top - rect.height / 2}px)`, opacity: 0.4 }
            : { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0 },
        ],
        { duration: 220, easing: EASE_OUT, fill: "forwards" },
      )
      .finished.finally(() => ghost.remove());
  };

  trackPointer(event, {
    threshold: 4,
    onStart: () => {
      if (!ui.customizing) closePopover();
      const ghost = document.createElement("div");
      ghost.className = "control-drag-ghost";
      ghost.innerHTML = svgIcon(customControlMeta(id).icon);
      els.app.append(ghost);
      ui.customDrag = { id, from, base, preview: base, target: undefined, ghost };
    },
    onMove: (move) => {
      ui.customDrag.ghost.style.left = `${move.clientX}px`;
      ui.customDrag.ghost.style.top = `${move.clientY}px`;
      show(controlDropTarget(move.clientX, move.clientY));
    },
    onEnd: () => finish(ui.customDrag.preview),
    onCancel: () => finish(base),
  });
}

// Column width presets offered by the tiling tray control (niri-style
// proportions of the work area).
const TILING_WIDTH_PRESETS = [
  { value: 1 / 3, label: "⅓" },
  { value: 1 / 2, label: "½" },
  { value: 2 / 3, label: "⅔" },
  { value: 1, label: "Full" },
];

function tilingPresetWidth(proportion, layout) {
  const gap = layout.gap;
  return Math.max(TILE_MIN_WIDTH, proportion * (layout.bounds.width + gap) - gap);
}

// The tiling adjustments act on the whole layout of the active workspace,
// never on a single window.
function activeTiledLayout() {
  const layout = ui.tilingLayout;
  return layout && layout.columns.length && !state.showDesktop ? layout : null;
}

function renderTilingDetail() {
  const stacking = State.getWorkspaceLayout(state, state.activeWorkspaceId) === "stacking";
  const layout = stacking ? null : activeTiledLayout();
  const presets = TILING_WIDTH_PRESETS.map((preset) => {
    const width = layout ? tilingPresetWidth(preset.value, layout) : 0;
    const active = Boolean(layout) && layout.widths.every((current) => Math.abs(width - current) < 2);
    return `<button type="button" class="control-detail-toggle tiling-preset${active ? " is-on" : ""}" data-tiling-width="${preset.value}" aria-pressed="${active}" ${layout ? "" : "disabled"}>${escapeHtml(t(preset.label))}</button>`;
  }).join("");
  const workspace = State.getWorkspaceById(state, state.activeWorkspaceId);
  const name = workspace ? workspaceName(workspace.name) : "";
  const summary = stacking
    ? t("{name} · Stacking", { name })
    : layout
      ? t("{name} · {count} columns", { name, count: layout.columns.length })
      : t("No tiled windows");
  return `<div class="control-detail-card tiling-detail">
    <div class="control-detail-head">
      <span class="control-detail-icon is-on">${svgIcon("columns")}</span>
      <div><strong>${escapeHtml(t("Tiling"))}</strong><small>${escapeHtml(summary)}</small></div>
    </div>
    <span class="tiling-detail-label">${escapeHtml(t("Width of all columns"))}</span>
    <div class="tiling-presets">${presets}</div>
    <label class="control-slider control-detail-slider"><span>${svgIcon("columns")} ${escapeHtml(t("Window gap"))}</span><input type="range" min="0" max="24" step="1" value="${ui.tilingGap}" data-tiling-gap aria-label="${escapeHtml(t("Window gap"))}" /><output>${ui.tilingGap}px</output></label>
    <div class="control-detail-actions">
      <button type="button" class="control-detail-toggle${stacking ? " is-on" : ""}" data-tiling-stacking aria-pressed="${stacking}">${svgIcon("window")} ${escapeHtml(t("Stacking layout"))}</button>
      <button type="button" class="control-detail-toggle" data-tiling-reset ${stacking ? "disabled" : ""}>${escapeHtml(t("Reset sizes"))}</button>
    </div>
  </div>`;
}

// Switches the active workspace between the tiling and the stacking
// (overlapping) layout. Entering stacking keeps every window where it is on
// screen (pulled into view if the strip had scrolled it off).
function toggleStackingLayout() {
  const workspaceId = state.activeWorkspaceId;
  const stacking = State.getWorkspaceLayout(state, workspaceId) === "stacking";
  if (stacking) {
    commit(State.setWorkspaceLayout(state, workspaceId, "tiling"));
  } else {
    const viewWidth = window.innerWidth || 1440;
    const viewHeight = window.innerHeight || 900;
    const top = (els.statusbar?.offsetHeight || 42) + TILE_EDGE_PADDING;
    const rects = {};
    for (const win of Object.values(state.windows)) {
      if (!win.open || win.workspaceId !== workspaceId || win.pinned) continue;
      const rect = ui.windowLayouts.get(win.id);
      if (!rect) continue;
      const width = Math.min(rect.width, viewWidth - 24);
      const height = Math.min(rect.height, viewHeight - top - 12);
      rects[win.id] = {
        x: clamp(rect.x, 12, viewWidth - width - 12),
        y: clamp(rect.y, top, viewHeight - height - 12),
        width,
        height,
      };
    }
    commit(State.setWorkspaceLayout(state, workspaceId, "stacking", rects));
  }
  renderPopover();
}

function applyTilingWidthPreset(proportion) {
  const layout = activeTiledLayout();
  if (!layout) return;
  const width = tilingPresetWidth(proportion, layout);
  const widths = {};
  for (const column of layout.columns) {
    for (const win of column.windows) widths[win.id] = width;
  }
  commit(State.setTiledWindowWidths(state, widths));
  renderPopover();
}

function renderControlDetailPopover(controlId) {
  if (controlId === "tiling") return renderTilingDetail();
  if (CYCLE_CONTROLS[controlId]) return renderChoiceDetail(CYCLE_CONTROLS[controlId]);
  if (controlId === "volume" || controlId === "brightness") {
    const meta = controlId === "volume"
      ? { label: t("Volume"), icon: "volume" }
      : { label: t("Brightness"), icon: "sun" };
    const muted = controlId === "volume" && ui.control.volume <= 0;
    return `<div class="control-detail-card">
      <div class="control-detail-head">
        <span class="control-detail-icon ${muted ? "is-muted" : "is-on"}">${svgIcon(meta.icon)}</span>
        <div><strong>${escapeHtml(meta.label)}</strong><small>${muted ? escapeHtml(t("Muted")) : escapeHtml(t("System level"))}</small></div>
      </div>
      ${levelSliderMarkup(controlId)}
    </div>`;
  }
  if (controlId === "battery") {
    return `<div class="control-detail-card">
      <div class="control-detail-head">
        <span class="control-detail-icon is-on">${svgIcon("battery")}</span>
        <div><strong>${escapeHtml(t("Battery"))}</strong><small>${escapeHtml(t("86% · Discharging (mock)"))}</small></div>
      </div>
      <div class="control-battery-meter" aria-hidden="true"><i style="width:86%"></i></div>
      <div class="control-detail-actions">
        <button type="button" class="control-detail-toggle is-on" data-detail-open-control>${escapeHtml(t("Open Control Center"))}</button>
      </div>
    </div>`;
  }
  const meta = SYSTEM_CONTROLS[controlId];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  return `<div class="control-detail-card">
    <div class="control-detail-head">
      <span class="control-detail-icon ${on ? "is-on" : ""}">${svgIcon(meta.icon)}</span>
      <div><strong>${escapeHtml(t(meta.label))}</strong><small>${escapeHtml(meta.status(on))}</small></div>
    </div>
    <button class="control-detail-toggle ${on ? "is-on" : ""}" type="button" data-detail-toggle="${controlId}" aria-pressed="${on}">${escapeHtml(on ? t("Turn off") : t("Turn on"))}</button>
    <p class="control-detail-note">${escapeHtml(t(meta.note))}</p>
  </div>`;
}

function renderChoiceDetail({ label, icon, value, choices, pick }) {
  return `<div class="control-detail-card">
    <div class="control-detail-head">
      <span class="control-detail-icon is-on">${svgIcon(icon)}</span>
      <div><strong>${escapeHtml(t(label))}</strong><small>${escapeHtml(value())}</small></div>
    </div>
    <div class="detail-choices" role="group" aria-label="${escapeHtml(t(label))}">${choices().map(([id, text, active]) => `<button class="detail-choice ${active ? "is-active" : ""}" type="button" ${pick}="${id}" aria-pressed="${active}"><span>${escapeHtml(text)}</span>${active ? svgIcon("check") : ""}</button>`).join("")}</div>
  </div>`;
}

// A detail opened in the Control Center lies in its place and leads back.
function returnToControlCenter() {
  const { controlId } = ui.popover.data;
  ui.popover = { kind: "control", anchor: els.controlCenterButton, data: {} };
  renderPopover();
  const tile = els.popover.querySelector(`[data-control-detail="${controlId}"]`);
  tile?.focus({ preventScroll: true });
  if (prefersReducedMotion()) return;
  for (const part of els.popover.querySelectorAll(CONTROL_TILES)) {
    part.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: EASE_OUT });
  }
}

function openControlDetail(controlId, anchor) {
  if (!anchor || !anchor.isConnected) return;
  const inside = ui.popover?.kind === "control" && Boolean(anchor.closest("#popover"));
  const from = inside ? anchor.getBoundingClientRect() : null;
  const stableAnchor = anchor.closest("#popover")
    ? els.controlCenterButton
    : anchor.closest("#task-tray")
      ? els.taskTray
      : anchor;
  if (
    ui.popover?.kind === "detail" &&
    ui.popover.data?.controlId === controlId &&
    ui.popover.anchor === stableAnchor
  ) {
    closePopover();
    return;
  }
  closeContextMenu();
  ui.popover = {
    kind: "detail",
    anchor: stableAnchor,
    data: { controlId, inside },
  };
  renderPopover();
  if (!inside) return;
  els.popover.querySelector("[data-detail-back]").focus({ preventScroll: true });
  if (prefersReducedMotion()) return;
  // The card grows out of the tile that was pressed.
  const card = els.popover.querySelector(".control-detail-card");
  const to = card.getBoundingClientRect();
  card.animate(
    [{ opacity: 0, transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { opacity: 1, transform: "none" }],
    { duration: 420, easing: EASE_OUT },
  );
}

function toggleControlState(controlId) {
  if (controlId === "volume") {
    if (ui.control.volume > 0) {
      ui.control.lastVolume = ui.control.volume;
      ui.control.volume = 0;
    } else {
      ui.control.volume = ui.control.lastVolume || 54;
    }
    setAudioVolume(ui.control.volume);
    playSystemSound("volume");
  } else if (Object.prototype.hasOwnProperty.call(ui.control, controlId)) {
    ui.control[controlId] = !ui.control[controlId];
  } else {
    return;
  }
  syncSystemUI();
}

// The media pill stays while a Music window exists, paused or playing; it
// goes away only when the window is closed (which also stops playback).
function mediaSessionActive() {
  const active = ui.mediaSession && State.hasMediaSession(state);
  if (!active && ui.player.playing) ui.player.playing = false;
  return active;
}

function islandVisible() {
  return mediaSessionActive() || ui.timer.running;
}

const ISLAND_PILL_IN_MS = 420;
const ISLAND_PILL_OUT_MS = 240;

// A Dynamic Island pill buds out of the clock when it appears and shrinks
// back into it when it goes away. `towardClock` is +1 for a pill left of the
// clock and -1 for one on its right. Individual translate/scale properties
// compose with the pill's positioning transform.
function setIslandPillVisible(pill, visible, towardClock) {
  if (!pill) return;
  const shown = !pill.hidden && !pill.classList.contains("is-leaving");
  if (visible === shown) return;
  const animate = typeof pill.animate === "function" && !prefersReducedMotion();
  const collapsed = { opacity: 0, translate: `${towardClock * 34}px 0`, scale: "0.35 0.6", filter: "blur(3px)" };
  const open = { opacity: 1, translate: "0 0", scale: "1 1", filter: "blur(0px)" };
  pill._islandAnimation?.cancel();
  if (visible) {
    pill.classList.remove("is-leaving", "is-hidden");
    pill.hidden = false;
    if (animate) {
      pill._islandAnimation = pill.animate([collapsed, open], {
        duration: ISLAND_PILL_IN_MS,
        easing: EASE_SPRING,
      });
    }
    return;
  }
  const finish = () => {
    pill.classList.remove("is-leaving");
    pill.classList.add("is-hidden");
    pill.hidden = true;
  };
  if (!animate) {
    finish();
    return;
  }
  pill.classList.add("is-leaving");
  const animation = pill.animate([open, collapsed], {
    duration: ISLAND_PILL_OUT_MS,
    easing: "cubic-bezier(0.4, 0, 0.7, 0.2)",
    fill: "forwards",
  });
  pill._islandAnimation = animation;
  animation.onfinish = () => {
    finish();
    animation.cancel();
  };
}

function updateIslandVisibility() {
  const activeMedia = mediaSessionActive();
  const activeTimer = ui.timer.running;
  els.islandMediaPill?.classList.toggle("is-paused", activeMedia && !ui.player.playing);
  const visible = islandVisible();
  // The first pill sits left of the clock, the next one right, and so on.
  const active = [activeMedia && "media", activeTimer && "timer"].filter(Boolean);
  ui.islandSides = State.assignIslandSides(ui.islandSides, active);
  for (const [id, pill, shown] of [["media", els.islandMediaPill, activeMedia], ["timer", els.islandTimerPill, activeTimer]]) {
    if (pill && shown) pill.dataset.islandSide = ui.islandSides[id];
    setIslandPillVisible(pill, shown, pill?.dataset.islandSide === "right" ? -1 : 1);
  }
  if (els.islandMedia) els.islandMedia.hidden = !activeMedia;
  if (els.islandTimer) els.islandTimer.hidden = !activeTimer;
  if (els.statusCenter) {
    els.statusCenter.classList.toggle("has-dynamic", visible);
  }
}

function updateTimerUI() {
  const running = ui.timer.running;
  const seconds = Math.max(0, ui.timer.seconds);
  document.querySelectorAll("[data-timer-display]").forEach((element) => {
    element.textContent = `${seconds}s`;
  });
  const timerProgress = (Math.min(100, Math.max(0, (seconds / 12) * 100)) * 3.6).toFixed(1);
  document.querySelectorAll(".widget-timer").forEach((element) => {
    element.classList.toggle("is-running", running);
    const ring = element.querySelector(".widget-timer-ring");
    if (ring) ring.style.setProperty("--timer-progress", `${timerProgress}deg`);
    const stateLabel = element.querySelector("[data-timer-state-label]");
    if (stateLabel) stateLabel.textContent = running ? t("Running") : t("Stopped");
  });
  if (els.islandTimer) els.islandTimer.textContent = `${seconds}s`;
  document.querySelectorAll("[data-timer-action]").forEach((element) => {
    element.setAttribute("aria-label", running ? t("Stop timer") : t("Start timer"));
    const icon = element.querySelector("[data-timer-toggle-icon]");
    if (icon) icon.innerHTML = svgIcon(running ? "pause" : "play");
    const label = element.querySelector("[data-timer-toggle-label]");
    if (label) label.textContent = running ? t("Stop") : t("Start");
    element.classList.toggle("is-running", running);
  });
}

function toggleTimer() {
  if (ui.timer.running) {
    ui.timer.running = false;
  } else {
    if (ui.timer.seconds <= 0) ui.timer.seconds = 12;
    ui.timer.running = true;
  }
  syncSystemUI();
}

function tickTimer() {
  if (!ui.timer.running) return;
  ui.timer.seconds = Math.max(0, ui.timer.seconds - 1);
  if (ui.timer.seconds <= 0) {
    ui.timer.running = false;
    playSystemSound("timer");
    syncSystemUI();
    return;
  }
  updateTimerUI();
  if (ui.popover?.kind === "island") {
    const display = els.popover.querySelector("[data-timer-display]");
    if (display) display.textContent = `${ui.timer.seconds}s`;
  }
}

function syncSystemUI() {
  updateIslandVisibility();
  renderStatusBar();
  updatePlayerUI();
  updateTimerUI();
  if (
    ui.popover?.kind === "island" ||
    ui.popover?.kind === "control" ||
    ui.popover?.kind === "detail"
  ) {
    renderPopover();
  }
}

function minimizeWindowAnimated(windowId, options = {}) {
  const win = state.windows[windowId];
  if (!win || !win.open) {
    if (win) commit(State.minimizeWindow(state, windowId, minimizePlacement(windowId)), options.toast ? { toast: options.toast } : {});
    return;
  }
  if (ui.minimizing.has(windowId)) return;
  const element = windowEls.get(windowId);
  if (!element) {
    commit(State.minimizeWindow(state, windowId, minimizePlacement(windowId)), options.toast ? { toast: options.toast } : {});
    return;
  }
  closePopover();
  ui.minimizing.add(windowId);
  const rect = element.getBoundingClientRect();
  const group = Object.values(state.groups).find((candidate) =>
    candidate.items.some((item) => item.type === "window" && item.id === windowId),
  );
  const placement = group?.placed ? null : minimizePlacement(windowId);
  const side = placement?.side || group?.side || "right";
  const shelfRect = document.querySelector(`.shelf-${side}`)?.getBoundingClientRect();
  const targetX = shelfRect ? shelfRect.left + shelfRect.width / 2 : side === "left" ? 80 : window.innerWidth - 80;
  const placedElement = group ? document.querySelector(`.shelf-group[data-group-id="${group.id}"]`) : null;
  const followingGroup = () => shelfVisibleGroups(state.activeWorkspaceId, side).find((other) => other.order > group.order)?.id;
  const targetY = placedElement
    ? placedElement.getBoundingClientRect().top + shelfGroupMetrics(placedElement).anchor
    : shelfLandingY(side, placement ? placement.before : group && followingGroup());
  const dx = targetX - (rect.left + rect.width / 2);
  const dy = targetY - (rect.top + rect.height / 2);
  const duration = prefersReducedMotion() ? 0 : 320;
  element.classList.add("is-minimizing");
  element.style.pointerEvents = "none";
  element.style.transformOrigin = "center center";
  element.style.zIndex = "34";
  void element.offsetWidth;
  element.style.transform = `translate(${dx}px, ${dy}px) scale(0.12)`;
  element.style.opacity = "0";
  window.setTimeout(() => {
    ui.minimizing.delete(windowId);
    if (!state.windows[windowId]?.open) return;
    commit(State.minimizeWindow(state, windowId, minimizePlacement(windowId)), options.toast ? { toast: options.toast } : {});
  }, duration);
}

// Closing plays a quick fade/shrink in place (~150ms) before the state
// transition commits, so the window does not just vanish.
const WINDOW_CLOSE_MS = 150;
// Roughly how long the spring takes to settle after leaving maximize.
const WINDOW_RESTORE_MS = 700;

function closeWindowAnimated(windowId) {
  const win = state.windows[windowId];
  if (!win) return;
  const element = windowEls.get(windowId);
  const reduced = prefersReducedMotion();
  if (!win.open || !element || reduced) {
    commit(State.closeWindow(state, windowId));
    return;
  }
  if (ui.minimizing.has(windowId)) return;
  closePopover();
  ui.minimizing.add(windowId);
  element.classList.add("is-closing");
  element.style.pointerEvents = "none";
  element.style.transformOrigin = "center center";
  void element.offsetWidth;
  element.style.transform = "scale(0.9)";
  element.style.opacity = "0";
  window.setTimeout(() => {
    ui.minimizing.delete(windowId);
    if (!state.windows[windowId]?.open) return;
    commit(State.closeWindow(state, windowId));
  }, WINDOW_CLOSE_MS);
}

function handleWindowAction(action, windowId) {
  closePopover();
  if (action === "close") {
    closeWindowAnimated(windowId);
  } else if (action === "minimize") {
    minimizeWindowAnimated(windowId);
  } else if (action === "maximize") {
    commit(State.toggleMaximize(state, windowId));
  }
}

function renderWorkspaceStrip() {
  const total = state.workspaces.length;
  const activeIndex = Math.max(
    0,
    state.workspaces.findIndex((workspace) => workspace.id === state.activeWorkspaceId),
  );
  // One slot plus the gap, read from the CSS custom properties that size them.
  const rootStyle = getComputedStyle(els.app || document.documentElement);
  const slotStep =
    (parseFloat(rootStyle.getPropertyValue("--ws-slot-width")) || 26) +
    (parseFloat(rootStyle.getPropertyValue("--ws-slot-gap")) || 3);
  let start = 0;
  if (total > 5) {
    const maxStart = total - 5;
    if (
      ui.workspaceScrollActive !== state.activeWorkspaceId ||
      ui.workspaceScrollTotal !== total
    ) {
      ui.workspaceScrollStart = Math.min(Math.max(activeIndex - 2, 0), maxStart);
      ui.workspaceScrollActive = state.activeWorkspaceId;
      ui.workspaceScrollTotal = total;
    }
    ui.workspaceScrollStart = Math.max(0, Math.min(maxStart, ui.workspaceScrollStart || 0));
    start = ui.workspaceScrollStart;
  } else {
    ui.workspaceScrollStart = 0;
    ui.workspaceScrollActive = state.activeWorkspaceId;
    ui.workspaceScrollTotal = total;
  }
  const offset = -start * slotStep;
  // The track is re-rendered each time; start the new one at the previous
  // offset so scrolling (and the slide back on leave) animates.
  const previousOffset = parseFloat(
    els.workspaceStrip.querySelector(".workspace-track")?.style.transform.match(/-?[\d.]+/)?.[0] ?? "",
  );
  const visibleStart = start;
  const visibleEnd = Math.min(total - 1, start + 4);

  els.workspaceStrip.innerHTML = `
    <div class="workspace-track" style="transform: translateX(${offset}px)">
      ${state.workspaces
        .map((workspace, index) => {
          const active = workspace.id === state.activeWorkspaceId;
          const fadeLeft = !active && index === visibleStart && visibleStart > 0;
          const fadeRight = !active && index === visibleEnd && visibleEnd < total - 1;
          return `<button class="workspace-slot ${active ? "is-active" : ""} ${workspace.dynamic ? "is-dynamic" : ""}${fadeLeft ? " is-edge-faded-left" : ""}${fadeRight ? " is-edge-faded-right" : ""}" type="button" data-workspace-id="${workspace.id}" aria-label="${escapeHtml(workspaceName(workspace.name))}" title="${escapeHtml(workspaceName(workspace.name))}" aria-pressed="${active}">
            <span>${index + 1}</span>${workspace.dynamic ? '<i class="dynamic-dot" aria-hidden="true"></i>' : ""}
          </button>`;
        })
        .join("")}
    </div>`;
  const track = els.workspaceStrip.querySelector(".workspace-track");
  if (track && Number.isFinite(previousOffset) && previousOffset !== offset && !prefersReducedMotion()) {
    track.style.transition = "none";
    track.style.transform = `translateX(${previousOffset}px)`;
    void track.offsetWidth;
    track.style.transition = "";
    track.style.transform = `translateX(${offset}px)`;
  }
}

function stopWorkspaceEdgeScroll() {
  if (ui.workspaceEdgeTimer) {
    window.clearInterval(ui.workspaceEdgeTimer);
    ui.workspaceEdgeTimer = null;
  }
  ui.workspaceEdgeDirection = 0;
}

function scrollWorkspaceStrip(direction) {
  const total = state.workspaces.length;
  const maxStart = Math.max(0, total - 5);
  const next = Math.max(0, Math.min(maxStart, (ui.workspaceScrollStart || 0) + direction));
  if (next === (ui.workspaceScrollStart || 0)) return false;
  ui.workspaceScrollStart = next;
  renderWorkspaceStrip();
  return true;
}

// Edge-scrolling only browses the strip: once the pointer leaves it, the
// strip slides back to the window that keeps the active workspace centred.
function restoreWorkspaceStripPosition() {
  if (state.workspaces.length <= 5) return;
  if ((ui.workspaceScrollStart || 0) === centredWorkspaceStart()) return;
  // Forget the browsed position so the render re-centres on the active one.
  ui.workspaceScrollActive = null;
  renderWorkspaceStrip();
}

function centredWorkspaceStart() {
  const total = state.workspaces.length;
  const activeIndex = Math.max(0, state.workspaces.findIndex((workspace) => workspace.id === state.activeWorkspaceId));
  return Math.min(Math.max(activeIndex - 2, 0), Math.max(0, total - 5));
}

function startWorkspaceEdgeScroll(direction) {
  if (totalWorkspacesForEdge() <= 5) return;
  if (ui.workspaceEdgeDirection === direction && ui.workspaceEdgeTimer) return;
  stopWorkspaceEdgeScroll();
  ui.workspaceEdgeDirection = direction;
  if (!scrollWorkspaceStrip(direction)) {
    stopWorkspaceEdgeScroll();
    return;
  }
  ui.workspaceEdgeTimer = window.setInterval(() => {
    if (!scrollWorkspaceStrip(direction)) stopWorkspaceEdgeScroll();
  }, 220);
}

function totalWorkspacesForEdge() {
  return state.workspaces.length;
}

function renderFocusedApp() {
  const focused = State.getFocusedWindow(state);
  if (state.showDesktop) {
    els.focusedApp.innerHTML = focusedAppLabel(`<span class="focused-app-icon desktop-icon">${svgIcon("desktop")}</span>`, t("Show Desktop"));
    return;
  }
  if (focused && focused.open && focused.workspaceId === state.activeWorkspaceId) {
    const app = APPS[focused.appId];
    const maximized = state.maximizedWindowId === focused.id;
    const title = focused.content === "browser"
      ? `${appName(focused.appId)} — ${t(browserActivePage(focused.id).title)}`
      : windowTitle(focused.title);
    // The name always opens the app's menu; the other menu styles add to it.
    const limLabels = app?.supportsMenu && app?.lim?.length ? app.lim : ["Window"];
    const showsMenus = state.appMenuMode === "statusbar" || (maximized && state.appMenuMode === "lim");
    const controls = maximized
      ? `<div class="window-controls statusbar-window-controls">
          <button class="win-control win-close" type="button" data-status-win-action="close" aria-label="${escapeHtml(t("Close window"))}">${svgIcon("x")}</button>
          <button class="win-control win-minimize" type="button" data-status-win-action="minimize" aria-label="${escapeHtml(t("Minimize window"))}">${svgIcon("minus")}</button>
          <button class="win-control win-maximize" type="button" data-status-win-action="maximize" aria-label="${escapeHtml(t("Restore window"))}">${svgIcon("restore")}</button>
        </div>`
      : "";
    els.focusedApp.innerHTML = `
        ${controls}
        <button class="focused-app-button" type="button" data-status-app-menu="${focused.id}" title="${escapeHtml(title)}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(focused.appId) }))}">
          ${focusedAppLabel(appIcon(focused.appId, "focused-app-icon"), title, appName(focused.appId))}
          ${maximized && state.appMenuMode === "dropdown" ? `<span class="window-menu-arrow">${svgIcon("chevronDown")}</span>` : ""}
        </button>
        ${showsMenus
          ? `<div class="focused-lim-menus" role="menubar" aria-label="${escapeHtml(t("Local integrated menu"))}">${limLabels
              .map((label) => `<button class="lim-menu-button" type="button" role="menuitem" data-status-app-menu="${focused.id}" data-lim-label="${escapeHtml(label)}">${escapeHtml(t(label))}</button>`)
              .join("")}</div>`
          : ""}`;
    return;
  }
  els.focusedApp.innerHTML = focusedAppLabel(`<span class="focused-app-icon desktop-icon">${svgIcon("grid")}</span>`, t("Desktop"));
}

// Icon and title, only the name, or only the icon (Settings › Status bar).
// The first part is where the window controls of a maximized window appear.
const APP_NAME_DISPLAYS = ["full", "name", "icon"];
function focusedAppLabel(icon, title, name = title) {
  if (ui.appNameDisplay === "icon") return `<span class="focused-app-zone">${icon}</span>`;
  if (ui.appNameDisplay === "name") return `<span class="focused-app-zone"><span class="focused-app-title">${escapeHtml(name)}</span></span>`;
  return `<span class="focused-app-zone">${icon}</span><span class="focused-app-title">${escapeHtml(title)}</span>`;
}

// ---------- Places in the status bar ----------
const STATUS_PART_META = {
  workspaces: { label: "Workspaces", icon: "grid" },
  app: { label: "App name", icon: "window" },
  clock: { label: "Clock", icon: "timer" },
  tray: { label: "Task tray", icon: "slidersVertical" },
};

const statusPart = (part) => els.statusbar.querySelector(`[data-status-part="${part}"]`);

// Puts the parts where the layout has them; they glide there.
function applyStatusLayout(layout = ui.customization.status) {
  const parts = State.STATUS_PARTS.map((part) => statusPart(part));
  const before = parts.map((element) => element.getBoundingClientRect());
  let moved = false;
  for (const zone of State.STATUS_ZONES) {
    const area = els.statusbar.querySelector(`[data-status-zone="${zone}"]`);
    const wanted = layout[zone].map(statusPart);
    if (wanted.length === area.children.length && wanted.every((element, index) => element === area.children[index])) continue;
    area.append(...wanted);
    moved = true;
  }
  if (!moved || prefersReducedMotion()) return;
  parts.forEach((element, index) => {
    const by = before[index].left - element.getBoundingClientRect().left;
    if (before[index].width && Math.abs(by) > 1) element.animate([{ translate: `${by}px 0` }, { translate: "0 0" }], { duration: 420, easing: EASE_OUT });
  });
}

function setStatusLayout(status) {
  ui.customization = { ...ui.customization, status };
  persistCustomization();
  applyStatusLayout();
  for (const button of document.querySelectorAll("[data-status-place]")) {
    const [part, zone] = button.dataset.statusPlace.split(":");
    markActive(button, status[zone].includes(part));
  }
}

function markActive(button, active) {
  button.classList.toggle("is-active", active);
  button.setAttribute("aria-pressed", String(active));
}

function setAppNameDisplay(display) {
  ui.appNameDisplay = APP_NAME_DISPLAYS.includes(display) ? display : "full";
  renderFocusedApp();
  for (const button of document.querySelectorAll("[data-app-name-display]")) markActive(button, button.dataset.appNameDisplay === ui.appNameDisplay);
}

// While the controls are edited, the parts of the bar can be dragged too.
function startStatusPartDrag(event) {
  if (!ui.customizing || event.button !== 0 || event.target.closest("[data-edit-control]")) return;
  const element = event.target.closest("[data-status-part]");
  if (!element) return;
  event.preventDefault();
  const part = element.dataset.statusPart;
  let ghost = null;
  let layout = ui.customization.status;
  const end = (status) => {
    ghost.remove();
    element.classList.remove("is-dragged-part");
    ui.suppressClickUntil = Date.now() + 260;
    setStatusLayout(status);
  };
  trackPointer(event, {
    threshold: 5,
    onStart: () => {
      ghost = document.createElement("div");
      ghost.className = "control-drag-ghost";
      ghost.innerHTML = svgIcon(STATUS_PART_META[part].icon);
      els.app.append(ghost);
      element.classList.add("is-dragged-part");
    },
    onMove: ({ clientX: x, clientY: y }) => {
      ghost.style.left = `${x}px`;
      ghost.style.top = `${y}px`;
      const third = x / window.innerWidth;
      const zone = third < 0.36 ? "left" : third > 0.64 ? "right" : "center";
      const others = layout[zone].filter((other) => other !== part);
      const index = others.filter((other) => {
        // offsets do not see the parts that are still gliding
        const { offsetWidth, offsetLeft } = statusPart(other);
        return offsetLeft + offsetWidth / 2 < x;
      }).length;
      const next = State.placeStatusPart(layout, part, zone, index);
      if (JSON.stringify(next) === JSON.stringify(layout)) return;
      layout = next;
      applyStatusLayout(layout);
    },
    onEnd: () => end(layout),
    onCancel: () => end(ui.customization.status),
  });
}

function shelfWorkspaceId(side) {
  const id = ui.shelfWorkspace?.[side];
  if (id && state.workspaces.some((workspace) => workspace.id === id)) return id;
  return state.activeWorkspaceId;
}

// Shelf groups with the items they show: windows on the desktop are left out.
function shelfVisibleGroups(workspaceId, side) {
  return State.getShelfGroups(state, workspaceId, side)
    .map((group) => {
      const items = group.items.filter(
        (item) => !(item.type === "window" && state.windows[item.id]?.open),
      );
      return items.length ? { ...group, items } : null;
    })
    .filter(Boolean);
}

function shelfGroupTops(container) {
  return new Map([...container.querySelectorAll(":scope > .shelf-group")].map((element) => [element.dataset.groupId, element.offsetTop]));
}

// Groups that got another place glide there instead of jumping.
function slideShelfGroups(container, previousTops) {
  if (prefersReducedMotion()) return;
  for (const element of container.querySelectorAll(":scope > .shelf-group")) {
    const from = previousTops.get(element.dataset.groupId);
    const shift = from === undefined ? 0 : from - element.offsetTop;
    if (Math.abs(shift) < 1) continue;
    element.animate([{ top: `${shift}px` }, { top: "0px" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
}

function renderShelves() {
  const leftWorkspaceId = shelfWorkspaceId("left");
  const rightWorkspaceId = shelfWorkspaceId("right");
  if (
    ui.shelfClipboard &&
    (ui.shelfClipboard.workspaceId !== shelfWorkspaceId(ui.shelfClipboard.side) ||
      !state.groups[ui.shelfClipboard.groupId] ||
      !Object.values(state.groups[ui.shelfClipboard.groupId].items).some(
        (item) => item.type === "clipboard" && item.id === ui.shelfClipboard.focusId,
      ))
  ) {
    ui.shelfClipboard = null;
  }
  const validSelection = new Set();
  for (const workspaceId of new Set([leftWorkspaceId, rightWorkspaceId])) {
    for (const group of Object.values(state.groups)) {
      if (group.workspaceId !== workspaceId) continue;
      for (const item of group.items) {
        validSelection.add(`${group.id}:${item.id}`);
      }
    }
  }
  for (const key of [...ui.selection]) {
    if (!validSelection.has(key)) ui.selection.delete(key);
  }

  const currentKeys = new Set();
  for (const [side, workspaceId] of [
    ["left", leftWorkspaceId],
    ["right", rightWorkspaceId],
  ]) {
    for (const group of State.getShelfGroups(state, workspaceId, side)) {
      for (const item of group.items) {
        if (item.type === "window" && state.windows[item.id]?.open) continue;
        currentKeys.add(`${group.id}:${item.id}`);
      }
    }
  }
  const suppressEnter = ui.shelfSuppressEnter || !ui.shelfKnownKeys;
  ui.shelfEnteringKeys = suppressEnter
    ? new Set()
    : new Set([...currentKeys].filter((key) => !ui.shelfKnownKeys.has(key)));
  ui.shelfKnownKeys = currentKeys;
  ui.shelfSuppressEnter = false;

  const scrolls = [
    { side: "left", workspaceId: leftWorkspaceId, scroll: els.shelfLeftScroll, container: els.shelfLeftGroups },
    { side: "right", workspaceId: rightWorkspaceId, scroll: els.shelfRightScroll, container: els.shelfRightGroups },
  ];

  for (const { side, workspaceId, scroll, container } of scrolls) {
    const sideChanged = ui.shelfScrollWorkspaces[side] !== workspaceId;
    const previousTop = sideChanged ? 0 : scroll.scrollTop;
    const selected = state.selectedGroupId;
    const previousTops = sideChanged || suppressEnter ? new Map() : shelfGroupTops(container);
    if (
      ui.shelfClipboard &&
      ui.shelfClipboard.workspaceId === workspaceId &&
      ui.shelfClipboard.side === side
    ) {
      const group = state.groups[ui.shelfClipboard.groupId];
      container.innerHTML = group
        ? renderShelfClipboardView(group, ui.shelfClipboard.focusId)
        : "";
    } else {
      const groups = shelfVisibleGroups(workspaceId, side);
      container.innerHTML = groups.length
        ? groups.map((group) => renderShelfGroup(group, side, selected)).join("")
        : "";
    }
    evenShelfGroupSpacing(scroll);
    scroll.scrollTop = previousTop;
    updateShelfFade(scroll);
    slideShelfGroups(container, previousTops);
    ui.shelfScrollWorkspaces[side] = workspaceId;
  }

  els.shelfLayer.classList.toggle("has-shelf-clipboard", Boolean(ui.shelfClipboard));
}

// Image clipboards show their picture. Saved state from before the image
// field existed falls back to the demo definition of the same clipboard.
function clipboardImageUrl(clip) {
  if (clip?.kind !== "image") return null;
  const url = clip.image || CLIPBOARD_DEFS[clip.id]?.image || null;
  return typeof url === "string" && /^(\.\/assets\/|data:image\/|blob:)/.test(url) ? url : null;
}

function renderShelfClipboardView(group, focusClipboardId) {
  const clipboards = group.items
    .filter((item) => item.type === "clipboard")
    .map((item) => state.clipboards[item.id])
    .filter(Boolean);
  return `<div class="shelf-clipboard-view" data-clipboard-group="${group.id}">
    <button class="shelf-clipboard-back" type="button" data-close-shelf-clipboard aria-label="${escapeHtml(t("Back to shelf"))}" title="${escapeHtml(t("Back to shelf"))}">${svgIcon("chevronRight", "flip-x")}</button>
    <div class="shelf-clipboard-items">
      ${clipboards
        .map((clip) => {
          const text = clipText(clip);
          const image = clipboardImageUrl(clip);
          return `<button class="shelf-clipboard-item ${clip.id === focusClipboardId ? "is-focused" : ""}${image ? " has-image" : ""}" type="button" data-shelf-clipboard-item="${clip.id}" style="--clip-color:${clip.color}">
            ${image ? `<img class="shelf-clipboard-thumb" src="${escapeHtml(image)}" alt="" draggable="false" />` : `<span class="clip-kind-icon">${svgIcon(clipboardKindIcon(clip.kind))}</span>`}
            <span class="shelf-clipboard-item-body"><strong>${escapeHtml(text.title)}</strong><small>${escapeHtml(text.preview)}</small></span>
          </button>`;
        })
        .join("")}
    </div>
  </div>`;
}

function openShelfClipboard(groupId, focusClipboardId = null) {
  const group = state.groups[groupId];
  if (!group) return;
  const firstClip = group.items.find((item) => item.type === "clipboard");
  if (!firstClip) return;
  const side = group.side;
  ui.shelfClipboard = {
    workspaceId: state.activeWorkspaceId,
    side,
    groupId,
    focusId: focusClipboardId || firstClip.id,
  };
  if (focusClipboardId) ui.clipboardFocusId = focusClipboardId;
  if (ui.selection.size) ui.selection.clear();
  closePopover();
  closeContextMenu();
  renderShelves();
  triggerShelfFlip([side]);
}

function closeShelfClipboard() {
  if (!ui.shelfClipboard) return;
  const side = ui.shelfClipboard.side;
  ui.shelfClipboard = null;
  renderShelves();
  triggerShelfFlip([side]);
}

// Display order of a group's cards. In a mixed group the windows come first,
// so the front card always sits on the screen edge: the mixed-group layout
// offsets clipboards inward to show the window behind them, so a clipboard
// in front (e.g. after a window was dropped into a clipboard group) would
// leave nothing aligned with the edge.
function shelfDisplayItems(group) {
  const windows = group.items.filter((item) => item.type === "window");
  if (!windows.length || windows.length === group.items.length) return group.items;
  return [...windows, ...group.items.filter((item) => item.type !== "window")];
}

function renderShelfGroup(group, side, selectedGroupId) {
  const selected = group.id === selectedGroupId;
  const widgetIds = new Set(State.getWidgetWindowIds(state, group));

  const regularWindows = group.items
    .filter((item) => item.type === "window" && !widgetIds.has(item.id))
    .map((item) => ({
      id: item.id,
      dims: thumbnailDimensionsForWindow(state.windows[item.id]),
    }));
  const hasSimilarSizedWindows = regularWindows.some((first, index) =>
    regularWindows.slice(index + 1).some((second) => {
      const firstArea = first.dims.width * first.dims.height;
      const secondArea = second.dims.width * second.dims.height;
      const ratio = firstArea / Math.max(1, secondArea);
      return ratio >= 0.72 && ratio <= 1.38;
    }),
  );

  let windowIndex = 0;
  let clipboardIndex = 0;
  let stackIndex = 0;
  // Only the front few cards are drawn: deeper cards would fan past the
  // shelf edge or into the group above. The rest stay in the group (footer
  // counts, clipboard list, whole-group selection) without a thumbnail.
  const cards = shelfDisplayItems(group)
    .slice(0, SHELF_STACK_MAX_CARDS)
    .map((item) => {
      if (item.type === "window") {
        const orderIndex = windowIndex++;
        const extraShift =
          hasSimilarSizedWindows && !widgetIds.has(item.id)
            ? Math.min(orderIndex, SHELF_STACK_MAX_CARDS - 2) * 10
            : 0;
        return renderShelfCard(item, stackIndex++, group, {
          widget: widgetIds.has(item.id),
          extraShift,
        });
      }
      clipboardIndex += 1;
      return renderShelfCard(item, stackIndex++, group);
    })
    .join("");

  const apps = [];
  let clipboardCount = 0;
  for (const item of group.items) {
    if (item.type === "window") {
      const win = state.windows[item.id];
      if (win && !widgetIds.has(win.id) && !apps.includes(win.appId)) {
        apps.push(win.appId);
      }
    } else if (item.type === "clipboard") {
      clipboardCount += 1;
    }
  }

  // Many-window groups show the first few app icons and a "+N" count so
  // the footer never runs past the shelf edge.
  const shownApps = apps.length > GROUP_FOOTER_MAX_APPS ? apps.slice(0, GROUP_FOOTER_MAX_APPS - 1) : apps;
  const hiddenApps = apps.length - shownApps.length;
  const icons = [
    ...shownApps.map(
      (appId) =>
        `<span class="group-app-icon" data-app-icon="${appId}" title="${escapeHtml(appName(appId))}">${appIcon(appId)}</span>`,
    ),
    hiddenApps
      ? `<span class="group-app-more" title="${escapeHtml(apps.slice(shownApps.length).map(appName).join(", "))}">+${hiddenApps}</span>`
      : "",
    clipboardCount
      ? `<button class="group-clipboard-icon" type="button" data-group-clipboard-open="${group.id}" title="${escapeHtml(clipboardCount > 1 ? t("{count} clipboards · open clipboard shelf", { count: clipboardCount }) : t("1 clipboard"))}">${svgIcon("clipboard")}${clipboardCount > 1 ? `<b>${clipboardCount}</b>` : ""}</button>`
      : "",
  ].join("");

  const hasWindow = group.items.some((item) => item.type === "window");
  const hasClipboard = group.items.some((item) => item.type === "clipboard");
  const front = shelfFrontCardSize(group, widgetIds, hasWindow);

  return `<section class="shelf-group ${selected ? "is-selected" : ""}" data-group-id="${group.id}" data-workspace-id="${group.workspaceId}" data-side="${side}" style="--front-w:${front.width}px;--front-h:${front.height}px" aria-label="${escapeHtml(t("Shelf group"))}">
    <div class="group-stack ${hasWindow ? "has-window" : ""} ${hasClipboard ? "has-clipboard" : ""} ${widgetIds.size ? "has-widget" : ""}" style="--item-count:${group.items.length}">
      ${cards}
    </div>
    <div class="group-footer">
      <div class="group-icons">${icons || `<span class="group-empty-dot"></span>`}</div>
    </div>
  </section>`;
}

// Size of the front (stack index 0) card, used to place the group drag pill
// just above the centre of the front thumbnail.
function shelfFrontCardSize(group, widgetIds, hasWindow) {
  const front = shelfDisplayItems(group)[0];
  if (!front) return { width: 164, height: 100 };
  if (front.type === "clipboard") {
    return hasWindow ? { width: 120, height: 68 } : { width: 164, height: 100 };
  }
  if (widgetIds.has(front.id)) return { width: 148, height: 92 };
  const win = state.windows[front.id];
  return win ? thumbnailDimensionsForWindow(win) : { width: 164, height: 100 };
}

const THUMBNAIL_MAX_WIDTH = 164;
const THUMBNAIL_MAX_HEIGHT = 112;

function fitThumbnailDimensions(
  width,
  height,
  maxWidth = THUMBNAIL_MAX_WIDTH,
  maxHeight = THUMBNAIL_MAX_HEIGHT,
) {
  const safeWidth = Number(width) > 0 ? Number(width) : 520;
  const safeHeight = Number(height) > 0 ? Number(height) : 380;
  const scale = Math.min(
    maxWidth / safeWidth,
    maxHeight / safeHeight,
  );
  return {
    width: Math.max(44, Math.round(safeWidth * scale)),
    height: Math.max(44, Math.round(safeHeight * scale)),
  };
}

function thumbnailDimensionsForWindow(win) {
  const size = ui.windowDisplaySizes.get(win.id) || {
    width: win.width,
    height: win.height,
  };
  return fitThumbnailDimensions(size.width, size.height);
}

function renderShelfCard(item, index, group, options = {}) {
  const selectedClass = ui.selection.has(`${group.id}:${item.id}`) ? " is-multi-selected" : "";
  const enteringClass = ui.shelfEnteringKeys.has(`${group.id}:${item.id}`) ? " is-shelf-entering" : "";
  if (item.type === "window") {
    const win = state.windows[item.id];
    if (!win) return "";
    const app = APPS[win.appId] || { color: "#9aa4b2", glyph: "window" };
    const title = windowTitle(win.title);
    if (options.widget) {
      return `<article class="shelf-card shelf-card-window shelf-card-widget ${win.open ? "is-open" : ""}${selectedClass}${enteringClass}" style="--stack-index:${index};--accent:${app.color};--widget-accent:${app.color}" data-item-kind="window" data-item-id="${win.id}" data-group-id="${group.id}" data-widget-app="${win.appId}" tabindex="0" role="button" aria-label="${escapeHtml(t("Open {name}", { name: title }))}">
        <div class="widget-face">${renderWidgetBody(win)}</div>
      </article>`;
    }
    const thumbnail = thumbnailDimensionsForWindow(win);
    const extraShift = options.extraShift || 0;
    return `<article class="shelf-card shelf-card-window ${win.open ? "is-open" : ""}${selectedClass}${enteringClass}" style="--stack-index:${index};--accent:${app.color};--thumb-w:${thumbnail.width}px;--thumb-h:${thumbnail.height}px;--extra-x:${extraShift}px;--extra-y:${Math.round(extraShift * 0.6)}px" data-item-kind="window" data-item-id="${win.id}" data-group-id="${group.id}" tabindex="0" role="button" aria-label="${escapeHtml(t("Open {name}", { name: title }))}">
      ${renderShelfThumb(win, app)}
    </article>`;
  }

  const clip = state.clipboards[item.id];
  if (!clip) return "";
  const text = clipText(clip);
  const image = clipboardImageUrl(clip);
  return `<article class="shelf-card shelf-card-clip${image ? " has-image" : ""}${selectedClass}${enteringClass}" style="--stack-index:${index};--clip-index:${index};--clip-color:${clip.color}" data-item-kind="clipboard" data-item-id="${clip.id}" data-group-id="${group.id}" tabindex="0" role="button" aria-label="${escapeHtml(t("Open clipboard {name}", { name: text.title }))}">
    ${image ? `<img class="clip-card-image" src="${escapeHtml(image)}" alt="" draggable="false" />` : ""}
    <div class="clip-card">
      <div class="clip-card-top">
        <span class="clip-kind-icon">${svgIcon(clipboardKindIcon(clip.kind))}</span>
        <span class="clip-source">${escapeHtml(text.source)}</span>
      </div>
      <strong class="clip-title">${escapeHtml(text.title)}</strong>
      <span class="clip-preview">${escapeHtml(text.preview)}</span>
    </div>
  </article>`;
}

function renderWidgetBody(win) {
  if (win.content === "files") {
    return `<div class="widget widget-files">
      <span class="widget-kicker">${escapeHtml(t("RECENTS"))}</span>
      <strong>${escapeHtml(t("Projects"))}</strong>
      <div class="widget-file-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    </div>`;
  }
  if (win.content === "music") {
    const track = TRACKS[ui.player.index];
    return `<div class="widget widget-music">
      <span class="widget-kicker">${escapeHtml(t("NOW PLAYING"))}</span>
      <div class="widget-music-row">
        <button class="widget-disc" type="button" data-track-thumb style="--cover:${coverUrl(track.cover)}" data-player-action="toggle" aria-label="${escapeHtml(t("Play or pause"))}"><span data-player-play-icon>${svgIcon(ui.player.playing ? "pause" : "play")}</span></button>
        <span><strong data-player-title>${escapeHtml(t(track.title))}</strong><small data-player-subtitle>${escapeHtml(t(track.subtitle))}</small></span>
      </div>
      <div class="widget-player-row">${renderPlayerControls("mini widget-player-controls")}${renderPlayerSeek("mini widget-player-seek")}</div>
    </div>`;
  }
  if (win.content === "calendar") {
    const today = todayDay();
    const date = new Date(today.year, today.month, today.day);
    const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
    const event = CALENDAR_EVENTS[dayKey(today)];
    const month = date.toLocaleDateString(locale, { month: "long" });
    const weekday = date.toLocaleDateString(locale, { weekday: "short" });
    return `<div class="widget widget-calendar">
      <span class="widget-kicker">${escapeHtml(getLanguage() === "ja" ? month : month.toUpperCase())}</span>
      <strong class="widget-date">${today.day}</strong>
      <span class="widget-sub">${escapeHtml(`${weekday} · ${event ? t(event.title) : t("No events")}`)}</span>
    </div>`;
  }
  if (win.content === "photos") {
    return `<div class="widget widget-photos">
      <span class="widget-kicker">${escapeHtml(t("MOODBOARD"))}</span>
      <div class="widget-photo-grid"><i style="--p1:#ff8a6b;--p2:#ff4d8d"></i><i style="--p1:#5eead4;--p2:#3b82f6"></i><i style="--p1:#fde68a;--p2:#fb7185"></i></div>
    </div>`;
  }
  if (win.content === "timer") {
    const progress = Math.min(100, Math.max(0, (ui.timer.seconds / 12) * 100));
    return `<div class="widget widget-timer ${ui.timer.running ? "is-running" : ""}">
      <span class="widget-kicker">${escapeHtml(t("TIMER"))}</span>
      <div class="widget-timer-row">
        <div class="widget-timer-ring" style="--timer-progress:${(progress * 3.6).toFixed(1)}deg" aria-hidden="true">
          <span class="widget-timer-ring-inner">${svgIcon("timer")}</span>
        </div>
        <div class="widget-timer-info">
          <strong data-timer-display>${ui.timer.seconds}s</strong>
          <small data-timer-state-label>${escapeHtml(ui.timer.running ? t("Running") : t("Stopped"))}</small>
        </div>
        <button class="widget-timer-toggle ${ui.timer.running ? "is-running" : ""}" type="button" data-timer-action="toggle" aria-label="${escapeHtml(ui.timer.running ? t("Stop timer") : t("Start timer"))}">
          <span data-timer-toggle-icon>${svgIcon(ui.timer.running ? "pause" : "play")}</span>
        </button>
      </div>
    </div>`;
  }
  return `<div class="widget widget-notes">
    <span class="widget-kicker">${escapeHtml(t("TODAY"))}</span>
    <strong>${escapeHtml(t("Concept sketch"))}</strong>
    <p>${escapeHtml(t("Make the desktop feel like a room with a shelf, not a flat grid of icons."))}</p>
  </div>`;
}

function renderShelfThumb(win, app) {
  if (win.content === "music") {
    return `<div class="shelf-thumb" style="--thumb-accent:${app.color}">
      <div class="shelf-thumb-body">${renderThumbBody(win.content)}</div>
    </div>`;
  }
  const display = ui.windowDisplaySizes.get(win.id) || {
    width: win.width || 520,
    height: win.height || 380,
  };
  const thumbnail = fitThumbnailDimensions(display.width, display.height);
  const scaleX = thumbnail.width / Math.max(1, display.width);
  const scaleY = thumbnail.height / Math.max(1, display.height);
  return `<div class="shelf-live-thumb">
    <div class="shelf-live-content" style="width:${Math.max(1, Math.round(display.width))}px;height:${Math.max(1, Math.round(display.height))}px;transform:scale(${scaleX}, ${scaleY});">
      ${renderWindowContent(win)}
    </div>
  </div>`;
}

function renderThumbBody(content) {
  const bodies = {
    files: `<div class="mini-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
    browser: `<div class="mini-browser"><span></span><strong></strong><em></em><em></em></div>`,
    code: `<div class="mini-code"><i></i><i></i><i></i><i></i></div>`,
    notes: `<div class="mini-notes"><i></i><i></i><i></i></div>`,
    music: `<div class="mini-music-player"><div class="mini-music"><b></b><span></span></div>${renderPlayerControls("mini")}${renderPlayerSeek("mini")}</div>`,
    terminal: `<div class="mini-terminal"><i></i><i></i><i></i></div>`,
    mail: `<div class="mini-mail"><i></i><i></i><i></i></div>`,
    calendar: `<div class="mini-calendar"><i></i><i></i><i></i><i></i></div>`,
    photos: `<div class="mini-photos"><i></i><i></i><i></i></div>`,
    settings: `<div class="mini-settings"><i></i><i></i><i></i></div>`,
  };
  return bodies[content] || `<div class="mini-notes"><i></i><i></i></div>`;
}

// Gap between shelf groups. When the groups do not all fit, the gap is
// tuned so the last visible group is cut off part-way (about 40% shows),
// which makes it obvious that the shelf scrolls.
const SHELF_GROUP_GAP = 16;
const GROUP_FOOTER_MAX_APPS = 5;
const SHELF_STACK_MAX_CARDS = 4;
const SHELF_GROUP_GAP_MAX = 28;
const SHELF_PEEK_FRACTION = 0.4;

function fitShelfGroupGap(scroll) {
  const list = scroll.querySelector(".shelf-groups");
  const groups = list ? [...list.querySelectorAll(":scope > .shelf-group")] : [];
  if (!list || groups.length < 2) {
    if (list) list.style.removeProperty("gap");
    return;
  }
  const heights = groups.map((group) => group.offsetHeight + (parseFloat(group.style.marginTop) || 0));
  const lead = groups[0].getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
  const available = scroll.clientHeight - lead;
  let gap = SHELF_GROUP_GAP;
  // Find the first group that crosses the bottom edge at the minimum gap and
  // widen the gaps above it until only SHELF_PEEK_FRACTION of it shows.
  let above = 0;
  for (let index = 0; index < heights.length; index += 1) {
    const bottom = above + heights[index] + index * SHELF_GROUP_GAP;
    if (bottom > available) {
      if (index > 0) {
        const wanted = (available - above - SHELF_PEEK_FRACTION * heights[index]) / index;
        gap = clamp(wanted, SHELF_GROUP_GAP, SHELF_GROUP_GAP_MAX);
      }
      break;
    }
    above += heights[index];
  }
  const value = `${Math.round(gap)}px`;
  if (list.style.gap !== value) list.style.gap = value;
}

// A group's box is not the size of what it draws: tilted, fanned cards and
// clipboard cards rise above it, while a single card can leave empty space
// at its top. Spacing by the boxes alone made some neighbours touch and
// others sit far apart, so each group gets a top margin that makes the
// visible gap from the cards above match the shelf's gap. Measured at rest
// (never while a group is hovered and fanned out). Shelves always arrange
// themselves like this, centred and evenly spaced; only the order is stored.
function evenShelfGroupSpacing(scroll) {
  const list = scroll.querySelector(".shelf-groups");
  if (!list || scroll.closest(".shelf")?.classList.contains("is-clipboard-view")) return;
  const groups = [...list.querySelectorAll(":scope > .shelf-group")];
  groups.forEach((group) => group.style.removeProperty("margin-top"));
  if (groups.length < 2 || list.querySelector(":scope > .shelf-group:hover")) return;
  const extents = groups.map(shelfGroupMetrics);
  for (let index = 1; index < groups.length; index += 1) {
    const extra = Math.round(extents[index].above + extents[index - 1].below);
    if (extra) groups[index].style.marginTop = `${extra}px`;
  }
}

function shelfScrollFor(side) {
  return side === "left" ? els.shelfLeftScroll : els.shelfRightScroll;
}

// Visible extent of a group around its box, measured at rest. above: how far
// the drawing reaches over the box top (negative when it starts lower);
// below: how far it hangs past the box bottom. anchor: the centre of its
// front card from the box top.
function shelfGroupMetrics(group) {
  // Measure at rest: jump running animations (card enter) to their end
  // state for the measurement, then put them back.
  const running = (group.getAnimations?.({ subtree: true }) || []).filter((animation) => animation.playState === "running");
  const saved = running.map((animation) => animation.currentTime);
  running.forEach((animation) => {
    const end = animation.effect?.getComputedTiming?.().endTime;
    if (Number.isFinite(end)) animation.currentTime = end - 0.001;
  });
  try {
    return measureShelfGroup(group);
  } finally {
    running.forEach((animation, index) => {
      animation.currentTime = saved[index];
    });
  }
}

function measureShelfGroup(group) {
  const box = group.getBoundingClientRect();
  let top = Infinity;
  let bottom = -Infinity;
  for (const part of group.querySelectorAll(".shelf-card, .group-footer")) {
    const rect = part.getBoundingClientRect();
    if (!rect.height) continue;
    top = Math.min(top, rect.top);
    bottom = Math.max(bottom, rect.bottom);
  }
  const front = group.querySelector('.shelf-card[style*="--stack-index:0;"]') || group.querySelector(".shelf-card");
  const frontRect = front?.getBoundingClientRect();
  const anchor = frontRect?.height ? frontRect.top + frontRect.height / 2 - box.top : group.offsetHeight / 2;
  if (!Number.isFinite(top)) return { above: 0, below: 0, anchor };
  return { above: box.top - top, below: bottom - box.bottom, anchor };
}

// The group a card or group dropped at this height goes in front of; null
// for the end of the shelf.
function shelfDropBefore(side, clientY, excludeId = null) {
  if (!Number.isFinite(clientY)) return null;
  const groups = [...(shelfScrollFor(side)?.querySelectorAll(".shelf-groups > .shelf-group") || [])];
  const next = groups.find((element) => {
    if (element.dataset.groupId === excludeId) return false;
    const rect = element.getBoundingClientRect();
    return clientY < rect.top + rect.height / 2;
  });
  return next?.dataset.groupId || null;
}

function shelfDropIndex(target, excludeId = null) {
  const before = shelfDropBefore(target.side, target.dropY, excludeId);
  return State.shelfIndexBefore(state, state.activeWorkspaceId, target.side, before, excludeId);
}

// A window without a place on a shelf minimizes onto the one on its side of
// the screen, between the groups above and below its centre.
function minimizePlacement(windowId) {
  const element = windowEls.get(windowId);
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const side = centerX < window.innerWidth / 2 ? "left" : "right";
  return { side, before: shelfDropBefore(side, rect.top + rect.height / 2) };
}

// About where a group arrives that goes in front of `before` on the shelf.
function shelfLandingY(side, before) {
  const groups = [...(shelfScrollFor(side)?.querySelectorAll(".shelf-groups > .shelf-group") || [])];
  const next = groups.find((element) => element.dataset.groupId === before);
  if (next) return next.getBoundingClientRect().top;
  const last = groups.at(-1);
  if (last) return Math.min(last.getBoundingClientRect().bottom, window.innerHeight - 80);
  return window.innerHeight / 2;
}

function updateShelfFade(scroll) {
  if (!scroll) return;
  if (!scroll.closest(".shelf")?.classList.contains("is-clipboard-view")) fitShelfGroupGap(scroll);
  const max = scroll.scrollHeight - scroll.clientHeight;
  scroll.classList.toggle("is-scrollable", max > 4);
  scroll.classList.toggle("has-top-fade", max > 4 && scroll.scrollTop > 4);
  scroll.classList.toggle("has-bottom-fade", max > 4 && scroll.scrollTop < max - 4);
}

const TILE_EDGE_PADDING = 4;
const TILE_LAUNCHER_CLEARANCE = 6;
const PILL_GRIP_HALF_HEIGHT = 3;
// The grip sits this far below the centre of the pill hit area (CSS
// --pill-grip-drop), closer to the screen edge.
const PILL_GRIP_DROP = 8;
const TILE_MIN_WIDTH = 220;
const TILE_MIN_HEIGHT = 180;
const TILE_STACK_MIN_HEIGHT = 120;
const TILE_STACK_ZONE_INSET = 0.22;
// Shelf thumbnails' resting extent plus SHELF_EDGE_INSET (the shelves sit
// that far in from the screen edges; keep in step with --shelf-edge-inset).
const SHELF_EDGE_INSET = 16;
const SHELF_RESERVED_EXTENT = 246 + SHELF_EDGE_INSET;
const SHELF_KEEP_OUT = 6;

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function shelfOccupiedExtent() {
  return SHELF_RESERVED_EXTENT;
}

function tiledWorkBounds() {
  const viewportWidth = window.innerWidth || 1440;
  const viewportHeight = window.innerHeight || 900;
  const top =
    (els.statusbar?.offsetHeight || 42) + TILE_EDGE_PADDING;
  const pillHeight = els.launcherPill?.offsetHeight || 32;
  // Windows stop just above the visible pill grip (centred in the pill hit area).
  const bottom =
    viewportHeight - pillHeight / 2 + PILL_GRIP_DROP - PILL_GRIP_HALF_HEIGHT - TILE_LAUNCHER_CLEARANCE;
  const left = shelfOccupiedExtent("left") + SHELF_KEEP_OUT;
  const right = viewportWidth - shelfOccupiedExtent("right") - SHELF_KEEP_OUT;
  if (right - left < 360) {
    return {
      left: 16,
      right: viewportWidth - 16,
      top,
      bottom,
      width: Math.max(320, viewportWidth - 32),
      height: Math.max(280, bottom - top),
    };
  }
  return {
    left,
    right,
    top,
    bottom,
    width: Math.max(320, right - left),
    height: Math.max(280, bottom - top),
  };
}

function tiledGapValue() {
  const gap = Number(ui.tilingGap);
  return Number.isFinite(gap) ? clamp(gap, 0, 32) : 8;
}

function tileMaxBottom() {
  return (window.innerHeight || 900) - TILE_EDGE_PADDING;
}

function tileMaxWidth() {
  return Math.max(TILE_MIN_WIDTH, (window.innerWidth || 1440) - TILE_EDGE_PADDING * 2);
}

function autoColumnWidth(count, bounds, gap) {
  return count <= 1 ? bounds.width : Math.max(TILE_MIN_WIDTH, (bounds.width - gap) / 2);
}

function columnWidthOverride(column) {
  return column.windows
    .map((win) => Number(win?.tileWidth))
    .find((width) => Number.isFinite(width) && width > 0);
}

function computeColumnWidths(columns, bounds, gap) {
  const autoWidth = autoColumnWidth(columns.length, bounds, gap);
  return columns.map((column) => {
    const override = columnWidthOverride(column);
    if (override) return clamp(override, TILE_MIN_WIDTH, tileMaxWidth());
    return Math.min(bounds.width, autoWidth);
  });
}

// Vertical placement inside one column. A lone window keeps its own top/height
// overrides (and may grow down over the launcher pill); stacked windows split
// the column height, honouring each window's preferred height except the last,
// which takes the remainder. Entries may be windows or `null` placeholders.
function computeColumnVerticals(entries, bounds, gap) {
  const maxBottom = Math.max(bounds.bottom, tileMaxBottom());
  if (entries.length === 1) {
    const win = entries[0] || {};
    const rawTop = Number(win.tileTop);
    const top = clamp(
      Number.isFinite(rawTop) && rawTop > 0 ? rawTop : bounds.top,
      bounds.top,
      Math.max(bounds.top, maxBottom - TILE_MIN_HEIGHT),
    );
    const rawHeight = Number(win.tileHeight);
    const height = clamp(
      Number.isFinite(rawHeight) && rawHeight > 0 ? rawHeight : bounds.bottom - top,
      TILE_MIN_HEIGHT,
      Math.max(TILE_MIN_HEIGHT, maxBottom - top),
    );
    return [{ top, height }];
  }
  const count = entries.length;
  const available = bounds.height - gap * (count - 1);
  const minimum = Math.min(TILE_STACK_MIN_HEIGHT, available / count);
  const result = [];
  let y = bounds.top;
  let remaining = available;
  entries.forEach((entry, index) => {
    const after = count - index - 1;
    let height;
    if (after === 0) {
      height = remaining;
    } else {
      const preferred = Number(entry?.tileHeight);
      height = clamp(
        Number.isFinite(preferred) && preferred > 0 ? preferred : available / count,
        minimum,
        remaining - after * minimum,
      );
    }
    result.push({ top: y, height });
    y += height + gap;
    remaining -= height;
  });
  return result;
}

function buildTiledLayout(columns, widths, bounds, gap, verticals = null) {
  const positions = new Map();
  const columnRects = [];
  const tiled = [];
  let cursor = 0;
  columns.forEach((column, columnIndex) => {
    const width = widths[columnIndex];
    const columnVerticals =
      verticals?.[columnIndex] || computeColumnVerticals(column.windows, bounds, gap);
    columnRects.push({ id: column.id, x: cursor, width, center: cursor + width / 2 });
    column.windows.forEach((win, rowIndex) => {
      tiled.push(win);
      const vertical = columnVerticals[rowIndex];
      positions.set(win.id, {
        x: cursor,
        y: vertical.top,
        width,
        height: vertical.height,
        center: cursor + width / 2,
        columnIndex,
        rowIndex,
      });
    });
    cursor += width + gap;
  });
  const stripWidth = cursor - (columns.length ? gap : 0);
  const fits = stripWidth <= bounds.width + 0.5;
  const centerScroll = bounds.left + (bounds.width - stripWidth) / 2;
  const rawMinScroll = fits ? centerScroll : bounds.right - stripWidth;
  const rawMaxScroll = fits ? centerScroll : bounds.left;
  return {
    tiled,
    columns,
    columnRects,
    positions,
    widths,
    tileW: widths[0] || 0,
    tileH: bounds.height,
    gap,
    bounds,
    stripWidth,
    fits,
    minScroll: Math.min(rawMinScroll, rawMaxScroll),
    maxScroll: Math.max(rawMinScroll, rawMaxScroll),
  };
}

// Show Desktop only fades the windows out, so the layout ignores it: they
// stay in their places and fade back in there.
function computeTiledLayout(view = { ...state, showDesktop: false }) {
  const columns = State.getTiledColumns(view);
  const bounds = tiledWorkBounds();
  const gap = tiledGapValue();
  const widths = computeColumnWidths(columns, bounds, gap);
  return buildTiledLayout(columns, widths, bounds, gap);
}

// Scroll needed so a column is in view (niri "center-focused-column never"):
// columns narrower than the view become fully visible with the smallest move,
// wider columns are moved just enough to cover the view.
// How long pointer focus waits after it scrolled the strip (the spring
// settles in about this time).
const POINTER_FOCUS_SCROLL_PAUSE_MS = 450;

function scrollToRevealColumn(layout, position, scroll) {
  const left = position.x + scroll;
  const right = left + position.width;
  // A column wider than the work area is revealed against the screen edges
  // (it may extend over the shelves); others against the work area.
  const wide = position.width > layout.bounds.width + 0.5;
  const viewLeft = wide ? TILE_EDGE_PADDING : layout.bounds.left;
  const viewRight = wide ? (window.innerWidth || 1440) - TILE_EDGE_PADDING : layout.bounds.right;
  const viewWidth = viewRight - viewLeft;
  let next = scroll;
  if (position.width <= viewWidth) {
    if (left < viewLeft) next += viewLeft - left;
    else if (right > viewRight) next -= right - viewRight;
  } else if (left > viewLeft) {
    next -= left - viewLeft;
  } else if (right < viewRight) {
    next += viewRight - right;
  }
  return clamp(next, layout.minScroll, layout.maxScroll);
}

function syncTiledLayout() {
  const layout = computeTiledLayout();
  ui.tilingLayout = layout;
  const focusedId =
    state.focusedWindowId && layout.positions.has(state.focusedWindowId)
      ? state.focusedWindowId
      : layout.tiled[0]?.id || null;
  const key = `${state.activeWorkspaceId}|${focusedId || ""}|${layout.columns
    .map((column, index) => `${column.windows.map((win) => win.id).join("+")}:${Math.round(layout.widths[index] || 0)}`)
    .join(",")}|${layout.gap}|${Math.round(layout.tileH)}|${window.innerWidth}x${window.innerHeight}`;

  if (layout.tiled.length === 0) {
    ui.tilingScroll = 0;
    ui.tilingScrollTarget = 0;
  } else {
    const workspaceChanged = ui.tilingWorkspace !== state.activeWorkspaceId;
    const current = Number.isFinite(ui.tilingScrollTarget) ? ui.tilingScrollTarget : ui.tilingScroll;
    let target = clamp(Number.isFinite(current) ? current : layout.minScroll, layout.minScroll, layout.maxScroll);
    if (layout.fits) {
      target = layout.minScroll;
    } else if (ui.tilingKey !== key) {
      const pos = layout.positions.get(focusedId) || layout.positions.get(layout.tiled[0].id);
      if (workspaceChanged) target = layout.maxScroll;
      // The strip scrolls to reveal the focused window, also when focus
      // followed the pointer; pointer focus then pauses while the strip
      // slides (see the window-layer pointermove handler) so the window that
      // moves under a resting cursor does not steal focus back.
      target = scrollToRevealColumn(layout, pos, target);
      if (ui.focusFromPointer && Math.abs(target - ui.tilingScroll) > 0.5) {
        ui.pointerFocusPausedUntil = performance.now() + POINTER_FOCUS_SCROLL_PAUSE_MS;
      }
    }
    ui.tilingScroll = target;
    ui.tilingScrollTarget = target;
    ui.tilingWorkspace = state.activeWorkspaceId;
  }
  ui.focusFromPointer = false;
  ui.tilingKey = key;
  return layout;
}

function applyTilingScroll(delta) {
  const layout = ui.tilingLayout;
  if (!layout || layout.tiled.length === 0 || state.showDesktop) return;
  const current = Number.isFinite(ui.tilingScrollTarget)
    ? ui.tilingScrollTarget
    : ui.tilingScroll;
  const next = clamp(current + delta, layout.minScroll, layout.maxScroll);
  if (next === current) return;
  ui.tilingScroll = next;
  ui.tilingScrollTarget = next;
  for (const win of layout.tiled) {
    const pos = layout.positions.get(win.id);
    const element = windowEls.get(win.id);
    if (!pos || !element) continue;
    const x = pos.x + ui.tilingScroll;
    placeWindow(win.id, { x, y: pos.y, width: pos.width, height: pos.height });
    const saved = ui.windowLayouts.get(win.id);
    if (saved) ui.windowLayouts.set(win.id, { ...saved, x });
  }
}

function stopTilingEdgeScroll() {
  if (ui.tilingEdgeTimer) {
    window.clearInterval(ui.tilingEdgeTimer);
    ui.tilingEdgeTimer = null;
  }
}

function startTilingEdgeScroll(direction) {
  const layout = ui.tilingLayout;
  if (!layout || layout.maxScroll - layout.minScroll < 1) return;
  if (ui.tilingEdgeDirection === direction && ui.tilingEdgeTimer) return;
  stopTilingEdgeScroll();
  ui.tilingEdgeDirection = direction;
  const step = () => applyTilingScroll(direction * 90);
  step();
  ui.tilingEdgeTimer = window.setInterval(step, 160);
}

// Window geometry is animated by the spring engine (src/motion.js) rather
// than CSS transitions, so interrupted moves keep their velocity.
const windowMotion = createMotion({
  apply(id, values) {
    const element = windowEls.get(id);
    if (!element) return;
    element.style.left = `${values.x}px`;
    element.style.top = `${values.y}px`;
    element.style.width = `${values.width}px`;
    element.style.height = `${values.height}px`;
    scheduleShelfOcclusion();
  },
  read(id) {
    const element = windowEls.get(id);
    if (!element || element.style.left === "") return null;
    return {
      x: parseFloat(element.style.left),
      y: parseFloat(element.style.top),
      width: parseFloat(element.style.width),
      height: parseFloat(element.style.height),
    };
  },
});

function prefersReducedMotion() {
  return !ui.display.animations || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Places a window at `geometry` ({ x, y, width, height }); animated unless
// `immediate` (pointer-driven moves, first placement) or reduced motion.
function placeWindow(id, geometry, { immediate = false } = {}) {
  const element = windowEls.get(id);
  if (!element) return;
  const values = {
    x: Math.round(geometry.x * 10) / 10,
    y: Math.round(geometry.y * 10) / 10,
    width: Math.round(geometry.width * 10) / 10,
    height: Math.round(geometry.height * 10) / 10,
  };
  if (immediate || element.style.left === "" || prefersReducedMotion()) {
    windowMotion.set(id, values);
  } else {
    windowMotion.to(id, values);
  }
}

function renderWindows() {
  const layout = syncTiledLayout();
  const open = Object.values(state.windows)
    .filter((win) => win.open && win.workspaceId === state.activeWorkspaceId)
    .sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
  const activeIds = new Set(open.map((win) => win.id));

  keepBurgerSessions((id) => state.windows[id]);
  for (const [id, element] of windowEls) {
    if (!activeIds.has(id)) {
      element.remove();
      windowEls.delete(id);
      ui.windowLayouts.delete(id);
    }
  }

  for (const win of open) {
    let element = windowEls.get(win.id);
    let created = false;
    if (!element) {
      element = createWindowElement(win);
      windowEls.set(win.id, element);
      els.windowLayer.append(element);
      created = true;
    }
    updateWindowElement(element, win, layout);
    if (created && win.open) {
      element.classList.remove("is-window-entering");
      void element.offsetWidth;
      element.classList.add("is-window-entering");
      window.setTimeout(() => element.classList.remove("is-window-entering"), 380);
      if (win.content === "terminal" && state.focusedWindowId === win.id) {
        window.requestAnimationFrame(() => {
          $(".terminal-input", element)?.focus();
        });
      }
    }
  }
  updateWindowOcclusion();
}

function updateWindowOcclusion() {
  const occluded = new Set(State.getOccludedWindowIds(state));
  ui.occludedWindowIds = occluded;
  for (const [id, element] of windowEls) {
    const isHidden = occluded.has(id);
    element.classList.toggle("is-auto-hidden", isHidden);
    if (isHidden && !ui.revealOccluded) {
      element.setAttribute("aria-hidden", "true");
    } else {
      element.removeAttribute("aria-hidden");
    }
  }
  const count = occluded.size;
  const hasTilingOverflow = Boolean(
    ui.tilingLayout &&
      ui.tilingLayout.tiled.length > 1 &&
      ui.tilingLayout.maxScroll - ui.tilingLayout.minScroll > 1,
  );
  els.app.classList.toggle("is-revealing-occluded", ui.revealOccluded);
  if (state.maximizedWindowId) stopTilingEdgeScroll();
  updateLauncherVisibility();
}

function rectanglesOverlap(a, b) {
  return (
    a.x < b.right &&
    a.x + a.width > b.left &&
    a.y < b.bottom &&
    a.y + a.height > b.top
  );
}

function updateLauncherVisibility() {
  if (!els.launcherZone || !els.launcherPill) return;
  // Hide the pill only when a window actually reaches its visible grip; the
  // transparent hit area around it may sit under window bottoms. Measured
  // without the hover lift / hidden offset so the test is position-stable.
  const pillRect = els.launcherPill.getBoundingClientRect();
  if (pillRect.width === 0 || pillRect.height === 0) return;
  const gripWidth = els.launcherPill.querySelector(".pill-grip")?.offsetWidth || pillRect.width;
  const centerX = (window.innerWidth || 1440) / 2;
  const gripTop =
    (window.innerHeight || 900) - els.launcherPill.offsetHeight / 2 + PILL_GRIP_DROP - PILL_GRIP_HALF_HEIGHT;
  const hit = {
    left: centerX - gripWidth / 2 - 4,
    right: centerX + gripWidth / 2 + 4,
    top: gripTop - 2,
    bottom: gripTop + PILL_GRIP_HALF_HEIGHT * 2 + 2,
  };
  let hide = false;
  if (!state.showDesktop) {
    const maxWin = state.maximizedWindowId ? state.windows[state.maximizedWindowId] : null;
    if (maxWin && maxWin.open && maxWin.workspaceId === state.activeWorkspaceId) {
      hide = true;
    } else {
      for (const [id, geometry] of ui.windowLayouts) {
        const win = state.windows[id];
        const element = windowEls.get(id);
        if (!win || !win.open || win.workspaceId !== state.activeWorkspaceId || !element) {
          continue;
        }
        if (element.classList.contains("is-desktop-hidden")) continue;
        if (element.classList.contains("is-auto-hidden") && !ui.revealOccluded) continue;
        if (rectanglesOverlap(geometry, hit)) {
          hide = true;
          break;
        }
      }
    }
  }
  if (!hide) ui.launcherEdgeRevealed = false;
  const visuallyHidden = hide && !ui.launcherEdgeRevealed;
  els.app.classList.toggle("has-hidden-launcher", hide);
  els.launcherZone.classList.toggle("is-hidden", visuallyHidden);
  if (visuallyHidden) {
    window.clearTimeout(ui.dockCloseTimer);
    ui.dockCloseTimer = null;
    els.launcherZone.classList.remove("is-dock-open");
  }
  updateShelfOcclusion();
}

// A shelf hides as soon as a window really overlaps it (by at least
// SHELF_OCCLUSION_MIN_OVERLAP px). Both the window's current on-screen rect
// and its layout target count, so a shelf never reappears while a window is
// still sliding off it, and hides as soon as one is about to cover it. The
// window being dragged is ignored (the shelf stays a drop target), and
// reappearing waits SHELF_REVEAL_DELAY_MS so passing motion cannot flicker it.
const SHELF_OCCLUSION_MIN_OVERLAP = 8;
const SHELF_REVEAL_DELAY_MS = 160;

function rectOverlapWidth(shelfRect, rect) {
  if (!rect) return 0;
  const left = Math.max(shelfRect.left, rect.x);
  const right = Math.min(shelfRect.right, rect.x + rect.width);
  const top = Math.max(shelfRect.top, rect.y);
  const bottom = Math.min(shelfRect.bottom, rect.y + rect.height);
  return right > left && bottom > top ? right - left : 0;
}

// The shelf's untransformed box: an obscured shelf is rotated away like a
// door, so its on-screen rect would shrink and wrongly "clear" the overlap.
function shelfLayoutRect(shelf) {
  const parent = shelf.offsetParent;
  const base = parent ? parent.getBoundingClientRect() : { left: 0, top: 0 };
  const left = base.left + shelf.offsetLeft;
  const top = base.top + shelf.offsetTop;
  return { left, top, right: left + shelf.offsetWidth, bottom: top + shelf.offsetHeight };
}

function setShelfObscured(shelf, obscured) {
  const timers = (ui.shelfRevealTimers ||= new Map());
  if (obscured) {
    window.clearTimeout(timers.get(shelf));
    timers.delete(shelf);
    shelf.classList.add("is-obscured");
  } else if (shelf.classList.contains("is-obscured") && !timers.has(shelf)) {
    timers.set(
      shelf,
      window.setTimeout(() => {
        timers.delete(shelf);
        shelf.classList.remove("is-obscured");
        els.app.classList.toggle("has-obscured-shelf", Boolean(document.querySelector(".shelf.is-obscured")));
      }, SHELF_REVEAL_DELAY_MS),
    );
  }
}

let shelfOcclusionFrame = null;
function scheduleShelfOcclusion() {
  if (shelfOcclusionFrame !== null) return;
  shelfOcclusionFrame = window.requestAnimationFrame(() => {
    shelfOcclusionFrame = null;
    updateShelfOcclusion();
  });
}

function updateShelfOcclusion() {
  if (!els.shelfLayer) return;
  const visibleWindows = state.showDesktop
    ? []
    : Object.values(state.windows).filter(
        (win) => win.open && win.workspaceId === state.activeWorkspaceId && state.windows[win.id],
      );
  const draggingId = ui.drag?.windowId || null;
  for (const side of ["left", "right"]) {
    const shelf = document.querySelector(`.shelf-${side}`);
    if (!shelf) continue;
    const shelfRect = shelfLayoutRect(shelf);
    let obscured = false;
    for (const win of visibleWindows) {
      if (win.id === draggingId) continue;
      const rects = [];
      if (state.maximizedWindowId === win.id) {
        rects.push({ x: 0, y: 0, width: window.innerWidth || 1440, height: window.innerHeight || 900 });
      } else {
        const element = windowEls.get(win.id);
        if (!element || element.classList.contains("is-desktop-hidden") || element.classList.contains("is-dragging-window")) continue;
        const rect = element.getBoundingClientRect();
        rects.push({ x: rect.left, y: rect.top, width: rect.width, height: rect.height });
        rects.push(ui.windowLayouts.get(win.id));
      }
      if (rects.some((rect) => rectOverlapWidth(shelfRect, rect) >= SHELF_OCCLUSION_MIN_OVERLAP)) {
        obscured = true;
        break;
      }
    }
    setShelfObscured(shelf, obscured);
  }
  els.app.classList.toggle(
    "has-obscured-shelf",
    Boolean(document.querySelector(".shelf.is-obscured")),
  );
}

function revealLauncherFromEdge() {
  window.clearTimeout(ui.launcherRevealTimer);
  ui.launcherEdgeRevealed = true;
  updateLauncherVisibility();
}

function scheduleLauncherEdgeReveal() {
  window.clearTimeout(ui.launcherEdgeDwellTimer);
  ui.launcherEdgeDwellTimer = window.setTimeout(() => {
    ui.launcherEdgeDwellTimer = null;
    if (!els.edgeRevealBottom.matches(":hover")) return;
    revealLauncherFromEdge();
  }, 180);
}

function scheduleLauncherEdgeHide() {
  window.clearTimeout(ui.launcherEdgeDwellTimer);
  ui.launcherEdgeDwellTimer = null;
  window.clearTimeout(ui.launcherRevealTimer);
  ui.launcherRevealTimer = window.setTimeout(() => {
    if (els.launcherZone.matches(":hover") || els.edgeRevealBottom.matches(":hover")) return;
    ui.launcherEdgeRevealed = false;
    updateLauncherVisibility();
  }, 280);
}

// The screen edge reveals a shelf while a maximized window hides both, or
// (not maximized) while a window overlaps and hides that side's shelf.
function shelfPeekAvailable(side) {
  if (els.app.classList.contains("has-maximized")) return true;
  return Boolean(document.querySelector(`.shelf-${side}.is-obscured`));
}

function endShelfPeek() {
  els.app.classList.remove("is-shelf-peeking");
  document.querySelectorAll(".shelf.is-peeking").forEach((shelf) => shelf.classList.remove("is-peeking"));
}

function scheduleShelfPeekHide() {
  window.clearTimeout(ui.shelfPeekTimer);
  ui.shelfPeekTimer = window.setTimeout(() => {
    if (els.shelfLayer.querySelector(".shelf:hover")) return;
    endShelfPeek();
  }, 260);
}

function setRevealOccluded(value, autoResetMs = 0) {
  window.clearTimeout(ui.revealTimer);
  ui.revealOccluded = value;
  updateWindowOcclusion();
  if (value && autoResetMs > 0) {
    ui.revealTimer = window.setTimeout(() => {
      ui.revealOccluded = false;
      updateWindowOcclusion();
    }, autoResetMs);
  }
}

function createWindowElement(win) {
  const app = APPS[win.appId];
  const limLabels = app?.supportsMenu && app?.lim?.length ? app.lim : ["Window"];
  const element = document.createElement("section");
  element.className = "window";
  element.dataset.windowId = win.id;
  element.dataset.appId = win.appId;
  element.setAttribute("role", "dialog");
  element.setAttribute("aria-label", windowTitle(win.title));
  element.dataset.renderedLanguage = getLanguage();
  element.innerHTML = `
    <div class="window-glass" aria-hidden="true"></div>
    <div class="window-resize-handles" aria-hidden="true">
      <span class="window-resize" data-resize-dir="n"></span>
      <span class="window-resize" data-resize-dir="s"></span>
      <span class="window-resize" data-resize-dir="e"></span>
      <span class="window-resize" data-resize-dir="w"></span>
      <span class="window-resize" data-resize-dir="ne"></span>
      <span class="window-resize" data-resize-dir="nw"></span>
      <span class="window-resize" data-resize-dir="se"></span>
      <span class="window-resize" data-resize-dir="sw"></span>
    </div>
    <header class="titlebar" data-window-drag="${win.id}">
      <div class="window-controls">
        <button class="win-control win-close" type="button" data-win-action="close" aria-label="${escapeHtml(t("Close window"))}">${svgIcon("x")}</button>
        <button class="win-control win-minimize" type="button" data-win-action="minimize" aria-label="${escapeHtml(t("Minimize window"))}">${svgIcon("minus")}</button>
        <button class="win-control win-maximize" type="button" data-win-action="maximize" aria-label="${escapeHtml(t("Maximize window"))}">${svgIcon("maximize")}</button>
      </div>
      ${app?.csd ? `<div class="csd-header">${renderCsdHeader(win)}</div>` : `<button class="window-app-button" type="button" data-app-menu="${win.id}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(win.appId) }))}">
        ${appIcon(win.appId)}
        <span class="window-title">${escapeHtml(windowTitle(win.title))}</span>
        <span class="window-menu-arrow">${svgIcon("chevronDown")}</span>
      </button>
      <div class="window-lim-menus" role="menubar" aria-label="${escapeHtml(t("Local integrated menu"))}">
        ${limLabels
          .map(
            (label) =>
              `<button class="lim-menu-button" type="button" role="menuitem" data-app-menu="${win.id}" data-lim-label="${escapeHtml(label)}">${escapeHtml(t(label))}</button>`,
          )
          .join("")}
      </div>`}
    </header>
    ${
      app?.supportsMenu && app?.lim?.length
        ? `<div class="window-menubar" role="menubar" aria-label="${escapeHtml(t("Menu bar"))}">${app.lim
            .map(
              (label) =>
                `<button class="window-menubar-button" type="button" role="menuitem" data-app-menu="${win.id}" data-menubar="true" data-lim-label="${escapeHtml(label)}">${escapeHtml(t(label))}</button>`,
            )
            .join("")}</div>`
        : ""
    }
    <div class="window-body">${renderWindowContent(win)}</div>`;
  if (app?.supportsMenu && app?.lim?.length) element.classList.add("has-menubar");
  if (app?.csd) element.classList.add("is-csd");
  return element;
}

const WINDOW_MAXIMIZE_MS = 560;

// Maximizing grows the window from its place. Call before `is-maximized` is
// set, and the returned function after it: the window and its parts are
// measured in both layouts, and `--max-p` (0 to 1) leads from one to the
// other. The title bar, which a maximized window may not have, fades.
function prepareMaximize(element) {
  const parts = [".titlebar", ".window-menubar", ".window-body"].map((selector) => element.querySelector(`:scope > ${selector}`)).filter(Boolean);
  const measure = () => {
    const outer = element.getBoundingClientRect();
    return {
      outer,
      parts: parts.map((part) => {
        const rect = part.getBoundingClientRect();
        return rect.width ? { x: rect.left - outer.left, y: rect.top - outer.top, w: rect.width, h: rect.height } : null;
      }),
    };
  };
  const setBox = (target, name, box) => {
    for (const key of ["x", "y", "w", "h"]) target.style.setProperty(`--${name}-${key}`, `${box[key]}px`);
  };
  const before = measure();
  if (!before.outer.width) return null;
  return () => {
    const after = measure();
    setBox(element, "from", { x: before.outer.left, y: before.outer.top, w: before.outer.width, h: before.outer.height });
    parts.forEach((part, index) => {
      const from = before.parts[index];
      const to = after.parts[index];
      part.classList.toggle("is-growing", Boolean(from));
      part.classList.toggle("is-fading", Boolean(from && !to));
      if (!from) return;
      setBox(part, "from", from);
      setBox(part, "to", to || { x: 0, y: 0, w: after.outer.width, h: from.h });
    });
    element._maximizeAnimation?.cancel();
    element.classList.add("is-maximizing");
    const animation = element.animate([{ "--max-p": 0 }, { "--max-p": 1 }], { duration: WINDOW_MAXIMIZE_MS, easing: EASE_OUT });
    element._maximizeAnimation = animation;
    animation.onfinish = animation.oncancel = () => {
      if (element._maximizeAnimation !== animation) return;
      element._maximizeAnimation = null;
      element.classList.remove("is-maximizing");
      parts.forEach((part) => part.classList.remove("is-growing", "is-fading"));
    };
  };
}

function updateWindowElement(element, win, layout) {
  element.classList.toggle("is-desktop-hidden", state.showDesktop);
  // Show Desktop: the window keeps its place, size and look while it fades.
  if (state.showDesktop && element.style.left !== "") return;
  const material = State.getWindowMaterial(state, win.id);
  const maximized = state.maximizedWindowId === win.id;
  const focused = state.focusedWindowId === win.id;
  const pinned = Boolean(win.pinned);
  const tiledPosition = layout?.positions.get(win.id) || null;
  const tiled = !pinned && Boolean(tiledPosition);
  element.dataset.material = material;
  element.dataset.focused = String(focused);
  element.dataset.pinned = String(pinned);
  element.classList.toggle("is-focused", focused);
  // Leaving maximize: start the spring from the full-screen rect so the
  // window glides back to its place instead of jumping there.
  const wasMaximized = element.classList.contains("is-maximized");
  const restoringFromMaximized = wasMaximized && !maximized;
  const restoreRect = restoringFromMaximized ? element.getBoundingClientRect() : null;
  if (restoringFromMaximized) element._maximizeAnimation?.cancel();
  const grow =
    maximized && !wasMaximized && element.style.left !== "" && !element.hidden && !prefersReducedMotion()
      ? prepareMaximize(element)
      : null;
  element.classList.toggle("is-maximized", maximized);
  grow?.();
  element.classList.toggle("is-pinned", pinned);
  element.classList.toggle("is-tiled", tiled);

  let geometry;
  if (tiled) {
    geometry = {
      x: tiledPosition.x + ui.tilingScroll,
      y: tiledPosition.y,
      width: tiledPosition.width,
      height: tiledPosition.height,
    };
  } else {
    geometry = { x: win.x, y: win.y, width: win.width, height: win.height };
  }
  ui.windowLayouts.set(win.id, geometry);
  if (restoringFromMaximized && !prefersReducedMotion()) {
    // Its rect on screen: not yet full-screen if it was still growing.
    windowMotion.set(win.id, {
      x: restoreRect.left,
      y: restoreRect.top,
      width: restoreRect.width,
      height: restoreRect.height,
    });
    placeWindow(win.id, geometry);
    // Stay in front of the neighbouring tiles while gliding back.
    element.classList.add("is-restoring");
    window.clearTimeout(element._restoreTimer);
    element._restoreTimer = window.setTimeout(() => element.classList.remove("is-restoring"), WINDOW_RESTORE_MS);
  } else {
    placeWindow(win.id, geometry, { immediate: !tiled || ui.drag?.windowId === win.id });
  }
  element.style.transform = "";
  element.style.transformOrigin = "";
  if (win.open) {
    // The size on screen, so a window that fills the strip on its own also
    // gets a large thumbnail.
    ui.windowDisplaySizes.set(
      win.id,
      maximized
        ? { width: window.innerWidth, height: window.innerHeight }
        : { width: geometry.width, height: geometry.height },
    );
    ui.windowDisplayPositions.set(
      win.id,
      maximized ? { x: 0, y: 0 } : { x: geometry.x, y: geometry.y },
    );
    persistDisplayGeometry();
  }

  if (maximized) {
    element.style.zIndex = "";
  } else if (pinned) {
    element.style.zIndex = String(pinnedZIndex(win));
  } else if (!tiled) {
    // Stacking layout: overlapping windows are raised by focus (win.z),
    // staying below pinned windows.
    element.style.zIndex = String(11 + stackingRank(win));
  } else {
    element.style.zIndex = "11";
  }

  const maxButton = $(".win-maximize", element);
  if (maxButton) {
    maxButton.innerHTML = minimaxIcon(maximized);
    maxButton.setAttribute("aria-label", maximized ? t("Restore window") : t("Maximize window"));
  }
  const menuKey = `${state.appMenuMode}/${state.appMenuReveal}`;
  if (win.content === "settings" && element.dataset.renderedAppMenuMode !== menuKey) {
    const body = $(".window-body", element);
    if (body) body.innerHTML = renderWindowContent(win);
    element.dataset.renderedAppMenuMode = menuKey;
  }
}

// Position of a floating (stacking) window in its workspace's focus order,
// from 0 (bottom) to at most 19 (top).
// Pinned windows use 32–39, between the tiled strip and a maximized window.
function pinnedZIndex(win) {
  return 39 - Math.min(7, State.getPinnedDepth(state, win));
}

function stackingRank(win) {
  const floating = Object.values(state.windows)
    .filter((other) => other.open && !other.pinned && other.workspaceId === win.workspaceId)
    .sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
  return Math.min(19, Math.max(0, floating.findIndex((other) => other.id === win.id)));
}

function minimaxIcon(maximized) {
  return maximized ? svgIcon("restore") : svgIcon("maximize");
}

function renderWindowContent(win) {
  const renderers = {
    files: renderFilesContent,
    browser: renderBrowserContent,
    code: renderCodeContent,
    notes: renderNotesContent,
    music: renderMusicContent,
    terminal: renderTerminalContent,
    mail: renderMailContent,
    calendar: renderCalendarContent,
    photos: renderPhotosContent,
    settings: renderSettingsContent,
    help: renderHelpContent,
    timer: renderTimerContent,
    blokk: renderBlokkContent,
    relay: renderRelayContent,
    tally: renderTallyContent,
    burger: renderBurgerContent,
    notifier: renderNotifierContent,
    winver: renderWinverContent,
  };
  return (renderers[win.content] || renderNotesContent)(win);
}

// The entry of `entries` that is chosen in the sidebar of a window.
function sidebarEntry(win, entries) {
  return entries.find((entry) => entry.id === ui.sidebar.get(win.id)) || entries[0];
}

function sidebarButton(className, id, active, content) {
  return `<button class="${className} ${active ? "is-active" : ""}" type="button" data-sidebar-entry="${id}" ${active ? 'aria-current="true"' : ""}>${content}</button>`;
}

// Shows what belongs to a sidebar entry. The sidebar itself stays, only the
// part beside it is replaced.
function selectSidebarEntry(windowId, entryId) {
  const win = state.windows[windowId];
  const content = windowEls.get(windowId)?.querySelector(".window-body > .content");
  if (!win || !content || content.querySelector(".is-active[data-sidebar-entry]")?.dataset.sidebarEntry === entryId) return;
  ui.sidebar.set(windowId, entryId);
  for (const row of content.querySelectorAll("[data-sidebar-entry]")) {
    const active = row.dataset.sidebarEntry === entryId;
    row.classList.toggle("is-active", active);
    if (active) row.setAttribute("aria-current", "true");
    else row.removeAttribute("aria-current");
  }
  const template = document.createElement("template");
  template.innerHTML = renderWindowContent(win);
  const [, ...parts] = template.content.querySelector(".content").children;
  while (content.children.length > 1) content.lastElementChild.remove();
  content.append(...parts);
  const [pane] = parts;
  if (!prefersReducedMotion()) {
    pane.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: EASE_OUT });
  }
}

// One item of the Files app: a large icon over its name, or a row of details.
function fileItem(file, selected) {
  const { name, count, icon, meta, kind, modified } = file;
  const label = count ? t(name) : name;
  const size = count ? t("{count} items", { count }) : meta;
  const details = ui.filesView === "list" ? `<span>${escapeHtml(t(modified))}</span><span>${escapeHtml(size)}</span><span>${escapeHtml(t(kind))}</span>` : "";
  return `<button class="file-item ${selected ? "is-active" : ""}" type="button" data-file="${escapeHtml(name)}" aria-pressed="${selected}" title="${escapeHtml(label)}">${fileArtwork(count ? "folder" : icon)}<span class="file-name">${escapeHtml(label)}</span>${details}</button>`;
}

function selectFile(windowId, name) {
  if (name) ui.fileSelection.set(windowId, name);
  else ui.fileSelection.delete(windowId);
  for (const item of windowEls.get(windowId)?.querySelectorAll("[data-file]") || []) {
    const selected = item.dataset.file === name;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-pressed", String(selected));
  }
  const button = windowEls.get(windowId)?.querySelector("[data-file-preview=open]");
  if (button) button.disabled = !name;
  updateFilePane(windowId);
}

function filePreviewCard(file, files, place) {
  const facts = [t(file.kind), file.count ? t("{count} items", { count: file.count }) : file.meta, t(file.modified)].join(" · ");
  const index = files.indexOf(file);
  const button = (action, icon, label, disabled) => `<button type="button" data-file-preview="${action}" ${disabled ? "disabled" : ""} aria-label="${escapeHtml(t(label))}" title="${escapeHtml(t(label))}">${svgIcon(icon)}</button>`;
  return `<section class="file-preview" ${place ? `style="left:${place.left}px;top:${place.top}px"` : ""} role="dialog" aria-label="${escapeHtml(t("Preview"))}">
    <header><span><strong>${escapeHtml(file.count ? t(file.name) : file.name)}</strong><small>${escapeHtml(facts)}</small></span>${button("previous", "chevronLeft", "Previous", index === 0)}${button("next", "chevronRight", "Next", index === files.length - 1)}${button("close", "x", "Close", false)}</header>
    <div class="file-preview-body">${filePreviewMarkup(file)}</div>
  </section>`;
}

function previewedFile(windowId) {
  return FILES.find((file) => file.name === ui.fileSelection.get(windowId));
}

// The preview pane at the right shows whatever is selected.
function filePaneMarkup(file) {
  if (!file) return `<aside class="file-pane is-empty"><p>${escapeHtml(t("Select a file to preview."))}</p></aside>`;
  const facts = [["Kind", t(file.kind)], ["Size", file.count ? t("{count} items", { count: file.count }) : file.meta], ["Modified", t(file.modified)]];
  return `<aside class="file-pane" aria-label="${escapeHtml(t("Preview pane"))}">
    <div class="file-pane-body">${filePreviewMarkup(file)}</div>
    <strong>${escapeHtml(file.count ? t(file.name) : file.name)}</strong>
    <dl>${facts.map(([label, value]) => `<div><dt>${escapeHtml(t(label))}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>
  </aside>`;
}

function updateFilePane(windowId) {
  const pane = windowEls.get(windowId)?.querySelector(".file-pane");
  if (pane) pane.outerHTML = filePaneMarkup(previewedFile(windowId));
}

function setFilePane(on) {
  ui.filePane = on;
  persistLayoutPreferences();
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "files") continue;
    $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
    const pane = element.querySelector(".file-pane");
    if (pane && !prefersReducedMotion()) pane.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: 340, easing: EASE_OUT });
  }
}

// Opens, closes or updates the small preview. It grows out of `point`, the
// pointer; without one it belongs to the item it shows.
function showFilePreview(windowId, on, { turned = false, point } = {}) {
  const main = windowEls.get(windowId)?.querySelector(".files-main");
  const item = main?.querySelector(".file-item.is-active");
  if (!main || (on && !item)) return;
  const old = main.querySelector(".file-preview");
  const calm = prefersReducedMotion();
  if (!on) {
    ui.filePreview.delete(windowId);
    if (!old) return;
    old.inert = true;
    if (item && main.contains(document.activeElement)) item.focus({ preventScroll: true });
    if (calm) old.remove();
    else old.animate([{ transform: "none", opacity: 1 }, { transform: "scale(0.7)", opacity: 0 }], { duration: 180, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" }).finished.then(() => old.remove(), () => old.remove());
    return;
  }
  const area = main.getBoundingClientRect();
  const icon = (item.querySelector(".file-art") || item).getBoundingClientRect();
  const at = { x: (point?.x ?? icon.left + icon.width / 2) - area.left, y: (point?.y ?? icon.bottom - 14) - area.top };
  const files = [...main.querySelectorAll("[data-file]")].map((entry) => FILES.find((file) => file.name === entry.dataset.file));
  old?.remove();
  main.insertAdjacentHTML("beforeend", filePreviewCard(files.find((file) => file.name === item.dataset.file), files));
  const card = main.querySelector(".file-preview");
  const place = previewPlace(at, { width: card.offsetWidth, height: card.offsetHeight }, area);
  ui.filePreview.set(windowId, place);
  placeFilePreview(card, place);
  if (calm) return;
  card.style.transformOrigin = `${at.x - place.left}px ${at.y - place.top}px`;
  if (turned) card.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 200 });
  else card.animate([{ transform: "scale(0.3)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: EASE_SPRING });
}

function placeFilePreview(card, { left, top }) {
  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
}

// Moves the selection to a neighbour; an open preview follows.
function turnFile(windowId, key) {
  const main = windowEls.get(windowId).querySelector(".files-main");
  const items = [...main.querySelectorAll("[data-file]")];
  const columns = items.findIndex((item) => item.offsetTop > items[0].offsetTop);
  const index = items.findIndex((item) => item.classList.contains("is-active"));
  const next = items[stepFile(index, key, items.length, columns < 1 ? items.length : columns)];
  if (!next || next === items[index]) return;
  selectFile(windowId, next.dataset.file);
  next.scrollIntoView({ block: "nearest" });
  if (ui.filePreview.has(windowId)) showFilePreview(windowId, true, { turned: true });
  if (!document.activeElement?.closest(".file-preview")) next.focus({ preventScroll: true });
}

function handleFilesKey(event) {
  const main = event.target.closest(".window .files-main");
  if (!main || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const { windowId } = main.closest(".window").dataset;
  const shown = ui.filePreview.has(windowId);
  const onItem = event.target.closest("[data-file]");
  if (!onItem && !shown) return;
  if (event.key === " " && (onItem || shown)) {
    if (onItem) selectFile(windowId, onItem.dataset.file);
    showFilePreview(windowId, !shown);
  } else if (event.key === "Escape" && shown) showFilePreview(windowId, false);
  else if (event.key.startsWith("Arrow")) turnFile(windowId, event.key);
  else return;
  event.preventDefault();
  event.stopPropagation();
}

// All Files windows use the same view.
function setFilesView(view) {
  ui.filesView = view;
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content === "files") $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
  }
}

function renderFilesContent(win) {
  const entry = sidebarEntry(win, [...FILE_VIEWS, ...FILE_TAGS]);
  const files = FILES.filter(({ views, tags }) => views.includes(entry.id) || tags.includes(entry.id));
  const chosen = files.find((file) => file.name === ui.fileSelection.get(win.id));
  const folders = files.filter((file) => file.count).length;
  const status = [t("{count} items", { count: files.length }), folders === 1 ? t("1 folder") : folders ? t("{count} folders", { count: folders }) : ""];
  return `<div class="content content-files">
    <aside class="files-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Favorites"))}</div>
      ${FILE_VIEWS.map(({ id, label, icon }) => sidebarButton("sidebar-row", id, id === entry.id, `${svgIcon(icon)}<span>${escapeHtml(t(label))}</span>`)).join("")}
      <div class="sidebar-label">${escapeHtml(t("Tags"))}</div>
      ${FILE_TAGS.map(({ id, label, color }) => sidebarButton("sidebar-row", id, id === entry.id, `<i class="tag-dot" style="--tag:${color}"></i><span>${escapeHtml(t(label))}</span>`)).join("")}
    </aside>
    <div class="files-main">
      <div class="content-toolbar">
        <span class="toolbar-title">${escapeHtml(t(entry.label))}</span>
        <span class="menu-mode-segment files-view" role="group" aria-label="${escapeHtml(t("View"))}">${[["icons", "grid", "Icons"], ["list", "list", "List"]].map(([view, icon, label]) => `<button class="menu-mode-option ${ui.filesView === view ? "is-active" : ""}" type="button" data-files-view="${view}" aria-pressed="${ui.filesView === view}" aria-label="${escapeHtml(t(label))}" title="${escapeHtml(t(label))}">${svgIcon(icon)}</button>`).join("")}</span>
        <button class="files-preview-button" type="button" data-file-preview="open" ${chosen ? "" : "disabled"} aria-label="${escapeHtml(t("Preview"))}" title="${escapeHtml(t("Preview"))} (Space)">${svgIcon("eye")}</button>
        <button class="files-preview-button ${ui.filePane ? "is-active" : ""}" type="button" data-file-pane aria-pressed="${ui.filePane}" aria-label="${escapeHtml(t("Preview pane"))}" title="${escapeHtml(t("Preview pane"))}">${svgIcon("paneRight")}</button>
      </div>
      ${ui.filesView === "list" ? `<div class="file-columns" aria-hidden="true"><span>${escapeHtml(t("Name"))}</span><span>${escapeHtml(t("Modified"))}</span><span>${escapeHtml(t("Size"))}</span><span>${escapeHtml(t("Kind"))}</span></div>` : ""}
      <div class="files-${ui.filesView}">${files.map((file) => fileItem(file, ui.fileSelection.get(win.id) === file.name)).join("")}</div>
      <div class="content-status">${escapeHtml(status.filter(Boolean).join(" · "))}</div>
      ${chosen && ui.filePreview.has(win.id) ? filePreviewCard(chosen, files, ui.filePreview.get(win.id)) : ""}
    </div>
    ${ui.filePane ? filePaneMarkup(chosen) : ""}
  </div>`;
}

// Browser: tabs belong to a window and are not persisted; where the tabs
// sit (ui.browserTabs) applies to every browser window and is.
function browserSession(windowId) {
  let session = ui.browser.get(windowId);
  if (!session) {
    session = { tabs: BROWSER_START_TABS.map((page, index) => ({ id: index + 1, page })), activeId: 1, nextId: BROWSER_START_TABS.length + 1 };
    ui.browser.set(windowId, session);
  }
  return session;
}

function browserActivePage(windowId) {
  const session = browserSession(windowId);
  return BROWSER_PAGES[session.tabs.find((tab) => tab.id === session.activeId).page];
}

function browserButton(action, icon, label, attributes = "") {
  return `<button class="browser-button" type="button" data-browser-action="${action}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" ${attributes}>${svgIcon(icon)}</button>`;
}

function renderBrowserTabs(win) {
  const session = browserSession(win.id);
  const tabs = session.tabs
    .map((tab) => {
      const page = BROWSER_PAGES[tab.page];
      const title = t(page.title);
      const active = tab.id === session.activeId;
      return `<div class="browser-tab ${active ? "is-active" : ""}">
        <button class="browser-tab-main" type="button" role="tab" aria-selected="${active}" data-browser-action="select" data-browser-tab="${tab.id}" title="${escapeHtml(title)}"><i style="--tab-color:${page.color}"></i><span>${escapeHtml(title)}</span></button>
        <button class="browser-tab-close" type="button" data-browser-action="close" data-browser-tab="${tab.id}" aria-label="${escapeHtml(t("Close tab {name}", { name: title }))}">${svgIcon("x")}</button>
      </div>`;
    })
    .join("");
  return `<div class="browser-tabs" role="tablist" aria-label="${escapeHtml(t("Tabs"))}" aria-orientation="${ui.browserTabs === "side" ? "vertical" : "horizontal"}">${tabs}</div>`;
}

function renderBrowserBar(win) {
  const page = browserActivePage(win.id);
  // The pages have no links, so there is nowhere to go back to yet.
  return `<span class="browser-nav">${browserButton("back", "arrowRight", t("Back"), "disabled")}${browserButton("forward", "arrowRight", t("Forward"), "disabled")}${browserButton("reload", "restart", t("Reload"))}</span>
    <span class="browser-address">${svgIcon(page.url ? "globe" : "search")}<span>${escapeHtml(page.url || t("Search or enter address"))}</span></span>`;
}

function renderBrowserTools(win) {
  const side = ui.browserTabs === "side";
  return `<span class="browser-tools">
    ${browserButton("layout", side ? "tabsTop" : "tabsSide", side ? t("Show tabs at the top") : t("Show tabs on the left"))}
  </span>`;
}

// The browser's own window header (client-side decorations), beside the
// window controls: the tabs, or with tabs on the left the address bar.
function renderCsdHeader(win) {
  const renderers = { blokk: renderBlokkHeader, relay: renderRelayHeader, tally: renderTallyHeader };
  return (renderers[win.content] || renderBrowserHeader)(win);
}

// Tally, a third-party household ledger on paper.
function renderTallyHeader(win) {
  return `<button class="window-app-button tally-brand" type="button" data-app-menu="${win.id}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(win.appId) }))}">Tally</button>
    <span class="csd-spacer"></span>`;
}

function tallyAmount(amount) {
  return `¥${amount.toLocaleString("en-US")}`;
}

function renderTallyContent() {
  const { category, entries } = ui.tally;
  const shown = entries.filter((entry) => !category || entry.category === category);
  const total = shown.reduce((sum, entry) => sum + entry.amount, 0);
  const tabs = [{ id: "", label: "All" }, ...TALLY_CATEGORIES]
    .map(({ id, label }) => `<button class="tally-tab ${id === (category || "") ? "is-current" : ""}" type="button" data-tally-category="${id}" aria-pressed="${id === (category || "")}">${escapeHtml(t(label))}</button>`)
    .join("");
  const rows = shown
    .map((entry) => `<li><time>${entry.day}</time><i style="background:${TALLY_CATEGORIES.find(({ id }) => id === entry.category).color}" aria-hidden="true"></i><span>${escapeHtml(entry.own ? entry.text : t(entry.text))}</span><b>${tallyAmount(entry.amount)}</b></li>`)
    .join("");
  return `<div class="content content-tally">
    <header class="tally-head"><p><span>${escapeHtml(t("December"))}</span><strong>${tallyAmount(total)}</strong></p><nav aria-label="${escapeHtml(t("Categories"))}">${tabs}</nav></header>
    <ol class="tally-entries">${rows}</ol>
    <form class="tally-form" data-tally-form>
      <input type="text" name="text" maxlength="60" autocomplete="off" required placeholder="${escapeHtml(t("What for?"))}" aria-label="${escapeHtml(t("What for?"))}">
      <input type="number" name="amount" min="1" max="9999999" step="1" required placeholder="¥" aria-label="${escapeHtml(t("Amount"))}">
      <button class="tally-add" type="submit">${escapeHtml(t("Enter"))}</button>
    </form>
  </div>`;
}

// All Tally windows show the same book.
function updateTally(tally) {
  ui.tally = tally;
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content === "tally") $(".window-body", element).innerHTML = renderTallyContent();
  }
  renderShelves();
}

function addTallyEntry(text, amount) {
  const category = ui.tally.category || TALLY_CATEGORIES[0].id;
  updateTally({ ...ui.tally, entries: [{ day: String(todayDay().day).padStart(2, "0"), text, amount, category, own: true }, ...ui.tally.entries] });
}

// Sloppy Burger, a game. burger-view.js draws and plays the stage;
// burger-hud.js has the signs over it.
const renderBurgerHud = (windowId) => burgerHudMarkup(windowId, ui.gameSound);

function renderBurgerContent(win) {
  return `<div class="content content-burger">
    <sloppy-burger data-window="${win.id}" tabindex="0" role="application" aria-label="${escapeHtml(t("Sling: arrow keys aim, Space shoots and uses the burger's ability"))}"></sloppy-burger>
    <div class="burger-hud">${renderBurgerHud(win.id)}</div>
  </div>`;
}

function renderWinverContent() {
  return `<div class="content content-winver">
    <header>${shorthornMark()}<p>${osName()}</p></header>
    <div class="winver-text">
      <p>${OS_NAME}<br>${escapeHtml(t("Version {number}", { number: "6.0" }))} (${OS_BUILD})</p>
      <p>${escapeHtml(t("Evaluation copy"))}<br>${escapeHtml(t("Nothing in this system is real, and any likeness to an unfinished one from 2003 is meant kindly."))}</p>
      <p class="winver-user">${avatarMarkup(currentUser())}<span><small>${escapeHtml(t("This copy is lent to"))}</small><strong>${escapeHtml(t(currentUser().name))}</strong></span></p>
    </div>
    <footer><button class="winver-ok" type="button" data-winver-close>OK</button></footer>
  </div>`;
}

// Notification test: sends banners and alerts through notify().
const NOTIFIER_DELAYS = [0, 3, 10];

function notifierSegment(name, label, choices) {
  return `<div class="setting-row"><span><strong>${escapeHtml(t(label))}</strong></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(t(label))}">${choices
    .map(([value, text]) => `<button class="menu-mode-option ${ui.notifier[name] === value ? "is-active" : ""}" type="button" data-notifier="${name}:${value}" aria-pressed="${ui.notifier[name] === value}">${escapeHtml(text)}</button>`)
    .join("")}</span></div>`;
}

function renderNotifierContent() {
  const sample = NOTICE_SAMPLES[ui.notifier.sender];
  const field = (name, label) => `<label class="setting-row notifier-field"><span><strong>${escapeHtml(t(label))}</strong></span><input type="text" name="${name}" maxlength="120" autocomplete="off" placeholder="${escapeHtml(t(sample[name]))}"></label>`;
  return `<div class="content content-notifier">
    <h2>${escapeHtml(t("Send a notification"))}</h2>
    <p>${escapeHtml(t("A banner leaves by itself, an alert waits for you. Focus keeps both off the screen."))}</p>
    <div class="app-sheet">
      ${notifierSegment("sender", "From", NOTICE_SAMPLES.map(({ appId }, index) => [index, appName(appId)]))}
      ${field("title", "Title")}${field("text", "Message")}
      ${notifierSegment("style", "Style", [["banner", t("Banner")], ["alert", t("Alert")]])}
      ${notifierSegment("delay", "When", NOTIFIER_DELAYS.map((delay) => [delay, delay ? t("In {count} s", { count: delay }) : t("At once")]))}
    </div>
    <div class="notifier-actions"><button type="button" data-notifier-send="3">${escapeHtml(t("Send 3 in a row"))}</button><button class="is-main" type="button" data-notifier-send="1">${escapeHtml(t("Send"))}</button></div>
  </div>`;
}

function setNotifierChoice(name, value) {
  ui.notifier[name] = name === "style" ? value : Number(value);
  const sample = NOTICE_SAMPLES[ui.notifier.sender];
  for (const content of document.querySelectorAll(".content-notifier")) {
    for (const option of content.querySelectorAll(`[data-notifier^="${name}:"]`)) {
      const active = option.dataset.notifier === `${name}:${value}`;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-pressed", String(active));
    }
    for (const input of content.querySelectorAll("input")) input.placeholder = t(sample[input.name]);
  }
}

function sendTestNotices(content, count) {
  const { sender, style, delay } = ui.notifier;
  const typed = (name) => content.querySelector(`[name="${name}"]`).value.trim();
  const [title, text] = [typed("title"), typed("text")];
  for (let index = 0; index < count; index += 1) {
    // A row of them comes from one app after the other.
    const sample = NOTICE_SAMPLES[(sender + index) % NOTICE_SAMPLES.length];
    window.setTimeout(() => notify({ ...sample, title: title || sample.title, text: text || sample.text, alert: style === "alert" }), delay * 1000 + index * 700);
  }
}

// Relay, a third-party team chat with its own parts and colours.
function renderRelayHeader(win) {
  return `<button class="window-app-button relay-brand" type="button" data-app-menu="${win.id}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(win.appId) }))}">${appIcon("relay")}<span>Relay</span></button>
    <span class="csd-drag-space"></span>`;
}

function renderRelayContent() {
  const { channels, channelId } = ui.relay;
  const current = channels.find((channel) => channel.id === channelId) || channels[0];
  const rows = channels
    .map((channel) => `<button class="relay-channel ${channel === current ? "is-current" : ""} ${channel.unread ? "has-unread" : ""}" type="button" data-relay-channel="${channel.id}" aria-current="${channel === current}"><i aria-hidden="true">#</i><span>${escapeHtml(t(channel.name))}</span>${channel.unread ? `<b aria-label="${escapeHtml(t("{count} unread", { count: channel.unread }))}">${channel.unread}</b>` : ""}</button>`)
    .join("");
  const messages = current.messages
    .map((message) => {
      const name = message.own ? t("You") : message.from;
      return `<li class="relay-message"><span class="relay-avatar" style="background:${message.color || "#0f8a6d"}" aria-hidden="true">${escapeHtml(name.slice(0, 1))}</span><div><p class="relay-meta"><strong>${escapeHtml(name)}</strong><time>${escapeHtml(message.time)}</time></p><p>${escapeHtml(message.own ? message.text : t(message.text))}</p></div></li>`;
    })
    .join("");
  const placeholder = escapeHtml(t("Message #{name}", { name: t(current.name) }));
  return `<div class="content content-relay">
    <nav class="relay-side" aria-label="${escapeHtml(t("Channels"))}"><h3>${escapeHtml(t("Channels"))}</h3>${rows}</nav>
    <section class="relay-main">
      <header class="relay-head"><strong># ${escapeHtml(t(current.name))}</strong><span>${escapeHtml(t(current.topic))}</span></header>
      <ol class="relay-messages">${messages}</ol>
      <form class="relay-composer" data-relay-form><input type="text" name="text" autocomplete="off" maxlength="200" placeholder="${placeholder}" aria-label="${placeholder}"><button class="relay-send" type="submit">${escapeHtml(t("Send"))}</button></form>
    </section>
  </div>`;
}

// All Relay windows show the same channel.
function updateRelay(relay) {
  ui.relay = relay;
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "relay") continue;
    $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
    const list = $(".relay-messages", element);
    list.scrollTop = list.scrollHeight;
  }
  renderShelves();
}

function selectRelayChannel(channelId) {
  updateRelay({
    channelId,
    channels: ui.relay.channels.map((channel) => (channel.id === channelId ? { ...channel, unread: 0 } : channel)),
  });
}

function sendRelayMessage(text) {
  const now = new Date();
  const message = { own: true, time: `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`, text };
  updateRelay({
    ...ui.relay,
    channels: ui.relay.channels.map((channel) =>
      channel.id === ui.relay.channelId ? { ...channel, messages: [...channel.messages, message] } : channel),
  });
}

// BLOKK, a third-party app: nothing here uses the shared parts, and the look
// is its own block at the end of styles.css.
function renderBlokkHeader(win) {
  return `<button class="window-app-button blokk-logo" type="button" data-app-menu="${win.id}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(win.appId) }))}">BLOKK*</button>
    <span class="csd-drag-space"></span>
    <button class="blokk-button" type="button" data-blokk-add>+ ${escapeHtml(t("ADD"))}</button>`;
}

function renderBlokkContent() {
  const tasks = ui.blokk.tasks;
  const left = tasks.filter((task) => !task.done).length;
  return `<div class="content content-blokk">
    <h2 class="blokk-title">${escapeHtml(t("DO IT. LOUD."))}</h2>
    <div class="blokk-tasks" role="group" aria-label="${escapeHtml(t("Task blocks"))}">${tasks
      .map((task, index) => `<button class="blokk-task ${task.done ? "is-done" : ""}" type="button" role="checkbox" aria-checked="${task.done}" data-blokk-task="${index}"><i aria-hidden="true">${task.done ? "X" : ""}</i><span>${escapeHtml(t(task.text))}</span></button>`)
      .join("")}</div>
    <div class="blokk-foot"><strong>${escapeHtml(t("{count} LEFT", { count: left }))}</strong><span class="blokk-bar" aria-hidden="true">${tasks.map((task) => `<i class="${task.done ? "is-done" : ""}"></i>`).join("")}</span></div>
  </div>`;
}

// All BLOKK windows show the same list.
function updateBlokk(tasks) {
  ui.blokk.tasks = tasks;
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "blokk") continue;
    const list = $(".blokk-tasks", element);
    const scroll = list?.scrollTop || 0;
    $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
    $(".blokk-tasks", element).scrollTop = scroll;
  }
  renderShelves();
}

function renderBrowserHeader(win) {
  // The app icon opens the application menu, as in every title bar.
  const appButton = `<button class="window-app-button" type="button" data-app-menu="${win.id}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(win.appId) }))}">${appIcon(win.appId)}<span class="window-menu-arrow">${svgIcon("chevronDown")}</span></button>`;
  return ui.browserTabs === "side"
    ? `${appButton}${renderBrowserBar(win)}${renderBrowserTools(win)}`
    : `${appButton}${renderBrowserTabs(win)}${browserButton("new", "plus", t("New Tab"))}<span class="csd-drag-space"></span>${renderBrowserTools(win)}`;
}

function renderBrowserContent(win) {
  const page = browserActivePage(win.id);
  const side = ui.browserTabs === "side";
  const cards = page.cards
    .map(([title, text, color]) => `<article class="browser-card"><span class="browser-card-mark" style="--mark:${color}"></span><strong>${escapeHtml(t(title))}</strong><p>${escapeHtml(t(text))}</p></article>`)
    .join("");
  const pageMarkup = `<div class="browser-page">
      <header class="browser-hero">
        <span class="eyebrow">${escapeHtml(t(page.eyebrow))}</span>
        <h2>${escapeHtml(t(page.heading))}</h2>
        ${page.text ? `<p>${escapeHtml(t(page.text))}</p>` : ""}
        ${page.action ? `<span class="mock-pill">${escapeHtml(t(page.action))}</span>` : ""}
      </header>
      ${cards ? `<div class="browser-cards">${cards}</div>` : ""}
    </div>`;
  if (side) {
    return `<div class="content content-browser is-side">
      <aside class="files-sidebar browser-sidebar">
        <div class="sidebar-label">${escapeHtml(t("Tabs"))}</div>
        ${renderBrowserTabs(win)}
        <button class="browser-new-tab" type="button" data-browser-action="new">${svgIcon("plus")}<span>${escapeHtml(t("New Tab"))}</span></button>
      </aside>
      ${pageMarkup}
    </div>`;
  }
  return `<div class="content content-browser">
    <div class="browser-toolbar">${renderBrowserBar(win)}</div>
    ${pageMarkup}
  </div>`;
}

function refreshBrowserWindow(windowId) {
  const element = windowEls.get(windowId);
  const win = state.windows[windowId];
  if (!element || !win) return;
  $(".csd-header", element).innerHTML = renderBrowserHeader(win);
  $(".window-body", element).innerHTML = renderWindowContent(win);
  if (state.focusedWindowId === windowId) renderFocusedApp();
}

function handleBrowserAction(windowId, action, tabId) {
  const session = browserSession(windowId);
  if (action === "layout") {
    ui.browserTabs = ui.browserTabs === "side" ? "top" : "side";
    persistLayoutPreferences();
    for (const id of windowEls.keys()) {
      if (state.windows[id]?.content === "browser") refreshBrowserWindow(id);
    }
    renderShelves();
    return;
  }
  if (action === "reload") {
    refreshBrowserWindow(windowId);
    const element = windowEls.get(windowId);
    element.querySelector('[data-browser-action="reload"]')?.focus({ preventScroll: true });
    if (prefersReducedMotion()) return;
    element.querySelector('[data-browser-action="reload"] .icon')?.animate([{ rotate: "0turn" }, { rotate: "1turn" }], { duration: 620, easing: EASE_OUT });
    element.querySelector(".browser-page")?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
    return;
  }
  if (action === "select") {
    session.activeId = tabId;
  } else if (action === "new") {
    session.activeId = session.nextId;
    session.tabs.push({ id: session.nextId, page: "start" });
    session.nextId += 1;
  } else if (action === "close") {
    // Closing the last tab closes the window.
    if (session.tabs.length === 1) {
      ui.browser.delete(windowId);
      closeWindowAnimated(windowId);
      return;
    }
    const index = session.tabs.findIndex((tab) => tab.id === tabId);
    session.tabs.splice(index, 1);
    if (session.activeId === tabId) session.activeId = session.tabs[Math.min(index, session.tabs.length - 1)].id;
  }
  refreshBrowserWindow(windowId);
}

function renderCodeContent(win) {
  const open = CODE_FILES.find(({ name }) => name === ui.codeTab.get(win.id)) || CODE_FILES[0];
  const lines = open.code.split("\n");
  return `<div class="content content-code">
    <div class="code-tabs" role="tablist">${CODE_FILES.map(({ name }) => `<button class="code-tab ${name === open.name ? "is-active" : ""}" type="button" role="tab" aria-selected="${name === open.name}" data-code-tab="${name}">${name}</button>`).join("")}</div>
    <div class="code-editor">
      <div class="code-gutter">${lines.map((_, index) => `<span>${index + 1}</span>`).join("")}</div>
      <pre class="code-lines">${lines.map((line) => `<span>${highlightCode(line)}</span>`).join("")}</pre>
    </div>
  </div>`;
}

function renderNotesContent(win) {
  const note = sidebarEntry(win, NOTES);
  return `<div class="content content-notes">
    <aside class="notes-list">
      <div class="sidebar-label">${escapeHtml(t("Notes"))}</div>
      ${NOTES.map(({ id, title, time }) => sidebarButton("note-item", id, id === note.id, `<strong>${escapeHtml(t(title))}</strong><span>${escapeHtml(t(time))}</span>`)).join("")}
    </aside>
    <div class="notes-editor">
      <span class="eyebrow">${escapeHtml(t(note.date))}</span>
      <h2>${escapeHtml(t(note.title))}</h2>
      <p>${escapeHtml(t(note.intro))}</p>
      <ul>${note.points.map((point) => `<li>${escapeHtml(t(point))}</li>`).join("")}</ul>
      <div class="note-callout"><span class="note-callout-dot"></span>${escapeHtml(t(note.callout))}</div>
    </div>
  </div>`;
}

const MUSIC_LISTS = PLAYLISTS.map(({ name }, index) => ({ id: `list-${index}`, label: name, index }));

function renderMusicContent(win) {
  const track = TRACKS[ui.player.index];
  const list = sidebarEntry(win, MUSIC_LISTS);
  const rows = TRACKS.map((entry, index) => ({ ...entry, index })).filter(({ playlist }) => playlist === list.index);
  return `<div class="content content-music">
    <aside class="files-sidebar music-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Playlists"))}</div>
      ${MUSIC_LISTS.map(({ id, label, index }) => sidebarButton("sidebar-row", id, id === list.id, `<i class="music-list-cover" style="--cover:${coverUrl(PLAYLISTS[index].tracks[0].cover)}" aria-hidden="true"></i><span>${escapeHtml(t(label))}</span>`)).join("")}
    </aside>
    <div class="music-main">
      <div class="music-now">
        <div class="music-art" data-track-thumb="${escapeHtml(track.cover)}" style="--cover:${coverUrl(track.cover)}" aria-hidden="true"></div>
        <div class="music-info">
          <h2 data-player-title>${escapeHtml(t(track.title))}</h2>
          <p data-player-subtitle>${escapeHtml(t(track.subtitle))}</p>
          ${renderPlayerSeek()}
          ${renderPlayerControls("music-player-controls")}
        </div>
      </div>
      <div class="music-tracks">${rows.map(({ title, duration, index }, place) => `<button class="music-track ${index === ui.player.index ? "is-active" : ""} ${index === ui.player.index && ui.player.playing ? "is-playing" : ""}" type="button" data-player-track="${index}" aria-pressed="${index === ui.player.index && ui.player.playing}"><i aria-hidden="true"><b>${place + 1}</b><span></span><span></span><span></span></i><strong>${escapeHtml(t(title))}</strong><time>${formatPlayerTime(duration)}</time></button>`).join("")}</div>
    </div>
  </div>`;
}

function terminalInitialLines() {
  return [
    `<p><span class="term-prompt">~/desktop-mockup</span> <span class="term-cmd">npm test</span></p>`,
    `<p class="term-dim">✔ ${escapeHtml(t("initial state has five fixed workspaces"))}</p>`,
    `<p class="term-dim">✔ ${escapeHtml(t("window material follows focus and maximize"))}</p>`,
    `<p class="term-dim">✔ ${escapeHtml(t("dynamic workspaces are cleaned up automatically"))}</p>`,
    `<p><span class="term-ok">${escapeHtml(t("23 passing"))}</span> <span class="term-dim">(80ms)</span></p>`,
    `<p><span class="term-prompt">~/desktop-mockup</span> <span class="term-cmd">npm start</span></p>`,
    `<p class="term-accent">new-desktop-mockup: http://127.0.0.1:4173</p>`,
  ];
}

function renderFastfetchOutput() {
  const swatches = ["#ff5f6d", "#ffd166", "#6ee7b7", "#58a6ff", "#c4b5fd", "#ff78a8"]
    .map((color) => `<i style="background:${color}"></i>`)
    .join("");
  return `<div class="fastfetch-output">
    <pre class="fastfetch-logo" aria-hidden="true">${SHORTHORN_TEXT}</pre>
    <div class="fastfetch-info">
      <div><b>${escapeHtml(currentUser().name.toLowerCase())}</b>@<b>shorthorn</b></div>
      <div class="ff-dim">----------------------------</div>
      <div><b>${escapeHtml(t("OS"))}</b>: ${OS_NAME}</div>
      <div><b>${escapeHtml(t("Version"))}</b>: 6.0 (${OS_BUILD})</div>
      <div><b>${escapeHtml(t("Host"))}</b>: ${MAKER_NAME}</div>
      <div><b>${escapeHtml(t("Shell"))}</b>: zsh 5.9 (mock)</div>
      <div><b>${escapeHtml(t("WM"))}</b>: ${escapeHtml(t("niri-style tiling"))}</div>
      <div><b>${escapeHtml(t("Theme"))}</b>: ${escapeHtml(themeLabel(ui.theme))}</div>
      <div><b>${escapeHtml(t("Terminal"))}</b>: ${escapeHtml(t("Web Terminal"))}</div>
      <div><b>${escapeHtml(t("Packages"))}</b>: 42 (mock)</div>
      <div class="ff-swatch">${swatches}</div>
    </div>
  </div>`;
}

function runTerminalCommand(rawCommand) {
  const command = rawCommand.trim();
  if (command === "fastfetch" || command.startsWith("fastfetch ")) {
    return renderFastfetchOutput();
  }
  const name = command.split(/\s+/)[0] || command;
  return `<p class="term-error">zsh: command not found: ${escapeHtml(name)}</p>`;
}

function renderTerminalLines() {
  const history = ui.terminalHistory
    .map(
      (entry) =>
        `<p><span class="term-prompt">~/desktop-mockup</span> <span class="term-cmd">${escapeHtml(entry.command)}</span></p>${entry.outputHtml}`,
    )
    .join("");
  return `${terminalInitialLines().join("")}${history}
    <form class="terminal-form" data-terminal-form>
      <span class="term-prompt">~/desktop-mockup</span>
      <span class="term-caret-static">❯</span>
      <input class="terminal-input" name="command" type="text" autocomplete="off" spellcheck="false" aria-label="${escapeHtml(t("Terminal command input"))}" placeholder="${escapeHtml(t("try: fastfetch"))}" />
    </form>`;
}

function refreshTerminalWindows() {
  for (const [id, element] of windowEls) {
    const win = state.windows[id];
    if (!win || win.content !== "terminal") continue;
    const body = $(".window-body", element);
    if (body) body.innerHTML = renderTerminalContent();
  }
}

function renderTerminalContent() {
  return `<div class="content content-terminal">
    <div class="terminal-lines" data-terminal-lines>${renderTerminalLines()}</div>
  </div>`;
}

function renderTimerContent() {
  return `<div class="content content-timer">
    <div class="timer-app">
      <span class="eyebrow">${escapeHtml(t("TIMER"))}</span>
      <div class="timer-display" data-timer-display>${ui.timer.seconds}s</div>
      <div class="timer-actions">
        <button class="timer-toggle" type="button" data-timer-action="toggle" aria-label="${escapeHtml(ui.timer.running ? t("Stop timer") : t("Start timer"))}">
          <span data-timer-toggle-icon>${svgIcon(ui.timer.running ? "pause" : "play")}</span>
          <span data-timer-toggle-label>${escapeHtml(ui.timer.running ? t("Stop") : t("Start"))}</span>
        </button>
      </div>
    </div>
  </div>`;
}

function renderMailContent(win) {
  const mailbox = sidebarEntry(win, MAILBOXES);
  return `<div class="content content-mail">
    <aside class="mail-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Mailboxes"))}</div>
      ${MAILBOXES.map(({ id, label, icon, messages }) => sidebarButton("sidebar-row", id, id === mailbox.id, `${svgIcon(icon)}<span>${escapeHtml(t(label))}</span>${id === "inbox" ? `<b>${messages.length}</b>` : ""}`)).join("")}
    </aside>
    <div class="mail-list">
      <div class="mail-list-head"><strong>${escapeHtml(t(mailbox.label))}</strong><span>${escapeHtml(t("{count} messages", { count: mailbox.messages.length }))}</span></div>
      <div class="app-sheet">${mailbox.messages
        .map(
          ({ name, subject, preview, time, color }, index) => `<div class="mail-row ${index === 0 ? "is-active" : ""}">
            <span class="mail-avatar" style="--avatar:${color}"></span>
            <span class="mail-text"><strong>${escapeHtml(t(name))} · ${escapeHtml(t(subject))}</strong><span>${escapeHtml(t(preview))}</span></span>
            <time>${escapeHtml(t(time))}</time>
          </div>`,
        )
        .join("")}</div>
    </div>
  </div>`;
}

function renderCalendarContent() {
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const days = getLanguage() === "ja"
    ? ["月", "火", "水", "木", "金", "土", "日"]
    : ["M", "T", "W", "T", "F", "S", "S"];
  const today = todayDay();
  const { year, month } = ui.calendarMonth || today;
  const first = new Date(year, month, 1);
  const cells = monthDays(year, month, 1).map((day) => {
    const key = dayKey(day);
    const event = CALENDAR_EVENTS[key];
    const isToday = key === dayKey(today);
    return `<span class="cal-cell ${isToday ? "is-today" : ""} ${day.month === month ? "" : "is-muted"}" ${isToday ? 'aria-current="date"' : ""}><b>${day.day}</b>${event ? `<span class="cal-event ${event.tone}">${escapeHtml(t(event.title))}</span>` : ""}</span>`;
  });
  return `<div class="content content-calendar">
    <div class="calendar-head"><div><span class="eyebrow">${escapeHtml(getLanguage() === "ja" ? `${year}年` : String(year))}</span><h2 aria-live="polite">${escapeHtml(first.toLocaleDateString(locale, { month: "long" }))}</h2></div><div class="calendar-nav"><button class="calendar-today" type="button" data-calendar-app="today">${escapeHtml(t("Today"))}</button><button type="button" data-calendar-app="-1" aria-label="${escapeHtml(t("Previous month"))}">${svgIcon("chevronRight", "flip-x")}</button><button type="button" data-calendar-app="1" aria-label="${escapeHtml(t("Next month"))}">${svgIcon("chevronRight")}</button></div></div>
    <div class="calendar-weekdays">${days.map((day) => `<span>${day}</span>`).join("")}</div>
    <div class="calendar-grid app-sheet">${cells.join("")}</div>
  </div>`;
}

// All Calendar windows show the same month.
function showCalendarMonth(month) {
  const from = ui.calendarMonth || todayDay();
  const to = month || todayDay();
  ui.calendarMonth = month;
  const direction = Math.sign((to.year - from.year) * 12 + to.month - from.month);
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "calendar") continue;
    $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
    if (direction && !prefersReducedMotion()) {
      $(".calendar-grid", element).animate(
        [{ opacity: 0, transform: `translateX(${direction * 24}px)` }, { opacity: 1, transform: "none" }],
        { duration: 360, easing: EASE_OUT },
      );
    }
  }
  renderShelves();
}

function renderPhotosContent() {
  return `<div class="content content-photos">
    <div class="photos-head"><div><span class="eyebrow">${escapeHtml(t("MOODBOARD"))}</span><h2>${escapeHtml(t("Glass & gradient"))}</h2></div><span class="photos-count">${escapeHtml(t("12 frames"))}</span></div>
    <div class="photo-grid">
      <i style="--p1:#ff8a6b;--p2:#ff4d8d"></i>
      <i style="--p1:#5eead4;--p2:#3b82f6"></i>
      <i style="--p1:#fde68a;--p2:#fb7185"></i>
      <i style="--p1:#818cf8;--p2:#38bdf8"></i>
      <i style="--p1:#f0abfc;--p2:#7c3aed"></i>
      <i style="--p1:#86efac;--p2:#0d9488"></i>
      <i style="--p1:#fdba74;--p2:#c2410c"></i>
      <i style="--p1:#93c5fd;--p2:#1d4ed8"></i>
    </div>
  </div>`;
}

const HELP_TOPICS = [
  {
    id: "basics",
    icon: "desktop",
    title: "Getting started",
    lead: "Open apps, find anything and make the desktop your own.",
    items: [
      ["search", "Launcher", "Click the pill at the bottom of the screen or press Mod+Space. Type to search apps, windows, clipboards and workspaces; use ↑/↓ to move the selection and Enter to open. Opening an app always starts a new window."],
      ["list", "Lists", "In the launcher, the Window, Clipboard, Workspace and Group lists can be searched. View the Window and Clipboard lists all together, per workspace or per group."],
      ["grip", "Dock", "Hover the pill to show the dock with your favorite apps. Right-click an app in the dock, in the launcher or a window to add it to or remove it from the dock; with no favorites the dock stays hidden."],
      ["monitor", "Status bar", "Workspaces are on the left, the clock and Dynamic Island in the center, and the task tray and Control Center on the right; Settings › Status bar moves them. Press the current workspace for the overview, or the app name for its menu."],
      ["sliders", "Edit controls", "Choose Edit controls in the Control Center, then drag controls to the status bar or the Control Center, rearrange them, or drag them out to remove them. Status bar icons can also be dragged at any time with Mod held."],
      ["eye", "Themes", "Choose Light, Dark or System dark in the Control Center or in Settings › Appearance."],
      ["image", "Wallpaper", "Settings › Appearance offers the standard wallpaper and three loud ones for checking how glass and text look on them."],
      ["sparkle", "Display options", "Settings › Appearance can switch off transparency, effects and animations, each on its own."],
      ["globe", "Language", "Switch between English and Japanese in the Control Center or Settings."],
      ["photos", "Accent color", "Settings › Appearance takes the accent color from the wallpaper, or lets you pick a template or any color."],
    ],
  },
  {
    id: "windows",
    icon: "window",
    title: "Windows and tiling",
    lead: "Windows place themselves side by side. You only decide what stands where.",
    items: [
      ["columns", "Tiled columns", "Windows line up in a horizontal strip of columns. Scroll over the desktop or a title bar to move along the strip."],
      ["eye", "Focus follows the pointer", "Moving the pointer over a window focuses it; no click is needed. Turn this off in Settings › Windows to focus by clicking."],
      ["grid", "Move and stack", "Drag a title bar between columns to move a window, or onto the middle of a column to stack it there."],
      ["maximize", "Resize", "Drag any border. Columns can grow up to the full screen width, and a lone window can extend over the launcher pill."],
      ["window", "Maximize", "The window merges with the status bar. Its window controls appear when the pointer is over the app icon in the status bar."],
      ["monitor", "Picture in picture", "Pin a window as PiP from its app menu to float it above the strip."],
      ["menu", "App menus", "Choose in Settings › Windows where app menus appear: a dropdown, LIM labels in the title bar, or the status bar, shown always or on hover. With the menu off, apps show a menu bar under the title bar."],
      ["slidersVertical", "Tiling adjustments", "The Tiling button in the task tray sets the width of all columns and the window gap, resets all sizes, and switches the workspace to a stacking layout where windows overlap and move freely."],
    ],
  },
  {
    id: "shelves",
    icon: "clipboard",
    title: "Shelves and clipboards",
    lead: "What you put aside stays in sight on the left and right.",
    items: [
      ["archive", "Shelves", "Minimized windows and clipboards rest on the left and right shelves in tilted groups. Hover a group to bring it forward; hover a thumbnail to face it."],
      ["grid", "Groups", "Drag cards between groups or shelves. Long-press a group to select all of its thumbnails, then drag them to move the whole group."],
      ["desktop", "Shelf workspaces", "Hover near a shelf to switch which workspace it shows."],
      ["clipboard", "Clipboard lists", "Click a clipboard card to list its group's clipboards. Drag an entry out, or rest it on the back arrow to return to the groups and drop it into another group."],
      ["eye", "Hidden shelves", "When a window covers a shelf, the shelf hides; move the pointer to the screen edge to reveal it."],
    ],
  },
  {
    id: "workspaces",
    icon: "grid",
    title: "Workspaces",
    lead: "A room for each kind of work, stacked one above the other.",
    items: [
      ["desktop", "Switching", "Click a workspace number in the status bar or press Mod+1–9. The number of the workspace you are in opens the overview."],
      ["grid", "Overview", "Press Mod+Tab, or drag a window or card to the top of the screen, to zoom out to all workspaces. Click a window to go to it, or drag it to another place, workspace or the gap between two. Move or drag to any screen corner to go back."],
      ["plus", "Dynamic workspaces", "Drop something on a new workspace to create one; empty ones clean themselves up."],
    ],
  },
  {
    id: "keys",
    icon: "list",
    title: "Keyboard shortcuts",
    lead: "Everything within reach without leaving the keys.",
  },
];

// Small drawings of the desktop for the help topics.
const HELP_ART = {
  basics: `<rect class="art-glass" x="62" y="26" width="116" height="60" rx="9"/><rect class="art-line" x="76" y="38" width="66" height="7" rx="3.5"/><g class="art-soft"><rect x="76" y="54" width="18" height="18" rx="5"/><rect x="100" y="54" width="18" height="18" rx="5"/><rect x="124" y="54" width="18" height="18" rx="5"/><rect x="148" y="54" width="18" height="18" rx="5"/></g><rect class="art-accent" x="96" y="106" width="48" height="6" rx="3"/>`,
  windows: `<rect class="art-glass" x="16" y="28" width="62" height="78" rx="8"/><rect class="art-main" x="86" y="28" width="76" height="78" rx="8"/><rect class="art-glass" x="170" y="28" width="54" height="36" rx="8"/><rect class="art-glass" x="170" y="70" width="54" height="36" rx="8"/><g class="art-soft"><circle cx="96" cy="38" r="2.5"/><circle cx="104" cy="38" r="2.5"/><circle cx="112" cy="38" r="2.5"/></g>`,
  shelves: `<path class="art-glass" d="M14 30l34 7v26l-34 7z"/><path class="art-main" d="M14 78l34-7v26l-34 7z"/><rect class="art-glass" x="70" y="26" width="100" height="84" rx="8"/><path class="art-glass" d="M226 30l-34 7v26l34 7z"/><path class="art-glass" d="M226 78l-34-7v26l34 7z"/>`,
  workspaces: `<rect class="art-glass" x="72" y="6" width="96" height="34" rx="6"/><rect class="art-main" x="60" y="46" width="120" height="42" rx="7"/><rect class="art-glass" x="72" y="94" width="96" height="34" rx="6"/><g class="art-soft"><rect x="68" y="54" width="32" height="26" rx="4"/><rect x="104" y="54" width="42" height="26" rx="4"/><rect x="150" y="54" width="22" height="26" rx="4"/></g>`,
  keys: `<rect class="art-main" x="36" y="42" width="66" height="46" rx="9"/><rect class="art-glass" x="112" y="42" width="42" height="46" rx="9"/><rect class="art-glass" x="164" y="42" width="42" height="46" rx="9"/><path class="art-stroke" d="M140 65h-14m6-6-6 6 6 6M178 65h14m-6-6 6 6-6 6"/><text x="69" y="70" text-anchor="middle">Mod</text>`,
};

// Key names within a help text become key caps.
function helpText(text) {
  return escapeHtml(text).replace(/Mod(?:\+(?:Space|Tab|Ctrl|Shift|\d(?:[–-]\d)?|\?|[A-Z\[\],=−]))*|↑\/↓|←\/→|\bEnter\b/g, (keys) =>
    keys.split("+").map((key) => `<kbd>${key}</kbd>`).join(""));
}

function renderHelpContent(win) {
  const topic = sidebarEntry(win, HELP_TOPICS);
  const next = HELP_TOPICS[HELP_TOPICS.indexOf(topic) + 1];
  const body = topic.items
    ? `<div class="help-cards">${topic.items
        .map(([icon, title, text]) => `<article class="help-card"><span class="help-card-icon">${svgIcon(icon)}</span><h3>${escapeHtml(t(title))}</h3><p>${helpText(t(text))}</p></article>`)
        .join("")}</div>`
    : `<div class="help-keys">${niriShortcutGroups()
        .map((group) => `<section><h3>${escapeHtml(group.title)}</h3><dl class="app-sheet">${group.items
          .map(({ keys, label }) => `<div><dt>${escapeHtml(label)}</dt><dd>${keys.map((key) => `<kbd>${escapeHtml(key)}</kbd>`).join("")}</dd></div>`)
          .join("")}</dl></section>`)
        .join("")}</div>`;
  return `<div class="content content-help">
    <aside class="settings-sidebar help-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Help"))}</div>
      ${HELP_TOPICS.map(({ id, icon, title }) => sidebarButton("sidebar-row", id, id === topic.id, `${svgIcon(icon)}<span>${escapeHtml(t(title))}</span>`)).join("")}
    </aside>
    <div class="settings-pane help-pane">
      <header class="help-hero"><div><h2>${escapeHtml(t(topic.title))}</h2><p>${escapeHtml(t(topic.lead))}</p></div><svg class="help-art" viewBox="0 0 240 134" aria-hidden="true">${HELP_ART[topic.id]}</svg></header>
      ${body}
      ${next ? `<button class="help-next" type="button" data-sidebar-entry="${next.id}"><span>${escapeHtml(t("Next"))}</span><strong>${escapeHtml(t(next.title))}</strong>${svgIcon("chevronRight")}</button>` : ""}
    </div>
  </div>`;
}

function menuModeLabel(mode) {
  if (mode === "lim") return "LIM";
  if (mode === "dropdown") return t("Dropdown");
  if (mode === "statusbar") return t("Status bar");
  return t("Off");
}

// Sections of the Settings sidebar.
const SETTINGS_SECTIONS = [
  { id: "appearance", label: "Appearance", icon: "sliders", title: "Materials", rows: () => `
    <div class="setting-row"><span><strong>${escapeHtml(t("Theme"))}</strong><small>${escapeHtml(t("Light, dark, or a dark system UI with light app windows."))}</small></span><span class="menu-mode-segment theme-segment" role="group" aria-label="${escapeHtml(t("Theme"))}">${THEME_MODES
        .map(
          (mode) =>
            `<button class="menu-mode-option ${ui.theme === mode ? "is-active" : ""}" type="button" data-theme-mode="${mode}" aria-pressed="${ui.theme === mode}">${escapeHtml(themeLabel(mode))}</button>`,
        )
        .join("")}</span></div>
    <div class="setting-row"><span><strong>${escapeHtml(t("Wallpaper"))}</strong><small>${escapeHtml(t("The vivid ones and the test chart show how glass and text hold up on a loud background."))}</small></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(t("Wallpaper"))}">${WALLPAPERS
        .map(
          ({ id, label }) =>
            `<button class="menu-mode-option ${ui.wallpaper === id ? "is-active" : ""}" type="button" data-wallpaper-choice="${id}" aria-pressed="${ui.wallpaper === id}">${escapeHtml(t(label))}</button>`,
        )
        .join("")}</span></div>
    <div class="setting-row setting-row-wide"><span><strong>${escapeHtml(t("Accent color"))}</strong><small>${escapeHtml(t("Take it from the wallpaper, pick a template or choose your own."))}</small></span>${accentSettingMarkup()}</div>
    ${displayOptionRow("transparency", "Transparency", "Glass lets the desktop show through. When off, bars, menus and panels are solid.")}
    ${displayOptionRow("effects", "Effects", "The light under the pointer, refraction at the rim of the glass, and glows.")}
    ${displayOptionRow("animations", "Animations", "Movement when things open, close and change place.")}
    <div class="setting-row"><span><strong>${escapeHtml(t("Language"))}</strong><small>${escapeHtml(t("Switch interface language between English and Japanese."))}</small></span>${languageSwitcherMarkup()}</div>` },
  { id: "windows", label: "Windows", icon: "window", title: "Windows and menus", rows: () => `
    ${displayOptionRow("opaqueUnfocused", "Opaque unfocused", "Quiet windows turn solid when they lose focus. When off, they stay glass.")}
    <div class="setting-row"><span><strong>${escapeHtml(t("App menu"))}</strong><small>${escapeHtml(t("Choose a dropdown chevron, Ubuntu-style LIM, a status bar menu, or turn it off (apps then show a menu bar)."))}</small></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(t("App menu style"))}">${State.APP_MENU_MODES
        .map(
          (mode) =>
            `<button class="menu-mode-option ${state.appMenuMode === mode ? "is-active" : ""}" type="button" data-menu-mode="${mode}" aria-pressed="${state.appMenuMode === mode}">${escapeHtml(menuModeLabel(mode))}</button>`,
        )
        .join("")}</span></div>
    <div class="setting-row ${["lim", "statusbar"].includes(state.appMenuMode) ? "" : "is-unavailable"}"><span><strong>${escapeHtml(t("Show menus"))}</strong><small>${escapeHtml(t("For LIM and the status bar menu: always beside the title, or in its place while the pointer is over the bar."))}</small></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(t("Show menus"))}">${State.APP_MENU_REVEALS
        .map(
          (reveal) =>
            `<button class="menu-mode-option ${state.appMenuReveal === reveal ? "is-active" : ""}" type="button" data-menu-reveal="${reveal}" aria-pressed="${state.appMenuReveal === reveal}" ${["lim", "statusbar"].includes(state.appMenuMode) ? "" : "disabled"}>${escapeHtml(reveal === "hover" ? t("On hover") : t("Always"))}</button>`,
        )
        .join("")}</span></div>
    <div class="setting-row"><span><strong>${escapeHtml(t("Focus under the pointer"))}</strong><small>${escapeHtml(t("Move the pointer over a window to focus it. When off, click a window to focus it."))}</small></span><button class="mock-toggle ${ui.focusFollowsPointer ? "is-on" : ""}" type="button" role="switch" data-focus-follows aria-checked="${ui.focusFollowsPointer}" aria-label="${escapeHtml(t("Focus under the pointer"))}"></button></div>
    <div class="setting-row"><span><strong>${escapeHtml(t("Window gap"))}</strong><small>${escapeHtml(t("Space between tiled windows. Columns expand to fill the free area."))}</small></span><label class="setting-slider"><input type="range" min="0" max="24" step="1" value="${ui.tilingGap}" data-tiling-gap aria-label="${escapeHtml(t("Window gap"))}" /><output>${ui.tilingGap}px</output></label></div>` },
  { id: "statusbar", label: "Status bar", icon: "monitor", title: "Contents and places", rows: () => `
    <div class="setting-row"><span><strong>${escapeHtml(t("App name"))}</strong><small>${escapeHtml(t("How the focused app is shown. A click on it opens its menu."))}</small></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(t("App name"))}">${[["full", "Icon and title"], ["name", "Name only"], ["icon", "Icon only"]]
        .map(([display, label]) => `<button class="menu-mode-option ${ui.appNameDisplay === display ? "is-active" : ""}" type="button" data-app-name-display="${display}" aria-pressed="${ui.appNameDisplay === display}">${escapeHtml(t(label))}</button>`)
        .join("")}</span></div>
    ${State.STATUS_PARTS.map((part) => {
      const name = t({ app: "Place of the app name" }[part] || STATUS_PART_META[part].label);
      return `<div class="setting-row"><span><strong>${escapeHtml(name)}</strong></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(name)}">${[["left", "Left"], ["center", "Center"], ["right", "Right"]]
        .map(([zone, label]) => {
          const active = ui.customization.status[zone].includes(part);
          return `<button class="menu-mode-option ${active ? "is-active" : ""}" type="button" data-status-place="${part}:${zone}" aria-pressed="${active}">${escapeHtml(t(label))}</button>`;
        })
        .join("")}</span></div>`;
    }).join("")}
    <p class="setting-note">${escapeHtml(t("Edit controls in the Control Center also lets you drag them into any order."))}</p>` },
  { id: "desktop", label: "Desktop", icon: "desktop", title: "Shelves and overview", rows: () => `
    <div class="setting-row"><span><strong>${escapeHtml(t("Overview background"))}</strong><small>${escapeHtml(t("What shows behind the workspaces in the overview."))}</small></span><span class="menu-mode-segment" role="group" aria-label="${escapeHtml(t("Overview background"))}">${[["blur", "Blurred wallpaper"], ["plain", "Solid color"]]
        .map(
          ([mode, label]) =>
            `<button class="menu-mode-option ${ui.overviewBackdrop === mode ? "is-active" : ""}" type="button" data-overview-backdrop-choice="${mode}" aria-pressed="${ui.overviewBackdrop === mode}">${escapeHtml(t(label))}</button>`,
        )
        .join("")}</span></div>
    <div class="setting-row"><span><strong>${escapeHtml(t("Shelf tilt"))}</strong><small>${escapeHtml(t("Left and right shelves lean toward the center."))}</small></span><label class="setting-slider"><input type="range" min="0" max="${MAX_SHELF_TILT}" step="1" value="${ui.shelfTilt}" data-shelf-tilt aria-label="${escapeHtml(t("Shelf tilt"))}" /><output>${ui.shelfTilt}°</output></label></div>` },
  { id: "notifications", label: "Notifications", icon: "bell", title: "Alerts and badge", rows: () => `
    <div class="setting-row"><span><strong>${escapeHtml(t("Do Not Disturb"))}</strong><small>${escapeHtml(t("The same as Focus in the Control Center: hides the badge while it is on."))}</small></span><button class="mock-toggle ${ui.control.focus ? "is-on" : ""}" type="button" role="switch" data-focus-mode aria-checked="${ui.control.focus}" aria-label="${escapeHtml(t("Do Not Disturb"))}"></button></div>
    ${displayOptionRow("notificationBadge", "Badge in the status bar", "A red dot beside the Control Center icon marks new notifications.")}` },
  { id: "sound", label: "Sound", icon: "volume", title: "Sounds of the system", rows: () => `
    ${soundOptionRow("systemSounds", "System sounds", "Starting up, signing in, notifications and errors. The volume is in the Control Center.")}
    ${soundOptionRow("gameSound", "Game sound", "Music and sounds of Sloppy Burger.")}
    <div class="setting-row sound-row"><span><strong>${escapeHtml(t("Listen"))}</strong></span><span class="sound-samples">${Object.entries(SYSTEM_SOUNDS)
      .map(([name, { label }]) => `<button class="setting-reset is-plain" type="button" data-sound-sample="${name}">${escapeHtml(t(label))}</button>`)
      .join("")}</span></div>` },
  { id: "about", label: "About", icon: "help", title: OS_NAME, rows: () => `
    <div class="setting-row about-row">${shorthornMark()}<span>${osName()}<small>${escapeHtml(t("Evaluation copy"))} ${OS_BUILD}</small></span></div>
    <div class="setting-row"><span><strong>${escapeHtml(t("Reset mockup"))}</strong><small>${escapeHtml(t("Puts windows, shelves and settings back to the initial state."))}</small></span><button class="setting-reset" type="button" data-mockup-reset>${escapeHtml(t("Reset"))}</button></div>` },
];

function renderSettingsContent(win) {
  const section = sidebarEntry(win, SETTINGS_SECTIONS);
  return `<div class="content content-settings">
    <aside class="settings-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Settings"))}</div>
      ${SETTINGS_SECTIONS.map(({ id, label, icon }) => sidebarButton("sidebar-row", id, id === section.id, `${svgIcon(icon)}<span>${escapeHtml(t(label))}</span>`)).join("")}
    </aside>
    <div class="settings-pane">
      <span class="eyebrow">${escapeHtml(t(section.label).toUpperCase())}</span>
      <h2>${escapeHtml(t(section.title))}</h2>
      <div class="app-sheet">${section.rows()}</div>
    </div>
  </div>`;
}

function renderClipboardStage() {
  els.clipboardStage.hidden = true;
  els.clipboardStage.innerHTML = "";
}

function dockFavorites() {
  return ui.customization.dock || [];
}

function renderLauncherDock() {
  // With no favorites left the dock is hidden and never opens.
  const empty = dockFavorites().length === 0;
  els.launcherDock.hidden = empty;
  els.launcherZone.classList.toggle("is-dock-empty", empty);
  if (empty) els.launcherZone.classList.remove("is-dock-open");
  els.launcherDock.innerHTML = dockFavorites().map((appId, index) => {
    const app = APPS[appId];
    if (!app) return "";
    return `<button class="dock-item" type="button" data-dock-app="${appId}" style="--dock-index:${index};--app-color:${app.color}" aria-label="${escapeHtml(t("Open {name}", { name: appName(appId) }))}" title="${escapeHtml(appName(appId))}">
      ${appIcon(appId, "dock-app-icon")}
      <span class="dock-reflection" aria-hidden="true"></span>
    </button>`;
  }).join("");
}

// ↑/↓ move the selection to the row above/below: in the list one item, in
// the grid view the item in the same column of the previous/next row.
function launcherVerticalIndex(index, step, count) {
  const wrap = (value) => (value + count) % count;
  if (ui.launcherView !== "grid") return wrap(index + step);
  const items = [...els.launcherResults.querySelectorAll("[data-result-index]")];
  const current = items.find((item) => Number(item.dataset.resultIndex) === index);
  if (!current) return wrap(index + step);
  const box = current.getBoundingClientRect();
  const centerX = box.left + box.width / 2;
  const candidates = items
    .map((item) => ({ index: Number(item.dataset.resultIndex), rect: item.getBoundingClientRect() }))
    .filter(({ rect }) => (step > 0 ? rect.top > box.top + box.height / 2 : rect.bottom < box.bottom - box.height / 2));
  if (!candidates.length) return wrap(index + step);
  const rowTop = step > 0
    ? Math.min(...candidates.map(({ rect }) => rect.top))
    : Math.max(...candidates.map(({ rect }) => rect.top));
  const row = candidates.filter(({ rect }) => Math.abs(rect.top - rowTop) < 4);
  row.sort((a, b) => Math.abs(a.rect.left + a.rect.width / 2 - centerX) - Math.abs(b.rect.left + b.rect.width / 2 - centerX));
  return row[0].index;
}

function defaultLauncherResults() {
  const results = [];
  for (const app of Object.values(APPS)) {
    results.push({
      id: `app:${app.id}`,
      type: "app",
      targetId: app.id,
      title: appName(app.id),
      subtitle: t("Application"),
      icon: app.glyph,
      color: app.color,
      action: { type: "app", appId: app.id },
    });
  }

  const windows = Object.values(state.windows);
  const openWindows = windows.filter((win) => win.open).length;
  results.push(
    {
      id: "panel:windows",
      type: "panel",
      panel: "windows",
      title: t("Window list"),
      subtitle: t("{count} windows · {open} open", { count: windows.length, open: openWindows }),
      icon: "window",
      color: "#8fb8ff",
      action: { type: "panel", panel: "windows" },
    },
    {
      id: "panel:clipboards",
      type: "panel",
      panel: "clipboards",
      title: t("Clipboard list"),
      subtitle: t("{count} clipboards", { count: Object.keys(state.clipboards).length }),
      icon: "clipboard",
      color: "#ffd166",
      action: { type: "panel", panel: "clipboards" },
    },
    {
      id: "panel:workspaces",
      type: "panel",
      panel: "workspaces",
      title: t("Workspace list"),
      subtitle: t("{count} workspaces", { count: state.workspaces.length }),
      icon: "grid",
      color: "#8fb8ff",
      action: { type: "panel", panel: "workspaces" },
    },
    {
      id: "panel:groups",
      type: "panel",
      panel: "groups",
      title: t("Group list"),
      subtitle: t("{count} groups", { count: Object.keys(state.groups).length }),
      icon: "columns",
      color: "#b8f2e4",
      action: { type: "panel", panel: "groups" },
    },
  );

  for (const workspace of state.workspaces.slice(0, 5)) {
    results.push({
      id: `workspace:${workspace.id}`,
      type: "workspace",
      targetId: workspace.id,
      title: workspaceName(workspace.name),
      subtitle: t("{count} groups", { count: State.getWorkspaceGroupCount(state, workspace.id) }),
      icon: "grid",
      color: "#8fb8ff",
      action: { type: "workspace", workspaceId: workspace.id },
    });
  }

  results.push(
    {
      id: "action:workspace-overview",
      type: "action",
      title: t("Workspace overview"),
      subtitle: t("All workspaces with live previews"),
      icon: "grid",
      color: "#8fb8ff",
      action: { type: "workspace-overview" },
    },
    {
      id: "action:desktop",
      type: "action",
      title: state.showDesktop ? t("Restore windows") : t("Show desktop"),
      subtitle: t("Desktop action"),
      icon: "desktop",
      color: "#9aa4b2",
      action: { type: "desktop" },
    },
    {
      id: "action:new-workspace",
      type: "action",
      title: t("New workspace"),
      subtitle: t("Desktop action"),
      icon: "plus",
      color: "#8fb8ff",
      action: { type: "new-workspace" },
    },
    ...SESSION_ACTIONS.map(({ id, label, icon }) => ({
      id: `action:${id}`,
      type: "action",
      title: t(label),
      subtitle: t("Session"),
      icon,
      color: "#9aa4b2",
      action: { type: "session", session: id },
    })),
    {
      id: "action:reset",
      type: "action",
      title: t("Reset mockup"),
      subtitle: t("Desktop action"),
      icon: "shuffle",
      color: "#ff9270",
      action: { type: "reset" },
    },
  );

  return results;
}

const LAUNCHER_PANEL_TEXT = {
  windows: { title: "Window list", placeholder: "Search windows…", empty: "No windows match this search." },
  clipboards: { title: "Clipboard list", placeholder: "Search clipboards…", empty: "No clipboards match this search." },
  workspaces: { title: "Workspace list", placeholder: "Search workspaces…", empty: "No workspaces match this search." },
  groups: { title: "Group list", placeholder: "Search groups…", empty: "No groups match this search." },
};

// Panels whose rows can be viewed all together, per workspace or per group.
const LAUNCHER_GROUPABLE_PANELS = new Set(["windows", "clipboards"]);
const LAUNCHER_GROUPINGS = ["all", "workspace", "group"];

function shelfGroupLabel(side, number) {
  return t("{shelf} · Group {number}", {
    shelf: side === "right" ? t("Right shelf") : t("Left shelf"),
    number,
  });
}

function workspaceLabel(workspaceId) {
  const workspace = State.getWorkspaceById(state, workspaceId);
  return workspace ? workspaceName(workspace.name) : "";
}

function launcherSectionLabel(section, mode) {
  if (section.kind === "workspace") return workspaceLabel(section.workspaceId);
  if (section.kind === "group") {
    return `${workspaceLabel(section.workspaceId)} · ${shelfGroupLabel(section.side, section.number)}`;
  }
  if (section.kind === "none") return mode === "group" ? t("Not in a group") : t("No workspace");
  return "";
}

// Splits panel rows into labelled sections for the current view. Returns
// the rows in section order plus one header per section (at its first row).
function launcherSectionedResults(panel, results) {
  let mode = "all";
  if (panel === "groups") mode = "workspace";
  else if (LAUNCHER_GROUPABLE_PANELS.has(panel)) mode = ui.launcherGrouping;
  if (mode === "all") return { results, headers: new Map() };
  const entries = results.map((result) => ({
    type: result.type === "group" ? "group" : result.type,
    id: result.targetId,
    workspaceId: result.workspaceId,
    result,
  }));
  let sections;
  if (panel === "groups") {
    const byWorkspace = new Map();
    for (const entry of entries) {
      if (!byWorkspace.has(entry.workspaceId)) {
        byWorkspace.set(entry.workspaceId, { key: entry.workspaceId, kind: "workspace", workspaceId: entry.workspaceId, entries: [] });
      }
      byWorkspace.get(entry.workspaceId).entries.push(entry);
    }
    sections = [...byWorkspace.values()];
  } else {
    sections = State.sectionListEntries(state, entries, mode);
  }
  const ordered = [];
  const headers = new Map();
  for (const section of sections) {
    headers.set(ordered.length, { label: launcherSectionLabel(section, mode), count: section.entries.length });
    for (const entry of section.entries) ordered.push(entry.result);
  }
  return { results: ordered, headers };
}

function launcherPanelResults(panel) {
  if (panel === "workspaces") {
    return state.workspaces.map((workspace) => {
      const windows = Object.values(state.windows).filter((win) => win.workspaceId === workspace.id);
      const clips = Object.values(state.clipboards).filter((clip) => clip.workspaceId === workspace.id);
      const parts = [
        t("{count} groups", { count: State.getWorkspaceGroupCount(state, workspace.id) }),
        t("{count} windows", { count: windows.length }),
        t("{count} clipboards", { count: clips.length }),
      ];
      if (workspace.id === state.activeWorkspaceId) parts.unshift(t("Current"));
      return {
        id: `workspace:${workspace.id}`,
        type: "workspace",
        targetId: workspace.id,
        title: workspaceName(workspace.name),
        subtitle: parts.join(" · "),
        icon: "grid",
        color: "#8fb8ff",
        action: { type: "workspace", workspaceId: workspace.id },
      };
    });
  }
  if (panel === "groups") {
    return State.getOrderedGroups(state).map(({ group, workspaceId, side, number }) => {
      const windows = group.items.filter((item) => item.type === "window" && state.windows[item.id]);
      const clipCount = group.items.filter((item) => item.type === "clipboard" && state.clipboards[item.id]).length;
      const appNames = [...new Set(windows.map((item) => appName(state.windows[item.id].appId)))];
      const parts = [];
      if (appNames.length) parts.push(appNames.join(", "));
      if (clipCount) parts.push(t("{count} clipboards", { count: clipCount }));
      parts.push(workspaceLabel(workspaceId));
      return {
        id: `group:${group.id}`,
        type: "group",
        targetId: group.id,
        workspaceId,
        title: shelfGroupLabel(side, number),
        subtitle: parts.filter(Boolean).join(" · "),
        icon: windows.length ? "window" : "clipboard",
        color: windows.length ? "#8fb8ff" : "#ffd166",
        action: { type: "group", groupId: group.id },
      };
    });
  }
  if (panel === "windows") {
    return Object.values(state.windows)
      .slice()
      .sort(
        (a, b) =>
          Number(Boolean(b.open)) - Number(Boolean(a.open)) ||
          (a.workspaceId || "").localeCompare(b.workspaceId || "") ||
          a.title.localeCompare(b.title),
      )
      .map((win) => {
        const app = APPS[win.appId];
        const workspace = state.workspaces.find((entry) => entry.id === win.workspaceId);
        const status = win.open
          ? t("Open")
          : Object.values(state.groups).some((group) =>
              group.items.some((item) => item.type === "window" && item.id === win.id),
            )
            ? t("On shelf")
            : t("Closed");
        return {
          id: `window:${win.id}`,
          type: "window",
          targetId: win.id,
          appId: win.appId,
          title: windowTitle(win.title),
          subtitle: `${status}${workspace ? ` · ${workspaceName(workspace.name)}` : ""}`,
          icon: app?.glyph || "window",
          color: app?.color || "#9aa4b2",
          action: { type: "window", windowId: win.id },
        };
      });
  }
  if (panel === "clipboards") {
    return Object.values(state.clipboards)
      .slice()
      .sort(
        (a, b) =>
          (a.workspaceId || "").localeCompare(b.workspaceId || "") ||
          a.title.localeCompare(b.title),
      )
      .map((clip) => {
        const workspace = state.workspaces.find((entry) => entry.id === clip.workspaceId);
        const text = clipText(clip);
        return {
          id: `clipboard:${clip.id}`,
          type: "clipboard",
          targetId: clip.id,
          title: text.title,
          subtitle: `${text.source} · ${t(clip.kind)}${workspace ? ` · ${workspaceName(workspace.name)}` : ""}`,
          icon: clipboardKindIcon(clip.kind),
          color: clip.color,
          action: { type: "clipboard", clipboardId: clip.id },
        };
      });
  }
  return [];
}

function launcherResultIcon(result) {
  let appId = null;
  if (result.type === "app" || result.type === "new-window") {
    appId = result.targetId || result.action?.appId || null;
  } else if (result.type === "window") {
    appId =
      result.appId ||
      state.windows[result.targetId]?.appId ||
      state.windows[result.action?.windowId]?.appId ||
      null;
  }
  if (result.type === "group") {
    const group = state.groups[result.targetId];
    const firstWindow = group?.items.find((item) => item.type === "window" && state.windows[item.id]);
    appId = firstWindow ? state.windows[firstWindow.id].appId : null;
  }
  if (appId && APPS[appId]) {
    return `<span class="result-icon result-icon-app" style="--result-color:${APPS[appId].color}">${appIcon(appId)}</span>`;
  }
  if (result.type === "clipboard") {
    const clip = state.clipboards[result.targetId || result.action?.clipboardId];
    const image = clipboardImageUrl(clip);
    if (image) {
      return `<span class="result-icon result-icon-image"><img src="${escapeHtml(image)}" alt="" draggable="false" /></span>`;
    }
  }
  return `<span class="result-icon" style="--result-color:${result.color || "#9aa4b2"}">${svgIcon(result.icon || "window")}</span>`;
}

function renderLauncherPalette() {
  if (!ui.launcherOpen) {
    // While the palette shrinks back into the pill it stays on screen; the
    // morph hides it (and shows the pill again) when it finishes.
    if (ui.launcherMorph?.closing) return;
    els.launcherPalette.hidden = true;
    els.launcherZone.classList.remove("is-launcher-open");
    return;
  }
  const opening = els.launcherPalette.hidden || Boolean(ui.launcherMorph?.closing);
  els.launcherPalette.hidden = false;
  els.launcherZone.classList.add("is-launcher-open");
  if (opening) morphLauncher("open");
  const panel = ui.launcherPanel;
  const query = ui.launcherQuery.trim();
  let results;
  let sectionHeaders = new Map();
  if (panel) {
    const all = launcherPanelResults(panel);
    const lower = query.toLowerCase();
    const filtered = lower
      ? all.filter((result) =>
          `${result.title} ${result.subtitle || ""}`.toLowerCase().includes(lower),
        )
      : all;
    ({ results, headers: sectionHeaders } = launcherSectionedResults(panel, filtered));
  } else {
    results = query ? State.searchState(state, ui.launcherQuery) : defaultLauncherResults();
  }
  ui.launcherResults = results;
  if (ui.launcherActiveIndex >= results.length) {
    ui.launcherActiveIndex = Math.max(0, results.length - 1);
  }
  document.querySelectorAll("[data-launcher-view]").forEach((button) => {
    const active = button.dataset.launcherView === ui.launcherView;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const panelText = panel ? LAUNCHER_PANEL_TEXT[panel] : null;
  els.launcherInput.placeholder = panelText
    ? t(panelText.placeholder)
    : t("Search apps, windows, clipboards, workspaces…");

  if (panel) {
    els.launcherAi.hidden = true;
    els.launcherAi.innerHTML = "";
  } else {
    els.launcherAi.hidden = !ui.aiResponse && !ui.aiOpen;
    if (ui.aiResponse) {
      els.launcherAi.innerHTML = `<div class="ai-answer">
        <div class="ai-answer-head">${svgIcon("sparkle")} <span>${escapeHtml(t("Mock AI"))}</span><small>${escapeHtml(t("deterministic"))}</small></div>
        <p>${escapeHtml(t(ui.aiResponse))}</p>
      </div>`;
    } else {
      els.launcherAi.innerHTML = `<div class="ai-suggestions">
        <span class="ai-suggestions-label">${svgIcon("sparkle")} ${escapeHtml(t("Mock AI"))}</span>
        <button type="button" data-ai-suggestion="Organize my windows and clipboards">${escapeHtml(t("Organize shelves"))}</button>
        <button type="button" data-ai-suggestion="How does focus mode feel?">${escapeHtml(t("Focus mode"))}</button>
        <button type="button" data-ai-suggestion="Explain workspaces">${escapeHtml(t("Workspaces"))}</button>
      </div>`;
    }
  }

  els.launcherResults.classList.toggle("is-grid", ui.launcherView === "grid");
  const backButton = panel
    ? `<button class="palette-back" type="button" data-launcher-back aria-label="${escapeHtml(t("Back"))}" title="${escapeHtml(t("Back"))}">${svgIcon("chevronRight", "flip-x")}</button>`
    : "";
  const groupingLabels = { all: t("All"), workspace: t("By workspace"), group: t("By group") };
  const groupingBar = panel && LAUNCHER_GROUPABLE_PANELS.has(panel)
    ? `<div class="palette-grouping" role="group" aria-label="${escapeHtml(t("View"))}">${LAUNCHER_GROUPINGS.map((mode) => {
        const active = ui.launcherGrouping === mode;
        return `<button type="button" class="${active ? "is-active" : ""}" data-launcher-grouping="${mode}" aria-pressed="${active}">${escapeHtml(groupingLabels[mode])}</button>`;
      }).join("")}</div>`
    : "";
  const emptyHint = panelText ? t(panelText.empty) : t("Try an app, a workspace, or ask the mock AI.");
  // The back button and the list's view options live in the search row.
  if (els.launcherBackSlot) els.launcherBackSlot.innerHTML = backButton;
  const aiShown = Boolean(ui.aiResponse || ui.aiOpen);
  const aiButton = panel
    ? ""
    : `<button class="palette-ai-button ${aiShown ? "is-active" : ""}" type="button" data-launcher-ai aria-expanded="${aiShown}" aria-controls="launcher-ai" title="${escapeHtml(t("Ask mock AI"))}">${svgIcon("sparkle")}<span>${escapeHtml(t("Mock AI"))}</span></button>`;
  if (els.launcherTools) els.launcherTools.innerHTML = aiButton + groupingBar;
  els.launcherPalette.classList.toggle("is-in-panel", Boolean(panel));
  els.launcherResults.innerHTML =
    (results.length
      ? results
          .map((result, index) => {
            const active = index === ui.launcherActiveIndex;
            const header = sectionHeaders.get(index);
            const headerHtml = header
              ? `<div class="palette-section" role="presentation"><span>${escapeHtml(header.label)}</span><small>${header.count}</small></div>`
              : "";
            return headerHtml + `<button class="result-row ${active ? "is-active" : ""} result-kind-${result.type}" type="button" role="option" aria-selected="${active}" data-result-index="${index}">
              ${launcherResultIcon(result)}
              <span class="result-text"><strong>${escapeHtml(result.title)}</strong><span>${escapeHtml(result.subtitle || "")}</span></span>
              <span class="result-type">${escapeHtml(resultTypeLabel(result.type))}</span>
              ${active ? `<span class="result-enter">↵</span>` : ""}
            </button>`;
          })
          .join("")
      : `<div class="palette-empty">${svgIcon("search")}<strong>${escapeHtml(t("No matches"))}</strong><span>${escapeHtml(emptyHint)}</span></div>`);

  const activeRow = $(".result-row.is-active", els.launcherResults);
  if (activeRow) activeRow.scrollIntoView({ block: "nearest" });
}

function resultTypeLabel(type) {
  return (
    {
      app: t("App"),
      window: t("Window"),
      "new-window": t("New"),
      clipboard: t("Clip"),
      workspace: t("Space"),
      action: t("Action"),
      panel: t("List"),
      group: t("Group"),
    }[type] || t("Item")
  );
}

// ---------- Workspace overview (niri-style) ----------
// Every workspace is drawn at full size on one vertical track (wallpaper,
// windows and shelves where they are on the desktop) and the track zooms
// out. It is entered with a drag to the top of the screen (ui.dragOverview)
// or opened to browse (ui.workspaceOverviewOpen); leaving zooms back into
// the active workspace, after which the overlay is removed.
const OVERVIEW_ZOOM_MS = 440;
// Dragging: how long the pointer rests at the top/bottom edge per workspace
// step, and how long after opening the corners start to work.
const OVERVIEW_EDGE_ZONE = 56;
const OVERVIEW_EDGE_STEP_MS = 480;
const OVERVIEW_CORNER_DELAY_MS = 350;

const overview = {
  // Position (in overviewSlots) of the workspace in the middle.
  index: 0,
  selectedWindowId: null,
  origin: null,
  scenes: new Map(),
  // Strip scroll of workspaces scrolled in the overview.
  scrolls: new Map(),
  renderedActiveId: null,
  renderedOrder: [],
  openedAt: 0,
  closeTimer: null,
  pointer: null,
  pointerTimer: null,
  cornerArmed: false,
  edgeArmed: false,
  edgeStepAt: 0,
  // Where a dropped window was let go, so it glides from there.
  dropRect: null,
  wheel: 0,
  wheelAt: 0,
  wheelStepAt: 0,
};

function overviewActive() {
  return ui.dragOverview || ui.workspaceOverviewOpen;
}

function overviewViewport() {
  return { width: window.innerWidth || 1440, height: window.innerHeight || 900 };
}

// The workspaces plus the empty one at the end that creates a new workspace.
function overviewSlots() {
  return [...state.workspaces.map((workspace) => workspace.id), "new"];
}

function overviewActiveIndex() {
  return Math.max(0, state.workspaces.findIndex((workspace) => workspace.id === state.activeWorkspaceId));
}

// Layout of any workspace as it would be on screen. A window being dragged
// is taken out, so the others close up like in niri.
function overviewWorkspaceLayout(workspaceId) {
  const draggedId = ui.drag?.kind === "window" ? ui.drag.windowId : null;
  const windows = draggedId
    ? { ...state.windows, [draggedId]: { ...state.windows[draggedId], open: false } }
    : state.windows;
  const open = Object.values(windows)
    .filter((win) => win.open && win.workspaceId === workspaceId)
    .sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
  const layout = computeTiledLayout({ ...state, windows, activeWorkspaceId: workspaceId, showDesktop: false });
  const active = workspaceId === state.activeWorkspaceId;
  const focusedId = active && open.some((win) => win.id === state.focusedWindowId)
    ? state.focusedWindowId
    : open[open.length - 1]?.id || null;
  let scroll = layout.maxScroll;
  if (overview.scrolls.has(workspaceId)) scroll = overview.scrolls.get(workspaceId);
  else if (active && ui.tilingWorkspace === workspaceId) scroll = ui.tilingScroll;
  else if (layout.positions.has(focusedId)) scroll = scrollToRevealColumn(layout, layout.positions.get(focusedId), scroll);
  return { open, layout, active, focusedId, scroll: clamp(scroll, layout.minScroll, layout.maxScroll) };
}

function createOverviewScene(workspaceId) {
  const scene = document.createElement("section");
  scene.className = "overview-workspace";
  scene.dataset.overviewWorkspace = workspaceId;
  scene.setAttribute("role", "button");
  scene.tabIndex = 0;
  const wallpaper = document.querySelector(".wallpaper").cloneNode(true);
  scene.innerHTML = `<div class="overview-label"></div><div class="overview-screen"></div><div class="overview-content"></div>`;
  scene.querySelector(".overview-screen").append(wallpaper);
  if (workspaceId === "new") {
    scene.classList.add("is-new");
    scene.querySelector(".overview-screen").insertAdjacentHTML("beforeend", `<span class="overview-new-icon">${svgIcon("plus")}</span>`);
  }
  return scene;
}

function overviewWindowElement(win, view) {
  const element = createWindowElement(win);
  delete element.dataset.windowId;
  element.dataset.overviewWindow = win.id;
  element.setAttribute("role", "button");
  element.tabIndex = 0;
  for (const child of element.children) child.inert = true;
  const position = win.pinned ? null : view.layout.positions.get(win.id);
  const focused = view.active && win.id === view.focusedId;
  const maximized = view.active && state.maximizedWindowId === win.id;
  element.dataset.material = focused ? "refracting" : "opaque";
  element.dataset.focused = String(focused);
  element.classList.toggle("is-focused", focused);
  element.classList.toggle("is-tiled", Boolean(position));
  element.classList.toggle("is-pinned", Boolean(win.pinned));
  element.classList.toggle("is-maximized", maximized);
  element.classList.toggle("is-overview-selected", overview.selectedWindowId === win.id);
  const box = position ? { ...position, x: position.x + view.scroll } : win;
  element.style.left = `${box.x}px`;
  element.style.top = `${box.y}px`;
  element.style.width = `${box.width}px`;
  element.style.height = `${box.height}px`;
  element.style.zIndex = String(win.pinned ? pinnedZIndex(win) : position ? 11 : 11 + stackingRank(win));
  return element;
}

function overviewShelfElement(workspaceId, side) {
  const shelf = document.createElement("div");
  shelf.className = `shelf shelf-${side} overview-shelf`;
  const groups = shelfVisibleGroups(workspaceId, side);
  shelf.innerHTML = `<div class="shelf-scroll"><div class="shelf-groups">${groups.map((group) => renderShelfGroup(group, side, null)).join("")}</div></div>`;
  return shelf;
}

// Must run while the track is not scaled: the shelf layout measures rects.
function syncOverviewScene(scene, workspaceId, index) {
  const name = workspaceId === "new" ? t("New workspace") : workspaceName(State.getWorkspaceById(state, workspaceId).name);
  scene.style.transform = `translateY(${index * overviewPitch(overviewViewport().height)}px)`;
  scene.classList.toggle("is-active", workspaceId === state.activeWorkspaceId);
  scene.setAttribute("aria-label", workspaceId === "new" ? t("Create and open a new workspace") : t("Switch to {name}", { name }));
  scene.querySelector(".overview-label").innerHTML = `<span>${escapeHtml(name)}</span>`;
  const content = scene.querySelector(".overview-content");
  content.replaceChildren();
  if (workspaceId === "new") return;
  const view = overviewWorkspaceLayout(workspaceId);
  content.append(...view.open.map((win) => overviewWindowElement(win, view)));
  if (view.active && state.maximizedWindowId) return;

  const entering = ui.shelfEnteringKeys;
  ui.shelfEnteringKeys = new Set();
  const shelves = ["left", "right"].map((side) => overviewShelfElement(workspaceId, side));
  ui.shelfEnteringKeys = entering;
  content.append(...shelves);
  const dragged = new Set((ui.drag?.items || []).map((item) => `${item.groupId}:${item.id}`));
  for (const shelf of shelves) {
    evenShelfGroupSpacing(shelf.querySelector(".shelf-scroll"));
    updateShelfFade(shelf.querySelector(".shelf-scroll"));
    // Not part of the real shelves: other code looks those up by these ids.
    for (const group of shelf.querySelectorAll(".shelf-group")) group.removeAttribute("data-group-id");
    for (const card of shelf.querySelectorAll(".shelf-card")) {
      card.classList.toggle("is-drag-source", dragged.has(`${card.dataset.groupId}:${card.dataset.itemId}`));
      card.dataset.overviewItem = card.dataset.itemId;
      card.dataset.overviewGroup = card.dataset.groupId;
      card.removeAttribute("data-item-id");
      card.removeAttribute("data-group-id");
      card.tabIndex = -1;
    }
    for (const footer of shelf.querySelectorAll(".group-footer")) footer.inert = true;
  }
}

function overviewWindowRects() {
  const rects = new Map();
  for (const element of els.workspaceOverlay.querySelectorAll("[data-overview-window]")) {
    rects.set(element.dataset.overviewWindow, element.getBoundingClientRect());
  }
  if (overview.dropRect) rects.set(overview.dropRect.id, overview.dropRect.rect);
  overview.dropRect = null;
  return rects;
}

// Windows glide from where they were drawn before to their new place.
function animateOverviewWindows(before) {
  if (prefersReducedMotion()) return;
  for (const element of els.workspaceOverlay.querySelectorAll("[data-overview-window]:not(.is-maximized)")) {
    const from = before.get(element.dataset.overviewWindow);
    const to = element.getBoundingClientRect();
    if (!from?.width || !to.width || !element.offsetWidth) continue;
    const scale = to.width / element.offsetWidth;
    const dx = (from.left - to.left) / scale;
    const dy = (from.top - to.top) / scale;
    if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(from.width - to.width) < 1 && Math.abs(from.height - to.height) < 1) continue;
    element.animate(
      [
        { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: OVERVIEW_ZOOM_MS, easing: EASE_OUT },
    );
  }
}

function overviewTrackTransform(zoom) {
  const { x, y, scale } = overviewTransform({ ...overviewViewport(), index: overview.index, zoom });
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function moveOverviewTrack() {
  const track = els.workspaceOverlay.querySelector(".overview-track");
  if (track) track.style.transform = overviewTrackTransform(overviewActive() ? OVERVIEW_ZOOM : 1);
}

function removeOverview() {
  window.clearTimeout(overview.closeTimer);
  overview.closeTimer = null;
  overview.scenes.clear();
  overview.scrolls.clear();
  overview.renderedOrder = [];
  overview.selectedWindowId = null;
  els.app.classList.remove("is-overview", "is-overview-closing");
  els.workspaceOverlay.classList.remove("is-overview-overlay");
  els.workspaceOverlay.hidden = true;
  els.workspaceOverlay.innerHTML = "";
}

function renderWorkspaceOverlay() {
  if (!overviewActive() && overview.closeTimer === null) {
    if (!els.workspaceOverlay.hidden) removeOverview();
    return;
  }
  const overlay = els.workspaceOverlay;
  let track = overlay.querySelector(".overview-track");
  const fresh = !track;
  if (fresh) {
    overlay.hidden = false;
    overlay.classList.add("is-overview-overlay");
    els.app.classList.add("is-overview");
    overlay.innerHTML = `<div class="overview-track"><div class="overview-insert" aria-hidden="true"></div></div>
      ${["top-left", "top-right", "bottom-left", "bottom-right"].map((corner) => `<span class="overview-corner" data-corner="${corner}" aria-hidden="true"></span>`).join("")}
      <div class="overview-hint"></div>`;
    track = overlay.querySelector(".overview-track");
    const backdrop = document.createElement("div");
    backdrop.className = "overview-backdrop";
    backdrop.append(document.querySelector(".wallpaper").cloneNode(true));
    overlay.prepend(backdrop);
  }
  overlay.querySelector(".overview-hint").textContent = ui.drag
    ? t("Drop on a workspace or between two · drag to a screen corner to go back")
    : t("Scroll to change workspace · drag windows to move them · Esc or a screen corner goes back");

  const slots = overviewSlots();
  const before = overviewWindowRects();
  const matrix = fresh ? null : new DOMMatrix(getComputedStyle(track).transform);
  const centredId = overview.renderedOrder[overview.index];
  if (fresh || !overviewActive() || overview.renderedActiveId !== state.activeWorkspaceId) {
    overview.index = overviewActiveIndex();
  } else {
    const kept = slots.indexOf(centredId);
    overview.index = kept >= 0 ? kept : clamp(overview.index, 0, slots.length - 1);
  }
  overview.renderedActiveId = state.activeWorkspaceId;

  track.style.transition = "none";
  track.style.transform = "none";
  for (const [id, scene] of overview.scenes) {
    if (slots.includes(id)) continue;
    scene.remove();
    overview.scenes.delete(id);
  }
  slots.forEach((id, index) => {
    let scene = overview.scenes.get(id);
    if (!scene) {
      scene = createOverviewScene(id);
      overview.scenes.set(id, scene);
      track.append(scene);
    }
    syncOverviewScene(scene, id, index);
  });
  if (matrix) {
    // Workspaces added or removed above shift the others: keep the picture
    // still by moving the track the other way.
    if (slots.includes(centredId)) {
      const shift = slots.indexOf(centredId) - overview.renderedOrder.indexOf(centredId);
      matrix.f -= shift * overviewPitch(overviewViewport().height) * matrix.a;
    }
    track.style.transform = matrix.toString();
    animateOverviewWindows(before);
  } else {
    track.style.transform = overviewTrackTransform(1);
  }
  overview.renderedOrder = slots;
  void track.offsetWidth;
  track.style.transition = "";
  moveOverviewTrack();
  renderOverviewTarget();
}

// Marks the drop target: the workspace, and where in it a tiled window will
// go, or the gap where a new workspace will be inserted.
function renderOverviewTarget() {
  const insert = els.workspaceOverlay.querySelector(".overview-insert");
  if (!insert) return;
  const target = ui.dragOverview || ui.drag?.fromOverview ? ui.dragTarget : null;
  for (const [id, scene] of overview.scenes) {
    scene.classList.toggle("is-drop-target", target?.workspaceId === id && !Number.isInteger(target.index));
  }
  const { width, height } = overviewViewport();
  const pitch = overviewPitch(height);
  let rect = null;
  if (Number.isInteger(target?.index)) {
    const thickness = (pitch - height) * 0.5;
    rect = { x: 0, y: target.index * pitch - (pitch - height + thickness) / 2, width, height: thickness };
  } else if (target?.tile) {
    const view = overviewWorkspaceLayout(target.workspaceId);
    rect = insertHintRect(view.layout, target.tile, view.scroll);
    if (rect) rect.y += overview.renderedOrder.indexOf(target.workspaceId) * pitch;
  }
  insert.classList.toggle("is-visible", Boolean(rect));
  if (!rect) return;
  insert.style.left = `${rect.x}px`;
  insert.style.top = `${rect.y}px`;
  insert.style.width = `${rect.width}px`;
  insert.style.height = `${rect.height}px`;
}

function overviewDropTarget(x, y, drag) {
  const viewport = overviewViewport();
  if (screenCornerAt(x, y, viewport.width, viewport.height)) return null;
  const slots = overviewSlots();
  const hit = overviewHit({ ...viewport, index: overview.index, count: slots.length }, x, y);
  if (!hit) return null;
  if (hit.type === "between") return { type: "workspace", workspaceId: "new", index: hit.index };
  const workspaceId = slots[hit.index];
  const target = { type: "workspace", workspaceId };
  if (workspaceId === "new") return target;
  if (drag.kind === "window") {
    target.point = { x: hit.x, y: hit.y };
    if (!state.windows[drag.windowId]?.pinned && State.getWorkspaceLayout(state, workspaceId) === "tiling") {
      const view = overviewWorkspaceLayout(workspaceId);
      target.tile = computeTileDropTarget(view.layout, null, hit.x, hit.y, view.scroll);
    }
  } else if (hit.x < viewport.width / 3) {
    target.side = "left";
  } else if (hit.x > (viewport.width * 2) / 3) {
    target.side = "right";
  }
  return target;
}

function stepOverview(step) {
  const next = clamp(overview.index + step, 0, overviewSlots().length - 1);
  if (next === overview.index) return false;
  overview.index = next;
  if (overview.selectedWindowId) {
    overview.selectedWindowId = null;
    renderOverviewSelection();
  }
  moveOverviewTrack();
  return true;
}

function renderOverviewSelection() {
  for (const element of els.workspaceOverlay.querySelectorAll("[data-overview-window]")) {
    element.classList.toggle("is-overview-selected", element.dataset.overviewWindow === overview.selectedWindowId);
  }
}

function stepOverviewWindow(step) {
  const workspaceId = overviewSlots()[overview.index];
  if (workspaceId === "new") return;
  const view = overviewWorkspaceLayout(workspaceId);
  const ids = [...view.layout.tiled, ...view.open.filter((win) => !view.layout.positions.has(win.id))].map((win) => win.id);
  if (!ids.length) return;
  const current = ids.indexOf(overview.selectedWindowId || view.focusedId);
  overview.selectedWindowId = ids[clamp(current + step, 0, ids.length - 1)];
  const position = view.layout.positions.get(overview.selectedWindowId);
  if (position) setOverviewScroll(workspaceId, scrollToRevealColumn(view.layout, position, view.scroll));
  renderOverviewSelection();
}

function setOverviewScroll(workspaceId, scroll) {
  const { layout } = overviewWorkspaceLayout(workspaceId);
  const next = clamp(scroll, layout.minScroll, layout.maxScroll);
  overview.scrolls.set(workspaceId, next);
  for (const element of overview.scenes.get(workspaceId)?.querySelectorAll("[data-overview-window].is-tiled") || []) {
    const position = layout.positions.get(element.dataset.overviewWindow);
    if (position) element.style.left = `${position.x + next}px`;
  }
}

function handleOverviewWheel(event) {
  event.preventDefault();
  if (!overviewActive()) return;
  const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
  if (horizontal) {
    const slots = overviewSlots();
    const hit = overviewHit({ ...overviewViewport(), index: overview.index, count: slots.length }, event.clientX, event.clientY);
    const workspaceId = hit?.type === "workspace" ? slots[hit.index] : null;
    if (!workspaceId || workspaceId === "new") return;
    const delta = event.deltaX || event.deltaY;
    setOverviewScroll(workspaceId, overviewWorkspaceLayout(workspaceId).scroll - delta / OVERVIEW_ZOOM);
    return;
  }
  // One workspace per wheel notch; touchpads add up to a notch.
  const now = performance.now();
  if (now - overview.wheelAt > 260) overview.wheel = 0;
  overview.wheel += event.deltaMode ? event.deltaY * 40 : event.deltaY;
  if (Math.abs(overview.wheel) < 50) {
    overview.wheelAt = now;
    return;
  }
  if (now - overview.wheelStepAt < 160) return;
  stepOverview(Math.sign(overview.wheel));
  overview.wheel = 0;
  overview.wheelAt = now;
  overview.wheelStepAt = now;
}

// Shared by both ways in. Reopening while it zooms back in just reverses it.
function beginOverview() {
  window.clearTimeout(overview.closeTimer);
  overview.closeTimer = null;
  els.app.classList.remove("is-overview-closing");
  overview.origin = { workspaceId: state.activeWorkspaceId, windowId: state.focusedWindowId };
  overview.openedAt = performance.now();
  overview.cornerArmed = false;
  overview.edgeArmed = false;
  overview.pointer = null;
  overview.pointerTimer = window.setInterval(watchOverviewPointer, 50);
}

function endOverview() {
  if (!overviewActive()) return false;
  ui.dragOverview = false;
  ui.workspaceOverviewOpen = false;
  overview.selectedWindowId = null;
  window.clearInterval(overview.pointerTimer);
  els.app.classList.remove("is-drag-overview");
  els.app.classList.add("is-overview-closing");
  window.clearTimeout(overview.closeTimer);
  overview.closeTimer = window.setTimeout(removeOverview, prefersReducedMotion() ? 0 : OVERVIEW_ZOOM_MS);
  return true;
}

function openWorkspaceOverview() {
  closeLauncher();
  closePopover();
  closeContextMenu();
  hideWorkspacePeek();
  hideShelfWorkspaceSwitch();
  beginOverview();
  ui.workspaceOverviewOpen = true;
  renderWorkspaceOverlay();
}

function closeWorkspaceOverview() {
  return ui.workspaceOverviewOpen && endOverview();
}

// Back to the workspace and window the overview was opened from.
function returnFromOverview() {
  const { origin } = overview;
  if (!closeWorkspaceOverview()) return;
  overview.scrolls.clear();
  let next = State.setActiveWorkspace(state, origin.workspaceId);
  const win = next.windows[origin.windowId];
  if (next !== state && win?.open && win.workspaceId === origin.workspaceId) {
    next = State.focusWindow(next, win.id);
  }
  if (!commit(next)) renderWorkspaceOverlay();
}

// Zooms into a workspace, or into one of its windows.
function activateFromOverview(workspaceId, windowId = null) {
  if (workspaceId === "new") {
    createAndSwitchWorkspace();
    return;
  }
  if (overview.scrolls.has(workspaceId) && workspaceId === state.activeWorkspaceId) {
    ui.tilingScroll = overview.scrolls.get(workspaceId);
    ui.tilingScrollTarget = ui.tilingScroll;
  }
  overview.scrolls.clear();
  ui.peekSuppressUntil = Date.now() + 400;
  closeWorkspaceOverview();
  const next = windowId ? State.focusWindow(state, windowId) : State.setActiveWorkspace(state, workspaceId);
  if (!commit(next)) render();
}

function handleOverviewKeydown(event) {
  if (!ui.workspaceOverviewOpen || ui.drag) return false;
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    stepOverview(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    stepOverviewWindow(event.key === "ArrowRight" ? 1 : -1);
  } else if (event.key === "Enter" || event.key === " ") {
    const windowId = document.activeElement?.closest?.("[data-overview-window]")?.dataset.overviewWindow;
    const scene = document.activeElement?.closest?.("[data-overview-workspace]");
    activateFromOverview(
      scene?.dataset.overviewWorkspace || overviewSlots()[overview.index],
      windowId || (scene ? null : overview.selectedWindowId),
    );
  } else {
    return false;
  }
  event.preventDefault();
  return true;
}

function trackOverviewPointer(event) {
  overview.pointer = { x: event.clientX, y: event.clientY };
  watchOverviewPointer();
}

// Follows the pointer while the overview is open, also when it rests: a
// screen corner leads back to the windows, and a drag that stays at the top
// or bottom edge moves on to the next workspace.
function watchOverviewPointer() {
  if (!overviewActive() || !overview.pointer) return;
  const { x, y } = overview.pointer;
  const { width, height } = overviewViewport();
  const now = performance.now();
  const corner = screenCornerAt(x, y, width, height);
  for (const mark of els.workspaceOverlay.querySelectorAll(".overview-corner")) {
    mark.classList.toggle("is-hot", mark.dataset.corner === corner);
  }
  if (corner) {
    if (overview.cornerArmed && now - overview.openedAt > OVERVIEW_CORNER_DELAY_MS) leaveOverviewAtCorner();
    return;
  }
  overview.cornerArmed = true;
  if (!ui.drag) return;
  const edge = y <= OVERVIEW_EDGE_ZONE ? -1 : y >= height - OVERVIEW_EDGE_ZONE ? 1 : 0;
  if (!edge) {
    overview.edgeArmed = true;
    overview.edgeStepAt = now;
  } else if (overview.edgeArmed && now - overview.edgeStepAt > OVERVIEW_EDGE_STEP_MS) {
    overview.edgeStepAt = now;
    if (stepOverview(edge)) {
      ui.dragTarget = overviewDropTarget(x, y, ui.drag);
      renderOverviewTarget();
    }
  }
}

function leaveOverviewAtCorner() {
  const drag = ui.drag;
  if (ui.dragOverview) {
    // The drag goes on over the normal desktop. Letting go in the corner
    // puts everything back where it was.
    drag.atReturnCorner = true;
    drag.overviewLatched = true;
    ui.dragTarget = null;
    endOverview();
    renderWorkspaceOverlay();
    return;
  }
  if (drag?.fromOverview) finishDrag();
  returnFromOverview();
}

// Dragging inside the browsing overview: windows and shelf cards move to
// another place or workspace and the overview stays open.
function startOverviewDrag(event) {
  const scene = event.target.closest("[data-overview-workspace]");
  const windowElement = event.target.closest("[data-overview-window]");
  const card = event.target.closest("[data-overview-item]");
  if (!scene || (!windowElement && !card)) return;
  event.preventDefault();
  let drag = null;
  // The drag can end early, at a screen corner.
  const running = () => drag !== null && ui.drag === drag;
  const movePointer = (moveEvent) => {
    if (windowElement) {
      const ghost = els.dragLayer.firstElementChild;
      ghost.style.left = `${moveEvent.clientX}px`;
      ghost.style.top = `${moveEvent.clientY}px`;
    } else {
      positionGhost(moveEvent);
    }
  };
  trackPointer(event, {
    onStart: (startEvent) => {
      if (windowElement) {
        const rect = windowElement.getBoundingClientRect();
        const grab = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        drag = {
          kind: "window",
          windowId: windowElement.dataset.overviewWindow,
          fromOverview: true,
          grabOffset: { x: grab.x / OVERVIEW_ZOOM, y: grab.y / OVERVIEW_ZOOM },
        };
        els.dragLayer.innerHTML = `<div class="overview-ghost"></div>`;
        const ghost = els.dragLayer.firstElementChild;
        ghost.style.transform = `translate(${-grab.x}px, ${-grab.y}px) scale(${OVERVIEW_ZOOM})`;
        const clone = windowElement.cloneNode(true);
        clone.style.left = "0px";
        clone.style.top = "0px";
        if (clone.classList.contains("is-maximized")) {
          clone.classList.remove("is-maximized");
          clone.style.width = `${windowElement.offsetWidth}px`;
          clone.style.height = `${windowElement.offsetHeight}px`;
        }
        ghost.append(clone);
      } else {
        const item = { type: card.dataset.itemKind, id: card.dataset.overviewItem };
        const groupId = card.dataset.overviewGroup;
        drag = {
          kind: "item",
          item,
          items: [{ ...item, groupId }],
          sourceGroupId: groupId,
          fromOverview: true,
        };
      }
      ui.drag = drag;
      if (card && !windowElement) {
        const ghost = createThumbnailGhost(card, "is-item-ghost", "", {
          shelfSide: card.closest(".shelf-right") ? "right" : "left",
        });
        ghost.dataset.itemKind = drag.item.type;
        positionGhost(startEvent);
        anchorGhostToGrab(ghost, card, startEvent);
      }
      els.app.classList.add("is-dragging");
      renderWorkspaceOverlay();
    },
    onMove: (moveEvent) => {
      if (!running()) return;
      movePointer(moveEvent);
      trackOverviewPointer(moveEvent);
      if (!running()) return;
      ui.dragTarget = overviewDropTarget(moveEvent.clientX, moveEvent.clientY, drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      if (!running()) return;
      const target = overviewDropTarget(endEvent.clientX, endEvent.clientY, drag);
      if (windowElement) rememberOverviewDrop(drag.windowId, els.dragLayer.querySelector(".window"));
      finishDrag();
      if (!target) return;
      if (drag.kind === "window") applyWindowDrop(drag, target);
      else applyItemDrop(drag, target);
    },
    onCancel: () => {
      if (!running()) return;
      if (windowElement) rememberOverviewDrop(drag.windowId, els.dragLayer.querySelector(".window"));
      finishDrag();
    },
  });
}

function rememberOverviewDrop(id, element) {
  if (element) overview.dropRect = { id, rect: element.getBoundingClientRect() };
}

function niriShortcutGroups() {
  return [
    {
      title: t("Workspaces"),
      items: [
        { keys: ["Mod", "1–9"], label: t("Focus workspace 1–9") },
        { keys: ["Mod", "PgUp / PgDn"], label: t("Focus workspace up / down") },
        { keys: ["Mod", "Ctrl", "1–9"], label: t("Move window to workspace 1–9") },
        { keys: ["Mod", "Ctrl", "PgUp / PgDn"], label: t("Move window to previous / next workspace") },
        { keys: ["Mod", "Tab"], label: t("Toggle workspace overview") },
        { keys: ["Mod", "Space"], label: t("Toggle launcher") },
      ],
    },
    {
      title: t("Window focus"),
      items: [
        { keys: ["Mod", "← / →"], label: t("Focus column left / right") },
        { keys: ["Mod", "Home / End"], label: t("Focus first / last column") },
        { keys: ["Mod", "↑ / ↓"], label: t("Focus window up / down in column") },
        { keys: ["Mod", "Shift", "G"], label: t("Switch between floating and tiled focus") },
      ],
    },
    {
      title: t("Window actions"),
      items: [
        { keys: ["Mod", "Ctrl", "← / →"], label: t("Move column left / right") },
        { keys: ["Mod", "Ctrl", "Home / End"], label: t("Move column to first / last") },
        { keys: ["Mod", "Ctrl", "↑ / ↓"], label: t("Move window up / down in column") },
        { keys: ["Mod", "[ / ]"], label: t("Consume or expel window left / right") },
        { keys: ["Mod", ","], label: t("Consume window into column") },
        { keys: ["Mod", "P"], label: t("Expel window from column") },
        { keys: ["Mod", "F"], label: t("Maximize / restore window") },
        { keys: ["Mod", "Shift", "F"], label: t("Fullscreen window") },
        { keys: ["Mod", "G"], label: t("Toggle floating (PiP)") },
        { keys: ["Mod", "C"], label: t("Close window") },
      ],
    },
    {
      title: t("Window size"),
      items: [
        { keys: ["Mod", "− / ="], label: t("Decrease / increase column width") },
        { keys: ["Mod", "D"], label: t("Cycle column width preset") },
        { keys: ["Mod", "Shift", "− / ="], label: t("Decrease / increase floating window height") },
        { keys: ["Mod", "J"], label: t("Center focused column") },
        { keys: ["Mod", "Shift", "/"], label: t("Show keyboard shortcuts") },
      ],
    },
  ];
}

function renderShortcutOverlay() {
  if (!els.shortcutOverlay) return;
  if (!ui.shortcutOverlayOpen) {
    els.shortcutOverlay.hidden = true;
    els.shortcutOverlay.querySelector(".shortcut-panel").innerHTML = "";
    return;
  }
  els.shortcutOverlay.hidden = false;
  const panel = els.shortcutOverlay.querySelector(".shortcut-panel");
  panel.innerHTML = `<header class="shortcut-head">
      <span class="eyebrow">${escapeHtml(t("KEYBOARD SHORTCUTS"))}</span>
      <strong>${escapeHtml(t("Window operations (niri-style)"))}</strong>
      <span class="shortcut-note">${escapeHtml(t("Mod = Meta/Super key · Esc closes"))}</span>
      <button class="panel-close" type="button" data-close-shortcuts aria-label="${escapeHtml(t("Close keyboard shortcuts"))}">${svgIcon("x")}</button>
    </header>
    <div class="shortcut-groups">
      ${niriShortcutGroups()
        .map(
          (group) => `<section class="shortcut-group">
            <h3>${escapeHtml(group.title)}</h3>
            ${group.items
              .map(
                (item) => `<div class="shortcut-row">
                  <span class="shortcut-keys">${item.keys.map((key) => `<kbd>${escapeHtml(key)}</kbd>`).join("")}</span>
                  <span class="shortcut-label">${escapeHtml(item.label)}</span>
                </div>`,
              )
              .join("")}
          </section>`,
        )
        .join("")}
    </div>`;
}

function openShortcutOverlay() {
  closeLauncher();
  closePopover();
  closeContextMenu();
  if (closeWorkspaceOverview()) renderWorkspaceOverlay();
  ui.shortcutOverlayOpen = true;
  renderShortcutOverlay();
}

function closeShortcutOverlay() {
  if (!ui.shortcutOverlayOpen) return false;
  ui.shortcutOverlayOpen = false;
  dismissPopup(els.shortcutOverlay);
  renderShortcutOverlay();
  return true;
}

function toggleShortcutOverlay() {
  if (ui.shortcutOverlayOpen) closeShortcutOverlay();
  else openShortcutOverlay();
}

function renderDropTargetHighlight() {
  $$(".is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
  renderOverviewTarget();
  const target = ui.dragTarget;
  if (!target) return;
  if (target.element) target.element.classList.add("is-drop-target");
}

function workspacePeekItems(workspaceId) {
  const items = [];
  for (const side of ["left", "right"]) {
    for (const group of State.getShelfGroups(state, workspaceId, side)) {
      for (const item of group.items) {
        if (item.type === "window") {
          const win = state.windows[item.id];
          const app = APPS[win?.appId];
          if (win && app) {
            items.push({
              kind: "window",
              title: windowTitle(win.title),
              appId: win.appId,
              icon: app.glyph,
              color: app.color,
            });
          }
        } else if (item.type === "clipboard") {
          const clip = state.clipboards[item.id];
          if (clip) {
            items.push({
              kind: "clipboard",
              title: clipText(clip).title,
              icon: clipboardKindIcon(clip.kind),
              color: clip.color,
            });
          }
        }
      }
    }
  }
  return items;
}

function showWorkspacePeek(workspaceId, anchor) {
  const workspace = State.getWorkspaceById(state, workspaceId);
  if (!workspace || !anchor) return;
  ui.peekWorkspaceId = workspaceId;
  const index = state.workspaces.findIndex((entry) => entry.id === workspaceId) + 1;
  const groups = State.getWorkspaceGroupCount(state, workspaceId);
  const items = workspacePeekItems(workspaceId);
  const preview = items.length
    ? items
        .slice(0, 8)
        .map(
          (item) => `<span class="peek-item ${item.kind === "clipboard" ? "is-clip" : ""}">
            ${
              item.kind === "window" && item.appId
                ? appIcon(item.appId, "peek-app-icon")
                : `<span class="peek-item-icon" style="--peek-color:${item.color}">${svgIcon(item.icon)}</span>`
            }
            <span class="peek-item-title">${escapeHtml(item.title)}</span>
          </span>`,
        )
        .join("")
    : `<span class="peek-empty">${escapeHtml(t("No windows or clipboards yet"))}</span>`;
  const more = items.length > 8 ? `<span class="peek-more">${escapeHtml(t("+{count} more", { count: items.length - 8 }))}</span>` : "";

  els.workspacePeek.hidden = false;
  els.workspacePeek.innerHTML = `<div class="workspace-peek-head">
      <span class="workspace-peek-index">${index}</span>
      <span class="workspace-peek-name">${escapeHtml(workspaceName(workspace.name))}</span>
      ${workspace.dynamic ? `<span class="workspace-badge">${escapeHtml(t("dynamic"))}</span>` : ""}
    </div>
    <div class="workspace-peek-meta">${escapeHtml(t("{groups} · {items}{active}", { groups: t("{count} groups", { count: groups }), items: t("{count} items", { count: items.length }), active: workspaceId === state.activeWorkspaceId ? ` · ${t("Active")}` : "" }))}</div>
    <div class="workspace-peek-items">${preview}${more}</div>
    <div class="workspace-peek-foot">${escapeHtml(t("Click to switch · drop cards on a chip to move them"))}</div>`;

  const rect = anchor.getBoundingClientRect();
  const width = els.workspacePeek.offsetWidth;
  const height = els.workspacePeek.offsetHeight;
  const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.left - 8));
  let top = rect.bottom + 8;
  if (top + height > window.innerHeight - 8) {
    top = Math.max(8, rect.top - height - 8);
  }
  els.workspacePeek.style.left = `${left}px`;
  els.workspacePeek.style.top = `${top}px`;
}

function hideWorkspacePeek() {
  if (!els.workspacePeek) return;
  ui.peekWorkspaceId = null;
  dismissPopup(els.workspacePeek);
  els.workspacePeek.hidden = true;
  els.workspacePeek.innerHTML = "";
}

function hideShelfWorkspaceSwitch() {
  window.clearTimeout(ui.shelfWorkspaceSwitchTimer);
  ui.shelfWorkspaceSwitchTimer = null;
  ui.shelfWorkspaceSwitchVisible = false;
  if (!els.shelfWorkspaceSwitch) return;
  els.shelfWorkspaceSwitch.hidden = true;
  els.shelfWorkspaceSwitch.innerHTML = "";
  delete els.shelfWorkspaceSwitch.dataset.stateKey;
}

function scheduleShelfWorkspaceSwitchHide(delay = 900) {
  window.clearTimeout(ui.shelfWorkspaceSwitchTimer);
  ui.shelfWorkspaceSwitchTimer = window.setTimeout(() => {
    ui.shelfWorkspaceSwitchTimer = null;
    hideShelfWorkspaceSwitch();
  }, delay);
}

function renderShelfWorkspaceSwitchContent(side) {
  const total = state.workspaces.length;
  const currentId = shelfWorkspaceId(side);
  const activeIndex = Math.max(
    0,
    state.workspaces.findIndex((workspace) => workspace.id === currentId),
  );
  const previous = state.workspaces[(activeIndex - 1 + total) % total];
  const next = state.workspaces[(activeIndex + 1) % total];
  const current = state.workspaces[activeIndex] || state.workspaces[0];
  const key = `${currentId}:${side}`;
  if (els.shelfWorkspaceSwitch.dataset.stateKey !== key) {
    els.shelfWorkspaceSwitch.dataset.stateKey = key;
    els.shelfWorkspaceSwitch.innerHTML = `
      <button class="shelf-ws-arrow is-prev" type="button" data-shelf-ws-step="-1" aria-label="${escapeHtml(t("Previous shelf workspace"))}" title="${escapeHtml(workspaceName(previous.name))}">${svgIcon("chevronRight", "flip-x")}</button>
      <span class="shelf-ws-current">${escapeHtml(workspaceName(current.name))}</span>
      <button class="shelf-ws-arrow is-next" type="button" data-shelf-ws-step="1" aria-label="${escapeHtml(t("Next shelf workspace"))}" title="${escapeHtml(workspaceName(next.name))}">${svgIcon("chevronRight")}</button>`;
  }
}

function cycleShelfWorkspace(side, step, options = {}) {
  if (!step || (side !== "left" && side !== "right")) return;
  const total = state.workspaces.length;
  if (total < 2) return;
  const currentId = shelfWorkspaceId(side);
  const index = Math.max(
    0,
    state.workspaces.findIndex((workspace) => workspace.id === currentId),
  );
  const next = state.workspaces[(index + step + total) % total];
  if (!next || next.id === currentId) return;
  ui.shelfWorkspace = { ...ui.shelfWorkspace, [side]: next.id };
  if (ui.shelfClipboard?.side === side) ui.shelfClipboard = null;
  ui.selection.clear();
  ui.shelfSuppressEnter = true;
  renderShelves();
  triggerShelfFlip([side]);
  if (options.keepVisible) {
    els.shelfWorkspaceSwitch.hidden = false;
    ui.shelfWorkspaceSwitchVisible = true;
    renderShelfWorkspaceSwitchContent(side);
    scheduleShelfWorkspaceSwitchHide(1600);
  } else {
    hideShelfWorkspaceSwitch();
  }
}

function shelfThumbnailNear(shelf, x, y) {
  if (!shelf) return null;
  for (const card of shelf.querySelectorAll(".shelf-card")) {
    const rect = card.getBoundingClientRect();
    if (
      x >= rect.left - 14 &&
      x <= rect.right + 14 &&
      y >= rect.top - 14 &&
      y <= rect.bottom + 14
    ) {
      return card;
    }
  }
  return null;
}

// The part of a group that is actually drawn: its cards and the icon row,
// rather than the padded group box.
// Distance of the switcher from the status bar and from the screen bottom.
const SHELF_SWITCH_GAP = 6;
const SHELF_SWITCH_BOTTOM = 22;

// The switcher has two fixed places per shelf: at the very top and at the
// very bottom. It shows at the end nearer to the pointer, for a pointer near
// a thumbnail or at the place of the switcher itself.
const SHELF_SWITCH_REACH = 44;
function showShelfWorkspaceSwitch(shelf, x, y) {
  if (!els.shelfWorkspaceSwitch || state.workspaces.length < 2 || ui.drag) return;
  if (!shelf) return;
  const shelfRect = shelf.getBoundingClientRect();
  const barBottom = els.statusbar?.getBoundingClientRect().bottom || 42;
  const atSwitch =
    x >= shelfRect.left && x <= shelfRect.right &&
    ((y >= barBottom && y <= barBottom + SHELF_SWITCH_REACH) || y >= window.innerHeight - SHELF_SWITCH_BOTTOM - SHELF_SWITCH_REACH);
  if (ui.popover || (!atSwitch && !shelfThumbnailNear(shelf, x, y))) {
    if (ui.shelfWorkspaceSwitchVisible && !ui.shelfWorkspaceSwitchTimer) scheduleShelfWorkspaceSwitchHide();
    return;
  }
  window.clearTimeout(ui.shelfWorkspaceSwitchTimer);
  ui.shelfWorkspaceSwitchTimer = null;
  const side = shelf.dataset.side;
  const element = els.shelfWorkspaceSwitch;
  renderShelfWorkspaceSwitchContent(side);
  element.dataset.side = side;
  element.hidden = false;
  ui.shelfWorkspaceSwitchVisible = true;
  const atTop = y < shelfRect.top + shelfRect.height / 2;
  const top = atTop
    ? barBottom + SHELF_SWITCH_GAP
    : window.innerHeight - SHELF_SWITCH_BOTTOM - element.offsetHeight;
  element.dataset.placement = atTop ? "top" : "bottom";
  // It spans the full shelf width.
  element.style.width = `${Math.round(shelfRect.width)}px`;
  element.style.left = `${Math.round(shelfRect.left)}px`;
  element.style.top = `${Math.round(top)}px`;
}

function headAction(action, icon, label) {
  const text = escapeHtml(t(label));
  return `<button type="button" data-popover-action="${action}" aria-label="${text}" title="${text}">${svgIcon(icon)}</button>`;
}

// Which permissions are in use now: a pill with just their icons, to the right
// of the task tray. On a press it grows into a popup, like the Dynamic Island, with the apps that use them.
function permissionListMarkup() {
  const used = State.permissionsInUse(state, PERMISSIONS_ITEMS);
  if (!used.length) return "";
  const open = ui.permissionsOpen;
  const title = escapeHtml(t("Permissions in use"));
  const icons = used.map(({ icon, title: name }) => `<i title="${escapeHtml(t(name))}">${svgIcon(icon)}</i>`).join("");
  const appIcons = (apps) => apps.map((appId) => `<i title="${escapeHtml(appName(appId))}">${appIcon(appId)}</i>`).join("");
  const rows = used.map(({ icon, title: name, description, apps }) => `<div class="permission-item" title="${escapeHtml(t(description))}">${svgIcon(icon)}<span>${escapeHtml(t(name))}</span><span class="permission-apps" role="img" aria-label="${escapeHtml(apps.map(appName).join(", "))}">${appIcons(apps)}</span></div>`).join("");
  return `<div class="permission-list ${open ? "is-open" : ""}">
    <button class="permission-summary" type="button" data-permissions-toggle aria-expanded="${open}" aria-label="${title}: ${escapeHtml(used.map(({ title: name }) => t(name)).join(", "))}">${icons}</button>
    ${open ? `<div class="permission-popup" role="group" aria-label="${title}"><i class="permission-shell" aria-hidden="true"></i>
      <button class="permission-head" type="button" data-permissions-toggle aria-expanded="true"><span>${title}</span>${svgIcon("chevronDown")}</button>
      ${rows}</div>` : ""}
  </div>`;
}

// Only when it differs, so that a press or a movement is not cut short
function renderPermissions() {
  const markup = permissionListMarkup();
  if (markup === ui.permissionsMarkup) return;
  ui.permissionsMarkup = markup;
  // Without any in use there is no popup left to close.
  if (!markup) ui.permissionsOpen = false;
  els.statusPermissions.innerHTML = markup;
}

function togglePermissions(open = !ui.permissionsOpen) {
  if (open === ui.permissionsOpen) return;
  ui.permissionsOpen = open;
  const focus = () => els.statusPermissions.querySelector(open ? ".permission-head" : ".permission-summary")?.focus({ preventScroll: true });
  if (open) {
    closePopover();
    renderPermissions();
    animatePermissions(true);
    focus();
    return;
  }
  const popup = els.statusPermissions.querySelector(".permission-popup");
  // Not when something else was pressed meanwhile
  const focused = popup?.contains(document.activeElement);
  const done = () => {
    if (!popup?.isConnected || ui.permissionsOpen) return;
    renderPermissions();
    if (focused) focus();
  };
  const shrinking = animatePermissions(false);
  if (shrinking) shrinking.finished.then(done, () => {});
  else done();
}

// The pill grows into the popup or back, as the island does, and its icons
// travel to their rows.
function animatePermissions(opening) {
  const popup = els.statusPermissions.querySelector(".permission-popup");
  const pill = els.statusPermissions.querySelector(".permission-summary");
  if (!popup || !pill || prefersReducedMotion() || typeof popup.animate !== "function") return null;
  const box = popup.getBoundingClientRect();
  const small = pill.getBoundingClientRect();
  const timing = {
    duration: opening ? ISLAND_OPEN_MS : ISLAND_CLOSE_MS,
    easing: opening ? EASE_SPRING : "cubic-bezier(0.4, 0, 0.2, 1)",
    fill: opening ? "backwards" : "forwards",
  };
  const play = (element, from, to, options) => element.animate(opening ? [from, to] : [to, from], { ...timing, ...options });
  const icons = [...pill.querySelectorAll(".icon")];
  popup.querySelectorAll(".permission-item").forEach((row, index) => {
    const icon = row.querySelector(".icon");
    const start = icons[index].getBoundingClientRect();
    const end = icon.getBoundingClientRect();
    // Not by transform: that may run ahead of the shell, which is laid out.
    play(icon, { left: `${start.left - end.left}px`, top: `${start.top - end.top}px` }, { left: "0px", top: "0px" });
  });
  const fading = opening ? { duration: ISLAND_OPEN_MS - 160, delay: 160, easing: EASE_OUT } : { duration: ISLAND_CONTENT_OUT_MS, easing: "ease-out" };
  for (const part of popup.querySelectorAll(".permission-head, .permission-item > span")) {
    play(part, { opacity: 0, filter: "blur(5px)" }, { opacity: 1, filter: "blur(0px)" }, fading);
  }
  const shell = popup.querySelector(".permission-shell");
  const size = `100% ${box.height}px`;
  return play(
    shell,
    { left: `${small.left - box.left}px`, top: `${small.top - box.top}px`, width: `${small.width}px`, height: `${small.height}px`, borderRadius: `${small.height / 2}px`, backgroundSize: size },
    { left: "0px", top: "0px", width: `${box.width}px`, height: `${box.height}px`, borderRadius: getComputedStyle(shell).borderRadius, backgroundSize: size },
  );
}

function renderNotificationRows() {
  if (!ui.notices.length) return "";
  return `<div class="notification-list">${ui.notices
    .map((notice) => `<div class="notification-row" data-notice-id="${notice.id}">${notificationIcon(notice)}<span><strong>${escapeHtml(t(notice.title))}</strong><small>${escapeHtml(t(notice.text))}</small></span><time>${escapeHtml(noticeAge(notice.at, Date.now()) || t("now"))}</time><button class="notice-remove" type="button" data-remove-notice="${notice.id}" aria-label="${escapeHtml(t("Remove"))}">${svgIcon("x")}</button></div>`)
    .join("")}</div>`;
}

function setNotices(notices) {
  ui.notices = notices;
  els.app.classList.toggle("has-no-notices", !notices.length);
  if (ui.popover?.kind === "control" && !ui.customizing) renderPopover();
}

// ---------- Notification banners ----------
// They wait under the status bar on the right: a banner goes by itself, an
// alert waits for an answer. Focus keeps both away; the list gets them anyway.
const BANNER_MS = 5200;
const BANNER_REFILL = 6; // how much faster its light goes back under the pointer

function notify({ title, text, appId, alert = false }) {
  ui.noticeCount += 1;
  const notice = { id: `notice-new-${ui.noticeCount}`, appId, title, text, alert, at: Date.now() };
  setNotices(addNotice(ui.notices, notice));
  const seenInList = ui.popover?.kind === "control" && !ui.customizing;
  if (!ui.control.focus && !seenInList && (isDesktopShown() || isLocked())) showBanner(notice);
  if (!ui.control.focus && (isDesktopShown() || isLocked())) playSystemSound(alert ? "alert" : "notify");
}

function showBanner(notice) {
  const element = document.createElement("article");
  element.className = "banner";
  element.dataset.noticeId = notice.id;
  element.innerHTML = `<button class="banner-main" type="button" data-banner="open">${notificationIcon(notice)}<span><strong>${escapeHtml(t(notice.title))}</strong><small>${escapeHtml(t(notice.text))}</small></span><time>${escapeHtml(t("now"))}</time></button>
    <button class="banner-close" type="button" data-banner="close" aria-label="${escapeHtml(t("Close"))}">${svgIcon("x")}</button>
    ${notice.alert ? `<div class="banner-actions"><button type="button" data-banner="close">${escapeHtml(t("Later"))}</button><button type="button" class="is-main" data-banner="open">${escapeHtml(t("Open now"))}</button></div>` : `<span class="banner-light" aria-hidden="true"><i></i></span>`}`;
  shiftBanners(() => els.banners.prepend(element));
  ui.banners.push({ id: notice.id, alert: notice.alert });
  for (const id of surplusBanners(ui.banners)) closeBanner(id);
  if (!prefersReducedMotion()) {
    element.animate([{ transform: "translateX(calc(100% + 24px))" }, { transform: "none" }], { duration: 560, easing: EASE_OUT });
  }
  if (notice.alert) return;
  // The light on its upper edge is the timer itself: when it has come to the
  // right the banner goes. Under the pointer it returns to the left.
  const light = element.querySelector(".banner-light i").animate([{ transform: "translateX(-74%)" }, { transform: "translateX(26%)" }], { duration: BANNER_MS, fill: "both" });
  light.onfinish = () => {
    if (light.playbackRate > 0) closeBanner(notice.id);
  };
  const run = (rate) => {
    light.playbackRate = rate;
    // Already full: played backwards from the start it would jump to the end.
    if (rate > 0 || light.currentTime > 0) light.play();
  };
  element.addEventListener("pointerenter", () => run(-BANNER_REFILL));
  element.addEventListener("pointerleave", () => run(1));
}

// The other banners glide to their new places.
function shiftBanners(change) {
  const before = new Map([...els.banners.children].map((banner) => [banner, banner.offsetTop]));
  change();
  if (prefersReducedMotion()) return;
  for (const [banner, top] of before) {
    const moved = top - banner.offsetTop;
    if (banner.isConnected && moved) banner.animate([{ translate: `0 ${moved}px` }, { translate: "0 0" }], { duration: 420, easing: EASE_OUT });
  }
}

function closeBanner(id) {
  if (!ui.banners.some((banner) => banner.id === id)) return;
  ui.banners = ui.banners.filter((banner) => banner.id !== id);
  const element = els.banners.querySelector(`[data-notice-id="${id}"]`);
  const remove = () => shiftBanners(() => element.remove());
  if (prefersReducedMotion()) return remove();
  element.inert = true;
  element.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(calc(100% + 24px))", opacity: 0.6 }], { duration: 300, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }).finished.then(remove, remove);
}

// One that has left the screen already
function dropBanner(id) {
  ui.banners = ui.banners.filter((banner) => banner.id !== id);
  shiftBanners(() => els.banners.querySelector(`[data-notice-id="${id}"]`)?.remove());
}

// The rows below close the gap.
function removeNoticeRow(id) {
  const rows = () => [...els.popover.querySelectorAll(".notification-row")];
  const before = new Map(rows().map((row) => [row.dataset.noticeId, row.offsetTop]));
  closeBanner(id);
  setNotices(removeNotice(ui.notices, id));
  if (prefersReducedMotion()) return;
  for (const row of rows()) {
    const moved = before.get(row.dataset.noticeId) - row.offsetTop;
    if (moved) row.animate([{ translate: `0 ${moved}px` }, { translate: "0 0" }], { duration: 420, easing: EASE_OUT });
  }
}

function closeAllBanners() {
  for (const { id } of ui.banners) closeBanner(id);
}

function handleBannerClick(event) {
  const action = event.target.closest("[data-banner]")?.dataset.banner;
  if (!action) return;
  const { noticeId } = event.target.closest(".banner").dataset;
  if (action === "open" && isLocked()) {
    setLockRevealed(true);
    return;
  }
  closeBanner(noticeId);
  if (action !== "open") return;
  const { appId } = ui.notices.find(({ id }) => id === noticeId) || {};
  setNotices(removeNotice(ui.notices, noticeId));
  if (appId) commit(State.launchApp(state, appId));
}

// ---------- Signing in and out ----------
const SESSION_ACTIONS = [
  { id: "lock", label: "Lock", icon: "lock" },
  { id: "logout", label: "Log out", icon: "logout" },
  { id: "restart", label: "Restart", icon: "restart" },
  { id: "shutdown", label: "Shut down", icon: "power" },
];

let setWallpaperStage = null; // the wallpaper moves behind the sign-in

function handleSessionStage(stage, previous, returning) {
  setWallpaperStage(stage);
  if (previous !== null) playSystemSound(soundForStage(stage, previous, returning));
  // The stage is set once this has run.
  window.queueMicrotask(syncBurgerSound);
  if (stage === "desktop" || previous === null) return;
  closeLauncher();
  closePopover();
  closeContextMenu();
  closeShortcutOverlay();
  endOverview();
  hideWorkspacePeek();
  if (stage === "lock") return;
  closeAllBanners();
  if (!ui.player.playing && !ui.timer.running) return;
  ui.player.playing = false;
  ui.timer.running = false;
  syncPlayerSound();
  syncSystemUI();
}

function renderPlayerControls(extraClass = "") {
  const playing = ui.player.playing;
  return `<div class="player-controls ${extraClass}">
    <button class="player-btn" type="button" data-player-action="previous" aria-label="${escapeHtml(t("Previous track"))}">${svgIcon("skipBack")}</button>
    <button class="player-btn player-play" type="button" data-player-action="toggle" aria-label="${escapeHtml(playing ? t("Pause") : t("Play"))}"><span data-player-play-icon>${svgIcon(playing ? "pause" : "play")}</span></button>
    <button class="player-btn" type="button" data-player-action="next" aria-label="${escapeHtml(t("Next track"))}">${svgIcon("skipForward")}</button>
  </div>`;
}

function renderPlayerSeek(extraClass = "") {
  const track = TRACKS[ui.player.index];
  const position = Math.min(ui.player.position, track.duration);
  const progress = track.duration > 0 ? Math.min(100, Math.max(0, (position / track.duration) * 100)) : 0;
  return `<div class="player-seek ${extraClass} ${ui.player.playing ? "is-playing" : "is-paused"}">
    <span class="player-time" data-player-time-current>${formatPlayerTime(position)}</span>
    <span class="player-range-wrap" style="--seek-progress:${(progress / 100).toFixed(4)}">
      <input class="player-range" type="range" min="0" max="${track.duration}" step="1" value="${Math.round(position)}" data-player-seek aria-label="${escapeHtml(t("Seek position"))}" />
      <span class="player-range-dot" aria-hidden="true"></span>
    </span>
    <span class="player-time" data-player-time-total>${formatPlayerTime(track.duration)}</span>
  </div>`;
}

function handlePlayerAction(action) {
  // Playing from a thumbnail or widget starts the session again.
  ui.mediaSession = true;
  if (action === "toggle") {
    ui.player.playing = !ui.player.playing;
  } else if (action === "next") {
    ui.player.index = stepTrack(ui.player.index, 1);
    ui.player.position = 0;
    ui.player.playing = true;
  } else if (action === "previous") {
    if (ui.player.position > 4) {
      ui.player.position = 0;
    } else {
      ui.player.index = stepTrack(ui.player.index, -1);
      ui.player.position = 0;
    }
    ui.player.playing = true;
  } else {
    return;
  }
  syncPlayerSound(action !== "toggle");
  syncSystemUI();
}

function playTrack(index) {
  if (index === ui.player.index) return handlePlayerAction("toggle");
  ui.mediaSession = true;
  ui.player.index = index;
  ui.player.position = 0;
  ui.player.playing = true;
  syncPlayerSound(true);
  syncSystemUI();
}

// What is heard of the player: { index, piece }, or null with a silent track
let playerSound = null;

function syncPlayerSound(again = false) {
  const { part, amount } = TRACKS[ui.player.index];
  const heard = Boolean(part) && ui.player.playing && mediaSessionActive();
  const before = playerSound;
  if (playerSound && (again || !heard || playerSound.index !== ui.player.index)) {
    playerSound.piece.stop();
    playerSound = null;
  }
  if (heard && !playerSound) {
    const piece = playPiece(part, { from: ui.player.position, amount });
    if (piece) playerSound = { index: ui.player.index, piece };
  }
  // The game's own music gives way.
  if (Boolean(before) !== Boolean(playerSound)) syncBurgerSound();
}

function updatePlayerUI() {
  const track = TRACKS[ui.player.index];
  const position = Math.min(ui.player.position, track.duration);
  const playing = ui.player.playing;
  document.querySelectorAll("[data-player-track]").forEach((element) => {
    const active = Number(element.dataset.playerTrack) === ui.player.index;
    element.classList.toggle("is-active", active);
    element.classList.toggle("is-playing", active && playing);
    element.setAttribute("aria-pressed", String(active && playing));
  });
  document.querySelectorAll("[data-player-title]").forEach((element) => {
    element.textContent = t(track.title);
  });
  document.querySelectorAll("[data-player-subtitle]").forEach((element) => {
    element.textContent = t(track.subtitle);
  });
  document.querySelectorAll("[data-track-thumb]").forEach((element) => {
    if (element.dataset.trackThumb === track.cover) return;
    element.dataset.trackThumb = track.cover;
    element.style.setProperty("--cover", coverUrl(track.cover));
  });
  document.querySelectorAll("[data-player-time-current]").forEach((element) => {
    element.textContent = formatPlayerTime(position);
  });
  document.querySelectorAll("[data-player-time-total]").forEach((element) => {
    element.textContent = formatPlayerTime(track.duration);
  });
  document.querySelectorAll("[data-player-seek]").forEach((element) => {
    const duration = Math.max(1, track.duration);
    element.max = String(track.duration);
    element.value = String(Math.round(position));
    const progress = Math.min(100, Math.max(0, (position / duration) * 100));
    const wrap = element.closest(".player-range-wrap");
    if (wrap) wrap.style.setProperty("--seek-progress", (progress / 100).toFixed(4));
    const seek = element.closest(".player-seek");
    if (seek) {
      seek.classList.toggle("is-playing", playing);
      seek.classList.toggle("is-paused", !playing);
    }
  });
  document.querySelectorAll("[data-player-play-icon]").forEach((element) => {
    element.innerHTML = svgIcon(playing ? "pause" : "play");
  });
  document.querySelectorAll('[data-player-action="toggle"]').forEach((element) => {
    element.setAttribute("aria-label", playing ? t("Pause") : t("Play"));
  });
}

function tickPlayer() {
  if (!ui.player.playing) return;
  const track = TRACKS[ui.player.index];
  // The sound knows best where it is.
  ui.player.position = playerSound ? Math.max(0, playerSound.piece.position()) : ui.player.position + 1;
  if (ui.player.position >= track.duration) {
    ui.player.index = stepTrack(ui.player.index, 1);
    ui.player.position = 0;
  }
  syncPlayerSound();
  updatePlayerUI();
}

function todayDay() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
}

// The clock popup's calendar. `ui.calendarDay` is the selected day, whose
// month is shown; it is today again whenever the popup opens.
function renderMiniCalendar() {
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const today = todayDay();
  const selected = ui.calendarDay || today;
  const asDate = ({ year, month, day }) => new Date(year, month, day);
  const monthLabel = asDate(selected).toLocaleDateString(locale, { month: "long", year: "numeric" });
  const weekdays = getLanguage() === "ja"
    ? ["日", "月", "火", "水", "木", "金", "土"]
    : ["S", "M", "T", "W", "T", "F", "S"];
  const cells = monthDays(selected.year, selected.month).map((day) => {
    const key = dayKey(day);
    const event = CALENDAR_EVENTS[key];
    const isSelected = key === dayKey(selected);
    const classes = [
      "island-cal-cell",
      day.month !== selected.month && "is-outside",
      key === dayKey(today) && "is-today",
      isSelected && "is-selected",
    ].filter(Boolean).join(" ");
    const label = asDate(day).toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" });
    return `<button class="${classes}" type="button" data-calendar-day="${key}" tabindex="${isSelected ? 0 : -1}" aria-pressed="${isSelected}" ${key === dayKey(today) ? 'aria-current="date"' : ""} aria-label="${escapeHtml(event ? `${label}, ${t(event.title)}` : label)}"><b>${day.day}</b>${event ? `<i class="${event.tone}" aria-hidden="true"></i>` : ""}</button>`;
  });
  const event = CALENDAR_EVENTS[dayKey(selected)];
  const dayLabel = asDate(selected).toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });
  return `<div class="island-calendar" aria-label="${escapeHtml(t("Calendar"))}">
    <div class="island-cal-head"><strong aria-live="polite">${escapeHtml(monthLabel)}</strong>
      <button class="island-cal-today" type="button" data-calendar-move="today" aria-label="${escapeHtml(t("Go to today"))}">${escapeHtml(t("Today {day}", { day: today.day }))}</button>
      <button class="island-cal-step" type="button" data-calendar-move="-1" aria-label="${escapeHtml(t("Previous month"))}">${svgIcon("chevronRight", "flip-x")}</button>
      <button class="island-cal-step" type="button" data-calendar-move="1" aria-label="${escapeHtml(t("Next month"))}">${svgIcon("chevronRight")}</button>
    </div>
    <div class="island-cal-weekdays">${weekdays.map((day) => `<span>${day}</span>`).join("")}</div>
    <div class="island-cal-grid">${cells.join("")}</div>
    <p class="island-cal-day ${event ? `has-event ${event.tone}` : ""}"><span>${escapeHtml(dayLabel)}</span><strong>${escapeHtml(event ? t(event.title) : t("No events"))}</strong></p>
  </div>`;
}

function selectCalendarDay(day, focus) {
  const before = ui.calendarDay || todayDay();
  ui.calendarDay = day;
  const calendar = $(".island-calendar", els.popover);
  if (!calendar) return;
  calendar.outerHTML = renderMiniCalendar();
  $(focus || ".island-cal-cell.is-selected", els.popover)?.focus({ preventScroll: true });
  const direction = Math.sign((day.year - before.year) * 12 + day.month - before.month);
  if (direction && !prefersReducedMotion()) {
    $(".island-cal-grid", els.popover).animate(
      [{ opacity: 0, transform: `translateX(${direction * 18}px)` }, { opacity: 1, transform: "none" }],
      { duration: 320, easing: EASE_OUT },
    );
  }
}

function handleCalendarClick(event) {
  const move = event.target.closest("[data-calendar-move]")?.dataset.calendarMove;
  const key = event.target.closest("[data-calendar-day]")?.dataset.calendarDay;
  if (!move && !key) return false;
  // The clicked button is replaced: nothing outside may judge the click by it.
  event.stopPropagation();
  if (key) {
    const [year, month, day] = key.split("-").map(Number);
    selectCalendarDay({ year, month: month - 1, day });
  } else {
    const day = move === "today" ? todayDay() : addMonths(ui.calendarDay || todayDay(), Number(move));
    selectCalendarDay(day, `[data-calendar-move="${move}"]`);
  }
  return true;
}

function handleCalendarKey(event) {
  if (!event.target.closest(".island-cal-cell") || event.ctrlKey || event.metaKey || event.altKey) return;
  const day = ui.calendarDay || todayDay();
  const next = {
    ArrowLeft: () => addDays(day, -1),
    ArrowRight: () => addDays(day, 1),
    ArrowUp: () => addDays(day, -7),
    ArrowDown: () => addDays(day, 7),
    PageUp: () => addMonths(day, -1),
    PageDown: () => addMonths(day, 1),
    Home: () => todayDay(),
  }[event.key]?.();
  if (!next) return;
  event.preventDefault();
  event.stopPropagation();
  selectCalendarDay(next);
}

function renderIslandDetailsContent() {
  const now = new Date();
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const hasDynamic = islandVisible();
  const track = TRACKS[ui.player.index];
  const timeText = now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const dateText = now.toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const dynamicRegion = hasDynamic
    ? `<section class="island-dynamic-region" aria-label="${escapeHtml(t("Media and timer"))}">
        <div class="island-region-head"><span class="island-region-dot" aria-hidden="true"></span><span>${escapeHtml(t("Media & timer"))}</span></div>
        ${mediaSessionActive() ? `<div class="island-now-playing">
          <button class="island-media-link" type="button" data-popover-action="open-media">
            <span class="island-media-art" data-track-thumb style="--cover:${coverUrl(track.cover)}"></span>
            <span class="island-track"><strong data-player-title>${escapeHtml(t(track.title))}</strong><small data-player-subtitle>${escapeHtml(t(track.subtitle))}</small></span>
          </button>
          ${renderPlayerControls("compact")}
          ${renderPlayerSeek("compact")}
        </div>` : ""}
        ${ui.timer.running ? `<div class="island-timer-panel is-running">
          <button class="island-timer-link" type="button" data-popover-action="open-timer" aria-label="${escapeHtml(t("Open Timer app"))}">
            <span class="island-timer-icon">${appIcon("timer", "island-timer-app-icon")}</span>
            <span class="island-timer-info"><small>${escapeHtml(t("TIMER"))}</small><strong data-timer-display>${ui.timer.seconds}s</strong></span>
          </button>
          <button class="island-timer-toggle" type="button" data-timer-action="toggle">
            <span data-timer-toggle-icon>${svgIcon("pause")}</span>
            <span data-timer-toggle-label>${escapeHtml(t("Stop"))}</span>
          </button>
        </div>` : ""}
      </section>`
    : "";
  const clockMarkup = `<span class="island-clock-time">${timeText}</span>
        <span class="island-clock-date">${escapeHtml(dateText)}</span>`;
  return `<div class="island-popover ${hasDynamic ? "has-dynamic-content" : "is-clock-only"}">
    ${hasDynamic ? '<div class="island-shell" aria-hidden="true"></div>' : ""}
    <section class="island-clock-panel" aria-label="${escapeHtml(t("Calendar and clock"))}">
      ${hasDynamic
        ? `<button class="island-clock-now" type="button" data-popover-action="close" title="${escapeHtml(t("Close"))}">${clockMarkup}</button>`
        : `<div class="island-clock-now">${clockMarkup}</div>`}
      ${renderMiniCalendar()}
    </section>
    ${dynamicRegion}
  </div>`;
}

// Blur behind the notifications and the Control Center: strongest around
// their elements and thinning out gradually towards the surroundings. Each
// column gets its own field, made of layers that reach less far out the
// stronger they blur. It lies below the status bar.
const CONTROL_BLUR_LAYERS = 5;

// The desktop follows the theme, except for wallpapers that are always dark.
function desktopTone() {
  if (WALLPAPERS.find(({ id }) => id === ui.wallpaper)?.dark) return "dark";
  return ui.theme === "light" ? "light" : "dark";
}

// "dark" or "light": what lies behind an area of the screen for the most
// part. Windows count by the colour of their content.
function backdropTone(rect) {
  const desktop = desktopTone() === "light" ? 1 : 0;
  let light = 0;
  let count = 0;
  for (const fx of [0.1, 0.5, 0.9]) {
    for (const fy of [0.03, 0.35, 0.65, 0.95]) {
      const behind = document
        .elementsFromPoint(rect.left + rect.width * fx, rect.top + rect.height * fy)
        .find((element) => element.closest(".window-layer .window") && !element.closest(".is-desktop-hidden"));
      let tone = desktop;
      for (let element = behind; element && !element.matches(".window-layer"); element = element.parentElement) {
        const [red, green, blue, alpha = 1] = (getComputedStyle(element).backgroundColor.match(/[\d.]+/g) || []).map(Number);
        if (red === undefined || alpha < 0.6) continue;
        tone = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 > 0.5 ? 1 : 0;
        break;
      }
      light += tone;
      count += 1;
    }
  }
  return light * 2 >= count ? "light" : "dark";
}

function renderControlBlur() {
  const shown = ui.popover?.kind === "control";
  if (shown) hideShelfWorkspaceSwitch();
  els.controlBlur.classList.toggle("is-visible", shown);
  if (!shown) return;
  const sections = [...els.popover.querySelectorAll(".control-notifications, .control-main")];
  while (els.controlBlur.children.length < sections.length) {
    els.controlBlur.insertAdjacentHTML("beforeend", `<div class="control-blur-field">${"<i></i>".repeat(CONTROL_BLUR_LAYERS)}</div>`);
  }
  // offset sizes ignore the popover's opening animation.
  sections.forEach((section, index) => {
    const area = {
      left: els.popover.offsetLeft + section.offsetLeft,
      top: els.popover.offsetTop + section.offsetTop,
      width: section.offsetWidth,
      height: section.offsetHeight,
    };
    // Tiles follow the theme; where the desktop behind them has the other
    // tone their glass gets denser. Titles lie on the desktop itself and
    // take their ink from it.
    const theme = ui.theme === "light" ? "light" : "dark";
    section.dataset.tone = theme;
    // Without transparency each column lies on a solid panel.
    const solid = !ui.display.transparency;
    section.classList.toggle("is-on-contrast", !solid && backdropTone(area) !== theme);
    for (const title of section.querySelectorAll(".popover-head")) {
      title.dataset.tone = solid ? theme : backdropTone({ ...area, top: area.top + title.offsetTop - section.offsetTop, height: title.offsetHeight });
    }
    const field = els.controlBlur.children[index];
    field.style.left = `${els.popover.offsetLeft + section.offsetLeft}px`;
    field.style.top = `${els.popover.offsetTop + section.offsetTop}px`;
    field.style.setProperty("--above", `${Math.max(0, els.popover.offsetTop + section.offsetTop - (els.statusbar?.offsetHeight || 42))}px`);
    field.style.width = `${section.offsetWidth}px`;
    field.style.height = `${section.offsetHeight}px`;
  });
}

function renderPopover() {
  if (ui.popover?.kind !== "control") els.controlBlur.classList.remove("is-visible");
  if (!ui.popover) {
    els.popover.hidden = true;
    els.popover.innerHTML = "";
    return;
  }
  if (!ui.popover.anchor || !ui.popover.anchor.isConnected) {
    closePopover();
    return;
  }

  const { kind, anchor, data } = ui.popover;
  const positionAnchor = kind === "island" && els.statusCenter ? els.statusCenter : anchor;
  // With media or a timer the Dynamic Island itself grows into the popup.
  const expandedIsland = kind === "island" && islandVisible();
  const before = kind === "island" && !els.popover.hidden && els.popover.classList.contains("popover-island")
    ? { expanded: els.popover.classList.contains("is-expanded-island"), height: els.popover.offsetHeight }
    : null;
  // The last dynamic item ended while the island is open: it settles into the
  // plain clock card instead of being swapped for it.
  const settling = before?.expanded && !expandedIsland ? leavePopupGhost(els.popover) : null;
  if (before && !before.expanded && expandedIsland) dismissPopup(els.popover);
  els.popover.hidden = false;
  els.popover.className = `popover popover-${kind}${expandedIsland ? " is-expanded-island" : ""}`;
  els.app.classList.toggle("is-island-open", expandedIsland);

  if (kind === "control") {
    const control = ui.control;
    els.popover.innerHTML = `<div class="control-center-layout">
      ${ui.customizing ? renderControlGallery() : `<section class="control-notifications">
        <div class="popover-head"><strong>${escapeHtml(t("Notifications"))}</strong>${ui.notices.length ? `<button class="notices-clear" type="button" data-popover-action="clear-notices">${escapeHtml(t("Clear all"))}</button>` : ""}</div>
        ${renderNotificationRows()}
      </section>`}
      <section class="control-main ${ui.customizing ? "is-editing" : ""}">
        <div class="popover-head"><strong>${escapeHtml(t("Control Center"))}</strong>${ui.customizing ? "" : `<span class="control-head-actions">${headAction("customize", "sliders", "Edit controls")}</span>`}</div>
        <div class="control-grid">${controlGridMarkup()}</div>
        <div class="control-fixed" ${ui.customizing ? "inert" : ""}>
        ${levelSliderMarkup("brightness")}
        ${levelSliderMarkup("volume")}
        <div class="session-row">${avatarMarkup(currentUser())}<strong>${escapeHtml(t(currentUser().name))}</strong>
          <button type="button" data-popover-action="open-settings" aria-label="${escapeHtml(t("Settings"))}" title="${escapeHtml(t("Settings"))}">${svgIcon("gear")}</button>
          <button type="button" data-session-action="lock" aria-label="${escapeHtml(t("Lock"))}" title="${escapeHtml(t("Lock"))}">${svgIcon("lock")}</button>
          <button type="button" data-popover-action="power" aria-label="${escapeHtml(t("Power"))}" title="${escapeHtml(t("Power"))}">${svgIcon("power")}</button></div>
        </div>
        ${ui.customizing ? `<div class="popover-actions">
          <button type="button" data-popover-action="default-controls">${escapeHtml(t("Restore defaults"))}</button>
          <button type="button" class="danger-soft" data-popover-action="reset">${svgIcon("shuffle")} ${escapeHtml(t("Reset mockup"))}</button>
          <button type="button" class="edit-done" data-popover-action="customize">${svgIcon("check")} ${escapeHtml(t("Done"))}</button>
        </div>` : ""}
      </section>
    </div>`;
  } else if (kind === "island") {
    els.popover.innerHTML = renderIslandDetailsContent();
  } else if (kind === "power") {
    els.popover.classList.add("popover-app-menu");
    els.popover.innerHTML = SESSION_ACTIONS.map(({ id, label, icon }) => `<button class="popover-menu-item power-item" type="button" data-session-action="${id}">${svgIcon(icon)}${escapeHtml(t(label))}</button>`).join("");
  } else if (kind === "detail") {
    els.popover.innerHTML = renderControlDetailPopover(data.controlId);
    if (data.inside) {
      els.popover.querySelector(".control-detail-card").insertAdjacentHTML("afterbegin", `<button class="detail-back" type="button" data-detail-back>${svgIcon("chevronLeft")}<span>${escapeHtml(t("Control Center"))}</span></button>`);
    }
  } else if (kind === "app-menu") {
    const win = state.windows[data.windowId];
    if (!win) return closePopover();
    const app = APPS[win.appId];
    const appItems = app?.supportsMenu && app.menu ? app.menu : [];
    els.popover.innerHTML = `<div class="popover-menu-head">${appIcon(win.appId)}<span>${escapeHtml(appName(win.appId))}${data.limLabel ? ` · ${escapeHtml(t(data.limLabel))}` : ""}</span></div>
      ${appItems
        .map(
          (item) =>
            `<button class="popover-menu-item" type="button" data-menu-action="app" data-menu-label="${escapeHtml(item)}">${escapeHtml(t(item))}</button>`,
        )
        .join("")}
      ${appItems.length ? '<div class="popover-menu-sep"></div>' : ""}
      <button class="popover-menu-item" type="button" data-menu-action="pin">${escapeHtml(win.pinned ? t("Unpin PiP") : t("Pin as PiP"))} <span>⌥P</span></button>
      <button class="popover-menu-item" type="button" data-menu-action="minimize">${escapeHtml(t("Minimize"))} <span>⌘M</span></button>
      <button class="popover-menu-item" type="button" data-menu-action="maximize">${escapeHtml(state.maximizedWindowId === win.id ? t("Restore") : t("Maximize"))} <span>⌃⌘F</span></button>
      <button class="popover-menu-item" type="button" data-menu-action="close">${escapeHtml(t("Close"))} <span>⌘W</span></button>`;
  }

  const rect = positionAnchor.getBoundingClientRect();
  const width = els.popover.offsetWidth;
  const height = els.popover.offsetHeight;
  let left;
  if (kind === "island") {
    left = rect.left + rect.width / 2 - width / 2;
  } else {
    left = rect.left;
    if (rect.left > window.innerWidth / 2) left = rect.right - width;
  }
  left = Math.max(8, Math.min(window.innerWidth - width - 8, left));
  let top = expandedIsland ? islandRect().top : rect.bottom + 8;
  if (top + height > window.innerHeight - 8) {
    top = Math.max(8, rect.top - height - 8);
  }
  els.popover.style.left = `${left}px`;
  els.popover.style.top = `${top}px`;
  if (settling) settleIsland(settling);
  else if (before && !before.expanded && expandedIsland) animateIslandShell(els.popover, true);
  else if (before?.expanded && expandedIsland) resizeIslandShell(before.height);
  renderControlBlur();
}

function renderContextMenu() {
  if (!ui.contextMenu) {
    els.contextMenu.hidden = true;
    els.contextMenu.innerHTML = "";
    return;
  }
  const { x, y, items } = ui.contextMenu;
  els.contextMenu.hidden = false;
  els.contextMenu.innerHTML = items
    .map(
      (item, index) =>
        `<button class="context-item ${item.danger ? "is-danger" : ""}" type="button" role="menuitem" data-context-index="${index}" ${item.disabled ? "disabled" : ""}>
          <span class="context-icon">${svgIcon(item.icon || "window")}</span><span>${escapeHtml(item.label)}</span>
        </button>`,
    )
    .join("");
  const width = els.contextMenu.offsetWidth;
  const height = els.contextMenu.offsetHeight;
  els.contextMenu.style.left = `${Math.max(8, Math.min(window.innerWidth - width - 8, x))}px`;
  els.contextMenu.style.top = `${Math.max(8, Math.min(window.innerHeight - height - 8, y))}px`;
}

function closePopover() {
  if (!ui.popover && els.popover.hidden) return;
  ui.popover = null;
  ui.calendarDay = null;
  if (ui.customizing) {
    ui.customizing = false;
    els.app.classList.remove("is-customizing");
    renderTaskTray();
  }
  els.controlBlur.classList.remove("is-visible");
  if (els.app.classList.contains("is-island-open")) closeExpandedIsland();
  else dismissPopup(els.popover);
  els.popover.hidden = true;
  els.popover.innerHTML = "";
  els.popover.style.animation = "";
}

function toggleDockFavorite(appId) {
  ui.customization = State.toggleDockFavorite(ui.customization, appId);
  persistCustomization();
  renderLauncherDock();
}

// "Add to Dock" / "Remove from Dock" context menu entry for an app.
function dockFavoriteMenuItem(appId) {
  if (!APPS[appId]) return null;
  const inDock = dockFavorites().includes(appId);
  return {
    label: inDock ? t("Remove from Dock") : t("Add to Dock"),
    icon: inDock ? "minus" : "plus",
    action: () => toggleDockFavorite(appId),
  };
}

function openDockContextMenu(event, appId) {
  const item = dockFavoriteMenuItem(appId);
  if (!item) return;
  event.preventDefault();
  closePopover();
  ui.contextMenu = { x: event.clientX, y: event.clientY, items: [item] };
  renderContextMenu();
}

function closeContextMenu() {
  if (!ui.contextMenu && els.contextMenu.hidden) return;
  ui.contextMenu = null;
  dismissPopup(els.contextMenu);
  els.contextMenu.hidden = true;
  els.contextMenu.innerHTML = "";
}

function togglePopover(kind, anchor, data = {}) {
  if (ui.popover && ui.popover.kind === kind) {
    closePopover();
    return;
  }
  closeContextMenu();
  finishIslandClosing();
  ui.popover = { kind, anchor, data };
  renderPopover();
  if (els.app.classList.contains("is-island-open")) {
    animateIslandShell(els.popover, true);
  }
}

// Closing a popup leaves a copy behind that plays the closing animation, so
// the popup itself is free at once (e.g. to open for something else).
const POPUP_CLOSE_MS = 180;

function leavePopupGhost(element) {
  if (element.hidden || prefersReducedMotion() || typeof element.animate !== "function") return null;
  const ghost = element.cloneNode(true);
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.classList.add("is-leaving-popup");
  element.after(ghost);
  ghost.scrollTop = element.scrollTop;
  return ghost;
}

// Elements that carry their own glass (Control Center tiles) fade one by
// one: opacity on a common parent would cut their glass off from the desktop.
const CONTROL_TILES = ".popover-head, .notification-row, .control-toggle, .level-slider, .session-row, .control-gallery, .popover-actions button";

function dismissPopup(element) {
  const ghost = leavePopupGhost(element);
  if (!ghost) return;
  const selector = ghost.classList.contains("popover-control")
    ? CONTROL_TILES
    : ghost.classList.contains("shortcut-overlay") ? ".shortcut-backdrop, .shortcut-panel" : null;
  const parts = selector ? [...ghost.querySelectorAll(selector)] : [ghost];
  const animations = parts.map((part) =>
    part.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: part.classList.contains("shortcut-backdrop") ? "none" : "translateY(-6px) scale(0.96)" },
      ],
      { duration: POPUP_CLOSE_MS, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
    ),
  );
  Promise.allSettled(animations.map((animation) => animation.finished)).then(() => ghost.remove());
}

// The box around the clock and the pills beside it in the status bar.
function islandRect() {
  const rects = [els.islandMediaPill, els.islandClockButton, els.islandTimerPill]
    .filter((element) => element && !element.hidden)
    .map((element) => element.getBoundingClientRect());
  const left = Math.min(...rects.map((rect) => rect.left));
  const top = Math.min(...rects.map((rect) => rect.top));
  const right = Math.max(...rects.map((rect) => rect.right));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  return { left, top, width: right - left, height: bottom - top };
}

const ISLAND_OPEN_MS = 460;
const ISLAND_CLOSE_MS = 300;
const ISLAND_CONTENT_OUT_MS = 100;
const ISLAND_SETTLE_MS = 440;

// The black shell grows from the island's place to the whole popup (or back)
// while the content fades. Returns the shell's animation.
function animateIslandShell(popup, opening) {
  const shell = popup.querySelector(".island-shell");
  if (!shell || prefersReducedMotion() || typeof shell.animate !== "function") return null;
  const island = islandRect();
  const pill = {
    left: `${island.left - popup.offsetLeft}px`,
    top: `${island.top - popup.offsetTop}px`,
    width: `${island.width}px`,
    height: `${island.height}px`,
    borderRadius: `${island.height / 2}px`,
    // Solid black at the start: the gradient is taller than the pill.
    backgroundSize: `100% ${popup.offsetHeight}px`,
  };
  const full = {
    left: "0px",
    top: "0px",
    width: `${popup.offsetWidth}px`,
    height: `${popup.offsetHeight}px`,
    borderRadius: getComputedStyle(shell).borderRadius,
    backgroundSize: `100% ${popup.offsetHeight}px`,
  };
  for (const section of popup.querySelectorAll(".island-clock-panel, .island-dynamic-region")) {
    const hiddenFrame = { opacity: 0, transform: "translateY(-14px) scale(0.94)", filter: "blur(6px)" };
    const shown = { opacity: 1, transform: "none", filter: "blur(0px)" };
    section.animate(opening ? [hiddenFrame, shown] : [shown, hiddenFrame], opening
      ? { duration: ISLAND_OPEN_MS - 120, delay: 120, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
      : { duration: ISLAND_CONTENT_OUT_MS, easing: "ease-out", fill: "forwards" });
  }
  return shell.animate(opening ? [pill, full] : [full, pill], {
    duration: opening ? ISLAND_OPEN_MS : ISLAND_CLOSE_MS,
    // The content is gone before the shell gets smaller than it.
    delay: opening ? 0 : ISLAND_CONTENT_OUT_MS * 0.6,
    easing: opening ? EASE_SPRING : "cubic-bezier(0.4, 0, 0.2, 1)",
    fill: opening ? "none" : "forwards",
  });
}

// One of several dynamic items ended: the frame follows its content.
function resizeIslandShell(fromHeight) {
  const height = els.popover.offsetHeight;
  if (Math.abs(fromHeight - height) < 1 || prefersReducedMotion()) return;
  els.popover.querySelector(".island-shell")?.animate([{ height: `${fromHeight}px` }, { height: `${height}px` }], {
    duration: ISLAND_SETTLE_MS,
    easing: EASE_OUT,
  });
}

// The open island (a copy) shrinks onto the clock card that replaces it and
// fades out there, its clock and calendar gliding along with the new ones,
// while the status bar comes back.
function settleIsland(ghost) {
  const timing = { duration: ISLAND_SETTLE_MS, easing: EASE_OUT, fill: "forwards" };
  const fade = (element, options) => element?.animate([{ opacity: 1 }, { opacity: 0 }], { easing: "ease-in-out", fill: "forwards", ...options });
  // No entrance of its own (cleared in closePopover).
  els.popover.style.animation = "none";
  const shell = ghost.querySelector(".island-shell");
  const oldPanel = ghost.querySelector(".island-clock-panel");
  const panel = els.popover.querySelector(".island-clock-panel");
  const origin = ghost.getBoundingClientRect();
  const card = panel.getBoundingClientRect();
  const clock = (root) => root.querySelector(".island-clock-now").getBoundingClientRect();
  const from = clock(ghost);
  const to = clock(els.popover);
  const x = to.left - from.left;
  const y = to.top - from.top;
  shell.animate([
    { left: "0px", top: "0px", width: `${origin.width}px`, height: `${origin.height}px`, borderRadius: getComputedStyle(shell).borderRadius },
    { left: `${card.left - origin.left}px`, top: `${card.top - origin.top}px`, width: `${card.width}px`, height: `${card.height}px`, borderRadius: getComputedStyle(panel).borderRadius },
  ], timing);
  oldPanel.animate([{ transform: "none" }, { transform: `translate(${x}px, ${y}px)` }], timing);
  fade(ghost.querySelector(".island-dynamic-region"), { duration: 140 });
  fade(oldPanel, { duration: 220, delay: 160 });
  const end = fade(shell, { duration: ISLAND_SETTLE_MS - 160, delay: 160 });
  // Old and new text move as one while they cross-fade.
  for (const part of panel.children) {
    part.animate([{ transform: `translate(${-x}px, ${-y}px)` }, { transform: "none" }], { ...timing, fill: "none" });
  }
  panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 120, fill: "backwards", easing: "ease-out" });
  els.statusCenter.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160, fill: "backwards", easing: "ease-out" });
  const done = () => ghost.remove();
  end.finished.then(done, done);
}

function closeExpandedIsland() {
  els.app.classList.remove("is-island-open");
  const ghost = leavePopupGhost(els.popover);
  const animation = ghost && animateIslandShell(ghost, false);
  if (!animation) {
    ghost?.remove();
    return;
  }
  // The pills stay hidden until the shell has shrunk back to them.
  els.app.classList.add("is-island-closing");
  ui.islandGhost = ghost;
  animation.finished.then(finishIslandClosing, () => {});
}

function finishIslandClosing() {
  ui.islandGhost?.remove();
  ui.islandGhost = null;
  els.app.classList.remove("is-island-closing");
}

function cancelDockClose() {
  if (ui.dockCloseTimer) {
    window.clearTimeout(ui.dockCloseTimer);
    ui.dockCloseTimer = null;
  }
}

function openLauncherDock() {
  cancelDockClose();
  if (!dockFavorites().length) return;
  els.launcherZone.classList.add("is-dock-open");
}

function scheduleDockClose(delay = 220) {
  cancelDockClose();
  ui.dockCloseTimer = window.setTimeout(() => {
    ui.dockCloseTimer = null;
    els.launcherZone.classList.remove("is-dock-open");
  }, delay);
}

function openLauncher() {
  closePopover();
  closeContextMenu();
  if (ui.launcherOpen) return;
  cancelDockClose();
  els.launcherZone.classList.remove("is-dock-open");
  ui.launcherOpen = true;
  ui.launcherPanel = null;
  ui.launcherQuery = "";
  ui.launcherActiveIndex = 0;
  ui.aiResponse = null;
  ui.aiOpen = false;
  ui.paletteOpenedAt = Date.now();
  els.launcherInput.value = "";
  render();
  window.requestAnimationFrame(() => {
    els.launcherInput.focus();
    els.launcherInput.select();
  });
}

// The pill grows into the launcher palette and shrinks back into it: the
// panel is moved onto the pill and clipped to the pill's capsule, then
// springs to its own place and size (and the reverse when closing). The pill
// itself is hidden while the launcher is shown.
const LAUNCHER_MORPH_OPEN_MS = 380;
const LAUNCHER_MORPH_CLOSE_MS = 260;

function launcherMorphKeyframes() {
  const panel = els.launcherPalette.querySelector(".palette-panel");
  const grip = els.launcherPill?.querySelector(".pill-grip") || els.launcherPill;
  if (!panel || !grip) return null;
  const panelRect = panel.getBoundingClientRect();
  const gripRect = grip.getBoundingClientRect();
  const pillWidth = Math.max(84, gripRect.width);
  const pillHeight = Math.max(8, gripRect.height);
  const pillCenterX = gripRect.width ? gripRect.left + gripRect.width / 2 : window.innerWidth / 2;
  const pillCenterY = gripRect.height ? gripRect.top + gripRect.height / 2 : window.innerHeight - 16;
  const dx = pillCenterX - (panelRect.left + panelRect.width / 2);
  const dy = pillCenterY - (panelRect.top + panelRect.height / 2);
  const insetX = Math.max(0, (panelRect.width - pillWidth) / 2);
  const insetY = Math.max(0, (panelRect.height - pillHeight) / 2);
  return {
    panel,
    pill: {
      transform: `translate(${dx}px, ${dy}px)`,
      clipPath: `inset(${insetY}px ${insetX}px round 999px)`,
    },
    full: { transform: "translate(0px, 0px)", clipPath: "inset(0px 0px round 22px)" },
  };
}

function morphLauncher(direction, onDone = null) {
  const previous = ui.launcherMorph;
  ui.launcherMorph = null;
  previous?.animations.forEach((animation) => animation.cancel());
  const frames = prefersReducedMotion() ? null : launcherMorphKeyframes();
  if (!frames || typeof frames.panel.animate !== "function") {
    onDone?.();
    return;
  }
  const opening = direction === "open";
  const content = [...frames.panel.children];
  const animations = [
    frames.panel.animate(
      opening ? [frames.pill, frames.full] : [frames.full, frames.pill],
      {
        duration: opening ? LAUNCHER_MORPH_OPEN_MS : LAUNCHER_MORPH_CLOSE_MS,
        easing: opening ? EASE_SPRING : "cubic-bezier(0.5, 0, 0.75, 0)",
        fill: "both",
      },
    ),
    els.launcherPalette.animate(
      [{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }],
      { duration: opening ? 220 : LAUNCHER_MORPH_CLOSE_MS, easing: opening ? EASE_OUT : "ease", fill: "both" },
    ),
    ...content.map((child) =>
      child.animate(
        [{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }],
        opening
          ? { duration: 200, delay: 120, easing: EASE_OUT, fill: "both" }
          : { duration: 110, easing: "ease-in", fill: "both" },
      ),
    ),
  ];
  const morph = { closing: !opening, animations };
  ui.launcherMorph = morph;
  animations[0].finished
    .then(() => {
      if (ui.launcherMorph !== morph) return;
      ui.launcherMorph = null;
      animations.forEach((animation) => animation.cancel());
      onDone?.();
    })
    .catch(() => {});
}

function closeLauncher() {
  if (!ui.launcherOpen) return;
  ui.launcherOpen = false;
  ui.launcherPanel = null;
  ui.aiResponse = null;
  ui.aiOpen = false;
  morphLauncher("close", () => renderLauncherPalette());
  renderLauncherPalette();
  if (els.launcherPalette.contains(document.activeElement)) {
    document.activeElement.blur();
  }
}

function launcherGoBack() {
  if (!ui.launcherOpen || !ui.launcherPanel) return false;
  ui.launcherPanel = null;
  ui.launcherQuery = "";
  ui.launcherActiveIndex = 0;
  ui.aiResponse = null;
  ui.aiOpen = false;
  els.launcherInput.value = "";
  renderLauncherPalette();
  els.launcherInput.focus();
  return true;
}

function executeLauncherResult(result, options = {}) {
  if (!result || !result.action) return;
  const action = result.action;
  const modifierKey = Boolean(
    options.event?.shiftKey ||
      options.event?.metaKey ||
      options.event?.ctrlKey ||
      options.event?.altKey,
  );
  const fromClipboardList = ui.launcherPanel === "clipboards";
  if (action.type === "panel") {
    ui.launcherPanel = action.panel;
    ui.launcherQuery = "";
    ui.launcherActiveIndex = 0;
    ui.aiResponse = null;
    ui.aiOpen = false;
    els.launcherInput.value = "";
    renderLauncherPalette();
    els.launcherInput.focus();
    return;
  }
  closeLauncher();

  if (action.type === "app") {
    commit(State.launchAppWindow(state, action.appId));
  } else if (action.type === "new-window") {
    commit(State.openNewWindow(state, action.appId));
  } else if (action.type === "window") {
    const win = state.windows[action.windowId];
    const next = win?.open
      ? State.focusWindow(state, action.windowId)
      : State.openWindow(state, action.windowId);
    commit(next);
  } else if (action.type === "clipboard") {
    const clip = state.clipboards[action.clipboardId];
    const clipTitle = clip ? clipText(clip).title : "";
    if (fromClipboardList && !modifierKey) {
      ui.clipboardFocusId = action.clipboardId;
      showToast(clip ? t("Copied “{name}” (mock)", { name: clipTitle }) : t("Clipboard selected"));
      return;
    }
    ui.clipboardFocusId = action.clipboardId;
    const group = Object.values(state.groups).find((candidate) =>
      candidate.items.some(
        (item) => item.type === "clipboard" && item.id === action.clipboardId,
      ),
    );
    if (group) {
      openShelfClipboard(group.id, action.clipboardId);
    } else {
      showToast(t("Clipboard shelf not found"));
    }
  } else if (action.type === "workspace") {
    commit(State.setActiveWorkspace(state, action.workspaceId));
  } else if (action.type === "group") {
    // Like clicking the group on its shelf (after switching to its
    // workspace): its windows are shown, or a clipboard-only group opens
    // its clipboard list.
    const group = state.groups[action.groupId];
    if (!group) return;
    if (group.workspaceId && group.workspaceId !== state.activeWorkspaceId) {
      commit(State.setActiveWorkspace(state, group.workspaceId));
    }
    if (!activateShelfGroup(group.id)) openShelfClipboard(group.id);
  } else if (action.type === "workspace-overview") {
    openWorkspaceOverview();
  } else if (action.type === "desktop") {
    commit(State.toggleShowDesktop(state));
  } else if (action.type === "new-workspace") {
    createAndSwitchWorkspace();
  } else if (action.type === "session") {
    sessionAction(action.session);
  } else if (action.type === "reset") {
    resetMockup();
  }
}

// The Mock AI button in the search box: answers what is typed there, or
// offers some questions while it is empty. Pressing it again puts them away.
function toggleLauncherAi() {
  const query = ui.launcherQuery.trim();
  if (ui.aiResponse || ui.aiOpen) {
    ui.aiResponse = null;
    ui.aiOpen = false;
  } else if (query) {
    ui.aiResponse = State.getAiReply(query);
  } else {
    ui.aiOpen = true;
  }
  renderLauncherPalette();
  els.launcherInput.focus();
}

function submitAiPrompt(prompt) {
  if (!ui.launcherOpen) {
    ui.launcherOpen = true;
    els.launcherPalette.hidden = false;
  }
  ui.launcherQuery = prompt;
  els.launcherInput.value = prompt;
  ui.aiResponse = State.getAiReply(prompt);
  ui.launcherActiveIndex = 0;
  renderLauncherPalette();
}

function createAndSwitchWorkspace() {
  let next = State.createDynamicWorkspace(state);
  const workspace = next.workspaces[next.workspaces.length - 1];
  next = State.setActiveWorkspace(next, workspace.id);
  closeWorkspaceOverview();
  commit(next);
}

function toggleWindowPin(windowId) {
  const win = state.windows[windowId];
  if (!win) return;
  if (win.pinned) {
    commit(State.setWindowPinned(state, windowId, false));
    return;
  }
  const layout = ui.windowLayouts.get(windowId);
  const rawX = layout ? layout.x : win.x;
  const rawY = layout ? layout.y : win.y;
  const x = Math.max(24, Math.min(window.innerWidth - win.width - 24, rawX));
  const y = Math.max(52, Math.min(window.innerHeight - win.height - 24, rawY));
  commit(State.setWindowPinned(state, windowId, true, { x, y }));
}

function resetMockup() {
  endOverview();
  ui.clipboardFocusId = null;
  ui.shelfClipboard = null;
  ui.shelfWorkspace = { left: state.activeWorkspaceId, right: state.activeWorkspaceId };
  ui.shelfScrollWorkspaces = { left: state.activeWorkspaceId, right: state.activeWorkspaceId };
  ui.shelfKnownKeys = null;
  ui.shelfEnteringKeys = new Set();
  ui.shelfSuppressEnter = true;
  ui.selection.clear();
  ui.minimizing.clear();
  ui.windowLayouts.clear();
  ui.windowDisplaySizes.clear();
  ui.windowDisplayPositions.clear();
  ui.customization = State.normalizeCustomization(null);
  setStatusLayout(ui.customization.status);
  setAppNameDisplay("full");
  ui.customizing = false;
  setSoundOption("systemSounds", true);
  setSoundOption("gameSound", true);
  ui.tilingGap = 8;
  ui.focusFollowsPointer = true;
  setOverviewBackdrop("blur");
  applyDisplayOptions(null);
  setShelfTilt(DEFAULT_SHELF_TILT);
  ui.control.brightness = 100;
  ui.control.nightShift = false;
  ui.control.focus = false;
  for (const id of [...ui.sidebar.keys()]) {
    const first = windowEls.get(id)?.querySelector("[data-sidebar-entry]")?.dataset.sidebarEntry;
    if (first) selectSidebarEntry(id, first);
  }
  ui.sidebar.clear();
  applyBrightness();
  ui.mediaSession = true;
  showCalendarMonth(null);
  updateBlokk(BLOKK_TASKS);
  updateRelay({ channelId: RELAY_CHANNELS[0].id, channels: RELAY_CHANNELS });
  updateTally({ category: null, entries: TALLY_ENTRIES });
  ui.fileSelection.clear();
  ui.codeTab.clear();
  ui.filePane = false;
  setFilesView("icons");
  keepBurgerSessions(() => false);
  forgetBurgerBest();
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content === "burger") $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
  }
  ui.filePreview.clear();
  closeAllBanners();
  setNotices(initialNotices(Date.now()));
  ui.notifier = { sender: 0, style: "banner", delay: 0 };
  for (const [name, value] of Object.entries(ui.notifier)) setNotifierChoice(name, String(value));
  ui.browser.clear();
  ui.browserTabs = "top";
  for (const id of windowEls.keys()) {
    if (state.windows[id]?.content === "browser") refreshBrowserWindow(id);
  }
  ui.accent = normalizeAccent(null);
  ui.wallpaper = normalizeWallpaper(null);
  ui.themeChosen = false;
  applyTheme(browserTheme());
  try {
    window.localStorage.removeItem(APPEARANCE_STORAGE_KEY);
    window.localStorage.removeItem(DISPLAY_STORAGE_KEY);
    window.localStorage.removeItem(CUSTOMIZATION_STORAGE_KEY);
    window.localStorage.removeItem(LAYOUT_STORAGE_KEY);
  } catch {
    // Best-effort cleanup.
  }
  closePopover();
  const next = State.resetState();
  state = next;
  persistState();
  render({ flip: true });
  showToast(t("Mockup reset to the initial layout"));
}

function switchWorkspace(workspaceId) {
  if (workspaceId === "new") {
    createAndSwitchWorkspace();
    return;
  }
  ui.peekSuppressUntil = Date.now() + 400;
  closeWorkspaceOverview();
  renderWorkspaceOverlay();
  commit(State.setActiveWorkspace(state, workspaceId));
}

function storeWindowsOutsideGroup(current, groupId) {
  let next = current;
  const openWindows = Object.values(current.windows).filter(
    (win) => win.open && win.workspaceId === current.activeWorkspaceId,
  );
  for (const win of openWindows) {
    const group = Object.values(current.groups).find((candidate) =>
      candidate.items.some((item) => item.type === "window" && item.id === win.id),
    );
    if (!group || group.id !== groupId) {
      next = State.minimizeWindow(next, win.id, minimizePlacement(win.id));
    }
  }
  return next;
}

function minimizeOpenWindowsExcept(current, keepWindowId) {
  let next = current;
  for (const win of Object.values(current.windows)) {
    if (
      win.open &&
      win.id !== keepWindowId &&
      win.workspaceId === current.activeWorkspaceId
    ) {
      next = State.minimizeWindow(next, win.id, minimizePlacement(win.id));
    }
  }
  return next;
}

function selectionKey(groupId, itemId) {
  return `${groupId}:${itemId}`;
}

function activateShelfGroup(groupId, focusId = null) {
  const group = state.groups[groupId];
  if (!group) return false;
  const windowIds = group.items
    .filter((item) => item.type === "window" && state.windows[item.id])
    .map((item) => item.id);
  if (!windowIds.length) return false;
  let next = storeWindowsOutsideGroup(state, groupId);
  const ordered = focusId
    ? [...windowIds.filter((id) => id !== focusId), focusId]
    : windowIds;
  for (const id of ordered) {
    next = State.openWindow(next, id);
  }
  commit(next);
  return true;
}

function activateShelfCard(card) {
  if (!card) return;
  const kind = card.dataset.itemKind;
  const id = card.dataset.itemId;
  const groupId = card.dataset.groupId;
  if (!id) return;
  ui.selection.clear();
  if (kind === "window") {
    if (groupId && activateShelfGroup(groupId, id)) return;
    const next = State.openWindow(
      groupId ? minimizeOpenWindowsExcept(state, id) : state,
      id,
    );
    commit(next);
  } else if (kind === "clipboard") {
    openShelfClipboard(groupId, id);
  }
}

function buildShelfItemContextMenu(item, group) {
  const items = [];
  if (item.type === "window") {
    const win = state.windows[item.id];
    if (!win) return [];
    items.push(
      {
        label: t(win.open ? "Focus window" : "Open window"),
        icon: "window",
        action: () => {
          const next = minimizeOpenWindowsExcept(state, win.id);
          commit(State.openWindow(next, win.id));
        },
      },
      {
        label: t("Minimize"),
        icon: "minus",
        disabled: !win.open,
        action: () => minimizeWindowAnimated(win.id),
      },
    );
  } else {
    const clip = state.clipboards[item.id];
    if (!clip) return [];
    items.push(
      {
        label: t("Show in clipboard shelf"),
        icon: "clipboard",
        action: () => {
          ui.clipboardFocusId = clip.id;
          openShelfClipboard(group.id, clip.id);
        },
      },
      {
        label: t("Copy (mock)"),
        icon: "check",
        action: () => showToast(t("Copied “{name}” (mock)", { name: clipText(clip).title })),
      },
    );
  }

  const otherSide = group.side === "left" ? "right" : "left";
  const sideLabel = otherSide === "left" ? t("left") : t("right");
  items.push(
    {
      label: t("Move to {side} shelf", { side: sideLabel }),
      icon: "grid",
      action: () =>
        commit(State.moveItemToNewGroup(state, item, state.activeWorkspaceId, otherSide)),
    },
    {
      label: t("Move to new workspace"),
      icon: "plus",
      action: () => commit(State.moveItemToNewWorkspace(state, item)),
    },
  );
  return items;
}

function buildGroupContextMenu(group) {
  const otherSide = group.side === "left" ? "right" : "left";
  const sideLabel = otherSide === "left" ? t("left") : t("right");
  return [
    {
      label: t("Move group to {side} shelf", { side: sideLabel }),
      icon: "grid",
      action: () =>
        commit(State.moveGroupTo(state, group.id, state.activeWorkspaceId, otherSide)),
    },
    {
      label: t("Move group to next workspace"),
      icon: "chevronRight",
      action: () => {
        const index = state.workspaces.findIndex((workspace) => workspace.id === state.activeWorkspaceId);
        const target = state.workspaces[(index + 1) % state.workspaces.length];
        commit(State.moveGroupTo(state, group.id, target.id, group.side));
      },
    },
  ];
}

function buildDesktopContextMenu() {
  return [
    {
      label: t("Workspace overview"),
      icon: "grid",
      action: () => openWorkspaceOverview(),
    },
    {
      label: state.showDesktop ? t("Restore windows") : t("Show desktop"),
      icon: "desktop",
      action: () => commit(State.toggleShowDesktop(state)),
    },
    {
      label: t("Open launcher"),
      icon: "search",
      action: () => openLauncher(),
    },
    {
      label: t("Reset mockup"),
      icon: "shuffle",
      danger: true,
      action: () => resetMockup(),
    },
  ];
}

function handleContextMenu(event) {
  const card = event.target.closest(".shelf-card");
  const groupEl = event.target.closest(".shelf-group");
  const windowEl = event.target.closest(".window");

  if (card) {
    const group = state.groups[card.dataset.groupId];
    if (!group) return;
    const item = { type: card.dataset.itemKind, id: card.dataset.itemId };
    const items = buildShelfItemContextMenu(item, group);
    event.preventDefault();
    ui.contextMenu = { x: event.clientX, y: event.clientY, items };
    renderContextMenu();
    return;
  }

  if (groupEl) {
    const group = state.groups[groupEl.dataset.groupId];
    if (!group) return;
    event.preventDefault();
    ui.contextMenu = { x: event.clientX, y: event.clientY, items: buildGroupContextMenu(group) };
    renderContextMenu();
    return;
  }

  if (windowEl) {
    const id = windowEl.dataset.windowId;
    const win = state.windows[id];
    if (!win) return;
    event.preventDefault();
    ui.contextMenu = {
      x: event.clientX,
      y: event.clientY,
      items: [
        {
          label: t("Copy mock snippet"),
          icon: "clipboard",
          action: () => {
            const group = Object.values(state.groups).find((candidate) =>
              candidate.items.some((item) => item.type === "window" && item.id === id),
            );
            const title = windowTitle(win.title);
            const next = State.addClipboardToGroup(
              state,
              {
                title: t("{name} snippet", { name: appName(win.appId) }),
                kind: "text",
                preview: t("Copied from {title}", { title }),
                detail: t("Mock clipboard copied from {title}", { title }),
                source: t("Copy"),
              },
              group?.id || state.selectedGroupId,
            );
            commit(next, { toast: t("Copied from {title} to the current group", { title }) });
          },
        },
        {
          label: t(win.pinned ? "Unpin from PiP" : "Pin as PiP"),
          icon: "window",
          action: () => toggleWindowPin(id),
        },
        dockFavoriteMenuItem(win.appId),
        {
          label: state.maximizedWindowId === id ? t("Restore window") : t("Maximize window"),
          icon: "maximize",
          action: () => commit(State.toggleMaximize(state, id)),
        },
        {
          label: t("Minimize window"),
          icon: "minus",
          action: () => minimizeWindowAnimated(id),
        },
        {
          label: t("Close window"),
          icon: "x",
          danger: true,
          action: () => closeWindowAnimated(id),
        },
      ].filter(Boolean),
    };
    renderContextMenu();
    return;
  }

  if (event.target.closest(".desktop-canvas")) {
    event.preventDefault();
    ui.contextMenu = { x: event.clientX, y: event.clientY, items: buildDesktopContextMenu() };
    renderContextMenu();
  }
}

function externalDragTypes(event) {
  const transfer = event.dataTransfer;
  if (!transfer) return false;
  const types = Array.from(transfer.types || []);
  return types.includes("Files") || types.includes("text/uri-list");
}

function clearExternalDropVisuals() {
  ui.externalDragDepth = 0;
  ui.externalDropTarget = null;
  if (els.app) els.app.classList.remove("is-external-drag");
  if (els.desktop) els.desktop.classList.remove("is-drop-target");
  $$(".shelf-group.is-drop-target, .shelf.is-drop-target").forEach((element) => {
    element.classList.remove("is-drop-target");
  });
  if (els.externalDropHint) {
    els.externalDropHint.hidden = true;
    els.externalDropHint.innerHTML = "";
  }
}

function findExternalDropTarget(event) {
  const groupElement = event.target.closest?.(".shelf-group");
  if (groupElement) {
    return {
      type: "group",
      groupId: groupElement.dataset.groupId,
      element: groupElement,
    };
  }
  const shelfElement = event.target.closest?.(".shelf");
  if (shelfElement) {
    return {
      type: "shelf",
      side: shelfElement.dataset.side,
      element: shelfElement,
      dropY: event.clientY,
    };
  }
  if (event.target.closest?.(".desktop-canvas")) {
    return { type: "desktop", element: els.desktop };
  }
  return null;
}

function handleExternalDragOver(event) {
  if (ui.drag || !externalDragTypes(event)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  const target = findExternalDropTarget(event);
  if (!target) {
    clearExternalDropVisuals();
    return;
  }
  if (ui.externalDropTarget?.element && ui.externalDropTarget.element !== target.element) {
    ui.externalDropTarget.element.classList.remove("is-drop-target");
  }
  ui.externalDropTarget = target;
  target.element.classList.add("is-drop-target");
  els.app.classList.add("is-external-drag");
  els.externalDropHint.hidden = false;
  const label =
    target.type === "group"
      ? t("Drop files or paths into this group")
      : target.type === "shelf"
        ? t("Drop files or paths onto the {side} shelf", { side: target.side === "left" ? t("left") : t("right") })
        : t("Drop files or paths to create a clipboard group");
  els.externalDropHint.innerHTML = `${svgIcon("folder")}<span>${escapeHtml(label)}</span>`;
}

function handleExternalDragLeave(event) {
  if (ui.drag) return;
  if (event.relatedTarget && els.desktop.contains(event.relatedTarget)) return;
  if (event.relatedTarget === null) clearExternalDropVisuals();
}

function collectDroppedEntries(transfer) {
  const entries = [];
  const seen = new Set();
  const add = (name, path, kind) => {
    const cleanName = String(name || path || "").trim();
    const cleanPath = String(path || cleanName).trim();
    if (!cleanName) return;
    const key = `${kind}:${cleanName}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ name: cleanName, path: cleanPath, kind });
  };

  try {
    const uriList = transfer.getData("text/uri-list");
    for (const line of uriList.split(/\r?\n/)) {
      const uri = line.trim();
      if (!uri || uri.startsWith("#")) continue;
      try {
        const url = new URL(uri);
        if (url.protocol === "file:") {
          const path = decodeURIComponent(url.pathname);
          const name = decodeURIComponent(path.replace(/\/+$/g, "").split("/").pop() || path);
          add(name, path, path.endsWith("/") ? "directory" : "file");
        } else if (url.protocol === "http:" || url.protocol === "https:") {
          add(`${url.hostname}${url.pathname}`, uri, "link");
        }
      } catch {
        if (uri.startsWith("/") || uri.startsWith("~/")) {
          const name = uri.replace(/\/+$/g, "").split("/").pop() || uri;
          add(name, uri, uri.endsWith("/") ? "directory" : "file");
        }
      }
    }
  } catch {
    // Some browsers restrict getData outside drop handling.
  }

  const items = transfer.items ? Array.from(transfer.items) : [];
  for (const item of items) {
    if (item.kind !== "file") continue;
    try {
      const entry = typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null;
      if (entry) {
        const path = entry.fullPath && entry.fullPath !== `/${entry.name}` ? entry.fullPath : entry.name;
        add(entry.name, path, entry.isDirectory ? "directory" : "file");
        continue;
      }
    } catch {
      // Fall back to the File metadata below.
    }
    const file = typeof item.getAsFile === "function" ? item.getAsFile() : null;
    if (file) add(file.name, file.name, "file");
  }

  const files = transfer.files ? Array.from(transfer.files) : [];
  for (const file of files) {
    add(file.name, file.name, "file");
  }

  if (entries.length === 0) {
    try {
      const text = transfer.getData("text/plain");
      for (const line of text.split(/\r?\n/)) {
        const path = line.trim();
        if (!path) continue;
        if (path.startsWith("/") || path.startsWith("~/") || path.includes("\\")) {
          const name = path.replace(/[\\/]+$/g, "").split(/[\\/]/).pop() || path;
          add(name, path, /[\\/]$/.test(path) ? "directory" : "file");
        }
      }
    } catch {
      // Ignore unavailable plain-text payloads.
    }
  }

  return entries;
}

function handleExternalDrop(event) {
  if (ui.drag || !externalDragTypes(event)) return;
  event.preventDefault();
  const target = ui.externalDropTarget || findExternalDropTarget(event);
  const entries = collectDroppedEntries(event.dataTransfer);
  clearExternalDropVisuals();
  if (entries.length === 0) {
    showToast(t("No files or paths were found in the drop"));
    return;
  }

  let next;
  if (target?.type === "group") {
    next = State.addDroppedEntries(state, entries, { groupId: target.groupId });
  } else if (target?.type === "shelf") {
    next = State.addDroppedEntries(state, entries, {
      workspaceId: state.activeWorkspaceId,
      side: target.side,
      before: shelfDropBefore(target.side, event.clientY),
    });
  } else {
    next = State.addDroppedEntries(state, entries, {
      workspaceId: state.activeWorkspaceId,
      side: event.clientX < window.innerWidth / 2 ? "left" : "right",
    });
  }

  if (next !== state) {
    commit(next);
  }
}

function trackPointer(downEvent, handlers) {
  if (downEvent.button !== 0) return;
  const startX = downEvent.clientX;
  const startY = downEvent.clientY;
  const threshold = handlers.threshold ?? 6;
  let started = false;

  const onMove = (event) => {
    if (!started) {
      if (Math.hypot(event.clientX - startX, event.clientY - startY) < threshold) return;
      started = true;
      handlers.onStart?.(event);
    }
    handlers.onMove?.(event);
  };

  const cleanup = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    window.removeEventListener("keydown", onKey, true);
  };

  const onUp = (event) => {
    cleanup();
    if (started) {
      handlers.onEnd?.(event);
    }
  };

  const onCancel = () => {
    cleanup();
    if (started) handlers.onCancel?.();
  };

  const onKey = (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    cleanup();
    if (started) handlers.onCancel?.();
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onCancel);
  window.addEventListener("keydown", onKey, true);
}

// The light of a held thumbnail goes on where it was in the copy and fades.
function fadeClonedLight(light, source) {
  const style = getComputedStyle(source);
  const from = { opacity: style.opacity, "--light-p": style.getPropertyValue("--light-p") || "0" };
  light.classList.remove("is-lit", "is-spread");
  requestAnimationFrame(() => {
    light.animate([from, { opacity: 0, "--light-p": from["--light-p"] }], { duration: 500, easing: "ease-out" }).onfinish = () => light.remove();
  });
}

const GHOST_LIFT_MS = 520;

// Picking up must not show a cut from the thumbnail to its ghost: the ghost
// starts as an exact copy of the thumbnail (place, size, tilt, no shadow) and
// `--ghost-lift` takes it from there to the carried look, while an offset that
// runs out lets it catch up with the pointer.
function liftGhost(ghost, sourceElement, sourceCard) {
  ghost.classList.add("is-picked-up");
  const sources = sourceElement.matches(".shelf-card") ? [sourceElement] : [...sourceElement.querySelectorAll(".shelf-card")];
  const cards = [...ghost.querySelectorAll(".shelf-card")];
  cards.forEach((card, index) => {
    const style = getComputedStyle(sources[index]);
    for (const [name, from] of [["--from-tilt", "--sm-tilt"], ["--from-scale", "--sm-lift"], ["--from-stack", "--sm-scale"]]) {
      card.style.setProperty(name, style.getPropertyValue(from).trim());
    }
    const [, brightness = 1] = style.filter.match(/brightness\(([\d.]+)\)/) || [];
    const [, saturate = 1] = style.filter.match(/saturate\(([\d.]+)\)/) || [];
    card.style.setProperty("--from-light", brightness);
    card.style.setProperty("--from-saturate", saturate);
    card.style.setProperty("--from-w", `${sources[index].offsetWidth}px`);
    card.style.setProperty("--from-h", `${sources[index].offsetHeight}px`);
  });
  return (event) => {
    if (prefersReducedMotion()) return;
    ghost.classList.add("is-lifting");
    const card = frontShelfCard(ghost);
    ghost.style.setProperty("--ghost-lift", "0");
    const from = sourceCard.getBoundingClientRect();
    const start = card.getBoundingClientRect();
    ghost.style.removeProperty("--ghost-lift");
    const x = from.left + from.width / 2 - start.left - start.width / 2;
    const y = from.top + from.height / 2 - start.top - start.height / 2;
    const animation = ghost.animate(
      [{ "--ghost-lift": 0, translate: `${x}px ${y}px` }, { "--ghost-lift": 1, translate: "0px 0px" }],
      { duration: GHOST_LIFT_MS, easing: EASE_OUT },
    );
    animation.onfinish = () => ghost.classList.remove("is-lifting");
    positionGhost(event);
  };
}

function createThumbnailGhost(sourceElement, extraClass = "", wrapperClass = "", options = {}) {
  els.dragLayer.innerHTML = `<div class="drag-ghost-thumb ${extraClass} ${wrapperClass}"></div>`;
  const ghost = $(".drag-ghost-thumb", els.dragLayer);
  // A carried group is wrapped in a neutralised shelf so it keeps the exact
  // shelf look (tilt, fan, theme) instead of a flattened copy.
  const host = options.shelfSide
    ? ghost.appendChild(Object.assign(document.createElement("div"), {
        className: `shelf shelf-${options.shelfSide} drag-ghost-shelf`,
      }))
    : ghost;
  const clone = sourceElement.cloneNode(true);
  for (const attribute of ["data-item-id", "data-group-id", "data-workspace-id", "tabindex", "role", "aria-label"]) {
    clone.removeAttribute(attribute);
    clone.querySelectorAll(`[${attribute}]`).forEach((element) => element.removeAttribute(attribute));
  }
  clone.classList.remove("is-selected", "is-drag-source");
  const lights = [...sourceElement.querySelectorAll("pointer-light")];
  clone.querySelectorAll("pointer-light").forEach((light, index) => fadeClonedLight(light, lights[index]));
  host.append(clone);
  return ghost;
}

// Front card of a ghost or a shelf group (stack index 0), else its first card.
function frontShelfCard(container) {
  return container?.querySelector('.shelf-card[style*="--stack-index:0;"]') || container?.querySelector(".shelf-card") || null;
}

// Keeps the point where a shelf thumbnail was grabbed under the cursor.
// The ghost's styling (zoom, scale, centring and the tilt that changes with
// the pointer) moves its card away from the pointer, so every move measures
// where the ghost's front card actually is and shifts the ghost to put the
// grabbed point back under the pointer. The grab offset scales with the
// ghost's size. Also records the vertical offset from the pointer to the
// card's centre, which shelf drops use so a drop lands where the ghost is.
function anchorGhostToGrab(ghost, sourceCard, startEvent) {
  if (!ghost || !sourceCard || !ui.drag) return;
  const source = sourceCard.getBoundingClientRect();
  const card = frontShelfCard(ghost);
  if (!card || !source.width) return;
  ui.drag.grab = {
    x: (startEvent.clientX - (source.left + source.width / 2)) / source.width,
    y: (startEvent.clientY - (source.top + source.height / 2)) / source.height,
  };
  positionGhost(startEvent);
}

// Rect of an element with running animations (the ghost's pop-in) jumped to
// their end state.
function restingRect(root, element) {
  const animations = (root.getAnimations?.({ subtree: true }) || []).filter((animation) => animation.playState === "running");
  const saved = animations.map((animation) => animation.currentTime);
  animations.forEach((animation) => {
    const end = animation.effect?.getComputedTiming?.().endTime;
    if (Number.isFinite(end)) animation.currentTime = end - 0.001;
  });
  const rect = element.getBoundingClientRect();
  animations.forEach((animation, index) => {
    animation.currentTime = saved[index];
  });
  return rect;
}

function positionGhost(event) {
  const ghost = $(".drag-ghost, .drag-ghost-thumb", els.dragLayer);
  if (!ghost) return;
  const drag = ui.drag;
  const shift = drag?.ghostShift || { x: 0, y: 0 };
  ghost.style.left = `${event.clientX + shift.x}px`;
  ghost.style.top = `${event.clientY + shift.y}px`;
  // A carried shelf thumbnail behaves like a card held in space and always
  // faces the middle of the screen: near a shelf it takes that shelf's tilt,
  // in the middle it faces the viewer, and in between it turns gradually
  // (--ghost-dir, -1…1). Its height adds a slight pitch (--ghost-pitch).
  if (ghost.classList.contains("drag-ghost-thumb")) {
    const { dir, pitch } = ghostOrientation(
      event.clientX,
      event.clientY,
      window.innerWidth || 1440,
      window.innerHeight || 900,
    );
    ghost.style.setProperty("--ghost-dir", dir.toFixed(3));
    ghost.style.setProperty("--ghost-pitch", pitch.toFixed(3));
  }
  const card = drag?.grab ? frontShelfCard(ghost) : null;
  if (!card) return;
  // The projection of the tilted card depends a little on where it is, so
  // refine twice (sub-pixel after the second pass).
  let next = shift;
  for (let pass = 0; pass < 2; pass += 1) {
    const rect = restingRect(ghost, card);
    if (!rect.width) return;
    const wantX = event.clientX - drag.grab.x * rect.width;
    const wantY = event.clientY - drag.grab.y * rect.height;
    next = {
      x: next.x + wantX - (rect.left + rect.width / 2),
      y: next.y + wantY - (rect.top + rect.height / 2),
    };
    drag.cardCenterDy = -drag.grab.y * rect.height;
    ghost.style.left = `${event.clientX + next.x}px`;
    ghost.style.top = `${event.clientY + next.y}px`;
  }
  drag.ghostShift = next;
}

function enterDragOverview() {
  beginOverview();
  ui.dragOverview = true;
  hideShelfWorkspaceSwitch();
  els.app.classList.add("is-drag-overview");
  renderWorkspaceOverlay();
}

function syncDragOverview(event) {
  const drag = ui.drag;
  if (!drag || drag.kind === "desktop" || drag.kind === "external") return;
  if (ui.dragOverview) {
    trackOverviewPointer(event);
    return;
  }
  // After leaving at a corner the overview opens again only once the pointer
  // has been away from the top of the screen.
  const { width, height } = overviewViewport();
  if (!screenCornerAt(event.clientX, event.clientY, width, height)) drag.atReturnCorner = false;
  if (event.clientY > DRAG_OVERVIEW_ZONE) drag.overviewLatched = false;
  if (!drag.overviewLatched && dragOverviewTriggered(drag, event.clientY)) {
    enterDragOverview();
  }
}

function clearDragState() {
  ui.drag = null;
  ui.dragTarget = null;
  els.dragLayer.innerHTML = "";
  els.workspaceDropBar.hidden = true;
  els.workspaceDropBar.innerHTML = "";
  els.app.classList.remove("is-dragging");
  $$(".is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
  $$(".is-drag-source").forEach((element) => element.classList.remove("is-drag-source"));
}

function finishDrag() {
  clearDragState();
  if (ui.dragOverview) endOverview();
  ui.suppressClickUntil = Date.now() + 260;
  renderWorkspaceOverlay();
}

// Height of the area at the top of the screen that opens the overview.
const DRAG_OVERVIEW_ZONE = 78;

function dragOverviewTriggered(drag, y) {
  return Boolean(
    drag &&
      Number.isFinite(drag.startY) &&
      y <= DRAG_OVERVIEW_ZONE &&
      y < drag.startY - 8,
  );
}

function hideDragSources(entries) {
  for (const entry of entries) {
    const sourceCard = shelfCardElement(entry.groupId, entry.id);
    if (!sourceCard) continue;
    sourceCard.classList.add("is-drag-source");
    const groupElement = sourceCard.closest(".shelf-group");
    if (!groupElement) continue;
    if (entry.type === "window") {
      const appId = state.windows[entry.id]?.appId;
      groupElement
        .querySelector(`.group-app-icon[data-app-icon="${CSS.escape(appId || "")}"]`)
        ?.classList.add("is-drag-source");
    } else {
      groupElement.querySelector(".group-clipboard-icon")?.classList.add("is-drag-source");
    }
  }
}

function startItemDrag(event, card) {
  const item = { type: card.dataset.itemKind, id: card.dataset.itemId };
  const groupId = card.dataset.groupId;
  const pointerStartY = event.clientY;
  let groupMode = false;
  trackPointer(event, {
    onStart: (startEvent) => {
      cancelGroupLongPress();
      // A long-pressed group (every thumbnail selected) moves as one group.
      if (isWholeGroupSelected(groupId)) {
        groupMode = true;
        beginGroupDrag(startEvent, groupId, pointerStartY);
        return;
      }
      // The long press may have re-rendered the shelf: use the live card.
      card = shelfCardElement(groupId, item.id) || card;
      closePopover();
      closeContextMenu();
      hideShelfWorkspaceSwitch();
      const preview =
        item.type === "window"
          ? state.windows[item.id]
          : state.clipboards[item.id];
      if (!preview) return;
      const key = selectionKey(card.dataset.groupId, item.id);
      let dragItems = [
        { type: item.type, id: item.id, groupId: card.dataset.groupId },
      ];
      if (ui.selection.has(key)) {
        dragItems = [];
        for (const selectedKey of ui.selection) {
          const separator = selectedKey.indexOf(":");
          const selectedGroupId = selectedKey.slice(0, separator);
          const selectedId = selectedKey.slice(separator + 1);
          const group = state.groups[selectedGroupId];
          const found = group?.items.find((entry) => entry.id === selectedId);
          if (found) {
            dragItems.push({ type: found.type, id: found.id, groupId: selectedGroupId });
          }
        }
        if (!dragItems.some((entry) => entry.type === item.type && entry.id === item.id)) {
          dragItems.push({ type: item.type, id: item.id, groupId: card.dataset.groupId });
        }
      }
      ui.drag = {
        kind: "item",
        item,
        items: dragItems,
        sourceGroupId: card.dataset.groupId,
        sourceElement: card,
        startY: pointerStartY,
      };
      const ghost = createThumbnailGhost(card, "is-item-ghost", "", {
        shelfSide: card.closest(".shelf")?.dataset.side || (card.closest(".shelf-right") ? "right" : "left"),
      });
      ghost.dataset.itemKind = item.type;
      if (dragItems.length > 1) {
        ghost.classList.add("is-multi-ghost");
        ghost.insertAdjacentHTML(
          "beforeend",
          `<span class="drag-multi-count">${dragItems.length}</span>`,
        );
      }
      const lift = liftGhost(ghost, card, card);
      positionGhost(startEvent);
      els.app.classList.add("is-dragging");
      anchorGhostToGrab(ghost, card, startEvent);
      lift(startEvent);
      hideDragSources(dragItems);
    },
    onMove: (moveEvent) => {
      syncDragOverview(moveEvent);
      positionGhost(moveEvent);
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      syncDragOverview(endEvent);
      const drag = ui.drag;
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, drag);
      finishDrag();
      if (!drag || !target) return;
      if (groupMode) applyGroupDrop(drag, target);
      else applyItemDrop(drag, target, endEvent);
    },
    onCancel: () => finishDrag(),
  });
}

// How long a dragged clipboard has to rest on the list's back button before
// the shelf returns to its group view (so it can be dropped into a group).
const CLIPBOARD_BACK_DWELL_MS = 280;

// Dragging an entry of the clipboard list carries it like a shelf card (the
// ghost is the item's own shelf thumbnail). Resting on the back button closes
// the list, and the drag continues over the group view.
function startClipboardListDrag(event, listItem) {
  const clipId = listItem.dataset.shelfClipboardItem;
  const groupId = ui.shelfClipboard?.groupId;
  const group = state.groups[groupId];
  if (!group || !state.clipboards[clipId]) return;
  let backTimer = 0;
  let overBack = false;
  const clearBack = () => {
    window.clearTimeout(backTimer);
    backTimer = 0;
    overBack = false;
    document.querySelectorAll(".shelf-clipboard-back.is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
  };
  const hideSource = () => {
    document
      .querySelectorAll(`[data-shelf-clipboard-item="${CSS.escape(clipId)}"], ${shelfCardSelector(groupId, clipId)}`)
      .forEach((element) => element.classList.add("is-drag-source"));
  };
  trackPointer(event, {
    onStart: (startEvent) => {
      closePopover();
      closeContextMenu();
      hideShelfWorkspaceSwitch();
      const item = { type: "clipboard", id: clipId };
      const template = document.createElement("div");
      template.innerHTML = renderShelfCard(item, 0, group).trim();
      const card = template.firstElementChild;
      if (!card) return;
      ui.drag = {
        kind: "item",
        item,
        items: [{ type: "clipboard", id: clipId, groupId }],
        sourceGroupId: groupId,
        sourceElement: listItem,
        startY: event.clientY,
      };
      const ghost = createThumbnailGhost(card, "is-item-ghost", "", { shelfSide: group.side });
      ghost.dataset.itemKind = "clipboard";
      hideSource();
      positionGhost(startEvent);
      els.app.classList.add("is-dragging");
    },
    onMove: (moveEvent) => {
      if (!ui.drag) return;
      syncDragOverview(moveEvent);
      positionGhost(moveEvent);
      const back = document
        .elementsFromPoint(moveEvent.clientX, moveEvent.clientY)
        .map((element) => element.closest?.("[data-close-shelf-clipboard]"))
        .find(Boolean);
      if (back && ui.shelfClipboard) {
        if (!overBack) {
          overBack = true;
          back.classList.add("is-drop-target");
          backTimer = window.setTimeout(() => {
            clearBack();
            closeShelfClipboard();
            hideSource();
          }, CLIPBOARD_BACK_DWELL_MS);
        }
        ui.dragTarget = null;
      } else {
        if (overBack) clearBack();
        ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      }
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      clearBack();
      const drag = ui.drag;
      const target = drag ? findDropTarget(endEvent.clientX, endEvent.clientY, drag) : null;
      // Released over the open list itself: nothing moves.
      const overList = document
        .elementsFromPoint(endEvent.clientX, endEvent.clientY)
        .some((element) => element.closest?.(".shelf-clipboard-view"));
      finishDrag();
      if (!drag || !target || overList) return;
      if (target.type === "group" && target.groupId === groupId) return;
      applyItemDrop(drag, target, endEvent);
    },
    onCancel: () => {
      clearBack();
      finishDrag();
    },
  });
}

function shelfCardSelector(groupId, itemId) {
  return `.shelf-card[data-group-id="${CSS.escape(groupId || "")}"][data-item-id="${CSS.escape(itemId || "")}"]`;
}

function shelfCardElement(groupId, itemId) {
  return document.querySelector(
    `.shelf-card[data-group-id="${CSS.escape(groupId || "")}"][data-item-id="${CSS.escape(itemId || "")}"]`,
  );
}

// True when the selection is exactly every item of the group, as a long
// press on the group leaves it.
function isWholeGroupSelected(groupId) {
  const group = state.groups[groupId];
  if (!group?.items.length || ui.selection.size !== group.items.length) return false;
  return group.items.every((item) => ui.selection.has(selectionKey(groupId, item.id)));
}

const GROUP_LONG_PRESS_MS = 450;

// Holding the pointer still on a shelf group selects all of its thumbnails;
// dragging them afterwards (or without releasing) moves the group.
function armGroupLongPress(downEvent, groupId) {
  cancelGroupLongPress();
  if (downEvent.button !== 0 || !state.groups[groupId]) return;
  const startX = downEvent.clientX;
  const startY = downEvent.clientY;
  const press = { fired: false, timer: 0, cleanup: null };
  const onMove = (event) => {
    if (Math.hypot(event.clientX - startX, event.clientY - startY) >= 6) cancelGroupLongPress();
  };
  const onUp = () => {
    if (press.fired) ui.suppressClickUntil = Date.now() + 260;
    cancelGroupLongPress();
  };
  press.cleanup = () => {
    clearTimeout(press.timer);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
  };
  press.timer = setTimeout(() => {
    const group = state.groups[groupId];
    if (!group) return;
    press.fired = true;
    window.removeEventListener("pointermove", onMove);
    selectWholeGroup(groupId);
  }, GROUP_LONG_PRESS_MS);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  ui.groupLongPress = press;
}

function cancelGroupLongPress() {
  ui.groupLongPress?.cleanup?.();
  ui.groupLongPress = null;
}

function selectWholeGroup(groupId) {
  const group = state.groups[groupId];
  if (!group) return;
  closePopover();
  closeContextMenu();
  ui.selection.clear();
  for (const item of group.items) ui.selection.add(selectionKey(groupId, item.id));
  // On the thumbnails as they are: rendering them again would cut off their
  // hover state, their light and the transition to the selected look.
  $$(".shelf .shelf-card[data-item-id]").forEach((card) => {
    card.classList.toggle("is-multi-selected", ui.selection.has(selectionKey(card.dataset.groupId, card.dataset.itemId)));
  });
}

function startGroupDrag(event, groupId, options = {}) {
  const pointerStartY = event.clientY;
  let started = false;
  trackPointer(event, {
    onStart: (startEvent) => {
      cancelGroupLongPress();
      if (options.requireSelected && !isWholeGroupSelected(groupId)) return;
      started = beginGroupDrag(startEvent, groupId, pointerStartY);
    },
    onMove: (moveEvent) => {
      if (!started) return;
      syncDragOverview(moveEvent);
      positionGhost(moveEvent);
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      if (!started) return;
      syncDragOverview(endEvent);
      const drag = ui.drag;
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, drag);
      finishDrag();
      if (!drag || !target) return;
      applyGroupDrop(drag, target);
    },
    onCancel: () => {
      if (started) finishDrag();
    },
  });
}

// The group keeps its own layout while it is carried: the ghost is a copy of
// the whole group with every thumbnail where it was, not a collapsed pile.
function beginGroupDrag(startEvent, groupId, startY) {
  const group = state.groups[groupId];
  const sourceElement = document.querySelector(
    `.shelf-group[data-group-id="${CSS.escape(groupId)}"]`,
  );
  if (!group || !sourceElement) return false;
  closePopover();
  closeContextMenu();
  hideShelfWorkspaceSwitch();
  ui.drag = {
    kind: "group",
    groupId,
    group,
    items: group.items.map((item) => ({ type: item.type, id: item.id, groupId })),
    sourceElement,
    startY,
  };
  const ghost = createThumbnailGhost(sourceElement, "is-group-ghost", "", {
    shelfSide: group.side,
  });
  const rect = sourceElement.getBoundingClientRect();
  // Keep the grab point under the cursor instead of centring the group on it.
  ghost.style.setProperty("--grab-x", `${startEvent.clientX - rect.left}px`);
  ghost.style.setProperty("--grab-y", `${startEvent.clientY - rect.top}px`);
  const frontSource = frontShelfCard(sourceElement);
  const lift = liftGhost(ghost, sourceElement, frontSource);
  positionGhost(startEvent);
  els.app.classList.add("is-dragging");
  anchorGhostToGrab(ghost, frontSource, startEvent);
  lift(startEvent);
  sourceElement.classList.add("is-drag-source");
  return true;
}

// True within a shelf's column, up to the screen edge beside it.
function isOverShelf(x, y) {
  return ["left", "right"].some((side) => {
    const rect = document.querySelector(`.shelf-${side}`)?.getBoundingClientRect();
    if (!rect || y < rect.top || y > rect.bottom) return false;
    return side === "left" ? x <= rect.right : x >= rect.left;
  });
}

// Columns of the strip with the dragged window taken out, keeping a map from
// the original column index to the index among the remaining columns.
function tileDragColumns(layout, dragId) {
  const columns = [];
  const indexMap = new Map();
  layout.columns.forEach((column, index) => {
    const windows = column.windows.filter((win) => win.id !== dragId);
    if (!windows.length) return;
    indexMap.set(index, columns.length);
    columns.push({ id: column.id, width: layout.widths[index], windows });
  });
  return { columns, indexMap };
}

// niri-style drop target, hit-tested against the strip as it was when the
// drag started (so the preview never feeds back into the hit test): the
// middle of a column stacks the window into it, anywhere else inserts a new
// column between its neighbours.
function computeTileDropTarget(layout, dragId, pointerX, pointerY, scroll = ui.tilingScroll) {
  const { columns, indexMap } = tileDragColumns(layout, dragId);
  let columnIndex = 0;
  for (const [originalIndex, rect] of layout.columnRects.entries()) {
    const mapped = indexMap.get(originalIndex);
    if (mapped === undefined) continue;
    const left = rect.x + scroll;
    const right = left + rect.width;
    const inset = rect.width * TILE_STACK_ZONE_INSET;
    if (pointerX >= left + inset && pointerX <= right - inset) {
      const windows = columns[mapped].windows;
      let position = 0;
      windows.forEach((win, row) => {
        const pos = layout.positions.get(win.id);
        if (pos && pointerY > pos.y + pos.height / 2) position = row + 1;
      });
      return { type: "stack", columnIndex: mapped, position };
    }
    if (pointerX > left + rect.width / 2) columnIndex = mapped + 1;
  }
  return { type: "column", columnIndex };
}

function applyTileDragPreview(layout, dragId, pointerX, pointerY) {
  const target = computeTileDropTarget(layout, dragId, pointerX, pointerY);
  const { columns } = tileDragColumns(layout, dragId);
  const dragWidth = layout.positions.get(dragId)?.width || layout.tileW;
  const spec = columns.map((column) => ({ width: column.width, windows: column.windows.slice() }));
  if (target.type === "stack") {
    spec[target.columnIndex]?.windows.splice(target.position, 0, null);
  } else {
    spec.splice(target.columnIndex, 0, { width: dragWidth, windows: [null] });
  }
  let cursor = 0;
  let slot = null;
  for (const column of spec) {
    const verticals = computeColumnVerticals(column.windows, layout.bounds, layout.gap);
    column.windows.forEach((win, row) => {
      if (!win) {
        slot = { x: cursor + ui.tilingScroll, y: verticals[row].top, width: column.width, height: verticals[row].height };
        return;
      }
      const element = windowEls.get(win.id);
      if (!element) return;
      placeWindow(win.id, {
        x: cursor + ui.tilingScroll,
        y: verticals[row].top,
        width: column.width,
        height: verticals[row].height,
      });
      element.classList.add("is-tile-reordering");
    });
    cursor += column.width + layout.gap;
  }
  showTileDropHint(slot, target.type);
  return target;
}

// Tile hint: a translucent frame where the dragged window will land (a new
// column slot or a row inside a stacked column).
function showTileDropHint(rect, kind) {
  let hint = els.windowLayer.querySelector(".tile-drop-hint");
  if (!rect) {
    hideTileDropHint();
    return;
  }
  const fresh = !hint;
  if (fresh) {
    hint = document.createElement("div");
    hint.className = "tile-drop-hint";
    hint.setAttribute("aria-hidden", "true");
    els.windowLayer.prepend(hint);
  }
  hint.dataset.kind = kind;
  hint.style.left = `${rect.x}px`;
  hint.style.top = `${rect.y}px`;
  hint.style.width = `${rect.width}px`;
  hint.style.height = `${rect.height}px`;
  if (fresh) void hint.offsetWidth;
  hint.classList.add("is-visible");
}

function hideTileDropHint() {
  const hint = els.windowLayer?.querySelector(".tile-drop-hint");
  if (!hint) return;
  hint.classList.remove("is-visible");
  window.setTimeout(() => {
    if (!hint.classList.contains("is-visible")) hint.remove();
  }, 220);
}

function clearTileDragPreview(layout, dragId = null) {
  hideTileDropHint();
  if (!layout) return;
  for (const win of layout.tiled) {
    if (win.id === dragId) continue;
    const element = windowEls.get(win.id);
    if (!element || !element.classList.contains("is-tile-reordering")) continue;
    const pos = layout.positions.get(win.id);
    if (pos) {
      placeWindow(win.id, { x: pos.x + ui.tilingScroll, y: pos.y, width: pos.width, height: pos.height });
    }
    element.classList.remove("is-tile-reordering");
  }
}

function cleanupWindowResize() {
  els.app.classList.remove("is-resizing");
  document.querySelectorAll(".is-resizing-window, .is-resizing-tile").forEach((element) => {
    element.classList.remove("is-resizing-window", "is-resizing-tile");
  });
}

function startWindowResize(event, windowId, direction) {
  const element = windowEls.get(windowId);
  const win = state.windows[windowId];
  if (!element || !win || state.maximizedWindowId === windowId || !direction) return;
  const layout = ui.tilingLayout;
  const isTiled = !win.pinned && Boolean(layout?.positions.has(windowId));
  if (isTiled) {
    const origin = layout.positions.get(windowId);
    const columnIndex = origin.columnIndex;
    const rowIndex = origin.rowIndex;
    const columns = layout.columns;
    const column = columns[columnIndex];
    if (!column) return;
    const stacked = column.windows.length > 1;
    const startX = event.clientX;
    const startY = event.clientY;
    const baseWidths = layout.widths.slice();
    const baseVerticals = columns.map((entry) =>
      entry.windows.map((member) => {
        const pos = layout.positions.get(member.id);
        return { top: pos.y, height: pos.height };
      }),
    );
    const baseScroll = ui.tilingScroll;
    const minWidth = TILE_MIN_WIDTH;
    const minHeight = TILE_MIN_HEIGHT;
    let previewWidths = baseWidths.slice();
    let previewVerticals = baseVerticals.map((rows) => rows.map((row) => ({ ...row })));
    let previewScroll = baseScroll;
    const applyPreview = () => {
      const previewLayout = buildTiledLayout(
        columns,
        previewWidths,
        layout.bounds,
        layout.gap,
        previewVerticals,
      );
      layout.tiled.forEach((entry) => {
        const target = windowEls.get(entry.id);
        const pos = previewLayout.positions.get(entry.id);
        if (!target || !pos) return;
        placeWindow(
          entry.id,
          { x: pos.x + previewScroll, y: pos.y, width: pos.width, height: pos.height },
          { immediate: true },
        );
        target.classList.add("is-resizing-tile");
      });
    };
    trackPointer(event, {
      threshold: 0,
      onStart: () => {
        closePopover();
        closeContextMenu();
        hideShelfWorkspaceSwitch();
        ui.drag = { kind: "resize", windowId };
        els.app.classList.add("is-resizing");
        element.classList.add("is-resizing-window");
        applyPreview();
      },
      onMove: (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        previewWidths = baseWidths.slice();
        previewVerticals = baseVerticals.map((rows) => rows.map((row) => ({ ...row })));
        previewScroll = baseScroll;
        // Horizontal edges change only this column's width (up to the full
        // screen width); neighbouring columns keep their widths and shift.
        // Dragging the west edge keeps the east edge fixed on screen.
        if (direction.includes("e")) {
          previewWidths[columnIndex] = clamp(baseWidths[columnIndex] + dx, minWidth, tileMaxWidth());
        } else if (direction.includes("w")) {
          const width = clamp(baseWidths[columnIndex] - dx, minWidth, tileMaxWidth());
          previewWidths[columnIndex] = width;
          previewScroll = baseScroll - (width - baseWidths[columnIndex]);
        }
        const rows = previewVerticals[columnIndex];
        const base = baseVerticals[columnIndex];
        if (!stacked) {
          const startTop = base[0].top;
          const startHeight = base[0].height;
          if (direction.includes("s")) {
            // The bottom edge may be dragged over the launcher pill.
            rows[0] = {
              top: startTop,
              height: clamp(startHeight + dy, minHeight, Math.max(minHeight, tileMaxBottom() - startTop)),
            };
          } else if (direction.includes("n")) {
            const bottom = startTop + startHeight;
            const top = clamp(startTop + dy, layout.bounds.top, bottom - minHeight);
            rows[0] = { top, height: bottom - top };
          }
        } else {
          // Inside a stacked column the edge between two windows moves.
          let upper = -1;
          let delta = 0;
          if (direction.includes("s") && rowIndex < rows.length - 1) {
            upper = rowIndex;
            delta = dy;
          } else if (direction.includes("n") && rowIndex > 0) {
            upper = rowIndex - 1;
            delta = dy;
          }
          if (upper >= 0) {
            const lower = upper + 1;
            const combined = base[upper].height + base[lower].height;
            const height = clamp(
              base[upper].height + delta,
              TILE_STACK_MIN_HEIGHT,
              combined - TILE_STACK_MIN_HEIGHT,
            );
            rows[upper] = { top: base[upper].top, height };
            rows[lower] = {
              top: base[lower].top + (height - base[upper].height),
              height: combined - height,
            };
          }
        }
        applyPreview();
      },
      onEnd: () => {
        const rects = {};
        if (direction.includes("e") || direction.includes("w")) {
          for (const member of column.windows) {
            rects[member.id] = { width: previewWidths[columnIndex] };
          }
        }
        if (direction.includes("n") || direction.includes("s")) {
          column.windows.forEach((member, index) => {
            const row = previewVerticals[columnIndex][index];
            rects[member.id] = stacked
              ? { ...(rects[member.id] || {}), height: row.height }
              : { ...(rects[member.id] || {}), top: row.top, height: row.height };
          });
        }
        cleanupWindowResize();
        ui.drag = null;
        ui.tilingScroll = previewScroll;
        ui.tilingScrollTarget = previewScroll;
        const next = State.setTiledWindowRects(state, rects);
        if (next !== state) commit(next);
        else renderWindows();
      },
      onCancel: () => {
        cleanupWindowResize();
        ui.drag = null;
        renderWindows();
      },
    });
    return;
  }

  const geometry = ui.windowLayouts.get(windowId) || {
    x: win.x,
    y: win.y,
    width: win.width,
    height: win.height,
  };
  const startX = event.clientX;
  const startY = event.clientY;
  const start = { ...geometry };
  let bounds = { ...geometry };
  const minWidth = 220;
  const minHeight = 160;
  trackPointer(event, {
    threshold: 0,
    onStart: () => {
      closePopover();
      closeContextMenu();
      hideShelfWorkspaceSwitch();
      ui.drag = { kind: "resize", windowId };
      els.app.classList.add("is-resizing");
      element.classList.add("is-resizing-window");
    },
    onMove: (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      let x = start.x;
      let y = start.y;
      let width = start.width;
      let height = start.height;
      if (direction.includes("e")) width = start.width + dx;
      if (direction.includes("w")) {
        x = start.x + dx;
        width = start.width - dx;
      }
      if (direction.includes("s")) height = start.height + dy;
      if (direction.includes("n")) {
        y = start.y + dy;
        height = start.height - dy;
      }
      if (width < minWidth) {
        if (direction.includes("w")) x = start.x + start.width - minWidth;
        width = minWidth;
      }
      if (height < minHeight) {
        if (direction.includes("n")) y = start.y + start.height - minHeight;
        height = minHeight;
      }
      const maxRight = window.innerWidth - 6;
      const maxBottom = window.innerHeight - 6;
      if (direction.includes("w")) x = Math.max(6, x);
      if (direction.includes("n")) y = Math.max(46, y);
      if (x + width > maxRight) {
        if (direction.includes("e")) width = Math.max(minWidth, maxRight - x);
        else x = Math.max(6, maxRight - width);
      }
      if (y + height > maxBottom) {
        if (direction.includes("s")) height = Math.max(minHeight, maxBottom - y);
        else y = Math.max(46, maxBottom - height);
      }
      bounds = {
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
      };
      element.style.left = `${bounds.x}px`;
      element.style.top = `${bounds.y}px`;
      element.style.width = `${bounds.width}px`;
      element.style.height = `${bounds.height}px`;
      ui.windowLayouts.set(windowId, bounds);
      updateLauncherVisibility();
    },
    onEnd: () => {
      cleanupWindowResize();
      ui.drag = null;
      const next = State.setWindowBounds(state, windowId, bounds);
      if (next !== state) commit(next);
      else renderWindows();
    },
    onCancel: () => {
      cleanupWindowResize();
      ui.drag = null;
      renderWindows();
    },
  });
}

function startWindowDrag(event, windowId) {
  const element = windowEls.get(windowId);
  const win = state.windows[windowId];
  if (!element || !win || state.maximizedWindowId === windowId) return;
  const layout = ui.windowLayouts.get(windowId);
  const startX = event.clientX;
  const startY = event.clientY;
  const originX = layout ? layout.x : win.x;
  const originY = layout ? layout.y : win.y;
  const winWidth = layout ? layout.width : win.width;
  const winHeight = layout ? layout.height : win.height;
  const wasTiled = !win.pinned && Boolean(ui.tilingLayout?.positions.has(windowId));
  const tileLayout = wasTiled ? ui.tilingLayout : null;
  const thumbnail = fitThumbnailDimensions(winWidth, winHeight);
  const targetScaleX = Math.min(1, thumbnail.width / Math.max(1, winWidth));
  const targetScaleY = Math.min(1, thumbnail.height / Math.max(1, winHeight));
  const originOffsetX = Math.max(0, startX - originX);
  const originOffsetY = Math.max(0, startY - originY);
  let currentX = originX;
  let currentY = originY;

  const restore = () => {
    clearTileDragPreview(tileLayout, windowId);
    element.classList.remove("is-dragging-window");
    element.style.transform = "";
    element.style.transformOrigin = "";
    finishDrag();
    renderWindows();
  };

  trackPointer(event, {
    threshold: 5,
    onStart: () => {
      closePopover();
      closeContextMenu();
      hideShelfWorkspaceSwitch();
      ui.drag = {
        kind: "window",
        windowId,
        element,
        wasTiled,
        grabOffset: { x: originOffsetX, y: originOffsetY },
        startY,
        tileTarget: null,
        tilePreviewActive: false,
      };
      windowMotion.stop(windowId);
      element.style.setProperty("--overview-grab", `${originOffsetX}px ${originOffsetY}px`);
      element.classList.add("is-dragging-window");
      els.app.classList.add("is-dragging");
    },
    onMove: (moveEvent) => {
      syncDragOverview(moveEvent);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      currentX = Math.max(
        -winWidth + 90,
        Math.min(vw - 90, originX + moveEvent.clientX - startX),
      );
      currentY = Math.max(
        46,
        Math.min(vh - 80, originY + moveEvent.clientY - startY),
      );
      if (ui.dragOverview) {
        // Zoomed out, the window stays under the pointer everywhere.
        currentX = moveEvent.clientX - originOffsetX;
        currentY = moveEvent.clientY - originOffsetY;
      }
      element.style.left = `${currentX}px`;
      element.style.top = `${currentY}px`;
      // Over a shelf the window takes the size of its thumbnail, around the
      // point where it is held; anywhere else it keeps its own size.
      element.style.transformOrigin = `${originOffsetX}px ${originOffsetY}px`;
      const overShelf = isOverShelf(moveEvent.clientX, moveEvent.clientY);
      element.style.transform = overShelf
        ? `scale(${targetScaleX}, ${targetScaleY})`
        : "";
      const savedLayout = ui.windowLayouts.get(windowId);
      if (savedLayout) {
        ui.windowLayouts.set(windowId, {
          ...savedLayout,
          x: currentX,
          y: currentY,
        });
      }
      updateLauncherVisibility();
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
      const dragState = ui.drag;
      if (!dragState || dragState.kind !== "window" || !tileLayout) return;
      const canReorder =
        !ui.dragOverview &&
        !dragState.atReturnCorner &&
        (!ui.dragTarget || ui.dragTarget.type === "desktop");
      if (canReorder) {
        dragState.tileTarget = applyTileDragPreview(
          tileLayout,
          windowId,
          moveEvent.clientX,
          moveEvent.clientY,
        );
        dragState.tilePreviewActive = true;
      } else if (dragState.tilePreviewActive) {
        clearTileDragPreview(tileLayout, windowId);
        dragState.tilePreviewActive = false;
        dragState.tileTarget = null;
      }
    },
    onEnd: (endEvent) => {
      syncDragOverview(endEvent);
      const drag = ui.drag;
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, drag);
      if (ui.dragOverview) rememberOverviewDrop(windowId, element);
      if (!target && (ui.dragOverview || drag?.atReturnCorner)) {
        restore();
        return;
      }
      const tileTarget = drag?.tileTarget;
      clearTileDragPreview(tileLayout, windowId);
      element.classList.remove("is-dragging-window");
      finishDrag();
      if (!drag) return;
      if (target && target.type !== "desktop") {
        applyWindowDrop(drag, target, endEvent);
      } else if (wasTiled) {
        if (tileTarget) {
          const next = State.moveTiledWindow(state, windowId, tileTarget);
          if (next !== state) commit(next);
          else renderWindows();
        } else {
          renderWindows();
        }
      } else {
        commit(State.setWindowPosition(state, windowId, currentX, currentY));
      }
    },
    onCancel: () => {
      if (ui.dragOverview) rememberOverviewDrop(windowId, element);
      restore();
    },
  });
}

function findDropTarget(x, y, drag) {
  const stack = document.elementsFromPoint(x, y);
  if (!stack.length || !drag) return null;

  const workspaceTarget = stack
    .map((candidate) => candidate.closest?.("[data-drop-workspace]"))
    .find(Boolean);
  if (drag.kind === "desktop") {
    if (workspaceTarget) {
      return {
        type: "workspace",
        workspaceId: workspaceTarget.dataset.dropWorkspace,
        element: workspaceTarget,
      };
    }
    return null;
  }

  if (drag.atReturnCorner) return null;
  if (ui.dragOverview) return overviewDropTarget(x, y, drag);
  if (stack.some((candidate) => candidate.closest?.(".workspace-overlay"))) {
    return null;
  }
  const element = stack[0];

  const groupElement = element.closest(".shelf-group");
  if (groupElement) {
    return {
      type: "group",
      groupId: groupElement.dataset.groupId,
      element: groupElement,
    };
  }

  const shelfElement = element.closest(".shelf");
  if (shelfElement) {
    return {
      type: "shelf",
      side: shelfElement.dataset.side,
      element: shelfElement,
      dropY: y + (drag?.cardCenterDy || 0),
    };
  }

  const windowElement = element.closest(".window");
  if (windowElement) {
    if (
      drag.kind === "item" &&
      (drag.item.type === "clipboard" || drag.item.type === "window")
    ) {
      return {
        type: "window",
        windowId: windowElement.dataset.windowId,
        element: windowElement,
      };
    }
    return null;
  }

  if (element.closest(".clipboard-stage")) return null;

  if (element.closest(".desktop-canvas")) {
    return { type: "desktop", element: element.closest(".desktop-canvas") };
  }

  return null;
}

function displayedGroupId(current) {
  const focused = current.focusedWindowId ? current.windows[current.focusedWindowId] : null;
  if (focused && focused.open) {
    const group = Object.values(current.groups).find((candidate) =>
      candidate.items.some((item) => item.type === "window" && item.id === focused.id),
    );
    if (group) return group.id;
  }
  if (current.selectedGroupId && current.groups[current.selectedGroupId]) {
    return current.selectedGroupId;
  }
  return null;
}

function applyMultipleItemDrop(items, target) {
  if (!items.length) return;
  if (target.type === "window") {
    showToast(t("Drop one item at a time onto a window"));
    return;
  }
  let next = state;
  if (target.type === "group") {
    for (const item of items) {
      next = State.moveItemToGroup(next, item, target.groupId);
    }
  } else if (target.type === "shelf") {
    let createdId = null;
    for (const item of items) {
      if (!createdId) {
        const before = new Set(Object.keys(next.groups));
        next = State.moveItemToNewGroup(next, item, state.activeWorkspaceId, target.side, shelfDropIndex(target));
        createdId = Object.keys(next.groups).find((id) => !before.has(id)) || null;
      } else {
        next = State.moveItemToGroup(next, item, createdId);
      }
    }
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      const workspaceId = `ws-${next.nextWorkspaceNumber}`;
      next = State.createDynamicWorkspace(next, null, target.index);
      for (const item of items) {
        next = State.moveItemToWorkspace(next, item, workspaceId);
      }
      next = State.setActiveWorkspace(next, workspaceId);
    } else {
      for (const item of items) {
        next = State.moveItemToWorkspace(next, item, target.workspaceId, target.side);
      }
      next = State.setActiveWorkspace(next, target.workspaceId);
    }
  } else if (target.type === "desktop") {
    const windows = items.filter((item) => item.type === "window");
    if (!windows.length) {
      showToast(t("Drop clipboards on a shelf group or workspace"));
      return;
    }
    const groupId = displayedGroupId(next);
    for (const item of windows) {
      if (groupId) next = State.moveItemToGroup(next, item, groupId);
      next = State.openWindow(next, item.id);
    }
  } else {
    return;
  }
  ui.selection.clear();
  commit(next);
}

function applyItemDrop(drag, target, event) {
  const item = drag.item;
  if (drag.items && drag.items.length > 1) {
    applyMultipleItemDrop(drag.items, target);
    return;
  }
  if (target.type === "window") {
    const win = state.windows[target.windowId];
    if (!win) return;
    if (item.type === "clipboard") {
      const clip = state.clipboards[item.id];
      if (clip) {
        const message = t("Pasted “{clip}” into {window} (mock)", { clip: clipText(clip).title, window: windowTitle(win.title) });
        const next = State.focusWindow(state, target.windowId);
        if (next !== state) commit(next, { toast: message });
        else showToast(message);
      }
      return;
    }
    if (item.type === "window") {
      const group = Object.values(state.groups).find((candidate) =>
        candidate.items.some(
          (groupItem) => groupItem.type === "window" && groupItem.id === target.windowId,
        ),
      );
      if (!group) return;
      let next = State.moveItemToGroup(state, item, group.id);
      if (next === state && !state.windows[item.id]?.open) {
        next = state;
      }
      next = State.openWindow(next, item.id);
      commit(next);
    }
    return;
  }
  if (target.type === "group") {
    commit(State.moveItemToGroup(state, item, target.groupId));
  } else if (target.type === "shelf") {
    commit(State.moveItemToNewGroup(state, item, state.activeWorkspaceId, target.side, shelfDropIndex(target)));
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      commit(State.moveItemToNewWorkspace(state, item, null, target.index));
    } else {
      // Dropped where it already is: nothing moves.
      const source = State.getItemGroup(state, item);
      if (source?.workspaceId === target.workspaceId && source.side === (target.side || source.side)) return;
      let next = State.moveItemToWorkspace(state, item, target.workspaceId, target.side);
      next = State.setActiveWorkspace(next, target.workspaceId);
      commit(next);
    }
  } else if (target.type === "desktop") {
    if (item.type === "window") {
      const win = state.windows[item.id];
      if (!win) return;
      const groupId = displayedGroupId(state);
      let next = state;
      if (groupId) {
        next = State.moveItemToGroup(state, item, groupId);
      }
      next = State.openWindow(next, item.id);
      commit(next);
    } else {
      showToast(t("Drop clipboards on a shelf group or workspace"));
    }
  }
}

function applyGroupDrop(drag, target) {
  const group = drag.group;
  if (!group) return;
  if (target.type === "group" && target.groupId === group.id) return;
  if (target.type !== "shelf" && target.type !== "workspace") {
    // Dropped on another group or the desktop: move its items like a
    // multi-selection (merge into that group / open its windows).
    const items = drag.items?.length
      ? drag.items
      : group.items.map((item) => ({ type: item.type, id: item.id, groupId: group.id }));
    applyMultipleItemDrop(items, target);
    return;
  }
  ui.selection.clear();
  if (target.type === "shelf") {
    commit(State.moveGroupTo(state, group.id, state.activeWorkspaceId, target.side, shelfDropIndex(target, group.id)));
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      const workspaceId = `ws-${state.nextWorkspaceNumber}`;
      let next = State.createDynamicWorkspace(state, null, target.index);
      next = State.moveGroupTo(next, group.id, workspaceId, group.side);
      next = State.setActiveWorkspace(next, workspaceId);
      commit(next);
    } else {
      const side = target.side || group.side;
      if (group.workspaceId === target.workspaceId && group.side === side) return;
      let next = State.moveGroupTo(state, group.id, target.workspaceId, side);
      next = State.setActiveWorkspace(next, target.workspaceId);
      commit(next);
    }
  }
}

function applyWindowDrop(drag, target, event) {
  const item = { type: "window", id: drag.windowId };
  if (target.type === "group") {
    let next = State.moveItemToGroup(state, item, target.groupId);
    if (next === state) return;
    next = State.minimizeWindow(next, drag.windowId);
    commit(next);
  } else if (target.type === "shelf") {
    let next = State.moveItemToNewGroup(state, item, state.activeWorkspaceId, target.side, shelfDropIndex(target));
    next = State.minimizeWindow(next, drag.windowId);
    commit(next);
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      commit(State.focusWindow(State.moveItemToNewWorkspace(state, item, null, target.index), drag.windowId));
      return;
    }
    // Follow the window to the workspace, and put it where it was dropped.
    let next = state;
    if (state.windows[drag.windowId].workspaceId !== target.workspaceId) {
      next = State.moveItemToWorkspace(next, item, target.workspaceId);
    }
    next = State.focusWindow(next, drag.windowId);
    if (target.tile) {
      next = State.moveTiledWindow(next, drag.windowId, target.tile);
    } else if (target.point) {
      next = State.setWindowPosition(
        next,
        drag.windowId,
        target.point.x - drag.grabOffset.x,
        Math.max(46, target.point.y - drag.grabOffset.y),
      );
    }
    commit(next);
  }
}

function handlePopoverAction(event) {
  if (event.target.closest("[data-detail-back]")) {
    returnToControlCenter();
    return;
  }
  const theme = event.target.closest("[data-theme-choice]");
  if (theme) {
    setThemeFromUser(theme.dataset.themeChoice, theme);
    return;
  }
  const language = event.target.closest("[data-language-choice]");
  if (language) {
    chooseLanguage(language.dataset.languageChoice);
    return;
  }
  const session = event.target.closest("[data-session-action]");
  if (session) {
    sessionAction(session.dataset.sessionAction);
    return;
  }
  const removed = event.target.closest("[data-remove-notice]");
  if (removed) {
    removeNoticeRow(removed.dataset.removeNotice);
    return;
  }
  const trigger = event.target.closest(
    "[data-popover-action], [data-menu-action], [data-control-detail], [data-detail-toggle], [data-detail-open-control], [data-tiling-width], [data-tiling-stacking], [data-tiling-reset]",
  );
  if (!trigger) return;

  if (trigger.dataset.controlDetail) {
    openControlDetail(trigger.dataset.controlDetail, trigger);
    return;
  }
  if (trigger.dataset.tilingWidth) {
    applyTilingWidthPreset(Number(trigger.dataset.tilingWidth));
    return;
  }
  if (trigger.hasAttribute("data-tiling-stacking")) {
    toggleStackingLayout();
    return;
  }
  if (trigger.hasAttribute("data-tiling-reset")) {
    commit(State.clearTiledWindowSizes(state, state.activeWorkspaceId));
    renderPopover();
    return;
  }
  if (trigger.dataset.detailToggle) {
    toggleControlState(trigger.dataset.detailToggle);
    return;
  }
  if (trigger.hasAttribute("data-detail-open-control")) {
    closePopover();
    togglePopover("control", els.controlCenterButton);
    return;
  }

  const target = trigger;
  if (target.dataset.menuAction) {
    const winId = ui.popover?.data?.windowId;
    if (!winId) return;
    const action = target.dataset.menuAction;
    closePopover();
    if (action === "app" && target.dataset.menuLabel === "New Tab" && state.windows[winId]?.content === "browser") {
      handleBrowserAction(winId, "new");
    }
    if (action === "minimize") minimizeWindowAnimated(winId);
    if (action === "maximize") commit(State.toggleMaximize(state, winId));
    if (action === "pin") toggleWindowPin(winId);
    if (action === "close") closeWindowAnimated(winId);
    return;
  }

  const action = target.dataset.popoverAction;
  if (action === "close") {
    closePopover();
  } else if (action === "clear-notices") {
    setNotices([]);
  } else if (action === "power") {
    closePopover();
    togglePopover("power", els.controlCenterButton);
  } else if (action === "customize") {
    setCustomizing(!ui.customizing);
    els.popover.querySelector('[data-popover-action="customize"]')?.focus({ preventScroll: true });
  } else if (action === "default-controls") {
    const { tray, center, status } = State.normalizeCustomization(null);
    setCustomization({ ...ui.customization, tray, center });
    setStatusLayout(status);
  } else if (action === "new-workspace") {
    closePopover();
    createAndSwitchWorkspace();
  } else if (action === "reset") {
    closePopover();
    resetMockup();
  } else if (action === "open-media") {
    closePopover();
    commit(State.launchApp(state, "music"));
  } else if (action === "open-settings") {
    closePopover();
    commit(State.launchApp(state, "settings"));
  } else if (action === "open-timer") {
    closePopover();
    commit(State.launchApp(state, "timer"));
  }
}

function isEditableTarget(target) {
  return Boolean(
    target?.closest?.(
      "input, textarea, select, [contenteditable='true'], [contenteditable='']",
    ),
  );
}

function focusedOpenWindow() {
  const win = state.focusedWindowId ? state.windows[state.focusedWindowId] : null;
  return win && win.open ? win : null;
}

function focusedColumnIndex(columns) {
  return columns.findIndex((column) =>
    column.windows.some((win) => win.id === state.focusedWindowId),
  );
}

// Focusing a column focuses the window in it that is nearest vertically to
// the currently focused window (niri keeps the row when moving between columns).
function columnFocusTarget(column) {
  const layout = ui.tilingLayout;
  const current = layout?.positions.get(state.focusedWindowId);
  if (!current || column.windows.length === 1) return column.windows[0];
  const center = current.y + current.height / 2;
  let best = column.windows[0];
  let bestDistance = Infinity;
  for (const win of column.windows) {
    const pos = layout.positions.get(win.id);
    if (!pos) continue;
    const distance = Math.abs(pos.y + pos.height / 2 - center);
    if (distance < bestDistance) {
      best = win;
      bestDistance = distance;
    }
  }
  return best;
}

function focusTiledColumn(step) {
  const columns = State.getTiledColumns(state);
  if (!columns.length) return;
  let index = focusedColumnIndex(columns);
  if (index < 0) index = step > 0 ? -1 : columns.length;
  const column = columns[Math.max(0, Math.min(columns.length - 1, index + step))];
  const target = column && columnFocusTarget(column);
  if (target && target.id !== state.focusedWindowId) {
    commit(State.focusWindow(state, target.id));
  }
}

function focusTiledEdge(edge) {
  const columns = State.getTiledColumns(state);
  if (!columns.length) return;
  const column = edge === "last" ? columns[columns.length - 1] : columns[0];
  const target = columnFocusTarget(column);
  if (target && target.id !== state.focusedWindowId) {
    commit(State.focusWindow(state, target.id));
  }
}

function focusWindowInColumn(step) {
  const columns = State.getTiledColumns(state);
  const column = columns[focusedColumnIndex(columns)];
  if (!column) return;
  const row = column.windows.findIndex((win) => win.id === state.focusedWindowId);
  const target = column.windows[row + step];
  if (target) commit(State.focusWindow(state, target.id));
}

function moveFocusedWindowInColumn(step) {
  const win = focusedOpenWindow();
  if (!win) return;
  const next = State.moveWindowInColumn(state, win.id, step);
  if (next !== state) commit(next);
}

function consumeOrExpelFocused(direction) {
  const win = focusedOpenWindow();
  if (!win) return;
  const next = State.consumeOrExpelWindow(state, win.id, direction);
  if (next !== state) commit(next);
}

function consumeIntoFocusedColumn() {
  const win = focusedOpenWindow();
  if (!win) return;
  const next = State.consumeWindowIntoColumn(state, win.id);
  if (next !== state) commit(next);
}

function expelFocusedWindow() {
  const win = focusedOpenWindow();
  if (!win) return;
  const next = State.expelWindowFromColumn(state, win.id);
  if (next !== state) commit(next);
}

function moveFocusedColumnTo(targetIndex) {
  const columns = State.getTiledColumns(state);
  const index = focusedColumnIndex(columns);
  if (index < 0) return;
  const clamped = Math.max(0, Math.min(columns.length - 1, targetIndex));
  if (clamped === index) return;
  const next = State.reorderTiledWindow(state, state.focusedWindowId, clamped);
  if (next !== state) commit(next);
}

function moveFocusedColumnBy(step) {
  const columns = State.getTiledColumns(state);
  const index = focusedColumnIndex(columns);
  if (index < 0) return;
  moveFocusedColumnTo(index + step);
}

function toggleFocusedMaximize() {
  const win = focusedOpenWindow();
  if (!win) return;
  commit(State.toggleMaximize(state, win.id));
}

function toggleFocusedFloating() {
  const win = focusedOpenWindow();
  if (!win) return;
  toggleWindowPin(win.id);
}

function focusFloatingOrTiling() {
  const active = state.activeWorkspaceId;
  const pinned = Object.values(state.windows).filter(
    (win) => win.open && win.workspaceId === active && win.pinned,
  );
  const tiled = State.getTiledWindows(state);
  const focused = focusedOpenWindow();
  if (focused && !focused.pinned) {
    if (pinned.length) commit(State.focusWindow(state, pinned[0].id));
    return;
  }
  if (tiled.length) commit(State.focusWindow(state, tiled[0].id));
}

function closeFocusedWindow() {
  const win = focusedOpenWindow();
  if (!win) return;
  closeWindowAnimated(win.id);
}

// Changes only the focused column's width (niri set-column-width); the other
// columns keep their widths and shift along the strip.
function applyFocusedColumnWidth(targetWidth) {
  const columns = State.getTiledColumns(state);
  const column = columns[focusedColumnIndex(columns)];
  if (!column || !ui.tilingLayout) return;
  const width = clamp(targetWidth, TILE_MIN_WIDTH, tileMaxWidth());
  const map = {};
  for (const win of column.windows) map[win.id] = width;
  const next = State.setTiledWindowWidths(state, map);
  if (next !== state) commit(next);
}

function adjustFocusedColumnWidth(direction) {
  const layout = ui.tilingLayout;
  if (!layout) return;
  const current = layout.positions.get(state.focusedWindowId)?.width;
  if (!current) return;
  applyFocusedColumnWidth(current + direction * layout.bounds.width * 0.1);
}

function cycleFocusedColumnPreset() {
  const layout = ui.tilingLayout;
  if (!layout) return;
  const current = layout.positions.get(state.focusedWindowId)?.width;
  if (!current) return;
  const presets = [1 / 3, 1 / 2, 2 / 3];
  const nextPreset =
    presets.find((preset) => preset * layout.bounds.width > current + 4) ||
    presets[0];
  applyFocusedColumnWidth(nextPreset * layout.bounds.width);
}

function adjustFloatingHeight(direction) {
  const win = focusedOpenWindow();
  if (!win || !win.pinned) return;
  const layout = ui.windowLayouts.get(win.id) || {
    x: win.x,
    y: win.y,
    width: win.width,
    height: win.height,
  };
  const step = (window.innerHeight || 900) * 0.1;
  const maxHeight = Math.max(160, (window.innerHeight || 900) - layout.y - 6);
  const height = clamp(layout.height + direction * step, 160, maxHeight);
  const next = State.setWindowBounds(state, win.id, {
    x: layout.x,
    y: layout.y,
    width: layout.width,
    height,
  });
  if (next !== state) commit(next);
}

function centerFocusedColumn() {
  const layout = ui.tilingLayout;
  if (!layout) return;
  const pos = layout.positions.get(state.focusedWindowId);
  if (!pos) return;
  const target = clamp(
    window.innerWidth / 2 - pos.center,
    layout.minScroll,
    layout.maxScroll,
  );
  applyTilingScroll(target - ui.tilingScrollTarget);
}

function focusWorkspaceAt(index) {
  const target = state.workspaces[index];
  if (!target || target.id === state.activeWorkspaceId) return;
  commit(State.setActiveWorkspace(state, target.id));
}

function cycleWorkspaceBy(step) {
  if (state.workspaces.length < 2) return;
  commit(State.cycleWorkspace(state, step));
}

function moveFocusedWindowToWorkspace(index) {
  const win = focusedOpenWindow();
  const target = state.workspaces[index];
  if (!win || !target || target.id === win.workspaceId) return;
  const next = State.moveItemToWorkspace(
    state,
    { type: "window", id: win.id },
    target.id,
  );
  if (next !== state) commit(next);
}

function moveFocusedWindowToRelativeWorkspace(step) {
  const win = focusedOpenWindow();
  if (!win) return;
  const currentIndex = state.workspaces.findIndex(
    (workspace) => workspace.id === win.workspaceId,
  );
  if (currentIndex < 0) return;
  const total = state.workspaces.length;
  moveFocusedWindowToWorkspace((currentIndex + step + total) % total);
}

function handleNiriKeydown(event) {
  if (!event.metaKey) return false;
  if (event.altKey) return false;
  if (isEditableTarget(event.target)) return false;
  const code = event.code;
  const ctrl = event.ctrlKey;
  const shift = event.shiftKey;
  let handled = false;

  if (!ctrl && !shift) {
    if (/^Digit[1-9]$/.test(code)) {
      focusWorkspaceAt(Number(code.slice(5)) - 1);
      handled = true;
    } else if (code === "Tab") {
      if (ui.workspaceOverviewOpen) {
        // Like niri, closing zooms into the workspace in the middle.
        const target = overviewSlots()[overview.index];
        activateFromOverview(target === "new" ? state.workspaces.at(-1).id : target, overview.selectedWindowId);
      } else if (!ui.dragOverview) {
        openWorkspaceOverview();
      }
      handled = true;
    } else if (code === "Space") {
      if (ui.launcherOpen) closeLauncher();
      else openLauncher();
      handled = true;
    } else if (code === "ArrowLeft") {
      focusTiledColumn(-1);
      handled = true;
    } else if (code === "ArrowRight") {
      focusTiledColumn(1);
      handled = true;
    } else if (code === "ArrowUp") {
      focusWindowInColumn(-1);
      handled = true;
    } else if (code === "ArrowDown") {
      focusWindowInColumn(1);
      handled = true;
    } else if (code === "BracketLeft") {
      consumeOrExpelFocused(-1);
      handled = true;
    } else if (code === "BracketRight") {
      consumeOrExpelFocused(1);
      handled = true;
    } else if (code === "Comma") {
      consumeIntoFocusedColumn();
      handled = true;
    } else if (code === "KeyP") {
      expelFocusedWindow();
      handled = true;
    } else if (code === "Home") {
      focusTiledEdge("first");
      handled = true;
    } else if (code === "End") {
      focusTiledEdge("last");
      handled = true;
    } else if (code === "KeyF") {
      toggleFocusedMaximize();
      handled = true;
    } else if (code === "KeyG") {
      toggleFocusedFloating();
      handled = true;
    } else if (code === "KeyC") {
      closeFocusedWindow();
      handled = true;
    } else if (code === "Minus") {
      adjustFocusedColumnWidth(-1);
      handled = true;
    } else if (code === "Equal") {
      adjustFocusedColumnWidth(1);
      handled = true;
    } else if (code === "KeyD") {
      cycleFocusedColumnPreset();
      handled = true;
    } else if (code === "KeyJ") {
      centerFocusedColumn();
      handled = true;
    } else if (code === "PageUp") {
      cycleWorkspaceBy(-1);
      handled = true;
    } else if (code === "PageDown") {
      cycleWorkspaceBy(1);
      handled = true;
    }
  } else if (ctrl && !shift) {
    if (/^Digit[1-9]$/.test(code)) {
      moveFocusedWindowToWorkspace(Number(code.slice(5)) - 1);
      handled = true;
    } else if (code === "ArrowLeft") {
      moveFocusedColumnBy(-1);
      handled = true;
    } else if (code === "ArrowRight") {
      moveFocusedColumnBy(1);
      handled = true;
    } else if (code === "ArrowUp") {
      moveFocusedWindowInColumn(-1);
      handled = true;
    } else if (code === "ArrowDown") {
      moveFocusedWindowInColumn(1);
      handled = true;
    } else if (code === "Home") {
      moveFocusedColumnTo(0);
      handled = true;
    } else if (code === "End") {
      moveFocusedColumnTo(State.getTiledColumns(state).length - 1);
      handled = true;
    } else if (code === "KeyF") {
      toggleFocusedMaximize();
      handled = true;
    } else if (code === "KeyJ") {
      centerFocusedColumn();
      handled = true;
    } else if (code === "PageUp") {
      moveFocusedWindowToRelativeWorkspace(-1);
      handled = true;
    } else if (code === "PageDown") {
      moveFocusedWindowToRelativeWorkspace(1);
      handled = true;
    }
  } else if (shift && !ctrl) {
    if (code === "KeyF") {
      toggleFocusedMaximize();
      handled = true;
    } else if (code === "KeyG") {
      focusFloatingOrTiling();
      handled = true;
    } else if (code === "Slash") {
      toggleShortcutOverlay();
      handled = true;
    } else if (code === "Equal") {
      adjustFloatingHeight(1);
      handled = true;
    } else if (code === "Minus") {
      adjustFloatingHeight(-1);
      handled = true;
    }
  }

  if (handled) {
    event.preventDefault();
    event.stopPropagation();
  }
  return handled;
}

function bindEvents() {
  // Dragging an empty part of the status bar while a window is maximized
  // pulls that window back to its normal (tiled/floating) size.
  els.statusbar.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !state.maximizedWindowId) return;
    if (event.target.closest("button, a, input, select, textarea, [role='button'], [data-status-app-menu]")) return;
    const windowId = state.maximizedWindowId;
    trackPointer(event, {
      onStart: () => {
        if (state.maximizedWindowId !== windowId) return;
        ui.suppressClickUntil = Date.now() + 260;
        commit(State.toggleMaximize(state, windowId));
      },
    });
  });

  els.statusbar.addEventListener("pointerdown", startStatusPartDrag);
  // Parts that are being arranged do not do what they usually do.
  els.statusbar.addEventListener("click", (event) => {
    const arranged = ui.customizing && event.target.closest('[data-status-part]:not([data-status-part="tray"])');
    if (arranged || (Date.now() < ui.suppressClickUntil && event.target.closest("#control-center-button"))) event.stopPropagation();
  }, true);
  els.statusbar.addEventListener("click", (event) => {
    const workspaceButton = event.target.closest(".workspace-slot");
    if (workspaceButton) {
      const id = workspaceButton.dataset.workspaceId;
      // The one that is shown leads to the overview and back.
      if (id === state.activeWorkspaceId) {
        if (ui.workspaceOverviewOpen) closeWorkspaceOverview();
        else openWorkspaceOverview();
        return;
      }
      if (id && id !== state.activeWorkspaceId) switchWorkspace(id);
    }
  });

  els.workspaceStrip.addEventListener("pointerover", (event) => {
    const slot = event.target.closest(".workspace-slot");
    if (!slot) return;
    if (ui.workspaceOverviewOpen || Date.now() < ui.peekSuppressUntil) return;
    const workspaceId = slot.dataset.workspaceId;
    if (workspaceId && workspaceId !== ui.peekWorkspaceId) {
      showWorkspacePeek(workspaceId, slot);
    }
  });

  els.workspaceStrip.addEventListener("pointerout", (event) => {
    const slot = event.target.closest(".workspace-slot");
    if (!slot) return;
    const next = event.relatedTarget;
    if (next && slot.contains(next)) return;
    if (next && next.closest?.(".workspace-peek")) return;
    hideWorkspacePeek();
  });

  els.workspaceStrip.addEventListener("pointermove", (event) => {
    if (state.workspaces.length <= 5) {
      stopWorkspaceEdgeScroll();
      return;
    }
    const rect = els.workspaceStrip.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const edge = 26;
    let direction = 0;
    if (x <= edge) direction = -1;
    else if (x >= rect.width - edge) direction = 1;
    if (direction === 0) {
      stopWorkspaceEdgeScroll();
      return;
    }
    startWorkspaceEdgeScroll(direction);
  });

  els.workspaceStrip.addEventListener("pointerleave", () => {
    stopWorkspaceEdgeScroll();
    hideWorkspacePeek();
    restoreWorkspaceStripPosition();
  });

  els.statusPermissions.addEventListener("click", (event) => {
    if (event.target.closest("[data-permissions-toggle]")) togglePermissions();
  });
  // A press beside the open permissions closes them.
  document.addEventListener("pointerdown", (event) => {
    if (ui.permissionsOpen && !els.statusPermissions.contains(event.target)) togglePermissions(false);
  }, true);
  els.taskTray.addEventListener("pointerdown", startControlDrag);
  els.taskTray.addEventListener("keydown", handleEditKey);
  els.taskTray.addEventListener("click", (event) => {
    if (handleEditClick(event) || Date.now() < ui.suppressClickUntil) return;
    const button = event.target.closest("[data-tray-action]");
    if (!button) return;
    if (button.dataset.controlCycle) {
      cycleControl(button.dataset.controlCycle, button);
      return;
    }
    const detailControl = button.dataset.controlDetail;
    if (detailControl) {
      openControlDetail(detailControl, button);
      return;
    }
    const action = button.dataset.trayAction;
    if (action === "wifi") {
      ui.control.wifi = !ui.control.wifi;
      syncSystemUI();
    } else if (action === "volume") {
      toggleControlState("volume");
    } else if (action === "control") {
      if (!ui.popover || ui.popover.kind !== "control") {
        togglePopover("control", els.controlCenterButton);
      }
    }
  });
  els.controlCenterButton.addEventListener("click", () => togglePopover("control", els.controlCenterButton));
  const toggleIslandDetails = () => togglePopover("island", els.statusCenter);
  els.islandMediaPill?.addEventListener("click", toggleIslandDetails);
  els.islandTimerPill?.addEventListener("click", toggleIslandDetails);
  els.islandClockButton.addEventListener("click", toggleIslandDetails);
  // The pills beside the clock keep their distance from it.
  new ResizeObserver(() => {
    if (els.islandClockButton.offsetWidth) els.statusCenter.style.setProperty("--clock-half", `${els.islandClockButton.offsetWidth / 2}px`);
  }).observe(els.islandClockButton);
  els.statusbarShowDesktopEdge.addEventListener("click", () => {
    closePopover();
    const next = State.toggleShowDesktop(state);
    commit(next);
  });

  els.focusedApp.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-status-win-action]");
    if (actionButton) {
      const windowId = state.maximizedWindowId;
      if (windowId) handleWindowAction(actionButton.dataset.statusWinAction, windowId);
      return;
    }
    const menuButton = event.target.closest("[data-status-app-menu]");
    if (!menuButton) return;
    togglePopover("app-menu", menuButton, {
      windowId: menuButton.dataset.statusAppMenu,
      limLabel: menuButton.dataset.limLabel || null,
    });
  });

  els.desktop.addEventListener("submit", (event) => {
    const ledger = event.target.closest("[data-tally-form]");
    if (ledger) {
      event.preventDefault();
      const owner = ledger.closest(".window");
      const entry = ledger.elements.text.value.trim();
      const amount = Math.round(Number(ledger.elements.amount.value));
      if (!entry || !(amount > 0)) return;
      addTallyEntry(entry, amount);
      owner?.querySelector("[data-tally-form] input")?.focus({ preventScroll: true });
      return;
    }
    const form = event.target.closest("[data-relay-form]");
    if (!form) return;
    event.preventDefault();
    const windowElement = form.closest(".window");
    const text = form.elements.text.value.trim();
    if (!text) return;
    sendRelayMessage(text);
    windowElement?.querySelector("[data-relay-form] input")?.focus({ preventScroll: true });
  });

  els.desktop.addEventListener("contextmenu", handleContextMenu);

  els.desktop.addEventListener("pointerdown", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (event.button !== 0) return;
    if (event.target.closest("[data-player-action], [data-player-seek], [data-player-track]")) return;

    const listItem = event.target.closest("[data-shelf-clipboard-item]");
    if (listItem) {
      startClipboardListDrag(event, listItem);
      return;
    }

    const card = event.target.closest(".shelf-card");
    if (card) {
      armGroupLongPress(event, card.dataset.groupId);
      startItemDrag(event, card);
      return;
    }

    const groupElement = event.target.closest(".shelf-group");
    if (groupElement && !event.target.closest("button")) {
      armGroupLongPress(event, groupElement.dataset.groupId);
      startGroupDrag(event, groupElement.dataset.groupId, { requireSelected: true });
      return;
    }

    if (event.target.closest(".window") || event.target.closest(".clipboard-stage")) return;
    if (event.target.closest(".shelf")) return;
  });

  els.desktop.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (event.target.closest("[data-close-shelf-clipboard]")) {
      closeShelfClipboard();
      return;
    }
    const shelfClipItem = event.target.closest("[data-shelf-clipboard-item]");
    if (shelfClipItem) {
      const clip = state.clipboards[shelfClipItem.dataset.shelfClipboardItem];
      if (ui.shelfClipboard) {
        ui.shelfClipboard.focusId = shelfClipItem.dataset.shelfClipboardItem;
        renderShelves();
      }
      if (clip) showToast(t("Copied “{name}” (mock)", { name: clipText(clip).title }));
      return;
    }
    const clipOpen = event.target.closest("[data-group-clipboard-open]");
    if (clipOpen) {
      openShelfClipboard(clipOpen.dataset.groupClipboardOpen);
      return;
    }
    const card = event.target.closest(".shelf-card");
    if (card) {
      if (event.shiftKey) {
        event.preventDefault();
        const key = selectionKey(card.dataset.groupId, card.dataset.itemId);
        if (ui.selection.has(key)) ui.selection.delete(key);
        else ui.selection.add(key);
        renderShelves();
        return;
      }
      activateShelfCard(card);
      return;
    }
    const groupElement = event.target.closest(".shelf-group");
    if (groupElement && !event.target.closest("button")) {
      const group = state.groups[groupElement.dataset.groupId];
      if (!group) return;
      if (!activateShelfGroup(group.id)) {
        openShelfClipboard(group.id);
      }
      return;
    }
    if (event.target.closest(".group-drag-handle")) return;
    if (event.target === els.desktop) {
      if (ui.selection.size) {
        ui.selection.clear();
        renderShelves();
      }
      closePopover();
      closeContextMenu();
      if (ui.shelfClipboard) {
        closeShelfClipboard();
      }
    }
  });

  els.desktop.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest(".shelf-card");
    if (!card) return;
    event.preventDefault();
    activateShelfCard(card);
  });

  els.desktop.addEventListener("dragenter", (event) => {
    if (ui.drag || !externalDragTypes(event)) return;
    event.preventDefault();
    ui.externalDragDepth += 1;
    handleExternalDragOver(event);
  });
  els.desktop.addEventListener("dragover", handleExternalDragOver);
  els.desktop.addEventListener("dragleave", handleExternalDragLeave);
  els.desktop.addEventListener("drop", handleExternalDrop);

  els.desktop.addEventListener(
    "wheel",
    (event) => {
      if (ui.drag) return;
      if (
        event.target.closest(".shelf") ||
        (event.target.closest(".window") && !event.target.closest(".titlebar")) ||
        event.target.closest(".clipboard-stage")
      ) {
        return;
      }
      if (ui.occludedWindowIds.size > 0) {
        event.preventDefault();
        setRevealOccluded(true, 4200);
        return;
      }
      const layout = state.showDesktop ? null : ui.tilingLayout;
      if (layout && layout.maxScroll - layout.minScroll > 1) {
        event.preventDefault();
        const raw =
          Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
        applyTilingScroll(-raw * 1.25);
      }
    },
    { passive: false },
  );

  // Focus follows the mouse (niri focus-follows-mouse; can be turned off in
  // Settings, windows are then focused by clicking): moving the pointer
  // onto a window focuses it without clicking. Only real pointer movement
  // counts, nothing is focused while a button is held, dragging or resizing,
  // or while a menu, popover, launcher or overview is open. A partly hidden
  // window focused this way is scrolled into view (see syncTiledLayout).
  els.windowLayer.addEventListener("pointermove", (event) => {
    if (!ui.focusFollowsPointer || event.pointerType === "touch") return;
    if (!event.movementX && !event.movementY) return;
    if (event.buttons !== 0 || ui.drag || ui.dragOverview) return;
    if (performance.now() < (ui.pointerFocusPausedUntil || 0)) return;
    if (ui.popover || ui.contextMenu || ui.launcherOpen || ui.workspaceOverviewOpen) return;
    if (state.showDesktop) return;
    const windowElement = event.target.closest(".window");
    const windowId = windowElement?.dataset.windowId;
    if (!windowId || windowId === state.focusedWindowId) return;
    if (windowElement.classList.contains("is-auto-hidden") && !ui.revealOccluded) return;
    if (state.maximizedWindowId && state.maximizedWindowId !== windowId) return;
    ui.focusFromPointer = true;
    const next = State.focusWindow(state, windowId);
    if (!commit(next)) ui.focusFromPointer = false;
  });

  // A press anywhere outside the small preview closes it. Its own button does
  // that by itself.
  document.addEventListener("pointerdown", (event) => {
    if (!ui.filePreview.size || event.target.closest?.(".file-preview, [data-file-preview]")) return;
    for (const windowId of [...ui.filePreview.keys()]) {
      if (windowEls.has(windowId)) showFilePreview(windowId, false);
      else ui.filePreview.delete(windowId);
    }
  }, true);

  els.windowLayer.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const windowElement = event.target.closest(".window");
    if (!windowElement) return;
    const windowId = windowElement.dataset.windowId;
    if (!windowId) return;
    const resizeHandle = event.target.closest("[data-resize-dir]");
    if (resizeHandle) {
      event.preventDefault();
      if (state.focusedWindowId !== windowId) {
        commit(State.focusWindow(state, windowId));
      }
      startWindowResize(event, windowId, resizeHandle.dataset.resizeDir);
      return;
    }
    if (state.focusedWindowId !== windowId) {
      commit(State.focusWindow(state, windowId));
    }
    const isWindowControl = event.target.closest(".window-controls button, .lim-menu-button, .browser-button, .browser-tab-close");
    if (!isWindowControl && event.target.closest(".titlebar")) {
      startWindowDrag(event, windowId);
    }
  });

  els.banners.addEventListener("click", handleBannerClick);
  // A banner that is swiped away stays in the list; swiped there, it is gone.
  installSwipe(els.banners, ".banner", { reduced: prefersReducedMotion, gone: (element) => dropBanner(element.dataset.noticeId) });
  installSwipe(els.popover, ".notification-row", { reduced: prefersReducedMotion, gone: (element) => removeNoticeRow(element.dataset.noticeId) });
  els.windowLayer.addEventListener("keydown", handleFilesKey);
  els.windowLayer.addEventListener("dblclick", (event) => {
    const item = event.target.closest(".files-main [data-file]");
    if (item) showFilePreview(item.closest(".window").dataset.windowId, true, { point: { x: event.clientX, y: event.clientY } });
  });
  els.windowLayer.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    const languageButton = event.target.closest("[data-language]");
    if (languageButton) {
      chooseLanguage(languageButton.dataset.language);
      return;
    }
    const filesView = event.target.closest("[data-files-view]");
    if (filesView) {
      setFilesView(filesView.dataset.filesView);
      persistLayoutPreferences();
      event.target.closest(".window")?.querySelector(`[data-files-view="${ui.filesView}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (event.target.closest(".files-icons, .files-list")) {
      selectFile(event.target.closest(".window").dataset.windowId, event.target.closest("[data-file]")?.dataset.file);
      return;
    }
    if (event.target.closest("[data-file-pane]")) {
      const { windowId } = event.target.closest(".window").dataset;
      setFilePane(!ui.filePane);
      windowEls.get(windowId).querySelector("[data-file-pane]")?.focus({ preventScroll: true });
      return;
    }
    const previewButton = event.target.closest("[data-file-preview]");
    if (previewButton) {
      const { windowId } = previewButton.closest(".window").dataset;
      const { filePreview: action } = previewButton.dataset;
      if (action === "previous" || action === "next") turnFile(windowId, action === "next" ? "ArrowRight" : "ArrowLeft");
      else showFilePreview(windowId, action === "open" && !ui.filePreview.has(windowId));
      if (action === "open" && ui.filePreview.has(windowId)) windowEls.get(windowId).querySelector(".file-preview [data-file-preview=close]")?.focus({ preventScroll: true });
      return;
    }
    const notifierChoice = event.target.closest("[data-notifier]");
    if (notifierChoice) {
      setNotifierChoice(...notifierChoice.dataset.notifier.split(":"));
      return;
    }
    const notifierSend = event.target.closest("[data-notifier-send]");
    if (notifierSend) {
      sendTestNotices(notifierSend.closest(".content-notifier"), Number(notifierSend.dataset.notifierSend));
      return;
    }
    const tallyTab = event.target.closest("[data-tally-category]");
    if (tallyTab) {
      const id = tallyTab.dataset.tallyCategory;
      const owner = tallyTab.closest(".window");
      updateTally({ ...ui.tally, category: id || null });
      owner.querySelector(`[data-tally-category="${id}"]`)?.focus({ preventScroll: true });
      return;
    }
    const codeTab = event.target.closest("[data-code-tab]");
    if (codeTab) {
      const { windowId } = codeTab.closest(".window").dataset;
      ui.codeTab.set(windowId, codeTab.dataset.codeTab);
      const body = windowEls.get(windowId).querySelector(".window-body");
      body.innerHTML = renderWindowContent(state.windows[windowId]);
      body.querySelector(".code-tab.is-active").focus({ preventScroll: true });
      return;
    }
    const playerTrack = event.target.closest("[data-player-track]");
    if (playerTrack) {
      playTrack(Number(playerTrack.dataset.playerTrack));
      return;
    }
    const winverDone = event.target.closest("[data-winver-close]");
    if (winverDone) {
      closeWindowAnimated(winverDone.closest(".window").dataset.windowId);
      return;
    }
    const burgerLogo = event.target.closest("[data-burger-logo]");
    if (burgerLogo) {
      pokeBurgerLogo(burgerLogo.closest(".window").dataset.windowId, burgerLogo);
      return;
    }
    const burgerScreen = event.target.closest("[data-burger-screen]");
    if (burgerScreen) {
      const owner = burgerScreen.closest(".window");
      handleBurgerSound(owner.dataset.windowId, "press");
      showBurgerScreen(owner.dataset.windowId, burgerScreen.dataset.burgerScreen);
      owner.querySelector(".burger-card, .is-large")?.focus({ preventScroll: true });
      return;
    }
    const burgerLevel = event.target.closest("[data-burger-level]");
    if (burgerLevel) {
      const owner = burgerLevel.closest(".window");
      handleBurgerSound(owner.dataset.windowId, "press");
      startBurgerLevel(owner.dataset.windowId, Number(burgerLevel.dataset.burgerLevel));
      owner.querySelector("sloppy-burger")?.focus({ preventScroll: true });
      return;
    }
    const sidebarRow = event.target.closest("[data-sidebar-entry]");
    if (sidebarRow) {
      selectSidebarEntry(sidebarRow.closest(".window").dataset.windowId, sidebarRow.dataset.sidebarEntry);
      return;
    }
    if (event.target.closest("[data-focus-mode]")) {
      toggleControlState("focus");
      return;
    }
    const accentPreset = event.target.closest("[data-accent-preset]");
    if (accentPreset) {
      setAccentFromUser("preset", accentPreset.dataset.accentPreset);
      return;
    }
    if (event.target.closest("[data-accent-wallpaper]")) {
      setAccentFromUser("wallpaper");
      return;
    }
    const wallpaperButton = event.target.closest("[data-wallpaper-choice]");
    if (wallpaperButton) {
      setWallpaperFromUser(wallpaperButton.dataset.wallpaperChoice);
      return;
    }
    const displayToggle = event.target.closest("[data-display-option]");
    if (displayToggle) {
      const { displayOption } = displayToggle.dataset;
      applyDisplayOptions({ ...ui.display, [displayOption]: !ui.display[displayOption] });
      persistAppearance();
      return;
    }
    const backdropButton = event.target.closest("[data-overview-backdrop-choice]");
    if (backdropButton) {
      setOverviewBackdrop(backdropButton.dataset.overviewBackdropChoice);
      persistLayoutPreferences();
      return;
    }
    if (event.target.closest("[data-focus-follows]")) {
      ui.focusFollowsPointer = !ui.focusFollowsPointer;
      persistLayoutPreferences();
      document.querySelectorAll("[data-focus-follows]").forEach((toggle) => {
        toggle.classList.toggle("is-on", ui.focusFollowsPointer);
        toggle.setAttribute("aria-checked", String(ui.focusFollowsPointer));
      });
      return;
    }
    const themeButton = event.target.closest("[data-theme-mode]");
    if (themeButton) {
      setThemeFromUser(themeButton.dataset.themeMode, themeButton);
      return;
    }
    const soundSample = event.target.closest("[data-sound-sample]");
    if (soundSample) {
      playScore(SYSTEM_SOUNDS[soundSample.dataset.soundSample].score);
      return;
    }
    const soundOption = event.target.closest("[data-sound-option]")?.dataset.soundOption;
    if (soundOption) {
      const inGame = event.target.closest(".window")?.querySelector(".burger-hud");
      setSoundOption(soundOption, !ui[soundOption]);
      inGame?.querySelector("[data-sound-option]")?.focus({ preventScroll: true });
      return;
    }
    if (event.target.closest("[data-mockup-reset]")) {
      resetMockup();
      return;
    }
    const nameDisplay = event.target.closest("[data-app-name-display]");
    if (nameDisplay) {
      setAppNameDisplay(nameDisplay.dataset.appNameDisplay);
      persistLayoutPreferences();
      return;
    }
    const statusPlace = event.target.closest("[data-status-place]");
    if (statusPlace) {
      const [part, zone] = statusPlace.dataset.statusPlace.split(":");
      if (!ui.customization.status[zone].includes(part)) setStatusLayout(State.placeStatusPart(ui.customization.status, part, zone));
      return;
    }
    const modeButton = event.target.closest("[data-menu-mode]");
    if (modeButton) {
      const mode = modeButton.dataset.menuMode;
      commit(State.setAppMenuMode(state, mode));
      return;
    }
    const revealButton = event.target.closest("[data-menu-reveal]");
    if (revealButton) {
      commit(State.setAppMenuReveal(state, revealButton.dataset.menuReveal));
      return;
    }
    const actionButton = event.target.closest("[data-win-action]");
    const windowElement = event.target.closest(".window");
    if (!windowElement) return;
    const windowId = windowElement.dataset.windowId;
    if (actionButton) {
      handleWindowAction(actionButton.dataset.winAction, windowId);
      return;
    }
    const calendarStep = event.target.closest("[data-calendar-app]")?.dataset.calendarApp;
    if (calendarStep) {
      showCalendarMonth(calendarStep === "today" ? null : addMonths({ ...(ui.calendarMonth || todayDay()), day: 1 }, Number(calendarStep)));
      windowElement.querySelector(`[data-calendar-app="${calendarStep}"]`)?.focus({ preventScroll: true });
      return;
    }
    const relayChannel = event.target.closest("[data-relay-channel]");
    if (relayChannel) {
      const channelId = relayChannel.dataset.relayChannel;
      selectRelayChannel(channelId);
      windowElement.querySelector(`[data-relay-channel="${CSS.escape(channelId)}"]`)?.focus({ preventScroll: true });
      return;
    }
    const blokkTask = event.target.closest("[data-blokk-task]");
    if (blokkTask) {
      const index = Number(blokkTask.dataset.blokkTask);
      updateBlokk(ui.blokk.tasks.map((task, position) => (position === index ? { ...task, done: !task.done } : task)));
      windowElement.querySelector(`[data-blokk-task="${index}"]`)?.focus({ preventScroll: true });
      return;
    }
    if (event.target.closest("[data-blokk-add]")) {
      const text = BLOKK_IDEAS[(ui.blokk.tasks.length - BLOKK_TASKS.length) % BLOKK_IDEAS.length];
      updateBlokk([...ui.blokk.tasks, { text, done: false }]);
      const list = $(".blokk-tasks", windowElement);
      list.scrollTop = list.scrollHeight;
      return;
    }
    const browserAction = event.target.closest("[data-browser-action]");
    if (browserAction) {
      handleBrowserAction(windowId, browserAction.dataset.browserAction, Number(browserAction.dataset.browserTab));
      return;
    }
    const menuButton = event.target.closest("[data-app-menu]");
    // With the app menu off, the in-window menu bar still opens menus.
    if (menuButton && (state.appMenuMode !== "disabled" || menuButton.dataset.menubar)) {
      togglePopover("app-menu", menuButton, {
        windowId,
        limLabel: menuButton.dataset.limLabel || null,
      });
    }
  });

  els.launcherPill.addEventListener("pointerenter", openLauncherDock);
  els.launcherPill.addEventListener("pointerleave", (event) => {
    if (event.relatedTarget && els.launcherDock.contains(event.relatedTarget)) return;
    scheduleDockClose();
  });
  els.launcherDock.addEventListener("pointerenter", openLauncherDock);
  els.launcherDock.addEventListener("contextmenu", (event) => {
    const appButton = event.target.closest("[data-dock-app]");
    if (appButton) openDockContextMenu(event, appButton.dataset.dockApp);
  });
  els.launcherResults.addEventListener("contextmenu", (event) => {
    const row = event.target.closest("[data-result-index]");
    const result = row ? ui.launcherResults[Number(row.dataset.resultIndex)] : null;
    if (!result) return;
    let appId = null;
    if (result.type === "app" || result.type === "new-window") appId = result.action?.appId || result.targetId;
    else if (result.type === "window") appId = state.windows[result.targetId]?.appId;
    if (appId) openDockContextMenu(event, appId);
  });
  els.launcherDock.addEventListener("pointerleave", (event) => {
    if (event.relatedTarget && els.launcherPill.contains(event.relatedTarget)) return;
    scheduleDockClose();
  });
  els.launcherPill.addEventListener("focus", openLauncherDock);
  els.launcherPill.addEventListener("blur", () => scheduleDockClose(120));

  els.edgeRevealBottom.addEventListener("pointerenter", scheduleLauncherEdgeReveal);
  els.edgeRevealBottom.addEventListener("pointerleave", scheduleLauncherEdgeHide);
  els.launcherZone.addEventListener("pointerenter", () => {
    window.clearTimeout(ui.launcherRevealTimer);
  });
  els.launcherZone.addEventListener("pointerleave", scheduleLauncherEdgeHide);

  for (const zone of [els.shelfPeekLeft, els.shelfPeekRight]) {
    zone.addEventListener("pointerenter", () => {
      const side = zone === els.shelfPeekLeft ? "left" : "right";
      if (!shelfPeekAvailable(side)) return;
      window.clearTimeout(ui.shelfPeekTimer);
      document.querySelectorAll(".shelf.is-peeking").forEach((shelf) => shelf.classList.remove("is-peeking"));
      document.querySelector(`.shelf-${side}`)?.classList.add("is-peeking");
      els.app.classList.add("is-shelf-peeking");
    });
    zone.addEventListener("pointerleave", scheduleShelfPeekHide);
  }
  for (const shelf of document.querySelectorAll(".shelf")) {
    shelf.addEventListener("pointerenter", () => {
      if (!els.app.classList.contains("is-shelf-peeking")) return;
      window.clearTimeout(ui.shelfPeekTimer);
    });
    shelf.addEventListener("pointermove", (event) => {
      if (ui.drag || ui.dragOverview) return;
      showShelfWorkspaceSwitch(shelf, event.clientX, event.clientY);
    });
    shelf.addEventListener("pointerleave", () => {
      scheduleShelfPeekHide();
      scheduleShelfWorkspaceSwitchHide();
    });
  }
  // The desktop above and below a shelf, where the switcher sits.
  els.desktop.addEventListener("pointermove", (event) => {
    if (ui.drag || ui.dragOverview || event.target.closest(".shelf, .window, .shelf-workspace-switch")) return;
    for (const shelf of document.querySelectorAll(".shelf-layer .shelf")) {
      const rect = shelf.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right) continue;
      if (event.clientY >= rect.top && event.clientY <= rect.bottom) continue;
      if (state.maximizedWindowId || shelf.classList.contains("is-obscured")) continue;
      showShelfWorkspaceSwitch(shelf, event.clientX, event.clientY);
      return;
    }
    if (ui.shelfWorkspaceSwitchVisible && !ui.shelfWorkspaceSwitchTimer) scheduleShelfWorkspaceSwitchHide();
  });
  // Wherever else the pointer goes (status bar, windows, popups, out of the
  // screen), the switcher goes away.
  els.app.addEventListener("pointermove", (event) => {
    if (!ui.shelfWorkspaceSwitchVisible || ui.shelfWorkspaceSwitchTimer) return;
    if (!event.target.closest(".shelf, .shelf-workspace-switch, .desktop-canvas") || event.target.closest(".window")) scheduleShelfWorkspaceSwitchHide(400);
  });
  document.documentElement.addEventListener("pointerleave", () => {
    if (ui.shelfWorkspaceSwitchVisible) scheduleShelfWorkspaceSwitchHide(400);
  });
  els.shelfWorkspaceSwitch.addEventListener("pointerenter", () => {
    window.clearTimeout(ui.shelfWorkspaceSwitchTimer);
    ui.shelfWorkspaceSwitchTimer = null;
  });
  els.shelfWorkspaceSwitch.addEventListener("pointerleave", () =>
    scheduleShelfWorkspaceSwitchHide(800),
  );
  els.shelfWorkspaceSwitch.addEventListener("click", (event) => {
    const button = event.target.closest("[data-shelf-ws-step]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const step = Number(button.dataset.shelfWsStep) || 0;
    if (!step) return;
    const side = els.shelfWorkspaceSwitch.dataset.side || "left";
    cycleShelfWorkspace(side, step, { keepVisible: true });
  });

  els.launcherPill.addEventListener("click", openLauncher);
  els.launcherDock.addEventListener("click", (event) => {
    const appButton = event.target.closest("[data-dock-app]");
    if (!appButton) return;
    const appId = appButton.dataset.dockApp;
    const running = Object.values(state.windows).some(
      (win) => win.appId === appId && win.open,
    );
    if (running) {
      commit(State.openNewWindow(state, appId));
    } else {
      commit(State.launchApp(state, appId));
    }
  });

  els.launcherPalette.addEventListener("click", (event) => {
    if (event.target === els.launcherPalette) {
      closeLauncher();
      return;
    }
    const viewButton = event.target.closest("[data-launcher-view]");
    if (viewButton) {
      ui.launcherView = viewButton.dataset.launcherView === "grid" ? "grid" : "list";
      renderLauncherPalette();
      els.launcherInput.focus();
      return;
    }
    const groupingButton = event.target.closest("[data-launcher-grouping]");
    if (groupingButton) {
      const mode = groupingButton.dataset.launcherGrouping;
      ui.launcherGrouping = LAUNCHER_GROUPINGS.includes(mode) ? mode : "all";
      ui.launcherActiveIndex = 0;
      renderLauncherPalette();
      els.launcherInput.focus();
      return;
    }
    const backButton = event.target.closest("[data-launcher-back]");
    if (backButton) {
      launcherGoBack();
      return;
    }
    if (event.target.closest("[data-launcher-ai]")) {
      toggleLauncherAi();
      return;
    }
    const suggestion = event.target.closest("[data-ai-suggestion]");
    if (suggestion) {
      submitAiPrompt(suggestion.dataset.aiSuggestion);
      return;
    }
    const row = event.target.closest("[data-result-index]");
    if (row) {
      const index = Number(row.dataset.resultIndex);
      executeLauncherResult(ui.launcherResults[index], { event });
    }
  });

  installPress(els.app);
  installPointerLight(els.app, () => !ui.display.effects || Boolean(ui.drag || ui.customDrag));

  els.launcherInput.addEventListener("input", () => {
    ui.launcherQuery = els.launcherInput.value;
    ui.launcherActiveIndex = 0;
    ui.aiResponse = null;
    ui.aiOpen = false;
    renderLauncherPalette();
  });

  els.launcherInput.addEventListener("keydown", (event) => {
    const results = ui.launcherResults;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      ui.launcherActiveIndex = results.length
        ? launcherVerticalIndex(ui.launcherActiveIndex, step, results.length)
        : 0;
      renderLauncherPalette();
      els.launcherResults
        .querySelector(`[data-result-index="${ui.launcherActiveIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      const result = results[ui.launcherActiveIndex];
      if (result) executeLauncherResult(result, { event });
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (!launcherGoBack()) closeLauncher();
    }
  });

  els.shortcutOverlay?.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-shortcuts]")) {
      closeShortcutOverlay();
    }
  });

  els.workspaceOverlay.addEventListener("wheel", handleOverviewWheel, { passive: false });
  els.workspaceOverlay.addEventListener("pointerdown", (event) => {
    if (ui.workspaceOverviewOpen && !ui.drag) startOverviewDrag(event);
  });
  els.workspaceOverlay.addEventListener("pointermove", (event) => {
    if (ui.workspaceOverviewOpen && !ui.drag) trackOverviewPointer(event);
  });
  els.workspaceOverlay.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (!ui.workspaceOverviewOpen || ui.drag) return;
    const windowId = event.target.closest("[data-overview-window]")?.dataset.overviewWindow;
    const slots = overviewSlots();
    const hit = overviewHit({ ...overviewViewport(), index: overview.index, count: slots.length }, event.clientX, event.clientY);
    if (windowId) activateFromOverview(state.windows[windowId].workspaceId, windowId);
    else if (hit?.type === "workspace") activateFromOverview(slots[hit.index]);
  });

  els.workspaceDropBar.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    const chip = event.target.closest("[data-drop-workspace]");
    if (!chip || !ui.drag) return;
    if (ui.drag.kind === "item") {
      const target = { type: "workspace", workspaceId: chip.dataset.dropWorkspace };
      const drag = ui.drag;
      finishDrag();
      applyItemDrop(drag, target, event);
    } else if (ui.drag.kind === "group") {
      const target = { type: "workspace", workspaceId: chip.dataset.dropWorkspace };
      const drag = ui.drag;
      finishDrag();
      applyGroupDrop(drag, target);
    }
  });

  els.popover.addEventListener("click", (event) => {
    if (!handleEditClick(event) && !handleCalendarClick(event)) handlePopoverAction(event);
  });
  els.popover.addEventListener("pointerdown", startControlDrag);
  els.popover.addEventListener("keydown", handleEditKey);
  els.popover.addEventListener("keydown", handleCalendarKey);
  els.popover.addEventListener("change", (event) => {
    if (event.target.matches('[data-control-range="volume"]')) playSystemSound("volume");
  });
  els.popover.addEventListener("input", (event) => {
    const range = event.target.closest("[data-control-range]");
    if (!range) return;
    const value = Number(range.value);
    const kind = range.dataset.controlRange;
    ui.control[kind] = value;
    if (kind === "volume" && value > 0) ui.control.lastVolume = value;
    if (kind === "brightness") applyBrightness();
    if (kind === "volume") setAudioVolume(value);
    const slider = range.closest(".level-slider");
    slider.style.setProperty("--level", (value - range.min) / (range.max - range.min));
    slider.querySelector("output").textContent = `${value}%`;
    slider.querySelector(".level-icon").innerHTML = svgIcon(levelIcon(kind));
    renderTaskTray();
  });

  els.contextMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-context-index]");
    if (!button) return;
    const item = ui.contextMenu?.items[Number(button.dataset.contextIndex)];
    closeContextMenu();
    if (item && !item.disabled) item.action?.();
  });

  document.addEventListener("pointerdown", (event) => {
    if (ui.popover) {
      const anchor = ui.popover.anchor;
      const editsTray = ui.customizing && els.statusbar.contains(event.target);
      if (!els.popover.contains(event.target) && !(anchor && anchor.contains(event.target)) && !editsTray) {
        closePopover();
      }
    }
    if (ui.contextMenu && !els.contextMenu.contains(event.target)) {
      closeContextMenu();
    }
  }, true);

  els.shelfLeftScroll.addEventListener("scroll", () => updateShelfFade(els.shelfLeftScroll), { passive: true });
  els.shelfRightScroll.addEventListener("scroll", () => updateShelfFade(els.shelfRightScroll), { passive: true });

  els.workspaceStrip.addEventListener(
    "wheel",
    (event) => {
      if (state.workspaces.length <= 1) return;
      event.preventDefault();
      const direction = event.deltaY >= 0 ? 1 : -1;
      commit(State.cycleWorkspace(state, direction));
    },
    { passive: false },
  );

  document.addEventListener("click", (event) => {
    const playerControl = event.target.closest?.(
      "[data-player-action], [data-player-seek]",
    );
    if (playerControl) {
      event.stopPropagation();
      const actionButton = event.target.closest?.("[data-player-action]");
      if (actionButton) {
        event.preventDefault();
        handlePlayerAction(actionButton.dataset.playerAction);
      }
      return;
    }
    const timerControl = event.target.closest?.("[data-timer-action]");
    if (timerControl) {
      event.preventDefault();
      event.stopPropagation();
      toggleTimer();
      return;
    }
    const terminalArea = event.target.closest?.(".window .content-terminal");
    if (terminalArea && !event.target.closest(".terminal-input")) {
      const input = terminalArea.querySelector(".terminal-input");
      if (input) input.focus();
    }
  }, true);

  document.addEventListener("input", (event) => {
    const tiltRange = event.target.closest?.("[data-shelf-tilt]");
    if (tiltRange) {
      setShelfTilt(tiltRange.value);
      persistLayoutPreferences();
      return;
    }
    const gapRange = event.target.closest?.("[data-tiling-gap]");
    if (gapRange) {
      ui.tilingGap = clamp(Number(gapRange.value) || 0, 0, 24);
      persistLayoutPreferences();
      const output = gapRange.parentElement?.querySelector("output");
      if (output) output.textContent = `${ui.tilingGap}px`;
      renderWindows();
      return;
    }
    const seek = event.target.closest?.("[data-player-seek]");
    if (!seek) return;
    event.stopPropagation();
    // While scrubbing, the progress light follows the thumb immediately; the
    // smoothing transition only applies to playback ticks.
    els.app.classList.add("is-seek-scrubbing");
    window.clearTimeout(ui.seekScrubTimer);
    ui.seekScrubTimer = window.setTimeout(() => {
      els.app.classList.remove("is-seek-scrubbing");
    }, 220);
    ui.player.position = Number(seek.value) || 0;
    syncPlayerSound(true);
    updatePlayerUI();
  }, true);

  document.addEventListener("submit", (event) => {
    const form = event.target.closest?.("[data-terminal-form]");
    if (!form) return;
    event.preventDefault();
    if (form.closest(".shelf-live-content")) return;
    const input = form.querySelector(".terminal-input");
    const command = String(input?.value || "").trim();
    if (!command) return;
    ui.terminalHistory.push({
      command,
      outputHtml: runTerminalCommand(command),
    });
    const windowEl = form.closest(".window");
    const windowId = windowEl?.dataset.windowId || null;
    refreshTerminalWindows();
    renderShelves();
    if (windowId) {
      const freshInput = document.querySelector(
        `.window[data-window-id="${CSS.escape(windowId)}"] .terminal-input`,
      );
      if (freshInput) {
        freshInput.focus();
        freshInput.scrollIntoView({ block: "nearest" });
      }
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (ui.shortcutOverlayOpen) {
        closeShortcutOverlay();
        return;
      }
      if (ui.launcherOpen) {
        if (!launcherGoBack()) closeLauncher();
        return;
      }
      if (ui.workspaceOverviewOpen) {
        // Escape during a drag only cancels the drag (see trackPointer).
        if (!event.defaultPrevented) returnFromOverview();
        return;
      }
      if (ui.customizing) {
        if (!event.defaultPrevented) setCustomizing(false);
        return;
      }
      if (ui.permissionsOpen) {
        togglePermissions(false);
        return;
      }
      if (ui.popover) {
        if (ui.popover.data?.inside) returnToControlCenter();
        else closePopover();
        return;
      }
      if (ui.contextMenu) {
        closeContextMenu();
        return;
      }
      if (ui.selection.size) {
        ui.selection.clear();
        renderShelves();
        return;
      }
      if (ui.shelfClipboard) {
        closeShelfClipboard();
      }
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (ui.launcherOpen) closeLauncher();
      else openLauncher();
      return;
    }

    if (handleOverviewKeydown(event)) return;
    if (handleNiriKeydown(event)) return;

    if (event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      commit(State.cycleWorkspace(state, event.key === "ArrowRight" ? 1 : -1));
      return;
    }

    if (event.altKey && /^[1-9]$/.test(event.key)) {
      const target = state.workspaces[Number(event.key) - 1];
      if (target) {
        event.preventDefault();
        commit(State.setActiveWorkspace(state, target.id));
      }
    }
  });

  window.addEventListener("resize", () => {
    if (!ui.drag) renderWindows();
    if (!ui.drag) renderWorkspaceOverlay();
    if (ui.popover) renderPopover();
    if (ui.contextMenu) renderContextMenu();
    hideWorkspacePeek();
  });
}

function init() {
  loadLanguage();
  loadDisplayGeometry();
  ui.customization = loadCustomization();
  loadLayoutPreferences();
  loadAppearance();
  hydrateStaticIcons();
  cacheElements();
  applyTheme();
  applyDisplayOptions();
  installWallpaperPicture(els.app, THEME_MODES);
  installBurger({
    reduced: prefersReducedMotion,
    onChange: (windowId) => {
      const hud = windowEls.get(windowId)?.querySelector(".burger-hud");
      if (hud) hud.innerHTML = renderBurgerHud(windowId);
      if (hud && !prefersReducedMotion()) countUp(hud);
      syncBurgerSound();
    },
    onSound: handleBurgerSound,
  });
  setAudioVolume(ui.control.volume);
  document.addEventListener("visibilitychange", syncBurgerSound);
  // A page that was reloaded may play only after the first click or key.
  for (const type of ["pointerup", "keydown"]) document.addEventListener(type, () => window.setTimeout(syncBurgerSound), { once: true });
  applyStatusLayout();
  setShelfTilt(ui.shelfTilt);
  applyBrightness();
  setOverviewBackdrop(ui.overviewBackdrop);
  // Before the desktop's own listeners, which rest while a stage is shown.
  setWallpaperStage = installWallpaperMotion(els.app, { reduced: prefersReducedMotion });
  installSession({ root: els.app, layer: els.session, keep: ".banners, .toast", reduced: prefersReducedMotion, onStage: handleSessionStage, onRefuse: () => playSystemSound("error"),
    choices: () => [
      { id: "reset", icon: "shuffle", label: escapeHtml(t("Reset mockup")) },
      ...["language", "theme"].map((id) => ({ id, icon: CYCLE_CONTROLS[id].icon, label: escapeHtml(t(CYCLE_CONTROLS[id].label)), value: escapeHtml(CYCLE_CONTROLS[id].value()) })),
    ],
    choose: (id, button) => {
      if (id !== "reset") return CYCLE_CONTROLS[id].next(button);
      resetMockup();
      redrawPowerScreen(); // the theme is back to the first one
    } });
  browserDark.addEventListener("change", () => {
    if (ui.themeChosen) return;
    applyTheme(browserTheme());
    renderTaskTray();
    refreshAccentSettings();
    redrawPowerScreen();
  });
  bindEvents();
  installGlide(els.app, { reduced: prefersReducedMotion });
  // The browser's own menu never shows; the desktop has its own.
  document.addEventListener("contextmenu", (event) => event.preventDefault());
  translateDom(document);
  render();
  window.setInterval(updateClock, 1000);
  window.setInterval(tickPlayer, 1000);
  window.setInterval(tickTimer, 1000);
}

init();
