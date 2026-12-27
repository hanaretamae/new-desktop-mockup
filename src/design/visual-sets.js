// Visual Sets: how the system looks, as values that can be exchanged as a whole, in
// the way of the visual styles of other systems. A set is a stylesheet in
// src/design/visual-sets/ that gives every value of SET_PARTS for both themes. styles.css
// only uses them, so neither it nor an app is touched for a new set.
//
// Not the business of a set: the layout and texts of apps, the sizes of text and the
// distances (scale.js), the accent colour and the wallpaper. Icons, the tiles behind them and
// pointers are sets of their own (ICON_SETS in icons.js). Apps of other makers, such as BLOKK, look the same in every set.
//
// To add one: a file with all of SET_PARTS, its design as docs/design/<name>/LOOK.md, what
// the gallery says about it in src/design/design-texts/, and a line in VISUAL_SETS.
import AQUARELLE_TEXTS from "./design-texts/aquarelle.js";
import AURORA_TEXTS from "./design-texts/aurora.js";
import BEVEL_TEXTS from "./design-texts/bevel.js";
import ENAMEL_TEXTS from "./design-texts/enamel.js";
import PEBBLE_TEXTS from "./design-texts/pebble.js";

export const VISUAL_SETS = [
  { id: "aurora", label: "Aurora", waits: "ring", stylesheet: "aurora.css", guide: "docs/design/aurora/LOOK.md", texts: AURORA_TEXTS },
  { id: "pebble", label: "Pebble", waits: "shape", blackBar: true, borderless: true, borderWidth: 1, logo: "shape", stylesheet: "pebble.css", guide: "docs/design/pebble/LOOK.md", texts: PEBBLE_TEXTS, without: ["effects", "shelfTilt"] },
  { id: "enamel", label: "Enamel", borderWidth: 5, waits: "run", stylesheet: "enamel.css", guide: "docs/design/enamel/LOOK.md", texts: ENAMEL_TEXTS, without: ["transparency", "effects", "shelfTilt"], clearBars: true, shelfGround: true, centeredTitle: true, moves: ["fade"], countdown: "sand", logo: "glass" },
  { id: "aquarelle", label: "Aquarelle", borderWidth: 6, waits: "stroke", stylesheet: "aquarelle.css", guide: "docs/design/aquarelle/LOOK.md", texts: AQUARELLE_TEXTS, without: ["transparency", "effects", "shelfTilt"], moves: ["bar", "choice", "fade"], countdown: true, desktopButton: true, logo: "wash" },
  { id: "bevel", label: "Bevel", borderWidth: 6, centeredTitle: true, waits: "stripes", stylesheet: "bevel.css", guide: "docs/design/bevel/LOOK.md", texts: BEVEL_TEXTS, without: ["transparency", "effects", "animations", "shelfTilt"], frames: true, countdown: true, pixelText: true, desktopButton: true, shelfGround: true, logo: "classic" },
];

// What a set decides, by the kind of thing: custom properties without their dashes
export const SET_PARTS = {
  "Pages, sheets and text": ["window-content-bg", "opaque-bg", "opaque-border", "app-tool-bg", "app-card-bg", "app-card-bg-hover", "app-card-border", "app-card-radius", "app-card-shadow", "ink", "ink-muted", "ink-faint", "ink-rgb", "ink-strong-rgb", "fill-rgb"],
  "Corners": ["radius-window", "radius-menu", "radius-surface", "round-line", "round-small", "round-chip", "round-card", "round-panel", "round-sheet", "round-full", "radius-dock"],
  "Glass": ["glass-edge-blur", "glass-lens", "glass-lens-small", "glass-rim", "lg-tint", "lg-alpha", "lg-rim", "lg-rim-strong"],
  "Buttons and knobs": ["button-main", "button-main-shadow", "button-main-ink", "button-plain", "button-plain-shadow", "knob-glass", "knob-shadow"],
  "Fields and what is selected": ["field-bg", "pick-bg", "pick-edge", "pick-ink"],
  "Shadows": ["cast-press", "press-shadow", "cast-lie", "cast-lift", "cast-float", "cast-top", "cast-shape", "cast-shape-float", "lift-edge", "lift-1", "lift-2"],
  "Light under the pointer": ["light-core", "light-rim", "light-size", "light-near", "light-in", "light-out", "light-spread", "light-back"],
  "Halos": ["glow", "sign-light", "level-light"],
  "Picture cards": ["card-moves", "card-block", "card-lean", "card-round", "card-edge", "card-cast", "card-gloss"],
  "Shelves": ["shelf-lean", "shelf-round"],
  "Aurora behind pictures": ["aurora-light", "aurora-top", "aurora-fold", "aurora-pace", "aurora-shafts"],
  "Typefaces": ["font-sans", "font-mono", "font-display"],
  "Weight and manner of words": ["weight-label", "weight-button", "weight-chosen", "weight-strong", "weight-heading", "kicker-case", "kicker-wide"],
  "Window borders": ["border-accent", "border-rest"],
  "Lit edges and blur of glass": ["edge-window", "edge-bar", "edge-panel", "edge-frame", "edge-solid", "edge-small", "edge-picture", "blur-chip", "blur-knob", "blur-panel"],
  "Code": ["code-ink", "code-word", "code-name", "code-text", "code-number"],
  "Title bars": ["titlebar-more", "titlebar-joins", "titlebar-above"],
  "Switches and window buttons": ["switch-light", "switch-top", "switch-bottom", "switch-off-edge", "switch-on-edge", "window-button-size", "window-button-sign", "window-button-gap", "window-button-near", "window-button-under", "window-button-round", "window-button-fill", "window-button-line", "window-button-edge", "window-button-lit-line", "window-button-lit-edge", "window-button-lit-ink"],
  "Panes behind window buttons": ["window-button-border", "window-button-bg", "window-button-ink", "window-button-shadow", "window-button-clear", "window-button-point-bg", "window-button-point-ink", "window-button-point-shadow", "window-button-point-round", "window-button-held-bg", "window-button-held-shadow"],
  "Entries of menus": ["menu-ink", "menu-round", "menu-point-bg", "menu-point-ink", "menu-point-shadow", "menu-held-bg", "menu-held-shadow"],
  "Switcher over a shelf": ["switcher-bg", "switcher-line", "switcher-shadow", "switcher-height", "switcher-room", "switcher-round", "switcher-ink", "switcher-weight", "switcher-cast", "switcher-arrow-bg", "switcher-arrow-ink", "switcher-arrow-shadow", "switcher-arrow-round", "switcher-arrow-height", "switcher-arrow-point-bg", "switcher-arrow-point-shadow", "switcher-arrow-held-bg", "switcher-arrow-held-ink", "switcher-arrow-held-shadow", "switcher-arrow-grow"],
  "Marks to tick": ["check-round", "check-bg", "check-edge", "check-on-bg", "check-on-ink", "check-on-edge"],
  "Edges of fields": ["field-round", "field-edge"],
  "Dialogs": ["dialog-bg", "dialog-round", "dialog-shadow", "dialog-veil", "dialog-head-bg", "dialog-head-ink", "dialog-head-room"],
  "Loading": ["progress-height", "progress-inset", "progress-round", "progress-groove", "progress-edge", "progress-fill", "progress-run", "progress-cast", "progress-fail", "progress-piece", "progress-moves", "progress-shine", "progress-time"],
  "How full something is": ["usage-groove", "usage-edge", "usage-fill"],
  "Light at the end of a bar": ["bar-head", "bar-halo", "bar-spill", "ring-wide", "seek-head", "seek-start", "seek-glow"],
  "Chosen options on a page": ["pick-shadow", "chip-bg", "chip-line", "chip-ink", "chip-shadow"],
  "Colors with a meaning": ["danger", "danger-on-dark", "danger-on-light", "warn", "event-warm", "event-green", "danger-ink", "warn-ink", "event-cool", "event-warm-bg", "event-warm-ink", "event-cool-bg", "event-cool-ink", "event-green-bg", "event-green-ink"],
  "Motion": ["time-change", "ease-change", "time-press", "time-short", "time-move", "time-long", "time-light", "ease-press", "ease-apple", "ease-spring", "enter-window", "enter-workspace", "enter-popup", "enter-menu", "enter-panel", "leave-window"],
  "Launcher, Dynamic Island and the edge to the desktop": ["dock-zoom", "grip", "grip-lit", "grip-glow", "grip-on-bright", "grip-on-bright-lit", "grip-on-bright-glow", "island-bg", "island-ink", "island-line", "island-line-lit", "island-edge", "island-panel", "island-panel-line", "desktop-edge"],
  "Tooltips and waiting rings": ["tooltip-top", "tooltip-bottom", "tooltip-light", "wait-thin", "wait-thick", "wait-top", "wait-bottom", "wait-time", "wait-ink", "wait-head", "wait-bloom"],
  "Screen while the design changes": ["curtain-ground", "curtain-ink", "curtain-sheet", "curtain-sheet-edge", "curtain-round", "curtain-groove", "curtain-groove-edge", "curtain-sign"],
};

let current = VISUAL_SETS[0];

// Says which set is in use; returns whether it is another one than before.
export function useVisualSet(id, sets = VISUAL_SETS) {
  const next = sets.find((set) => set.id === id) ?? VISUAL_SETS[0];
  const changed = next !== current;
  current = next;
  return changed;
}

// The sign on the screen that is shown while another design is drawn: "ring", "shape", "blocks", "stroke" or "stripes"
export const waitsWith = () => current.waits ?? "ring";

// Whether the set in use has something at all that can be switched off in the settings:
// "transparency", "effects", "animations" or "shelfTilt" (`without` lists what it goes without)
export const setHas = (option) => !current.without?.includes(option);

// Whether a set without glass still lets the desktop through its status bar, what lies behind its shelves and its
// launcher (`clearBars`). The switch for transparency in the settings is then for these.
// Whether the status bar is black, with white ink, over a maximized window in every theme (`blackBar`)
export const hasBlackBar = () => Boolean(current.blackBar);
export const hasClearBars = () => Boolean(current.clearBars);

// Whether windows come and go as a frame that jumps from size to size (`frames`, window-frames.js)
export const hasFrames = () => Boolean(current.frames);

// Movements only some sets have (`moves`): "bar", the title bar alone goes between a window and
// its card; "choice", a menu is gone at once and the entry that was chosen fades after it; "fade", the launcher, the Dynamic Island and the permissions fade in
// where they are and do not grow out of their pill.
export const setMoves = (name) => Boolean(current.moves?.includes(name));

// The manner the logo and the name are drawn in (`logo`: "classic" or "wash", classic-logo.js; "glass" or "shape", brand.js), none for
// that of today
export const logoManner = () => current.logo;

// Whether a banner says in figures and with a bar how long it stays (`countdown`), and not with a light on its edge
export const hasCountdown = () => Boolean(current.countdown);
// "sand": the bar stands upright at the end of the banner and runs down, without figures. It rests under the pointer,
// where the banner opens and offers what can be done with it.
export const runsDown = () => current.countdown === "sand";

// Whether the lines in the corner of the desktop are set dot by dot (pixel-font.js): `pixelText`
export const hasPixelText = () => Boolean(current.pixelText);

// Whether the button that shows the desktop has a picture as long as the user has not decided: `desktopButton`
export const hasDesktopButton = () => Boolean(current.desktopButton);

// Whether something lies behind the thumbnails of a shelf as long as the user has not decided: `shelfGround`
export const hasShelfGround = () => Boolean(current.shelfGround);

// Whether windows have a border as long as the user has not decided: not with `borderless`
export const hasBorders = () => !current.borderless;

// How wide it is as long as the user has not decided: `borderWidth`, or the plain one (window-frame.js)
export const designBorder = () => current.borderWidth;

// Whether the title stands in the middle of the title bar as long as the user has not decided: `centeredTitle`
export const hasCenteredTitle = () => Boolean(current.centeredTitle);

// What the Design Gallery says about the design in use
export const designTexts = () => current.texts ?? VISUAL_SETS[0].texts;

export const setAddress = ({ stylesheet }) => new URL(stylesheet, new URL("./visual-sets/", import.meta.url)).href;

export const visualSet = (value) => (VISUAL_SETS.some(({ id }) => id === value) ? value : VISUAL_SETS[0].id);

// Shows a set: `link` is the stylesheet of the one before. The new one is loaded
// beside it, so that there is never a moment without. Resolves to the link that is
// in use afterwards: the old one if the new set cannot be loaded.
export function loadVisualSet(link, set) {
  const address = setAddress(set);
  if (link.href === address) return Promise.resolve(link);
  return new Promise((resolve) => {
    const next = link.cloneNode();
    next.href = address;
    next.dataset.set = set.id;
    next.addEventListener("load", () => {
      link.remove();
      resolve(next);
    }, { once: true });
    next.addEventListener("error", () => {
      next.remove();
      resolve(link);
    }, { once: true });
    link.after(next);
  });
}
