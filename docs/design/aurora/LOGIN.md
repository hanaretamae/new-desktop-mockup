# Aurora: the login manager

The Login Set of the design Aurora. It covers what Long Login shows: signing in, the welcome and logging out. The start and the end have a set of their own ([BOOT.md](BOOT.md)). The values are in `src/session/login-sets/aurora.js`, the rules for the desktop in [LOOK.md](LOOK.md), the lock screen in [LOCK.md](LOCK.md).

## Idea

One stands before the window, not yet in the room. The wallpaper is seen as it is; only when someone is asked for does it step back out of focus, and that person comes forward.

## Rules

1. **Nothing lies behind the words.** No box and no panel: clock, name and hint stand on the wallpaper, in the ink that can be read there.
2. **The veil is for asking.** The wallpaper is blurred (`--screen-veil`) only while a password is asked for or someone is welcomed.
3. **People are cards.** They lie on a shelf at the bottom (`--screen-users-*`). The one who is chosen flies to the middle, turning once, and lies beside the password at `--screen-portrait`. Whoever is signed in already has "Signed in" below the name there; on the shelf only the line between the cards tells them apart.
4. **Glass for what can be pressed.** The password field is a long pill, the buttons for power are round.
5. **Moments take their time.** The flights last about a second (`--screen-flight`, `--screen-return`, `--screen-exit`), a screen comes and goes in 0.6 to 0.7s. With reduced motion they do not fly.
