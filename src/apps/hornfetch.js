// hornfetch, which tells what the system runs on. The shell starts it with every new
// console (~/.shotshrc). No DOM: facts go in, lines come out. What cannot be known in a page
// is that of the made-up computer (computer.js); the rest is as it is at the moment.
import { SHORTHORN_TEXT } from "../design/brand.js";
import { COMPUTER, HOST, PROCESSOR } from "../computer.js";
import { APP_RELEASES, APPS } from "../data.js";
import { DRIVES } from "./file-tree.js";
import { OS_BUILD, OS_NAME } from "../session/session.js";
import { escapeText } from "../ui/text.js";

const share = (used, size) => `${Math.round((used / size) * 100)}%`;
const gib = (megabytes) => `${(megabytes / 1024).toFixed(2)} GiB`;
const filled = (used, size) => `${gib(used)} / ${gib(size)} (${share(used, size)})`;

export function uptime(milliseconds) {
  const minutes = Math.max(0, Math.floor(milliseconds / 60000));
  const parts = [[Math.floor(minutes / 1440), "day"], [Math.floor(minutes / 60) % 24, "hour"], [minutes % 60, "min"]].filter(([count], index) => count || index === 2);
  return parts.map(([count, name]) => `${count} ${name}${count === 1 ? "" : "s"}`).join(", ");
}

// The groups between the lines, as the settings of hornfetch list them (file-tree.js)
export const FETCH_GROUPS = [
  ["os", "host", "kernel", "packages", "uptime"],
  ["cpu", "gpu", "memory", "swap", "disk", "display", "battery"],
  ["de", "wm", "theme", "shell", "terminal", "locale"],
];

// `now`: { up, memory, width, height, theme, locale }, times in ms, memory in MB
export function fetched(now) {
  const { processor, graphics, display, battery, swap, memory } = COMPUTER;
  const [disk] = DRIVES;
  const facts = {
    os: ["OS", `${OS_NAME} 6.0 x86_64`],
    host: ["Host", HOST],
    kernel: ["Kernel", `Shorthorn 6.0-${OS_BUILD.replace("Build ", "")}`],
    packages: ["Packages", "1284 (system), 42 (user)"],
    uptime: ["Uptime", uptime(now.up)],
    cpu: ["CPU", `${PROCESSOR} (${processor.cores.join("+")}) @ ${processor.speed}`],
    gpu: ["GPU", `${graphics} [Integrated]`],
    memory: ["Memory", filled(now.memory, memory)],
    swap: ["Swap", filled(0, swap)],
    disk: [`Disk (${disk.path})`, `${disk.used.toFixed(2)} GB / ${disk.size.toFixed(2)} GB (${share(disk.used, disk.size)}) - ${disk.system}`],
    display: [`Display (${display.name})`, `${now.width}x${now.height} @ ${display.rate} Hz [Built-in]`],
    battery: [`Battery (${battery.name})`, `${battery.charge}% [Discharging]`],
    de: ["DE", "Horness Shell"],
    wm: ["Window Manager", "Aurora Workspace Manager"],
    theme: ["Theme", now.theme],
    shell: ["Shell", "shotsh 1.0"],
    terminal: ["Terminal", `${APPS.terminal.name} ${APP_RELEASES.terminal[0]}`],
    locale: ["Locale", now.locale],
  };
  return FETCH_GROUPS.map((group) => group.map((name) => facts[name]));
}

// The sixteen colours of the console, dark and bright
const COLORS = [
  ["#1b1f27", "#d6455d", "#2f9e63", "#d99a1f", "#3b78e0", "#9a5be0", "#1f9aa8", "#c9d1d9"],
  ["#5b6474", "#ff7a8c", "#6ee7b7", "#ffd166", "#8fc7ff", "#c4a5ff", "#7de3ee", "#ffffff"],
];

export function hornfetchMarkup(user, now) {
  const line = '<div class="hornfetch-line" aria-hidden="true"></div>';
  const rows = fetched(now).map((group) => group.map(([name, value]) => `<div><b>${escapeText(name)}</b>: ${escapeText(value)}</div>`).join(""));
  return `<div class="hornfetch">
    <pre class="hornfetch-logo" aria-hidden="true">${SHORTHORN_TEXT}</pre>
    <div class="hornfetch-info"><div><b>${escapeText(user)}</b>@<b>shorthorn</b></div>${line}${rows.join(line)}
      <div class="hornfetch-colors" aria-hidden="true">${COLORS.flat().map((color) => `<i style="background:${color}"></i>`).join("")}</div>
    </div>
  </div>`;
}
