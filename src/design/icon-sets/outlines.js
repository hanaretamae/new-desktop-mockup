// Outlines on the grid of 24 as SVG elements without their fill, for the Icon Sets that paint their parts
export const disc = (x, y, r) => `circle cx="${x}" cy="${y}" r="${r}"`;
export const slab = (x, y, width, height, round = 0.8) => `rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${round}"`;
export const path = (d) => `path d="${d}"`;
// The whole tile, with room for what lies over its edge
export const GROUND = path("M-1-1h26v26H-1z");
