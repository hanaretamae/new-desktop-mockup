# Aurora: the start and the end

The Boot Set of the design Aurora. It covers what First Light shows: the start of the system, shutting down and restarting. The values are in `src/session/boot-sets/aurora.js`. What follows, the sign-in, belongs to the login manager ([LOGIN.md](LOGIN.md)).

## Idea

Before the first light the room is dark. Only the sign of the house can be seen, and that something is moving.

## Rules

1. **Black, and nothing on it but what is needed** (`--screen-boot-ground`): the logo and the ring. No words, no picture, no glass, no colour. The screen seems to be still off.
2. **One ink** (`--screen-boot-ink`), for the logo, the ring and the line at the end.
3. **The logo is large and stands without the name** (`--screen-boot-mark`), by the user's choice, the ring well apart (`--screen-boot-gap`), so that one sees the logo first and waits then. The name is read out to those who cannot see the logo. It is the turning ring of Aurora whatever the Visual Set, never a bar (`waitRing({ round: true })`).
4. **The end is the start backwards.** The desktop goes dark slowly (`--screen-dark-time`), and the same ring turns above one line that says what is happening. The wallpaper under it does not move, not even to come to rest.
5. **The logo of the maker has the right of way.** If the firmware hands it over, it stays where it was, and the system signs small at the bottom, with its logo alone.
6. **The log is a console,** the same in every design.

## Not part of it

The screen that is off, the logo at power-on and the setup of the firmware belong to the computer (`src/session/firmware.js`). They are black, or in the colours chosen in the setup, whatever the design.
