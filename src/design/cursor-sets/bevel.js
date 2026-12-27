// The Cursor Set Bevel (docs/design/bevel/CURSORS.md). cursor-sets.js puts a set to use.

const LAYERS = {
  black: [["#ffffff", 3.2], ["#000000", 0]],
  white: [["#000000", 3.2], ["#ffffff", 0]],
  contrast: [["#ffffff", 6], ["#000000", 3.2], ["#ffe500", 0]],
};
const BOTH_WAYS = (turn) => ({ spot: [16, 16], turn, strokes: [["M10 15h12v2h-12zM10 10v12l-6-6zM22 10v12l6-6z", 0.4, true]] });
const FINGERS = (tops) => tops.map((top, index) => `M${10 + index * 4} ${top}h2V20h-2z`).join("");
const SHAPES = {
  default: { spot: [7, 4], strokes: [["M8 5V23.5L12.5 19.5L15.5 26.5L18.5 25.2L15.5 18.5H21.5z", 0.4, true]] },
  pointer: { spot: [12, 4], strokes: [["M11 5h3V14h11V22L22 28H13L7 20V17h4z", 0.4, true]], lines: "M14.5 14v5M18.5 14v5M22 14v5" },
  text: { spot: [16, 16], strokes: [["M11 5h4v1h2v-1h4v2h-4v18h4v2h-4v-1h-2v1h-4v-2h4v-18h-4z", 0.4, true]] },
  grab: { spot: [16, 16], strokes: [[`${FINGERS([9, 6, 6, 9])}M10 16h14V22L21 28H13L6 20V17H8L10 19z`, 0.8, true]], lines: "M13 9v8M17 9v8M21 9v8" },
  grabbing: { spot: [16, 16], strokes: [["M10 13h14V22L21 28H13L8 21V18h2z", 0.8, true]], lines: "M13 13v5M17 13v5M21 13v5" },
  "ew-resize": BOTH_WAYS(0),
  "ns-resize": BOTH_WAYS(90),
  "nwse-resize": BOTH_WAYS(45),
  "nesw-resize": BOTH_WAYS(-45),
};
// A large one is only larger: there is no light on it.
export const BEVEL_CURSORS = { shapes: SHAPES, layers: LAYERS, shine: { black: [], white: [], contrast: [] }, line: { cap: "butt", join: "miter", rendering: "crispEdges" } };
