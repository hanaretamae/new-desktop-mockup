// What the Design Gallery says about the design language of the Visual Set Enamel.
// The whole of it is in docs/design/enamel/LOOK.md; the Japanese is in enamel.ja.js.
// The parts and lines are those of aurora.js.
export default {
  principles: [
    ["brush", "A coat of color", "Bars, frames and menus are plates with a satin coat of the accent color. The status bar gets lighter towards the edge of the screen; a menu sinks into deep blue towards its lower right corner."],
    ["text", "White words on the coat", "Whatever is coated has white words, in both themes. The coat is always as dark as they need, whichever color you choose."],
    ["file", "A sheet let into it", "The page of a window is white by day and a deep blue at night, and gets a little bluer towards its foot. It lies in the coat as in a frame."],
    ["maximize", "A bright line at the edge", "Where the light meets a plate, there is a line of one dot. It does the work of a shadow."],
    ["sun", "What is on is lit", "On a page a chosen entry is a pale blue pane in a blue line. In a menu and at night it is deep blue with white words. A switch that is on shines light blue."],
    ["plus", "Buttons are thin plates", "White with a thin line and a band of light in the upper half, darkest above the foot. The main one shines blue at the edge, as every button does under the pointer, and one that is held down is pale blue at the top and white at the foot."],
    ["pointer", "A blue line is where you are", "It fades in on the button under the pointer. The keyboard has a ring around it."],
    ["timer", "Fading, never swinging", "Menus and windows fade in where they are, in about a fifth of a second."],
  ],
  shadows: [
    ["copy", "Soft and all around", "Windows and menus have a short dark blue shadow, a little lower than they are."],
    ["maximize", "The line says the rest", "What lies on a page has a line and no shadow."],
    ["text", "A shadow below white words", "Titles on the coat have a thin dark shadow, so that they stay clear where it is light."],
  ],
  popups: [
    ["window", "A sheet that gets deeper", "A menu is square and hangs from the word it belongs to. It is light at the upper left and deep blue at the lower right. The entry under the pointer is a pane from edge to edge, nearly cyan at its foot."],
  ],
  sidebars: [
    ["pointer", "Beside the page", "A sidebar is of the same white sheet as the page, without a line between them. The names of its groups have the color of the coat."],
  ],
  cards: [
    ["photos", "A picture as a thick plate", "Large covers and people are thick plates: one sees their bright side at the left and below. They lean under the pointer."],
    ["grid", "The same at every size", "Large or small, there is no light on it."],
  ],
  aurora: [
    ["brush", "Light behind the plates", "An aurora in the colors of the picture stands behind it: upright shafts of light before a dark ground."],
    ["text", "White words on it", "It is dark enough for white words in both themes."],
  ],
  titlebars: [
    ["brush", "Lighter towards the page", "Below its bright line the bar is full, and it gets lighter down to the page."],
    ["file", "The title is a button", "Under the pointer it has a line. While its menu is open it is a pane with light at its foot, from which the menu hangs."],
    ["maximize", "Buttons are small panes", "At rest one sees only their signs. Under the pointer a pane of light lies behind the sign, nearly cyan at its foot; held down it sinks into the bar."],
  ],
  statusbar: [
    ["brush", "The widest plate", "Two bright lines at the top, and the coat gets darker down to the edge of the screen."],
    ["timer", "The clock stands on the bar", "Time and date stand in one line. It has no box."],
  ],
  wallpaper: [
    ["photos", "A curtain over a polished floor", "Folds of blue light hang down to a straight horizon and are seen again in the floor. If it moves, the folds sway."],
    ["theme", "A head of glass", "The logo stands on the floor as a small plate of glass, no brighter than the light behind it."],
  ],
  notes: {
    logo: "The head of thick white glass: white at the brow and the muzzle, where the light gathers, with a pale blue shade between them.",
    switchOff: "Without color, with its line. It still shows whether it is on. A setting that means nothing here is left out instead.",
    options: "One of a few, side by side on one plate. The chosen part is held down.",
    color: "One of your own, with its value. The coat takes on its hue and keeps its depth.",
    waiting: "Blocks of color that run through a groove, one after the other.",
    seek: "A tube of glass, filled with light in the accent color as far as the music has come.",
    menus: "Press and drag along the entries: the light goes to the one under the pointer. Let go to choose it.",
    controlCenter: "What is on is lit from its foot, with a white line. Everything else is a hollow in the coat.",
    window: "It leans back in the depth, stands up while it fades in, and goes the same way.",
    change: "The new picture comes through the old one.",
    tooltip: "The title of an element is all it takes. A small pale note with a dark line.",
    smallAurora: "A low strip has the same upright shafts, as they need no height.",
  },
};
