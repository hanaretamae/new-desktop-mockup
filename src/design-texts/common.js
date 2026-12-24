// What the Design Gallery says about every design alike: how things are used, whatever
// they look like (docs/design/README.md). Rules are [symbol, title, sentence].
export default {
  principles: [
    ["check", "One main action", "A page has one button in the accent colour, the others are plain."],
    ["slidersVertical", "A knob is for holding", "Only what can be taken hold of has a knob or a dot. What only shows something, as a ring that turns or time that runs, is light alone."],
    ["stack", "Near means related", "The closer two things are, the more they belong together. There are four distances, each clearly more than the one before. What follows is of another kind: then the largest one is above it, never none."],
    ["grid", "Room", "Rows have clear room around them. Columns of text are at most 820px wide."],
  ],
  popups: [
    ["text", "The same order", "Symbol, name and state, then the controls, then the actions, and a note at the end."],
    ["check", "On is the accent color", "Switches, tiles and chosen entries are filled with it. What is off is plain."],
    ["sliders", "The controls of the apps", "The name at the left, its switch or slider at the right."],
    ["toLeft", "Back where it came from", "A tile opens in place and leads back. A click beside it or Escape closes it."],
    ["menubar", "Only symbols in the status bar", "No surface of their own; what is off is pale. The words are in the popup."],
  ],
  sidebars: [
    ["search", "Search on top", "The search is the first thing in every sidebar, above all headings."],
    ["window", "As wide as the window allows", "A third of the window, between 168 and 224px. The same width of the window always looks the same."],
    ["menu", "It gives way to the page", "In a window of 520px or less it is behind the button in the title bar. Without a title bar, or if the window is maximized, the button is at the left of the status bar, for the window in use. The page slides aside, and a choice brings it back."],
    ["toRight", "Long names run past", "Under the pointer a name that has no room runs through once and back, at a speed that can be read. Names of files lose their middle instead, so that the ending stays."],
    ["text", "No heading for one group", "The title of the window already says what the list is. Settings does not say Settings again."],
    ["list", "Headings from two groups on", "A long list may be parted into groups of what belongs together. Then each group has a heading."],
    ["file", "It finds what is on the pages", "First the entries of the sidebar, then what is on each page, under the name of the page. A click leads there and marks it."],
  ],
  staying: [
    ["check", "What stays the same stays put", "When a page changes, a part that is the same on the next page is not drawn again: no flicker, no jump, and what moves in it goes on. The player of Pulse stays above its lists."],
    ["globe", "A new language is simply there", "Words change at once, without a transition: they are to be read, not watched."],
    ["restart", "Only what is new comes in", "The rest is exchanged and rises a little into its place."],
  ],
  tooltips: [
    ["text", "Only what is not there to read", "The name of a symbol, or a text that was cut off. What can be read on the thing itself is not said again."],
    ["timer", "It waits, then it is quick", "It comes after half a second. While you go along a row of buttons the next one is there at once."],
    ["pointer", "Out of the way", "Below the thing, above it where there is no room, and never beyond the screen. It goes with a press, a key or a turn of the wheel."],
    ["menu", "Keys stand apart", "If there is a shortcut it stands after the name, paler."],
    ["user", "Not only for the pointer", "It also comes up for what has the focus of the keyboard. For a finger it does not: there names have to be on the page."],
  ],
  notices: [
    ["check", "Answer where it is", "What takes one step is done in the notification: a reply, a choice, a code to copy. Then it goes into the history with the answer."],
    ["stack", "One heap for each app", "The newest lies on top, the edges of the others show below it. A press spreads them out in the same design, with lines that set the group apart from the rest. What is thrown away while together goes as one."],
    ["timer", "It waits while you write", "The time of a pop-up stands still under the pointer, and while its field or its group is open."],
    ["bell", "Up to three choices", "The most likely one comes first and in the accent color. More than that belongs into the app."],
    ["lock", "Nothing without signing in", "On the lock screen there are only the words. Codes and fields come after signing in."],
    ["sliders", "Both can be switched off", "Settings › Notifications has a switch for groups in the Notification Center and one for pop-ups."],
  ],
};
