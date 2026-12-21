import {
  APPS,
  FAVORITE_APPS,
  PERMISSIONS_ITEMS,
  STORAGE_KEY,
} from "./data.js";
import { svgIcon } from "./icons.js";
import * as State from "./state.js";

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
  return `<span class="app-icon ${extraClass}" style="--app-color:${app.color}">${svgIcon(app.glyph)}</span>`;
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

function loadState() {
  try {
    return State.deserializeState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return State.createInitialState();
  }
}

let state = loadState();
const ui = {
  launcherOpen: false,
  launcherQuery: "",
  launcherActiveIndex: 0,
  launcherResults: [],
  aiResponse: null,
  workspaceOverlayOpen: false,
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
  },
  suppressClickUntil: 0,
  toastTimer: null,
  flipTimer: null,
  shelfWorkspaceId: null,
  paletteOpenedAt: 0,
  revealOccluded: false,
  revealTimer: null,
  occludedWindowIds: new Set(),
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
    "desktop-hint",
    "statusbar",
    "workspace-strip",
    "workspace-manager-button",
    "focused-app",
    "dynamic-island",
    "island-clock",
    "notify-button",
    "control-center-button",
    "show-desktop-button",
    "launcher-zone",
    "launcher-dock",
    "launcher-pill",
    "workspace-drop-bar",
    "workspace-overlay",
    "launcher-palette",
    "launcher-input",
    "launcher-results",
    "launcher-ai",
    "popover",
    "context-menu",
    "drag-layer",
    "toast",
    "workspace-peek",
    "hidden-window-indicator",
    "edge-reveal-left",
    "edge-reveal-right",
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
  const previous = state;
  state = next;
  persistState();
  const flip =
    options.flip ??
    (previous.activeWorkspaceId !== state.activeWorkspaceId ||
      previous.clipboardViewOpen !== state.clipboardViewOpen);
  if (previous.activeWorkspaceId !== state.activeWorkspaceId) {
    window.clearTimeout(ui.revealTimer);
    ui.revealOccluded = false;
  }
  hideWorkspacePeek();
  render({ flip });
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
  renderLauncherPalette();
  renderPopover();
  renderContextMenu();
  renderDesktopHint();
  if (options.flip) triggerShelfFlip();
}

function hydrateStaticIcons() {
  $$("[data-icon]").forEach((element) => {
    element.innerHTML = svgIcon(element.dataset.icon);
  });
}

function triggerShelfFlip() {
  const layer = els.shelfLayer;
  if (!layer) return;
  layer.classList.remove("is-flipping");
  void layer.offsetWidth;
  layer.classList.add("is-flipping");
  window.clearTimeout(ui.flipTimer);
  ui.flipTimer = window.setTimeout(() => {
    layer.classList.remove("is-flipping");
  }, 620);
}

function updateClock() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekday = now.toLocaleDateString("en-US", { weekday: "short" });
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  if (els.islandClock) {
    els.islandClock.textContent = `${month}/${day}(${weekday}) ${hours}:${minutes}`;
  }
  if (els.dynamicIsland) {
    els.dynamicIsland.title = now.toLocaleString("en-US", {
      dateStyle: "full",
      timeStyle: "short",
    });
  }
}

function renderStatusBar() {
  const merged = State.isStatusBarMerged(state);
  const material = State.getStatusBarMaterial(state);
  els.app.dataset.appMenuMode = state.appMenuMode;
  els.statusbar.dataset.merged = String(merged);
  els.statusbar.dataset.material = material;
  els.app.dataset.statusbarMaterial = material;
  els.app.classList.toggle("has-maximized", merged);
  els.showDesktopButton.classList.toggle("is-active", state.showDesktop);
  els.showDesktopButton.setAttribute("aria-pressed", String(state.showDesktop));
  renderWorkspaceStrip();
  renderFocusedApp();
  updateClock();
}

function renderWorkspaceStrip() {
  const total = state.workspaces.length;
  const activeIndex = Math.max(
    0,
    state.workspaces.findIndex((workspace) => workspace.id === state.activeWorkspaceId),
  );
  const slotStep = 36;
  let start = 0;
  if (total > 5) {
    start = Math.min(Math.max(activeIndex - 2, 0), total - 5);
  }
  const offset = -start * slotStep;

  els.workspaceStrip.innerHTML = `
    <div class="workspace-track" style="transform: translateX(${offset}px)">
      ${state.workspaces
        .map((workspace, index) => {
          const active = workspace.id === state.activeWorkspaceId;
          return `<button class="workspace-slot ${active ? "is-active" : ""} ${workspace.dynamic ? "is-dynamic" : ""}" type="button" data-workspace-id="${workspace.id}" aria-label="${escapeHtml(workspace.name)}" title="${escapeHtml(workspace.name)}" aria-pressed="${active}">
            <span>${index + 1}</span>${workspace.dynamic ? '<i class="dynamic-dot" aria-hidden="true"></i>' : ""}
          </button>`;
        })
        .join("")}
    </div>`;
}

function renderFocusedApp() {
  const focused = State.getFocusedWindow(state);
  if (state.showDesktop) {
    els.focusedApp.innerHTML = `<span class="focused-app-icon desktop-icon">${svgIcon("desktop")}</span><span class="focused-app-title">Show Desktop</span>`;
    return;
  }
  if (focused && focused.open && focused.workspaceId === state.activeWorkspaceId) {
    const app = APPS[focused.appId];
    els.focusedApp.innerHTML = `${appIcon(focused.appId, "focused-app-icon")}<span class="focused-app-title">${escapeHtml(focused.title)}</span>`;
    return;
  }
  if (state.clipboardViewOpen) {
    els.focusedApp.innerHTML = `<span class="focused-app-icon desktop-icon">${svgIcon("clipboard")}</span><span class="focused-app-title">Clipboard view</span>`;
    return;
  }
  els.focusedApp.innerHTML = `<span class="focused-app-icon desktop-icon">${svgIcon("grid")}</span><span class="focused-app-title">Desktop</span>`;
}

function renderShelves() {
  const workspaceChanged = ui.shelfWorkspaceId !== state.activeWorkspaceId;
  const scrolls = [
    { side: "left", scroll: els.shelfLeftScroll, container: els.shelfLeftGroups },
    { side: "right", scroll: els.shelfRightScroll, container: els.shelfRightGroups },
  ];

  for (const { side, scroll, container } of scrolls) {
    const previousTop = workspaceChanged ? 0 : scroll.scrollTop;
    const groups = State.getShelfGroups(state, state.activeWorkspaceId, side);
    const selected = state.selectedGroupId;
    container.innerHTML = groups.length
      ? groups.map((group) => renderShelfGroup(group, side, selected)).join("")
      : `<div class="shelf-empty">
          <span class="shelf-empty-icon">${svgIcon("plus")}</span>
          <span>Drop windows or clipboards here</span>
        </div>`;
    scroll.scrollTop = previousTop;
    updateShelfFade(scroll);
  }

  els.shelfLayer.classList.toggle("is-clipboard-mode", state.clipboardViewOpen);
  ui.shelfWorkspaceId = state.activeWorkspaceId;
}

function renderShelfGroup(group, side, selectedGroupId) {
  const selected = group.id === selectedGroupId;
  const widgetWindowId = State.getWidgetWindowId(state, group);
  let windowIndex = 0;
  let clipboardIndex = 0;
  const cards = group.items
    .map((item) => {
      if (item.type === "window") {
        return renderShelfCard(item, windowIndex++, group, {
          widget: item.id === widgetWindowId,
        });
      }
      return renderShelfCard(item, clipboardIndex++, group);
    })
    .join("");

  const apps = [];
  let clipboardCount = 0;
  for (const item of group.items) {
    if (item.type === "window") {
      const win = state.windows[item.id];
      if (win && win.id !== widgetWindowId && !apps.includes(win.appId)) {
        apps.push(win.appId);
      }
    } else if (item.type === "clipboard") {
      clipboardCount += 1;
    }
  }

  const icons = [
    ...apps.map(
      (appId) =>
        `<span class="group-app-icon" title="${escapeHtml(APPS[appId]?.name || "App")}">${appIcon(appId)}</span>`,
    ),
    clipboardCount
      ? `<span class="group-clipboard-icon" title="${clipboardCount} clipboard${clipboardCount > 1 ? "s" : ""}">${svgIcon("clipboard")}${clipboardCount > 1 ? `<b>${clipboardCount}</b>` : ""}</span>`
      : "",
  ].join("");

  const hasWindow = group.items.some((item) => item.type === "window");
  const hasClipboard = group.items.some((item) => item.type === "clipboard");

  return `<section class="shelf-group ${selected ? "is-selected" : ""}" data-group-id="${group.id}" data-workspace-id="${group.workspaceId}" data-side="${side}" aria-label="Shelf group">
    <div class="group-stack ${hasWindow ? "has-window" : ""} ${hasClipboard ? "has-clipboard" : ""} ${widgetWindowId ? "has-widget" : ""}" style="--item-count:${group.items.length}">
      ${cards}
    </div>
    <div class="group-footer">
      <div class="group-icons">${icons || `<span class="group-empty-dot"></span>`}</div>
      <button class="group-drag-handle" type="button" data-group-drag="${group.id}" aria-label="Drag group" title="Drag group">${svgIcon("grip")}</button>
    </div>
  </section>`;
}

function renderShelfCard(item, index, group, options = {}) {
  if (item.type === "window") {
    const win = state.windows[item.id];
    if (!win) return "";
    const app = APPS[win.appId] || { color: "#9aa4b2", glyph: "window" };
    if (options.widget) {
      return `<article class="shelf-card shelf-card-window shelf-card-widget ${win.open ? "is-open" : ""}" style="--stack-index:${index};--accent:${app.color};--widget-accent:${app.color}" data-item-kind="window" data-item-id="${win.id}" data-group-id="${group.id}" data-widget-app="${win.appId}" tabindex="0" role="button" aria-label="Open ${escapeHtml(win.title)}">
        <div class="widget-face">${renderWidgetBody(win)}</div>
      </article>`;
    }
    return `<article class="shelf-card shelf-card-window ${win.open ? "is-open" : ""}" style="--stack-index:${index};--accent:${app.color}" data-item-kind="window" data-item-id="${win.id}" data-group-id="${group.id}" tabindex="0" role="button" aria-label="Open ${escapeHtml(win.title)}">
      ${renderShelfThumb(win, app)}
      <div class="shelf-card-caption">
        <span class="caption-dot" style="--dot:${app.color}"></span>
        <span>${escapeHtml(win.title)}</span>
      </div>
    </article>`;
  }

  const clip = state.clipboards[item.id];
  if (!clip) return "";
  return `<article class="shelf-card shelf-card-clip" style="--stack-index:${index};--clip-index:${index};--clip-color:${clip.color}" data-item-kind="clipboard" data-item-id="${clip.id}" data-group-id="${group.id}" tabindex="0" role="button" aria-label="Open clipboard ${escapeHtml(clip.title)}">
    <div class="clip-card">
      <div class="clip-card-top">
        <span class="clip-kind-icon">${svgIcon(clipboardKindIcon(clip.kind))}</span>
        <span class="clip-source">${escapeHtml(clip.source)}</span>
      </div>
      <strong class="clip-title">${escapeHtml(clip.title)}</strong>
      <span class="clip-preview">${escapeHtml(clip.preview)}</span>
    </div>
  </article>`;
}

function renderWidgetBody(win) {
  if (win.content === "files") {
    return `<div class="widget widget-files">
      <span class="widget-kicker">RECENTS</span>
      <strong>Projects</strong>
      <div class="widget-file-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    </div>`;
  }
  if (win.content === "music") {
    return `<div class="widget widget-music">
      <span class="widget-kicker">NOW PLAYING</span>
      <div class="widget-music-row"><b class="widget-disc"></b><span><strong>Tidal Drift</strong><small>Glass Halls</small></span></div>
      <div class="widget-wave"><i></i><i></i><i></i><i></i><i></i></div>
    </div>`;
  }
  if (win.content === "calendar") {
    return `<div class="widget widget-calendar">
      <span class="widget-kicker">DECEMBER</span>
      <strong class="widget-date">21</strong>
      <span class="widget-sub">Mon · Shelf review</span>
    </div>`;
  }
  if (win.content === "photos") {
    return `<div class="widget widget-photos">
      <span class="widget-kicker">MOODBOARD</span>
      <div class="widget-photo-grid"><i style="--p1:#ff8a6b;--p2:#ff4d8d"></i><i style="--p1:#5eead4;--p2:#3b82f6"></i><i style="--p1:#fde68a;--p2:#fb7185"></i></div>
    </div>`;
  }
  return `<div class="widget widget-notes">
    <span class="widget-kicker">TODAY</span>
    <strong>Concept sketch</strong>
    <p>Make the desktop feel like a room with a shelf, not a flat grid of icons.</p>
  </div>`;
}

function renderShelfThumb(win, app) {
  return `<div class="shelf-thumb" style="--thumb-accent:${app.color}">
    <div class="shelf-thumb-bar">
      <span class="thumb-dots"><i></i><i></i><i></i></span>
      <span class="thumb-title">${escapeHtml(win.title.split("—")[0].trim())}</span>
    </div>
    <div class="shelf-thumb-body">${renderThumbBody(win.content)}</div>
  </div>`;
}

function renderThumbBody(content) {
  const bodies = {
    files: `<div class="mini-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
    browser: `<div class="mini-browser"><span></span><strong></strong><em></em><em></em></div>`,
    code: `<div class="mini-code"><i></i><i></i><i></i><i></i></div>`,
    notes: `<div class="mini-notes"><i></i><i></i><i></i></div>`,
    music: `<div class="mini-music"><b></b><span></span></div>`,
    terminal: `<div class="mini-terminal"><i></i><i></i><i></i></div>`,
    mail: `<div class="mini-mail"><i></i><i></i><i></i></div>`,
    calendar: `<div class="mini-calendar"><i></i><i></i><i></i><i></i></div>`,
    photos: `<div class="mini-photos"><i></i><i></i><i></i></div>`,
    settings: `<div class="mini-settings"><i></i><i></i><i></i></div>`,
  };
  return bodies[content] || `<div class="mini-notes"><i></i><i></i></div>`;
}

function updateShelfFade(scroll) {
  if (!scroll) return;
  const max = scroll.scrollHeight - scroll.clientHeight;
  scroll.classList.toggle("is-scrollable", max > 4);
  scroll.classList.toggle("has-top-fade", max > 4 && scroll.scrollTop > 4);
  scroll.classList.toggle("has-bottom-fade", max > 4 && scroll.scrollTop < max - 4);
}

function renderWindows() {
  const open = Object.values(state.windows)
    .filter((win) => win.open && win.workspaceId === state.activeWorkspaceId)
    .sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
  const activeIds = new Set(open.map((win) => win.id));

  for (const [id, element] of windowEls) {
    if (!activeIds.has(id)) {
      element.remove();
      windowEls.delete(id);
    }
  }

  for (const win of open) {
    let element = windowEls.get(win.id);
    if (!element) {
      element = createWindowElement(win);
      windowEls.set(win.id, element);
      els.windowLayer.append(element);
    }
    updateWindowElement(element, win);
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
  els.app.classList.toggle("has-hidden-windows", count > 0);
  els.app.classList.toggle("is-revealing-occluded", ui.revealOccluded);
  const showIndicator = count > 0 && !ui.revealOccluded;
  els.hiddenWindowIndicator.hidden = !showIndicator;
  if (count > 0) {
    els.hiddenWindowIndicator.innerHTML = `${svgIcon("window")}<span>${count} hidden window${count === 1 ? "" : "s"} · scroll or move to edge</span>`;
    els.hiddenWindowIndicator.title = ui.revealOccluded
      ? "Hidden windows revealed"
      : "Reveal hidden windows";
  } else {
    els.hiddenWindowIndicator.innerHTML = "";
  }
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
  element.setAttribute("aria-label", win.title);
  element.innerHTML = `
    <div class="window-refraction" aria-hidden="true"></div>
    <header class="titlebar" data-window-drag="${win.id}">
      <div class="window-controls">
        <button class="win-control win-close" type="button" data-win-action="close" aria-label="Close window">${svgIcon("x")}</button>
        <button class="win-control win-minimize" type="button" data-win-action="minimize" aria-label="Minimize window">${svgIcon("minus")}</button>
        <button class="win-control win-maximize" type="button" data-win-action="maximize" aria-label="Maximize window">${svgIcon("maximize")}</button>
      </div>
      <button class="window-app-button" type="button" data-app-menu="${win.id}" aria-label="Application menu for ${escapeHtml(app?.name || "Application")}">
        ${appIcon(win.appId)}
        <span class="window-title">${escapeHtml(win.title)}</span>
        <span class="window-menu-arrow">${svgIcon("chevronDown")}</span>
      </button>
      <div class="window-lim-menus" role="menubar" aria-label="Local integrated menu">
        ${limLabels
          .map(
            (label) =>
              `<button class="lim-menu-button" type="button" role="menuitem" data-app-menu="${win.id}" data-lim-label="${escapeHtml(label)}">${escapeHtml(label)}</button>`,
          )
          .join("")}
      </div>
    </header>
    <div class="window-body">${renderWindowContent(win)}</div>`;
  return element;
}

function updateWindowElement(element, win) {
  const material = State.getWindowMaterial(state, win.id);
  const maximized = state.maximizedWindowId === win.id;
  const focused = state.focusedWindowId === win.id && !state.showDesktop;
  element.dataset.material = material;
  element.dataset.focused = String(focused);
  element.classList.toggle("is-focused", focused);
  element.classList.toggle("is-maximized", maximized);
  element.classList.toggle("is-desktop-hidden", state.showDesktop);
  element.style.left = `${win.x}px`;
  element.style.top = `${win.y}px`;
  element.style.width = `${win.width}px`;
  element.style.height = `${win.height}px`;
  element.style.zIndex = maximized ? "" : String(10 + (Number(win.z) || 0));
  const maxButton = $(".win-maximize", element);
  if (maxButton) {
    maxButton.innerHTML = minimaxIcon(maximized);
    maxButton.setAttribute("aria-label", maximized ? "Restore window" : "Maximize window");
  }
  if (win.content === "settings" && element.dataset.renderedAppMenuMode !== state.appMenuMode) {
    const body = $(".window-body", element);
    if (body) body.innerHTML = renderWindowContent(win);
    element.dataset.renderedAppMenuMode = state.appMenuMode;
  }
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
  };
  return (renderers[win.content] || renderNotesContent)(win);
}

function renderFilesContent() {
  return `<div class="content content-files">
    <aside class="files-sidebar">
      <div class="sidebar-label">Favorites</div>
      <div class="sidebar-row is-active">${svgIcon("folder")}<span>Recents</span></div>
      <div class="sidebar-row">${svgIcon("window")}<span>Projects</span></div>
      <div class="sidebar-row">${svgIcon("clipboard")}<span>Shelves</span></div>
      <div class="sidebar-row">${svgIcon("image")}<span>Reference</span></div>
      <div class="sidebar-label">Tags</div>
      <div class="sidebar-row"><i class="tag-dot" style="--tag:#ffd166"></i><span>Concept</span></div>
      <div class="sidebar-row"><i class="tag-dot" style="--tag:#8fb8ff"></i><span>Glass</span></div>
      <div class="sidebar-row"><i class="tag-dot" style="--tag:#ff9270"></i><span>Motion</span></div>
    </aside>
    <div class="files-main">
      <div class="content-toolbar">
        <span class="toolbar-title">Projects</span>
        <span class="toolbar-actions">${svgIcon("grid")}${svgIcon("search")}</span>
      </div>
      <div class="files-grid">
        <div class="file-tile is-folder"><span class="file-tile-icon">${svgIcon("folder")}</span><span class="file-tile-name">Desktop study</span><span class="file-tile-meta">12 items</span></div>
        <div class="file-tile is-folder"><span class="file-tile-icon">${svgIcon("folder")}</span><span class="file-tile-name">Shelf layouts</span><span class="file-tile-meta">8 items</span></div>
        <div class="file-tile is-folder"><span class="file-tile-icon">${svgIcon("folder")}</span><span class="file-tile-name">Motion tests</span><span class="file-tile-meta">5 items</span></div>
        <div class="file-tile"><span class="file-tile-icon file-paper">${svgIcon("note")}</span><span class="file-tile-name">brief.md</span><span class="file-tile-meta">4 KB</span></div>
        <div class="file-tile"><span class="file-tile-icon file-paper">${svgIcon("image")}</span><span class="file-tile-name">sketch.webp</span><span class="file-tile-meta">1280 × 800</span></div>
        <div class="file-tile"><span class="file-tile-icon file-paper">${svgIcon("code")}</span><span class="file-tile-name">layout.tsx</span><span class="file-tile-meta">18 KB</span></div>
      </div>
      <div class="content-status">6 items · 3 folders</div>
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
        <span class="eyebrow">FIELD NOTES · 04</span>
        <h2>The desktop as a shelf</h2>
        <p>Windows and clipboard fragments live together on a shelf you can tilt, scroll and rearrange. The status bar stays quiet until you need it.</p>
        <span class="mock-pill">Read the note</span>
      </div>
      <div class="browser-cards">
        <article class="browser-card"><span class="browser-card-mark"></span><strong>Refraction</strong><p>Focused glass bends the room behind it.</p></article>
        <article class="browser-card"><span class="browser-card-mark mark-warm"></span><strong>Rhythm</strong><p>Every workspace switch feels like a page turn.</p></article>
        <article class="browser-card"><span class="browser-card-mark mark-cool"></span><strong>Stacks</strong><p>Clipboards stay beside the window they belong to.</p></article>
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
      <div class="sidebar-label">Notes</div>
      <div class="note-item is-active"><strong>Concept sketch</strong><span>Today · 9:40</span></div>
      <div class="note-item"><strong>Shelf gestures</strong><span>Yesterday</span></div>
      <div class="note-item"><strong>Status bar ideas</strong><span>Dec 18</span></div>
      <div class="note-item"><strong>Glass checklist</strong><span>Dec 16</span></div>
    </aside>
    <div class="notes-editor">
      <span class="eyebrow">NOTE · DEC 21</span>
      <h2>Concept sketch</h2>
      <p>Make the desktop feel like a room with a shelf, not a flat grid of icons.</p>
      <ul>
        <li>Left and right shelves tilt toward the center, so cards feel like they recede into space.</li>
        <li>Clipboards can live inside the same group as a window and stay visible while the window is open.</li>
        <li>Focused windows refract the room; unfocused windows become solid and quiet.</li>
      </ul>
      <div class="note-callout"><span class="note-callout-dot"></span>Keep the status bar transparent until a maximized window merges with it.</div>
    </div>
  </div>`;
}

function renderMusicContent() {
  return `<div class="content content-music">
    <div class="music-art">
      <div class="music-art-ring"></div>
      <div class="music-disc"><i></i></div>
    </div>
    <div class="music-info">
      <span class="eyebrow">NOW PLAYING · AMBIENT FOCUS</span>
      <h2>Tidal Drift</h2>
      <p>Glass Halls · Soft Orbit</p>
      <div class="music-progress"><span></span></div>
      <div class="music-times"><span>1:42</span><span>4:08</span></div>
      <div class="music-controls">
        <button type="button" aria-label="Previous track">${svgIcon("shuffle")}</button>
        <button type="button" class="music-play" aria-label="Play or pause">${svgIcon("chevronRight")}</button>
        <button type="button" aria-label="Next track">${svgIcon("chevronRight")}</button>
      </div>
    </div>
  </div>`;
}

function renderTerminalContent() {
  return `<div class="content content-terminal">
    <div class="terminal-lines">
      <p><span class="term-prompt">~/desktop-mockup</span> <span class="term-cmd">npm test</span></p>
      <p class="term-dim">✔ initial state has five fixed workspaces</p>
      <p class="term-dim">✔ window material follows focus and maximize</p>
      <p class="term-dim">✔ dynamic workspaces are cleaned up automatically</p>
      <p><span class="term-ok">15 passing</span> <span class="term-dim">(80ms)</span></p>
      <p><span class="term-prompt">~/desktop-mockup</span> <span class="term-cmd">npm start</span></p>
      <p class="term-accent">new-desktop-mockup: http://127.0.0.1:4173</p>
      <p><span class="term-prompt">~/desktop-mockup</span> <span class="term-caret"></span></p>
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
      <div class="sidebar-label">Mailboxes</div>
      <div class="sidebar-row is-active">${svgIcon("mail")}<span>Inbox</span><b>4</b></div>
      <div class="sidebar-row">${svgIcon("note")}<span>Drafts</span></div>
      <div class="sidebar-row">${svgIcon("check")}<span>Sent</span></div>
      <div class="sidebar-row">${svgIcon("archive")}<span>Archive</span></div>
    </aside>
    <div class="mail-list">
      <div class="mail-list-head"><strong>Inbox</strong><span>4 messages</span></div>
      ${messages
        .map(
          ([name, subject, preview, time], index) => `<div class="mail-row ${index === 0 ? "is-active" : ""}">
            <span class="mail-avatar" style="--avatar:${["#ffd166", "#8fb8ff", "#ff9270", "#6ee7b7"][index]}"></span>
            <span class="mail-text"><strong>${name} · ${subject}</strong><span>${preview}</span></span>
            <time>${time}</time>
          </div>`,
        )
        .join("")}
    </div>
  </div>`;
}

function renderCalendarContent() {
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const cells = [];
  for (let i = 0; i < 35; i += 1) {
    const day = i - 1;
    const show = day >= 1 && day <= 31;
    const events =
      day === 21 ? `<span class="cal-event warm">Shelf review</span>` : day === 23 ? `<span class="cal-event cool">Focus block</span>` : day === 26 ? `<span class="cal-event green">Mockup handoff</span>` : "";
    cells.push(`<span class="cal-cell ${day === 21 ? "is-today" : ""} ${show ? "" : "is-muted"}"><b>${show ? day : ""}</b>${events}</span>`);
  }
  return `<div class="content content-calendar">
    <div class="calendar-head"><div><span class="eyebrow">DECEMBER 2026</span><h2>Month</h2></div><div class="calendar-nav"><button type="button" aria-label="Previous month">${svgIcon("chevronRight", "flip-x")}</button><button type="button" aria-label="Next month">${svgIcon("chevronRight")}</button></div></div>
    <div class="calendar-weekdays">${days.map((day) => `<span>${day}</span>`).join("")}</div>
    <div class="calendar-grid">${cells.join("")}</div>
  </div>`;
}

function renderPhotosContent() {
  return `<div class="content content-photos">
    <div class="photos-head"><div><span class="eyebrow">MOODBOARD</span><h2>Glass & gradient</h2></div><span class="photos-count">12 frames</span></div>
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

function renderSettingsContent() {
  return `<div class="content content-settings">
    <aside class="settings-sidebar">
      <div class="sidebar-label">Settings</div>
      <div class="sidebar-row is-active">${svgIcon("sliders")}<span>Appearance</span></div>
      <div class="sidebar-row">${svgIcon("window")}<span>Windows</span></div>
      <div class="sidebar-row">${svgIcon("desktop")}<span>Desktop</span></div>
      <div class="sidebar-row">${svgIcon("bell")}<span>Notifications</span></div>
    </aside>
    <div class="settings-pane">
      <span class="eyebrow">APPEARANCE</span>
      <h2>Materials</h2>
      <div class="setting-row"><span><strong>Refracting glass</strong><small>Focused windows bend the desktop behind them.</small></span><span class="mock-toggle is-on"></span></div>
      <div class="setting-row"><span><strong>Opaque unfocused</strong><small>Quiet windows turn solid when they lose focus.</small></span><span class="mock-toggle is-on"></span></div>
      <div class="setting-row"><span><strong>App menu</strong><small>Choose a dropdown chevron, Ubuntu-style LIM, or disable the menu.</small></span><span class="menu-mode-segment" role="group" aria-label="App menu style">${["lim", "dropdown", "disabled"]
        .map(
          (mode) =>
            `<button class="menu-mode-option ${state.appMenuMode === mode ? "is-active" : ""}" type="button" data-menu-mode="${mode}" aria-pressed="${state.appMenuMode === mode}">${mode === "lim" ? "LIM" : mode === "dropdown" ? "Dropdown" : "Off"}</button>`,
        )
        .join("")}</span></div>
      <div class="setting-row"><span><strong>Shelf tilt</strong><small>Left and right shelves lean toward the center.</small></span><span class="mock-slider"><i style="--value:64%"></i></span></div>
      <div class="setting-row"><span><strong>Reduced motion</strong><small>Respect the system preference for calmer transitions.</small></span><span class="mock-toggle"></span></div>
    </div>
  </div>`;
}

function renderClipboardStage() {
  if (!state.clipboardViewOpen) {
    els.clipboardStage.hidden = true;
    els.clipboardStage.innerHTML = "";
    return;
  }

  const workspace = State.getWorkspaceById(state, state.activeWorkspaceId);
  const clipboards = [];
  for (const side of ["left", "right"]) {
    const groups = State.getShelfGroups(state, state.activeWorkspaceId, side);
    groups.forEach((group, index) => {
      for (const item of group.items) {
        if (item.type === "clipboard" && state.clipboards[item.id]) {
          clipboards.push({
            clipboard: state.clipboards[item.id],
            side,
            groupIndex: index + 1,
          });
        }
      }
    });
  }

  els.clipboardStage.hidden = false;
  els.clipboardStage.innerHTML = `<div class="clipboard-panel" role="region" aria-label="Clipboard view">
    <div class="clipboard-header">
      <div>
        <span class="eyebrow">CLIPBOARD VIEW</span>
        <h2>Clipboards · ${escapeHtml(workspace?.name || "Workspace")}</h2>
      </div>
      <button class="panel-close" type="button" data-close-clipboard aria-label="Close clipboard view">${svgIcon("x")}</button>
    </div>
    <div class="clipboard-grid">
      ${
        clipboards.length
          ? clipboards
              .map(({ clipboard, side, groupIndex }) => {
                const highlighted = ui.clipboardFocusId === clipboard.id;
                return `<article class="clipboard-card ${highlighted ? "is-highlighted" : ""}" data-clipboard-card="${clipboard.id}" style="--clip-color:${clipboard.color}">
                  <div class="clipboard-card-top">
                    <span class="clipboard-kind">${svgIcon(clipboardKindIcon(clipboard.kind))}</span>
                    <span class="clipboard-source">${escapeHtml(clipboard.source)} · ${side === "left" ? "Left" : "Right"} shelf ${groupIndex}</span>
                  </div>
                  <strong>${escapeHtml(clipboard.title)}</strong>
                  <p>${escapeHtml(clipboard.detail)}</p>
                  <div class="clipboard-card-foot">
                    <span class="clipboard-preview">${escapeHtml(clipboard.preview)}</span>
                    <button class="clipboard-copy" type="button" data-copy-clipboard="${clipboard.id}">${svgIcon("check")} Copy</button>
                  </div>
                </article>`;
              })
              .join("")
          : `<div class="empty-state">${svgIcon("clipboard")}<strong>No clipboards here yet</strong><span>Drop a clipboard onto a shelf group to see it in this workspace.</span></div>`
      }
    </div>
  </div>`;
}

function renderLauncherDock() {
  els.launcherDock.innerHTML = FAVORITE_APPS.map((appId, index) => {
    const app = APPS[appId];
    if (!app) return "";
    return `<button class="dock-item" type="button" data-dock-app="${appId}" style="--dock-index:${index};--app-color:${app.color}" aria-label="Open ${escapeHtml(app.name)}" title="${escapeHtml(app.name)}">
      ${appIcon(appId, "dock-app-icon")}
      <span class="dock-reflection" aria-hidden="true"></span>
    </button>`;
  }).join("");
}

function defaultLauncherResults() {
  const results = [];
  for (const appId of FAVORITE_APPS) {
    const app = APPS[appId];
    if (!app) continue;
    results.push({
      id: `app:${app.id}`,
      type: "app",
      targetId: app.id,
      title: app.name,
      subtitle: "Application",
      icon: app.glyph,
      color: app.color,
      action: { type: "app", appId: app.id },
    });
  }

  const activeClipboards = [];
  for (const side of ["left", "right"]) {
    for (const group of State.getShelfGroups(state, state.activeWorkspaceId, side)) {
      for (const item of group.items) {
        if (item.type === "clipboard" && state.clipboards[item.id]) {
          activeClipboards.push(state.clipboards[item.id]);
        }
      }
    }
  }
  for (const clipboard of activeClipboards.slice(0, 4)) {
    results.push({
      id: `clipboard:${clipboard.id}`,
      type: "clipboard",
      targetId: clipboard.id,
      title: clipboard.title,
      subtitle: `Clipboard · ${clipboard.source}`,
      icon: "clipboard",
      color: clipboard.color,
      action: { type: "clipboard", clipboardId: clipboard.id },
    });
  }

  for (const workspace of state.workspaces.slice(0, 5)) {
    results.push({
      id: `workspace:${workspace.id}`,
      type: "workspace",
      targetId: workspace.id,
      title: workspace.name,
      subtitle: `${State.getWorkspaceGroupCount(state, workspace.id)} groups`,
      icon: "grid",
      color: "#8fb8ff",
      action: { type: "workspace", workspaceId: workspace.id },
    });
  }

  results.push(
    {
      id: "action:desktop",
      type: "action",
      title: state.showDesktop ? "Restore windows" : "Show desktop",
      subtitle: "Desktop action",
      icon: "desktop",
      color: "#9aa4b2",
      action: { type: "desktop" },
    },
    {
      id: "action:clipboard-view",
      type: "action",
      title: state.clipboardViewOpen ? "Close clipboard view" : "Open clipboard view",
      subtitle: "Desktop action",
      icon: "clipboard",
      color: "#ffd166",
      action: { type: "clipboard-view" },
    },
    {
      id: "action:new-workspace",
      type: "action",
      title: "New workspace",
      subtitle: "Desktop action",
      icon: "plus",
      color: "#8fb8ff",
      action: { type: "new-workspace" },
    },
    {
      id: "action:reset",
      type: "action",
      title: "Reset mockup",
      subtitle: "Desktop action",
      icon: "shuffle",
      color: "#ff9270",
      action: { type: "reset" },
    },
  );

  return results;
}

function renderLauncherPalette() {
  if (!ui.launcherOpen) {
    els.launcherPalette.hidden = true;
    return;
  }
  els.launcherPalette.hidden = false;
  const query = ui.launcherQuery.trim();
  const results = query ? State.searchState(state, query) : defaultLauncherResults();
  ui.launcherResults = results;
  if (ui.launcherActiveIndex >= results.length) {
    ui.launcherActiveIndex = Math.max(0, results.length - 1);
  }

  els.launcherAi.hidden = false;
  if (ui.aiResponse) {
    els.launcherAi.innerHTML = `<div class="ai-answer">
      <div class="ai-answer-head">${svgIcon("sparkle")} <span>Mock AI</span><small>deterministic</small></div>
      <p>${escapeHtml(ui.aiResponse)}</p>
    </div>`;
  } else if (query) {
    els.launcherAi.innerHTML = `<div class="ai-hint">${svgIcon("sparkle")} <span>Choose “Ask mock AI” to get a canned response for “${escapeHtml(ui.launcherQuery.trim())}”.</span></div>`;
  } else {
    els.launcherAi.innerHTML = `<div class="ai-suggestions">
      <span class="ai-suggestions-label">${svgIcon("sparkle")} Mock AI</span>
      <button type="button" data-ai-suggestion="Organize my windows and clipboards">Organize shelves</button>
      <button type="button" data-ai-suggestion="How does focus mode feel?">Focus mode</button>
      <button type="button" data-ai-suggestion="Explain workspaces">Workspaces</button>
    </div>`;
  }

  els.launcherResults.innerHTML = results.length
    ? results
        .map((result, index) => {
          const active = index === ui.launcherActiveIndex;
          return `<button class="result-row ${active ? "is-active" : ""}" type="button" role="option" aria-selected="${active}" data-result-index="${index}">
            <span class="result-icon" style="--result-color:${result.color || "#9aa4b2"}">${svgIcon(result.icon || "window")}</span>
            <span class="result-text"><strong>${escapeHtml(result.title)}</strong><span>${escapeHtml(result.subtitle || "")}</span></span>
            <span class="result-type">${escapeHtml(resultTypeLabel(result.type))}</span>
            ${active ? `<span class="result-enter">↵</span>` : ""}
          </button>`;
        })
        .join("")
    : `<div class="palette-empty">${svgIcon("search")}<strong>No matches</strong><span>Try an app, a workspace, or ask the mock AI.</span></div>`;

  const activeRow = $(".result-row.is-active", els.launcherResults);
  if (activeRow) activeRow.scrollIntoView({ block: "nearest" });
}

function resultTypeLabel(type) {
  return (
    {
      app: "App",
      window: "Window",
      clipboard: "Clip",
      workspace: "Space",
      action: "Action",
      ai: "AI",
    }[type] || "Item"
  );
}

function renderWorkspaceOverlay() {
  if (!ui.workspaceOverlayOpen) {
    els.workspaceOverlay.hidden = true;
    els.workspaceOverlay.innerHTML = "";
    return;
  }

  els.workspaceOverlay.hidden = false;
  els.workspaceOverlay.innerHTML = `<div class="workspace-backdrop" data-close-workspace></div>
    <div class="workspace-panel" role="dialog" aria-modal="true" aria-label="Workspace manager">
      <header class="workspace-panel-head">
        <div>
          <span class="eyebrow">WORKSPACE MANAGER</span>
          <h2>Switch or move work</h2>
        </div>
        <button class="panel-close" type="button" data-close-workspace aria-label="Close workspace manager">${svgIcon("x")}</button>
      </header>
      <p class="workspace-hint">Drag cards or desktop background to move work. Drop a card onto “New workspace” to create a dynamic workspace.</p>
      <div class="workspace-grid">
        ${state.workspaces.map((workspace, index) => renderWorkspaceCard(workspace, index)).join("")}
        <button class="workspace-card workspace-new-card" type="button" data-new-workspace data-drop-workspace="new">
          <span class="workspace-new-icon">${svgIcon("plus")}</span>
          <span class="workspace-new-title">New workspace</span>
          <span class="workspace-new-sub">Dynamic · created when used</span>
        </button>
      </div>
    </div>`;
}

function renderWorkspaceCard(workspace, index) {
  const left = State.getShelfGroups(state, workspace.id, "left");
  const right = State.getShelfGroups(state, workspace.id, "right");
  const groups = [...left, ...right];
  const itemCount = groups.reduce((total, group) => total + group.items.length, 0);
  const active = workspace.id === state.activeWorkspaceId;

  const mini = (sideGroups) =>
    sideGroups
      .slice(0, 2)
      .map((group) => {
        const first = group.items[0];
        if (!first) return "";
        if (first.type === "window") {
          const win = state.windows[first.id];
          const app = APPS[win?.appId];
          return `<i class="workspace-mini-card" style="--mini-color:${app?.color || "#8fb8ff"}"></i>`;
        }
        const clip = state.clipboards[first.id];
        return `<i class="workspace-mini-card is-clip" style="--mini-color:${clip?.color || "#ffd166"}"></i>`;
      })
      .join("");

  return `<button class="workspace-card ${active ? "is-active" : ""} ${workspace.dynamic ? "is-dynamic" : ""}" type="button" data-workspace-id="${workspace.id}" data-drop-workspace="${workspace.id}">
    <span class="workspace-card-head">
      <span class="workspace-index">${index + 1}</span>
      <span class="workspace-name">${escapeHtml(workspace.name)}</span>
      ${workspace.dynamic ? '<span class="workspace-badge">dynamic</span>' : ""}
    </span>
    <span class="workspace-preview">
      <span class="workspace-mini-shelf left">${mini(left)}</span>
      <span class="workspace-mini-shelf right">${mini(right)}</span>
    </span>
    <span class="workspace-meta">${groups.length} group${groups.length === 1 ? "" : "s"} · ${itemCount} item${itemCount === 1 ? "" : "s"}${active ? " · Active" : ""}</span>
  </button>`;
}

function renderDropTargetHighlight() {
  $$(".is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
  const target = ui.dragTarget;
  if (!target) return;
  if (target.element) target.element.classList.add("is-drop-target");
}

function renderWorkspaceDropBar() {
  if (!ui.drag || ui.drag.kind === "desktop") {
    els.workspaceDropBar.hidden = true;
    els.workspaceDropBar.innerHTML = "";
    return;
  }
  els.workspaceDropBar.hidden = false;
  els.workspaceDropBar.innerHTML = `<span class="drop-bar-label">${svgIcon("grid")} Move to</span>
    ${state.workspaces
      .map(
        (workspace) =>
          `<button class="drop-bar-chip ${workspace.id === state.activeWorkspaceId ? "is-current" : ""}" type="button" data-drop-workspace="${workspace.id}">${escapeHtml(workspace.name)}</button>`,
      )
      .join("")}
    <button class="drop-bar-chip drop-bar-new" type="button" data-drop-workspace="new">${svgIcon("plus")} New</button>`;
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
              title: win.title,
              icon: app.glyph,
              color: app.color,
            });
          }
        } else if (item.type === "clipboard") {
          const clip = state.clipboards[item.id];
          if (clip) {
            items.push({
              kind: "clipboard",
              title: clip.title,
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
            <span class="peek-item-icon" style="--peek-color:${item.color}">${svgIcon(item.icon)}</span>
            <span class="peek-item-title">${escapeHtml(item.title)}</span>
          </span>`,
        )
        .join("")
    : `<span class="peek-empty">No windows or clipboards yet</span>`;
  const more = items.length > 8 ? `<span class="peek-more">+${items.length - 8} more</span>` : "";

  els.workspacePeek.hidden = false;
  els.workspacePeek.innerHTML = `<div class="workspace-peek-head">
      <span class="workspace-peek-index">${index}</span>
      <span class="workspace-peek-name">${escapeHtml(workspace.name)}</span>
      ${workspace.dynamic ? '<span class="workspace-badge">dynamic</span>' : ""}
    </div>
    <div class="workspace-peek-meta">${groups} group${groups === 1 ? "" : "s"} · ${items.length} item${items.length === 1 ? "" : "s"}${workspaceId === state.activeWorkspaceId ? " · Active" : ""}</div>
    <div class="workspace-peek-items">${preview}${more}</div>
    <div class="workspace-peek-foot">Click to switch · drop cards on a chip to move them</div>`;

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

function renderPopover() {
  if (!ui.popover || !ui.popover.anchor || !ui.popover.anchor.isConnected) {
    if (!ui.popover) {
      els.popover.hidden = true;
      els.popover.innerHTML = "";
    }
    return;
  }

  const { kind, anchor, data } = ui.popover;
  els.popover.hidden = false;
  els.popover.className = `popover popover-${kind}`;

  if (kind === "notifications") {
    els.popover.innerHTML = `<div class="popover-head"><strong>Notifications</strong><span>3 new</span></div>
      <div class="notification-list">
        <div class="notification-row"><span class="notification-icon" style="--n:#ffd166">${svgIcon("clipboard")}</span><span><strong>Clipboards grouped</strong><small>Shelf layout updated in Workspace 1.</small></span><time>now</time></div>
        <div class="notification-row"><span class="notification-icon" style="--n:#ff78a8">${svgIcon("music")}</span><span><strong>Pulse</strong><small>Ambient focus is still playing.</small></span><time>4m</time></div>
        <div class="notification-row"><span class="notification-icon" style="--n:#8fb8ff">${svgIcon("grid")}</span><span><strong>Workspace 5 is ready</strong><small>Drop a card there to start using it.</small></span><time>12m</time></div>
      </div>`;
  } else if (kind === "control") {
    const control = ui.control;
    els.popover.innerHTML = `<div class="popover-head"><strong>Control Center</strong><span>Mock controls</span></div>
      <div class="control-grid">
        <button class="control-toggle ${control.wifi ? "is-on" : ""}" type="button" data-popover-action="wifi">${svgIcon("wifi")}<span>Wi-Fi</span><small>${control.wifi ? "Connected" : "Off"}</small></button>
        <button class="control-toggle ${control.focus ? "is-on" : ""}" type="button" data-popover-action="focus">${svgIcon("sparkle")}<span>Focus</span><small>${control.focus ? "On" : "Off"}</small></button>
        <button class="control-toggle ${control.nightShift ? "is-on" : ""}" type="button" data-popover-action="nightShift">${svgIcon("monitor")}<span>Warm glass</span><small>${control.nightShift ? "On" : "Off"}</small></button>
      </div>
      <label class="control-slider"><span>${svgIcon("sparkle")} Brightness</span><input type="range" min="20" max="100" value="${control.brightness}" data-control-range="brightness" /><output>${control.brightness}%</output></label>
      <label class="control-slider"><span>${svgIcon("music")} Volume</span><input type="range" min="0" max="100" value="${control.volume}" data-control-range="volume" /><output>${control.volume}%</output></label>
      <div class="permission-list">
        <div class="permission-title">${svgIcon("eye")} Simulated permissions</div>
        ${PERMISSIONS_ITEMS.map((item) => `<div class="permission-row"><span>${escapeHtml(item.title)}</span><small>${escapeHtml(item.description)}</small></div>`).join("")}
      </div>
      <div class="popover-actions">
        <button type="button" data-popover-action="new-workspace">${svgIcon("plus")} New workspace</button>
        <button type="button" class="danger-soft" data-popover-action="reset">${svgIcon("shuffle")} Reset mockup</button>
      </div>`;
  } else if (kind === "island") {
    const now = new Date();
    els.popover.innerHTML = `<div class="island-popover">
      <span class="eyebrow">DYNAMIC ISLAND</span>
      <strong>${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</strong>
      <span class="island-popover-time">${now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</span>
      <div class="island-media-row"><span class="island-media-art">${svgIcon("music")}</span><span><strong>Tidal Drift</strong><small>Glass Halls · Ambient focus</small></span><span class="island-wave"><i></i><i></i><i></i><i></i></span></div>
      <button class="popover-wide-button" type="button" data-popover-action="launcher">${svgIcon("search")} Open command shelf</button>
    </div>`;
  } else if (kind === "app-menu") {
    const win = state.windows[data.windowId];
    if (!win) return closePopover();
    const app = APPS[win.appId];
    const appItems = app?.supportsMenu && app.menu ? app.menu : [];
    els.popover.innerHTML = `<div class="popover-menu-head">${appIcon(win.appId)}<span>${escapeHtml(app?.name || "Application")}${data.limLabel ? ` · ${escapeHtml(data.limLabel)}` : ""}</span></div>
      ${appItems
        .map(
          (item) =>
            `<button class="popover-menu-item" type="button" data-menu-action="app" data-menu-label="${escapeHtml(item)}">${escapeHtml(item)}</button>`,
        )
        .join("")}
      ${appItems.length ? '<div class="popover-menu-sep"></div>' : ""}
      <button class="popover-menu-item" type="button" data-menu-action="minimize">Minimize <span>⌘M</span></button>
      <button class="popover-menu-item" type="button" data-menu-action="maximize">${state.maximizedWindowId === win.id ? "Restore" : "Maximize"} <span>⌃⌘F</span></button>
      <button class="popover-menu-item" type="button" data-menu-action="close">Close <span>⌘W</span></button>`;
  }

  const rect = anchor.getBoundingClientRect();
  const width = els.popover.offsetWidth;
  const height = els.popover.offsetHeight;
  let left = rect.left;
  if (rect.left > window.innerWidth / 2) left = rect.right - width;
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

function renderDesktopHint() {
  if (!els.desktopHint) return;
  els.desktopHint.classList.toggle("is-hidden", state.clipboardViewOpen || Boolean(ui.launcherOpen));
}

function closePopover() {
  if (!ui.popover && els.popover.hidden) return;
  ui.popover = null;
  els.popover.hidden = true;
  els.popover.innerHTML = "";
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

function openLauncher() {
  closePopover();
  closeContextMenu();
  if (ui.launcherOpen) return;
  ui.launcherOpen = true;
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

function closeLauncher() {
  if (!ui.launcherOpen) return;
  ui.launcherOpen = false;
  ui.aiResponse = null;
  renderLauncherPalette();
  if (els.launcherPalette.contains(document.activeElement)) {
    document.activeElement.blur();
  }
}

function executeLauncherResult(result) {
  if (!result || !result.action) return;
  const action = result.action;
  closeLauncher();

  if (action.type === "app") {
    commit(State.launchApp(state, action.appId), { toast: `${APPS[action.appId]?.name || "App"} opened` });
  } else if (action.type === "window") {
    const win = state.windows[action.windowId];
    const next = win?.open
      ? State.focusWindow(state, action.windowId)
      : State.openWindow(state, action.windowId);
    commit(next, { toast: "Window focused" });
  } else if (action.type === "clipboard") {
    ui.clipboardFocusId = action.clipboardId;
    commit(State.setClipboardViewOpen(state, true), { toast: "Clipboard view opened" });
  } else if (action.type === "workspace") {
    commit(State.setActiveWorkspace(state, action.workspaceId), { toast: "Workspace changed" });
  } else if (action.type === "desktop") {
    commit(State.toggleShowDesktop(state));
  } else if (action.type === "clipboard-view") {
    commit(State.toggleClipboardView(state));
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

function createAndSwitchWorkspace() {
  let next = State.createDynamicWorkspace(state);
  const workspace = next.workspaces[next.workspaces.length - 1];
  next = State.setActiveWorkspace(next, workspace.id);
  ui.workspaceOverlayOpen = false;
  commit(next, { toast: `${workspace.name} created` });
}

function resetMockup() {
  ui.workspaceOverlayOpen = false;
  ui.clipboardFocusId = null;
  closePopover();
  const next = State.resetState();
  state = next;
  persistState();
  render({ flip: true });
  showToast("Mockup reset to the initial layout");
}

function switchWorkspace(workspaceId) {
  if (workspaceId === "new") {
    createAndSwitchWorkspace();
    return;
  }
  ui.peekSuppressUntil = Date.now() + 400;
  ui.workspaceOverlayOpen = false;
  commit(State.setActiveWorkspace(state, workspaceId));
}

function activateShelfCard(card) {
  if (!card) return;
  const kind = card.dataset.itemKind;
  const id = card.dataset.itemId;
  if (!id) return;
  if (kind === "window") {
    const win = state.windows[id];
    if (!win) return;
    commit(State.openWindow(state, id));
  } else if (kind === "clipboard") {
    ui.clipboardFocusId = id;
    commit(State.setClipboardViewOpen(state, true));
  }
}

function buildShelfItemContextMenu(item, group) {
  const items = [];
  if (item.type === "window") {
    const win = state.windows[item.id];
    if (!win) return [];
    items.push(
      {
        label: win.open ? "Focus window" : "Open window",
        icon: "window",
        action: () => commit(State.openWindow(state, win.id)),
      },
      {
        label: "Minimize",
        icon: "minus",
        disabled: !win.open,
        action: () => commit(State.minimizeWindow(state, win.id), { toast: "Window minimized" }),
      },
    );
  } else {
    const clip = state.clipboards[item.id];
    if (!clip) return [];
    items.push(
      {
        label: "Show in clipboard view",
        icon: "clipboard",
        action: () => {
          ui.clipboardFocusId = clip.id;
          commit(State.setClipboardViewOpen(state, true));
        },
      },
      {
        label: "Copy (mock)",
        icon: "check",
        action: () => showToast(`Copied “${clip.title}” (mock)`),
      },
    );
  }

  const otherSide = group.side === "left" ? "right" : "left";
  items.push(
    {
      label: `Move to ${otherSide} shelf`,
      icon: "grid",
      action: () =>
        commit(State.moveItemToNewGroup(state, item, state.activeWorkspaceId, otherSide), {
          toast: `Moved to ${otherSide} shelf`,
        }),
    },
    {
      label: "Move to new workspace",
      icon: "plus",
      action: () => commit(State.moveItemToNewWorkspace(state, item), { toast: "Moved to a new workspace" }),
    },
  );
  return items;
}

function buildGroupContextMenu(group) {
  const otherSide = group.side === "left" ? "right" : "left";
  return [
    {
      label: `Move group to ${otherSide} shelf`,
      icon: "grid",
      action: () =>
        commit(State.moveGroupTo(state, group.id, state.activeWorkspaceId, otherSide), {
          toast: `Group moved to ${otherSide} shelf`,
        }),
    },
    {
      label: "Move group to next workspace",
      icon: "chevronRight",
      action: () => {
        const index = state.workspaces.findIndex((workspace) => workspace.id === state.activeWorkspaceId);
        const target = state.workspaces[(index + 1) % state.workspaces.length];
        commit(State.moveGroupTo(state, group.id, target.id, group.side), {
          toast: `Group moved to ${target.name}`,
        });
      },
    },
  ];
}

function buildDesktopContextMenu() {
  return [
    {
      label: "Workspace manager",
      icon: "grid",
      action: () => {
        ui.workspaceOverlayOpen = true;
        renderWorkspaceOverlay();
      },
    },
    {
      label: state.showDesktop ? "Restore windows" : "Show desktop",
      icon: "desktop",
      action: () => commit(State.toggleShowDesktop(state)),
    },
    {
      label: state.clipboardViewOpen ? "Close clipboard view" : "Clipboard view",
      icon: "clipboard",
      action: () => commit(State.toggleClipboardView(state)),
    },
    {
      label: "Open command shelf",
      icon: "search",
      action: () => openLauncher(),
    },
    {
      label: "Reset mockup",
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
          label: "Copy mock snippet",
          icon: "clipboard",
          action: () => {
            const group = Object.values(state.groups).find((candidate) =>
              candidate.items.some((item) => item.type === "window" && item.id === id),
            );
            const next = State.addClipboardToGroup(
              state,
              {
                title: `${APPS[win.appId]?.name || "App"} snippet`,
                kind: "text",
                preview: `Copied from ${win.title}`,
                detail: `Mock clipboard copied from ${win.title}`,
                source: "Copy",
              },
              group?.id || state.selectedGroupId,
            );
            commit(next, { toast: `Copied from ${win.title} to the current group` });
          },
        },
        {
          label: state.maximizedWindowId === id ? "Restore window" : "Maximize window",
          icon: "maximize",
          action: () => commit(State.toggleMaximize(state, id)),
        },
        {
          label: "Minimize window",
          icon: "minus",
          action: () => commit(State.minimizeWindow(state, id), { toast: "Window minimized" }),
        },
        {
          label: "Close window",
          icon: "x",
          danger: true,
          action: () => commit(State.closeWindow(state, id), { toast: "Window closed" }),
        },
      ],
    };
    renderContextMenu();
    return;
  }

  if (event.target.closest(".desktop-canvas") || event.target.closest(".desktop-hint")) {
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
      ? "Drop files or paths into this group"
      : target.type === "shelf"
        ? `Drop files or paths onto the ${target.side} shelf`
        : "Drop files or paths to create a clipboard group";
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
    showToast("No files or paths were found in the drop");
    return;
  }

  let next;
  if (target?.type === "group") {
    next = State.addDroppedEntries(state, entries, { groupId: target.groupId });
  } else if (target?.type === "shelf") {
    next = State.addDroppedEntries(state, entries, {
      workspaceId: state.activeWorkspaceId,
      side: target.side,
    });
  } else {
    next = State.addDroppedEntries(state, entries, {
      workspaceId: state.activeWorkspaceId,
      side: event.clientX < window.innerWidth / 2 ? "left" : "right",
    });
  }

  if (next !== state) {
    commit(next, {
      toast: `Added ${entries.length} dropped item${entries.length === 1 ? "" : "s"} as clipboard${entries.length === 1 ? "" : "s"}`,
    });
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

function createDragGhost(html) {
  els.dragLayer.innerHTML = `<div class="drag-ghost">${html}</div>`;
  const ghost = $(".drag-ghost", els.dragLayer);
  return ghost;
}

function positionGhost(event) {
  const ghost = $(".drag-ghost", els.dragLayer);
  if (!ghost) return;
  ghost.style.left = `${event.clientX}px`;
  ghost.style.top = `${event.clientY}px`;
}

function clearDragState() {
  ui.drag = null;
  ui.dragTarget = null;
  els.dragLayer.innerHTML = "";
  els.workspaceDropBar.hidden = true;
  els.workspaceDropBar.innerHTML = "";
  els.app.classList.remove("is-dragging");
  $$(".is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
  $$(".is-drag-over-shelf").forEach((element) => element.classList.remove("is-drag-over-shelf"));
}

function finishDrag() {
  clearDragState();
  ui.suppressClickUntil = Date.now() + 260;
  renderWorkspaceOverlay();
}

function startItemDrag(event, card) {
  const item = { type: card.dataset.itemKind, id: card.dataset.itemId };
  trackPointer(event, {
    onStart: (startEvent) => {
      closePopover();
      closeContextMenu();
      const preview =
        item.type === "window"
          ? state.windows[item.id]
          : state.clipboards[item.id];
      if (!preview) return;
      const app = item.type === "window" ? APPS[preview.appId] : null;
      ui.drag = { kind: "item", item, sourceGroupId: card.dataset.groupId, sourceElement: card };
      const ghost = createDragGhost(
        item.type === "window"
          ? `${appIcon(preview.appId)}<span><strong>${escapeHtml(preview.title)}</strong><small>Window · ${escapeHtml(app?.name || "")}</small></span>`
          : `<span class="drag-ghost-icon" style="--ghost-color:${preview.color}">${svgIcon(clipboardKindIcon(preview.kind))}</span><span><strong>${escapeHtml(preview.title)}</strong><small>Clipboard · drop on a group or workspace</small></span>`,
      );
      ghost.classList.add("is-item-ghost");
      positionGhost(startEvent);
      els.app.classList.add("is-dragging");
      renderWorkspaceDropBar();
    },
    onMove: (moveEvent) => {
      positionGhost(moveEvent);
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      const drag = ui.drag;
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, drag);
      finishDrag();
      if (!drag || !target) return;
      applyItemDrop(drag, target, endEvent);
    },
    onCancel: () => finishDrag(),
  });
}

function startGroupDrag(event, handle) {
  const groupId = handle.dataset.groupDrag;
  trackPointer(event, {
    onStart: (startEvent) => {
      const group = state.groups[groupId];
      if (!group) return;
      closePopover();
      closeContextMenu();
      ui.drag = { kind: "group", groupId, group, sourceElement: handle.closest(".shelf-group") };
      const ghost = createDragGhost(
        `${svgIcon("grip")}<span><strong>Group · ${group.items.length} item${group.items.length === 1 ? "" : "s"}</strong><small>Drop on a shelf or workspace</small></span>`,
      );
      ghost.classList.add("is-group-ghost");
      positionGhost(startEvent);
      els.app.classList.add("is-dragging");
      renderWorkspaceDropBar();
    },
    onMove: (moveEvent) => {
      positionGhost(moveEvent);
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      const drag = ui.drag;
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, drag);
      finishDrag();
      if (!drag || !target) return;
      applyGroupDrop(drag, target, endEvent);
    },
    onCancel: () => finishDrag(),
  });
}

function startWindowDrag(event, windowId) {
  const element = windowEls.get(windowId);
  const win = state.windows[windowId];
  if (!element || !win || state.maximizedWindowId === windowId) return;
  const startX = event.clientX;
  const startY = event.clientY;
  const originX = win.x;
  const originY = win.y;
  let currentX = originX;
  let currentY = originY;

  trackPointer(event, {
    threshold: 5,
    onStart: () => {
      closePopover();
      closeContextMenu();
      ui.drag = { kind: "window", windowId, element };
      element.classList.add("is-dragging-window");
      els.app.classList.add("is-dragging");
      renderWorkspaceDropBar();
    },
    onMove: (moveEvent) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      currentX = Math.max(-win.width + 90, Math.min(vw - 90, originX + moveEvent.clientX - startX));
      currentY = Math.max(46, Math.min(vh - 80, originY + moveEvent.clientY - startY));
      element.style.left = `${currentX}px`;
      element.style.top = `${currentY}px`;
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      const drag = ui.drag;
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, drag);
      element.classList.remove("is-dragging-window");
      finishDrag();
      if (!drag) return;
      if (target && target.type !== "desktop") {
        applyWindowDrop(drag, target, endEvent);
      } else {
        commit(State.setWindowPosition(state, windowId, currentX, currentY));
      }

    },
    onCancel: () => {
      element.classList.remove("is-dragging-window");
      finishDrag();
      element.style.left = `${originX}px`;
      element.style.top = `${originY}px`;
    },
  });
}

function startDesktopDrag(event) {
  let openedOverlay = false;
  let targetId = null;
  trackPointer(event, {
    threshold: 8,
    onStart: (startEvent) => {
      closePopover();
      closeContextMenu();
      ui.drag = { kind: "desktop" };
      ui.workspaceOverlayOpen = true;
      openedOverlay = true;
      renderWorkspaceOverlay();
      positionGhost(startEvent);
    },
    onMove: (moveEvent) => {
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      targetId = ui.dragTarget?.type === "workspace" ? ui.dragTarget.workspaceId : null;
      renderDropTargetHighlight();
    },
    onEnd: () => {
      const target = targetId;
      finishDrag();
      if (turnDesktopDrop(target)) {
        ui.workspaceOverlayOpen = false;
        renderWorkspaceOverlay();
      }
      if (openedOverlay && target === null) {
        ui.workspaceOverlayOpen = true;
        renderWorkspaceOverlay();
      }
    },
    onCancel: () => {
      finishDrag();
      if (openedOverlay) ui.workspaceOverlayOpen = true;
      renderWorkspaceOverlay();
    },
  });
}

function turnDesktopDrop(targetWorkspaceId) {
  if (!targetWorkspaceId) return false;
  if (targetWorkspaceId === "new") {
    createAndSwitchWorkspace();
    return true;
  }
  const changed = commit(State.setActiveWorkspace(state, targetWorkspaceId), {
    toast: "Workspace changed",
  });
  return true;
}

function findDropTarget(x, y, drag) {
  const element = document.elementFromPoint(x, y);
  if (!element || !drag) return null;

  const workspaceTarget = element.closest("[data-drop-workspace]");
  if (workspaceTarget && drag.kind !== "desktop") {
    return {
      type: "workspace",
      workspaceId: workspaceTarget.dataset.dropWorkspace,
      element: workspaceTarget,
    };
  }
  if (workspaceTarget && drag.kind === "desktop") {
    return {
      type: "workspace",
      workspaceId: workspaceTarget.dataset.dropWorkspace,
      element: workspaceTarget,
    };
  }

  if (drag.kind === "desktop") return null;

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
    };
  }

  const windowElement = element.closest(".window");
  if (windowElement) {
    if (drag.kind === "item" && drag.item.type === "clipboard") {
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

function applyItemDrop(drag, target, event) {
  const item = drag.item;
  if (target.type === "window") {
    const win = state.windows[target.windowId];
    const clip = state.clipboards[item.id];
    if (win && clip) {
      const message = `Pasted “${clip.title}” into ${win.title} (mock)`;
      const next = State.focusWindow(state, target.windowId);
      if (next !== state) commit(next, { toast: message });
      else showToast(message);
    }
    return;
  }
  if (target.type === "group") {
    commit(State.moveItemToGroup(state, item, target.groupId), {
      toast: "Moved into group",
    });
  } else if (target.type === "shelf") {
    commit(State.moveItemToNewGroup(state, item, state.activeWorkspaceId, target.side), {
      toast: `Moved to ${target.side} shelf`,
    });
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      commit(State.moveItemToNewWorkspace(state, item), {
        toast: "Moved to a new workspace",
      });
    } else {
      commit(State.moveItemToWorkspace(state, item, target.workspaceId), {
        toast: "Moved to workspace",
      });
    }
  } else if (target.type === "desktop") {
    if (item.type === "window") {
      const win = state.windows[item.id];
      if (!win) return;
      commit(
        State.moveItemToDesktop(
          state,
          item,
          state.activeWorkspaceId,
          event.clientX - 170,
          event.clientY - 60,
        ),
        { toast: "Window placed on desktop" },
      );
    } else {
      showToast("Drop clipboards on a shelf group or workspace");
    }
  }
}

function applyGroupDrop(drag, target) {
  const group = drag.group;
  if (!group) return;
  if (target.type === "shelf") {
    commit(State.moveGroupTo(state, group.id, state.activeWorkspaceId, target.side), {
      toast: `Group moved to ${target.side} shelf`,
    });
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      let next = State.createDynamicWorkspace(state);
      const workspace = next.workspaces[next.workspaces.length - 1];
      next = State.moveGroupTo(next, group.id, workspace.id, group.side);
      next = State.setActiveWorkspace(next, workspace.id);
      commit(next, { toast: "Moved group to a new workspace" });
    } else {
      commit(State.moveGroupTo(state, group.id, target.workspaceId, group.side), {
        toast: "Group moved to workspace",
      });
    }
  }
}

function applyWindowDrop(drag, target, event) {
  const item = { type: "window", id: drag.windowId };
  if (target.type === "group") {
    let next = State.moveItemToGroup(state, item, target.groupId);
    if (next === state) return;
    next = State.minimizeWindow(next, drag.windowId);
    commit(next, { toast: "Window stored in shelf group" });
  } else if (target.type === "shelf") {
    let next = State.moveItemToNewGroup(state, item, state.activeWorkspaceId, target.side);
    next = State.minimizeWindow(next, drag.windowId);
    commit(next, { toast: "Window stored on shelf" });
  } else if (target.type === "workspace") {
    if (target.workspaceId === "new") {
      const next = State.moveItemToNewWorkspace(state, item);
      commit(next, { toast: "Window moved to a new workspace" });
    } else {
      if (drag.windowId === state.focusedWindowId) {
        // Move the open window to another workspace and switch there so it stays visible.
        let next = State.moveItemToWorkspace(state, item, target.workspaceId);
        next = State.setActiveWorkspace(next, target.workspaceId);
        next = State.focusWindow(next, drag.windowId);
        commit(next, { toast: "Window moved to workspace" });
      } else {
        commit(State.moveItemToWorkspace(state, item, target.workspaceId), {
          toast: "Window moved to workspace",
        });
      }
    }
  }
}

function handlePopoverAction(event) {
  const target = event.target.closest("[data-popover-action], [data-menu-action]");
  if (!target) return;

  if (target.dataset.menuAction) {
    const winId = ui.popover?.data?.windowId;
    if (!winId) return;
    const action = target.dataset.menuAction;
    closePopover();
    if (action === "minimize") commit(State.minimizeWindow(state, winId), { toast: "Window minimized" });
    if (action === "maximize") commit(State.toggleMaximize(state, winId));
    if (action === "close") commit(State.closeWindow(state, winId), { toast: "Window closed" });
    if (action === "app") showToast(`${target.dataset.menuLabel} (mock action)`);
    return;
  }

  const action = target.dataset.popoverAction;
  if (action === "wifi" || action === "focus" || action === "nightShift") {
    ui.control[action] = !ui.control[action];
    renderPopover();
  } else if (action === "new-workspace") {
    closePopover();
    createAndSwitchWorkspace();
  } else if (action === "reset") {
    closePopover();
    resetMockup();
  } else if (action === "launcher") {
    closePopover();
    openLauncher();
  }
}

function bindEvents() {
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

  els.workspaceStrip.addEventListener("pointerleave", hideWorkspacePeek);

  els.workspaceManagerButton.addEventListener("click", () => {
    ui.workspaceOverlayOpen = !ui.workspaceOverlayOpen;
    closePopover();
    renderWorkspaceOverlay();
  });

  els.notifyButton.addEventListener("click", () => togglePopover("notifications", els.notifyButton));
  els.controlCenterButton.addEventListener("click", () => togglePopover("control", els.controlCenterButton));
  els.dynamicIsland.addEventListener("click", () => togglePopover("island", els.dynamicIsland));
  els.showDesktopButton.addEventListener("click", () => {
    closePopover();
    const next = State.toggleShowDesktop(state);
    commit(next, { toast: next.showDesktop ? "Show desktop" : "Restored windows" });
  });

  els.desktop.addEventListener("contextmenu", handleContextMenu);

  els.desktop.addEventListener("pointerdown", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (event.button !== 0) return;

    const card = event.target.closest(".shelf-card");
    if (card) {
      startItemDrag(event, card);
      return;
    }

    const groupHandle = event.target.closest("[data-group-drag]");
    if (groupHandle) {
      startGroupDrag(event, groupHandle);
      return;
    }

    if (event.target.closest(".window") || event.target.closest(".clipboard-stage")) return;

    if (event.target.closest(".shelf")) return;

    if (event.target.closest(".desktop-canvas")) {
      startDesktopDrag(event);
    }
  });

  els.desktop.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    const card = event.target.closest(".shelf-card");
    if (card) {
      activateShelfCard(card);
      return;
    }
    if (event.target.closest(".group-drag-handle")) return;
    if (event.target === els.desktop) {
      closePopover();
      closeContextMenu();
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
      if (ui.drag || ui.occludedWindowIds.size === 0) return;
      if (
        event.target.closest(".shelf") ||
        event.target.closest(".window") ||
        event.target.closest(".clipboard-stage")
      ) {
        return;
      }
      event.preventDefault();
      setRevealOccluded(true, 3600);
    },
    { passive: false },
  );

  els.hiddenWindowIndicator.addEventListener("click", () => {
    if (ui.occludedWindowIds.size > 0) setRevealOccluded(true, 5000);
  });

  for (const zone of [els.edgeRevealLeft, els.edgeRevealRight]) {
    zone.addEventListener("pointerenter", () => {
      if (ui.occludedWindowIds.size > 0) setRevealOccluded(true, 4500);
    });
  }

  els.windowLayer.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const windowElement = event.target.closest(".window");
    if (!windowElement) return;
    const windowId = windowElement.dataset.windowId;
    if (!windowId) return;
    if (state.focusedWindowId !== windowId) {
      commit(State.focusWindow(state, windowId));
    }
    const isControl = event.target.closest("button");
    if (!isControl && event.target.closest(".titlebar")) {
      startWindowDrag(event, windowId);
    }
  });

  els.windowLayer.addEventListener("click", (event) => {
    const modeButton = event.target.closest("[data-menu-mode]");
    if (modeButton) {
      const mode = modeButton.dataset.menuMode;
      const labels = { lim: "LIM", dropdown: "Dropdown", disabled: "Disabled" };
      commit(State.setAppMenuMode(state, mode), {
        toast: `App menu: ${labels[mode] || mode}`,
      });
      return;
    }
    const actionButton = event.target.closest("[data-win-action]");
    const windowElement = event.target.closest(".window");
    if (!windowElement) return;
    const windowId = windowElement.dataset.windowId;
    if (actionButton) {
      closePopover();
      const action = actionButton.dataset.winAction;
      if (action === "close") commit(State.closeWindow(state, windowId), { toast: "Window closed" });
      if (action === "minimize") commit(State.minimizeWindow(state, windowId), { toast: "Window minimized" });
      if (action === "maximize") commit(State.toggleMaximize(state, windowId));
      return;
    }
    const menuButton = event.target.closest("[data-app-menu]");
    if (menuButton && state.appMenuMode !== "disabled") {
      togglePopover("app-menu", menuButton, {
        windowId,
        limLabel: menuButton.dataset.limLabel || null,
      });
    }
  });

  els.clipboardStage.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-clipboard]")) {
      commit(State.setClipboardViewOpen(state, false));
      return;
    }
    const copy = event.target.closest("[data-copy-clipboard]");
    if (copy) {
      const clip = state.clipboards[copy.dataset.copyClipboard];
      showToast(`Copied “${clip?.title || "clipboard"}” (mock)`);
    }
  });

  els.launcherPill.addEventListener("click", openLauncher);
  els.launcherDock.addEventListener("click", (event) => {
    const appButton = event.target.closest("[data-dock-app]");
    if (!appButton) return;
    const appId = appButton.dataset.dockApp;
    commit(State.launchApp(state, appId), { toast: `${APPS[appId]?.name || "App"} opened` });
  });

  els.launcherPalette.addEventListener("click", (event) => {
    if (event.target === els.launcherPalette) {
      closeLauncher();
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
      executeLauncherResult(ui.launcherResults[index]);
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
    if (event.key === "ArrowDown") {
      event.preventDefault();
      ui.launcherActiveIndex = results.length ? (ui.launcherActiveIndex + 1) % results.length : 0;
      renderLauncherPalette();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      ui.launcherActiveIndex = results.length
        ? (ui.launcherActiveIndex - 1 + results.length) % results.length
        : 0;
      renderLauncherPalette();
    } else if (event.key === "Enter") {
      event.preventDefault();
      const result = results[ui.launcherActiveIndex];
      if (result) executeLauncherResult(result);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeLauncher();
    }
  });

  els.workspaceOverlay.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    if (event.target.closest("[data-close-workspace]")) {
      ui.workspaceOverlayOpen = false;
      renderWorkspaceOverlay();
      return;
    }
    if (event.target.closest("[data-new-workspace]")) {
      createAndSwitchWorkspace();
      return;
    }
    const card = event.target.closest("[data-workspace-id]");
    if (card) switchWorkspace(card.dataset.workspaceId);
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
    ui.control[range.dataset.controlRange] = Number(range.value);
    const output = range.parentElement.querySelector("output");
    if (output) output.textContent = `${range.value}%`;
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
      commit(State.cycleWorkspace(state, direction), { toast: "Workspace changed" });
    },
    { passive: false },
  );

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (ui.launcherOpen) {
        closeLauncher();
        return;
      }
      if (ui.workspaceOverlayOpen) {
        ui.workspaceOverlayOpen = false;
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
      if (state.clipboardViewOpen) {
        commit(State.setClipboardViewOpen(state, false));
      }
      return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (ui.launcherOpen) closeLauncher();
      else openLauncher();
      return;
    }

    if (event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      commit(State.cycleWorkspace(state, event.key === "ArrowRight" ? 1 : -1), {
        toast: "Workspace changed",
      });
      return;
    }

    if (event.altKey && /^[1-9]$/.test(event.key)) {
      const target = state.workspaces[Number(event.key) - 1];
      if (target) {
        event.preventDefault();
        commit(State.setActiveWorkspace(state, target.id), { toast: "Workspace changed" });
      }
    }
  });

  window.addEventListener("resize", () => {
    if (ui.popover) renderPopover();
    if (ui.contextMenu) renderContextMenu();
    hideWorkspacePeek();
  });
}

function init() {
  hydrateStaticIcons();
  cacheElements();
  bindEvents();
  render();
  window.setInterval(updateClock, 1000);
}

init();
