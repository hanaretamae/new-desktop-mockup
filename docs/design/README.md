# Designs

How the system looks and sounds is exchangeable. Each design is written down in a folder of its own here, and what holds for every design is on this page. What the mockup does is in [REQUIREMENTS.md](../REQUIREMENTS.md), how sets are loaded in [SPEC.md](../SPEC.md).

## The designs

| Design | Look (Visual Set) | Shadows | Icons (Icon Set) | Sounds (Sound Set) | Start and end (Boot Set) | Login manager (Login Set) | Lock screen (Lock Set) |
|---|---|---|---|---|---|---|---|
| Aurora, the default | [LOOK.md](aurora/LOOK.md) | [SHADOWS.md](aurora/SHADOWS.md), Five Heights | [ICONS.md](aurora/ICONS.md), Cast Glass | [SOUNDS.md](aurora/SOUNDS.md), The Way of the Light | [BOOT.md](aurora/BOOT.md) | [LOGIN.md](aurora/LOGIN.md) | [LOCK.md](aurora/LOCK.md) |
| Pebble, flat shapes with springs | [LOOK.md](pebble/LOOK.md), [MOTION.md](pebble/MOTION.md) | [SHADOWS.md](pebble/SHADOWS.md) | [ICONS.md](pebble/ICONS.md) | [SOUNDS.md](pebble/SOUNDS.md) | [BOOT.md](pebble/BOOT.md) | [LOGIN.md](pebble/LOGIN.md) | [LOCK.md](pebble/LOCK.md) |
| Enamel, in the manner of 2002 and 2003 | [LOOK.md](enamel/LOOK.md), [MOTION.md](enamel/MOTION.md) | [SHADOWS.md](enamel/SHADOWS.md) | [ICONS.md](enamel/ICONS.md) | [SOUNDS.md](enamel/SOUNDS.md) | [BOOT.md](enamel/BOOT.md) | [LOGIN.md](enamel/LOGIN.md) | [LOCK.md](enamel/LOCK.md) |
| Aquarelle, between the nineties and today | [LOOK.md](aquarelle/LOOK.md), [MOTION.md](aquarelle/MOTION.md) | [SHADOWS.md](aquarelle/SHADOWS.md) | [ICONS.md](aquarelle/ICONS.md) | [SOUNDS.md](aquarelle/SOUNDS.md) | [BOOT.md](aquarelle/BOOT.md) | [LOGIN.md](aquarelle/LOGIN.md) | [LOCK.md](aquarelle/LOCK.md) |
| Bevel, in the manner of the nineties | [LOOK.md](bevel/LOOK.md), [MOTION.md](bevel/MOTION.md) | [SHADOWS.md](bevel/SHADOWS.md) | [ICONS.md](bevel/ICONS.md) | [SOUNDS.md](bevel/SOUNDS.md) | [BOOT.md](bevel/BOOT.md) | [LOGIN.md](bevel/LOGIN.md) | [LOCK.md](bevel/LOCK.md) |

This is their order everywhere, in the settings, the Design Gallery, the code and the documents: Aurora, Pebble, Enamel, Aquarelle, Bevel. Their wallpapers follow it.

Which sets belong together, and with which wallpaper, is saved as a **Theme Set** in `src/theme-sets.js`. Choosing one in the settings chooses all of them; each can be exchanged alone afterwards.

The ideas they draw on are in [REFERENCES.md](REFERENCES.md).

## What holds in every design

1. **Parts and layout stay.** A design changes what a button looks like, not where it is, what it says or what it does.
2. **One main action.** A page has one button in the accent colour, the others are plain.
3. **A knob is for holding.** Only what can be taken hold of has a knob or a dot.
4. **Near means related.** The four distances, the sizes of text and the sizes of symbols (`src/scale.js`) are the same in all designs.
5. **Height has five steps** (`--cast-press` to `--cast-top`). What a thing is decides on its step; how a step looks is up to the design.
6. **Both themes, and legible.** Each design has a light and a dark version. Words can be read on every surface and wallpaper.
7. **Every kind has its own outline or sound.** An app, a kind of file and an event can be told from the others without colour.
8. **Colours with a meaning keep it.** Danger, warning and the kinds of calendar entries have names of their own (`--danger`, `--warn`, `--event-*`). A design chooses their tone, but never uses them as decoration.
9. **The accent colour belongs to the user.** A design tints it but does not replace it.
10. **Brands stay what they are.** Apps of other makers (BLOKK, Relay, Tally) and Sloppy Burger do not follow a design.

## Adding a design

A design may have any of the six sets; they can be chosen apart from each other. One that has all of them gets an entry in `THEME_SETS`.

What went wrong with earlier ones, and how to avoid it, is in [What to watch out for](THEME_DEVELOPMENT.md).

1. Write the idea down first, in one paragraph, and then the rules that follow from it, in `docs/design/<name>/`. Use the headings of Aurora as questions to answer, not its answers.
2. Visual Set: a stylesheet with all values of `SET_PARTS` in `src/visual-sets/`, what the Design Gallery says about it in `src/design-texts/<name>.js` with the Japanese in `<name>.ja.js`, and an entry in `VISUAL_SETS`. What the design has none of at all (`transparency`, `effects`, `animations`, `shelfTilt`) goes into its `without`: it is then switched off for good and left out of the settings. If values alone are not enough, the stylesheet may have rules below `#app[data-visual-set="<id>"]`; prefer a new value in `SET_PARTS`.
3. Icon Set: a module in `src/icon-sets/` with symbols, app icons, files and folders, the tile and the pointers, and an entry in `ICON_SETS`. What it does not draw comes from Aurora.
4. Sound Set: a module in `src/sound-sets/` and an entry in `SOUND_SETS`. What it does not have comes from Aurora.
5. Boot Set, Login Set and Lock Set: a module in `src/boot-sets/`, `src/login-sets/` or `src/lock-sets/` with values of `SCREEN_PARTS`, and an entry in `SCREEN_SETS` (`src/screen-sets.js`). What it does not say comes from Aurora. They may use the glass and inks of the Visual Set.
6. Compare it with the others in Settings and in the Design Gallery under Sets, in both themes and with each material.
7. `npm test` checks that nothing is missing.

## With or without an aurora

A Visual Set decides how a part with a picture is filled. `--aurora-light` is the strength of the curtains and `--aurora-top` how deep the colour is at the top; `--aurora-fold` and `--aurora-pace` are the width of the folds and how fast they drift.

| Look | `--aurora-light` | `--aurora-top` |
|---|---|---|
| Curtains of light (Aurora) | 1 | 0.42 |
| Only the ground, deeper towards the top | 0 | 0.42 |
| Filled with one colour | 0 | 1 |

Enamel has curtains too, with narrower folds before a deeper sky. The colour is that of the picture in each case, dark enough for white words. The Design Gallery shows all three under Aurora.

## Cards or thumbnails

A Visual Set decides with `--card-moves` whether covers and people are cards that lean, sway and can be turned (1) or plain thumbnails (0), with `--card-block` whether they are thick blocks of clear glass with the picture at the back, and with `--card-lean`, `--card-round`, `--card-edge`, `--card-cast` and `--card-gloss` how they look. The picture beside the password belongs to the Login Set and the Lock Set (`--screen-portrait-*`). The Design Gallery shows examples under Picture cards.

## Window buttons and shelves

`--window-button-size`, `--window-button-sign` and `--window-button-gap` are the size of the window buttons, of the signs on them and the room between them. `--window-button-near` is how much they grow while the pointer is among them, `--window-button-under` how much the one under it does; with 1 for both they are full size from the start. `--shelf-lean` is the share of the tilt chosen in the settings that shelves have: 1 or 0.

## Halos, the dock and frames

`--glow` is the size of every halo in the system: 1 has them around badges, levels, today and the target of a drag, 0 has none. `--sign-light` is the light behind dark symbols on the wallpaper, `--dock-zoom` how much the icons of the dock grow. A new part with a halo writes it as `0 0 calc(<size> * var(--glow))`; `tests/visual-sets.test.mjs` fails on others. A design with `frames` in `VISUAL_SETS` has windows come and go as a frame that jumps.

## New parts

New parts take their corners, times, edges and meaning colours from the values of the set. `tests/scale.test.mjs` fails on times and colours written into a part.
