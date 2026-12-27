# Bevel: the look

The Visual Set of the design Bevel, a look in the manner of the desktops of the nineties. The values and the few rules that go with them are in `src/design/visual-sets/bevel.css`; what holds in every design is in the [overview](../README.md). It copies none of the systems it learnt from ([REFERENCES.md](../REFERENCES.md)).

## Idea

A screen with few colours and no time to spare. Everything is a plate of the same grey, cut from metal and lit from the upper left. Height is all there is to say, and two light and two dark dots say it. The nineties are not one system: NeXTSTEP, BeOS, the classic Mac OS, AmigaOS and the Unix desktops are as much in it as the best known one.

## Rules

1. **Solid.** Nothing is see-through, nothing is blurred, nothing shines. The set goes without `transparency`, `effects`, `animations` and `shelfTilt` (`without` in `src/design/visual-sets.js`), so the settings do not offer them and the system draws its solid version of everything.
2. **Raised or sunken** (`--edge-window`, `--app-card-shadow`). Light at the left and above, dark at the right and below: a plate, a button. The other way round: a field, a sheet with contents, a button held down.
3. **Square.** Every corner is 0px.
4. **The title bar tells who is in use.** That of the window in use has fine stripes in the accent colour, with a plain plate behind the title. All others are grey. The title stands in the middle (`centeredTitle` in `src/design/visual-sets.js`), as on the classic Mac OS and NeXTSTEP, until the user puts it elsewhere. The bar is low: 10px less than the height that is set, so 28px (Windows 95 and NT 4 had 18px, Mac OS 9 21px, BeOS and OPENSTEP 22px, with words of 11 to 12px). The frame around the window is a plate of 6px (`borderWidth`; 5px in BeOS, 6px in Mac OS 9 and CDE, with their lines).
5. **Window buttons are full size from the start** (`--window-button-near` 1), 74% of the height of the bar whatever that is set to, their signs 42% of it, and of the same size in the higher header of an app. They do not grow, stand close together and show their signs in every window. The signs are dots on a grid of 12, and no line in them is thinner than two dots.
6. **What is chosen is one flat colour** with white words (`--pick-bg`), without an edge or a light on it. A file is chosen by its picture getting darker and its name inverted, not by a box around both. In a menu there is one bar, and it is where the pointer is; what was chosen before keeps its tick.
7. **A hard edge instead of a shadow** (`--cast-*`): one or two black dots at the right and below.
8. **Things are there at once** (`--time-*` 0.01s). How a window comes and goes is in [MOTION.md](MOTION.md).
9. **Behind a dialog every other dot is black.**
10. **The clock lies in a hollow of the bar,** a tone darker, with one thin edge and in the ink of the bar, as in the Deskbar of BeOS. A track or a timer beside it has a raised plate, as it can be pressed. In the light theme the panel that opens from it is a grey plate like every other, with black words and the month in a white field; in the dark one it is dark.
11. **No aurora.** Its place is one plain dark tone of the accent colour.
12. **Shelves face the front** (`--shelf-lean` 0), also while a thumbnail is dragged, and pictures are plain thumbnails (`--card-moves` 0). The icons of the dock do not grow (`--dock-zoom` 0). Behind each group is one raised tile, a tone darker than windows, at the edge of the screen and touching the next: the dock of NeXTSTEP. There is no panel below them; where no group is, the desktop begins. The settings can switch the tiles off. Their corners are square (`--shelf-round` 0). What was copied has a flat strip in the colour of its kind, parted by a black line, and its sign in black on a small raised plate of that colour.
13. **Nothing hides.** Scroll bars stand beside the contents all the time, 16px broad, both arrows together at the end so that the hand need not travel, a dimple in the middle of the knob, and inside the edge of the panel or window, never over it; a window that has nothing to scroll shows its empty groove. Nothing fades out at its edge.
14. **What can be pressed has a plate at rest:** the workspaces, the switcher over a shelf, itself on a plate, tools, tabs and the buttons of the player. Nothing changes under the pointer. Held or switched on, a plate has its light on the other side. The status bar is the exception, as on the systems of the time: what stands there has no plates of its own. The task tray and the permissions in use lie bare in a hollow like that of the clock (rule 10), the permissions with a line in the accent colour below each; the Control Center lies on the bar itself behind a groove, with a small arrow and a red square when there is news, and so does Show Desktop. The one whose popup is open is inverted (rule 6), and so are the title of the window in use and the names of its menus while they are held or their menu is open. What stands there is small pictures in colour ([ICONS.md](ICONS.md), rule 15).
15. **No halo** (`--glow` 0, `--sign-light` none) around badges, symbols, levels or targets of a drag.
16. **What cannot be pressed now is engraved:** grey words with a light edge below.
17. **The keyboard is where the dotted line is.**
18. **The lines in the corner of the desktop are set dot by dot** (`pixelText`, `src/design/pixel-font.js`), one dot to a pixel, without smoothing: a small face of our own with the letters these lines need.
19. **Code is written on paper, a terminal is a black screen.** Code has dark inks on a white field in the light theme and light ones on a dark field in the dark theme. A terminal is black in both.
20. **Words have a contrast of at least 4.5 to what is behind them,** symbols of 3. The accent is mixed with black below white words (`--pick-bg`) and with the ink where it is the colour of words. Apps of other makers keep their own colours, their own title bars and their own motion. Dots that darken what lies behind a panel leave out the status bar.
21. **The logo is printed, not set in dots** (`src/design/classic-logo.js`): the same head in red and ivory, cut from a thick yellow plate and turned a little, before a disc in two blues, with eyes and nostrils in the ink of its sides. Its edges are smooth and it has no line around it; a logo was drawn for paper first. Only as an icon, on the grid of the others, is it set dot by dot. The name beside it is in Instrument Serif, a narrow face with serifs, with the maker on a coloured bar above it.
22. **A status bar has cells.** What it says stands in the full ink in sunken fields of a raised bar, as in the launcher; faint words on the grey of the same panel cannot be told from it.
23. **The title of a window is a button, and never loses its plate.** Under the pointer the plate gets a light line. Held down, or with its menu open (`is-menu-open`), it is a light plate that is pushed in, with dark words.
24. **The main button lies in a hollow,** a sunken line three dots away from it.
25. **A button that opens a list has a small raised bar at its end,** not arrows. The knob of a slider has a notch in its middle.
26. **A sidebar is a sunken white list,** with plain headings on lines and one dark bar for what is chosen.
27. **Tabs show their titles** as long as there is room; what does not fit is cut off without a fade.
28. **Time left is counted in blocks.** A banner has a sunken field with blocks in the accent colour, which go one by one, and the seconds in figures beside it.
29. **Leaving for another design** shows the plain ground of the desktop with a grey plate, and in it a line and below it a barber's pole (`--curtain-*`).
30. **Two weights** (`--weight-*`): plain, also on buttons, and bold for titles and names. Nothing in between, and no line in capitals above a heading.
31. **The bar of menus is one plate from side to side,** as in Motif, and the names lie on it. The one under the pointer comes out of the plate, and is pushed in while its menu is open.

## Colours

| | Light | Dark |
|---|---|---|
| Plate | `#c6c6c6` | `#4a4c54` |
| Light edge | `#ffffff`, `#dedede` | `#9699a4`, `#6a6c77` |
| Dark edge | `#000000`, `#7a7a7a` | `#15161a`, `#2f3036` |
| Sunken sheet | `#ffffff` | `#2c2d33` |

The accent colour stays that of the user.

## Wallpaper

Stamps (`src/wallpaper/stamp-wallpaper.js`): one flat, muted colour, and in it, tile by tile, the head of the ox in tones of the same colour, turned a little to one side and in the next column to the other. Most desktops of the time were one plain colour, and those with a picture had a small tile with the mark of the system pressed into it. Light edges are at the upper left and dark ones at the lower right, three dots wide and each paler than the one before; there is no gradient. A dot is a whole pixel on every size of screen. When it moves, the stamps are pushed in one after the other, by steps: the light changes sides, as on a button. It is part of the Theme Set (`src/design/theme-sets.js`), and can be chosen with every design.
