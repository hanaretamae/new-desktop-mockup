// System Monitor: which apps run, what they use and what they may use. The
// frame rate is measured; a page cannot see the processor or the memory, so
// those two are made up from the windows that are open, and say so.
import { COMPUTER } from "../computer.js";
import { escapeText } from "../ui/text.js";
import { appIcon, choice, pageHead, pushButton, settingRow, sidebarRow, switchButton } from "../ui/components.js";
import { t } from "../i18n.js";
import { sidebar } from "../ui/sidebar-search.js";

export const MONITOR_SECTIONS = [
  { id: "apps", label: "Apps", icon: "window", title: "What is running" },
  { id: "performance", label: "Performance", icon: "clock", title: "The last minute" },
  { id: "permissions", label: "Permissions", icon: "lock", title: "What running apps may use" },
];
export const SAMPLES = 60;
export const MEMORY = COMPUTER.memory;
const SYSTEM_MEMORY = 1640;
// Share of the processor in percent and memory in MB of one window
const LOADS = { burger: [9, 420], "burger-laos": [10, 450], music: [3, 210], browser: [5, 640], code: [3, 480], relay: [4, 520], blokk: [2, 260], gallery: [2, 180], photos: [2, 310], monitor: [2, 90], player: [6, 340], archiver: [2, 140], sysinfo: [1, 80], calculator: [1, 60] };

export function appLoad(appId, { open, stored }, tick = 0) {
  if (!open && !stored) return { cpu: 0, memory: 0 };
  const [cpu, memory] = LOADS[appId] || [1, 120];
  const phase = [...appId].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const sway = 1 + 0.35 * Math.sin(tick / 3 + phase) + 0.2 * Math.sin(tick / 1.7 + phase * 2);
  return {
    cpu: Math.round((open * cpu * sway + stored * 0.1) * 10) / 10,
    memory: Math.round(memory * (1 + 0.3 * (open + stored - 1)) * (1 + 0.02 * Math.sin(tick / 9 + phase))),
  };
}

export function sampleOf(apps, tick, frames) {
  const loads = apps.map((app) => appLoad(app.id, app, tick));
  const sum = (name, start) => loads.reduce((total, load) => total + load[name], start);
  return { frames, cpu: Math.min(100, Math.round(sum("cpu", 2) * 10) / 10), memory: Math.min(MEMORY, sum("memory", SYSTEM_MEMORY)) };
}

export const addSample = (samples, sample) => [...samples, sample].slice(-SAMPLES);

const megabytes = (value) => (value >= 1000 ? `${(value / 1024).toFixed(1)} GB` : `${value} MB`);
const METRICS = [
  { id: "frames", label: "Frame rate", note: "Measured in this browser", show: (value) => `${value} fps`, top: (values) => Math.max(60, Math.ceil(Math.max(0, ...values) / 30) * 30) },
  { id: "cpu", label: "Processor", note: "Simulated", show: (value) => `${value.toFixed(1)}%`, top: () => 100 },
  { id: "memory", label: "Memory", note: "Simulated", show: megabytes, top: () => MEMORY },
];

// Where the samples lie, in percent of the plot; the newest is at the right.
export function plotPoints(values, top) {
  return values.map((value, index) => [100 - ((values.length - 1 - index) / (SAMPLES - 1)) * 100, 100 - (Math.min(value, top) / top) * 100]);
}

// The sample nearest to a place between 0 (left) and 1; -1 where there is none.
export function sampleAt(count, share) {
  const index = count - 1 - Math.round((1 - share) * (SAMPLES - 1));
  return index >= 0 && index < count ? index : -1;
}

export function plotMarkup(id, samples, hover = null) {
  const { show, top } = METRICS.find((metric) => metric.id === id);
  const values = samples.map((sample) => sample[id]);
  const limit = top(values);
  const points = plotPoints(values, limit);
  const line = points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L");
  const at = hover === null ? -1 : sampleAt(values.length, hover);
  const [x, y] = points[at] || [];
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="plot-grid" d="M0 0H100M0 50H100M0 100H100"/>${points.length > 1 ? `<path class="plot-area" d="M${line}L100 100L${points[0][0].toFixed(2)} 100Z"/><path class="plot-line" d="M${line}"/>` : ""}</svg>
    <span class="plot-top">${escapeText(show(limit))}</span>
    ${at < 0 ? "" : `<i class="plot-cross" style="left:${x}%"></i><i class="plot-dot" style="left:${x}%;top:${y}%"></i><span class="plot-tip ${x > 70 ? "is-left" : ""}" style="left:${x}%"><strong>${escapeText(show(values[at]))}</strong><small>${escapeText(t("{count} s ago", { count: values.length - 1 - at }))}</small></span>`}`;
}

export const latest = (id, samples) => (samples.length ? METRICS.find((metric) => metric.id === id).show(samples.at(-1)[id]) : "–");

export function plotTable(samples) {
  const rows = samples.map((sample, index) => [samples.length - 1 - index, sample]).filter(([ago]) => ago % 5 === 0).reverse();
  return `<table class="monitor-table"><thead><tr><th scope="col">${escapeText(t("Seconds ago"))}</th>${METRICS.map(({ label }) => `<th scope="col">${escapeText(t(label))}</th>`).join("")}</tr></thead><tbody>${rows.map(([ago, sample]) => `<tr><th scope="row">${ago}</th>${METRICS.map(({ id, show }) => `<td>${escapeText(show(sample[id]))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function performancePage({ samples, view }) {
  const control = choice({ label: t("View"), options: [["charts", "Charts"], ["table", "Table"]].map(([id, label]) => ({ text: t(label), active: id === view, attrs: { "data-monitor-view": id } })) });
  const body = view === "table"
    ? `<div class="app-sheet" data-monitor-table>${plotTable(samples)}</div>`
    : METRICS.map(({ id, label, note }) => `<figure class="app-sheet monitor-chart"><figcaption><span><strong>${escapeText(t(label))}</strong><small>${escapeText(t(note))}</small></span><b data-monitor-latest="${id}">${escapeText(latest(id, samples))}</b></figcaption><div class="monitor-plot" data-monitor-plot="${id}">${plotMarkup(id, samples)}</div><div class="plot-times"><span>${escapeText(t("1 minute ago"))}</span><span>${escapeText(t("Now"))}</span></div></figure>`).join("");
  return `<div class="monitor-view">${control}</div>${body}`;
}

export const loadText = (app, tick) => {
  const { cpu, memory } = appLoad(app.id, app, tick);
  return { cpu: `${cpu.toFixed(1)}%`, memory: megabytes(memory) };
};

function appsPage({ apps, chosen, tick }) {
  const value = (text) => `<span class="monitor-value">${escapeText(text)}</span>`;
  const rows = apps.map((app) => {
    const { cpu, memory } = loadText(app, tick);
    const active = app.id === chosen?.id;
    return `<button class="monitor-row ${active ? "is-active" : ""}" type="button" data-monitor-app="${app.id}" aria-pressed="${active}">${appIcon(app.id)}<strong>${escapeText(app.name)}</strong><span data-monitor-load="${app.id}:cpu">${cpu}</span><span data-monitor-load="${app.id}:memory">${memory}</span></button>`;
  }).join("");
  const head = ["App", "Processor", "Memory"].map((label) => `<span>${escapeText(t(label))}</span>`).join("");
  return `<div class="monitor-apps"><div class="monitor-head" aria-hidden="true">${head}</div>${rows}</div>
    <p class="setting-note">${escapeText(t("Processor and memory are simulated from the windows that are open."))}</p>
    ${chosen ? `<h3 class="sheet-heading">${escapeText(chosen.name)}</h3><div class="app-sheet">
      ${settingRow({ title: t("Windows"), control: value(t("{open} open, {stored} on shelves", chosen)) })}
      ${settingRow({ title: t("Permissions"), control: value(chosen.permissions.join(t(", ")) || t("None")) })}
      ${settingRow({ title: t("Title bar"), control: value(t(chosen.csd ? "Drawn by the app" : "Drawn by the system")) })}
      ${settingRow({ title: t("Show in the dock"), control: switchButton({ label: t("Show in the dock"), on: chosen.docked, attrs: { "data-monitor-dock": chosen.id } }) })}
    </div><div class="page-actions">${pushButton({ label: t("Close all windows"), tone: "danger", attrs: { "data-monitor-close": chosen.id } })}</div>` : ""}`;
}

const permissionsPage = ({ permissions, names }) => `<div class="app-sheet">${permissions.map(({ title, description, apps }) => settingRow({ title: t(title), note: t(description), control: `<span class="monitor-value">${apps.length ? apps.map((id) => `<span class="monitor-user">${appIcon(id)}${escapeText(names(id))}</span>`).join("") : escapeText(t("Not in use"))}</span>` })).join("")}</div>`;

export function monitorMarkup(section, data) {
  const page = { apps: appsPage, performance: performancePage, permissions: permissionsPage }[section.id];
  return `<div class="content content-settings content-monitor">
    ${sidebar({ label: t("System Monitor"), className: "settings-sidebar", groups: [["", MONITOR_SECTIONS.map(({ id, label, icon }) => sidebarRow({ id, icon, label: t(label), active: id === section.id }))]] })}
    <div class="settings-pane">${pageHead(t(section.label), t(section.title))}${page(data)}</div>
  </div>`;
}
