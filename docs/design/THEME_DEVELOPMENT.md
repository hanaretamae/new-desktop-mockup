# What to watch out for when making a design

What went wrong, or nearly did, while the designs here were made, and how to avoid it. The steps themselves are in [Adding a design](README.md#adding-a-design), and what must hold in every design is in [What holds in every design](README.md#what-holds-in-every-design).

## Before drawing

1. **Look at the real thing.** Find pictures of the system, the build and the screen you mean, look at them at full size and measure colours and distances. A name misleads: a wallpaper that everybody calls a wash can turn out to be light and not paint.
2. **Say which version you follow.** A look changes from build to build. Take the latest one that has it, and write down where an older one filled a gap.
3. **Learn the reasons, not the pictures.** Take over why a bar gets lighter downwards. Do not take over pictures, logos, sounds, names or outlines. What was taken over and what was not goes into [REFERENCES.md](REFERENCES.md).
4. **Write down what was not found.** Look for moving pictures as well: a talk or a demonstration shows the order in which things come, which a still picture does not. If there is no picture of a lock screen, say that yours is a conclusion.
5. **One idea that decides the rest.** If a rule in the look does not follow from the paragraph under Idea, one of the two is wrong. The wallpaper, the sounds and the start follow from the same paragraph.

## Colours

6. **Check every word in both themes.** Most mistakes were dark words on a dark ground in only one of them: the menu of the title bar, the popup of the clock, the figures on a level.
7. **Try pale, dark and grey accent colours.** The accent belongs to the user. Look for colours that stay behind, as the tint of the glass does if it is three plain numbers. Give a coloured ground a fixed lightness, as in `oklch(from var(--system-accent) 0.48 min(c, 0.13) h)`, and never lay words on the accent as it is.
8. **A ground and its ink belong together.** If a set gives one of them, it has to give the other, or the ink of another set ends up on it.
9. **Some parts bring inks of their own,** as they were made to lie on the wallpaper: the status bar, the parts of the Control Center, the switcher over a shelf, the numbers and tabs beside code. If the design gives them a ground, give them its inks as well.
10. **`var()` is worked out where the property is written.** `--chip-bg: var(--pick-bg)` on `#app` has the value of `#app` everywhere, also in a window where `--pick-bg` is another one. Write it again there.
11. **Words on the wallpaper follow the wallpaper.** Use the ink that was chosen for its tone (`--session-tone`, `data-ink`). A wallpaper that is dark in both themes needs `dark` in `WALLPAPERS`.

## The stylesheet

12. **Values before rules.** Many rules mean that a value is missing in `SET_PARTS`. A set must not invent custom properties of its own, as no other set would have them.
13. **A set comes before the styles of the system.** A rule therefore needs `!important` and enough weight. Repeat `#app` for the weight, and keep the form `#app[data-visual-set="<id>"]`, as `src/design/own-theme.js` makes the rules for apps with their own design from it.
14. **A rule for everything hits everything.** A reset such as `border-radius: 0` also hits rings, pictures, badges and the apps of other makers. Leave those out in the selector and look at them afterwards.
15. **Pseudo-elements do not work inside `:is()` and `:where()`.** The whole rule is dropped without a word.
16. **The set may be mixed with others.** A Boot Set stands beside the icons of another design. A waiting sign that belongs to a Boot Set must not be redrawn by the Visual Set, which is what `is-round` is for, and keyframes that several sets use belong into `src/styles.css`.
17. **Corners, times and shadows come from the scale.** `tests/scale.test.mjs` fails on others outside the stylesheet of a set.

## What belongs to the user

18. **A design does not touch settings:** theme, accent colour, animations, transparency, the size of the bar, and where the window buttons are. It may only go without something for good, with `without`.
19. **No setting without an effect.** What a design does not have is left out of the settings, and what cannot be seen at the moment is marked, such as a wallpaper behind a sign-in screen with a ground of its own.
20. **Still means still.** A wallpaper that is not set to move stands still on the sign-in and lock screens too, and it does not jump on the way to the desktop.
21. **Parts stay where they are.** A design changes how a button looks, not where it is or what it says.

## The other sets

22. **An icon is told by its outline.** Look at them in grey and at the smallest size. Fixed colours only: pictures of people become addresses of images, in which custom properties have no value.
23. **Names in SVG need a prefix.** The same picture is on a page several times, and two gradients of the same name mix.
24. **Sounds are heard all day.** Those for messages and errors stay below a second and a half, on small speakers too. No figure of a real system is repeated.
25. **A wallpaper leaves room** for files and windows, and is the same every time it is drawn. The moving picture at rest has to be the still one, to the dot.

## Before it is done

26. **Look at it, do not only test it:** in both themes, in both languages, with small windows and a low screen, with animations and transparency switched off. The places that are forgotten most: a menu of a title bar, the popup of the clock, the Control Center, tooltips, a window that is not in use, a full-screen window, the switcher over a shelf, the cards on the shelves, the password opened in the list, logging out.
27. **Change to it and back while things are open.** Windows, menus and the player must not keep parts of the other design.
28. **Everything new is shown in the Design Gallery** and said in its texts, in English and Japanese. A line that is the same in two designs is translated only once.
29. **Same order everywhere:** the lists of sets, the documents and the tests name the designs in the same order.
30. **The documents are part of it:** the folder of the design, the table in the [overview](README.md), [REFERENCES.md](REFERENCES.md), [REQUIREMENTS.md](../REQUIREMENTS.md), [SPEC.md](../SPEC.md) and its map (`npm run map`). Then run `npm test` and `npm run check`.
