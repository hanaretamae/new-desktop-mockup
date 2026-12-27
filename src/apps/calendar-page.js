// The Calendar app: a month, and beside it what is planned for the chosen day and after it.
import { dayKey, monthDays } from "./calendar.js";
import { pushButton, stepButton } from "../ui/components.js";
import { readDay } from "../ui/form-parts.js";
import { escapeText } from "../ui/text.js";
import { getLanguage, t } from "../i18n.js";

const NEXT = 4;
// The first few plans after a day, as [key, event]
export const comingUp = (events, key, count = NEXT) => Object.entries(events).filter(([day]) => day > key).sort(([a], [b]) => (a < b ? -1 : 1)).slice(0, count);

// `month`: { year, month }, null for this one; `day`: a key, null for today
export function calendarMarkup({ today, month: shown, day, events }) {
  const japanese = getLanguage() === "ja";
  const locale = japanese ? "ja-JP" : "en-US";
  const written = ({ year, month, day: date }, how) => new Date(year, month, date).toLocaleDateString(locale, how);
  const { year, month } = shown || today;
  const chosen = day ?? dayKey(today);
  const names = Array.from({ length: 7 }, (_, index) => new Date(2026, 1, 2 + index).toLocaleDateString(locale, { weekday: japanese ? "narrow" : "short" })); // a Monday
  const cells = monthDays(year, month, 1).map((date) => {
    const key = dayKey(date);
    const event = events[key];
    const label = written(date, { weekday: "long", month: "long", day: "numeric" });
    return `<button class="cal-cell ${key === dayKey(today) ? "is-today" : ""} ${key === chosen ? "is-chosen" : ""} ${date.month === month ? "" : "is-muted"}" type="button" data-agenda-day="${key}" aria-pressed="${key === chosen}" aria-label="${escapeText(event ? `${label}, ${t(event.title)}` : label)}" ${key === dayKey(today) ? 'aria-current="date"' : ""}><b>${date.day}</b>${event ? `<span class="cal-event ${event.tone}">${escapeText(t(event.title))}</span>` : ""}</button>`;
  });
  const plan = ({ title, tone, time, until, place }) => `<div class="agenda-plan ${tone}"><strong>${escapeText(t(title))}</strong><span>${time}–${until}</span><small>${escapeText(t(place))}</small></div>`;
  const next = comingUp(events, chosen);
  return `<div class="content content-calendar">
    <div class="calendar-month">
      <div class="calendar-head"><div><span class="eyebrow">${escapeText(japanese ? `${year}年` : String(year))}</span><h2 aria-live="polite">${escapeText(written({ year, month, day: 1 }, { month: "long" }))}</h2></div><div class="calendar-nav">${pushButton({ label: t("Today"), small: true, attrs: { "data-calendar-app": "today" } })}${stepButton({ step: -1, label: t("Previous month"), attrs: { "data-calendar-app": -1 } })}${stepButton({ step: 1, label: t("Next month"), attrs: { "data-calendar-app": 1 } })}</div></div>
      <div class="calendar-weekdays">${names.map((name) => `<span>${name}</span>`).join("")}</div>
      <div class="calendar-grid app-sheet">${cells.join("")}</div>
    </div>
    <section class="calendar-agenda" aria-label="${escapeText(t("Plans"))}">
      <h3>${escapeText(written(readDay(chosen), { month: "long", day: "numeric", weekday: "short" }))}</h3>
      ${events[chosen] ? plan(events[chosen]) : `<p class="setting-note">${escapeText(t("Nothing is planned."))}</p>`}
      ${next.length ? `<h4>${escapeText(t("Coming up"))}</h4><div class="app-sheet">${next.map(([key, event]) => `<button class="agenda-row ${event.tone}" type="button" data-agenda-day="${key}"><time>${escapeText(written(readDay(key), { month: "short", day: "numeric" }))}</time><span><strong>${escapeText(t(event.title))}</strong><small>${event.time}–${event.until}</small></span></button>`).join("")}</div>` : ""}
    </section>
  </div>`;
}
