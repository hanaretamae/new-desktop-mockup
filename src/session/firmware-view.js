// Draws the screens of the firmware (firmware.js): its logo or the self-test, and its setup.
// They have a look of their own, which no set of the system changes.
import { makerMark, makerWord } from "../design/brand.js";
import { FIRMWARE_ITEMS, FIRMWARE_NAME, FIRMWARE_PAGES, FIRMWARE_VERSION, SELF_TEST, firmwareDefaults, firmwareSettings, isChanged, isUsable, saidOf, saveFirmware, turned } from "./firmware.js";
import { escapeText } from "../ui/text.js";

export const makerLogo = ({ logoColor }) => {
  const colored = logoColor === "color";
  return `${makerMark({ colored })}${makerWord({ colored })}`;
};

// Both can be pressed with the pointer as well. F8, for the ways to start (boot-menu.js), is a key
// that browsers do not use themselves.
export const firmwareMarkup = (settings = firmwareSettings()) => {
  const keys = '<p lang="en"><button type="button" data-session-action="setup"><kbd>F2</kbd> Setup</button><button type="button" data-session-action="bootMenu"><kbd>F8</kbd> Boot menu</button></p>';
  if (settings.logo) return `<div class="session-firmware">${makerLogo(settings)}${keys}</div>`;
  return `<pre class="firmware-test" lang="en">${SELF_TEST.map(escapeText).join("\n")}</pre><div class="session-firmware">${keys}</div>`;
};

const KEYS = [["← →", "Page"], ["↑ ↓", "Item"], ["Enter", "Change"], ["F9", "Defaults"], ["F10", "Save and exit"], ["Esc", "Exit"]];
const QUESTIONS = { save: "Save the changes and exit?", discard: "Exit without saving the changes?" };

// The setup in `root`. `leave()` starts the computer again. Returns what takes the keys.
export function openSetup(root, { leave }) {
  let draft = firmwareSettings();
  let page = FIRMWARE_PAGES[0];
  let row = 0;
  let question = null;
  const rows = () => page.items ?? page.commands?.map(({ id }) => id) ?? [];

  const itemRow = (id, index) => {
    const { label } = FIRMWARE_ITEMS.find((item) => item.id === id);
    return `<button class="firmware-row" type="button" data-firmware-row="${index}"${isUsable(draft, id) ? "" : ' aria-disabled="true"'}><span>${label}</span><b>${saidOf(draft, id)}</b></button>`;
  };
  const pageMarkup = () => {
    if (page.info) return `<dl class="firmware-info">${page.info.map(([name, value]) => `<div><dt>${name}</dt><dd>${escapeText(value)}</dd></div>`).join("")}</dl>`;
    if (page.items) return page.items.map(itemRow).join("");
    return page.commands.map(({ label }, index) => `<button class="firmware-row" type="button" data-firmware-row="${index}"><span>${label}</span></button>`).join("");
  };
  const helpMarkup = () => {
    const id = rows()[row];
    if (!id) return "<p>What is in this computer. Nothing can be changed here.</p>";
    const item = FIRMWARE_ITEMS.find((one) => one.id === id);
    const picture = item && id !== "colors" ? `<div class="firmware-picture">${draft.logo ? makerLogo(draft) : `<pre>${SELF_TEST.slice(2, 7).map(escapeText).join("\n")}</pre>`}</div>` : "";
    return `<p>${(item ?? page.commands.find((one) => one.id === id)).help}</p>${picture}`;
  };

  function draw(focus = true) {
    root.innerHTML = `<div class="firmware-setup" lang="en" data-colors="${draft.colors}">
      <header><strong>${FIRMWARE_NAME}</strong><span>${FIRMWARE_VERSION}</span></header>
      <nav role="tablist" aria-label="Pages">${FIRMWARE_PAGES.map(({ id, label }) => `<button type="button" role="tab" data-firmware-page="${id}" aria-selected="${id === page.id}" tabindex="${id === page.id ? 0 : -1}">${label}</button>`).join("")}</nav>
      <main role="tabpanel" aria-label="${page.label}"${question ? " inert" : ""}>${pageMarkup()}</main>
      <aside aria-live="polite">${helpMarkup()}</aside>
      <footer>${KEYS.map(([key, text]) => `<span><kbd>${key}</kbd> ${text}</span>`).join("")}</footer>
      ${question ? `<div class="firmware-question" role="alertdialog" aria-modal="true" aria-label="${QUESTIONS[question]}"><p>${QUESTIONS[question]}</p><button type="button" data-firmware-answer="yes">Yes</button><button type="button" data-firmware-answer="no">No</button></div>` : ""}
    </div>`;
    mark();
    if (focus) root.querySelector(question ? "[data-firmware-answer]" : rows().length ? `[data-firmware-row="${row}"]` : '[aria-selected="true"]').focus({ preventScroll: true });
  }
  function mark() {
    root.querySelectorAll("[data-firmware-row]").forEach((button, index) => button.classList.toggle("is-picked", index === row));
  }

  function finish(kind) {
    if (kind === "save") saveFirmware(window.localStorage, draft);
    leave();
  }
  function ask(kind) {
    // Nothing to lose or to keep: no question
    if (!isChanged(draft, firmwareSettings())) return finish("discard");
    question = kind;
    return draw();
  }
  function use(step = 1) {
    const id = rows()[row];
    if (page.items) draft = turned(draft, id, step);
    else if (id === "defaults") draft = firmwareDefaults();
    else if (id) return ask(id);
    return draw();
  }
  function goTo(next) {
    page = next;
    row = 0;
    draw();
  }

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { firmwarePage, firmwareRow, firmwareAnswer } = button.dataset;
    if (firmwareAnswer) {
      const kind = question;
      question = null;
      if (firmwareAnswer === "yes") finish(kind);
      else draw();
    } else if (question) return;
    else if (firmwarePage) goTo(FIRMWARE_PAGES.find(({ id }) => id === firmwarePage));
    else if (firmwareRow) {
      row = Number(firmwareRow);
      use();
    }
  });
  // The help is about the row under the pointer or with the focus.
  const look = (event) => {
    const at = event.target.closest?.("[data-firmware-row]")?.dataset.firmwareRow;
    if (at === undefined || Number(at) === row || question) return;
    row = Number(at);
    mark();
    root.querySelector("aside").innerHTML = helpMarkup();
  };
  root.addEventListener("pointerover", look);
  root.addEventListener("focusin", look);
  draw();

  // Enter, Space and Tab do what they do on any button.
  return (event) => {
    const { key } = event;
    const sideways = { ArrowLeft: -1, ArrowRight: 1 }[key];
    const upright = { ArrowUp: -1, ArrowDown: 1 }[key];
    const change = { "+": 1, "-": -1 }[key];
    if (!sideways && !upright && !change && !["F9", "F10", "Escape"].includes(key)) return;
    event.preventDefault();
    if (question) {
      if (key === "Escape") {
        question = null;
        draw();
      } else if (sideways || upright) [...root.querySelectorAll("[data-firmware-answer]")].find((button) => button !== document.activeElement)?.focus();
    } else if (sideways) goTo(FIRMWARE_PAGES[(FIRMWARE_PAGES.indexOf(page) + sideways + FIRMWARE_PAGES.length) % FIRMWARE_PAGES.length]);
    else if (upright && rows().length) {
      row = (row + upright + rows().length) % rows().length;
      draw();
    } else if (change && page.items) use(change);
    else if (key === "F9") {
      draft = firmwareDefaults();
      draw();
    } else if (key === "F10") ask("save");
    else if (key === "Escape") ask("discard");
  };
}
