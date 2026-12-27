// Shared parts for asking and showing: fields, marks, tables, trees and what a page says about itself. As in
// components.js, texts come in translated and are escaped here, and `attrs` carries the hooks. What the parts do by
// themselves is in part-moves.js.
import { addDays, addMonths, dayKey, monthDays } from "../apps/calendar.js";
import { attributes, stepButton, toolButton } from "./components.js";
import { getLanguage, t } from "../i18n.js";
import { svgIcon } from "../design/icons.js";
import { classes, escapeText } from "./text.js";

const small = (note) => (note ? `<small>${escapeText(note)}</small>` : "");

// ---------- Marks ----------

const mark = (kind, { label, note, disabled, attrs }) => `<label class="${classes("check", kind === "radio" && "is-radio", disabled && "is-unavailable")}"><input type="${kind}"${attributes({ ...attrs, disabled: Boolean(disabled) })}><i aria-hidden="true">${kind === "radio" ? "" : svgIcon("check")}</i><span>${escapeText(label)}${small(note)}</span></label>`;

// Several things that can each be chosen or not, and count once the page is confirmed; what works at once is a
// switch. `mixed` stands for a group of which only some are chosen.
export const checkBox = ({ checked, mixed, attrs, ...rest }) => mark("checkbox", { ...rest, attrs: { ...attrs, checked: Boolean(checked), "aria-checked": mixed ? "mixed" : null } });

// One of several, all of them in view, each with room for a note. `name` binds them together on the page.
export const radioGroup = ({ label, name, options }) => `<span class="radio-group" role="radiogroup" aria-label="${escapeText(label)}">${options.map(({ text, note, value, active, disabled, attrs }) => mark("radio", { label: text, note, disabled, attrs: { ...attrs, name, value, checked: Boolean(active) } })).join("")}</span>`;

// ---------- Fields ----------

// Several lines. With `max` it says how many letters there are.
export const textArea = ({ label, value = "", rows = 4, max, attrs }) => `<span class="text-area"><textarea class="text-field"${attributes({ rows, maxlength: max, "aria-label": label, ...attrs })}>${escapeText(value)}</textarea>${max ? `<output>${[...value].length} / ${max}</output>` : ""}</span>`;

// What can be wrong with an entry
const CHECKS = {
  required: (value) => value.trim() !== "",
  mail: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  name: (value) => value.trim() !== "" && !value.includes("/"),
};
export const isFine = (check, value) => CHECKS[check]?.(value) ?? true;

// A field with its name above it and a line below: `hint`, or `error` while the entry does not pass `check`. `field`
// gives the markup of the field with the attributes it is handed. `wrong` shows the error from the start.
export function formField({ id, label, hint = "", error = "", check, wrong = false, field }) {
  return `<div class="${classes("form-field", wrong && "is-wrong")}"${attributes({ "data-check": check })}><label for="${id}">${escapeText(label)}</label>${field({ id, "aria-describedby": `${id}-note`, "aria-invalid": wrong ? "true" : null })}<p id="${id}-note" aria-live="polite"><span class="form-hint">${escapeText(hint)}</span><span class="form-error">${svgIcon("info")}${escapeText(error)}</span></p></div>`;
}

const steps = (more, less) => `<span class="field-steps"><button type="button" tabindex="-1" data-step="1" aria-label="${escapeText(more)}">${svgIcon("chevronUp")}</button><button type="button" tabindex="-1" data-step="-1" aria-label="${escapeText(less)}">${svgIcon("chevronDown")}</button></span>`;

// The nearest figure that is allowed; `was` where it is none
export function fitNumber(value, { min = -Infinity, max = Infinity, step = 1 }, was = min) {
  const wanted = typeof value === "number" ? value : Number.parseFloat(String(value).replace(",", "."));
  if (!Number.isFinite(wanted)) return was;
  const from = Number.isFinite(min) ? min : 0;
  const places = (String(step).split(".")[1] || "").length;
  const last = Number.isFinite(max) ? from + Math.floor((max - from) / step + 1e-9) * step : max;
  return Number(Math.min(last, Math.max(min, from + Math.round((wanted - from) / step) * step)).toFixed(places));
}

// An exact figure that is typed, or changed step by step
export const numberField = ({ label, value, min, max, step = 1, unit, attrs }) => `<span class="number-field"><input class="text-field" type="text" inputmode="decimal" role="spinbutton"${attributes({ autocomplete: "off", value, "aria-label": label, "aria-valuenow": value, "aria-valuemin": min, "aria-valuemax": max, "data-by": step, ...attrs })}>${steps(t("More"), t("Less"))}${unit ? `<span class="field-unit">${escapeText(unit)}</span>` : ""}</span>`;

// "930", "9:3" and "21.05" as "09:30", "09:03" and "21:05"; null where it is no time of day
export function readTime(text) {
  const found = String(text).trim().match(/^(\d{1,2}?)(?:[:.\s](\d{1,2})|(\d{2}))?$/);
  const [hours, minutes] = found ? [Number(found[1]), Number(found[2] || found[3] || 0)] : [24];
  return hours < 24 && minutes < 60 ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}` : null;
}

// One hour or, with `by`, some minutes on, round the clock
export function stepTime(time, count, by = 60) {
  const [hours, minutes] = time.split(":").map(Number);
  const all = (((hours * 60 + minutes + count * by) % 1440) + 1440) % 1440;
  return readTime(`${Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`);
}

// A time of day. The arrows change the hour, or the minutes while the cursor stands there.
export const timeField = ({ label, value, by = 5, attrs }) => `<span class="number-field is-time"><input class="text-field" type="text" inputmode="numeric" role="spinbutton"${attributes({ autocomplete: "off", maxlength: 5, value, "aria-label": label, "aria-valuenow": value.replace(":", ""), "aria-valuetext": value, "data-by": by, ...attrs })}>${steps(t("Later in the day"), t("Earlier in the day"))}</span>`;

export const readDay = (key) => { const [year, month, day] = key.split("-").map(Number); return { year, month: month - 1, day }; };
const dateOf = ({ year, month, day }) => new Date(year, month, day);
const written = (day, options) => new Intl.DateTimeFormat(getLanguage(), options).format(dateOf(day));
export const dayText = (key) => written(readDay(key), { year: "numeric", month: "long", day: "numeric", weekday: "short" });

// A month to pick a day from. `shown` is the day that has the focus, and its month is to be seen.
export function monthPicker({ value, shown = value, today, weekStart = 0 }) {
  const at = readDay(shown);
  const days = monthDays(at.year, at.month, weekStart);
  const cell = (day) => {
    const key = dayKey(day);
    return `<button class="${classes("date-day", day.month !== at.month && "is-other", key === today && "is-today", key === value && "is-active")}" type="button" role="gridcell"${attributes({ "data-day": key, tabindex: key === shown ? 0 : -1, "aria-selected": String(key === value), "aria-label": dayText(key) })}>${day.day}</button>`;
  };
  return `<div class="date-head"><strong aria-live="polite">${escapeText(written(at, { year: "numeric", month: "long" }))}</strong>${stepButton({ step: -1, label: t("Previous month"), shape: "small", attrs: { "data-month": -1 } })}${stepButton({ step: 1, label: t("Next month"), shape: "small", attrs: { "data-month": 1 } })}</div>
    <div class="date-grid" role="grid">${days.slice(0, 7).map((day) => `<span aria-hidden="true">${escapeText(written(day, { weekday: "narrow" }))}</span>`).join("")}${days.map(cell).join("")}</div>`;
}

// Where a key leads from a day
export function dayAfterKey(key, pressed, weekStart = 0) {
  const day = readDay(key);
  const inWeek = (dateOf(day).getDay() - weekStart + 7) % 7;
  const to = { ArrowLeft: () => addDays(day, -1), ArrowRight: () => addDays(day, 1), ArrowUp: () => addDays(day, -7), ArrowDown: () => addDays(day, 7), Home: () => addDays(day, -inWeek), End: () => addDays(day, 6 - inWeek), PageUp: () => addMonths(day, -1), PageDown: () => addMonths(day, 1) }[pressed];
  return to ? dayKey(to()) : null;
}

// A day, chosen from a month that opens below. `value` and `today` are written 2026-12-27.
export const dateField = ({ label, value, today = value, weekStart = 0, attrs }) => `<span class="date-field"${attributes({ ...attrs, "data-value": value, "data-today": today, "data-week-start": weekStart })}><button class="select-button" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="${escapeText(`${label}: ${dayText(value)}`)}" data-label="${escapeText(label)}"><span>${escapeText(dayText(value))}</span>${svgIcon("calendar")}</button><div class="context-menu date-menu" popover role="dialog" aria-label="${escapeText(label)}"></div></span>`;

// Which of the options hold all the words that have been typed
export function matching(options, typed) {
  const words = typed.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return options.filter((option) => words.every((word) => option.toLocaleLowerCase().includes(word)));
}

// Free text with options that suit it. Where only an option will do, take selectButton.
export const comboField = ({ id, label, options, value = "", attrs }) => `<span class="combo-field"><input class="text-field" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-options"${attributes({ id, autocomplete: "off", spellcheck: "false", value, "aria-label": label, ...attrs })}><button class="field-open" type="button" tabindex="-1" aria-label="${escapeText(t("Show the options"))}">${svgIcon("chevronDown")}</button><div class="context-menu combo-menu" id="${id}-options" popover="manual" role="listbox" aria-label="${escapeText(label)}">${options.map((option, index) => `<button class="menu-item" type="button" tabindex="-1" role="option" aria-selected="false" id="${id}-option-${index}"><span class="menu-label">${escapeText(option)}</span></button>`).join("")}</div></span>`;

// ---------- Tables, trees and ways ----------

// Figures by their size, words as the language has them; what is equal keeps its order.
export function inOrder(values, down = false) {
  const words = new Intl.Collator(getLanguage(), { numeric: true });
  const compare = (a, b) => (typeof a === "number" && typeof b === "number" ? a - b : words.compare(String(a), String(b)));
  return values.map((value, index) => index).sort((a, b) => (down ? -1 : 1) * compare(values[a], values[b]) || a - b);
}

// `columns`: { id, label, number }, `rows`: { cells: { id: text or { text, value, icon } }, active, attrs }. A cell goes by its
// `value` when the table is put in order; `icon` is markup. `sort`: { by, down }. With `picks` a row can be chosen.
export function dataTable({ label, columns, rows, sort, picks = false }) {
  const cellOf = (row, id) => (typeof row.cells[id] === "object" ? row.cells[id] : { text: row.cells[id] });
  const valueOf = (row, id) => cellOf(row, id).value ?? cellOf(row, id).text;
  const order = sort ? inOrder(rows.map((row) => valueOf(row, sort.by)), sort.down) : rows.keys();
  const head = columns.map(({ id, label: name, number }) => `<th scope="col"${attributes({ class: number ? "is-number" : null, "aria-sort": sort?.by === id ? (sort.down ? "descending" : "ascending") : "none" })}><button type="button" data-sort="${escapeText(id)}">${escapeText(name)}${svgIcon("chevronUp")}</button></th>`);
  const body = [...order].map((index) => {
    const row = rows[index];
    return `<tr${attributes({ ...row.attrs, class: row.active ? "is-active" : null, tabindex: picks ? 0 : null, "aria-selected": picks ? String(Boolean(row.active)) : null })}>${columns.map(({ id, number }) => {
      const { text, icon = "" } = cellOf(row, id);
      const value = valueOf(row, id);
      return `<td${attributes({ class: number ? "is-number" : null, "data-value": value, "data-figure": typeof value === "number" })}>${icon}${escapeText(text)}</td>`;
    }).join("")}</tr>`;
  });
  return `<div class="data-table"><table${attributes({ "aria-label": label, role: picks ? "grid" : null, "data-picks": picks })}><thead><tr>${head.join("")}</tr></thead><tbody>${body.join("")}</tbody></table></div>`;
}

// Things within things. `items`: { label, icon, open, active, items, attrs }
export function treeView({ label, items }) {
  let reachable = false; // the first one, unless another is chosen
  const chosen = (list) => list.some((item) => item.active || chosen(item.items || []));
  const first = !chosen(items);
  const branch = ({ label: name, icon, open, active, items: inside, attrs }) => {
    const focus = active || (first && !reachable);
    if (focus) reachable = true;
    return `<li role="treeitem"${attributes({ ...attrs, tabindex: focus ? 0 : -1, "aria-expanded": inside ? String(Boolean(open)) : null, "aria-selected": String(Boolean(active)) })}><span class="${classes("tree-row", active && "is-active")}"><i class="tree-turn" aria-hidden="true">${inside ? svgIcon("chevronRight") : ""}</i>${icon ? svgIcon(icon) : ""}<span>${escapeText(name)}</span></span>${inside ? `<ul role="group">${inside.map(branch).join("")}</ul>` : ""}</li>`;
  };
  return `<ul class="tree-view" role="tree" aria-label="${escapeText(label)}">${items.map(branch).join("")}</ul>`;
}

// More about something, for those who want it. `body` is markup.
export const disclosure = ({ title, body, open = false }) => `<details class="disclosure"${open ? " open" : ""}><summary>${svgIcon("chevronRight")}<span>${escapeText(title)}</span></summary><div>${body}</div></details>`;

// ---------- What a page says about itself ----------

// Nothing is here, why, and what can be done about it. `action` is markup.
export const emptyState = ({ icon, title, text, action = "" }) => `<div class="empty-state">${svgIcon(icon)}<strong>${escapeText(title)}</strong>${text ? `<p>${escapeText(text)}</p>` : ""}${action}</div>`;

// A line in the page that stays until its reason is gone. `tone`: "" for news, "warn", "danger"
export const pageNotice = ({ icon = "info", tone = "", title, text, action = "", close = false }) => `<div class="${classes("page-note", tone && `is-${tone}`)}" role="${tone === "danger" ? "alert" : "status"}">${svgIcon(icon)}<span><strong>${escapeText(title)}</strong>${small(text)}</span>${action}${close ? toolButton({ icon: "x", label: t("Close"), shape: "small", attrs: { "data-notice-close": true } }) : ""}</div>`;
