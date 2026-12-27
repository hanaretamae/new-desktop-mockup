// The Cursor Set Enamel (docs/design/enamel/CURSORS.md). cursor-sets.js puts a set to use.
import { bothWays, closedHand, linkHand, openHand } from "./shapes.js";

// The arrow with a tail of those years, white with a thin deep blue line. Its side that is turned away from the light
// is pale blue, and it floats a little above everything.
export const ENAMEL_CURSORS = {
  shapes: {
    default: { spot: [8, 4], strokes: [["M8.500 4.500v18.700l4.500-4.100 3.100 7.200 3.300-1.400-3.100-7h5.900z", 0.6, true]], facet: "M9 5.700 21.200 17.500h-5.600l3.100 7-1.300.5-3.700-8.700z" },
    pointer: linkHand(0.6),
    text: { spot: [16, 16], strokes: [["M12.300 5.600h2.500l1.200 1.100 1.200-1.100h2.500M12.300 26.400h2.500l1.200-1.100 1.200 1.100h2.500M16 6.700v18.600", 1.5]] },
    grab: openHand(3.1),
    grabbing: closedHand(3.1),
    ...bothWays([["M4.800 16l5.700-5.500v3.700h11v-3.700l5.700 5.500-5.700 5.500v-3.700h-11v3.700z", 0.6, true]]),
  },
  layers: { black: [["#ffffff", 2.2], ["#17305f", 0]], white: [["#12305f", 2.2], ["#ffffff", 0]], contrast: [["#ffffff", 5.6], ["#000000", 2.8], ["#ffe500", 0]] },
  facet: { black: "#3c62a6", white: "#c4d9f6" },
  line: { cap: "round", join: "round", own: "white", cast: "drop-shadow(1.500px 1.800px 1px rgb(4 14 44 / 0.42))" },
};
