# Bevel: movement

How things move in the design Bevel. What the systems of the time did is in [REFERENCES.md](../REFERENCES.md).

## Idea

A machine that cannot draw a window sixty times a second does not try. It says where something comes from with a few lines, and then the thing is there.

## Rules

1. **A frame, not the window.** When a window opens, is put on a shelf or comes out of one, an empty frame jumps between the two places (`src/desktop/window-frames.js`): six steps of 34ms, three of them seen at once, each larger than the last.
2. **From where it was.** A window that lay on a shelf comes from its card there, a new one from the launcher.
3. **The frame inverts what is below it,** so it is seen on every ground without a colour of its own.
4. **Steps, no curves.** Nothing is eased, faded or bent. Signs of waiting go on by steps as well.
5. **Pressing answers at once.** The light changes sides in the moment of the press.
6. **Signing in ends in steps** as well: the ground of the screen gets dark by a grid of dots that closes in a few pictures.
7. **The wallpaper rests** until the user lets it move on the desktop (Settings › Appearance). That of this design then goes by steps too.
8. **It can be switched off** (Settings › Display › Animations) and does not run with reduced motion.
