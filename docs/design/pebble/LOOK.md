# Pebble: the look

The Visual Set of the design Pebble, in the manner of the newest design systems for touch screens, brought to a desktop. The values and the rules that go with them are in `src/visual-sets/pebble.css`; what holds in every design is in the [overview](../README.md). What it learnt, and from where, is in [REFERENCES.md](../REFERENCES.md#flat-shapes-with-springs).

## Idea

A handful of pebbles: smooth, flat, each of another form, and pleasant to pick up. No glass, no edges, hardly a shadow. The tone of a surface says what lies on what, its form says what can be done with it, and when something is done, the form answers.

## Rules

1. **All colours are tones of the accent colour.** A tone is a fixed lightness from 0 to 100. Words and their ground are at least 45 tones apart, so they can be read with every accent.
2. **Five roles:** the main colour (tone 40 by day, 80 at night), its pale box (90 and 30), a quieter second one for plain buttons and what is chosen, a third one a sixth of the circle away for the entry in use in a menu, and nearly grey grounds.
3. **The ground of a window is one piece** from the title bar to the page. What lies on it is lighter by day and lighter at night.
4. **No lines.** Parts are told apart by tone and by gaps. Only a window in the dark theme has one line, as its shadow is not seen there.
5. **Round means that it can be pressed.** Buttons are round at rest. Held down, their corners become small; switched on, they keep another form than those that are off.
6. **What belongs together stands two dots apart.** The rows of a list are pieces with small corners, and only the outer corners of the list are large. A choice among a few is a group of buttons built in the same way; the chosen one is round on both sides.
7. **One loud thing.** A page has one button in the main colour. The time is large on the screens outside the desktop.
8. **A switch** has a small dot in an outline, or a large one on the main colour.
9. **A slider** is a thick bar in two parts with a gap, and an upright handle in the gap that gets thinner while it is held.
10. **What plays is a wave** that goes on. Paused, it lies flat.
11. **Waiting is a shape** that swings into the next one and turns, through seven of them (`WAITING_SHAPES` in `src/shapes.js`).
12. **What speaks for a moment is the other way round:** notes and tooltips are dark by day and light at night.
13. **The shade over the desktop lets a little through.** Launcher and Control Center blur what is behind them, unless the user has switched transparency off. Nothing else is see-through. The set goes without `effects` and `shelfTilt`; `--glow` is 0.
14. **The apps of other makers keep their own look.**

## Shapes

`src/shapes.js` has sixteen outlines: circle, square, pentagon, gem, oval, pill, arch, four kinds of biscuit with 4, 6, 7, 9 or 12 lobes, clover, flower, sunny and burst. All have the same number of points, so each can blend into each. They are computed here from circles and waves and are not those of a library.

## Logo

The plain logo of today in one tone. Where it stands alone, it lies on a shape.

## Colours

The accent of its wallpaper is `#b23a74`. Danger is `#ba1a1a` by day and `#ffb4ab` at night and does not follow the accent.

## Wallpaper

Pebbles (`src/pebble-wallpaper.js`): nine flat shapes in rose, butter, berry, coral, sage and plum on a pale rose ground, at night in deep tones on a dark one. The large ones are cut off by the edges of the screen, small ones lie on them, and each has a line of the ground around it. There is no gradient, no shadow and no grain in it. The middle and the upper left are left free. When it moves, the shapes turn, each at its own pace and some the other way round.
