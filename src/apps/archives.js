// What is in the archives on the disk, and the app that takes it out: Bale. The first half has no
// DOM. The lists are made up like the rest of the disk (file-tree.js); what was taken out is really
// there afterwards, in Files and in the console.
import { breadcrumbs, moveLoadStatus, loadStatus, pageHead, pushButton, selectButton, sidebarButton } from "../ui/components.js";
import { checkBox } from "../ui/form-parts.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";
import { File } from "./file-tree.js";
import { fileIcon } from "./file-art.js";
import { cloudOf, driveOf, filesAt, freeSpace, joinPath, nodeAt, putAt } from "./folders.js";

const text = (...lines) => new File({ text: `${lines.join("\n")}\n`, size: `${lines.join("\n").length + 1} B` });
const backup = (home) => ({ boot: { kernel: "14.2 MB", "early-files.img": "24.8 MB" }, etc: { hostname: "10 B", fstab: "212 B", passwd: "604 B" }, home: { sora: { Documents: home, Pictures: "18.4 GB", Music: "21.6 GB" } }, usr: { bin: "1.9 GB", lib: "8.7 GB", share: "4.1 GB" }, "MANIFEST.txt": "88 KB" });
// By path: [the share of its size it is packed to, what is in it]
export const ARCHIVES = {
  "~/Downloads/inter-4.1.zip": [0.62, {
    "extras": { otf: { "Inter-Regular.otf": "612 KB", "Inter-Medium.otf": "624 KB", "Inter-SemiBold.otf": "628 KB", "Inter-Bold.otf": "630 KB", "Inter-Italic.otf": "648 KB" }, ttf: { "Inter-Regular.ttf": "398 KB", "Inter-Bold.ttf": "406 KB" }, "InterDisplay.otc": "18.6 MB" },
    web: { "InterVariable.woff2": "344 KB", "InterVariable-Italic.woff2": "378 KB", "inter.css": "3 KB" },
    "InterVariable.ttf": "859 KB", "InterVariable-Italic.ttf": "904 KB", "Inter.ttc": "24.8 MB",
    "LICENSE.txt": text("Copyright (c) The Inter Project Authors", "", "This Font Software is licensed under the SIL Open Font License, Version 1.1."),
    "help.txt": text("Installing Inter", "", "1. Open the folder of your system for fonts.", "2. Put InterVariable.ttf there."),
  }],
  "~/Downloads/blokk-3.2.0-x86_64.tar.zst": [0.41, {
    "blokk-3.2.0": { bin: { blokk: "41.8 MB" }, resources: { "app.asar": "23.5 MB", locales: { "en.pak": "412 KB", "ja.pak": "498 KB" }, "blocks.dat": "146.2 MB" }, "CHANGELOG.md": text("# 3.2.0", "", "- Blocks are heavier.", "- Yellow is now even more yellow.", "", "# 3.1.0", "", "- Shadows are back."), LICENSE: "2 KB" },
  }],
  "/media/OneDrove/Shared with me/logo-drafts.zip": [0.94, {
    "round 1": { "ox-front.svg": "12 KB", "ox-side.svg": "14 KB", "ox-from-behind.svg": "11 KB" },
    "round 2": { "head-only.svg": "6 KB", "head-short-horns.svg": "6 KB", "sheet.png": "8.4 MB" },
    final: { "head-final.svg": "5 KB", "head-final-2.svg": "5 KB", "head-really-final.svg": "5 KB", "poster.png": "17.6 MB" },
    "read-me-first.txt": text("Please look at round 2 before the final ones.", "The horns must not be longer than the ears."),
  }],
  "/media/HIRUNDO/Backups/shorthorn-2026-12-01.tar.zst": [0.78, backup("6.8 GB")],
  "/media/HIRUNDO/Backups/shorthorn-2026-12-20.tar.zst": [0.78, backup("11.3 GB")],
};

const UNITS = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };
export const bytesOf = (size) => { const [number, unit] = String(size).split(" "); return Number(number) * UNITS[unit]; };
export function sizeText(bytes) {
  const unit = bytes >= UNITS.GB ? "GB" : bytes >= UNITS.MB ? "MB" : bytes >= UNITS.KB ? "KB" : "B";
  const count = bytes / UNITS[unit];
  return `${unit === "B" || unit === "KB" ? Math.ceil(count) : count.toFixed(1)} ${unit}`;
}
const isFolder = (node) => typeof node === "object" && !(node instanceof File);
const sizeOf = (node) => bytesOf(node instanceof File ? node.size : node);
// How many files there are in it, and how large they are together
export function totals(node) {
  if (!isFolder(node)) return { files: 1, bytes: sizeOf(node) };
  return Object.values(node).map(totals).reduce((sum, one) => ({ files: sum.files + one.files, bytes: sum.bytes + one.bytes }), { files: 0, bytes: 0 });
}
const inside = (node, way) => way.reduce((folder, name) => folder?.[name], node);
// The rows of a folder in an archive, folders first
export function entriesOf(path, way = []) {
  const folder = inside(ARCHIVES[path]?.[1], way) ?? {};
  const rows = Object.entries(folder).map(([name, node]) => ({ name, folder: isFolder(node), ...totals(node) }));
  return [...rows.filter((row) => row.folder), ...rows.filter((row) => !row.folder)];
}
export const archiveName = (path) => path.split("/").at(-1);
// The folder it gets: "inter-4.1" for "inter-4.1.zip"
export const folderName = (path) => archiveName(path).replace(/(\.tar)?\.[a-z0-9]+$/i, "");
export const isArchive = (path) => Object.hasOwn(ARCHIVES, path);

// A name that nothing in the folder has yet: "inter-4.1 (2)"
export function freeName(taken, name) {
  for (let number = 1; ; number += 1) {
    const next = number === 1 ? name : `${name} (${number})`;
    if (!taken.includes(next)) return next;
  }
}

// What is put on the disk: all of it, or the chosen names of one of its folders. An archive that has one folder
// only needs none of its own around that.
export function takenOut(path, { way = [], names = [] } = {}) {
  const folder = inside(ARCHIVES[path][1], way);
  const chosen = names.length ? names : Object.keys(folder);
  const all = Object.fromEntries(chosen.map((name) => [name, folder[name]]));
  const [only] = chosen;
  return chosen.length === 1 && isFolder(all[only]) ? { name: only, content: all[only] } : { name: way.at(-1) ?? folderName(path), content: all };
}

export const PLACES = [["beside", "Beside the archive"], ["~/Downloads", "Downloads"], ["~/Documents", "Documents"], ["~/Desktop", "Desktop"]];
const targetOf = (path, place) => (place === "beside" ? path.slice(0, path.lastIndexOf("/")) : place);

// Seconds it takes: quick for small ones, never so long that one waits for nothing
export const secondsFor = (bytes) => Math.min(9, 1.2 + bytes / (320 * UNITS.MB));

// ---------- Its page ----------
const act = (own, value) => ({ "data-own": own, ...(value !== undefined && { "data-value": value }) });
const known = (path) => filesAt(path.slice(0, path.lastIndexOf("/"))).find(({ name }) => name === archiveName(path));

export function archiveMarkup(path, { way = [], names = [], place = "beside", job } = {}) {
  const file = known(path);
  const [share] = ARCHIVES[path];
  const all = totals(ARCHIVES[path][1]);
  const rows = entriesOf(path, way);
  const listed = rows.map(({ name, folder, files, bytes }) => {
    const chosen = names.includes(name);
    const item = { name, count: folder ? files : undefined };
    return `<div class="bale-row ${chosen ? "is-chosen" : ""}">${checkBox({ label: "", checked: chosen, attrs: { "data-own-input": "choose", "data-value": name, "aria-label": t("Choose {name}", { name }) } })}${rowIcon(item)}${folder ? `<button type="button" data-own="into" data-value="${escapeText(name)}">${escapeText(name)}</button>` : `<span>${escapeText(name)}</span>`}<small>${folder ? escapeText(t(files === 1 ? "{count} file" : "{count} files", { count: files })) : ""}</small><small>${sizeText(bytes)}</small><small>${sizeText(bytes * share)}</small></div>`;
  });
  const chosenBytes = rows.filter(({ name }) => names.includes(name)).reduce((sum, { bytes }) => sum + bytes, 0);
  const running = job && !job.done && !job.failed;
  return `<div class="content content-settings content-archiver">
    ${sidebar({ label: t("Archives"), className: "settings-sidebar", groups: [["", Object.keys(ARCHIVES).map((other) => sidebarButton("sidebar-row", other, other === path, `<span class="bale-mark">${fileIcon(known(other))}</span><span>${escapeText(archiveName(other))}</span>`))]] })}
    <div class="settings-pane bale-pane">
      <header class="bale-head">${fileIcon(file)}<div>${pageHead(file.path.slice(0, file.path.lastIndexOf("/")), file.name)}<p>${escapeText([t(all.files === 1 ? "{count} file" : "{count} files", { count: all.files }), t("{size} unpacked", { size: sizeText(all.bytes) }), t("{share}% saved", { share: Math.round((1 - share) * 100) })].join(" · "))}</p></div></header>
      <div class="bale-bar">${selectButton({ label: t("Where to"), options: PLACES.map(([id, label]) => ({ text: t(label), active: id === place, attrs: act("place", id) })) })}${pushButton({ label: names.length ? t("Extract {count} chosen", { count: names.length }) : t("Extract all"), icon: "archive", tone: "main", attrs: { ...act("extract"), disabled: Boolean(running) } })}</div>
      <div class="bale-job" data-bale-job>${jobMarkup(job)}</div>
      ${breadcrumbs({ label: t("Place in the archive"), className: "bale-way", steps: [{ label: archiveName(path), attrs: act("to", 0) }, ...way.map((name, index) => ({ label: name, attrs: act("to", index + 1) }))] })}
      <div class="app-sheet bale-list"><div class="bale-row is-head">${checkBox({ label: "", checked: names.length === rows.length, mixed: names.length > 0 && names.length < rows.length, attrs: { "data-own-input": "choose-all", "aria-label": t("Choose all") } })}<span>${escapeText(t("Name"))}</span><small></small><small>${escapeText(t("Size"))}</small><small>${escapeText(t("Packed"))}</small></div>${listed.join("")}</div>
      <p class="setting-note">${escapeText(names.length ? t("{count} chosen, {size}", { count: names.length, size: sizeText(chosenBytes) }) : t("Chosen files are taken out alone. With none chosen it is all of them."))}</p>
    </div>
  </div>`;
}
const ICON_OF = (name) => ({ svg: "image", png: "image", css: "code", md: "note", txt: "note" })[name.split(".").pop()] ?? "file";
const rowIcon = ({ name, count }) => fileIcon(count === undefined ? { name, icon: ICON_OF(name) } : { name, count, path: `/.bale/${name}` });

function jobMarkup(job) {
  if (!job) return "";
  if (job.failed) return loadStatus({ label: job.name, value: 0, max: 100, note: job.failed, failed: true, action: pushButton({ label: t("Close"), small: true, attrs: act("dismiss") }) });
  return loadStatus({ label: job.done ? t("“{name}” is ready", { name: job.name }) : t("Extracting “{name}”", { name: job.name }), value: job.done ? 100 : job.share * 100, max: 100, note: job.done ? job.folder : jobNote(job), action: job.done ? pushButton({ label: t("Show in Files"), small: true, attrs: act("show") }) : pushButton({ label: t("Cancel"), small: true, attrs: act("cancel") }) });
}
const jobNote = (job) => t("{done} of {size}", { done: sizeText(job.bytes * job.share), size: sizeText(job.bytes) });

export function createArchiver(desk) {
  const views = new Map(); // by window: { path, way, names, place, job }
  let kept = [];
  const paths = Object.keys(ARCHIVES);
  const of = (win) => views.get(win.id) ?? views.set(win.id, { way: [], names: [], place: "beside" }).get(win.id);
  const chosen = (win) => desk.entry(win, paths.map((path) => ({ id: path, label: archiveName(path) }))).id;
  const show = (win, view, path = chosen(win)) => {
    if (view.path !== path) Object.assign(view, { path, way: [], names: [], job: view.job && !view.job.done && !view.job.failed ? view.job : undefined });
    return archiveMarkup(path, view);
  };
  // Each entry: { path, way, names, folder, name }
  const put = ({ path, way, names, folder, name }) => putAt(folder, name, takenOut(path, { way, names }).content);
  const forget = () => { for (const { folder, name } of kept.splice(0)) putAt(folder, name, undefined); };
  for (const entry of desk.read("archives") ?? []) {
    if (isArchive(entry?.path) && nodeAt(entry.folder) && !nodeAt(joinPath(entry.folder, entry.name))) {
      put(entry);
      kept.push(entry);
    }
  }
  const run = (win, view) => {
    const { job } = view;
    if (view.job !== job || job.cancelled || job.done) return;
    job.share = Math.min(1, (performance.now() - job.since) / (job.seconds * 1000));
    const status = desk.root(win)?.querySelector("[data-bale-job] .load-status");
    if (job.share < 1) {
      if (status) moveLoadStatus(status, { value: Math.round(job.share * 1000) / 10, note: jobNote(job) });
      job.wait = window.setTimeout(() => run(win, view), 120);
      return;
    }
    const taken = (filesAt(job.target, { hidden: true }) ?? []).map(({ name }) => name);
    const entry = { path: job.path, way: job.way, names: job.names, folder: job.target, name: freeName(taken, job.name) };
    put(entry);
    kept.push(entry);
    desk.write("archives", kept);
    Object.assign(job, { done: true, name: entry.name, folder: entry.folder });
    desk.sound("done");
    desk.filesChanged();
    desk.redraw(win);
  };
  const extract = (win) => {
    const view = of(win);
    const path = chosen(win);
    show(win, view, path);
    const { name, content } = takenOut(path, view);
    const { bytes } = totals(content);
    const target = targetOf(path, view.place);
    const free = freeSpace(cloudOf(target) ?? driveOf(target)) * UNITS.GB;
    view.job = { path, name, bytes, target, way: [...view.way], names: [...view.names], share: 0, since: performance.now(), seconds: secondsFor(bytes) };
    if (bytes > free) {
      view.job.failed = t("It needs {size}, but only {free} are free there. Choose another place.", { size: sizeText(bytes), free: sizeText(free) });
      desk.sound("error");
    }
    desk.redraw(win);
    if (!view.job.failed) run(win, view);
  };
  return {
    render: (win) => show(win, of(win)),
    shown: (win) => archiveName(chosen(win)),
    open(win, file) {
      desk.choose(win, file.path);
    },
    extract,
    act(name, value, win) {
      const view = of(win);
      if (name === "extract") return extract(win);
      if (name === "show") return desk.showFolder(view.job.folder, view.job.name);
      if (name === "into") Object.assign(view, { way: [...view.way, value], names: [] });
      else if (name === "to") Object.assign(view, { way: view.way.slice(0, Number(value)), names: [] });
      else if (name === "place") view.place = value;
      else if (name === "cancel") {
        view.job.cancelled = true;
        window.clearTimeout(view.job.wait);
        view.job = undefined;
      } else if (name === "dismiss") view.job = undefined;
      return desk.redraw(win);
    },
    input(name, value, win, root, final, target) {
      if (!final) return;
      const view = of(win);
      const all = entriesOf(chosen(win), view.way).map((row) => row.name);
      if (name === "choose-all") view.names = view.names.length === all.length ? [] : all;
      else view.names = all.filter((row) => (row === target.dataset.value ? target.checked : view.names.includes(row)));
      desk.redraw(win);
    },
    reset() {
      forget();
      for (const view of views.values()) window.clearTimeout(view.job?.wait);
      views.clear();
      desk.write("archives", null);
      for (const [win] of desk.windows("archiver")) desk.redraw(win);
    },
  };
}
