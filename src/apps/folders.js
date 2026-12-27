// Paths and what is at them. The disk itself is in file-tree.js.
import { FILES, FILE_VIEWS } from "../data.js";
import { CLOUDS, DRIVES, File, HOME, ROOT } from "./file-tree.js";
import { USERS } from "../session/session.js";

// Symbols of files by the end of their name; any other counts as text
const ICONS = Object.fromEntries(Object.entries({
  text: "md txt pdf doc docx rtf",
  code: "js mjs jsonc ts tsx jsx css html json py rs go sh toml yaml yml",
  image: "webp png jpg jpeg gif svg avif",
  music: "mp3 oga m3u8 flac wav ogg m4a",
  play: "mp4 mov mkv webm",
  archive: "zip zst gz tar xz 7z",
}).flatMap(([icon, ends]) => ends.split(" ").map((end) => [end, icon])));

export const isFolder = (kind) => kind === "folder" || kind === "directory";

// Folders and files on a shelf, in contrast to copied text, links and pictures
export const isPath = (kind) => kind === "file" || isFolder(kind);

export const pathIcon = (name, kind) => (isFolder(kind) ? "folder" : ICONS[String(name).split(".").pop().toLowerCase()] || "text");

// One symbol for several: what they have in common, a folder as soon as one
// is among them.
export function pathsIcon(paths) {
  const icons = new Set(paths.map(({ title, kind }) => pathIcon(title, kind)));
  if (icons.has("folder")) return "folder";
  return icons.size === 1 ? [...icons][0] : "file";
}

// Where the items of the Files app are.
export const filePath = (name) => `~/Documents/${name}`;

export const joinPath = (path, ...names) => [path.replace(/\/+$/, ""), ...names].join("/");

const isDirectory = (node) => typeof node === "object" && !(node instanceof File);

// Whose home `~` is
let user = USERS[0].id;
export const setHomeUser = (id) => { user = id; };
export const homePath = () => `/home/${user}`;

// A path without `.`, `..` and slashes too many, seen from the folder `from`. What
// is in the home folder begins with `~`. "" for what is no path.
export function cleanPath(path, from = "") {
  const text = String(path);
  const whole = /^[~/]/.test(text) ? text : from ? `${from}/${text}` : "";
  if (!whole || /^~[^/]/.test(whole)) return "";
  const names = [];
  for (const name of whole.replace(/^~/, homePath()).split("/")) {
    if (name === "..") names.pop();
    else if (name && name !== ".") names.push(name);
  }
  const full = `/${names.join("/")}`;
  return full === homePath() || full.startsWith(`${homePath()}/`) ? `~${full.slice(homePath().length)}` : full;
}

// The same with the home folder written out
export const fullPath = (path) => cleanPath(path).replace(/^~/, homePath());

const home = (name) => (name === user ? HOME : {});

// What is at a path: a folder, a File or a size; undefined for nothing. Links are
// followed, the one at the end only if `follow` says so.
export function nodeAt(path, follow = true, depth = 0) {
  const clean = cleanPath(path);
  if (!clean || depth > 8) return undefined;
  const own = clean.startsWith("~");
  const names = clean.split("/").slice(1).filter(Boolean);
  let node = own ? HOME : ROOT;
  let at = own ? "~" : "";
  for (const [index, name] of names.entries()) {
    if (!isDirectory(node)) return undefined;
    if (at === "/home") node = USERS.some(({ id }) => id === name) ? home(name) : undefined;
    else node = Object.hasOwn(node, name) ? node[name] : undefined;
    if (node === undefined) return undefined;
    at = `${at}/${name}`;
    if (node instanceof File && node.to && (follow || index < names.length - 1)) node = nodeAt(node.to, true, depth + 1);
  }
  return node;
}

// Puts something into a folder of the disk under a name, or takes it away again without `content`.
// It lasts as long as this page.
export function putAt(path, name, content) {
  const folder = nodeAt(path);
  if (!isDirectory(folder)) return false;
  if (content === undefined) delete folder[name];
  else folder[name] = content;
  return true;
}

// The trash, which all users share like the rest of the disk. Emptied, both of its folders have nothing in them; what
// was in it is kept for a reset of the mockup.
export const TRASH = FILE_VIEWS.find(({ id }) => id === "trash").path;
export const isTrash = (path) => Boolean(path) && cleanPath(path) === TRASH;
const trash = HOME[".local"].share.Trash;
const thrownAway = { ...trash };
export const setTrashEmptied = (emptied) => { Object.assign(trash, emptied ? { files: {}, info: {} } : thrownAway); };

const isHidden = (name) => name.startsWith(".");
const childrenOf = (path, folder) => (cleanPath(path) === "/home" ? Object.fromEntries(USERS.map(({ id }) => [id, home(id)])) : folder);

// The entries of the folder at `path`, folders first; null where nothing is
// known about it, such as a folder dropped from the real file manager. Names that
// begin with a dot are left out unless `hidden` asks for them.
export function folderAt(path, { hidden = false } = {}) {
  const folder = nodeAt(path);
  if (folder === undefined || !isDirectory(folder)) return null;
  const entries = Object.entries(childrenOf(path, folder)).filter(([name]) => hidden || !isHidden(name)).map(([name, content]) => {
    const to = content instanceof File ? content.to : undefined;
    const node = to ? nodeAt(to) : content;
    const more = to ? { to } : {};
    if (isDirectory(node)) return { name, kind: "folder", icon: "folder", count: Object.keys(node).filter((child) => hidden || !isHidden(child)).length, ...more };
    return { name, kind: "file", icon: iconOf(name, node), size: node instanceof File ? node.size : node, ...more };
  });
  return [...entries.filter(({ kind }) => kind === "folder"), ...entries.filter(({ kind }) => kind === "file")];
}

// Kinds of files by their symbol, as the Files app calls them
const KINDS = { text: "Text", code: "Code", image: "Image", music: "Audio", play: "Video", archive: "Archive" };
const iconOf = (name, node) => (node instanceof File && !name.includes(".") && ["Program", "Device"].includes(node.kind) ? "code" : pathIcon(name, "file"));

// The same entries as items of the Files app, like those of FILES. What is
// deeper has the date of the item in the documents that it belongs to; the system
// has that of its installation. An item knows what it stands for: `app`, `track`,
// `sound`, and what there is to see of it: `text`, `picture`, `art`.
export function filesAt(path, options) {
  const at = (name) => (cleanPath(path) === "/" ? `/${name}` : joinPath(path, name));
  return folderAt(path, options)?.map(({ name, kind, icon, count, size, to }) => {
    const place = at(name);
    const known = FILES.find((file) => filePath(file.name) === cleanPath(place));
    if (known) return { ...known, path: place };
    const modified = FILES.find((file) => `${path}/`.startsWith(`${filePath(file.name)}/`))?.modified || (cleanPath(place).startsWith("~") ? "Today" : "Dec 16");
    const more = to ? { to } : {};
    if (kind === "folder") return { name, path: place, kind: "Folder", count, modified, ...more };
    const node = nodeAt(place);
    const facts = node instanceof File ? Object.fromEntries(["app", "track", "sound", "text", "picture", "art"].filter((fact) => node[fact] !== undefined).map((fact) => [fact, node[fact]])) : {};
    return { name, path: place, kind: node?.kind || (name.endsWith(".md") ? "Markdown" : KINDS[icon]), icon: icon === "text" ? "note" : icon, meta: size, modified, ...facts, ...more };
  }) ?? null;
}

// What can be put on paper: pictures and what is written, no starters, programs or devices
export const canPrint = (file) => ["note", "code", "image"].includes(file.icon) && !file.app && !["Program", "Device"].includes(file.kind);

const LINES_ON_PAGE = 48;
const KB_ON_PAGE = 3;
// How many pages it fills: by its lines where the text is known, or else by its size
export function pagesIn({ icon, text, meta }) {
  if (icon === "image") return 1;
  const pages = text === undefined ? (/KB$/.test(meta) ? parseFloat(meta) / KB_ON_PAGE : 1) : text.trimEnd().split("\n").length / LINES_ON_PAGE;
  return Math.max(1, Math.ceil(pages));
}

// The drives as items of the Files app, each a folder with `drive`
export const driveItems = (options) => DRIVES.map((drive) => ({ name: drive.name, path: drive.path, kind: drive.kind, count: folderAt(drive.path, options).length, drive }));

// The drive that something is on
export const driveOf = (path) => DRIVES.filter((drive) => `${fullPath(path)}/`.startsWith(`${drive.path.replace(/\/$/, "")}/`)).toSorted((a, b) => b.path.length - a.path.length)[0];
// The cloud that something is in
export const cloudOf = (path) => CLOUDS.find((cloud) => `${fullPath(path)}/`.startsWith(`${cloud.path}/`));
export const freeSpace = ({ used, size }) => Number((size - used).toFixed(1));

export const isFolderItem = (file) => file?.count !== undefined;
// Which picture of icons.js shows it. The folders that everybody has at home have
// their own, and so does a link to one.
const HOME_FOLDERS = ["Desktop", "Documents", "Downloads", "Music", "Pictures", "Projects", "Public", "Templates", "Videos"];
export const isHomeFolder = (file) => isFolderItem(file) && HOME_FOLDERS.some((name) => cleanPath(file.to || file.path || "") === `~/${name}`);
// In which of them a path lies, itself included: "music" for ~/Music/Demos, or null
export const homeFolderOf = (path) => HOME_FOLDERS.find((name) => path && `${cleanPath(path)}/`.startsWith(`~/${name}/`))?.toLowerCase() ?? null;
export function fileArtName(file) {
  if (file.drive) return file.drive.removable ? "externalDrive" : "drive";
  if (!isFolderItem(file)) return file.icon;
  const own = HOME_FOLDERS.find((name) => cleanPath(file.to || file.path || "") === `~/${name}`);
  if (own) return `${own.toLowerCase()}Folder`;
  return file.count ? "folder" : "emptyFolder";
}

// Folders a person made or got are called by their translated names, as
// xdg-user-dirs does; those of the system and hidden ones by their real names.
export const hasLocalName = (path) => /^~(\/[^.][^/]*)*$/.test(cleanPath(path)) && !cleanPath(path).startsWith("~/Projects/");
