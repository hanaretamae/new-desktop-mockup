# Bevel: the start and the end

The Boot Set of the design Bevel (`src/session/boot-sets/bevel.js`). What belongs to the computer itself, up to the logo of its maker, is not part of it.

## Idea

A computer of the nineties showed what it was doing, as it took its time: a box with the name of the system, a bar, and one picture for each part that was ready. At the end it asked to be switched off, as it could not do that itself.

## Rules

1. **The ground is a chequer of two dull blue-greens,** dot by dot (`--screen-boot-ground`), not black: the screen is on, and the machine is at work.
2. **One box in the middle** (`panel` in `SCREEN_SETS`, `src/session/start-panel.js`): the logo of the design and the name, in a sunken picture that fills most of the box. As on the classic Mac OS the name is the largest thing there: two thirds of the picture wide and about twice as wide as the logo above it, with the maker small between them; below it a line and a bar.
3. **The line says what comes now,** in the words of the console: the parts are those that Wickline lights (`LAMPS` in `src/session/boot-log.js`).
4. **The bar fills block by block,** over the time the stage really takes. No ring turns.
5. **The parts line up at the bottom left,** a raised plate each, when it is their turn.
6. **The end is the same box.** The plates go from last to first. Then the screen is black and says in amber that the computer can be switched off. A restart only goes black.
7. **Logging out is a small box** with a line and a bar over the wallpaper. It belongs to the [login manager](LOGIN.md).
8. **Nothing fades.** One picture follows the other. The steps go on when less movement is asked for, as they say how far it is.
9. **A logo that the firmware hands over** stays, as in every design, with the sign of waiting below it.
