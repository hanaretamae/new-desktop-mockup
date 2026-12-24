// Title bar and border of the windows, as set in Settings › Windows. The
// colours work as in the window managers of Linux: one for the window that has
// the focus, one for all others.

export const TITLEBAR_SIZE = { min: 28, max: 56 };
export const BORDER_WIDTH = { min: 1, max: 12 };
// "glass" is the glass of the window itself.
export const BORDER_STYLES = [["glass", "Glass"], ["accent", "Accent color"], ["custom", "Own colors"]];

// Where the window buttons are: those at the left end of the bar, a stroke, those at the
// right end, each side from left to right; one that is not named is left out. It is the same in every design.
export const WINDOW_BUTTONS = ["close", "minimize", "maximize"];
export const BUTTON_LAYOUTS = [["close minimize maximize |", "Left"], ["| minimize maximize close", "Right"], ["close | maximize minimize", "Both ends"]];
// "auto" puts the title in the middle when there are buttons at both ends.
export const TITLE_PLACES = [["auto", "Automatic"], ["start", "Left"], ["center", "Center"], ["end", "Right"]];

export const buttonGroups = (layout) => layout.split("|").map((side) => side.split(/[\s,]+/).filter(Boolean));
const layoutOf = ([left, right]) => `${left.join(" ")} | ${right.join(" ")}`.trim();

// The same layout written the one way it is kept; null with a button twice or an unknown one
export function readLayout(text) {
  const groups = typeof text === "string" ? buttonGroups(text) : [];
  return groups.length === 2 && groups.flat().every((name, index, all) => WINDOW_BUTTONS.includes(name) && all.indexOf(name) === index) ? layoutOf(groups) : null;
}

// Both ends, and the buttons that are left out
export const layoutGroups = (layout) => {
  const groups = buttonGroups(layout);
  return [...groups, WINDOW_BUTTONS.filter((name) => !groups.flat().includes(name))];
};

export const removeButton = (layout, name) => layoutOf(buttonGroups(layout).map((names) => names.filter((other) => other !== name)));

// The layout with one button at another place: `side` 0 or 1, `index` among the others there
export function moveButton(layout, name, side, index) {
  const groups = buttonGroups(layout).map((names) => names.filter((other) => other !== name));
  groups[side].splice(index, 0, name);
  return layoutOf(groups);
}

// Where a button belongs that is held at `x`. `others`: [name, middle] of the rest;
// `middle`: that of the bar, where one side ends and the other begins
export function dropButton(layout, name, x, others, middle) {
  const side = x < middle ? 0 : 1;
  const there = buttonGroups(layout)[side];
  return moveButton(layout, name, side, others.filter(([other, at]) => there.includes(other) && at < x).length);
}

// One place on, to the other end after the last one of a side. One that was left out returns:
// to the left end for a step to the left, to the right end for one to the right.
export function stepButton(layout, name, by) {
  const groups = buttonGroups(layout);
  if (!groups.flat().includes(name)) return moveButton(layout, name, by < 0 ? 0 : 1, groups[by < 0 ? 0 : 1].length);
  const side = groups[0].includes(name) ? 0 : 1;
  const to = groups[side].indexOf(name) + by;
  if (to >= 0 && to < groups[side].length) return moveButton(layout, name, side, to);
  if (side === (by > 0 ? 1 : 0)) return layout;
  return moveButton(layout, name, 1 - side, by > 0 ? 0 : groups[1 - side].length);
}

// "start", "center" or "end"
export const titleAt = (frame, layout) => (frame.titlePlace !== "auto" ? frame.titlePlace : buttonGroups(layout).every((names) => names.length) ? "center" : "start");

const TITLE_STEPS = ["start", "center", "end"];
// Where the title goes that is held at `x`: each place has a third of the bar.
export const dropTitle = (x, { left, width }) => TITLE_STEPS[Math.min(2, Math.max(0, Math.floor(((x - left) / width) * 3)))];
export const stepTitle = (place, by) => TITLE_STEPS[Math.min(2, Math.max(0, TITLE_STEPS.indexOf(place) + by))];

export const defaultFrame = () => ({ buttons: BUTTON_LAYOUTS[0][0], titlePlace: "auto", titlebar: true, titlebarSize: 38, border: true, borderWidth: 4, borderStyle: "glass", focusedColor: "#3d8bff", otherColor: "#7d8799" });

const inRange = (value, { min, max }, fallback) => (Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback);
const color = (value, fallback) => (/^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback);

export function normalizeFrame(stored) {
  const base = defaultFrame();
  const from = stored && typeof stored === "object" ? stored : {};
  return {
    buttons: readLayout(from.buttons) ?? base.buttons,
    titlePlace: TITLE_PLACES.some(([id]) => id === from.titlePlace) ? from.titlePlace : base.titlePlace,
    titlebar: from.titlebar !== false,
    titlebarSize: inRange(from.titlebarSize, TITLEBAR_SIZE, base.titlebarSize),
    border: from.border !== false,
    borderWidth: inRange(from.borderWidth, BORDER_WIDTH, base.borderWidth),
    borderStyle: BORDER_STYLES.some(([id]) => id === from.borderStyle) ? from.borderStyle : base.borderStyle,
    focusedColor: color(from.focusedColor, base.focusedColor),
    otherColor: color(from.otherColor, base.otherColor),
  };
}

// Whether a setting has an effect with the others as they are
export function frameSettingWorks(frame, name) {
  if (name === "titlebarSize" || name === "titlePlace") return frame.titlebar;
  if (name === "borderWidth" || name === "borderStyle") return frame.border;
  if (name === "focusedColor" || name === "otherColor") return frame.border && frame.borderStyle === "custom";
  return true;
}

// The custom properties the stylesheet draws the windows with
export function frameProperties(frame) {
  const custom = frame.borderStyle === "custom";
  return {
    "--titlebar-size": `${frame.titlebarSize}px`,
    "--window-border": `${frame.border ? frame.borderWidth : 0}px`,
    "--border-focused": custom ? frame.focusedColor : "var(--system-accent)",
    "--border-other": custom ? frame.otherColor : "color-mix(in srgb, var(--system-accent) 22%, #8b93a3)",
  };
}
