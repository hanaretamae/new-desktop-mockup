# Enamel: the sounds

The Sound Set of the design Enamel. The scores are in `src/sound/sound-sets/enamel.js`; `src/sound/cast-sound.js` plays them.

## Idea

The system it follows stands between two others, and so do its sounds. From the older one come wood and strings: a piano, a harp and an orchestra that breathes below them. From the younger one come thin glass, which begins softly, and a tone that is drawn, not struck, and hangs in the air after the rest. The start is a window that is opened in the morning.

No recording of these systems was used or measured, and no tune of theirs is repeated. What is said of how they were made is in [REFERENCES.md](../REFERENCES.md#the-blue-builds-of-2002-and-2003).

## Rules

1. **Something warm and something clear in every large sound:** strings, harp or piano below, glass or air above.
2. **One theme:** up a fourth, a step back, up a fifth (F sharp, B, A, E), and then it settles on D. The start plays it, signing in has its last leap alone, signing out the same leap downwards, and the end goes home from its highest tone.
3. **The key is D, and the chords leave room:** most have a second or a fourth in them, so that they are friendly without being sweet.
4. **All others are one gesture:** one stroke, or two if they call. There is no run of tones; a harp chord is one hand over the strings.
5. **Who plays tells the sounds apart:** glass for the system and what is finished, the harp for what people write and what is asked, the piano, low, for what needs care, and air for current and devices.
6. **Soft at the beginning, long in the room.** Glass takes 14 thousandths of a second to begin and air a sixth of a second; nothing clicks.
7. **Bad news are low and close together,** not loud.
8. **Lengths:** 6.9 seconds for the start, 5.8 for the end, about 3 for signing in and out, 0.6 to 1.7 for the others, 5 for the timer.

## Voices

In `THINGS` (`src/sound/cast-sound.js`): `harp`, a finger on a long string; `crystal`, thin glass with a soft beginning; `air`, a drawn string whose overtones come late. The piano is the recorded one (`grand`), with a little of the recorded glass behind it.
