// The Cursor Set Aquarelle (docs/design/aquarelle/CURSORS.md). cursor-sets.js puts a set to use.
import { bothWays, closedHand, linkHand, openHand } from "./shapes.js";

// A flat arrow with a tail, white in a line of the one blue: no light on it and no shadow below it
export const AQUARELLE_CURSORS = {
  shapes: {
    default: { spot: [8, 4], strokes: [["M8.700 5v18l4.500-3.900 3.300 7.100 2.600-1.200-3.200-7h5.700z", 0.8, true]] },
    pointer: linkHand(0.8, false),
    text: { spot: [16, 16], strokes: [["M12.500 6h7M12.500 26h7M16 6v20", 1.7]] },
    grab: openHand(3.300),
    grabbing: closedHand(3.300),
    ...bothWays([["M6.500 16h19M11 11.300 6.300 16l4.700 4.700M21 11.300l4.700 4.700-4.700 4.700", 2.1]]),
  },
  layers: { black: [["#ffffff", 3.2], ["#1d4c9c", 0]], white: [["#1d4c9c", 3.2], ["#ffffff", 0]], contrast: [["#ffffff", 5.6], ["#000000", 2.8], ["#ffe500", 0]] },
  line: { cap: "round", join: "miter", own: "white" },
};
