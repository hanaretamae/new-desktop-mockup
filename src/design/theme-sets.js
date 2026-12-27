// Theme Sets: which sets belong together as one design, and the wallpaper made for it.
// Choosing one in the settings chooses all of them at once; afterwards each can still be
// exchanged alone. What is in use is saved set by set in the files of the settings
// (config.js), so a Theme Set is never saved itself: it is in use when all its parts are.
//
// Not part of it, as they belong to the user: the theme (light or dark), the accent
// colour, and the wallpapers of the sign-in and the lock screen.
//
// To add one: a line here with an id of each kind of set, and a row in docs/design/README.md.
export const THEME_SETS = [
  { id: "aurora", label: "Aurora", sets: { visual: "aurora", icon: "aurora", cursor: "aurora", sound: "aurora", boot: "aurora", login: "aurora", lock: "aurora" }, wallpaper: "bloom" },
  { id: "pebble", label: "Pebble", sets: { visual: "pebble", icon: "pebble", cursor: "pebble", sound: "pebble", boot: "pebble", login: "pebble", lock: "pebble" }, wallpaper: "pebbles" },
  { id: "enamel", label: "Enamel", sets: { visual: "enamel", icon: "enamel", cursor: "enamel", sound: "enamel", boot: "enamel", login: "enamel", lock: "enamel" }, wallpaper: "stage" },
  { id: "aquarelle", label: "Aquarelle", sets: { visual: "aquarelle", icon: "aquarelle", cursor: "aquarelle", sound: "aquarelle", boot: "aquarelle", login: "aquarelle", lock: "aquarelle" }, wallpaper: "wash" },
  { id: "bevel", label: "Bevel", sets: { visual: "bevel", icon: "bevel", cursor: "bevel", sound: "bevel", boot: "bevel", login: "bevel", lock: "bevel" }, wallpaper: "weave" },
];

// The side of the screen the status bar of a design is at: `barSide` in its line above, "top" without one. What a
// design draws on one side of the bar turns with it (`--bar-out` in styles.css). The bar itself lies at the top so far.
export const BAR_SIDES = ["top", "bottom", "left", "right"];
export const barSideOf = (visual, sets = THEME_SETS) => {
  const side = sets.find((set) => set.sets.visual === visual)?.barSide;
  return BAR_SIDES.includes(side) ? side : BAR_SIDES[0];
};

export const SET_KINDS = Object.keys(THEME_SETS[0].sets);

// Which one is in use, if its sets are; the wallpaper may be another one. `used` has the
// id of the set of each kind.
export const themeSetOf = (used) => THEME_SETS.find(({ sets }) => SET_KINDS.every((kind) => sets[kind] === used[kind]))?.id ?? null;
