# Five Heights: the design language of the shadows

This document is the source of truth for the shadows of the system. The values are `SHADOWS` in `src/design/scale.js` and the custom properties `--cast-*` in `src/design/visual-sets/aurora.css`; the Design Gallery shows them under Colors and surfaces. Apps of other makers (BLOKK, Relay, Tally), Sloppy Burger and the small drawings of windows have their own.

## Idea

The desktop is a stack of glass sheets under one light. **A shadow says how high something is above what it lies on, and nothing else.** It does not decorate, separate or emphasize.

## 1. One light

1. The light comes from straight above. Every shadow falls down, never to a side or up.
2. The higher something is, the farther below, the softer and the wider its shadow.
3. From the second height on a shadow has two layers: a narrow one where the thing is close to the ground, and a wide one for its height.
4. A shadow has the blue of the night in the dark theme and that of the sky in the light one, where it is less than half as dark. It is never plain black.

## 2. Five heights

| Height | Property | What |
|---|---|---|
| Pressed | `--cast-press` | A button under the finger, entries of a list |
| Lying | `--cast-lie` | Buttons, app icons, knobs, sheets and cards on a page |
| Lifted | `--cast-lift` | A card under the pointer; what stands by itself on the wallpaper: dock, Dynamic Island, cards on the shelves |
| Floating | `--cast-float` | Menus, panels, notifications, and windows that are not in use |
| On top | `--cast-top` | The window in use, and a window that is dragged |

1. What a thing is decides on its height. If a shadow seems too weak or too strong, the thing is at the wrong height, or all five are to be changed.
2. There is nothing in between.
3. Under the pointer a thing rises by one height; held down, it sinks into its ground (`--press-shadow`: shade inside its upper edge, no shadow below). This is the only use of an inner shadow.

## 3. One thing, one shadow

1. Only what has an edge of its own casts a shadow: the tile, not also the picture on it; the bar, not also a copy of it.
2. What has no box, such as a file icon, casts the shadow of its outline: `--cast-shape`, or `--cast-shape-float` while it is dragged.
3. Things that lie on a floating panel are only as high as they are above the panel.

## 4. What is not a shadow

1. **The lit edge** belongs to glass and to raised sheets (`--lift-edge`, `--lg-rim`).
2. **A glow** has a colour and spreads evenly. It belongs to what is switched on, and to the main action.
3. **A hairline** separates; it does not show height.

## 5. Words

Words lie flat. Only those that stand on the wallpaper have a shadow, so that they can be read: `--shadow-light-ink` under light words, `--shadow-dark-ink`, a light one, under dark words.

## 6. Adding something

1. Say what it is and find it in the table of heights.
2. Use the property; write no values. `tests/scale.test.mjs` finds shadows of any other kind.
3. Look at it on the brightest and on the darkest wallpaper, in both themes.
