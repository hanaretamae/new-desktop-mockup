// Which app a file is opened with, by its MIME type, and the text it has there.
import { CODE_FILES } from "./code-files.js";
import { FILE_CODE, FILE_TEXTS } from "./file-preview.js";
import { MIME } from "./file-tree.js";
import { cleanPath, isFolderItem } from "./folders.js";
import { t } from "../i18n.js";

const TYPES = Object.fromEntries(Object.entries({
  "text/markdown": "md", "text/plain": "txt", "application/pdf": "pdf", "text/html": "html htm",
  "application/javascript": "js mjs jsx", "application/typescript": "ts tsx", "text/css": "css", "application/json": "json jsonc",
  "image/png": "png", "image/webp": "webp", "image/jpeg": "jpg jpeg", "image/svg+xml": "svg", "video/mp4": "mp4", "video/webm": "webm",
  "audio/flac": "flac", "audio/ogg": "oga ogg", "audio/x-mpegurl": "m3u8",
  "application/zip": "zip", "application/x-compressed-tar": "tgz gz", "application/x-zstd-compressed-tar": "zst", "application/x-7z-compressed": "7z",
}).flatMap(([type, ends]) => ends.split(" ").map((end) => [end, type])));

// The first app that names a type opens it, as in mimeapps.list.
export const appForType = (type) => Object.keys(MIME).find((id) => MIME[id].split(";").includes(type));

// Null for what no app can show: programs, devices, fonts. A text of no known
// type, such as settings, is one for the code editor.
export function appForFile(file) {
  if (isFolderItem(file)) return "files";
  if (file.app) return file.app;
  if (file.track !== undefined || file.sound) return "music";
  const type = TYPES[file.name.match(/.\.([a-z0-9]+)$/i)?.[1].toLowerCase()];
  return (type && appForType(type)) ?? (file.text !== undefined ? appForType("text/x-config") : null);
}

// The lines a file is shown with. Most files of the mockup have only a name and a size.
export function linesOf(file) {
  if (file.text !== undefined) return file.text.replace(/\n$/, "").split("\n");
  const known = FILE_TEXTS[file.name] ?? (FILE_CODE[file.name] ?? CODE_FILES.find(({ name }) => name === file.name)?.code)?.split("\n");
  return known ?? [t("{name} is part of the mockup only by its name.", { name: file.name })];
}

// `list` with `file` at its end, or as it is if that is there already
export const withOpened = (list = [], file) => (list.some(({ path }) => cleanPath(path) === cleanPath(file.path)) ? list : [...list, file]);
