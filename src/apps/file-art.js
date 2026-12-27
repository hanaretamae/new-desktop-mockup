// The icon of one file or folder in the Files app: its thumbnail if there is one, or
// else the drawing of its kind (icons.js) with its extension; a folder shows what is in it.
import { coverUrl } from "../music/covers.js";
import { fileArtName, filesAt, isFolderItem, isHomeFolder } from "./folders.js";
import { MOST_INSIDE, fileArtwork } from "../design/icons.js";
import { TRACKS } from "../music/tracks.js";

// Pictures of the documents, by name, drawn 160 × 100
export const FILE_PICTURES = {
  "sketch.webp": `<path fill="#fbf7ee" d="M0 0h160v100H0z"/><g fill="none" stroke="#4a5568" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M46 20h68v58H46zM46 28h68M14 34l22-5v20l-22-4zM14 56l22 3v18l-22-5zM146 34l-22-5v20l22-4zM146 56l-22 3v18l22-5z"/><path stroke="#9aa6b8" d="M54 38h34M54 44h46M54 50h40M54 60h20v10H54zM80 60h26v10H80z"/><path stroke="#e2703a" d="M22 88c8 5 22 4 30-3m0 0-5 0m5 0-1 5M68 88h40"/></g>`,
  "rim-light.png": `<defs><linearGradient id="fpRimA" x2="1" y2="1"><stop stop-color="#16204a"/><stop offset="1" stop-color="#4a2f78"/></linearGradient><linearGradient id="fpRimB" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#8fe3ff" stop-opacity=".3"/><stop offset="1" stop-color="#ff9ed6"/></linearGradient></defs><path fill="url(#fpRimA)" d="M0 0h160v100H0z"/><circle cx="52" cy="66" r="26" fill="#3aa8f0" opacity=".75"/><circle cx="112" cy="34" r="19" fill="#ff8fc6" opacity=".7"/><rect x="40" y="24" width="80" height="52" rx="14" fill="#fff" fill-opacity=".16" stroke="url(#fpRimB)" stroke-width="2"/><path d="M52 32h34" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`,
  "easing-curves.svg": `<path fill="#f6f9fd" d="M0 0h160v100H0z"/><path d="M24 14v70h112M24 60.5h112M24 37h112M61 14v70M98 14v70" stroke="#d3dde9" fill="none"/><g fill="none" stroke-width="2.6" stroke-linecap="round"><path stroke="#3b7be0" d="M24 84C38 20 60 16 136 16"/><path stroke="#ef7868" d="M24 84C70 84 90 16 136 16"/><path stroke="#46b98a" d="M24 84 136 16"/></g><g fill="#fff" stroke="#4a5568" stroke-width="1.4"><circle cx="24" cy="84" r="3"/><circle cx="136" cy="16" r="3"/></g>`,
};

// "MD" for "brief.md"; "" for none, for hidden files such as ".profile", and for what is
// only a number, as in "libc.so.6"
export function extensionOf(name) {
  const [, extension = ""] = name.match(/^.+\.([a-z0-9]{1,8})$/i) || [];
  return /[a-z]/i.test(extension) ? extension.toUpperCase() : "";
}

// { photo }, the markup of a picture, or { cover }, the address of one; null for neither
export function thumbnailOf(file) {
  const photo = file.picture || (Object.hasOwn(FILE_PICTURES, file.name) && FILE_PICTURES[file.name]);
  if (photo) return { photo };
  const track = TRACKS[file.track];
  return track ? { cover: addressOf(coverUrl(track.cover)) } : null;
}
const addressOf = (value) => value.replace(/^url\((['"]?)(.*)\1\)$/s, "$2").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// What looks out of a folder: files before folders, and one of each kind before a
// second. Undefined for what is no folder, [] for one that is shown closed: an empty
// one, and those everybody has at home, which have a sign.
export function artInside(file, options) {
  if (!isFolderItem(file)) return undefined;
  if (!file.count || isHomeFolder(file)) return [];
  const items = filesAt(file.to || file.path || "", options) || [];
  const files = items.filter((item) => !isFolderItem(item));
  const things = (files.length ? files : items).map((item) => (isFolderItem(item) ? { name: "folder" } : { name: fileArtName(item), item }));
  if (!things.length) return Array.from({ length: Math.min(file.count, MOST_INSIDE) }, () => ({ name: "file" }));
  const isFirst = ({ name }, index) => things.findIndex((thing) => thing.name === name) === index;
  const chosen = [...things.filter(isFirst), ...things.filter((thing, index) => !isFirst(thing, index))].slice(0, MOST_INSIDE);
  return chosen.map(({ name, item }) => ({ name, ...(item && thumbnailOf(item)) }));
}

export const fileIcon = (file, options) => fileArtwork(fileArtName(file), file.drive ? undefined
  : isFolderItem(file) ? { inside: artInside(file, options) } : thumbnailOf(file) || { label: extensionOf(file.name) });
