# Enamel: the look

The Visual Set of the design Enamel, in the manner of a system that was built in 2002 and 2003 and never came out like that. The values and the rules that go with them are in `src/visual-sets/enamel.css`; what holds in every design is in the [overview](../README.md). What it learnt, and from where, is in [REFERENCES.md](../REFERENCES.md#the-blue-builds-of-2002-and-2003).

## Idea

Everything that holds a page is painted. Bars, frames, menus and panels are plates with a satin coat of one colour, as enamel on sheet metal: no light comes through, but it lies on the surface, and the plate gets lighter where it bends towards it. The pages are white sheets let into the coat. Behind the plates there is light of its own: an aurora, on the wallpaper and wherever a part has a picture. The coat is that of the builds, the light and the large thick pictures are those of the concept they were on their way to.

## Rules

1. **One coat.** All that is not a page has a tone of the accent colour. The lightness of each place is fixed and only the hue follows the accent, so the white words on it can be read with every accent colour.
2. **White words on the coat, in both themes.** The theme changes the pages, and how deep the coat is.
3. **A bar gets lighter downwards, a menu gets darker.** The bar bends towards the page, the menu hangs down. Below the bright line at the top of a bar a few rows are full, then it brightens down to the page.
4. **A bright line of one dot** lies along the edge of a plate, with a dark one outside it.
5. **The toolbar of an app begins a step darker** than the bar above it ends, so that both can be told apart without a line.
6. **What is on is a lit pane:** lighter in its lower half, with a white line around it. This holds for a task, a switch, a chosen entry, the permissions in use and the button under the pointer.
7. **The buttons of a window take up two thirds of its bar** (0.68 of the height, 26px in a bar of 38px; measured in build 4015: 19px in one of 28px), 5px apart. They are panes a good deal lighter than the bar, with a dark line around them, and by day their signs are deep blue: the one exception from rule 2.
8. **Buttons are nearly square plates** (3px) with a thin grey-blue line. On a page they are white and turn a pale blue below the middle; on the coat they are of the coat. The main one has a soft blue ring inside its line and no fill of its own. What is held down is blue and darkest at the top; so is the chosen one of a few options, which share one plate. A switch is a short groove with a plate in it. There is no aurora in a button: that is for the [icons](ICONS.md) and what has a picture.
9. **A blue line is where the pointer or the keyboard is:** on a button it fades in within the edge, and out again more slowly; the keyboard has a ring around the button. What is chosen in a list lies on a clear sky blue (0.86 to 0.77 light) with dark words. Orange is only the time a notification has left.
10. **Headings lie on a band** that goes from white to a pale tone, with round upper corners, and the sheet hangs from it.
11. **Fields for searching have round ends.**
12. **A sidebar is a pale blue column with panes on it,** as beside the folders of that time: each group has a band with its heading, and its entries lie against one another as the white sheet below. What is chosen is sky blue from edge to edge. In Files the places have small pictures in colour (`places` of the Icon Set).
13. **Whatever fills up is a tube of glass** with square, slightly rounded ends: seek bars, the space on a drive, the battery. What fills it has the accent colour, bright above, deeper from the middle on and shining through at the foot. While the system starts, a light with a green head glides through a long and narrow one.
14. **An aurora lies behind what has a picture,** in the colours of the picture (`--aurora-light` 1). Its folds are narrower than those of the design Aurora (0.7), hang before a deeper sky (0.34) and drift a little more slowly (0.8).
15. **A large picture is a thick plate:** its side is seen at the left and below, in a light tone next to that of the accent, and a pane of light with a clear end lies on it. It leans under the pointer. Small ones are flat.
16. **A page gets a little blue towards its foot,** and its large heading is light in weight and in the colour of the coat.
17. **Solid.** The set goes without `transparency`, `effects` and `shelfTilt`; `--glow` is 0.
18. **Scroll bars take room of their own** beside the contents and are there wherever something can be scrolled: a pale groove with an arrow at each end and a knob of glass with three ridges, which takes on the accent colour under the pointer.
19. **Cards on a shelf are sheets** in full light, with the words of a page. The large cover in Music is a block of clear glass like the people at the [sign-in](LOGIN.md) (`--card-block`): the picture lies at its back and the glass is one shallow dome. Covers of tracks and playlists there and the cover in the Dynamic Island have the same dome (`GLASS_COVER`), facing the front.
20. **A notification that comes by has one pane** with round corners for the words, in a thick frame of the coat. The frame is broad at the left, where the picture of the app stands on it with its reflection below. The heading has the colour of the coat. An orange bar at the end runs down like sand and has no figures. Under the pointer the frame gets wider at the top, with more options and a red way out.
21. **The Control Center is a panel of the coat,** so all that is on it keeps 14 to 16px from its edge. Headings start where the cards start, and buttons in a notification where its words start. In a round button the words stand a little above the middle, where the circle is wide enough.
22. **In Files the bar with the path has the colour of the place** in the folders of the home that have a picture of their own: rose in Music, green in Downloads. It is as deep as the coat, so that its words stay white. Elsewhere it is of the coat.
23. **The apps of other makers keep their own look.**

## Logo

The head bent from thick clear glass, as in the pictures from before the system of that time was begun anew (`glassMark`): bright at the very edge, a deep blue wall within it, a fine line of light where the wall ends, and clear in the middle. Light falls in at the brow and gathers in the muzzle, which is the brightest place. There is no ball around it and no gloss with an edge. It is the same at the start, when signing in, in osver, in Settings and as the icon of osver. The name beside or below it is thin and large everywhere, and the small line above begins where it begins. On the wallpaper it is a plate of clear glass with the name in white beside it.

## Colours

The accent of its wallpaper is `#2b5fc4`. From it: the bar 0.485 to 0.59 light (OKLCH), toolbars 0.47 to 0.56, menus 0.52 to 0.40; at night about 0.12 less. The ground of a window by day is 0.955 light and nearly without colour, the sheets are `#ffffff`; at night 0.24 and 0.30.

## Wallpaper

Stage (`src/stage-wallpaper.js`): a curtain of blue light in front of a deep blue ground. It hangs from above the picture, fold beside fold, each with one sharp side and one that runs out, and ends at a straight horizon three quarters of the way down. Below it is a polished floor in which the folds are seen again, shorter and out of focus. The head of the ox stands on the floor as a plate of glass, small, and to its right is the name "Shorthorn" in white with a faint glow, a little above the horizon, where the wallpaper of build 4015 has its words. Both together are in the middle of the picture, so that a high screen shows them whole and the band of the lock screen does not cover them. The letters are drawn as lines, as a picture cannot count on a font. When it moves, the folds sway, the lower the more, and light wanders over them; the horizon, the plate and the name stand still. It is dark in both themes, so the words on it are always white.
