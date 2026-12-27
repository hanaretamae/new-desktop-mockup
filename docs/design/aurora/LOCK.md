# Aurora: the lock screen

The Lock Set of the design Aurora. The lock screen belongs to Horness Shell, not to the login manager, so it has a set of its own. The values are in `src/session/lock-sets/aurora.js`.

## Idea

The desktop has stepped back and left the view: a wallpaper and the time. Whoever comes back is asked only when they move.

## Rules

1. **First the view.** Clock and date at the top, one hint at the bottom (`--screen-hint`), nothing else.
2. **Asked, not hindered.** A key or a click brings picture, name and password up from below (`--screen-rise`), and the wallpaper goes out of focus (`--screen-veil`).
3. **The same person in the same place.** Picture and password lie where they do at the sign-in ([LOGIN.md](LOGIN.md)), so that the hand knows the way.
4. **Out through the Control Center.** After unlocking, the picture flies to where the user is found from now on (`--screen-exit`).

The values agree with those of the sign-in screen, but are written down apart: another Lock Set may do without the clock at the top or without the hint while the sign-in stays as it is.
