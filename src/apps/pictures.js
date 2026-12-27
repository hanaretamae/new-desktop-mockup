// Pictures on the disk, drawn 160 by 100, and the albums the Photos app puts them in. No DOM.
const wave = (base, high, shift) => `M0 100V${base}C${30 + shift} ${base - high} ${50 + shift} ${base + high * 0.6} ${80 + shift} ${base - high * 0.3}S${130 + shift * 0.5} ${base + high * 0.4} 160 ${base - high * 0.5}V100z`;
const run = (id, colors, way = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${way}>${colors.map((color, index) => `<stop offset="${index / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;

// The moodboard: thick glass before a colour that runs into another, each piece in a form of its own
const PIECES = [
  (glass) => `<circle cx="104" cy="54" r="34" ${glass}/><circle cx="56" cy="38" r="15" ${glass}/>`,
  (glass) => `<path d="${wave(58, 22, 0)}" ${glass}/><path d="${wave(76, 16, 20)}" ${glass}/>`,
  (glass) => `<rect x="42" y="20" width="58" height="58" rx="14" transform="rotate(24 71 49)" ${glass}/><circle cx="116" cy="68" r="15" ${glass}/>`,
  (glass) => `<path d="M20 100a60 60 0 0 1 120 0z" ${glass}/><path d="M50 100a30 30 0 0 1 60 0z" ${glass}/>`,
  (glass) => `<ellipse cx="62" cy="50" rx="19" ry="37" transform="rotate(32 62 50)" ${glass}/><ellipse cx="96" cy="50" rx="19" ry="37" transform="rotate(-32 96 50)" ${glass}/>`,
  (glass) => `<path d="M80 92C40 84 34 44 80 8c46 36 40 76 0 84z" ${glass}/><path d="M80 92V30" stroke="#fff" stroke-opacity=".6" stroke-width="1.500"/>`,
  (glass) => [26, 54, 82, 110].map((x, index) => `<rect x="${x}" y="${58 - index * 12}" width="22" height="70" rx="8" ${glass}/>`).join(""),
  (glass) => `<path d="M0 74 46 26l30 32 24-22 60 52v12H0z" ${glass} stroke-linejoin="round"/><circle cx="116" cy="24" r="9" ${glass}/>`,
];
export const glassPicture = (index, from, to) => `<defs>${run(`ftPhoto${index}`, [from, to], 'x2="1" y2="1"')}${run(`ftGlass${index}`, ["#ffffff", from, "#ffffff"], 'x2="1" y2="1"')}</defs><path fill="url(#ftPhoto${index})" d="M0 0h160v100H0z"/>${PIECES[index % PIECES.length](`fill="url(#ftGlass${index})" fill-opacity=".5" stroke="#fff" stroke-opacity=".75" stroke-width="1"`)}`;

// Holidays at the coast: [the colours of the sky, sun: x y size color, what lies before it from the back to the front]
const VIEWS = {
  "IMG_2041.jpg": { sky: ["#78b7ec", "#d8effb"], sun: [124, 22, 9, "#fffbe6"], lands: [[60, 16, 0, "#8fb4cf"], [70, 9, 24, "#4f8b93"]], water: "#4d9fc4" },
  "IMG_2042.jpg": { sky: ["#fbb36b", "#ffe3b0"], sun: [62, 52, 13, "#fff6dc"], lands: [[66, 10, 10, "#b06a72"]], water: "#c9778a" },
  "IMG_2107.jpg": { sky: ["#a4c8df", "#f1ece0"], sun: [34, 28, 8, "#ffffff"], lands: [[58, 20, 12, "#8aa39a"], [70, 14, 30, "#5c8462"], [84, 9, 0, "#3c6644"]] },
  "IMG_2108.jpg": { sky: ["#1c2450", "#5b4b8a", "#d98f8a"], sun: [120, 24, 7, "#f7f0da"], lands: [[66, 18, 4, "#3a3566"], [82, 10, 26, "#201f42"]] },
  "IMG_2111.jpg": { sky: ["#5da4d8", "#c7e6ee"], sun: [96, 20, 8, "#fff9da"], lands: [[64, 22, 18, "#a9c26a"], [80, 13, 0, "#d2b04c"], [90, 6, 22, "#8f7a2c"]] },
};
export const VIEW_NAMES = Object.keys(VIEWS);
export function viewPicture(name) {
  const { sky, sun: [x, y, size, color], lands, water } = VIEWS[name];
  const id = name.replace(/\W/g, "");
  return `<defs>${run(`vw${id}`, sky)}</defs><path fill="url(#vw${id})" d="M0 0h160v100H0z"/><circle cx="${x}" cy="${y}" r="${size * 1.9}" fill="${color}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${size}" fill="${color}"/>${lands.map(([base, high, shift, land]) => `<path d="${wave(base, high, shift)}" fill="${land}"/>`).join("")}${water ? `<path d="M0 74h160v26H0z" fill="${water}"/><g fill="#fff" opacity=".55">${[0, 1, 2, 3, 4].map((line) => `<rect x="${x - 12 - line * 4}" y="${77 + line * 4.500}" width="${24 + line * 8 - (line % 2) * 9}" height="1.200" rx=".6"/>`).join("")}</g><path d="M${x > 80 ? 40 : 116} 72l8-15 8 15zM${x > 80 ? 38 : 114} 73.500h20l-3.500 4.500h-13z" fill="#fff"/>` : ""}`;
}

// The desktop as it was on two days
export const screenPicture = (dark) => {
  const [ground, land, page, line, bar] = dark ? ["#101a36", "#1f3a6b", "#1b2232", "#4a5672", "#0b1020"] : ["#bfe0f7", "#8dc4ee", "#f6f9fd", "#c2cede", "#e1ecf8"];
  const pane = (x, y, wide, high, color) => `<rect x="${x}" y="${y}" width="${wide}" height="${high}" rx="3" fill="${page}"/><path d="M${x} ${y + 3}a3 3 0 0 1 3-3h${wide - 6}a3 3 0 0 1 3 3v3H${x}z" fill="${bar}"/><circle cx="${x + 4}" cy="${y + 3}" r="1" fill="${color}"/><path d="M${x + 5} ${y + 12}h${wide * 0.4}" stroke="${color}" stroke-width="3" stroke-linecap="round"/><path d="M${x + 5} ${y + 19}h${wide * 0.7}M${x + 5} ${y + 24}h${wide * 0.6}" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`;
  return `<path fill="${ground}" d="M0 0h160v100H0z"/><path d="${wave(62, 20, 10)}" fill="${land}"/>${dark ? pane(24, 18, 76, 58, "#7bf7ae") + pane(84, 34, 56, 48, "#ff9a72") : pane(20, 16, 64, 62, "#2174ea") + pane(90, 16, 50, 62, "#d62f68")}<rect x="66" y="3" width="28" height="6" rx="3" fill="#000"/><path d="M68 95h24" stroke="${dark ? "#fff" : "#33415c"}" stroke-width="1.500" stroke-linecap="round"/>`;
};

export const ALBUMS = [
  { id: "all", label: "All pictures", icon: "photos" },
  { id: "moodboard", label: "Moodboard", icon: "image", title: "Glass & gradient", folders: ["~/Pictures/Moodboard"] },
  { id: "holiday", label: "At the coast", icon: "globe", folders: ["/media/HIRUNDO/Holiday", "/media/Haybox/Camera uploads"] },
  { id: "screenshots", label: "Screenshots", icon: "monitor", folders: ["~/Pictures/Screenshots"] },
  { id: "drawings", label: "Drawings", icon: "note", folders: ["~/Documents"] },
];
