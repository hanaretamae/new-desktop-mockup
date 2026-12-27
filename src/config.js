// The settings as files. The system is seen as separate programs, as with a
// compositor, a shell and a greeter on Linux, and each has a KDL file of its own.
// These files are what is stored; Files and the Terminal show them where they
// would be, and Settings exports them.
import { readKdl, writeKdl } from "./kdl.js";
import { STATUS_LINKS, STATUS_ZONES } from "./state.js";

export const COMPONENTS = [
  { id: "aurora", former: "compositor", label: "Aurora Workspace Manager", path: "~/.config/shorthorn/aurora.kdl", about: "The window manager. Windows, their glass and movement, the pointer and the overview." },
  { id: "horness", former: "shell", label: "Horness Shell", path: "~/.config/shorthorn/horness.kdl", about: "The shell. Theme, wallpaper, status bar, dock, shelves, notifications and the lock screen." },
  { id: "long-login", former: "greeter", label: "Long Login Manager", path: "/etc/shorthorn/long-login.kdl", about: "The login manager. What shows before anyone has signed in." },
  { id: "first-light", label: "First Light Boot Screen", path: "/etc/shorthorn/first-light.kdl", about: "The boot screen. What shows while the system starts and while it ends." },
  // An app keeps its own file and exports it itself. `app`: which one it is
  { id: "files", app: "files", label: "Files", path: "~/.config/shorthorn/apps/files.kdl", about: "The view, the preview and hidden files." },
  { id: "browser", app: "browser", label: "Browser", path: "~/.config/shorthorn/apps/browser.kdl", about: "Where the tabs are." },
  { id: "sloppy-burger", app: "burger", label: "Sloppy Burger", path: "~/.config/sloppy-burger/sloppy-burger.kdl", about: "The sound of the game and its measuring fork." },
];
export const appSettings = (appId) => COMPONENTS.find(({ app }) => app === appId) || null;
export const EXPORT_NAME = "shorthorn.kdl";

const PREFIX = "new-desktop-mockup/config/";
// Before there were files: the same settings in JSON, by group
const FORMER = { appearance: "appearance-v1", layout: "layout-v1", customization: "customization-v1", language: "language-v1" };

// Each setting: the program, its node, and where it is in the settings.
const SETTINGS = [
  ["aurora", "input/focus-follows-pointer", "layout/focusFollowsPointer"],
  ["aurora", "cursor/set", "appearance/cursorSet"],
  ["aurora", "cursor/look", "appearance/pointer/look"],
  ["aurora", "cursor/size", "appearance/pointer/size"],
  ["aurora", "cursor/grow-when-shaken", "appearance/pointer/shake"],
  ["aurora", "layout/gaps", "layout/tilingGap"],
  ["aurora", "window/material", "appearance/windowMaterial"],
  ["aurora", "window/opaque-unfocused", "appearance/display/opaqueUnfocused"],
  ["aurora", "window/titlebar/shown", "layout/frame/titlebar"],
  ["aurora", "window/titlebar/height", "layout/frame/titlebarSize"],
  ["aurora", "window/titlebar/buttons", "layout/frame/buttons"],
  ["aurora", "window/titlebar/title", "layout/frame/titlePlace"],
  ["aurora", "window/border/shown", "layout/frame/border"],
  ["aurora", "window/border/size", "layout/frame/borderSize"],
  ["aurora", "window/border/width", "layout/frame/borderWidth"], // only read, from files of before (window-frame.js)
  ["aurora", "window/border/style", "layout/frame/borderStyle"],
  ["aurora", "window/border/focused-color", "layout/frame/focusedColor"],
  ["aurora", "window/border/other-color", "layout/frame/otherColor"],
  ["aurora", "effects/transparency", "appearance/display/transparency"],
  ["aurora", "effects/light", "appearance/display/effects"],
  ["aurora", "effects/animations", "appearance/display/animations"],
  ["aurora", "overview/backdrop", "layout/overviewBackdrop"],

  ["horness", "language", "language"],
  ["horness", "theme/mode", "appearance/theme"],
  ["horness", "theme/visual-set", "appearance/visualSet"],
  ["horness", "theme/icon-set", "appearance/iconSet"],
  ["horness", "theme/sound-set", "appearance/soundSet"],
  ["horness", "theme/lock-set", "appearance/lockSet"],
  ["horness", "theme/accent-from", "appearance/accent/mode"],
  ["horness", "theme/accent-color", "appearance/accent/value"],
  ["horness", "theme/icon-tile", "appearance/iconTile"],
  ["horness", "theme/icon-one-hue", "appearance/iconOneHue"],
  ["horness", "theme/bitmap-text", "appearance/bitmapText"],
  ["horness", "wallpaper/desktop", "appearance/wallpaper"],
  ["horness", "wallpaper/lock-screen", "appearance/screenWallpapers/lock"],
  ["horness", "wallpaper/moves-on-desktop", "appearance/wallpaperMoves"],
  ["horness", "wallpaper/moves-on-lock-screen", "appearance/screenMoves/lock"],
  ["horness", "wallpaper/watermark", "appearance/display/watermark"],
  ["horness", "bar/height", "layout/bars/statusbar"],
  ["horness", "bar/app-name", "layout/appNameDisplay"],
  ["horness", "bar/show-desktop", "layout/desktopButton"],
  ["horness", "bar/menus", "desktop/appMenuMode"],
  ...STATUS_ZONES.map((zone) => ["horness", `bar/${zone}`, `customization/status/${zone}`, "list"]),
  ...Object.keys(STATUS_LINKS).map((id) => ["horness", `bar/join/${id}`, `customization/links/${id}`]),
  ["horness", "bar/tray", "customization/tray", "list"],
  ["horness", "control-center/buttons", "customization/center", "list"],
  ["horness", "control-center/known", "customization/known", "list"],
  ["horness", "dock/height", "layout/bars/dock"],
  ["horness", "dock/apps", "customization/dock", "list"],
  ["horness", "launcher/apps-by-category", "layout/launcherCategories"],
  ["horness", "shelf/side", "desktop/shelves"],
  ["horness", "shelf/width", "layout/bars/shelf"],
  ["horness", "shelf/tilt", "layout/shelfTilt"],
  ["horness", "shelf/background", "layout/shelfGround"],
  ["horness", "notifications/position", "layout/bannerPlace"],
  ["horness", "notifications/badge", "appearance/display/notificationBadge"],
  ["horness", "notifications/group-in-center", "layout/noticeGroups/center"],
  ["horness", "notifications/group-pop-ups", "layout/noticeGroups/popups"],
  ["horness", "sounds", "layout/systemSounds"],
  ["horness", "sounds/startup", "layout/heardSounds/startup"],
  ["horness", "sounds/sign-in", "layout/heardSounds/signIn"],
  ["horness", "sounds/lock", "layout/heardSounds/lock"],
  ["horness", "sounds/log-out", "layout/heardSounds/signOut"],
  ["horness", "sounds/shut-down", "layout/heardSounds/shutdown"],
  ["horness", "sounds/notification", "layout/heardSounds/notify"],
  ["horness", "sounds/alert", "layout/heardSounds/alert"],
  ["horness", "sounds/error", "layout/heardSounds/error"],
  ["horness", "sounds/timer", "layout/heardSounds/timer"],
  ["horness", "sounds/volume", "layout/heardSounds/volume"],
  ["horness", "sounds/mail", "layout/heardSounds/mail"],
  ["horness", "sounds/message", "layout/heardSounds/message"],
  ["horness", "sounds/reminder", "layout/heardSounds/reminder"],
  ["horness", "sounds/question", "layout/heardSounds/question"],
  ["horness", "sounds/warning", "layout/heardSounds/warning"],
  ["horness", "sounds/device-connected", "layout/heardSounds/deviceIn"],
  ["horness", "sounds/device-removed", "layout/heardSounds/deviceOut"],
  ["horness", "sounds/charging", "layout/heardSounds/charging"],
  ["horness", "sounds/battery-low", "layout/heardSounds/batteryLow"],
  ["horness", "sounds/battery-empty", "layout/heardSounds/batteryEmpty"],
  ["horness", "sounds/screenshot", "layout/heardSounds/screenshot"],
  ["horness", "sounds/trash", "layout/heardSounds/trash"],
  ["horness", "sounds/task-finished", "layout/heardSounds/done"],

  ["long-login", "login-set", "appearance/loginSet"],
  ["long-login", "wallpaper", "appearance/screenWallpapers/login"],
  ["long-login", "background-moves", "appearance/screenMoves/login"],
  ["first-light", "boot-set", "appearance/bootSet"],

  ["files", "view", "layout/filesView"],
  ["files", "preview", "layout/filePane"],
  ["files", "hidden-files", "layout/filesHidden"],
  ["browser", "tabs", "layout/browserTabs"],
  ["sloppy-burger", "sound", "layout/gameSound"],
  ["sloppy-burger", "measuring-fork", "layout/gameAngle"],
];

const get = (from, path) => path.split("/").reduce((value, key) => value?.[key], from);
function put(into, path, value) {
  const keys = path.split("/");
  const last = keys.pop();
  keys.reduce((group, key) => (group[key] ??= {}), into)[last] = value;
}

const headOf = ({ label, about }) => `// Shorthorn: ${label}\n// ${about}\n`;

// The text of the file of each program. #null is a choice as well: nothing of its
// own. Only what is unknown is left out.
export function settingsToKdl(settings) {
  return Object.fromEntries(COMPONENTS.map((component) => {
    const nodes = [];
    for (const [owner, node, place, kind] of SETTINGS) {
      const value = get(settings, place);
      if (owner !== component.id || value === undefined) continue;
      let siblings = nodes;
      let own;
      for (const name of node.split("/")) {
        own = siblings.find((other) => other.name === name);
        if (!own) siblings.push(own = { name, args: [], children: [] });
        siblings = own.children;
      }
      own.args = kind === "list" ? [...value] : [value];
    }
    return [component.id, `/- kdl-version 2\n${headOf(component)}\n${writeKdl(nodes)}`];
  }));
}

// Values are taken as they are; whoever uses them checks them. A file that cannot
// be read counts as empty, and the others still apply.
export function settingsFromKdl(texts) {
  const settings = {};
  for (const { id } of COMPONENTS) {
    let nodes;
    try {
      nodes = readKdl(texts[id] || "");
    } catch {
      continue;
    }
    for (const [owner, place, target, kind] of SETTINGS) {
      if (owner !== id) continue;
      const names = place.split("/");
      const found = names.reduce((list, name, index) => {
        const node = list.findLast((other) => other.name === name);
        return index === names.length - 1 ? node : node?.children || [];
      }, nodes);
      if (found) put(settings, target, kind === "list" ? found.args : found.args[0]);
    }
  }
  return settings;
}

// All files as one, a node for each program
export function exportedKdl(texts) {
  const nodes = COMPONENTS.map(({ id }) => ({ name: id, children: readKdl(texts[id] || "") })).filter(({ children }) => children.length);
  return `/- kdl-version 2\n// Shorthorn: all settings, a node for each program\n\n${writeKdl(nodes)}`;
}

// The defaults are files too, in assets/defaults. A setting that a file of the user
// does not have is taken from there; the code has none but those that it needs to
// start without them.
let defaults = {};
export const defaultText = (id) => defaults[id] ?? "";
export const defaultSettings = () => settingsFromKdl(defaults);

// `read(id)` gives the text of one.
export async function loadDefaults(read) {
  const found = await Promise.all(COMPONENTS.map(({ id }) => read(id).then((text) => [[id, text]], () => [])));
  defaults = Object.fromEntries(found.flat());
}

function overDefaults(settings) {
  const all = defaultSettings();
  for (const [, , place] of SETTINGS) {
    const value = get(settings, place);
    if (value !== undefined) put(all, place, value);
  }
  return all;
}

let texts = {};
export const configText = (id) => texts[id] ?? settingsToKdl({})[id];
export const configTexts = () => Object.fromEntries(COMPONENTS.map(({ id }) => [id, configText(id)]));

function formerSettings(storage) {
  const settings = {};
  for (const [group, key] of Object.entries(FORMER)) {
    const stored = storage.getItem(`new-desktop-mockup/${key}`);
    if (!stored) continue;
    try {
      settings[group] = group === "language" ? stored : JSON.parse(stored);
    } catch {
      // Not readable: the defaults apply.
    }
  }
  return settings;
}

// The programs had plain names at first, and all apps shared one file with a node
// for each.
function takeFormerFiles(storage) {
  for (const { id, former } of COMPONENTS) {
    const text = former ? storage.getItem(PREFIX + former) : null;
    if (text === null) continue;
    if (storage.getItem(PREFIX + id) === null) storage.setItem(PREFIX + id, text);
    storage.removeItem(PREFIX + former);
  }
  const shared = storage.getItem(`${PREFIX}apps`);
  if (shared === null) return;
  try {
    for (const { name, children } of readKdl(shared)) {
      if (storage.getItem(PREFIX + name) === null) storage.setItem(PREFIX + name, writeKdl(children));
    }
  } catch {
    // Not readable: the defaults apply.
  }
  storage.removeItem(`${PREFIX}apps`);
}

export function loadSettings(storage) {
  try {
    takeFormerFiles(storage);
    texts = Object.fromEntries(COMPONENTS.flatMap(({ id }) => {
      const stored = storage.getItem(PREFIX + id);
      return stored === null ? [] : [[id, stored]];
    }));
    return overDefaults(Object.keys(texts).length ? settingsFromKdl(texts) : formerSettings(storage));
  } catch {
    return defaultSettings(); // Storage can be unavailable.
  }
}

export function saveSettings(storage, settings) {
  const next = settingsToKdl(settings);
  const changed = COMPONENTS.filter(({ id }) => next[id] !== texts[id]);
  texts = next;
  try {
    for (const { id } of changed) storage.setItem(PREFIX + id, next[id]);
    for (const key of Object.values(FORMER)) storage.removeItem(`new-desktop-mockup/${key}`);
  } catch {
    // Storing is best-effort.
  }
}
