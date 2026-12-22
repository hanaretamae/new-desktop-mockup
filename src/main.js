import {
  APPS,
  CLIPBOARD_DEFS,
  PERMISSIONS_ITEMS,
  STORAGE_KEY,
} from "./data.js";
import { appIconArtwork, svgIcon } from "./icons.js";
import { CSS_SPRINGS, createMotion, ghostOrientation, springEasing } from "./motion.js";

// Web Animations share the CSS spring curves (see CSS_SPRINGS).
const EASE_SPRING = springEasing(CSS_SPRINGS["ease-spring"]);
const EASE_OUT = springEasing(CSS_SPRINGS["ease-apple"]);
import { ACCENT_PRESETS, accentForTheme, normalizeAccent, pickWallpaperAccent } from "./color.js";
import {
  SUPPORTED_LANGUAGES,
  getLanguage,
  setLanguage,
  t,
  translateDom,
} from "./i18n.js";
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
// light: everything light (default) · dark: everything dark ·
// system-dark: system UI (shelves, menus, launcher, dock, overlays) dark while
// application windows stay light.
const THEME_MODES = ["light", "dark", "system-dark"];
const DEFAULT_THEME = "light";

function normalizeTheme(value) {
  return THEME_MODES.includes(value) ? value : DEFAULT_THEME;
}

function loadAppearance() {
  try {
    const raw = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    const stored = raw ? JSON.parse(raw) : null;
    ui.theme = normalizeTheme(stored?.theme);
    ui.accent = normalizeAccent(stored?.accent);
  } catch {
    ui.theme = DEFAULT_THEME;
    ui.accent = normalizeAccent(null);
  }
}

function persistAppearance() {
  try {
    window.localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify({ theme: ui.theme, accent: ui.accent }));
  } catch {
    // Appearance persistence is best-effort.
  }
}

function applyTheme(mode = ui.theme) {
  ui.theme = normalizeTheme(mode);
  els.app.dataset.theme = ui.theme;
  document.documentElement.style.colorScheme = ui.theme === "dark" ? "dark" : "light";
  document.querySelectorAll("[data-theme-mode]").forEach((button) => {
    const active = button.dataset.themeMode === ui.theme;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  applyAccent();
}

// Colours the wallpaper is drawn with, read from its gradient stops (they
// follow the theme through CSS variables).
function wallpaperColors() {
  return [...document.querySelectorAll(".wallpaper stop")].map((stop) => getComputedStyle(stop).stopColor);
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
  document.title = t("New Desktop Mockup");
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
  } catch {
    // Ignore malformed layout preferences.
  }
}

function persistLayoutPreferences() {
  try {
    window.localStorage.setItem(
      LAYOUT_STORAGE_KEY,
      JSON.stringify({ tilingGap: ui.tilingGap }),
    );
  } catch {
    // Layout preference persistence is best-effort.
  }
}

function loadCustomization() {
  try {
    const raw = window.localStorage.getItem(CUSTOMIZATION_STORAGE_KEY);
    if (!raw) return State.normalizeCustomization(null);
    return State.normalizeCustomization(JSON.parse(raw));
  } catch {
    return State.normalizeCustomization(null);
  }
}

function persistCustomization() {
  try {
    window.localStorage.setItem(CUSTOMIZATION_STORAGE_KEY, JSON.stringify(ui.customization));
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

const PLAYER_TRACKS = [
  { title: "Tidal Drift", subtitle: "Glass Halls · Ambient focus", duration: 248, artA: "#ff78a8", artB: "#8b5cf6" },
  { title: "Glass Halls", subtitle: "Soft Orbit · Ambient focus", duration: 212, artA: "#5eead4", artB: "#3b82f6" },
  { title: "Soft Orbit", subtitle: "Tidal Drift · Ambient focus", duration: 236, artA: "#ffd166", artB: "#ff78a8" },
];

function formatPlayerTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const remainder = String(total % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

let state = loadState();
const ui = {
  theme: "light",
  accent: normalizeAccent(null),
  player: { index: 0, position: 102, playing: true },
  timer: { running: true, seconds: 12 },
  terminalHistory: [],
  launcherOpen: false,
  launcherQuery: "",
  launcherActiveIndex: 0,
  launcherResults: [],
  aiResponse: null,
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
    brightness: 72,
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
  customizing: false,
  shortcutOverlayOpen: false,
  paletteOpenedAt: 0,
  revealOccluded: false,
  revealTimer: null,
  occludedWindowIds: new Set(),
  tilingLayout: null,
  tilingGap: 8,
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
    "toast",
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

function commit(next, options = {}) {
  if (!next || next === state) return false;
  // Shelves stop arranging themselves: the first change keeps every group
  // where it is on screen now.
  next = State.freezeShelfPositions(next, renderedShelfPositions());
  const previous = state;
  state = next;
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
  if (!merged && !document.querySelector(".shelf.is-peeking.is-obscured")) {
    window.clearTimeout(ui.shelfPeekTimer);
    ui.shelfPeekTimer = null;
    endShelfPeek();
  }
  els.statusbarShowDesktopEdge.classList.toggle("is-active", state.showDesktop);
  els.statusbarShowDesktopEdge.setAttribute("aria-pressed", String(state.showDesktop));
  els.app.classList.toggle("is-show-desktop", state.showDesktop);
  renderWorkspaceStrip();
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
    note: "Warms the glass highlights for evening viewing.",
  },
};

function customControlMeta(id) {
  if (id === "volume") {
    return { label: t("Volume"), icon: ui.control.volume <= 0 ? "volumeX" : "volume" };
  }
  if (id === "battery") return { label: t("Battery"), icon: "battery" };
  if (id === "tiling") return { label: t("Tiling"), icon: "columns" };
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
  const meta = SYSTEM_CONTROLS[id];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  const label = t(meta.label);
  return `<button class="tray-item ${on ? "is-active" : ""}" type="button" data-tray-action="${id}" data-control-detail="${id}" aria-pressed="${on}" title="${escapeHtml(`${label}: ${on ? t("On") : t("Off")}`)}" aria-label="${escapeHtml(t("{name} details", { name: label }))}">${svgIcon(meta.icon)}</button>`;
}

function renderTaskTray() {
  if (!els.taskTray) return;
  els.taskTray.innerHTML = ui.customization.tray.map(trayButtonMarkup).join("");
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

function themeSwitcherMarkup() {
  return `<div class="language-switch theme-switch" role="group" aria-label="${escapeHtml(t("Theme"))}">
    ${THEME_MODES.map((mode) => {
      const active = ui.theme === mode;
      return `<button type="button" class="language-option ${active ? "is-active" : ""}" data-theme-mode="${mode}" aria-pressed="${active}">${escapeHtml(themeLabel(mode))}</button>`;
    }).join("")}
  </div>`;
}

function setThemeFromUser(mode) {
  applyTheme(mode);
  persistAppearance();
}

function renderCustomizePanel() {
  if (!ui.customizing) return "";
  const group = (scope, title, hint) => `<div class="customize-group">
    <div class="customize-group-head"><strong>${title}</strong><small>${hint}</small></div>
    <div class="customize-chips">
      ${State.CUSTOMIZABLE_CONTROLS.map((id) => {
        const meta = customControlMeta(id);
        if (!meta) return "";
        const active = ui.customization[scope].includes(id);
        return `<button type="button" class="customize-chip ${active ? "is-on" : ""}" data-customize-scope="${scope}" data-customize-control="${id}" aria-pressed="${active}">${svgIcon(meta.icon)}<span>${meta.label}</span>${active ? svgIcon("check") : ""}</button>`;
      }).join("")}
    </div>
  </div>`;
  return `<div class="customize-panel" aria-label="${escapeHtml(t("Customize task tray and Control Center"))}">
    ${group("tray", escapeHtml(t("Task tray")), escapeHtml(t("Status bar")))}
    ${group("center", escapeHtml(t("Control Center")), escapeHtml(t("Circular buttons")))}
  </div>`;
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
  return layout && layout.columns.length ? layout : null;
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
  if (controlId === "volume" || controlId === "brightness") {
    const meta = controlId === "volume"
      ? { label: t("Volume"), icon: "volume" }
      : { label: t("Brightness"), icon: "sparkle" };
    const value = ui.control[controlId];
    const muted = controlId === "volume" && value <= 0;
    return `<div class="control-detail-card">
      <div class="control-detail-head">
        <span class="control-detail-icon ${muted ? "is-muted" : "is-on"}">${svgIcon(meta.icon)}</span>
        <div><strong>${escapeHtml(meta.label)}</strong><small>${muted ? escapeHtml(t("Muted")) : escapeHtml(t("System level"))}</small></div>
      </div>
      <label class="control-slider control-detail-slider"><span>${svgIcon(meta.icon)} ${escapeHtml(t("Level"))}</span><input type="range" min="${controlId === "brightness" ? 20 : 0}" max="100" value="${value}" data-control-range="${controlId}" /><output>${value}%</output></label>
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

function openControlDetail(controlId, anchor) {
  if (!anchor || !anchor.isConnected) return;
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
    data: { controlId },
  };
  renderPopover();
}

function toggleControlState(controlId) {
  if (controlId === "volume") {
    if (ui.control.volume > 0) {
      ui.control.lastVolume = ui.control.volume;
      ui.control.volume = 0;
    } else {
      ui.control.volume = ui.control.lastVolume || 54;
    }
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
  const active = State.hasMediaSession(state);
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
  setIslandPillVisible(els.islandMediaPill, activeMedia, 1);
  setIslandPillVisible(els.islandTimerPill, activeTimer, -1);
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
  const placement = group && Number.isFinite(group.y) ? null : minimizePlacement(windowId);
  const side = placement?.side || group?.side || "right";
  const shelfRect = document.querySelector(`.shelf-${side}`)?.getBoundingClientRect();
  const targetX = shelfRect ? shelfRect.left + shelfRect.width / 2 : side === "left" ? 80 : window.innerWidth - 80;
  const placedElement = group ? document.querySelector(`.shelf-group[data-group-id="${group.id}"]`) : null;
  const targetY = placement
    ? rect.top + rect.height / 2
    : placedElement
      ? placedElement.getBoundingClientRect().top + shelfGroupMetrics(placedElement).anchor
      : shelfRect ? shelfRect.top + Math.min(shelfRect.height * 0.34, 300) : window.innerHeight * 0.45;
  const dx = targetX - (rect.left + rect.width / 2);
  const dy = targetY - (rect.top + rect.height / 2);
  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320;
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
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
          const fadeLeft = !active && index === visibleStart;
          const fadeRight = !active && index === visibleEnd && visibleEnd !== visibleStart;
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
    els.focusedApp.innerHTML = `<span class="focused-app-icon desktop-icon">${svgIcon("desktop")}</span><span class="focused-app-title">${escapeHtml(t("Show Desktop"))}</span>`;
    return;
  }
  if (focused && focused.open && focused.workspaceId === state.activeWorkspaceId) {
    const app = APPS[focused.appId];
    const maximized = state.maximizedWindowId === focused.id;
    const title = windowTitle(focused.title);
    const statusMenus = state.appMenuMode === "statusbar";
    if (maximized || statusMenus) {
      const disabled = state.appMenuMode === "disabled";
      const limLabels = app?.supportsMenu && app?.lim?.length ? app.lim : ["Window"];
      const controls = maximized
        ? `<div class="window-controls statusbar-window-controls">
          <button class="win-control win-close" type="button" data-status-win-action="close" aria-label="${escapeHtml(t("Close window"))}">${svgIcon("x")}</button>
          <button class="win-control win-minimize" type="button" data-status-win-action="minimize" aria-label="${escapeHtml(t("Minimize window"))}">${svgIcon("minus")}</button>
          <button class="win-control win-maximize" type="button" data-status-win-action="maximize" aria-label="${escapeHtml(t("Restore window"))}">${svgIcon("restore")}</button>
        </div>`
        : "";
      els.focusedApp.innerHTML = `
        ${controls}
        <button class="focused-app-button" type="button" data-status-app-menu="${focused.id}" ${disabled ? 'data-menu-disabled="true"' : ""} aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(focused.appId) }))}">
          ${appIcon(focused.appId, "focused-app-icon")}
          <span class="focused-app-title">${escapeHtml(title)}</span>
          ${state.appMenuMode === "dropdown" ? `<span class="window-menu-arrow">${svgIcon("chevronDown")}</span>` : ""}
        </button>
        ${
          state.appMenuMode === "lim" || statusMenus
            ? `<div class="focused-lim-menus" role="menubar" aria-label="${escapeHtml(t("Local integrated menu"))}">${limLabels
                .map(
                  (label) =>
                    `<button class="lim-menu-button" type="button" role="menuitem" data-status-app-menu="${focused.id}" data-lim-label="${escapeHtml(label)}">${escapeHtml(t(label))}</button>`,
                )
                .join("")}</div>`
            : ""
        }`;
      return;
    }
    els.focusedApp.innerHTML = `${appIcon(focused.appId, "focused-app-icon")}<span class="focused-app-title">${escapeHtml(title)}</span>`;
    return;
  }
  els.focusedApp.innerHTML = `<span class="focused-app-icon desktop-icon">${svgIcon("grid")}</span><span class="focused-app-title">${escapeHtml(t("Desktop"))}</span>`;
}

function shelfWorkspaceId(side) {
  const id = ui.shelfWorkspace?.[side];
  if (id && state.workspaces.some((workspace) => workspace.id === id)) return id;
  return state.activeWorkspaceId;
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
      const groups = State.getShelfGroups(state, workspaceId, side)
        .map((group) => {
          const items = group.items.filter(
            (item) => !(item.type === "window" && state.windows[item.id]?.open),
          );
          return items.length ? { ...group, items } : null;
        })
        .filter(Boolean);
      container.innerHTML = groups.length
        ? groups.map((group) => renderShelfGroup(group, side, selected)).join("")
        : "";
    }
    layoutShelfGroups(scroll);
    scroll.scrollTop = previousTop;
    updateShelfFade(scroll);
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

function renderScaledWindowPreview(win, maxWidth, maxHeight) {
  const display = ui.windowDisplaySizes.get(win.id) || {
    width: win.width || 520,
    height: win.height || 380,
  };
  const dims = fitThumbnailDimensions(display.width, display.height, maxWidth, maxHeight);
  const scaleX = dims.width / Math.max(1, display.width);
  const scaleY = dims.height / Math.max(1, display.height);
  return `<div class="preview-live" style="width:${dims.width}px;height:${dims.height}px"><div class="preview-live-content" style="width:${Math.max(1, Math.round(display.width))}px;height:${Math.max(1, Math.round(display.height))}px;transform:scale(${scaleX}, ${scaleY})">${renderWindowContent(win)}</div></div>`;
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
      <div class="shelf-card-caption">
        <span class="caption-dot" style="--dot:${app.color}"></span>
        <span>${escapeHtml(title)}</span>
      </div>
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
    const track = PLAYER_TRACKS[ui.player.index];
    return `<div class="widget widget-music">
      <span class="widget-kicker">${escapeHtml(t("NOW PLAYING"))}</span>
      <div class="widget-music-row">
        <button class="widget-disc" type="button" data-player-action="toggle" aria-label="${escapeHtml(t("Play or pause"))}"><span data-player-play-icon>${svgIcon(ui.player.playing ? "pause" : "play")}</span></button>
        <span><strong data-player-title>${escapeHtml(t(track.title))}</strong><small data-player-subtitle>${escapeHtml(t(track.subtitle))}</small></span>
      </div>
      <div class="widget-player-row">${renderPlayerControls("mini widget-player-controls")}${renderPlayerSeek("mini widget-player-seek")}</div>
    </div>`;
  }
  if (win.content === "calendar") {
    return `<div class="widget widget-calendar">
      <span class="widget-kicker">${escapeHtml(getLanguage() === "ja" ? t("December") : "DECEMBER")}</span>
      <strong class="widget-date">21</strong>
      <span class="widget-sub">${escapeHtml(t("Mon · Shelf review"))}</span>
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
      <div class="shelf-thumb-bar">
        <span class="thumb-dots"><i></i><i></i><i></i></span>
        <span class="thumb-title">${escapeHtml(t(win.title.split("—")[0].trim()))}</span>
      </div>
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
  const heights = groups.map((group) => group.offsetHeight);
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
// (never while a group is hovered and fanned out).
function evenShelfGroupSpacing(scroll) {
  const list = scroll.querySelector(".shelf-groups");
  if (!list || scroll.closest(".shelf")?.classList.contains("is-clipboard-view")) return;
  const groups = [...list.querySelectorAll(":scope > .shelf-group")];
  groups.forEach((group) => group.style.removeProperty("margin-top"));
  if (groups.length < 2 || list.querySelector(":scope > .shelf-group:hover")) return;
  const extents = groups.map((group) => {
    const box = group.getBoundingClientRect();
    let top = Infinity;
    let bottom = -Infinity;
    for (const part of group.querySelectorAll(".shelf-card, .group-footer")) {
      const rect = part.getBoundingClientRect();
      if (!rect.height) continue;
      top = Math.min(top, rect.top);
      bottom = Math.max(bottom, rect.bottom);
    }
    if (!Number.isFinite(top)) return { above: 0, below: 0 };
    // above: how far the drawing reaches over the box top (negative when it
    // starts lower); below: how far it hangs past the box bottom.
    return { above: box.top - top, below: bottom - box.bottom };
  });
  for (let index = 1; index < groups.length; index += 1) {
    const extra = Math.round(extents[index].above + extents[index - 1].below);
    if (extra) groups[index].style.marginTop = `${extra}px`;
  }
}

// Shelf content coordinate of a viewport y: px below the top of the list in
// free layout (the list then starts at the scroll area's content top).
function shelfContentY(scroll, clientY) {
  const rect = scroll.getBoundingClientRect();
  const padTop = parseFloat(getComputedStyle(scroll).paddingTop) || 0;
  return clientY - rect.top - scroll.clientTop + scroll.scrollTop - padTop;
}

function shelfScrollFor(side) {
  return side === "left" ? els.shelfLeftScroll : els.shelfRightScroll;
}

// Visible extent of a group around its box (cards fan above it, a single
// card can leave headroom), and the centre of its front card, measured at
// rest relative to the box top.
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

// Free shelf layout: a group's stored y is where the centre of its front
// card sits (the drop point), so a dropped card lands exactly under the
// pointer whatever its size. Groups are never packed, re-centred or
// reordered; the layout only adjusts placement so groups do not overlap
// (keeping SHELF_GROUP_GAP between what they draw) and, where there is
// room, stay inside the visible shelf. With no stored positions at all, the
// original centred flow is used (evenShelfGroupSpacing) until the first
// change freezes it.
function layoutShelfGroups(scroll) {
  const list = scroll.querySelector(".shelf-groups");
  if (!list || scroll.closest(".shelf")?.classList.contains("is-clipboard-view")) return;
  const groups = [...list.querySelectorAll(":scope > .shelf-group")];
  const positions = groups.map((element) => state.groups[element.dataset.groupId]?.y);
  const free = positions.some((y) => Number.isFinite(y));
  list.classList.toggle("is-free", free);
  if (!free) {
    list.style.removeProperty("height");
    groups.forEach((element) => element.style.removeProperty("top"));
    evenShelfGroupSpacing(scroll);
    return;
  }
  groups.forEach((element) => {
    element.style.removeProperty("margin-top");
    element.style.top = "0px";
  });
  const metrics = groups.map(shelfGroupMetrics);
  const heights = groups.map((element) => element.offsetHeight);
  // Drawn top/bottom of group i when its box top is t (above/below may be
  // negative: empty headroom inside the box can overlap a neighbour).
  const drawnTop = (i, t) => t - metrics[i].above;
  const drawnBottom = (i, t) => t + heights[i] + metrics[i].below;
  const tops = groups.map((_, i) => {
    const wanted = Number.isFinite(positions[i]) ? positions[i] - metrics[i].anchor : null;
    return wanted;
  });
  // Forward pass: no overlap with the group above (groups without a y
  // follow the group above).
  for (let i = 0; i < groups.length; i += 1) {
    const minimum = i === 0 ? metrics[0].above : drawnBottom(i - 1, tops[i - 1]) + SHELF_GROUP_GAP + metrics[i].above;
    tops[i] = Math.max(tops[i] ?? minimum, Math.max(0, minimum));
  }
  // Backward pass: pull groups pushed past the visible bottom back up as
  // far as the groups above allow.
  const padTop = parseFloat(getComputedStyle(scroll).paddingTop) || 0;
  const padBottom = parseFloat(getComputedStyle(scroll).paddingBottom) || 0;
  let limit = scroll.clientHeight - padTop - padBottom;
  for (let i = groups.length - 1; i >= 0; i -= 1) {
    const maxTop = limit - heights[i] - metrics[i].below;
    const minTop = i === 0 ? Math.max(0, metrics[0].above) : drawnBottom(i - 1, tops[i - 1]) + SHELF_GROUP_GAP + metrics[i].above;
    if (tops[i] > maxTop) tops[i] = Math.max(minTop, maxTop);
    limit = drawnTop(i, tops[i]) - SHELF_GROUP_GAP;
  }
  let contentBottom = 0;
  groups.forEach((element, i) => {
    const top = Math.round(tops[i]);
    element.style.top = `${top}px`;
    contentBottom = Math.max(contentBottom, drawnBottom(i, top));
  });
  list.style.height = `${Math.ceil(contentBottom + SHELF_GROUP_GAP)}px`;
}

// Current front-card centres of rendered groups without a stored y, in
// shelf content coordinates, so committing a change keeps the automatic
// layout as it was.
function renderedShelfPositions() {
  const positions = {};
  for (const scroll of [els.shelfLeftScroll, els.shelfRightScroll]) {
    if (!scroll || scroll.closest(".shelf")?.classList.contains("is-clipboard-view")) continue;
    for (const element of scroll.querySelectorAll(".shelf-groups > .shelf-group")) {
      const group = state.groups[element.dataset.groupId];
      if (!group || Number.isFinite(group.y)) continue;
      const { anchor } = shelfGroupMetrics(element);
      positions[group.id] = shelfContentY(scroll, element.getBoundingClientRect().top + anchor);
    }
  }
  return positions;
}

// Where a dropped card or group lands: the centre of its front card goes
// to the pointer, matching the drag ghost (centred on the pointer).
function shelfDropY(side, clientY) {
  const scroll = shelfScrollFor(side);
  if (!scroll || !Number.isFinite(clientY)) return null;
  return Math.max(0, shelfContentY(scroll, clientY));
}

// A window without a group minimizes onto the shelf on its side of the
// screen, level with its centre.
function minimizePlacement(windowId) {
  const element = windowEls.get(windowId);
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const side = centerX < window.innerWidth / 2 ? "left" : "right";
  return { side, y: shelfDropY(side, rect.top + rect.height / 2) };
}

function updateShelfFade(scroll) {
  if (!scroll) return;
  if (!scroll.closest(".shelf")?.classList.contains("is-clipboard-view") && !scroll.querySelector(".shelf-groups.is-free")) fitShelfGroupGap(scroll);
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

function computeTiledLayout() {
  const columns = State.getTiledColumns(state);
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
  if (!layout || layout.tiled.length === 0) return;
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
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      <button class="window-app-button" type="button" data-app-menu="${win.id}" aria-label="${escapeHtml(t("Application menu for {name}", { name: appName(win.appId) }))}">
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
      </div>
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
  return element;
}

function updateWindowElement(element, win, layout) {
  const material = State.getWindowMaterial(state, win.id);
  const maximized = state.maximizedWindowId === win.id;
  const focused = state.focusedWindowId === win.id && !state.showDesktop;
  const pinned = Boolean(win.pinned);
  const tiledPosition = layout?.positions.get(win.id) || null;
  const tiled = !pinned && Boolean(tiledPosition);
  element.dataset.material = material;
  element.dataset.focused = String(focused);
  element.dataset.pinned = String(pinned);
  element.classList.toggle("is-focused", focused);
  // Leaving maximize: start the spring from the full-screen rect so the
  // window glides back to its place instead of jumping there.
  const restoringFromMaximized = element.classList.contains("is-maximized") && !maximized;
  element.classList.toggle("is-maximized", maximized);
  element.classList.toggle("is-pinned", pinned);
  element.classList.toggle("is-tiled", tiled);
  element.classList.toggle("is-desktop-hidden", state.showDesktop);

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
    windowMotion.set(win.id, {
      x: 0,
      y: 0,
      width: window.innerWidth || 1440,
      height: window.innerHeight || 900,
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
    // A tiled column without its own width only stretches temporarily (e.g.
    // to fill the strip after a neighbour is minimized); record its natural
    // two-column width so equally sized windows get equally sized thumbnails.
    const naturalWidth =
      tiled && !(Number(win.tileWidth) > 0)
        ? Math.min(geometry.width, autoColumnWidth(2, layout.bounds, layout.gap))
        : geometry.width;
    ui.windowDisplaySizes.set(
      win.id,
      maximized
        ? { width: window.innerWidth, height: window.innerHeight }
        : { width: naturalWidth, height: geometry.height },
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
    element.style.zIndex = String(32 + Math.min(Number(win.z) || 0, 7));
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
  };
  return (renderers[win.content] || renderNotesContent)(win);
}

function renderFilesContent() {
  return `<div class="content content-files">
    <aside class="files-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Favorites"))}</div>
      <div class="sidebar-row is-active">${svgIcon("folder")}<span>${escapeHtml(t("Recents"))}</span></div>
      <div class="sidebar-row">${svgIcon("window")}<span>${escapeHtml(t("Projects"))}</span></div>
      <div class="sidebar-row">${svgIcon("clipboard")}<span>${escapeHtml(t("Shelves"))}</span></div>
      <div class="sidebar-row">${svgIcon("image")}<span>${escapeHtml(t("Reference"))}</span></div>
      <div class="sidebar-label">${escapeHtml(t("Tags"))}</div>
      <div class="sidebar-row"><i class="tag-dot" style="--tag:#ffd166"></i><span>${escapeHtml(t("Concept"))}</span></div>
      <div class="sidebar-row"><i class="tag-dot" style="--tag:#8fb8ff"></i><span>${escapeHtml(t("Glass"))}</span></div>
      <div class="sidebar-row"><i class="tag-dot" style="--tag:#ff9270"></i><span>${escapeHtml(t("Motion"))}</span></div>
    </aside>
    <div class="files-main">
      <div class="content-toolbar">
        <span class="toolbar-title">${escapeHtml(t("Projects"))}</span>
        <span class="toolbar-actions">${svgIcon("grid")}${svgIcon("search")}</span>
      </div>
      <div class="files-grid">
        <div class="file-tile is-folder"><span class="file-tile-icon">${svgIcon("folder")}</span><span class="file-tile-name">${escapeHtml(t("Desktop study"))}</span><span class="file-tile-meta">${escapeHtml(t("{count} items", { count: 12 }))}</span></div>
        <div class="file-tile is-folder"><span class="file-tile-icon">${svgIcon("folder")}</span><span class="file-tile-name">${escapeHtml(t("Shelf layouts"))}</span><span class="file-tile-meta">${escapeHtml(t("{count} items", { count: 8 }))}</span></div>
        <div class="file-tile is-folder"><span class="file-tile-icon">${svgIcon("folder")}</span><span class="file-tile-name">${escapeHtml(t("Motion tests"))}</span><span class="file-tile-meta">${escapeHtml(t("{count} items", { count: 5 }))}</span></div>
        <div class="file-tile"><span class="file-tile-icon file-paper">${svgIcon("note")}</span><span class="file-tile-name">brief.md</span><span class="file-tile-meta">4 KB</span></div>
        <div class="file-tile"><span class="file-tile-icon file-paper">${svgIcon("image")}</span><span class="file-tile-name">sketch.webp</span><span class="file-tile-meta">1280 × 800</span></div>
        <div class="file-tile"><span class="file-tile-icon file-paper">${svgIcon("code")}</span><span class="file-tile-name">layout.tsx</span><span class="file-tile-meta">18 KB</span></div>
      </div>
      <div class="content-status">${escapeHtml(t("6 items · 3 folders"))}</div>
    </div>
  </div>`;
}

function renderBrowserContent() {
  return `<div class="content content-browser">
    <div class="browser-toolbar">
      <span class="browser-dots"><i></i><i></i><i></i></span>
      <span class="browser-nav">${svgIcon("chevronRight", "flip-x")}${svgIcon("chevronRight")}</span>
      <span class="browser-address">${svgIcon("globe")}<span>future.desktop/shelf-notes</span></span>
      <span class="browser-tools">${svgIcon("plus")}${svgIcon("grid")}</span>
    </div>
    <div class="browser-page">
      <div class="browser-hero">
        <span class="eyebrow">${escapeHtml(t("FIELD NOTES · 04"))}</span>
        <h2>${escapeHtml(t("The desktop as a shelf"))}</h2>
        <p>${escapeHtml(t("Windows and clipboard fragments live together on a shelf you can tilt, scroll and rearrange. The status bar stays quiet until you need it."))}</p>
        <span class="mock-pill">${escapeHtml(t("Read the note"))}</span>
      </div>
      <div class="browser-cards">
        <article class="browser-card"><span class="browser-card-mark"></span><strong>${escapeHtml(t("Refraction"))}</strong><p>${escapeHtml(t("Focused glass bends the room behind it."))}</p></article>
        <article class="browser-card"><span class="browser-card-mark mark-warm"></span><strong>${escapeHtml(t("Rhythm"))}</strong><p>${escapeHtml(t("Every workspace switch feels like a page turn."))}</p></article>
        <article class="browser-card"><span class="browser-card-mark mark-cool"></span><strong>${escapeHtml(t("Stacks"))}</strong><p>${escapeHtml(t("Clipboards stay beside the window they belong to."))}</p></article>
      </div>
    </div>
  </div>`;
}

function renderCodeContent() {
  return `<div class="content content-code">
    <div class="code-tabs"><span class="code-tab is-active">desktop.js</span><span class="code-tab">shelf.css</span><span class="code-tab">workspaces.js</span></div>
    <div class="code-editor">
      <div class="code-gutter"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span></div>
      <pre class="code-lines"><span><b class="kw">const</b> shelf = <b class="fn">createShelf</b>({</span><span>  side: <b class="str">"left"</b>,</span><span>  tilt: <b class="num">26</b>,</span><span>  items: [<b class="str">"files"</b>, <b class="str">"brief"</b>],</span><span>});</span><span></span><span><b class="kw">function</b> <b class="fn">focus</b>(win) {</span><span>  win.material = <b class="str">"refracting"</b>;</span><span>  <b class="kw">return</b> shelf.<b class="fn">raise</b>(win);</span><span>}</span><span></span><span>workspace.<b class="fn">on</b>(<b class="str">"switch"</b>, flipPage);</span></pre>
    </div>
  </div>`;
}

function renderNotesContent() {
  return `<div class="content content-notes">
    <aside class="notes-list">
      <div class="sidebar-label">${escapeHtml(t("Notes"))}</div>
      <div class="note-item is-active"><strong>${escapeHtml(t("Concept sketch"))}</strong><span>${escapeHtml(t("Today · 9:40"))}</span></div>
      <div class="note-item"><strong>${escapeHtml(t("Shelf gestures"))}</strong><span>${escapeHtml(t("Yesterday"))}</span></div>
      <div class="note-item"><strong>${escapeHtml(t("Status bar ideas"))}</strong><span>${escapeHtml(t("Dec 18"))}</span></div>
      <div class="note-item"><strong>${escapeHtml(t("Glass checklist"))}</strong><span>${escapeHtml(t("Dec 16"))}</span></div>
    </aside>
    <div class="notes-editor">
      <span class="eyebrow">${escapeHtml(t("NOTE · DEC 21"))}</span>
      <h2>${escapeHtml(t("Concept sketch"))}</h2>
      <p>${escapeHtml(t("Make the desktop feel like a room with a shelf, not a flat grid of icons."))}</p>
      <ul>
        <li>${escapeHtml(t("Left and right shelves tilt toward the center, so cards feel like they recede into space."))}</li>
        <li>${escapeHtml(t("Clipboards can live inside the same group as a window and stay visible while the window is open."))}</li>
        <li>${escapeHtml(t("Focused windows refract the room; unfocused windows become solid and quiet."))}</li>
      </ul>
      <div class="note-callout"><span class="note-callout-dot"></span>${escapeHtml(t("Keep the status bar transparent until a maximized window merges with it."))}</div>
    </div>
  </div>`;
}

function renderMusicContent() {
  const track = PLAYER_TRACKS[ui.player.index];
  return `<div class="content content-music">
    <div class="music-art">
      <div class="music-art-ring"></div>
      <div class="music-disc"><i></i></div>
    </div>
    <div class="music-info">
      <span class="eyebrow">${escapeHtml(t("NOW PLAYING · AMBIENT FOCUS"))}</span>
      <h2 data-player-title>${escapeHtml(t(track.title))}</h2>
      <p data-player-subtitle>${escapeHtml(t(track.subtitle))}</p>
      ${renderPlayerSeek()}
      ${renderPlayerControls("music-player-controls")}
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

// fastfetch's large NixOS logo (`fastfetch -l nixos`), as runs of
// [colour, text]: 1 = blue, 2 = cyan.
const FASTFETCH_LOGO = [
  [[1,"          ▗▄▄▄       "],[2,"▗▄▄▄▄    ▄▄▄▖"]],
  [[2,"          "],[1,"▜███▙       "],[2,"▜███▙  ▟███▛"]],
  [[2,"           "],[1,"▜███▙       "],[2,"▜███▙▟███▛"]],
  [[2,"            "],[1,"▜███▙       "],[2,"▜██████▛"]],
  [[2,"     "],[1,"▟█████████████████▙ "],[2,"▜████▛     "],[1,"▟▙"]],
  [[1,"    ▟███████████████████▙ "],[2,"▜███▙    "],[1,"▟██▙"]],
  [[1,"           "],[2,"▄▄▄▄▖           ▜███▙  "],[1,"▟███▛"]],
  [[1,"          "],[2,"▟███▛             ▜██▛ "],[1,"▟███▛"]],
  [[1,"         "],[2,"▟███▛               ▜▛ "],[1,"▟███▛"]],
  [[2,"▟███████████▛                  "],[1,"▟██████████▙"]],
  [[2,"▜██████████▛                  "],[1,"▟███████████▛"]],
  [[1,"      "],[2,"▟███▛ "],[1,"▟▙               ▟███▛"]],
  [[1,"     "],[2,"▟███▛ "],[1,"▟██▙             ▟███▛"]],
  [[1,"    "],[2,"▟███▛  "],[1,"▜███▙           ▝▀▀▀▀"]],
  [[1,"    "],[2,"▜██▛    "],[1,"▜███▙ "],[2,"▜██████████████████▛"]],
  [[2,"     ▜▛     "],[1,"▟████▙ "],[2,"▜████████████████▛"]],
  [[2,"           "],[1,"▟██████▙         "],[2,"▜███▙"]],
  [[2,"          "],[1,"▟███▛▜███▙         "],[2,"▜███▙"]],
  [[2,"         "],[1,"▟███▛  ▜███▙         "],[2,"▜███▙"]],
  [[2,"         "],[1,"▝▀▀▀    ▀▀▀▀▘         "],[2,"▀▀▀▘"]],
];

function renderFastfetchOutput() {
  const logo = FASTFETCH_LOGO.map((runs) =>
    runs.map(([color, text]) => `<span class="ff-c${color}">${escapeHtml(text)}</span>`).join(""),
  ).join("\n");
  const swatches = ["#ff5f6d", "#ffd166", "#6ee7b7", "#58a6ff", "#c4b5fd", "#ff78a8"]
    .map((color) => `<i style="background:${color}"></i>`)
    .join("");
  return `<div class="fastfetch-output">
    <pre class="fastfetch-logo">${logo}</pre>
    <div class="fastfetch-info">
      <div><b>user</b>@<b>new-desktop</b></div>
      <div class="ff-dim">----------------------------</div>
      <div><b>${escapeHtml(t("OS"))}</b>: NixOS / ${escapeHtml(t("Future Desktop Mockup"))}</div>
      <div><b>${escapeHtml(t("Shell"))}</b>: zsh 5.9 (mock)</div>
      <div><b>${escapeHtml(t("WM"))}</b>: ${escapeHtml(t("niri-style tiling"))}</div>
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

function renderMailContent() {
  const messages = [
    ["Ada Lovelace", "Shelf glass study", "The refraction looks right when the window is focused…", "09:32"],
    ["Studio North", "Moodboard review", "Can we try the warm paper cards on the shelf?", "Yesterday"],
    ["Jon Bell", "Launcher notes", "The dock should rise out of the pill on hover.", "Dec 19"],
    ["Pulse", "Weekly mix", "Your ambient focus queue is ready.", "Dec 18"],
  ];
  return `<div class="content content-mail">
    <aside class="mail-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Mailboxes"))}</div>
      <div class="sidebar-row is-active">${svgIcon("mail")}<span>${escapeHtml(t("Inbox"))}</span><b>4</b></div>
      <div class="sidebar-row">${svgIcon("note")}<span>${escapeHtml(t("Drafts"))}</span></div>
      <div class="sidebar-row">${svgIcon("check")}<span>${escapeHtml(t("Sent"))}</span></div>
      <div class="sidebar-row">${svgIcon("archive")}<span>${escapeHtml(t("Archive"))}</span></div>
    </aside>
    <div class="mail-list">
      <div class="mail-list-head"><strong>${escapeHtml(t("Inbox"))}</strong><span>${escapeHtml(t("4 messages"))}</span></div>
      ${messages
        .map(
          ([name, subject, preview, time], index) => `<div class="mail-row ${index === 0 ? "is-active" : ""}">
            <span class="mail-avatar" style="--avatar:${["#ffd166", "#8fb8ff", "#ff9270", "#6ee7b7"][index]}"></span>
            <span class="mail-text"><strong>${escapeHtml(t(name))} · ${escapeHtml(t(subject))}</strong><span>${escapeHtml(t(preview))}</span></span>
            <time>${escapeHtml(t(time))}</time>
          </div>`,
        )
        .join("")}
    </div>
  </div>`;
}

function renderCalendarContent() {
  const days = getLanguage() === "ja"
    ? ["月", "火", "水", "木", "金", "土", "日"]
    : ["M", "T", "W", "T", "F", "S", "S"];
  const cells = [];
  for (let i = 0; i < 35; i += 1) {
    const day = i - 1;
    const show = day >= 1 && day <= 31;
    const events =
      day === 21 ? `<span class="cal-event warm">${escapeHtml(t("Shelf review"))}</span>` : day === 23 ? `<span class="cal-event cool">${escapeHtml(t("Focus block"))}</span>` : day === 26 ? `<span class="cal-event green">${escapeHtml(t("Mockup handoff"))}</span>` : "";
    cells.push(`<span class="cal-cell ${day === 21 ? "is-today" : ""} ${show ? "" : "is-muted"}"><b>${show ? day : ""}</b>${events}</span>`);
  }
  return `<div class="content content-calendar">
    <div class="calendar-head"><div><span class="eyebrow">${escapeHtml(t("December 2026"))}</span><h2>${escapeHtml(t("Month"))}</h2></div><div class="calendar-nav"><button type="button" aria-label="${escapeHtml(t("Previous month"))}">${svgIcon("chevronRight", "flip-x")}</button><button type="button" aria-label="${escapeHtml(t("Next month"))}">${svgIcon("chevronRight")}</button></div></div>
    <div class="calendar-weekdays">${days.map((day) => `<span>${day}</span>`).join("")}</div>
    <div class="calendar-grid">${cells.join("")}</div>
  </div>`;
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
    items: [
      ["Launcher", "Click the pill at the bottom of the screen or press Mod+Space. Type to search apps, windows, clipboards and workspaces; use ↑/↓ to move the selection and Enter to open. Opening an app always starts a new window."],
      ["Lists", "In the launcher, the Window, Clipboard, Workspace and Group lists can be searched. View the Window and Clipboard lists all together, per workspace or per group."],
      ["Dock", "Hover the pill to show the dock with your favorite apps. Right-click an app in the dock, in the launcher or a window to add it to or remove it from the dock; with no favorites the dock stays hidden."],
      ["Status bar", "Workspaces are on the left, the clock and Dynamic Island in the center, and the task tray and Control Center on the right."],
      ["Themes", "Choose Light, Dark or System dark in the Control Center or in Settings › Appearance."],
      ["Language", "Switch between English and Japanese in the Control Center or Settings."],
      ["Accent color", "Settings › Appearance takes the accent color from the wallpaper, or lets you pick a template or any color."],
    ],
  },
  {
    id: "windows",
    icon: "window",
    title: "Windows and tiling",
    items: [
      ["Tiled columns", "Windows line up in a horizontal strip of columns. Scroll over the desktop or a title bar to move along the strip."],
      ["Focus follows the pointer", "Moving the pointer over a window focuses it; no click is needed."],
      ["Move and stack", "Drag a title bar between columns to move a window, or onto the middle of a column to stack it there."],
      ["Resize", "Drag any border. Columns can grow up to the full screen width, and a lone window can extend over the launcher pill."],
      ["Maximize", "The window merges with the status bar. Its window controls appear when the pointer is over the status bar."],
      ["Picture in picture", "Pin a window as PiP from its app menu to float it above the strip."],
      ["App menus", "Choose in Settings where app menus appear: a dropdown, LIM labels in the title bar, or the status bar, shown always or on hover. With the menu off, apps show a menu bar under the title bar."],
      ["Tiling adjustments", "The Tiling button in the task tray sets the width of all columns and the window gap, resets all sizes, and switches the workspace to a stacking layout where windows overlap and move freely."],
    ],
  },
  {
    id: "shelves",
    icon: "clipboard",
    title: "Shelves and clipboards",
    items: [
      ["Shelves", "Minimized windows and clipboards rest on the left and right shelves in tilted groups. Hover a group to bring it forward; hover a thumbnail to face it."],
      ["Groups", "Drag cards between groups or shelves. Long-press a group to select all of its thumbnails, then drag them to move the whole group."],
      ["Shelf workspaces", "Hover near a shelf to switch which workspace it shows."],
      ["Clipboard lists", "Click a clipboard card to list its group's clipboards. Drag an entry out, or rest it on the back arrow to return to the groups and drop it into another group."],
      ["Hidden shelves", "When a window covers a shelf, the shelf hides; move the pointer to the screen edge to reveal it."],
    ],
  },
  {
    id: "workspaces",
    icon: "grid",
    title: "Workspaces",
    items: [
      ["Switching", "Click a workspace number in the status bar or press Mod+1–9."],
      ["Overview", "Press Mod+Tab, or drag a window or card to the top of the screen, to see all workspaces."],
      ["Dynamic workspaces", "Drop something on a new workspace to create one; empty ones clean themselves up."],
    ],
  },
  {
    id: "keys",
    icon: "list",
    title: "Keyboard shortcuts",
    items: [
      ["Focus", "Mod+←/→ columns, Mod+↑/↓ windows in a column, Mod+Home/End first/last column."],
      ["Move", "Mod+Ctrl+←/→ move the column, Mod+Ctrl+↑/↓ move within the column."],
      ["Columns", "Mod+[ / ] consume or expel, Mod+, consume, Mod+P expel."],
      ["Size", "Mod+− / Mod+= change the column width, Mod+F maximize."],
      ["All shortcuts", "Press Mod+? to show every shortcut."],
    ],
  },
];

function renderHelpContent() {
  return `<div class="content content-help">
    <aside class="settings-sidebar help-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Help"))}</div>
      ${HELP_TOPICS.map(
        (topic, index) =>
          `<a class="sidebar-row ${index === 0 ? "is-active" : ""}" href="#help-${topic.id}" data-help-topic="${topic.id}">${svgIcon(topic.icon)}<span>${escapeHtml(t(topic.title))}</span></a>`,
      ).join("")}
    </aside>
    <div class="settings-pane help-pane">
      ${HELP_TOPICS.map(
        (topic) => `<section class="help-section" id="help-${topic.id}">
        <h2>${escapeHtml(t(topic.title))}</h2>
        ${topic.items
          .map(
            ([title, body]) =>
              `<div class="help-item"><strong>${escapeHtml(t(title))}</strong><p>${escapeHtml(t(body))}</p></div>`,
          )
          .join("")}
      </section>`,
      ).join("")}
    </div>
  </div>`;
}

function menuModeLabel(mode) {
  if (mode === "lim") return "LIM";
  if (mode === "dropdown") return t("Dropdown");
  if (mode === "statusbar") return t("Status bar");
  return t("Off");
}

function renderSettingsContent() {
  return `<div class="content content-settings">
    <aside class="settings-sidebar">
      <div class="sidebar-label">${escapeHtml(t("Settings"))}</div>
      <div class="sidebar-row is-active">${svgIcon("sliders")}<span>${escapeHtml(t("Appearance"))}</span></div>
      <div class="sidebar-row">${svgIcon("window")}<span>${escapeHtml(t("Windows"))}</span></div>
      <div class="sidebar-row">${svgIcon("desktop")}<span>${escapeHtml(t("Desktop"))}</span></div>
      <div class="sidebar-row">${svgIcon("bell")}<span>${escapeHtml(t("Notifications"))}</span></div>
    </aside>
    <div class="settings-pane">
      <span class="eyebrow">${escapeHtml(t("APPEARANCE"))}</span>
      <h2>${escapeHtml(t("Materials"))}</h2>
      <div class="setting-row"><span><strong>${escapeHtml(t("Theme"))}</strong><small>${escapeHtml(t("Light, dark, or a dark system UI with light app windows."))}</small></span><span class="menu-mode-segment theme-segment" role="group" aria-label="${escapeHtml(t("Theme"))}">${THEME_MODES
        .map(
          (mode) =>
            `<button class="menu-mode-option ${ui.theme === mode ? "is-active" : ""}" type="button" data-theme-mode="${mode}" aria-pressed="${ui.theme === mode}">${escapeHtml(themeLabel(mode))}</button>`,
        )
        .join("")}</span></div>
      <div class="setting-row setting-row-wide"><span><strong>${escapeHtml(t("Accent color"))}</strong><small>${escapeHtml(t("Take it from the wallpaper, pick a template or choose your own."))}</small></span>${accentSettingMarkup()}</div>
      <div class="setting-row"><span><strong>${escapeHtml(t("Refracting glass"))}</strong><small>${escapeHtml(t("Focused windows bend the desktop behind them."))}</small></span><span class="mock-toggle is-on"></span></div>
      <div class="setting-row"><span><strong>${escapeHtml(t("Opaque unfocused"))}</strong><small>${escapeHtml(t("Quiet windows turn solid when they lose focus."))}</small></span><span class="mock-toggle is-on"></span></div>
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
      <div class="setting-row"><span><strong>${escapeHtml(t("Shelf tilt"))}</strong><small>${escapeHtml(t("Left and right shelves lean toward the center."))}</small></span><span class="mock-slider"><i style="--value:64%"></i></span></div>
      <div class="setting-row"><span><strong>${escapeHtml(t("Window gap"))}</strong><small>${escapeHtml(t("Space between tiled windows. Columns expand to fill the free area."))}</small></span><label class="setting-slider"><input type="range" min="0" max="24" step="1" value="${ui.tilingGap}" data-tiling-gap aria-label="${escapeHtml(t("Window gap"))}" /><output>${ui.tilingGap}px</output></label></div>
      <div class="setting-row"><span><strong>${escapeHtml(t("Language"))}</strong><small>${escapeHtml(t("Switch interface language between English and Japanese."))}</small></span>${languageSwitcherMarkup()}</div>
      <div class="setting-row"><span><strong>${escapeHtml(t("Reduced motion"))}</strong><small>${escapeHtml(t("Respect the system preference for calmer transitions."))}</small></span><span class="mock-toggle"></span></div>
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
    els.launcherAi.hidden = false;
    if (ui.aiResponse) {
      els.launcherAi.innerHTML = `<div class="ai-answer">
        <div class="ai-answer-head">${svgIcon("sparkle")} <span>${escapeHtml(t("Mock AI"))}</span><small>${escapeHtml(t("deterministic"))}</small></div>
        <p>${escapeHtml(t(ui.aiResponse))}</p>
      </div>`;
    } else if (query) {
      els.launcherAi.innerHTML = `<div class="ai-hint">${svgIcon("sparkle")} <span>${escapeHtml(t("Choose “Ask mock AI” to get a canned response for “{query}”.", { query: ui.launcherQuery.trim() }))}</span></div>`;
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
  if (els.launcherTools) els.launcherTools.innerHTML = groupingBar;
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
      ai: t("AI"),
    }[type] || t("Item")
  );
}

function workspacePreviewEntries(workspaceId, openWindows = []) {
  const entries = [];
  const seenWindows = new Set();
  for (const win of openWindows) {
    seenWindows.add(win.id);
    entries.push({ kind: "window", win });
  }
  for (const side of ["left", "right"]) {
    for (const group of State.getShelfGroups(state, workspaceId, side)) {
      for (const item of group.items) {
        if (item.type === "window") {
          if (seenWindows.has(item.id)) continue;
          const win = state.windows[item.id];
          if (!win) continue;
          seenWindows.add(item.id);
          entries.push({ kind: "window", win });
        } else if (item.type === "clipboard") {
          const clip = state.clipboards[item.id];
          if (clip) entries.push({ kind: "clipboard", clip });
        }
      }
    }
  }
  return entries;
}

function renderNiriOverview() {
  const browsing = !ui.drag && ui.workspaceOverviewOpen;
  const dragKind = ui.drag?.kind || "window";
  const eyebrow = browsing
    ? t("WORKSPACE OVERVIEW")
    : dragKind === "window"
      ? t("MOVE WINDOW")
      : dragKind === "group"
        ? t("MOVE GROUP")
        : t("MOVE ITEM");
  const hint = browsing
    ? t("Select a workspace to switch · Esc closes")
    : t("Drag upward to switch workspace · drop on a workspace · Esc cancels");
  const workspaces = state.workspaces
    .map((workspace, index) => {
      const wins = Object.values(state.windows)
        .filter((win) => win.open && win.workspaceId === workspace.id)
        .sort(
          (a, b) =>
            (Number(a.tileOrder) || 0) - (Number(b.tileOrder) || 0) ||
            a.id.localeCompare(b.id),
        );
      const leftGroups = State.getShelfGroups(state, workspace.id, "left");
      const rightGroups = State.getShelfGroups(state, workspace.id, "right");
      const groups = leftGroups.length + rightGroups.length;
      const entries = workspacePreviewEntries(workspace.id, wins);
      const previews = entries.length
        ? entries
            .slice(0, 5)
            .map((entry) => {
              if (entry.kind === "window") {
                const app = APPS[entry.win.appId];
                return `<div class="niri-thumb niri-thumb-window" style="--niri-color:${app?.color || "#8fb8ff"}">
                  <span class="niri-thumb-badge">${appIcon(entry.win.appId, "niri-thumb-app")}</span>
                  <div class="niri-thumb-preview">${renderScaledWindowPreview(entry.win, 120, 44)}</div>
                  <span class="niri-thumb-label">${escapeHtml(windowTitle(entry.win.title))}</span>
                </div>`;
              }
              const clip = entry.clip;
              const text = clipText(clip);
              return `<div class="niri-thumb niri-thumb-clip" style="--clip-color:${clip.color}">
                <span class="niri-thumb-badge niri-thumb-badge-clip">${svgIcon(clipboardKindIcon(clip.kind))}</span>
                <div class="niri-thumb-clip-body"><strong>${escapeHtml(text.title)}</strong><small>${escapeHtml(text.preview)}</small></div>
              </div>`;
            })
            .join("") +
          (entries.length > 5 ? `<span class="niri-more">+${entries.length - 5}</span>` : "")
        : `<span class="niri-empty">${escapeHtml(t("Empty workspace"))}</span>`;
      const active = workspace.id === state.activeWorkspaceId;
      return `<div class="niri-workspace ${active ? "is-active" : ""}" data-drop-workspace="${workspace.id}" role="button" tabindex="0" aria-label="${escapeHtml(t(browsing ? "Switch to {name}" : "Move to {name}", { name: workspaceName(workspace.name) }))}">
        <div class="niri-workspace-head">
          <span class="workspace-index">${index + 1}</span>
          <span class="niri-workspace-name">${escapeHtml(workspaceName(workspace.name))}</span>
          ${workspace.dynamic ? `<span class="workspace-badge">${escapeHtml(t("dynamic"))}</span>` : ""}
          <span class="niri-workspace-meta">${escapeHtml(t("{open} open · {groups}{current}", { open: wins.length, groups: t("{count} groups", { count: groups }), current: active ? ` · ${t("Current")}` : "" }))}</span>
        </div>
        <div class="niri-workspace-canvas">${previews}</div>
      </div>`;
    })
    .join("");
  return `<div class="niri-overview-backdrop" aria-hidden="true"></div>
    <div class="niri-overview ${browsing ? "is-browsing" : ""}" role="dialog" aria-modal="true" aria-label="${escapeHtml(t(browsing ? "Workspace overview" : "Move to workspace"))}">
      <header class="niri-overview-head">
        <span class="eyebrow">${escapeHtml(eyebrow)}</span>
        <strong>${escapeHtml(t("Workspaces"))}</strong>
        <span class="niri-overview-hint">${escapeHtml(hint)}</span>
        ${browsing ? `<button class="panel-close niri-overview-close" type="button" data-close-workspace aria-label="${escapeHtml(t("Close workspace overview"))}">${svgIcon("x")}</button>` : ""}
      </header>
      <div class="niri-strip">
        ${workspaces}
        <div class="niri-workspace niri-new" data-drop-workspace="new" role="button" tabindex="0" aria-label="${escapeHtml(t(browsing ? "Create and open a new workspace" : "Move to a new workspace"))}">
          <div class="niri-workspace-head">
            <span class="workspace-index">${svgIcon("plus")}</span>
            <span class="niri-workspace-name">${escapeHtml(t("New workspace"))}</span>
            <span class="niri-workspace-meta">${escapeHtml(t(browsing ? "Dynamic · created and opened" : "Dynamic · created on drop"))}</span>
          </div>
          <div class="niri-workspace-canvas"><span class="niri-empty">${escapeHtml(t("New workspace below the current stack"))}</span></div>
        </div>
      </div>
    </div>`;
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
  renderShortcutOverlay();
  return true;
}

function toggleShortcutOverlay() {
  if (ui.shortcutOverlayOpen) closeShortcutOverlay();
  else openShortcutOverlay();
}

function renderWorkspaceOverlay() {
  if (ui.dragOverview || ui.workspaceOverviewOpen) {
    els.workspaceOverlay.hidden = false;
    els.workspaceOverlay.classList.add("is-niri-overview");
    els.workspaceOverlay.innerHTML = renderNiriOverview();
    window.requestAnimationFrame(() => {
      const active = els.workspaceOverlay.querySelector(".niri-workspace.is-active");
      active?.scrollIntoView({ block: "nearest" });
    });
    return;
  }
  els.workspaceOverlay.classList.remove("is-niri-overview");
  els.workspaceOverlay.hidden = true;
  els.workspaceOverlay.innerHTML = "";
}

function renderDropTargetHighlight() {
  $$(".is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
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
function shelfGroupVisualRect(groupElement) {
  const parts = groupElement.querySelectorAll(".shelf-card, .group-footer");
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const part of parts) {
    const rect = part.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  }
  if (!Number.isFinite(top)) return groupElement.getBoundingClientRect();
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

const SHELF_SWITCH_GAP = 8;

function showShelfWorkspaceSwitch(shelf, x, y) {
  if (!els.shelfWorkspaceSwitch || state.workspaces.length < 2 || ui.drag) return;
  if (!shelf) return;
  const card = shelfThumbnailNear(shelf, x, y);
  if (!card) {
    if (ui.shelfWorkspaceSwitchVisible) scheduleShelfWorkspaceSwitchHide();
    return;
  }
  window.clearTimeout(ui.shelfWorkspaceSwitchTimer);
  const side = shelf.dataset.side;
  renderShelfWorkspaceSwitchContent(side);
  els.shelfWorkspaceSwitch.dataset.side = side;
  els.shelfWorkspaceSwitch.hidden = false;
  ui.shelfWorkspaceSwitchVisible = true;
  const shelfRect = shelf.getBoundingClientRect();
  // The switcher spans the full shelf width.
  els.shelfWorkspaceSwitch.style.width = `${Math.round(shelfRect.width)}px`;
  const switchWidth = els.shelfWorkspaceSwitch.offsetWidth;
  const switchHeight = els.shelfWorkspaceSwitch.offsetHeight;
  const groupElement = card.closest(".shelf-group");
  const groupRect = groupElement ? shelfGroupVisualRect(groupElement) : card.getBoundingClientRect();
  // Distance between the switcher and the thumbnails (about 1.3× the former
  // visible spacing).
  const gap = SHELF_SWITCH_GAP;
  const visibleGroups = [...shelf.querySelectorAll(".shelf-group")]
    .map((element) => shelfGroupVisualRect(element))
    .filter((rect) => rect.bottom > shelfRect.top && rect.top < shelfRect.bottom);
  if (!visibleGroups.some((rect) => rect.top === groupRect.top && rect.bottom === groupRect.bottom)) {
    visibleGroups.push(groupRect);
  }
  const topLimit = (els.statusbar?.getBoundingClientRect().bottom || 42) + 4;
  const bottomLimit = (els.launcherPill?.getBoundingClientRect().top || window.innerHeight - 32) - 4;
  const isTopmost = !visibleGroups.some((rect) => rect.bottom <= groupRect.top + 1);
  const isBottommost = !visibleGroups.some((rect) => rect.top >= groupRect.bottom - 1);
  const preferAbove = y < groupRect.top + groupRect.height / 2;
  const aboveTop = groupRect.top - switchHeight - gap;
  const belowTop = groupRect.bottom + gap;
  let placement = null;
  let top = 0;
  const placeAboveHovered = () => {
    if (!isTopmost) return false;
    if (aboveTop < topLimit) return false;
    top = aboveTop;
    placement = "above";
    return true;
  };
  const placeBelowHovered = () => {
    if (!isBottommost) return false;
    if (belowTop + switchHeight > bottomLimit) return false;
    top = belowTop;
    placement = "below";
    return true;
  };
  if (preferAbove) {
    if (!placeAboveHovered()) placeBelowHovered();
  } else if (!placeBelowHovered()) {
    placeAboveHovered();
  }
  if (!placement) {
    // The hovered group sits between others; place outside the whole visible stack
    // rather than ever drawing the switcher in a gap between groups.
    const stackTop = Math.min(...visibleGroups.map((rect) => rect.top));
    const stackBottom = Math.max(...visibleGroups.map((rect) => rect.bottom));
    const stackAbove = stackTop - switchHeight - gap;
    const stackBelow = stackBottom + gap;
    if (preferAbove && stackAbove >= topLimit) {
      top = stackAbove;
      placement = "above";
    } else if (!preferAbove && stackBelow + switchHeight <= bottomLimit) {
      top = stackBelow;
      placement = "below";
    } else if (stackAbove >= topLimit) {
      top = stackAbove;
      placement = "above";
    } else {
      top = Math.max(topLimit, Math.min(bottomLimit - switchHeight, stackBelow));
      placement = "below";
    }
  }
  // Horizontally fixed per shelf (spanning it), whichever thumbnail is hovered.
  let left = shelfRect.left + (shelfRect.width - switchWidth) / 2;
  left = Math.max(0, Math.min(window.innerWidth - switchWidth, left));
  els.shelfWorkspaceSwitch.dataset.placement = placement;
  els.shelfWorkspaceSwitch.style.left = `${Math.round(left)}px`;
  els.shelfWorkspaceSwitch.style.top = `${Math.round(top)}px`;
}

function renderNotificationRows() {
  return `<div class="notification-list">
    <div class="notification-row"><span class="notification-icon" style="--n:#ffd166">${svgIcon("clipboard")}</span><span><strong>${escapeHtml(t("Clipboards grouped"))}</strong><small>${escapeHtml(t("Shelf layout updated in Workspace 1."))}</small></span><time>${escapeHtml(t("now"))}</time></div>
    <div class="notification-row"><span class="notification-icon notification-app-icon" style="--n:#ff78a8">${appIcon("music")}</span><span><strong>${escapeHtml(t("Pulse"))}</strong><small>${escapeHtml(t("Ambient focus is still playing."))}</small></span><time>4m</time></div>
    <div class="notification-row"><span class="notification-icon" style="--n:#8fb8ff">${svgIcon("grid")}</span><span><strong>${escapeHtml(t("Workspace 5 is ready"))}</strong><small>${escapeHtml(t("Drop a card there to start using it."))}</small></span><time>12m</time></div>
  </div>`;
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
  const track = PLAYER_TRACKS[ui.player.index];
  const position = Math.min(ui.player.position, track.duration);
  const progress = track.duration > 0 ? Math.min(100, Math.max(0, (position / track.duration) * 100)) : 0;
  return `<div class="player-seek ${extraClass} ${ui.player.playing ? "is-playing" : "is-paused"}">
    <span class="player-time" data-player-time-current>${formatPlayerTime(position)}</span>
    <span class="player-range-wrap" style="--seek-progress:${progress.toFixed(2)}%">
      <input class="player-range" type="range" min="0" max="${track.duration}" step="1" value="${Math.round(position)}" data-player-seek aria-label="${escapeHtml(t("Seek position"))}" />
      <span class="player-range-light" aria-hidden="true"></span>
    </span>
    <span class="player-time" data-player-time-total>${formatPlayerTime(track.duration)}</span>
  </div>`;
}

function handlePlayerAction(action) {
  const count = PLAYER_TRACKS.length;
  if (action === "toggle") {
    ui.player.playing = !ui.player.playing;
  } else if (action === "next") {
    ui.player.index = (ui.player.index + 1) % count;
    ui.player.position = 0;
    ui.player.playing = true;
  } else if (action === "previous") {
    if (ui.player.position > 4) {
      ui.player.position = 0;
    } else {
      ui.player.index = (ui.player.index - 1 + count) % count;
      ui.player.position = 0;
    }
    ui.player.playing = true;
  } else {
    return;
  }
  syncSystemUI();
}

function updatePlayerUI() {
  const track = PLAYER_TRACKS[ui.player.index];
  const position = Math.min(ui.player.position, track.duration);
  const playing = ui.player.playing;
  document.querySelectorAll("[data-player-title]").forEach((element) => {
    element.textContent = t(track.title);
  });
  document.querySelectorAll("[data-player-subtitle]").forEach((element) => {
    element.textContent = t(track.subtitle);
  });
  document.querySelectorAll("[data-track-thumb]").forEach((element) => {
    element.style.setProperty("--art-a", track.artA);
    element.style.setProperty("--art-b", track.artB);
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
    if (wrap) wrap.style.setProperty("--seek-progress", `${progress.toFixed(2)}%`);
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
  const track = PLAYER_TRACKS[ui.player.index];
  ui.player.position += 1;
  if (ui.player.position >= track.duration) {
    ui.player.index = (ui.player.index + 1) % PLAYER_TRACKS.length;
    ui.player.position = 0;
  }
  updatePlayerUI();
}

function renderMiniCalendar(now) {
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = now.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const weekdays = getLanguage() === "ja"
    ? ["日", "月", "火", "水", "木", "金", "土"]
    : ["S", "M", "T", "W", "T", "F", "S"];
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) {
    cells.push('<span class="island-cal-cell is-empty"></span>');
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(
      `<span class="island-cal-cell ${day === today ? "is-today" : ""}"><b>${day}</b></span>`,
    );
  }
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  for (let i = firstDay + daysInMonth; i < totalCells; i += 1) {
    cells.push('<span class="island-cal-cell is-empty"></span>');
  }
  return `<div class="island-calendar" aria-label="${escapeHtml(t("Calendar"))}">
    <div class="island-cal-head"><strong>${escapeHtml(monthLabel)}</strong><span>${escapeHtml(t("Today {day}", { day: today }))}</span></div>
    <div class="island-cal-weekdays">${weekdays.map((day) => `<span>${day}</span>`).join("")}</div>
    <div class="island-cal-grid">${cells.join("")}</div>
  </div>`;
}

function renderIslandDetailsContent() {
  const now = new Date();
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const hasDynamic = islandVisible();
  const track = PLAYER_TRACKS[ui.player.index];
  const timeText = now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const dateText = now.toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const dynamicRegion = hasDynamic
    ? `<section class="island-dynamic-region" aria-label="${escapeHtml(t("Media and timer"))}">
        <div class="island-region-head"><span class="island-region-dot" aria-hidden="true"></span><span>${escapeHtml(t("Media & timer"))}</span></div>
        <div class="island-now-playing">
          <button class="island-media-link" type="button" data-popover-action="open-media">
            <span class="island-media-art" data-track-thumb style="--art-a:${track.artA};--art-b:${track.artB}"></span>
            <span class="island-track"><strong data-player-title>${escapeHtml(t(track.title))}</strong><small data-player-subtitle>${escapeHtml(t(track.subtitle))}</small></span>
          </button>
          ${renderPlayerControls("compact")}
          ${renderPlayerSeek("compact")}
        </div>
        <div class="island-timer-panel ${ui.timer.running ? "is-running" : ""}">
          <button class="island-timer-link" type="button" data-popover-action="open-timer" aria-label="${escapeHtml(t("Open Timer app"))}">
            <span class="island-timer-icon">${appIcon("timer", "island-timer-app-icon")}</span>
            <span class="island-timer-info"><small>${escapeHtml(t("TIMER"))}</small><strong data-timer-display>${ui.timer.seconds}s</strong></span>
          </button>
          <button class="island-timer-toggle" type="button" data-timer-action="toggle">
            <span data-timer-toggle-icon>${svgIcon(ui.timer.running ? "pause" : "play")}</span>
            <span data-timer-toggle-label>${escapeHtml(ui.timer.running ? t("Stop") : t("Start"))}</span>
          </button>
        </div>
      </section>`
    : "";
  return `<div class="island-popover ${hasDynamic ? "has-dynamic-content" : "is-clock-only"}">
    <section class="island-clock-panel" aria-label="${escapeHtml(t("Calendar and clock"))}">
      <div class="island-clock-now">
        <span class="island-clock-time">${timeText}</span>
        <span class="island-clock-date">${escapeHtml(dateText)}</span>
      </div>
      ${renderMiniCalendar(now)}
    </section>
    ${dynamicRegion}
  </div>`;
}

function renderPopover() {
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
  els.popover.hidden = false;
  els.popover.className = `popover popover-${kind}`;

  if (kind === "control") {
    const control = ui.control;
    els.popover.innerHTML = `<div class="control-center-layout">
      <section class="control-notifications">
        <div class="popover-head"><strong>${escapeHtml(t("Notifications"))}</strong><span>${escapeHtml(t("3 new"))}</span></div>
        ${renderNotificationRows()}
      </section>
      <section class="control-main">
        <div class="popover-head"><strong>${escapeHtml(t("Control Center"))}</strong><span>${escapeHtml(t("Mock controls"))}</span></div>
        <div class="control-grid">
          ${ui.customization.center.map(centerButtonMarkup).join("")}
        </div>
        <label class="control-slider"><span>${svgIcon("sparkle")} ${escapeHtml(t("Brightness"))}</span><input type="range" min="20" max="100" value="${control.brightness}" data-control-range="brightness" /><output>${control.brightness}%</output></label>
        <label class="control-slider"><span>${svgIcon("music")} ${escapeHtml(t("Volume"))}</span><input type="range" min="0" max="100" value="${control.volume}" data-control-range="volume" /><output>${control.volume}%</output></label>
        <div class="language-row"><span>${svgIcon("globe")} ${escapeHtml(t("Language"))}</span>${languageSwitcherMarkup()}</div>
        <div class="language-row theme-row"><span>${svgIcon("monitor")} ${escapeHtml(t("Theme"))}</span>${themeSwitcherMarkup()}</div>
        ${renderCustomizePanel()}
        <div class="permission-list">
          <div class="permission-title">${svgIcon("eye")} ${escapeHtml(t("Simulated permissions"))}</div>
          ${PERMISSIONS_ITEMS.map((item) => `<div class="permission-row"><span>${escapeHtml(t(item.title))}</span><small>${escapeHtml(t(item.description))}</small></div>`).join("")}
        </div>
        <div class="popover-actions">
          <button type="button" class="customize-trigger ${ui.customizing ? "is-active" : ""}" data-popover-action="customize" aria-expanded="${ui.customizing}">${svgIcon("sliders")} ${escapeHtml(t("Customize"))}</button>
          <button type="button" class="danger-soft" data-popover-action="reset">${svgIcon("shuffle")} ${escapeHtml(t("Reset mockup"))}</button>
        </div>
      </section>
    </div>`;
  } else if (kind === "island") {
    els.popover.innerHTML = renderIslandDetailsContent();
  } else if (kind === "detail") {
    els.popover.innerHTML = renderControlDetailPopover(data.controlId);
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
  let top = rect.bottom + 8;
  if (top + height > window.innerHeight - 8) {
    top = Math.max(8, rect.top - height - 8);
  }
  els.popover.style.left = `${left}px`;
  els.popover.style.top = `${top}px`;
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
  ui.customizing = false;
  els.popover.hidden = true;
  els.popover.innerHTML = "";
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
  els.contextMenu.hidden = true;
  els.contextMenu.innerHTML = "";
}

function togglePopover(kind, anchor, data = {}) {
  if (ui.popover && ui.popover.kind === kind) {
    closePopover();
    return;
  }
  closeContextMenu();
  ui.popover = { kind, anchor, data };
  renderPopover();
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
  } else if (action.type === "reset") {
    resetMockup();
  } else if (action.type === "ai") {
    openLauncherWithQuery(action.prompt || "");
    ui.aiResponse = State.getAiReply(action.prompt || "");
    renderLauncherPalette();
  }
}

function openLauncherWithQuery(query) {
  ui.launcherOpen = true;
  ui.launcherPanel = null;
  ui.launcherQuery = query;
  ui.launcherActiveIndex = 0;
  ui.aiResponse = null;
  els.launcherInput.value = query;
  render();
  window.requestAnimationFrame(() => els.launcherInput.focus());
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

function openWorkspaceOverview() {
  closeLauncher();
  closePopover();
  closeContextMenu();
  hideWorkspacePeek();
  ui.workspaceOverviewOpen = true;
  els.app.classList.add("is-workspace-overview");
  renderWorkspaceOverlay();
}

function closeWorkspaceOverview() {
  if (!ui.workspaceOverviewOpen) return false;
  ui.workspaceOverviewOpen = false;
  els.app.classList.remove("is-workspace-overview");
  return true;
}

function createAndSwitchWorkspace() {
  let next = State.createDynamicWorkspace(state);
  const workspace = next.workspaces[next.workspaces.length - 1];
  next = State.setActiveWorkspace(next, workspace.id);
  closeWorkspaceOverview();
  renderWorkspaceOverlay();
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
  closeWorkspaceOverview();
  ui.dragOverview = false;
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
  ui.customizing = false;
  ui.tilingGap = 8;
  ui.accent = normalizeAccent(null);
  applyTheme(DEFAULT_THEME);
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
      dropY: shelfDropY(shelfElement.dataset.side, event.clientY),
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
      y: shelfDropY(target.side, event.clientY),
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
  ui.dragOverview = true;
  hideShelfWorkspaceSwitch();
  els.app.classList.add("is-drag-overview");
  renderWorkspaceOverlay();
}

function syncDragOverview(event) {
  const drag = ui.drag;
  if (!drag || drag.kind === "desktop" || drag.kind === "external") return;
  if (ui.dragOverview) return;
  if (dragOverviewTriggered(drag, event.clientY)) {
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
  if (ui.dragOverview) {
    ui.dragOverview = false;
    els.app.classList.remove("is-drag-overview");
  }
  ui.suppressClickUntil = Date.now() + 260;
  renderWorkspaceOverlay();
}

function dragOverviewTriggered(drag, y) {
  return Boolean(
    drag &&
      Number.isFinite(drag.startY) &&
      y <= 78 &&
      y < drag.startY - 8,
  );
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
      for (const entry of dragItems) {
        const sourceCard = document.querySelector(
          `.shelf-card[data-group-id="${CSS.escape(entry.groupId)}"][data-item-id="${CSS.escape(entry.id)}"]`,
        );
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
      positionGhost(startEvent);
      els.app.classList.add("is-dragging");
      anchorGhostToGrab(ghost, card, startEvent);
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
  renderShelves();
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
  positionGhost(startEvent);
  const frontSource = frontShelfCard(sourceElement);
  els.app.classList.add("is-dragging");
  anchorGhostToGrab(ghost, frontSource, startEvent);
  sourceElement.classList.add("is-drag-source");
  return true;
}

function distanceToRect(x, y, rect) {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

function shelfProximityProgress(x, y) {
  const shelves = document.querySelectorAll(".shelf-left, .shelf-right");
  let minimum = Number.POSITIVE_INFINITY;
  for (const shelf of shelves) {
    minimum = Math.min(minimum, distanceToRect(x, y, shelf.getBoundingClientRect()));
  }
  if (!Number.isFinite(minimum)) return 0;
  const influence = 220;
  return Math.max(0, Math.min(1, 1 - minimum / influence));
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
function computeTileDropTarget(layout, dragId, pointerX, pointerY) {
  const { columns, indexMap } = tileDragColumns(layout, dragId);
  let columnIndex = 0;
  for (const [originalIndex, rect] of layout.columnRects.entries()) {
    const mapped = indexMap.get(originalIndex);
    if (mapped === undefined) continue;
    const left = rect.x + ui.tilingScroll;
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
        startY,
        tileTarget: null,
        tilePreviewActive: false,
      };
      windowMotion.stop(windowId);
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
      element.style.left = `${currentX}px`;
      element.style.top = `${currentY}px`;
      const progress = shelfProximityProgress(
        moveEvent.clientX,
        moveEvent.clientY,
      );
      if (progress > 0.01) {
        const scaleX = 1 - progress * (1 - targetScaleX);
        const scaleY = 1 - progress * (1 - targetScaleY);
        element.style.transformOrigin = `${originOffsetX}px ${originOffsetY}px`;
        element.style.transform = `scale(${scaleX}, ${scaleY})`;
      } else {
        element.style.transform = "";
        element.style.transformOrigin = "";
      }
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
      clearTileDragPreview(tileLayout, windowId);
      element.classList.remove("is-dragging-window");
      element.style.transform = "";
      element.style.transformOrigin = "";
      finishDrag();
      element.style.left = `${originX}px`;
      element.style.top = `${originY}px`;
      if (wasTiled) {
        const pos = ui.tilingLayout?.positions.get(windowId);
        if (pos) {
          element.style.left = `${pos.x + ui.tilingScroll}px`;
          element.style.top = `${pos.y}px`;
          element.style.width = `${pos.width}px`;
          element.style.height = `${pos.height}px`;
        }
      }
      const saved = ui.windowLayouts.get(windowId);
      if (saved) ui.windowLayouts.set(windowId, { ...saved, x: originX, y: originY });
      updateLauncherVisibility();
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

  if (ui.dragOverview) {
    if (y <= 78) {
      const activeIndex = state.workspaces.findIndex(
        (workspace) => workspace.id === state.activeWorkspaceId,
      );
      const above = state.workspaces[activeIndex - 1];
      if (above) {
        const aboveElement = document.querySelector(
          `.niri-workspace[data-drop-workspace="${CSS.escape(above.id)}"]`,
        );
        if (aboveElement) {
          return {
            type: "workspace",
            workspaceId: above.id,
            element: aboveElement,
          };
        }
      }
    }
    if (workspaceTarget) {
      return {
        type: "workspace",
        workspaceId: workspaceTarget.dataset.dropWorkspace,
        element: workspaceTarget,
      };
    }
    return null;
  }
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
      dropY: shelfDropY(shelfElement.dataset.side, y + (drag?.cardCenterDy || 0)),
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
        next = State.moveItemToNewGroup(next, item, state.activeWorkspaceId, target.side, null, target.dropY);
        createdId = Object.keys(next.groups).find((id) => !before.has(id)) || null;
      } else {
        next = State.moveItemToGroup(next, item, createdId);
      }
    }
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      const created = State.createDynamicWorkspace(next);
      const workspace = created.workspaces[created.workspaces.length - 1];
      next = created;
      for (const item of items) {
        next = State.moveItemToWorkspace(next, item, workspace.id);
      }
      next = State.setActiveWorkspace(next, workspace.id);
    } else {
      for (const item of items) {
        next = State.moveItemToWorkspace(next, item, target.workspaceId);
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
    commit(State.moveItemToNewGroup(state, item, state.activeWorkspaceId, target.side, null, target.dropY));
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      commit(State.moveItemToNewWorkspace(state, item));
    } else {
      let next = State.moveItemToWorkspace(state, item, target.workspaceId);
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
    commit(State.moveGroupTo(state, group.id, state.activeWorkspaceId, target.side, null, target.dropY));
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      let next = State.createDynamicWorkspace(state);
      const workspace = next.workspaces[next.workspaces.length - 1];
      next = State.moveGroupTo(next, group.id, workspace.id, group.side);
      next = State.setActiveWorkspace(next, workspace.id);
      commit(next);
    } else {
      let next = State.moveGroupTo(state, group.id, target.workspaceId, group.side);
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
    let next = State.moveItemToNewGroup(state, item, state.activeWorkspaceId, target.side, null, target.dropY);
    next = State.minimizeWindow(next, drag.windowId);
    commit(next);
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      const next = State.moveItemToNewWorkspace(state, item);
      commit(next);
    } else {
      if (drag.windowId === state.focusedWindowId) {
        // Move the open window to another workspace and switch there so it stays visible.
        let next = State.moveItemToWorkspace(state, item, target.workspaceId);
        next = State.setActiveWorkspace(next, target.workspaceId);
        next = State.focusWindow(next, drag.windowId);
        commit(next);
      } else {
        commit(State.moveItemToWorkspace(state, item, target.workspaceId));
      }
    }
  }
}

function handlePopoverAction(event) {
  const themeButton = event.target.closest("[data-theme-mode]");
  if (themeButton) {
    setThemeFromUser(themeButton.dataset.themeMode);
    return;
  }
  const languageButton = event.target.closest("[data-language]");
  if (languageButton) {
    applyLanguage(languageButton.dataset.language);
    return;
  }
  const customizeToggle = event.target.closest("[data-customize-scope]");
  if (customizeToggle) {
    ui.customization = State.toggleCustomizationControl(
      ui.customization,
      customizeToggle.dataset.customizeScope,
      customizeToggle.dataset.customizeControl,
    );
    persistCustomization();
    renderTaskTray();
    renderPopover();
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
    if (action === "minimize") minimizeWindowAnimated(winId);
    if (action === "maximize") commit(State.toggleMaximize(state, winId));
    if (action === "pin") toggleWindowPin(winId);
    if (action === "close") closeWindowAnimated(winId);
    return;
  }

  const action = target.dataset.popoverAction;
  if (action === "customize") {
    ui.customizing = !ui.customizing;
    renderPopover();
  } else if (action === "new-workspace") {
    closePopover();
    createAndSwitchWorkspace();
  } else if (action === "reset") {
    closePopover();
    resetMockup();
  } else if (action === "open-media") {
    closePopover();
    commit(State.launchApp(state, "music"));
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
        closeWorkspaceOverview();
        renderWorkspaceOverlay();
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

  els.statusbar.addEventListener("click", (event) => {
    const workspaceButton = event.target.closest(".workspace-slot");
    if (workspaceButton) {
      const id = workspaceButton.dataset.workspaceId;
      if (id && id !== state.activeWorkspaceId) switchWorkspace(id);
    }
  });

  els.workspaceStrip.addEventListener("pointerover", (event) => {
    const slot = event.target.closest(".workspace-slot");
    if (!slot) return;
    if (Date.now() < ui.peekSuppressUntil) return;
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

  els.taskTray.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tray-action]");
    if (!button) return;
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
    if (!menuButton || state.appMenuMode === "disabled") return;
    const windowId = state.maximizedWindowId || (state.appMenuMode === "statusbar" ? menuButton.dataset.statusAppMenu : null);
    if (!windowId) return;
    togglePopover("app-menu", menuButton, {
      windowId,
      limLabel: menuButton.dataset.limLabel || null,
    });
  });

  els.desktop.addEventListener("contextmenu", handleContextMenu);

  els.desktop.addEventListener("pointerdown", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (event.button !== 0) return;
    if (event.target.closest("[data-player-action], [data-player-seek]")) return;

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
      const layout = ui.tilingLayout;
      if (layout && layout.maxScroll - layout.minScroll > 1) {
        event.preventDefault();
        const raw =
          Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
        applyTilingScroll(-raw * 1.25);
      }
    },
    { passive: false },
  );

  // Focus follows the mouse (niri focus-follows-mouse): moving the pointer
  // onto a window focuses it without clicking. Only real pointer movement
  // counts, nothing is focused while a button is held, dragging or resizing,
  // or while a menu, popover, launcher or overview is open. A partly hidden
  // window focused this way is scrolled into view (see syncTiledLayout).
  els.windowLayer.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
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
    const isWindowControl = event.target.closest(".window-controls button, .lim-menu-button");
    if (!isWindowControl && event.target.closest(".titlebar")) {
      startWindowDrag(event, windowId);
    }
  });

  els.windowLayer.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    const languageButton = event.target.closest("[data-language]");
    if (languageButton) {
      applyLanguage(languageButton.dataset.language);
      return;
    }
    const helpLink = event.target.closest("[data-help-topic]");
    if (helpLink) {
      event.preventDefault();
      const pane = helpLink.closest(".content-help")?.querySelector(".help-pane");
      const section = pane?.querySelector(`#help-${helpLink.dataset.helpTopic}`);
      if (pane && section) pane.scrollTo({ top: section.offsetTop - pane.offsetTop - 8, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      helpLink.parentElement.querySelectorAll("[data-help-topic]").forEach((link) => link.classList.toggle("is-active", link === helpLink));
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
    const themeButton = event.target.closest("[data-theme-mode]");
    if (themeButton) {
      setThemeFromUser(themeButton.dataset.themeMode);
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
  els.shelfWorkspaceSwitch.addEventListener("pointerenter", () => {
    window.clearTimeout(ui.shelfWorkspaceSwitchTimer);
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

  els.launcherInput.addEventListener("input", () => {
    ui.launcherQuery = els.launcherInput.value;
    ui.launcherActiveIndex = 0;
    ui.aiResponse = null;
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

  els.workspaceOverlay.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const row = ui.workspaceOverviewOpen && !ui.dragOverview
      ? event.target.closest(".niri-workspace[data-drop-workspace]")
      : null;
    if (!row) return;
    event.preventDefault();
    const targetId = row.dataset.dropWorkspace;
    if (targetId === "new") {
      createAndSwitchWorkspace();
      return;
    }
    if (targetId) switchWorkspace(targetId);
  });

  els.workspaceOverlay.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (event.target.closest("[data-close-workspace]") || event.target.closest(".niri-overview-backdrop")) {
      if (closeWorkspaceOverview()) renderWorkspaceOverlay();
      return;
    }
    if (!ui.workspaceOverviewOpen || ui.dragOverview) return;
    const row = event.target.closest(".niri-workspace[data-drop-workspace]");
    if (!row) return;
    const targetId = row.dataset.dropWorkspace;
    if (targetId === "new") {
      createAndSwitchWorkspace();
      return;
    }
    if (targetId) switchWorkspace(targetId);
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

  els.popover.addEventListener("click", handlePopoverAction);
  els.popover.addEventListener("input", (event) => {
    const range = event.target.closest("[data-control-range]");
    if (!range) return;
    const value = Number(range.value);
    const kind = range.dataset.controlRange;
    ui.control[kind] = value;
    if (kind === "volume" && value > 0) ui.control.lastVolume = value;
    const output = range.parentElement.querySelector("output");
    if (output) output.textContent = `${range.value}%`;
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
      if (!els.popover.contains(event.target) && !(anchor && anchor.contains(event.target))) {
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
        closeWorkspaceOverview();
        renderWorkspaceOverlay();
        return;
      }
      if (ui.popover) {
        closePopover();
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
  bindEvents();
  translateDom(document);
  document.title = t("New Desktop Mockup");
  render();
  window.setInterval(updateClock, 1000);
  window.setInterval(tickPlayer, 1000);
  window.setInterval(tickTimer, 1000);
}

init();
