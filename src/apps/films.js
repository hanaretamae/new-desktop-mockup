// The films on the disk of the mockup. Nothing was filmed: each is drawn as a picture of 160 by 100
// for any moment, so that the player, the thumbnails in Files and a place one jumps to all show the
// same. No DOM: seconds go in, the markup of an SVG comes out.
import { clamp, smooth } from "../numbers.js";

const at = (value) => Number(value.toFixed(2));
const between = (from, to, share) => from + (to - from) * share;
// How far something has come that begins at `from` and takes `long`, soft at both ends
const come = (time, from, long) => smooth(clamp((time - from) / long, 0, 1));
const rect = (x, y, wide, high, color, round = 0, more = "") => `<rect x="${at(x)}" y="${at(y)}" width="${at(wide)}" height="${at(high)}" rx="${round}" fill="${color}"${more}/>`;
const disc = (x, y, r, color, more = "") => `<circle cx="${at(x)}" cy="${at(y)}" r="${at(r)}" fill="${color}"${more}/>`;
const path = (d, color, more = "") => `<path d="${d}" fill="${color}"${more}/>`;
const sky = (id, ...colors) => `<defs><linearGradient id="${id}" x2="0" y2="1">${colors.map((color, index) => `<stop offset="${at(index / (colors.length - 1))}" stop-color="${color}"/>`).join("")}</linearGradient></defs><path fill="url(#${id})" d="M0 0h160v100H0z"/>`;
const hill = (base, high, wave, shift, color) => {
  const points = Array.from({ length: 21 }, (_, index) => `${index * 8} ${at(base - high * (0.5 + 0.5 * Math.sin((index * 8 + shift) / wave)) - high * 0.3 * Math.sin((index * 8 + shift) / (wave * 0.41)))}`);
  return path(`M0 100L${points.join("L")}L160 100z`, color);
};

// ---------- Swallows ----------
function swallow(x, y, size, wing, turn) {
  const up = at(-5 * wing);
  return `<g transform="translate(${at(x)} ${at(y)}) rotate(${at(turn)}) scale(${at(size)})">${path(`M-1 0Q-4 ${up} -10 ${at(up * 1.5 + 1)}Q-5 ${at(up * 0.4 + 1)} 0 1.500Q5 ${at(up * 0.4 + 1)} 10 ${at(up * 1.5 + 1)}Q4 ${up} 1 0z`, "#1d2547")}${path("M4 .6C2-.8-2-.7-5 .4L-10-.8-7 .9-10 2.400-5 1.700C-2 2.200 2 2 4 .6z", "#1d2547")}${disc(3, 0.9, 0.7, "#c8552f")}</g>`;
}
const flock = [[0, 0, 1.5, 0], [0.12, 9, 1.1, 2], [-0.1, 14, 1.2, 4], [0.24, -7, 0.8, 1], [-0.2, -5, 0.9, 5], [0.34, 6, 0.65, 3]];
function swallows(time) {
  const low = come(time, 24, 20);
  const birds = flock.map(([ahead, up, size, beat]) => {
    const way = time * 0.052 + ahead;
    const x = 80 + 62 * Math.sin(way * 2.2) * (0.9 + 0.1 * Math.sin(time * 0.3 + beat));
    const y = 40 + up + 15 * Math.sin(way * 3.1 + 1) + low * 10;
    const going = Math.sign(Math.cos(way * 2.2));
    const glide = Math.max(0, Math.sin(time * 0.9 + beat * 2)); // they beat their wings now and then
    return `<g transform="translate(${at(x)} ${at(y)}) scale(${going} 1)">${swallow(0, 0, size, 0.25 + 0.75 * glide * Math.sin(time * 15 + beat), 12 * Math.cos(way * 3.1 + 1) * -1)}</g>`;
  });
  const reeds = Array.from({ length: 26 }, (_, index) => {
    const x = index * 6.4 + 2 * Math.sin(index * 5);
    const lean = 3 * Math.sin(time * 0.8 + index * 0.4);
    const high = 13 + 6 * Math.sin(index * 2.3);
    return `<path d="M${at(x)} 100Q${at(x)} ${at(100 - high * 0.6)} ${at(x + lean)} ${at(100 - high)}" stroke="#1f2c33" stroke-width="1" fill="none"/>`;
  });
  return `${sky("fmDusk", "#3d5a9c", "#b98cb5", "#ffb98a", "#ffdf9e")}${disc(112, between(48, 70, time / 60), 10, "#fff1c9")}${hill(76, 12, 23, time * 0.35, "#8a77a6")}${hill(84, 9, 17, 40 + time * 0.8, "#5b5786")}${rect(0, 86, 160, 14, "#e8a88a")}${[0, 1, 2, 3].map((line) => rect(100 - line * 3 + 4 * Math.sin(time * 0.7 + line), 87.500 + line * 2.6, 24 + line * 5, 0.8, "#fff1c9", 0.4, ' opacity=".7"')).join("")}${birds.join("")}${reeds.join("")}`;
}

// ---------- A shelf that tilts ----------
function shelfTilt(time) {
  const card = (index, tones) => {
    const turn = 26 * come(time, 3 + index * 0.6, 3) * (1 - come(time, 15 + index * 1.5, 2)) + 26 * come(time, 26 + index, 3) + 4 * Math.sin(time * 0.7 + index) * come(time, 30, 4);
    const wide = 42 * Math.cos((turn * Math.PI) / 180);
    const deep = 11 * Math.sin((turn * Math.PI) / 180);
    const [x, y] = [22 + index * 40, 26 + 1.6 * Math.sin(time * 0.9 + index)];
    const slant = (dx, dy) => `${at(x + dx * wide)} ${at(y + dy * 46 + (0.5 - dy) * deep * dx)}`;
    const line = (dy, share) => `<path d="M${slant(0.12, dy)}L${slant(share, dy)}" stroke="#fff" stroke-opacity=".75" stroke-width="2.200" stroke-linecap="round"/>`;
    return `${path(`M${at(x + 3)} ${at(y + 50)}h${at(wide - 2)}l${at(4 - deep)} 5h${at(-wide)}z`, "#20304f", ' opacity=".18"')}<defs><linearGradient id="fmCard${index}" x2="1" y2="1"><stop stop-color="${tones[0]}"/><stop offset="1" stop-color="${tones[1]}"/></linearGradient></defs><path d="M${slant(0, 0)}L${slant(1, 0)}L${slant(1, 1)}L${slant(0, 1)}z" fill="url(#fmCard${index})" stroke="#fff" stroke-width="1.200" stroke-linejoin="round"/>${line(0.2, 0.6)}${line(0.36, 0.86)}${line(0.5, 0.74)}`;
  };
  const degrees = Math.round(26 * come(time, 3, 3) * (1 - come(time, 15, 2)) + 26 * come(time, 26, 3));
  return `${sky("fmRoom", "#eaf2fb", "#c9dcf0")}${rect(0, 82, 160, 18, "#b4cbe4")}${[["#5fc6ff", "#2174ea"], ["#ffb88a", "#d62f68"], ["#a4f0c4", "#0f8c94"]].map((tones, index) => card(index, tones)).join("")}${rect(8, 8, 27, 10, "#17202f", 5)}<text x="21.5" y="15.300" fill="#fff" font-size="6.500" font-family="monospace" text-anchor="middle">${degrees}°</text>`;
}

// ---------- A burger that hits everything ----------
const targets = [[96, "#7bb241"], [116, "#e2542b"], [136, "#8a4fb0"]];
const THROW = 9;
function bun(x, y, turn, size = 1) {
  return `<g transform="translate(${at(x)} ${at(y)}) rotate(${at(turn)}) scale(${size})" stroke="#3a1d12" stroke-width=".7">${rect(-7, 2.6, 14, 3.6, "#e39a48", 1.8)}${rect(-7.6, 0.6, 15.2, 2.6, "#6b3418", 1.3)}${path("M-7.8-.6q2 2.600 3.900 0t3.900 0 3.900 0 3.900 0z", "#7ac142")}${path("M-7.200-.8C-7.400-8.400 7.400-8.400 7.200-.8z", "#f0a94f")}${disc(-1.6, -3.4, 1.3, "#fff", ' stroke-width=".4"')}${disc(1.9, -3.4, 1.3, "#fff", ' stroke-width=".4"')}<g stroke="none">${disc(-1.2, -3.3, 0.6, "#24130c")}${disc(2.3, -3.3, 0.6, "#24130c")}</g></g>`;
}
function burgerRun(time) {
  const round = Math.min(targets.length - 1, Math.floor(time / THROW));
  const inside = time - round * THROW;
  const pull = come(inside, 1, 2) * (inside < 3.4 ? 1 : 0);
  const fly = clamp((inside - 3.4) / 1.5, 0, 1);
  const [goal] = targets[round];
  const won = time >= THROW * targets.length;
  const landed = fly >= 1;
  const x = landed && !won ? goal : between(28 - 9 * pull, goal, fly);
  const y = 62 + 5 * pull * (fly ? 0 : 1) + between(0, 14, fly) - 116 * fly * (1 - fly);
  const people = targets.map(([place, color], index) => {
    const hit = index < round || (index === round && landed);
    const gone = index < round || won ? 1 : hit ? clamp((inside - 4.9) / 1.2, 0, 1) : 0;
    const hop = hit ? 0 : 1.5 * Math.abs(Math.sin(time * 2 + index));
    return gone >= 1 ? "" : `<g transform="translate(${at(place + gone * 18)} ${at(76 - hop - 70 * gone * (1 - gone))}) rotate(${at(gone * 260)})" opacity="${at(1 - gone * 0.6)}">${rect(-5, -9, 10, 14, color, 5)}${rect(-3, -14, 1.8, 6, "#4f8a35", 0.9)}${rect(0.4, -13, 1.8, 5, "#4f8a35", 0.9)}${disc(-2, -3, 1.500, "#fff")}${disc(2, -3, 1.500, "#fff")}${disc(-2.4, -3, 0.7, "#24130c")}${disc(1.6, -3, 0.7, "#24130c")}<path d="M-2.500 1q2.500-2 5 0" stroke="#24130c" stroke-width=".9" fill="none"/></g>`;
  });
  const score = (won ? targets.length : round + (landed ? 1 : 0)) * 1200;
  const cheer = won ? `<text x="80" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" stroke="#3a1d12" stroke-width="2.600" paint-order="stroke" font-family="sans-serif">PERFECT!</text>${Array.from({ length: 24 }, (_, index) => rect((index * 37) % 160, ((index * 23 + time * 22 * (1 + (index % 3) * 0.3)) % 118) - 10, 2.4, 4, ["#ffd23f", "#e2542b", "#2174ea", "#7bb241"][index % 4], 0.6, ` transform="rotate(${at(time * 90 + index * 40)} ${(index * 37) % 160} ${at(((index * 23 + time * 22 * (1 + (index % 3) * 0.3)) % 118) - 10)})"`)).join("")}` : "";
  return `${sky("fmNoon", "#6cc4ee", "#c8ecf5")}${disc(134, 18, 8, "#fff2b0")}${[20, 74, 126].map((place, index) => `<g fill="#fff" opacity=".85">${disc(((place + time * (0.8 + index * 0.2)) % 190) - 15, 20 + index * 6, 6, "#fff")}${disc(((place + time * (0.8 + index * 0.2)) % 190) - 8, 18 + index * 6, 8, "#fff")}</g>`).join("")}${hill(74, 10, 27, 12, "#a9d77c")}${rect(0, 80, 160, 20, "#7bb241")}${rect(0, 80, 160, 2.4, "#94c957")}<path d="M22 82 26 60M34 82 30 60" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/><path d="M24 60Q${at(fly ? 28 : 28 - 9 * pull)} ${at(fly ? 62 : 64 + 5 * pull)} 33 60" stroke="#c0392b" stroke-width="2" fill="none"/>${people.join("")}${won ? bun(80, 70 - 6 * Math.abs(Math.sin(time * 4)), 8 * Math.sin(time * 4), 1.6) : bun(x, y, fly * 380, 1)}${rect(6, 6, 34, 10, "#3a1d12", 5, ' opacity=".8"')}<text x="23" y="13.300" text-anchor="middle" font-size="6.500" font-weight="700" fill="#ffd23f" font-family="sans-serif">${score}</text>${cheer}`;
}

// ---------- How the desktop is shown to the team ----------
function demoCut(time) {
  const panes = [[30, 24, 58, 42, "#2174ea", 5], [62, 34, 60, 42, "#d62f68", 9], [44, 18, 74, 52, "#0f8c94", 13]].map(([x, y, wide, high, color, from], index) => {
    const share = come(time, from, 1) * (1 - come(time, 24 + index * 1.2, 1.2));
    if (share <= 0) return "";
    const aside = come(time, 24 + index * 1.2, 1.2);
    const [px, py] = [between(x, 4 + index * 3, aside), between(y, 34 + index * 9, aside)];
    const scale = Math.max(0.01, aside ? 1 - 0.8 * aside : 0.8 + 0.2 * share);
    return `<g transform="translate(${at(px)} ${at(py)}) scale(${at(scale)})" opacity="${at(aside ? 1 - aside * 0.2 : share)}">${rect(1, 2, wide, high, "#0b1426", 3, ' opacity=".25"')}${rect(0, 0, wide, high, "#f6f9fd", 3)}${rect(0, 0, wide, 6, "#e1ecf8", 3)}${disc(4, 3, 1.1, color)}${rect(4, 11, wide * 0.44, 3.2, color, 1.6)}${[18, 23, 28].map((line, row) => rect(4, line, wide * [0.8, 0.7, 0.5][row], 1.8, "#b7c5d8", 0.9)).join("")}${rect(4, 33, 13, 5, color, 2.5)}</g>`;
  });
  const words = [[1, 4.500, "Shorthorn"], [18, 22.500, "Everything within reach"], [29, 36, "Put it aside. Find it again."]].map(([from, to, text]) => {
    const shown = come(time, from, 0.7) * (1 - come(time, to, 0.6));
    return shown > 0 ? `<g opacity="${at(shown)}">${rect(80 - text.length * 2.3 - 5, 75, text.length * 4.6 + 10, 12, "#0b1426", 6, ' opacity=".72"')}<text x="80" y="83.400" text-anchor="middle" fill="#fff" font-size="7" font-weight="600" font-family="sans-serif">${text}</text></g>` : "";
  });
  const pointer = [between(130, 96, come(time, 3, 1.8)) - 60 * come(time, 21, 2), between(96, 44, come(time, 3, 1.8)) + 8 * Math.sin(time * 0.6)];
  return `${sky("fmDesk", "#9fd4f5", "#c9e4fb", "#e6defb")}${path(`M0 ${at(64 + 5 * Math.sin(time * 0.4))}C40 44 70 92 160 ${at(58 + 5 * Math.cos(time * 0.4))}V100H0z`, "#7fc3ee", ' opacity=".5"')}${path(`M0 ${at(80 + 4 * Math.cos(time * 0.5))}C50 62 100 100 160 ${at(76 + 4 * Math.sin(time * 0.5))}V100H0z`, "#a995ea", ' opacity=".45"')}${panes.join("")}${rect(66, 2, 28, 5, "#000", 2.5)}${rect(60, 94, 40, 1.500, "#33415c", 0.7)}${words.join("")}${time < 28 ? path(`M${at(pointer[0])} ${at(pointer[1])}l0 9 2.400-2.200 1.700 3.700 1.500-.7-1.700-3.600h3.200z`, "#fff", ' stroke="#17202f" stroke-width=".7"') : ""}`;
}

// `sound`: the title of a track (tracks.js); `chapters`: [second, name]; `words`: [from, to, what is
// said]; `still`: the moment the thumbnail shows
export const FILMS = {
  "swallows.mp4": { title: "Swallows over the reeds", length: 60, sound: "Skywhale Migration", still: 14, draw: swallows, chapters: [[0, "Dusk"], [24, "Low over the water"], [44, "The last round"]], words: [[2, 7, "They come back at the same hour every evening."], [12, 17, "Six of them this year."], [25, 31, "When the air gets damp, they fly low."], [46, 52, "One more round, and then to sleep."]] },
  "shelf-tilt-test.webm": { title: "Shelf tilt, test 3", length: 40, sound: "Sundial Festival", still: 9, draw: shelfTilt, chapters: [[0, "At rest"], [15, "Facing you"], [26, "With sway"]], words: [[3, 7, "26 degrees, measured from the edge."], [15, 20, "Under the pointer they face you."], [30, 35, "And this is a little sway."]] },
  "burger-perfect-run.mp4": { title: "Three throws, no crumbs", length: 36, sound: "Picnic rag", still: 4.1, draw: burgerRun, chapters: [[0, "Pickle"], [9, "Tomato"], [18, "Eggplant"], [27, "Perfect"]], words: [[1, 3.2, "Pull it back further than you think."], [10, 13, "And again."], [27.500, 33, "Not a single crumb on the lawn!"]] },
  "demo-cut.mp4": { title: "Shorthorn in 38 seconds", length: 38, sound: "Copper Meadow", still: 15.5, draw: demoCut, chapters: [[0, "Hello"], [5, "Windows"], [24, "Shelves"]], words: [[5, 9, "A window comes up where you look."], [13, 17, "They make room for each other."], [24.500, 28.500, "What you do not need rests at the side."]] },
};
export const stillOf = (name) => FILMS[name].draw(FILMS[name].still);
export const chapterAt = (film, time) => film.chapters.findLastIndex(([from]) => from <= time);
export const wordsAt = (film, time) => film.words.find(([from, to]) => time >= from && time < to)?.[2] ?? "";
