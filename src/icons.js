// Puts the icons to use: symbols in one ink, app icons, and files and folders. What
// they look like is an Icon Set, which can be exchanged as a whole and does not depend
// on the Visual Set (visual-sets.js).
//
// To add one: a module in src/icon-sets/, its design as docs/design/<name>/ICONS.md, and a line in ICON_SETS. What a set does not
// draw, such as the icons of other makers' apps, is taken from the first.
import { APP_ICON_ART, FILE_ART, ICONS, LINE, POINTERS, SEATS, TILE } from "./icon-sets/aurora.js";
import { AQUARELLE_ICONS } from "./icon-sets/aquarelle.js";
import { BEVEL_ICONS } from "./icon-sets/bevel.js";
import { ENAMEL_ICONS } from "./icon-sets/enamel.js";
import { PEBBLE_ICONS } from "./icon-sets/pebble.js";

export { FILE_ART, ICONS, MELTS, MOST_INSIDE, SEATS, TAB_END, cast } from "./icon-sets/aurora.js";

// `symbols`: markup by name; `apps` and `files`: functions that draw with an id for
// their definitions, `files` also with what is known about the file (file-art.js); `places`: the places in the sidebar of Files, if not as symbols; `users`: pictures of the users, which fill the frame;
// `seats`: where the symbols of apps sit, [x, y, size]; `line`: how symbols are drawn
export const ICON_SETS = [
  { id: "aurora", label: "Aurora", guide: "docs/design/aurora/ICONS.md", symbols: ICONS, apps: APP_ICON_ART, seats: SEATS, files: FILE_ART, tile: TILE, pointers: POINTERS, line: LINE },
  { id: "pebble", label: "Pebble", guide: "docs/design/pebble/ICONS.md", ...PEBBLE_ICONS },
  { id: "enamel", label: "Enamel", guide: "docs/design/enamel/ICONS.md", ...ENAMEL_ICONS },
  { id: "aquarelle", label: "Aquarelle", guide: "docs/design/aquarelle/ICONS.md", ...AQUARELLE_ICONS },
  { id: "bevel", label: "Bevel", guide: "docs/design/bevel/ICONS.md", ...BEVEL_ICONS },
];
let current = ICON_SETS[0];

export const iconSet = (value) => (ICON_SETS.some(({ id }) => id === value) ? value : ICON_SETS[0].id);

// Returns whether it is another one than before: then everything has to be drawn again.
export function useIconSet(id, sets = ICON_SETS) {
  const next = sets.find((set) => set.id === id) ?? ICON_SETS[0];
  const changed = next !== current;
  current = next;
  return changed;
}

// `set` is another one than that in use, for a picture of it.
const drawn = (kind, name, set = current) => [set, ICON_SETS[0]].find((set) => Object.hasOwn(set[kind] ?? {}, name))?.[kind][name];

// App icons in one hue, that of the accent colour, if the set has them (`oneHue`, as `apps`)
let oneHue = false;
export const useOneHue = (on) => { oneHue = on; };
export const hasOneHue = (set = current) => Boolean(set.oneHue);

let appIconSequence = 0;

export function appIconArtwork(appId, fallbackGlyph = "window", set) {
  // The picture of a set shows it in its colours.
  const plain = !set && oneHue && current.oneHue?.[appId];
  const draw = plain || drawn("apps", appId, set);
  if (!draw) return svgIcon(fallbackGlyph, "", set);

  appIconSequence += 1;
  const id = `app-icon-${appId}-${appIconSequence}`;
  const art = draw(id);
  const [x, y, size] = (plain ? [0, 0, 0.94] : drawn("seats", appId, set)) ?? [0, 0, 1];
  const from = set ?? current;
  // `whole`: the icons of the set are the tile themselves and fill it.
  const whole = from.whole && (plain || Object.hasOwn(from.apps, appId)) ? " is-whole" : "";
  return `<svg class="icon app-glyph app-glyph-${appId}${whole}" data-app-glyph="${appId}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><g transform="translate(${12 + x} ${12 + y}) scale(${(1.18 * size).toFixed(3)}) translate(-12 -12)">${art}</g></svg>`;
}

export function svgIcon(name, className = "", set) {
  const inner = drawn("symbols", name, set) || ICONS.window;
  const { width, cap, join, rendering } = { ...LINE, ...(set ?? current).line };
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="${join}"${rendering ? ` shape-rendering="${rendering}"` : ""} aria-hidden="true">${inner}</svg>`;
}

// A symbol on the status bar: a small picture of 16 by 16 dots where the set has one, with room of a dot around it
export function barIcon(name, set) {
  const art = (set ?? current).signs?.[name];
  return art ? `<svg class="icon bar-sign" viewBox="-1 -1 18 18" shape-rendering="crispEdges" aria-hidden="true">${art}</svg>` : svgIcon(name, "", set);
}

// The picture of a user, if the set has its own (avatars.js)
export const userArt = (id, set) => drawn("users", id, set);

let placeSequence = 0;
// A place in the sidebar of Files: in colour where the set draws places, else its symbol
export function placeIcon(id, symbol, set = current) {
  const draw = set.places?.[id];
  if (!draw) return svgIcon(symbol, "", set);
  placeSequence += 1;
  return `<svg class="icon place-art" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${draw(`place-${id}-${placeSequence}`)}</svg>`;
}

let fileArtSequence = 0;
// What is known about the one file or folder (file-art.js): `photo`, `cover` or `label`
// of a file, `inside` of a folder; without `inside` it has the usual things in it.
export function fileArtwork(icon, facts, set) {
  const name = drawn("files", icon, set) ? icon : "file";
  fileArtSequence += 1;
  return `<svg class="file-art" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${drawn("files", name, set)(`file-art-${name}-${fileArtSequence}`, facts)}</svg>`;
}

// The tile behind an app icon, as the custom properties styles.css uses. What a set
// leaves out is as in the first.
export function tileValues(set = current) {
  const [first] = ICON_SETS;
  const round = set.tile?.round ?? first.tile.round;
  // `seat`: what the icon lies on below a thumbnail on a shelf, where a set without a tile needs a ground as well
  const values = { "--tile-round": round, "--tile-seat-round": set.tile?.seatRound ?? round };
  for (const tone of ["light", "dark"]) {
    const tile = { ...first.tile[tone], ...set.tile?.[tone] };
    for (const [part, value] of Object.entries({ seat: tile.bg, "seat-edge": tile.edge, ...tile })) values[`--tile-${tone}-${part}`] = value;
  }
  return values;
}

// The pointers: their shapes, the layers of each look, the colour of a `facet` that is turned away from the light, the gloss
// of a large one, and in `line` how they are drawn, the look the set has of its own (`own`) and the shadow (`cast`)
export const pointerPart = (part, name, set = current) => set.pointers?.[part]?.[name] ?? ICON_SETS[0].pointers[part][name];
export const POINTER_KINDS = Object.keys(ICON_SETS[0].pointers.shapes);
