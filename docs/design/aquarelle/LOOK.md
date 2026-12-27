# Aquarelle: the look

The Visual Set of the design Aquarelle, a look from between the desktops of the nineties and those of today. The values and the rules that go with them are in `src/design/visual-sets/aquarelle.css`; what holds in every design is in the [overview](../README.md). What it learnt, and from where, is in [REFERENCES.md](../REFERENCES.md#between-the-nineties-and-today).

## Idea

Around the year 2000 screens had enough colours for a gradient, and designers stopped carving everything out of grey. The plates became lines, the grey became paper, and colour was laid on like a wash: thick where the brush begins, thin where it ends. Nothing is glass yet.

## Between two times

| | Bevel | Aquarelle | Aurora |
| --- | --- | --- | --- |
| What tells parts apart | plates with edges | lines on paper | glass and light |
| Colour | a few, flat | one, in three depths | the wallpaper shines through |
| Shadow | hard black edge | short and soft, to the lower right | soft, straight down |
| Pointer | changes nothing | warms what it is on | brings light |
| Movement | frames that jump | menus fade, the title bar travels | the whole window springs |

## Rules

1. **Solid.** The set goes without `transparency`, `effects` and `shelfTilt`. `--glow` is 0.
2. **White paper on ivory.** Sheets, cards and fields are white, bars and the ground of a window are ivory.
3. **A line of one dot instead of a plate.** What can be pressed has a line, not a height.
4. **One colour in several depths:** light and full on the window in use, deep on the others and for what is chosen (`--pick-bg`), pale for the ground beside a page and for a button that is held down on a bar.
5. **Two blues meet in squares.** The bar of the window in use begins in light blue and changes into the full blue of the frame before its right end, further in with every button that is there (`--wash-at`). There lie fifteen squares in seven columns and four rows. They are an ox from the side that goes to the left: two horns, head and muzzle, the back, two legs and the raised tail, never the same on both sides. A cut goes aslant through its rear from the top to the bottom, so that it breaks up where the full blue begins. It has four tones, pale at the head and sinking into the full blue at the tail, with a few dull ones as patches of its coat, and a soft shadow at the lower right. In the header of an app they are as large, stand at the same distance from the end, and have a place of their own, for which the tabs give way; a window narrower than 410px has none. The four rows share the height of the bar, so the picture is there at every height. In the header of an app it is smaller when there is little room between the buttons. Bar and frame are one piece: light at the top left, full at the right and at the bottom, with a paler line of one dot around it.
6. **Windows not in use are one flat, deep blue** with a pale blue title. The bar is low: 34px with the frame above it, and the title stands in the middle of both. The frame is 6px (`borderWidth`), as broad beside the bar as in build 2257, which had 4px and a bar of 22px. Where the buttons are is the user's choice, as in every design. Those of a window that fills the screen lie on the paper of the status bar and are drawn in ink. They are square outlines without a fill, evenly apart, with signs of few dots; the one that closes has the brightest.
7. **Orange is only where the pointer or the keyboard is,** and on the sheet of the tab in use. It never says what something means.
8. **The title of a window is a button.** Under the pointer it has a line, with its menu open it is ivory paper.
9. **The main button is no other colour.** It is paper with a ring of soft blue inside its line.
10. **Headings are bold and coloured, with a line that fades to the right.**
11. **The launcher is a coloured sheet with white paper on it.** Its head holds a white field, its foot the keys. Names are bold, what they are is grey below.
12. **A chosen file** has its name on the deep colour, not a box around it.
13. **Waiting** is a stroke of colour that runs through a groove.
14. **The apps of other makers keep their own look.**
15. **Scroll bars** are a pale groove with an outlined knob in the deep colour, and stay where they are.
16. **The buttons to change the workspace of a shelf** are paper with a line, light in the light theme and dark in the dark one. What lies on a shelf is a sheet of paper with square corners, as the windows are (`--shelf-round` 0). What was copied has the colour of its kind as a wash down its left edge, as the frame of a window has, and its sign on a pale ground of that colour.
17. **A sidebar is a column of tasks:** groups with a coloured heading on a pale ground, and entries that are words with a small picture. It has the colour of the page beside it, by day and at night (`--window-content-bg`).
18. **Leaving for another design** shows a white band between two strips of the deep blue, as the sign-in of build 2257 had one, with the stroke in its groove (`--curtain-*`).
19. **The clock lies in a shallow field of the bar** with one thin line, in plain dark figures. A track or a timer beside it is a flat white sheet, as the entries of windows on the bar were.
20. **Two weights** (`--weight-*`): plain, also on buttons, and bold for names and for where one is. Large headings have a typeface of their own (`--font-display`), which is medium by itself, and are not made bolder. The small line above them is not in capitals.
21. **The task tray lies in a field like that of the clock,** with one thin line and nothing around what is in it, as in build 2257, and so do the permissions in use. The Control Center and Show Desktop stand on the bar itself behind a groove, a dark and a light line, like the one beside the Start button there. The one whose popup is open is held down (rule 4). What stands there is small things in colour ([ICONS.md](ICONS.md), rule 12).
22. **The bar of menus is ivory paper** below the blue bar of the window, with a grey and a white line at its foot, as in builds 2257 and 2419. Its words are dark, and grey while the window is not in use. The name under the pointer, and the one whose menu is open, is pale blue in a thin blue line.

## Logo

The head of the ox in few simple shapes (`washMark` in `src/design/classic-logo.js`): one crescent for the horns, two ears, the face and the muzzle, with flat dark spots as eyes and nostrils. Unlike in the other designs it does not have the outline of the plain logo. Its blues are those of the title bar: pale at the left ear, light in the face, full at the right. Amber horns and a peach muzzle are their warm side. It is made as marks of 2001 were: the ground shows between the shapes, each has one full colour that is only a little lighter in its middle, a thin dark edge lies at the lower right, and the head leans a little. No light lies on it; shine came years later. Beside it the maker in bold and, a little apart, the code name in a light weight and the same colour stand on one line above the name, which is longer than they are.

## Colours

Ivory `#f4f4ee`, white, lines `#c3c7be` and `#7d8aa2`; at night `#22262e`, `#2d323d` and `#4d5464`. The deep colour is made from the accent colour and a dark blue, so white words are readable on it with every accent.

## Wallpaper

Wash (`src/wallpaper/wash-wallpaper.js`, `src/wallpaper/wash-light.js`): a wash of light, not of paint. An aurora that never was hangs in broad daylight, seen through a lens that is out of focus and lets in too much light. Curtains in three depths of the one blue come down from the upper edge, each with one side drawn together and the other running out, and dissolve in a white too bright to have a colour, or, in the dark theme, in night blue. There is no paper, no brush, no grain and no line in it. The main colour is blue; at one fold there is a trace of the peach and the amber of the logo, no more than four hundredths of the picture and pale, as full orange says where the pointer is (rule 7). At the upper right goes the ox of the title bar, in the same squares and tones of the same blue (rule 5). When it moves the curtains sway and flare up slowly; the ox stays where it is while the tones go through its squares.
