// What the Design Gallery says about the design language of the Visual Set Aurora.
// The whole of it is in docs/design/aurora/LOOK.md; the Japanese is in aurora.ja.js.
// Rules are [symbol, title, sentence]; `notes` are lines beside a sample.
export default {
  principles: [
    ["file", "On the page", "The page is the ground. Everything else lies on it. Only what is held down sinks into it, for as long as it is held."],
    ["sun", "Pure white lies on top", "Pages and sidebars are never #ffffff but a quieter white. Pure white is for what rises from them, such as cards and rows."],
    ["sliders", "Height", "A lit upper edge and a shadow below show height. There are no frames."],
    ["window", "Glass", "Bars, sidebars, menus and popups are glass. Pages are one solid colour."],
    ["brush", "Transition Glass", "Glass that is slightly blurred at its edge and more and more towards the middle, like a thick pane."],
    ["stack", "No clear glass on glass", "On glass, only tinted glass or solid things. Clear glass lies on a page or on the wallpaper."],
    ["sparkle", "Glass at once", "A window has its glass from the first moment. Only what is on it fades in."],
    ["sun", "Pointer light", "Only what can be clicked or turned by hand lights up under the pointer."],
  ],
  shadows: [
    ["sun", "One light, from above", "Every shadow falls straight down. The higher something is, the lower, softer and wider its shadow."],
    ["stack", "Five heights", "What a thing is decides on its height, not how it should look. There are no shadows in between."],
    ["copy", "One shadow for one thing", "A picture on a tile, a tile on a bar: only what has an edge of its own casts one, and never two."],
    ["pointer", "It moves by one step", "Under the pointer a thing rises by one height. Held down it sinks into its ground: the only time anything here is sunken."],
    ["sparkle", "Light is not a shadow", "A lit edge belongs to glass, a glow to what is switched on. Neither shows height."],
    ["timer", "Light means it moves", "Only what goes on or can be moved has light: loading, waiting, sliders. How full something is only has the gloss of the glass around it."],
    ["text", "Words lie flat", "Only words on the wallpaper have a shadow, so that they can be read: a dark one under light words, a light one under dark words."],
  ],
  popups: [
    ["window", "One piece of glass", "A popup is a single tinted sheet. Only the Control Center and notifications lie in pieces on the blurred wallpaper."],
  ],
  sidebars: [
    ["pointer", "Drag along it", "Hold an entry and drag: the glass follows the pointer, also over headings, and a long list scrolls at its ends. Try it below."],
  ],
  cards: [
    ["user", "A picture is a thing", "Covers and people are cards of glass. They lean away under the pointer."],
    ["sun", "Light falls on it", "The light of the pointer lies on the picture, white in every theme and without a lit edge. It is the same for covers and people."],
    ["restart", "Turn it", "Drag it in any direction. Flung, it spins a few times and comes back to the front."],
    ["play", "It lives with its contents", "A cover sways while its music plays and rests when it stops. With another track it turns round once."],
    ["grid", "Only the large one", "One per page. Small pictures in lists and buttons lie flat."],
  ],
  aurora: [
    ["spaces", "From edge to edge", "It fills the whole part of the page behind the thing, without a frame or round corners."],
    ["stack", "Broad and uneven", "Folds of different width, height and brightness stand side by side. No thin lines."],
    ["slidersVertical", "Different at every height", "The farther curtain has a clear, waving lower edge. The nearer one comes up from below the part, so its edge is never seen. Higher up another color takes over and melts away."],
    ["photos", "Colors of the picture", "The three most vivid colors become the curtains. The ground is the color that covers most of the picture, bright at the bottom and deeper towards the top."],
    ["sparkle", "For one thing that has a picture", "The track that plays, an album, a person. One per page, never behind lists or running text."],
    ["text", "White words anywhere", "The same in every theme. No color gets so light that white words on it are hard to read."],
    ["timer", "It moves with the thing", "The folds drift and brightness runs along them while the music plays; they come to rest when it stops. Behind the name of the system they always move."],
  ],
  titlebars: [
    ["window", "Glass around the page", "The bar and the border are one piece of glass. In windows not in use it is solid and quiet."],
    ["pointer", "Buttons that wake up", "The window buttons are small and grow when the pointer is near."],
    ["menu", "Menus on the same glass", "The bar of menus lies on the glass of the title bar, without a tone or a line of its own."],
  ],
  statusbar: [
    ["eye", "No bar at all", "The signs lie on the wallpaper and take the ink that can be read there."],
    ["timer", "Islands are black", "What goes on beside the clock is a black pill with a lit edge. The clock becomes one too while it has company."],
  ],
  wallpaper: [
    ["sparkle", "A flower of glass", "It shows what the windows are made of: thick glass, light from above and an aurora behind it."],
  ],
  notes: {
    logo: "One outline in one ink, without a line or a light. It is the same on the wallpaper, in osver and at the start.",
    switchOff: "Flat, without glass and shadow: the knob lies in the groove. It still shows whether it is on. A setting that means nothing at all here is left out instead.",
    options: "One of a few. The chip of glass moves to the choice. Hold and drag, and it stays under the pointer.",
    color: "One of your own, with its value. The color is flat, only the frame around it is glass.",
    waiting: "Light in a groove, in the accent colour and white at its head, without a dot, as it cannot be held. It is quickest at the bottom, and its trail is as long as it is quick. When the system starts and ends it has one ink.",
    seek: "Its light has come as far as the music.",
    menus: "Press and drag along the entries: the glass follows the pointer, also across lines and headings. The entry where you let go is chosen.",
    controlCenter: "What is on is filled with the accent color, everything else is glass.",
    window: "It grows a little into its place; the glass is there at once.",
    change: "A new theme or wallpaper spreads like light from where it was chosen. The button shows the other theme for a moment.",
    tooltip: "The title of an element is all it takes. The light at its edge points to the thing.",
    smallAurora: "For a low strip, as the head of osver: folds twice as broad, one calm light over the whole. Above about 140px the large one is right.",
  },
};
