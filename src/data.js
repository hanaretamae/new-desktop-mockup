export const STATE_VERSION = 1;
export const STORAGE_KEY = "new-desktop-mockup/state-v1";

export const APPS = {
  files: {
    id: "files",
    name: "Files",
    glyph: "folder",
    color: "var(--lively-accent, #2174ea)", // as its icon
    supportsMenu: true,
    widget: true,
    lim: ["File", "Edit", "View"],
    menu: ["New Window", "Get Info", "Connect to Server"],
  },
  browser: {
    id: "browser",
    // Client-side decorations: the app draws its own header next to the
    // window controls instead of getting a title bar.
    csd: true,
    name: "Porthole",
    glyph: "globe",
    color: "#8148e0",
    supportsMenu: true,
    widget: false,
    lim: ["File", "Edit", "View", "History"],
    menu: ["New Tab", "Open Location…", "Downloads"],
  },
  code: {
    id: "code",
    name: "Orbit Code",
    glyph: "code",
    color: "#4a66d8",
    supportsMenu: true,
    widget: false,
    lim: ["File", "Edit", "Selection", "Run"],
    menu: ["New File", "Open Folder…", "Run Task"],
  },
  notes: {
    id: "notes",
    name: "Notes",
    glyph: "note",
    color: "#f0a01c",
    supportsMenu: true,
    widget: true,
    lim: ["File", "Edit", "Format"],
    menu: ["New Note", "Group by Date", "Export…"],
  },
  music: {
    id: "music",
    name: "Pulse",
    glyph: "music",
    color: "#d62f68",
    supportsMenu: false,
    widget: true,
  },
  terminal: {
    id: "terminal",
    name: "Hornsole",
    kind: "Terminal", // what else it is looked for by
    glyph: "terminal",
    color: "#0f8c94",
    supportsMenu: false,
    widget: false,
  },
  mail: {
    id: "mail",
    name: "Mail",
    glyph: "mail",
    color: "#2174ea",
    supportsMenu: true,
    widget: false,
    lim: ["File", "Edit", "Mailbox"],
    menu: ["New Message", "Fetch Mail", "Rules…"],
  },
  // Talks with people (messages.js)
  messages: {
    id: "messages",
    name: "Messages",
    glyph: "chat",
    color: "#0a78a8",
    supportsMenu: false,
    widget: false,
  },
  calendar: {
    id: "calendar",
    name: "Calendar",
    glyph: "calendar",
    color: "#d62f68",
    supportsMenu: true,
    widget: true,
    lim: ["File", "Edit", "View"],
    menu: ["New Event", "Go to Today", "Search"],
  },
  photos: {
    id: "photos",
    name: "Photos",
    glyph: "photos",
    color: "#f0a01c",
    supportsMenu: false,
    widget: true,
  },
  settings: {
    id: "settings",
    name: "Settings",
    glyph: "sliders",
    color: "#69799a",
    supportsMenu: false,
    widget: false,
  },
  help: {
    id: "help",
    name: "Help",
    glyph: "help",
    color: "#1a9264",
    supportsMenu: false,
    widget: false,
  },
  // World clock, alarms, stopwatch and timer (clock.js)
  clock: {
    id: "clock",
    name: "Clock",
    glyph: "clock",
    color: "#ee5a2a",
    supportsMenu: false,
    widget: true,
  },
  // Films and music from the disk (player.js)
  player: {
    id: "player",
    name: "Matinee",
    kind: "Media Player",
    glyph: "play",
    color: "#8148e0",
    supportsMenu: false,
    widget: false,
  },
  // Takes out what is packed (archives.js).
  archiver: {
    id: "archiver",
    name: "Bale",
    kind: "Archive Extractor",
    glyph: "archive",
    color: "#f0a01c",
    supportsMenu: false,
    widget: false,
  },
  calculator: {
    id: "calculator",
    name: "Calculator",
    glyph: "calculator",
    color: "#69799a",
    supportsMenu: false,
    widget: false,
  },
  // What the computer is made of and what runs on it (sysinfo.js)
  sysinfo: {
    id: "sysinfo",
    name: "System Information",
    glyph: "info",
    color: "#0a78a8",
    supportsMenu: false,
    widget: false,
  },
  // A third-party app with its own toolkit: it draws its header, window
  // buttons and controls in a look of its own and ignores the theme, the
  // accent colour and the shared app design language on purpose.
  blokk: {
    id: "blokk",
    name: "BLOKK",
    glyph: "blokk",
    color: "#ffe500",
    csd: true,
    buttons: "| maximize minimize close",
    thirdParty: true,
    supportsMenu: false,
    widget: false,
  },
  // The everyday kind of third-party app: a team chat with a brand and a
  // toolkit of its own that still follows light and dark and keeps the
  // system's window controls.
  relay: {
    id: "relay",
    name: "Relay",
    glyph: "relay",
    color: "#0f8a6d",
    csd: true,
    thirdParty: true,
    supportsMenu: false,
    widget: false,
  },
  // Between the two: a household ledger that looks like paper in every theme
  // and brings its own window buttons, but stays quiet.
  tally: {
    id: "tally",
    name: "Tally",
    glyph: "tally",
    color: "#a4462f",
    csd: true,
    buttons: "| maximize minimize close",
    thirdParty: true,
    supportsMenu: false,
    widget: false,
  },
  // A game. Its window is the system's, everything inside is its own.
  burger: {
    id: "burger",
    name: "Sloppy Burger",
    glyph: "burger",
    color: "#e2542b",
    thirdParty: true,
    supportsMenu: false,
    widget: false,
  },
  // The same game, as the guest of another country
  "burger-laos": {
    id: "burger-laos",
    name: "Sloppy Burger Laos",
    glyph: "burgerLaos",
    color: "#1f8f86",
    thirdParty: true,
    supportsMenu: false,
    widget: false,
  },
  // Version of the system, in the manner of winver
  winver: {
    id: "winver",
    name: "osver",
    glyph: "shorthorn",
    color: "#0f8c94",
    supportsMenu: false,
    widget: false,
  },
  // Which apps run, what they use and what they may use (monitor.js).
  monitor: {
    id: "monitor",
    name: "System Monitor",
    glyph: "sliders",
    color: "#1a9264",
    supportsMenu: false,
    widget: false,
  },
  // Shows the design language and the shared parts (components.js).
  gallery: {
    id: "gallery",
    name: "Design Gallery",
    glyph: "sliders",
    color: "#d62f68",
    supportsMenu: false,
    widget: false,
  },
};

// Categories and first entries of Tally, newest first. `own` marks what the
// user wrote.
export const TALLY_CATEGORIES = [
  { id: "food", label: "Food", color: "#a4462f" },
  { id: "home", label: "Housing", color: "#4f6b4a" },
  { id: "fun", label: "Fun", color: "#b98a2e" },
];

export const TALLY_ENTRIES = [
  { day: "23", text: "Bread and milk", category: "food", amount: 640 },
  { day: "22", text: "Light bulbs", category: "home", amount: 1280 },
  { day: "21", text: "Cinema with Mika", category: "fun", amount: 3600 },
  { day: "20", text: "Weekly groceries", category: "food", amount: 5420 },
  { day: "18", text: "Electricity", category: "home", amount: 7150 },
  { day: "16", text: "Winter oranges", category: "food", amount: 980 },
  { day: "14", text: "Paperback", category: "fun", amount: 890 },
];

// Channels and first messages of Relay. `own` marks what the user wrote.
export const RELAY_CHANNELS = [
  {
    id: "design",
    name: "design",
    topic: "Shelf and window visuals",
    messages: [
      { from: "Mika", color: "#d9730d", time: "9:12", text: "The new shelf tilt is on the test build." },
      { from: "Jonas", color: "#0f7b6c", time: "9:15", text: "Looks good. Can we try it with a busy wallpaper?" },
      { from: "Mika", color: "#d9730d", time: "9:16", text: "Sure, I will post screenshots after lunch." },
    ],
  },
  {
    id: "release",
    name: "release",
    topic: "What ships and when",
    unread: 2,
    messages: [
      { from: "Aylin", color: "#6940a5", time: "8:47", text: "Release notes are ready for review." },
      { from: "Jonas", color: "#0f7b6c", time: "9:02", text: "Two small fixes are still open." },
    ],
  },
  {
    id: "lunch",
    name: "lunch",
    topic: "The important questions",
    messages: [{ from: "Aylin", color: "#6940a5", time: "11:30", text: "Ramen or curry today?" }],
  },
];

// Events of the Calendar app, by day; the clock popup shows them too.
export const CALENDAR_EVENTS = {
  "2026-12-21": { title: "Shelf review", tone: "warm", time: "10:00", until: "11:00", place: "Studio North" },
  "2026-12-23": { title: "Focus block", tone: "cool", time: "09:00", until: "12:00", place: "At the desk" },
  "2026-12-26": { title: "Mockup handoff", tone: "green", time: "15:00", until: "15:30", place: "The small room" },
  "2026-12-28": { title: "Lunch with Mina", tone: "warm", time: "13:00", until: "14:00", place: "The table by the window" },
  "2026-12-30": { title: "Year in pictures", tone: "cool", time: "16:00", until: "17:30", place: "At the desk" },
  "2027-01-05": { title: "First sketches", tone: "green", time: "10:00", until: "12:00", place: "Studio North" },
};

export const BLOKK_TASKS = [
  { text: "Break the grid", done: true },
  { text: "Ship it ugly", done: false },
  { text: "Ignore the style guide", done: true },
  { text: "Make the logo bigger", done: false },
];
// What ADD adds, one after the other.
export const BLOKK_IDEAS = ["More yellow", "Even more yellow", "Delete all shadows", "Bring back shadows"];

// Demo pages of the browser; the first ones are its tabs at the start and
// "start" is what a new tab shows.
export const BROWSER_START_TABS = ["notes", "tiles", "glass"];
export const BROWSER_PAGES = {
  notes: {
    title: "Future desktop notes",
    url: "future.desktop/shelf-notes",
    color: "#58a6ff",
    eyebrow: "Field notes · 04",
    heading: "The desktop as a shelf",
    text: "Windows and clipboard fragments live together on a shelf you can tilt, scroll and rearrange. The status bar stays quiet until you need it.",
    action: "Read the note",
    cards: [
      ["Refraction", "Focused glass bends the room behind it.", "#7c6cf6"],
      ["Rhythm", "Every workspace switch feels like a page turn.", "#ffa666"],
      ["Stacks", "Clipboards stay beside the window they belong to.", "#3fb8d8"],
    ],
  },
  tiles: {
    title: "Scrolling tiles",
    url: "future.desktop/scrolling-tiles",
    color: "#3fb68b",
    eyebrow: "Field notes · 05",
    heading: "An endless strip of windows",
    text: "Opening a window never shrinks the others. Columns line up side by side and the strip scrolls to the one you need.",
    action: "Read the note",
    cards: [
      ["Columns", "Stack windows that belong together.", "#3fb68b"],
      ["Overview", "Zoom out to see every workspace at once.", "#58a6ff"],
    ],
  },
  glass: {
    title: "Glass checklist",
    url: "future.desktop/glass-checklist",
    color: "#f27aa5",
    eyebrow: "Checklist",
    heading: "Where glass belongs",
    text: "Glass is for the system and window frames. App pages stay on one plain colour so that text comes first.",
    action: "Open checklist",
    cards: [
      ["Frames", "Title bars, sidebars and menus.", "#f27aa5"],
      ["Pages", "One solid colour, no gradients.", "#8a94a8"],
    ],
  },
  start: {
    title: "New Tab",
    url: "",
    color: "#8a94a8",
    eyebrow: "Start page",
    heading: "Where to?",
    text: "",
    action: "",
    cards: [],
  },
};

// Wallpapers. The legacy id "bloom" selects the drawn Aurora scene and
// "weave" the Stamps; the others
// are CSS backgrounds in styles.css (`data-wallpaper`), made for checking how
// glass, text and shadows hold up. `colors` is what the accent is picked from;
// `dark` ones stay dark in every theme.
// `moves`: it has an animation of its own.
export const WALLPAPERS = [
  { id: "bloom", label: "Aurora", colors: null, moves: true },
  { id: "horn", label: "Shorthorn", colors: null, accents: ["#0f8c94"], moves: true },
  { id: "meadow", label: "Meadow", colors: null, accents: ["#1a9264"], moves: true },
  { id: "pebbles", label: "Pebbles", colors: null, accents: ["#b23a74"], moves: true },
  { id: "stage", label: "Stage", colors: null, dark: true, accents: ["#2b5fc4"], moves: true },
  { id: "wash", label: "Wash", colors: null, accents: ["#2f6fd0"], moves: true },
  { id: "weave", label: "Stamps", colors: null, accents: ["#0f6f8c"], moves: true },
  { id: "vivid", label: "Vivid", colors: ["#ff0a54", "#ff7b00", "#ffe600", "#00d26a", "#00b3ff", "#6a00ff", "#ff00d4"] },
  { id: "vivid-dark", label: "Vivid dark", dark: true, colors: ["#ff0a78", "#ff5a00", "#c6ff00", "#00e5a0", "#00a2ff", "#7a1cff"] },
  { id: "test", label: "Test chart", colors: ["#ffff00", "#00ffff", "#00ff00", "#ff00ff", "#ff0000", "#0000ff"] },
];

// Contents behind the sidebars of the Files, Notes and Mail apps. The first
// entry of each list is what a new window shows. In Files, `views` and `tags`
// name the sidebar entries an item is listed under.
// Places with a `path` are folders of the disk (file-tree.js); `recents` lists FILES, `drives` the drives.
export const FILE_VIEWS = [
  { id: "recents", group: "Favorites", label: "Recents", icon: "timer" },
  { id: "home", group: "Favorites", label: "Home folder", icon: "home", path: "~" },
  { id: "desktop", group: "Favorites", label: "Desktop", icon: "desktop", path: "~/Desktop" },
  { id: "documents", group: "Favorites", label: "Documents", icon: "file", path: "~/Documents" },
  { id: "downloads", group: "Favorites", label: "Downloads", icon: "archive", path: "~/Downloads" },
  { id: "music", group: "Favorites", label: "Music", icon: "music", path: "~/Music" },
  { id: "pictures", group: "Favorites", label: "Pictures", icon: "photos", path: "~/Pictures" },
  { id: "videos", group: "Favorites", label: "Videos", icon: "play", path: "~/Videos" },
  { id: "computer", group: "System", label: "Computer", icon: "monitor", path: "/" },
  { id: "drives", group: "System", label: "Drives", icon: "drive" },
  { id: "trash", group: "System", label: "Trash", icon: "trash", path: "~/.local/share/Trash/files" },
  { id: "onedrove", group: "Cloud storage", label: "OneDrove", icon: "cloud", path: "/media/OneDrove" },
  { id: "haybox", group: "Cloud storage", label: "Haybox", icon: "cloud", path: "/media/Haybox" },
];

export const FILE_TAGS = [
  { id: "concept", label: "Concept", color: "#ffd166" },
  { id: "glass", label: "Glass", color: "#8fb8ff" },
  { id: "motion", label: "Motion", color: "#ff9270" },
];

export const FILES = [
  { name: "Desktop study", kind: "Folder", modified: "Today", count: 12, views: ["recents"], tags: ["concept"] },
  { name: "Shelf layouts", kind: "Folder", modified: "Yesterday", count: 8, views: ["recents"], tags: ["glass"] },
  { name: "Motion tests", kind: "Folder", modified: "Dec 18", count: 5, views: ["recents"], tags: ["motion"] },
  { name: "brief.md", kind: "Markdown", modified: "Today", icon: "note", meta: "4 KB", views: ["recents"], tags: ["concept"] },
  { name: "sketch.webp", kind: "Image", modified: "Yesterday", icon: "image", meta: "1280 × 800", views: ["recents"], tags: ["concept"] },
  { name: "layout.tsx", kind: "TypeScript", modified: "Today", icon: "code", meta: "18 KB", views: ["recents"], tags: ["glass"] },
  { name: "tilt-notes.md", kind: "Markdown", modified: "Dec 18", icon: "note", meta: "2 KB", views: [], tags: ["motion"] },
  { name: "rim-light.png", kind: "Image", modified: "Dec 19", icon: "image", meta: "1920 × 1080", views: [], tags: ["glass"] },
  { name: "easing-curves.svg", kind: "Image", modified: "Dec 16", icon: "image", meta: "6 KB", views: [], tags: ["motion"] },
];

export const NOTES = [
  {
    id: "concept",
    title: "Concept sketch",
    time: "Today · 9:40",
    date: "NOTE · DEC 21",
    intro: "Make the desktop feel like a room with a shelf, not a flat grid of icons.",
    points: [
      "Left and right shelves tilt toward the center, so cards feel like they recede into space.",
      "Clipboards can live inside the same group as a window and stay visible while the window is open.",
      "Focused windows refract the room; unfocused windows become solid and quiet.",
    ],
    callout: "Keep the status bar transparent until a maximized window merges with it.",
  },
  {
    id: "gestures",
    title: "Shelf gestures",
    time: "Yesterday",
    date: "NOTE · DEC 20",
    intro: "Every gesture on the shelf should feel like moving a real card.",
    points: [
      "A long press picks a group up; a short drag takes a single card.",
      "Dropping between two groups keeps the order of the others.",
      "Hovering a card turns it to face you.",
    ],
    callout: "A card never jumps when it is picked up.",
  },
  {
    id: "statusbar",
    title: "Status bar ideas",
    time: "Dec 18",
    date: "NOTE · DEC 18",
    intro: "The bar should stay quiet until it is needed.",
    points: [
      "Workspaces on the left, the clock in the center, system controls on the right.",
      "Music and the timer sit beside the clock as black pills.",
      "Icons can be dragged to a new place while Mod is held.",
    ],
    callout: "Text on the bar has to stay readable on every wallpaper.",
  },
  {
    id: "glass",
    title: "Glass checklist",
    time: "Dec 16",
    date: "NOTE · DEC 16",
    intro: "Check these points before calling a surface glass.",
    points: [
      "The desktop bends at the rim and stays calm in the middle.",
      "The upper edge catches the light; the shadow falls below.",
      "Text passes the contrast check on light and dark backdrops.",
    ],
    callout: "Glass lies on top of things and is never pressed into them.",
  },
];

export const MAILBOXES = [
  {
    id: "inbox",
    label: "Inbox",
    icon: "mail",
    messages: [
      { name: "Ada Lovelace", subject: "Shelf glass study", preview: "The refraction looks right when the window is focused…", time: "09:32", color: "#ffd166", body: ["The refraction looks right when the window is focused. Once it loses the focus, it should calm down sooner than it does now.", "I put two versions side by side. In the second the edge bends the picture only half as much, and I like it better.", "Could you try it on the shelf as well?"] },
      { name: "Studio North", subject: "Moodboard review", preview: "Can we try the warm paper cards on the shelf?", time: "Yesterday", color: "#8fb8ff", body: ["Can we try the warm paper cards on the shelf?", "The clear ones are beautiful, but next to photos they are hard to tell apart. Paper would give the eyes a rest.", "We are free on Tuesday after three, if you want to look at it together."] },
      { name: "Jon Bell", subject: "Launcher notes", preview: "The dock should rise out of the pill on hover.", time: "Dec 19", color: "#ff9270", body: ["The dock should rise out of the pill on hover.", "It must feel like one thing that grows, not like two that change places. No bounce at the end."] },
      { name: "Pulse", subject: "Weekly mix", preview: "Your ambient focus queue is ready.", time: "Dec 18", color: "#6ee7b7", body: ["Your ambient focus queue is ready.", "This week it begins with Tidal Drift, as you had that on longest."] },
    ],
  },
  {
    id: "drafts",
    label: "Drafts",
    icon: "note",
    messages: [
      { name: "Studio North", subject: "Re: Moodboard review", preview: "The paper cards work well. One question about the shadow:", time: "Yesterday", color: "#8fb8ff" },
      { name: "Jon Bell", subject: "Dock spacing", preview: "Two pixels more between the icons might be enough.", time: "Dec 18", color: "#ff9270" },
    ],
  },
  {
    id: "sent",
    label: "Sent",
    icon: "check",
    messages: [
      { name: "Ada Lovelace", subject: "Re: Shelf glass study", preview: "Thank you, I softened the rim a little.", time: "Yesterday", color: "#ffd166" },
      { name: "Jon Bell", subject: "Re: Launcher notes", preview: "Agreed, the pill now grows into the search field.", time: "Dec 19", color: "#ff9270" },
    ],
  },
  {
    id: "archive",
    label: "Archive",
    icon: "archive",
    messages: [
      { name: "Ada Lovelace", subject: "First tilt test", preview: "The perspective is right, the shadow is not yet.", time: "Dec 16", color: "#ffd166" },
      { name: "Studio North", subject: "Wallpaper choices", preview: "We prefer the light blue one.", time: "Dec 16", color: "#8fb8ff" },
    ],
  },
];

export const FAVORITE_APPS = ["files", "browser", "code", "notes", "music", "terminal"];

export const WINDOWS_DEFS = {
  "win-files": {
    id: "win-files",
    appId: "files",
    title: "Files — Projects",
    content: "files",
    x: 420,
    y: 150,
    width: 640,
    height: 440,
  },
  "win-browser": {
    id: "win-browser",
    appId: "browser",
    title: "Porthole — Future desktop notes",
    content: "browser",
    x: 500,
    y: 190,
    width: 640,
    height: 450,
  },
  "win-code": {
    id: "win-code",
    appId: "code",
    title: "Orbit Code — desktop.js",
    content: "code",
    x: 460,
    y: 145,
    width: 620,
    height: 450,
  },
  "win-notes": {
    id: "win-notes",
    appId: "notes",
    title: "Notes — Concept sketch",
    content: "notes",
    x: 330,
    y: 105,
    width: 520,
    height: 380,
  },
  "win-music": {
    id: "win-music",
    appId: "music",
    title: "Pulse — Ambient focus",
    content: "music",
    x: 490,
    y: 170,
    width: 720,
    height: 470,
  },
  "win-terminal": {
    id: "win-terminal",
    appId: "terminal",
    title: "Hornsole — shotsh",
    content: "terminal",
    x: 520,
    y: 200,
    width: 580,
    height: 370,
  },
  "win-mail": {
    id: "win-mail",
    appId: "mail",
    title: "Mail — Inbox",
    content: "mail",
    x: 470,
    y: 150,
    width: 650,
    height: 460,
  },
  "win-messages": {
    id: "win-messages",
    appId: "messages",
    title: "Messages",
    content: "messages",
    x: 420,
    y: 120,
    width: 680,
    height: 500,
  },
  "win-calendar": {
    id: "win-calendar",
    appId: "calendar",
    title: "Calendar — December",
    content: "calendar",
    x: 500,
    y: 160,
    width: 640,
    height: 460,
  },
  "win-photos": {
    id: "win-photos",
    appId: "photos",
    title: "Photos — Moodboard",
    content: "photos",
    x: 450,
    y: 140,
    width: 680,
    height: 480,
  },
  "win-settings": {
    id: "win-settings",
    appId: "settings",
    title: "Settings — Appearance",
    content: "settings",
    x: 540,
    y: 170,
    width: 600,
    height: 430,
  },
  "win-help": {
    id: "win-help",
    appId: "help",
    title: "Help — Getting started",
    content: "help",
    x: 520,
    y: 120,
    width: 640,
    height: 520,
  },
  "win-blokk": {
    id: "win-blokk",
    appId: "blokk",
    title: "BLOKK — Task blocks",
    content: "blokk",
    x: 460,
    y: 110,
    width: 520,
    height: 540,
  },
  "win-relay": {
    id: "win-relay",
    appId: "relay",
    title: "Relay — Team chat",
    content: "relay",
    x: 400,
    y: 130,
    width: 760,
    height: 520,
  },
  "win-tally": {
    id: "win-tally",
    appId: "tally",
    title: "Tally — December",
    content: "tally",
    x: 430,
    y: 120,
    width: 620,
    height: 540,
  },
  "win-burger": {
    id: "win-burger",
    appId: "burger",
    title: "Sloppy Burger",
    content: "burger",
    x: 340,
    y: 110,
    width: 860,
    height: 540,
  },
  "win-burger-laos": {
    id: "win-burger-laos",
    appId: "burger-laos",
    title: "Sloppy Burger Laos",
    content: "burger",
    x: 380,
    y: 130,
    width: 860,
    height: 540,
  },
  "win-winver": {
    id: "win-winver",
    appId: "winver",
    title: "osver",
    content: "winver",
    x: 520,
    y: 150,
    width: 600,
    height: 600,
  },
  "win-monitor": {
    id: "win-monitor",
    appId: "monitor",
    title: "System Monitor",
    content: "monitor",
    x: 320,
    y: 110,
    width: 820,
    height: 600,
  },
  "win-gallery": {
    id: "win-gallery",
    appId: "gallery",
    title: "Design Gallery",
    content: "gallery",
    x: 360,
    y: 100,
    width: 860,
    height: 600,
  },
  "win-clock": {
    id: "win-clock",
    appId: "clock",
    title: "Clock — Timer",
    content: "clock",
    x: 440,
    y: 130,
    width: 720,
    height: 560,
  },
  "win-player": {
    id: "win-player",
    appId: "player",
    title: "Matinee",
    content: "player",
    x: 300,
    y: 100,
    width: 900,
    height: 580,
  },
  "win-archiver": {
    id: "win-archiver",
    appId: "archiver",
    title: "Bale",
    content: "archiver",
    x: 340,
    y: 110,
    width: 820,
    height: 580,
  },
  "win-calculator": {
    id: "win-calculator",
    appId: "calculator",
    title: "Calculator",
    content: "calculator",
    x: 560,
    y: 130,
    width: 340,
    height: 520,
  },
  "win-sysinfo": {
    id: "win-sysinfo",
    appId: "sysinfo",
    title: "System Information",
    content: "sysinfo",
    x: 340,
    y: 100,
    width: 800,
    height: 600,
  },
  "win-ws6-files": {
    id: "win-ws6-files",
    appId: "files",
    title: "Files — Release assets",
    content: "files",
    x: 360,
    y: 110,
    width: 600,
    height: 420,
  },
  "win-ws6-browser": {
    id: "win-ws6-browser",
    appId: "browser",
    title: "Porthole — Release checklist",
    content: "browser",
    x: 384,
    y: 128,
    width: 640,
    height: 440,
  },
  "win-ws6-code": {
    id: "win-ws6-code",
    appId: "code",
    title: "Orbit Code — shelf.css",
    content: "code",
    x: 408,
    y: 146,
    width: 620,
    height: 460,
  },
  "win-ws6-notes": {
    id: "win-ws6-notes",
    appId: "notes",
    title: "Notes — Launch plan",
    content: "notes",
    x: 432,
    y: 164,
    width: 520,
    height: 380,
  },
  "win-ws6-terminal": {
    id: "win-ws6-terminal",
    appId: "terminal",
    title: "Hornsole — build log",
    content: "terminal",
    x: 456,
    y: 182,
    width: 560,
    height: 360,
  },
  "win-ws6-mail": {
    id: "win-ws6-mail",
    appId: "mail",
    title: "Mail — Review request",
    content: "mail",
    x: 480,
    y: 200,
    width: 600,
    height: 420,
  },
  "win-ws6-calendar": {
    id: "win-ws6-calendar",
    appId: "calendar",
    title: "Calendar — Sprint review",
    content: "calendar",
    x: 504,
    y: 218,
    width: 560,
    height: 400,
  },
  "win-ws6-photos": {
    id: "win-ws6-photos",
    appId: "photos",
    title: "Photos — Wallpaper picks",
    content: "photos",
    x: 528,
    y: 236,
    width: 600,
    height: 420,
  },
  "win-ws6-settings": {
    id: "win-ws6-settings",
    appId: "settings",
    title: "Settings — Display",
    content: "settings",
    x: 552,
    y: 254,
    width: 540,
    height: 380,
  },
};

export const CLIPBOARD_DEFS = {
  "clip-brief": {
    id: "clip-brief",
    title: "Project brief",
    kind: "text",
    preview: "Calm, spatial desktop with shelves…",
    detail: "Calm, spatial desktop with shelves for windows and clipboards. Keep the status bar transparent and the materials tactile.",
    source: "Notes",
    color: "#ffd166",
  },
  "clip-snippet": {
    id: "clip-snippet",
    title: "Shelf transform",
    kind: "code",
    preview: "perspective(900px) rotateY(26deg)",
    detail: "perspective(900px) rotateY(26deg) rotateZ(-5deg)",
    source: "Orbit Code",
    color: "#8b8cff",
  },
  "clip-link": {
    id: "clip-link",
    title: "Ubuntu Summit talk",
    kind: "link",
    preview: "youtube.com — Are we stuck with the same Desktop UX?",
    detail: "https://www.youtube.com/watch?v=1fZTOjd_bOQ",
    source: "Porthole",
    color: "#58a6ff",
  },
  "clip-image": {
    id: "clip-image",
    title: "Status bar sketch",
    kind: "image",
    image: "./assets/clip-status-bar-sketch.svg",
    preview: "1280 × 800 · transparent status bar study",
    detail: "A hand-drawn sketch of a transparent status bar with dynamic workspaces and a centered dynamic island.",
    source: "Photos",
    color: "#b18cff",
  },
  "clip-playlist": {
    id: "clip-playlist",
    title: "Ambient focus queue",
    kind: "text",
    preview: "Tidal Drift, Glass Halls, Soft Orbit",
    detail: "Tidal Drift · Glass Halls · Soft Orbit · Low Light",
    source: "Pulse",
    color: "#ff78a8",
  },
  "clip-address": {
    id: "clip-address",
    title: "Studio address",
    kind: "text",
    preview: "4F, 18 Harbor Lane",
    detail: "4F, 18 Harbor Lane, North Quay · Meeting at 14:30",
    source: "Mail",
    color: "#7cc4ff",
  },
  "clip-idea": {
    id: "clip-idea",
    title: "Idea — dynamic islands",
    kind: "text",
    preview: "Status bar as a shelf for ambient status",
    detail: "Status bar as a shelf for ambient status: clock, music, notifications, and the active window title in one shared glass surface.",
    source: "Notes",
    color: "#ff9270",
  },
  "clip-ws6-agenda": {
    id: "clip-ws6-agenda",
    title: "Sprint agenda",
    kind: "text",
    preview: "Review shelves, island, launcher",
    detail: "Review shelves · Dynamic Island polish · launcher morph · QA pass",
    source: "Notes",
    color: "#ffd166",
  },
  "clip-ws6-color": {
    id: "clip-ws6-color",
    title: "Accent swatch",
    kind: "code",
    preview: "--accent: #1f7ae0;",
    detail: "--accent: #1f7ae0; --accent-soft: rgba(31, 122, 224, 0.24);",
    source: "Orbit Code",
    color: "#58a6ff",
  },
  "clip-ws6-spring": {
    id: "clip-ws6-spring",
    title: "Spring curve",
    kind: "code",
    preview: "cubic-bezier(0.2, 0.9, 0.2, 1)",
    detail: "--ease-apple: cubic-bezier(0.2, 0.9, 0.2, 1);",
    source: "Orbit Code",
    color: "#8b8cff",
  },
  "clip-ws6-niri": {
    id: "clip-ws6-niri",
    title: "niri on GitHub",
    kind: "link",
    preview: "github.com/YaLTeR/niri",
    detail: "https://github.com/YaLTeR/niri",
    source: "Porthole",
    color: "#7cc4ff",
  },
  "clip-ws6-stage": {
    id: "clip-ws6-stage",
    title: "Stage Manager notes",
    kind: "link",
    preview: "support.apple.com — Use Stage Manager on Mac",
    detail: "https://support.apple.com/guide/mac-help/use-stage-manager-mchl534ba392/mac",
    source: "Porthole",
    color: "#58a6ff",
  },
  "clip-ws6-sketch": {
    id: "clip-ws6-sketch",
    title: "Shelf sketch",
    kind: "image",
    image: "./assets/clip-status-bar-sketch.svg",
    preview: "1280 × 800 · shelf layout study",
    detail: "A second copy of the status bar sketch, kept as a reference for the shelf layout.",
    source: "Photos",
    color: "#b18cff",
  },
  "clip-ws6-files": {
    id: "clip-ws6-files",
    title: "Release assets",
    kind: "files",
    preview: "3 files · 4.2 MB",
    detail: "icons.svg · wallpaper.svg · screenshot.png",
    source: "Files",
    color: "#4dd0a7",
  },
  "clip-ws6-todo": {
    id: "clip-ws6-todo",
    title: "To-do",
    kind: "text",
    preview: "Fix hover flicker, tune glass",
    detail: "Fix hover flicker · tune glass refraction · test light theme · write release notes",
    source: "Notes",
    color: "#ff9270",
  },
  "clip-ws6-quote": {
    id: "clip-ws6-quote",
    title: "Design quote",
    kind: "text",
    preview: "“Less, but better.”",
    detail: "“Less, but better.” — Dieter Rams",
    source: "Notes",
    color: "#ffd166",
  },
  "clip-ws6-cmd": {
    id: "clip-ws6-cmd",
    title: "Serve command",
    kind: "code",
    preview: "npm start",
    detail: "npm start  # http://127.0.0.1:4173",
    source: "Hornsole",
    color: "#8b8cff",
  },
  "clip-ws6-meeting": {
    id: "clip-ws6-meeting",
    title: "Meeting link",
    kind: "link",
    preview: "meet.example.com/glass-review",
    detail: "https://meet.example.com/glass-review",
    source: "Mail",
    color: "#7cc4ff",
  },
  "clip-ws6-phone": {
    id: "clip-ws6-phone",
    title: "Support number",
    kind: "text",
    preview: "+81 3-0000-0000",
    detail: "Support desk: +81 3-0000-0000 (weekdays 10:00–18:00)",
    source: "Mail",
    color: "#ff78a8",
  },
  "clip-ws6-hex": {
    id: "clip-ws6-hex",
    title: "Wallpaper palette",
    kind: "text",
    preview: "#b4f8fc · #9db2e0 · #f7b5f7",
    detail: "#b4f8fc · #9db2e0 · #f7b5f7 · #eaec9a · #b8f2e4",
    source: "Photos",
    color: "#b4f8fc",
  },
  "clip-ws6-folder": {
    id: "clip-ws6-folder",
    title: "Mockup folder",
    kind: "folder",
    preview: "~/Projects/new-desktop-mockup",
    detail: "~/Projects/new-desktop-mockup",
    source: "Files",
    color: "#4dd0a7",
  },
  "clip-ws6-feedback": {
    id: "clip-ws6-feedback",
    title: "User feedback",
    kind: "text",
    preview: "Shelves feel calm and tidy",
    detail: "“Shelves feel calm and tidy, but I want bigger thumbnails.”",
    source: "Mail",
    color: "#ff9270",
  },
  "clip-ws6-shortcut": {
    id: "clip-ws6-shortcut",
    title: "Shortcut list",
    kind: "text",
    preview: "Mod+Space · Mod+D · Alt+←/→",
    detail: "Mod+Space launcher · Mod+D show desktop · Alt+←/→ switch workspaces",
    source: "Help",
    color: "#ffd166",
  },
  "clip-ws6-hero": {
    id: "clip-ws6-hero",
    title: "Hero copy",
    kind: "text",
    preview: "A calmer desktop for focused work",
    detail: "A calmer desktop for focused work: shelves, glass and a quiet status bar.",
    source: "Notes",
    color: "#ffd166",
  },
  "clip-ws6-release": {
    id: "clip-ws6-release",
    title: "Release date",
    kind: "text",
    preview: "Friday, 10:00",
    detail: "Release window: Friday 10:00–12:00",
    source: "Calendar",
    color: "#ff9270",
  },
  "clip-ws6-owner": {
    id: "clip-ws6-owner",
    title: "Owners",
    kind: "text",
    preview: "Shelves · Launcher · Island",
    detail: "Shelves — Aoi · Launcher — Ren · Island — Mio",
    source: "Mail",
    color: "#ff78a8",
  },
  "clip-ws6-risk": {
    id: "clip-ws6-risk",
    title: "Known risks",
    kind: "text",
    preview: "Hover flicker on low-end GPUs",
    detail: "Hover flicker on low-end GPUs · backdrop-filter cost on large windows",
    source: "Notes",
    color: "#ff9270",
  },
  "clip-ws6-grid": {
    id: "clip-ws6-grid",
    title: "Grid tokens",
    kind: "code",
    preview: "--gap: 8px; --radius: 12px;",
    detail: "--gap: 8px; --radius-window: 12px; --radius-surface: 16px;",
    source: "Orbit Code",
    color: "#8b8cff",
  },
  "clip-ws6-test": {
    id: "clip-ws6-test",
    title: "Test command",
    kind: "code",
    preview: "npm test",
    detail: "npm test  # node --test tests/*.test.mjs",
    source: "Hornsole",
    color: "#8b8cff",
  },
  "clip-ws6-zoom": {
    id: "clip-ws6-zoom",
    title: "Zoom rule",
    kind: "code",
    preview: "zoom: var(--shelf-thumb-scale);",
    detail: "#app .shelf .group-stack { zoom: var(--shelf-thumb-scale); }",
    source: "Orbit Code",
    color: "#58a6ff",
  },
  "clip-ws6-docs": {
    id: "clip-ws6-docs",
    title: "Spec link",
    kind: "link",
    preview: "docs/SPEC.md",
    detail: "./docs/SPEC.md",
    source: "Files",
    color: "#7cc4ff",
  },
  "clip-ws6-board": {
    id: "clip-ws6-board",
    title: "Task board",
    kind: "link",
    preview: "board.example.com/desktop",
    detail: "https://board.example.com/desktop",
    source: "Porthole",
    color: "#58a6ff",
  },
  "clip-ws6-demo": {
    id: "clip-ws6-demo",
    title: "Demo recording",
    kind: "link",
    preview: "videos.example.com/shelf-demo",
    detail: "https://videos.example.com/shelf-demo",
    source: "Porthole",
    color: "#7cc4ff",
  },
};

export const INITIAL_WORKSPACES = [
  { id: "ws-1", name: "Workspace 1", dynamic: false },
  { id: "ws-2", name: "Workspace 2", dynamic: false },
  { id: "ws-3", name: "Workspace 3", dynamic: false },
  { id: "ws-4", name: "Workspace 4", dynamic: false },
  { id: "ws-5", name: "Workspace 5", dynamic: false },
  { id: "ws-6", name: "Workspace 6", dynamic: false },
];

export const INITIAL_GROUPS = [
  {
    id: "grp-1",
    workspaceId: "ws-1",
    side: "left",
    items: [
      { type: "window", id: "win-files" },
      { type: "clipboard", id: "clip-brief" },
    ],
  },
  {
    id: "grp-2",
    workspaceId: "ws-1",
    side: "left",
    items: [
      { type: "window", id: "win-code" },
      { type: "clipboard", id: "clip-snippet" },
    ],
  },
  {
    id: "grp-3",
    workspaceId: "ws-1",
    side: "right",
    items: [
      { type: "window", id: "win-browser" },
      { type: "window", id: "win-notes" },
    ],
  },
  {
    id: "grp-4",
    workspaceId: "ws-1",
    side: "right",
    items: [
      { type: "clipboard", id: "clip-link" },
      { type: "clipboard", id: "clip-image" },
    ],
  },
  {
    id: "grp-5",
    workspaceId: "ws-2",
    side: "left",
    items: [
      { type: "window", id: "win-music" },
      { type: "clipboard", id: "clip-playlist" },
    ],
  },
  {
    id: "grp-6",
    workspaceId: "ws-2",
    side: "right",
    items: [{ type: "window", id: "win-clock" }],
  },
  {
    id: "grp-11",
    workspaceId: "ws-2",
    side: "left",
    items: [{ type: "window", id: "win-terminal" }],
  },
  {
    id: "grp-7",
    workspaceId: "ws-3",
    side: "left",
    items: [
      { type: "window", id: "win-mail" },
      { type: "clipboard", id: "clip-address" },
    ],
  },
  {
    id: "grp-8",
    workspaceId: "ws-3",
    side: "right",
    items: [{ type: "window", id: "win-calendar" }],
  },
  {
    id: "grp-9",
    workspaceId: "ws-4",
    side: "left",
    items: [{ type: "window", id: "win-photos" }],
  },
  {
    id: "grp-10",
    workspaceId: "ws-4",
    side: "right",
    items: [
      { type: "window", id: "win-settings" },
      { type: "clipboard", id: "clip-idea" },
    ],
  },
  {
    id: "grp-12",
    workspaceId: "ws-6",
    side: "left",
    items: [
      { type: "clipboard", id: "clip-ws6-agenda" },
      { type: "clipboard", id: "clip-ws6-todo" },
      { type: "clipboard", id: "clip-ws6-hero" },
      { type: "clipboard", id: "clip-ws6-release" },
      { type: "clipboard", id: "clip-ws6-owner" },
      { type: "clipboard", id: "clip-ws6-risk" },
    ],
  },
  {
    id: "grp-13",
    workspaceId: "ws-6",
    side: "left",
    items: [
      { type: "clipboard", id: "clip-ws6-color" },
      { type: "clipboard", id: "clip-ws6-spring" },
      { type: "clipboard", id: "clip-ws6-cmd" },
      { type: "clipboard", id: "clip-ws6-grid" },
      { type: "clipboard", id: "clip-ws6-test" },
      { type: "clipboard", id: "clip-ws6-zoom" },
    ],
  },
  {
    id: "grp-14",
    workspaceId: "ws-6",
    side: "left",
    items: [
      { type: "clipboard", id: "clip-ws6-niri" },
    ],
  },
  {
    id: "grp-15",
    workspaceId: "ws-6",
    side: "left",
    items: [
      { type: "clipboard", id: "clip-ws6-sketch" },
    ],
  },
  {
    id: "grp-16",
    workspaceId: "ws-6",
    side: "left",
    items: [
      { type: "clipboard", id: "clip-ws6-quote" },
      { type: "clipboard", id: "clip-ws6-feedback" },
    ],
  },
  {
    id: "grp-17",
    workspaceId: "ws-6",
    side: "left",
    items: [
      { type: "clipboard", id: "clip-ws6-shortcut" },
    ],
  },
  {
    id: "grp-18",
    workspaceId: "ws-6",
    side: "right",
    items: [
      { type: "clipboard", id: "clip-ws6-stage" },
      { type: "clipboard", id: "clip-ws6-meeting" },
      { type: "clipboard", id: "clip-ws6-docs" },
      { type: "clipboard", id: "clip-ws6-board" },
      { type: "clipboard", id: "clip-ws6-demo" },
    ],
  },
  {
    id: "grp-19",
    workspaceId: "ws-6",
    side: "right",
    items: [
      { type: "clipboard", id: "clip-ws6-files" },
    ],
  },
  {
    id: "grp-20",
    workspaceId: "ws-6",
    side: "right",
    items: [
      { type: "clipboard", id: "clip-ws6-hex" },
    ],
  },
  {
    id: "grp-21",
    workspaceId: "ws-6",
    side: "right",
    items: [
      { type: "clipboard", id: "clip-ws6-phone" },
    ],
  },
  {
    id: "grp-22",
    workspaceId: "ws-6",
    side: "right",
    items: [
      { type: "clipboard", id: "clip-ws6-folder" },
    ],
  },
  {
    id: "grp-23",
    workspaceId: "ws-6",
    side: "right",
    items: [
      { type: "window", id: "win-ws6-files" },
      { type: "window", id: "win-ws6-browser" },
      { type: "window", id: "win-ws6-code" },
      { type: "window", id: "win-ws6-notes" },
      { type: "window", id: "win-ws6-terminal" },
      { type: "window", id: "win-ws6-mail" },
      { type: "window", id: "win-ws6-calendar" },
      { type: "window", id: "win-ws6-photos" },
      { type: "window", id: "win-ws6-settings" },
    ],
  },
];

// Workspace 6 also shows how a shelf group with a very long clipboard
// history looks: generated, language-neutral entries (colours, paths,
// snippets) so they need no translation.
const BULK_PALETTE = ["#5b8fe6", "#9ee9f6", "#d9b0ec", "#ffd166", "#7cc4ff", "#ff78a8", "#8b8cff", "#58d6a8"];

function bulkClipboard(prefix, index) {
  const number = String(index + 1).padStart(2, "0");
  const color = BULK_PALETTE[index % BULK_PALETTE.length];
  const variant = index % 4;
  const id = `clip-ws6-${prefix}-${number}`;
  if (variant === 0) {
    return { id, title: color.toUpperCase(), kind: "text", preview: `${color} · ${BULK_PALETTE[(index + 3) % BULK_PALETTE.length]}`, detail: `${color}`, source: "Photos", color };
  }
  if (variant === 1) {
    return { id, title: `src/${prefix}-${number}.js`, kind: "code", preview: `export const step${number} = ${index + 1};`, detail: `export const step${number} = ${index + 1};`, source: "Orbit Code", color };
  }
  if (variant === 2) {
    return { id, title: `docs/${prefix}-${number}.md`, kind: "link", preview: `./docs/${prefix}-${number}.md`, detail: `./docs/${prefix}-${number}.md`, source: "Files", color };
  }
  return { id, title: `$ npm run ${prefix}:${number}`, kind: "code", preview: `npm run ${prefix}:${number}`, detail: `npm run ${prefix}:${number}`, source: "Hornsole", color };
}

for (const [groupId, prefix, count] of [
  ["grp-13", "log", 40],
  ["grp-18", "history", 90],
]) {
  const group = INITIAL_GROUPS.find((entry) => entry.id === groupId);
  for (let index = 0; index < count; index += 1) {
    const clip = bulkClipboard(prefix, index);
    CLIPBOARD_DEFS[clip.id] = clip;
    group.items.push({ type: "clipboard", id: clip.id });
  }
}

export const AI_REPLIES = [
  {
    match: /(organ|整理|まと|group|shelf|シェルフ)/i,
    text: "I grouped the open windows with related clipboards on the left shelf and kept reference links on the right. Drag any card to refine the grouping.",
  },
  {
    match: /(focus|集中|calm|静|落ち着)/i,
    text: "Try a maximized focused window: the status bar and window share one refracting glass surface while everything else fades behind it.",
  },
  {
    match: /(workspace|ワークスペース|space)/i,
    text: "Workspaces are dynamic. Drag an item onto “New workspace” to create one, and empty dynamic workspaces clean themselves up.",
  },
  {
    match: /(clipboard|クリップ|copy)/i,
    text: "Clipboards live beside windows on the shelves. Click a clipboard card to flip the stage into the clipboard view.",
  },
];

// One sentence about each app, for its details in the window menu
export const APP_ABOUT = {
  files: "Browse files and folders, as icons or as a list.",
  browser: "A web browser with its tabs at the top or at the side.",
  code: "An editor for source code.",
  notes: "Write things down and find them again.",
  music: "Plays the music of this desktop.",
  terminal: "Type commands to the system.",
  mail: "Read, sort and write mail.",
  messages: "Write with friends and answer them from anywhere.",
  calendar: "Months, days and what is planned for them.",
  photos: "Look at pictures.",
  settings: "Look, sound and behaviour of the system.",
  help: "Explains the features and the keyboard shortcuts.",
  clock: "The time in other places, alarms, a stopwatch and a timer.",
  player: "Plays films and music from the disk.",
  archiver: "Shows what is in an archive and takes it out.",
  calculator: "Works out what you type, and keeps a list of it.",
  sysinfo: "Tells what this computer is made of and what runs on it.",
  blokk: "Tasks as loud, heavy blocks.",
  relay: "Chat with a team in channels.",
  tally: "Keeps track of what you spend.",
  burger: "Fling burgers from a fork at grumpy vegetables.",
  "burger-laos": "Burgers of Laos on the Mekong and over the night market of Luang Prabang.",
  winver: "Shows the version of the system.",
  gallery: "Shows the design language and every shared part.",
  monitor: "Shows which apps run, what they use and what they may use.",
};

// Version, first year and maker of an app, for its details window. Those
// without a maker come with the system.
export const APP_RELEASES = {
  files: ["6.0", 2003], browser: ["6.0", 2003], code: ["2.4", 2004], notes: ["3.1", 2003], music: ["11.0", 2003],
  terminal: ["5.2", 2003], mail: ["6.0", 2003], messages: ["1.0", 2026], calendar: ["6.0", 2003], photos: ["2.0", 2004], settings: ["6.0", 2003],
  help: ["6.0", 2003], clock: ["2.0", 2024], player: ["1.0", 2026], archiver: ["1.0", 2026], calculator: ["1.0", 2026], sysinfo: ["1.0", 2026], winver: ["6.0", 2003], gallery: ["1.2", 2026], monitor: ["1.0", 2026],
  blokk: ["4.0", 2021, "Studio BLOKK"], relay: ["8.12", 2016, "Relay Works"], tally: ["1.9", 2019, "Tally & Daughters"], burger: ["1.5", 2024, "Sloppy Games"], "burger-laos": ["1.0", 2026, "Sloppy Games"],
};
export const SYSTEM_MAKER = "Michealsoft";

// The pages the details of an app lead to: id, text of the link
export const APP_LINKS = [["site", "Website"], ["notes", "Release notes"], ["license", "License"]];

// What apps may use, and which ones do
export const PERMISSIONS_ITEMS = [
  { icon: "clipboard", title: "Clipboard history", description: "Mocked on the shelves and clipboard view.", apps: ["notes", "code", "mail"] },
  { icon: "folder", title: "Files and folders", description: "Demo file entries only; no filesystem access.", apps: ["files", "photos", "code", "terminal", "player", "archiver"] },
  { icon: "bell", title: "Notifications", description: "Simulated ambient notifications.", apps: ["mail", "messages", "calendar", "browser", "relay", "clock"] },
];
