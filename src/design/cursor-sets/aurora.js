// The first Cursor Set, Aurora: bold round strokes with the light of a drop of gel (docs/design/aurora/CURSORS.md).
// What the parts are is said in cursor-sets.js; what another set does not draw is taken from here.

// From the outside in: colour and how far it stands out over the body
const LAYERS = {
  black: [["#ffffff", 3.6], ["#0b0d12", 0]],
  white: [["#0b0d12", 3.6], ["#ffffff", 0]],
  contrast: [["#ffffff", 6.4], ["#000000", 3.6], ["#ffe500", 0]],
};

// Strokes on a grid of 32: path, width, and whether it is filled as well.
// `spot` is the point that points, `lines` part the fingers.
const PALM = ["M10.6 16.5h12.2v4.3c0 3.1-2.1 5.2-5.1 5.2h-2.3c-2.3 0-3.6-1.1-4.8-3.1z", 3, true];
const DOUBLE = (turn) => ({ spot: [16, 16], turn, strokes: [["M9 16h14M12.2 11.2 7.4 16l4.8 4.8M19.8 11.2l4.8 4.8-4.8 4.8", 3.4]] });
const SHAPES = {
  // The usual angle: the left edge upright, the other at 45 degrees
  default: { spot: [8, 5], strokes: [["M9 6.4V24.4L14.2 19.3H21.9z", 3.2, true]] },
  pointer: { spot: [12, 5], strokes: [["M12 7.5V19", 4.8], ["M17.2 14.5v4M22 15.8v3", 4.4], ["M11.8 23 7.8 18.6", 4], ["M11.6 18h12v3.2c0 3.1-2 5-5 5h-2.2c-2.3 0-3.7-1-4.8-3z", 2.6, true]], lines: "M14.6 16v3.6M19.6 16.6v3.2" },
  text: { spot: [16, 16], strokes: [["M16 8.5v15M11.8 6.2c2.4 0 4.200.8 4.2 2.6 0-1.8 1.8-2.6 4.2-2.6M11.8 25.8c2.4 0 4.2-.8 4.2-2.6 0 1.8 1.8 2.6 4.2 2.6", 2.6]] },
  grab: { spot: [16, 16], strokes: [["M10.6 11v7M14.7 8.5v9M18.8 8.5v9M22.9 11v7", 3.6], ["M10.4 22.6 6.6 18.8", 3.8], PALM], lines: "M12.65 11.5v6.5M16.75 9.5v8.5M20.85 11.5v6.5" },
  grabbing: { spot: [16, 16], strokes: [["M10.6 15v3M14.7 13.8v4M18.8 13.8v4M22.9 15v3", 3.6], ["M10.4 21.5 8.6 19.4", 3.8], PALM], lines: "M12.65 14.8v3M16.75 14.6v3.2M20.85 14.8v3" },
  "ew-resize": DOUBLE(0),
  "ns-resize": DOUBLE(90),
  "nwse-resize": DOUBLE(45),
  "nesw-resize": DOUBLE(-45),
};
// While a pointer is large: colour and strength of the light on it, and its glow
const SHINE = { black: ["#ffffff", 0.62, "#6f9dff"], white: ["#ffffff", 0.95, "#7fb2ff"], contrast: ["#ffffff", 0.85, "#ff9d00"] };
export const CURSORS = { shapes: SHAPES, layers: LAYERS, shine: SHINE, facet: {}, line: { cap: "round", join: "round", own: "black" } };
