// The Icon Set Bevel: things from a desk, seen from above at an angle and set dot by dot on a
// grid of 48, as the workstations and home computers of the nineties had them
// (docs/design/bevel/ICONS.md). No gradient, no blur, nothing see-through. icons.js puts a set to use.
import { logoPieces } from "../classic-logo.js";
import { ICONS } from "./aurora.js";

const GRID = 48;
// Each colour in four tones: what faces up, the side in the light, the side in the shade, the line
// around it. "blue1" is the second tone of blue.
const TONES = {
  grey: ["#f0f0f0", "#c6c6c6", "#8a8a8a", "#4a4a4a"],
  dark: ["#8a8a8a", "#5c5c64", "#3a3a42", "#1c1c22"],
  paper: ["#ffffff", "#f2eedf", "#c9c2ac", "#7a7360"],
  blue: ["#a8c8ff", "#4a80dc", "#2a4fa0", "#14285c"],
  teal: ["#8fe0d8", "#2f9a9a", "#176468", "#0a3438"],
  green: ["#a8ec7c", "#3fa84c", "#1f6e34", "#0c3a1c"],
  yellow: ["#fff0a0", "#ffcc33", "#c88a14", "#6e4408"],
  orange: ["#ffc98a", "#f08a2c", "#b0541a", "#5c2608"],
  red: ["#ff9c8c", "#d8382c", "#981c1c", "#4c0a10"],
  purple: ["#cdb8ff", "#8060cc", "#523a94", "#281a50"],
  pink: ["#ffc4e0", "#e070a8", "#a03c74", "#541a3c"],
};
export const DOTS = {
  black: "#000000",
  ivory: "#fff2c4",
  ...Object.fromEntries(Object.entries(TONES).flatMap(([name, tones]) => tones.map((tone, index) => [`${name}${index}`, tone]))),
};
// The one tone that depends on the theme: a shadow is darker than what it falls on (bevel.css).
const SHADE = "grey2 ";
const LINE_OF = { black: "black", ivory: "paper3" };
// The inks of the logo (classic-logo.js) among them
const LOGO_INKS = { disc: "blue1", discDark: "blue2", top: "yellow1", side: "blue3", coat: "red1", coatDark: "red2", ivory: "ivory", ivoryDark: "paper2" };
const lineOf = (color) => LINE_OF[color] ?? `${color.slice(0, -1)}3`;

// Letters of three by five dots, for the endings of file names; a row is three bits
const LETTERS = {
  A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", J: "11152", K: "55655", L: "44447", M: "57755", N: "65555", O: "25552", P: "65644", Q: "25573", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247",
  0: "75557", 1: "26227", 2: "61247", 3: "61216", 4: "55711", 5: "74616", 6: "34757", 7: "71122", 8: "75757", 9: "75716",
};

// Two of them need five dots to be told from H and N.
const WIDE = { M: [17, 27, 21, 17, 17], W: [17, 17, 21, 27, 17] };
const rowsOf = (letter) => WIDE[letter] ?? [...(LETTERS[letter] ?? "")].map(Number);
const broad = (letter) => (WIDE[letter] ? 5 : 3);
const breadth = (text) => [...text].reduce((sum, letter) => sum + broad(letter) + 1, -1);

// A picture that is being set. Every method returns the picture itself.
function dots() {
  const cells = Array.from({ length: GRID }, () => Array(GRID).fill(""));
  const feet = [];
  const put = (x, y, color) => {
    if (cells[y]?.[x] !== undefined) cells[y][x] = color;
  };
  const each = (isIn, color) => {
    for (let row = 0; row < GRID; row += 1) for (let column = 0; column < GRID; column += 1) if (isIn(column + 0.5, row + 0.5)) put(column, row, color);
  };
  const picture = {
    cells,
    put(color, ...places) {
      for (const [x, y] of places) put(x, y, color);
      return picture;
    },
    box(x, y, width, height, color) {
      for (let row = y; row < y + height; row += 1) for (let column = x; column < x + width; column += 1) put(column, row, color);
      return picture;
    },
    line(x, y, toX, toY, color) {
      const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y), 1);
      for (let step = 0; step <= steps; step += 1) put(Math.round(x + ((toX - x) * step) / steps), Math.round(y + ((toY - y) * step) / steps), color);
      return picture;
    },
    disc(x, y, radius, color) {
      each((column, row) => Math.hypot(column - x, row - y) <= radius, color);
      return picture;
    },
    shape(points, color) {
      each((column, row) => {
        let inside = false;
        points.forEach(([x, y], index) => {
          const [otherX, otherY] = points.at(index - 1);
          if (y > row !== otherY > row && column < ((otherX - x) * (row - y)) / (otherY - y) + x) inside = !inside;
        });
        return inside;
      }, color);
      return picture;
    },
    // Each dot of a letter is a square of `size`.
    write(x, y, text, color, size = 1) {
      let left = x;
      for (const letter of text) {
        const most = broad(letter);
        rowsOf(letter).forEach((row, line) => {
          for (let bit = 0; bit < most; bit += 1) if (row & (1 << (most - 1 - bit))) picture.box(left + bit * size, y + line * size, size, size, color);
        });
        left += (most + 1) * size;
      }
      return picture;
    },
    // A line around all that is there: black at the right and below, where the light does
    // not come, and at the left and above the darkest tone of what it goes around
    outline() {
      const around = [];
      cells.forEach((line, y) => line.forEach((cell, x) => {
        if (cell) return;
        const beside = (right, down) => cells[y + down]?.[x + right];
        const lit = beside(1, 0) || beside(0, 1);
        if (beside(-1, 0) || beside(0, -1)) around.push([x, y, "black"]);
        else if (lit) around.push([x, y, lineOf(lit)]);
      }));
      for (const [x, y, color] of around) put(x, y, color);
      return picture;
    },
    // What stands on the floor: the outline of its foot there. The light comes from the left, so
    // the foot is drawn out to the right, further for what is higher.
    foot(points, height) {
      feet.push([points, Math.min(5, 1.5 + height * 0.12)]);
      return picture;
    },
    shadow() {
      const things = cells.map((line) => [...line]);
      for (const [points, reach] of feet) for (let step = 0; step <= reach; step += 0.5) picture.shape(points.map(([x, y]) => [x + step + 1, y + 0.5]), SHADE);
      return picture.back(things);
    },
    // A sheet lies flat: its shadow is its own shape, a little to the right and below.
    drop() {
      const things = cells.map((line) => [...line]);
      things.forEach((line, y) => line.forEach((cell, x) => cell && put(x + 2, y + 1, SHADE)));
      return picture.back(things);
    },
    back(things) {
      things.forEach((line, y) => line.forEach((cell, x) => cell && put(x, y, cell)));
      return picture;
    },
  };
  return picture;
}

// A corner of the room on the picture: x goes down to the right, y down to the left and z up.
// What is painted later lies before what is there. The room is as large as said and is made to
// fit the place on the picture: left, top, width, height.
function room(picture, wide, deep, high, [left, top, width, height] = [1, 1, 41, 45]) {
  const scale = Math.min(width / (wide + deep), height / (high + (wide + deep) / 2));
  const [startX, startY] = [left + (width - (wide + deep) * scale) / 2, top + (height - (high + (wide + deep) / 2) * scale) / 2];
  const at = (x, y, z) => [startX + (x - y + deep) * scale, startY + (high + (x + y) / 2 - z) * scale];
  const [up, front, side] = [
    (z, points, color) => picture.shape(points.map(([x, y]) => at(x, y, z)), color),
    (y, points, color) => picture.shape(points.map(([x, z]) => at(x, y, z)), color),
    (x, points, color) => picture.shape(points.map(([y, z]) => at(x, y, z)), color),
  ];
  const square = (a, b, width, height) => [[a, b], [a + width, b], [a + width, b + height], [a, b + height]];
  const ring = (a, b, radius) => Array.from({ length: 24 }, (_, index) => [a + Math.cos((index * Math.PI) / 12) * radius, b + Math.sin((index * Math.PI) / 12) * radius]);
  const space = {
    at,
    // A block with its foot at x, y, z
    block(x, y, z, width, depth, height, ramp) {
      if (z <= 0) space.foot(x, y, z, width, depth, height);
      up(z + height, square(x, y, width, depth), `${ramp}0`);
      front(y + depth, square(x, z, width, height), `${ramp}1`);
      side(x + width, square(y, z, depth, height), `${ramp}2`);
      return space;
    },
    foot(x, y, z, width, depth, height) {
      picture.foot(square(x, y, width, depth).map(([a, b]) => at(a, b, z)), height * scale);
      return space;
    },
    // Something flat on one of the three faces: "up" at a height, "front" and "side" at a depth
    on(face, where, shape, color) {
      ({ up, front, side })[face](where, shape, color);
      return space;
    },
    square: (face, where, a, b, width, height, color) => space.on(face, where, square(a, b, width, height), color),
    ring: (face, where, a, b, radius, color) => space.on(face, where, ring(a, b, radius), color),
    // A line of dots on the front, from one place to another
    trace(y, places, color, thick = 1) {
      for (let index = 1; index < places.length; index += 1) {
        const [from, to] = [at(places[index - 1][0], y, places[index - 1][1]), at(places[index][0], y, places[index][1])].map((place) => place.map(Math.floor));
        for (let row = 0; row < thick; row += 1) picture.line(from[0], from[1] + row, to[0], to[1] + row, color);
      }
      return space;
    },
  };
  return space;
}

// One path per colour, made of runs of dots
function pathsOf({ cells }) {
  const paths = {};
  cells.forEach((line, y) => {
    for (let x = 0; x < GRID;) {
      const color = line[x];
      let end = x + 1;
      while (end < GRID && line[end] === color) end += 1;
      if (color) (paths[color] ??= []).push(`M${x} ${y}h${end - x}v1h-${end - x}z`);
      x = end;
    }
  });
  return Object.entries(paths).map(([color, runs]) => `<path${color === SHADE ? ' class="dot-shade"' : ""} fill="${DOTS[color.trim()]}" stroke="${DOTS[color.trim()]}" d="${runs.join("")}"/>`).join("");
}

// A hair of a line in its own colour closes the seams between two colours when a picture is
// drawn at a size between two whole ones.
const onGrid = (markup) => `<g transform="scale(.5)" stroke-width=".14" stroke-linejoin="miter">${markup}</g>`;
// Drawn when it is first needed, then kept
function still(draw) {
  let made;
  return () => {
    if (!made) {
      const picture = dots();
      draw(picture);
      made = onGrid(pathsOf(picture.shadow()));
    }
    return made;
  };
}

// ---------- Apps ----------
// A tube screen on its foot, with whatever is on its glass
function tube(p, glass, ramp = "grey") {
  const r = room(p, 27, 16, 29);
  r.block(4, 3, 0, 18, 13, 2, ramp).block(8, 6, 2, 11, 8, 3, "dark").block(3, 0, 6, 20, 8, 20, ramp).block(0, 7, 5, 27, 8, 24, ramp)
    .square("front", 15, 2, 8, 23, 19, `${ramp}2`).square("front", 15, 3, 9, 21, 17, "dark3");
  glass(r);
  r.square("front", 15, 20, 5.8, 3, 1.4, "green1");
  return p.outline();
}
const pencil = (p, x, y, length = 17) => {
  for (let step = 0; step < length; step += 1) p.put("yellow0", [x + step, y - step - 1]).put("yellow1", [x + step + 1, y - step - 1], [x + step + 1, y - step]).put("yellow2", [x + step + 2, y - step], [x + step + 2, y - step + 1]);
  p.shape([[x - 2, y + 4], [x, y - 1], [x + 3, y + 2]], "ivory").put("black", [x - 2, y + 2], [x - 1, y + 2], [x - 2, y + 3]);
  const [a, b] = [x + length, y - length];
  return p.put("grey0", [a, b - 1], [a + 1, b]).put("grey1", [a + 1, b - 1], [a + 2, b], [a + 2, b + 1]).put("pink0", [a + 1, b - 2], [a + 2, b - 2], [a + 2, b - 1]).put("pink1", [a + 3, b - 1], [a + 3, b], [a + 3, b - 2]);
};

const APP_ICON_ART = {
  // A cabinet with a drawer pulled out, and the folders in it
  files: still((p) => {
    const r = room(p, 20, 26, 32);
    r.block(0, 0, 0, 20, 14, 32, "grey").square("front", 14, 2, 2, 16, 13, "grey2").square("front", 14, 3, 3, 15, 12, "grey1").square("front", 14, 7, 9, 6, 3, "yellow1").square("front", 14, 7, 6, 6, 1, "dark2")
      .square("front", 14, 2, 17, 16, 13, "dark3");
    for (const [y, ramp] of [[14, "yellow"], [17, "paper"], [20, "yellow"], [23, "orange"]]) r.block(4, y, 17, 12, 1, 13 - (y === 17 ? 2 : 0), ramp);
    r.block(2, 24, 17, 16, 2, 11, "grey").square("front", 26, 7, 23, 6, 3, "yellow1").square("front", 26, 7, 20, 6, 1, "dark2").on("side", 18, [[14, 17], [24, 17], [24, 26], [14, 26]], "grey2").on("up", 26, [[17, 14], [18, 14], [18, 24], [17, 24]], "grey0");
    return p.outline();
  }),
  // The window of a ship in its wall, the sea behind it, and the pointer
  browser: still((p) => {
    const r = room(p, 32, 6, 33);
    r.block(0, 0, 0, 32, 6, 33, "purple").ring("front", 6, 16, 16.5, 14.5, "purple2").ring("front", 6, 15.4, 17, 13.6, "purple0").ring("front", 6, 16, 16.5, 12.4, "purple2").ring("front", 6, 16, 16.5, 11, "blue0");
    const waves = Array.from({ length: 13 }, (_, index) => [16 + Math.cos(Math.PI + (index * Math.PI) / 12) * 11, 16.5 + Math.sin(Math.PI + (index * Math.PI) / 12) * 11]);
    r.on("front", 6, waves, "teal1").ring("front", 6, 20, 22, 3, "yellow1").square("front", 6, 8, 12, 7, 1.4, "teal0").square("front", 6, 16, 9, 8, 1.4, "teal0");
    for (const [x, z] of [[2, 2], [28, 2], [2, 29], [28, 29]]) r.square("front", 6, x, z, 2, 2, "purple0");
    p.outline();
    p.shape([[27, 23], [43, 38], [36.5, 38.5], [40.5, 45.5], [36.5, 47.5], [32.5, 40.5], [27, 45]], "black");
    return p.shape([[28.4, 26], [40, 37], [34.6, 37.4], [38.6, 44.8], [36.8, 45.8], [32.8, 38.6], [28.4, 42.2]], "paper0");
  }),
  // A sheet of commands on its board, as it stands beside a keyboard
  code: still((p) => {
    const r = room(p, 33, 6, 30);
    r.block(0, 0, 0, 33, 6, 30, "blue").square("front", 6, 2, 2, 29, 22, "paper0").square("front", 6, 2, 25, 22, 3, "blue0").square("front", 6, 26, 25, 4, 3, "red1");
    r.trace(6, [[12, 19], [6, 13], [12, 7]], "red1", 2).trace(6, [[21, 19], [27, 13], [21, 7]], "red1", 2).trace(6, [[18, 20], [14, 6]], "blue2", 2);
    return p.outline();
  }),
  // A pad on the desk and a pencil on it
  notes: still((p) => {
    const r = room(p, 24, 22, 7);
    r.block(0, 0, 0, 24, 22, 2, "grey").block(0, 0, 2, 24, 22, 5, "paper").square("up", 7, 0, 0, 24, 22, "yellow0").square("up", 7, 0, 0, 5, 22, "red1");
    for (const x of [9, 12, 15, 18]) r.square("up", 7, x, 3, 1, 16, "blue1");
    for (const y of [2, 6, 10, 14, 18]) r.square("up", 7, 1.5, y, 2, 2, "grey0");
    p.outline();
    return pencil(p, 23, 25, 16);
  }),
  // A cassette, standing
  music: still((p) => {
    const r = room(p, 36, 6, 24);
    r.block(0, 0, 0, 36, 6, 24, "dark").square("front", 6, 3, 6, 30, 15, "paper0").square("front", 6, 3, 17, 30, 4, "red1").square("front", 6, 3, 14, 30, 1.6, "orange1").square("front", 6, 9, 7, 18, 6, "dark3");
    for (const x of [13, 23]) r.ring("front", 6, x, 10, 3.2, "grey0").ring("front", 6, x, 10, 1.5, "dark3");
    r.on("front", 6, [[8, 0], [10, 5], [26, 5], [28, 0]], "dark2").square("front", 6, 12, 1.6, 2, 2, "grey1").square("front", 6, 22, 1.6, 2, 2, "grey1");
    return p.outline();
  }),
  terminal: still((p) => tube(p, (r) => r.trace(15, [[5, 23], [9, 20], [5, 17]], "green0", 2).square("front", 15, 12, 15, 7, 2, "green0").square("front", 15, 5, 11, 10, 1.4, "green1"))),
  // Letters that have come, in their tray
  mail: still((p) => {
    const r = room(p, 30, 14, 28);
    r.block(0, 0, 0, 30, 14, 3, "grey").block(0, 0, 3, 30, 1, 9, "grey");
    r.block(4, 3, 4, 24, 1, 24, "blue").square("front", 4, 6, 14, 20, 12, "blue0").block(2, 7, 4, 26, 1, 20, "paper");
    r.trace(8, [[2, 23], [15, 13], [28, 23]], "paper3").square("front", 8, 22, 18, 4, 4, "red1").square("front", 8, 5, 8, 8, 1.4, "paper3").square("front", 8, 5, 11, 5, 1.4, "paper3");
    r.block(0, 12, 0, 30, 2, 9, "grey").square("front", 14, 11, 3, 9, 4, "yellow1").on("side", 30, [[0, 0], [14, 0], [14, 9], [9, 6], [0, 12]], "grey2");
    return p.outline();
  }),
  // Two notes that speak, one before the other
  messages: still((p) => {
    const r = room(p, 26, 4, 26, [0, 0, 33, 40]);
    r.foot(3, 0, 0, 12, 4, 8).block(0, 0, 8, 26, 4, 18, "yellow").on("front", 4, [[5, 9], [12, 9], [5, 1]], "yellow1");
    for (const [z, width] of [[21, 19], [17, 15], [13, 18]]) r.square("front", 4, 3, z, width, 1.6, "yellow3");
    p.outline();
    const s = room(p, 24, 10, 21, [13, 14, 30, 33]);
    s.foot(6, 6, -3, 17, 4, 12).block(0, 6, 4, 24, 4, 17, "teal").on("front", 10, [[14, 5], [21, 5], [20, -4]], "teal1");
    for (const x of [5, 11, 17]) s.square("front", 10, x, 11, 3, 3, "paper0");
    return p.outline();
  }),
  // A block of days
  calendar: still((p) => {
    const r = room(p, 31, 12, 33);
    r.block(-1, 0, -2, 32, 12, 3, "dark").block(0, 1, 1, 30, 9, 30, "paper").square("front", 10, 0, 23, 30, 8, "red1").on("side", 30, [[1, 23], [10, 23], [10, 31], [1, 31]], "red2").square("up", 31, 0, 1, 30, 9, "red0");
    for (const y of [3, 5, 7]) r.on("side", 30, [[y, 1], [y + 0.8, 1], [y + 0.8, 23], [y, 23]], "paper3");
    // The number leans with the sheet: its dots are squares on the front.
    ["2", "5"].forEach((letter, index) => [...LETTERS[letter]].forEach((row, line) => {
      for (let bit = 0; bit < 3; bit += 1) if (Number(row) & (4 >> bit)) r.square("front", 10, 4 + index * 12 + bit * 3.2, 17 - line * 3.4, 3.3, 3.5, "dark3");
    }));
    for (const x of [6, 21]) r.block(x, 7, 28, 3, 3, 6, "grey");
    return p.outline();
  }),
  // Two prints with a white edge, one leaning on the other
  photos: still((p) => {
    const r = room(p, 32, 11, 29);
    r.block(6, 0, 4, 26, 2, 26, "paper").square("front", 2, 8, 9, 22, 19, "blue3").square("front", 2, 12, 23, 2, 2, "yellow0").square("front", 2, 20, 25, 2, 2, "paper0").square("front", 2, 26, 21, 2, 2, "yellow0");
    p.outline();
    r.block(-2, 9, 0, 28, 2, 27, "paper").square("front", 11, 0, 6, 24, 19, "blue0").ring("front", 11, 18, 20, 3, "yellow1").on("front", 11, [[0, 6], [0, 11], [7, 18], [17, 6]], "green2").on("front", 11, [[9, 6], [17, 14], [24, 8], [24, 6]], "green1");
    return p.outline();
  }),
  // A desk of slides, as a machine is set with
  settings: still((p) => {
    const r = room(p, 24, 22, 14);
    r.block(0, 0, 0, 24, 22, 7, "grey").square("front", 22, 2, 2, 12, 3, "dark2").square("front", 22, 3, 2.6, 3, 1.8, "green0").square("front", 22, 17, 2, 4, 3, "red1");
    for (const [index, [ramp, x]] of [["red", 4], ["yellow", 13], ["blue", 8]].entries()) {
      const y = 3 + index * 6;
      r.square("up", 7, 2, y + 1, 20, 2, "dark3").block(x, y - 0.5, 7, 5, 4.4, 6, ramp);
    }
    return p.outline();
  }),
  // A thick book
  help: still((p) => {
    const r = room(p, 25, 12, 34);
    r.block(0, 0, 0, 25, 12, 34, "green").on("side", 25, [[2, 1], [10, 1], [10, 33], [2, 33]], "paper1").square("up", 34, 1, 2, 24, 8, "paper0");
    for (const y of [4, 6, 8]) r.on("side", 25, [[y, 1], [y + 0.8, 1], [y + 0.8, 33], [y, 33]], "paper2");
    r.square("front", 12, 0, 0, 4, 34, "green2");
    r.on("front", 12, [[8, 22], [8, 26], [11, 29], [18, 29], [21, 26], [21, 20], [17, 16], [17, 12], [12.5, 12], [12.5, 17.6], [16.6, 21], [16.6, 25], [12.4, 25], [12.4, 22]], "yellow1").square("front", 12, 12.5, 5, 4.5, 4.4, "yellow1");
    return p.outline();
  }),
  // An alarm clock with two bells
  clock: still((p) => {
    const r = room(p, 29, 10, 33);
    r.foot(5, 2, -3, 20, 9, 26);
    for (const x of [3, 22]) r.block(x, 3, -3, 4, 7, 4, "dark");
    r.block(12, 4, 27, 6, 4, 6, "dark");
    for (const depth of [2, 3, 4, 5, 6, 7, 8, 9]) r.ring("front", depth, 15, 14, 14, "red2");
    for (const x of [5, 25]) {
      const [left, top] = r.at(x, 7, 27);
      p.disc(left, top, 5, "yellow2").disc(left - 0.8, top - 0.8, 4, "yellow1").disc(left - 1.6, top - 1.6, 1.8, "yellow0");
    }
    r.ring("front", 10, 15, 14, 14, "red1").ring("front", 10, 14.6, 14.4, 12, "red0").ring("front", 10, 15, 14, 11.2, "paper0");
    for (const [x, z] of [[14, 23], [14, 4], [5, 13], [23, 13]]) r.square("front", 10, x, z, 2, 2, "dark2");
    r.trace(10, [[15, 14], [15, 22]], "black", 1).trace(10, [[16, 14], [16, 22]], "black", 1).trace(10, [[15, 14], [21, 10]], "blue2", 2);
    return p.outline();
  }),
  // A television with its aerial, and the sign that starts the film
  player: still((p) => {
    p.line(26, 12, 14, 1, "dark1").line(27, 12, 15, 1, "dark1").line(28, 12, 40, 2, "dark1").line(29, 12, 41, 2, "dark1");
    const r = room(p, 32, 14, 24);
    r.foot(3, 2, -2, 26, 10, 22);
    r.block(0, 0, 0, 32, 14, 24, "orange").square("front", 14, 2, 3, 21, 18, "orange2").square("front", 14, 3, 4, 19, 16, "dark3").square("front", 14, 4, 5, 17, 14, "blue2");
    r.on("front", 14, [[9, 7], [9, 17], [17, 12]], "paper0");
    r.ring("front", 14, 27.500, 17, 2.4, "dark2").ring("front", 14, 27, 17.500, 1.2, "grey0");
    for (const z of [5, 7.5, 10]) r.square("front", 14, 25, z, 5, 1, "orange2");
    return p.outline();
  }),
  // A crate with a rope around it
  archiver: still((p) => {
    const r = room(p, 28, 18, 20);
    r.block(0, 0, 0, 28, 18, 20, "yellow");
    for (const z of [6.4, 13]) r.square("front", 18, 0, z, 28, 0.9, "yellow2");
    r.square("front", 18, 12, 0, 4, 20, "red1").square("front", 18, 12, 0, 1, 20, "red2").square("up", 20, 12, 0, 4, 18, "red0");
    r.square("front", 18, 9, 9, 10, 6, "paper0").square("front", 18, 10.500, 12.500, 7, 1, "grey2").square("front", 18, 10.500, 10.500, 5, 1, "grey2");
    return p.outline();
  }),
  // It lies on the desk, its keys up.
  calculator: still((p) => {
    const r = room(p, 24, 28, 5);
    r.block(0, 0, 0, 24, 28, 5, "grey").square("up", 5, 2, 2, 20, 7, "dark3").square("up", 5, 3, 3, 18, 5, "green0");
    for (const y of [11, 15, 19, 23]) for (const x of [2, 7, 12, 17]) r.square("up", 5, x + 1, y + 1, 4, 3, "grey3").square("up", 5, x, y, 4, 3, x === 17 ? (y === 23 ? "red1" : "orange1") : "paper0");
    return p.outline();
  }),
  // The computer itself, with a card that says what it is
  sysinfo: still((p) => {
    const r = room(p, 17, 20, 34);
    r.block(0, 0, 0, 17, 20, 34, "grey").square("front", 20, 2, 27, 13, 4, "dark2").square("front", 20, 3, 28, 11, 1, "dark0").square("front", 20, 2, 22, 13, 3, "grey2");
    for (const z of [3, 5.5, 8]) r.square("front", 20, 2, z, 13, 1, "grey2");
    r.square("front", 20, 11.500, 17, 3, 2, "green1");
    p.outline();
    p.disc(35, 34, 11, "blue3").disc(35, 34, 10, "blue1").disc(34.4, 33.4, 9, "blue1").box(33, 27, 4, 4, "paper0").box(32, 33, 5, 2, "paper0").box(33, 33, 4, 8, "paper0").box(31, 40, 8, 2, "paper0");
    return p.outline();
  }),
  // The logo itself
  winver: still((p) => {
    p.foot(Array.from({ length: 20 }, (_, index) => [23 + Math.cos((index * Math.PI) / 10) * 9, 43.6 + Math.sin((index * Math.PI) / 10) * 2.4]), 24);
    for (const [points, ink] of logoPieces()) p.shape(points.map(([x, y]) => [(x - 1.6) * 1.84, (y - 0.8) * 1.86]), LOGO_INKS[ink]);
    return p.outline();
  }),
  // A block, a ball and a pyramid
  gallery: still((p) => {
    p.shape([[27, 1], [27, 24], [15, 18]], "yellow1").shape([[27, 1], [40, 17], [27, 24]], "yellow2").shape([[27, 1], [27, 24], [25, 23]], "yellow0").outline().foot([[27, 24], [40, 17], [30, 12]], 20);
    room(p, 13, 13, 15, [1, 17, 28, 28]).block(0, 0, 0, 13, 13, 15, "blue").trace(13, [[0, 14], [12, 14]], "blue0");
    p.outline();
    p.disc(35, 33, 10.6, "red2").disc(34, 32, 9.4, "red1").disc(31.6, 28.6, 3.8, "red0").disc(31, 28, 1.6, "paper0").foot(Array.from({ length: 20 }, (_, index) => [35 + Math.cos((index * Math.PI) / 10) * 8, 40.6 + Math.sin((index * Math.PI) / 10) * 4.4]), 30);
    return p.outline();
  }),
  // An instrument with a round glass and its knobs
  monitor: still((p) => {
    const r = room(p, 32, 14, 24);
    r.block(0, 0, 0, 32, 14, 24, "grey").square("front", 14, 2, 3, 20, 18, "grey2").square("front", 14, 3, 3, 19, 17, "dark3");
    for (const x of [7.5, 12, 16.5]) r.square("front", 14, x, 3, 0.9, 17, "green2");
    for (const z of [7, 11.5, 16]) r.square("front", 14, 3, z, 19, 0.9, "green2");
    r.trace(14, [[3, 9], [7, 9], [9, 17], [12, 5], [15, 14], [17, 10], [21, 10]], "green0", 2);
    r.ring("front", 14, 27, 17.5, 2.6, "dark2").ring("front", 14, 26.6, 18, 1.4, "grey0").ring("front", 14, 27, 11, 2.6, "dark2").ring("front", 14, 26.6, 11.5, 1.4, "grey0").square("front", 14, 25, 4, 4, 2.4, "red1");
    return p.outline();
  }),
};
// The grid fills the room for a symbol.
const SEATS = Object.fromEntries(Object.keys(APP_ICON_ART).map((name) => [name, [0, 0, 1 / 1.18]]));

// ---------- Files and folders ----------
// A sheet with a corner turned down
const sheet = (p) => p.box(7, 2, 32, 41, "paper0").box(38, 12, 1, 31, "paper2").box(7, 42, 32, 1, "paper2").box(7, 2, 1, 40, "paper0")
  .shape([[29, 1], [40, 1], [40, 12]], "").shape([[29, 2], [29, 12], [39, 12]], "paper2").shape([[30, 5], [30, 11], [36, 11]], "paper1");
const lines = (p, color, widths) => widths.reduce((q, width, index) => q.box(11, 8 + index * 4, width, 1, color), p);

const SIGNS = {
  file: (p) => lines(p, "grey2", [15, 15, 24, 24, 21, 24]),
  note: (p) => lines(p, "blue1", [15, 14, 24, 20, 23, 17]),
  code: (p) => p.line(17, 12, 11, 18, "red1").line(18, 12, 12, 18, "red1").line(11, 18, 17, 24, "red1").line(12, 18, 18, 24, "red1").line(28, 12, 34, 18, "red1").line(29, 12, 35, 18, "red1").line(34, 18, 28, 24, "red1").line(35, 18, 29, 24, "red1").line(25, 10, 21, 26, "blue2").line(26, 10, 22, 26, "blue2"),
  image: (p) => p.box(11, 13, 25, 15, "blue3").box(12, 14, 23, 13, "blue0").disc(29.5, 18.5, 2.6, "yellow1").shape([[12, 27], [12, 22], [17, 16], [26, 27]], "green2").shape([[19, 27], [27, 20], [35, 26], [35, 27]], "green1"),
  music: (p) => p.shape([[17, 9], [31, 6], [31, 11], [17, 14]], "purple1").box(17, 9, 2, 16, "purple1").box(30, 7, 2, 15, "purple1").disc(16, 25, 3.6, "purple2").disc(15.5, 24.5, 2.4, "purple1").disc(29, 22, 3.6, "purple2").disc(28.5, 21.5, 2.4, "purple1"),
  play: (p) => {
    p.box(11, 11, 25, 17, "dark3");
    for (let x = 12; x < 35; x += 4) p.box(x, 12, 2, 2, "paper0").box(x, 25, 2, 2, "paper0");
    return p.box(12, 15, 23, 9, "blue1").shape([[20, 15], [28, 19.5], [20, 24]], "yellow0");
  },
  archive: (p) => {
    for (let index = 0; index < 11; index += 1) p.box(index % 2 ? 23 : 20, 3 + index * 2, 3, 2, "yellow2");
    return p.box(19, 24, 9, 7, "yellow3").box(20, 25, 7, 5, "yellow1").box(20, 25, 7, 1, "yellow0").box(23, 26, 1, 3, "yellow3");
  },
};

const cut = (label = "") => label.slice(0, 4);
function fileArt(name) {
  const kept = new Map();
  return (id, { photo, cover, label } = {}) => {
    if (photo || cover) {
      const frame = pathsOf(dots().box(3, 8, 41, 32, "paper0").box(43, 9, 1, 31, "paper2").box(4, 39, 40, 1, "paper2").box(6, 11, 35, 26, "dark3").outline().drop());
      const inside = photo
        ? `<svg x="6" y="11" width="35" height="26" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice">${photo}</svg>`
        : `<image x="6" y="11" width="35" height="26" preserveAspectRatio="xMidYMid slice" href="${cover}"/>`;
      return onGrid(frame + inside);
    }
    const text = cut(label);
    if (!kept.has(text)) {
      const p = SIGNS[name](sheet(dots())).outline();
      // The ending on a strip of its own, in letters twice as large
      if (text) {
        // Four letters with a wide one among them only fit without the room beside them.
        const wide = Math.min(40, breadth(text) * 2 + 6);
        const left = Math.min(4, 44 - wide);
        p.box(left, 31, wide + 1, 15, "black").box(left, 31, wide, 14, "blue2").box(left, 31, wide, 1, "blue0").write(left + Math.round((wide - breadth(text) * 2) / 2), 33, text, "paper0", 2);
      }
      kept.set(text, onGrid(pathsOf(p.drop())));
    }
    return kept.get(text);
  };
}

// What marks the folders everybody has, on the front of them. x goes to the right on it, z up.
const FOLDER_SIGNS = {
  desktopFolder: (r, y) => r.square("front", y, 10, 7, 14, 10, "blue3").square("front", y, 11, 8, 12, 8, "blue0").square("front", y, 15, 4, 4, 3, "blue3"),
  documentsFolder: (r, y) => r.square("front", y, 11, 3, 12, 15, "yellow3").square("front", y, 12, 4, 10, 13, "paper0").square("front", y, 13.5, 13, 7, 1.2, "grey2").square("front", y, 13.5, 10, 7, 1.2, "grey2").square("front", y, 13.5, 7, 5, 1.2, "grey2"),
  downloadsFolder: (r, y) => r.square("front", y, 15, 9, 4, 8, "blue2").on("front", y, [[11, 10], [23, 10], [17, 3.6]], "blue2"),
  musicFolder: (r, y) => r.square("front", y, 13, 5, 2, 12, "purple2").square("front", y, 21, 6, 2, 11, "purple2").square("front", y, 13, 14, 10, 3.4, "purple2").ring("front", y, 12.4, 5.4, 2.6, "purple2").ring("front", y, 20.4, 6, 2.6, "purple2"),
  picturesFolder: (r, y) => r.square("front", y, 9, 4, 16, 13, "yellow3").square("front", y, 10, 5, 14, 11, "blue0").on("front", y, [[10, 5], [10, 8], [14, 13], [20, 5]], "green1").ring("front", y, 20.6, 12.4, 1.8, "yellow1"),
  projectsFolder: (r, y) => r.trace(y, [[14, 16], [9, 10.5], [14, 5]], "red2", 2).trace(y, [[20, 16], [25, 10.5], [20, 5]], "red2", 2),
  publicFolder: (r, y) => r.ring("front", y, 17, 14.4, 3, "blue2").on("front", y, [[10.6, 3.6], [12.4, 9.6], [21.6, 9.6], [23.4, 3.6]], "blue2"),
  templatesFolder: (r, y) => r.on("front", y, [[10, 4], [10, 18], [25, 4]], "blue2").on("front", y, [[13, 6.6], [13, 11.6], [18.4, 6.6]], "yellow1"),
  videosFolder: (r, y) => r.square("front", y, 9, 4, 16, 13, "dark3").on("front", y, [[14, 7], [14, 14], [21, 10.5]], "paper0"),
};

const PAPERS = { image: "blue", music: "purple", play: "green", code: "paper", note: "paper", archive: "orange", folder: "yellow" };
function folderArt(sign) {
  const kept = new Map();
  return (id, { inside } = {}) => {
    const things = sign ? [] : (inside ?? [{ name: "note" }, { name: "image" }]).slice(0, 3);
    const key = things.map(({ name }) => name).join();
    if (!kept.has(key)) {
      const p = dots();
      const r = room(p, 34, things.length ? 12 : 6, 29);
      // The back with its tab, what is in it, and the front, which is lower
      r.block(20, 0, 22, 12, 2, 5, "yellow").block(0, 0, 0, 34, 2, 24, "yellow").square("front", 2, 0, 0, 34, 24, "yellow2");
      things.forEach(({ name }, index) => {
        const ramp = PAPERS[name] ?? "paper";
        r.block(3 + index * 2, 3 + index * 2, 2, 25, 0.6, 26 - index * 3, ramp).trace(3.6 + index * 2, [[5 + index * 2, 25 - index * 3], [22 + index * 2, 25 - index * 3]], `${ramp}3`);
      });
      const y = things.length ? 12 : 6;
      if (things.length) p.outline();
      r.block(0, y - 2, 0, 34, 2, 20, "yellow");
      if (!things.length) r.square("up", 20, 0, 2, 34, 2, "yellow2");
      sign?.(r, y);
      kept.set(key, onGrid(pathsOf(p.outline().shadow())));
    }
    return kept.get(key);
  };
}

const FILES = {
  folder: folderArt(),
  emptyFolder: folderArt(() => {}),
  ...Object.fromEntries(Object.entries(FOLDER_SIGNS).map(([name, sign]) => [name, folderArt(sign)])),
  ...Object.fromEntries(Object.keys(SIGNS).map((name) => [name, fileArt(name)])),
  drive: still((p) => {
    const r = room(p, 28, 18, 10);
    r.block(0, 0, 0, 28, 18, 10, "grey").square("front", 18, 3, 5, 17, 2.4, "dark3").square("front", 18, 23, 5, 3, 2.4, "green0").square("up", 10, 4, 3, 20, 12, "grey1");
    for (const x of [6, 10, 14, 18, 22]) r.square("up", 10, x, 5, 1, 8, "grey2");
    return p.outline();
  }),
  // What is carried from one machine to another
  externalDrive: still((p) => {
    const r = room(p, 32, 4, 32);
    r.block(0, 0, 0, 32, 4, 32, "blue").square("front", 4, 8, 21, 17, 11, "grey1").square("front", 4, 19, 23, 4, 8, "dark3").square("front", 4, 5, 1, 22, 16, "paper0").square("front", 4, 5, 14, 22, 3, "red1");
    for (const z of [4, 7, 10]) r.square("front", 4, 8, z, 16, 1.2, "grey2");
    return p.outline();
  }),
};

// ---------- Users: a picture that fills its frame, in flat tones that are woven into each other ----------
// One tone above another, with a row of every other dot between them
const bands = (p, tones, from, to) => {
  const high = (to - from) / tones.length;
  tones.forEach((tone, index) => {
    const top = Math.round(from + index * high);
    p.box(0, top, GRID, Math.round(high) + 1, tone);
    for (let row = top; index && row < top + 3; row += 1) for (let x = row === top + 1 ? (row % 2) * 2 : row % 2; x < GRID; x += row === top + 1 ? 4 : 2) p.put(row === top + 1 ? tones[index - 1] : row === top ? tones[index - 1] : tone, [x, row]);
  });
  return p;
};
const portrait = (draw) => {
  let made;
  return () => (made ??= onGrid(pathsOf(draw(dots()))));
};
const USERS = {
  // A kite over a cloud
  sora: portrait((p) => {
    bands(p, ["blue2", "blue1", "blue1", "blue0", "blue0"], 0, 48);
    for (const [tone, off] of [["paper2", 1.5], ["paper0", 0]]) p.disc(11, 38 + off, 7, tone).disc(21, 33 + off, 9, tone).disc(32, 37 + off, 7, tone).box(8, 38 + off, 28, 7, tone);
    p.box(0, 46, 48, 2, "blue0");
    p.shape([[40, 4], [36, 23], [20, 30]], "red2").shape([[40, 4], [20, 30], [16, 16]], "red1").shape([[40, 4], [28, 14], [16, 16]], "orange1").shape([[40, 4], [28, 14], [36, 23]], "red0").line(39, 5, 20, 29, "red3").line(17, 16, 35, 22, "red3");
    p.line(20, 30, 14, 33, "red3").line(14, 33, 13, 38, "red3").line(13, 38, 6, 41, "red3");
    return p.shape([[11, 31], [17, 35], [11, 36], [17, 31]], "yellow1").shape([[8, 37], [13, 42], [7, 43], [12, 37]], "yellow1");
  }),
  // The sun over a calm sea
  nagi: portrait((p) => {
    bands(p, ["purple2", "purple1", "pink1", "orange1", "orange0"], 0, 30);
    p.disc(27, 24, 12, "yellow2").disc(26.6, 23.6, 11, "yellow1").disc(24, 21, 6, "yellow0");
    bands(p, ["blue1", "blue2", "blue2", "blue3"], 28, 48).box(0, 28, 48, 1, "blue0");
    for (const [x, y, wide] of [[17, 30, 20], [21, 33, 14], [16, 36, 18], [22, 39, 11], [18, 42, 14], [24, 45, 7]]) p.box(x, y, wide, 1, "yellow0").box(x + 2, y + 1, wide - 4, 1, "yellow1");
    return [[3, 34, 7], [40, 37, 6], [6, 42, 6], [37, 44, 7]].reduce((q, [x, y, wide]) => q.box(x, y, wide, 1, "blue0"), p);
  }),
  // A flower
  guest: portrait((p) => {
    p.box(0, 0, 48, 48, "green2");
    for (let row = 0; row < 48; row += 1) for (let x = 0; x < 48; x += 1) if ((x + row) % 12 < 6 !== (x - row + 48) % 12 < 6) p.put("green1", [x, row]);
    const petals = (off, tone, size) => Array.from({ length: 8 }, (_, index) => [24 + Math.cos((index * Math.PI) / 4 + 0.39) * 12 + off, 24 + Math.sin((index * Math.PI) / 4 + 0.39) * 12 + off]).forEach(([x, y]) => p.disc(x, y, size, tone));
    petals(1.6, "green3", 6.4);
    petals(0.6, "paper2", 6.2);
    petals(-0.4, "paper0", 5.6);
    for (let index = 0; index < 8; index += 1) p.line(24, 24, Math.round(23.5 + Math.cos((index * Math.PI) / 4) * 13), Math.round(23.5 + Math.sin((index * Math.PI) / 4) * 13), "paper2");
    p.disc(24.6, 24.6, 7.4, "yellow3").disc(24, 24, 6.8, "yellow2").disc(23.4, 23.4, 5.6, "yellow1").disc(21.8, 21.8, 2.4, "yellow0");
    return p.put("yellow2", [22, 26], [25, 22], [26, 26], [24, 28], [27, 24]);
  }),
};

// ---------- Symbols: those of Aurora with square corners, on whole dots ----------
const SYMBOLS = Object.fromEntries(Object.entries(ICONS).map(([name, markup]) => [name, markup.replace(/ rx="[\d.]+"(?! ry)/g, "")]));

// ---------- Signs: what stands on the status bar, small things in colour on a grid of 16 ----------
// "#" is the ink of the bar, so that the line around them can be told from it in both themes.
const SIGN_INKS = { "#": "currentColor", w: DOTS.paper0, g: DOTS.grey1, b: DOTS.blue1, B: DOTS.blue2, n: DOTS.green1, y: DOTS.yellow1, Y: DOTS.yellow2, o: DOTS.orange1, r: DOTS.red1 };
const rows = (count, row) => Array(count).fill(row);
const SIGN_DOTS = {
  columns: [...rows(2, ""), "#######.#######.", ...rows(2, "#bbbbb#.#ggggg#."), "#######.#######.", ...rows(7, "#wwwww#.#wwwww#."), "#######.#######."],
  wifi: ["", "..#..........#..", ".#..#......#..#.", "#..#..####..#..#", ...rows(2, "#.#..#yyyy#..#.#"), "#..#..####..#..#", ".#..#.#bb#.#..#.", "..#...#bb#...#..", ...rows(2, "......#bb#......"), ...rows(2, ".....#bbbb#....."), "...##########...", "...#gggggggg#...", "...##########..."],
  battery: [...rows(4, ""), "##############..", "#wwwwwwwwwwww#..", "#wnnwnnwnnwgg###", ...rows(2, "#wnnwnnwnnwgg#y#"), "#wnnwnnwnnwgg###", "#wwwwwwwwwwww#..", "##############.."],
  volume: ["", ".......##.......", "......#g#....#..", ".....#gg#.....#.", "#####ggg#..#..#.", ...rows(5, "#yyy#ggg#...#..#"), "#####ggg#..#..#.", ".....#gg#.....#.", "......#g#....#..", ".......##......."],
  volumeX: ["", ".......##.......", "......#g#.......", ".....#gg#.......", "#####ggg#.......", "#yyy#ggg#.##..##", "#yyy#ggg#..####.", "#yyy#ggg#...##..", "#yyy#ggg#..####.", "#yyy#ggg#.##..##", "#####ggg#.......", ".....#gg#.......", "......#g#.......", ".......##......."],
  moon: ["", ".....####.......", "...##yy#........", "..#yyy#.........", ...rows(2, ".#yyy#.........."), ...rows(2, "#yyyy#.........."), "#yyyyy#.........", "#yyyyyy##....##.", ".#yyyyyy####y#..", ".#yyyyyyyyyyy#..", "..#yyyyyyyyy#...", "...##yyyyy##....", ".....#####......"],
  sunset: [...rows(2, ""), ".......##.......", "..#....##....#..", "...#........#...", ".....######.....", "....#oooooo#....", "...#oooooooo#...", "##.#oooooooo#.##", "...#oooooooo#...", "################", "bbbbbbbbbbbbbbbb", "################", "..bbbbbbbbbbbb..", "..############.."],
  theme: ["", ".....######.....", "...##BBByyy##...", "..#BBBBByyyyy#..", ...rows(2, ".#BBBBBByyyyyy#."), ...rows(4, "#BBBBBBByyyyyyy#"), ...rows(2, ".#BBBBBByyyyyy#."), "..#BBBBByyyyy#..", "...##BBByyy##...", ".....######....."],
  globe: ["", ".....######.....", "...##bbnnbb##...", "..#bbnnnnbbbb#..", ".#bnnnnnnbbnnb#.", ".#bnnnnnbbbnnb#.", "#bbnnnnbbbnnnnb#", "#bbbnnbbbbnnnnb#", "#bbbbnnbbbbnnnb#", "#bbbbnnnnbbnnbb#", ".#bbbnnnnbbnbb#.", ".#bbbnnnbbbbbb#.", "..#bbnnbbbbbb#..", "...##bnbbbb##...", ".....######....."],
  stack: ["", "....########....", "....#gggggg#....", "..############..", "..#gggggggggg#..", "################", ...rows(2, "#bbbbbbbbbbbbbb#"), "################", ...rows(5, "#wwwwwwwwwwwwww#"), "################"],
  clipboard: ["......####......", "..####gggg####..", "..#oo######oo#..", "..#owwwwwwwwo#..", "..#ow######wo#..", "..#owwwwwwwwo#..", "..#ow######wo#..", "..#owwwwwwwwo#..", "..#ow####wwwo#..", ...rows(3, "..#owwwwwwwwo#.."), "..#oooooooooo#..", "..############.."],
  folder: [...rows(2, ""), ".#####..........", "#yyyyy#.........", "#yyyyyy########.", ...rows(7, "#yyyyyyyyyyyyy#."), "#YYYYYYYYYYYYY#.", "###############."],
  bell: ["", ".......##.......", "......#yy#......", ".....#yyyy#.....", ...rows(5, "....#yyyyyy#...."), "...#yyyyyyyy#...", "..#yyyyyyyyyy#..", "..#YYYYYYYYYY#..", "..############..", "......#rr#......", ".......##......."],
  slidersVertical: ["", ...rows(2, "..##...##...##.."), ".####..##...##..", ".#bb#..##...##..", ".#bb#..##..####.", ".####..##..#nn#.", "..##...##..#nn#.", "..##..####.####.", ...rows(2, "..##..#rr#..##.."), "..##..####..##..", ...rows(3, "..##...##...##..")],
  desktop: ["", ".##############.", ".#gggggggggggg#.", ".#g##########g#.", ...rows(5, ".#g#bbbbbbbb#g#."), ".#g##########g#.", ".#gggggggggrgg#.", ".##############.", ".....#gggg#.....", "...##########..."],
};
const sign = (lines) => {
  const runs = {};
  lines.forEach((line, y) => {
    for (const { 0: { length }, 1: dot, index } of line.matchAll(/([^.])\1*/g)) runs[dot] = `${runs[dot] ?? ""}M${index} ${y}h${length}v1h-${length}z`;
  });
  return Object.entries(runs).map(([dot, d]) => `<path d="${d}" fill="${SIGN_INKS[dot]}"/>`).join("");
};
const BAR_SIGNS = Object.fromEntries(Object.entries(SIGN_DOTS).map(([name, lines]) => [name, sign(lines)]));

const TILE = {
  round: "0px",
  light: { bg: "#c6c6c6", edge: "#000000", ink: "#000000" },
  dark: { bg: "#4a4c54", edge: "#000000", ink: "#ffffff" },
};

export const BEVEL_ICONS = { symbols: SYMBOLS, signs: BAR_SIGNS, line: { width: 2, cap: "butt", join: "miter", rendering: "crispEdges" }, apps: APP_ICON_ART, seats: SEATS, files: FILES, users: USERS, tile: TILE };
