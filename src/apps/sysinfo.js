// System Information: what this computer is made of and what runs on it, to look up and to hand on.
// The machine is the made-up one (computer.js); the screen is measured. What changes from second to
// second is in System Monitor, the version alone in osver.
import { COMPUTER, CORES, HOST, PROCESSOR } from "../computer.js";
import { APPS, APP_RELEASES, SYSTEM_MAKER } from "../data.js";
import { DRIVES } from "./file-tree.js";
import { freeSpace } from "./folders.js";
import { uptime } from "./hornfetch.js";
import { OS_BUILD, OS_NAME } from "../session/session.js";
import { appIcon, pageHead, pushButton, settingRow, sidebarRow, usageBar } from "../ui/components.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";

export const SYSINFO_SECTIONS = [
  { id: "overview", label: "Overview", icon: "monitor", title: "This computer" },
  { id: "hardware", label: "Hardware", icon: "sliders", title: "What it is made of" },
  { id: "screen", label: "Display", icon: "photos", title: "What you look at" },
  { id: "storage", label: "Storage", icon: "drive", title: "Where things are kept" },
  { id: "software", label: "Software", icon: "window", title: "What runs on it" },
];
const [FAST, FRUGAL] = COMPUTER.processor.cores;
const gigabytes = (megabytes) => `${megabytes / 1024} GB`;

// The facts of each page as [name, value]; the names are English and translated where they are shown.
// `now`: { up, memory (MB in use), width, height, ratio, depth, wide, hdr, touch, theme, design, icons, sounds, language, network }
export function factsOf(now) {
  const { processor, memory, swap, battery, graphics, display, model, maker } = COMPUTER;
  return {
    overview: [["Computer", HOST], ["Processor", `${PROCESSOR}, ${processor.speed}`], ["Memory", gigabytes(memory)], ["Graphics", graphics], ["System", `${OS_NAME} 6.0`], ["Build", OS_BUILD.replace("Build ", "")], ["Running for", uptime(now.up)]],
    hardware: [["Maker", maker], ["Model", model], ["Processor", PROCESSOR], ["Cores", `${CORES} (${FAST} + ${FRUGAL})`], ["Top speed", processor.speed], ["Memory", gigabytes(memory)], ["Swap", gigabytes(swap)], ["Battery", `${battery.name}, ${battery.charge}%`], ["Network", now.network]],
    screen: [["Display", display.name], ["Resolution", `${Math.round(now.width * now.ratio)} × ${Math.round(now.height * now.ratio)}`], ["Room on the desktop", `${now.width} × ${now.height}`], ["Scale", `${Math.round(now.ratio * 100)}%`], ["Refresh rate", `${display.rate} Hz`], ["Colors", `${now.depth}-bit${now.wide ? ", Display P3" : ", sRGB"}`], ["High dynamic range", now.hdr ? "Yes" : "No"], ["Touch", now.touch ? "Yes" : "No"], ["Graphics", graphics]],
    software: [["System", `${OS_NAME} 6.0`], ["Maker", SYSTEM_MAKER], ["Kernel", `Shorthorn 6.0-${OS_BUILD.replace("Build ", "")}`], ["Shell", "Horness Shell"], ["Window manager", "Aurora Workspace Manager"], ["Design", now.design], ["Icons", now.icons], ["Sounds", now.sounds], ["Theme", now.theme], ["Language", now.language]],
  };
}
// All of it as plain English text, for a message to somebody who helps
export function reportOf(now) {
  const facts = factsOf(now);
  const block = (title, rows) => [title, "-".repeat(title.length), ...rows.map(([name, value]) => `${`${name}:`.padEnd(22)}${value}`), ""];
  return [
    "System Information", "==================", "",
    ...SYSINFO_SECTIONS.flatMap(({ id, label }) => block(label, id === "storage" ? DRIVES.map((drive) => [drive.name, `${drive.path}, ${drive.system}, ${freeSpace(drive)} GB free of ${drive.size} GB`]) : facts[id])),
    ...block("Apps", Object.values(APPS).map(({ id, name }) => [name, APP_RELEASES[id][0]])),
  ].join("\n");
}

// The computer itself, with the desktop in colours of the design on its screen
const LAPTOP = `<svg class="sysinfo-art" viewBox="0 0 220 132" aria-hidden="true"><ellipse class="art-shade" cx="110" cy="122" rx="104" ry="6"/><path class="art-lid" d="M38 6h144a8 8 0 0 1 8 8v90H30V14a8 8 0 0 1 8-8z"/><path class="art-screen" d="M36 13h148v84H36z"/><path class="art-far" d="M36 66c34-22 60 18 96 2 20-9 34-14 52-8v37H36z"/><path class="art-near" d="M36 82c30-14 62 12 98 0 20-6 34-6 50-2v17H36z"/><path class="art-bar" d="M95 16h30a3 3 0 0 1 0 6H95a3 3 0 0 1 0-6z"/><rect class="art-window" x="56" y="32" width="62" height="42" rx="4"/><path class="art-line" d="M62 42h22M62 51h48M62 58h40"/><rect class="art-window" x="104" y="44" width="56" height="38" rx="4"/><path class="art-line" d="M110 54h18M110 63h42M110 70h30"/><path class="art-body" d="M16 104h188l10 11a4 4 0 0 1-3 6.500H9a4 4 0 0 1-3-6.500z"/><path class="art-notch" d="M92 104h36l-3 4H95z"/></svg>`;

const TRANSLATED = new Set(["Yes", "No"]);
const sheet = (rows) => `<div class="app-sheet sysinfo-facts">${rows.map(([name, value]) => settingRow({ title: t(name), control: `<span class="monitor-value">${escapeText(TRANSLATED.has(value) ? t(value) : value)}</span>` })).join("")}</div>`;
const meter = (title, note, used, size) => `<div class="sysinfo-meter"><strong>${escapeText(title)}</strong>${usageBar({ label: note, used, size })}<small>${escapeText(note)}</small></div>`;
const memoryNote = (now) => t("{used} GB of {size} GB in use", { used: (now.memory / 1024).toFixed(1), size: COMPUTER.memory / 1024 });

const PAGES = {
  overview: (now, facts) => `<div class="sysinfo-hero">${LAPTOP}<div><strong>${escapeText(HOST)}</strong><p>${escapeText(PROCESSOR)}</p><p>${escapeText(`${OS_NAME} 6.0`)}</p></div></div>
    <div class="app-sheet sysinfo-meters">${meter(t("Memory"), memoryNote(now), now.memory, COMPUTER.memory)}${meter(t("Storage"), t("{free} GB free of {size} GB", { free: freeSpace(DRIVES[0]), size: DRIVES[0].size }), DRIVES[0].used, DRIVES[0].size)}</div>
    ${sheet(facts.overview)}`,
  hardware: (now, facts) => `<div class="app-sheet sysinfo-chip"><div class="chip-cores" role="img" aria-label="${escapeText(t("{fast} fast cores and {frugal} frugal ones", { fast: FAST, frugal: FRUGAL }))}">${'<i class="is-fast"></i>'.repeat(FAST)}${"<i></i>".repeat(FRUGAL)}</div><div><strong>${escapeText(PROCESSOR)}</strong><p>${escapeText(t("{fast} fast cores and {frugal} frugal ones", { fast: FAST, frugal: FRUGAL }))}</p></div></div>${sheet(facts.hardware)}`,
  screen: (now, facts) => `<p class="setting-note">${escapeText(t("Measured on the screen this window is on, except its name and rate."))}</p>${sheet(facts.screen)}`,
  storage: () => `<div class="app-sheet sysinfo-meters">${DRIVES.map((drive) => meter(drive.name, `${t(drive.kind)} · ${drive.path} · ${t("{free} GB free of {size} GB", { free: freeSpace(drive), size: drive.size })}`, drive.used, drive.size)).join("")}</div>
    ${sheet(DRIVES.map(({ name, device, system }) => [name, `${device} · ${system}`]))}`,
  software: (now, facts) => `${sheet(facts.software)}<h3 class="sheet-heading">${escapeText(t("Apps"))}</h3><div class="app-sheet sysinfo-apps">${Object.values(APPS).map(({ id, name }) => `<div class="setting-row">${appIcon(id)}<span><strong>${escapeText(t(name))}</strong><small>${escapeText(APP_RELEASES[id][2] || SYSTEM_MAKER)}</small></span><span class="monitor-value">${APP_RELEASES[id][0]}</span></div>`).join("")}</div>`,
};

export function sysinfoMarkup(section, now) {
  return `<div class="content content-settings content-sysinfo">
    ${sidebar({ label: t("System Information"), className: "settings-sidebar", groups: [["", SYSINFO_SECTIONS.map(({ id, label, icon }) => sidebarRow({ id, icon, label: t(label), active: id === section.id }))]] })}
    <div class="settings-pane">${pageHead(t(section.label), t(section.title))}${PAGES[section.id](now, factsOf(now))}
      <div class="page-actions">${pushButton({ label: t("Copy report"), icon: "copy", attrs: { "data-own": "copy" } })}${pushButton({ label: t("Save report…"), icon: "file", attrs: { "data-own": "save" } })}</div></div>
  </div>`;
}

export function createSysinfo(desk) {
  return {
    render: (win) => sysinfoMarkup(desk.entry(win, SYSINFO_SECTIONS), desk.machine()),
    shown: (win) => desk.entry(win, SYSINFO_SECTIONS).label,
    act(name) {
      if (name === "copy") desk.copy(reportOf(desk.machine()));
      else desk.save("system-information.txt", reportOf(desk.machine()));
    },
    reset() {},
  };
}
