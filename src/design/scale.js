// The sizes of text and symbols, the corners and the times of movement. The last two and
// the shadows are those of the first Visual Set, whose stylesheet has them. There are few, so that things of the same
// rank have the same size everywhere and those of different rank clearly
// differ. styles.css has them as custom properties; tests/scale.test.mjs
// checks that no other sizes are used.

// Text in px, by what it is for
export const TEXT_SIZES = {
  caption: 11, // figures, sections, shortcuts
  note: 12, // notes, the status bar, menus
  body: 13, // rows, buttons, running text
  lead: 15, // what a list or toolbar is about
  heading: 17, // the head of a panel
  title: 22, // the title of a page
  large: 28,
  huge: 34,
  display: 44, // clocks and timers
  poster: 56,
};

// Symbols in px. The smaller one is, the heavier its lines are drawn, so all
// come out about equally strong: [size, width of the lines in a 24px grid].
export const ICON_SIZES = {
  mark: [12, 2.4], // chevrons, close marks
  small: [14, 2.1], // beside text of 11 to 13px
  medium: [18, 1.8], // in buttons and tiles
  large: [22, 1.6], // on their own
};

export const APP_ICON_SIZES = { bar: 18, row: 22, tile: 32, dock: 48 };

// Corners in px, from the smallest things to the largest
export const CORNERS = {
  line: 2, // bars and strokes
  small: 6, // keys, marks, labels inside something
  chip: 9, // what is picked, fields, toolbar buttons
  card: 12, // windows, menus, sheets and cards
  panel: 18, // large tiles and pictures
  sheet: 24, // panels that hold everything else
  full: 999, // buttons
};

// Distances in px, by how much two things belong together. Each is clearly more than
// the one before, so that one sees what belongs to what without lines or frames.
export const DISTANCES = {
  touch: 4, // a title and the line that explains it
  near: 8, // a picture and its words, a heading and what it heads
  apart: 12, // things of the same kind: cards, samples
  part: 24, // another kind of thing: rules and examples, the next heading
};

// Shadows by how high something is above what it lies on (docs/design/aurora/SHADOWS.md):
// [distance below, blur, how dark in the dark theme, in the light theme]
export const SHADOWS = {
  press: [[1, 2, 0.24, 0.12]], // goes down under the finger; entries of a list
  lie: [[1, 2, 0.24, 0.1], [3, 9, 0.18, 0.08]], // buttons, app icons, cards
  lift: [[2, 4, 0.24, 0.1], [9, 24, 0.24, 0.12]], // under the pointer; bars that stand by themselves
  float: [[3, 8, 0.24, 0.1], [14, 36, 0.32, 0.15]], // menus, panels, windows that wait
  top: [[4, 14, 0.28, 0.12], [22, 54, 0.44, 0.2]], // the window in use, what is dragged
};
export const SHADOW_INKS = ["2 8 22", "20 40 80"]; // in the dark and in the light theme

// Times of movement in ms, by what moves
export const TIMES = {
  press: 100, // goes down under the finger
  short: 200, // colours, what appears under the pointer
  move: 340, // something changes its place or size
  long: 500, // something large, or something settles
  light: 900, // light and whole surfaces
};
// Light, scenes, what repeats and apps of other makers have times of their own.
export const OWN_TIMES = /\.bands|run-|shape-|session|player-range|player-seek|music|screen-dim|overview-corner|no-effects|no-animations|\.burger|term-caret|is-typing|code-time|dial-hand|clock-ring|\.is-show-desktop|gallery-notices|blokk|relay|tally|warm-tint|\*/;

// What has sizes of its own: apps of other makers, games, small pictures of
// windows, clipboards and widgets, the round window buttons, and drawings made
// of characters.
export const OWN_SIZES = /blokk|relay|tally|burger|mini-|widget|shelf-card|shelf-caption|clip-(title|preview|source)|win-control|hornfetch|firmware|slab|\.mini\b/;

export const nearest = (sizes, value) => sizes.reduce((best, size) => (Math.abs(size - value) < Math.abs(best - value) ? size : best));
