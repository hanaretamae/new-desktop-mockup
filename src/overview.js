// Geometry of the niri-style workspace overview. Every workspace is drawn at
// full screen size on one vertical track; the track is scaled down, so zoom 1
// shows one workspace exactly as the desktop does. Pure functions.

export const OVERVIEW_ZOOM = 0.5;
// Space between two workspaces, as a fraction of the screen height.
export const OVERVIEW_GAP = 0.1;
// How far (screen px) the "between two workspaces" zone reaches into them.
const BETWEEN_REACH = 14;
// Size of the screen corners that lead back to the windows.
export const OVERVIEW_CORNER = 40;

export function overviewPitch(height) {
  return height * (1 + OVERVIEW_GAP);
}

// Track transform (scale origin 0 0) that centres workspace `index`. It is
// linear in the zoom, so animating it zooms around the screen centre.
export function overviewTransform({ width, height, index, zoom }) {
  return {
    x: (width * (1 - zoom)) / 2,
    y: (height * (1 - zoom)) / 2 - index * overviewPitch(height) * zoom,
    scale: zoom,
  };
}

// What lies under a screen point: { type: "workspace", index, x, y } with the
// point in that workspace's own coordinates (windows may run past its sides,
// so the whole row counts), { type: "between", index } for the gap above
// workspace `index`, which the first does not have, or null outside the track.
export function overviewHit({ width, height, index, count, zoom = OVERVIEW_ZOOM }, pointX, pointY) {
  const track = overviewTransform({ width, height, index, zoom });
  const pitch = overviewPitch(height);
  const x = (pointX - track.x) / zoom;
  const y = (pointY - track.y) / zoom;
  const reach = BETWEEN_REACH / zoom;
  const gap = pitch - height;
  const row = Math.floor((y + gap / 2) / pitch);
  const inside = y - row * pitch;
  // Nothing can be added above the first.
  if (row === 0 && inside < reach) return inside < 0 ? null : { type: "workspace", index: 0, x, y: inside };
  if (inside < reach) {
    return row >= 0 && row < count ? { type: "between", index: row } : null;
  }
  if (inside > height - reach) {
    return row >= 0 && row + 1 < count ? { type: "between", index: row + 1 } : null;
  }
  return row >= 0 && row < count ? { type: "workspace", index: row, x, y: inside } : null;
}

// The screen corner under a point ("top-left", …), or null.
export function screenCornerAt(x, y, width, height, size = OVERVIEW_CORNER) {
  const vertical = y <= size ? "top" : y >= height - size ? "bottom" : null;
  const horizontal = x <= size ? "left" : x >= width - size ? "right" : null;
  return vertical && horizontal ? `${vertical}-${horizontal}` : null;
}

// Insert hint (workspace coordinates) for a tile drop target: a bar between
// two columns, or a band between two stacked windows, like niri's.
export function insertHintRect(layout, target, scroll, thickness = 40) {
  const { bounds, columnRects, columns, positions, gap } = layout;
  // An empty workspace is only outlined as a whole.
  if (!columnRects.length) return null;
  if (target.type === "stack") {
    const column = columnRects[target.columnIndex];
    const windows = columns[target.columnIndex].windows;
    const next = positions.get(windows[target.position]?.id);
    const last = positions.get(windows[windows.length - 1].id);
    const edge = next ? next.y - gap / 2 : last.y + last.height + gap / 2;
    const y = Math.max(bounds.top, Math.min(last.y + last.height - thickness, edge - thickness / 2));
    return { x: column.x + scroll, y, width: column.width, height: thickness };
  }
  const next = columnRects[target.columnIndex];
  const last = columnRects[columnRects.length - 1];
  const edge = next ? next.x - gap / 2 : last.x + last.width + gap / 2;
  return { x: edge + scroll - thickness / 2, y: bounds.top, width: thickness, height: bounds.height };
}
