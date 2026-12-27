// The cursors of the system as sets that can be exchanged as a whole. They depend neither on the Icon Set nor on the
// Visual Set; pointer.js draws from the one in use. Which look a set is seen in (black, white, high contrast), its size
// and that it grows when shaken belong to the user (Settings › Pointer).
//
// `shapes`: by the names of CSS, strokes on a grid of 32 as [path, width, whether it is filled], with the point that points
// (`spot`), `lines` between the fingers and a `facet` that is turned away from the light; `layers`: the colours of each look
// from the outside in, with how far each stands out; `facet`: its colour in each look; `shine`: the light on a large one;
// `line`: how it is drawn, the look the set has of its own (`own`) and its shadow (`cast`).
//
// To add one: a module in src/design/cursor-sets/, its design as docs/design/<name>/CURSORS.md, and a line in CURSOR_SETS. What a
// set does not draw is taken from the first.
import { AQUARELLE_CURSORS } from "./cursor-sets/aquarelle.js";
import { CURSORS } from "./cursor-sets/aurora.js";
import { BEVEL_CURSORS } from "./cursor-sets/bevel.js";
import { ENAMEL_CURSORS } from "./cursor-sets/enamel.js";
import { PEBBLE_CURSORS } from "./cursor-sets/pebble.js";

export const CURSOR_SETS = [
  { id: "aurora", label: "Aurora", guide: "docs/design/aurora/CURSORS.md", ...CURSORS },
  { id: "pebble", label: "Pebble", guide: "docs/design/pebble/CURSORS.md", ...PEBBLE_CURSORS },
  { id: "enamel", label: "Enamel", guide: "docs/design/enamel/CURSORS.md", ...ENAMEL_CURSORS },
  { id: "aquarelle", label: "Aquarelle", guide: "docs/design/aquarelle/CURSORS.md", ...AQUARELLE_CURSORS },
  { id: "bevel", label: "Bevel", guide: "docs/design/bevel/CURSORS.md", ...BEVEL_CURSORS },
];
let current = CURSOR_SETS[0];

export const cursorSet = (value) => (CURSOR_SETS.some(({ id }) => id === value) ? value : CURSOR_SETS[0].id);

export function useCursorSet(id, sets = CURSOR_SETS) {
  current = sets.find((set) => set.id === id) ?? CURSOR_SETS[0];
}

// One part of a set: that in use, or `set`
export const cursorPart = (part, name, set = current) => set[part]?.[name] ?? CURSOR_SETS[0][part][name];
export const POINTER_KINDS = Object.keys(CURSOR_SETS[0].shapes);
