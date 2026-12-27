# Pebble: the look

The Visual Set of the design Pebble, in the manner of the newest design systems for touch screens, brought to a desktop. The values and the rules that go with them are in `src/design/visual-sets/pebble.css`; what holds in every design is in the [overview](../README.md). What it learnt, and from where, is in [REFERENCES.md](../REFERENCES.md#flat-shapes-with-springs).

## Idea

A handful of pebbles: smooth, flat, each of another form, and pleasant to pick up. No glass, no edges, hardly a shadow but under what floats. The tone of a surface says what lies on what, its form says what can be done with it, and when something is done, the form answers.

## Rules

1. **All colours are tones of the accent colour.** A tone is a fixed lightness from 0 to 100. Words and their ground are at least 45 tones apart, so they can be read with every accent.
2. **Five roles:** the main colour (tone 40 by day, 80 at night), its pale box (90 and 30), a quieter second one for plain buttons and what is chosen, a third one a sixth of the circle away for the entry in use in a menu, and nearly grey grounds.
3. **The title bar has a tone of its own,** apart from the page: a clear tone of the accent colour on the window in use, nearly grey on the others. It has the measures of a window on the desktop of Android: 40px high (2px more than the height that is set), the picture of the app 24px, round buttons of 32px, a title of medium weight. The bar of menus goes on in its tone; the names there are pills which get corners under the pointer. There is no border; where the user wants one it is a line of 1px (`borderWidth`), as the outlines of the system are. The ground below it is one piece, and what lies on it is lighter by day and lighter at night.
4. **No lines.** Parts are told apart by tone and by gaps.
5. **Round means that it can be pressed.** Buttons are round at rest. Held down, their corners become small; switched on, they keep another form than those that are off.
6. **What belongs together stands two dots apart.** The rows of a list are pieces with small corners, and only the outer corners of the list are large. A choice among a few is a group of buttons built in the same way; the chosen one is round on both sides.
7. **One loud thing.** A page has one button in the main colour. The time is large on the screens outside the desktop.
8. **A switch** has a small dot in an outline, or a large one on the main colour.
9. **A slider** is a thick bar in two parts with a gap, and an upright handle in the gap that gets thinner while it is held.
10. **What plays is a wave** that goes on. Paused, it lies flat.
11. **Waiting is a shape** that swings into the next one and turns, through seven of them (`WAITING_SHAPES` in `src/design/shapes.js`).
12. **What speaks for a moment is the other way round:** notes and tooltips are dark by day and light at night.
13. **The shade over the desktop lets a little through.** Launcher and Control Center blur what is behind them, unless the user has switched transparency off. Beside them only the status bar lets it through (rule 18). The set goes without `effects` and `shelfTilt`; `--glow` is 0. What lies on a shelf has the corners of a card, 16px (`--shelf-round`), so that they do not cut into what it shows.
14. **The apps of other makers keep their own look.**
15. **The Control Center is a panel** with 16px of ground around its cards. Its heads are 15px and start where the words of the cards do; a name is a step larger or heavier than what is said about it. No word has a shadow.
16. **What lies in a round bar stays round** (the arrows of the switcher over a shelf): under the pointer it changes its tone and not its size, so that nothing reaches over the end of the bar. What was copied has no strip at the side, which Material 3 does not have; its sign stands on a round container in a tone of the colour of its kind.
17. **Leaving for another design** shows one flat tone of the accent colour with the shape that goes through its seven, as everywhere (`--curtain-*`).
18. **The status bar is not there** until a window is maximized: what is on it lies on the wallpaper, in the ink that suits it there, and its tones follow that ink and not the theme. Over a maximized window the bar is black with white ink, by day and at night (`blackBar`). Without transparency it has a pale or dark tone.
19. **What is picked by its picture has a ring** of the accent colour with a gap around it.
20. **Windows have no border** (`borderless` in `src/design/visual-sets.js`), until the user wants one. What tells them apart is a shadow: tone alone cannot, as they lie on one another in the same tone, and on any picture. That of the window in use is higher and wider, at night all are darker, and a maximized one has none. It then has the two colours for outlines: the full one (tone 50, at night 60) on the window in use, the quiet one (tone 80, at night 30) on the others, or that of the main button if the accent colour is chosen.
21. **Words are medium or bold** (`--weight-*`): medium for labels and buttons, bold where something is emphasized. The small line above a heading is written as any other, not in capitals.
22. **What belongs to a picture lies on a card in a tone of its colour,** pale by day and deep at night, with large corners and room around it, not on a strip that reaches the edges. Its buttons and its bar have tones of the same colour. It has no aurora and no pattern, and nothing moves behind the words: what moves is the wave of what plays and what is pressed.
23. **Scroll bars** lie over the contents and are those of Material 3: a pill of 8px, 2px from the edge, in the tone for outlines (50, at night 60). It is never wider; it is 70% dense, 80% under the pointer and 95% while it is held, and has no groove. How long it stays is the same in all designs.

## Shapes

`src/design/shapes.js` has sixteen outlines: circle, square, pentagon, gem, oval, pill, arch, four kinds of biscuit with 4, 6, 7, 9 or 12 lobes, clover, flower, sunny and burst. All have the same number of points, so each can blend into each. They are computed here from circles and waves and are not those of a library.

## Logo

The head put together from few round shapes in flat tones of the accent colour (`roundHead` in `src/design/brand.js`): one bow for both horns, two pills for the ears, a face and a broad muzzle. Beside the name it lies on a biscuit with nine lobes (`shapeMark`), while the system starts on the shape that changes. It is the icon of osver as well. The name is large and heavy with corners rounded a little, and both of its lines begin together. In osver both lie on a card like that of a picture (rule 22), in the colour of the system.

## Colours

The accent of its wallpaper is `#b23a74`. Danger is `#ba1a1a` by day and `#ffb4ab` at night and does not follow the accent.

## Wallpaper

Pebbles (`src/wallpaper/pebble-wallpaper.js`): nine flat shapes in rose, butter, berry, coral, sage and plum on a pale rose ground, at night in deep tones on a dark one. The large ones are cut off by the edges of the screen, small ones lie on them, and each has a line of the ground around it. There is no gradient, no shadow and no grain in it. The middle and the upper left are left free. When it moves, the shapes turn, each at its own pace and some the other way round.
