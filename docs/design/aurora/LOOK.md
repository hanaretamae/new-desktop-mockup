# Aurora: the look of the system

This document is the source of truth for the Visual Set Aurora, the default. Its values are in `src/design/visual-sets/aurora.css`; what the Design Gallery says about it is in `src/design/design-texts/aurora.js`. Shadows have a document of their own ([SHADOWS.md](SHADOWS.md)), as have icons ([ICONS.md](ICONS.md)) and sounds ([SOUNDS.md](SOUNDS.md)). What every design has in common is in [the overview](../README.md).

## Idea

The desktop is **a stack of glass sheets under one light**, in front of a wallpaper that is light itself. Whatever holds the system together is glass: windows, bars, menus. Whatever is read lies on a calm, solid page.

## 1. Ground, sheet, glass

1. **On the page.** The page is the ground, in one solid colour without a gradient. Everything else lies on it. **Only what is held down sinks** (`--press-shadow`), for as long as it is held; at rest nothing has an inner shadow, neither fields nor grooves.
2. **Sheets and cards** lie on the page and are lighter than it. Rows that belong together share one sheet with hairlines; a thing of its own is a card.
3. **No frames.** A lit upper edge and a shadow below show height.
4. **Bars, sidebars, menus and popups are glass.** Sidebars join the title bar; the page starts beside them. The bar of menus lies on the same glass as the title bar, without a tone or a line of its own.
5. **Pure white lies on top.** The main page and the sidebar are never `#ffffff`; they take another, quieter white (`--window-content-bg`, `--opaque-bg`). `#ffffff` is for what rises from them, such as cards, sheets and rows (`--app-card-bg`). What an app shows as its own contents, such as a sheet of paper or a web page, is not bound by this.

| | Dark | Light |
|---|---|---|
| Page | `#171b25` | `#eff2f7` |
| Sheet and card | `#242a38` | `#ffffff` |
| Text | `#f7f9ff` | `#131c2e` |

## 2. The glass

1. **Transition Glass** is slightly blurred at its edge and more and more towards the middle, like a thick pane. It is the material of this design; Light Glass, Basic and Scenery Glass are choices of the user.
2. **The rim catches the light:** bright above, faint at the sides.
3. **No clear glass on glass.** On glass there is only tinted glass or something solid. Clear glass lies on a page or on the wallpaper.
4. **It is there at once.** A window has its glass from the first moment. Only what is on it fades in.

## 3. Buttons, fields and what is chosen

1. Buttons are cast from glass and lie on their ground: light from above, a bright rim, a shadow. The main one is filled with the accent colour, plain ones have a trace of it.
2. A field has a colour of its own and is flat; while one types its edge is lit.
3. What is chosen is a chip of glass tinted with the accent. It glides from one choice to the next.
4. What cannot be moved has neither glass nor shadow.
5. In windows that are not in use the accent is almost grey.
6. The buttons of a window that fills the screen lie on the glass of the status bar: glass with a trace of the accent, more of it under the pointer, and red only for closing.

## 4. Light

1. **Pointer light.** Only what can be clicked or turned by hand lights up under the pointer.
2. **What waits or runs is light alone**, in a groove, without a knob. Only what goes on or can be moved has this light: loading, waiting, sliders, levels and the seek bar. How full something is (`usageBar`) does neither: it only has the gloss of the glass around it, lit from above. What has loaded or failed loses its light and keeps the gloss. The head of a light is white, in every one of them (`--wait-head`, `--bar-head`, `--seek-head`).
3. **Aurora.** This design has it (`--aurora-light: 1`). Behind a thing that has a picture its colours hang as curtains: broad and uneven, from edge to edge, bright at the bottom and deeper towards the top, one per page.
4. **A new look spreads like light** from where it was chosen, in 1.15s (`--time-change`).
5. **The pointer light is quick to come and slow to go** (`--light-in`, `--light-out`). Held down, it spreads over the whole thing in 2.4s (`--light-spread`) and draws back in 0.9s. It reaches 96px, and lights the edges of neighbours within 72px.

## 5. Pictures

This design makes covers and people things one can take in the hand (`--card-moves: 1`). They are cards of glass: they lean away under the pointer, can be turned, and show the pointer light in white. Only the large one of a page does; small ones lie flat.

## 6. Corners

Windows and menus have `--round-card`, large surfaces `--round-panel`, the dock `--round-sheet` (`--radius-*`). What is picked has `--round-chip`; buttons, switches and window buttons are round. A thumbnail on a shelf has the corners of a window (`--shelf-round`), as it is one made small.

## 7. Movement

Things move as if they had weight: they set off gently and come to rest without a jolt (`--ease-apple`); what pops up swings a little (`--ease-spring`).

| Step | Time | For |
|---|---|---|
| `--time-press` | 0.1s | going down under the finger |
| `--time-short` | 0.2s | colours, what appears under the pointer, what leaves |
| `--time-move` | 0.34s | a change of place or size |
| `--time-long` | 0.5s | large things |
| `--time-light` | 0.9s | light and whole surfaces |

What opens comes a few pixels from where it belongs and grows to its size (`--enter-*`); a window that closes sinks back a little (`--leave-window`).

## 8. Colours with a meaning

| Meaning | Colour | As text, dark / light |
|---|---|---|
| Danger, badges | `#ff5f6d` | `#ff9d94` / `#c0372b` |
| Warning | `#ffd166` | `#ffe7ad` / `#7a5400` |
| Calendar entries | `#e8823c`, the accent, `#35a873` | a tint of each |

## 9. Launcher, Dynamic Island, tooltips, waiting

1. The dock is a bar of glass. Its pill is black or white after the wallpaper (`--grip-*`).
2. The Dynamic Island is black in every theme, with a line of light around it (`--island-*`).
3. Tooltips are small glass with a line of light towards the thing they name.
4. A waiting ring is light that runs in a groove, one turn in 1.5s (`--wait-*`): of the accent, round and white at its head, with the tail of a comet behind it (`--wait-bloom`). That of the start screens has one ink.
5. **A light that moves is a comet**, after the Luminous Effect of ColorOS 17: its head is white and as wide as the bar, behind it the light opens in the accent, fades and has no edge, and nothing shines ahead of it. So it shows where it is going. Bars for loading, sliders, seek bars and waiting rings have it; here it is softer than there, as it comes out of glass. Behind the knob of a slider or seek bar it is only a hint, half as strong and short, as the knob already shows the place; it goes out while the knob is held (`.player-range-comet`). Bars for loading are brightest at their end, and light runs there along what is done (`progress-shine`); where the length is not known the light comes up out of nothing, is longest where it is quickest, and fades before the end. When loading fails the light goes out and the bar stands still in the colour of danger.
   Bars for loading and for how full something is end in the same light as a slider and a level (`--bar-*`), without a knob, as they cannot be held.
5. Leaving for another design shows soft light at the foot of a clear sky, by day or by night, with the light that runs in its groove (`--curtain-*`).
