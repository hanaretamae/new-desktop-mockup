# Bevel: the sounds

The Sound Set of the design Bevel. The scores are in `src/sound/sound-sets/bevel.js`; `src/sound/cast-sound.js` plays them.

## Idea

A computer of the nineties did not beep and did not play tunes: it had a sound card and a drawer full of short recordings of things somebody had found and struck. Each sound is one thing that is struck, plucked, blown or falls into water.

## Rules

1. **One sound is one gesture,** except the start and the end (4). A thing sounds once, or twice in the same way. No tones run up or down; that is what makes a sound seem to come from a generator.
2. **What sounds tells them apart,** not which notes: a bowl, a tin, a slab, a bottle, a drop, a pair of strings, a horn.
3. **Tension is a chord struck once and short.** An alert has two tones side by side and a third that does not fit, all at the same moment.
4. **The start and the end are composed** and tell a story together. They may be long (about 15 and 10 seconds), as on the workstations of that time. Their theme is a call of three tones, A, E and where it goes from there, on an even beat with eight beats in a bar, over a low D that nearly always stays.
   - *The start: before dawn, in a dark hall.* One soft chord is there from the first moment, and close by a pipe (`bottle`) calls, an octave above the horn that will answer, where the chord leaves it room (no tone of the chord lies near it): A, E, and it sinks back to D. Dark, but not faint: the beginning can be heard on small speakers too. The chords below are dark (B flat, G minor) and nobody answers. Steps come nearer (`skin`), a horn (`brass`) takes up the call over C, and this time it goes up to F sharp: D major, the doors are open, plate, strings and choir sound at once. The day looks into the distance once (G) and is there.
   - *The end: evening in the same hall.* The horn takes the theme home the other way round: F sharp, E, A. A shadow passes over the same dark chords and the pipe is alone again. Then its B flat sinks into A, the chord turns to major, very softly, and one last bowl rings.
   - No neat runs: wide steps, long tones, and each step has a reason in the story.
5. **Bends say where something goes.** What is connected slides up into its tone, what is removed slides out of it; a battery that runs low sinks.
6. **A hand across the strings** (`strum`) for signing in, and the other way for logging out.
7. **Things that behave, not sums of clean tones** (`src/sound/found-sounds.js`). Struck: `slab`, `bowl`, `bell`, `tin`, `gong`, `skin`, each a body that rings in partials that do not fit each other, hit by a short noise. Besides them `pluck` (a pair of strings), `bottle` (blown), `water` (a bubble), `tongue` (a jaw harp) and `honk` (a horn with a reed). All are computed. A blow is loudest at its first moment, differs in both ears, and the same score always gives the same sound.
8. **Not a sound chip.** No square waves and no quick broken chords: that is the decade before.
9. **Recorded close by:** a room of 0.4 to 1.3 seconds and little above 7kHz (`bright`).
10. **A tape that stops** (`winds`) for an empty battery. Not for the end: it is a farewell, not a failure.
11. **An even beat** where something sounds more than once, no change of speed, and no clicks: every tone takes a moment to begin.
12. **Written for this system.** No sound quotes one of a system that existed.
13. **Never the only sign.** Whatever sounds can also be seen, and sounds can be switched off.
