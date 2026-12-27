# The Way of the Light: the design language of the system sounds

This document is the source of truth for the sounds of the system. Their scores are in `src/sound/sound-sets/aurora.js`, the default Sound Set, `src/sound/recordings.js` holds the recorded notes, and `src/sound/cast-sound.js` makes the sounds from both. The music and effects of apps such as Sloppy Burger follow their own rules.

## Idea

The whole system is a room of glass that light passes through. Windows are panes. Icons are cast from glass that gathers light ([ICONS.md](ICONS.md)). The wallpaper is light hung up in sheets. The sounds belong to the same room: **each follows one beam of light** and tells where it goes and what it meets.

It is a built room with storeys, windows and a floor, not a landscape. Nothing in it sounds of wood, meadow or folk music, whatever the name of the system may suggest.

## 1. Light has one speed

1. **All strokes of a sound lie on an even beat of 0.28 s.** Nothing speeds up or slows down, and no stroke comes early for effect. A brief sound of three strokes or more may leave out one beat before the last: something is in the air, and then lands.
2. What is heard all day goes a shorter way and takes half a beat, 0.14 s. So does the timer, which is in a hurry.
3. Only the timer pauses, for four of its beats, before it says the same again.
4. What makes a sound alive is therefore not its pace but **how high and how far the beam goes, how brightly it lands, what it lands on, and how it is played** (section 6).

## 2. The stories

Every note is one place the beam touches. A note nobody can account for is left out.

| Sound | Touch | Where the beam goes | Notes |
|---|---|---|---|
| Startup | Grand piano | **It comes in.** Through the window, down to the floor, and up through all storeys; the whole room is lit. | F4 B♭3 C5 |
| Sign in | Glass | **A pane turns towards you.** It gives way a little; then the light climbs, pane by pane, until it falls on your face. | D4 C4 F4 B♭4 |
| Log out | Glass | **The pane turns away.** The same way backwards. The beam does not go out, it goes on elsewhere, so the end stays open. | B♭4 F4 C4 D4 |
| Shut down | Grand piano | **It leaves the way it came,** and what remains is the dark floor. | C5 B♭3 F4 B♭2 |
| Lock | Grand piano | **The glass turns to frost.** The beam drops and stays inside; one still sees that there is light. | F4 B♭3 |
| Notification | FM piano | **A glint.** The beam strikes an edge and springs up. | D4 A4 |
| Alert | Grand piano | **A knock on the pane.** Twice on the same spot; the pane gives way a little, and light springs through. | D4 D4 C4 G4 |
| Error | FM piano | **The beam is broken.** It is not let through but bent aside, to the one place where nothing fits, and two edges rub. | A4 E♭4, with a D4 against the last |
| Timer | FM piano | **A beacon.** The light flits to and fro between two panes and stays on the one above; then the same again, for who did not look up. | F4 G4 F4 G4 C5, pause, the same again |
| Mail | FM piano | **A letter through a slot.** Two taps from one side to the other, a beat in the air; then it lies there and opens. | F4 C4 – G4 with C4 |
| Message | Glass | **"Hey" from the other side of the pane:** a breath, then a voice that slides up to its tone. | C4 F4 |
| Reminder | FM piano | **A clock.** Tick, tock, dry and small, a beat of silence, and it strikes. | G4 D4 – G4 with D4 C4 |
| Question | Grand piano | **Someone holds the door.** Two soft steps, a beat that looks at you, and an open fifth that hangs in the air. | D4 G4 – F4 with B♭3 |
| Warning | Grand piano | **A cloud before the sun.** A firm stroke, the light falls, and what comes back flickers and stays dim. | F4 C4, D4 with G3 |
| Device connected | FM piano | **A pane is set in.** Lifted over the sill from the side, it sinks into its frame and sits. | G4 A4, D4 with A3 |
| Device removed | FM piano | **It comes free,** goes up and leaves to where it came from: the same backwards. | D4 with A3, A4 G4 |
| Charging | FM piano | **A day that breaks.** Nothing is struck; three tones well up into each other and get brighter. | D4 C4 G4 |
| Low battery | FM piano | **The lamp tires:** one single tone that wavers, sags and goes dull. | G4 |
| Battery almost empty | FM piano | **Its last flicker.** It flares up once, a beat of dark, and what is left gutters out. | F4 G4 – C4 |
| Screenshot | FM piano | **A camera, from outside.** The shutter closes softly and opens again: two muffled touches. | G4 C4 |
| Trash emptied | Grand piano | **Thrown in a bow.** Two light touches, a beat in the air, and it lands, heavy and dull. | D4 G4 – C4 with F3 |
| Task finished | FM piano | **Up the stairs** with light feet, left and right, each step stronger, and arms thrown up at the top. | C4 G4 D4 A4 with D4 G4 |
| Volume | FM piano | **One spark,** to see how bright it is. | F4 |

A dash is a beat that is left out. What belongs together is built together: leaving is arriving backwards.

## 3. The steps of the beam

1. **Seconds, fourths and fifths.** These open steps leave room between the notes, like panes with air between them. Only the alert touches the same place twice, as one knocks.
2. **No broken triads.** Going up and down a major chord (C–E–G) is the sound of nursery and folk songs, and of a doorbell.
3. The scale is B♭ major, and its ninth, C over B♭, is the colour of the system: it is in the start, and in the last chord.
4. **The tritone belongs to the error alone.** It is told apart by that step, its fall and the rub, not by loudness or sharpness. What arrives or asks ends upwards. Only what comes to rest or runs out sinks (device connected, battery, trash), without the rub.
5. **No signal of two tones to and fro for a message.** An electric piano that goes up and down a fourth or fifth is the alert of other systems. An alert is told by its knock.
6. A sound of three notes or more goes both up and down. The strongest note of each is at least 1.3 times as strong as its weakest; what is touched lightly is a little darker as well.
7. **No sound may be taken for one of another system.** The contour is what people recognise: two tones up for a device that is plugged in, two tones down for one that is taken out, a falling row for a battery that runs low are known from Windows and are not used. Where a story leads there, tell it from the other side: a pane that is set in sinks into its frame.
8. The start has three notes. It is heard first and most, and stays simple.

## 4. Every sound spreads

A room answers whatever sounds in it. **Every sound, the short ones too, ends in the room and not at its last note**; how far it spreads depends on how rarely it is heard.

| Kind | Sounds | Strokes | Then | In all |
|---|---|---|---|---|
| Moment | Startup, sign in, log out, shut down, lock | Up to 4 s | The choir opens with the last stroke, and both spread | Up to 7 s |
| Call | Timer | Up to 3.8 s | A wide echo after the second round | Up to 5 s |
| Brief | All others | Up to 0.8 s | **A breath of space**: soft, wider than the note itself, gone after about half a second | Up to 1.5 s |

1. Near is dry and in the middle, far is soft and wide. The strokes stay clear, because what spreads comes 0.035 s later and much softer.
2. The breath of a brief sound is noticed when it is missing, not when it is there. It never delays anything: the message is told with the last stroke.
3. The choir is for moments only. Heard fifty times a day, a voice would be too much.

### The choir

It says "fwaa": the light spreads. It is the same choir everywhere, six singers to each tone, because it is the voice of the room. What changes is what it sings and how far it opens its mouth.

| Sound | Chord | How it opens |
|---|---|---|
| Startup | B♭2 F3 C4 D4 F4 | From "oo" to "ah" in 1.5 s, the widest chord of all: the room fills |
| Sign in | F3 B♭3 C4 F4 | Quickly, and stays open: a welcome |
| Log out | E♭3 B♭3 D4 F4 | Halfway, on the fourth, and closes again: the way goes on |
| Shut down | B♭2 F3 B♭3 D4 | Is open already and closes to a hum while it sinks |
| Lock | F3 C4 | Hardly opens: a hum behind frosted glass |

## 5. Touch and glass

1. **Every stroke is a touch and the glass that answers it.** The answer is always the same material: wine glasses, really rubbed and recorded. This is what makes the sounds one family.
2. **One sound, one touch.** The touch tells who speaks: the *grand piano*, softly played, is the building itself (start, shut down, lock, and whenever it asks for attention: alert, question, warning, and the trash it carries out); *glass alone* is people, who come and go and write; the *FM piano*, a clear electronic tone, is the machine that has something to say.
3. **Nothing rustic.** Harps, thumb pianos, upright pianos, wooden bars and bells are not used. Metal bars only stand for glass and are hard on the ear.
4. **Recorded notes.** A computed tone is the same every time and in every place; that is what makes it sound artificial. No touch is moved by more than five half steps.
5. The voices and the space are computed. Each singer is a little off, finds the tone from just below and has a vibrato of their own.

## 6. How it is played

The touch says who speaks and never changes for effect. What gives a sound its face is the way it is played, as one player can tell many things on one instrument.

| Means | What it says | Where |
|---|---|---|
| Dry, without ring or room | Small, light, on the way | Mail, reminder, screenshot, trash, task finished |
| Tones struck together (`with`), only seconds, fourths and fifths below the note | Has arrived, is whole | Mail, reminder, question, devices, task finished |
| Grows instead of being struck (`swell`) | Breath, flow | Message, charging |
| Slides up to its tone (`bend`) | A voice; for people alone | Message |
| Leaves its tone while it fades (`sink`) | Strength gives out; for the battery alone | Battery |
| Flickers (`tremble`) | Light that is in danger | Warning, battery |
| Gets brighter or duller (`shine`) | Fills up, goes out, lands on something soft | Charging, battery, device removed, warning, trash |
| Moves across the room (`travel`, `pan`) | Comes, goes, walks | Mail, devices, trash, task finished |

1. **One gesture for each sound.** It can be told in a word: slides through, says hey, ticks, waits, darkens, settles, leaves, dawns, sags, gutters, blinks, lands, climbs. If two sounds need the same word, one of them is not finished.
2. It must be plain enough to be heard on small speakers and with one ear; the side a sound comes from only adds to it.
3. None of it makes a sound longer, louder or sharper than sections 4 and 8 allow.

## 7. Sounds of things: skeuomorphism

Icons show a thing one knows, cast in glass. Sounds do the same: **a sound that stands for an act follows the thing that does it in the real world**, so that it is understood at the first hearing.

| Sound | The thing | What is taken from it |
|---|---|---|
| Screenshot | The shutter of a camera | Shut and open: two short touches, the second deeper, both muffled |
| Reminder | A clock that strikes | Tick and tock, then the bell |
| Mail | The slot of a letter box | It slides through from one side to the other, and lies there |
| Device connected, removed | A window pane and its frame | It sinks in and sits; it comes free and goes |
| Trash emptied | Something thrown into a bin | The bow through the air, the dull landing |
| Low battery, almost empty | A lamp | It wavers; it gutters out |
| Charging | Daybreak | It gets light without a beginning |
| Message | A person | A voice that slides up |

1. **Take the movement, not the recording.** What is copied is the order, the weight and the direction of the thing: what comes first, what is heavy, where it goes. The thing is then played with the touch of the sound and in the scale of the system. No recorded cameras, bells or paper.
2. **One thing for each sound, and one that people know.** If it has to be explained, take another.
3. **No noises.** Clicks, clacks and rattling are what is tiring about things. A mechanism is played like everything else, as a dry touch, and rather too softly than too clearly.
4. **Glass stays the material.** The same glass answers in the same room, so that a camera and a clock belong to one system.
5. What has no thing in the world (notification, alert, error, question) follows the beam of light alone. Nothing is invented for it.
6. It sounds once and is over. A thing is quoted, not performed: no winding film, no second tick for charm.

## 8. Pleasant to the ear

1. **Nothing rings in the ears.** No stroke is higher than C5 and no voice of the choir higher than A4. The overtones of the FM piano are taken down above 1 to 1.5 kHz, those of the glass above 1.3 kHz, and everything above 5.2 kHz.
2. Tones below B♭3 are answered by a glass an octave higher, as large glasses are dull.
3. All sounds are levelled by their loudest third of a second and then weighted by `loud`: the volume and the notification are the quietest, startup and the timer the loudest. No peak exceeds 0.73.

## 9. Adding a sound

1. Write its story in one or two sentences: where does the beam go, and what does that mean to the user? If it goes nowhere, it needs no sound.
2. Decide on the kind. If in doubt, it is brief.
3. Choose its touch by who speaks (section 5).
4. If it stands for an act, name the thing that does it (section 7) and follow its movement.
5. Write one note for each place the beam touches, on the beat. If it is the opposite of another sound, turn that one round.
6. Add the story as a comment in `src/sound/sound-sets/aurora.js` and as a row above.
7. Run `tests/sounds.test.mjs`, which measures the made sound: beat, steps, separate strokes, range, loudness, how it spreads, its gesture, peaks and the scale.
8. Listen to it in Settings › Sound, on small speakers too, and ten times in a row if it is brief.

## Recordings

All notes are in the public domain (CC0 1.0) and come from the [Versilian Community Sample Library](https://github.com/sgossner/VCSL). They were cut, mixed to mono, levelled and saved with 24 kHz and 16 bits in `assets/sounds/`; the number in a file name is the MIDI key.

| Player | Folder |
|---|---|
| `grand` | `Chordophones/Zithers/Grand Piano, Steinway B/Sus`, the softest layer |
| `fm` | `Electrophones/TX81Z/FM Piano`, the softest layer |
| `glass` | `Idiophones/Friction Idiophones/Wine Glasses/Sustains` |

## Sources

- The scheme known as that of Longhorn [comes from a Samsung theme for Windows XP](https://en.wikipedia.org/wiki/Development_of_Windows_Vista) and was in no official build. Its [startup lasts about twelve seconds, signing in and out about four](https://downloads.khinsider.com/game-soundtracks/album/samsung-theme-for-windows-xp-windows-gamerip-2005). Taken over: long, airy moments. Not taken over: melodies or samples.
- The start of Windows Vista [follows the rhythm of its name](https://news.softpedia.com/news/The-Windows-Vista-4-Chords-4-Seconds-Startup-Masterpiece-39974.shtml), with glassy melodies above a fading soundscape. Taken over: few notes above a sound that spreads. Not taken over: a rhythm from the name.
- Windows 11 made its sounds [rounder and calmer](https://www.techspot.com/news/91139-microsoft-made-calmer-system-sounds-windows-11-dark.html); Matthew Bennett of Microsoft wants product sounds that are [no recorded instruments and are measured in milliseconds](https://news.microsoft.com/en-au/features/how-microsoft-is-cutting-through-the-noise-to-create-a-more-useful-beautiful-sound-world/). Taken over: soft attacks, brief sounds for every day. Not taken over: doing without recorded instruments, see section 5.
- macOS Big Sur built its new alerts [from pieces of the old ones](https://www.macstories.net/stories/macos-big-sur-the-macstories-review/4). Taken over: one material, glass, in everything.
- [Google](https://design.google/library/ux-sound-haptic-material-design) found that much expression in every single sound harms the experience. Taken over: only moments have the choir and take their time; what is heard all day has one small gesture.
- [Brewster, Wright and Edwards](https://www.dcs.gla.ac.uk/~stephen/earcon_guidelines.shtml) tested short signal tones: they are told apart by timbre and rhythm rather than pitch, the last note should be slightly longer, and loudness should stay in a narrow range. Taken over: three touches that tell who speaks, a different number of strokes, and a longer last note.
- Shorter overtones make a signal [less annoying without making it harder to notice](https://experts.mcmaster.ca/scholarly-works/2232129). Taken over: softly played instruments and little above 5 kHz.
- Which chords please [depends much on how familiar they are](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8833847/). Taken over: a major key and plain, open steps.
- The vowel of a voice is given by [the resonances of the throat](https://en.wikipedia.org/wiki/Formant); the values used here are the usual ones for sung "oo" and "ah".
