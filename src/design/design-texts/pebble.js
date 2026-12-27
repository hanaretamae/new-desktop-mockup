// What the Design Gallery says about the design language of the Visual Set Pebble.
// The whole of it is in docs/design/pebble/LOOK.md; the Japanese is in pebble.ja.js.
// The parts and lines are those of aurora.js.
export default {
  principles: [
    ["grid", "Form says what a thing does", "What can be pressed is round. While it is pressed or chosen, its corners change."],
    ["theme", "Tones of one color", "Every surface is a tone of the accent color, light or dark. Which one lies on which can be seen without a line."],
    ["text", "Dark on pale, pale on dark", "A ground and its words are always two tones far enough apart, whichever color you choose."],
    ["maximize", "One thing is large", "The main button, the clock and what is playing are larger or fuller in color than all that is around them."],
    ["photos", "Signs on circles", "Every app lies on the same circle, in a hue of its own. The sign and the hue tell them apart."],
    ["copy", "Things that belong together touch", "The rows of a list and the buttons of a group stand two dots apart, and only the outer corners are fully round."],
    ["timer", "On a spring", "What moves goes a little too far and swings back. Colors only fade."],
  ],
  shadows: [
    ["theme", "A tone instead of a shadow", "What lies higher has another tone. Most things have no shadow at all."],
    ["copy", "Only what floats", "Menus, dialogs and the window in use have a soft shadow straight below."],
    ["maximize", "No line around it", "There is no edge that catches light. In the dark theme a window has one thin line."],
  ],
  popups: [
    ["window", "Round, and springing open", "A menu grows out of its corner. The entry in use has a color of its own beside the accent color."],
  ],
  sidebars: [
    ["pointer", "Pills on the ground", "A sidebar has the ground of the window. The entry in use lies on it as a pill."],
  ],
  cards: [
    ["photos", "Flat, with round corners", "Covers and people are pictures without a line, a light or a shadow. They do not lean."],
    ["grid", "The larger, the rounder", "A large picture has larger corners than a small one."],
  ],
  aurora: [
    ["brush", "A card in its color", "Where others have curtains of light there is one tone of the color of the picture, on a card with large corners and room around it."],
    ["text", "It stands still", "Nothing drifts behind what one reads. What moves is what plays or what is pressed."],
  ],
  titlebars: [
    ["window", "A tone of its own", "The title bar has a clear tone of the accent color on the window in use, and is nearly gray on the others."],
    ["grid", "Buttons change their form", "They are round and become squares with round corners under the pointer."],
    ["menu", "Menus in the same tone", "The bar of menus goes on in the tone of the title bar. Its names are pills, which get corners under the pointer."],
    ["copy", "Tabs are a group", "The one in use is a pill, the others beside it have small corners."],
  ],
  statusbar: [
    ["theme", "A calm ground", "The bar is one tone of the ground. The workspaces are a group of buttons, and the one in use has the full color."],
    ["timer", "The clock is a pill", "Pale figures on a dark tone, in both themes."],
  ],
  wallpaper: [
    ["photos", "Large flat shapes", "A few shapes lie over one another, cut off by the edge of the screen. If it moves, each turns at its own pace."],
    ["theme", "Room at the left", "The shapes leave the middle and the upper left free for windows and files."],
  ],
  notes: {
    logo: "The logo in one tone, on a shape where it stands alone.",
    switchOff: "A small dot in an outline. When it is on, the dot is large and the track has the full color. A setting that means nothing here is left out.",
    options: "A group of buttons. The chosen one is round at both ends and has the full color.",
    color: "One of your own, with its value. All tones are made from it.",
    waiting: "A shape that becomes the next one and turns: seven of them, over and over.",
    seek: "What has been played is a wave that moves on. It lies flat while the music is paused.",
    menus: "Press and drag along the entries, and let go to choose one. The menu opens and closes on a spring.",
    controlCenter: "What is on has the full color and smaller corners. What is off is round and pale.",
    window: "It grows a little beyond its size and settles.",
    change: "The new picture opens from the middle.",
    tooltip: "The title of an element is all it takes. Light on dark in the light theme, dark on light in the dark one.",
    smallAurora: "A low strip is a card of the same kind.",
  },
};
