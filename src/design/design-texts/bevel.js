// What the Design Gallery says about the design language of the Visual Set Bevel.
// The whole of it is in docs/design/bevel/LOOK.md; the Japanese is in bevel.ja.js.
// The parts and lines are those of aurora.js.
export default {
  principles: [
    ["window", "Plates", "Everything is a plate of one gray. What can be pressed stands out, what holds something is sunk in."],
    ["sun", "Light from the upper left", "Two dots at the left and above are light, two at the right and below dark. That alone shows height."],
    ["maximize", "Square", "No round corners, as the grid of dots has none."],
    ["file", "Solid", "Nothing is see-through and nothing is blurred. What lies in front covers what is behind."],
    ["brush", "Few flat colors", "Gray, black and white, and the accent color for the one window in use and for what is chosen."],
    ["eye", "Nothing hides", "Buttons have their plates, scroll bars stay where they are, and window buttons are at full size, whether the pointer is near or not."],
    ["timer", "At once", "Nothing glides, fades or grows. A window comes as a frame that jumps from its place on the shelf to its size."],
  ],
  shadows: [
    ["window", "Raised or sunken", "Light above and dark below is a plate that stands out. The other way round it is a hollow, or a button that is held down."],
    ["copy", "A hard edge", "What floats has a black edge of one or two dots at the right and below, never a soft shadow."],
    ["pointer", "Nothing rises", "Nothing changes under the pointer but the bar in a menu. A button shows by its plate that it can be pressed, and pressing turns its light around."],
    ["text", "Words without a shadow", "Words lie flat, on the wallpaper as well."],
  ],
  popups: [
    ["window", "A larger plate", "A popup is one plate with an edge. Behind a dialog every other dot is black, so it is clear what waits."],
  ],
  sidebars: [
    ["pointer", "A bar that jumps", "Hold an entry and drag: the bar jumps from line to line with the pointer. Try it below."],
  ],
  cards: [
    ["photos", "A picture is a picture", "Covers and people are square pictures with a thin black edge. They do not lean and cannot be turned."],
    ["grid", "The same at every size", "Large or small, there is no light on it and no depth."],
  ],
  aurora: [
    ["maximize", "No aurora", "Where others have curtains of light there is one plain dark tone of the accent color, like the ground of a screen."],
    ["text", "White words on it", "It is dark enough for white words in both themes, and it never moves."],
  ],
  titlebars: [
    ["window", "Stripes say who is in use", "The bar of the window in use has fine stripes in the accent color. All others are gray."],
    ["check", "The title keeps its plate", "With its menu open the plate is light and pushed in, with dark words."],
    ["menu", "Menus on one plate", "The names lie on a plate from side to side. The one under the pointer comes out of it, and is pushed in while its menu is open."],
    ["maximize", "Large buttons", "At full size from the start, close together, and with their signs in every window."],
  ],
  statusbar: [
    ["window", "A gray plate", "Everything on it that can be pressed is a plate of its own. What is on is pushed in."],
    ["timer", "The clock lies in a hollow", "A field of the bar with one thin edge, a tone darker. What goes on beside it has a plate, as it can be pressed."],
  ],
  wallpaper: [
    ["stack", "One color, one stamp", "Most desktops of the time were one plain color. Some had their mark pressed into it, tile by tile, in tones of the same color."],
    ["grid", "Whole dots", "It is drawn anew for each size of the screen, so no dot is blurred. If it moves, the stamps are pushed in one after the other, as buttons are."],
  ],
  notes: {
    logo: "The head cut from a thick plate and turned a little, before a disc in two blues. It is printed, so its edges are smooth.",
    switchOff: "Flat, without an edge. It still shows whether it is on. A setting that means nothing at all here is left out instead.",
    options: "One of a few, in a sunken groove. The chosen one is filled with the accent color.",
    color: "One of your own, with its value, on a square field.",
    waiting: "Stripes that go on step by step in a box, in the ink of the text.",
    seek: "The groove is filled as far as the music has come.",
    menus: "Press and drag along the entries: the bar jumps to the one under the pointer. The entry where you let go is chosen.",
    controlCenter: "What is on is pressed in and has the accent color, everything else stands out.",
    window: "A frame jumps to its size, then the window is there.",
    change: "A new theme or wallpaper is there at once too.",
    tooltip: "The title of an element is all it takes. A small plate with an edge.",
    smallAurora: "A low strip has the same plain tone.",
  },
};
