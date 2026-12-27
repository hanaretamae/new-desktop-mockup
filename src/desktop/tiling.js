// Where tiled windows stand: the widths of the columns, the heights within one, and the strip they
// form. Knows the size of the screen, but nothing of the state or the page (main.js puts it to use).
import { clamp } from "../numbers.js";

export const TILE_EDGE_PADDING = 4;
export const TILE_MIN_WIDTH = 220;
export const TILE_MIN_HEIGHT = 180;
export const TILE_STACK_MIN_HEIGHT = 120;

// Column width presets offered by the tiling tray control (niri-style
// proportions of the work area).
export const TILING_WIDTH_PRESETS = [
  { value: 1 / 3, label: "⅓" },
  { value: 1 / 2, label: "½" },
  { value: 2 / 3, label: "⅔" },
  { value: 1, label: "Full" },
];

export function tilingPresetWidth(proportion, layout) {
  const gap = layout.gap;
  return Math.max(TILE_MIN_WIDTH, proportion * (layout.bounds.width + gap) - gap);
}

export function tileMaxBottom() {
  return (window.innerHeight || 900) - TILE_EDGE_PADDING;
}

export function tileMaxWidth() {
  return Math.max(TILE_MIN_WIDTH, (window.innerWidth || 1440) - TILE_EDGE_PADDING * 2);
}

function autoColumnWidth(count, bounds, gap) {
  return count <= 1 ? bounds.width : Math.max(TILE_MIN_WIDTH, (bounds.width - gap) / 2);
}

function columnWidthOverride(column) {
  return column.windows
    .map((win) => Number(win?.tileWidth))
    .find((width) => Number.isFinite(width) && width > 0);
}

export function computeColumnWidths(columns, bounds, gap) {
  const autoWidth = autoColumnWidth(columns.length, bounds, gap);
  return columns.map((column) => {
    const override = columnWidthOverride(column);
    if (override) return clamp(override, TILE_MIN_WIDTH, tileMaxWidth());
    return Math.min(bounds.width, autoWidth);
  });
}

// Vertical placement inside one column. A lone window keeps its own top/height
// overrides (and may grow down over the launcher pill); stacked windows split
// the column height, honouring each window's preferred height except the last,
// which takes the remainder. Entries may be windows or `null` placeholders.
export function computeColumnVerticals(entries, bounds, gap) {
  const maxBottom = Math.max(bounds.bottom, tileMaxBottom());
  if (entries.length === 1) {
    const win = entries[0] || {};
    const rawTop = Number(win.tileTop);
    const top = clamp(
      Number.isFinite(rawTop) && rawTop > 0 ? rawTop : bounds.top,
      bounds.top,
      Math.max(bounds.top, maxBottom - TILE_MIN_HEIGHT),
    );
    const rawHeight = Number(win.tileHeight);
    const height = clamp(
      // One that no longer fits, as the screen was larger, ends above the launcher pill again.
      Number.isFinite(rawHeight) && rawHeight > 0 && rawHeight <= maxBottom - top ? rawHeight : bounds.bottom - top,
      TILE_MIN_HEIGHT,
      Math.max(TILE_MIN_HEIGHT, maxBottom - top),
    );
    return [{ top, height }];
  }
  const count = entries.length;
  const available = bounds.height - gap * (count - 1);
  const minimum = Math.min(TILE_STACK_MIN_HEIGHT, available / count);
  const result = [];
  let y = bounds.top;
  let remaining = available;
  entries.forEach((entry, index) => {
    const after = count - index - 1;
    let height;
    if (after === 0) {
      height = remaining;
    } else {
      const preferred = Number(entry?.tileHeight);
      height = clamp(
        Number.isFinite(preferred) && preferred > 0 ? preferred : available / count,
        minimum,
        remaining - after * minimum,
      );
    }
    result.push({ top: y, height });
    y += height + gap;
    remaining -= height;
  });
  return result;
}

export function buildTiledLayout(columns, widths, bounds, gap, verticals = null) {
  const positions = new Map();
  const columnRects = [];
  const tiled = [];
  let cursor = 0;
  columns.forEach((column, columnIndex) => {
    const width = widths[columnIndex];
    const columnVerticals =
      verticals?.[columnIndex] || computeColumnVerticals(column.windows, bounds, gap);
    columnRects.push({ id: column.id, x: cursor, width, center: cursor + width / 2 });
    column.windows.forEach((win, rowIndex) => {
      tiled.push(win);
      const vertical = columnVerticals[rowIndex];
      positions.set(win.id, {
        x: cursor,
        y: vertical.top,
        width,
        height: vertical.height,
        center: cursor + width / 2,
        columnIndex,
        rowIndex,
      });
    });
    cursor += width + gap;
  });
  const stripWidth = cursor - (columns.length ? gap : 0);
  const fits = stripWidth <= bounds.width + 0.5;
  const centerScroll = bounds.left + (bounds.width - stripWidth) / 2;
  const rawMinScroll = fits ? centerScroll : bounds.right - stripWidth;
  const rawMaxScroll = fits ? centerScroll : bounds.left;
  return {
    tiled,
    columns,
    columnRects,
    positions,
    widths,
    tileW: widths[0] || 0,
    tileH: bounds.height,
    gap,
    bounds,
    stripWidth,
    fits,
    minScroll: Math.min(rawMinScroll, rawMaxScroll),
    maxScroll: Math.max(rawMinScroll, rawMaxScroll),
  };
}
