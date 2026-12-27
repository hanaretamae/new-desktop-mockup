// Photos: the pictures on the disk in albums, and one of them large with the others below it.
import { ALBUMS } from "./pictures.js";
import { thumbnailOf } from "./file-art.js";
import { filesAt } from "./folders.js";
import { filePreviewMarkup } from "./file-preview.js";
import { backButton, pageHead, sidebarRow, stepButton } from "../ui/components.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";

// The pictures of an album that can be shown, as items of Files
export function picturesIn(album) {
  const folders = album.folders ?? ALBUMS.flatMap(({ folders: own = [] }) => own);
  return folders.flatMap((folder) => filesAt(folder) ?? []).filter((file) => file.icon === "image" && thumbnailOf(file)?.photo);
}
const picture = (file) => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${thumbnailOf(file).photo}</svg>`;
const act = (own, value) => ({ "data-own": own, ...(value !== undefined && { "data-value": value }) });

export function photosMarkup(album, file) {
  const files = picturesIn(album);
  const list = sidebar({ label: t("Albums"), className: "settings-sidebar", groups: [["", ALBUMS.map(({ id, label, icon }) => sidebarRow({ id, icon, label: t(label), active: id === album.id }))]] });
  if (file) {
    const at = files.findIndex(({ path }) => path === file.path);
    const strip = files.map((other, index) => `<button type="button" class="${index === at ? "is-active" : ""}" data-own="picture" data-value="${escapeText(other.path)}" aria-label="${escapeText(other.name)}" ${index === at ? 'aria-current="true"' : ""}>${picture(other)}</button>`).join("");
    return `<div class="content content-photos has-albums is-single">${list}<div class="photos-main">
      <div class="photos-head">${backButton({ label: t("All pictures"), attrs: act("all") })}<div>${pageHead(file.path.slice(0, file.path.lastIndexOf("/")) || "/", file.name)}</div>${at < 0 ? "" : `<span class="photos-count">${at + 1} / ${files.length}</span>${stepButton({ step: -1, label: t("Previous"), attrs: { ...act("step", -1), disabled: at === 0 } })}${stepButton({ step: 1, label: t("Next"), attrs: { ...act("step", 1), disabled: at === files.length - 1 } })}`}</div>
      <div class="photo-stage">${filePreviewMarkup(file)}</div>${at < 0 ? "" : `<div class="photo-strip">${strip}</div>`}
    </div></div>`;
  }
  return `<div class="content content-photos has-albums">${list}<div class="photos-main">
    <div class="photos-head"><div>${pageHead(t("Photos"), t(album.title ?? album.label))}</div><span class="photos-count">${escapeText(t("{count} pictures", { count: files.length }))}</span></div>
    <div class="photo-wall">${files.map((other) => `<button type="button" data-own="picture" data-value="${escapeText(other.path)}" aria-label="${escapeText(other.name)}">${picture(other)}<span>${escapeText(other.name)}</span></button>`).join("")}</div>
  </div></div>`;
}

export function createPhotos(desk) {
  const open = new Map(); // by window: the picture that is large
  const albums = new Map(); // and the album it was opened from
  // While nobody has chosen an album the title says which it is, but not once it names a picture.
  const albumOf = (win) => (!desk.chosen(win) && ALBUMS.find(({ id }) => id === albums.get(win.id))) || desk.entry(win, ALBUMS);
  const fileOf = (win) => {
    if (albums.get(win.id) !== albumOf(win).id) open.delete(win.id); // another album was chosen
    return open.get(win.id);
  };
  const show = (win, file) => {
    albums.set(win.id, albumOf(win).id);
    if (file) open.set(win.id, file);
    else open.delete(win.id);
  };
  return {
    render: (win) => photosMarkup(albumOf(win), desk.peeks() ? null : fileOf(win)),
    shown: (win) => fileOf(win)?.name ?? albumOf(win).label,
    open(win, file) {
      show(win, file);
      desk.redraw(win);
    },
    act(name, value, win) {
      const files = picturesIn(albumOf(win));
      const at = files.findIndex(({ path }) => path === fileOf(win)?.path);
      show(win, name === "all" ? null : name === "step" ? files[at + Number(value)] ?? files[at] : files.find(({ path }) => path === value));
      desk.redraw(win);
      desk.root(win)?.querySelector(".photo-strip .is-active")?.scrollIntoView({ block: "nearest", inline: "center" });
    },
    key(event, win) {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!fileOf(win) || (!step && event.key !== "Escape")) return false;
      this.act(step ? "step" : "all", step, win);
      return true;
    },
    reset() {
      open.clear();
      albums.clear();
      for (const [win] of desk.windows("photos")) desk.redraw(win);
    },
  };
}
