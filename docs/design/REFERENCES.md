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

- Clocks, looked at in such pictures: BeOS 5 has the time in a hollow with a thin edge, a tone darker than its bar; Mac OS 9 as plain bold words on the menu bar; OPENSTEP 4.2 as green figures of a display above a sheet of a calendar. Taken over: the hollow of BeOS, as our bar is grey and holds other things too.
- What stands beside the clock, looked at in pictures of [Windows 95](https://guidebookgallery.org/screenshots/win95osr2), [98](https://guidebookgallery.org/screenshots/win98) and [NT 4](https://guidebookgallery.org/screenshots/winnt40), BeOS 5, Mac OS 9, OPENSTEP 4.2, CDE and [AmigaOS 2](https://guidebookgallery.org/screenshots/amigaos204): the first four have bare pictures in colour, without plates or frames, in one hollow together with the time; Mac OS bare words and pictures on the bar, parted by a groove; CDE bare pictures on a panel, parted by grooves, with a small arrow above each for what opens; AmigaOS has only the two gadgets of the screen, cells of its bar; OPENSTEP alone gives each a raised tile. Taken over: the hollow for the tray and the permissions, the groove and the arrow for the Control Center.
- Height of the window buttons as part of the bar, measured on such pictures: Mac OS 9 59%, NeXTSTEP 67%, BeOS 72%, [Windows 98](https://guidebookgallery.org/screenshots/win98) 78%, CDE and [AmigaOS](https://guidebookgallery.org/screenshots/amigaos204) about all of it. Taken over: 74%.
- NeXTSTEP has both arrows of a scroll bar together and a dimple in the knob, Motif a small raised bar on a button that opens a list and a sunken line around the main button. Taken over.
- Sidebars and sign-in: lists in sunken white fields, and one plate with the name of the system on a patterned ground, as on the Unix workstations. Taken over: both, with words, logo and pattern of our own.

**Type**

- The narrow Garamond of Apple is not free. [Lists of alternatives](https://fontalternatives.com/alternatives/garamond/) name free faces; [Instrument Serif](https://github.com/Instrument/instrument-serif) (SIL Open Font License) is narrow by itself. It is in `assets/fonts/` with its licence.

**Backgrounds**

- Seen on the pictures named above, as they come from the box: AmigaOS plain grey, IRIX and BeOS plain blue, OPENSTEP plain slate; Mac OS 9 and CDE on Solaris have the mark or the name of the system as a small tile, embossed in tones of the one ground colour. Windows 95 was [plain teal, with tiles of 16 to 256 dots](https://windowswallpaper.miraheze.org/wiki/Windows_95) to choose from. Taken over: one muted colour, and the mark as an embossed tile. Changed: every other column is half a step lower and turned the other way; the mark and the colour are ours.
- Such tiles were small because [a large one cost memory and disk space](https://tidbits.com/1991/12/16/wallpaper-your-mac/); the first of the Mac were [8 by 8 dots](https://www.pauladamsmith.com/blog/2025/09/classic-mac-patterns.html). Taken over: a tile that repeats. No source shows one that moved: that the stamps are pushed in is ours, after the buttons.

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

- [Build 2257](https://guidebookgallery.org/screenshots/whistler2257): headings with a line that fades, orange beside the blue. Taken over: the fading line, and orange as the only other colour. Its [desktop](https://guidebookgallery.org/pics/gui/desktop/full/whistler2257-1-1.png) has the clock in a pale field with a thin grey line above and at the left and a white one below, the picture of a yellow loudspeaker bare in the same field, a groove of a grey and a white line beside the Start button, and the entries of windows as flat white sheets. Taken over: all four. Changed: orange is kept for the pointer and the keyboard.
- Measured on a later build: a flat blue frame, bars of a warm ivory, white sheets with thin lines, a menu with a blue head and foot. Taken over: warm ivory with cold blue, one colour in several depths, lines in place of plates. Changed: the blue is made from the accent colour.
- [Build 2419](https://www.tumblr.com/never-obsolete/662510239873155072/windows-whistler-build-2419) and its [start](https://never-obsolete.tumblr.com/post/662698899154386944/windows-whistler-build-2419-startup-animation), the last one with the style: name and logo on black with a few coloured strokes, a sign-in page. Taken over: black, strokes that light up, a page with a strip. No picture of its lock screen or of the menu behind F8 was found; what the mockup has there is made up in keeping with the rest.
- The logo of Windows XP. Taken over at the user's wish, for the head of the ox alone: few simple shapes with a gap, one full colour with a faint gradient in each, a thin darker edge, the wave. The [marks of MSN](https://commons.wikimedia.org/wiki/File:MSN_logos_historic.png) of those years are as simple. Not taken over: four panes and their colours.
- Title bars, measured on the pictures of 2250 and 2257. Taken over: two blues that meet in small squares before the buttons (over the height of the bar, in four tones with a soft shadow), a flat deeper blue for windows not in use, buttons as thin outlines without a fill, a low bar. Changed: the squares there are eleven without a meaning, here they form an ox; the three buttons are evenly apart, there minimize and maximize share an edge; and they stay where they are in the other designs, there they are at the right.
- Backgrounds. Windows 2000 had [a plain blue](https://windowswallpaper.miraheze.org/wiki/Windows_2000) and some photographs and tiles; early builds with the style [another plain blue](https://windowswallpaper.miraheze.org/wiki/Whistler). Builds 2410 to 2419 came with [a picture of their own](https://windowswallpaper.miraheze.org/wiki/Professional): looked at as the file itself, 800 by 600. Although the wiki has it under the name Watercolor, nothing in it is painted: it is out of focus and has too much light, like a photograph of an aurora by day. A dark violet blue band at the upper edge fades within a quarter of the height, bowed curtains come down at the right in lilac and orange, pale blue clouds have no outline, the lower right is pure white, and a word is hardly to be read in it. Taken over: light instead of things, the band at the upper edge, curtains with one sharper side, colours that die in white. Changed: the curtains hang at the left and in the middle and are blue, of warm colours there is only a trace of those of our logo, the ox of the title bar is in it and no word. Drawn from formulas of our own.
- The bar of menus, measured on the pictures of build 2257 ([in use and behind](https://guidebookgallery.org/pics/gui/desktop/full/whistler2257-1-1.png), [with a red frame](https://guidebookgallery.org/pics/gui/desktop/full/whistler2257-1-2.png)) and of the last build with the style ([Internet Archive](https://archive.org/details/WindowsXPWatercolorTheme)): it is not blue but of the paper of all bars, `#f7f7f7` and later `#f4f4f0`. The words are grey (`#808080`) in a window that is not in use; below it is a dark line (`#808080`) and a white one, and the bar with the tools has the same paper. All windows with menus in these pictures are not in use; that the words are black in the one in use is concluded from the tools beside them. No picture with a menu open or a name under the pointer was found; the pale blue comes from the entries of build 2250. Taken over: paper, the two lines, grey words behind. Changed: the line is paler (`#a5a9a4`) and the ivory that of the design.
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

## The blue builds of 2002 and 2003

For the design Enamel. Followed is the look that was in the builds from 3683 to 4042 of the system that was then called Longhorn, and of it the latest state. Colours and distances were measured in pictures of builds 4015 and 4042, those of the status bar and the title bars in builds 3683 and 3718.

- [Plex on BetaWiki](https://betawiki.net/wiki/Plex) (could only be read in search results, as the site refuses programs), [Windows XP visual styles](https://en.wikipedia.org/wiki/Windows_XP_visual_styles) and [Development of Windows Vista](https://en.wikipedia.org/wiki/Development_of_Windows_Vista): in which builds it was.
- That the clock has no box is from the [desktop of build 4015](https://guidebookgallery.org/pics/gui/desktop/full/longhorn4015.png). Not taken over: its large hour with small raised minutes and AM or PM below them.
- The status bar, the title bars and the window buttons follow the pictures that lie beside [build 3683](https://archive.org/details/6.0.3683.0.lab-06-n.-020923-1821-x-86fre-client-professional-retail-en-us-lmbpfre-en_202404) and [build 3718](https://archive.org/details/6.0.3718.0.lab-06-n.-021119-1730-x-86fre-client-professional-retail-en-us-lmbfre-en) in the Internet Archive; the signs on the buttons to put away, enlarge and restore, the title and its shadow follow the pictures of [build 3683](https://winfuture.de/screenshots/Windows-Longhorn-Build-3683-237-1.html) and [3718](https://winfuture.de/screenshots/Windows-Longhorn-Build-3718-440-1.html) at WinFuture, and so do the bare pictures in colour in the task tray, the groove before them and the pale button with an arrow at the end of the status bar. That the bar lets the desktop through, the dark theme and the clock (build 4015) are not from there.
- Buttons follow [build 4032](https://archive.org/details/6.0.4032.0.lab-06-n.-030710-1709-x-86fre-client-professional-retail-en-us-longhorn_202404), whose first picture shows the main one, two plain ones and one that cannot be pressed at their real size; they were read dot by dot. How a button looks under the pointer and held down, and the scroll bar, follow pictures of the same build that the user sent. The themes made by others that were looked at before ([Demoplex](https://github.com/vaporvance/demoplex), [B00merang](https://github.com/B00merang-Project/Windows-Longhorn)) differ from them in both states and are not followed there.
- The menu bar, the open name on it and all menus follow a picture of the System Information window of build 3718 that the user sent. A second picture of the same menu shows the entry under the pointer. What opens from the status bar has the tone of the start menu of build 3718 at [WinFuture](https://winfuture.de/screenshots/Windows-Longhorn-Build-3718-440-1.html), but sinks into deep blue like the menus, which that one does not.
- The window buttons under the pointer and held down, and the shape of a notification (build 4032), follow pictures that the user sent.
- The pictures of build 4015 in the [GUIdebook gallery](https://guidebookgallery.org/), and those that lie beside [build 4042](https://archive.org/details/6.0.4042.main.-030905-1800-x-86fre-client-professional-retail-en-us) in the Internet Archive.
- The concept these builds were on their way to: "Longhorn Plex Concept Demo" and "WinUI Prototype" in a [collection of concepts](https://archive.org/details/old-windows-and-ms-concepts) in the Internet Archive, with files of April 2002 in the picture, and the [talk by Hillel Cooperman at the PDC 2003](https://www.youtube.com/watch?v=pjExyeyLBG0), which shows start, sign-in and desktop in one go. Also the [aurora of Longhorn](https://longhorn.ms/aurora-aero/), which was meant for the part with the preview.
- Taken over from the concept: the sign-in (a band along the foot with small pictures in one colour, folds of light that rise aslant behind it, a large thick picture that stands aslant and shines and rises out of the small one, turning round once as a block of glass, sways and catches the light and flies to the upper right at the end (these from [another version of the demo](https://www.youtube.com/watch?v=WVvtzkpyRTg)), name, a line that asks for the password and a round-ended field beside its lower half, power at the left, the time in a small box at the right, the logo at the upper right, that the band comes before the people, and that the band sinks away at the end), pages that get a little blue downwards, light large headings, round corners of the windows, thick pictures, and from the talk the blocks below the name while someone signs in.
- Notifications follow the [sample topic of the Aero guidelines from October 2003](https://web.archive.org/web/20031206071339/http://msdn.microsoft.com:80/Longhorn/default.aspx?pull=/library/en-us/dnaero/html/wux_topic_alerts.asp): a bar at the right that runs down "like sand", 4 seconds for fewer than two lines and 8 for more, a time that stops under the pointer, and a sheet that then grows and shows options and a way to close it. Its [figures](https://web.archive.org/web/20040920185459/http://msdn.microsoft.com:80/library/en-us/dnaero/html/wux_topic_alerts3.gif) show a frame between two lines, the picture with its reflection in a pale column, the orange bar, and a strip at the top with "Options" and a red button. That the right side of the frame itself turns yellow follows the picture of build 4032 that the user sent, where the bar has the whole width of the frame. The frame in the colour of the title bar is our own.
- The start follows the one that [build 4074 showed with LDDM drivers](https://www.deviantart.com/sergei5682/art/Longhorn-4074-LDDM-Boot-Animation-for-Windows-7-950639306), whose pictures were taken from its `banimres.sys` ([on video](https://www.youtube.com/watch?v=Da_TeK4X6sw)): logo, small line and thin name above one another, a long bar from a dark blue to a bright green, and a grey word below it. Only one still was seen; the movement is our own. Not taken over: the word below the bar.
- The aurora behind pictures follows the [panel of builds 4066 and 4074 and the desktop of 4050](https://longhorn.ms/aurora-aero/), looked at as pictures: upright shafts of many widths before a dark ground, and one colour that changes slowly along it. Not taken over: the bundles of thin white lines. Drawn anew in the colours of the picture; how it moves is our own.
- App icons follow the [guidelines for icons in Aero](https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-icons): solid things in perspective from a little above, flat ones from the front, light from the upper left, soft shadows to the right, fewer pure colours. The pictures are our own.
- The folder had [one picture before the reset (builds 4074 to 4093) and another after it (5048 to 5472)](https://logos.fandom.com/wiki/Windows_Folder), and the final style came from [prototypes by the Iconfactory](https://design.iconfactory.com/?p=555) made for the look of Aero. The pages were read as text only, the first only as a search result. Folders that stand open and glass with an aurora in it follow what Vista is known for; how they are drawn is our own.
- Taken over from the builds: a toolbar a step darker than the bar above it, menus with a lit entry, lit panes with a white line for what is on, white buttons with a blue ring for the main one, a [blue line that fades in and out](https://betawiki.net/wiki/Windows_Longhorn_build_4015_(main)) around the button under the pointer (as a search result quotes the page; Vista too [lights its window buttons in blue](https://oreilly.com/library/view/windows-vista-annoyances/9780596527624/ch02s02.html)), headings on bands, the size of the window buttons in their bar and the corners of buttons (measured in the picture of build 4042), sidebars as white as the page (My Computer in build 4015, and the concept), the white logo of the concept, how much its sidebar lets through (measured at second 95 of the other version of the demo: about half, with light lines at the edge and between the parts), and a curtain of light over a polished floor with logo and name in white above the horizon as the wallpaper.
- The sounds stand between two systems. Those of the older one are said to be made [from recordings of an orchestra](https://www.techeblog.com/windows-xp-startup-shutdown-sound-real-instruments/); that of the start of the younger one is described by its maker as [two ascending melodies as of glass over a soundscape that fades](https://news.softpedia.com/news/The-Windows-Vista-4-Chords-4-Seconds-Startup-Masterpiece-39974.shtml). Only these descriptions were used, no recording, and no tune is taken over.
- What is chosen on a light page follows the item in the CD writing wizard of a picture of build 4033, and a switch that is on follows the window in use on the bar of pictures of builds 4029 and 4033 (themes for later systems made from the parts of those builds may have been used in them, as the pictures carry the mark "Longhornization"). In a menu and at night it follows the entry under the pointer in a menu of build 3718, in a picture that the user sent; that of [build 4015](https://guidebookgallery.org/screenshots/longhorn) is alike. No switch of this kind was in the builds; its shape is our own.
- What is held down and the corners of buttons and switches follow the values in the stylesheet of a [theme that imitates Plex](https://github.com/B00merang-Project/Windows-Longhorn), made by others; its line and its ring agree with what was measured.
- Filled in from build 4015, as no picture of 4042 was found: shutting down and the start.
- Not taken over: the names, logos, pictures, icons and sounds of that system, its sidebar with tiles (the shelves are that), the red version of the wallpaper, the picture behind the sign-in of the concept (its light is drawn anew, in other places and in the accent colour), and its red line around what is pointed at, which is blue here as in the builds. The sounds were not heard; ours follow from the look.

## Flat shapes with springs

For the design Pebble. Followed is Material 3 Expressive as it stood at the end of 2026.

- [Material Design 3](https://m3.material.io/) and [how its motion works](https://m3.material.io/styles/motion/overview/how-it-works): springs in place of times, one kind for what moves and one for colours. Read as well: a [guide to its expressive parts](https://www.setproduct.com/blog/material-3-expressive-guide) and a [description of its toolbars](https://md3.io/components/toolbar).
- That the title bar has another colour than the page, and that the status bar is clear until a window is maximized and black then, follows Googlebook OS as the user described it. The measures of its title bar are those of [desktop windows in Android](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/libs/WindowManager/Shell/res/values/dimen.xml) and of [their header](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/libs/WindowManager/Shell/res/layout/desktop_mode_app_header.xml).
- The sizes, corners, tones and springs are those in the published tokens of the Compose library of Android (`androidx.compose.material3`).
- The scroll bar has the default values of [`InteractiveScrollbar`](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/InteractiveScrollbar.kt) in that library, but for the time it stays and the least length of its knob.
- Taken over: colours as tones of one source, corners that change while something is pressed or chosen, connected groups of buttons, lists in pieces, a switch with a growing handle, a slider with a gap and an upright handle, a wave for what plays, a shape that changes while one waits, menus with a third colour for the entry in use, and large type for the time.
- Not taken over: its outlines (ours are computed in `src/design/shapes.js`), icons and typeface, which is only used if the computer has it, the places of parts on a phone, and sizes made for fingers.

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

## Light that shows where it goes

ColorOS 17 (September 2026), for the lights of Aurora:

- [ColorOS 17](https://www.coloros.com/version/coloros17/) (OPPO): the Luminous Effect (凝光视效) follows the finger and takes different shapes to show state and progress. Seen in the film of the media player on that page: the bar is one deep colour and gets nearly white towards its end over about half its length; the end is crisp, and nothing shines ahead of it; behind it a cone of light opens, about 9° to each side, and is gone after some fifteen times the height of the bar. While the finger holds the bar the cone goes out, and it comes back after.
- [First look](https://www.smartprix.com/bytes/coloros-17-first-look-heres-everything-new/) (Smartprix, from the beta): a seek bar "with a comet-like effect", and a contour glow around what is chosen.
- [Review](https://www.business-standard.com/technology/tech-reviews/coloros-17-review-fresh-design-smarter-ai-tools-and-swift-animations-126111600937_1.html) (Business Standard): the light follows the track, and pausing or changing it sends a ripple.
- Taken over: the comet, for everything that moves. Changed for Aurora: softer and smaller, a gloss on the bar, and a fine contour so that the white end is seen on a light page. Not taken over: the ripple, and controls that stretch when they are dragged.
- Not found: a waiting ring or a loading bar of ColorOS 17. Those of Aurora are the same comet, bent into a ring or alone in the groove.

## The directory tree

- [Filesystem Hierarchy Standard 3.0](https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html): the folders at the root and what belongs in them. The merged `/usr` with links from `/bin`, `/sbin` and `/lib` is newer practice, not part of it.
- [XDG Base Directory Specification](https://specifications.freedesktop.org/basedir-spec/latest/): `.config`, `.local/share`, `.local/state`, `.cache`.
- [xdg-user-dirs](https://www.freedesktop.org/wiki/Software/xdg-user-dirs/): the folders in the home folder, `user-dirs.dirs` and its defaults in `/etc/xdg`.
- [Desktop Entry Specification](https://specifications.freedesktop.org/desktop-entry-spec/latest/) and [Sound Naming Specification](https://specifications.freedesktop.org/sound-naming-spec/latest/): the starters and the names of the sounds.

## Icons

- The sources of the icon language are listed in [ICONS.md](aurora/ICONS.md#sources).

## Sounds

- The sources of the sound language are listed in [SOUNDS.md](aurora/SOUNDS.md#sources).
- The festival in the title of Sloppy Burger Laos: [Mor Lam Sing](https://thesoundatlas.org/discover/mor-lam-sing) (The Sound Atlas) puts today's fast dance music of the Lao and of Isan past 150 beats a minute, with the khaen beside electric lutes and drum patterns; [WorldMusic](https://worldmusic.heuron.com/en/genres/mor-lam) says 120 to 140. The title dances at 160, and comes to it from 130.
- The day it tells of: at the [boat races of Luang Prabang](https://www.luangprabangculture.com/boat-races.html) pairs of long boats race down the river while one of the crew at the bow drives it on, and in [Vientiane](https://laotiantimes.com/2024/10/17/82979) the crowds on the Mekong cheer to drum music. In the procession of the [Rocket Festival](https://en.wikipedia.org/wiki/Rocket_Festival) teams dance to khaen and long drums, and a leader chants first and the others repeat; the title takes the singing from there. The [lam vong](https://ich.unesco.org/en/RL/fonelamvonglao-lamvonglao-02099) is danced by couples in circles. How the khaen is played (drones, melody in octaves, an upper tone repeated by a finger) follows [Khaen for composers](https://christopheradler.com/wp-content/uploads/2024/08/khaen-for-composers.pdf) by Christopher Adler. The drum patterns, the shouts of the crews and the order of the day are inventions of this project.
- [A video of ho sam la](https://www.facebook.com/pranom.wijitthongchai/videos/%E0%B9%82%E0%B8%AB%E0%B9%88%E0%B8%AA%E0%B8%B2%E0%B8%A1%E0%B8%A5%E0%B8%B2-%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%81%E0%B8%AA%E0%B8%94%E0%B8%87%E0%B8%84%E0%B8%A7%E0%B8%A1%E0%B8%8A%E0%B8%B7%E0%B9%88%E0%B8%99%E0%B8%8A%E0%B8%A1%E0%B8%A2%E0%B8%B4%E0%B8%99%E0%B8%94%E0%B8%B5%E0%B9%83%E0%B8%99%E0%B8%82%E0%B8%9A%E0%B8%A7%E0%B8%99%E0%B9%81%E0%B8%AB%E0%B9%88%E0%B8%88%E0%B8%B0%E0%B8%A1%E0%B8%B5%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%99%E0%B8%B3%E0%B8%95%E0%B9%89%E0%B8%99%E0%B9%80%E0%B8%AA%E0%B8%B5%E0%B8%A2%E0%B8%87%E0%B9%80%E0%B8%9E%E0%B8%B5%E0%B8%A2%E0%B8%87%E0%B8%84%E0%B8%99%E0%B9%80%E0%B8%94%E0%B8%B5%E0%B8%A2%E0%B8%A7%E0%B8%A3%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B9%82%E0%B8%AB%E0%B9%88%E0%B8%97/657674646736907), a custom of processions in Thailand: according to its description one person calls "ho", long, and when the call ends many answer "hiw". The caller and the crowd of the title follow it; that it is done the same way in Laos is an assumption.

## Weights of words

- [Fonts in the guidelines for Windows](https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-fonts): the main instruction is larger (12 point) and blue (#003399), but not bold; titles, buttons and texts are 9 point and plain; bold draws attention to what must be read. For the systems before, Tahoma at 8 point. Used for Enamel.
- [Fonts in the design guidelines for Windows XP](https://www.retrospace.net/download/WebApplications/WindowsXPDesignGuidelines/fonts.htm): Franklin Gothic only above 14 point, for headers and never for body text; Tahoma for everything of the system. Used for Aquarelle.
- [Typography of Material Components](https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md): next to each style there is an emphasized one, bold for small titles and labels. Used for Pebble.
- [Animations in the guidelines for Windows](https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-animations): transitions of 200ms or less, and what is pointed at answers within 50ms. Enamel moves in that time but for whole windows.
- Not found in what could be read: figures for the weights in the guidelines of NeXTSTEP. Those of Bevel are an assumption from its pictures.
