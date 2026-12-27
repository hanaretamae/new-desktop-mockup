// Shapes of cursors that several Cursor Sets share, on a grid of 32 as in aurora.js: strokes of
// [path, width, whether it is filled], the point that points (`spot`), `lines` between the fingers, and `facet`,
// the part of a shape that is turned away from the light.
const FINGER = "M12.200 5.200c1.100 0 1.900.8 1.900 1.900v6.300c2.600-.5 9.300.6 9.900 3.100.5 2.400-.5 5.300-1.500 7.100V27H12.800v-2.200C10.600 22.600 8.200 19.600 7.300 17.600c-.7-1.700 1.300-2.700 2.500-1.300l.5.7V7.100c0-1.100.8-1.900 1.900-1.900z";
const palm = (width) => ["M10.300 16.300h11.900v4.700c0 3.100-2 5-5 5h-2.200c-2.200 0-3.500-1.100-4.700-3.100z", width, true];

// One finger stretched out; with `lines` the others can be told apart
export const linkHand = (width, lines = true) => ({ spot: [12, 5], strokes: [[FINGER, width, true]], ...(lines && { lines: "M14.100 13.800v3.500M17.400 14.100v3.200M20.700 14.700v2.700" }), facet: "M23.300 17.200c.2 2.300-.7 4.500-1.600 6.200v2.900h-3.200v-3.300c1.700-1 3-3 3.400-6.200z" });
export const openHand = (width) => ({ spot: [16, 16], strokes: [["M10.900 11v7M14.600 8.700v9M18.300 8.700v9M21.900 10.800v7", width], ["M10.300 22.300 6.900 18.700", width], palm(width * 0.7)], lines: "M12.750 11.600v6M16.450 9.600v8M20.100 11.600v6" });
export const closedHand = (width) => ({ spot: [16, 16], strokes: [["M10.900 14.800v3M14.600 13.700v4M18.300 13.700v4M21.900 14.800v3", width], ["M10.300 21.400 8.500 19.300", width], palm(width * 0.7)], lines: "M12.750 14.800v2.800M16.450 14.600v3M20.100 14.800v2.800" });
// One drawing for the width of a thing, turned for its height and its corners
export const bothWays = (strokes) => Object.fromEntries([["ew-resize", 0], ["ns-resize", 90], ["nwse-resize", 45], ["nesw-resize", -45]].map(([name, turn]) => [name, { spot: [16, 16], turn, strokes }]));
