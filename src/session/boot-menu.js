// The menu that F8 opens while the firmware has the screen: ways to start the system. It is
// text in the mode every screen has when it is switched on, belongs to no set, and is always in
// English. No other system's options: each one does what it says. session-view.js shows it.
import { OS_LINES } from "./session.js";
import { escapeText } from "../ui/text.js";

// `action` is one of session.js; a `gap` comes before those that do not start the system.
export const START_OPTIONS = [
  { action: "startNormally", label: "Start normally", help: "Starts with everything as you set it." },
  { action: "startSafely", label: "Safe start", help: "Starts without glass, light and animations, until the computer is switched off or restarted. No setting is changed." },
  { action: "startConsole", label: "Start with the console", help: "Shows every step of the start as text. Escape changes to the picture." },
  { action: "skip", label: "Go straight to sign-in", help: "Leaves out the start screen." },
  { action: "setup", label: "Setup of the computer", help: "Opens the setup of the firmware.", gap: true },
  { action: "switchOff", label: "Switch off", help: "Switches the computer off." },
];

export const bootMenuMarkup = () => `<div class="boot-menu" lang="en">
  <h1>${escapeText(OS_LINES[1])} start options</h1>
  <p>Please choose how to start:</p>
  <div role="group" aria-label="Start options">${START_OPTIONS.map(({ action, label, gap }) => `<button type="button" data-session-action="${action}"${gap ? ' class="is-apart"' : ""}>${label}</button>`).join("")}</div>
  <p class="boot-menu-help" role="status"></p>
  <footer>Move with &uarr; and &darr;, then press Enter. Escape goes back.</footer></div>`;

// The bar is where the focus is; the pointer takes it along. Returns what takes the keys.
export function openBootMenu(root, { leave }) {
  const rows = [...root.querySelectorAll("button")];
  const help = root.querySelector(".boot-menu-help");
  const pick = (row) => row?.focus({ preventScroll: true });
  root.addEventListener("focusin", (event) => {
    const at = rows.indexOf(event.target);
    if (at >= 0) help.textContent = START_OPTIONS[at].help;
  });
  root.addEventListener("pointerover", (event) => pick(event.target.closest("button")));
  // A click beside them does not take the bar away.
  root.addEventListener("mousedown", (event) => {
    if (!event.target.closest("button")) event.preventDefault();
  });
  pick(rows[0]);
  return (event) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const to = { Home: 0, End: rows.length - 1 }[event.key] ?? (by && (rows.indexOf(document.activeElement) + by + rows.length) % rows.length);
    if (to === undefined && event.key !== "Escape") return;
    event.preventDefault();
    if (event.key === "Escape") leave();
    else pick(rows[to]);
  };
}
