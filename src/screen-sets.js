// The looks of the screens outside the desktop, as sets that can be exchanged as a whole.
// They follow the programs that draw them: a Boot Set belongs to the boot screen (start, shutting
// down, restarting), a Login Set to the login manager (sign-in, logging out), a Lock Set to the
// lock screen of the shell. A set is
// a list of custom properties, which session-view.js gives to the screens and styles.css uses. Glass,
// inks and corners in them may be those of the Visual Set in use.
//
// Not the business of a set: what is on a screen and what it does, the wallpaper (chosen
// apart), and whatever shows before the system runs, which is the computer's own (firmware.js).
//
// To add one: a module in src/boot-sets/, src/login-sets/ or src/lock-sets/, its design in docs/design/<name>/,
// and a line in SCREEN_SETS. What it does not say is taken from the first.
import { AQUARELLE_BOOT } from "./boot-sets/aquarelle.js";
import { BOOT } from "./boot-sets/aurora.js";
import { BEVEL_BOOT } from "./boot-sets/bevel.js";
import { AQUARELLE_LOCK } from "./lock-sets/aquarelle.js";
import { LOCK } from "./lock-sets/aurora.js";
import { BEVEL_LOCK } from "./lock-sets/bevel.js";
import { AQUARELLE_LOGIN } from "./login-sets/aquarelle.js";
import { LOGIN } from "./login-sets/aurora.js";
import { BEVEL_LOGIN } from "./login-sets/bevel.js";

export const SCREEN_SETS = {
  boot: [{ id: "aurora", label: "Aurora", guide: "docs/design/aurora/BOOT.md", values: BOOT }, { id: "aquarelle", label: "Aquarelle", guide: "docs/design/aquarelle/BOOT.md", values: AQUARELLE_BOOT, form: "bands" }, { id: "bevel", label: "Bevel", guide: "docs/design/bevel/BOOT.md", values: BEVEL_BOOT, panel: true }],
  login: [{ id: "aurora", label: "Aurora", guide: "docs/design/aurora/LOGIN.md", values: LOGIN }, { id: "aquarelle", label: "Aquarelle", guide: "docs/design/aquarelle/LOGIN.md", values: AQUARELLE_LOGIN, form: "page" }, { id: "bevel", label: "Bevel", guide: "docs/design/bevel/LOGIN.md", values: BEVEL_LOGIN, panel: true, form: "plates" }],
  lock: [{ id: "aurora", label: "Aurora", guide: "docs/design/aurora/LOCK.md", values: LOCK }, { id: "aquarelle", label: "Aquarelle", guide: "docs/design/aquarelle/LOCK.md", values: AQUARELLE_LOCK, form: "page" }, { id: "bevel", label: "Bevel", guide: "docs/design/bevel/LOCK.md", values: BEVEL_LOCK, form: "plates" }],
};

// What a set decides, by the kind of thing, as in SET_PARTS of visual-sets.js
const BOTH = {
  "Ground": ["screen-ground", "screen-ink", "screen-veil"],
  "Clock and date": ["screen-clock-top", "screen-clock-size", "screen-clock-weight", "screen-clock-spacing", "screen-date-size"],
  "Picture, name and password": ["screen-pass-top", "screen-portrait", "screen-portrait-round", "screen-portrait-shadow", "screen-portrait-moves", "screen-name-size", "screen-name-weight", "screen-field-height", "screen-field-round", "screen-field-bg", "screen-field-ink", "screen-field-edge"],
  "Round buttons": ["screen-button-size", "screen-button-round", "screen-button-bg", "screen-button-ink", "screen-button-edge"],
};
export const SCREEN_PARTS = {
  boot: {
    "Ground": ["screen-boot-ground", "screen-veil"],
    "Logo and name": ["screen-boot-ink", "screen-boot-mark", "screen-boot-name", "screen-boot-line"],
    "Waiting": ["screen-boot-gap", "screen-busy-size"],
    "Motion": ["screen-dark-time", "screen-veil-time", "screen-enter", "screen-leave"],
  },
  login: {
    ...BOTH,
    "Users to choose from": ["screen-users-bottom", "screen-users-gap", "screen-users-size", "screen-users-round"],
    "Name of the system": ["screen-brand"],
    "Waiting": ["screen-busy-size"],
    "Motion": ["screen-veil-time", "screen-enter", "screen-leave", "screen-flight", "screen-return", "screen-exit"],
  },
  lock: {
    ...BOTH,
    "Hint": ["screen-hint", "screen-hint-bottom"],
    "Motion": ["screen-veil-time", "screen-enter", "screen-leave", "screen-rise", "screen-exit"],
  },
};

export const SCREEN_AREAS = Object.keys(SCREEN_SETS);
const current = Object.fromEntries(SCREEN_AREAS.map((area) => [area, SCREEN_SETS[area][0]]));

export const screenSet = (area, value) => (SCREEN_SETS[area].some(({ id }) => id === value) ? value : SCREEN_SETS[area][0].id);

export function useScreenSet(area, id, sets = SCREEN_SETS[area]) {
  current[area] = sets.find((set) => set.id === id) ?? SCREEN_SETS[area][0];
}

// Whose screen a stage of the session is. Those of the computer itself come and go like
// the start that follows them; their look is not that of a set.
const BOOT_STAGES = ["off", "firmware", "setup", "menu", "boot", "shutdown", "restart"];
export const areaOf = (stage) => (stage === "lock" ? "lock" : BOOT_STAGES.includes(stage) ? "boot" : "login");

export const screenValues = (area, set = current[area]) => ({ ...SCREEN_SETS[area][0].values, ...set.values });

// Whether the start, the end or logging out is a box with a bar (`panel`, start-panel.js)
export const hasPanel = (area, set = current[area]) => Boolean(set.panel);

// Whether they are laid out in another way: "bands" on the start and the end; when signing in and on
// the lock screen "page", a sheet of paper, or "plates", the same places in grey plates (paper-screens.js)
export const formOf = (area, set = current[area]) => set?.form ?? null;

// The same for a style attribute
export const screenStyle = (area, set) => Object.entries(screenValues(area, set)).map(([name, value]) => `--${name}:${value}`).join(";");
