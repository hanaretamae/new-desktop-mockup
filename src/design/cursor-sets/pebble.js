// The Cursor Set Pebble (docs/design/pebble/CURSORS.md). cursor-sets.js puts a set to use.
import { bothWays, linkHand } from "./shapes.js";

// A pebble with a point: no tail, every corner round, and as few parts as a sign can have
export const PEBBLE_CURSORS = {
  shapes: {
    default: { spot: [8, 5], strokes: [["M9.500 7 23 13.500l-6.200 2.600-2.700 6.300z", 3.4, true]] },
    pointer: linkHand(1.8, false),
    text: { spot: [16, 16], strokes: [["M16 7.500v17", 3.4]] },
    ...bothWays([["M10.500 12.300 6.900 16l3.600 3.700zM21.500 12.300l3.600 3.700-3.600 3.700z", 2.8, true]]),
  },
  layers: { black: [["#ffffff", 3.2], ["#1d1b20", 0]], white: [["#1d1b20", 3.2], ["#ffffff", 0]], contrast: [["#ffffff", 5.6], ["#000000", 2.8], ["#ffe500", 0]] },
  shine: { black: [], white: [], contrast: [] },
};
