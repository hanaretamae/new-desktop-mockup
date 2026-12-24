# Bevel: height

How the five heights that all designs have (`--cast-*`) look in the design Bevel.

## Idea

Nobody draws a shadow. The light comes from the upper left and falls on edges, and an edge of black at the right and below is all that a thing casts.

## Rules

1. **Height is told by edges** (`--edge-window`): two dots light at the left and above, two dark at the right and below. The outer dot is the stronger one.
2. **Raised can be used, sunken holds something.** A plate that stands out can be pressed or moved. A field, a sheet and a display lie deeper, with the same edges the other way round.
3. **Held means sunken.** A button that is held down or stays on changes the sides of its light and nothing else.
4. **What floats has a hard edge of black:** one dot for what lies and is lifted, two for popups and what lies above all.
5. **Icons bring their own light** ([ICONS.md](ICONS.md)) from the same side, and a short flat shadow on the floor.
6. **No third dimension without a use.** What only shows something is flat; edges in edges are left out.

| Height | Value |
|---|---|
| Pressed | none |
| Lies, lifted | `1px 1px 0 #000000` |
| Floats, on top | `2px 2px 0 #000000` |
