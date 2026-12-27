// Sizes of the status bar, the dock and the shelves, as set in Settings.

export const BAR_SIZES = {
  statusbar: { min: 34, max: 64 },
  dock: { min: 50, max: 110 },
  shelf: { min: 190, max: 360 },
};
// Which shelves there are to see
export const SHELF_CHOICES = [["both", "Both sides"], ["left", "Left"], ["right", "Right"], ["none", "Hidden"]];

const DOCK_PADDING = 9;
const SHELF_THUMB_SCALE = 1.3; // at the first width

export const defaultBars = () => ({ statusbar: 42, dock: 66, shelf: 246 });

export function normalizeBars(stored) {
  return Object.fromEntries(Object.entries(defaultBars()).map(([name, base]) => {
    const { min, max } = BAR_SIZES[name];
    const value = stored?.[name];
    return [name, Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : base];
  }));
}

// The custom properties for these sizes. The thumbnails grow with their shelf.
export function barProperties({ statusbar, dock, shelf }) {
  return {
    "--statusbar-height": `${statusbar}px`,
    "--app-icon-dock": `${dock - 2 * DOCK_PADDING}px`,
    "--shelf-extent": `${shelf}px`,
    "--shelf-thumb-scale": ((SHELF_THUMB_SCALE * shelf) / defaultBars().shelf).toFixed(3),
  };
}
