// What a user has marked in the Files app: the favorites in its sidebar, the tags, and which files have them.
// Everything here takes the marks and returns new ones; main.js keeps and shows them.
import { FILES, FILE_TAGS, FILE_VIEWS } from "../data.js";
import { cleanPath, filePath, filesAt } from "./folders.js";

const FAVORITES = "Favorites";
const PLACES = FILE_VIEWS.filter(({ group }) => group === FAVORITES);
export const TAG_COLORS = ["#ff9270", "#ffb35c", "#ffd166", "#7fd08a", "#5cc8c2", "#8fb8ff", "#c39bff", "#ff9ac0"];
export const TAG_LENGTH = 24;

// `favorites`: ids of FILE_VIEWS and paths, in their order; `tags`: { id, label, color }, `own` if the user made it;
// `tagged`: the tags of a file by its path, for those that differ from FILES
export const fileMarksDefaults = () => ({ favorites: PLACES.map(({ id }) => id), tags: FILE_TAGS.map((tag) => ({ ...tag })), tagged: {} });

const isPlace = (id) => PLACES.some((place) => place.id === id);
const nameOf = (path) => (path === "/" ? "/" : path.split("/").at(-1));

// The favorites as entries of the sidebar. What the user added has its own name, which is not translated unless it is
// that of a folder everybody has.
export const favoriteViews = ({ favorites }) => favorites.map((id) => PLACES.find((place) => place.id === id) ?? { id, group: FAVORITES, label: nameOf(id), icon: "folder", path: id });
// Those the system came with that are not there any more
export const missingPlaces = ({ favorites }) => PLACES.filter(({ id }) => !favorites.includes(id));

const favoriteId = (path) => PLACES.find((place) => place.path && place.path === cleanPath(path))?.id ?? cleanPath(path);
export const isFavorite = ({ favorites }, path) => favorites.includes(favoriteId(path));

export function addFavorite(marks, target) {
  const id = isPlace(target) ? target : favoriteId(target);
  return !id || marks.favorites.includes(id) ? marks : { ...marks, favorites: [...marks.favorites, id] };
}

export function removeFavorite(marks, target) {
  const id = isPlace(target) ? target : favoriteId(target);
  return { ...marks, favorites: marks.favorites.filter((entry) => entry !== id) };
}

const plain = (text) => String(text).normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
export const tagNamed = ({ tags }, label) => tags.find((tag) => plain(tag.label) === plain(label));

// A name that is there already makes no second tag.
export function addTag(marks, label, color = TAG_COLORS[0]) {
  const name = String(label).trim().replace(/\s+/g, " ").slice(0, TAG_LENGTH);
  if (!name || tagNamed(marks, name)) return marks;
  const last = Math.max(0, ...marks.tags.map(({ id }) => Number(id.match(/^tag-(\d+)$/)?.[1] ?? 0)));
  return { ...marks, tags: [...marks.tags, { id: `tag-${last + 1}`, label: name, color: TAG_COLORS.includes(color) ? color : TAG_COLORS[0], own: true }] };
}

// Its files lose it too, so that a later tag does not get them.
export function removeTag(marks, id) {
  const tagged = Object.fromEntries(Object.entries(marks.tagged).map(([path, ids]) => [path, ids.filter((tag) => tag !== id)]));
  return { ...marks, tags: marks.tags.filter((tag) => tag.id !== id), tagged };
}

const first = (path) => FILES.find((file) => filePath(file.name) === path)?.tags ?? [];
export function tagsOf(marks, path) {
  const ids = marks.tagged[cleanPath(path)] ?? first(cleanPath(path));
  return marks.tags.filter(({ id }) => ids.includes(id));
}

export function toggleTag(marks, path, id) {
  const ids = tagsOf(marks, path).map((tag) => tag.id);
  return { ...marks, tagged: { ...marks.tagged, [cleanPath(path)]: ids.includes(id) ? ids.filter((tag) => tag !== id) : [...ids, id] } };
}

const fileAt = (path) => filesAt(path.slice(0, path.lastIndexOf("/")) || "/", { hidden: true })?.find((file) => cleanPath(file.path) === path);

// All files with a tag, wherever they are. Two of the same name are told apart by `key`.
export function taggedFiles(marks, id) {
  const paths = [...new Set([...FILES.map(({ name }) => filePath(name)), ...Object.keys(marks.tagged)])];
  const names = new Set();
  return paths.filter((path) => tagsOf(marks, path).some((tag) => tag.id === id)).map(fileAt).filter(Boolean).map((file) => {
    const twice = names.has(file.name);
    names.add(file.name);
    return twice ? { ...file, key: file.path } : file;
  });
}

// What was stored, without what cannot be right
export function restoreFileMarks(stored) {
  const start = fileMarksDefaults();
  if (!stored || typeof stored !== "object") return start;
  const texts = (list) => (Array.isArray(list) ? [...new Set(list.filter((entry) => typeof entry === "string"))] : null);
  const favorites = texts(stored.favorites)?.filter((id) => isPlace(id) || (/^[~/]/.test(id) && cleanPath(id) === id)) ?? start.favorites;
  const tags = Array.isArray(stored.tags) ? stored.tags.flatMap((tag) => {
    const known = FILE_TAGS.find(({ id }) => id === tag?.id);
    if (known) return [{ ...known }];
    return /^tag-\d+$/.test(tag?.id) && typeof tag.label === "string" && tag.label.trim() && TAG_COLORS.includes(tag.color) ? [{ id: tag.id, label: tag.label.trim().slice(0, TAG_LENGTH), color: tag.color, own: true }] : [];
  }).filter((tag, index, all) => all.findIndex(({ id }) => id === tag.id) === index) : start.tags;
  const tagged = Object.fromEntries(Object.entries(stored.tagged && typeof stored.tagged === "object" ? stored.tagged : {}).filter(([path, ids]) => cleanPath(path) === path && texts(ids)).map(([path, ids]) => [path, texts(ids).filter((id) => tags.some((tag) => tag.id === id))]));
  return { favorites, tags, tagged };
}
