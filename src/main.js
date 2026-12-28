import {
  APPS,
  BROWSER_PAGES,
  BROWSER_START_TABS,
  CLIPBOARD_DEFS,
  APP_ABOUT,
  APP_LINKS,
  APP_RELEASES,
  SYSTEM_MAKER,
  PERMISSIONS_ITEMS,
  STORAGE_KEY,
  BLOKK_IDEAS,
  BLOKK_TASKS,
  CALENDAR_EVENTS,
  RELAY_CHANNELS,
  WALLPAPERS,
  FILES,
  FILE_VIEWS,
  NOTES,
  TALLY_CATEGORIES,
  TALLY_ENTRIES,
} from "./data.js";
import { appsByCategory, appsByName, categoryName } from "./apps/app-categories.js";
import { playPiece, playSystemSound as playSound, prepareSystemSounds, setAudioVolume, stageSoundRests, useSoundSet } from "./sound/audio.js";
import { levelTune, menuTune, titleTune, playBurgerSound, prepareBurgerSounds, setBurgerTune } from "./burger/burger-sound.js";
import { SOUND_GROUPS, SOUND_SETS, SOUND_USES, SYSTEM_SOUNDS, normalizeHeardSounds, soundForNotice, soundForStage, soundIn, soundKit, soundSet } from "./sound/sounds.js";
import { PLAYLISTS, TRACKS, stepTrack } from "./music/tracks.js";
import { changeBehindCurtain, changeWithWave } from "./design/transitions.js";
import { EPISODES as BURGER_EPISODES, LEVELS as BURGER_LEVELS } from "./burger/burger.js";
import { burgerHudMarkup, countUp } from "./burger/burger-hud.js";
import { burgerSession, forgetBurgerBest, installBurger, measureBurgers, keepBurgerSessions, playBurger, pokeBurgerLogo, showBurgerEpisode, showBurgerMovie, showBurgerKitchen, showBurgerScreen, startBurgerDemo, startBurgerLevel } from "./burger/burger-view.js";
import { SYSTEM_LIGHT, glassMark, osName, shapeMark, shorthornMark } from "./design/brand.js";
import { installAurora } from "./wallpaper/aurora.js";
import { firmwareDefaults, loadFirmware, saveFirmware } from "./session/firmware.js";
import { groundMoves, hidesWallpaper, SCREEN_AREAS, screenSet, useScreenSet } from "./session/screen-sets.js";
import { SET_KINDS, THEME_SETS, barSideOf, themeSetOf } from "./design/theme-sets.js";
import { cursorSet, useCursorSet } from "./design/cursor-sets.js";
import { cursorSetChoice, iconSetChoice, installSetPreviews, screenGroundChoice, screenSetChoice, soundSetChoice, themeSetChoice, themeSetMenu, visualSetChoice } from "./design/set-previews.js";
import { installLongNames } from "./ui/long-names.js";
import { GLASS_COVER, installPictureCards, pictureCard } from "./ui/picture-card.js";
import { coverUrl } from "./music/covers.js";
import { stillCopy } from "./ui/still-copy.js";
import { appIcon, backButton, bannerCountdown, bannerOptions, barClock, breadcrumbs, choice, closeButton, colorField, controlTile, ICON_TILES, iconTileChoice, infoCard, keyCaps, levelSlider, lightAndDark, menuHead, menuItem, menuItems, menuSeparator, pageHead, pageTabs, pictureChoice, optionList, popupCard, popupRow, popupTitle, pushButton, seekBar, segment, selectButton, settingRow, sidebarButton, sidebarRow, slider, stepButton, switchButton, tabList, textField, toolButton, trayItem, menuBar, windowButton, windowTitleButton, workspaceSlot } from "./ui/components.js";
import { CODE_FILES, highlightCode } from "./apps/code-files.js";
import { appForFile, linesOf, withOpened } from "./apps/file-apps.js";
import { TAG_COLORS, TAG_LENGTH, addFavorite, addTag, favoriteViews, fileMarksDefaults, isFavorite, missingPlaces, removeFavorite, removeTag, restoreFileMarks, tagNamed, taggedFiles, tagsOf, toggleTag } from "./apps/file-marks.js";
import { cleanPath, driveItems, cloudOf, driveOf, filePath, filesAt, folderAt, freeSpace, fullPath, hasLocalName, homeFolderOf, isFolder, isFolderItem, isPath, joinPath, pathsIcon, pathIcon, setHomeUser, TRASH, canPrint, isTrash, pagesIn, setTrashEmptied } from "./apps/folders.js";
import { fileAt, complete, runCommand } from "./apps/shell.js";
import { GALLERY_OPTIONS, GALLERY_SECTIONS, galleryDefaults, galleryMarkup, galleryMenuItems, galleryZoomMarkup, nextGalleryIcon, noticePlaceholder, notifierDefaults, seekTime, runLoading, showLoading, FAILS_AT } from "./apps/gallery.js";
import { driveSpace, driveUsage, filePreviewMarkup, noteMarkup, previewPlace, stepFile } from "./apps/file-preview.js";
import { installGlide } from "./ui/glide.js";
import { installScrollbars } from "./ui/scrollbar.js";
import { installSelects, syncSelect } from "./ui/select.js";
import { installParts } from "./ui/part-moves.js";
import { chooseFile, confirmFirst, printPages, shareThing } from "./ui/dialogs.js";
import { emptyState } from "./ui/form-parts.js";
import { COMPONENTS, EXPORT_NAME, appSettings, configText, configTexts, defaultSettings, exportedKdl, loadDefaults, loadSettings, saveSettings } from "./config.js";
import { THREADS, addMessage, clockTime, messageRows, messagesMarkup, nextAnswer, personMark, readThread, threadOf, unreadMark } from "./apps/messages.js";
import { noticeList, noticeMore, noticeOlder, noticeTools, noticeWords } from "./desktop/notice-view.js";
import { installTooltips } from "./ui/tooltip.js";
import { fileIcon } from "./apps/file-art.js";
import { installDrawnPictures } from "./wallpaper/drawn-wallpaper.js";
import { MONITOR_SECTIONS, addSample, latest, loadText, monitorMarkup, plotMarkup, plotTable, sampleOf } from "./apps/monitor.js";
import { filterSidebar, grouped, markFound, sidebar } from "./ui/sidebar-search.js";
import { POINTER_LOOKS, POINTER_SIZES, defaultPointer, installPointer, normalizePointer, pointerMarkup } from "./ui/pointer.js";
import { installHoldPick } from "./ui/hold-pick.js";
import { FRAMES_TAKE, echoChoice, flyBar, jumpFrames } from "./desktop/window-frames.js";
import { installSwipe } from "./ui/swipe.js";
import { BANNER_PLACES, CODE_MS, RANDOM_SENDER, addNotice, answerNotice, bannerGrowth, bannerPlace, bannerStay, currentNotices, dismissNotices, groupKey, groupNotices, initialNotices, normalizeNoticeGroups, noticeAge, noticesToSend, pastNotices, removeNotice, restoreNotices, sampleCode, surplusBanners } from "./desktop/notices.js";
import { OS_BUILD, OS_NAME, USERS, hasSystemPointer, userById, wallpaperPlace } from "./session/session.js";
import { avatarMarkup, currentUser, installSession, isBeforeSignIn, isDesktopShown, isLocked, isSafeStart, redrawPowerScreen, sessionAction, runningFor, setLockRevealed } from "./session/session-view.js";
import { ICON_SETS, barIcon, appIconArtwork, hasOneHue, iconSet, placeIcon, svgIcon, tileValues, useIconSet, useOneHue } from "./design/icons.js";
import { curve, forgetPace, pace } from "./ui/pace.js";
import { installWallpaperPicture } from "./wallpaper/wallpaper.js";
import { installBackdropInk } from "./wallpaper/backdrop-ink.js";
import { installWallpaperMotion } from "./wallpaper/wallpaper-motion.js";
import { createMotion, placeBetween, WINDOW_SPRING, ghostOrientation } from "./ui/motion.js";
import {
  OVERVIEW_ZOOM,
  insertHintRect,
  overviewHit,
  overviewPitch,
  overviewTransform,
  screenCornerAt,
} from "./desktop/overview.js";
import { buttonBoard, installButtonBoard, placeButtons } from "./desktop/button-board.js";
import { BORDER_STYLES, BORDERS, BORDER_WIDTH, borderSize, borderWidth, BUTTON_LAYOUTS, buttonGroups, defaultFrame, frameProperties, frameSettingWorks, normalizeFrame, popupLeft, TITLE_PLACES, titleAt, titleBalance, TITLEBAR_SIZE, isBordered } from "./desktop/window-frame.js";
import { BAR_SIZES, barProperties, defaultBars, normalizeBars, SHELF_CHOICES } from "./desktop/bars.js";
import { createSceneryFilm, installScenery, windowMaterial, WINDOW_MATERIALS } from "./wallpaper/scenery.js";
import { installOwnTheme } from "./design/own-theme.js";
import { loadVisualSet, hasBlackBar, hasClearBars, hasCountdown, runsDown, hasBorders, designBorder, hasCenteredTitle, hasDesktopButton, hasShelfGround, setAddress, hasFrames, hasPixelText, logoManner, setHas, setMoves, visualSet, VISUAL_SETS, useVisualSet, waitsWith } from "./design/visual-sets.js";
import { pixelText } from "./design/pixel-font.js";
import { classicMark, washMark } from "./design/classic-logo.js";
import { installSwitcher } from "./desktop/switcher.js";
import { ACCENT_PRESETS, accentForTheme, normalizeAccent, pickWallpaperAccent } from "./design/color.js";
import {
  SUPPORTED_LANGUAGES,
  getLanguage,
  setLanguage,
  t,
  translateDom,
} from "./i18n.js";
import { hornfetchMarkup } from "./apps/hornfetch.js";
import { addDays, addMonths, dayKey, monthDays } from "./apps/calendar.js";
import { dotFilters, installDotText } from "./design/dot-text.js";
import { installPointerLight } from "./ui/light.js";
import { installPress } from "./ui/press.js";
import { HELP_ART, HELP_TOPICS, helpText, niriShortcutGroups } from "./apps/help.js";
import { collectDroppedEntries, externalDragTypes } from "./desktop/dropped-entries.js";
import { TILE_EDGE_PADDING, TILE_MIN_HEIGHT, TILE_MIN_WIDTH, TILE_STACK_MIN_HEIGHT, TILING_WIDTH_PRESETS, buildTiledLayout, computeColumnVerticals, computeColumnWidths, tileMaxBottom, tileMaxWidth, tilingPresetWidth } from "./desktop/tiling.js";
import { clamp } from "./numbers.js";
import { escapeText as escapeHtml } from "./ui/text.js";
import { createArchiver, isArchive } from "./apps/archives.js";
import { createCalculator } from "./apps/calculator.js";
import { createClock, endsText, timeLeft, timerShare } from "./apps/clock.js";
import { createMail } from "./apps/mail.js";
import { createPhotos } from "./apps/photos.js";
import { createPlayer } from "./apps/player.js";
import { createSysinfo } from "./apps/sysinfo.js";
import { calendarMarkup } from "./apps/calendar-page.js";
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

const windowTitle = State.localizedWindowTitle;

// What a window shows at the moment, in English as in its title: the folder, the page,
// the note, the track. Undefined for apps that always show the same.
const SHOWN_IN = {
  files: (win) => { const folder = ui.fileFolder.get(win.id); return folder ? folder.split("/").at(-1) : filesEntry(win).label; },
  browser: (win) => browserActivePage(win.id).title,
  code: (win) => openCodeFile(win).name,
  notes: (win) => sidebarEntry(win, notesOf(win)).title,
  music: (win) => (ui.player.playing ? TRACKS[ui.player.index].title : sidebarEntry(win, MUSIC_LISTS).label),
  terminal: (win) => consoleOf(win.id).path,
  messages: (win) => sidebarEntry(win, ui.messages).name,
  calendar: () => { const { year, month } = ui.calendarMonth || todayDay(); return `${MONTHS[month]}${year === todayDay().year ? "" : ` ${year}`}`; },
  settings: (win) => sidebarEntry(win, SETTINGS_SECTIONS).label,
  help: (win) => sidebarEntry(win, HELP_TOPICS).title,
  gallery: (win) => sidebarEntry(win, GALLERY_SECTIONS).label,
  monitor: (win) => sidebarEntry(win, MONITOR_SECTIONS).label,
  relay: () => `#${ui.relay.channels.find(({ id }) => id === ui.relay.channelId).name}`,
  tally: () => TALLY_CATEGORIES.find(({ id }) => id === ui.tally.category)?.label ?? "December",
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Gives the windows on the screen the titles of what they show now. Runs after what may
// have changed it, and touches only what is different.
function syncTitles() {
  let changed = false;
  for (const [id, element] of windowEls) {
    const win = state.windows[id];
    const shows = win && (SHOWN_IN[win.content] ?? ownApps[win.content]?.shown);
    if (!shows) continue;
    const app = APPS[win.appId].name;
    const what = shows(win);
    const title = what ? `${app} — ${what}` : app;
    if (title === win.title) continue;
    state = State.renameWindow(state, id, title);
    changed = true;
    const text = windowTitle(title);
    element.setAttribute("aria-label", text);
    const shown = element.querySelector(".window-title");
    if (shown) shown.textContent = text;
    if (id === state.focusedWindowId) renderFocusedApp();
  }
  if (changed) persistState();
}

let titlesAsked = false;
function askForTitles() {
  if (titlesAsked) return;
  titlesAsked = true;
  window.setTimeout(() => {
    titlesAsked = false;
    syncTitles();
  }, 0);
}

// A notification on a shelf shows the app it came from, or a bell.
function clipKindIcon(clip) {
  if (clip.kind === "notice" && clip.appId) return `<span class="clip-kind-icon clip-app-icon">${appIcon(clip.appId)}</span>`;
  return `<span class="clip-kind-icon">${svgIcon(clipboardIcon(clip))}</span>`;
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

function clipboardIcon({ kind, title }) {
  if (isPath(kind)) return pathIcon(title, kind);
  return (
    {
      text: "text",
      code: "code",
      link: "link",
      image: "image",
      files: "folder",
      notice: "bell",
    }[kind] || "clipboard"
  );
}

const DISPLAY_STORAGE_KEY = "new-desktop-mockup/display-v1";
const NOTICES_STORAGE_KEY = "new-desktop-mockup/notices-v1";
const FILE_MARKS_STORAGE_KEY = "new-desktop-mockup/files-v1";
const TRASH_STORAGE_KEY = "new-desktop-mockup/trash-v1";
// light: everything light · dark: everything dark ·
// system-dark: system UI (shelves, menus, launcher, dock, overlays) dark while
// application windows stay light. Until one is chosen the browser's is used.
const THEME_MODES = ["light", "dark", "system-dark"];
const DEFAULT_SHELF_TILT = 26;
const MAX_SHELF_TILT = 40;

function normalizeTheme(value) {
  return THEME_MODES.includes(value) ? value : "light";
}

// The sign-in and the lock screen have a wallpaper of their own, or null for that
// of the desktop.
const normalizeScreenWallpapers = (value) => Object.fromEntries(["login", "lock"].map((place) => [place, WALLPAPERS.some(({ id }) => id === value?.[place]) ? value[place] : null]));

// null is what the design has: movement, unless it goes without animations
const normalizeScreenMoves = (value) => Object.fromEntries(["login", "lock"].map((place) => [place, typeof value?.[place] === "boolean" ? value[place] : null]));
const wallpaperOf = (place) => ui.screenWallpapers[place] || ui.wallpaper;

function normalizeWallpaper(value) {
  return WALLPAPERS.some((wallpaper) => wallpaper.id === value) ? value : WALLPAPERS[0].id;
}

function loadAppearance(stored) {
  ui.theme = normalizeTheme(stored?.theme);
  ui.accent = normalizeAccent(stored?.accent);
  ui.wallpaper = normalizeWallpaper(stored?.wallpaper);
  ui.screenWallpapers = normalizeScreenWallpapers(stored?.screenWallpapers);
  ui.wallpaperMoves = stored?.wallpaperMoves === true;
  ui.screenMoves = normalizeScreenMoves(stored?.screenMoves);
  ui.display = normalizeDisplayOptions(stored?.display);
  ui.iconTile = stored?.iconTile ?? "light";
  ui.iconOneHue = stored?.iconOneHue === true;
  useOneHue(ui.iconOneHue);
  ui.bitmapText = stored?.bitmapText === true;
  ui.visualSet = visualSet(stored?.visualSet);
  ui.iconSet = iconSet(stored?.iconSet);
  useIconSet(ui.iconSet);
  // Before there were Cursor Sets the cursors came with the icons, so settings from then keep theirs.
  ui.cursorSet = cursorSet(stored?.cursorSet ?? ui.iconSet);
  useCursorSet(ui.cursorSet);
  ui.soundSet = soundSet(stored?.soundSet);
  useSoundSet(ui.soundSet);
  for (const area of SCREEN_AREAS) {
    ui[`${area}Set`] = screenSet(area, stored?.[`${area}Set`]);
    useScreenSet(area, ui[`${area}Set`]);
  }
  ui.windowMaterial = windowMaterial(stored?.windowMaterial);
  ui.pointer = normalizePointer(stored?.pointer);
}

function persistSettings() {
  saveSettings(window.localStorage, {
    language: getLanguage(),
    appearance: { theme: ui.theme, accent: ui.accent, wallpaper: ui.wallpaper, screenWallpapers: ui.screenWallpapers, wallpaperMoves: ui.wallpaperMoves, screenMoves: ui.screenMoves, display: ui.display, iconTile: ui.iconTile, iconOneHue: ui.iconOneHue, bitmapText: ui.bitmapText, visualSet: ui.visualSet, iconSet: ui.iconSet, cursorSet: ui.cursorSet, soundSet: ui.soundSet, bootSet: ui.bootSet, loginSet: ui.loginSet, lockSet: ui.lockSet, windowMaterial: ui.windowMaterial, pointer: ui.pointer },
    layout: { launcherCategories: ui.launcherCategories, filesHidden: ui.filesHidden, tilingGap: ui.tilingGap, frame: ui.frame, bars: ui.bars, browserTabs: ui.browserTabs, focusFollowsPointer: ui.focusFollowsPointer, overviewBackdrop: ui.overviewBackdrop, bannerPlace: ui.bannerPlace, noticeGroups: ui.noticeGroups, shelfTilt: ui.shelfTilt, shelfGround: ui.shelfGround, filesView: ui.filesView, filePane: ui.filePane, appNameDisplay: ui.appNameDisplay, desktopButton: ui.desktopButton, systemSounds: ui.systemSounds, heardSounds: ui.heardSounds, gameSound: ui.gameSound, gameAngle: ui.gameAngle },
    customization: { ...ui.customization, known: State.CUSTOMIZABLE_CONTROLS },
    desktop: { appMenuMode: state.appMenuMode, shelves: state.shelves || "both" },
  });
}

function applyTheme(mode = ui.theme) {
  ui.theme = normalizeTheme(mode);
  // Everything changes in the same frame, without colour transitions.
  els.app.classList.add("is-theme-changing");
  els.app.dataset.theme = ui.theme;
  els.app.dataset.wallpaper = wallpaperOf(ui.wallpaperPlace);
  els.app.dataset.desktopTone = desktopTone();
  document.documentElement.style.colorScheme = ui.theme === "dark" ? "dark" : "light";
  document.querySelectorAll("[data-theme-mode]").forEach((button) => {
    const active = button.dataset.themeMode === ui.theme;
    markActive(button, active);
    if (active && button.closest(".select")) syncSelect(button.closest(".select"));
  });
  applyAccent();
  if (ui.popover?.kind === "control") renderControlBlur();
  void els.app.offsetWidth;
  window.requestAnimationFrame(() => els.app.classList.remove("is-theme-changing"));
}

// Each of these can be switched off in Settings.
// On #app, "no-<option>" stands for an option that is off.
// What a safe start leaves out, whatever is set (boot-menu.js)
const SAFE_WITHOUT = ["transparency", "effects", "animations"];
const DISPLAY_OPTIONS = ["transparency", "effects", "animations", "opaqueUnfocused", "notificationBadge", "watermark"];

function normalizeDisplayOptions(value) {
  return Object.fromEntries(DISPLAY_OPTIONS.map((option) => [option, value?.[option] !== false]));
}

function applyDisplayOptions(options = ui.display) {
  ui.display = normalizeDisplayOptions(options);
  els.app.classList.toggle("is-still-design", ui.display.animations && !setHas("animations"));
  for (const option of DISPLAY_OPTIONS) {
    const on = ui.display[option];
    els.app.classList.toggle(`no-${option}`, !on || !setHas(option) || (isSafeStart() && SAFE_WITHOUT.includes(option)));
    document.querySelectorAll(`[data-display-option="${option}"]`).forEach((toggle) => {
      toggle.classList.toggle("is-on", on);
      toggle.setAttribute("aria-checked", String(on));
    });
  }
  els.app.classList.toggle("has-clear-bars", hasClearBars() && ui.display.transparency && !isSafeStart());
  // The lens at the rim of the glass is an SVG filter.
  for (const lens of document.querySelectorAll('[id^="transition-glass"] feDisplacementMap')) lens.setAttribute("scale", ui.display.effects ? "34" : "0");
  paintGalleryLook();
  if (ui.popover?.kind === "control") renderControlBlur();
  showScreenMoves();
  wallpaperMotion?.refresh();
}

let dotText = null;

function setBitmapText(on) {
  ui.bitmapText = on;
  if (on && !dotText) {
    $(".svg-filters defs").insertAdjacentHTML("beforeend", dotFilters());
    dotText = installDotText(els.app);
  }
  dotText?.set(on);
  for (const toggle of document.querySelectorAll("[data-bitmap-text]")) {
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
}

// The lines in the corner of the desktop, as on every test version
function renderWatermark() {
  $(".watermark").innerHTML = [OS_NAME, `For testing purposes only. ${OS_BUILD}`, ...(isSafeStart() ? ["Safe start"] : [])].map(hasPixelText() ? pixelText : escapeHtml).join("<br>");
}

// Moves the knob and the light of a slider to the value of its input.
function showSeekLevel(range) {
  range.closest(".player-range-wrap")?.style.setProperty("--seek-progress", (range.value - range.min) / (range.max - range.min));
}

function setShelfTilt(degrees) {
  ui.shelfTilt = clamp(Math.round(Number(degrees) || 0), 0, MAX_SHELF_TILT);
  els.app.style.setProperty("--shelf-tilt", `${ui.shelfTilt}deg`);
  document.querySelectorAll("[data-shelf-tilt]").forEach((range) => {
    range.value = String(ui.shelfTilt);
    showSeekLevel(range);
    range.closest(".setting-slider").querySelector("output").textContent = `${ui.shelfTilt}°`;
  });
}

// A black layer over the screen; even the lowest level stays readable. The value is
// given to the layer itself: at #app every element would be computed again.
function applyBrightness() {
  document.querySelector(".screen-dim").style.setProperty("--screen-dim", String(((100 - ui.control.brightness) / 100) * 0.85));
}


function soundOptionRow(option, title, note) {
  return settingRow({ title: t(title), note: t(note), control: switchButton({ label: t(title), on: ui[option], attrs: { "data-sound-option": option } }) });
}

// One sound of the system, to be heard and to be switched off. While all are off it
// cannot be chosen, but still be heard.
function heardSoundRow(name) {
  const title = t(SYSTEM_SOUNDS[name].label);
  return settingRow({ title, note: t(SOUND_USES[name]), control: `<span class="sound-control">${toolButton({ icon: "play", label: t("Listen to {name}", { name: title }), attrs: { "data-sound-sample": `${ui.soundSet}:${name}` } })}${switchButton({ label: title, on: ui.heardSounds[name], attrs: { "data-heard-sound": name, disabled: !ui.systemSounds } })}</span>` });
}

function setHeardSounds(change) {
  ui.heardSounds = normalizeHeardSounds({ ...ui.heardSounds, ...change });
  persistSettings();
  for (const toggle of document.querySelectorAll("[data-heard-sound]")) {
    const on = ui.heardSounds[toggle.dataset.heardSound];
    toggle.disabled = !ui.systemSounds;
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
}

function noticeGroupRow(place, title, note) {
  return settingRow({ title: t(title), note: t(note), control: switchButton({ label: t(title), on: ui.noticeGroups[place], attrs: { "data-notice-groups": place } }) });
}

function setNoticeGroups(groups) {
  ui.noticeGroups = normalizeNoticeGroups(groups);
  ui.noticeGroupsOpen.clear();
  persistSettings();
  for (const toggle of document.querySelectorAll("[data-notice-groups]")) {
    const on = ui.noticeGroups[toggle.dataset.noticeGroups];
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
  if (ui.popover?.kind === "control" && !ui.customizing) renderPopover();
}

function displayOptionRow(option, title, note) {
  return settingRow({ title: t(title), note: t(note), control: switchButton({ label: t(title), on: ui.display[option], attrs: { "data-display-option": option } }) });
}

// A row in which one of a few options is picked. `options` are [value, text].
function choiceRow({ title, note, label = title, options, chosen, attribute, className, otherwise, disabled = false }) {
  const control = choice({ label, className, otherwise, options: options.map(([value, text]) => ({ text, active: value === chosen, disabled, attrs: { [attribute]: value } })) });
  return settingRow({ title, note, control, unavailable: disabled });
}

// Sizes of the status bar, the dock and the shelves
function setBars(change) {
  ui.bars = normalizeBars({ ...ui.bars, ...change });
  for (const [name, value] of Object.entries(barProperties(ui.bars))) els.app.style.setProperty(name, value);
  for (const range of document.querySelectorAll("[data-bar]")) {
    range.value = String(ui.bars[range.dataset.bar]);
    showSeekLevel(range);
    range.closest(".setting-slider").querySelector("output").textContent = `${ui.bars[range.dataset.bar]}px`;
  }
}

function barRow(name, title, note) {
  return settingRow({ title: t(title), note: note && t(note), control: slider({ label: t(title), value: ui.bars[name], ...BAR_SIZES[name], unit: "px", attrs: { "data-bar": name } }) });
}

// The window buttons in the order and at the ends they belong to. An app that draws its own
// header can have a place for them of its own, until the user chooses another than the first.
const buttonLayout = (app) => (app?.buttons && ui.frame.buttons === defaultFrame().buttons ? app.buttons : ui.frame.buttons);

const titlePlace = () => titleAt(ui.frame, buttonLayout(), hasCenteredTitle());

function placeAllButtons() {
  els.app.dataset.titlePlace = titlePlace();
  for (const [id, element] of windowEls) {
    const win = state.windows[id];
    if (win) placeButtons(element.querySelector(":scope > .titlebar"), buttonLayout(chromeOf(win)));
  }
  for (const board of document.querySelectorAll(".button-editor")) {
    board.querySelector(".button-board").dataset.titleAt = titlePlace();
    placeButtons(board, buttonLayout());
    nameBoard(board);
  }
  if (state.maximizedWindowId) renderFocusedApp();
}

const BUTTON_NAMES = { close: "Close window", minimize: "Minimize window", maximize: "Maximize window" };
const SHORT_BUTTON_NAMES = { close: "Close", minimize: "Minimize", maximize: "Maximize" };

// What each part of the sample title bar is and what can be done with it, to be read out and as a tooltip
function nameBoard(board) {
  for (const button of board.querySelectorAll("[data-board-button]")) {
    const name = button.dataset.boardButton;
    const { end } = button.parentElement.dataset;
    button.setAttribute("aria-label", `${t(BUTTON_NAMES[name])}, ${t({ left: "Left", right: "Right", off: "Removed" }[end])}`);
    button.title = t(end === "off" ? "{name}: click it or drag it into the title bar to put it back" : "{name}: drag it to another place, or below the bar to remove it", { name: t(BUTTON_NAMES[name]) });
  }
  const title = board.querySelector("[data-board-title]");
  title.setAttribute("aria-label", `${t("Window title")}, ${t(TITLE_PLACES.find(([id]) => id === titlePlace())[1])}`);
  title.title = t("Window title: drag it to the left, the center or the right");
}

// The width of the border is shown as it is, also when it comes from the design.
const shownInFrame = (name) => (name === "borderSize" ? borderWidth(ui.frame, designBorder()) : ui.frame[name]);

// Title bar and border of all windows. The controls in open settings follow.
function setFrame(change) {
  ui.frame = normalizeFrame({ ...ui.frame, ...change });
  for (const [name, value] of Object.entries(frameProperties(ui.frame, hasBorders(), designBorder()))) els.app.style.setProperty(name, value);
  const moved = els.app.dataset.titlebar && els.app.dataset.titlebar !== (ui.frame.titlebar ? "on" : "off");
  els.app.dataset.titlebar = ui.frame.titlebar ? "on" : "off";
  if (moved) renderFocusedApp(); // the button for the sidebar goes with it
  placeAllButtons();
  els.app.dataset.windowBorder = isBordered(ui.frame, hasBorders()) ? ui.frame.borderStyle : "off";
  for (const control of document.querySelectorAll("[data-frame]")) {
    const [name, option] = control.dataset.frame.split(":");
    const value = shownInFrame(name);
    if (option) markActive(control, option === value);
    else if (control.matches("input")) {
      control.value = String(value);
      const output = control.closest("label").querySelector("output");
      output.textContent = control.type === "range" ? `${value}px` : value;
      if (control.type === "range") showSeekLevel(control);
    } else {
      control.classList.toggle("is-on", value);
      control.setAttribute("aria-checked", String(value));
    }
    const works = frameSettingWorks(ui.frame, name, hasBorders());
    const select = option && control.closest(".select");
    if (select && (option === value || select.querySelector("[data-select-otherwise]"))) syncSelect(select);
    (select ? select.querySelector(".select-button") : control).disabled = !works;
    control.closest(".setting-row").classList.toggle("is-unavailable", !works);
  }
}

function setFrameFromUser(change) {
  setFrame(change);
  persistSettings();
}

function frameSheets() {
  const { frame } = ui;
  const row = (name, title, note, control) => settingRow({ title: t(title), note: note && t(note), unavailable: !frameSettingWorks(frame, name, hasBorders()), control: control({ label: t(title), attrs: { "data-frame": name } }) });
  const toggle = (name, title, note) => row(name, title, note, (props) => switchButton({ ...props, on: frame[name] }));
  const range = (name, title, note, limits) => row(name, title, note, ({ label, attrs }) => slider({ label, ...limits, value: shownInFrame(name), unit: "px", attrs: { ...attrs, disabled: !frameSettingWorks(frame, name, hasBorders()) } }));
  const own = (name, title, note) => row(name, title, note, (props) => colorField({ ...props, value: frame[name], disabled: !frameSettingWorks(frame, name, hasBorders()) }));
  return [
    ["Window buttons", settingRow({ title: t("Arrangement"), note: t("Drag the buttons and the title to where you want them. With the keyboard, the arrow keys move them and Delete removes a button."), className: "setting-row-wide", control: buttonBoard({
      layout: buttonLayout(),
      label: t("Arrangement"),
      title: t("Window title"),
      hint: t("Drag a button here to remove it, or from here into the title bar."),
      picture: appIcon("files"),
      at: titlePlace(),
      buttons: [["close", t(SHORT_BUTTON_NAMES.close), svgIcon("x")], ["minimize", t(SHORT_BUTTON_NAMES.minimize), svgIcon("minus")], ["maximize", t(SHORT_BUTTON_NAMES.maximize), svgIcon("maximize")]],
    }) })
      + choiceRow({ title: t("Position"), note: t("The same in every design. BLOKK and Tally have a place of their own until you choose another one."), attribute: "data-frame", chosen: `buttons:${frame.buttons}`, otherwise: t("Custom"), options: BUTTON_LAYOUTS.map(([id, label]) => [`buttons:${id}`, t(label)]) })
      + choiceRow({ title: t("Title"), note: t("Automatic follows the design, and centers it when there are buttons at both ends."), attribute: "data-frame", chosen: `titlePlace:${frame.titlePlace}`, disabled: !frame.titlebar, options: TITLE_PLACES.map(([id, label]) => [`titlePlace:${id}`, t(label)]) })],
    ["Title bar", toggle("titlebar", "Show title bars", "Without them, drag a window with Alt or Super held. The app name in the status bar still opens the menu. Headers of the apps' own stay.")
      + range("titlebarSize", "Title bar height", "Headers of the apps' own are at least 44px.", TITLEBAR_SIZE)],
    ["Border", choiceRow({ title: t("Show borders"), note: t("The edge around each window. Automatic leaves it to the Visual Set."), attribute: "data-frame", chosen: `border:${frame.border}`, options: BORDERS.map(([id, label]) => [`border:${id}`, t(label)]) })
      + range("borderSize", "Border width", "Each design has a width of its own. Set to that width, the border follows the design again.", BORDER_WIDTH)
      + choiceRow({ title: t("Border color"), note: t("Glass, or a color that shows which window has the focus."), attribute: "data-frame", chosen: `borderStyle:${frame.borderStyle}`, disabled: !isBordered(frame, hasBorders()), options: BORDER_STYLES.map(([id, label]) => [`borderStyle:${id}`, t(label)]) })
      + own("focusedColor", "Focused window", "The border of the window you are using.")
      + own("otherColor", "Other windows", "The border of all the others.")],
  ];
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

// Banners that are up move along; the newest is always next to the edge.
function setBannerPlace(value) {
  const place = bannerPlace(value);
  if (isBannerBelow(place) !== isBannerBelow(els.app.dataset.bannerPlace)) els.banners.append(...[...els.banners.children].reverse());
  ui.bannerPlace = place;
  els.app.dataset.bannerPlace = place;
  document.querySelectorAll("[data-banner-place-choice]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.bannerPlaceChoice === place)));
}

const isBannerBelow = (place = "") => place.startsWith("bottom");

function setIconTile(value) {
  ui.iconTile = ICON_TILES.some(([id]) => id === value) ? value : "light";
  els.app.dataset.iconTile = ui.iconTile;
  for (const button of document.querySelectorAll("[data-icon-tile-choice]")) markActive(button, button.dataset.iconTileChoice === ui.iconTile);
}

// The look, the size and the growing of the pointer
let drawPointer = null;
let powerChange = Promise.resolve(); // the last change of the design on the power screen

function setPointer(change) {
  ui.pointer = normalizePointer({ ...ui.pointer, ...change });
  drawPointer?.(ui.pointer);
  for (const button of document.querySelectorAll("[data-pointer-look]")) markActive(button, button.dataset.pointerLook === ui.pointer.look);
  for (const button of document.querySelectorAll("[data-pointer-size]")) {
    markActive(button, button.dataset.pointerSize === ui.pointer.size);
    if (button.closest(".select")) syncSelect(button.closest(".select"));
  }
  for (const toggle of document.querySelectorAll("[data-pointer-shake]")) markActive(toggle, ui.pointer.shake);
}

// The shapes of the pointer (cursor-sets.js). The looks to choose from are drawn with them.
function setCursorSet(value) {
  ui.cursorSet = cursorSet(value);
  if (ui.gallery.cursorSet === ui.cursorSet) ui.gallery.cursorSet = null;
  useCursorSet(ui.cursorSet);
  // High contrast and the pointer of the browser are chosen for the eyes, so they stay.
  setPointer(["black", "white"].includes(ui.pointer.look) ? { look: "auto" } : {});
  for (const button of document.querySelectorAll(`[data-cursor-set-choice]${NOT_IN_GALLERY}`)) markActive(button, button.dataset.cursorSetChoice === ui.cursorSet);
  for (const button of document.querySelectorAll("[data-pointer-look]")) button.querySelector(".picture").innerHTML = pointerLookPicture(button.dataset.pointerLook);
  if (!ui.designChanging) redrawGallery();
}

// The look of the system as a whole (visual-sets.js)
const ownStyles = { system: null, set: null }; // what own-theme.js made of the stylesheets
const setsInUse = () => Object.fromEntries(SET_KINDS.map((kind) => [kind, ui[`${kind}Set`]]));

// The gallery can have a Visual Set, an Icon Set and a Cursor Set of its own; null follows the system.
const gallerySets = () => ({ visual: ui.gallery.visualSet ?? ui.visualSet, icon: ui.gallery.iconSet ?? ui.iconSet, cursor: ui.gallery.cursorSet ?? ui.cursorSet });

// What `draw` asks about the sets is answered with those of the gallery.
function withGallerySets(draw) {
  const { visual, icon, cursor } = gallerySets();
  useVisualSet(visual);
  useIconSet(icon);
  useCursorSet(cursor);
  try {
    return draw();
  } finally {
    useVisualSet(ui.visualSet);
    useIconSet(ui.iconSet);
    useCursorSet(ui.cursorSet);
  }
}

const ownSets = new Map(); // the stylesheets of Visual Sets that were loaded for the gallery alone
function loadOwnSet(id) {
  if (!ownSets.has(id)) {
    ownSets.set(id, new Promise((resolve) => {
      const system = document.querySelector("#visual-set");
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", media: "not all", href: setAddress(VISUAL_SETS.find((set) => set.id === id)) });
      link.addEventListener("load", () => {
        prepareOwnTheme();
        installOwnTheme(link.sheet, ownStyles.system, { set: id, only: true });
        link.media = "all"; // only now its rules are for the gallery alone
        resolve(true);
      }, { once: true });
      link.addEventListener("error", () => {
        link.remove();
        ownSets.delete(id);
        resolve(false);
      }, { once: true });
      system.after(link);
    }));
  }
  return ownSets.get(id);
}

// `kind` is "theme", "visual", "icon" or "cursor". A set the system has anyway is followed from then on.
async function chooseGallerySet(kind, id) {
  const chosen = kind === "theme" ? THEME_SETS.find((set) => set.id === id).sets : { ...gallerySets(), [kind]: id };
  if (chosen.visual !== ui.visualSet && !(await loadOwnSet(chosen.visual))) return;
  ui.gallery.visualSet = chosen.visual === ui.visualSet ? null : chosen.visual;
  ui.gallery.iconSet = chosen.icon === ui.iconSet ? null : chosen.icon;
  ui.gallery.cursorSet = chosen.cursor === ui.cursorSet ? null : chosen.cursor;
  redrawGallery();
}

function redrawGallery() {
  paintGalleryLook();
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "gallery") continue;
    const body = element.querySelector(".window-body");
    const places = [...body.querySelectorAll("*")].flatMap((part) => (part.scrollTop ? [[part.className, part.scrollTop]] : []));
    const focused = body.contains(document.activeElement) && Object.entries(document.activeElement.dataset).find(([name]) => name.endsWith("SetChoice"));
    body.innerHTML = renderWindowContent(state.windows[id]);
    for (const [name, top] of places) for (const part of body.querySelectorAll("*")) if (part.className === name) part.scrollTop = top;
    if (focused) [...body.querySelectorAll("button")].find(({ dataset }) => dataset[focused[0]] === focused[1])?.focus({ preventScroll: true });
  }
}

const NOT_IN_GALLERY = ':not([data-app-id="gallery"] *)';
function showThemeSet() {
  for (const button of document.querySelectorAll(`[data-theme-set-choice]${NOT_IN_GALLERY}`)) markActive(button, button.dataset.themeSetChoice === themeSetOf(setsInUse()));
}

// All sets of a design and its wallpaper at once (theme-sets.js)
async function setThemeSet(value) {
  const { sets, wallpaper } = THEME_SETS.find(({ id }) => id === value);
  for (const area of SCREEN_AREAS) setScreenSet(area, sets[area]);
  setSoundSet(sets.sound);
  const icons = takeIconSet(sets.icon);
  setCursorSet(sets.cursor);
  ui.wallpaper = wallpaper;
  showWallpaperChoice();
  applyTheme();
  await setVisualSet(sets.visual, icons);
}

// A design, its look or its icons: from Settings behind a curtain, on the power screen (`bare`) without
async function changeDesign(change, { bare = false } = {}) {
  const run = async () => {
    ui.designChanging = true;
    try {
      await change();
      showThemeSet();
      persistSettings();
    } finally {
      ui.designChanging = false;
    }
  };
  await (bare ? run() : changeBehindCurtain(run, { app: els.app, text: t("Please wait"), sign: waitsWith(), calm: prefersReducedMotion(), still: makersReducedMotion() }));
}

// `icons`: another Icon Set came with it, so that everything is drawn anew only once.
async function setVisualSet(value, icons = false) {
  ui.visualSet = visualSet(value);
  if (ui.gallery.visualSet === ui.visualSet) ui.gallery.visualSet = null;
  els.app.dataset.visualSet = ui.visualSet;
  els.app.dataset.barSide = barSideOf(ui.visualSet);
  const changed = useVisualSet(ui.visualSet);
  setFrame({}); // what is left to the design
  applyDisplayOptions();
  setDesktopButton(ui.desktopButton);
  setShelfGround(ui.shelfGround);
  for (const button of document.querySelectorAll(`[data-visual-set-choice]${NOT_IN_GALLERY}`)) {
    markActive(button, button.dataset.visualSetChoice === ui.visualSet);
    if (button.closest(".select")) syncSelect(button.closest(".select"));
  }
  const before = document.querySelector("#visual-set");
  const link = await loadVisualSet(before, VISUAL_SETS.find(({ id }) => id === ui.visualSet));
  forgetPace();
  if (icons) redrawIcons();
  else if (changed) applyLanguage(getLanguage()); // the gallery says something else now
  if (link === before || !ownStyles.set) return;
  ownStyles.set.remove();
  ownStyles.set = installOwnTheme(link.sheet, ownStyles.system, { set: ui.visualSet });
}

// The tiles behind app icons are values of the Icon Set too.
function showTiles() {
  for (const [name, value] of Object.entries(tileValues())) els.app.style.setProperty(name, value);
}

// Symbols, app icons, files and folders. All are drawn again, as for another language.
function setIconSet(value) {
  if (takeIconSet(value)) redrawIcons();
}

// Puts it to use without drawing anything. Returns whether it is another one.
function takeIconSet(value) {
  ui.iconSet = iconSet(value);
  if (ui.gallery.iconSet === ui.iconSet) ui.gallery.iconSet = null;
  return useIconSet(ui.iconSet);
}

// All that has icons in it, in the Icon Set that is in use now
function redrawIcons() {
  showTiles();
  hydrateStaticIcons();
  applyLanguage(getLanguage());
}

// The looks of the boot screen, the login manager and the lock screen. They show when those come up.
function setScreenSet(area, value) {
  ui[`${area}Set`] = screenSet(area, value);
  useScreenSet(area, ui[`${area}Set`]);
  for (const button of document.querySelectorAll(`[data-${area}-set-choice]`)) markActive(button, button.dataset[`${area}SetChoice`] === ui[`${area}Set`]);
  showScreenWallpapers();
  showScreenMoves();
}

// The sounds of the system. The new ones are made ahead, as at the start.
function setSoundSet(value) {
  ui.soundSet = soundSet(value);
  useSoundSet(ui.soundSet);
  for (const button of document.querySelectorAll(".sound-control [data-sound-sample]")) button.dataset.soundSample = `${ui.soundSet}:${button.dataset.soundSample.split(":")[1]}`;
  if (ui.systemSounds) prepareSystemSounds(Object.keys(SYSTEM_SOUNDS));
  for (const button of document.querySelectorAll("[data-sound-set-choice]")) {
    markActive(button, button.dataset.soundSetChoice === ui.soundSet);
    if (button.closest(".select")) syncSelect(button.closest(".select"));
  }
}

// What windows are made of. Menus and popups stay glass.
function setWindowMaterial(value) {
  ui.windowMaterial = windowMaterial(value);
  els.app.dataset.windowMaterial = ui.windowMaterial;
  paintGalleryLook();
  for (const button of document.querySelectorAll("[data-window-material-choice]")) {
    markActive(button, button.dataset.windowMaterialChoice === ui.windowMaterial);
    if (button.closest(".select")) syncSelect(button.closest(".select"));
  }
}

let wallpaperMotion = null; // the wallpaper moves behind the sign-in

// `place` is whose it is. Only that of the desktop is on the screen then.
function setWallpaperFromUser(id, anchor, place = "desktop") {
  if (place !== "desktop") {
    ui.screenWallpapers = normalizeScreenWallpapers({ ...ui.screenWallpapers, [place]: id });
    persistSettings();
    showWallpaperChoice();
    return;
  }
  if (normalizeWallpaper(id) === ui.wallpaper) return;
  changeWithWave(els.app, () => {
    ui.wallpaper = normalizeWallpaper(id);
    showWallpaperChoice();
    applyTheme();
    persistSettings();
    refreshAccentSettings();
    wallpaperMotion?.refresh();
  }, { anchor, calm: prefersReducedMotion() });
}

const ownWallpaper = (place) => (place === "desktop" ? ui.wallpaper : ui.screenWallpapers[place]);

function showWallpaperChoice() {
  document.querySelectorAll("[data-wallpaper-choice]").forEach((button) => {
    const active = button.dataset.wallpaperChoice === (ownWallpaper(button.dataset.wallpaperPlace) || "");
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  // The row is there only for a wallpaper that can move.
  for (const row of document.querySelectorAll(".window .setting-row.is-wallpaper")) {
    if (row.nextElementSibling?.matches(".is-wallpaper-moves")) row.nextElementSibling.remove();
    row.insertAdjacentHTML("afterend", wallpaperMovesRow());
  }
  showScreenMoves();
}

// The same for the sign-in and the lock screen, whose own ground may move as well
function showScreenMoves() {
  for (const row of document.querySelectorAll(".window .setting-row.is-screen-wallpaper")) {
    if (row.nextElementSibling?.matches(".is-screen-moves")) row.nextElementSibling.remove();
    row.insertAdjacentHTML("afterend", screenMovesRow(row.matches(".is-for-lock") ? "lock" : "login"));
  }
}

const screenCanMove = (place) => groundMoves(place) || (!hidesWallpaper(place) && Boolean(WALLPAPERS.find(({ id }) => id === wallpaperOf(place))?.moves));
const screenMoves = (place) => ui.screenMoves[place] ?? (setHas("animations") || ui.wallpaperMoves);
const screenMovesRow = (place) => (screenCanMove(place) ? settingRow({ title: t("Moving background"), note: t("Whether what lies behind this screen moves. The other screens have a switch of their own."), className: "is-screen-moves", control: switchButton({ label: t("Moving background"), on: screenMoves(place), attrs: { "data-screen-moves": place } }) }) : "");

function setScreenMoves(place, on) {
  ui.screenMoves = { ...ui.screenMoves, [place]: on };
  persistSettings();
  for (const toggle of document.querySelectorAll(`[data-screen-moves="${place}"]`)) {
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
  wallpaperMotion?.refresh();
}

const wallpaperMovesRow = () => (wallpaperCanMove() ? settingRow({ title: t("Moving wallpaper on the desktop"), note: t("It moves on the desktop as it does behind the sign-in."), className: "is-wallpaper-moves", control: switchButton({ label: t("Moving wallpaper on the desktop"), on: ui.wallpaperMoves, attrs: { "data-wallpaper-moves": "" } }) }) : "");

const wallpaperCanMove = () => Boolean(WALLPAPERS.find(({ id }) => id === ui.wallpaper)?.moves);

// The pages of some sets for signing in and locking cover the wallpaper.
const wallpaperNote = (place) => t(hidesWallpaper(place) ? "The set chosen for this screen has a ground of its own. The wallpaper shows with a set that leaves it free, as Aurora does." : place === "desktop" ? "The vivid ones and the test chart show how glass and text hold up on a loud background." : "What lies behind this screen. It can be the wallpaper of the desktop or one of its own.");
function showScreenWallpapers() {
  for (const place of ["login", "lock"]) {
    for (const row of document.querySelectorAll(`.setting-row.is-for-${place}`)) row.outerHTML = screenWallpaperRow(place);
  }
}

function setWallpaperMoves(on) {
  ui.wallpaperMoves = on;
  persistSettings();
  document.querySelectorAll("[data-wallpaper-moves]").forEach((toggle) => {
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  });
  showScreenMoves();
  wallpaperMotion?.refresh();
}

// Colours the wallpaper is drawn with: listed for the plain ones, read from
// the scene's gradient stops (they follow the theme through CSS variables)
// for the drawn one.
function wallpaperColors(id = ui.wallpaper) {
  const { colors, accents = colors } = WALLPAPERS.find((wallpaper) => wallpaper.id === id);
  if (accents) return accents;
  const style = getComputedStyle(els.app);
  return ["bloom-body", "bloom-bright", "bloom-ice", "wp-sky-1"].map((name) => style.getPropertyValue(`--${name}`).trim());
}

// The accent colour that comes with a wallpaper, for the pictures of the sets (set-previews.js)
const accentOfWallpaper = (wallpaper, tone) => accentForTheme(pickWallpaperAccent(wallpaperColors(wallpaper)) || ACCENT_PRESETS[0].color, tone);
const themeSetPictures = () => themeSetChoice(themeSetOf(setsInUse()));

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
  for (const name of ["--system-accent", "--lively-accent"]) els.app.style.setProperty(name, color);
  els.app.dataset.accentMode = ui.accent.mode;
  paintGalleryLook();
}

// The gallery can have another theme and other display options than the
// desktop. The rules for that are made when they are first needed.
let hasOwnTheme = false;

// How the gallery is shown: as the desktop unless it was changed there
const galleryLook = () => ui.gallery.display || { material: ui.windowMaterial, ...ui.display };

function prepareOwnTheme() {
  if (hasOwnTheme) return;
  ownStyles.system = installOwnTheme([...document.styleSheets].find(({ href }) => href?.endsWith("/src/styles.css")));
  ownStyles.set = installOwnTheme(document.querySelector("#visual-set").sheet, ownStyles.system, { set: ui.visualSet });
  hasOwnTheme = true;
}

function paintGalleryLook() {
  const own = ui.gallery.theme !== "auto" || Boolean(ui.gallery.display) || Boolean(ui.gallery.visualSet);
  const theme = ui.gallery.theme === "auto" ? ui.theme : ui.gallery.theme;
  const look = galleryLook();
  if (own) {
    prepareOwnTheme();
    els.app.dataset.ownVisualSet = gallerySets().visual;
    els.app.dataset.windowTheme = theme;
    els.app.dataset.ownMaterial = look.material;
    for (const option of GALLERY_OPTIONS) els.app.classList.toggle(`own-no-${option}`, !look[option] || !withGallerySets(() => setHas(option)));
  } else delete els.app.dataset.ownMaterial;
  const tiles = ui.gallery.iconSet ? withGallerySets(() => tileValues()) : null;
  const color = own && (accentForTheme(resolvedAccentBase(), theme) || resolvedAccentBase());
  for (const element of document.querySelectorAll('.window[data-app-id="gallery"]')) {
    element.toggleAttribute("data-own-theme", own);
    element.style.colorScheme = own ? (theme === "dark" ? "dark" : "light") : "";
    for (const name of ["--accent", "--system-accent", "--lively-accent"]) {
      if (own) element.style.setProperty(name, color);
      else element.style.removeProperty(name);
    }
    for (const name of Object.keys(tileValues())) {
      if (tiles) element.style.setProperty(name, tiles[name]);
      else element.style.removeProperty(name);
    }
  }
  for (const toggle of document.querySelectorAll("[data-gallery-look]")) {
    const [name, value] = toggle.dataset.galleryLook.split(":");
    if (value) {
      markActive(toggle, look[name] === value);
      if (look[name] === value) syncSelect(toggle.closest(".select"));
      continue;
    }
    const on = name === "follow" ? !ui.gallery.display : look[name];
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
}

// "follow", an option to switch, or "material:<which>"
function changeGalleryLook(change) {
  const [name, value] = change.split(":");
  const look = galleryLook();
  if (name === "follow") ui.gallery.display = ui.gallery.display ? null : { ...look };
  else ui.gallery.display = { ...look, [name]: value ?? !look[name] };
  paintGalleryLook();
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
  if (handleOwnInput(event)) return;
  if (event.target.closest?.("[data-accent-custom]")) setAccentFromUser("custom", event.target.value);
});

function setAccentFromUser(mode, value) {
  ui.accent = normalizeAccent({ mode, value: value ?? ui.accent.value });
  applyAccent();
  persistSettings();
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
    return `<button type="button" class="accent-swatch ${active ? "is-active" : ""}" data-accent-preset="${preset.color}" style="--swatch:${preset.color}" aria-pressed="${active}" title="${escapeHtml(t(preset.label))}" aria-label="${escapeHtml(t(preset.label))}"><i></i></button>`;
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

function applyLanguage(language) {
  const next = setLanguage(language);
  persistSettings();
  document.documentElement.lang = next === "ja" ? "ja" : "en";
  translateDom(document);
  renderWatermark();
  for (const element of windowEls.values()) element.remove();
  windowEls.clear();
  ui.windowLayouts.clear();
  ui.tilingLayout = null;
  state = withFittedAbout(state);
  render();
  translateDom(document);
  renderWatermark();
}

function loadLayoutPreferences(parsed) {
  if (Number.isFinite(parsed?.tilingGap)) {
    ui.tilingGap = Math.max(0, Math.min(32, Math.round(parsed.tilingGap)));
  }
  if (parsed?.filesView === "list") ui.filesView = "list";
  if (parsed?.filePane === true) ui.filePane = true;
  if (parsed?.filesHidden === true) ui.filesHidden = true;
  if (parsed?.launcherCategories === false) ui.launcherCategories = false;
  if (parsed?.systemSounds === false) ui.systemSounds = false;
  ui.heardSounds = normalizeHeardSounds(parsed?.heardSounds);
  if (parsed?.gameSound === false) ui.gameSound = false;
  if (typeof parsed?.gameAngle === "boolean") ui.gameAngle = parsed.gameAngle;
  if (APP_NAME_DISPLAYS.includes(parsed?.appNameDisplay)) ui.appNameDisplay = parsed.appNameDisplay;
  if (DESKTOP_BUTTONS.some(([id]) => id === parsed?.desktopButton)) ui.desktopButton = parsed.desktopButton;
  if (SHELF_GROUNDS.some(([id]) => id === parsed?.shelfGround)) ui.shelfGround = parsed.shelfGround;
  if (BROWSER_TABS.some(([id]) => id === parsed?.browserTabs)) ui.browserTabs = parsed.browserTabs;
  if (parsed?.focusFollowsPointer === false) ui.focusFollowsPointer = false;
  if (Number.isFinite(parsed?.shelfTilt)) ui.shelfTilt = clamp(Math.round(parsed.shelfTilt), 0, MAX_SHELF_TILT);
  if (parsed?.overviewBackdrop === "plain") ui.overviewBackdrop = "plain";
  ui.bannerPlace = bannerPlace(parsed?.bannerPlace);
  ui.noticeGroups = normalizeNoticeGroups(parsed?.noticeGroups);
  ui.frame = normalizeFrame(parsed?.frame);
  ui.bars = normalizeBars(parsed?.bars);
}

let stateUser = USERS[0].id; // whose `state` it is
// Each user has windows, workspaces and shelves of their own; the settings are shared.
// Those of the first one are stored under the keys as they are.
const ownKey = (key, userId = stateUser) => (userId === USERS[0].id ? key : `${key}/${userId}`);
const firstState = () => (userById(stateUser).empty ? State.createEmptyState() : State.createInitialState());

function loadState() {
  try {
    return State.deserializeState(window.localStorage.getItem(ownKey(STORAGE_KEY)), firstState);
  } catch {
    return firstState();
  }
}

// Puts what belongs to this user in place of what was there. `fresh`: signs in after a start.
function useStateOf(userId, { fresh = false, drawn = true } = {}) {
  if (userId === stateUser) return;
  persistState();
  persistDisplayGeometry();
  stateUser = userId;
  const { appMenuMode, appMenuReveal, shelves } = state;
  state = State.setShelves({ ...loadState(), appMenuMode, appMenuReveal }, shelves);
  if (fresh) state = State.setActiveWorkspace(state, state.workspaces[0].id);
  // What is kept by window: the ids are the same for every user.
  keepBurgerSessions(() => null);
  consoles.clear();
  for (const id of ["sidebar", "fileSelection", "fileFolder", "filePreview", "codeTab", "openFiles", "browser", "windowLayouts", "windowDisplaySizes", "windowDisplayPositions"]) ui[id].clear();
  for (const element of windowEls.values()) element.remove();
  windowEls.clear();
  ui.selection.clear();
  ui.minimizing.clear();
  Object.assign(ui, { clipboardFocusId: null, shelfClipboard: null, shelfKnownKeys: null, shelfSuppressEnter: true, tilingKey: "", mediaSession: !userById(userId).empty });
  ui.shelfWorkspace = { left: state.activeWorkspaceId, right: state.activeWorkspaceId };
  ui.shelfScrollWorkspaces = { ...ui.shelfWorkspace };
  loadDisplayGeometry();
  persistState();
  if (drawn) render();
}

function loadDisplayGeometry() {
  try {
    const raw = window.localStorage.getItem(ownKey(DISPLAY_STORAGE_KEY));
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
      ownKey(DISPLAY_STORAGE_KEY),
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
loadTrash();

const ui = {
  theme: "light",
  accent: normalizeAccent(null),
  player: { index: 0, position: 102, playing: true, heard: [0] }, // `heard`: the tracks played last
  timer: { running: false, seconds: 0, length: 0 }, // that of the clock, see `ownApps`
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
  agendaDay: null, // the day chosen in it, as a key; null is today
  relay: { channelId: RELAY_CHANNELS[0].id, channels: RELAY_CHANNELS },
  // Entries of the third-party ledger Tally and the category it shows.
  tally: { category: null, entries: TALLY_ENTRIES },
  // How the Files app shows its items: "icons" or "list".
  filesView: "icons",
  filesHidden: false, // names that begin with a dot are shown
  // Name of the item selected in a Files window, by window id.
  fileSelection: new Map(),
  fileMarks: loadFileMarks(), // the favorites and tags of Files (file-marks.js)
  newTag: null, // the form for a tag: { windowId, color, path } with the file that is to get it
  fileFolder: new Map(), // the folder that was opened from a place or tag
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
    volume: 100,
    lastVolume: 100,
  },
  selection: new Set(),
  groupLongPress: null,
  launcherMorph: null,
  minimizing: new Set(),
  launcherPanel: null,
  launcherView: "list",
  launcherCategories: true, // or all apps in one list by name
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
  display: { transparency: true, effects: true, animations: true, opaqueUnfocused: true, notificationBadge: true, watermark: true },
  // How far shelf thumbnails turn towards the centre, in degrees.
  shelfTilt: DEFAULT_SHELF_TILT,
  bars: defaultBars(),
  visualSet: "aurora",
  iconSet: "aurora",
  cursorSet: "aurora",
  soundSet: "aurora",
  bootSet: "aurora",
  loginSet: "aurora",
  lockSet: "aurora",
  windowMaterial: "glass",
  // How the status bar shows the focused app: "full", "name" or "icon".
  appNameDisplay: "full",
  desktopButton: "auto",
  shelfGround: "auto",
  systemSounds: true,
  heardSounds: normalizeHeardSounds(null), // each sound by itself
  gameSound: true,
  gameAngle: false, // the measuring fork of the Sloppy Burger games
  notices: loadNotices(),
  // On screen as banners: { id, alert }.
  banners: [],
  noticeCount: 0,
  // Choices in the notification test app.
  notifier: notifierDefaults(), // what the gallery sends
  gallery: galleryDefaults(),
  // Files windows that show a small preview of the selected file, and where
  filePreview: new Map(),
  // The open file in each window of the code editor
  codeTab: new Map(),
  // Files that were opened from the Files app, by window: in tabs of the code editor, in
  // the list of the notes, and the picture that Photos shows
  openFiles: new Map(),
  // Files shows the selected file beside the list as well.
  filePane: false,
  // Behind the workspaces in the overview: "blur" (wallpaper) or "plain".
  overviewBackdrop: "blur",
  bannerPlace: "top-right",
  noticeGroups: normalizeNoticeGroups(null),
  noticeGroupsOpen: new Set(), // in the Notification Center, by sender
  replies: new Map(), // what is being typed into a notification, by its id
  messages: THREADS,
  shortcutOverlayOpen: false,
  paletteOpenedAt: 0,
  revealOccluded: false,
  revealTimer: null,
  occludedWindowIds: new Set(),
  tilingLayout: null,
  tilingGap: 8,
  frame: defaultFrame(),
  focusFollowsPointer: true,
  islandSides: {},
  wallpaper: WALLPAPERS[0].id,
  screenWallpapers: { login: null, lock: null },
  wallpaperPlace: "login", // where the screen is now: "desktop", "login" or "lock"
  wallpaperMoves: false, // on the desktop too
  screenMoves: { login: null, lock: null },
  islandGhost: null,
  browser: new Map(),
  browserTabs: "top", // one of BROWSER_TABS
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
    "notices-button",
    "status-island",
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
    "launcher-order",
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
  persistSettings(); // two of them are part of the state
  try {
    window.localStorage.setItem(ownKey(STORAGE_KEY), State.serializeState(state));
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

// How long the sound of a stage lasts, in ms; 0 if it is not heard
function soundLasts(stage) {
  const name = soundForStage(stage);
  return name && ui.systemSounds && ui.heardSounds[name] && ui.control.volume > 0 ? soundIn(soundKit(ui.soundSet), name).length * 1000 : 0;
}

function playSystemSound(name, how) {
  if (name && ui.systemSounds && ui.heardSounds[name]) playSound(name, undefined, how);
}

const isBurgerShown = (win) => win?.content === "burger" && win.open && win.workspaceId === state.activeWorkspaceId;

const burgerGameOf = (windowId) => (state.windows[windowId]?.appId === "burger-laos" ? "laos" : "sloppy");

// The game is heard while it can be seen; closing it ends it.
function syncBurgerSound() {
  keepBurgerSessions((id) => Boolean(state.windows[id]?.open || state.windows[id]?.workspaceId));
  const heard = ui.gameSound && !playerSound && isDesktopShown() && !document.hidden && !state.showDesktop;
  const shown = heard ? [state.windows[state.focusedWindowId], ...Object.values(state.windows)].find(isBurgerShown) : null;
  if (!shown) return setBurgerTune(null);
  const { game, screen, clock, episode } = burgerSession(shown.id);
  // The result has a tune of its own.
  if (screen === "story") setBurgerTune(`story${episode + 1}`, clock);
  else setBurgerTune(screen === "levels" ? menuTune(episode) : screen !== "play" ? titleTune(burgerGameOf(shown.id)) : game.phase === "won" || game.phase === "lost" ? null : levelTune(BURGER_LEVELS[game.levelIndex]));
  prepareBurgerSounds(burgerGameOf(shown.id)); // after the music, which is heard first
}

function handleBurgerSound(windowId, name) {
  if (ui.gameSound && isBurgerShown(state.windows[windowId])) playBurgerSound(name, burgerGameOf(windowId));
}

function setSoundOption(option, on) {
  ui[option] = on;
  persistSettings();
  syncBurgerSound();
  for (const toggle of document.querySelectorAll(`[data-sound-option="${option}"]`)) {
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
  if (option === "systemSounds") setHeardSounds();
  if (option === "gameAngle") measureBurgers();
}

// How large the details of an app must be to show everything: it depends on the app,
// the language and the fonts, so it is measured. Never larger than the screen.
function aboutSize({ appId }) {
  const { width, height } = State.ABOUT_SIZE;
  const element = createWindowElement({ id: "measured", appId, content: "about", title: "" });
  element.style.cssText = `visibility: hidden; animation: none; transition: none; width: ${width}px; height: ${height}px`;
  els.windowLayer.append(element);
  const content = element.querySelector(".content-about");
  const more = Math.max(0, content.scrollHeight - content.clientHeight);
  element.remove();
  return { width, height: Math.max(height, Math.min(height + more, window.innerHeight - (els.statusbar?.offsetHeight || 42) - 24)) };
}

function withFittedAbout(next) {
  const fitted = State.fitAbout(next, aboutSize, ({ x, y, width, height }) => ({
    x: Math.max(12, Math.min(x, window.innerWidth - width - 12)),
    y: Math.max((els.statusbar?.offsetHeight || 42) + 12, Math.min(y, window.innerHeight - height - 12)),
  }));
  if (fitted !== next) for (const win of Object.values(fitted.windows)) if (win !== next.windows[win.id]) ui.windowLayouts.delete(win.id);
  return fitted;
}

function commit(next, options = {}) {
  if (!next || next === state) return false;
  const previous = state;
  state = State.placeSystemAbout(previous, next, centeredPlace);
  if (state !== next) for (const win of Object.values(state.windows)) if (State.isSystemAbout(win)) ui.windowLayouts.delete(win.id);
  state = withFittedAbout(state);
  const { top, bottom } = tiledWorkBounds();
  const placed = State.fitOpened(previous, state, { left: 12, top, right: window.innerWidth - 12, bottom });
  if (placed !== state) for (const win of Object.values(placed.windows)) if (win !== state.windows[win.id]) ui.windowLayouts.delete(win.id);
  state = placed;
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
  const cards = cardsOfOpening();
  renderShelves();
  renderWindows(cards);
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
    element.innerHTML = (element.closest(".statusbar") ? barIcon : svgIcon)(element.dataset.icon);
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
    const markup = barClock({ date: `${month}/${day}(${weekday})`, hours, minutes });
    if (els.islandClock.innerHTML !== markup) els.islandClock.innerHTML = markup;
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
  els.statusbarShowDesktopEdge.firstElementChild.classList.toggle("is-active", state.showDesktop);
  els.app.classList.toggle("is-show-desktop", state.showDesktop);
  renderWorkspaceStrip();
  if (!ui.permissionsOpen || !els.statusPermissions.querySelector(".permission-popup")?.getAnimations({ subtree: true }).length) renderPermissions();
  renderTaskTray();
  renderFocusedApp();
  updateIslandVisibility();
  updateClock();
  showBarSamples();
}

// The status bar as it is at the moment, for the Design Gallery: with the clock alone, or with music and a timer
// beside it. What has icons is drawn again, as the gallery may show another Icon Set.
function barSample(playing) {
  const { theme } = ui.gallery;
  const dark = theme === "auto" ? ui.theme === "dark" : theme === "dark";
  const ink = dark || (hasBlackBar() && els.app.classList.contains("has-maximized")) ? "light" : "dark";
  return stillCopy(els.statusbar, (copy) => {
    const part = (selector) => copy.querySelector(selector);
    // It lies on the wallpaper of the page and not on that of the desktop.
    for (const place of copy.querySelectorAll("[data-ink]")) place.dataset.ink = ink;
    for (const slot of copy.querySelectorAll("[data-icon]")) slot.innerHTML = barIcon(slot.dataset.icon);
    part("#focused-app").innerHTML = focusedAppMarkup();
    part("#task-tray").innerHTML = ui.customization.tray.map(trayButtonMarkup).join("");
    part("#task-tray").classList.remove("is-editing");
    part("#status-permissions").innerHTML = permissionListMarkup(false);
    part("#status-center").classList.toggle("has-dynamic", playing);
    for (const [id, side] of [["media", "left"], ["timer", "right"]]) {
      const pill = part(`#island-${id}-pill`);
      pill.classList.remove("is-leaving", "is-paused");
      pill.classList.toggle("is-hidden", !playing);
      pill.hidden = !playing;
      pill.firstElementChild.hidden = !playing;
      pill.dataset.islandSide = side;
    }
    if (!mediaSessionActive()) part("#island-media").style.backgroundImage = `url("${coverUrl("Tidal Drift")}")`;
  }).outerHTML;
}

function showBarSamples() {
  const places = document.querySelectorAll("[data-bar-sample]");
  if (!places.length) return;
  withGallerySets(() => {
    for (const place of places) place.innerHTML = barSample(place.dataset.barSample === "playing");
  });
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
    icon: "moon",
    isOn: () => ui.control.focus,
    status: (on) => (on ? t("Do Not Disturb on") : t("Off")),
    note: "Calms notifications and keeps the desktop quiet.",
  },
  nightShift: {
    label: "Warm glass",
    icon: "sunset",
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
  const item = (props, opens = "data-control-detail") => trayItem({ ...props, attrs: { "data-tray-action": id, [opens]: id } });
  if (id === "volume") {
    const muted = ui.control.volume <= 0;
    return item({ icon: muted ? "volumeX" : "volume", title: t("Volume: {value}%", { value: ui.control.volume }), label: t("Volume details"), on: !muted });
  }
  if (id === "battery") return item({ icon: "battery", title: t("Battery {value}% · Details", { value: 86 }), label: t("Battery details") });
  if (id === "tiling") return item({ icon: "columns", title: t("Tiling"), label: t("Tiling adjustments") });
  if (CYCLE_CONTROLS[id]) {
    const { label, icon, value } = CYCLE_CONTROLS[id];
    return item({ icon, label: `${t(label)}: ${value()}` }, "data-control-cycle");
  }
  const meta = SYSTEM_CONTROLS[id];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  const label = t(meta.label);
  return item({ icon: meta.icon, title: `${label}: ${on ? t("On") : t("Off")}`, label: t("{name} details", { name: label }), on });
}

function renderTaskTray() {
  if (!els.taskTray) return;
  const editing = ui.customizing || Boolean(ui.customDrag);
  els.taskTray.classList.toggle("is-editing", editing);
  els.taskTray.innerHTML = shownCustomization()
    .tray.map((id) => (editing ? editedControlMarkup(id, "tray", trayButtonMarkup(id)) : trayButtonMarkup(id)))
    .join("");
  markBarButtons();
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
  const tile = (tileProps) => controlTile({ ...tileProps, attrs: { "data-control-detail": id, "aria-label": tileProps.name } });
  if (id === "volume") {
    const muted = ui.control.volume <= 0;
    return tile({ label: t("Volume"), detail: muted ? t("Muted") : `${ui.control.volume}%`, icon: muted ? "volumeX" : "volume", name: t("Volume details") });
  }
  if (id === "battery") return tile({ label: t("Battery"), detail: "86%", icon: "battery", name: t("Battery details") });
  if (id === "tiling") return tile({ label: t("Tiling"), detail: `${ui.tilingGap}px`, icon: "columns", name: t("Tiling adjustments") });
  if (CYCLE_CONTROLS[id]) {
    const { label, icon, value } = CYCLE_CONTROLS[id];
    return tile({ label: t(label), detail: value(), icon });
  }
  const meta = SYSTEM_CONTROLS[id];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  const label = t(meta.label);
  return tile({ label, detail: !on ? t("Off") : id === "wifi" ? t("Connected") : t("On"), icon: meta.icon, on, name: t("{name} details", { name: label }) });
}

function languageSwitcherMarkup() {
  const options = SUPPORTED_LANGUAGES.map(({ code, label }) => ({ text: label, active: code === getLanguage(), attrs: { "data-language": code } }));
  return segment({ label: t("Language"), options });
}

const SHELVES_NOTE = "With one side, all of it moves to that shelf, and back with both. While hidden, the pointer at the edge of the screen shows them.";

// Which shelves show, from Settings or the Control Center
function chooseShelves(shelves) {
  if (shelves === (state.shelves || "both")) return;
  ui.shelfClipboard = null;
  commit(State.setShelves(state, shelves), { flip: ["left", "right"].filter((side) => shelves === "both" || shelves === side) });
  for (const button of document.querySelectorAll("[data-shelves-choice]")) markActive(button, button.dataset.shelvesChoice === shelves);
  renderChoiceAgain("data-shelves-pick", shelves);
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
  shelves: {
    label: "Shelves",
    icon: "stack",
    value: () => t(SHELF_CHOICES.find(([id]) => id === (state.shelves || "both"))[1]),
    next: () => chooseShelves(following(SHELF_CHOICES.map(([id]) => id), state.shelves || "both")),
    pick: "data-shelves-pick",
    choices: () => SHELF_CHOICES.map(([id, label]) => [id, t(label), id === (state.shelves || "both")]),
    hint: SHELVES_NOTE,
  },
};

function following(list, value) {
  return list[(list.indexOf(value) + 1) % list.length];
}

function cycleControl(id, anchor) {
  CYCLE_CONTROLS[id].next(anchor);
}

function levelSliderMarkup(kind) {
  return levelSlider({ label: t(kind === "volume" ? "Volume" : "Brightness"), icon: levelIcon(kind), value: ui.control[kind], min: kind === "brightness" ? 20 : 0, attrs: { "data-control-range": kind } });
}

function levelIcon(kind) {
  if (kind === "brightness") return "sun";
  return ui.control.volume <= 0 ? "volumeX" : "volume";
}

// Saves a text as a real file, by a download of the browser.
function saveFile(name, text, type) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Saves the settings as such a file.
function exportSettings(id) {
  const all = id === "all";
  const name = all ? EXPORT_NAME : `${id}.kdl`;
  saveFile(name, all ? exportedKdl(configTexts()) : configText(id), "application/vnd.kdl");
  showToast(t("Exported {name}", { name }));
  playSystemSound("done");
}

function setThemeFromUser(mode, anchor) {
  if (normalizeTheme(mode) === ui.theme) return persistSettings();
  changeWithWave(els.app, () => {
    applyTheme(mode);
    persistSettings();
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
  applyLanguage(language);
  renderChoiceAgain("data-language-choice", language);
  redrawPowerScreen();
}

// The gallery shows how a new look spreads: the other theme comes and goes again.
// It is not stored, and a theme chosen meanwhile stays.
let showingChange = false;
async function showLookChange(anchor) {
  if (showingChange) return;
  showingChange = true;
  const before = ui.theme;
  const other = before === "dark" ? "light" : "dark";
  const calm = prefersReducedMotion();
  await changeWithWave(els.app, () => applyTheme(other), { anchor, calm });
  await new Promise((resolve) => window.setTimeout(resolve, 500));
  if (ui.theme === other) await changeWithWave(els.app, () => applyTheme(before), { anchor, calm });
  showingChange = false;
}

// Takes the place of the notifications while the controls are edited.
function renderControlGallery() {
  return `<section class="control-notifications">
    ${popupTitle({ title: t("Controls") })}
    <div class="control-gallery">
      <div class="control-gallery-grid" role="group" aria-label="${escapeHtml(t("Controls"))}">
        ${State.CUSTOMIZABLE_CONTROLS.map((id) => {
          const meta = customControlMeta(id);
          return `<button class="gallery-control" type="button" data-edit-control="${id}" data-edit-scope="gallery" title="${escapeHtml(t("Click to add to the Control Center, Shift-click for the status bar"))}"><span class="gallery-icon">${svgIcon(meta.icon)}</span><span>${escapeHtml(meta.label)}</span></button>`;
        }).join("")}
      </div>
      <p>${escapeHtml(t("Drag controls to the status bar or the Control Center, and drag them there to rearrange. Drag one out, or press −, to remove it."))} ${escapeHtml(t("The parts of the status bar can be dragged to another place too."))}</p>
      <div class="gallery-links" role="group" aria-label="${escapeHtml(t("Status bar"))}">${Object.entries(STATUS_LINK_META).map(([id, { label }]) => `<div><span>${escapeHtml(t(label))}</span>${statusLinkToggle(id)}</div>`).join("")}</div>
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
      { duration: pace("move"), delay: index * 40, easing: curve("apple"), fill: "backwards" },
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
      { duration: pace("move"), easing: curve("apple") },
    );
  }
}

function setCustomization(next) {
  ui.customization = next;
  persistSettings();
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
      editedControls().get(`${area}:${id}`)?.animate([{ transform: "none" }, { transform: "scale(1.14)" }, { transform: "none" }], { duration: pace("move"), easing: curve("apple") });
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
        { duration: pace("short"), easing: curve("apple"), fill: "forwards" },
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

// The tiling adjustments act on the whole layout of the active workspace,
// never on a single window.
function activeTiledLayout() {
  const layout = ui.tilingLayout;
  return layout && layout.columns.length && !state.showDesktop ? layout : null;
}

function renderTilingDetail() {
  const stacking = State.getWorkspaceLayout(state, state.activeWorkspaceId) === "stacking";
  const layout = stacking ? null : activeTiledLayout();
  const widths = TILING_WIDTH_PRESETS.map((preset) => {
    const width = layout ? tilingPresetWidth(preset.value, layout) : 0;
    const active = Boolean(layout) && layout.widths.every((current) => Math.abs(width - current) < 2);
    return { text: t(preset.label), active, disabled: !layout, attrs: { "data-tiling-width": preset.value } };
  });
  const workspace = State.getWorkspaceById(state, state.activeWorkspaceId);
  const name = workspace ? workspaceName(workspace.name) : "";
  const summary = stacking
    ? t("{name} · Stacking", { name })
    : layout
      ? t("{name} · {count} columns", { name, count: layout.columns.length })
      : t("No tiled windows");
  return popupCard({
    icon: "columns",
    title: t("Tiling"),
    note: summary,
    body: popupRow({ label: t("Width of all columns"), wide: true, control: segment({ label: t("Width of all columns"), options: widths }) })
      + popupRow({ label: t("Window gap"), control: slider({ label: t("Window gap"), value: ui.tilingGap, max: 24, unit: "px", attrs: { "data-tiling-gap": true } }) })
      + popupRow({ label: t("Stacking layout"), control: switchButton({ label: t("Stacking layout"), on: stacking, attrs: { "data-tiling-stacking": true } }) }),
    actions: pushButton({ label: t("Reset sizes"), attrs: { "data-tiling-reset": true, disabled: stacking } }),
  });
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
    const isVolume = controlId === "volume";
    const on = !isVolume || ui.control.volume > 0;
    return popupCard({
      icon: levelIcon(controlId),
      on,
      title: t(isVolume ? "Volume" : "Brightness"),
      note: on ? t("System level") : t("Muted"),
      control: isVolume ? switchButton({ label: t("Volume"), on, attrs: { "data-detail-toggle": controlId } }) : "",
      body: levelSliderMarkup(controlId),
    });
  }
  if (controlId === "battery") {
    return popupCard({
      icon: "battery",
      title: t("Battery"),
      note: t("86% · Discharging (mock)"),
      body: '<div class="control-battery-meter" aria-hidden="true"><i style="width:86%"></i></div>',
      actions: ui.popover?.data?.inside ? "" : pushButton({ label: t("Open Control Center"), attrs: { "data-detail-open-control": true } }),
    });
  }
  const meta = SYSTEM_CONTROLS[controlId];
  if (!meta) return "";
  const on = Boolean(meta.isOn());
  return popupCard({ icon: meta.icon, on, title: t(meta.label), note: meta.status(on), control: switchButton({ label: t(meta.label), on, attrs: { "data-detail-toggle": controlId } }), hint: t(meta.note) });
}

function renderChoiceDetail({ label, icon, value, choices, pick, hint }) {
  return popupCard({ icon, title: t(label), note: value(), body: optionList({ label: t(label), options: choices().map(([id, text, active]) => ({ text, active, attrs: { [pick]: id } })) }), ...(hint && { hint: t(hint) }) });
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
    part.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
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
  const card = els.popover.querySelector(".popup-card");
  const to = card.getBoundingClientRect();
  card.animate(
    [{ opacity: 0, transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { opacity: 1, transform: "none" }],
    { duration: pace("move"), easing: curve("apple") },
  );
}

function toggleControlState(controlId) {
  if (controlId === "volume") {
    if (ui.control.volume > 0) {
      ui.control.lastVolume = ui.control.volume;
      ui.control.volume = 0;
    } else {
      ui.control.volume = ui.control.lastVolume || 100;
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

// Which parts an open popup of the clock or the island shows: "all" while they
// are joined, otherwise the one that was pressed.
function islandScope() {
  if (ui.customization.links.island) return "all";
  return ui.popover?.anchor === els.statusIsland ? "island" : "clock";
}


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
        duration: pace("move"),
        easing: curve("spring"),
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
    duration: pace("short"),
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
  const visible = islandVisible() && ui.customization.links.island;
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
  const left = timeLeft(ui.timer.seconds);
  document.querySelectorAll("[data-timer-display]").forEach((element) => {
    element.textContent = left;
  });
  document.querySelectorAll("[data-timer-ring]").forEach((ring) => {
    ring.classList.toggle("is-running", running);
    ring.style.setProperty("--left", timerShare(ui.timer).toFixed(4));
    ring.querySelector("[data-timer-ends]").textContent = endsText(ui.timer);
  });
  const timerProgress = (timerShare(ui.timer) * 360).toFixed(1);
  document.querySelectorAll(".widget-timer").forEach((element) => {
    element.classList.toggle("is-running", running);
    const ring = element.querySelector(".widget-timer-ring");
    if (ring) ring.style.setProperty("--timer-progress", `${timerProgress}deg`);
    const stateLabel = element.querySelector("[data-timer-state-label]");
    if (stateLabel) stateLabel.textContent = running ? t("Running") : t("Stopped");
  });
  if (els.islandTimer) els.islandTimer.textContent = left;
  document.querySelectorAll("[data-timer-action]").forEach((element) => {
    element.setAttribute("aria-label", running ? t("Stop timer") : t("Start timer"));
    const icon = element.querySelector("[data-timer-toggle-icon]");
    if (icon) icon.innerHTML = svgIcon(running ? "pause" : "play");
    const label = element.querySelector("[data-timer-toggle-label]");
    if (label) label.textContent = running ? t("Stop") : t("Start");
    element.classList.toggle("is-running", running);
  });
}

function syncSystemUI() {
  askForTitles();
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
  const wanted = placement?.side || group?.side || "right";
  const side = State.hasShelf(state, wanted) || state.shelves === "none" ? wanted : state.shelves;
  // Shelves that are put away are behind the edge of the screen.
  const hidden = state.shelves === "none";
  const shelfRect = document.querySelector(`.shelf-${side}`)?.getBoundingClientRect();
  const targetX = hidden ? (side === "left" ? 0 : window.innerWidth) : shelfRect ? shelfRect.left + shelfRect.width / 2 : side === "left" ? 80 : window.innerWidth - 80;
  const placedElement = group ? document.querySelector(`.shelf-group[data-group-id="${group.id}"]`) : null;
  const followingGroup = () => shelfVisibleGroups(state.activeWorkspaceId, side).find((other) => other.order > group.order)?.id;
  const targetY = hidden ? window.innerHeight / 2 : placedElement
    ? placedElement.getBoundingClientRect().top + shelfGroupMetrics(placedElement).anchor
    : shelfLandingY(side, placement ? placement.before : group && followingGroup());
  const dx = targetX - (rect.left + rect.width / 2);
  const dy = targetY - (rect.top + rect.height / 2);
  const duration = prefersReducedMotion() ? 0 : pace("move");
  if (showsFrames()) jumpFrames(els.app, rect, { left: targetX - 40, top: targetY - 25, width: 80, height: 50 });
  if (setMoves("bar") && duration) flyBar(els.app, element, rect, { left: targetX - 60, top: targetY - 15, width: 120 }, { duration, easing: curve("apple") });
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

// Closing plays a quick fade/shrink in place before the state
// transition commits, so the window does not just vanish.
// Roughly how long the spring takes to settle after leaving maximize.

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
  // The details of the app go with its last window.
  const going = State.closesWith(state, windowId);
  for (const id of going) {
    ui.minimizing.add(id);
    const leaving = windowEls.get(id);
    if (!leaving) continue;
    leaving.classList.add("is-closing");
    leaving.style.pointerEvents = "none";
    leaving.style.transformOrigin = "center center";
    void leaving.offsetWidth;
    leaving.style.transform = "var(--leave-window)";
    leaving.style.opacity = "0";
  }
  window.setTimeout(() => {
    for (const id of going) ui.minimizing.delete(id);
    if (!state.windows[windowId]?.open) return;
    commit(State.closeWindow(state, windowId));
  }, pace("short"));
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
          return workspaceSlot({
            number: index + 1,
            active,
            dynamic: workspace.dynamic,
            className: [fadeLeft && "is-edge-faded-left", fadeRight && "is-edge-faded-right"].filter(Boolean).join(" "),
            attrs: { "data-workspace-id": workspace.id, "aria-label": workspaceName(workspace.name), title: workspaceName(workspace.name), "aria-pressed": String(active) },
          });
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

function focusedOnBar() {
  const focused = State.getFocusedWindow(state);
  return !state.showDesktop && focused?.open && focused.workspaceId === state.activeWorkspaceId ? focused : null;
}

function focusedAppMarkup() {
  const focused = focusedOnBar();
  if (state.showDesktop) return focusedAppLabel(`<span class="focused-app-icon desktop-icon">${svgIcon("desktop")}</span>`, t("Show Desktop"));
  if (focused) {
    const app = chromeOf(focused);
    const maximized = state.maximizedWindowId === focused.id;
    const title = windowTitle(focused.title);
    // The name always opens the app's menu; the other menu styles add to it.
    const limLabels = app?.supportsMenu && app?.lim?.length ? app.lim : ["Window"];
    const showsMenus = state.appMenuMode === "statusbar" || (maximized && state.appMenuMode === "lim");
    const controls = maximized && buttonGroups(buttonLayout(app)).flat().length
      ? `<div class="window-controls statusbar-window-controls">
          ${buttonGroups(buttonLayout(app)).flat().map((name) => windowButton({ name, label: t(name === "maximize" ? "Restore window" : BUTTON_NAMES[name]), content: name === "maximize" ? svgIcon("restore") : undefined, attrs: { "data-status-win-action": name } })).join("")}
        </div>`
      : "";
    return `
        ${(maximized || !ui.frame.titlebar) && !app?.csd && windowEls.get(focused.id)?.querySelector(".window-body > .content > aside") ? sidebarToggle(windowEls.get(focused.id).classList.contains("is-sidebar-open")) : ""}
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
  }
  return focusedAppLabel(`<span class="focused-app-icon desktop-icon">${svgIcon("grid")}</span>`, t("Desktop"));
}

function renderFocusedApp() {
  els.focusedApp.innerHTML = focusedAppMarkup();
  const focused = focusedOnBar();
  if (focused) watchDrawer(windowEls.get(focused.id));
  showBarSamples();
}

// Without a title bar the button for the sidebar is in the status bar, as long as the window
// in use is too narrow to show its sidebar beside the page.
let watchedDrawer = null;
const drawerWatch = new ResizeObserver(showDrawerButton);
function showDrawerButton() {
  const aside = watchedDrawer?.querySelector(".window-body > .content > aside");
  els.focusedApp.querySelector(".sidebar-toggle")?.classList.toggle("is-needed", isDrawer(aside));
}

function watchDrawer(element) {
  if (element !== watchedDrawer) {
    drawerWatch.disconnect();
    watchedDrawer = element;
    if (element) drawerWatch.observe(element);
  }
  showDrawerButton();
}

// The icon with the title or the name, or only one of the three (Settings ›
// Status bar).
// The first part is where the window controls of a maximized window appear.
const APP_NAME_DISPLAYS = ["full", "app", "title", "name", "icon"];
function focusedAppLabel(icon, title, name = title) {
  const display = ui.appNameDisplay;
  const text = `<span class="focused-app-title">${escapeHtml(["app", "name"].includes(display) ? name : title)}</span>`;
  if (display === "icon") return `<span class="focused-app-zone">${icon}</span>`;
  if (["title", "name"].includes(display)) return `<span class="focused-app-zone is-text">${text}</span>`;
  return `<span class="focused-app-zone">${icon}</span>${text}`;
}

// ---------- Places in the status bar ----------
const STATUS_PART_META = {
  workspaces: { label: "Workspaces", icon: "spaces" },
  app: { label: "App name", icon: "window" },
  clock: { label: "Clock", icon: "clock" },
  island: { label: "Dynamic Island", icon: "music" },
  tray: { label: "Task tray", icon: "wifi" },
  notices: { label: "Notification Center", icon: "bell" },
  control: { label: "Control Center", icon: "slidersVertical" },
};

const STATUS_LINK_META = {
  island: { label: "Join clock and Dynamic Island", note: "Music and the timer sit on both sides of the clock and open together with it." },
  center: { label: "Join Notification Center and Control Center", note: "One button opens both, side by side." },
};

// A joined part has no place of its own.
const isJoined = (part) => Object.entries(State.STATUS_LINKS).some(([id, link]) => link.part === part && ui.customization.links[id]);

const statusLinkToggle = (id) => switchButton({ label: t(STATUS_LINK_META[id].label), on: ui.customization.links[id], attrs: { "data-status-link": id } });

// Shows the parts one by one or joined.
function applyStatusLinks() {
  const { island, center } = ui.customization.links;
  if (island === !els.statusIsland.hidden) {
    els.statusIsland.hidden = island;
    if (island) {
      els.islandClockButton.before(els.islandMediaPill);
      els.islandClockButton.after(els.islandTimerPill);
    } else els.statusIsland.append(els.islandMediaPill, els.islandTimerPill);
    relabel(els.islandClockButton, island ? "Open clock and media details" : "Calendar and clock");
  }
  els.noticesButton.hidden = center;
  relabel(els.controlCenterButton, center ? "Control center and notifications" : "Control Center");
  els.app.classList.toggle("is-island-split", !island);
  els.app.classList.toggle("is-center-split", !center);
  updateIslandVisibility();
  for (const toggle of document.querySelectorAll("[data-status-link]")) {
    const on = ui.customization.links[toggle.dataset.statusLink];
    toggle.classList.toggle("is-on", on);
    toggle.setAttribute("aria-checked", String(on));
  }
  for (const button of document.querySelectorAll("[data-status-place]")) {
    button.disabled = isJoined(button.dataset.statusPlace.split(":")[0]);
    button.closest(".setting-row").classList.toggle("is-unavailable", button.disabled);
  }
}

function relabel(element, key) {
  element.dataset.i18nAriaLabel = key;
  element.dataset.i18nTitle = key;
  element.setAttribute("aria-label", t(key));
  element.title = t(key);
}

function setStatusLink(id, on) {
  ui.customization = State.normalizeCustomization({ ...ui.customization, links: { ...ui.customization.links, [id]: on } });
  setStatusLayout(ui.customization.status);
}

const statusPart = (part) => els.statusbar.querySelector(`[data-status-part="${part}"]`);

// Puts the parts where the layout has them; they glide there.
function applyStatusLayout(layout = ui.customization.status) {
  const parts = State.STATUS_PARTS.map((part) => statusPart(part));
  const before = parts.map((element) => element.getBoundingClientRect());
  applyStatusLinks();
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
    if (before[index].width && Math.abs(by) > 1) element.animate([{ translate: `${by}px 0` }, { translate: "0 0" }], { duration: pace("move"), easing: curve("apple") });
  });
}

function setStatusLayout(status) {
  ui.customization = { ...ui.customization, status };
  persistSettings();
  applyStatusLayout();
  for (const button of document.querySelectorAll("[data-status-place]")) {
    const [part, zone] = button.dataset.statusPlace.split(":");
    markActive(button, status[zone].includes(part));
  }
}

function markActive(button, active) {
  button.classList.toggle("is-active", active);
  button.setAttribute(button.hasAttribute("aria-checked") ? "aria-checked" : "aria-pressed", String(active));
}

function setAppNameDisplay(display) {
  ui.appNameDisplay = APP_NAME_DISPLAYS.includes(display) ? display : "full";
  renderFocusedApp();
  for (const button of document.querySelectorAll("[data-app-name-display]")) markActive(button, button.dataset.appNameDisplay === ui.appNameDisplay);
}

// The button at the right end of the status bar that shows the desktop: with a picture, or only a light
// under the pointer. "auto" leaves it to the Visual Set.
const DESKTOP_BUTTONS = [["auto", "Automatic"], ["always", "Always"], ["never", "Never"]];
function setDesktopButton(value) {
  ui.desktopButton = DESKTOP_BUTTONS.some(([id]) => id === value) ? value : "auto";
  els.app.classList.toggle("has-desktop-button", ui.desktopButton === "always" || (ui.desktopButton === "auto" && hasDesktopButton()));
  for (const button of document.querySelectorAll("[data-desktop-button]")) markActive(button, button.dataset.desktopButton === ui.desktopButton);
}

// What lies behind the thumbnails of a shelf. "auto" leaves it to the Visual Set.
const SHELF_GROUNDS = [["auto", "Automatic"], ["always", "Always"], ["never", "Never"]];
function setShelfGround(value) {
  ui.shelfGround = SHELF_GROUNDS.some(([id]) => id === value) ? value : "auto";
  els.app.classList.toggle("has-shelf-ground", ui.shelfGround === "always" || (ui.shelfGround === "auto" && hasShelfGround()));
  for (const button of document.querySelectorAll("[data-shelf-ground]")) markActive(button, button.dataset.shelfGround === ui.shelfGround);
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
      const behind = others.findIndex((other) => {
        // offsets do not see the parts that are still gliding
        const { offsetWidth, offsetLeft } = statusPart(other);
        return offsetWidth && offsetLeft + offsetWidth / 2 >= x;
      });
      const next = State.joinStatusParts(State.placeStatusPart(layout, part, zone, behind < 0 ? Infinity : behind), ui.customization.links);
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
    element.animate([{ top: `${shift}px` }, { top: "0px" }], { duration: pace("move"), easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
}

function renderShelves() {
  els.app.dataset.shelves = state.shelves || "both";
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
      const { focusId, folder } = ui.shelfClipboard;
      if (!group) container.innerHTML = "";
      else container.innerHTML = folder ? renderShelfFolderView(group, state.clipboards[focusId], folder.trail) : renderShelfClipboardView(group, focusId);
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
    ${backButton({ label: t("Back to shelf"), shape: "bare", className: "shelf-clipboard-back", attrs: { "data-close-shelf-clipboard": true } })}
    <div class="shelf-clipboard-items">
      ${clipboards
        .map((clip) => {
          const text = clipText(clip);
          const image = clipboardImageUrl(clip);
          return `<button class="shelf-clipboard-item ${clip.id === focusClipboardId ? "is-focused" : ""}${image ? " has-image" : ""}" type="button" data-shelf-clipboard-item="${clip.id}" style="--clip-color:${clip.color}">
            ${image ? `<img class="shelf-clipboard-thumb" src="${escapeHtml(image)}" alt="" draggable="false" />` : clipKindIcon(clip)}
            <span class="shelf-clipboard-item-body"><strong>${escapeHtml(text.title)}</strong><small>${escapeHtml(text.preview)}</small></span>
            ${isFolder(clip.kind) ? svgIcon("chevronRight", "shelf-folder-go") : ""}
          </button>`;
        })
        .join("")}
    </div>
  </div>`;
}

// The contents of a folder on a shelf, in the look of the clipboard list.
// `trail` are the names of the folders gone into from it.
function renderShelfFolderView(group, clip, trail) {
  const names = [clipText(clip).title, ...trail.map((name) => t(name))];
  const entries = folderAt(joinPath(clip.detail, ...trail));
  const crumbs = names.map((name, level) =>
    level === names.length - 1
      ? `<strong aria-current="location">${escapeHtml(name)}</strong>`
      : `<button type="button" data-shelf-folder-level="${level}" title="${escapeHtml(name)}">${escapeHtml(name)}</button>${svgIcon("chevronRight")}`,
  );
  const items = (entries || []).map(({ name, kind, icon, count, size }) => {
    const folder = kind === "folder";
    return `<button class="shelf-clipboard-item" type="button" data-shelf-folder-item="${escapeHtml(name)}" data-kind="${kind}" style="--clip-color:${folder ? "#ffd166" : "#8fc7ff"}">
      <span class="clip-kind-icon">${svgIcon(icon)}</span>
      <span class="shelf-clipboard-item-body"><strong><middle-name>${escapeHtml(folder && hasLocalName(joinPath(clip.detail, ...trail, name)) ? t(name) : name)}</middle-name></strong><small>${escapeHtml(folder ? t("{count} items", { count }) : size)}</small></span>
      ${folder ? svgIcon("chevronRight", "shelf-folder-go") : ""}
    </button>`;
  });
  return `<div class="shelf-clipboard-view is-folder" data-clipboard-group="${group.id}">
    <div class="shelf-folder-head">
      ${backButton({ label: t("Back"), shape: "bare", className: "shelf-clipboard-back", attrs: { "data-close-shelf-clipboard": true } })}
      <nav class="shelf-folder-path" aria-label="${escapeHtml(t("Folder"))}">${crumbs.join("")}</nav>
    </div>
    <div class="shelf-clipboard-items">${items.join("") || `<p class="shelf-folder-note">${escapeHtml(t(entries ? "This folder is empty" : "The contents of this folder cannot be read here"))}</p>`}</div>
  </div>`;
}

// Goes to another level of the folder on the shelf; without a trail back to
// the list of clipboards.
function browseShelfFolder(trail, fromList = ui.shelfClipboard.folder?.fromList) {
  const view = ui.shelfClipboard;
  const scroll = shelfScrollFor(view.side);
  const forward = trail && trail.length >= (view.folder?.trail.length ?? 0);
  const hadFocus = scroll.contains(document.activeElement);
  view.folder = trail ? { trail, fromList } : null;
  renderShelves();
  scroll.scrollTop = 0;
  updateShelfFade(scroll);
  if (hadFocus) scroll.querySelector("[data-close-shelf-clipboard]")?.focus({ preventScroll: true });
  if (prefersReducedMotion()) return;
  scroll.querySelector(".shelf-clipboard-items")?.animate(
    [{ opacity: 0, transform: `translateX(${forward ? 22 : -22}px)` }, { opacity: 1, transform: "none" }],
    { duration: pace("short"), easing: curve("apple") },
  );
}

function leaveShelfFolder() {
  const { trail, fromList } = ui.shelfClipboard.folder;
  if (trail.length) browseShelfFolder(trail.slice(0, -1));
  else if (fromList) browseShelfFolder(null);
  else closeShelfClipboard();
}

function openShelfClipboard(groupId, focusClipboardId = null, folder = null) {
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
    folder,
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
  let noticeCount = 0;
  const paths = [];
  for (const item of group.items) {
    if (item.type === "window") {
      const win = state.windows[item.id];
      if (win && !widgetIds.has(win.id) && !apps.includes(win.appId)) {
        apps.push(win.appId);
      }
    } else if (item.type === "clipboard") {
      const clip = state.clipboards[item.id];
      if (clip?.kind === "notice") noticeCount += 1;
      else if (isPath(clip?.kind)) paths.push(clip);
      else clipboardCount += 1;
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
    // Files and folders have a badge that shows what they are,
    paths.length
      ? `<button class="group-clipboard-icon is-paths" type="button" data-group-clipboard-open="${group.id}" title="${escapeHtml(paths.length > 1 ? t("Files and folders") : clipText(paths[0]).title)}">${svgIcon(pathsIcon(paths))}${paths.length > 1 ? `<b>${paths.length}</b>` : ""}</button>`
      : "",
    // and notifications have one of their own.
    noticeCount
      ? `<button class="group-clipboard-icon is-notices" type="button" data-group-clipboard-open="${group.id}" title="${escapeHtml(t("Notifications"))}">${svgIcon("bell")}${noticeCount > 1 ? `<b>${noticeCount}</b>` : ""}</button>`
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
  return clip ? renderClipCard(clip, index, group.id, selectedClass + enteringClass) : "";
}

function renderClipCard(clip, index, groupId, classes = "") {
  const text = clipText(clip);
  const image = clipboardImageUrl(clip);
  return `<article class="shelf-card shelf-card-clip${image ? " has-image" : ""}${classes}" style="--stack-index:${index};--clip-index:${index};--clip-color:${clip.color}" data-item-kind="clipboard" data-item-id="${clip.id}" data-group-id="${groupId}" tabindex="0" role="button" aria-label="${escapeHtml(t(clip.kind === "notice" ? "Open {name}" : "Open clipboard {name}", { name: text.title }))}">
    ${image ? `<img class="clip-card-image" src="${escapeHtml(image)}" alt="" draggable="false" />` : ""}
    <div class="clip-card">
      <div class="clip-card-top">
        ${clipKindIcon(clip)}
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
        <span><strong data-player-title>${escapeHtml(t(track.title))}</strong><small data-player-subtitle>${escapeHtml(trackSubtitle(track))}</small></span>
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
  if (win.content === "clock") {
    return `<div class="widget widget-timer ${ui.timer.running ? "is-running" : ""}">
      <span class="widget-kicker">${escapeHtml(t("TIMER"))}</span>
      <div class="widget-timer-row">
        <div class="widget-timer-ring" style="--timer-progress:${(timerShare(ui.timer) * 360).toFixed(1)}deg" aria-hidden="true">
          <span class="widget-timer-ring-inner">${svgIcon("timer")}</span>
        </div>
        <div class="widget-timer-info">
          <strong data-timer-display>${timeLeft(ui.timer.seconds)}</strong>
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

let windowSwitcher = null;

// A window in the switcher: how it looks, its app and its title
function switcherCard(win) {
  const app = APPS[win.appId];
  const title = windowTitle(win.title);
  const size = ui.windowDisplaySizes.get(win.id) || win;
  const { width, height } = fitThumbnailDimensions(size.width, size.height);
  return `<div class="switcher-card" role="option" aria-selected="false" aria-label="${escapeHtml(`${appName(win.appId)}: ${title}`)}">
    <span class="switcher-thumb" aria-hidden="true"><span style="width:${width}px;height:${height}px">${renderShelfThumb(win, app)}</span></span>
    <span class="switcher-name">${appIcon(win.appId)}<span>${escapeHtml(title)}</span></span>
  </div>`;
}

function switcherGroupTitle({ id, side, place }) {
  if (!id) return t("Open windows");
  return state.shelves === "none" ? t("Group") : t(side === "left" ? "Left group {place}" : "Right group {place}", { place });
}

// The windows by group, the open ones first
function switcherMarkup() {
  const groups = State.getSwitcherGroups(state);
  if (!groups.length) return `<p class="switcher-none">${escapeHtml(t("No windows in this workspace"))}</p>`;
  return groups.map((group) => {
    const title = escapeHtml(switcherGroupTitle(group));
    return `<div class="switcher-group" role="group" aria-label="${title}"><span class="switcher-title" aria-hidden="true">${title}</span><div>${group.windows.map(switcherCard).join("")}</div></div>`;
  }).join("");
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
    messages: `<div class="mini-messages"><i></i><i></i><i></i></div>`,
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
const SHELF_GROUND_GAP = 24; // with something behind them, whose lines need room; styles.css has the same
const GROUP_FOOTER_MAX_APPS = 5;
const SHELF_STACK_MAX_CARDS = 4;
const SHELF_GROUP_GAP_MAX = 28;
const SHELF_PEEK_FRACTION = 0.4;

function fitShelfGroupGap(scroll) {
  const list = scroll.querySelector(".shelf-groups");
  const groups = list ? [...list.querySelectorAll(":scope > .shelf-group")] : [];
  if (!list || groups.length < 2) {
    if (list) for (const name of ["gap", "--group-gap"]) list.style.removeProperty(name);
    return;
  }
  const heights = groups.map((group) => group.offsetHeight + (parseFloat(group.style.marginTop) || 0));
  const lead = groups[0].getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
  const available = scroll.clientHeight - lead;
  const least = els.app.classList.contains("has-shelf-ground") ? SHELF_GROUND_GAP : SHELF_GROUP_GAP;
  let gap = least;
  // Find the first group that crosses the bottom edge at the minimum gap and
  // widen the gaps above it until only SHELF_PEEK_FRACTION of it shows.
  let above = 0;
  for (let index = 0; index < heights.length; index += 1) {
    const bottom = above + heights[index] + index * least;
    if (bottom > available) {
      if (index > 0) {
        const wanted = (available - above - SHELF_PEEK_FRACTION * heights[index]) / index;
        gap = clamp(wanted, least, SHELF_GROUP_GAP_MAX);
      }
      break;
    }
    above += heights[index];
  }
  const value = `${Math.round(gap)}px`;
  if (list.style.gap !== value) list.style.gap = value;
  list.style.setProperty("--group-gap", value);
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
  if (!groups.length || list.querySelector(":scope > .shelf-group:hover")) return;
  const extents = groups.map(shelfGroupMetrics).map(({ above, below }) => ({ above: Math.round(above), below: Math.round(below) }));
  groups.forEach((group, index) => {
    const { above, below } = extents[index];
    // How far what it draws reaches past its box, for a tile behind it (.has-shelf-ground)
    group.style.setProperty("--drawn-above", `${above}px`);
    group.style.setProperty("--drawn-below", `${below}px`);
    const extra = index ? above + extents[index - 1].below : 0;
    if (extra) group.style.marginTop = `${extra}px`;
  });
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

const TILE_LAUNCHER_CLEARANCE = 6;
const PILL_GRIP_HALF_HEIGHT = 3;
// The grip sits this far below the centre of the pill hit area (CSS
// --pill-grip-drop), closer to the screen edge.
const PILL_GRIP_DROP = 8;
const TILE_STACK_ZONE_INSET = 0.22;
// The shelves sit that far in from the screen edges; keep in step with
// --shelf-edge-inset.
const SHELF_EDGE_INSET = 16;
const SHELF_KEEP_OUT = 6;

// What a shelf takes from the windows; a hidden one only leaves an edge.
function shelfOccupiedExtent(side) {
  return State.hasShelf(state, side) ? ui.bars.shelf + SHELF_EDGE_INSET : 2;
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

// Scenery Glass in the window lies still on the screen, so it needs to know the place.
function placeElement(element, x, y) {
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  tellGlass(element, x, y);
}

// Only the glass is told: a value on the window itself would be handed down to all that is in it, in every frame.
function tellGlass(element, x, y) {
  const glass = element.querySelector(":scope > .window-glass");
  glass?.style.setProperty("--at-x", `${x}px`);
  glass?.style.setProperty("--at-y", `${y}px`);
}

// Window geometry is animated by the spring engine (src/ui/motion.js) rather
// than CSS transitions, so interrupted moves keep their velocity.
const windowMotion = createMotion({
  spring: WINDOW_SPRING,
  apply(id, values) {
    const element = windowEls.get(id);
    if (!element) return;
    placeElement(element, values.x, values.y);
    element.style.width = `${values.width}px`;
    element.style.height = `${values.height}px`;
    if (element._growth) drawGrowth(element);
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

// A design without animations keeps the wallpaper still as well, until its movement is asked for:
// the wallpaper belongs to the user and not to the design.
function wallpaperRests() {
  if (setHas("animations")) return prefersReducedMotion();
  const moves = ui.wallpaperPlace === "desktop" ? ui.wallpaperMoves : screenMoves(ui.wallpaperPlace);
  return !moves || isSafeStart() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// `place` is where it moves: the gallery can have a setting of its own.
function prefersReducedMotion(place) {
  const own = Boolean(place?.closest?.("[data-own-theme]"));
  const { animations } = own ? galleryLook() : ui.display;
  return !animations || !(own ? withGallerySets(() => setHas("animations")) : setHas("animations")) || isSafeStart() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// The apps of other makers do not follow the design of the system: only the
// settings of the user calm them, not a Visual Set without animations.
function makersReducedMotion() {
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

// Whether windows come and go as a frame: the Visual Set has to do it, and nobody may
// have asked for less movement.
const showsFrames = () => hasFrames() && isDesktopShown() && ui.display.animations && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// `from` is the place of its card if it comes out of a shelf.
function playWindowEntry(element, from) {
  if (ui.designChanging) return; // It was there before.
  if (showsFrames()) {
    jumpFrames(els.app, from ?? els.launcherPill.getBoundingClientRect(), element.getBoundingClientRect());
    element.animate([{ opacity: 0 }, { opacity: 0 }], { duration: FRAMES_TAKE });
    return;
  }
  if (from && !prefersReducedMotion()) {
    const to = element.getBoundingClientRect();
    if (setMoves("bar")) {
      flyBar(els.app, element, from, to, { duration: pace("move"), easing: curve("apple") });
      element.animate([{ opacity: 0 }, { opacity: 0 }], { duration: pace("move") });
      return;
    }
    const middle = (rect) => [rect.left + rect.width / 2, rect.top + rect.height / 2];
    const [[fromX, fromY], [toX, toY]] = [middle(from), middle(to)];
    // On its way it still lies over the card it comes from; only where it goes counts for
    // the shelf (updateShelfOcclusion).
    element.classList.add("is-from-shelf");
    const flight = element.animate(
      [{ transform: `translate(${fromX - toX}px, ${fromY - toY}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { transform: "none" }],
      { duration: pace("move"), easing: curve("apple") },
    );
    flight.onfinish = flight.oncancel = () => {
      element.classList.remove("is-from-shelf");
      scheduleShelfOcclusion();
    };
    return;
  }
  element.classList.remove("is-window-entering");
  void element.offsetWidth;
  element.classList.add("is-window-entering");
  window.setTimeout(() => element.classList.remove("is-window-entering"), pace("long") + 40);
}

// Where the windows that are about to open lie on a shelf now: Map of id → rectangle.
// Only those seen on the screen, as others come from nowhere.
function cardsOfOpening() {
  const opening = Object.values(state.windows).filter((win) => win.open && win.workspaceId === state.activeWorkspaceId && !windowEls.has(win.id));
  return new Map(opening.flatMap(({ id }) => {
    const rect = document.querySelector(`.shelf .shelf-card-window[data-item-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
    return rect?.width && rect.right > 0 && rect.left < window.innerWidth ? [[id, rect]] : [];
  }));
}

function renderWindows(cards = new Map()) {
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
      // Only now is it known whether it has a sidebar, for the button in the status bar.
      if (win.id === state.focusedWindowId) queueMicrotask(renderFocusedApp);
      askForTitles();
      els.windowLayer.append(element);
      created = true;
      if (win.content === "gallery") paintGalleryLook();
    }
    updateWindowElement(element, win, layout);
    if (created && win.open) {
      playWindowEntry(element, cards.get(win.id));
      if (win.content === "terminal" && state.focusedWindowId === win.id) {
        window.requestAnimationFrame(() => {
          $(".terminal-input", element)?.focus();
        });
      }
    }
  }
  endConsoles();
  refreshMonitors();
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
    let obscured = state.shelves === "none"; // put away, the edge of the screen shows it
    for (const win of visibleWindows) {
      if (win.id === draggingId) continue;
      const rects = [];
      if (state.maximizedWindowId === win.id) {
        rects.push({ x: 0, y: 0, width: window.innerWidth || 1440, height: window.innerHeight || 900 });
      } else {
        const element = windowEls.get(win.id);
        if (!element || element.classList.contains("is-desktop-hidden") || element.classList.contains("is-dragging-window")) continue;
        if (!element.classList.contains("is-from-shelf")) {
          const rect = element.getBoundingClientRect();
          rects.push({ x: rect.left, y: rect.top, width: rect.width, height: rect.height });
        }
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
// (not maximized) while a window overlaps and hides that side's shelf, or
// while the shelves are put away.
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

// The details of an app have none of its menus and no header of its own.
const chromeOf = (win) => (State.isAbout(win) ? { ...APPS[win.appId], csd: false, supportsMenu: false } : APPS[win.appId]);

// In a window too narrow for its sidebar (styles.css) this button is in the title
// bar, or in the status bar if there is none: where the title bar of a maximized window goes, and
// where all title bars are hidden. The page slides aside and shows the sidebar; choosing something in it, a
// press on the page or Escape brings the page back.
const sidebarToggle = (open = false) => toolButton({ icon: "menu", label: t("Sidebar"), shape: "bare", className: "sidebar-toggle", attrs: { "aria-expanded": String(open) } });

const sidebarToggleOf = (element) => [element.querySelector(".sidebar-toggle"), els.focusedApp.querySelector(".sidebar-toggle")].find((button) => button?.checkVisibility());

const isDrawer = (aside) => Boolean(aside) && getComputedStyle(aside).position === "absolute" && !aside.parentElement.matches(".is-rail");

let scrollbars = null;

function setSidebarOpen(element, open) {
  const aside = element.querySelector(".window-body > .content > aside");
  element.classList.toggle("is-sidebar-open", open);
  sidebarToggleOf(element)?.setAttribute("aria-expanded", String(open));
  if (!isDrawer(aside)) return;
  if (!open) scrollbars.leave(aside);
  if (open) (aside.querySelector('[aria-current="true"], [aria-selected="true"]') || aside.querySelector("button"))?.focus({ preventScroll: true });
  else if (aside.contains(document.activeElement)) sidebarToggleOf(element)?.focus({ preventScroll: true });
}

// Before the listeners of what is pressed
function handleSidebarPress(event) {
  const element = event.target.closest(".window");
  if (!element) return;
  if (event.target.closest(".sidebar-toggle")) {
    setSidebarOpen(element, !element.classList.contains("is-sidebar-open"));
    return;
  }
  if (!element.classList.contains("is-sidebar-open")) return;
  const aside = element.querySelector(".window-body > .content > aside");
  if (aside?.contains(event.target)) {
    if (event.target.closest('[data-sidebar-entry], [data-sidebar-hit], [data-browser-action="select"], [data-browser-action="new"]')) setSidebarOpen(element, false);
  } else if (event.target.closest(".window-body")) {
    if (isDrawer(aside)) {
      event.preventDefault();
      event.stopPropagation();
    }
    setSidebarOpen(element, false);
  }
}

function handleSidebarEscape(event) {
  const element = event.key === "Escape" && event.target.closest(".window.is-sidebar-open");
  if (!element || event.target.closest(".sidebar-search")?.querySelector("input")?.value) return;
  event.stopPropagation();
  setSidebarOpen(element, false);
}

// In a narrow window the title gives way to the buttons only as far as it has to: an empty part as wide as what the one side
// has more than the other balances the bar, and is the first to shrink (`.title-balance` in styles.css).
const titleBars = new ResizeObserver((entries) => {
  for (const bar of new Set(entries.map(({ target }) => target.closest(".titlebar")))) if (bar) balanceTitle(bar);
});

function keepTitleCentered(bar) {
  for (const part of [bar, ...bar.querySelectorAll(":scope > :is(.window-controls, .sidebar-toggle)")]) titleBars.observe(part);
}

function balanceTitle(bar) {
  const spacer = bar.querySelector(":scope > .title-balance");
  if (!spacer) return;
  const style = getComputedStyle(bar);
  const gap = parseFloat(style.columnGap) || 0;
  const parts = [...bar.querySelectorAll(":scope > :is(.window-controls, .sidebar-toggle)")].filter((part) => part.offsetWidth);
  const lead = Math.max(parseFloat(style.paddingLeft), ...parts.filter((part) => part.dataset.end !== "right").map((part) => part.offsetLeft + part.offsetWidth + gap));
  const trail = Math.max(parseFloat(style.paddingRight), ...parts.filter((part) => part.dataset.end === "right").map((part) => bar.clientWidth - part.offsetLeft + gap));
  const room = titleBalance(lead, trail, gap);
  spacer.style.setProperty("--room", `${Math.abs(room)}px`);
  spacer.classList.toggle("is-after", room > 0);
}

function createWindowElement(win) {
  const app = chromeOf(win);
  const limLabels = app?.supportsMenu && app?.lim?.length ? app.lim : ["Window"];
  const element = document.createElement("section");
  element.className = "window";
  element.dataset.windowId = win.id;
  element.dataset.appId = win.appId;
  // Apps by others have a look of their own, which the design leaves alone; some of them draw their own frame as well.
  element.classList.toggle("has-own-look", Boolean(APPS[win.appId]?.thirdParty));
  element.classList.toggle("is-branded", Boolean(APPS[win.appId]?.thirdParty && APPS[win.appId]?.csd));
  element.setAttribute("role", "dialog");
  element.setAttribute("aria-label", windowTitle(win.title));
  element.dataset.renderedLanguage = getLanguage();
  element.innerHTML = `
    <div class="window-glass" aria-hidden="true"><span class="window-scenery"><i></i><i></i><i></i></span></div>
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
      <div class="window-controls" data-end="left">
        ${["close", "minimize", "maximize"].map((name) => windowButton({ name, label: t(BUTTON_NAMES[name]), attrs: { "data-win-action": name } })).join("")}
      </div>
      ${app?.csd ? "" : sidebarToggle()}
      ${app?.csd ? `<div class="csd-header">${renderCsdHeader(win)}</div>` : `<span class="title-balance" aria-hidden="true"></span>${appMenuButton(win, windowTitle(win.title))}
      <div class="window-lim-menus" role="menubar" aria-label="${escapeHtml(t("Local integrated menu"))}">
        ${limLabels
          .map(
            (label) =>
              `<button class="lim-menu-button" type="button" role="menuitem" data-app-menu="${win.id}" data-lim-label="${escapeHtml(label)}">${escapeHtml(t(label))}</button>`,
          )
          .join("")}
      </div>`}
      <div class="window-controls" data-end="right"></div>
      <div class="window-controls" data-end="off"></div>
    </header>
    ${
      app?.supportsMenu && app?.lim?.length
        ? menuBar({ label: t("Menu bar"), items: app.lim.map((label) => ({ label: t(label), attrs: { "data-app-menu": win.id, "data-menubar": "true", "data-lim-label": label } })) })
        : ""
    }
    <div class="window-body">${renderWindowContent(win)}</div>`;
  if (app?.supportsMenu && app?.lim?.length) element.classList.add("has-menubar");
  if (app?.csd) element.classList.add("is-csd");
  placeButtons(element.querySelector(":scope > .titlebar"), buttonLayout(app));
  if (!app?.csd) keepTitleCentered(element.querySelector(":scope > .titlebar"));
  return element;
}


// Maximizing and restoring are one movement in two directions: `part` goes from 0 (the window in its place) to 1000
// (the whole screen) on a spring, which keeps its speed when the user changes their mind halfway. The place itself
// stays in left, top, width and height, so a tile may move meanwhile.
const growthMotion = createMotion({
  spring: WINDOW_SPRING,
  apply(id, { part }) {
    const element = windowEls.get(id);
    if (!element?._growth) return;
    element._growth.part = part;
    drawGrowth(element);
    scheduleShelfOcclusion();
  },
  read: (id) => ({ part: windowEls.get(id)?._growth?.part ?? 0 }),
});

const GROWING_PARTS = [".titlebar", ".window-menubar", ".window-body"];
const CORNERS_OF_BOX = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"];
const cornersOf = (element) => CORNERS_OF_BOX.map((name) => parseFloat(getComputedStyle(element)[name]) || 0);

// How far each part is from the edges of the window; null for one that is not shown
function measureParts(element) {
  const outer = element.getBoundingClientRect();
  return GROWING_PARTS.map((selector) => {
    const rect = element.querySelector(`:scope > ${selector}`)?.getBoundingClientRect();
    return rect?.width ? { top: rect.top - outer.top, right: outer.right - rect.right, bottom: outer.bottom - rect.bottom, left: rect.left - outer.left, height: rect.height } : null;
  });
}

// Call before `is-maximized` changes, and the returned function after it: the parts are measured in both looks.
function prepareGrowth(element, id, maximized) {
  const under = element._growth;
  const round = [element, element.querySelector(":scope > .window-glass"), element.querySelector(":scope > .window-body")];
  const first = under ? null : measureParts(element);
  let corners = under || !maximized ? null : round.map(cornersOf);
  return () => {
    if (!under) {
      const second = measureParts(element);
      corners ??= round.map(cornersOf);
      const [own, full] = maximized ? [first, second] : [second, first];
      element._growth = { part: maximized ? 0 : 1000, own, full, round, corners, parts: GROWING_PARTS.map((selector) => element.querySelector(`:scope > ${selector}`)) };
      element.classList.add("is-maximizing");
    }
    // In front of the other tiles on its way back
    element.classList.toggle("is-restoring", !maximized);
    drawGrowth(element);
    growthMotion.to(id, { part: maximized ? 1000 : 0 }, { onRest: () => endGrowth(element, id) });
  };
}

function drawGrowth(element) {
  const { part, own, full, round, corners, parts } = element._growth;
  const p = part / 1000;
  const { left, top, width, height } = element.style;
  const place = placeBetween({ x: parseFloat(left), y: parseFloat(top), width: parseFloat(width), height: parseFloat(height) }, { width: window.innerWidth, height: window.innerHeight }, p);
  for (const [name, value] of Object.entries(place)) element.style.setProperty(`--now-${name}`, `${value}px`);
  tellGlass(element, place.x, place.y);
  const at = (from, to) => `${from + (to - from) * p}px`;
  round.forEach((box, index) => box?.style.setProperty("border-radius", corners[index].map((corner) => at(corner, 0)).join(" "), "important"));
  parts.forEach((box, index) => {
    const [from, to] = [own[index], full[index]];
    if (!from) return;
    // A bar that a maximized window does not have goes to its upper edge and fades.
    const there = to ?? { top: 0, right: 0, left: 0, height: from.height };
    const body = box.matches(".window-body");
    const look = {
      position: "absolute",
      inset: `${at(from.top, there.top)} ${at(from.right, there.right)} ${body ? at(from.bottom, there.bottom) : "auto"} ${at(from.left, there.left)}`,
      height: body ? "auto" : at(from.height, there.height),
      ...(to ? {} : { display: "flex", opacity: String(Math.max(0, 1 - p * 2.2)), "pointer-events": "none" }),
    };
    for (const [name, value] of Object.entries(look)) box.style.setProperty(name, value, "important");
  });
}

function endGrowth(element, id) {
  const growth = element?._growth;
  if (!growth) return;
  growthMotion.stop(id);
  element._growth = null;
  element.classList.remove("is-maximizing", "is-restoring");
  for (const name of ["x", "y", "width", "height"]) element.style.removeProperty(`--now-${name}`);
  for (const box of growth.round) box?.style.removeProperty("border-radius");
  for (const box of growth.parts) for (const name of ["position", "inset", "height", "display", "opacity", "pointer-events"]) box?.style.removeProperty(name);
  tellGlass(element, parseFloat(element.style.left), parseFloat(element.style.top));
}

// The gallery can show itself as a window that is not in use.
const looksUnused = (win) => win.content === "gallery" && ui.gallery.unfocused;

function showFocus(element, win) {
  const focused = state.focusedWindowId === win.id && !looksUnused(win);
  element.dataset.material = looksUnused(win) ? "opaque" : State.getWindowMaterial(state, win.id);
  element.dataset.focused = String(focused);
  element.classList.toggle("is-focused", focused);
}

function updateWindowElement(element, win, layout) {
  element.classList.toggle("is-desktop-hidden", state.showDesktop);
  // Show Desktop: the window keeps its place, size and look while it fades.
  if (state.showDesktop && element.style.left !== "") return;
  const maximized = state.maximizedWindowId === win.id;
  const pinned = Boolean(win.pinned);
  const tiledPosition = layout?.positions.get(win.id) || null;
  const tiled = !pinned && Boolean(tiledPosition);
  showFocus(element, win);
  element.dataset.pinned = String(pinned);
  const wasTiled = element.classList.contains("is-tiled");
  const changes = element.classList.contains("is-maximized") !== maximized;
  const moves = element.style.left !== "" && !element.hidden && !prefersReducedMotion();
  if (!moves) endGrowth(element, win.id);
  const grow = changes && moves ? prepareGrowth(element, win.id, maximized) : null;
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
  // One that floats is where the pointer put it. Only when it leaves the tiles, or is still on its way, it glides.
  const held = ui.drag?.windowId === win.id;
  placeWindow(win.id, geometry, { immediate: held || (!tiled && !wasTiled && !windowMotion.isAnimating(win.id)) });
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
  } else {
    element.style.zIndex = String(State.getWindowZIndex(state, win, tiled));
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
    messages: renderMessagesContent,
    calendar: renderCalendarContent,
    settings: renderSettingsContent,
    help: renderHelpContent,
    blokk: renderBlokkContent,
    relay: renderRelayContent,
    tally: renderTallyContent,
    burger: renderBurgerContent,
    gallery: renderGalleryContent,
    winver: renderWinverContent,
    about: renderAboutContent,
    monitor: renderMonitorContent,
  };
  if (ownApps[win.content]) return ownApps[win.content].render(win);
  return (renderers[win.content] || renderNotesContent)(win);
}

// The entry of `entries` that is chosen in the sidebar of a window.
function sidebarEntry(win, entries) {
  // A window that nobody has used yet shows what its title says.
  const [, ...said] = win.title.split(" — ");
  const named = said.join(" — ");
  return entries.find((entry) => entry.id === ui.sidebar.get(win.id)) || (!ui.sidebar.has(win.id) && named && entries.find(({ label, title, name }) => (label ?? name ?? title) === named)) || entries[0];
}

// Puts what now belongs beside the sidebar there and returns the parts that are
// new. A part with `data-stays` is the same on every page, like the player of
// Pulse: it stays as it is, and only what is around it is replaced.
function replaceBesideSidebar(win, content) {
  const template = document.createElement("template");
  template.innerHTML = renderWindowContent(win);
  const [, ...parts] = template.content.querySelector(".content").children;
  if (win.content === "files" && content.children[1]) return refillFiles(content, parts);
  const old = content.children[1]?.querySelector(":scope > [data-stays]");
  const same = old && parts.length === 1 && parts[0].querySelector(`:scope > [data-stays="${old.dataset.stays}"]`);
  if (same) {
    const others = [...parts[0].children].filter((part) => part !== same);
    const after = others.filter((part) => same.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING);
    for (const part of [...old.parentElement.children]) if (part !== old) part.remove();
    old.before(...others.filter((part) => !after.includes(part)));
    old.after(...after);
    return others;
  }
  while (content.children.length > 1) content.lastElementChild.remove();
  content.append(...parts);
  return parts;
}

// Files: the bar with the way to the folder stays where it is, only the words in it change. What is in the folder is new and is returned.
function refillFiles(content, [main, pane]) {
  const shown = content.children[1];
  if (main.dataset.home) shown.dataset.home = main.dataset.home;
  else delete shown.dataset.home;
  const [bar, next] = [shown, main].map((part) => part.querySelector(":scope > .content-toolbar"));
  const beforeView = (part) => [...part.children].slice(0, [...part.children].findIndex((child) => child.matches(".files-view")));
  for (const part of beforeView(bar)) part.remove();
  bar.prepend(...beforeView(next));
  bar.querySelector("[data-file-preview]").disabled = next.querySelector("[data-file-preview]").disabled;
  next.remove();
  for (const part of [...shown.children]) if (part !== bar) part.remove();
  const parts = [...main.children];
  shown.append(...parts);
  while (content.children.length > 2) content.lastElementChild.remove();
  if (pane) content.append(pane);
  return parts.filter((part) => part.matches(".files-icons, .files-list"));
}

// Shows what belongs to a sidebar entry. The sidebar itself stays, only the
// part beside it is replaced.
function selectSidebarEntry(windowId, entryId) {
  const win = state.windows[windowId];
  const content = windowEls.get(windowId)?.querySelector(".window-body > .content");
  if (!win || !content || (content.querySelector(".is-active[data-sidebar-entry]")?.dataset.sidebarEntry === entryId && !ui.fileFolder.has(windowId))) return;
  ui.sidebar.set(windowId, entryId);
  ui.fileFolder.delete(windowId);
  if (win.content === "gallery") setGalleryZoom(null);
  if (win.content === "messages") setThreads(readThread(ui.messages, entryId));
  for (const row of content.querySelectorAll("[data-sidebar-entry]")) {
    const active = row.dataset.sidebarEntry === entryId;
    row.classList.toggle("is-active", active);
    if (active) row.setAttribute("aria-current", "true");
    else row.removeAttribute("aria-current");
  }
  const parts = replaceBesideSidebar(win, content);
  if (win.content === "messages") showLastMessage(content);
  if (!prefersReducedMotion()) {
    for (const part of parts) part.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
  }
}

// The page of a sidebar entry, for the search above it. The pages
// are drawn once for each search.
let sidebarPages = new Map();
let peeking = false; // while such a page is drawn

function sidebarPage(win, entryId) {
  const key = `${win.id}/${entryId}`;
  if (!sidebarPages.has(key)) {
    const [entry, folder] = [ui.sidebar.get(win.id), ui.fileFolder.get(win.id)];
    ui.sidebar.set(win.id, entryId);
    ui.fileFolder.delete(win.id);
    const template = document.createElement("template");
    peeking = true; // nothing may start or stop because of it
    template.innerHTML = renderWindowContent(win);
    peeking = false;
    if (entry === undefined) ui.sidebar.delete(win.id);
    else ui.sidebar.set(win.id, entry);
    if (folder !== undefined) ui.fileFolder.set(win.id, folder);
    sidebarPages.set(key, template.content);
  }
  return sidebarPages.get(key);
}

function searchSidebar(input) {
  const win = state.windows[input.closest(".window")?.dataset.windowId];
  const aside = input.closest("aside");
  if (!win || !aside) return;
  filterSidebar(aside, input.value, (id) => sidebarPage(win, id));
  markFound(aside.parentElement, input.value);
}

// What an item is called: folders of the user by their translated names, starters
// by the name of the app. The real name is in the tooltip and in the terminal.
function fileLabel({ name, path, app, kind, count }) {
  if (kind === "Application" && app) return t(APPS[app].name);
  return count !== undefined && hasLocalName(path) ? t(name) : name;
}

const fileSize = (file) => file.drive ? driveSpace(file.drive) : (isFolderItem(file) ? t("{count} items", { count: file.count }) : file.meta);

// A drive: how full it is belongs to its name, so it is a wide card.
function driveItem({ name, kind, drive, ...file }, selected) {
  const facts = ui.filesView === "list"
    ? `<middle-name class="file-name">${escapeHtml(name)}</middle-name><span>${escapeHtml(`${freeSpace(drive)} GB`)}</span><span>${escapeHtml(`${drive.size} GB`)}</span><span>${escapeHtml(t(kind))}</span>`
    : `<span class="drive-space"><strong>${escapeHtml(name)}</strong>${driveUsage(drive)}</span>`;
  return `<button class="file-item is-drive ${selected ? "is-active" : ""}" type="button" data-file="${escapeHtml(name)}" aria-pressed="${selected}" title="${escapeHtml(`${t(kind)} · ${drive.device}`)}">${fileIcon({ name, drive, ...file })}${facts}</button>`;
}

// One item of the Files app: a large icon over its name, or a row of details.
function fileItem(file, selected) {
  const { name, icon, kind, modified, app, art, to } = file;
  const label = fileLabel(file);
  if (file.drive) return driveItem(file, selected);
  const details = ui.filesView === "list" ? `<span>${escapeHtml(t(modified))}</span><span>${escapeHtml(fileSize(file))}</span><span>${escapeHtml(t(kind))}</span>` : "";
  const picture = app || art ? `<span class="file-art">${appIcon(app || art)}</span>` : fileIcon(file, { hidden: ui.filesHidden });
  const tags = tagsOf(ui.fileMarks, file.path);
  const title = [to ? `${name} → ${fullPath(to)}` : name, tags.length ? `${t("Tags")}: ${tags.map(entryLabel).join(", ")}` : ""].filter(Boolean).join("\n");
  return `<button class="file-item ${selected ? "is-active" : ""} ${to ? "is-link" : ""}" type="button" data-file="${escapeHtml(fileKey(file))}" aria-pressed="${selected}" title="${escapeHtml(title)}">${picture}<middle-name class="file-name">${escapeHtml(label)}</middle-name>${details}${tagDots(tags)}</button>`;
}

function loadFileMarks() {
  try {
    return restoreFileMarks(JSON.parse(window.localStorage.getItem(FILE_MARKS_STORAGE_KEY)));
  } catch {
    return fileMarksDefaults();
  }
}

const fileViews = () => [...favoriteViews(ui.fileMarks), ...FILE_VIEWS.filter(({ group }) => group !== "Favorites")];
const filesEntry = (win) => sidebarEntry(win, [...fileViews(), ...ui.fileMarks.tags]);
// What a user named is not translated.
const entryLabel = ({ label, own, id, path }) => (own || (path && path === id && !hasLocalName(path)) ? label : t(label));

function setFileMarks(marks) {
  // A window that shows a place which is no favorite any more stays in its folder.
  const kept = [...favoriteViews(marks), ...marks.tags].map(({ id }) => id);
  for (const id of windowEls.keys()) {
    const win = state.windows[id];
    if (win?.content !== "files") continue;
    const entry = filesEntry(win);
    if (entry.group && entry.group !== "Favorites" || kept.includes(entry.id)) continue;
    if (entry.path && !ui.fileFolder.has(id)) ui.fileFolder.set(id, entry.path);
    ui.sidebar.set(id, fileViews().find((view) => view.id === "home" && kept.includes("home"))?.id ?? "computer");
  }
  ui.fileMarks = marks;
  try {
    window.localStorage.setItem(FILE_MARKS_STORAGE_KEY, JSON.stringify(marks));
  } catch {
    // They then last as long as this page.
  }
  redrawFiles();
}

// All Files windows, with their sidebars where they were
function redrawFiles() {
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "files") continue;
    const at = element.querySelector(".files-sidebar .sidebar-list")?.scrollTop ?? 0;
    $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
    const list = element.querySelector(".files-sidebar .sidebar-list");
    if (list) list.scrollTop = at;
  }
}

// The menu of the sidebar of Files: what can be done with the entry `id`, if one is under the pointer, the favorites that were removed, and a new tag
function filesSidebarMenu(windowId, id) {
  const tag = ui.fileMarks.tags.find((entry) => entry.id === id);
  const view = fileViews().find((entry) => entry.id === id);
  const own = tag ? { label: t("Delete tag"), icon: "trash", danger: true, action: () => setFileMarks(removeTag(ui.fileMarks, id)) }
    : view?.group === "Favorites" ? { label: t("Remove from Favorites"), icon: "minus", action: () => setFileMarks(removeFavorite(ui.fileMarks, id)) }
      : view?.path ? favoriteItem(view.path) : null;
  const missing = missingPlaces(ui.fileMarks).map(({ id: place, label, icon }) => ({ label: t("Add “{name}”", { name: t(label) }), icon, action: () => setFileMarks(addFavorite(ui.fileMarks, place)) }));
  return [...(isTrash(view?.path) ? emptyTrashItem(windowId) : []), ...(own ? [own, null] : []), ...(missing.length ? [...missing, null] : []), { label: t("New tag…"), icon: "plus", action: () => startTag(windowId) }];
}

const emptyTrashItem = (windowId) => (thrownAway().length ? [{ label: t("Empty the trash…"), icon: "trash", danger: true, action: () => emptyTrash(windowId) }, null] : []);
const favoriteItem = (path, there = isFavorite(ui.fileMarks, path)) => ({ label: t(there ? "Remove from Favorites" : "Add to Favorites"), icon: there ? "minus" : "plus", action: () => setFileMarks((there ? removeFavorite : addFavorite)(ui.fileMarks, path)) });

// ---------- A new tag: its name and one of the colours, below the others ----------
function startTag(windowId, path = null) {
  ui.newTag = { windowId, path, color: TAG_COLORS[ui.fileMarks.tags.length % TAG_COLORS.length] };
  redrawFiles();
  const element = windowEls.get(windowId);
  if (isDrawer(element.querySelector(".files-sidebar"))) setSidebarOpen(element, true);
  const form = element.querySelector(".tag-form");
  form?.scrollIntoView({ block: "nearest" });
  form?.querySelector("input").focus({ preventScroll: true });
}

function endTag() {
  const { windowId } = ui.newTag;
  ui.newTag = null;
  redrawFiles();
  windowEls.get(windowId)?.querySelector(".files-sidebar .is-active")?.focus({ preventScroll: true });
}

function saveTag(name) {
  if (!name.trim()) return;
  const { path, color } = ui.newTag;
  // Under the translated name one that is there already is meant as well.
  const known = ui.fileMarks.tags.find((tag) => entryLabel(tag).toLowerCase() === name.trim().toLowerCase());
  const marks = known ? ui.fileMarks : addTag(ui.fileMarks, name, color);
  const tag = known ?? tagNamed(marks, name.trim().slice(0, TAG_LENGTH));
  const has = path && tagsOf(marks, path).some(({ id }) => id === tag.id);
  setFileMarks(path && !has ? toggleTag(marks, path, tag.id) : marks);
  endTag();
}

function tagFormMarkup() {
  return `<form class="tag-form">${textField({ label: t("Name of the tag"), attrs: { "data-tag-name": true, placeholder: t("Name of the tag"), maxlength: TAG_LENGTH } })}
    <div role="group" aria-label="${escapeHtml(t("Color"))}">${TAG_COLORS.map((color, index) => `<button class="tag-color" type="button" data-tag-color="${color}" style="--tag:${color}" aria-pressed="${color === ui.newTag.color}" aria-label="${escapeHtml(t("Color {number}", { number: index + 1 }))}"><i class="tag-dot"></i></button>`).join("")}</div>
    <div class="tag-form-end">${pushButton({ label: t("Cancel"), attrs: { "data-tag-cancel": true } })}${pushButton({ label: t("Add tag"), tone: "main", attrs: { "data-tag-save": true } })}</div></form>`;
}

const tagDots = (tags) => (tags.length ? `<i class="file-tags" aria-hidden="true">${tags.map(({ color }) => `<i class="tag-dot" style="--tag:${color}"></i>`).join("")}</i>` : "");
const fileKey = ({ key, name }) => key ?? name;

// Where a Files window is in the folders; null in a collection such as Recents.
const filesFolder = (win) => ui.fileFolder.get(win.id) || filesEntry(win).path || null;

// The items a Files window shows, each with its path.
function windowFiles(win) {
  const folder = filesFolder(win);
  if (folder) return filesAt(folder, { hidden: ui.filesHidden }) || [];
  const { id } = filesEntry(win);
  if (id === "drives") return driveItems({ hidden: ui.filesHidden });
  if (ui.fileMarks.tags.some((tag) => tag.id === id)) return taggedFiles(ui.fileMarks, id);
  return FILES.filter(({ views }) => views.includes(id)).map((file) => ({ ...file, path: filePath(file.name) }));
}

const windowFile = (windowId, name) => windowFiles(state.windows[windowId]).find((file) => fileKey(file) === name);

// Goes into a folder, or back out to the collection with null.
function openFileFolder(windowId, path) {
  const content = windowEls.get(windowId)?.querySelector(".content-files");
  if (!content) return;
  const before = filesFolder(state.windows[windowId]);
  if (path) ui.fileFolder.set(windowId, path);
  else ui.fileFolder.delete(windowId);
  ui.fileSelection.delete(windowId);
  ui.filePreview.delete(windowId);
  const hadFocus = content.contains(document.activeElement);
  const [list] = replaceBesideSidebar(state.windows[windowId], content);
  if (hadFocus) content.querySelector(".files-main [data-file], [data-files-back]")?.focus({ preventScroll: true });
  if (prefersReducedMotion()) return;
  const deeper = path && path.length > (before?.length ?? 0);
  list.animate([{ opacity: 0, transform: `translateX(${deeper ? 22 : -22}px)` }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
}

// One level up: to the folder around, or to the collection it was opened from.
function leaveFileFolder(windowId) {
  const win = state.windows[windowId];
  const folder = ui.fileFolder.get(windowId);
  if (!folder) return;
  const parent = folder.slice(0, folder.lastIndexOf("/")) || "/";
  const { id, path: start } = filesEntry(win);
  if (id === "drives") return openFileFolder(windowId, driveOf(folder).path === fullPath(folder) ? null : parent);
  openFileFolder(windowId, start ? (parent === start ? null : parent) : parent === filePath("").slice(0, -1) ? null : parent);
}

// What a double click does: folders open here, any other file in its app. What no app can
// show is previewed.
function openFile(windowId, file, point) {
  if (isFolderItem(file)) openFileFolder(windowId, file.path);
  else if (!openInApp(file)) showFilePreview(windowId, true, { point });
}

// Opens a file that is no folder in the app for it (file-apps.js); false if there is none.
function openInApp(file) {
  const appId = appForFile(file);
  if (!appId || (appId === "archiver" && !isArchive(cleanPath(file.path)))) return false;
  if (file.app) startApp(file.app);
  else if (file.sound) playSound(file.sound);
  else if (appId === "browser") openBrowserPage(`file:${file.path}`);
  else OPENERS[appId](file);
  return true;
}

// The window of an app, in front, with what `show` puts into it
function showInApp(appId, show) {
  const next = State.launchApp(state, appId);
  const id = next.focusedWindowId;
  if (next.windows[id]?.appId !== appId) return;
  show(id);
  commit(next);
  const body = windowEls.get(id)?.querySelector(".window-body");
  if (body) body.innerHTML = renderWindowContent(state.windows[id]);
  const tab = body?.querySelector(".code-tab.is-active");
  if (tab) tab.parentElement.scrollLeft = tab.offsetLeft;
  renderFocusedApp();
}
const keepOpened = (id, file) => ui.openFiles.set(id, withOpened(ui.openFiles.get(id), file));
const OPENERS = {
  code: (file) => showInApp("code", (id) => {
    keepOpened(id, file);
    ui.codeTab.set(id, file.path);
  }),
  notes: (file) => showInApp("notes", (id) => {
    keepOpened(id, file);
    ui.sidebar.set(id, file.path);
  }),
  photos: (file) => openOwnApp("photos", (win) => ownApps.photos.open(win, file)),
  player: (file) => openOwnApp("player", (win) => ownApps.player.open(win, file)),
  archiver: (file) => openOwnApp("archiver", (win) => ownApps.archiver.open(win, file)),
  // A track begins; a playlist is shown and begins with its first.
  music: (file) => {
    const list = file.track === undefined ? PLAYLISTS.findIndex(({ name }) => name === file.path.split("/").at(-2)) : TRACKS[file.track].playlist;
    if (list >= 0) showInApp("music", (id) => ui.sidebar.set(id, `list-${list}`));
    const track = file.track ?? TRACKS.findIndex(({ playlist }) => playlist === list);
    if (track >= 0 && !(track === ui.player.index && ui.player.playing)) playTrack(track);
  },
};

const startApp = (appId) => commit(Object.values(state.windows).some((win) => win.appId === appId && win.open) ? State.openNewWindow(state, appId) : State.launchApp(state, appId));

function setFilesHidden(on) {
  ui.filesHidden = on;
  persistSettings();
  setFilesView(ui.filesView);
}

// ---------- The trash ----------
const thrownAway = () => filesAt(TRASH, { hidden: true });

function loadTrash() {
  try {
    setTrashEmptied(window.localStorage.getItem(TRASH_STORAGE_KEY) === "empty");
  } catch {
    // It then has in it what the system came with.
  }
}

function keepTrash(emptied) {
  setTrashEmptied(emptied);
  try {
    if (emptied) window.localStorage.setItem(TRASH_STORAGE_KEY, "empty");
    else window.localStorage.removeItem(TRASH_STORAGE_KEY);
  } catch {
    // It then lasts as long as this page.
  }
}

async function emptyTrash(windowId) {
  const count = thrownAway().length;
  if (!count) return;
  const sure = await confirmFirst(windowEls.get(windowId), { icon: "trash", tone: "danger", title: t("Empty the trash?"), text: count === 1 ? t("1 item is deleted for good. This cannot be undone.") : t("{count} items are deleted for good. This cannot be undone.", { count }), action: t("Empty it") });
  if (!sure) return;
  keepTrash(true);
  for (const id of windowEls.keys()) {
    if (state.windows[id]?.content !== "files" || !isTrash(filesFolder(state.windows[id]))) continue;
    ui.fileSelection.delete(id);
    ui.filePreview.delete(id);
  }
  redrawFiles();
  windowEls.get(windowId)?.querySelector(".files-sidebar .is-active")?.focus({ preventScroll: true });
  playSystemSound("trash");
  showToast(t("The trash was emptied"));
}

// ---------- Sharing and printing a file ----------
async function shareFile(windowId, file) {
  const label = fileLabel(file);
  const chosen = await shareThing(windowEls.get(windowId), { name: label, note: [t(file.kind), fileSize(file)].filter(Boolean).join(" · "), icon: fileIcon(file), people: peopleToShareWith(), ways: ["link"], rights: false });
  if (!chosen) return;
  if (chosen.kind === "person") {
    sendMessage(chosen.id, label);
    showToast(t("Sent “{name}” to {person}", { name: label, person: chosen.name }));
    return;
  }
  try {
    await navigator.clipboard.writeText(`file://${encodeURI(fullPath(file.path))}`);
    showToast(t("Link copied"));
  } catch {
    showToast(t("The link could not be copied"));
  }
}

async function printFile(windowId, file) {
  const label = fileLabel(file);
  const printed = await printPages(windowEls.get(windowId), { name: label, pages: pagesIn(file) });
  if (!printed) return;
  showToast(printed.printer === "pdf" ? t("Saved “{name}” as a PDF (mock)", { name: label }) : t("“{name}” goes to {printer}: {sheets} (mock)", { name: label, printer: printed.name, sheets: sheetsText(printed) }));
}

function buildFilesContextMenu(windowId, name) {
  const file = name && windowFile(windowId, name);
  const folder = file ? isFolderItem(file) && file.path : filesFolder(state.windows[windowId]);
  const tags = file && !file.drive ? tagsOf(ui.fileMarks, file.path).map(({ id }) => id) : [];
  const inTrash = isTrash(filesFolder(state.windows[windowId]));
  const give = file && !file.drive && !inTrash ? [{ label: t("Share…"), action: () => shareFile(windowId, file) }, ...(canPrint(file) ? [{ label: t("Print…"), action: () => printFile(windowId, file) }] : []), null] : [];
  return [
    ...(file ? [{ label: t("Open it"), icon: "open", action: () => openFile(windowId, file) }, { label: t("Preview"), icon: "eye", action: () => showFilePreview(windowId, true) }, ...(isArchive(cleanPath(file.path)) ? [{ label: t("Extract here"), icon: "archive", action: () => openOwnApp("archiver", (win) => { ownApps.archiver.open(win, { path: cleanPath(file.path) }); ownApps.archiver.extract(win); }) }] : []), { label: t("Copy path"), icon: "copy", action: () => navigator.clipboard?.writeText(fullPath(file.path)).catch(() => {}) }, null] : []),
    ...give,
    ...(inTrash && !file ? emptyTrashItem(windowId) : []),
    ...(folder ? [favoriteItem(folder), null] : []),
    ...(file && !file.drive ? [...ui.fileMarks.tags.map((tag) => ({ label: t("Tag “{name}”", { name: entryLabel(tag) }), checked: tags.includes(tag.id), action: () => setFileMarks(toggleTag(ui.fileMarks, file.path, tag.id)) })), { label: t("New tag…"), action: () => startTag(windowId, file.path) }, null] : []),
    { label: t(ui.filesHidden ? "Hide hidden files" : "Show hidden files"), icon: "file", action: () => setFilesHidden(!ui.filesHidden) },
  ];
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
  const facts = [t(file.kind), fileSize(file), file.modified ? t(file.modified) : ""].filter(Boolean).join(" · ");
  const index = files.indexOf(file);
  const button = (action, icon, label, disabled) => toolButton({ icon, label: t(label), shape: "round", attrs: { "data-file-preview": action, disabled } });
  return `<section class="file-preview" ${place ? `style="left:${place.left}px;top:${place.top}px"` : ""} role="dialog" aria-label="${escapeHtml(t("Preview"))}">
    <header><span><strong><middle-name>${escapeHtml(fileLabel(file))}</middle-name></strong><small>${escapeHtml(facts)}</small></span>${button("previous", "chevronLeft", "Previous", index === 0)}${button("next", "chevronRight", "Next", index === files.length - 1)}${button("close", "x", "Close", false)}</header>
    <div class="file-preview-body">${filePreviewMarkup(file)}</div>
  </section>`;
}

function previewedFile(windowId) {
  return windowFile(windowId, ui.fileSelection.get(windowId));
}

// The preview pane at the right shows whatever is selected.
function filePaneMarkup(file) {
  if (!file) return `<aside class="file-pane is-empty"><p>${escapeHtml(t("Select a file to preview."))}</p></aside>`;
  const facts = file.drive
    ? [["Kind", t(file.kind)], ["Device", file.drive.device], ["File system", file.drive.system], ["Folder", file.path]]
    : [["Kind", t(file.kind)], ["Size", fileSize(file)], ["Modified", t(file.modified)]];
  const tags = file.drive ? [] : tagsOf(ui.fileMarks, file.path);
  if (tags.length) facts.push(["Tags", tags.map(entryLabel).join(", ")]);
  return `<aside class="file-pane" aria-label="${escapeHtml(t("Preview pane"))}">
    <div class="file-pane-body">${filePreviewMarkup(file)}</div>
    <strong><middle-name>${escapeHtml(fileLabel(file))}</middle-name></strong>
    <dl>${facts.map(([label, value]) => `<div><dt>${escapeHtml(t(label))}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>
  </aside>`;
}

function updateFilePane(windowId) {
  const pane = windowEls.get(windowId)?.querySelector(".file-pane");
  if (pane) pane.outerHTML = filePaneMarkup(previewedFile(windowId));
}

function setFilePane(on) {
  ui.filePane = on;
  persistSettings();
  for (const [id, element] of windowEls) {
    if (state.windows[id]?.content !== "files") continue;
    $(".window-body", element).innerHTML = renderWindowContent(state.windows[id]);
    const pane = element.querySelector(".file-pane");
    if (pane && !prefersReducedMotion()) pane.animate([{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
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
    else old.animate([{ transform: "none", opacity: 1 }, { transform: "scale(0.7)", opacity: 0 }], { duration: pace("short"), easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" }).finished.then(() => old.remove(), () => old.remove());
    return;
  }
  const area = main.getBoundingClientRect();
  const icon = (item.querySelector(".file-art") || item).getBoundingClientRect();
  const at = { x: (point?.x ?? icon.left + icon.width / 2) - area.left, y: (point?.y ?? icon.bottom - 14) - area.top };
  const files = windowFiles(state.windows[windowId]);
  old?.remove();
  main.insertAdjacentHTML("beforeend", filePreviewCard(files.find((file) => file.name === item.dataset.file), files));
  const card = main.querySelector(".file-preview");
  const place = previewPlace(at, { width: card.offsetWidth, height: card.offsetHeight }, area);
  ui.filePreview.set(windowId, place);
  placeFilePreview(card, place);
  if (calm) return;
  card.style.transformOrigin = `${at.x - place.left}px ${at.y - place.top}px`;
  if (turned) card.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: pace("short") });
  else card.animate([{ transform: "scale(0.3)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: pace("move"), easing: curve("spring") });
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
  if (event.target.closest(".window .content-files") && event.ctrlKey && event.key.toLowerCase() === "h") {
    event.preventDefault();
    event.stopPropagation();
    setFilesHidden(!ui.filesHidden);
    return;
  }
  if (!main || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const { windowId } = main.closest(".window").dataset;
  const shown = ui.filePreview.has(windowId);
  const onItem = event.target.closest("[data-file]");
  if (!onItem && !shown && event.key !== "Backspace") return;
  if (event.key === " " && (onItem || shown)) {
    if (onItem) selectFile(windowId, onItem.dataset.file);
    showFilePreview(windowId, !shown);
  } else if (event.key === "Enter" && onItem) {
    selectFile(windowId, onItem.dataset.file);
    openFile(windowId, windowFile(windowId, onItem.dataset.file));
  }
  else if (event.key === "Backspace" && ui.fileFolder.has(windowId)) leaveFileFolder(windowId);
  else if (event.key === "Escape" && shown) showFilePreview(windowId, false);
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

// The way to the opened folder, from the place or tag it was opened from.
function filesTrail(win, entry, folder) {
  if (entry.id === "drives") {
    const drive = driveOf(folder);
    const names = fullPath(folder).slice(drive.path.length).split("/").filter(Boolean);
    return trailMarkup([{ label: t(entry.label), path: "" }, { label: drive.name, path: drive.path }, ...names.map((name, index) => ({ label: name, path: joinPath(drive.path, ...names.slice(0, index + 1)) }))]);
  }
  const start = entry.path || filePath("").slice(0, -1);
  // What a link or the terminal led to may lie elsewhere: then all of the way.
  const within = `${folder}/`.startsWith(start === "/" ? start : `${start}/`);
  const root = within ? start : folder.startsWith("~") ? "~" : "/";
  const names = folder.slice(root === "/" ? 1 : root.length + 1).split("/");
  const steps = [{ label: within ? entryLabel(entry) : t(root === "~" ? "Home folder" : "Computer"), path: within ? "" : root }, ...names.map((name, index) => {
    const path = `${root === "/" ? "" : root}/${names.slice(0, index + 1).join("/")}`;
    return { label: hasLocalName(path) ? t(name) : name, path };
  })];
  return trailMarkup(steps);
}

function trailMarkup(steps) {
  return breadcrumbs({ label: t("Folder"), className: "toolbar-title files-trail", steps: steps.map(({ label, path }) => ({ label, attrs: { "data-files-folder": path } })) });
}

function renderFilesContent(win) {
  const entry = filesEntry(win);
  const files = windowFiles(win);
  const opened = ui.fileFolder.get(win.id);
  const chosen = files.find((file) => fileKey(file) === ui.fileSelection.get(win.id));
  const folders = files.filter(isFolderItem).length;
  const folder = filesFolder(win);
  const hidden = folder && !ui.filesHidden ? filesAt(folder, { hidden: true }).length - files.length : 0;
  const drives = files.some(({ drive }) => drive);
  const home = homeFolderOf(folder);
  const cloud = folder && cloudOf(folder);
  const status = drives ? [t("{count} drives", { count: files.length })] : [t("{count} items", { count: files.length }), folders === 1 ? t("1 folder") : folders ? t("{count} folders", { count: folders }) : "", hidden ? t("{count} hidden", { count: hidden }) : "", cloud ? t("{free} GB free of {size} GB", { free: freeSpace(cloud), size: cloud.size }) : ""];
  const place = (view) => sidebarButton("sidebar-row", view.id, view.id === entry.id, `${placeIcon(view.id, view.icon)}<span>${escapeHtml(entryLabel(view))}</span>`);
  return `<div class="content content-files">
    ${sidebar({ label: t("Files"), className: "files-sidebar", groups: [
      [t("Favorites"), favoriteViews(ui.fileMarks).map(place)],
      ...grouped(FILE_VIEWS.filter(({ group }) => group !== "Favorites"), place),
      [t("Tags"), [...ui.fileMarks.tags.map((tag) => sidebarButton("sidebar-row", tag.id, tag.id === entry.id, `<i class="tag-dot" style="--tag:${tag.color}"></i><span>${escapeHtml(entryLabel(tag))}</span>`)), ui.newTag?.windowId === win.id ? tagFormMarkup() : ""]],
    ] })}
    <div class="files-main"${home ? ` data-home="${home}"` : ""}>
      <div class="content-toolbar">
        ${opened ? `${backButton({ label: t("Back"), shape: "", attrs: { "data-files-back": true } })}${filesTrail(win, entry, opened)}` : `<span class="toolbar-title">${escapeHtml(entryLabel(entry))}</span>`}
        ${isTrash(folder) && files.length ? pushButton({ label: t("Empty it"), attrs: { "data-empty-trash": true, title: t("Empty the trash…") } }) : ""}
        ${segment({ label: t("View"), className: "files-view", options: [["icons", "grid", "Icons"], ["list", "list", "List"]].map(([view, icon, label]) => ({ text: t(label), icon, active: ui.filesView === view, attrs: { "data-files-view": view } })) })}
        ${toolButton({ icon: "eye", label: t("Preview"), hint: " (Space)", attrs: { "data-file-preview": "open", disabled: !chosen } })}
        ${toolButton({ icon: "paneRight", label: t("Preview pane"), active: ui.filePane, attrs: { "data-file-pane": true } })}
      </div>
      ${ui.filesView === "list" ? `<div class="file-columns" aria-hidden="true"><span>${escapeHtml(t("Name"))}</span><span>${escapeHtml(t(drives ? "Free" : "Modified"))}</span><span>${escapeHtml(t("Size"))}</span><span>${escapeHtml(t("Kind"))}</span></div>` : ""}
      <div class="files-${ui.filesView} ${drives ? "is-drives" : ""}">${files.length || !isTrash(folder) ? files.map((file) => fileItem(file, ui.fileSelection.get(win.id) === fileKey(file))).join("") : emptyState({ icon: "trash", title: t("The trash is empty"), text: t("There is nothing in it that could be deleted.") })}</div>
      <div class="content-status">${escapeHtml(status.filter(Boolean).join(" · "))}</div>
      ${chosen && ui.filePreview.has(win.id) ? filePreviewCard(chosen, files, ui.filePreview.get(win.id)) : ""}
    </div>
    ${ui.filePane ? filePaneMarkup(chosen) : ""}
  </div>`;
}

// Where the tabs of the browser are: "icons" is a narrow strip, "hover" one that
// grows over the page under the pointer.
const BROWSER_TABS = [["top", "At the top", "tabsTop"], ["side", "On the left", "tabsSide"], ["icons", "Icons only", "grid"], ["hover", "Icons only, wider under the pointer", "pointer"]];
const tabsBeside = () => ui.browserTabs !== "top";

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
  return browserPage(session.tabs.find((tab) => tab.id === session.activeId).page);
}

function browserButton(action, icon, label, attrs = {}) {
  return toolButton({ icon, label, className: "browser-button", attrs: { "data-browser-action": action, ...attrs } });
}

function renderBrowserTabs(win) {
  const session = browserSession(win.id);
  return tabList({
    label: t("Tabs"),
    beside: tabsBeside(),
    tabs: session.tabs.map((tab) => {
      const page = browserPage(tab.page);
      const title = t(page.title);
      return {
        title,
        color: page.color,
        active: tab.id === session.activeId,
        attrs: { "data-browser-action": "select", "data-browser-tab": tab.id },
        close: { label: t("Close tab {name}", { name: title }), attrs: { "data-browser-action": "close", "data-browser-tab": tab.id } },
      };
    }),
  });
}

function renderBrowserBar(win) {
  const page = browserActivePage(win.id);
  // The pages have no links, so there is nowhere to go back to yet.
  return `<span class="browser-nav">${browserButton("back", "arrowRight", t("Back"), { disabled: true })}${browserButton("forward", "arrowRight", t("Forward"), { disabled: true })}${browserButton("reload", "restart", t("Reload"))}</span>
    <span class="browser-address">${svgIcon(page.url ? "globe" : "search")}<span>${escapeHtml(page.url || t("Search or enter address"))}</span></span>`;
}

function renderBrowserTools(win) {
  return `<span class="browser-tools">
    ${browserButton("layout", tabsBeside() ? "tabsSide" : "tabsTop", t("Where the tabs are"), { "aria-haspopup": "menu" })}
  </span>`;
}

// The picture of the app, with the title of the window where that is shown: opens the menu of the app
const appMenuButton = (win, title) => windowTitleButton({ picture: appIcon(win.appId), title, attrs: { "data-app-menu": win.id, "aria-label": t("Application menu for {name}", { name: appName(win.appId) }) } });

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
const renderBurgerHud = (windowId) => burgerHudMarkup(windowId, ui.gameSound, ui.gameAngle);

function renderBurgerContent(win) {
  return `<div class="content content-burger">
    <sloppy-burger data-window="${win.id}" tabindex="0" role="application" aria-label="${escapeHtml(t("Sling: arrow keys aim, Space shoots and uses the burger's ability"))}"></sloppy-burger>
    <div class="burger-hud is-${burgerGameOf(win.id)}">${renderBurgerHud(win.id)}</div>
  </div>`;
}

// Version, copyright and links of an app; what it does at the moment is shown
// by the System Monitor.
function appRelease(appId) {
  const [version, since, maker = SYSTEM_MAKER] = APP_RELEASES[appId];
  const now = new Date().getFullYear();
  return { version, maker, years: since < now ? `${since}–${now}` : String(since), host: maker === SYSTEM_MAKER ? `shorthorn.desktop/${appId}` : `${appId}.desktop` };
}

function renderAboutContent({ appId }) {
  const { version, maker, years } = appRelease(appId);
  return `<div class="content content-about">
    ${appIcon(appId)}
    <h2>${escapeHtml(appName(appId))}</h2>
    <p>${escapeHtml(t("Version {number}", { number: version }))}</p>
    <nav aria-label="${escapeHtml(t("Links"))}">${APP_LINKS.map(([page, label]) => pushButton({ label: t(label), attrs: { "data-about-link": `app:${appId}:${page}` } })).join("")}</nav>
    ${appSettings(appId) ? `<p class="about-settings"><code>${escapeHtml(appSettings(appId).path)}</code>${pushButton({ label: t("Export settings"), icon: "download", small: true, attrs: { "data-config-export": appSettings(appId).id } })}</p>` : ""}
    <small>© ${years} ${escapeHtml(maker)}<br>${escapeHtml(t("All rights reserved."))}</small>
  </div>`;
}

// A page of the browser by its name: one of the demo pages, or
// `app:<id>:<link>` for what the details of an app link to
function browserPage(name) {
  if (name.startsWith("file:")) {
    const path = name.slice(5);
    const title = path.split("/").at(-1);
    return { color: "#8a94a6", eyebrow: "Local file", heading: title, title, text: linesOf(fileAt(path) ?? { name: title })[0], action: "", cards: [], url: `file://${fullPath(path)}` };
  }
  const [, appId, link] = name.split(":");
  if (!appId) return BROWSER_PAGES[name];
  const { version, maker, years, host } = appRelease(appId);
  const label = t(APP_LINKS.find(([id]) => id === link)[1]);
  const page = { color: APPS[appId].color, eyebrow: maker, action: "", cards: [], title: `${appName(appId)} – ${label}`, url: link === "site" ? host : `${host}/${link}` };
  if (link === "site") return { ...page, heading: appName(appId), text: APP_ABOUT[appId] };
  if (link === "notes") return { ...page, heading: `${appName(appId)} ${version}`, text: "Small repairs, and a little faster than the last one." };
  return { ...page, heading: label, text: t("© {years} {maker}. This app is part of a mockup and may be used with it as you like.", { years, maker }) };
}

// Opens a page in a new tab of the browser.
function openBrowserPage(name) {
  const next = State.launchApp(state, "browser");
  const id = next.focusedWindowId;
  if (next.windows[id]?.content !== "browser") return;
  const session = browserSession(id);
  session.activeId = session.nextId;
  session.tabs.push({ id: session.nextId, page: name });
  session.nextId += 1;
  commit(next);
  if (windowEls.has(id)) refreshBrowserWindow(id);
}

// System Monitor: samples are taken once a second while one is open.
const monitor = { tick: 0, samples: [], frames: 0, view: "charts", chosen: null, shown: "" };

const monitorWindows = () => [...windowEls].filter(([id]) => state.windows[id]?.content === "monitor");

function runningApps() {
  const docked = dockFavorites();
  return Object.values(APPS).map((app) => {
    const windows = Object.values(state.windows).filter((win) => win.appId === app.id && !State.isAbout(win));
    return {
      id: app.id,
      name: appName(app.id),
      open: windows.filter((win) => win.open).length,
      stored: windows.filter((win) => !win.open && win.workspaceId).length,
      csd: Boolean(app.csd),
      docked: docked.includes(app.id),
      permissions: PERMISSIONS_ITEMS.filter(({ apps }) => apps.includes(app.id)).map(({ title }) => t(title)),
    };
  }).filter(({ open, stored }) => open || stored);
}

// ---------- Apps that keep themselves ----------
// The clock, the player and others remember what they show in modules of their own (src/apps). Each has
// `render` (the markup of a window), `shown` (what the title says it shows), `act` for a press on what has
// `data-own`, `input` for fields with `data-own-input`, `key` for the keys while its window is in use, and
// `reset`. This is what they get to work with.
const appRoot = ({ id }) => windowEls.get(id)?.querySelector(".window-body > .content") ?? null;
const desk = {
  root: appRoot,
  windows: (content) => [...windowEls.keys()].map((id) => state.windows[id]).filter((win) => win?.content === content && appRoot(win)).map((win) => [win, appRoot(win)]),
  entry: (win, entries) => sidebarEntry(win, entries),
  peeks: () => peeking,
  chosen: (win) => ui.sidebar.has(win.id),
  choose: (win, entryId) => selectSidebarEntry(win.id, entryId),
  redraw: redrawApp,
  read(name) {
    try {
      return JSON.parse(window.localStorage.getItem(`${OWN_APPS_KEY}/${name}`));
    } catch {
      return null;
    }
  },
  write(name, value) {
    try {
      if (value === null) window.localStorage.removeItem(`${OWN_APPS_KEY}/${name}`);
      else window.localStorage.setItem(`${OWN_APPS_KEY}/${name}`, JSON.stringify(value));
    } catch {
      // It then lasts as long as this page.
    }
  },
  // The clock rings, also while nothing else may be heard.
  ring(notice) {
    notify({ ...notice, appId: "clock" });
    if (ui.control.focus) playSystemSound("timer");
  },
  sound: (name) => playSystemSound(name),
  piece: (part, how) => playPiece(part, how),
  quietMusic() {
    if (!ui.player.playing) return;
    ui.player.playing = false;
    syncPlayerSound();
    syncSystemUI();
  },
  toast: (text) => showToast(text),
  asked: () => askForTitles(),
  timerChanged: () => syncSystemUI(),
  timerTicked() {
    updateTimerUI();
    askForTitles();
  },
  filesChanged: () => redrawFiles(),
  showFolder(path, name) {
    startApp("files");
    openFileFolder(state.focusedWindowId, path);
    if (name) selectFile(state.focusedWindowId, name);
  },
  async copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t("Copied"));
    } catch {
      showToast(t("It could not be copied"));
    }
  },
  save(name, text) {
    saveFile(name, text, "text/plain");
    showToast(t("Saved {name}", { name }));
  },
  machine() {
    const named = (sets, id) => sets.find((set) => set.id === id)?.label ?? id;
    return {
      up: runningFor(), memory: sampleOf(runningApps(), monitor.tick, 0).memory,
      width: window.innerWidth, height: window.innerHeight, ratio: window.devicePixelRatio || 1, depth: window.screen.colorDepth,
      wide: window.matchMedia("(color-gamut: p3)").matches, hdr: window.matchMedia("(dynamic-range: high)").matches, touch: navigator.maxTouchPoints > 0,
      theme: { light: "Light", dark: "Dark", "system-dark": "System dark" }[ui.theme], design: named(VISUAL_SETS, ui.visualSet), icons: named(ICON_SETS, ui.iconSet), sounds: named(SOUND_SETS, ui.soundSet),
      language: { ja: "日本語" }[getLanguage()] ?? "English", network: ui.control.wifi ? "Wi-Fi" : "–",
    };
  },
};
const OWN_APPS_KEY = "new-desktop-mockup/app";
const ownApps = {
  clock: createClock(desk), player: createPlayer(desk), archiver: createArchiver(desk), calculator: createCalculator(desk),
  sysinfo: createSysinfo(desk), mail: createMail(desk), photos: createPhotos(desk),
};
ui.timer = ownApps.clock.timer;

// Draws a window of such an app again. What was scrolled stays there, and what had the focus gets it back.
function redrawApp(win) {
  const content = appRoot(win);
  if (!content) return;
  const template = document.createElement("template");
  template.innerHTML = renderWindowContent(win);
  const fresh = template.content.firstElementChild;
  const places = [...content.querySelectorAll("*")].filter((part) => part.scrollTop || part.scrollLeft).map(({ classList, scrollTop, scrollLeft }) => [`.${CSS.escape(classList[0] ?? "")}`, scrollTop, scrollLeft]);
  const held = content.contains(document.activeElement) ? [...document.activeElement.attributes].filter(({ name }) => name.startsWith("data-")).map(({ name, value }) => `[${name}="${CSS.escape(value)}"]`).join("") : "";
  // While something is searched for, the list at the side stays as it is.
  const aside = content.querySelector(":scope > aside [data-sidebar-search]")?.value && content.firstElementChild;
  content.className = fresh.className;
  content.replaceChildren(...(aside ? [aside, ...[...fresh.children].slice(1)] : fresh.children));
  for (const [selector, top, left] of places) content.querySelector(selector)?.scrollTo({ top, left, behavior: "instant" });
  if (held) content.querySelector(held)?.focus({ preventScroll: true });
}

// The window of such an app, in front, and then `show` with it
function openOwnApp(appId, show) {
  commit(State.launchApp(state, appId));
  const win = state.windows[state.focusedWindowId];
  if (win?.appId === appId) show(win);
}

function handleOwnInput(event) {
  const field = event.target.closest?.(".window [data-own-input]");
  if (!field) return false;
  const win = state.windows[field.closest(".window").dataset.windowId];
  if (field.type === "range") showSeekLevel(field);
  ownApps[win.content]?.input?.(field.dataset.ownInput, field.value, win, appRoot(win), event.type === "change", field);
  return true;
}

// The keys go to the window in use, unless something lies over it or a field is written in.
function handleOwnKey(event) {
  if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || ui.launcherOpen || ui.popover || ui.contextMenu || ui.workspaceOverviewOpen || !isDesktopShown()) return false;
  if (event.target.closest?.("input:not([type=range], [type=checkbox]), textarea, select, [contenteditable], [role=menu], [role=dialog]")) return false;
  const win = state.windows[state.focusedWindowId];
  const root = win?.open && appRoot(win);
  if (!root || !ownApps[win.content]?.key?.(event, win, root)) return false;
  event.preventDefault();
  askForTitles();
  return true;
}

function renderMonitorContent(win) {
  const apps = runningApps();
  return monitorMarkup(sidebarEntry(win, MONITOR_SECTIONS), {
    apps, tick: monitor.tick, samples: monitor.samples, view: monitor.view, names: appName,
    chosen: apps.find(({ id }) => id === monitor.chosen) || apps[0],
    permissions: State.permissionsInUse(state, PERMISSIONS_ITEMS),
  });
}

// Draws the pages again when apps came or went, or something was chosen.
function refreshMonitors() {
  const windows = monitorWindows();
  if (!windows.length) return;
  const shown = JSON.stringify([runningApps(), monitor.chosen, monitor.view]);
  if (shown === monitor.shown) return;
  monitor.shown = shown;
  for (const [id, element] of windows) {
    const content = $(".window-body > .content", element);
    const { scrollTop } = content.lastElementChild;
    replaceBesideSidebar(state.windows[id], content)[0].scrollTop = scrollTop;
  }
}

function tickMonitor() {
  const windows = monitorWindows();
  if (!windows.length) {
    Object.assign(monitor, { samples: [], frames: 0, counting: false });
    return;
  }
  if (!monitor.counting) {
    // The first second is not whole.
    Object.assign(monitor, { counting: true, frames: 0, since: performance.now() });
    const count = () => {
      if (!monitor.counting) return;
      monitor.frames += 1;
      window.requestAnimationFrame(count);
    };
    window.requestAnimationFrame(count);
    return;
  }
  const now = performance.now();
  const frames = Math.round((monitor.frames * 1000) / (now - monitor.since));
  Object.assign(monitor, { tick: monitor.tick + 1, frames: 0, since: now });
  const apps = runningApps();
  monitor.samples = addSample(monitor.samples, sampleOf(apps, monitor.tick, frames));
  for (const [, element] of windows) {
    for (const cell of element.querySelectorAll("[data-monitor-load]")) {
      const [appId, name] = cell.dataset.monitorLoad.split(":");
      const app = apps.find(({ id }) => id === appId);
      if (app) cell.textContent = loadText(app, monitor.tick)[name];
    }
    for (const value of element.querySelectorAll("[data-monitor-latest]")) value.textContent = latest(value.dataset.monitorLatest, monitor.samples);
    element.querySelectorAll("[data-monitor-plot]").forEach(drawPlot);
    const table = $("[data-monitor-table]", element);
    if (table) table.innerHTML = plotTable(monitor.samples);
  }
}

function drawPlot(plot) {
  plot.innerHTML = plotMarkup(plot.dataset.monitorPlot, monitor.samples, plot.share ?? null);
}

function followPlot(event) {
  const plot = event.target.closest?.("[data-monitor-plot]");
  for (const other of document.querySelectorAll("[data-monitor-plot]")) {
    if (other === plot || other.share === undefined) continue;
    delete other.share;
    drawPlot(other);
  }
  if (!plot) return;
  const { left, width } = plot.getBoundingClientRect();
  plot.share = (event.clientX - left) / width;
  drawPlot(plot);
}

// The logo as the Visual Set has it: in one ink, or in the manner of another time
const ownLogo = (id) => ({ classic: classicMark, wash: washMark, glass: () => glassMark(id), shape: shapeMark })[logoManner()]?.() ?? shorthornMark();

function renderWinverContent() {
  return `<div class="content content-winver">
    <header class="on-aurora"><aurora-light colors="${SYSTEM_LIGHT.join(" ")}" small moving></aurora-light>${ownLogo("ox-winver")}<p>${osName({ manner: logoManner() })}</p></header>
    <div class="winver-text">
      <p>${OS_NAME}<br>${escapeHtml(t("Version {number}", { number: "6.0" }))} (${OS_BUILD})</p>
      <p>${escapeHtml(t("Evaluation copy"))}<br>${escapeHtml(t("Nothing in this system is real, and any likeness to an unfinished one from 2003 is meant kindly."))}</p>
      <p class="winver-user">${avatarMarkup(currentUser())}<span><small>${escapeHtml(t("This copy is lent to"))}</small><strong>${escapeHtml(t(currentUser().name))}</strong></span></p>
    </div>
    <footer>${pushButton({ label: "OK", tone: "main", attrs: { "data-winver-close": true } })}</footer>
  </div>`;
}

// Notification test: sends banners and alerts through notify().

const renderGalleryContent = (win) => withGallerySets(() => {
  const { visual, icon, cursor } = gallerySets();
  const theme = THEME_SETS.find(({ sets }) => sets.visual === visual && sets.icon === icon && sets.cursor === cursor)?.id ?? null;
  return galleryMarkup(sidebarEntry(win, GALLERY_SECTIONS), { ...ui.gallery, iconTile: ui.iconTile, sets: { ...setsInUse(), visual, icon, cursor, theme }, look: galleryLook(), notifier: ui.notifier, barSample });
});

// The download among the samples that failed: tried again, it connects, comes as far as before and fails again.
function tryLoading(place) {
  showLoading(place, null);
  let value = 28;
  const go = () => {
    if (!place.isConnected) return;
    if (value >= FAILS_AT) {
      showLoading(place);
      if (document.activeElement === document.body) place.querySelector("button").focus({ preventScroll: true });
      return;
    }
    showLoading(place, value);
    value += 6;
    window.setTimeout(go, 260);
  };
  window.setTimeout(go, 2600);
}

const peopleToShareWith = () => THREADS.map((thread) => ({ id: thread.id, name: thread.name, picture: personMark(thread) }));
const sheetsText = (printed) => printed && t("{count} sheets", { count: printed.sheets });

// The dialogs among the samples open over the gallery and say what was answered. Nothing else comes of it.
async function tryDialog(name, button) {
  const over = button.closest(".window");
  const files = { places: FILE_VIEWS.filter(({ path, group }) => path && group !== "System").map(({ label, icon, path }) => ({ label: t(label), icon, path })), list: (folder) => filesAt(folder) ?? [], icon: fileIcon };
  const answer = await {
    confirm: () => confirmFirst(over, { icon: "trash", tone: "danger", title: t("Delete “{name}”?", { name: "sketch.webp" }), text: t("This cannot be undone."), action: t("Delete") }),
    unsaved: () => confirmFirst(over, { icon: "note", title: t("Save the changes?"), text: t("Otherwise what you wrote since the last time is lost."), action: t("Save"), other: t("Do not save") }),
    open: () => chooseFile(over, { ...files, folder: "~/Pictures" }),
    save: () => chooseFile(over, { ...files, folder: "~/Documents", save: true, name: t("Untitled") + ".md" }),
    share: async () => (await shareThing(over, { name: "sketch.webp", note: "1280 × 800", icon: fileIcon({ name: "sketch.webp", kind: "Image", icon: "image" }), people: peopleToShareWith() }))?.name,
    print: async () => sheetsText(await printPages(over, { name: "brief.md", pages: 4 })),
  }[name]();
  const said = button.closest(".gallery-part")?.querySelector("[data-gallery-answer]");
  if (said) said.textContent = answer ? t("Answer: {answer}", { answer }) : t("Cancelled");
}

// The samples work: every open gallery shows the same state.
function setGalleryValue(name, value) {
  ui.gallery[name] = value;
  for (const toggle of document.querySelectorAll(`[data-gallery-switch="${name}"]`)) {
    toggle.classList.toggle("is-on", value);
    toggle.setAttribute("aria-checked", String(value));
  }
  for (const tile of document.querySelectorAll(`[data-gallery-tile="${name}"]`)) {
    tile.classList.toggle(tile.matches(".tray-item") ? "is-active" : "is-on", value);
    tile.classList.toggle("is-off", tile.matches(".tray-item") && !value);
    tile.setAttribute("aria-pressed", String(value));
    const detail = tile.querySelector("small");
    if (detail) detail.textContent = value ? t("On") : t("Off");
  }
  for (const option of document.querySelectorAll(`[data-gallery-choice^="${name}:"]`)) markActive(option, option.dataset.galleryChoice === `${name}:${value}`);
  for (const range of document.querySelectorAll(`[data-gallery-range="${name}"]`)) {
    // A level goes on in between whole figures while it is dragged.
    if (Math.round(range.value) !== value) range.value = String(value);
    const level = (range.value - range.min) / (range.max - range.min);
    range.closest(".level-slider")?.style.setProperty("--level", level);
    showSeekLevel(range);
    const shown = range.closest(".player-seek")?.querySelector("[data-gallery-time]");
    if (shown) shown.textContent = seekTime(value);
    const output = range.closest("label")?.querySelector("output");
    if (output) output.textContent = `${value}${output.textContent.replace(/[\d.]+/, "")}`;
  }
  if (name === "theme" || name === "display") {
    paintGalleryLook();
    showBarSamples();
  }
  if (name === "unfocused") {
    for (const element of document.querySelectorAll('.window[data-window-id][data-app-id="gallery"]')) showFocus(element, state.windows[element.dataset.windowId]);
  }
  if (name === "zoomSize") for (const stage of document.querySelectorAll(".gallery-zoom-stage")) stage.style.setProperty("--zoom", `${value}px`);
}

// Shows an icon of the gallery large, over the list of icons; null closes it.
function setGalleryZoom(zoom) {
  const opened = zoom && !ui.gallery.zoom;
  const from = ui.gallery.zoom;
  ui.gallery.zoom = zoom;
  for (const content of document.querySelectorAll(".content-gallery")) {
    const focused = content.querySelector(".gallery-zoom")?.contains(document.activeElement) && document.activeElement.dataset;
    content.querySelector(".gallery-zoom")?.remove();
    if (!zoom || !content.querySelector("[data-gallery-zoom]")) {
      if (from && !zoom && focused) content.querySelector(`[data-gallery-zoom="${from}"]`)?.focus();
      continue;
    }
    content.insertAdjacentHTML("beforeend", withGallerySets(() => galleryZoomMarkup(ui.gallery)));
    const view = content.querySelector(".gallery-zoom");
    if (focused && "galleryZoomStep" in focused) view.querySelector(`[data-gallery-zoom-step="${focused.galleryZoomStep}"]`)?.focus();
    if (opened && !prefersReducedMotion()) {
      view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: pace("short"), easing: curve("apple") });
      view.querySelector(".gallery-zoom-stage > *").animate([{ scale: 0.4 }, { scale: 1 }], { duration: pace("move"), easing: curve("apple") });
    }
  }
}

function setNotifierChoice(name, value) {
  ui.notifier[name] = name === "style" || value === RANDOM_SENDER ? value : Number(value);
  for (const content of document.querySelectorAll(".gallery-notifier")) {
    for (const option of content.querySelectorAll(`[data-notifier^="${name}:"]`)) {
      const active = option.dataset.notifier === `${name}:${value}`;
      option.classList.toggle("is-active", active);
      option.setAttribute(option.closest(".select") ? "aria-checked" : "aria-pressed", String(active));
      if (active && option.closest(".select")) syncSelect(option.closest(".select"));
    }
    for (const input of content.querySelectorAll("input")) input.placeholder = noticePlaceholder(ui.notifier.sender, input.name);
  }
}

function sendTestNotices(content, count) {
  const { sender, style, delay } = ui.notifier;
  const typed = (name) => content.querySelector(`[name="${name}"]`).value.trim();
  const [title, text] = [typed("title"), typed("text")];
  noticesToSend(sender, count).forEach((sample, index) => {
    window.setTimeout(() => notify({ ...sample, title: title || sample.title, text: text || sample.text, alert: style === "alert" }), delay * 1000 + index * 900);
  });
}

// ---------- Messages ----------
const renderMessagesContent = (win) => messagesMarkup(ui.messages, sidebarEntry(win, ui.messages));
const showLastMessage = (content) => {
  const list = content?.querySelector(".message-list");
  if (list) list.scrollTop = list.scrollHeight;
};
const messageWindows = () => [...windowEls].filter(([id]) => state.windows[id]?.content === "messages");
const isThreadShown = (id) => isDesktopShown() && messageWindows().some(([windowId]) => state.focusedWindowId === windowId && state.windows[windowId].open && sidebarEntry(state.windows[windowId], ui.messages).id === id);

// The lists change in place, so what is being typed stays.
function setThreads(threads) {
  ui.messages = threads;
  for (const [id, element] of messageWindows()) {
    for (const thread of threads) {
      const row = element.querySelector(`.sidebar-row[data-sidebar-entry="${thread.id}"]`);
      row?.querySelector("b")?.remove();
      row?.insertAdjacentHTML("beforeend", unreadMark(thread));
    }
    const list = element.querySelector(".message-list");
    const thread = threads.find((entry) => entry.id === list?.dataset.thread);
    if (!thread) continue;
    const before = list.children.length;
    list.innerHTML = messageRows(thread);
    if (list.children.length > before && !prefersReducedMotion()) list.lastElementChild.animate([{ opacity: 0, transform: "translateY(10px) scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
    showLastMessage(element);
  }
  renderShelves();
}

const setTyping = (id, typing) => setThreads(ui.messages.map((thread) => (thread.id === id ? { ...thread, typing } : thread)));

function sendMessage(id, text) {
  setThreads(readThread(addMessage(ui.messages, id, { own: true, text, time: clockTime(new Date()) }), id));
  window.setTimeout(() => setTyping(id, true), 900);
  window.setTimeout(() => {
    const thread = threadOf(ui.messages, id);
    const answer = nextAnswer(thread);
    const shown = isThreadShown(id);
    setThreads(addMessage(ui.messages.map((entry) => (entry.id === id ? { ...entry, typing: false } : entry)), id, { text: answer, time: clockTime(new Date()) }, { unread: !shown }));
    if (!shown) notify({ appId: "messages", title: thread.name, text: answer, reply: { thread: id }, target: { thread: id } });
  }, 2600);
}

function openThread(id) {
  const win = state.windows[state.focusedWindowId];
  if (win?.content === "messages") selectSidebarEntry(win.id, id);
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

function sendRelayMessage(text, channelId = ui.relay.channelId) {
  const message = { own: true, time: clockTime(new Date()), text };
  updateRelay({
    ...ui.relay,
    channels: ui.relay.channels.map((channel) =>
      channel.id === channelId ? { ...channel, messages: [...channel.messages, message] } : channel),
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
  const appButton = appMenuButton(win);
  return tabsBeside()
    ? `${ui.browserTabs === "side" ? sidebarToggle() : ""}${appButton}${renderBrowserBar(win)}${renderBrowserTools(win)}`
    : `${appButton}${renderBrowserTabs(win)}${browserButton("new", "plus", t("New Tab"))}<span class="csd-drag-space"></span>${renderBrowserTools(win)}`;
}

function renderBrowserContent(win) {
  const page = browserActivePage(win.id);
  const side = tabsBeside();
  const cards = page.cards
    .map(([title, text, color]) => `<article class="browser-card"><span class="browser-card-mark" style="--mark:${color}"></span><strong>${escapeHtml(t(title))}</strong><p>${escapeHtml(t(text))}</p></article>`)
    .join("");
  const pageMarkup = `<div class="browser-page">
      <header class="browser-hero">
        <span class="eyebrow">${escapeHtml(t(page.eyebrow))}</span>
        <h2>${escapeHtml(t(page.heading))}</h2>
        ${page.text ? `<p>${escapeHtml(t(page.text))}</p>` : ""}
        ${page.action ? `${pushButton({ label: t(page.action), tone: "main" })}` : ""}
      </header>
      ${cards ? `<div class="browser-cards">${cards}</div>` : ""}
    </div>`;
  if (side) {
    return `<div class="content content-browser is-side ${{ icons: "is-rail", hover: "is-rail is-growing" }[ui.browserTabs] || ""}">
      ${sidebar({ label: t("Tabs"), className: "files-sidebar browser-sidebar", search: false, groups: [["", [`${renderBrowserTabs(win)}
        <button class="browser-new-tab" type="button" data-browser-action="new" title="${escapeHtml(t("New Tab"))}">${svgIcon("plus")}<span>${escapeHtml(t("New Tab"))}</span></button>`]]] })}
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
  // A strip that has grown under the pointer stays so in the new markup.
  const grown = Boolean(element.querySelector(".is-growing > aside:is(:hover, :focus-within, .is-grown)"));
  $(".csd-header", element).innerHTML = renderBrowserHeader(win);
  $(".window-body", element).innerHTML = renderWindowContent(win);
  const strip = grown && element.querySelector(".is-growing > aside");
  if (strip) {
    strip.classList.add("is-grown");
    strip.addEventListener("pointerleave", () => strip.classList.remove("is-grown"), { once: true });
  }
  if (state.focusedWindowId === windowId) renderFocusedApp();
}

function setBrowserTabs(place) {
  ui.browserTabs = place;
  persistSettings();
  for (const id of windowEls.keys()) {
    if (state.windows[id]?.content === "browser") refreshBrowserWindow(id);
  }
  renderShelves();
}

function handleBrowserAction(windowId, action, tabId) {
  const session = browserSession(windowId);
  if (action === "layout") {
    const { left, bottom } = windowEls.get(windowId).querySelector('[data-browser-action="layout"]').getBoundingClientRect();
    ui.contextMenu = { x: left, y: bottom + 6, items: BROWSER_TABS.map(([id, label, icon]) => ({ label: t(label), icon, checked: ui.browserTabs === id, action: () => setBrowserTabs(id) })) };
    renderContextMenu();
    return;
  }
  if (action === "reload") {
    refreshBrowserWindow(windowId);
    const element = windowEls.get(windowId);
    element.querySelector('[data-browser-action="reload"]')?.focus({ preventScroll: true });
    if (prefersReducedMotion()) return;
    element.querySelector('[data-browser-action="reload"] .icon')?.animate([{ rotate: "0turn" }, { rotate: "1turn" }], { duration: pace("long"), easing: curve("apple") });
    element.querySelector(".browser-page")?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: pace("move"), easing: "ease-out" });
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

// The tabs: `key` is the path of what was opened from Files
const codeFiles = (win) => [...CODE_FILES.map((file) => ({ ...file, key: file.name })), ...(ui.openFiles.get(win.id) || []).map((file) => ({ name: file.name, key: file.path, code: linesOf(file).join("\n") }))];
const openCodeFile = (win) => {
  const files = codeFiles(win);
  return files.find(({ key }) => key === (ui.codeTab.get(win.id) ?? win.title.split(" — ")[1])) || files[0];
};

function renderCodeContent(win) {
  const open = openCodeFile(win);
  const lines = open.code.split("\n");
  return `<div class="content content-code">
    ${pageTabs({ label: t("Tabs"), tabs: codeFiles(win).map(({ name, key }) => ({ title: name, active: key === open.key, attrs: { "data-code-tab": key } })) })}
    <div class="code-editor">
      <div class="code-gutter">${lines.map((_, index) => `<span>${index + 1}</span>`).join("")}</div>
      <pre class="code-lines">${lines.map((line) => `<span>${highlightCode(line)}</span>`).join("")}</pre>
    </div>
  </div>`;
}

// The notes, and after them what was opened from Files
const notesOf = (win) => [...NOTES, ...(ui.openFiles.get(win.id) || []).map((file) => ({ id: file.path, title: file.name, time: file.modified, file }))];

function renderNotesContent(win) {
  const notes = notesOf(win);
  const note = sidebarEntry(win, notes);
  const page = note.file
    ? `<span class="eyebrow is-path">${escapeHtml(note.file.path)}</span>${noteMarkup(linesOf(note.file))}`
    : `<span class="eyebrow">${escapeHtml(t(note.date))}</span>
      <h2>${escapeHtml(t(note.title))}</h2>
      <p>${escapeHtml(t(note.intro))}</p>
      <ul>${note.points.map((point) => `<li>${escapeHtml(t(point))}</li>`).join("")}</ul>
      <div class="note-callout"><span class="note-callout-dot"></span>${escapeHtml(t(note.callout))}</div>`;
  return `<div class="content content-notes">
    ${sidebar({ label: t("Notes"), className: "notes-list", groups: [["", notes.map(({ id, title, time }) => sidebarButton("note-item", id, id === note.id, `<strong>${escapeHtml(t(title))}</strong><span>${escapeHtml(t(time))}</span>`))]] })}
    <div class="notes-editor">
      ${page}
    </div>
  </div>`;
}

const MUSIC_LISTS = [{ id: "home", group: "Pulse", label: "Home" }, ...PLAYLISTS.map(({ name, group }, index) => ({ id: `list-${index}`, group, label: name, index }))];

const musicCard = (attrs, cover, title, note, className = "") => `<button class="music-card ${className}" type="button" ${attrs}><i style="--cover:${coverUrl(cover)}" aria-hidden="true">${GLASS_COVER}</i><b>${escapeHtml(title)}</b><small>${escapeHtml(note)}</small></button>`;

// What was played last, the latest first
const heardMarkup = () => ui.player.heard.map((index) => {
  const track = TRACKS[index];
  const active = index === ui.player.index;
  return musicCard(`data-player-track="${index}" aria-pressed="${active && ui.player.playing}"`, track.cover, t(track.title), trackSubtitle(track), active ? "is-active" : "");
}).join("");

function musicHome() {
  const card = ({ label, index }) => {
    const { tracks } = PLAYLISTS[index];
    return musicCard(`data-music-list="list-${index}"`, tracks[0].cover, t(label), t("{count} tracks", { count: tracks.length }));
  };
  const groups = [...new Set(PLAYLISTS.map(({ group }) => group))];
  return `<div class="music-home">
        <h3>${escapeHtml(t("Recently played"))}</h3>
        <div class="music-cards is-heard" data-music-heard="${ui.player.heard.join()}">${heardMarkup()}</div>
        ${groups.map((group) => `<h3>${escapeHtml(t(group))}</h3>
        <div class="music-cards">${MUSIC_LISTS.filter((list) => list.group === group).map(card).join("")}</div>`).join("")}
      </div>`;
}

// Who wrote it, and where it is from
const trackSubtitle = ({ composer, subtitle }) => (composer ? `${composer} · ${t(subtitle)}` : t(subtitle));

function renderMusicContent(win) {
  const track = TRACKS[ui.player.index];
  const list = sidebarEntry(win, MUSIC_LISTS);
  const rows = TRACKS.map((entry, index) => ({ ...entry, index })).filter(({ playlist }) => playlist === list.index);
  return `<div class="content content-music">
    ${sidebar({ label: t("Music"), className: "files-sidebar music-sidebar", groups: grouped(MUSIC_LISTS, ({ id, label, index }) => index === undefined ? sidebarRow({ id, icon: "home", label: t(label), active: id === list.id }) : sidebarButton("sidebar-row", id, id === list.id, `<i class="music-list-cover" style="--cover:${coverUrl(PLAYLISTS[index].tracks[0].cover)}" aria-hidden="true"></i><span>${escapeHtml(t(label))}</span>`)) })}
    <div class="music-main">
      <div class="music-now on-aurora" data-stays="player">
        <aurora-light data-track-aurora picture="${coverUrl(track.cover)}" ${ui.player.playing ? "moving" : ""}></aurora-light>
        ${pictureCard(coverUrl(track.cover), { className: "music-cover is-cover", swaying: ui.player.playing, attrs: "data-track-card" })}
        <div class="music-info">
          <h2 data-player-title>${escapeHtml(t(track.title))}</h2>
          <p data-player-subtitle>${escapeHtml(trackSubtitle(track))}</p>
          ${renderPlayerSeek()}
          ${renderPlayerControls("music-player-controls")}
        </div>
      </div>
      ${list.index === undefined ? musicHome() : `<div class="music-tracks">${rows.map(({ title, composer, duration, index }, place) => `<button class="music-track ${index === ui.player.index ? "is-active" : ""} ${index === ui.player.index && ui.player.playing ? "is-playing" : ""}" type="button" data-player-track="${index}" aria-pressed="${index === ui.player.index && ui.player.playing}"><i aria-hidden="true"><b>${place + 1}</b><span></span><span></span><span></span></i><strong>${escapeHtml(t(title))}</strong>${composer ? `<small aria-label="${escapeHtml(t("Composed by {name}", { name: composer }))}">${escapeHtml(composer)}</small>` : ""}<time>${formatPlayerTime(duration)}</time></button>`).join("")}</div>`}
    </div>
  </div>`;
}

// What programs print is English in every language of the system.
function renderHornfetch() {
  const ratio = window.devicePixelRatio || 1;
  return hornfetchMarkup(currentUser().name.toLowerCase(), {
    up: runningFor(),
    memory: sampleOf(runningApps(), monitor.tick, 0).memory,
    width: Math.round(window.innerWidth * ratio),
    height: Math.round(window.innerHeight * ratio),
    theme: { light: "Light", dark: "Dark", "system-dark": "System dark" }[ui.theme],
    locale: { ja: "ja_JP.UTF-8" }[getLanguage()] ?? "en_US.UTF-8",
  });
}

// The shells, one in each Terminal window: { path, last (the folder before, for `cd -`), typed and
// turned (for the arrow keys), greeting (what hornfetch said at the start), history }
const consoles = new Map();

function consoleOf(windowId) {
  const user = currentUser().id;
  if (consoles.get(windowId)?.user !== user) consoles.set(windowId, { user, path: "~/Projects/new-desktop-mockup", last: null, typed: [], turned: 0, greeting: null, history: [] });
  return consoles.get(windowId);
}

// A shell ends with its window; one that rests on a shelf goes on.
function endConsoles() {
  for (const id of consoles.keys()) {
    const win = state.windows[id];
    if (!win || (!win.open && !win.workspaceId)) consoles.delete(id);
  }
}

function runTerminalCommand(shell, command) {
  if (command === "hornfetch" || command.startsWith("hornfetch ")) return renderHornfetch();
  const { lines, cwd, open, app, clear } = runCommand(command, { cwd: shell.path, last: shell.last, user: currentUser().id });
  if (cwd) [shell.last, shell.path] = [shell.path, cwd];
  if (clear) return null;
  if (app) window.setTimeout(() => startApp(app));
  if (open) window.setTimeout(() => openFromTerminal(open));
  return lines.map((parts) => `<p class="term-line">${parts.map(({ text, tone }) => (tone ? `<span class="term-${tone}">${escapeHtml(text)}</span>` : escapeHtml(text))).join("") || " "}</p>`).join("");
}

// `xdg-open`: a folder, a file in its app, or else the folder of it with its preview
function openFromTerminal(file) {
  if (!file.folder && openInApp(file)) return undefined;
  startApp("files");
  const { focusedWindowId: windowId } = state;
  openFileFolder(windowId, file.folder ? file.path : file.path.slice(0, file.path.lastIndexOf("/")) || "/");
  if (file.folder) return undefined;
  if (file.name.startsWith(".") && !ui.filesHidden) setFilesHidden(true);
  selectFile(windowId, file.name);
  return showFilePreview(windowId, true);
}

function renderTerminalLines(shell) {
  shell.greeting ??= renderHornfetch();
  const history = shell.history
    .map(
      (entry) =>
        `<p><span class="term-prompt">${escapeHtml(entry.path)}</span> <span class="term-cmd">${escapeHtml(entry.command)}</span></p>${entry.outputHtml}`,
    )
    .join("");
  return `${shell.greeting}${history}
    <form class="terminal-form" data-terminal-form>
      <span class="term-prompt">${escapeHtml(shell.path)}</span>
      <span class="term-caret-static">❯</span>
      <input class="terminal-input" name="command" type="text" autocomplete="off" spellcheck="false" aria-label="${escapeHtml(t("Terminal command input"))}" placeholder="try: ls, cd, tree, help" />
    </form>`;
}

// Tab completes a name; the arrow keys bring back what was typed before.
function handleTerminalKey(event) {
  const input = event.target.closest(".terminal-input");
  if (!input || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || event.isComposing) return;
  const shell = consoleOf(input.closest(".window")?.dataset.windowId);
  if (event.key === "Tab" && input.value) input.value = complete(input.value, { cwd: shell.path });
  else if (["ArrowUp", "ArrowDown"].includes(event.key)) {
    const count = shell.typed.length;
    shell.turned = Math.max(0, Math.min(count, shell.turned + (event.key === "ArrowUp" ? 1 : -1)));
    input.value = shell.turned ? shell.typed[count - shell.turned] : "";
  } else return;
  event.preventDefault();
  event.stopPropagation();
}

function refreshTerminalWindows() {
  for (const [id, element] of windowEls) {
    const win = state.windows[id];
    if (!win || win.content !== "terminal") continue;
    const body = $(".window-body", element);
    if (body) body.innerHTML = renderTerminalContent(win);
  }
}

function renderTerminalContent(win) {
  return `<div class="content content-terminal">
    <div class="terminal-lines" data-terminal-lines lang="en">${renderTerminalLines(consoleOf(win.id))}</div>
  </div>`;
}

function renderCalendarContent() {
  return calendarMarkup({ today: todayDay(), month: ui.calendarMonth, day: ui.agendaDay, events: CALENDAR_EVENTS });
}

// The day whose plans stand beside the month
function showAgendaDay(key) {
  ui.agendaDay = key;
  for (const [win] of desk.windows("calendar")) redrawApp(win);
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
        { duration: pace("move"), easing: curve("apple") },
      );
    }
  }
  renderShelves();
}

function renderHelpContent(win) {
  const topic = sidebarEntry(win, HELP_TOPICS);
  const next = HELP_TOPICS[HELP_TOPICS.indexOf(topic) + 1];
  const body = topic.items
    ? `<div class="help-cards">${topic.items
        .map(([icon, title, text]) => infoCard({ icon, title: t(title), text: helpText(t(text)) }))
        .join("")}</div>`
    : `<div class="help-keys">${niriShortcutGroups()
        .map((group) => `<section><h3>${escapeHtml(group.title)}</h3><dl class="app-sheet">${group.items
          .map(({ keys, label }) => `<div><dt>${escapeHtml(label)}</dt><dd>${keyCaps(keys)}</dd></div>`)
          .join("")}</dl></section>`)
        .join("")}</div>`;
  return `<div class="content content-help">
    ${sidebar({ label: t("Help"), className: "settings-sidebar help-sidebar", groups: [["", HELP_TOPICS.map(({ id, icon, title }) => sidebarRow({ id, icon, label: t(title), active: id === topic.id }))]] })}
    <div class="settings-pane help-pane">
      <header class="help-hero"><div><h2>${escapeHtml(t(topic.title))}</h2><p>${escapeHtml(t(topic.lead))}</p></div><svg class="help-art" viewBox="0 0 240 134" aria-hidden="true">${HELP_ART[topic.id]}</svg></header>
      ${body}
      ${next ? `<button class="help-next" type="button" data-sidebar-entry="${next.id}"><span>${escapeHtml(t("Next"))}</span><strong>${escapeHtml(t(next.title))}</strong>${svgIcon("chevronRight")}</button>` : ""}
    </div>
  </div>`;
}

function menuModeLabel(mode) {
  if (mode === "lim") return t("Title bar");
  if (mode === "dropdown") return t("Dropdown");
  if (mode === "statusbar") return t("Status bar");
  return t("Off");
}

// Pages of the Settings sidebar, those of one group beside each other. A page has one or more sheets of rows, each
// with a heading if there are several.
const SETTINGS_SECTIONS = [
  { id: "appearance", group: "Screen and pointer", label: "Appearance", icon: "brush", title: "Theme and colors", sheets: () => [[null, `
    ${choiceRow({ title: t("Theme"), note: t("Light, dark, or a dark system UI with light app windows."), className: "theme-segment", attribute: "data-theme-mode", chosen: ui.theme, options: THEME_MODES.map((mode) => [mode, themeLabel(mode)]) })}
    ${settingRow({ title: t("Theme Set"), note: t("A whole design at once: all its sets and its wallpaper. Each of them can be exchanged alone afterwards."), className: "setting-row-wide", control: themeSetPictures() })}
    ${settingRow({ title: t("Visual Set"), note: t("The look of the system as a whole: pages, glass, buttons, shadows and corners. The layout of apps stays the same."), className: "setting-row-wide", control: visualSetChoice(ui.visualSet) })}
    ${settingRow({ title: t("Icon Set"), note: t("Symbols, app icons, and files and folders. It can be chosen apart from the Visual Set."), className: "setting-row-wide", control: iconSetChoice(ui.iconSet) })}
    ${settingRow({ title: t("Wallpaper"), note: wallpaperNote("desktop"), className: "setting-row-wide is-wallpaper", control: wallpaperChoiceMarkup("desktop") })}
    ${wallpaperMovesRow()}
    ${displayOptionRow("watermark", "Watermark", "Name and build of this test version in the lower right corner of the desktop, on every wallpaper.")}
    ${settingRow({ title: t("Bitmap text"), note: t("Letters with hard edges, as on old screens, in the font of the design. Logos and fields to write in stay as they are."), control: switchButton({ label: t("Bitmap text"), on: ui.bitmapText, attrs: { "data-bitmap-text": "" } }) })}
    ${settingRow({ title: t("Accent color"), note: t("Take it from the wallpaper, pick a template or choose your own."), className: "setting-row-wide", control: accentSettingMarkup() })}
    ${settingRow({ title: t("Background of app icons"), note: t("Light or dark, or whichever goes with the theme."), className: "setting-row-wide", control: iconTileChoice(ui.iconTile) })}
    ${hasOneHue() ? settingRow({ title: t("App icons in one color"), note: t("Every app has a plain sign in the accent color. The background of app icons says whether it is light or dark."), control: switchButton({ label: t("App icons in one color"), on: ui.iconOneHue, attrs: { "data-icon-one-hue": "" } }) }) : ""}`]] },
  { id: "screens", group: "Screen and pointer", label: "Start and sign-in", icon: "lock", title: "Screens outside the desktop", sheets: () => [["Start and end", `
    ${settingRow({ title: t("Boot Set"), note: t("The look of the start, of shutting down and of restarting."), className: "setting-row-wide", control: screenSetChoice("boot", ui.bootSet) })}`],
    ["Sign-in screen", `
    ${settingRow({ title: t("Login Set"), note: t("The look of the login manager: signing in and logging out."), className: "setting-row-wide", control: screenSetChoice("login", ui.loginSet) })}
    ${screenWallpaperRow("login")}
    ${screenMovesRow("login")}`],
    ["Lock screen", `
    ${settingRow({ title: t("Lock Set"), note: t("The look of the lock screen, which belongs to the shell."), className: "setting-row-wide", control: screenSetChoice("lock", ui.lockSet) })}
    ${screenWallpaperRow("lock")}
    ${screenMovesRow("lock")}`],
    ["Computer", settingRow({ title: t("Setup of the firmware (UEFI)"), note: t("The logo at power-on, its color and whether it stays during the start are set there. F2 opens it as well, while the logo is shown."), control: pushButton({ label: t("Restart to setup"), icon: "restart", attrs: { "data-session-action": "restartToSetup" } }) })]] },
  { id: "display", group: "Screen and pointer", label: "Display", icon: "sparkle", title: "Glass and movement", sheets: () => [[null, !setHas("transparency") ? `${hasClearBars() ? displayOptionRow("transparency", "Transparency", "The status bar, the launcher, menus and the background of the shelves let the desktop show through. When off, they are solid.") : settingRow({ title: t("Nothing to set for glass"), note: t("The Visual Set in use has no glass and no light.") })}
    ${hasFrames() ? displayOptionRow("animations", "Animations", "Windows come and go as a frame that jumps from size to size.") : ""}` : `
    ${choiceRow({ title: t("Material"), note: t("Light Glass is blurred evenly, Basic is see-through without any blur and the lightest to draw. Scenery Glass shows only the wallpaper, in windows alone."), attribute: "data-window-material-choice", chosen: ui.windowMaterial, options: WINDOW_MATERIALS.map(([id, label]) => [id, t(label)]) })}
    ${displayOptionRow("transparency", "Transparency", "Glass lets the desktop show through. When off, bars, menus and panels are solid.")}
    ${displayOptionRow("opaqueUnfocused", "Opaque unfocused", "Quiet windows turn solid when they lose focus. When off, they stay glass.")}
    ${displayOptionRow("effects", "Effects", "The light under the pointer, refraction at the rim of the glass, and glows.")}
    ${displayOptionRow("animations", "Animations", "Movement when things open, close and change place.")}`]] },
  { id: "pointer", group: "Screen and pointer", label: "Pointer", icon: "pointer", title: "Look and size", sheets: () => [[null, `
    ${settingRow({ title: t("Cursor Set"), note: t("The shapes of the pointer. It can be chosen apart from the Icon Set; over a picture the pointer takes its shape on."), className: "setting-row-wide", control: cursorSetChoice(ui.cursorSet) })}
    ${settingRow({ title: t("Look"), note: t("High contrast is yellow with a black and a white edge and shows on any background."), className: "setting-row-wide", control: pointerLookMarkup() })}
    ${choiceRow({ title: t("Size"), attribute: "data-pointer-size", chosen: ui.pointer.size, options: POINTER_SIZES.map(([id, label]) => [id, t(label)]) })}
    ${settingRow({ title: t("Grow when shaken"), note: t("Move the mouse quickly to and fro to find the pointer."), control: switchButton({ label: t("Grow when shaken"), on: ui.pointer.shake, attrs: { "data-pointer-shake": true } }) })}`]] },
  { id: "windows", group: "Windows and bars", label: "Windows", icon: "window", title: "Focus, title bar and border", sheets: () => [[null, `
    ${settingRow({ title: t("Focus under the pointer"), note: t("Move the pointer over a window to focus it. When off, click a window to focus it."), control: switchButton({ label: t("Focus under the pointer"), on: ui.focusFollowsPointer, attrs: { "data-focus-follows": true } }) })}
    ${settingRow({ title: t("Window gap"), note: t("Space between tiled windows. Columns expand to fill the free area."), control: slider({ label: t("Window gap"), value: ui.tilingGap, max: 24, unit: "px", attrs: { "data-tiling-gap": true } }) })}`], ...frameSheets()] },
  { id: "menus", group: "Windows and bars", label: "Menus", icon: "menu", title: "Menus of the apps", sheets: () => [[null, `
    ${choiceRow({ title: t("App menu"), label: t("App menu style"), note: t("Where the menus of an app are: in one dropdown, side by side in the title bar or the status bar, or in a menu bar of the app when this is off."), attribute: "data-menu-mode", chosen: state.appMenuMode, options: State.APP_MENU_MODES.map((mode) => [mode, menuModeLabel(mode)]) })}
    ${choiceRow({ title: t("Show menus"), note: t("For menus in the title bar or the status bar: always beside the title, or in its place while the pointer is over the bar."), attribute: "data-menu-reveal", chosen: state.appMenuReveal, disabled: !["lim", "statusbar"].includes(state.appMenuMode), options: State.APP_MENU_REVEALS.map((reveal) => [reveal, reveal === "hover" ? t("On hover") : t("Always")]) })}
    ${choiceRow({ title: t("App name"), note: t("How the focused app is shown. A click on it opens its menu."), attribute: "data-app-name-display", chosen: ui.appNameDisplay, options: [["full", "Icon and title"], ["app", "Icon and name"], ["title", "Title only"], ["name", "Name only"], ["icon", "Icon only"]].map(([display, label]) => [display, t(label)]) })}`]] },
  { id: "statusbar", group: "Windows and bars", label: "Status bar", icon: "menubar", title: "Size, contents and places", sheets: () => [
    ["Size and ends", `${barRow("statusbar", "Status bar height", "Windows begin below it.")}
    ${choiceRow({ title: t("Button to show the desktop"), note: t("A picture at the right end of the bar. Without it that end still does the same and lights up under the pointer. Automatic leaves it to the Visual Set."), attribute: "data-desktop-button", chosen: ui.desktopButton, options: DESKTOP_BUTTONS.map(([id, label]) => [id, t(label)]) })}`],
    ["Joined parts", `${Object.entries(STATUS_LINK_META).map(([id, { label, note }]) => settingRow({ title: t(label), note: t(note), control: statusLinkToggle(id) })).join("")}`],
    ["Places", `${State.STATUS_PARTS.map((part) => choiceRow({
      title: t({ app: "Place of the app name" }[part] || STATUS_PART_META[part].label),
      attribute: "data-status-place",
      chosen: `${part}:${State.STATUS_ZONES.find((zone) => ui.customization.status[zone].includes(part))}`,
      disabled: isJoined(part),
      options: [["left", "Left"], ["center", "Center"], ["right", "Right"]].map(([zone, label]) => [`${part}:${zone}`, t(label)]),
    })).join("")}`, "Customize in the Control Center also lets you drag them into any order."],
  ] },
  { id: "desktop", group: "Windows and bars", label: "Desktop", icon: "desktop", title: "Shelves, dock and overview", sheets: () => [[null, `
    ${choiceRow({ title: t("Shelves"), note: t(SHELVES_NOTE), attribute: "data-shelves-choice", chosen: state.shelves || "both", options: SHELF_CHOICES.map(([id, label]) => [id, t(label)]) })}
    ${barRow("shelf", "Shelf width", "The thumbnails grow with it.")}
    ${choiceRow({ title: t("Shelf background"), note: t("Something behind the thumbnails that reaches to the edge of the screen. Automatic leaves it to the Visual Set."), attribute: "data-shelf-ground", chosen: ui.shelfGround, options: SHELF_GROUNDS.map(([id, label]) => [id, t(label)]) })}
    ${barRow("dock", "Dock height", "The icons grow with it.")}
    ${choiceRow({ title: t("Overview background"), note: t("What shows behind the workspaces in the overview."), attribute: "data-overview-backdrop-choice", chosen: ui.overviewBackdrop, options: [["blur", t("Blurred wallpaper")], ["plain", t("Solid color")]] })}
    ${!setHas("shelfTilt") ? "" : settingRow({ title: t("Shelf tilt"), note: t("Left and right shelves lean toward the center."), control: slider({ label: t("Shelf tilt"), value: ui.shelfTilt, max: MAX_SHELF_TILT, unit: "°", attrs: { "data-shelf-tilt": true } }) })}`]] },
  { id: "notifications", group: "System", label: "Notifications", icon: "bell", title: "Alerts and badge", sheets: () => [[null, `
    ${settingRow({ title: t("Do Not Disturb"), note: t("The same as Focus in the Control Center: hides the badge while it is on."), control: switchButton({ label: t("Do Not Disturb"), on: ui.control.focus, attrs: { "data-focus-mode": true } }) })}
    ${settingRow({ title: t("Position on the screen"), note: t("Where new notifications come up."), control: bannerPlacesMarkup() })}
    ${displayOptionRow("notificationBadge", "Badge in the status bar", "A red dot beside the Control Center icon marks new notifications.")}`], ["Groups by app", `
    ${noticeGroupRow("center", "In the Notification Center", "The newest one lies on the others. A press spreads them out.")}
    ${noticeGroupRow("popups", "In pop-ups", "A further one from the same app lies down on the one that is still there.")}`]] },
  { id: "sound", group: "System", label: "Sound", icon: "volume", title: "Sounds of the system", sheets: () => [[null, `
    ${soundOptionRow("systemSounds", "System sounds", "Starting up, signing in, notifications and errors. The volume is in the Control Center.")}
    ${settingRow({ title: t("Sound Set"), note: t("The sounds of the system as a whole. Music and the sounds of games are not part of it."), className: "setting-row-wide", control: soundSetChoice(ui.soundSet) })}
`], ...Object.entries(SOUND_GROUPS).map(([group, uses]) => [group, Object.keys(uses).map(heardSoundRow).join("")])] },
  { id: "language", group: "System", label: "Language", icon: "globe", title: "Language of the system", sheets: () => [[null, `
    ${settingRow({ title: t("Language"), note: t("Switch interface language between English and Japanese."), control: languageSwitcherMarkup() })}`]] },
  { id: "config", group: "System", label: "Settings files", icon: "file", title: "Settings as KDL", sheets: () => [
    ["Programs", COMPONENTS.filter(({ app }) => !app).map(({ id, label, path, about }) => settingRow({ title: t(label), note: `${t(about)} ${path}`, control: pushButton({ label: t("Export"), icon: "download", attrs: { "data-config-export": id } }) })).join(""), "Every change is saved there at once. An app has a file of its own; export it from the menu of the app or from its details."],
    ["All in one", settingRow({ title: EXPORT_NAME, note: t("One file with a node for each program and app."), control: pushButton({ label: t("Export all"), icon: "download", tone: "main", attrs: { "data-config-export": "all" } }) })],
  ] },
  { id: "about", group: "System", label: "About", icon: "info", title: OS_NAME, sheets: () => [[null, `
    <div class="setting-row about-row">${ownLogo("ox-about")}<span>${osName({ manner: logoManner() })}<small>${escapeHtml(t("Evaluation copy"))} ${OS_BUILD}</small></span></div>
    ${settingRow({ title: t("Reset mockup"), note: t("Puts windows, shelves and settings back to the initial state."), control: pushButton({ label: t("Reset"), tone: "danger", attrs: { "data-mockup-reset": true } }) })}`]] },
];

// The arrow and the hand on a light and a dark ground
const pointerLookPicture = (look) => `<i class="pointer-sample">${look === "system" ? svgIcon("globe").repeat(2) : pointerMarkup("default", look, 38) + pointerMarkup("pointer", look, 38)}</i>`;
function pointerLookMarkup() {
  return pictureChoice({ label: t("Look"), options: POINTER_LOOKS.map(([id, label]) => ({ text: t(label), picture: pointerLookPicture(id), active: id === ui.pointer.look, attrs: { "data-pointer-look": id } })) });
}

// The wallpapers as they are, laid out for the whole screen and made small
function wallpaperChoiceMarkup(place) {
  const scene = (id, tone = "") => `<i class="wallpaper-scene" data-scene="${id}" data-tone="${tone}"></i>`;
  const pictureOf = ({ id, colors }) => (colors ? scene(id) : lightAndDark((tone) => scene(id, tone)));
  const own = ownWallpaper(place);
  const attrs = (id) => ({ "data-wallpaper-choice": id, "data-wallpaper-place": place });
  return pictureChoice({ label: t("Wallpaper"), options: [
    ...(place === "desktop" ? [] : [{ text: t("Same as the desktop"), picture: pictureOf(WALLPAPERS.find(({ id }) => id === ui.wallpaper)), active: !own, attrs: attrs("") }]),
    ...WALLPAPERS.map((wallpaper) => ({ text: t(wallpaper.label), picture: pictureOf(wallpaper), active: wallpaper.id === own, attrs: attrs(wallpaper.id) })),
  ] });
}

// With a set that has a ground of its own the row shows that, as no wallpaper would be seen.
const screenWallpaperRow = (place) => settingRow({ title: t("Wallpaper"), note: wallpaperNote(place), className: `setting-row-wide is-screen-wallpaper is-for-${place}`, control: hidesWallpaper(place) ? screenGroundChoice(place, ui[`${place}Set`]) : wallpaperChoiceMarkup(place) });

const bannerPlacesMarkup = () => `<span class="banner-places" role="group" aria-label="${escapeHtml(t("Position on the screen"))}">${BANNER_PLACES.map((place) => `<button type="button" data-banner-place-choice="${place}" aria-pressed="${ui.bannerPlace === place}" aria-label="${escapeHtml(t(BANNER_PLACE_LABELS[place]))}" title="${escapeHtml(t(BANNER_PLACE_LABELS[place]))}"></button>`).join("")}</span>`;

function renderSettingsContent(win) {
  const section = sidebarEntry(win, SETTINGS_SECTIONS);
  return `<div class="content content-settings">
    ${sidebar({ label: t("Settings"), className: "settings-sidebar", groups: grouped(SETTINGS_SECTIONS, ({ id, label, icon }) => sidebarRow({ id, icon, label: t(label), active: id === section.id })) })}
    <div class="settings-pane">
      ${pageHead(t(section.label), t(section.title))}
      ${section.sheets().map(([heading, rows, note]) => `${heading ? `<h3 class="sheet-heading">${escapeHtml(t(heading))}</h3>` : ""}<div class="app-sheet">${rows}</div>${note ? `<p class="setting-note">${escapeHtml(t(note))}</p>` : ""}`).join("")}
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
  const ids = ui.launcherCategories ? appsByCategory().flatMap(({ apps }) => apps) : appsByName(appName, getLanguage());
  for (const app of ids.map((id) => APPS[id])) {
    results.push({
      id: `app:${app.id}`,
      type: "app",
      targetId: app.id,
      title: appName(app.id),
      subtitle: t(APP_ABOUT[app.id]),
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
      icon: "spaces",
      color: "#8fb8ff",
      action: { type: "panel", panel: "workspaces" },
    },
    {
      id: "panel:groups",
      type: "panel",
      panel: "groups",
      title: t("Group list"),
      subtitle: t("{count} groups", { count: Object.keys(state.groups).length }),
      icon: "stack",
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
      icon: "spaces",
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
      icon: "spaces",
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
      icon: "reset",
      color: "#ff9270",
      action: { type: "reset" },
    },
  );

  return results;
}

const BANNER_PLACE_LABELS = { "top-left": "Top left", "top-center": "Top center", "top-right": "Top right", "bottom-left": "Bottom left", "bottom-center": "Bottom center", "bottom-right": "Bottom right" };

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
          icon: clipboardIcon(clip),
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

// Apps stand apart from everything else the launcher finds. The whole list of
// them is divided by category; what a search found stays in the order of how well it fits.
function appsFirst(found, divided) {
  const isApp = ({ type }) => type === "app";
  const apps = found.filter(isApp);
  const others = found.filter((result) => !isApp(result));
  const headers = new Map();
  if (others.length) headers.set(apps.length, { label: t("Other"), count: others.length });
  if (divided) {
    let at = 0;
    for (const { name, apps: { length } } of appsByCategory(apps.map(({ targetId }) => targetId))) {
      headers.set(at, { label: t(name), count: length, category: true });
      at += length;
    }
  } else if (apps.length) headers.set(0, { label: t("Apps"), count: apps.length });
  return { results: [...apps, ...others], headers };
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
    ({ results, headers: sectionHeaders } = appsFirst(query ? State.searchState(state, ui.launcherQuery) : defaultLauncherResults(), !query && ui.launcherCategories));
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
        ${pushButton({ label: t("Organize shelves"), small: true, attrs: { "data-ai-suggestion": "Organize my windows and clipboards" } })}
        ${pushButton({ label: t("Focus mode"), small: true, attrs: { "data-ai-suggestion": "How does focus mode feel?" } })}
        ${pushButton({ label: t("Workspaces"), small: true, attrs: { "data-ai-suggestion": "Explain workspaces" } })}
      </div>`;
    }
  }

  els.launcherResults.classList.toggle("is-grid", ui.launcherView === "grid");
  const back = panel
    ? backButton({ label: t("Back"), attrs: { "data-launcher-back": true } })
    : "";
  const groupingLabels = { all: t("All"), workspace: t("By workspace"), group: t("By group") };
  const groupingBar = panel && LAUNCHER_GROUPABLE_PANELS.has(panel)
    ? `<div class="palette-grouping" role="group" aria-label="${escapeHtml(t("View"))}">${LAUNCHER_GROUPINGS.map((mode) => {
        const active = ui.launcherGrouping === mode;
        return `<button type="button" class="${active ? "is-active" : ""}" data-launcher-grouping="${mode}" aria-pressed="${active}">${escapeHtml(groupingLabels[mode])}</button>`;
      }).join("")}</div>`
    : "";
  // What a search found stays in the order of how well it fits.
  const appOrder = panel || query
    ? ""
    : `<div class="palette-view-toggle" role="group" aria-label="${escapeHtml(t("Order of the apps"))}">${[[false, "By name", "byName"], [true, "By category", "byCategory"]].map(([on, label, icon]) => {
        const active = ui.launcherCategories === on;
        return `<button type="button" class="palette-view-btn ${active ? "is-active" : ""}" data-launcher-categories="${on}" aria-pressed="${active}" aria-label="${escapeHtml(t(label))}" title="${escapeHtml(t(label))}">${svgIcon(icon)}</button>`;
      }).join("")}</div>`;
  const emptyHint = panelText ? t(panelText.empty) : t("Try an app, a workspace, or ask the mock AI.");
  // The back button lives in the search row, what changes the look of the list at the bottom left.
  if (els.launcherBackSlot) els.launcherBackSlot.innerHTML = back;
  const aiShown = Boolean(ui.aiResponse || ui.aiOpen);
  const aiButton = panel
    ? ""
    : `<button class="palette-ai-button ${aiShown ? "is-active" : ""}" type="button" data-launcher-ai aria-expanded="${aiShown}" aria-controls="launcher-ai" title="${escapeHtml(t("Ask mock AI"))}">${svgIcon("sparkle")}<span>${escapeHtml(t("Mock AI"))}</span></button>`;
  if (els.launcherTools) els.launcherTools.innerHTML = aiButton;
  if (els.launcherOrder) els.launcherOrder.innerHTML = groupingBar + appOrder;
  els.launcherPalette.classList.toggle("is-in-panel", Boolean(panel));
  // Each category has rows of its own.
  els.launcherResults.classList.toggle("has-categories", [...sectionHeaders.values()].some(({ category }) => category));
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
              <span class="result-type">${escapeHtml(result.type === "app" && query ? t(categoryName(result.targetId)) : resultTypeLabel(result.type))}</span>
              ${active ? `<span class="result-enter">↵</span>` : ""}
            </button>`;
          })
          .join("")
      : `<div class="palette-empty">${svgIcon("search")}<strong>${escapeHtml(t("No matches"))}</strong><span>${escapeHtml(emptyHint)}</span></div>`);

  const activeRow = $(".result-row.is-active", els.launcherResults);
  // The first one takes its heading along.
  if (ui.launcherActiveIndex === 0) els.launcherResults.scrollTop = 0;
  else if (activeRow) activeRow.scrollIntoView({ block: "nearest" });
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
  wallpaperMotion?.follow(wallpaper);
  scene.innerHTML = `<div class="overview-label"></div><div class="overview-screen"></div><div class="overview-content"></div>`;
  scene.querySelector(".overview-screen").append(wallpaper, document.querySelector(".watermark").cloneNode(true));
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
  placeElement(element, box.x, box.y);
  element.style.width = `${box.width}px`;
  element.style.height = `${box.height}px`;
  element.style.zIndex = String(State.getWindowZIndex(state, win, Boolean(position)));
  return element;
}

function overviewShelfElement(workspaceId, side) {
  const shelf = document.createElement("div");
  shelf.className = `shelf shelf-${side} overview-shelf`;
  const groups = shelfVisibleGroups(workspaceId, side);
  shelf.innerHTML = `<div class="shelf-scroll"><div class="shelf-groups">${groups.map((group) => renderShelfGroup(group, side, null)).join("")}</div></div>`;
  const ground = document.createElement("i");
  ground.className = `shelf-ground shelf-ground-${side} overview-shelf`;
  return [shelf, ground];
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
  content.append(...shelves.flat());
  const dragged = new Set((ui.drag?.items || []).map((item) => `${item.groupId}:${item.id}`));
  for (const [shelf] of shelves) {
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
      { duration: pace("long"), easing: curve("apple") },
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
  wallpaperMotion?.lookAgain();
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
    if (!state.windows[drag.windowId]?.pinned && !State.liesOnTiles(state.windows[drag.windowId]) && State.getWorkspaceLayout(state, workspaceId) === "tiling") {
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
    if (position) placeElement(element, position.x + next, position.y);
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
  overview.closeTimer = window.setTimeout(removeOverview, prefersReducedMotion() ? 0 : pace("long"));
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
      <span class="eyebrow">${escapeHtml(t("Keyboard shortcuts"))}</span>
      <strong>${escapeHtml(t("Window operations (niri-style)"))}</strong>
      <span class="shortcut-note">${escapeHtml(t("Mod = Meta/Super key · Esc closes"))}</span>
      ${closeButton({ label: t("Close keyboard shortcuts"), attrs: { "data-close-shortcuts": true } })}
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
              icon: clipboardIcon(clip),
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
      ${stepButton({ step: -1, label: t("Previous shelf workspace"), shape: "bare", className: "shelf-ws-arrow is-prev", attrs: { "data-shelf-ws-step": -1, title: workspaceName(previous.name) } })}
      <span class="shelf-ws-current">${escapeHtml(workspaceName(current.name))}</span>
      ${stepButton({ step: 1, label: t("Next shelf workspace"), shape: "bare", className: "shelf-ws-arrow is-next", attrs: { "data-shelf-ws-step": 1, title: workspaceName(next.name) } })}`;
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
// Its distance from all edges of what lies behind the shelf, if there is something.
const SHELF_SWITCH_INSET = 10;

// The switcher has two fixed places per shelf: at the very top and at the
// very bottom. It shows at the end nearer to the pointer, for a pointer near
// a thumbnail or at the place of the switcher itself.
const SHELF_SWITCH_REACH = 44;
let inkOnWallpaper = null; // (area) => "light" or "dark", from backdrop-ink.js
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
  const ground = shelf.nextElementSibling; // measured as laid out: it may still be sliding in
  const place = ground.offsetWidth
    ? { left: ground.offsetLeft + SHELF_SWITCH_INSET, width: ground.offsetWidth - 2 * SHELF_SWITCH_INSET, top: ground.offsetTop + SHELF_SWITCH_INSET, bottom: ground.offsetTop + ground.offsetHeight - SHELF_SWITCH_INSET }
    : { left: Math.round(shelfRect.left), width: Math.round(shelfRect.width), top: barBottom + SHELF_SWITCH_GAP, bottom: window.innerHeight - SHELF_SWITCH_BOTTOM };
  const top = atTop ? place.top : place.bottom - element.offsetHeight;
  element.dataset.placement = atTop ? "top" : "bottom";
  // It spans the full width of the shelf, or of what lies behind it.
  element.style.width = `${place.width}px`;
  element.style.left = `${place.left}px`;
  element.style.top = `${Math.round(top)}px`;
  element.dataset.ink = inkOnWallpaper({ x: place.left, y: top, width: place.width, height: element.offsetHeight });
}

// Which permissions are in use now: a pill with just their icons, to the right
// of the task tray. On a press it grows into a popup, like the Dynamic Island, with the apps that use them.
function permissionListMarkup(open = ui.permissionsOpen) {
  const used = State.permissionsInUse(state, PERMISSIONS_ITEMS);
  if (!used.length) return "";
  const title = escapeHtml(t("Permissions in use"));
  const icons = used.map(({ icon, title: name }) => `<i title="${escapeHtml(t(name))}">${barIcon(icon)}</i>`).join("");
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
  if (setMoves("fade")) return fadeInPlace(popup, opening);
  const box = popup.getBoundingClientRect();
  const small = pill.getBoundingClientRect();
  const timing = {
    duration: opening ? pace("long") : pace("move"),
    easing: opening ? curve("spring") : "cubic-bezier(0.4, 0, 0.2, 1)",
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
  const fading = opening ? { duration: pace("long") - 160, delay: 160, easing: curve("apple") } : { duration: pace("press"), easing: "ease-out" };
  for (const part of popup.querySelectorAll(".permission-head, .permission-item > span")) {
    play(part, { opacity: 0, filter: "blur(5px)" }, { opacity: 1, filter: "blur(0px)" }, fading);
  }
  const shell = popup.querySelector(".permission-shell");
  const size = `100% ${box.height}px`;
  return play(
    shell,
    { left: `${small.left - box.left}px`, top: `${small.top - box.top}px`, width: `${small.width}px`, height: `${small.height}px`, borderRadius: `${Math.min(parseFloat(getComputedStyle(pill).borderRadius), small.height / 2)}px`, backgroundSize: size },
    { left: "0px", top: "0px", width: `${box.width}px`, height: `${box.height}px`, borderRadius: getComputedStyle(shell).borderRadius, backgroundSize: size },
  );
}

// `beneath`: those of the same sender under it, while the group is together
function noticeRow(notice, beneath = 0) {
  const id = escapeHtml(notice.id);
  return `<div class="notification-row${notice.past ? " is-past" : ""}${beneath ? " is-stack" : ""}" data-notice-id="${id}"><button class="notification-main" type="button" data-open-notice="${id}">${noticeWords(notice)}<time>${escapeHtml(noticeAge(notice.at, Date.now()) || t("now"))}</time></button>${closeButton({ label: t("Remove"), shape: "corner", className: "notice-remove", attrs: { "data-remove-notice": notice.id } })}${notice.past ? "" : noticeTools(notice, { draft: ui.replies.get(notice.id) })}${noticeMore(beneath, { "data-notice-group": groupKey(notice) })}</div>`;
}

const shownNotices = () => (showsHistory() ? pastNotices(ui.notices) : currentNotices(ui.notices));
const senderName = (key) => (key === "system" ? t("System") : appName(key));

function renderNotificationRows() {
  const notices = shownNotices();
  if (!notices.length) return "";
  if (!ui.noticeGroups.center) return `<div class="notification-list">${notices.map((notice) => noticeRow(notice)).join("")}</div>`;
  return noticeList(groupNotices(notices).map(({ key, notices: members }) => {
    if (members.length < 2 || !ui.noticeGroupsOpen.has(key)) return { markup: noticeRow(members[0], members.length - 1) };
    const actions = [{ label: t("Show less"), attrs: { "data-notice-group": key } }, ...(showsHistory() ? [] : [{ label: t("Clear"), attrs: { "data-clear-group": key } }])];
    return { spread: true, markup: `<div class="notification-group" role="group" aria-label="${escapeHtml(senderName(key))}">${popupTitle({ title: senderName(key), actions })}${members.map((notice) => noticeRow(notice)).join("")}</div>` };
  }));
}

const noticesMarkup = () => `${noticesHeadMarkup()}
        ${renderNotificationRows() || (controlScope() === "notices" ? `<p class="notices-empty">${escapeHtml(t("No notifications"))}</p>` : "")}`;

// What a part of the list shows, but for the times and what is drawn anew each time
function noticeLook(part) {
  const copy = part.cloneNode(true);
  for (const time of copy.querySelectorAll("time")) time.remove();
  const ids = [part, ...part.querySelectorAll("[data-notice-id]")].map(({ dataset }) => dataset.noticeId);
  return [part.tagName, part.classList.contains("is-stack"), part.classList.contains("is-past"), ids, copy.textContent.replace(/\s+/g, " "), copy.querySelectorAll("button, input").length].join();
}

// Only the list changes in the open popup, and in it only what is new: anything drawn
// anew blinks, above all the Control Center beside it.
function renderNoticeList() {
  const section = els.popover.querySelector(".control-notifications");
  if (!section) return;
  const template = document.createElement("template");
  template.innerHTML = noticesMarkup();
  const [head, list] = [".popover-head", ".notification-list"].map((part) => {
    const own = ({ children }) => [...children].find((child) => child.matches(part));
    return { old: own(section), next: own(template.content) };
  });
  if (!list.old || !list.next) section.replaceChildren(template.content);
  else {
    if (head.old.textContent !== head.next.textContent) head.old.replaceWith(head.next);
    const kept = new Map([...list.old.children].map((part) => [noticeLook(part), part]));
    const parts = [...list.next.children].map((part) => {
      const look = noticeLook(part);
      const own = kept.get(look);
      if (!own) return part;
      kept.delete(look);
      const times = part.querySelectorAll("time");
      own.querySelectorAll("time").forEach((time, index) => (time.textContent = times[index].textContent));
      return own;
    });
    for (const part of [...list.old.children]) if (!parts.includes(part)) part.remove();
    // Those that stay are not taken out for it: that would draw them anew as well.
    parts.forEach((part, index) => part !== list.old.children[index] && list.old.insertBefore(part, list.old.children[index] ?? null));
  }
  renderControlBlur();
}

function spreadNotices(key) {
  const open = !ui.noticeGroupsOpen.has(key);
  if (open) ui.noticeGroupsOpen.add(key);
  else ui.noticeGroupsOpen.delete(key);
  const newest = shownNotices().find((notice) => groupKey(notice) === key)?.id;
  const from = els.popover.querySelector(`[data-notice-id="${CSS.escape(newest)}"]`)?.getBoundingClientRect().top;
  renderNoticeList();
  els.popover.querySelector(`[data-notice-group="${key}"]`)?.focus({ preventScroll: true });
  if (prefersReducedMotion()) return;
  // They come out from under the newest one, or go back there.
  const top = els.popover.querySelector(`[data-notice-id="${CSS.escape(newest)}"]`);
  const rows = open ? [...top.parentElement.querySelectorAll(".notification-row")] : [top];
  rows.forEach((row, index) => {
    const moved = from - row.getBoundingClientRect().top;
    row.animate([{ translate: `0 ${moved}px`, opacity: index ? 0 : 1 }, { translate: "0 0", opacity: 1 }], { duration: pace("move") + index * 30, easing: curve("apple") });
  });
}

// A press on a tool of a notification, in the list or in a pop-up. Answers whether
// it was one.
function handleNoticeTool(event) {
  const button = event.target.closest("[data-notice-tool], [data-send-form]");
  if (!button) return false;
  if (isLocked()) {
    setLockRevealed(true);
    return true;
  }
  if (button.hasAttribute("data-send-form")) {
    button.closest("form").requestSubmit();
    return true;
  }
  const id = button.closest("[data-notice-id]").dataset.noticeId;
  const notice = ui.notices.find((entry) => entry.id === id);
  if (!notice) return true;
  const action = button.dataset.noticeTool;
  if (action === "reply") {
    const place = button.closest(".banner") ? els.banners : els.popover;
    ui.replies.set(id, "");
    if (place === els.banners) holdBanner(id, true);
    renderNoticeTools(id);
    place.querySelector(`[data-notice-id="${CSS.escape(id)}"] [name="text"]`)?.focus({ preventScroll: true });
  }
  if (action === "choose") answerInPlace(notice, button.dataset.choice);
  if (action === "copy") {
    navigator.clipboard?.writeText(notice.code).catch(() => {});
    showToast(t("Code copied"));
    answerInPlace(notice, "Code copied");
  }
  return true;
}

function handleNoticeReply(event) {
  const form = event.target.closest("[data-notice-form]");
  if (!form) return;
  event.preventDefault();
  const notice = ui.notices.find(({ id }) => id === form.closest("[data-notice-id]").dataset.noticeId);
  const text = form.elements.text.value.trim();
  if (!notice || !text) return;
  if (notice.reply.thread) sendMessage(notice.reply.thread, text);
  else sendRelayMessage(text, notice.reply.channel);
  showToast(t("Reply sent"));
  answerInPlace(notice, text, true);
}

function answerInPlace({ id }, text, own = false) {
  ui.replies.delete(id);
  closeBanner(id);
  glideRows(() => setNotices(answerNotice(ui.notices, id, text, own)));
}

// Wherever the notification shows: a field opens, or its code is over. Only that row
// of tools changes; the rest of the notification stays as it is.
function renderNoticeTools(id) {
  const notice = ui.notices.find((entry) => entry.id === id);
  if (!notice || notice.past) return;
  for (const element of document.querySelectorAll(`:is(#banners, #popover) [data-notice-id="${CSS.escape(id)}"]`)) {
    if (element.inert) continue;
    const before = element.querySelector(".notice-tools");
    before.insertAdjacentHTML("afterend", noticeTools(notice, { draft: ui.replies.get(id) }));
    const after = before.nextElementSibling;
    const button = before.querySelector('[data-notice-tool="reply"]');
    if (!prefersReducedMotion()) {
      if (button && after.querySelector(".notice-reply")) growReplyField(button, after);
      else if (before.querySelector(".notice-reply")) after.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: pace("move") / 2, easing: curve("apple") });
    }
    before.remove();
  }
}

// The button itself becomes the field: it grows from its place, its word fades, and
// the button to send comes out at the end of it.
function growReplyField(button, tools) {
  const [field, send] = tools.querySelector(".notice-reply").children;
  const width = send.offsetWidth;
  const timing = { duration: pace("move"), easing: curve("apple") };
  const [from, to] = [button.offsetWidth, field.offsetWidth];
  field.animate([{ maxWidth: `${from}px` }, { maxWidth: `${to + width}px` }], timing);
  send.style.overflow = "hidden";
  send.animate([{ width: "0px", minWidth: "0px", paddingInline: "0px", marginLeft: "-8px", opacity: 0 }, { opacity: 0, offset: 0.35 }, { width: `${width}px`, minWidth: "0px", opacity: 1 }], timing);
  const word = button.cloneNode(true);
  word.removeAttribute("data-notice-tool");
  word.inert = true;
  word.classList.add("notice-reply-word");
  word.style.width = `${button.offsetWidth}px`;
  field.parentElement.append(word);
  word.animate([{ opacity: 1 }, { opacity: 0 }], { duration: pace("move") / 2, easing: "ease-out", fill: "forwards" }).finished.then(() => word.remove(), () => word.remove());
}

// Left without a word in it the field is the button again. A moment is given to come
// back, as the pointer easily slips over the edge.
function leaveReply(event) {
  const element = event.target.closest("[data-notice-id]");
  if (!element || element.contains(event.relatedTarget) || !element.querySelector("[data-notice-form]")) return;
  const id = element.dataset.noticeId;
  window.setTimeout(() => {
    // Drawn anew or answered meanwhile, or in use again
    if (!element.isConnected || element.inert || ui.replies.get(id) !== "") return;
    if (element.matches(":hover") && (event.type !== "focusout" || element.contains(document.activeElement))) return;
    ui.replies.delete(id);
    renderNoticeTools(id);
    if (element.closest(".banner")) holdBanner(id, false);
  }, pace("move"));
}

// A list that is drawn anew takes the field with it.
function keepReplyFocus(change) {
  const field = document.activeElement?.closest?.("#popover [data-notice-form] input");
  const id = field?.closest("[data-notice-id]").dataset.noticeId;
  const [start, end] = [field?.selectionStart, field?.selectionEnd];
  change();
  if (!id) return;
  const again = els.popover.querySelector(`[data-notice-id="${CSS.escape(id)}"] [data-notice-form] input`);
  again?.focus({ preventScroll: true });
  again?.setSelectionRange(start, end);
}

// The Notification Center and the Control Center share a popup, or are two.
const controlScope = () => (ui.customization.links.center || ui.customizing ? "all" : ui.popover?.anchor === els.noticesButton ? "notices" : "control");
const showsNotices = () => ui.popover?.kind === "control" && !ui.customizing && controlScope() !== "control";

const showsHistory = () => Boolean(ui.popover?.data?.history);

// The heading leads to the history while there is one, and back.
function noticesHeadMarkup() {
  const action = (name, label) => ({ label: t(label), attrs: { "data-popover-action": name } });
  if (showsHistory()) return popupTitle({ title: t("Notification history"), actions: [action("notice-history", "Back"), action("clear-history", "Clear history")] });
  const past = pastNotices(ui.notices).length > 0;
  const current = currentNotices(ui.notices).length > 0;
  return popupTitle({ title: t("Notifications"), className: past && "has-history", actions: [past && action("notice-history", "History"), current && action("clear-notices", "Clear all")].filter(Boolean) });
}

function showNoticeHistory(on) {
  const { power } = ui.popover.data;
  ui.popover.data = { ...ui.popover.data, history: on, power: false };
  if (power) renderPopover(); // its menu closes
  else renderNoticeList();
  els.popover.querySelector('[data-popover-action="notice-history"]')?.focus({ preventScroll: true });
  if (prefersReducedMotion()) return;
  els.popover.querySelector(".notification-list")?.animate([{ opacity: 0, transform: `translateX(${on ? 24 : -24}px)` }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
}

function loadNotices() {
  try {
    return restoreNotices(JSON.parse(window.localStorage.getItem(NOTICES_STORAGE_KEY))) || initialNotices(Date.now());
  } catch {
    return initialNotices(Date.now());
  }
}

// To the app it came from, or to what it is about
function openNotice({ appId, target }) {
  if (APPS[appId]) {
    commit(State.launchApp(state, appId));
    if (appId === "messages" && target?.thread) openThread(target.thread);
    if (appId === "clock" && target?.clock) desk.choose(state.windows[state.focusedWindowId], target.clock);
  }
  else if (state.workspaces.some(({ id }) => id === target?.workspace)) switchWorkspace(target.workspace);
  else if (Object.hasOwn(LAUNCHER_PANEL_TEXT, target?.panel ?? "")) {
    openLauncher();
    ui.launcherPanel = target.panel;
    renderLauncherPalette();
  } else showToast(t("What this was about is no longer there"));
}

function openNoticeFromList(id) {
  const notice = ui.notices.find((entry) => entry.id === id);
  if (!notice) return;
  closePopover();
  closeBanner(id);
  setNotices(dismissNotices(ui.notices, [id]));
  openNotice(notice);
}

// The notification becomes a card on a shelf; the history keeps it as well.
function shelveNotice(notice, place, base = state) {
  const from = { color: APPS[notice.appId]?.color || "#8fb8ff", source: APPS[notice.appId]?.name || "Notification" };
  if (commit(State.shelveNotice(base, { ...from, ...notice }, place))) setNotices(dismissNotices(ui.notices, [notice.id]));
}

function applyNoticeDrop(notice, target) {
  if (target.type === "group") shelveNotice(notice, { groupId: target.groupId });
  else if (target.type === "shelf") shelveNotice(notice, { workspaceId: state.activeWorkspaceId, side: target.side, index: shelfDropIndex(target) });
  else if (target.type === "workspace") {
    const base = target.workspaceId === "new" ? State.createDynamicWorkspace(state) : state;
    shelveNotice(notice, { workspaceId: target.workspaceId === "new" ? base.workspaces.at(-1).id : target.workspaceId, side: "right" }, base);
  } else showToast(t("Drop notifications on a shelf"));
}

// Pulled out of the list or off the screen edge it is a card in the hand.
function startNoticeDrag(id, event) {
  const notice = ui.notices.find((entry) => entry.id === id);
  if (!notice || !isDesktopShown() || ui.drag) return false;
  const template = document.createElement("div");
  template.innerHTML = renderClipCard({ kind: "notice", id: "", color: APPS[notice.appId]?.color || notice.color, source: APPS[notice.appId]?.name || "Notification", title: notice.title, preview: notice.text, detail: notice.text, appId: notice.appId, icon: notice.icon }, 0, "").trim();
  closePopover();
  closeContextMenu();
  dropBanner(id);
  ui.drag = { kind: "notice", startY: event.clientY };
  const ghost = createThumbnailGhost(template.firstElementChild, "is-item-ghost", "", { shelfSide: "right" });
  ghost.dataset.itemKind = "clipboard";
  els.app.classList.add("is-dragging");
  positionGhost(event);
  trackPointer({ button: 0, clientX: event.clientX, clientY: event.clientY }, {
    started: true,
    onMove: (moveEvent) => {
      positionGhost(moveEvent);
      ui.dragTarget = findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      const target = findDropTarget(endEvent.clientX, endEvent.clientY, ui.drag);
      finishDrag();
      if (target) applyNoticeDrop(notice, target);
    },
    onCancel: () => finishDrag(),
  });
  return true;
}

function noticeContextMenu(event) {
  const id = event.target.closest(".notification-row")?.dataset.noticeId;
  if (!ui.notices.some((entry) => entry.id === id)) return;
  event.preventDefault();
  openNoticeMenu(id, { x: event.clientX, y: event.clientY });
}

function openNoticeMenu(id, place) {
  const notice = ui.notices.find((entry) => entry.id === id);
  if (!notice) return;
  const toShelf = (side) => ({
    label: t("Move to {side} shelf", { side: t(side) }),
    icon: side === "left" ? "toLeft" : "toRight",
    action: () => {
      shelveNotice(notice, { workspaceId: state.activeWorkspaceId, side });
      closeBanner(id);
    },
  });
  const items = [
    { label: t("Open now"), icon: "open", action: () => {
      closeBanner(id);
      openNoticeFromList(id);
    } },
    null,
    toShelf("left"),
    toShelf("right"),
    null,
    { label: t("Remove"), icon: "trash", danger: true, action: () => removeNoticeRow(id) },
  ];
  ui.contextMenu = { ...place, items };
  renderContextMenu();
}

function setNotices(notices) {
  ui.notices = notices;
  try {
    window.localStorage.setItem(NOTICES_STORAGE_KEY, JSON.stringify(notices));
  } catch {
    // The history then ends with this page.
  }
  els.app.classList.toggle("has-no-notices", !currentNotices(notices).length);
  if (showsHistory() && !pastNotices(notices).length) ui.popover.data.history = false;
  if (showsNotices()) keepReplyFocus(renderNoticeList);
}

// ---------- Notification banners ----------
// They wait under the status bar on the right: a banner goes by itself, an
// alert waits for an answer. Focus keeps both away; the list gets them anyway.
const BANNER_REFILL = 6; // how much faster its light goes back under the pointer

function notify({ title, text, appId, alert = false, reply, choices, code, target }) {
  ui.noticeCount += 1;
  const at = Date.now();
  const notice = { id: `notice-${at}-${ui.noticeCount}`, appId, title, text, alert, at, reply, choices, target, ...(code && { code: sampleCode(), until: at + CODE_MS }) };
  if (code) window.setTimeout(() => renderNoticeTools(notice.id), CODE_MS + 50);
  const seenInList = showsNotices();
  if (seenInList) glideRows(() => setNotices(addNotice(ui.notices, notice)), notice);
  else setNotices(addNotice(ui.notices, notice));
  if (!ui.control.focus && !seenInList && (isDesktopShown() || isLocked())) showBanner(notice);
  if (!ui.control.focus && (isDesktopShown() || isLocked())) playSystemSound(soundForNotice({ appId, alert }));
}

const bannerOf = (id) => ui.banners.find((banner) => banner.id === id || banner.older.some((notice) => notice.id === id));
const bannerElement = (id) => els.banners.querySelector(`[data-notice-id="${CSS.escape(id)}"]`);

function showBanner(notice) {
  // One of the same app that is still there comes to lie under it, unless that one
  // waits for an answer or is in use.
  const under = ui.noticeGroups.popups && !notice.alert && ui.banners.find((banner) => banner.key === groupKey(notice) && !banner.notice.alert && !banner.held);
  const older = under ? [under.notice, ...under.older] : [];
  const element = document.createElement("article");
  element.className = `banner${older.length ? " is-stack" : ""}`;
  element.dataset.noticeId = notice.id;
  const tools = noticeTools(notice);
  element.innerHTML = `<button class="banner-main" type="button" data-banner="open">${noticeWords(notice)}<time>${escapeHtml(t("now"))}</time></button>
    ${closeButton({ label: t("Close"), shape: "corner", className: "banner-close", attrs: { "data-banner": "close" } })}
    ${tools}${noticeMore(older.length, { "data-banner": "spread" })}
    ${notice.alert && !tools ? `<div class="banner-actions">${pushButton({ label: t("Later"), attrs: { "data-banner": "close" } })}${pushButton({ label: t("Open now"), tone: "main", attrs: { "data-banner": "open" } })}</div>` : ""}${notice.alert ? "" : hasCountdown() ? bannerCountdown() : `<span class="banner-light" aria-hidden="true"><i></i></span>`}${runsDown() ? bannerOptions() : ""}`;
  const banner = { id: notice.id, alert: notice.alert, notice, key: groupKey(notice), older, held: false, run: () => {}, stop: () => {} };
  shiftBanners(() => {
    if (under) {
      // The time of the newest one counts for all of the group.
      under.stop();
      bannerElement(under.id)?.remove();
    }
    if (isBannerBelow(ui.bannerPlace)) els.banners.append(element);
    else els.banners.prepend(element);
  });
  ui.banners = [...ui.banners.filter((other) => other !== under), banner];
  for (const id of surplusBanners(ui.banners)) closeBanner(id);
  if (!under) growBanner(element, { duration: BANNER_GROW_MS });
  else if (!prefersReducedMotion()) element.animate([{ opacity: 0.4, transform: `translateY(${isBannerBelow(ui.bannerPlace) ? 16 : -16}px) scale(1.02)` }, { opacity: 1, transform: "none" }], { duration: pace("move"), easing: curve("apple") });
  if (notice.alert) return;
  // The light on its upper edge is the timer itself: it stays where it has
  // been, and when it has come to the right the banner goes. Under the pointer it returns to the left.
  // In sets with a countdown the timer is the value that its bar and its figures show.
  const words = element.querySelector(".banner-main small");
  const lines = Math.round(words.offsetHeight / parseFloat(getComputedStyle(words).lineHeight));
  const timing = { duration: bannerStay(runsDown(), lines), fill: "both" };
  const light = element.querySelector(".banner-time")?.animate([{ "--time-left": 1 }, { "--time-left": 0 }], timing)
    ?? element.querySelector(".banner-light i").animate([{ transform: "translateX(-108%)" }, { transform: "none" }], timing);
  light.onfinish = () => {
    if (light.playbackRate > 0) closeBanner(notice.id);
  };
  banner.stop = () => light.cancel();
  banner.run = (rate) => {
    if (!element.isConnected) return;
    // Sand does not run upwards: it only rests.
    if (rate < 0 && runsDown()) return void light.pause();
    light.playbackRate = rate;
    // Already full: played backwards from the start it would jump to the end.
    if (rate > 0 || light.currentTime > 0) light.play();
  };
  element.addEventListener("pointerenter", () => banner.run(-BANNER_REFILL));
  element.addEventListener("pointerleave", () => banner.held || banner.run(1));
}

// While someone writes in it or looks through its group it stays.
function holdBanner(id, held) {
  const banner = ui.banners.find((entry) => entry.id === id);
  if (!banner) return;
  banner.held = held;
  if (held) banner.run(-BANNER_REFILL);
  else if (!bannerElement(id).matches(":hover")) banner.run(1);
}

const MAX_SPREAD = 4;
function spreadBanner(id) {
  const banner = ui.banners.find((entry) => entry.id === id);
  const element = bannerElement(id);
  const open = !element.classList.contains("is-open");
  shiftBanners(() => {
    element.classList.toggle("is-open", open);
    element.querySelector(".notice-older")?.remove();
    element.querySelector(".notice-edges")?.remove();
    element.querySelector(".notice-more").outerHTML = `${open ? noticeOlder(banner.older.slice(0, MAX_SPREAD), { attrs: ({ id: older }) => ({ "data-banner": "older", "data-older": older }), age: ({ at }) => noticeAge(at, Date.now()) || t("now") }) : ""}${noticeMore(banner.older.length, { "data-banner": "spread" }, open)}`;
  });
  holdBanner(id, open);
  element.querySelector(".notice-more").focus({ preventScroll: true });
  if (!open || prefersReducedMotion()) return;
  element.querySelectorAll(".notice-older > button").forEach((row, index) => row.animate([{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], { duration: pace("move") + index * 40, easing: curve("apple") }));
}

// Out of a pill that comes from the status bar or the lower edge, or, played
// backwards, into it again.
const BANNER_GROW_MS = 760;

function growBanner(element, timing) {
  if (prefersReducedMotion()) return null;
  if (runsDown()) return element.animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, duration: pace(timing.fill ? "long" : "move") });
  const rect = element.getBoundingClientRect();
  const away = isBannerBelow(ui.bannerPlace) ? window.innerHeight - rect.bottom + 32 : Math.max(30, rect.top - 6);
  const growth = bannerGrowth(ui.bannerPlace, { width: element.offsetWidth, height: element.offsetHeight, radius: parseFloat(getComputedStyle(element).borderTopLeftRadius) }, away);
  // Its glass is on a part of its own meanwhile, which has the size of the pill.
  element.querySelector(".banner-shell")?.remove();
  const shell = document.createElement("i");
  shell.className = "banner-shell";
  element.prepend(shell);
  element.classList.add("is-growing");
  shell.animate(growth.shell, timing).finished.then(() => {
    // Closed on the way, another one has taken its place.
    if (!shell.isConnected || timing.fill) return;
    shell.remove();
    element.classList.remove("is-growing");
  }, () => {});
  for (const part of element.querySelectorAll(".banner-main, .banner-actions, .banner-light, .notice-tools, .notice-more, .notice-older")) part.animate(growth.words, timing);
  return element.animate(growth.banner, timing);
}

// The other banners glide to their new places.
function shiftBanners(change) {
  // Those below hang from the lower edge, so their list itself moves as well.
  const topOf = (banner) => els.banners.offsetTop + banner.offsetTop;
  const before = new Map([...els.banners.children].map((banner) => [banner, topOf(banner)]));
  change();
  if (prefersReducedMotion()) return;
  for (const [banner, top] of before) {
    const moved = top - topOf(banner);
    if (banner.isConnected && moved) banner.animate([{ translate: `0 ${moved}px` }, { translate: "0 0" }], { duration: pace("move"), easing: curve("apple") });
  }
}

function closeBanner(noticeId) {
  const id = bannerOf(noticeId)?.id;
  if (!id) return;
  ui.banners = ui.banners.filter((banner) => banner.id !== id);
  const element = bannerElement(id);
  const remove = () => shiftBanners(() => element.remove());
  if (prefersReducedMotion()) return remove();
  element.inert = true;
  growBanner(element, { duration: pace("long"), direction: "reverse", fill: "forwards" }).finished.then(remove, remove);
}

// One that has left the screen already
function dropBanner(id) {
  ui.banners = ui.banners.filter((banner) => banner.id !== id);
  shiftBanners(() => els.banners.querySelector(`[data-notice-id="${id}"]`)?.remove());
}

// The rows below close the gap. A group that is together goes as one.
function removeNoticeRow(id) {
  const removed = ui.notices.find((notice) => notice.id === id);
  if (!removed) return;
  const together = ui.noticeGroups.center && !ui.noticeGroupsOpen.has(groupKey(removed));
  const ids = together ? shownNotices().filter((notice) => groupKey(notice) === groupKey(removed)).map((notice) => notice.id) : [id];
  for (const each of ids) {
    closeBanner(each);
    ui.replies.delete(each);
  }
  // From the list into the history, and from there for good
  glideRows(() => setNotices(removed.past ? ids.reduce(removeNotice, ui.notices) : dismissNotices(ui.notices, ids)));
}

// `fresh`: one that has just come. It sinks into its place from above while the others make room, or, where
// it comes to lie on its group at the top, takes the place of the one that was there.
function glideRows(change, fresh = null) {
  const rows = () => [...els.popover.querySelectorAll(".notification-row")];
  const before = new Map(rows().map((row) => [row.dataset.noticeId, row.offsetTop]));
  const first = ui.notices.find(({ id }) => id === rows()[0]?.dataset.noticeId);
  change();
  if (prefersReducedMotion()) return;
  for (const row of rows()) {
    if (row.dataset.noticeId === fresh?.id) {
      const onGroup = row.classList.contains("is-stack") && first && groupKey(first) === groupKey(fresh);
      row.animate([onGroup ? { opacity: 0.4, transform: "translateY(-12px) scale(1.02)" } : { opacity: 0, transform: "translateY(-28px) scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: pace("long"), easing: curve("apple") });
      continue;
    }
    const moved = before.get(row.dataset.noticeId) - row.offsetTop;
    if (moved) row.animate([{ translate: `0 ${moved}px` }, { translate: "0 0" }], { duration: pace("move"), easing: curve("apple") });
  }
}

function closeAllBanners() {
  for (const { id } of ui.banners) closeBanner(id);
}

// The Notification Center has them all, with what was begun as an answer: those that are up fade away at once.
function clearBannersForList() {
  for (const { id, stop } of ui.banners) {
    stop();
    const element = bannerElement(id);
    element.inert = true;
    const gone = () => element.remove();
    if (prefersReducedMotion()) gone();
    else element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: pace("short"), easing: curve("apple"), fill: "forwards" }).finished.then(gone, gone);
  }
  ui.banners = [];
}

function handleBannerClick(event) {
  if (handleNoticeTool(event)) return;
  const action = event.target.closest("[data-banner]")?.dataset.banner;
  if (!action) return;
  const { noticeId } = event.target.closest(".banner").dataset;
  if (action === "open" && isLocked()) {
    setLockRevealed(true);
    return;
  }
  if (action === "options") {
    const { left, bottom } = event.target.closest("button").getBoundingClientRect();
    openNoticeMenu(noticeId, { x: left, y: bottom + 4 });
    // It waits for as long as the menu is open.
    holdBanner(noticeId, true);
    ui.menuBanner = noticeId;
    els.contextMenu.classList.add("is-over-banners");
    return;
  }
  if (action === "spread") {
    spreadBanner(noticeId);
    return;
  }
  if (action === "older") {
    openNoticeFromList(event.target.closest("[data-older]").dataset.older);
    return;
  }
  closeBanner(noticeId);
  ui.replies.delete(noticeId);
  if (action !== "open") return;
  openNoticeFromList(noticeId);
}

// ---------- Signing in and out ----------
const SESSION_ACTIONS = [
  { id: "lock", label: "Lock", icon: "lock" },
  { id: "logout", label: "Log out", icon: "logout" },
  { id: "restart", label: "Restart", icon: "restart" },
  { id: "shutdown", label: "Shut down", icon: "power" },
];

const powerMenuMarkup = () => `<div class="power-menu" role="group" aria-label="${escapeHtml(t("Power"))}">${SESSION_ACTIONS.map(({ id, label, icon }) => `<button class="power-item" type="button" data-session-action="${id}">${svgIcon(icon)}${escapeHtml(t(label))}</button>`).join("")}</div>`;

// It opens above its button, and the Control Center stays as it is.
function showPowerMenu(on) {
  ui.popover.data = { ...ui.popover.data, power: on };
  const button = els.popover.querySelector('[data-popover-action="power"]');
  button.setAttribute("aria-expanded", String(on));
  els.popover.querySelector(".power-menu")?.remove();
  if (!on) {
    button.focus({ preventScroll: true });
    return;
  }
  button.closest(".session-row").insertAdjacentHTML("afterend", powerMenuMarkup());
  const menu = els.popover.querySelector(".power-menu");
  menu.querySelector("button").focus({ preventScroll: true });
  if (!prefersReducedMotion()) menu.animate([{ opacity: 0, transform: "translateY(8px) scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: pace("short"), easing: curve("apple") });
}

// The windows are kept, but whoever signs in after a start begins at the first
// workspace, not where someone was before.
function goToFirstWorkspace(drawn) {
  const next = State.setActiveWorkspace(state, state.workspaces[0].id);
  if (drawn || next === state) return commit(next, { flip: false });
  state = next;
  ui.shelfWorkspace = { left: next.activeWorkspaceId, right: next.activeWorkspaceId };
  ui.shelfScrollWorkspaces = { ...ui.shelfWorkspace };
}

function handleSessionStage(stage, previous, returning) {
  if (els.app.classList.contains("is-safe-start") !== isSafeStart()) {
    els.app.classList.toggle("is-safe-start", isSafeStart());
    applyDisplayOptions();
    renderWatermark();
  }
  if (currentUser()) setHomeUser(currentUser().id);
  // While someone is chosen on the sign-in screen, all is still as the last one left it.
  if (["welcome", "desktop", "lock"].includes(stage)) useStateOf(currentUser().id, { fresh: previous !== null && !returning, drawn: previous !== null });
  if (isBeforeSignIn()) goToFirstWorkspace(previous !== null);
  const place = wallpaperPlace(stage, ui.wallpaperPlace);
  const showPlace = () => {
    ui.wallpaperPlace = place;
    if (els.app.dataset.wallpaper !== wallpaperOf(place)) applyTheme();
  };
  const entering = stage === "desktop";
  if (entering && previous !== null) wallpaperMotion.uncover(); // with the wallpaper that was there until now
  if (!entering && previous !== null && wallpaperOf(place) !== els.app.dataset.wallpaper) wallpaperMotion.change(showPlace);
  else showPlace();
  if (entering && previous === null) wallpaperMotion.uncover();
  wallpaperMotion.setStage(stage);
  if (previous !== null) playSystemSound(soundForStage(stage, previous, returning), { over: true });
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
  return seekBar({
    label: t("Seek position"), value: position, max: track.duration, playing: ui.player.playing, className: extraClass,
    start: formatPlayerTime(position), end: formatPlayerTime(track.duration),
    attrs: { "data-player-seek": true }, startAttrs: { "data-player-time-current": true }, endAttrs: { "data-player-time-total": true },
  });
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

// Stopping is heard at once; only a piece that has come to its end rings out.
function syncPlayerSound(again = false, ended = false) {
  if (ui.player.playing) ownApps.player.quiet(); // one of them is enough
  const { part, amount, made } = TRACKS[ui.player.index];
  const heard = Boolean(part) && ui.player.playing && mediaSessionActive();
  const before = playerSound;
  if (playerSound && (again || !heard || playerSound.index !== ui.player.index)) {
    playerSound.piece.stop({ ring: ended });
    playerSound = null;
  }
  if (heard && !playerSound) {
    const piece = playPiece(part, { from: ui.player.position, amount, made, own: true });
    if (piece) playerSound = { index: ui.player.index, piece };
  }
  // The game's own music gives way.
  if (Boolean(before) !== Boolean(playerSound)) syncBurgerSound();
}

const HEARD_MOST = 8;

function updatePlayerUI() {
  const track = TRACKS[ui.player.index];
  if (ui.player.heard[0] !== ui.player.index) ui.player.heard = [ui.player.index, ...ui.player.heard.filter((index) => index !== ui.player.index)].slice(0, HEARD_MOST);
  document.querySelectorAll("[data-music-heard]").forEach((element) => {
    if (element.dataset.musicHeard === ui.player.heard.join()) return;
    element.dataset.musicHeard = ui.player.heard.join();
    const focused = element.contains(document.activeElement);
    element.innerHTML = heardMarkup();
    if (focused) element.firstElementChild.focus({ preventScroll: true });
  });
  const position = Math.min(ui.player.position, track.duration);
  const playing = ui.player.playing;
  document.querySelectorAll("[data-player-track]").forEach((element) => {
    const active = Number(element.dataset.playerTrack) === ui.player.index;
    if (!element.closest(".is-picking")) element.classList.toggle("is-active", active);
    element.classList.toggle("is-playing", active && playing);
    element.setAttribute("aria-pressed", String(active && playing));
  });
  document.querySelectorAll("[data-player-title]").forEach((element) => {
    element.textContent = t(track.title);
  });
  document.querySelectorAll("[data-player-subtitle]").forEach((element) => {
    element.textContent = trackSubtitle(track);
  });
  document.querySelectorAll("[data-track-thumb]").forEach((element) => {
    if (element.dataset.trackThumb === track.cover) return;
    element.dataset.trackThumb = track.cover;
    element.style.setProperty("--cover", coverUrl(track.cover));
  });
  document.querySelectorAll("[data-track-card]").forEach((element) => {
    element.show(coverUrl(track.cover));
    element.toggleAttribute("swaying", playing);
  });
  // The light moves with the music.
  document.querySelectorAll("[data-track-aurora]").forEach((element) => {
    const picture = coverUrl(track.cover);
    if (element.getAttribute("picture") !== picture) element.setAttribute("picture", picture);
    element.toggleAttribute("moving", playing);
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
    if (wrap) {
      // It moves along with the music, but another place is there at once.
      const ahead = (progress / 100 - Number(wrap.style.getPropertyValue("--seek-progress"))) * track.duration;
      wrap.classList.toggle("is-jumping", ahead < 0 || ahead > 1.5);
      wrap.style.setProperty("--seek-progress", (progress / 100).toFixed(4));
      if (wrap.classList.contains("is-jumping")) {
        wrap.getBoundingClientRect(); // takes the new place on before the transition is back
        wrap.classList.remove("is-jumping");
      }
    }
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
  const ended = ui.player.position >= track.duration;
  if (ended) {
    ui.player.index = stepTrack(ui.player.index, 1);
    ui.player.position = 0;
  }
  syncPlayerSound(false, ended);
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
      ${pushButton({ label: t("Today {day}", { day: today.day }), small: true, attrs: { "data-calendar-move": "today", "aria-label": t("Go to today") } })}
      ${stepButton({ step: -1, label: t("Previous month"), attrs: { "data-calendar-move": -1 } })}
      ${stepButton({ step: 1, label: t("Next month"), attrs: { "data-calendar-move": 1 } })}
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
      { duration: pace("move"), easing: curve("apple") },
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
  const scope = islandScope();
  const hasDynamic = scope !== "clock" && islandVisible();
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
            <span class="island-media-art" data-track-thumb style="--cover:${coverUrl(track.cover)}">${GLASS_COVER}</span>
            <span class="island-track"><strong data-player-title>${escapeHtml(t(track.title))}</strong><small data-player-subtitle>${escapeHtml(trackSubtitle(track))}</small></span>
          </button>
          ${renderPlayerControls("compact")}
          ${renderPlayerSeek("compact")}
        </div>` : ""}
        ${ui.timer.running ? `<div class="island-timer-panel is-running">
          <button class="island-timer-link" type="button" data-popover-action="open-timer" aria-label="${escapeHtml(t("Open Timer app"))}">
            <span class="island-timer-icon">${appIcon("clock", "island-timer-app-icon")}</span>
            <span class="island-timer-info"><small>${escapeHtml(t("TIMER"))}</small><strong data-timer-display>${timeLeft(ui.timer.seconds)}</strong></span>
          </button>
          ${pushButton({ label: t("Stop"), icon: "pause", small: true, attrs: { "data-timer-action": "toggle" }, iconAttrs: { "data-timer-toggle-icon": true }, labelAttrs: { "data-timer-toggle-label": true } })}
        </div>` : ""}
      </section>`
    : "";
  const clockMarkup = `<span class="island-clock-time">${timeText}</span>
        <span class="island-clock-date">${escapeHtml(dateText)}</span>`;
  return `<div class="island-popover ${hasDynamic ? "has-dynamic-content" : "is-clock-only"} ${scope === "island" ? "is-island-only" : ""}">
    ${hasDynamic ? `<div class="island-shell" aria-hidden="true"></div>
    <button class="island-back" type="button" data-popover-action="close" aria-label="${escapeHtml(t("Close"))}"></button>` : ""}
    ${dynamicRegion}
    ${scope === "island" ? "" : `<section class="island-clock-panel" aria-label="${escapeHtml(t("Calendar and clock"))}">
      <div class="island-clock-now">${clockMarkup}</div>
      ${renderMiniCalendar()}
    </section>`}
  </div>`;
}

// Blur behind the notifications and the Control Center: strongest around
// their elements and thinning out gradually towards the surroundings. Each
// column gets its own field, made of layers that reach less far out the
// stronger they blur. It lies below the status bar.
const CONTROL_BLUR_LAYERS = 5;

// The desktop follows the theme, except for wallpapers that are always dark.
function desktopTone() {
  if (WALLPAPERS.find(({ id }) => id === wallpaperOf(ui.wallpaperPlace))?.dark) return "dark";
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
  [...els.controlBlur.children].forEach((field, index) => {
    field.style.display = index < sections.length ? "" : "none";
  });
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
    field.style.setProperty("--above", `${Math.max(0, els.popover.offsetTop + section.offsetTop)}px`);
    field.style.width = `${section.offsetWidth}px`;
    field.style.height = `${section.offsetHeight}px`;
  });
}

function renderPopover() {
  // A bar that is held must not be exchanged under the hand.
  if (ui.popover && els.popover.querySelector(".level-slider:active")) {
    window.addEventListener("pointerup", () => window.setTimeout(renderPopover), { once: true });
    return;
  }
  if (ui.popover?.kind !== "control") els.controlBlur.classList.remove("is-visible");
  markBarButtons();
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
  // With media or a timer the Dynamic Island itself grows into the popup. One
  // that has nothing left to show goes.
  const expandedIsland = kind === "island" && islandScope() !== "clock" && islandVisible();
  if (kind === "island" && islandScope() === "island" && !expandedIsland) {
    closePopover();
    return;
  }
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
    if (showsNotices()) clearBannersForList();
    const scope = controlScope();
    els.popover.classList.toggle("is-single", scope !== "all");
    const notices = () => `<section class="control-notifications">
        ${noticesMarkup()}
      </section>`;
    els.popover.innerHTML = `<div class="control-center-layout">
      ${ui.customizing ? renderControlGallery() : scope === "control" ? "" : notices()}
      ${scope === "notices" ? "" : `<section class="control-main ${ui.customizing ? "is-editing" : ""}">
        ${popupTitle({ title: t("Control Center"), actions: ui.customizing ? [] : [{ label: t("Customize"), attrs: { "data-popover-action": "customize" } }] })}
        <div class="control-grid">${controlGridMarkup()}</div>
        <div class="control-fixed" ${ui.customizing ? "inert" : ""}>
        ${levelSliderMarkup("brightness")}
        ${levelSliderMarkup("volume")}
        <div class="session-row">${avatarMarkup(currentUser())}<strong>${escapeHtml(t(currentUser().name))}</strong>
          <button type="button" data-popover-action="open-settings" aria-label="${escapeHtml(t("Settings"))}" title="${escapeHtml(t("Settings"))}">${svgIcon("gear")}</button>
          <button type="button" data-session-action="lock" aria-label="${escapeHtml(t("Lock"))}" title="${escapeHtml(t("Lock"))}">${svgIcon("lock")}</button>
          <button type="button" data-popover-action="power" aria-haspopup="true" aria-expanded="${Boolean(data.power)}" aria-label="${escapeHtml(t("Power"))}" title="${escapeHtml(t("Power"))}">${svgIcon("power")}</button></div>
        ${data.power ? powerMenuMarkup() : ""}
        </div>
        ${ui.customizing ? `<div class="popover-actions">
          ${pushButton({ label: t("Restore defaults"), attrs: { "data-popover-action": "default-controls" } })}
          ${pushButton({ label: t("Reset mockup"), icon: "reset", tone: "danger", attrs: { "data-popover-action": "reset" } })}
          ${pushButton({ label: t("Done"), icon: "check", tone: "main", attrs: { "data-popover-action": "customize" } })}
        </div>` : ""}
      </section>`}
    </div>`;
  } else if (kind === "island") {
    els.popover.innerHTML = renderIslandDetailsContent();
  } else if (kind === "detail") {
    els.popover.innerHTML = renderControlDetailPopover(data.controlId);
    if (data.inside) {
      els.popover.querySelector(".popup-card").insertAdjacentHTML("afterbegin", backButton({ text: t("Control Center"), attrs: { "data-detail-back": true } }));
    }
  } else if (kind === "app-menu") {
    const win = state.windows[data.windowId];
    if (!win) return closePopover();
    const app = chromeOf(win);
    const appItems = app?.supportsMenu && app.menu ? app.menu : [];
    els.popover.innerHTML = [
      menuHead(win.appId, `${appName(win.appId)}${data.limLabel ? ` · ${t(data.limLabel)}` : ""}`, { hint: t("About {name}", { name: appName(win.appId) }), attrs: { "data-app-about": "true" } }),
      ...appItems.map((item) => menuItem({ label: t(item), attrs: { "data-menu-action": "app", "data-menu-label": item } })),
      appItems.length ? menuSeparator() : "",
      ...(appSettings(win.appId) ? [menuItem({ label: t("Export settings"), attrs: { "data-menu-action": "export" } }), menuSeparator()] : []),
      ...windowLayerItems(win).map((item) => menuItem({ ...item, attrs: { "data-menu-action": `layer-${item.layer}` } })),
      menuSeparator(),
      menuItem({ label: win.pinned ? t("Unpin PiP") : t("Pin as PiP"), hint: "⌥P", attrs: { "data-menu-action": "pin" } }),
      menuItem({ label: t("Minimize"), hint: "⌘M", attrs: { "data-menu-action": "minimize" } }),
      menuItem({ label: state.maximizedWindowId === win.id ? t("Restore") : t("Maximize"), hint: "⌃⌘F", attrs: { "data-menu-action": "maximize" } }),
      menuItem({ label: t("Close"), hint: "⌘W", attrs: { "data-menu-action": "close" } }),
    ].join("");
  }

  const rect = anchor.getBoundingClientRect();
  const width = els.popover.offsetWidth;
  const height = els.popover.offsetHeight;
  // The menu of a title in the middle of its bar opens on the same axis.
  const underTitle = kind === "app-menu" && state.appMenuMode !== "lim" && els.app.dataset.titlePlace === "center" && anchor.matches(".titlebar > .window-app-button");
  const left = popupLeft(rect, width, window.innerWidth, kind === "island" || underTitle);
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
  els.contextMenu.innerHTML = menuItems(items, (index) => ({ "data-context-index": index }));
  const width = els.contextMenu.offsetWidth;
  const height = els.contextMenu.offsetHeight;
  els.contextMenu.style.left = `${Math.max(8, Math.min(window.innerWidth - width - 8, x))}px`;
  els.contextMenu.style.top = `${Math.max(8, Math.min(window.innerHeight - height - 8, y))}px`;
}

// The button on the status bar whose popup is open. Bevel shows it held down.
function markBarButtons() {
  const { kind, data } = ui.popover ?? {};
  const scope = kind === "control" ? controlScope() : null;
  const mark = (button, open) => button.setAttribute("aria-expanded", String(open));
  for (const button of els.taskTray.querySelectorAll("[data-control-detail]")) mark(button, kind === "detail" && !data.inside && data.controlId === button.dataset.trayAction);
  mark(els.controlCenterButton, scope === "all" || scope === "control");
  mark($("#notices-button"), scope === "notices");
}

// The word in a title bar whose menu is open looks like a button that is held down.
function markMenuButton(button) {
  for (const part of [els.windowLayer, els.statusbar]) part.querySelectorAll(".is-menu-open").forEach((open) => open.classList.remove("is-menu-open"));
  button?.classList.add("is-menu-open");
}

function closePopover() {
  if (!ui.popover && els.popover.hidden) return;
  ui.popover = null;
  markMenuButton(null);
  markBarButtons();
  ui.calendarDay = null;
  if (ui.customizing) {
    ui.customizing = false;
    els.app.classList.remove("is-customizing");
    renderTaskTray();
  }
  els.controlBlur.classList.remove("is-visible");
  const emptied = !ui.customization.links.island && !islandVisible();
  if (els.app.classList.contains("is-island-open") && !emptied) closeExpandedIsland();
  else {
    els.app.classList.remove("is-island-open");
    dismissPopup(els.popover);
  }
  els.popover.hidden = true;
  els.popover.innerHTML = "";
  els.popover.style.animation = "";
}

function toggleDockFavorite(appId) {
  ui.customization = State.toggleDockFavorite(ui.customization, appId);
  persistSettings();
  renderLauncherDock();
}

// "Add to Dock" / "Remove from Dock" context menu entry for an app.
function dockFavoriteMenuItem(appId) {
  if (!APPS[appId]) return null;
  const inDock = dockFavorites().includes(appId);
  return {
    label: inDock ? t("Remove from Dock") : t("Add to Dock"),
    icon: "dock",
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
  if (!ui.menuBanner) return;
  const id = ui.menuBanner;
  ui.menuBanner = null;
  els.contextMenu.classList.remove("is-over-banners");
  holdBanner(id, false);
}

function togglePopover(kind, anchor, data = {}) {
  // The word beside the one whose menu is open opens its own.
  const other = kind === "app-menu" && ui.popover?.anchor !== anchor;
  if (ui.popover && ui.popover.kind === kind && !other) {
    closePopover();
    return;
  }
  closeContextMenu();
  finishIslandClosing();
  const beside = Boolean(ui.popover) && setMoves("choice");
  ui.popover = { kind, anchor, data };
  markMenuButton(kind === "app-menu" ? anchor : null);
  renderPopover();
  // From one open menu to the next there is nothing to wait for.
  if (beside) els.popover.style.animation = "none";
  if (els.app.classList.contains("is-island-open")) {
    animateIslandShell(els.popover, true);
  }
}

// Once something of the tray, the permissions, the Notification Center or the Control Center is open, the pointer alone
// goes on to the others, as in a row of menus.
function openTrayUnderPointer(event) {
  const kind = ui.popover?.kind;
  if (event.pointerType === "touch" || event.buttons || ui.customizing) return;
  if (!ui.permissionsOpen && kind !== "control" && kind !== "detail") return;
  // The open permissions lie over the buttons beside them: at the height of the bar those count.
  const covered = event.target.closest(".permission-popup") ? document.elementsFromPoint(event.clientX, event.clientY) : [event.target];
  const tile = covered.map((part) => part.closest("#task-tray [data-control-detail]")).find(Boolean);
  const center = event.target.closest("#notices-button, #control-center-button");
  if (tile) {
    const id = tile.dataset.controlDetail;
    if (kind === "detail" && ui.popover.data.controlId === id && !ui.popover.data.inside) return;
    togglePermissions(false);
    openControlDetail(id, tile);
  } else if (center) {
    if (kind === "control" && ui.popover.anchor === center) return;
    togglePermissions(false);
    if (kind === "control") closePopover();
    togglePopover("control", center);
  } else if (event.target.closest(".permission-summary")) togglePermissions(true);
}

// Closing a popup leaves a copy behind that plays the closing animation, so
// the popup itself is free at once (e.g. to open for something else).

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
  if (setMoves("choice") && element.querySelector(".menu-item")) return; // it is gone at once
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
        { opacity: 0, transform: part.classList.contains("shortcut-backdrop") || setMoves("choice") ? "none" : "translateY(-6px) scale(0.96)" },
      ],
      { duration: pace("short"), easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
    ),
  );
  Promise.allSettled(animations.map((animation) => animation.finished)).then(() => ghost.remove());
}

// The box around the clock and the pills beside it in the status bar.
function islandRect() {
  const rects = [els.islandMediaPill, ...(ui.customization.links.island ? [els.islandClockButton] : []), els.islandTimerPill]
    .filter((element) => element && !element.hidden)
    .map((element) => element.getBoundingClientRect());
  const left = Math.min(...rects.map((rect) => rect.left));
  const top = Math.min(...rects.map((rect) => rect.top));
  const right = Math.max(...rects.map((rect) => rect.right));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  return { left, top, width: right - left, height: bottom - top };
}


// The black shell grows from the island's place to the whole popup (or back)
// while the content fades. Returns the shell's animation.
// For the sets in which nothing grows (`moves` in visual-sets.js)
const fadeInPlace = (element, opening) => element.animate(opening ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: opening ? pace("move") : pace("short"), easing: "linear", fill: opening ? "none" : "forwards" });

function animateIslandShell(popup, opening) {
  const shell = popup.querySelector(".island-shell");
  if (!shell || prefersReducedMotion() || typeof shell.animate !== "function") return null;
  if (setMoves("fade")) return fadeInPlace(popup, opening);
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
      ? { duration: pace("long") - 120, delay: 120, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
      : { duration: pace("press"), easing: "ease-out", fill: "forwards" });
  }
  return shell.animate(opening ? [pill, full] : [full, pill], {
    duration: opening ? pace("long") : pace("move"),
    // The content is gone before the shell gets smaller than it.
    delay: opening ? 0 : pace("press") * 0.6,
    easing: opening ? curve("spring") : "cubic-bezier(0.4, 0, 0.2, 1)",
    fill: opening ? "none" : "forwards",
  });
}

// One of several dynamic items ended: the frame follows its content.
function resizeIslandShell(fromHeight) {
  const height = els.popover.offsetHeight;
  if (Math.abs(fromHeight - height) < 1 || prefersReducedMotion()) return;
  els.popover.querySelector(".island-shell")?.animate([{ height: `${fromHeight}px` }, { height: `${height}px` }], {
    duration: pace("long"),
    easing: curve("apple"),
  });
}

// The open island (a copy) shrinks onto the clock card that replaces it and
// fades out there, its clock and calendar gliding along with the new ones,
// while the status bar comes back.
function settleIsland(ghost) {
  const timing = { duration: pace("long"), easing: curve("apple"), fill: "forwards" };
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
  fade(ghost.querySelector(".island-dynamic-region"), { duration: pace("press") });
  fade(oldPanel, { duration: pace("short"), delay: 160 });
  const end = fade(shell, { duration: pace("long") - 160, delay: 160 });
  // Old and new text move as one while they cross-fade.
  for (const part of panel.children) {
    part.animate([{ transform: `translate(${-x}px, ${-y}px)` }, { transform: "none" }], { ...timing, fill: "none" });
  }
  panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: pace("short"), delay: 120, fill: "backwards", easing: "ease-out" });
  els.statusCenter.animate([{ opacity: 0 }, { opacity: 1 }], { duration: pace("short"), delay: 160, fill: "backwards", easing: "ease-out" });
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

function launcherMorphKeyframes() {
  const panel = els.launcherPalette.querySelector(".palette-panel");
  const grip = els.launcherPill?.querySelector(".pill-grip") || els.launcherPill;
  if (!panel || !grip) return null;
  if (setMoves("fade")) return { panel, pill: { opacity: 0 }, full: { opacity: 1 } };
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
        duration: opening ? pace("move") : pace("short"),
        easing: opening ? curve("spring") : "cubic-bezier(0.5, 0, 0.75, 0)",
        fill: "both",
      },
    ),
    els.launcherPalette.animate(
      [{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }],
      { duration: opening ? pace("short") : pace("short"), easing: opening ? curve("apple") : "ease", fill: "both" },
    ),
    ...content.map((child) =>
      child.animate(
        [{ opacity: opening ? 0 : 1 }, { opacity: opening ? 1 : 0 }],
        opening
          ? { duration: pace("short"), delay: 120, easing: curve("apple"), fill: "both" }
          : { duration: pace("press"), easing: "ease-in", fill: "both" },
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

// In the middle of what the status bar leaves
function centeredPlace({ width, height }) {
  const top = els.statusbar?.offsetHeight || 42;
  return { x: Math.max(12, Math.round((window.innerWidth - width) / 2)), y: Math.max(top + 12, Math.round((top + window.innerHeight - height) / 2)) };
}

// Where a window floats when it leaves its tile
function floatingPlace(win) {
  const layout = ui.windowLayouts.get(win.id);
  const x = Math.max(24, Math.min(window.innerWidth - win.width - 24, layout ? layout.x : win.x));
  const y = Math.max(52, Math.min(window.innerHeight - win.height - 24, layout ? layout.y : win.y));
  return { x, y };
}

function toggleWindowPin(windowId) {
  const win = state.windows[windowId];
  if (!win) return;
  commit(State.setWindowPinned(state, windowId, !win.pinned, win.pinned ? null : floatingPlace(win)));
}

const windowLayerItems = (win) => [["top", "Always on top"], ["bottom", "Always at the bottom"]].map(([layer, label]) => ({ label: t(label), layer, checked: win.layer === layer }));

function toggleWindowLayer(windowId, layer) {
  const win = state.windows[windowId];
  if (win) commit(State.setWindowLayer(state, windowId, win.layer === layer ? null : layer));
}

function resetMockup() {
  const iconsBefore = ui.iconSet;
  const oneHueBefore = ui.iconOneHue;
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
  ui.heardSounds = normalizeHeardSounds(null);
  setSoundOption("systemSounds", true);
  setSoundOption("gameSound", true);
  setSoundOption("gameAngle", false);
  ui.tilingGap = 8;
  setFrame(defaultFrame());
  ui.focusFollowsPointer = true;
  setPointer(defaultPointer());
  setOverviewBackdrop("blur");
  setBannerPlace("top-right");
  applyDisplayOptions(null);
  setShelfTilt(DEFAULT_SHELF_TILT);
  setBars(defaultBars());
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
  ui.agendaDay = null;
  showCalendarMonth(null);
  updateBlokk(BLOKK_TASKS);
  ui.replies.clear();
  setThreads(THREADS);
  updateRelay({ channelId: RELAY_CHANNELS[0].id, channels: RELAY_CHANNELS });
  updateTally({ category: null, entries: TALLY_ENTRIES });
  ui.fileSelection.clear();
  ui.fileFolder.clear();
  ui.newTag = null;
  keepTrash(false);
  setFileMarks(fileMarksDefaults());
  ui.filesHidden = false;
  ui.launcherCategories = true;
  consoles.clear();
  ui.codeTab.clear();
  ui.openFiles.clear();
  for (const app of Object.values(ownApps)) app.reset();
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
  setGalleryZoom(null);
  for (const [name, value] of Object.entries(galleryDefaults())) setGalleryValue(name, value);
  redrawGallery();
  ui.notifier = notifierDefaults();
  for (const [name, value] of Object.entries(ui.notifier)) setNotifierChoice(name, String(value));
  ui.browser.clear();
  ui.browserTabs = "top";
  for (const id of windowEls.keys()) {
    if (state.windows[id]?.content === "browser") refreshBrowserWindow(id);
  }
  setIconTile("light");
  setWindowMaterial("glass");
  ui.accent = normalizeAccent(null);
  ui.wallpaper = normalizeWallpaper(null);
  Object.assign(ui, { screenWallpapers: normalizeScreenWallpapers(null), wallpaperMoves: false, screenMoves: normalizeScreenMoves(null) });
  saveFirmware(window.localStorage, firmwareDefaults());
  // What the files of the defaults say goes over what the parts begin with.
  const first = defaultSettings();
  takeSettings(first);
  setNoticeGroups(ui.noticeGroups);
  setStatusLayout(ui.customization.status);
  setAppNameDisplay(ui.appNameDisplay);
  setDesktopButton(ui.desktopButton);
  setShelfGround(ui.shelfGround);
  for (const option of ["systemSounds", "gameSound", "gameAngle"]) setSoundOption(option, ui[option]);
  setFilesView(ui.filesView);
  applySettings();
  applyDisplayOptions();
  applyTheme();
  try {
    // Those of the other users too
    for (const { id } of USERS) for (const key of [DISPLAY_STORAGE_KEY, STORAGE_KEY]) window.localStorage.removeItem(ownKey(key, id));
  } catch {
    // Best-effort cleanup.
  }
  closePopover();
  state = firstState();
  takeSettings(first); // two of them are part of the state
  persistState();
  // takeSettings has put the Icon Set to use without drawing anything.
  if (ui.iconSet !== iconsBefore || ui.iconOneHue !== oneHueBefore) redrawIcons();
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
  } else if (state.clipboards[id]?.kind === "notice") {
    openNotice(state.clipboards[id]);
  } else if (kind === "clipboard") {
    openShelfClipboard(groupId, id, isFolder(state.clipboards[id]?.kind) ? { trail: [], fromList: false } : null);
  }
}

// `leaves`: the item is no longer in the group afterwards. `inList`: it is in the list already.
function buildShelfItemContextMenu(item, group, inList = false) {
  const items = [];
  if (item.type === "window") {
    const win = state.windows[item.id];
    if (!win) return [];
    items.push(
      {
        label: t(win.open ? "Focus window" : "Open window"),
        action: () => {
          const next = minimizeOpenWindowsExcept(state, win.id);
          commit(State.openWindow(next, win.id));
        },
      },
      {
        label: t("Minimize"),
        disabled: !win.open,
        action: () => minimizeWindowAnimated(win.id),
      },
    );
  } else {
    const clip = state.clipboards[item.id];
    if (!clip) return [];
    if (!inList) items.push(
      {
        label: t("Show in clipboard shelf"),
        icon: "clipboard",
        action: () => {
          ui.clipboardFocusId = clip.id;
          openShelfClipboard(group.id, clip.id);
        },
      },
    );
    items.push(
      {
        label: t("Copy (mock)"),
        icon: "copy",
        action: () => showToast(t("Copied “{name}” (mock)", { name: clipText(clip).title })),
      },
    );
    if (clip.kind === "notice") {
      items.unshift({ label: t("Open now"), icon: "open", action: () => openNotice(clip) });
    }
  }

  const otherSide = group.side === "left" ? "right" : "left";
  const sideLabel = otherSide === "left" ? t("left") : t("right");
  items.push(
    null,
    {
      label: t("Move to {side} shelf", { side: sideLabel }),
      icon: otherSide === "left" ? "toLeft" : "toRight",
      leaves: true,
      action: () =>
        commit(State.moveItemToNewGroup(state, item, state.activeWorkspaceId, otherSide)),
    },
    {
      label: t("Move to new workspace"),
      icon: "plus",
      leaves: true,
      action: () => commit(State.moveItemToNewWorkspace(state, item)),
    },
  );
  if (item.type === "window") items.push(null, { label: t("Close window"), icon: "x", leaves: true, action: () => closeWindowAnimated(item.id) });
  if (item.type === "clipboard") items.push(null, { label: t("Remove from shelf"), icon: "trash", danger: true, leaves: true, action: () => commit(State.removeClipboard(state, item.id)) });
  return items;
}

// The same for an item in the list of a group. The list stays open as long as there is
// something in it: when the item it was opened at leaves, the one beside it takes over.
function buildShelfListContextMenu(id, group) {
  return buildShelfItemContextMenu({ type: "clipboard", id }, group, true).map((entry) => (entry?.leaves ? {
    ...entry,
    action: () => {
      if (ui.shelfClipboard?.focusId === id) ui.shelfClipboard.focusId = State.clipboardBeside(state, group.id, id) ?? id;
      entry.action();
    },
  } : entry));
}

function buildGroupContextMenu(group) {
  const otherSide = group.side === "left" ? "right" : "left";
  const sideLabel = otherSide === "left" ? t("left") : t("right");
  return [
    {
      label: t("Move group to {side} shelf", { side: sideLabel }),
      icon: otherSide === "left" ? "toLeft" : "toRight",
      action: () =>
        commit(State.moveGroupTo(state, group.id, state.activeWorkspaceId, otherSide)),
    },
    {
      label: t("Move group to next workspace"),
      icon: "spaces",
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
      icon: "spaces",
      action: () => openWorkspaceOverview(),
    },
    {
      label: t("Switch windows"),
      icon: "stack",
      action: () => windowSwitcher.openToStay(),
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
    null,
    {
      label: t("Reset mockup"),
      icon: "reset",
      danger: true,
      action: () => resetMockup(),
    },
  ];
}

function handleContextMenu(event) {
  const card = event.target.closest(".shelf-card");
  const groupEl = event.target.closest(".shelf-group");
  const windowEl = event.target.closest(".window");
  const listItem = event.target.closest("[data-shelf-clipboard-item]");

  if (listItem) {
    const group = state.groups[ui.shelfClipboard?.groupId];
    if (!group) return;
    event.preventDefault();
    ui.contextMenu = { x: event.clientX, y: event.clientY, items: buildShelfListContextMenu(listItem.dataset.shelfClipboardItem, group) };
    renderContextMenu();
    return;
  }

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
    if (event.target.closest(".files-sidebar") && !event.target.closest("input")) {
      ui.contextMenu = { x: event.clientX, y: event.clientY, items: filesSidebarMenu(id, event.target.closest("[data-sidebar-entry]")?.dataset.sidebarEntry) };
      renderContextMenu();
      return;
    }
    if (event.target.closest(".files-main") && !event.target.closest(".content-toolbar, .file-preview")) {
      const name = event.target.closest("[data-file]")?.dataset.file;
      selectFile(id, name || null);
      ui.contextMenu = { x: event.clientX, y: event.clientY, items: buildFilesContextMenu(id, name) };
      renderContextMenu();
      return;
    }
    ui.contextMenu = {
      x: event.clientX,
      y: event.clientY,
      items: [
        {
          label: t("Copy mock snippet"),
          icon: "copy",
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
          icon: "pip",
          action: () => toggleWindowPin(id),
        },
        ...[dockFavoriteMenuItem(win.appId)].filter(Boolean),
        null,
        ...windowLayerItems(win).map((item) => ({ ...item, action: () => toggleWindowLayer(id, item.layer) })),
        null,
        {
          label: state.maximizedWindowId === id ? t("Restore window") : t("Maximize window"),
          icon: state.maximizedWindowId === id ? "restore" : "maximize",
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
          action: () => closeWindowAnimated(id),
        },
      ],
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
  let started = handlers.started ?? false;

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
    light.animate([from, { opacity: 0, "--light-p": from["--light-p"] }], { duration: pace("long"), easing: "ease-out" }).onfinish = () => light.remove();
  });
}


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
      { duration: pace("long"), easing: curve("apple") },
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
      const kind = state.clipboards[entry.id]?.kind;
      const badge = kind === "notice" ? ".is-notices" : isPath(kind) ? ".is-paths" : ":not(.is-notices, .is-paths)";
      groupElement.querySelector(`.group-clipboard-icon${badge}`)?.classList.add("is-drag-source");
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

function backButtonDwell(after) {
  let timer = 0;
  let resting = false;
  const clear = () => {
    window.clearTimeout(timer);
    resting = false;
    document.querySelectorAll(".shelf-clipboard-back.is-drop-target").forEach((element) => element.classList.remove("is-drop-target"));
  };
  // Whether the pointer is on the button
  const over = (event) => {
    const back = document
      .elementsFromPoint(event.clientX, event.clientY)
      .map((element) => element.closest?.("[data-close-shelf-clipboard]"))
      .find(Boolean);
    if (!back || !ui.shelfClipboard) {
      if (resting) clear();
      return false;
    }
    if (!resting) {
      resting = true;
      back.classList.add("is-drop-target");
      timer = window.setTimeout(() => {
        clear();
        closeShelfClipboard();
        after?.();
      }, CLIPBOARD_BACK_DWELL_MS);
    }
    return true;
  };
  return { over, clear };
}

const isOverShelfList = (event) => document.elementsFromPoint(event.clientX, event.clientY).some((element) => element.closest?.(".shelf-clipboard-view"));

// Carries a file or folder as its path, from the Files app or out of a folder
// on a shelf. What is dropped is a new clipboard; the file stays.
function startPathDrag(event, { name, kind, path }, fromShelf = false) {
  const back = backButtonDwell();
  const targetAt = (at) => {
    const target = findDropTarget(at.clientX, at.clientY, ui.drag);
    if (target?.type !== "shelf" || !isOverShelfList(at)) return target;
    // Onto an open list: into its group
    return fromShelf ? null : { ...target, type: "group", groupId: ui.shelfClipboard.groupId };
  };
  trackPointer(event, {
    onStart: (startEvent) => {
      closePopover();
      closeContextMenu();
      hideShelfWorkspaceSwitch();
      const template = document.createElement("div");
      template.innerHTML = renderClipCard({ id: "", kind, title: name, preview: path, detail: path, source: "Files", color: kind === "folder" ? "#ffd166" : "#8fc7ff" }, 0, "").trim();
      ui.drag = { kind: "path", startY: event.clientY };
      const ghost = createThumbnailGhost(template.firstElementChild, "is-item-ghost", "", { shelfSide: "right" });
      ghost.dataset.itemKind = "clipboard";
      positionGhost(startEvent);
      els.app.classList.add("is-dragging");
    },
    onMove: (moveEvent) => {
      syncDragOverview(moveEvent);
      positionGhost(moveEvent);
      ui.dragTarget = back.over(moveEvent) ? null : targetAt(moveEvent);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      back.clear();
      const target = targetAt(endEvent);
      finishDrag();
      if (target) applyPathDrop({ name, kind, path, source: "Files" }, target, endEvent);
    },
    onCancel: () => {
      back.clear();
      finishDrag();
    },
  });
}

function applyPathDrop(entry, target, event) {
  let base = state;
  let place = { workspaceId: state.activeWorkspaceId, side: event.clientX < window.innerWidth / 2 ? "left" : "right" };
  if (target.type === "group") {
    place = { groupId: target.groupId };
    if (ui.shelfClipboard?.groupId === target.groupId) ui.shelfClipboard.folder = null;
  } else if (target.type === "shelf") place = { ...place, side: target.side, before: shelfDropBefore(target.side, target.dropY) };
  else if (target.type === "workspace") {
    if (target.workspaceId === "new") base = State.createDynamicWorkspace(state);
    place = { workspaceId: target.workspaceId === "new" ? base.workspaces.at(-1).id : target.workspaceId, side: target.side || "right" };
  }
  commit(State.addDroppedEntries(base, [entry], place));
}

// Dragging an entry of the clipboard list carries it like a shelf card (the
// ghost is the item's own shelf thumbnail). Resting on the back button closes
// the list, and the drag continues over the group view.
function startClipboardListDrag(event, listItem) {
  const clipId = listItem.dataset.shelfClipboardItem;
  const groupId = ui.shelfClipboard?.groupId;
  const group = state.groups[groupId];
  if (!group || !state.clipboards[clipId]) return;
  const hideSource = () => {
    document
      .querySelectorAll(`[data-shelf-clipboard-item="${CSS.escape(clipId)}"], ${shelfCardSelector(groupId, clipId)}`)
      .forEach((element) => element.classList.add("is-drag-source"));
  };
  const back = backButtonDwell(hideSource);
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
      ui.dragTarget = back.over(moveEvent) ? null : findDropTarget(moveEvent.clientX, moveEvent.clientY, ui.drag);
      renderDropTargetHighlight();
    },
    onEnd: (endEvent) => {
      back.clear();
      const drag = ui.drag;
      const target = drag ? findDropTarget(endEvent.clientX, endEvent.clientY, drag) : null;
      // Released over the open list itself: nothing moves.
      const overList = isOverShelfList(endEvent);
      finishDrag();
      if (!drag || !target || overList) return;
      if (target.type === "group" && target.groupId === groupId) return;
      applyItemDrop(drag, target, endEvent);
    },
    onCancel: () => {
      back.clear();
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
  endGrowth(element, windowId);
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
  const { width: minWidth, height: minHeight } = State.isAbout(win) ? aboutSize(win) : { width: 220, height: 160 };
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
      placeElement(element, bounds.x, bounds.y);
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
      endGrowth(element, windowId);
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
        els.statusbar.offsetHeight + 4,
        Math.min(vh - 80, originY + moveEvent.clientY - startY),
      );
      if (ui.dragOverview) {
        // Zoomed out, the window stays under the pointer everywhere.
        currentX = moveEvent.clientX - originOffsetX;
        currentY = moveEvent.clientY - originOffsetY;
      }
      placeElement(element, currentX, currentY);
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
  // A press beside the power menu only closes that.
  if (ui.popover?.data?.power && !event.target.closest('.power-menu, [data-popover-action="power"]')) {
    showPowerMenu(false);
    return;
  }
  if (event.target.closest("[data-detail-back]")) {
    returnToControlCenter();
    return;
  }
  const about = event.target.closest("[data-app-about]");
  if (about) {
    const appId = state.windows[ui.popover.data.windowId]?.appId;
    closePopover();
    if (appId) commit(State.openAbout(state, appId, centeredPlace(State.ABOUT_SIZE)));
    return;
  }
  const theme = event.target.closest("[data-theme-choice]");
  if (theme) {
    setThemeFromUser(theme.dataset.themeChoice, theme);
    return;
  }
  const shelves = event.target.closest("[data-shelves-pick]");
  if (shelves) {
    chooseShelves(shelves.dataset.shelvesPick);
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
  if (handleNoticeTool(event)) return;
  const group = event.target.closest("[data-notice-group]")?.dataset.noticeGroup;
  if (group) {
    spreadNotices(group);
    return;
  }
  const cleared = event.target.closest("[data-clear-group]")?.dataset.clearGroup;
  if (cleared) {
    ui.noticeGroupsOpen.delete(cleared);
    setNotices(dismissNotices(ui.notices, shownNotices().filter((notice) => groupKey(notice) === cleared).map(({ id }) => id)));
    return;
  }
  const removed = event.target.closest("[data-remove-notice]");
  if (removed) {
    removeNoticeRow(removed.dataset.removeNotice);
    return;
  }
  const opened = event.target.closest("[data-open-notice]");
  if (opened) {
    openNoticeFromList(opened.dataset.openNotice);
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
    if (action === "export") exportSettings(appSettings(state.windows[winId].appId).id);
    if (action === "minimize") minimizeWindowAnimated(winId);
    if (action === "maximize") commit(State.toggleMaximize(state, winId));
    if (action === "pin") toggleWindowPin(winId);
    if (action.startsWith("layer-")) toggleWindowLayer(winId, action.slice(6));
    if (action === "close") closeWindowAnimated(winId);
    return;
  }

  const action = target.dataset.popoverAction;
  if (action === "close") {
    closePopover();
  } else if (action === "clear-notices") {
    setNotices(dismissNotices(ui.notices, currentNotices(ui.notices).map(({ id }) => id)));
  } else if (action === "notice-history") {
    showNoticeHistory(!showsHistory());
  } else if (action === "clear-history") {
    setNotices(currentNotices(ui.notices));
  } else if (action === "power") {
    showPowerMenu(!ui.popover.data.power);
  } else if (action === "customize") {
    setCustomizing(!ui.customizing);
    els.popover.querySelector('[data-popover-action="customize"]')?.focus({ preventScroll: true });
  } else if (action === "default-controls") {
    const { tray, center, status, links } = State.normalizeCustomization(null);
    setCustomization({ ...ui.customization, tray, center, links });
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
    openOwnApp("clock", (win) => desk.choose(win, "timer"));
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
    const arranged = ui.customizing && event.target.closest('[data-status-part]:not([data-status-part="tray"], [data-status-part="control"])');
    if (arranged || (Date.now() < ui.suppressClickUntil && event.target.closest("#control-center-button"))) event.stopPropagation();
  }, true);
  els.statusbar.addEventListener("click", (event) => {
    const workspaceButton = event.target.closest(".workspace-slot");
    if (workspaceButton) {
      const id = workspaceButton.dataset.workspaceId;
      // The one that is shown leads to the overview and back.
      if (id === state.activeWorkspaceId) {
        if (ui.workspaceOverviewOpen) returnFromOverview();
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
    // While one is held the others stay where they are (hold-pick.js).
    if (state.workspaces.length <= 5 || event.buttons) {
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
  els.statusbar.addEventListener("pointermove", openTrayUnderPointer);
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
  els.noticesButton.addEventListener("click", () => togglePopover("control", els.noticesButton));
  const toggleIslandDetails = (event) => togglePopover("island", event.currentTarget.closest("[data-status-part]"));
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("[data-status-link]")?.dataset.statusLink;
    if (!link) return;
    setStatusLink(link, !ui.customization.links[link]);
  });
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
    const message = event.target.closest("[data-message-form]");
    if (message) {
      event.preventDefault();
      const words = message.elements.text.value.trim();
      if (!words) return;
      message.elements.text.value = "";
      sendMessage(message.dataset.messageForm, words);
      message.elements.text.focus({ preventScroll: true });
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

    const folderItem = event.target.closest("[data-shelf-folder-item]");
    if (folderItem && ui.shelfClipboard?.folder) {
      const { shelfFolderItem: name, kind } = folderItem.dataset;
      startPathDrag(event, { name, kind, path: joinPath(state.clipboards[ui.shelfClipboard.focusId].detail, ...ui.shelfClipboard.folder.trail, name) }, true);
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
      if (ui.shelfClipboard?.folder) leaveShelfFolder();
      else closeShelfClipboard();
      return;
    }
    const folderLevel = event.target.closest("[data-shelf-folder-level]");
    if (folderLevel) {
      browseShelfFolder(ui.shelfClipboard.folder.trail.slice(0, Number(folderLevel.dataset.shelfFolderLevel)));
      return;
    }
    const folderItem = event.target.closest("[data-shelf-folder-item]");
    if (folderItem) {
      const { shelfFolderItem: name, kind } = folderItem.dataset;
      if (kind === "folder") browseShelfFolder([...ui.shelfClipboard.folder.trail, name]);
      else showToast(t("Copied “{name}” (mock)", { name }));
      return;
    }
    const shelfClipItem = event.target.closest("[data-shelf-clipboard-item]");
    if (shelfClipItem) {
      const clip = state.clipboards[shelfClipItem.dataset.shelfClipboardItem];
      if (clip?.kind === "notice") {
        openNotice(clip);
        return;
      }
      if (ui.shelfClipboard) {
        ui.shelfClipboard.focusId = shelfClipItem.dataset.shelfClipboardItem;
        if (isFolder(clip?.kind)) {
          browseShelfFolder([], true);
          return;
        }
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
    // As in the window managers of Linux: with Alt or Super held, a window can
    // be taken anywhere.
    if (event.altKey || event.metaKey) {
      event.preventDefault();
      startWindowDrag(event, windowId);
      return;
    }
    const isWindowControl = event.target.closest(".window-controls button, .button-editor, .lim-menu-button, .browser-button, .browser-tab-close");
    if (!isWindowControl && event.target.closest(".titlebar")) {
      startWindowDrag(event, windowId);
    }
    const name = event.target.closest(".files-main [data-file]")?.dataset.file;
    const file = name && windowFile(windowId, name);
    if (file) startPathDrag(event, { name: file.name, kind: file.count ? "folder" : "file", path: file.path });
  });

  installButtonBoard(els.app, {
    layout: () => buttonLayout(),
    titleAt: titlePlace,
    frame: () => ({ buttons: ui.frame.buttons, titlePlace: ui.frame.titlePlace }),
    show: setFrame,
    keep: persistSettings,
    moves: () => !prefersReducedMotion(),
  });
  installAurora({ reduced: prefersReducedMotion });
  installPictureCards(els.app, { reduced: prefersReducedMotion });
  installLongNames(els.windowLayer, { reduced: prefersReducedMotion });
  scrollbars = installScrollbars(els.app, { isAway: (area) => {
    const aside = area.closest(".window-body > .content > aside");
    return isDrawer(aside) && !aside.closest(".window").classList.contains("is-sidebar-open");
  } });
  installSelects(els.windowLayer, { reduced: prefersReducedMotion });
  installParts(els.windowLayer);
  els.banners.addEventListener("click", handleBannerClick);
  for (const place of [els.banners, els.popover]) {
    place.addEventListener("submit", handleNoticeReply);
    place.addEventListener("pointerout", leaveReply);
    place.addEventListener("focusout", leaveReply);
    place.addEventListener("input", (event) => {
      if (event.target.closest("[data-notice-form]")) ui.replies.set(event.target.closest("[data-notice-id]").dataset.noticeId, event.target.value);
    });
  }
  installTooltips(els.app, { reduced: prefersReducedMotion });
  // A banner that is swiped away stays in the list; swiped there, it goes into
  // the history, where it stays. The mouse can pull each of them onto a shelf.
  installSwipe(els.banners, ".banner", { reduced: prefersReducedMotion, solid: () => els.app.classList.contains("no-transparency"), gone: (element) => dropBanner(element.dataset.noticeId), carry: (element, event) => startNoticeDrag(element.dataset.noticeId, event) });
  installSwipe(els.popover, ".notification-row", { reduced: prefersReducedMotion, solid: () => els.app.classList.contains("no-transparency"), gone: (element) => removeNoticeRow(element.dataset.noticeId), carry: (element, event) => startNoticeDrag(element.dataset.noticeId, event), stays: (element) => element.matches(".is-past") });
  els.popover.addEventListener("contextmenu", noticeContextMenu);
  els.app.classList.toggle("has-no-notices", !currentNotices(ui.notices).length);
  els.windowLayer.addEventListener("keydown", handleFilesKey);
  els.windowLayer.addEventListener("submit", (event) => {
    if (!event.target.matches(".tag-form")) return;
    event.preventDefault();
    saveTag(event.target.querySelector("input").value);
  });
  els.windowLayer.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !event.target.closest(".tag-form")) return;
    event.stopPropagation();
    endTag();
  });
  els.windowLayer.addEventListener("keydown", handleTerminalKey);
  els.windowLayer.addEventListener("click", handleSidebarPress, true);
  els.focusedApp.addEventListener("click", (event) => {
    const element = event.target.closest(".sidebar-toggle") && windowEls.get(state.maximizedWindowId || state.focusedWindowId);
    if (element) setSidebarOpen(element, !element.classList.contains("is-sidebar-open"));
  });
  els.windowLayer.addEventListener("keydown", handleSidebarEscape, true);
  // Whatever is done may change what a window shows.
  for (const type of ["click", "dblclick", "keyup", "submit"]) document.addEventListener(type, askForTitles);
  // The page is out of reach while the sidebar is beside it.
  els.windowLayer.addEventListener("focusin", (event) => {
    const element = event.target.closest(".window.is-sidebar-open");
    const aside = element?.querySelector(".window-body > .content > aside");
    if (isDrawer(aside) && event.target.closest(".window-body") && !aside.contains(event.target)) setSidebarOpen(element, false);
  });
  els.windowLayer.addEventListener("dblclick", (event) => {
    const item = event.target.closest(".files-main [data-file]");
    if (!item) return;
    const { windowId } = item.closest(".window").dataset;
    const file = windowFile(windowId, item.dataset.file);
    if (file) openFile(windowId, file, { x: event.clientX, y: event.clientY });
  });
  els.windowLayer.addEventListener("click", (event) => {
    if (Date.now() < ui.suppressClickUntil) return;
    const languageButton = event.target.closest("[data-language]");
    if (languageButton) {
      chooseLanguage(languageButton.dataset.language);
      return;
    }
    const filesWindow = event.target.closest(".content-files")?.closest(".window")?.dataset.windowId;
    if (filesWindow && event.target.closest("[data-tag-cancel]")) {
      endTag();
      return;
    }
    if (event.target.closest("[data-tag-save]")) {
      event.target.closest("form").requestSubmit();
      return;
    }
    const tagColor = event.target.closest("[data-tag-color]");
    if (tagColor && ui.newTag) {
      ui.newTag.color = tagColor.dataset.tagColor;
      for (const button of tagColor.parentElement.children) button.setAttribute("aria-pressed", String(button === tagColor));
      return;
    }
    const filesView = event.target.closest("[data-files-view]");
    if (filesView) {
      setFilesView(filesView.dataset.filesView);
      persistSettings();
      event.target.closest(".window")?.querySelector(`[data-files-view="${ui.filesView}"]`)?.focus({ preventScroll: true });
      return;
    }
    const step = event.target.closest("[data-files-folder], [data-files-back]");
    if (step) {
      const { windowId } = step.closest(".window").dataset;
      if (step.matches("[data-files-back]")) leaveFileFolder(windowId);
      else openFileFolder(windowId, step.dataset.filesFolder || null);
      return;
    }
    if (event.target.closest(".files-icons, .files-list")) {
      selectFile(event.target.closest(".window").dataset.windowId, event.target.closest("[data-file]")?.dataset.file);
      return;
    }
    if (event.target.closest("[data-empty-trash]")) {
      emptyTrash(event.target.closest(".window").dataset.windowId);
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
    const gallerySwitch = event.target.closest("[data-gallery-switch], [data-gallery-tile]");
    if (gallerySwitch) {
      const name = gallerySwitch.dataset.gallerySwitch || gallerySwitch.dataset.galleryTile;
      setGalleryValue(name, !ui.gallery[name]);
      return;
    }
    const galleryOption = event.target.closest("[data-gallery-look]");
    if (galleryOption) {
      changeGalleryLook(galleryOption.dataset.galleryLook);
      return;
    }
    const galleryIcon = event.target.closest("[data-gallery-zoom]");
    if (galleryIcon) {
      setGalleryZoom(galleryIcon.dataset.galleryZoom);
      return;
    }
    const entry = event.target.closest("[data-gallery-entry]");
    if (entry) {
      playWindowEntry(entry.closest(".window"));
      return;
    }
    const change = event.target.closest("[data-gallery-change]");
    if (change) showLookChange(change);

    const motion = event.target.closest("[data-gallery-motion]");
    if (motion) {
      motion.closest(".content-gallery").classList.toggle("is-moved");
      return;
    }
    const galleryStep = event.target.closest("[data-gallery-zoom-step]");
    if (galleryStep) {
      const step = Number(galleryStep.dataset.galleryZoomStep);
      setGalleryZoom(step ? nextGalleryIcon(ui.gallery.zoom, step) : null);
      return;
    }
    const galleryMenu = event.target.closest("[data-gallery-menu]");
    if (galleryMenu) {
      const { left, bottom } = galleryMenu.getBoundingClientRect();
      ui.contextMenu = { x: left, y: bottom + 6, items: galleryMenuItems() };
      renderContextMenu();
      return;
    }
    const loadAgain = event.target.closest("[data-load-again]");
    if (loadAgain) {
      tryLoading(loadAgain.closest("[data-gallery-load]"));
      return;
    }
    const dialogSample = event.target.closest("[data-gallery-dialog]");
    if (dialogSample) {
      tryDialog(dialogSample.dataset.galleryDialog, dialogSample);
      return;
    }
    // The tabs among the samples can be used, but nothing is behind them.
    const sampleTab = event.target.closest("[data-gallery-tab]");
    if (sampleTab) {
      const tabs = [...sampleTab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
      const item = (tab) => tab.closest(".browser-tab") || tab;
      if (sampleTab.dataset.galleryTab === "close") {
        const closed = item(sampleTab);
        const at = tabs.findIndex((tab) => item(tab) === closed);
        if (tabs.length > 1) {
          closed.remove();
          if (closed.classList.contains("is-active")) (tabs[at + 1] || tabs[at - 1]).click();
        }
        return;
      }
      for (const tab of tabs) {
        item(tab).classList.toggle("is-active", tab === sampleTab);
        tab.setAttribute("aria-selected", String(tab === sampleTab));
      }
      return;
    }
    // The sidebars among the samples can be used, but lead nowhere.
    const sampleRow = event.target.closest(".gallery-sidebar .sidebar-row");
    if (sampleRow) {
      for (const row of sampleRow.closest(".sidebar-list").querySelectorAll(".sidebar-row")) row.classList.toggle("is-active", row === sampleRow);
      return;
    }
    const galleryChoice = event.target.closest("[data-gallery-choice]");
    if (galleryChoice) {
      setGalleryValue(...galleryChoice.dataset.galleryChoice.split(":"));
      return;
    }
    const notifierChoice = event.target.closest("[data-notifier]");
    if (notifierChoice) {
      setNotifierChoice(...notifierChoice.dataset.notifier.split(":"));
      return;
    }
    const notifierSend = event.target.closest("[data-notifier-send]");
    if (notifierSend) {
      sendTestNotices(notifierSend.closest(".gallery-notifier"), Number(notifierSend.dataset.notifierSend));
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
    const own = event.target.closest("[data-own]");
    if (own) {
      const win = state.windows[own.closest(".window").dataset.windowId];
      ownApps[win.content]?.act(own.dataset.own, own.dataset.value, win, appRoot(win), own);
      return;
    }
    const agendaDay = event.target.closest("[data-agenda-day]");
    if (agendaDay) {
      showAgendaDay(agendaDay.dataset.agendaDay);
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
    const musicList = event.target.closest("[data-music-list]");
    if (musicList) {
      selectSidebarEntry(musicList.closest(".window").dataset.windowId, musicList.dataset.musicList);
      return;
    }
    const playerTrack = event.target.closest("[data-player-track]");
    if (playerTrack) {
      playTrack(Number(playerTrack.dataset.playerTrack));
      return;
    }
    const aboutLink = event.target.closest("[data-about-link]");
    if (aboutLink) {
      openBrowserPage(aboutLink.dataset.aboutLink);
      return;
    }
    const monitorPart = event.target.closest("[data-monitor-app], [data-monitor-view], [data-monitor-dock], [data-monitor-close]");
    if (monitorPart) {
      const { monitorApp, monitorView, monitorDock, monitorClose } = monitorPart.dataset;
      if (monitorApp) monitor.chosen = monitorApp;
      if (monitorView) monitor.view = monitorView;
      if (monitorDock) toggleDockFavorite(monitorDock);
      if (monitorClose) {
        for (const win of Object.values(state.windows)) {
          if (win.appId === monitorClose && !State.isAbout(win) && (win.open || win.workspaceId)) closeWindowAnimated(win.id);
        }
      }
      refreshMonitors();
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
    const burgerPlay = event.target.closest("[data-burger-play]");
    if (burgerPlay) {
      const owner = burgerPlay.closest(".window");
      handleBurgerSound(owner.dataset.windowId, "press");
      playBurger(owner.dataset.windowId);
      owner.querySelector(".burger-card, sloppy-burger")?.focus({ preventScroll: true });
      return;
    }
    const burgerScreen = event.target.closest("[data-burger-screen]");
    if (burgerScreen) {
      const owner = burgerScreen.closest(".window");
      handleBurgerSound(owner.dataset.windowId, "press");
      showBurgerScreen(owner.dataset.windowId, burgerScreen.dataset.burgerScreen);
      owner.querySelector(".burger-card, .is-large, sloppy-burger")?.focus({ preventScroll: true });
      return;
    }
    const burgerExtra = event.target.closest("[data-burger-kitchen], [data-burger-demo], [data-burger-movie]");
    if (burgerExtra) {
      const owner = burgerExtra.closest(".window");
      const { windowId } = owner.dataset;
      const { burgerKitchen, burgerDemo, burgerMovie } = burgerExtra.dataset;
      handleBurgerSound(windowId, "press");
      if (burgerKitchen) showBurgerKitchen(windowId, Number(burgerKitchen));
      else if (burgerDemo) startBurgerDemo(windowId, Number(burgerDemo));
      else showBurgerMovie(windowId, Number(burgerMovie), "burgerAll" in burgerExtra.dataset);
      owner.querySelector(".burger-page, sloppy-burger")?.focus({ preventScroll: true });
      return;
    }
    const burgerEpisode = event.target.closest("[data-burger-episode]");
    if (burgerEpisode) {
      const { windowId } = burgerEpisode.closest(".window").dataset;
      const episode = Number(burgerEpisode.dataset.burgerEpisode);
      showBurgerEpisode(windowId, episode);
      // A movie comes with its own music.
      handleBurgerSound(windowId, burgerSession(windowId).screen === "story" ? "press" : `episode${BURGER_EPISODES[episode].number}`);
      windowEls.get(windowId)?.querySelector(".burger-card")?.focus({ preventScroll: true });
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
    const sidebarHit = event.target.closest("[data-sidebar-hit]");
    if (sidebarHit) {
      const aside = sidebarHit.closest("aside");
      selectSidebarEntry(sidebarHit.closest(".window").dataset.windowId, sidebarHit.dataset.sidebarHit);
      markFound(aside.parentElement, aside.querySelector("[data-sidebar-search]").value, Number(sidebarHit.dataset.hitPlace));
      return;
    }
    const sidebarRow = event.target.closest("[data-sidebar-entry]");
    if (sidebarRow) {
      selectSidebarEntry(sidebarRow.closest(".window").dataset.windowId, sidebarRow.dataset.sidebarEntry);
      const search = sidebarRow.closest("aside")?.querySelector("[data-sidebar-search]");
      if (search?.value) searchSidebar(search);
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
    if (event.target.closest("[data-bitmap-text]")) {
      setBitmapText(!ui.bitmapText);
      persistSettings();
      return;
    }
    if (event.target.closest("[data-icon-one-hue]")) {
      ui.iconOneHue = !ui.iconOneHue;
      useOneHue(ui.iconOneHue);
      redrawIcons();
      persistSettings();
      return;
    }
    const iconTile = event.target.closest("[data-icon-tile-choice]");
    if (iconTile) {
      setIconTile(iconTile.dataset.iconTileChoice);
      persistSettings();
      return;
    }
    const wallpaperButton = event.target.closest("[data-wallpaper-choice]");
    if (wallpaperButton) {
      setWallpaperFromUser(wallpaperButton.dataset.wallpaperChoice, wallpaperButton, wallpaperButton.dataset.wallpaperPlace);
      return;
    }
    if (event.target.closest("[data-wallpaper-moves]")) {
      setWallpaperMoves(!ui.wallpaperMoves);
      return;
    }
    const screenToggle = event.target.closest("[data-screen-moves]");
    if (screenToggle) {
      const place = screenToggle.dataset.screenMoves;
      setScreenMoves(place, !screenMoves(place));
      return;
    }
    const displayToggle = event.target.closest("[data-display-option]");
    if (displayToggle) {
      const { displayOption } = displayToggle.dataset;
      applyDisplayOptions({ ...ui.display, [displayOption]: !ui.display[displayOption] });
      persistSettings();
      return;
    }
    const pointer = event.target.closest("[data-pointer-look], [data-pointer-size], [data-pointer-shake]");
    if (pointer) {
      const { pointerLook, pointerSize } = pointer.dataset;
      setPointer(pointerLook ? { look: pointerLook } : pointerSize ? { size: pointerSize } : { shake: !ui.pointer.shake });
      persistSettings();
      return;
    }
    const look = event.target.closest("[data-theme-set-choice], [data-visual-set-choice], [data-icon-set-choice], [data-cursor-set-choice], [data-sound-set-choice], [data-boot-set-choice], [data-login-set-choice], [data-lock-set-choice]");
    if (look) {
      const { themeSetChoice: whole, visualSetChoice: visual, iconSetChoice: icon, cursorSetChoice: cursor } = look.dataset;
      if (look.closest('[data-app-id="gallery"]') && (whole || visual || icon || cursor)) {
        chooseGallerySet(whole ? "theme" : visual ? "visual" : icon ? "icon" : "cursor", whole || visual || icon || cursor);
        return;
      }
      if (look.dataset.themeSetChoice) {
        if (whole !== themeSetOf(setsInUse())) changeDesign(() => setThemeSet(whole).then(() => playSystemSound("notify")));
        return;
      }
      if (visual || icon) {
        if (visual ? visual !== ui.visualSet : icon !== ui.iconSet) changeDesign(() => (visual ? setVisualSet(visual) : setIconSet(icon)));
        return;
      }
      if (look.dataset.bootSetChoice) setScreenSet("boot", look.dataset.bootSetChoice);
      else if (look.dataset.loginSetChoice) setScreenSet("login", look.dataset.loginSetChoice);
      else if (look.dataset.lockSetChoice) setScreenSet("lock", look.dataset.lockSetChoice);
      else if (cursor) setCursorSet(cursor);
      else {
        setSoundSet(look.dataset.soundSetChoice);
        playSystemSound("notify");
      }
      showThemeSet();
      persistSettings();
      return;
    }
    const material = event.target.closest("[data-window-material-choice]");
    if (material) {
      setWindowMaterial(material.dataset.windowMaterialChoice);
      persistSettings();
      return;
    }
    const shelves = event.target.closest("[data-shelves-choice]");
    if (shelves) {
      chooseShelves(shelves.dataset.shelvesChoice);
      return;
    }
    const placeButton = event.target.closest("[data-banner-place-choice]");
    if (placeButton) {
      setBannerPlace(placeButton.dataset.bannerPlaceChoice);
      persistSettings();
      return;
    }
    const backdropButton = event.target.closest("[data-overview-backdrop-choice]");
    if (backdropButton) {
      setOverviewBackdrop(backdropButton.dataset.overviewBackdropChoice);
      persistSettings();
      return;
    }
    if (event.target.closest("[data-focus-follows]")) {
      ui.focusFollowsPointer = !ui.focusFollowsPointer;
      persistSettings();
      document.querySelectorAll("[data-focus-follows]").forEach((toggle) => {
        toggle.classList.toggle("is-on", ui.focusFollowsPointer);
        toggle.setAttribute("aria-checked", String(ui.focusFollowsPointer));
      });
      return;
    }
    const framed = event.target.closest("button[data-frame]");
    if (framed) {
      const [name, option] = framed.dataset.frame.split(":");
      setFrameFromUser({ [name]: option ?? !ui.frame[name] });
      return;
    }
    const themeButton = event.target.closest("[data-theme-mode]");
    if (themeButton) {
      setThemeFromUser(themeButton.dataset.themeMode, themeButton.closest(".select") || themeButton);
      return;
    }
    const soundSample = event.target.closest("[data-sound-sample]");
    if (soundSample) {
      const [set, name] = soundSample.dataset.soundSample.split(":");
      playSound(name, set, { waits: true });
      return;
    }
    const session = event.target.closest(".window [data-session-action]")?.dataset.sessionAction;
    if (session) {
      sessionAction(session);
      return;
    }
    const soundOption = event.target.closest("[data-sound-option]")?.dataset.soundOption;
    if (soundOption) {
      const inGame = event.target.closest(".window")?.querySelector(".burger-hud");
      setSoundOption(soundOption, !ui[soundOption]);
      inGame?.querySelector("[data-sound-option]")?.focus({ preventScroll: true });
      return;
    }
    const heard = event.target.closest("[data-heard-sound]")?.dataset.heardSound;
    if (heard) {
      setHeardSounds({ [heard]: !ui.heardSounds[heard] });
      return;
    }
    const noticeGroup = event.target.closest("[data-notice-groups]")?.dataset.noticeGroups;
    if (noticeGroup) {
      setNoticeGroups({ ...ui.noticeGroups, [noticeGroup]: !ui.noticeGroups[noticeGroup] });
      return;
    }
    if (event.target.closest("[data-send-form]")) {
      event.target.closest("form").requestSubmit();
      return;
    }
    if (event.target.closest(".content-gallery .notice-tools, .content-gallery .notice-more")) return;
    const configExport = event.target.closest("[data-config-export]");
    if (configExport) {
      exportSettings(configExport.dataset.configExport);
      return;
    }
    if (event.target.closest("[data-mockup-reset]")) {
      resetMockup();
      return;
    }
    const desktopButton = event.target.closest("[data-desktop-button]");
    if (desktopButton) {
      setDesktopButton(desktopButton.dataset.desktopButton);
      persistSettings();
      return;
    }
    const shelfGround = event.target.closest("[data-shelf-ground]");
    if (shelfGround) {
      setShelfGround(shelfGround.dataset.shelfGround);
      renderShelves();
      persistSettings();
      return;
    }
    const nameDisplay = event.target.closest("[data-app-name-display]");
    if (nameDisplay) {
      setAppNameDisplay(nameDisplay.dataset.appNameDisplay);
      persistSettings();
      return;
    }
    const statusPlace = event.target.closest("[data-status-place]");
    if (statusPlace) {
      const [part, zone] = statusPlace.dataset.statusPlace.split(":");
      if (!ui.customization.status[zone].includes(part)) setStatusLayout(State.joinStatusParts(State.placeStatusPart(ui.customization.status, part, zone), ui.customization.links));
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
      if (calendarStep === "today") ui.agendaDay = null;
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
  // The empty part of a shelf reaches over the edge of a window, where its scroll bar is. There
  // the pointer goes through to the window, but for the cards.
  els.app.addEventListener("pointermove", (event) => {
    if (event.buttons) return;
    for (const shelf of document.querySelectorAll(".shelf-layer .shelf")) {
      const { left, right, top, bottom } = (shelf.firstElementChild ?? shelf).getBoundingClientRect(); // what scrolls is wider
      const inside = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
      const passes = inside && !shelf.matches(".is-obscured, .is-peeking") && document.elementsFromPoint(event.clientX, event.clientY).some((element) => element.closest(".window-layer .window"));
      shelf.classList.toggle("is-passed", passes);
    }
  }, true);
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
    const orderButton = event.target.closest("[data-launcher-categories]");
    if (orderButton) {
      ui.launcherCategories = orderButton.dataset.launcherCategories === "true";
      ui.launcherActiveIndex = 0;
      persistSettings();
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
  installPointerLight(els.app, () => !(ui.display.effects || ui.gallery.display?.effects) || Boolean(ui.drag || ui.customDrag));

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
    if (!event.target.matches('[data-control-range="volume"]')) return;
    playSystemSound("volume");
    renderTaskTray(); // its tooltip has the figure
  });
  els.popover.addEventListener("input", (event) => {
    const range = event.target.closest("[data-control-range]");
    if (!range) return;
    const value = Math.round(range.value); // the bar itself follows the hand in between
    const kind = range.dataset.controlRange;
    const icon = levelIcon(kind);
    ui.control[kind] = value;
    if (kind === "volume" && value > 0) ui.control.lastVolume = value;
    if (kind === "brightness") applyBrightness();
    if (kind === "volume") setAudioVolume(value);
    const slider = range.closest(".level-slider");
    slider.style.setProperty("--level", (range.value - range.min) / (range.max - range.min));
    slider.querySelector("output").textContent = `${value}%`;
    // The rest is drawn again only when it shows something else, so that the bar moves smoothly.
    if (levelIcon(kind) === icon) return;
    slider.querySelector(".level-icon").innerHTML = svgIcon(levelIcon(kind));
    renderTaskTray();
  });

  // Before the click does anything, as the menu is empty afterwards
  for (const menu of [els.popover, els.contextMenu]) {
    menu.addEventListener("click", (event) => {
      const item = event.target.closest(".menu-item");
      if (item && !item.disabled && setMoves("choice") && !prefersReducedMotion()) echoChoice(els.app, item, () => menu.hidden);
    }, true);
  }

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
      ownApps.clock.toggleTimer();
      return;
    }
    const terminalArea = event.target.closest?.(".window .content-terminal");
    if (terminalArea && !event.target.closest(".terminal-input")) {
      const input = terminalArea.querySelector(".terminal-input");
      if (input) input.focus();
    }
  }, true);

  document.addEventListener("focusin", (event) => event.target.matches("[data-sidebar-search]") && sidebarPages.clear());
  document.addEventListener("keydown", (event) => {
    if (!event.target.matches?.("[data-sidebar-search]") || event.isComposing) return;
    const input = event.target;
    if (event.key === "Escape" && input.value) {
      input.value = "";
      searchSidebar(input);
    } else if (event.key === "Enter") input.closest("aside").querySelector("[data-sidebar-entry]:not([hidden]), [data-sidebar-hit]")?.click();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  document.addEventListener("input", (event) => {
    if (event.target.matches("[data-sidebar-search]")) {
      searchSidebar(event.target);
      return;
    }
    if (handleOwnInput(event)) return;
    const tiltRange = event.target.closest?.("[data-shelf-tilt]");
    if (tiltRange) {
      setShelfTilt(tiltRange.value);
      persistSettings();
      return;
    }
    const barRange = event.target.closest?.("[data-bar]");
    if (barRange) {
      setBars({ [barRange.dataset.bar]: Number(barRange.value) });
      persistSettings();
      renderShelves();
      renderWindows();
      return;
    }
    const galleryRange = event.target.closest?.("[data-gallery-range]");
    if (galleryRange) {
      setGalleryValue(galleryRange.dataset.galleryRange, Math.round(galleryRange.value));
      return;
    }
    const framed = event.target.closest?.("input[data-frame]");
    if (framed) {
      const value = framed.type === "range" ? Number(framed.value) : framed.value;
      setFrameFromUser({ [framed.dataset.frame]: framed.dataset.frame === "borderSize" ? borderSize(value, designBorder()) : value });
      return;
    }
    const gapRange = event.target.closest?.("[data-tiling-gap]");
    if (gapRange) {
      ui.tilingGap = clamp(Number(gapRange.value) || 0, 0, 24);
      persistSettings();
      showSeekLevel(gapRange);
      const output = gapRange.closest("label")?.querySelector("output");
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
    const windowId = form.closest(".window")?.dataset.windowId || null;
    const shell = consoleOf(windowId);
    const { path } = shell;
    const outputHtml = runTerminalCommand(shell, command);
    shell.turned = 0;
    shell.typed.push(command);
    if (outputHtml === null) Object.assign(shell, { greeting: "", history: [] });
    else shell.history.push({ command, path, outputHtml });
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

  windowSwitcher = installSwitcher(els.app, {
    windows: () => State.getSwitcherGroups(state).flatMap((group) => group.windows.map((win) => ({ id: win.id, groupId: group.id, inUse: win.open && win.id === state.focusedWindowId && !state.showDesktop }))),
    draw: switcherMarkup,
    label: () => t("Switch windows"),
    // One on a shelf brings its group with it, as its card there does.
    pick: ({ id, groupId }) => groupId ? activateShelfGroup(groupId, id) : commit(State.focusWindow(state, id)),
    rests: () => ui.workspaceOverviewOpen || ui.launcherOpen || ui.drag || ui.dragOverview,
  });

  window.addEventListener("keydown", (event) => {
    if (windowSwitcher.handleKey(event)) return;
    if (handleOwnKey(event)) return;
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
      if (ui.gallery.zoom && !ui.contextMenu && !ui.popover && state.windows[state.focusedWindowId]?.content === "gallery") {
        setGalleryZoom(null);
        return;
      }
      if (ui.popover) {
        if (ui.popover.data?.inside) returnToControlCenter();
        else if (ui.popover.data?.power) showPowerMenu(false);
        else if (showsHistory()) showNoticeHistory(false);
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

function takeSettings(stored) {
  ui.customization = State.restoreCustomization(stored.customization);
  loadLayoutPreferences(stored.layout);
  loadAppearance(stored.appearance);
  if (State.APP_MENU_MODES.includes(stored.desktop?.appMenuMode)) state = State.setAppMenuMode(state, stored.desktop.appMenuMode);
  if (SHELF_CHOICES.some(([id]) => id === stored.desktop?.shelves) && stored.desktop.shelves !== (state.shelves || "both")) state = State.setShelves(state, stored.desktop.shelves);
}

// Puts those that take a call to show on the screen
function applySettings() {
  setShelfTilt(ui.shelfTilt);
  setIconTile(ui.iconTile);
  setBitmapText(ui.bitmapText);
  setVisualSet(ui.visualSet);
  setWindowMaterial(ui.windowMaterial);
  setPointer();
  setBars(ui.bars);
  setFrame(ui.frame);
  setOverviewBackdrop(ui.overviewBackdrop);
  setBannerPlace(ui.bannerPlace);
}

function init() {
  loadFirmware(window.localStorage); // before the file it may take something from is written again
  const stored = loadSettings(window.localStorage);
  setLanguage(stored.language || "en");
  loadDisplayGeometry();
  takeSettings(stored);
  persistSettings();
  hydrateStaticIcons();
  cacheElements();
  applyTheme();
  applyDisplayOptions();
  installWallpaperPicture(els.app, THEME_MODES);
  installBurger({
    gameOf: burgerGameOf,
    angle: () => ui.gameAngle,
    reduced: makersReducedMotion,
    onChange: (windowId) => {
      const hud = windowEls.get(windowId)?.querySelector(".burger-hud");
      if (hud) hud.innerHTML = renderBurgerHud(windowId);
      if (hud && !makersReducedMotion()) countUp(hud);
      syncBurgerSound();
    },
    onSound: handleBurgerSound,
  });
  setAudioVolume(ui.control.volume);
  document.addEventListener("visibilitychange", syncBurgerSound);
  // A page that was reloaded may play only after the first click or key.
  for (const type of ["pointerup", "keydown"]) document.addEventListener(type, () => window.setTimeout(syncBurgerSound), { once: true });
  applyStatusLayout();
  showTiles();
  drawPointer = installPointer(els.app, { reduced: prefersReducedMotion, rests: () => !hasSystemPointer(els.app.dataset.session) });
  installDrawnPictures(els.app);
  installScenery(els.app, document.querySelector(".wallpaper"));
  const inkOver = (tone) => (tone === "light" ? "dark" : "light");
  inkOnWallpaper = installBackdropInk({ app: els.app, wallpaper: document.querySelector(".wallpaper"), statusbar: els.statusbar, launcher: els.launcherZone, usual: () => inkOver(desktopTone()), covered: () => inkOver(backdropTone(els.launcherPill.getBoundingClientRect())), merged: () => (hasBlackBar() ? "light" : null) });
  applySettings();
  applyBrightness();
  // Before the desktop's own listeners, which rest while a stage is shown.
  wallpaperMotion = installWallpaperMotion(els.app, {
    reduced: wallpaperRests,
    cuts: prefersReducedMotion,
    film: createSceneryFilm(els.app),
    onDesktop: () => ui.wallpaperMoves && wallpaperCanMove(),
    onScreen: () => ui.wallpaperPlace === "desktop" || screenMoves(ui.wallpaperPlace),
    covered: () => hidesWallpaper(ui.wallpaperPlace),
  });
  if (ui.systemSounds) prepareSystemSounds(Object.keys(SYSTEM_SOUNDS));
  document.fonts?.load('1em "Instrument Serif"'); // the name in Bevel, also when it is chosen later
  // Before the first screen, which has pictures of the Theme Sets in its menu
  installSetPreviews({ accentOf: accentOfWallpaper });
  installSession({ root: els.app, layer: els.session, keep: ".banners, .toast", reduced: prefersReducedMotion, groundMoves: (area) => screenMoves(area) && !wallpaperRests(), soundRests: stageSoundRests, soundLasts, onStage: handleSessionStage, onRefuse: () => playSystemSound("error"),
    choices: () => [
      { id: "reset", icon: "reset", label: escapeHtml(t("Reset mockup")) },
      ...["language", "theme"].map((id) => ({ id, icon: CYCLE_CONTROLS[id].icon, label: escapeHtml(t(CYCLE_CONTROLS[id].label)), value: escapeHtml(CYCLE_CONTROLS[id].value()) })),
    ],
    designs: () => themeSetMenu(themeSetOf(setsInUse()), t("Custom")),
    selectKey: installSelects(els.session, { reduced: prefersReducedMotion }),
    // One after the other, as nothing keeps from choosing again meanwhile
    chooseDesign: (id) => {
      powerChange = powerChange.catch(() => {}).then(async () => {
        if (id === themeSetOf(setsInUse())) return;
        await changeDesign(async () => {
          await setThemeSet(id);
          redrawPowerScreen();
        }, { bare: true });
      });
      return powerChange;
    },
    choose: (id, button) => {
      if (id !== "reset") return CYCLE_CONTROLS[id].next(button);
      resetMockup();
      redrawPowerScreen(); // the theme is back to the first one
    } });
  bindEvents();
  installGlide(els.app, { reduced: prefersReducedMotion });
  // Tabs in a title bar move the window; parts being arranged are carried.
  installHoldPick(els.app, { rests: (target, forMenu) => ui.customizing || (!forMenu && Boolean(target.closest(".titlebar"))) });
  // The browser's own menu never shows; the desktop has its own.
  document.addEventListener("contextmenu", (event) => event.preventDefault());
  translateDom(document);
  renderWatermark();
  render();
  window.setInterval(updateClock, 1000);
  window.setInterval(tickPlayer, 1000);
  window.setInterval(() => ownApps.clock.tick(), 1000);
  window.setInterval(tickMonitor, 1000);
  window.setInterval(() => els.app.querySelectorAll("[data-gallery-running]").forEach(runLoading), 1000);
  els.app.addEventListener("pointermove", followPlot);
}

// The defaults of the settings come first, as everything starts from them.
await loadDefaults(async (id) => {
  const answer = await fetch(new URL(`../assets/defaults/${id}.kdl`, import.meta.url));
  if (!answer.ok) throw new Error(`${id}.kdl: ${answer.status}`);
  return answer.text();
});
init();
