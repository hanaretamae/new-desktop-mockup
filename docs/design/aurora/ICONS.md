# Cast Glass: the design language of the app icons

This document is the source of truth for the icons of the first-party apps. They are drawn in `src/design/icon-sets/aurora.js`, the default Icon Set, and shown in the Design Gallery under Symbols and app icons. Flat third-party icons (BLOKK, Relay, Tally, Sloppy Burger) follow their own brands and are outside this language; the tile behind all icons follows FR-1k.

## Idea

Windows, menus and the status bar of the desktop are thin sheets of glass. An icon is a small thing cast from the same glass: thick, coloured, and heavy enough to gather light. Something always lies under or behind the glass, and what the app does is told where the two meet: a sheet in a folder, a pencil on a page, the day that counts in a month.

## 1. Meaning

1. **One object.** Show one familiar thing that is close to what the app does or is called. People who see an icon for the first time go by the distance between picture and meaning more than by its realism.
2. **Known before new.** Start from the sign people know (folder, envelope, cogwheel) and change one thing about it that belongs to this app: the pointer of the web leads out of a round window in Porthole, the point of the question is a drop of glass.
3. **The glass has a job.** The glass piece is the part that opens, covers, marks or measures. It is never added as decoration.
4. **No words.** No letters, but for the extensions of files (section 9), except signs that are the meaning itself (`?`, `</>`, a prompt).

## 2. Outline

1. Each icon can be told from all others by its filled outline alone.
2. Drawings use a 24 × 24 grid and stay between 2 and 22. Round things fill it, square things stay slightly smaller, so that all look equally large.
3. The arrangement follows the object. Pieces may lie off the centre, lean, or stand out over the edge of another; not every icon is a centred badge.
4. **Every symbol is seated**, those of third-party apps too: the middle of its outline lies on the centre of the tile, with as much room on the left as on the right and above as below. All that is drawn counts, also a tail or a badge. `SEATS` in `icon-sets/aurora.js` holds the shift and size of each symbol; a symbol that would leave the grid by this is made smaller.
5. Outer corners have a radius of 2 to 3. Lines are at least 1.1 thick, and those that carry the meaning at least 1.4.
6. At 20px the object must still be known. What is lost at that size must not matter.

## 3. Materials

| Material | What it is for | How it looks |
|---|---|---|
| Solid | What the app is about: paper, wheel, bell, frame | Opaque, a weak light from the upper left |
| Cast glass | The part with a job: front, flap, pencil, badge | Thick, tinted, with a gathered glow |
| Mark | A sign on the surface | One plain colour, usually white |

An icon has exactly one glass piece. It is large, a third of the symbol or more where the object allows it, and it stands out over the edge of the solid part, so that the same thing is seen beside the glass and through it.

| App | Solid | Glass and its job |
|---|---|---|
| Files | Folder and sheet | The front that opens |
| Porthole | Round window with the horizon | The pointer that travels the web |
| Orbit Code | Brackets | The rod that divides |
| Notes | Written page | The pencil that writes |
| Pulse | Sleeve | The record that plays |
| Terminal | Console and prompt | The cursor that waits |
| Mail | Envelope | The flap that closes |
| Calendar | Month | The tile on the day that counts |
| Photos | Sky and sun | The mountain before them |
| Settings | Large wheel | The wheel that drives it |
| Help | Question mark | Its point, the answer |
| Clock | Dial with its hour hand | The piece of time that is measured |
| Matinee | Strip of film | The sign that starts it |
| Bale | Bale of straw | The band that holds it together |
| Calculator | Keys | The display over them |
| System Information | Chip | The lens that looks at it |
| osver | Small window of the system | The Shorthorn, larger than the window |
| Messages | Bubble that was sent | The answer before it |
| System Monitor | Bars of load | The pulse that runs across them |
| Design Gallery | Disc of colour | The drawing triangle |

The tile is plain, white or dark (`#171b25`), and its corners are 27% of its size (`TILE`).

## 4. Light

The rules follow light through thick glass, not a gloss painted on it.

1. Light enters at the upper left and **gathers at the lower right**. The glow is there, inside the piece, and there is no white glint or streak on the upper left.
2. The body keeps its full colour where the light enters.
3. The rim is one thin line inside the outline, bright where the light enters and leaves and faint in between, as on the windows. A wider, faint band within it shows how thick the piece is. A darker hairline of the same melt keeps the edge clear on a white tile.
4. What lies behind the glass is blurred and tinted by it. It stays sharp outside the glass, so the eye can follow it in.
5. Nothing shines on the tile. The only shadow is the neutral one all symbols have.

## 5. Colour

A colour is a **melt** of three tones: the shade of its rim, its body, and the glow where light gathers. The glow is brighter and turns towards a neighbouring hue, as if the glass were lit by the wallpaper.

| Melt | Shade | Body | Glow | Leads |
|---|---|---|---|---|
| Lagoon | `#0b3f9e` | `#2174ea` | `#5fe3ff` | Mail |
| Aurora | `#073a66` | `#0a78a8` | `#7bf7ae` | Aurora, Messages, System Information |
| Dusk | `#2c3c8f` | `#4a66d8` | `#8fc4ff` | Orbit Code |
| Ember | `#a32a10` | `#ee5a2a` | `#ffc24a` | Clock |
| Honey | `#a35a05` | `#f0a01c` | `#ffe873` | Notes, Photos, Bale |
| Berry | `#7d1244` | `#d62f68` | `#ff9a72` | Pulse, Calendar, Design Gallery |
| Fern | `#0c4f3c` | `#1a9264` | `#c0f27a` | Help, System Monitor |
| Tide | `#07474f` | `#0f8c94` | `#86f0c4` | Terminal, osver |
| Iris | `#46208f` | `#8148e0` | `#e6a2ff` | Porthole, Matinee; the folder of videos |
| Slate | `#3a4660` | `#69799a` | `#b9cbe6` | Settings, Calculator |
| Milk | `#a3adc2` | `#dbe2ef` | `#ffffff` | Paper; never leads |

1. One melt leads. One other may stand against it; slate, milk and white are free. The sky of Photos shows more, as that is what it is.
2. Colours belong to things, not to the style: there is no gradient that all icons share, and no rainbow rim.
3. Neighbours in the default dock have different leading melts.
4. The glow of the app in the dock (`APPS[id].color`) is the body of its leading melt.
5. Every icon must read on the white and on the dark tile without changes.
6. Files has no melt but the accent colour of the user, as the folders without a sign have: the body is the accent itself, the shade is darker, the glow lighter. In a window that is not in use the icon keeps it; the folders follow the window.

## 6. Adding an icon

1. Write down in one sentence what the app does, and choose the object and the job of the glass from it.
2. Draw the filled outline and compare it with the others.
3. Draw with `cast(({ solid, glass, define }) => …)`: solids first, then `glass(shape, melt, behind, depth)`, then marks. `behind` takes the same markup as the solids under the glass; `depth` (0 to 1) is how strongly the glass tints it.
4. Choose a melt that its neighbours do not have, and add the app to `LEADING` in `tests/icons.test.mjs`.
5. Seat it: add its shift and size to `SEATS`.
6. Look at it at 150, 40 and 20px on both tiles in the Design Gallery.

## 7. Pictures of the users

The pictures of the users (`src/session/avatars.js`) speak the same language: one thing that says what the name means, one glass piece with a job, the same melts and the same light. They fill their frame, so instead of a tile there is a place: a sky, an evening, a meadow, as one calm gradient.

| User | Place and solid | Glass and its job |
|---|---|---|
| Sora, the sky | Blue sky and a cloud | The kite that flies in it |
| Nagi, a calm sea | Evening and the sun | The sea the sun sinks into |
| Guest | Green and the petals of a flower | Its heart |

## 8. Wallpapers

The Shorthorn and Meadow wallpapers speak this language on the size of a screen. One piece is cast, everything else is solid; the glass blurs what lies behind it, and light gathers at its lower right. When a wallpaper moves, each thing moves as what it is: hot glass flows, grass bends from its root, the ground stays.

| Wallpaper | Solid | Glass and its job |
|---|---|---|
| Shorthorn | The mould in terraces | The mark of the system, still hot |
| Meadow | Sky, sun or moon, hills, field | The tuft of grass that shows the wind |

## 9. Files and folders

What lies in the Files app speaks this language too (`FILE_ART` in `src/design/icon-sets/aurora.js`), without a tile.

1. **Straight from the front.** Nothing leans or is turned, unlike in the app icons. In a grid of many they so stand quietly beside each other.
2. **A file is its kind.** The whole sheet says what it is: a photo is a print, a film a frame of film, an archive is zipped up. Nothing is put over it. A single piece of glass is what matters most in it, and what the sheet has on it goes on underneath and shows through: lines of text, staves, the teeth of the zip.
3. **What a file looks like comes before its kind.** If there is a thumbnail, it is the icon: pictures as a print with a white border, wider than tall; music as its cover, a square. Neither has glass or letters.
4. **Else the extension is on the sheet** (`extensionOf` in `src/apps/file-art.js`): in capitals along the lower edge, in the colour of the kind, as if printed; what shows the kind stands above it. This is the one exception from "no words". A file without an extension has the drawing alone.
5. **A folder is a back with a tab and a cover in front.** This holds for every folder, also for those with a sign. The back is darker and plain, the cover is the glass. Closed, the cover reaches up to just below the tab, so both can be told apart; the edge of the back shows through it, and with a sign also a sheet, softly enough for the sign to stay clear. With something in it, it is open: the cover has come down, and up to three things stand between the two.
6. **The tab is always free.** The things stand like stairs, lowest at the left, and none reaches above the lower end of the tab (`TAB_END`).
7. **What looks out is really in there** (`artInside`), thumbnails included: files before folders, and one of each kind before a second. They are the same drawings as the files themselves, in plain colour instead of glass, as an icon has one piece only, and without letters. Behind the cover they go on, blurred and tinted by it (section 4), and are large enough to be recognised as the same things.
8. **A folder has either a sign or contents to show.** Those that everybody has at home have a sign, which says what is in them, and stay closed. The sign is white, at 1.08 of its size, in the middle of the cover, and can be told apart at 24px. They also have a melt of their own; all others have the accent colour, as they belong to the user.

| Folder | Melt | Sign |
|---|---|---|
| Desktop | Lagoon | Screen |
| Documents | Honey | Lines |
| Downloads | Fern | Arrow |
| Music | Berry | Note |
| Pictures | Ember | Mountains |
| Projects | Dusk | Box |
| Public | Tide | People |
| Templates | Slate | Dashed sheet |
| Videos | Iris | Play |

| File | Sheet | Glass |
|---|---|---|
| Text | White page with lines | The heading, lagoon |
| Code | Dark page with lines in the colours of an editor | Brackets, iris |
| Image | Print of a photo with sky and sun, wider than tall | The mountains, fern |
| Audio | Sheet of music | One large note, berry |
| Video | Frame of film between its holes, wider than tall | The triangle of play, ember |
| Archive | Honey, with the teeth of a zip | Its pull, ember |
| Unknown | Blank white page | The corner that is turned down, slate |

Drives are things and not paper, so they have a case of their own:

| Kind | Solid | Glass and its job |
|---|---|---|
| Drive | Case; smaller and with a plug if it can be unplugged | The disc that keeps everything |

## Sources

The rules on meaning, outline and restraint draw on the [Apple](https://developer.apple.com/design/human-interface-guidelines/app-icons), [Microsoft](https://learn.microsoft.com/windows/apps/design/iconography/app-icon-design) and [GNOME](https://developer.gnome.org/hig/guidelines/app-icons.html) guidelines and on [McDougall and Isherwood (2009)](https://link.springer.com/content/pdf/10.3758/BRM.41.2.325.pdf) on semantic distance. The materials, the light and the melts are our own.
