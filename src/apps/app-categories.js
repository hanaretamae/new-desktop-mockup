// Categories of the apps, those of the freedesktop.org menu specification
//
// An app lists them as the `Categories` of its .desktop file does: a main one
// first, then what it is more exactly. Menus go by the main ones.

import { APPS } from "../data.js";

// All main categories, in the order menus show them. Audio and Video only come
// together with AudioVideo and have no heading of their own.
export const MAIN_CATEGORIES = {
  Network: "Internet",
  Office: "Office",
  Graphics: "Graphics",
  AudioVideo: "Sound and video",
  Development: "Development",
  Education: "Education",
  Science: "Science",
  HealthFitness: "Health and fitness",
  Game: "Games",
  Utility: "Accessories",
  System: "System",
  Settings: "Settings",
};
// The specification asks for a place for whatever fits nowhere.
export const NO_CATEGORY = "Other apps";

export const APP_CATEGORIES = {
  files: ["System", "FileTools", "FileManager"],
  browser: ["Network", "WebBrowser"],
  code: ["Development", "TextEditor"],
  notes: ["Office", "Utility"],
  music: ["AudioVideo", "Audio", "Player"],
  terminal: ["System", "TerminalEmulator"],
  mail: ["Network", "Email"],
  messages: ["Network", "InstantMessaging"],
  calendar: ["Office", "Calendar"],
  photos: ["Graphics", "Photography"],
  settings: ["Settings", "DesktopSettings"],
  help: ["Utility", "Documentation"],
  clock: ["Utility", "Clock"],
  player: ["AudioVideo", "Video", "Player"],
  archiver: ["Utility", "Archiving"],
  calculator: ["Utility", "Calculator"],
  sysinfo: ["System", "HardwareSettings"],
  blokk: ["Office", "ProjectManagement"],
  relay: ["Network", "Chat"],
  tally: ["Office", "Finance"],
  burger: ["Game", "ArcadeGame"],
  "burger-laos": ["Game", "ArcadeGame"],
  winver: ["System"],
  monitor: ["System", "Monitor"],
  gallery: ["Development", "Documentation"],
};

export const categoryName = (appId) => MAIN_CATEGORIES[APP_CATEGORIES[appId]?.find((name) => MAIN_CATEGORIES[name])] ?? NO_CATEGORY;

// All in one list, by the names they have in the language in use
export const appsByName = (nameOf, language, ids = Object.keys(APPS)) => [...ids].sort((one, other) => nameOf(one).localeCompare(nameOf(other), language));

// The apps under their categories; one that would be empty is left out.
export function appsByCategory(ids = Object.keys(APPS)) {
  return [...Object.values(MAIN_CATEGORIES), NO_CATEGORY]
    .map((name) => ({ name, apps: ids.filter((id) => categoryName(id) === name) }))
    .filter(({ apps }) => apps.length);
}
