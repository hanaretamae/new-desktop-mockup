// The Help app: its topics, their drawings and the keyboard shortcuts
import { t } from "../i18n.js";
import { escapeText } from "../ui/text.js";

export const HELP_TOPICS = [
  {
    id: "basics",
    icon: "desktop",
    title: "Getting started",
    lead: "Open apps, find anything and make the desktop your own.",
    items: [
      ["search", "Launcher", "Click the pill at the bottom of the screen or press Mod+Space. Its apps stand under their categories, each with what it is for. Type to search apps, windows, clipboards and workspaces; use ↑/↓ to move the selection and Enter to open. Opening an app always starts a new window."],
      ["list", "Lists", "In the launcher, the Window, Clipboard, Workspace and Group lists can be searched. View the Window and Clipboard lists all together, per workspace or per group."],
      ["dock", "Dock", "Hover the pill to show the dock with your favorite apps. Right-click an app in the dock, in the launcher or a window to add it to or remove it from the dock; with no favorites the dock stays hidden."],
      ["menubar", "Status bar", "Workspaces are on the left, the clock and Dynamic Island in the center, and the task tray and Control Center on the right; Settings › Status bar moves them. Press the current workspace for the overview, or the app name for its menu."],
      ["sliders", "Customize", "Choose Customize in the Control Center, then drag controls to the status bar or the Control Center, rearrange them, or drag them out to remove them. Status bar icons can also be dragged at any time with Mod held."],
      ["globe", "Language", "Switch between English and Japanese in the Control Center or Settings."],
    ],
  },
  {
    id: "look",
    icon: "brush",
    title: "Look and sets",
    lead: "Change the whole system at once, or piece by piece.",
    items: [
      ["brush", "Theme Sets", "Settings › Appearance changes the whole design at once: windows, icons, pointer, sounds, the screens outside the desktop and the wallpaper. The same menu is at the bottom right while the computer is off."],
      ["grid", "Single sets", "Each part can come from another design: the Visual Set and the Icon Set in Settings › Appearance, the Cursor Set in Settings › Pointer, the Sound Set in Settings › Sound, and those of the other screens in Settings › Start and sign-in."],
      ["theme", "Themes", "Choose Light, Dark or System dark in the Control Center or in Settings › Appearance."],
      ["sliders", "Accent color", "Settings › Appearance takes the accent color from the wallpaper, or lets you pick a template or any color."],
      ["image", "Wallpaper", "Settings › Appearance has a wallpaper for each design, and some for checking how glass and text look on loud colors. Many of them can move."],
      ["sparkle", "Display options", "Settings › Display can switch off transparency, effects and animations, each on its own."],
      ["eye", "Design Gallery", "The Gallery app shows all parts of a design. A set chosen there changes the gallery alone."],
    ],
  },
  {
    id: "windows",
    icon: "window",
    title: "Windows and tiling",
    lead: "Windows place themselves side by side. You only decide what stands where.",
    items: [
      ["columns", "Tiled columns", "Windows line up in a horizontal strip of columns. Scroll over the desktop or a title bar to move along the strip."],
      ["pointer", "Focus follows the pointer", "Moving the pointer over a window focuses it; no click is needed. Turn this off in Settings › Windows to focus by clicking."],
      ["stack", "Move and stack", "Drag a title bar between columns to move a window, or onto the middle of a column to stack it there. With Alt or Super held, a window can be dragged anywhere."],
      ["brush", "Title bar and border", "Settings › Windows hides or resizes title bars and borders, and colors the borders of the focused window and the others."],
      ["resize", "Resize", "Drag any border. Columns can grow up to the full screen width, and a lone window can extend over the launcher pill."],
      ["maximize", "Maximize", "The window merges with the status bar. Its window controls appear when the pointer is over the app icon in the status bar."],
      ["pip", "Picture in picture", "Pin a window as PiP from its app menu to float it above the strip."],
      ["menu", "App menus", "Choose in Settings › Menus where app menus appear: a dropdown, the title bar, or the status bar, shown always or on hover. With the menu off, apps show a menu bar under the title bar."],
      ["slidersVertical", "Tiling adjustments", "The Tiling button in the task tray sets the width of all columns and the window gap, resets all sizes, and switches the workspace to a stacking layout where windows overlap and move freely."],
    ],
  },
  {
    id: "shelves",
    icon: "clipboard",
    title: "Shelves and clipboards",
    lead: "What you put aside stays in sight on the left and right.",
    items: [
      ["archive", "Shelves", "Minimized windows and clipboards rest on the left and right shelves in tilted groups. Hover a group to bring it forward; hover a thumbnail to face it."],
      ["stack", "Groups", "Drag cards between groups or shelves. Long-press a group to select all of its thumbnails, then drag them to move the whole group."],
      ["desktop", "Shelf workspaces", "Hover near a shelf to switch which workspace it shows."],
      ["clipboard", "Clipboard lists", "Click a clipboard card to list its group's clipboards. Drag an entry out, or rest it on the back arrow to return to the groups and drop it into another group."],
      ["eye", "Hidden shelves", "When a window covers a shelf, or the shelves are put away in the Control Center, move the pointer to the screen edge to reveal them. The Control Center can also show one side only; all of it then moves to that shelf."],
    ],
  },
  {
    id: "workspaces",
    icon: "spaces",
    title: "Workspaces",
    lead: "A room for each kind of work, stacked one above the other.",
    items: [
      ["desktop", "Switching", "Click a workspace number in the status bar or press Mod+1–9. The number of the workspace you are in opens the overview."],
      ["spaces", "Overview", "Press Mod+Tab, or drag a window or card to the top of the screen, to zoom out to all workspaces. Click a window to go to it, or drag it to another place, workspace or the gap between two. Move or drag to any screen corner to go back."],
      ["plus", "Dynamic workspaces", "Drop something on a new workspace to create one; empty ones clean themselves up."],
    ],
  },
  {
    id: "notices",
    icon: "bell",
    title: "Notifications and sound",
    lead: "What the system tells you, and how loudly.",
    items: [
      ["chat", "Answer at once", "A notification can be answered where it comes up: with a reply, a choice or a copied code. While the pointer is on it, its time does not run out."],
      ["bell", "Later", "What you missed waits behind the bell in the status bar. Notifications of one app can lie on one another; a press spreads them out."],
      ["timer", "Quiet", "Focus in the Control Center hides the badge. Settings › Notifications sets where new ones come up."],
      ["volume", "System sounds", "Settings › Sound switches each sound on or off and lets you listen to all Sound Sets."],
    ],
  },
  {
    id: "apps",
    icon: "grid",
    title: "Clock, films and tools",
    lead: "Small apps for what comes up in between.",
    items: [
      ["clock", "Clock", "The time in other places, alarms, a stopwatch and a timer. A timer that runs stands beside the clock on the status bar. Alarms and the timer ring also while Focus is on."],
      ["play", "Matinee", "Plays the films and the music on the disk. Space starts and stops, the left and right arrow keys go back and on, M switches the sound off and F fills the screen."],
      ["archive", "Bale", "Open an archive to see what is in it, choose files or take all, and say where to. In Files, the context menu of an archive has Extract here."],
      ["calculator", "Calculator", "Type whole expressions, also with the keyboard. In a wider window the list of results stands beside the keys; press one to go on with it."],
      ["info", "System Information", "What this computer is made of and what runs on it, to copy or to save as a text."],
      ["photos", "Photos and Mail", "Photos shows your pictures in albums; the arrow keys go through them. In Mail a message opens beside the list, where you can answer or archive it."],
    ],
  },
  {
    id: "session",
    icon: "power",
    title: "Signing in and out",
    lead: "From the power button to the desktop, and back.",
    items: [
      ["users", "Users", "Choose who you are on the sign-in screen; any password works here. Each user has windows and shelves of their own."],
      ["lock", "Lock and leave", "The power button in the Control Center locks the screen, logs out, restarts or shuts down. On the lock screen, click or press any key."],
      ["power", "Before the system starts", "While the logo of the computer maker is shown, F2 or Delete opens the setup and F8 the ways to start, among them one without glass and animations."],
    ],
  },
  {
    id: "keys",
    icon: "list",
    title: "Keyboard shortcuts",
    lead: "Everything within reach without leaving the keys.",
  },
];

// Small drawings of the desktop for the help topics.
export const HELP_ART = {
  apps: `<rect class="art-glass" x="120" y="28" width="88" height="66" rx="10"/><path class="art-soft" d="M154 49v24l21-12z"/><rect class="art-main" x="32" y="40" width="104" height="72" rx="10"/><circle class="art-soft" cx="84" cy="76" r="24"/><path class="art-line" d="M82 58h4v20h-4zM84 74h15v4H84z"/>`,
  look: `<rect class="art-glass" x="30" y="24" width="84" height="54" rx="9"/><rect class="art-main" x="78" y="42" width="84" height="54" rx="9"/><rect class="art-glass" x="126" y="60" width="84" height="54" rx="9"/><g class="art-soft"><circle cx="92" cy="56" r="4"/><circle cx="106" cy="56" r="4"/><circle cx="120" cy="56" r="4"/></g><rect class="art-accent" x="90" y="76" width="36" height="6" rx="3"/>`,
  notices: `<rect class="art-glass" x="84" y="54" width="112" height="34" rx="10"/><rect class="art-main" x="72" y="26" width="136" height="40" rx="10"/><g class="art-soft"><circle cx="92" cy="46" r="10"/></g><rect class="art-line" x="110" y="36" width="70" height="7" rx="3.5"/><rect class="art-accent" x="110" y="50" width="42" height="6" rx="3"/>`,
  session: `<rect class="art-main" x="56" y="18" width="128" height="98" rx="10"/><g class="art-soft"><rect x="78" y="44" width="24" height="24" rx="7"/><rect x="108" y="44" width="24" height="24" rx="7"/><rect x="138" y="44" width="24" height="24" rx="7"/></g><rect class="art-accent" x="96" y="84" width="48" height="6" rx="3"/>`,
  basics: `<rect class="art-glass" x="62" y="26" width="116" height="60" rx="9"/><rect class="art-line" x="76" y="38" width="66" height="7" rx="3.5"/><g class="art-soft"><rect x="76" y="54" width="18" height="18" rx="5"/><rect x="100" y="54" width="18" height="18" rx="5"/><rect x="124" y="54" width="18" height="18" rx="5"/><rect x="148" y="54" width="18" height="18" rx="5"/></g><rect class="art-accent" x="96" y="106" width="48" height="6" rx="3"/>`,
  windows: `<rect class="art-glass" x="16" y="28" width="62" height="78" rx="8"/><rect class="art-main" x="86" y="28" width="76" height="78" rx="8"/><rect class="art-glass" x="170" y="28" width="54" height="36" rx="8"/><rect class="art-glass" x="170" y="70" width="54" height="36" rx="8"/><g class="art-soft"><circle cx="96" cy="38" r="2.5"/><circle cx="104" cy="38" r="2.5"/><circle cx="112" cy="38" r="2.5"/></g>`,
  shelves: `<path class="art-glass" d="M14 30l34 7v26l-34 7z"/><path class="art-main" d="M14 78l34-7v26l-34 7z"/><rect class="art-glass" x="70" y="26" width="100" height="84" rx="8"/><path class="art-glass" d="M226 30l-34 7v26l34 7z"/><path class="art-glass" d="M226 78l-34-7v26l34 7z"/>`,
  workspaces: `<rect class="art-glass" x="72" y="6" width="96" height="34" rx="6"/><rect class="art-main" x="60" y="46" width="120" height="42" rx="7"/><rect class="art-glass" x="72" y="94" width="96" height="34" rx="6"/><g class="art-soft"><rect x="68" y="54" width="32" height="26" rx="4"/><rect x="104" y="54" width="42" height="26" rx="4"/><rect x="150" y="54" width="22" height="26" rx="4"/></g>`,
  keys: `<rect class="art-main" x="36" y="42" width="66" height="46" rx="9"/><rect class="art-glass" x="112" y="42" width="42" height="46" rx="9"/><rect class="art-glass" x="164" y="42" width="42" height="46" rx="9"/><path class="art-stroke" d="M140 65h-14m6-6-6 6 6 6M178 65h14m-6-6 6 6-6 6"/><text x="69" y="70" text-anchor="middle">Mod</text>`,
};

// Key names within a help text become key caps.
export function helpText(text) {
  return escapeText(text).replace(/Mod(?:\+(?:Space|Tab|Ctrl|Shift|\d(?:[–-]\d)?|\?|[A-Z\[\],=−]))*|↑\/↓|←\/→|\bEnter\b/g, (keys) =>
    keys.split("+").map((key) => `<kbd>${key}</kbd>`).join(""));
}

export function niriShortcutGroups() {
  return [
    {
      title: t("Workspaces"),
      items: [
        { keys: ["Mod", "1–9"], label: t("Focus workspace 1–9") },
        { keys: ["Mod", "PgUp / PgDn"], label: t("Focus workspace up / down") },
        { keys: ["Mod", "Ctrl", "1–9"], label: t("Move window to workspace 1–9") },
        { keys: ["Mod", "Ctrl", "PgUp / PgDn"], label: t("Move window to previous / next workspace") },
        { keys: ["Mod", "Tab"], label: t("Toggle workspace overview") },
        { keys: ["Mod", "Space"], label: t("Toggle launcher") },
      ],
    },
    {
      title: t("Window focus"),
      items: [
        { keys: ["Alt", "Tab"], label: t("Switch windows of the workspace") },
        { keys: ["Alt", "Q"], label: t("The same, where the system keeps Alt+Tab") },
        { keys: ["Ctrl", "`"], label: t("The same, where the browser hides Alt") },
        { keys: ["Mod", "← / →"], label: t("Focus column left / right") },
        { keys: ["Mod", "Home / End"], label: t("Focus first / last column") },
        { keys: ["Mod", "↑ / ↓"], label: t("Focus window up / down in column") },
        { keys: ["Mod", "Shift", "G"], label: t("Switch between floating and tiled focus") },
      ],
    },
    {
      title: t("Window actions"),
      items: [
        { keys: ["Mod", "Ctrl", "← / →"], label: t("Move column left / right") },
        { keys: ["Mod", "Ctrl", "Home / End"], label: t("Move column to first / last") },
        { keys: ["Mod", "Ctrl", "↑ / ↓"], label: t("Move window up / down in column") },
        { keys: ["Mod", "[ / ]"], label: t("Consume or expel window left / right") },
        { keys: ["Mod", ","], label: t("Consume window into column") },
        { keys: ["Mod", "P"], label: t("Expel window from column") },
        { keys: ["Mod", "F"], label: t("Maximize / restore window") },
        { keys: ["Mod", "Shift", "F"], label: t("Fullscreen window") },
        { keys: ["Mod", "G"], label: t("Toggle floating (PiP)") },
        { keys: ["Mod", "C"], label: t("Close window") },
      ],
    },
    {
      title: t("Window size"),
      items: [
        { keys: ["Mod", "− / ="], label: t("Decrease / increase column width") },
        { keys: ["Mod", "D"], label: t("Cycle column width preset") },
        { keys: ["Mod", "Shift", "− / ="], label: t("Decrease / increase floating window height") },
        { keys: ["Mod", "J"], label: t("Center focused column") },
        { keys: ["Mod", "Shift", "/"], label: t("Show keyboard shortcuts") },
      ],
    },
  ];
}
