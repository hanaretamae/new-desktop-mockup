// Clock: the time in other places, alarms, a stopwatch and a timer. What is computed and drawn
// is here, and so is what the app remembers; main.js gives it `desk` (the notifications, the
// sound, its windows) and hands on what happens in them (own-apps in main.js).
import { choice, pageHead, pushButton, selectButton, settingRow, sidebarRow, switchButton, textField, toolButton } from "../ui/components.js";
import { emptyState, fitNumber, numberField, readTime, timeField } from "../ui/form-parts.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";
import { getLanguage, t } from "../i18n.js";

export const CLOCK_SECTIONS = [
  { id: "world", label: "World clock", icon: "globe", title: "The time elsewhere" },
  { id: "alarms", label: "Alarms", icon: "bell", title: "When to ring" },
  { id: "stopwatch", label: "Stopwatch", icon: "clock", title: "How long it takes" },
  { id: "timer", label: "Timer", icon: "timer", title: "How long is left" },
];
export const CITIES = [
  { id: "tokyo", name: "Tokyo", zone: "Asia/Tokyo" }, { id: "vientiane", name: "Vientiane", zone: "Asia/Vientiane" },
  { id: "kolkata", name: "Kolkata", zone: "Asia/Kolkata" }, { id: "cairo", name: "Cairo", zone: "Africa/Cairo" },
  { id: "paris", name: "Paris", zone: "Europe/Paris" }, { id: "london", name: "London", zone: "Europe/London" },
  { id: "reykjavik", name: "Reykjavik", zone: "Atlantic/Reykjavik" }, { id: "saopaulo", name: "São Paulo", zone: "America/Sao_Paulo" },
  { id: "newyork", name: "New York", zone: "America/New_York" }, { id: "sanfrancisco", name: "San Francisco", zone: "America/Los_Angeles" },
  { id: "honolulu", name: "Honolulu", zone: "Pacific/Honolulu" }, { id: "sydney", name: "Sydney", zone: "Australia/Sydney" },
];
const PRESETS = [1, 3, 5, 10, 15, 25, 45];
const LONGEST = 180; // minutes
const WEEK = [1, 2, 3, 4, 5, 6, 0]; // Sunday is 0, as in Date
export const clockDefaults = () => ({
  cities: ["tokyo", "london", "newyork", "sydney"],
  alarms: [
    { id: 1, time: "07:00", label: "Get up", days: [1, 2, 3, 4, 5], on: true },
    { id: 2, time: "09:30", label: "Water the plants", days: [6, 0], on: false },
  ],
  minutes: 5,
});

// What was stored, without whatever does not fit
export function restoreClock(stored) {
  const begin = clockDefaults();
  if (!stored || typeof stored !== "object") return begin;
  const known = (list) => [...new Set(list)].filter((id) => CITIES.some((city) => city.id === id));
  const alarms = Array.isArray(stored.alarms) ? stored.alarms.filter((alarm) => alarm && readTime(alarm.time)).map((alarm, index) => ({
    id: index + 1, time: readTime(alarm.time), label: String(alarm.label ?? "").slice(0, 60), on: Boolean(alarm.on),
    days: Array.isArray(alarm.days) ? WEEK.filter((day) => alarm.days.includes(day)) : [],
  })) : begin.alarms;
  return { cities: Array.isArray(stored.cities) ? known(stored.cities) : begin.cities, alarms, minutes: fitNumber(stored.minutes ?? begin.minutes, { min: 1, max: LONGEST }, begin.minutes) };
}

const two = (number) => String(number).padStart(2, "0");
// 65 → "1:05", 3700 → "1:01:40"
export function timeLeft(seconds) {
  const all = Math.max(0, Math.ceil(seconds));
  const [hours, minutes] = [Math.floor(all / 3600), Math.floor(all / 60) % 60];
  return hours ? `${hours}:${two(minutes)}:${two(all % 60)}` : `${minutes}:${two(all % 60)}`;
}
// Milliseconds as "01:05.32"
export function lapTime(milliseconds) {
  const all = Math.max(0, Math.floor(milliseconds / 10));
  const minutes = Math.floor(all / 6000);
  return `${minutes >= 60 ? `${Math.floor(minutes / 60)}:` : ""}${two(minutes % 60)}:${two(Math.floor(all / 100) % 60)}.${two(all % 100)}`;
}

// How many minutes a zone is before that of this computer
export function minutesAhead(zone, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  const there = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
  return Math.round((there - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes())) / 60000);
}

// Minutes until an alarm rings next; without days it is the next time the clock shows it.
export function minutesUntil({ time, days }, now = new Date()) {
  const [hours, minutes] = time.split(":").map(Number);
  const ahead = hours * 60 + minutes - now.getHours() * 60 - now.getMinutes();
  for (let day = 0; day <= 7; day += 1) {
    if (day * 1440 + ahead > 0 && (!days.length || days.includes((now.getDay() + day) % 7))) return day * 1440 + ahead;
  }
  return null;
}
export const ringsAt = ({ on, time, days }, now) => on && time === `${two(now.getHours())}:${two(now.getMinutes())}` && (!days.length || days.includes(now.getDay()));

// Which laps were the shortest and the longest; none of them before there are three
export function lapMarks(laps) {
  if (laps.length < 3) return {};
  return { best: laps.indexOf(Math.min(...laps)), worst: laps.indexOf(Math.max(...laps)) };
}

const locale = () => (getLanguage() === "ja" ? "ja-JP" : "en-US");
const clockText = (date, zone) => date.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit", timeZone: zone });
const dayName = (day, style = "short") => new Date(2026, 1, 1 + day).toLocaleDateString(locale(), { weekday: style }); // 1 February 2026 was a Sunday
const daysText = (days) => (!days.length ? t("Once") : days.length === 7 ? t("Every day") : days.length === 5 && !days.includes(0) && !days.includes(6) ? t("On weekdays") : WEEK.filter((day) => days.includes(day)).map((day) => dayName(day)).join(t(", ")));
export function spanText(minutes) {
  const [days, hours, rest] = [Math.floor(minutes / 1440), Math.floor(minutes / 60) % 24, minutes % 60];
  return [days && t("{count} d", { count: days }), hours && t("{count} h", { count: hours }), (rest || !minutes) && t("{count} min", { count: rest })].filter(Boolean).slice(0, 2).join(" ");
}

// ---------- The dial ----------
// The hands turn on and on, so that none runs back at the full hour: they count from the midnight before `BEGIN`.
const BEGIN = new Date().setHours(0, 0, 0, 0);
export function handsAt(now, ahead = 0) {
  const seconds = (now - BEGIN) / 1000;
  const there = seconds + ahead * 60;
  return { hour: there / 120, minute: there / 10, second: seconds * 6 };
}
const turn = (hands) => Object.entries(hands).map(([hand, angle]) => `--${hand}:${angle.toFixed(2)}deg`).join(";");
export function dial(now, ahead = 0, large = false) {
  const hour = (now.getHours() + (now.getMinutes() + ahead) / 60 + 48) % 24;
  const marks = Array.from({ length: large ? 60 : 12 }, (_, index) => {
    const strong = !large || index % 5 === 0;
    return `<path class="${strong ? "is-hour" : ""}" d="M50 ${strong ? 7 : 6}V${strong ? 13 : 9}" transform="rotate(${index * (large ? 6 : 30)} 50 50)"/>`;
  }).join("");
  return `<svg class="dial ${large ? "is-large" : ""} ${hour < 6 || hour >= 18 ? "is-night" : ""}" viewBox="0 0 100 100" aria-hidden="true" data-dial="${ahead}" style="${turn(handsAt(now, ahead))}"><circle class="dial-face" cx="50" cy="50" r="48"/><g class="dial-marks">${marks}</g><path class="dial-hand is-hour" d="M50 54V28"/><path class="dial-hand is-minute" d="M50 55V15"/>${large ? '<path class="dial-hand is-second" d="M50 60V11"/>' : ""}<circle class="dial-pin" cx="50" cy="50" r="${large ? 2.6 : 4}"/></svg>`;
}

// ---------- Pages ----------
const act = (own, value) => ({ "data-own": own, ...(value !== undefined && { "data-value": value }) });

function worldPage({ cities }, now) {
  const rows = cities.map((id) => {
    const { name, zone } = CITIES.find((city) => city.id === id);
    const ahead = minutesAhead(zone, now);
    const there = new Date(now.getTime() + ahead * 60000);
    const day = Math.round((new Date(there).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400000);
    const apart = ahead ? t(ahead > 0 ? "{span} ahead" : "{span} behind", { span: spanText(Math.abs(ahead)) }) : t("The same time as here");
    return `<div class="setting-row clock-city">${dial(now, ahead)}<span><strong>${escapeText(t(name))}</strong><small>${escapeText(`${t(day > 0 ? "Tomorrow" : day < 0 ? "Yesterday" : "Today")} · ${apart}`)}</small></span><time data-clock-zone="${zone}">${clockText(now, zone)}</time>${toolButton({ icon: "x", label: t("Remove {name}", { name: t(name) }), shape: "small", attrs: act("city-remove", id) })}</div>`;
  });
  const others = CITIES.filter(({ id }) => !cities.includes(id));
  return `<div class="clock-here">${dial(now, 0, true)}<div><strong class="clock-figures" data-clock-zone="">${clockText(now)}</strong><p>${escapeText(now.toLocaleDateString(locale(), { weekday: "long", year: "numeric", month: "long", day: "numeric" }))}</p><small>${escapeText(Intl.DateTimeFormat().resolvedOptions().timeZone)}</small></div></div>
    ${rows.length ? `<div class="app-sheet">${rows.join("")}</div>` : emptyState({ icon: "globe", title: t("No other places"), text: t("Add a place to see its time here.") })}
    ${others.length ? `<div class="page-actions">${selectButton({ label: t("Add a place"), otherwise: t("Add a place"), options: others.map(({ id, name }) => ({ text: t(name), attrs: act("city-add", id) })) })}</div>` : ""}`;
}

function alarmsPage({ alarms }, now, { days }) {
  const next = alarms.filter(({ on }) => on).map((alarm) => minutesUntil(alarm, now)).filter((minutes) => minutes !== null).sort((a, b) => a - b)[0];
  const rows = [...alarms].sort((a, b) => a.time.localeCompare(b.time)).map(({ id, time, label, days: on, on: active }) => `<div class="setting-row clock-alarm ${active ? "" : "is-off"}"><time>${time}</time><span><strong>${escapeText(t(label) || t("An alarm"))}</strong><small>${escapeText(daysText(on))}</small></span>${switchButton({ label: t("Alarm at {time}", { time }), on: active, attrs: act("alarm-switch", id) })}${toolButton({ icon: "trash", label: t("Delete the alarm at {time}", { time }), shape: "small", attrs: act("alarm-remove", id) })}</div>`);
  const week = `<span class="menu-mode-segment clock-days" role="group" aria-label="${escapeText(t("Days"))}">${WEEK.map((day) => `<button class="menu-mode-option ${days.includes(day) ? "is-active" : ""}" type="button" data-own="alarm-day" data-value="${day}" aria-pressed="${days.includes(day)}" aria-label="${escapeText(dayName(day, "long"))}">${escapeText(dayName(day, "narrow"))}</button>`).join("")}</span>`;
  return `<p class="setting-note clock-next">${escapeText(next === undefined ? t("No alarm is on.") : t("The next one rings in {span}.", { span: spanText(next) }))}</p>
    ${rows.length ? `<div class="app-sheet">${rows.join("")}</div>` : emptyState({ icon: "bell", title: t("No alarms"), text: t("Set a time below.") })}
    <h3 class="sheet-heading">${escapeText(t("New alarm"))}</h3>
    <div class="app-sheet">
      ${settingRow({ title: t("Time"), control: timeField({ label: t("Time"), value: "08:00", attrs: { "data-alarm-time": true } }) })}
      ${settingRow({ title: t("Name"), control: textField({ label: t("Name of the alarm"), attrs: { "data-alarm-label": true, maxlength: 60, placeholder: t("An alarm") } }) })}
      ${settingRow({ title: t("Days"), note: t("Without a day it rings once."), control: week })}
    </div><div class="page-actions">${pushButton({ label: t("Add alarm"), icon: "plus", tone: "main", attrs: act("alarm-add") })}</div>`;
}

export const lapRows = (laps) => {
  const { best, worst } = lapMarks(laps);
  return laps.map((lap, index) => `<li class="${index === best ? "is-best" : index === worst ? "is-worst" : ""}"><span>${escapeText(t("Lap {number}", { number: index + 1 }))}</span><small>${index === best ? escapeText(t("Shortest")) : index === worst ? escapeText(t("Longest")) : ""}</small><time>${lapTime(lap)}</time></li>`).reverse().join("");
};
function stopwatchPage({ running, laps }, passed) {
  return `<div class="clock-stage"><strong class="clock-figures is-poster" data-stopwatch>${lapTime(passed)}</strong>
      <div class="clock-actions">${pushButton({ label: running ? t("Lap") : t("Reset"), large: true, attrs: { ...act(running ? "watch-lap" : "watch-reset"), disabled: !running && !passed } })}${pushButton({ label: running ? t("Stop") : passed ? t("Go on") : t("Start"), icon: running ? "pause" : "play", tone: "main", large: true, attrs: act("watch-toggle") })}</div></div>
    ${laps.length ? `<ol class="app-sheet clock-laps">${lapRows(laps)}</ol>` : ""}`;
}

export const timerShare = ({ seconds, length }) => (length ? Math.min(1, Math.max(0, seconds / length)) : 0);
// `live`: main.js keeps it up to date (updateTimerUI).
export const timerRing = ({ running, left, time, note, live = false }) => `<div class="clock-ring ${running ? "is-running" : ""}" ${live ? "data-timer-ring" : ""} style="--left:${left.toFixed(4)}"><i aria-hidden="true"></i><div><strong class="clock-figures is-large" ${live ? 'role="timer" data-timer-display' : ""}>${time}</strong><small ${live ? "data-timer-ends" : ""}>${escapeText(note)}</small></div></div>`;
function timerPage(timer) {
  const minutes = timer.length / 60;
  const touched = timer.running || timer.seconds !== timer.length;
  return `<div class="clock-stage">${timerRing({ running: timer.running, left: timerShare(timer), time: timeLeft(timer.seconds), note: endsText(timer), live: true })}
      <div class="clock-actions">${pushButton({ label: t("Reset"), large: true, attrs: { ...act("timer-reset"), disabled: !touched } })}${pushButton({ label: timer.running ? t("Stop") : t("Start"), icon: timer.running ? "pause" : "play", tone: "main", large: true, attrs: { "data-timer-action": "toggle", "aria-label": timer.running ? t("Stop timer") : t("Start timer") }, iconAttrs: { "data-timer-toggle-icon": true }, labelAttrs: { "data-timer-toggle-label": true } })}${pushButton({ label: t("+1 min"), large: true, attrs: act("timer-more") })}</div></div>
    <div class="app-sheet">
      ${settingRow({ title: t("Length"), control: choice({ label: t("Length"), options: [...new Set([...PRESETS, minutes])].sort((a, b) => a - b).map((count) => ({ text: t("{count} min", { count }), active: count === minutes, attrs: act("timer-length", count) })) }) })}
      ${settingRow({ title: t("Another length"), note: t("Up to three hours"), control: numberField({ label: t("Another length"), value: minutes, min: 1, max: LONGEST, unit: t("min"), attrs: { "data-own-input": "timer-length" } }) })}
    </div>`;
}
export const endsText = ({ running, seconds }, now = Date.now()) => (running ? t("Ends at {time}", { time: clockText(new Date(now + seconds * 1000)) }) : t("Stopped"));

export function clockMarkup(section, data, now = new Date()) {
  const page = { world: () => worldPage(data.kept, now), alarms: () => alarmsPage(data.kept, now, data), stopwatch: () => stopwatchPage(data.watch, data.passed), timer: () => timerPage(data.timer) }[section.id]();
  return `<div class="content content-settings content-clock">
    ${sidebar({ label: t("Clock"), className: "settings-sidebar", groups: [["", CLOCK_SECTIONS.map(({ id, label, icon }) => sidebarRow({ id, icon, label: t(label), active: id === section.id }))]] })}
    <div class="settings-pane">${pageHead(t(section.label), t(section.title))}${page}</div>
  </div>`;
}

// ---------- The app ----------
export function createClock(desk) {
  let kept = restoreClock(desk.read("clock"));
  let days = [];
  const watch = { running: false, since: 0, before: 0, laps: [] };
  const timer = {};
  let rung = "";
  let frame = 0;

  const passed = () => watch.before + (watch.running ? performance.now() - watch.since : 0);
  const setLength = (minutes) => Object.assign(timer, { length: minutes * 60, seconds: minutes * 60, running: false, ends: 0 });
  setLength(kept.minutes);
  // A window whose title shows the timer was on that page.
  const section = (win) => (/ — \d+:\d\d/.test(win.title) && !desk.chosen(win) ? CLOCK_SECTIONS[3] : desk.entry(win, CLOCK_SECTIONS));
  const redraw = (...ids) => { for (const [win] of desk.windows("clock")) if (ids.includes(section(win).id)) desk.redraw(win); };
  const keep = (change, ...ids) => {
    kept = { ...kept, ...change };
    desk.write("clock", kept);
    redraw(...ids);
  };
  const showWatch = () => {
    window.cancelAnimationFrame(frame);
    const shown = document.querySelectorAll("[data-stopwatch]");
    for (const figure of shown) figure.textContent = lapTime(passed());
    if (watch.running && shown.length) frame = window.requestAnimationFrame(showWatch);
  };
  const timerChanged = () => {
    redraw("timer");
    desk.timerChanged();
  };
  const runTimer = (running) => Object.assign(timer, running ? { running, ends: Date.now() + timer.seconds * 1000 } : { running, seconds: Math.max(0, Math.ceil((timer.ends - Date.now()) / 1000)) });

  return {
    timer,
    render(win) {
      if (watch.running) window.requestAnimationFrame(showWatch);
      return clockMarkup(section(win), { kept, days, watch, passed: passed(), timer });
    },
    shown: (win) => (section(win).id === "timer" && timer.running ? timeLeft(timer.seconds) : section(win).label),
    toggleTimer() {
      if (!timer.running && timer.seconds <= 0) timer.seconds = timer.length;
      runTimer(!timer.running);
      timerChanged();
    },
    act(name, value, win, root) {
      const id = Number(value);
      const actions = {
        "city-add": () => keep({ cities: [...kept.cities, value] }, "world"),
        "city-remove": () => keep({ cities: kept.cities.filter((city) => city !== value) }, "world"),
        "alarm-switch": () => keep({ alarms: kept.alarms.map((alarm) => (alarm.id === id ? { ...alarm, on: !alarm.on } : alarm)) }, "alarms"),
        "alarm-remove": () => keep({ alarms: kept.alarms.filter((alarm) => alarm.id !== id) }, "alarms"),
        "alarm-day": () => {
          days = days.includes(id) ? days.filter((day) => day !== id) : [...days, id];
          for (const button of root.querySelectorAll("[data-own=alarm-day]")) {
            const on = days.includes(Number(button.dataset.value));
            button.classList.toggle("is-active", on);
            button.setAttribute("aria-pressed", String(on));
          }
        },
        "alarm-add": () => {
          const time = readTime(root.querySelector("[data-alarm-time]").value);
          if (!time) return;
          const alarm = { id: Math.max(0, ...kept.alarms.map((other) => other.id)) + 1, time, label: root.querySelector("[data-alarm-label]").value.trim(), days, on: true };
          days = [];
          keep({ alarms: [...kept.alarms, alarm] }, "alarms");
        },
        "watch-toggle": () => {
          Object.assign(watch, watch.running ? { running: false, before: passed() } : { running: true, since: performance.now() });
          redraw("stopwatch");
          showWatch();
        },
        "watch-lap": () => {
          watch.laps.push(passed() - watch.laps.reduce((sum, lap) => sum + lap, 0));
          redraw("stopwatch");
        },
        "watch-reset": () => {
          Object.assign(watch, { before: 0, laps: [] });
          redraw("stopwatch");
        },
        "timer-length": () => {
          setLength(fitNumber(value, { min: 1, max: LONGEST }, kept.minutes));
          keep({ minutes: timer.length / 60 });
          timerChanged();
        },
        "timer-reset": () => {
          setLength(kept.minutes);
          timerChanged();
        },
        "timer-more": () => {
          const more = Math.min(LONGEST * 60, timer.seconds + 60) - timer.seconds;
          timer.seconds += more;
          timer.ends += more * 1000;
          timer.length = Math.max(timer.length, timer.seconds);
          timerChanged();
        },
      };
      actions[name]?.();
    },
    input(name, value, win, root, final) {
      if (final && Number(value) !== timer.length / 60) this.act(name, value, win, root);
    },
    tick() {
      const now = new Date();
      if (timer.running) {
        timer.seconds = Math.max(0, Math.round((timer.ends - now) / 1000));
        if (!timer.seconds) {
          const length = timer.length;
          setLength(kept.minutes);
          desk.ring({ title: t("Time is up"), text: t("The timer of {time} has run out.", { time: timeLeft(length) }), target: { clock: "timer" } });
          timerChanged();
        } else desk.timerTicked();
      }
      const minute = `${now.toDateString()} ${now.getHours()}:${now.getMinutes()}`;
      if (minute !== rung) {
        const due = rung ? kept.alarms.filter((alarm) => ringsAt(alarm, now)) : [];
        rung = minute;
        for (const { time, label } of due) desk.ring({ title: t(label) || t("An alarm"), text: t("It is {time}.", { time }), target: { clock: "alarms" } });
        // One without days has done its work.
        if (due.some((alarm) => !alarm.days.length)) keep({ alarms: kept.alarms.map((alarm) => (due.includes(alarm) && !alarm.days.length ? { ...alarm, on: false } : alarm)) }, "alarms");
        for (const [, root] of desk.windows("clock")) {
          const next = root.querySelector(".clock-next");
          if (next) next.textContent = new DOMParser().parseFromString(alarmsPage(kept, now, { days }), "text/html").querySelector(".clock-next").textContent;
        }
      }
      for (const [, root] of desk.windows("clock")) {
        for (const face of root.querySelectorAll("[data-dial]")) for (const [hand, angle] of Object.entries(handsAt(now, Number(face.dataset.dial)))) face.style.setProperty(`--${hand}`, `${angle.toFixed(2)}deg`);
        for (const time of root.querySelectorAll("[data-clock-zone]")) time.textContent = clockText(now, time.dataset.clockZone || undefined);
      }
    },
    reset() {
      kept = clockDefaults();
      days = [];
      Object.assign(watch, { running: false, before: 0, laps: [] });
      setLength(kept.minutes);
      desk.write("clock", null);
      redraw(...CLOCK_SECTIONS.map(({ id }) => id));
    },
  };
}
