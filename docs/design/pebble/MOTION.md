# Pebble: movement

How things move in the design Pebble.

## Idea

What is moved hangs on a spring. It goes a little too far and settles, so one feels that it has weight.

## Rules

1. **Three springs:** fast for what is pressed (`--ease-press`, damping 0.6), the usual one for what comes and goes (`--ease-spring`, 0.8) and a slow one for what crosses the screen (`--ease-apple`, 0.8). They are written as `linear()` with the values of `springEasing` in `src/ui/motion.js`.
2. **Only place, size and form swing.** Colours and how much one sees through do not go too far; they only fade.
3. **A form changes into another form.** Corners shrink while a button is held, people change their shape under the pointer.
4. **Menus and windows grow from 0.8 to 0.9 of their size,** from the corner they belong to.
5. **Waiting** goes through seven shapes in 4.55 seconds, two turns in all.
6. The setting Animations is offered and switches all of this off; the forms then change at once.
