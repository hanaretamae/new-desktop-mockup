// The firmware of the made-up computer and what is set in its own setup screen. It runs
// before the system and knows nothing of it: its choices are kept apart, as in the memory
// on the board, and are in no settings file. Always in English. No DOM; firmware-view.js
// draws it.
import { readKdl } from "../kdl.js";
import { COMPUTER, CORES, HOST, PROCESSOR } from "../computer.js";
import { OS_BUILD, OS_NAME } from "./session.js";

export const FIRMWARE_NAME = "Tsubamex UEFI Setup";
export const FIRMWARE_VERSION = "Version 4.07";

export const FIRMWARE_ITEMS = [
  { id: "logo", label: "Logo at power-on", options: [[true, "Enabled"], [false, "Disabled"]], help: "Shows the logo of the maker when the computer is switched on. When disabled, the results of the self-test are shown instead." },
  { id: "logoColor", needs: "logo", label: "Logo color", options: [["mono", "Monochrome"], ["color", "Color"]], help: "The colors of the logo of the maker." },
  { id: "keepLogo", needs: "logo", label: "Keep logo during startup", options: [[false, "Disabled"], [true, "Enabled"]], help: "Hands the logo over to the operating system, which leaves it on the screen while it starts and shows its own small below." },
  { id: "colors", label: "Setup colors", options: [["graphite", "Graphite"], ["blue", "Classic blue"], ["paper", "Paper"], ["swallow", "Swallow"]], help: "The colors of this screen." },
];
const FIRST = Object.fromEntries(FIRMWARE_ITEMS.map(({ id }) => [id, id === "logo" ? true : id === "keepLogo" ? false : id === "logoColor" ? "mono" : "graphite"]));
export const firmwareDefaults = () => ({ ...FIRST });

export const FIRMWARE_PAGES = [
  { id: "main", label: "Main", info: [["Computer", HOST], ["Firmware", FIRMWARE_VERSION], ["Processor", `${PROCESSOR}, ${CORES} cores`], ["Memory", `${COMPUTER.memory} MB`], ["Drive 1", "NVMe solid state drive"], ["Operating system", `${OS_NAME}, ${OS_BUILD}`], ["Boot mode", "UEFI"]] },
  { id: "screen", label: "Screen", items: FIRMWARE_ITEMS.map(({ id }) => id) },
  { id: "exit", label: "Exit", commands: [
    { id: "save", label: "Save changes and exit", help: "Keeps the changes and starts the computer again. (F10)" },
    { id: "discard", label: "Discard changes and exit", help: "Starts the computer again with the settings as they were. (Esc)" },
    { id: "defaults", label: "Load defaults", help: "Sets everything as it was when the computer was new. Nothing is kept until you save. (F9)" },
  ] },
];

// What the self-test says in place of the logo
export const SELF_TEST = [`Tsubamex UEFI  ${FIRMWARE_VERSION}`, "", `Processor   ${PROCESSOR}, ${CORES} cores`, `Memory      ${COMPUTER.memory} MB  OK`, "Keyboard    OK", "Pointer     OK", "NVMe 1      Solid state drive  OK", "", "Starting from NVMe 1 ..."];

export function normalizeFirmware(value) {
  return Object.fromEntries(FIRMWARE_ITEMS.map(({ id, options }) => [id, options.some(([one]) => one === value?.[id]) ? value[id] : FIRST[id]]));
}

const itemOf = (id) => FIRMWARE_ITEMS.find((item) => item.id === id);
export const isUsable = (settings, id) => !itemOf(id).needs || settings[itemOf(id).needs] === true;
export const saidOf = (settings, id) => itemOf(id).options.find(([value]) => value === settings[id])[1];

// The settings with the next or the one before of the choices of an item
export function turned(settings, id, step = 1) {
  if (!isUsable(settings, id)) return settings;
  const { options } = itemOf(id);
  const at = options.findIndex(([value]) => value === settings[id]);
  return { ...settings, [id]: options[(at + step + options.length) % options.length][0] };
}
export const isChanged = (one, other) => FIRMWARE_ITEMS.some(({ id }) => one[id] !== other[id]);

// Without a logo of its own the firmware has none to hand over.
export const keepsLogo = ({ logo, keepLogo }) => logo && keepLogo;

// ---------- The memory on the board ----------
const KEY = "new-desktop-mockup/firmware-v1";
let settings = firmwareDefaults();
export const firmwareSettings = () => settings;

// The logo was set in the file of the login manager before the firmware had a setup.
function formerSettings(storage) {
  try {
    const start = readKdl(storage.getItem("new-desktop-mockup/config/long-login") || "").find(({ name }) => name === "start");
    const said = (name) => start?.children.find((node) => node.name === name)?.args[0] === true;
    return { keepLogo: said("maker-logo"), logoColor: said("maker-color") ? "color" : "mono" };
  } catch {
    return null;
  }
}

export function loadFirmware(storage) {
  const stored = storage.getItem(KEY);
  let found = null;
  try {
    found = stored === null ? formerSettings(storage) : JSON.parse(stored);
  } catch {
    // Not readable: as new
  }
  settings = normalizeFirmware(found);
  if (stored === null) saveFirmware(storage, settings);
  return settings;
}

export function saveFirmware(storage, next) {
  settings = normalizeFirmware(next);
  storage.setItem(KEY, JSON.stringify(settings));
}
