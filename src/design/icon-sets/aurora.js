// The first Icon Set, Aurora: symbols, app icons, and files and folders. It is drawn in
// the language Cast Glass (docs/design/aurora/ICONS.md); icons.js puts a set to use.
import { SHORTHORN_HEAD } from "../brand.js";
export const ICONS = {
  folder:
    '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path d="M3.5 10.5h17"/>',
  file:
    '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.5 12h17"/>',
  code:
    '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 4-3 16"/>',
  note:
    '<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8.5h8M8 12.5h8M8 16.5h5"/>',
  music:
    '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  pause:
    '<rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/>',
  skipBack:
    '<path d="M6 5v14"/><path d="M19 5.5v13L9 12z" fill="currentColor" stroke="none"/>',
  skipForward:
    '<path d="M18 5v14"/><path d="M5 5.5v13L15 12z" fill="currentColor" stroke="none"/>',
  // Out to all four corners; the plain square of `maximize` is for windows.
  fullscreen:
    '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5M4 4l5.500 5.500M20 4l-5.500 5.500M4 20l5.500-5.500M20 20l-5.500-5.500"/>',
  captions:
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 14.5h4M14 14.5h3M7 11h2M12 11h5"/>',
  repeat:
    '<path d="M17 3.5 20 6.500l-3 3"/><path d="M20 6.500H8a4 4 0 0 0-4 4V12"/><path d="M7 20.500l-3-3 3-3"/><path d="M4 17.500h12a4 4 0 0 0 4-4V12"/>',
  calculator:
    '<rect x="4.500" y="3" width="15" height="18" rx="3"/><path d="M8 7.500h8M8.200 12h.1M12 12h.1M15.800 12h.1M8.200 16.500h.1M12 16.500h.1M15.800 16.500h.1"/>',
  timer:
    '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2.5M9 3h6M12 3v2"/>',
  terminal:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3"/><path d="M12.5 15H17"/>',
  archive:
    '<rect x="3" y="4.5" width="18" height="5" rx="1.5"/><path d="M5 9.5v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/><path d="M10 13h4"/>',
  mail:
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14h2M11 14h2M14.5 14h2M7.5 17h2M11 17h2"/>',
  photos:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5 18 5-5 3 3 2.5-2.5L20 18"/>',
  help:
    '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
  sliders:
    '<path d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h7M15 17h5"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>',
  clipboard:
    '<rect x="5" y="4.5" width="14" height="17" rx="2.5"/><rect x="8.5" y="3" width="7" height="3" rx="1"/><path d="M9 11h6M9 14.5h6M9 18h4"/>',
  window:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 8.5h18"/><circle cx="6" cy="6.2" r=".6" fill="currentColor" stroke="none"/>',
  download: '<path d="M12 4v11M7.5 11l4.500 4.500 4.500-4.500M5 19.500h14"/>',
  columns:
    '<rect x="3" y="5" width="7.5" height="14" rx="1.5"/><rect x="13.5" y="5" width="7.5" height="14" rx="1.5"/>',
  tabsTop:
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9.5h18M10 4.5v5"/>',
  paneRight:
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M14.5 4.500v15M17 9h1.500M17 12.500h1.5"/>',
  tabsSide:
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M9.5 4.5v15M5.5 9h1.5M5.5 12.5h1.5"/>',
  blokk: '<path d="M4 4h16v16H4z"/><path d="M8.5 8h7v3.5h-7zM8.5 12.5h7V16h-7z"/>',
  relay: '<path d="M5 4.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><path d="M7.5 9h9M7.5 12.3h5.5"/>',
  tally: '<path d="M5.5 3.5h13v17l-2.2-1.5-2.2 1.5-2.1-1.5-2.1 1.5-2.2-1.5-2.2 1.5z"/><path d="M9 8.5h6M9 12h6M9 15.5h3"/>',
  burgerLaos: '<path d="M4 11c0-4.4 3.6-6.5 8-6.5s8 2.1 8 6.5z"/><path d="M3.5 14.5c1.4 1.6 2.8 1.6 4.250 0 1.4 1.6 2.8 1.6 4.250 0 1.4 1.6 2.8 1.6 4.250 0 1.4 1.6 2.8 1.6 4.250 0"/><path d="M4.5 17.8h15c0 1.7-1.3 2.5-3 2.5h-9c-1.7 0-3-.8-3-2.5z"/><path d="M9.5 8.5 14 7"/>',
  burger: '<path d="M4 11c0-4.4 3.6-6.5 8-6.5s8 2.1 8 6.5z"/><path d="M3.5 14.5h17"/><path d="M4.5 17.5h15c0 1.7-1.3 2.5-3 2.5h-9c-1.7 0-3-.8-3-2.5z"/><path d="M9 8.2h.01M12.5 7.2h.01M15.5 9h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  shorthorn: `<path fill="currentColor" stroke="none" d="${SHORTHORN_HEAD}"/>`,
  power: '<path d="M12 3.5v8"/><path d="M7 6.7a7.5 7.5 0 1 0 10 0"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  gear:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.18V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-2.9-1.18l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0-1.18-2.82H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.18-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 2.9-1.18V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 2.82 1.18l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0 1.18 2.9H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  users: '<circle cx="9" cy="8.5" r="3.6"/><path d="M2.5 19.5c.7-3.6 3.3-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><path d="M15.3 5.2a3.6 3.6 0 0 1 0 6.6M17.8 14.5c2 .8 3.3 2.5 3.7 5"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  restart: '<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4"/><path d="M19.8 3.5v4h-4"/>',
  logout: '<path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10"/><path d="m15 8 4 4-4 4M19 12H9.5"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  menu: '<path d="M5 7.5h14M5 12h14M5 16.5h14"/>',
  grid:
    '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  wifi:
    '<path d="M4 10a12 12 0 0 1 16 0M7 13.5a7.5 7.5 0 0 1 10 0M10 17a3 3 0 0 1 4 0"/><circle cx="12" cy="20" r=".8" fill="currentColor" stroke="none"/>',
  battery:
    '<rect x="3" y="7.5" width="16" height="9" rx="2.5"/><path d="M21 10.5v3"/><rect x="5.5" y="10" width="10" height="4" rx="1" fill="currentColor" stroke="none"/>',
  bell:
    '<path d="M6 16.5h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v4.5z"/><path d="M10 19.5a2 2 0 0 0 4 0"/><path d="M12 4v1.5"/>',
  slidersVertical:
    '<path d="M6 4v4M6 12v8M12 4v8M12 16v4M18 4v2M18 10v10"/><circle cx="6" cy="10" r="2"/><circle cx="12" cy="14" r="2"/><circle cx="18" cy="8" r="2"/>',
  desktop:
    '<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  search:
    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  sparkle:
    '<path d="M12 3.5 13.7 9l5.3 1.8-5.3 1.8L12 18l-1.7-5.4L5 10.8 10.3 9z"/><path d="M18.5 3.5 19 5l1.5.5L19 6l-.5 1.5L18 6l-1.5-.5L18 5z"/>',
  chat: `<path d="M6 4.5h12a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5h-6L7.5 20.5v-4H6A2.5 2.5 0 0 1 3.5 14V7A2.5 2.5 0 0 1 6 4.5z"/>`,
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  maximize: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  restore: '<rect x="4" y="8" width="11" height="11" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  grip:
    '<circle cx="9" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
  link:
    '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 6.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.4 2.4a4.5 4.5 0 1 0 6.4 6.4L13 17.4"/>',
  image:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.3"/><path d="m5 18 5-5 3 3 2.5-2.5L20 18"/>',
  text:
    '<path d="M5 6h14M12 6v12M8 18h8"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  shuffle:
    '<path d="M4 7h3c5 0 5 10 10 10h3"/><path d="M17 4l3 3-3 3"/><path d="M4 17h3c1.5 0 2.6-.9 3.6-2"/><path d="M20 17h-3c-1.4 0-2.5-.8-3.5-1.9"/><path d="M17 14l3 3-3 3"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>',
  monitor:
    '<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  volume:
    '<path d="M4 9.5h3L11 6v12l-4-3.5H4z"/><path d="M15 9.2a4 4 0 0 1 0 5.6"/><path d="M17.6 6.6a7.6 7.6 0 0 1 0 10.8"/>',
  volumeX:
    '<path d="M4 9.5h3L11 6v12l-4-3.5H4z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>',
  // Signs for actions, after the standard symbols of Apple's guidelines
  home: '<path d="m3.5 11.5 8.5-7.5 8.5 7.5"/><path d="M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
  chevronUpDown: '<path d="m8 9.5 4-4 4 4M8 14.5l4 4 4-4"/>',
  copy: '<rect x="8.5" y="8" width="11.5" height="13" rx="2.5"/><path d="M15.5 8V5.5A2.5 2.5 0 0 0 13 3H6.5A2.5 2.5 0 0 0 4 5.5v8A2.5 2.5 0 0 0 6.5 16h2"/>',
  trash: '<path d="M4.5 6.5h15M9.5 6.5V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path d="m6 6.5 1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M10 10.5v6M14 10.5v6"/>',
  open: '<path d="M7.5 16.5 17 7"/><path d="M9 7h8v8"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4.2 3.5v4h4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sunset: '<path d="M3 18h18M7 21h10"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 6v3.5M4.8 10.3l1.7 1.7M19.2 10.3 17.5 12"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".7" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2.5"/>',
  cloud: '<path d="M7.2 18.5a4.4 4.4 0 0 1-.7-8.7 5.8 5.8 0 0 1 11.2 1.1 3.9 3.9 0 0 1-.4 7.6z"/>',
  drive: '<path d="M6 5h12l3 8.5V17a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17v-3.5z"/><path d="M3 13.5h18M16.8 16.5h.6"/>',
  menubar: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M13.5 6.8h1M17 6.8h1"/>',
  dock: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7.5 16h9"/>',
  pip: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><rect x="12" y="11.5" width="6.5" height="5" rx="1" fill="currentColor" stroke="none"/>',
  brush: '<path d="M19.5 4.5c-4 1-8 5-9.5 8l2 2c3-1.5 6.5-6 7.5-10z"/><path d="M9.5 13.5c-2.5 0-3.5 1.5-3.5 3.5 0 1.2-.8 2-2 2.5 3.5 1.3 7.5 0 7.5-4"/>',
  stack: '<rect x="4" y="9.5" width="16" height="11" rx="2.5"/><path d="M6.5 6.5h11M8.5 3.5h7"/>',
  spaces: '<rect x="7" y="6" width="10" height="12" rx="2"/><path d="M3.5 8v8M20.5 8v8"/>',
  toLeft: '<path d="M4 4.5v15M20 12H8.5M13 7l-5 5 5 5"/>',
  toRight: '<path d="M20 4.5v15M4 12h11.5M11 7l5 5-5 5"/>',
  resize: '<path d="M3.5 12h17M7.5 8l-4 4 4 4M16.5 8l4 4-4 4"/>',
  pointer: '<path d="m6 3.5 12 9.5-5.5.8 3 5.7-2.5 1.2-2.9-5.7L6 18.5z"/>',
  chevronUp: '<path d="m6 15 6-6 6 6"/>',
  byName: '<path d="m4 11 3.25-7 3.25 7M5.2 8.5h4.1M4.5 14h5.5l-5.5 6H10M17 4.5v15M13.8 16.3l3.2 3.2 3.2-3.2"/>',
  byCategory: '<path d="m12 3.5 4 7H8z"/><circle cx="17" cy="17" r="3.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/>',
  list:
    '<path d="M8.5 6h11M8.5 12h11M8.5 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none"/>',
};

// Cast Glass, the design language of the first-party app icons; its rules are
// in docs/design/aurora/ICONS.md. A melt is the colour of a piece: the rim it has in
// the shade, its body, and the glow where light gathers at the far side.
export const MELTS = {
  lagoon: ["#0b3f9e", "#2174ea", "#5fe3ff"],
  aurora: ["#073a66", "#0a78a8", "#7bf7ae"],
  dusk: ["#2c3c8f", "#4a66d8", "#8fc4ff"],
  ember: ["#a32a10", "#ee5a2a", "#ffc24a"],
  honey: ["#a35a05", "#f0a01c", "#ffe873"],
  berry: ["#7d1244", "#d62f68", "#ff9a72"],
  fern: ["#0c4f3c", "#1a9264", "#c0f27a"],
  tide: ["#07474f", "#0f8c94", "#86f0c4"],
  iris: ["#46208f", "#8148e0", "#e6a2ff"],
  slate: ["#3a4660", "#69799a", "#b9cbe6"],
  milk: ["#a3adc2", "#dbe2ef", "#ffffff"],
};

// Folders have the accent colour, which only the stylesheet knows.
const accented = (back, front) => [back, front, `color-mix(in oklab, ${front} 38%, #ffffff)`];
const FOLDER = accented("var(--folder-back)", "var(--folder-front)");
// So has the app for them. As an icon of an app it keeps it in a window that is not in use.
const FILES_APP = accented(`color-mix(in oklab, var(--lively-accent, ${MELTS.lagoon[1]}) 58%, #000000)`, `var(--lively-accent, ${MELTS.lagoon[1]})`);
const ACCENTED = { folder: FOLDER, files: FILES_APP };

// The parts of an icon. A shape is an SVG element without its fill, such as
// `circle cx="12" cy="12" r="9"`.
function castKit(id) {
  const defs = new Map();
  const define = (name, markup) => {
    if (!defs.has(name)) defs.set(name, markup(`${id}-${name}`));
    return `url(#${id}-${name})`;
  };
  const stops = (list) => list.map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}"${opacity < 1 ? ` stop-opacity="${opacity}"` : ""}/>`).join("");
  let pieces = 0;
  const melted = (melt) => MELTS[melt] ?? ACCENTED[melt];

  // Opaque matter: what the icon is about. Its light is even and weak.
  const solid = (melt) => define(`solid-${melt}`, (name) => `<linearGradient id="${name}" x1="4" y1="3" x2="17" y2="21" gradientUnits="userSpaceOnUse">${stops([[0, mix(MELTS[melt][1], MELTS[melt][2], 0.42)], [1, MELTS[melt][1]]])}</linearGradient>`);

  // A cast piece. `behind` is what lies under it: it shows soft and tinted.
  const glass = (shape, melt, behind = "", depth = 0.62) => {
    const [shade, body, glow] = melted(melt);
    pieces += 1;
    const clip = define(`clip-${pieces}`, (name) => `<clipPath id="${name}"><${shape}/></clipPath>`);
    const tint = define(`tint-${melt}`, (name) => `<linearGradient id="${name}" x1="0" y1="0" x2=".75" y2="1">${stops([[0, body], [0.55, body], [1, mix(body, glow, 0.6)]])}</linearGradient>`);
    const gather = define(`glow-${melt}`, (name) => `<radialGradient id="${name}" cx=".86" cy=".98" r=".78">${stops([[0, glow, 0.96], [0.42, glow, 0.5], [1, glow, 0]])}</radialGradient>`);
    const rim = define(`rim-${melt}`, (name) => `<linearGradient id="${name}" x1=".1" y1="0" x2=".8" y2="1">${stops([[0, "#ffffff", 0.9], [0.34, "#ffffff", 0.16], [0.7, glow, 0.2], [1, "#ffffff", 0.8]])}</linearGradient>`);
    const soft = behind && define("soft", (name) => `<filter id="${name}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".75"/></filter>`);
    return `<g clip-path="${clip}"><${shape} fill="${mix(body, "#ffffff", 0.55)}"/>${behind ? `<g filter="${soft}">${behind}</g>` : ""}<${shape} fill="${tint}" fill-opacity="${behind ? depth : 0.94}"/><${shape} fill="${gather}"/><${shape} fill="none" stroke="${shade}" stroke-opacity=".5" stroke-width=".5"/><${shape} fill="none" stroke="${rim}" stroke-width="4" stroke-opacity=".24"/><${shape} fill="none" stroke="${rim}" stroke-width="1.5" stroke-opacity=".85"/></g>`;
  };

  // Plain colour: of a piece, and of what lies in its shade
  const body = (melt) => melted(melt)[1];
  const back = (melt) => mix(melted(melt)[0], melted(melt)[1], 0.45);

  return { id, solid, glass, body, back, define, wrap: (art) => `<defs>${[...defs.values()].join("")}</defs>${art}` };
}

function mix(from, to, amount) {
  if (from.includes("var(")) return `color-mix(in srgb, ${to} ${Math.round(amount * 100)}%, ${from})`;
  const part = (hex, at) => parseInt(hex.slice(at, at + 2), 16);
  return `#${[1, 3, 5].map((at) => Math.round(part(from, at) + (part(to, at) - part(from, at)) * amount).toString(16).padStart(2, "0")).join("")}`;
}

export const cast = (draw) => (id) => {
  const kit = castKit(id);
  return kit.wrap(draw(kit));
};

const turned = (count, draw) => Array.from({ length: count }, (_, index) => draw(index)).join("");

// A closed path through points, with corners cut round at a distance
function rounded(points, cut) {
  const toward = ([x, y], [u, v]) => {
    const share = Math.min(0.5, cut / Math.hypot(u - x, v - y));
    return `${(x + (u - x) * share).toFixed(2)} ${(y + (v - y) * share).toFixed(2)}`;
  };
  return `${points.map((point, index) => `${index ? "L" : "M"}${toward(point, points.at(index - 1))}Q${point.map((value) => value.toFixed(2)).join(" ")} ${toward(point, points[(index + 1) % points.length])}`).join("")}z`;
}

function cog(x, y, outer, inner, teeth, turn = 0) {
  const at = (radius, part) => {
    const angle = ((part / teeth) * 2 + turn) * Math.PI;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  };
  return rounded(Array.from({ length: teeth }, (_, index) => [at(inner, index - 0.29), at(outer, index - 0.19), at(outer, index + 0.19), at(inner, index + 0.29)]).flat(), 0.75);
}

export const APP_ICON_ART = {
  // An open folder: its sheet shows through the front that leans forward
  files: cast(({ glass }) => {
    const inside = `<path d="M2 6.6a2.4 2.4 0 0 1 2.4-2.4h3.5c.8 0 1.5.3 2 .9l1 1.2h5.7A2.4 2.4 0 0 1 19 8.7v9.7a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 18.4z" fill="${FILES_APP[0]}"/><rect x="4.8" y="7.6" width="11.8" height="11" rx="1.3" fill="#fff"/>`;
    return `${inside}
  ${glass(`path d="${rounded([[6, 10.4], [22.4, 10.4], [18.9, 20.8], [1.7, 20.8]], 2.2)}"`, "files", inside, 0.68)}`;
  }),

  // The round window of a ship, with the horizon in it; the pointer that travels the web is
  // of glass and lies over its edge
  browser: cast(({ solid, glass }) => {
    const pane = `<circle cx="10.4" cy="10.4" r="6.9" fill="#fff" stroke="${solid("iris")}" stroke-width="3.4"/><path d="M5.2 10.6a5.2 5.2 0 0 0 10.4 0c-1.7-1.3-3.5-1.3-5.2 0s-3.5 1.3-5.2 0z" fill="${MELTS.iris[1]}"/>`;
    return `${pane}
  ${glass('path d="M10.2 9.3 21.8 13.4c.9.3.9 1.5.1 1.9l-4.3 2.1-2.2 4.3c-.4.8-1.6.7-1.9-.2L9 10.5c-.3-.8.4-1.5 1.2-1.2z"', "lagoon", pane, 0.6)}`;
  }),

  // The sign of code; the stroke that divides is a rod of glass
  code: cast(({ solid, glass }) => {
    const brackets = `<path d="M8 5.8 3 12l5 6.2M16 5.8 21 12l-5 6.2" stroke="${solid("dusk")}" stroke-width="3.2"/>`;
    return `${brackets}
  ${glass('rect x="9.7" y="2" width="4.6" height="20" rx="2.3" transform="rotate(17 12 12)"', "ember", brackets, 0.76)}`;
  }),

  // A sheet, and a glass pencil that writes on it
  notes: cast(({ solid, glass }) => {
    const sheet = `<rect x="2.2" y="4.2" width="16.6" height="17.2" rx="3" fill="${solid("honey")}"/><path d="M5.8 8.7h9.4M5.8 12.6h6.6M5.8 17.3c1.2-1.3 1.9-1.3 2.6-.2" stroke="${MELTS.honey[0]}" stroke-width="1.5"/>`;
    return `${sheet}
  ${glass('path d="M11.5 3.7A2.1 2.1 0 0 1 13.6 1.6h.8a2.1 2.1 0 0 1 2.1 2.1v11.6c0 .3-.1.6-.2.9l-1.5 3.2a.9.9 0 0 1-1.6 0l-1.5-3.2a2 2 0 0 1-.2-.9z" transform="rotate(42 14 11)"', "lagoon", sheet, 0.8)}<path d="m12.5 17.3 1 2.1a.6.6 0 0 0 1 0l1-2.1z" transform="rotate(42 14 11)" fill="#fff"/>`;
  }),

  // A glass record on its sleeve
  music: cast(({ solid, glass }) => {
    const sleeve = `<rect x="1.9" y="3.4" width="14.6" height="17.2" rx="2.8" fill="${solid("dusk")}"/>`;
    return `${sleeve}
  ${glass('circle cx="14.2" cy="12" r="7.9"', "berry", sleeve, 0.74)}
  <ellipse cx="12.7" cy="14.7" rx="2" ry="1.7" fill="#fff"/><path d="M14 14.6V8.2c.5 1.5 3.3 1.5 3.2 4" stroke="#fff" stroke-width="1.5"/>`;
  }),

  // A console; the cursor is a block of glass that lights it
  terminal: cast(({ solid, glass }) => {
    const screen = `<rect x="1.9" y="3.2" width="18.6" height="15.6" rx="3.2" fill="${solid("tide")}"/>`;
    return `${screen}<path d="m5.9 7.4 4 3.6-4 3.6" stroke="#fff" stroke-width="2.3"/>
  ${glass('rect x="13" y="8.6" width="8.2" height="12.8" rx="2.2"', "fern", screen, 0.62)}`;
  }),

  // Two bubbles of speech; the answer in front is glass
  messages: cast(({ solid, glass }) => {
    const said = `<path d="M5.6 2.8h9.8a4 4 0 0 1 4 4v3.6a4 4 0 0 1-4 4H8.6l-3.5 3c-.7.6-1.7.1-1.7-.8v-2.8a4 4 0 0 1-1.8-3.4V6.8a4 4 0 0 1 4-4z" fill="${solid("aurora")}"/>`;
    return `${said}
  ${glass('path d="M12.4 8.6h6a4 4 0 0 1 4 4v2.6a4 4 0 0 1-1.7 3.3v2.3c0 .9-1 1.4-1.7.8l-2.9-2.4h-3.7a4 4 0 0 1-4-4v-2.6a4 4 0 0 1 4-4z"', "honey", said, 0.72)}`;
  }),

  // An envelope; the flap that closes it is glass
  mail: cast(({ solid, glass }) => {
    const letter = `<rect x="1.9" y="4.3" width="20.2" height="15.8" rx="3.2" fill="${solid("dusk")}"/><path d="m3.5 18.4 5.3-5M20.5 18.4l-5.3-5" stroke="#fff" stroke-opacity=".5" stroke-width="1.4"/>`;
    return `${letter}
  ${glass('path d="M1.9 7.5a3.2 3.2 0 0 1 3.2-3.2h13.8a3.2 3.2 0 0 1 3.2 3.2c0 .9-.4 1.7-1.1 2.3l-6.7 5.5a3.6 3.6 0 0 1-4.6 0L3 9.8a3 3 0 0 1-1.1-2.3z"', "lagoon", letter, 0.8)}`;
  }),

  // A month; a tile of glass lies on the day that counts
  calendar: cast(({ solid, glass }) => {
    const month = `<rect x="2" y="2.6" width="17.2" height="17.2" rx="3.4" fill="${MELTS.milk[1]}"/><path d="M2 8.2V6a3.4 3.4 0 0 1 3.4-3.4h10.4A3.4 3.4 0 0 1 19.2 6v2.2z" fill="${solid("berry")}"/><g fill="${MELTS.slate[1]}">${turned(6, (index) => `<circle cx="${(6 + (index % 3) * 4.6).toFixed(1)}" cy="${(11.7 + Math.floor(index / 3) * 4.2).toFixed(1)}" r="1.3"/>`)}</g>`;
    return `${month}
  ${glass('rect x="12" y="11.8" width="10" height="10" rx="3.2"', "ember", month, 0.8)}`;
  }),

  // A view: the sun goes down behind a mountain of glass
  photos: cast(({ glass, define }) => {
    const sky = define("sky", (name) => `<linearGradient id="${name}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${MELTS.berry[1]}"/><stop offset=".5" stop-color="${MELTS.honey[1]}"/><stop offset="1" stop-color="${MELTS.honey[2]}"/></linearGradient>`);
    const view = `<rect x="2" y="2.2" width="18.2" height="17" rx="3.4" fill="${sky}"/><circle cx="9.2" cy="9.6" r="3.7" fill="#fff8d8"/>`;
    return `${view}
  ${glass(`path d="${rounded([[2.6, 21.6], [8.8, 13.2], [11.2, 15.4], [15.6, 7.4], [22.9, 21.6]], 1.7)}"`, "tide", view, 0.72)}`;
  }),

  // Two cogwheels that drive each other
  settings: cast(({ solid, glass }) => {
    const wheel = `<path d="${cog(9.8, 9.8, 7.7, 5.9, 9)}" fill="${solid("slate")}"/><circle cx="9.8" cy="9.8" r="2.4" fill="${MELTS.slate[0]}"/>`;
    return `${wheel}
  ${glass(`path d="${cog(16, 16.2, 6.2, 4.6, 7, 0.1)}"`, "lagoon", wheel, 0.74)}<circle cx="16" cy="16.2" r="1.6" fill="#fff"/>`;
  }),

  // The question; its point is a drop of glass
  help: cast(({ solid, glass }) => {
    const question = `<path d="M7.2 8.4a4.7 4.7 0 1 1 7.3 3.9c-1.7 1.1-2.5 1.9-2.5 3.7" stroke="${solid("fern")}" stroke-width="4"/>`;
    return `${question}
  ${glass('circle cx="12" cy="17.9" r="4"', "honey", question, 0.78)}`;
  }),

  blokk: () => `<path d="M5.4 5.4h16v16h-16z" fill="#111"/>
  <path d="M3.6 3.6h16v16h-16z" fill="#ffe500" stroke="#111" stroke-width="1.3" stroke-linejoin="miter"/>
  <path d="M8.1 7.4h7v3.7h-7z" fill="#ff4fa0" stroke="#111" stroke-width="1.1" stroke-linejoin="miter"/>
  <path d="M8.1 12.1h7v3.7h-7z" fill="#2f5bff" stroke="#111" stroke-width="1.1" stroke-linejoin="miter"/>`,
  relay: () => `<path d="M5.6 3.6h12.8a3 3 0 0 1 3 3v7.6a3 3 0 0 1-3 3h-6.2l-4.4 3.5a.6.6 0 0 1-1-.5v-3H5.6a3 3 0 0 1-3-3V6.6a3 3 0 0 1 3-3z" fill="#0f8a6d"/>
  <path d="M7.3 8.6h9.4M7.3 12.2h5.6" fill="none" stroke="#fff" stroke-width="1.9"/>
  <circle cx="16.2" cy="12.2" r="1.15" fill="#ffc857"/>`,
  tally: () => `<path d="M5.2 3.6h13.6v17.6l-2.3-1.6-2.2 1.6-2.3-1.6-2.3 1.6-2.2-1.6-2.3 1.6z" fill="#f6efdf" stroke="#2f2a25" stroke-width=".9" stroke-linejoin="miter"/>
  <path d="M7.8 7.3h8.4" stroke="#a4462f" stroke-width="1.5"/>
  <path d="M7.8 10.4h5M7.8 13h5M7.8 15.6h5" stroke="#8b8069" stroke-width=".9"/>
  <path d="M14.8 10.4h1.4M14.8 13h1.4M14.8 15.6h1.4" stroke="#2f2a25" stroke-width="1.1"/>`,
  "burger-laos": () => `<path d="M4.6 17.2h14.8c0 2.3-1.5 3.4-3.5 3.4H8.1c-2 0-3.5-1.1-3.5-3.4z" fill="#f1dfae" stroke="#3a1d12" stroke-width=".8"/>
  <path d="M3.9 14.3h16.2a1.5 1.5 0 0 1 0 3H3.9a1.5 1.5 0 0 1 0-3z" fill="#a55a34" stroke="#3a1d12" stroke-width=".8"/>
  <path d="M3.3 12.6c1.3-.9 16.1-.9 17.4 0-.6 2.6-2.4 3.4-3.8 1.6-1.3 2.7-3.3 2.7-4.9.2-1.6 2.5-3.6 2.5-4.9-.2-1.4 1.8-3.2 1-3.8-1.6z" fill="#4f9e3a" stroke="#3a1d12" stroke-width=".7"/>
  <path d="M4 12.2C3.8 6.3 7.3 3.6 12 3.6s8.2 2.7 8 8.6z" fill="#fbf2d6" stroke="#3a1d12" stroke-width=".8"/>
  <path d="M7 8.1l1.3-1M8.7 10.3l1.3-.8" stroke="#c98a43" stroke-width=".9"/>
  <g fill="#fff" stroke="#c98a43" stroke-width=".4">${[0, 1, 2, 3, 4].map((petal) => `<ellipse cx="17.6" cy="3.9" rx="1.3" ry="2.2" transform="rotate(${petal * 72} 17.6 6)"/>`).join("")}</g><circle cx="17.6" cy="6" r="1.2" fill="#ffc62e"/>
  <circle cx="10.3" cy="9.8" r="1.6" fill="#fff" stroke="#3a1d12" stroke-width=".5"/><circle cx="13.9" cy="9.8" r="1.6" fill="#fff" stroke="#3a1d12" stroke-width=".5"/><circle cx="10.8" cy="10" r=".7" fill="#24130c"/><circle cx="14.4" cy="10" r=".7" fill="#24130c"/>`,
  burger: () => `<path d="M4.6 17.2h14.8c0 2.3-1.5 3.4-3.5 3.4H8.1c-2 0-3.5-1.1-3.5-3.4z" fill="#e39a48" stroke="#3a1d12" stroke-width=".8"/>
  <path d="M3.9 14.3h16.2a1.5 1.5 0 0 1 0 3H3.9a1.5 1.5 0 0 1 0-3z" fill="#6b3418" stroke="#3a1d12" stroke-width=".8"/>
  <path d="M4.3 13.2h15.4c.2 2.7-1.5 3.6-2.2 1.7-.9-.3-1.6.1-1.9 1.5-.4 2.2-1.9 2-2.2-.1-.5-1.5-2-1.4-2.7-.4-.9 1.5-2 1.4-2.5.1-1.4 1-3.8.4-3.9-2.8z" fill="#e2542b" stroke="#3a1d12" stroke-width=".6"/>
  <path d="M3.7 12.2c1.1 1.9 2.7 1.9 4.1.2 1.4 1.7 2.9 1.7 4.2 0 1.4 1.7 2.9 1.7 4.2 0 1.4 1.7 3 1.7 4.1-.2z" fill="#7ac142" stroke="#3a1d12" stroke-width=".6"/>
  <path d="M4 12.2C3.8 6.3 7.3 3.6 12 3.6s8.2 2.7 8 8.6z" fill="#f0a94f" stroke="#3a1d12" stroke-width=".8"/>
  <path d="M7.3 7.7l.5-.4M11 5.6h.6M16.2 6.9l.4.3" stroke="#fff3cf" stroke-width="1.2"/>
  <circle cx="11.3" cy="9.6" r="1.7" fill="#fff" stroke="#3a1d12" stroke-width=".5"/><circle cx="15" cy="9.6" r="1.7" fill="#fff" stroke="#3a1d12" stroke-width=".5"/>
  <circle cx="11.7" cy="9.7" r=".7" fill="#24130c"/><circle cx="14.7" cy="9.7" r=".7" fill="#24130c"/>`,
  // A clock; the piece of time that it measures is of glass
  clock: cast(({ solid, glass }) => {
    const face = `<circle cx="10.8" cy="12.4" r="8" fill="#fff" stroke="${solid("ember")}" stroke-width="3"/><path d="M10.8 6.700v1M5 12.400h1M10.800 17.100v1" stroke="${MELTS.slate[1]}" stroke-width="1.300"/><path d="M10.800 12.400 7 15" stroke="${MELTS.slate[0]}" stroke-width="2"/>`;
    return `${face}
  ${glass('path d="M10.6 2.900c0-.8.7-1.400 1.500-1.300 5.600.5 9.900 5.200 9.900 10.900 0 1.700-.4 3.300-1.100 4.700-.4.7-1.200 1-1.900.6l-7.700-4.200a1.400 1.400 0 0 1-.7-1.200z"', "honey", face, 0.6)}`;
  }),

  // A strip of film that leans; the sign that starts it is glass
  player: cast(({ solid, glass }) => {
    const film = `<g transform="rotate(-8 10.500 12)"><rect x="2.400" y="3" width="16" height="18" rx="2.600" fill="${solid("iris")}"/><g fill="#fff" fill-opacity=".9">${turned(4, (index) => `<rect x="4" y="${(5 + index * 3.9).toFixed(1)}" width="1.900" height="2.200" rx=".6"/><rect x="14.900" y="${(5 + index * 3.9).toFixed(1)}" width="1.900" height="2.200" rx=".6"/>`)}</g></g>`;
    return `${film}
  ${glass(`path d="${rounded([[8, 4.6], [22.8, 12.9], [8, 21.2]], 2.2)}"`, "ember", film, 0.72)}`;
  }),

  // A bale of straw; the band that holds it together is glass
  archiver: cast(({ solid, glass }) => {
    const bale = `<rect x="1.900" y="5" width="20.200" height="14" rx="3" fill="${solid("honey")}"/><path d="M4.600 8.600h4M5.200 12h2.600M4.400 15.400h4.200M15.600 8.900h3.800M16.500 12.400h2.700M15.400 15.700h4.200" stroke="${MELTS.honey[0]}" stroke-width="1.300"/>`;
    return `${bale}
  ${glass('rect x="8.600" y="2.600" width="6.400" height="18.800" rx="2.400"', "tide", bale, 0.7)}<path d="m10.300 11.800 1.200 1.200 2-2.200" stroke="#fff" stroke-width="1.500"/>`;
  }),

  // Keys; the glass over them shows what comes out
  calculator: cast(({ solid, glass }) => {
    const body = `<rect x="4" y="2.400" width="16" height="19.600" rx="3.200" fill="${solid("slate")}"/><g fill="#fff">${turned(6, (index) => `<rect x="${(6.4 + (index % 3) * 4).toFixed(1)}" y="${(13 + Math.floor(index / 3) * 3.9).toFixed(1)}" width="2.900" height="2.600" rx=".9"/>`)}</g>`;
    return `${body}
  ${glass('rect x="1.900" y="4.600" width="20.200" height="6.800" rx="2.400"', "lagoon", body, 0.8)}<path d="M14.500 7.100h4M14.500 9h4" stroke="#fff" stroke-width="1.200"/>`;
  }),

  // The chip a computer is built around, under a lens
  sysinfo: cast(({ solid, glass }) => {
    const pins = turned(4, (index) => `<path d="M${(4.6 + index * 3.7).toFixed(1)} 1.900v16.800M1.900 ${(4.6 + index * 3.7).toFixed(1)}h16.800"/>`);
    const chip = `<g stroke="${MELTS.slate[1]}" stroke-width="1.400">${pins}</g><rect x="3.600" y="3.600" width="13.400" height="13.400" rx="2.600" fill="${solid("aurora")}"/><path d="M6.700 6.900h4M6.700 9.800h2.200" stroke="#fff" stroke-opacity=".8" stroke-width="1.300"/>`;
    return `${chip}<path d="m18.600 18.700 2.700 2.700" stroke="${MELTS.slate[0]}" stroke-width="2.800"/>
  ${glass('circle cx="14.200" cy="14.200" r="6.200"', "fern", chip, 0.5)}<path d="M14.200 13.600v3.200M14.200 11.300v.010" stroke="#fff" stroke-width="1.700"/>`;
  }),

  // The Shorthorn, in dense glass before a small window of the system, over whose edges it
  // reaches. The two stand far apart in colour, so that the head can be told at any size.
  winver: cast(({ solid, glass }) => {
    const panel = `<rect x="5.2" y="6.2" width="13.6" height="13.6" rx="3.2" fill="${solid("honey")}"/>`;
    return `${panel}
  ${glass(`path d="${SHORTHORN_HEAD}"`, "tide", panel, 0.9)}`;
  }),

  // A sheet of colour under a drawing triangle
  gallery: cast(({ solid, glass }) => {
    const colour = `<circle cx="8.9" cy="9" r="7" fill="${solid("berry")}"/>`;
    return `${colour}
  ${glass(`path fill-rule="evenodd" clip-rule="evenodd" d="${rounded([[21.9, 2.5], [21.9, 21.7], [2.7, 21.7]], 2)}${rounded([[17.7, 12.8], [17.7, 17.5], [13, 17.5]], 0.8)}"`, "honey", colour, 0.72)}`;
  }),

  // A bell, and the badge of what is new
  // Bars of load, and the pulse in glass that runs across them
  monitor: cast(({ solid, glass }) => {
    const bars = [[3.2, 10.5], [9.6, 2.6], [16, 6.6]].map(([x, y]) => `<rect x="${x}" y="${y}" width="4.8" height="${(21.4 - y).toFixed(1)}" rx="2.1" fill="${solid("fern")}"/>`).join("");
    return `${bars}
  ${glass('path d="M3.7 11.9h3.3l2-3.7c.7-1.3 2.5-1.2 3.1.2l2.7 6.3.9-1.7c.4-.7 1.1-1.1 1.8-1.1h2.7a2 2 0 0 1 0 4h-1.6l-2.5 4.5c-.7 1.2-2.4 1.1-3-.1l-2.7-6.2-.6 1.2c-.3.6-1 1-1.7 1H3.7a2.2 2.2 0 0 1 0-4.4z"', "ember", bars, 0.4)}`;
  }),
};

// Where each symbol sits: a shift and a size that bring the middle of its outline to the
// centre of the tile, so that there is as much room on the left as on the right, and above as below. Third-party symbols are seated the same way.
export const SEATS = {
  files: [0.06, -0.57, 0.949],
  browser: [-0.17, -0.04, 0.95],
  code: [0.01, -0.01, 0.979],
  notes: [0.33, -0.34, 1],
  music: [0.01, -0.01, 0.951],
  terminal: [0.52, -0.36, 1],
  mail: [0.01, -0.24, 0.989],
  messages: [0, -0.38, 0.965],
  calendar: [0, -0.23, 0.979],
  photos: [-0.19, 0.11, 0.957],
  settings: [-0.25, -0.18, 1],
  help: [0.13, 0.22, 0.959],
  clock: [0, 0, 0.95],
  player: [0, 0, 0.95],
  archiver: [0, 0, 0.98],
  calculator: [0, 0, 0.97],
  sysinfo: [0, 0, 0.98],
  blokk: [-0.2, -0.2, 1],
  relay: [0, -0.29, 1],
  tally: [-0.02, -0.71, 1],
  burger: [0.01, -0.11, 0.999],
  "burger-laos": [0.01, -0.11, 0.98],
  winver: [0.01, -0.83, 0.949],
  gallery: [0.11, 0.18, 0.978],
  monitor: [0.18, 0, 0.96],
};

// Files and folders in the Files app, all seen straight from the front and cast like
// the app icons (docs/design/aurora/ICONS.md), with one piece of glass each. The signs are for
// folders, drawn round 12, 12 and about 8 wide.
const SIGNS = {
  screen: '<rect x="7.6" y="8.3" width="8.8" height="5.4" rx="1.1"/><path d="M10 15.9h4"/>',
  lines: '<path d="M8.2 9.2h7.6M8.2 12h7.6M8.2 14.8h4.6"/>',
  arrow: '<path d="M12 8v5M9.5 10.7 12 13.2l2.5-2.5M8.1 15.9h7.8"/>',
  note: '<path d="M10.3 14.5V9.3l5.2-1.2v5.2"/><path d="M9.2 14.5h.1M14.4 13.3h.1" stroke-width="2.9"/>',
  mountains: '<path d="m7.7 15.3 3.2-4.7 2.5 3.2 1.2-1.4 2 2.9z" fill="#fff" stroke-width="1"/><circle cx="15.1" cy="9.2" r="1.3" fill="#fff" stroke="none"/>',
  box: '<path d="m12 7.9 3.8 2.1v4L12 16.1 8.2 14v-4zM8.4 10.1 12 12.1l3.6-2M12 12.1v3.8" stroke-width="1.25"/>',
  people: '<g fill="#fff" stroke="none"><circle cx="10.1" cy="9.7" r="1.85"/><path d="M6.5 16a3.6 3.6 0 0 1 7.2 0z"/><circle cx="15" cy="10" r="1.5"/><path d="M14.8 16a4.8 4.8 0 0 0-1.1-3.2 3 3 0 0 1 4.3 3.2z"/></g>',
  stencil: '<rect x="8.1" y="8.1" width="7.8" height="7.8" rx="1.4" stroke-width="1.15" stroke-dasharray="1.45 2.11"/><path d="M12 10.4v3.2M10.4 12h3.2" stroke-width="1.25"/>',
  play: '<path d="M10 8.9v6.2l5.2-3.1z" fill="#fff"/>',
};
const signed = (sign, y, scale) => sign && `<g stroke="#fff" stroke-width="1.4" transform="translate(12 ${y}) scale(${scale}) translate(-12 -12)">${SIGNS[sign]}</g>`;

// ---------- Files ----------
// The whole sheet shows what kind of file it is: a page of text, an editor, a photo, a
// film. A face is drawn with `piece`, which is glass in the icon of the file itself,
// and plain colour where it looks out of a folder.
const PAGE = 'x="4" y="2" width="16" height="20" rx="2.6"';
const FRAME = 'x="1.8" y="4" width="20.4" height="16" rx="2.6"';
const EDGE = 'stroke="#27406e" stroke-opacity=".28" stroke-width=".5"';
const shape = (...outlines) => `path d="${outlines.map(([points, cut]) => rounded(points, cut)).join("")}"`;
const NOTE = 'path d="M8.6 7.4a1.3 1.3 0 0 1 1-1.27l6-1.3A1.3 1.3 0 0 1 17.2 6.1v9.1a2.4 2.4 0 1 1-1.9-2.3V9.2l-4.8 1.05V17a2.4 2.4 0 1 1-1.9-2.3z"';
const BRACKETS = shape([[[10, 11], [11.5, 12.5], [9.1, 15], [11.5, 17.5], [10, 19], [6, 15]], 0.5], [[[14, 11], [12.5, 12.5], [14.9, 15], [12.5, 17.5], [14, 19], [18, 15]], 0.5]);
// What lies under the glass of a sheet and shows through it
const HEADED = '<path d="M8.4 6.3h5.4M8.4 8h7.2" stroke="#24406f" stroke-width="1"/>';
const STAVES = '<path d="M6.2 6.8h11.6M6.2 9.6h11.6M6.2 12.4h11.6M6.2 15.2h11.6M6.2 18h11.6" stroke="#d98aa3" stroke-width=".8"/>';
const TYPED = '<g stroke-width="1.4"><path d="M7 13h4.6" stroke="#ffd166"/><path d="M13.6 13h3.6" stroke="#6fe0a8"/><path d="M7 16.6h3" stroke="#ff9d6b"/><path d="M12 16.6h5" stroke="#8fd0ff"/></g>';
const FACES = {
  // A heading and lines
  note: (kit, piece) => {
    const page = `<rect ${PAGE} fill="#fff" ${EDGE}/>${HEADED}`;
    return `${page}${piece('rect x="6.6" y="4.8" width="10.8" height="4.6" rx="1.3"', "lagoon", page)}<path d="M7.3 12.3h9.4M7.3 15.1h9.4M7.3 17.9h5.6" stroke="#8593ad" stroke-width="1.4"/>`;
  },
  // An editor: dark, lines in its colours, and brackets
  code: (kit, piece) => {
    const page = `<rect ${PAGE} fill="#222a42" stroke="#8fa3d0" stroke-opacity=".5" stroke-width=".5"/><g stroke-width="1.4"><path d="M7 5.6h3" stroke="#c79bff"/><path d="M12.6 5.6h4.2" stroke="#6fe0a8"/><path d="M8.8 8.4h3.4" stroke="#ff9d6b"/><path d="M14.8 8.4h2" stroke="#8fa3d0"/></g>${TYPED}`;
    return `${page}${piece(BRACKETS, "iris", page)}`;
  },
  // A print of a photo
  image: ({ define }, piece) => {
    const sky = define("sky", (name) => `<linearGradient id="${name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9ff0"/><stop offset="1" stop-color="#ffe6b8"/></linearGradient>`);
    const print = `<rect ${FRAME} fill="#fff" ${EDGE}/><rect x="3.5" y="5.7" width="17" height="12.6" rx="1.3" fill="${sky}"/><circle cx="16" cy="9.1" r="1.7" fill="#fff6cf"/>`;
    return `${print}${piece('path d="M4.8 18.3a1.3 1.3 0 0 1-1.3-1.3v-1.2l4.3-5.2c.4-.5 1.1-.5 1.5 0l3.5 4.3 1.7-1.8c.4-.4 1-.4 1.4 0l4.6 4.3a1.3 1.3 0 0 1-1.3.9z"', "fern", print)}`;
  },
  // A sheet of music with one large note
  music: (kit, piece) => {
    const page = `<rect ${PAGE} fill="#fff" ${EDGE}/>${STAVES}`;
    return `${page}${piece(NOTE, "berry", page)}`;
  },
  // A frame of film between its holes
  play: (kit, piece) => {
    const film = `<rect ${FRAME} fill="#252c45" stroke="#8fa3d0" stroke-opacity=".5" stroke-width=".5"/><path d="M3.9 6.9h.1M3.9 10.3h.1M3.9 13.7h.1M3.9 17.1h.1M20 6.9h.1M20 10.3h.1M20 13.7h.1M20 17.1h.1" stroke="#fff" stroke-width="1.4"/><rect x="6" y="5.4" width="12" height="13.2" rx="1" fill="#c3d0f5"/><path d="M6 14.6l4-3.4 3 2.2 5-4.6v8.8a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" fill="#5f78c8"/>`;
    return `${film}${piece(shape([[[8.6, 7], [17, 12], [8.6, 17]], 1.3]), "ember", film)}`;
  },
  // Zipped up from top to bottom
  archive: ({ solid }, piece) => {
    const page = `<rect ${PAGE} fill="${solid("honey")}" stroke="#a35a05" stroke-opacity=".45" stroke-width=".5"/><path d="M11 3.5h.1M13 5h.1M11 6.5h.1M13 8h.1M11 9.5h.1M13 11h.1M11 12.5h.1M13 14h.1M11 15.5h.1M13 17h.1" stroke="#7a4303" stroke-width="1.5"/>`;
    return `${page}${piece('rect x="9" y="11" width="6" height="8" rx="1.9"', "ember", page)}<path d="M12 14.8v1.8" stroke="#fff" stroke-width="1.7"/>`;
  },
  // Nothing known about it: a blank page
  file: (kit, piece) => {
    const page = `<path d="M6.6 2h7L20 8.4v11a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 19.4V4.6A2.6 2.6 0 0 1 6.6 2z" fill="#fff" ${EDGE}/>`;
    return `${page}${piece('path d="M13.6 2 20 8.4h-4.2a2.2 2.2 0 0 1-2.2-2.2z"', "slate", page)}`;
  },
};

// With a thumbnail the sheet is that picture: a photo as a print, a cover as the
// square it is.
const PICTURES = {
  photo: (kit, markup) => {
    const clip = kit.define("print", (name) => `<clipPath id="${name}"><rect x="3.1" y="5.3" width="17.8" height="13.4" rx="1.4"/></clipPath>`);
    // The same picture may be on the page several times, so its names get a prefix.
    const own = markup.replace(/(\bid="|url\(#)/g, `$1${kit.id}-`);
    return `<rect ${FRAME} fill="#fff" ${EDGE}/><g clip-path="${clip}"><svg x="3.1" y="5.3" width="17.8" height="13.4" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">${own}</svg></g>`;
  },
  cover: (kit, address) => {
    const clip = kit.define("sleeve", (name) => `<clipPath id="${name}"><rect x="3" y="3" width="18" height="18" rx="2.4"/></clipPath>`);
    return `<image href="${address}" x="3" y="3" width="18" height="18" clip-path="${clip}"/><rect x="3.3" y="3.3" width="17.4" height="17.4" rx="2.1" stroke="#fff" stroke-opacity=".55" stroke-width=".6"/>`;
  },
};

// With an extension to tell, the sheet is upright: what shows the kind moves up and
// the extension stands below, as if printed on it.
const upper = (markup, scale, middle = 12) => `<g transform="translate(12 8.3) scale(${scale}) translate(-12 -${middle})">${markup}</g>`;
const WHITE_PAGE = `<rect ${PAGE} fill="#fff" ${EDGE}/>`;
const TEETH = '<path d="M11 2.5h.1M13 4.5h.1M11 6.5h.1M13 8.5h.1M11 10.5h.1M13 12.5h.1M11 14.5h.1M13 16.5h.1" stroke="#7a4303" stroke-width="1.8"/>';
const MARKED = {
  note: (kit, piece) => ["#1b5fc4", `${WHITE_PAGE}${piece('rect x="6.6" y="4.8" width="10.8" height="4.2" rx="1.3"', "lagoon", `${WHITE_PAGE}${HEADED}`)}<path d="M7.3 11.8h9.4" stroke="#8593ad" stroke-width="1.4"/>`],
  code: (kit, piece) => {
    const page = `<rect ${PAGE} fill="#222a42" stroke="#8fa3d0" stroke-opacity=".5" stroke-width=".5"/>`;
    return ["#dfe6fb", `${page}${upper(piece(BRACKETS, "iris", `${page}${TYPED}`), 1.05, 15)}`];
  },
  image: (kit, piece) => ["#13734f", `${WHITE_PAGE}${upper(FACES.image(kit, piece), 0.64)}`],
  music: (kit, piece) => ["#b3265a", `${WHITE_PAGE}${upper(`${STAVES}${piece(NOTE, "berry", `${WHITE_PAGE}${STAVES}`)}`, 0.62)}`],
  play: (kit, piece) => ["#b8431a", `${WHITE_PAGE}${upper(FACES.play(kit, piece), 0.64)}`],
  archive: (kit, piece) => ["#5f3302", `<rect ${PAGE} fill="${kit.solid("honey")}" stroke="#a35a05" stroke-opacity=".45" stroke-width=".5"/>${upper(`${TEETH}${piece('rect x="8.4" y="10.6" width="7.2" height="9.4" rx="2.2"', "ember", `<rect ${PAGE} fill="${kit.body("honey")}"/>${TEETH}`)}<path d="M12 15v2.2" stroke="#fff" stroke-width="2"/>`, 0.56, 11.2)}`],
  file: (kit, piece) => ["#4d5b78", FACES.file(kit, piece)],
};
// Letters as wide as the sheet allows
const lettering = (label, color) => `<text x="12" y="19.5" text-anchor="middle" font-size="${Math.min(5.6, 18.5 / label.length).toFixed(2)}" font-weight="800" stroke="none" fill="${color}">${label}</text>`;

const fileArt = (name) => (id, { photo, cover, label } = {}) => cast((kit) => {
  if (photo) return PICTURES.photo(kit, photo);
  if (cover) return PICTURES.cover(kit, cover);
  const piece = (outline, melt, behind) => kit.glass(outline, melt, behind, 0.66);
  if (!label) return FACES[name](kit, piece);
  const [color, sheet] = MARKED[name](kit, piece);
  return `${sheet}${lettering(label, color)}`;
})(id);

// ---------- Folders ----------
// Every folder is a back with a tab and a cover in front of it. Closed, the cover
// reaches up to just below the tab. With something in it, it is open: the cover has
// come down, and what is in it stands in between like stairs, so that the tab at the
// left stays free. The cover is glass: what is behind it shows through, soft and tinted.
const PLATE = 'path d="M1.6 5.5a2.7 2.7 0 0 1 2.7-2.7h4.1c.8 0 1.5.3 2 .9l1 1.1c.4.5 1 .7 1.6.7h6.7A2.7 2.7 0 0 1 22.4 8.2v9.9a2.7 2.7 0 0 1-2.7 2.7H4.3a2.7 2.7 0 0 1-2.7-2.7z"';
const cover = (top) => `path d="M1.2 ${top + 1.8}a1.8 1.8 0 0 1 1.8-1.8h18a1.8 1.8 0 0 1 1.8 1.8v${(16.8 - top).toFixed(1)}a2.7 2.7 0 0 1-2.7 2.7H3.9a2.7 2.7 0 0 1-2.7-2.7z"`;
const OPEN = cover(11.6);
const CLOSED = cover(7.6);
export const TAB_END = 5.5; // how far down the tab reaches; nothing covers it
// Where things look out, by how many they are, the one in front last: [middle, top]
const PLACES = {
  1: { size: 0.72, at: [[12.4, 6.3]] },
  2: { size: 0.58, at: [[16.1, 5.6], [8.3, 7]] },
  3: { size: 0.52, at: [[16.9, 5.6], [12, 6.4], [7.2, 7.2]] },
};
const BEGINS = { image: 4, play: 4, folder: 2.8, cover: 3 }; // how far down faces begin that are not as tall as a page
export const MOST_INSIDE = 3;

function lookingOut(kit, things) {
  const { size, at } = PLACES[things.length];
  return things.map(({ name, photo, cover }, index) => {
    const [middle, top] = at[index];
    const begin = BEGINS[cover ? "cover" : name] ?? 2;
    // The front hides where low things end.
    const y = Math.max(TAB_END, Math.min(top, 11.2)) - begin * size;
    const flat = (outline, melt) => `<${outline} fill="${kit.body(melt)}"/>`;
    const face = photo ? PICTURES.photo(kit, photo) : cover ? PICTURES.cover(kit, cover)
      : name === "folder" ? `<${PLATE} fill="${kit.body("folder")}" stroke="#fff" stroke-opacity=".6" stroke-width=".7"/>` : (FACES[name] ?? FACES.file)(kit, flat);
    return `<g transform="translate(${(middle - 12 * size).toFixed(2)} ${y.toFixed(2)}) scale(${size})">${face}</g>`;
  }).join("");
}

// `inside` lists what is in it, at most three: { name, photo, cover }. Folders with a
// sign are always closed, as the sign says what is in them.
const folderArt = (sign = "", melt = "folder") => (id, { inside = [{ name: "note" }, { name: "music" }, { name: "image" }] } = {}) => cast((kit) => {
  const back = `<${PLATE} fill="${kit.back(melt)}" stroke="#fff" stroke-opacity=".3" stroke-width=".4"/>`;
  if (sign || !inside.length) {
    // The sign says what is in it; of that no more than a sheet shimmers through.
    const sheet = sign && '<rect x="4.4" y="9.4" width="15.2" height="10.4" rx="1.4" fill="#fff" fill-opacity=".8"/>';
    return `${back}\n  ${kit.glass(CLOSED, melt, `${back}${sheet}`, sign ? 0.76 : 0.72)}${signed(sign, 14.45, 1.08)}`;
  }
  const things = `${kit.id}-inside`;
  return `${back}<g id="${things}">${lookingOut(kit, inside.slice(0, MOST_INSIDE))}</g>
  ${kit.glass(OPEN, melt, `${back}<use href="#${things}"/>`, 0.58)}`;
})(id);
// The folders everybody has at home, each in a colour of its own and with a sign
const FOLDER_SIGNS = {
  desktopFolder: ["screen", "lagoon"],
  documentsFolder: ["lines", "honey"],
  downloadsFolder: ["arrow", "fern"],
  musicFolder: ["note", "berry"],
  picturesFolder: ["mountains", "ember"],
  projectsFolder: ["box", "dusk"],
  publicFolder: ["people", "tide"],
  templatesFolder: ["stencil", "slate"],
  videosFolder: ["play", "iris"],
};

export const FILE_ART = {
  folder: folderArt(),
  emptyFolder: (id) => folderArt()(id, { inside: [] }),
  ...Object.fromEntries(Object.entries(FOLDER_SIGNS).map(([name, look]) => [name, folderArt(...look)])),

  ...Object.fromEntries(["note", "code", "image", "music", "play", "archive"].map((name) => [name, fileArt(name)])),

  // A case, and the disc in it that keeps everything
  drive: cast(({ solid, glass }) => {
    const box = `<rect x="1.8" y="4.4" width="20.4" height="15.2" rx="3" fill="${solid("slate")}"/><path d="M18.9 8.2v3.6" stroke="#fff" stroke-opacity=".75" stroke-width="1.5"/><circle cx="18.9" cy="15.9" r="1" fill="${MELTS.fern[2]}"/>`;
    return `${box}
  ${glass('circle cx="10" cy="12" r="6.2"', "tide", box, 0.84)}<circle cx="10" cy="12" r="1.7" fill="#fff"/>`;
  }),

  // The same to carry: smaller, with its plug
  externalDrive: cast(({ solid, glass }) => {
    const box = `<rect x="9.2" y="16" width="5.6" height="6" rx=".9" fill="${MELTS.milk[1]}" stroke="${MELTS.slate[0]}" stroke-opacity=".35" stroke-width=".5"/><path d="M11 19.6v.4M13 19.6v.4" stroke="${MELTS.slate[0]}" stroke-width="1"/><rect x="4.6" y="1.8" width="14.8" height="16" rx="3" fill="${solid("slate")}"/>`;
    return `${box}
  ${glass('circle cx="12" cy="9.8" r="5.7"', "ember", box, 0.84)}<circle cx="12" cy="9.8" r="1.6" fill="#fff"/>`;
  }),

  file: fileArt("file"),
};

// How symbols are drawn
export const LINE = { width: 1.8, cap: "round", join: "round" };

// ---------- Tiles of app icons ----------
// How round one is for its size, and its ground, edge and ink in both tones
export const TILE = {
  round: "27%",
  light: { bg: "#ffffff", edge: "rgb(24 48 92 / 0.1)", ink: "rgba(8, 12, 22, 0.78)" },
  dark: { bg: "#171b25", edge: "rgb(255 255 255 / 0.16)", ink: "#e8eefb" },
};
