// What the parts of form-parts.js do by themselves, wherever they stand within `root`. They change only their own
// markup and send `input` and `change` as fields do; what follows from that is up to the app.
import { addMonths, dayKey } from "../apps/calendar.js";
import { dayAfterKey, dayText, fitNumber, inOrder, isFine, matching, monthPicker, readDay, readTime, stepTime } from "./form-parts.js";

const EDGE = 8;
const GAP = 4;

// Below the field, or above it where there is more room; never beyond the window.
export function placeBelow(field, menu, view) {
  const under = view.height - field.bottom - GAP - EDGE;
  const above = field.top - GAP - EDGE;
  const up = menu.height > under && above > under;
  return { left: Math.max(EDGE, Math.min(view.width - menu.width - EDGE, field.left)), top: up ? Math.max(EDGE, field.top - GAP - menu.height) : field.bottom + GAP, room: Math.max(80, up ? above : under) };
}

function openBelow(field, menu, { wide = false } = {}) {
  const box = field.getBoundingClientRect();
  if (wide) menu.style.minWidth = `${box.width}px`;
  if (!menu.matches(":popover-open")) menu.showPopover();
  menu.style.maxHeight = "";
  const { left, top, room } = placeBelow(box, { width: menu.offsetWidth, height: menu.offsetHeight }, { width: window.innerWidth, height: window.innerHeight });
  Object.assign(menu.style, { left: `${left}px`, top: `${top}px`, maxHeight: `${room}px` });
}

const tell = (element, ...names) => { for (const name of names) element.dispatchEvent(new Event(name, { bubbles: true })); };

// ---------- Figures and times ----------
const limits = (input) => {
  const read = (name) => (input.hasAttribute(name) ? Number(input.getAttribute(name)) : undefined);
  return { min: read("aria-valuemin"), max: read("aria-valuemax"), step: Number(input.dataset.by) };
};
const isTime = (input) => Boolean(input.closest(".is-time"));

function setFigure(input, value) {
  const before = input.getAttribute(isTime(input) ? "aria-valuetext" : "aria-valuenow");
  input.value = value;
  input.setAttribute("aria-valuenow", String(value).replace(":", ""));
  if (isTime(input)) input.setAttribute("aria-valuetext", value);
  if (String(value) !== before) tell(input, "input", "change");
}

function settleFigure(input) {
  if (isTime(input)) setFigure(input, readTime(input.value) ?? input.getAttribute("aria-valuetext"));
  else setFigure(input, fitNumber(input.value, limits(input), Number(input.getAttribute("aria-valuenow"))));
}

function stepFigure(input, count) {
  if (isTime(input)) {
    const at = input.selectionStart;
    const now = readTime(input.value) ?? input.getAttribute("aria-valuetext");
    setFigure(input, stepTime(now, count, document.activeElement === input && at > 2 ? Number(input.dataset.by) : 60));
    input.setSelectionRange(at, at);
    return;
  }
  const bounds = limits(input);
  const now = fitNumber(input.value, bounds, Number(input.getAttribute("aria-valuenow")));
  setFigure(input, fitNumber(now + count * bounds.step, bounds, now));
}

// ---------- Days ----------
function showMonth(field, shown, focus = false) {
  const menu = field.querySelector(".date-menu");
  menu.innerHTML = monthPicker({ value: field.dataset.value, shown, today: field.dataset.today, weekStart: Number(field.dataset.weekStart) });
  if (focus) menu.querySelector('.date-day[tabindex="0"]').focus({ preventScroll: true });
}

function chooseDay(field, key) {
  const [button, menu] = [field.querySelector(".select-button"), field.querySelector(".date-menu")];
  field.dataset.value = key;
  button.firstElementChild.textContent = dayText(key);
  button.setAttribute("aria-label", `${button.dataset.label}: ${dayText(key)}`);
  menu.hidePopover();
  button.focus({ preventScroll: true });
  tell(field, "change");
}

// ---------- Options for what is typed ----------
const comboOf = (inside) => {
  const field = inside.closest(".combo-field");
  return { field, input: field.querySelector("input"), menu: field.querySelector(".combo-menu") };
};

function closeCombo({ input, menu }) {
  if (menu.matches(":popover-open")) menu.hidePopover();
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  for (const item of menu.children) item.setAttribute("aria-selected", "false");
}

// With `all` every option is shown, whatever has been typed.
function openCombo(combo, all = false) {
  const { input, menu } = combo;
  const items = [...menu.children];
  const fit = new Set(matching(items.map((item) => item.textContent), all ? "" : input.value));
  for (const item of items) item.hidden = !fit.has(item.textContent);
  if (!fit.size) return closeCombo(combo);
  openBelow(input, menu, { wide: true });
  input.setAttribute("aria-expanded", "true");
}

function markOption({ input, menu }, step) {
  const items = [...menu.children].filter((item) => !item.hidden);
  const at = items.findIndex((item) => item.getAttribute("aria-selected") === "true");
  const next = items[at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length];
  for (const item of items) item.setAttribute("aria-selected", String(item === next));
  input.setAttribute("aria-activedescendant", next.id);
  next.scrollIntoView({ block: "nearest" });
}

function takeOption(combo, item) {
  combo.input.value = item.textContent;
  closeCombo(combo);
  combo.input.focus({ preventScroll: true });
  tell(combo.input, "input", "change");
}

// ---------- Tables ----------
function sortTable(button) {
  const head = button.closest("th");
  const down = head.getAttribute("aria-sort") === "ascending";
  const place = [...head.parentElement.children].indexOf(head);
  const body = head.closest("table").tBodies[0];
  const rows = [...body.rows];
  const values = rows.map(({ cells }) => (cells[place].hasAttribute("data-figure") ? Number(cells[place].dataset.value) : cells[place].dataset.value));
  for (const other of head.parentElement.children) other.setAttribute("aria-sort", other === head ? (down ? "descending" : "ascending") : "none");
  body.append(...inOrder(values, down).map((index) => rows[index]));
}

function pickRow(row) {
  for (const other of row.parentElement.rows) {
    other.classList.toggle("is-active", other === row);
    other.setAttribute("aria-selected", String(other === row));
  }
  tell(row, "change");
}

// ---------- Trees ----------
const treeItems = (tree) => [...tree.querySelectorAll('[role="treeitem"]')].filter((item) => !item.parentElement.closest('[aria-expanded="false"]'));

function focusBranch(item) {
  for (const other of item.closest('[role="tree"]').querySelectorAll('[role="treeitem"]')) other.tabIndex = other === item ? 0 : -1;
  item.focus({ preventScroll: true });
  item.firstElementChild.scrollIntoView({ block: "nearest" });
}

function chooseBranch(item) {
  for (const other of item.closest('[role="tree"]').querySelectorAll('[role="treeitem"]')) {
    other.setAttribute("aria-selected", String(other === item));
    other.firstElementChild.classList.toggle("is-active", other === item);
  }
  focusBranch(item);
  tell(item, "change");
}

const turnBranch = (item, open = item.getAttribute("aria-expanded") !== "true") => {
  item.setAttribute("aria-expanded", String(open));
  // What is folded away cannot keep the place that Tab leads to.
  if (!open && item.querySelector('[role="treeitem"][tabindex="0"]')) focusBranch(item);
};

function treeKey(item, key) {
  const items = treeItems(item.closest('[role="tree"]'));
  const at = items.indexOf(item);
  const open = item.getAttribute("aria-expanded");
  const go = (to) => to && focusBranch(to);
  const moves = {
    ArrowDown: () => go(items[at + 1]),
    ArrowUp: () => go(items[at - 1]),
    Home: () => go(items[0]),
    End: () => go(items.at(-1)),
    ArrowRight: () => (open === "false" ? turnBranch(item, true) : open && go(items[at + 1])),
    ArrowLeft: () => (open === "true" ? turnBranch(item, false) : go(item.parentElement.closest('[role="treeitem"]'))),
    Enter: () => chooseBranch(item),
    " ": () => chooseBranch(item),
  };
  moves[key]?.();
  return Boolean(moves[key]);
}

// ---------- Entries that are not right ----------
// Told once the field is left, and taken back as soon as it is right.
export function checkField(field, telling = true) {
  const input = field.querySelector("input, textarea");
  const fine = isFine(field.dataset.check, input.value);
  if (fine || telling) {
    field.classList.toggle("is-wrong", !fine);
    if (fine) input.removeAttribute("aria-invalid");
    else input.setAttribute("aria-invalid", "true");
  }
  return fine;
}

export function installParts(root) {
  const on = (name, handler, capture = false) => root.addEventListener(name, handler, capture);

  on("click", ({ target }) => {
    const step = target.closest(".field-steps [data-step]");
    if (step) stepFigure(step.closest(".number-field").querySelector("input"), Number(step.dataset.step));

    const opener = target.closest(".date-field > .select-button");
    if (opener) {
      const field = opener.parentElement;
      const menu = field.querySelector(".date-menu");
      if (menu.matches(":popover-open")) menu.hidePopover();
      else {
        showMonth(field, field.dataset.value);
        openBelow(opener, menu);
        showMonth(field, field.dataset.value, true);
      }
    }
    const month = target.closest(".date-menu [data-month]");
    if (month) {
      const menu = month.closest(".date-menu");
      const by = Number(month.dataset.month);
      showMonth(month.closest(".date-field"), dayKey(addMonths(readDay(menu.querySelector('.date-day[tabindex="0"]').dataset.day), by)));
      menu.querySelector(`[data-month="${by}"]`).focus({ preventScroll: true });
    }
    const day = target.closest(".date-day");
    if (day) chooseDay(day.closest(".date-field"), day.dataset.day);

    const show = target.closest(".combo-field > .field-open");
    if (show) {
      const combo = comboOf(show);
      if (combo.menu.matches(":popover-open")) closeCombo(combo);
      else openCombo(combo, true);
      combo.input.focus({ preventScroll: true });
    }
    const option = target.closest(".combo-menu .menu-item");
    if (option) takeOption(comboOf(option), option);

    const sorting = target.closest(".data-table [data-sort]");
    if (sorting) sortTable(sorting);
    const row = target.closest(".data-table [data-picks] tbody tr");
    if (row) pickRow(row);

    const branch = target.closest(".tree-row")?.parentElement;
    if (branch) {
      if (target.closest(".tree-turn") && branch.hasAttribute("aria-expanded")) turnBranch(branch);
      else chooseBranch(branch);
    }
    target.closest("[data-notice-close]")?.closest(".page-note").remove();
  });

  on("dblclick", ({ target }) => {
    const branch = target.closest(".tree-row")?.parentElement;
    if (branch?.hasAttribute("aria-expanded") && !target.closest(".tree-turn")) turnBranch(branch);
  });

  // The options stay open while they are pressed: the field keeps the focus.
  on("pointerdown", (event) => { if (event.target.closest(".combo-menu, .field-steps")) event.preventDefault(); });
  on("mousedown", (event) => { if (event.target.closest(".combo-menu, .field-steps")) event.preventDefault(); });

  on("input", ({ target, isTrusted }) => {
    if (target.matches(".text-area > textarea")) {
      const count = target.parentElement.querySelector("output");
      if (count) count.textContent = `${[...target.value].length} / ${target.maxLength}`;
    }
    // Taking an option writes into the field as well, which is no reason to offer it again.
    if (isTrusted && target.matches(".combo-field > input")) openCombo(comboOf(target));
    const field = target.closest(".form-field[data-check]");
    if (field) checkField(field, false);
  });

  on("change", ({ target }) => { if (target.matches('.check > [aria-checked="mixed"]')) target.removeAttribute("aria-checked"); });

  on("focusout", ({ target, relatedTarget }) => {
    if (target.matches(".number-field > input")) settleFigure(target);
    if (target.matches(".combo-field > input") && !relatedTarget?.closest(".combo-field")) closeCombo(comboOf(target));
    const field = target.closest(".form-field[data-check]");
    if (field) checkField(field);
  });

  on("toggle", ({ target, newState }) => {
    if (target.matches?.(".date-menu")) target.parentElement.querySelector(".select-button").setAttribute("aria-expanded", String(newState === "open"));
  }, true);

  // A menu that is fixed over the page would stay behind when the page moves.
  on("scroll", ({ target }) => {
    for (const menu of target.querySelectorAll?.(".combo-menu:popover-open, .date-menu:popover-open") ?? []) {
      if (menu.matches(".combo-menu")) closeCombo(comboOf(menu));
      else menu.hidePopover();
    }
  }, true);

  on("keydown", (event) => {
    const { target, key } = event;
    if (event.isComposing) return;
    const done = () => { event.preventDefault(); event.stopPropagation(); };
    if (target.matches(".number-field > input")) {
      if (key === "ArrowUp" || key === "ArrowDown") { stepFigure(target, key === "ArrowUp" ? 1 : -1); done(); }
      else if (key === "Enter") settleFigure(target);
    } else if (target.matches(".combo-field > input")) {
      const combo = comboOf(target);
      const isOpen = combo.menu.matches(":popover-open");
      if (key === "ArrowDown" || key === "ArrowUp") {
        if (!isOpen) openCombo(combo, true);
        markOption(combo, key === "ArrowDown" ? 1 : -1);
        done();
      } else if (isOpen && key === "Escape") { closeCombo(combo); done(); }
      else if (isOpen && key === "Enter") {
        const marked = combo.menu.querySelector('[aria-selected="true"]');
        if (marked) takeOption(combo, marked);
        else closeCombo(combo);
        done();
      }
    } else if (target.matches(".date-day")) {
      const field = target.closest(".date-field");
      const next = dayAfterKey(target.dataset.day, key, Number(field.dataset.weekStart));
      if (next) { showMonth(field, next, true); done(); }
    } else if (target.matches(".date-field > .select-button") && key === "ArrowDown") {
      target.click();
      done();
    } else if (target.matches('.tree-view [role="treeitem"]')) {
      if (treeKey(target, key)) done();
    } else if (target.matches(".data-table [data-picks] tbody tr")) {
      const to = { ArrowDown: target.nextElementSibling, ArrowUp: target.previousElementSibling }[key];
      if (to) { to.focus(); pickRow(to); done(); }
      else if (key === " ") { pickRow(target); done(); }
    }
  });
}
