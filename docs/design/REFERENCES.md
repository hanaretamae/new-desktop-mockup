# Design references

Talks, guidelines and systems this mockup looks at for its design. They are sources of ideas, not requirements; what the mockup does is in [REQUIREMENTS.md](../REQUIREMENTS.md).

## Direction of the desktop

- [Scott Jenson: Are we really going to use the same Desktop UX forever?](https://www.youtube.com/watch?v=V7AfAcQwLW0) (The KDE Community, 2026; [recording at media.ccc.de](https://media.ccc.de/v/kde2026-7-are_we_really_going_to_use_the_same_desktop_ux_forever); CC BY-SA 4.0). According to its description, the desktop has hardly changed for over two decades, much of the experimenting on Linux stays with window management, and the deepest innovations happen at the most mundane level: richer input, better data flows, and breaking out of two-dimensional windows.

Questions it raises for a change to this mockup:

1. Does it make input richer, or only look different?
2. Does it help things move between apps, as the shelves and clipboards are meant to?
3. Does it go beyond arranging flat windows?

## Windows and shelves

- [niri](https://github.com/YaLTeR/niri): columns of windows that scroll.
- Stage Manager of macOS: groups of windows at the side of the screen.

## Desktops of the nineties

For the design [Bevel](bevel/LOOK.md). It takes rules from the guides of the time and no graphics, icons or sounds.

**Light and height**

- Amiga, [User Interface Style Guide](https://wiki.amigaos.net/wiki/UI_Style_Guide_Basics): light comes from the upper left and shadows fall to the lower right; raised means available, recessed means for display only; what is clicked turns from raised to recessed and highlighted; what is unavailable gets a grid of dots; a window is dragged as an outline. Taken over: all but the dots, for which words are engraved, and the outline while dragging.
- Windows, [visual design](https://learn.microsoft.com/en-us/previous-versions/ms997613(v=msdn.10)): one light source at the upper left for everything, a neutral light grey as the ground, and no three-dimensional effect on what is not interactive. Taken over.
- Motif, [colours of shadows](https://users.polytech.unice.fr/~buffa/cours/X11_Motif/motif-faq/part9/faq-doc-18.html): the light and the dark edge and the colour of what is pressed are all derived from the background. Taken over: one grey and its tones.

**Icons**

- Windows, [icons](https://learn.microsoft.com/en-us/previous-versions/ms997621(v=msdn.10)): light from the upper left, a black edge at the bottom and right, a dark grey or dark coloured one at the left and top. Taken over (`outline`).
- CDE, [style guide](https://docs.oracle.com/cd/E19620-01/805-3913/6j3negm32/index.html): eight greys and eight colours, greys first and colours as accents; things seen from the front, slightly from above. Taken over: few colours in few tones, but more colour.
- NeXTSTEP: icons were [drawn on 48 × 48 dots with 2 bits](https://simson.net/ref/NeXT/keith_ohlfs_article.htm), smoothed so that they seem to have more resolution than the screen. Taken over: the grid of 48. Not taken over: no smoothing.
- BeOS: a [description by others](https://github.com/brackendev/haiku-macos-dev/blob/master/docs/beos-icon-style.md) has objects seen from the side and above, lit from the upper left, strongly coloured, without black outlines. Taken over: things instead of signs, the view and three tones for a surface.
- Looked at as screenshots, nothing of them is copied: [BeOS 5](https://guidebookgallery.org/screenshots/beos5), [IRIX 5.3](https://guidebookgallery.org/screenshots/irix53), [OPENSTEP 4.2](https://guidebookgallery.org/screenshots/openstep42), [CDE](https://guidebookgallery.org/screenshots/cde15solaris9), [Mac OS 9](https://guidebookgallery.org/screenshots/macos90). Taken over: things stand on a floor that is seen from above at an angle, and have a short flat shadow there.

**Title bars and controls**

- Height of the window buttons as part of the bar, measured on such pictures: Mac OS 9 59%, NeXTSTEP 67%, BeOS 72%, [Windows 98](https://guidebookgallery.org/screenshots/win98) 78%, CDE and [AmigaOS](https://guidebookgallery.org/screenshots/amigaos204) about all of it. Taken over: 74%.
- NeXTSTEP has both arrows of a scroll bar together and a dimple in the knob, Motif a small raised bar on a button that opens a list and a sunken line around the main button. Taken over.
- Sidebars and sign-in: lists in sunken white fields, and one plate with the name of the system on a patterned ground, as on the Unix workstations. Taken over: both, with words, logo and pattern of our own.

**Type**

- The narrow Garamond of Apple is not free. [Lists of alternatives](https://fontalternatives.com/alternatives/garamond/) name free faces; [Instrument Serif](https://github.com/Instrument/instrument-serif) (SIL Open Font License) is narrow by itself. It is in `assets/fonts/` with its licence.

**Choosing**

- OS/2 and CUA, [Object-Oriented Interface Design](https://archive.org/details/sc34-4399-00): emphasis tells apart chosen, source and target of a drag, in use and unavailable. Taken over: these are different signs here too.
- The files darkened with their name inverted and the bar in a menu that follows the pointer are from memory of the systems; no source was found that states them as a rule.

**Movement**

- Classic Mac OS: opening something showed [zooming rectangles](https://tidbits.com/1991/12/16/zoom-animation), slow enough on a slow machine that people removed them. Taken over: the frames, but quick, and with a switch.
- Windows [animates the caption](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-drawanimatedrects) of a window between two places. Taken over: that it starts where the window was.

**Start and end**

- Classic Mac OS: a small [box that welcomes, with a bar and the icons of the extensions](https://www.wikiwand.com/en/Happy_Mac) appearing one after the other at the bottom left. Taken over: the box, the bar and the row; the words, the logo and the pictures are ours.
- Windows 95 had [three pictures](https://en.wikipedia.org/wiki/LOGO.SYS): one for the start, one for waiting while it shuts down, one that says it is safe to switch off. Taken over: that the end has two parts, and that the second is a request. Not taken over: the clouds and the wording.
- NeXTSTEP could show [a logo or all that it did](https://toastytech.com/guis/ns08.html). Taken over: Escape shows the console in every design.

**Sound**

- System 7: the alert later called [Sosumi](https://en.wikipedia.org/wiki/Sosumi) is a single short diminished chord on a xylophone, renamed as "chime" was too musical for the lawyers. Taken over: one chord, struck once, that is no music. Not taken over: the chord and the instrument.
- Its author made the [start of the Mac](https://reekes.net/sosumi-story-mac-startup-sound) with several synthesizers, one broad chord after the last one of a song. Taken over: one chord instead of a tune.
- Windows 95: the start was ordered with [a long list of adjectives and a length of 3¼ seconds](https://faroutmagazine.co.uk/how-brian-eno-created-the-microsoft-windows-95-startup-sound). Taken over: that it is short.
- [Sounds of BeOS](https://archive.org/details/beos-sounds), measured: loudest at the first moment, 15 to 40% of that after a tenth of a second, very different in both ears, partials that do not fit each other above a low body. Taken over: this behaviour. No recording is used, and no figure repeated.
- The Amiga guide also says that sound must not be the only cue and can be switched off. Taken over.

- The welcome of [Mac OS 9](https://guidebookgallery.org/screenshots/macos90): its name takes two thirds of the picture, the face above it one third. Taken over for the start of Bevel: these proportions.

## Between the nineties and today

For the design Aquarelle: the visual style called Watercolor in test versions of Windows "Whistler" (2000 to 2001), the first one made with the new interface for visual styles. It was meant to improve on the look in use since 1995, with a [conservative design and blue accents](https://en.wikipedia.org/wiki/Windows_XP_visual_styles), and did not ship. Looked at as screenshots only; nothing of it is copied or part of this project.

- [Build 2257](https://guidebookgallery.org/screenshots/whistler2257): headings with a line that fades, orange beside the blue. Taken over: the fading line, and orange as the only other colour. Changed: orange is kept for the pointer and the keyboard.
- Measured on a later build: a flat blue frame, bars of a warm ivory, white sheets with thin lines, a menu with a blue head and foot. Taken over: warm ivory with cold blue, one colour in several depths, lines in place of plates. Changed: the blue is made from the accent colour.
- [Build 2419](https://www.tumblr.com/never-obsolete/662510239873155072/windows-whistler-build-2419) and its [start](https://never-obsolete.tumblr.com/post/662698899154386944/windows-whistler-build-2419-startup-animation), the last one with the style: name and logo on black with a few coloured strokes, a sign-in page. Taken over: black, strokes that light up, a page with a strip. No picture of its lock screen or of the menu behind F8 was found; what the mockup has there is made up in keeping with the rest.
- The logo of Windows XP. Taken over at the user's wish, for the head of the ox alone: few simple shapes with a gap, one full colour with a faint gradient in each, a thin darker edge, the wave. The [marks of MSN](https://commons.wikimedia.org/wiki/File:MSN_logos_historic.png) of those years are as simple. Not taken over: four panes and their colours.
- Title bars, measured on the pictures of 2250 and 2257. Taken over: two blues that meet in small squares before the buttons (arranged as there: eleven on a grid of five by four over the height of the bar, in four tones with a soft shadow), a flat deeper blue for windows not in use, buttons as thin outlines without a fill, a low bar. Changed: the three buttons are evenly apart, there minimize and maximize share an edge; and they stay where they are in the other designs, there they are at the right.
- Default buttons there have a soft blue ring inside their line. Taken over.
- Not taken over: the arrangement of the start menu and the taskbar, the name, the pictures and the sounds.
- Its place in time ([development](https://en.wikipedia.org/wiki/Development_of_Windows_XP)): after grey plates and before coloured, shining ones. That is what the design is to show, so [LOOK.md](aquarelle/LOOK.md#between-two-times) compares the three designs.

### Build by build

What is known of the look from build 2223 to 2419. "Seen" is from pictures; "described" is only from what others wrote, and nothing was drawn after it.

| Build | Look | Basis |
| --- | --- | --- |
| [2223](https://www.digibarn.com/collections/screenshots/XP%20Whistler%20Build%202223/) (April 2000) | no visual style yet: grey plates and a title bar that runs from dark to light blue, as in Windows 2000 | seen |
| [2250](http://drewc.users3.50megs.com/whistler2250.htm) (July 2000) | the first with the style, then called Professional: a title bar in one flat blue without squares, outlined buttons, a white taskbar with a blue Start button, pale blue entries under the pointer in menus; a hidden start panel in two columns | seen |
| [2257](https://guidebookgallery.org/screenshots/whistler2257) (August 2000) | two blues with squares between them, red frames for windows that wait, headings with fading lines, the start panel in use, a white sign-in screen with a blue strip at the left | seen |
| 2264 and [2267](https://betawiki.net/wiki/Windows_XP_build_2267_(idx01.000910-1316)) | sign-in screen from the first start on, new help | described |
| [2276](https://betawiki.net/wiki/Windows_XP_build_2276) | the installer in the blue of the style | described |
| 2287 and [2296](https://betawiki.net/wiki/Windows_XP_build_2296) (Beta 1, October 2000) | no change of the style found | described |
| [2410](https://www.betaarchive.com/wiki/index.php/Windows_XP/5.1.2410.main.001208-1937) (December 2000) | the style is now called Watercolor; some symbols with more colours; a start page | described |
| 2416 and [2419](https://never-obsolete.tumblr.com/post/663053777578950656/windows-whistler-build-2419-watercolor-theme) (January 2001) | the last with the style; the installer already has the look that followed | seen (2419) |

### Movement between the nineties and today

No source describes movements of Watercolor itself. A visual style of that time held pictures and measures; what moved belonged to the system below it, which was the successor of Windows 2000. So the systems before and after are the evidence, and that Whistler had what both have is an inference.

- Windows 98: menus, lists and windows [could be animated, with one switch for all](https://technet.microsoft.com/en-us/library/cc767067.aspx). A user of 1999 remembers its menus as [scrolling, and annoying](https://lists.gnome.org/archives/gnome-devel-list/1999-December/msg00208.html).
- Windows 2000: Microsoft [names what is new](https://technet.microsoft.com/en-us/query/ms997507): menus and tooltips fade in, the selection of a menu fades out, the pointer has a soft shadow, pictures that are dragged are see-through. A transition "shouldn't take longer than 200 milliseconds", and the chosen entry fades after the menu is dismissed, to show that it was the right one and to fill the time until something happens. Taken over: the fade, its limit, and the entry that stays.
- The same [user of 1999](https://lists.gnome.org/archives/gnome-devel-list/1999-December/msg00208.html) saw about three pictures of a fade, none when going from menu to menu, and the entry leaving a little after its menu. Taken over. [Others](https://forums.anandtech.com/threads/poll-do-you-use-the-fading-effects-of-windows-2000.555332/post-2011342) found it too slow and switched it off. Taken over: a switch.
- Windows XP: [a list of switches](https://ftp.zx.net.nz/pub/archive/ftp.microsoft.com/MISC/KB/en-us/288/186.HTM) for windows that are minimized and maximized, menus, tooltips, the chosen entry, shadows, lists that slide open and buttons that slide on the taskbar. Not taken over: the last two.
- The [caption that travels](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-drawanimatedrects) between two places. Taken over for shelves.
- `AnimateWindow` [warns against animating a window that has a shadow](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-animatewindow), as it jerks. In keeping with that, whole windows do not move here.
- Not taken over, as the desktop has no windows that block others: the [red frame](https://guidebookgallery.org/screenshots/whistler2257) of a window that waits for its dialog.

### The sounds between the nineties and today

- [Sounds of Windows 2000](https://archive.org/details/Microsoft_Windows-2000-System-Sounds) and [of Windows XP](https://archive.org/details/windows-xp-sounds_202601), listened to by measuring only: length, loudness over time, width and the tones that carry. The first are soft beds with an added sixth or ninth, quiet and wide; the second a piano and an orchestra, close and short. Taken over: a place between them. Not taken over: any chord, figure or recording.

## What makes a beta look like one

For the Shorthorn wallpaper and osver.

- **It says what it is.** A pre-release version carries its name and build in the lower right corner of the desktop, where [Microsoft](https://learn.microsoft.com/en-us/windows-insider/release-notes/beta-26h1/preview-build-28020-2236) calls it normal for test builds. Here: the name, "For testing purposes only" and the build, in that corner, on every wallpaper.
- **It is not finished, and shows it.** The builds of Whistler, later Windows XP, went [through a plain colour, branding pictures of older versions under wrong file names and several stand-ins](https://windowswallpaper.miraheze.org/wiki/Whistler) before the final wallpaper. Here: the mark on the wallpaper has just been cast and still glows.
- **It has a joke for those who look closely.** The fish of the Windows 7 beta was a [betta, blowing seven bubbles](https://devblogs.microsoft.com/oldnewthing/20100901-00/?p=12973); the pattern on early builds of Windows 8, taken for a mark to trace leaks, was [a puzzle that says "Start Me Up"](https://www.thurrott.com/windows/157181/leaking-windows-8-truth-behind-security-wallpaper).
- **It has its own picture, not the one of another beta.** The builds of Longhorn from late 2002 to 2003 had [curtains of light with the milestone written on them](https://windowswallpaper.miraheze.org/wiki/Longhorn). Such a picture reads as Longhorn at once and is therefore not used as a wallpaper. Its light is quoted in one place, behind the track that plays ([SPEC.md](../SPEC.md), Aurora), where the colours come from the cover.

## What a Shorthorn looks like

For the mark of the system, which the logo, the wallpaper and the icon of osver share.

- Bruce, [The present system of judging stock](https://archive.org/details/presentsystemofj00brucrich) (1877), on the horn: "comparatively short, moderately thick, well-shaped", and it "should incline outwards and not much upwards"; a wide forehead shows vigour. Taken over: all of it.
- The [Beef Shorthorn Cattle Society](https://www.beefshorthorn.org/about-beef-shorthorn/breed-characteristics) asks for a broad muzzle. Taken over.
- Horns of a [Texas Longhorn](https://en.wikipedia.org/wiki/Texas_Longhorn) can span more than 2.4 m. The former mark on the wallpaper had horns that rose high beyond a narrow face without ears, and read as one of those.

## Settings as files

- [KDL 2.0](https://kdl.dev/spec) and the way [niri](https://github.com/niri-wm/niri/wiki/Configuration:-Introduction) is set up with it: one node for each part, with plain names.
- The split into window manager, shell and login manager follows Linux desktops put together from separate programs.

## What an aurora looks like

For the light behind the track that plays.

- Its lower edge [is clearer than its upper one](https://cloudatlas.wmo.int/en/polar-aurora-forms.html), and [the sky below is clear](https://britastro.org/node/12495). Taken over: a waving lower edge, at the farther curtain, and light that melts away upwards. The nearer curtain begins below the part it fills, so that no second line lies across what stands on it.
- Its colour [changes with the height](https://www.nps.gov/articles/-articles-aps-v8-i1-c9.htm): green from oxygen lower down, red higher up, sometimes a purple border below. Taken over: a foot, a body and a top of different colours. Not taken over: those colours; ours come from the picture.
- It moves along itself: [bright surges travel along a curtain](https://www.gi.alaska.edu/alaska-science-forum/auroral-substorm). Taken over: folds that drift and brightness that runs along them, slowly.
- [The aurora of Longhorn](https://longhorn.ms/aurora-aero/) fills the whole preview panel or desktop with vertical shafts of light, broad ones and a few thin lines, over a plain gradient. Taken over: that it fills the whole part of the window, and that light differs from shaft to shaft. Not taken over: the thin lines, the horizon, the blue and violet, and the straightness of the shafts.

## The directory tree

- [Filesystem Hierarchy Standard 3.0](https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html): the folders at the root and what belongs in them. The merged `/usr` with links from `/bin`, `/sbin` and `/lib` is newer practice, not part of it.
- [XDG Base Directory Specification](https://specifications.freedesktop.org/basedir-spec/latest/): `.config`, `.local/share`, `.local/state`, `.cache`.
- [xdg-user-dirs](https://www.freedesktop.org/wiki/Software/xdg-user-dirs/): the folders in the home folder, `user-dirs.dirs` and its defaults in `/etc/xdg`.
- [Desktop Entry Specification](https://specifications.freedesktop.org/desktop-entry-spec/latest/) and [Sound Naming Specification](https://specifications.freedesktop.org/sound-naming-spec/latest/): the starters and the names of the sounds.

## Icons

- The sources of the icon language are listed in [ICONS.md](aurora/ICONS.md#sources).

## Sounds

- The sources of the sound language are listed in [SOUNDS.md](aurora/SOUNDS.md#sources).
