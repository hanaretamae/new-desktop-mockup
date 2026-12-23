// Aurora: the desktop's sculptural prismatic-glass wallpaper. Geometry and
// depth rendering stay separate from the worker so they are deterministic.

const rounded = (value) => Number(value.toFixed(2));

export function rgb(value) {
  const hex = value.trim().replace("#", "");
  return [0, 2, 4].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255);
}

// Two ribbons cross behind the glass flower without hiding it. Their slight
// overscan keeps the composition continuous at any aspect ratio; two glass
// pearls catch the same upper-left light as the app icons and Shorthorn glass.
export function auroraScene(width, height) {
  const w = rounded(width);
  const h = rounded(height);
  const unit = Math.min(w, h);
  return {
    ribbons: [
      {
        id: "azure",
        path: `M${rounded(-w * 0.12)} ${rounded(h * 0.76)} C${rounded(w * 0.16)} ${rounded(h * 0.64)} ${rounded(w * 0.25)} ${rounded(h * 0.2)} ${rounded(w * 0.52)} ${rounded(h * 0.25)} C${rounded(w * 0.74)} ${rounded(h * 0.29)} ${rounded(w * 0.84)} ${rounded(h * 0.64)} ${rounded(w * 1.12)} ${rounded(h * 0.36)}`,
        width: rounded(unit * 0.135),
        stops: [[0, "bright", 0], [0.16, "bright", 0.55], [0.38, "ice", 0.72], [0.62, "body", 0.62], [0.8, "under", 0.58], [0.94, "blush", 0.42], [1, "blush", 0]],
      },
      {
        id: "prism",
        path: `M${rounded(-w * 0.1)} ${rounded(h * 0.3)} C${rounded(w * 0.18)} ${rounded(h * 0.1)} ${rounded(w * 0.37)} ${rounded(h * 0.16)} ${rounded(w * 0.52)} ${rounded(h * 0.44)} C${rounded(w * 0.69)} ${rounded(h * 0.74)} ${rounded(w * 0.85)} ${rounded(h * 0.66)} ${rounded(w * 1.1)} ${rounded(h * 0.48)}`,
        width: rounded(unit * 0.075),
        stops: [[0, "mint", 0], [0.2, "mint", 0.48], [0.4, "lemon", 0.52], [0.62, "blush", 0.42], [0.82, "under", 0.5], [1, "bright", 0]],
      },
    ],
    pearls: [
      { id: "large", x: rounded(w * 0.83), y: rounded(h * 0.22), radius: rounded(unit * 0.038), colors: ["ice", "bright", "under", "blush"] },
      { id: "small", x: rounded(w * 0.28), y: rounded(h * 0.66), radius: rounded(unit * 0.026), colors: ["ice", "lemon", "mint", "blush"] },
    ],
  };
}

// ---------------------------------------------------------------------------
// A sculptural glass flower: rounded petals around a centre pearl, with real
// mesh depth, transmissions, refraction and thin-film rims.

const TAU = Math.PI * 2;
const mix = (from, to, way) => from + (to - from) * way;
const smooth = (from, to, value) => {
  const way = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return way * way * (3 - 2 * way);
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((part) => part / length);
};
// Each rounded petal is a closed, gently cupped glass shell. Its width closes
// to a tiny rounded tip instead of a sharp point, and the rows bunch at both
// ends so the silhouette stays soft like the squircle icons around it.
function petalPoint(angle, u, v, side) {
  const width = 0.78 * Math.sin(Math.PI * v) ** 0.58 * (0.86 + 0.14 * v) + 0.008;
  const across = u * width;
  const forward = 0.26 + 2.24 * v;
  const twist = 0.055 * Math.sin(Math.PI * v);
  const x = across * Math.cos(twist) - forward * Math.sin(twist);
  const y = across * Math.sin(twist) + forward * Math.cos(twist);
  const cup = 0.16 * Math.sin(Math.PI * v) + 0.12 * (1 - u * u) * Math.sin(Math.PI * v) + 0.07 * v;
  return [
    x * Math.cos(angle) - y * Math.sin(angle),
    x * Math.sin(angle) + y * Math.cos(angle),
    cup + side * 0.042,
  ];
}

function petalVertex(angle, u, v, side, colour) {
  const point = petalPoint(angle, u, v, side);
  const du = petalPoint(angle, u + 0.002, v, side).map((part, axis) => part - point[axis]);
  const dv = petalPoint(angle, u, Math.min(0.998, v + 0.002), side).map((part, axis) => part - point[axis]);
  let normal = unit(cross(du, dv));
  if ((side > 0 && normal[2] < 0) || (side < 0 && normal[2] > 0)) normal = normal.map((part) => -part);
  return [...point, ...normal, colour, v];
}

function addPetal(data, indices, angle, colour, along, across) {
  const surfaces = [];
  for (const side of [1, -1]) {
    const start = data.length / 8;
    for (let row = 0; row <= along; row += 1) {
      const v = 0.5 - 0.5 * Math.cos((row / along) * Math.PI);
      for (let column = 0; column <= across; column += 1) {
        const u = (column / across) * 2 - 1;
        data.push(...petalVertex(angle, u, v, side, colour));
        if (row === along || column === across) continue;
        const a = start + row * (across + 1) + column;
        const b = a + across + 1;
        if (side > 0) indices.push(a, b, a + 1, b, b + 1, a + 1);
        else indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    surfaces.push(start);
  }

  // Build the four boundaries explicitly, sharing positions but not normals.
  const boundaries = [
    Array.from({ length: along + 1 }, (_, row) => row * (across + 1)),
    Array.from({ length: along + 1 }, (_, row) => row * (across + 1) + across),
    Array.from({ length: across + 1 }, (_, column) => column),
    Array.from({ length: across + 1 }, (_, column) => along * (across + 1) + column),
  ];
  for (const boundary of boundaries) {
    for (let index = 0; index < boundary.length - 1; index += 1) {
      const topA = surfaces[0] + boundary[index];
      const topB = surfaces[0] + boundary[index + 1];
      const bottomA = surfaces[1] + boundary[index];
      const bottomB = surfaces[1] + boundary[index + 1];
      const quad = [topA, topB, bottomB, bottomA];
      const points = quad.map((at) => Array.from(data.slice(at * 8, at * 8 + 8)));
      const normal = unit(cross(points[1].map((part, axis) => part - points[0][axis]), points[3].map((part, axis) => part - points[0][axis])));
      const start = data.length / 8;
      for (const point of points) data.push(...point.slice(0, 3), ...normal, point[6], point[7]);
      indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  }
}

function addOrb(data, indices, segments, rings) {
  const start = data.length / 8;
  const radius = 0.58;
  for (let ring = 0; ring <= rings; ring += 1) {
    const phi = (ring / rings) * Math.PI;
    for (let segment = 0; segment < segments; segment += 1) {
      const theta = (segment / segments) * TAU;
      const normal = [Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi)];
      data.push(normal[0] * radius, normal[1] * radius, normal[2] * radius + 0.28, ...normal, 0.08, ring / rings);
      if (ring === rings) continue;
      const next = (segment + 1) % segments;
      const a = start + ring * segments + segment;
      const b = start + (ring + 1) * segments + segment;
      const c = start + (ring + 1) * segments + next;
      const d = start + ring * segments + next;
      indices.push(a, b, d, b, c, d);
    }
  }
}

// Each vertex is [x, y, z, normal x, y, z, colour position, along].
// Six familiar rounded petals and a central pearl, all closed meshes.
export function sculptureMesh(along = 26, across = 18) {
  const data = [];
  const indices = [];
  for (let petal = 0; petal < 6; petal += 1) addPetal(data, indices, (petal / 6) * TAU, (petal + 0.5) / 6, along, across);
  addOrb(data, indices, 48, 24);
  return { data: new Float32Array(data), indices: new Uint32Array(indices) };
}

function turn([x, y, z]) {
  const cz = Math.cos(-0.42);
  const sz = Math.sin(-0.42);
  const cy = Math.cos(0.32);
  const sy = Math.sin(0.32);
  const cx = Math.cos(0.88);
  const sx = Math.sin(0.88);
  const first = [x * cz - y * sz, x * sz + y * cz, z];
  const second = [first[0] * cy + first[2] * sy, first[1], -first[0] * sy + first[2] * cy];
  return [second[0], second[1] * cx - second[2] * sx, second[1] * sx + second[2] * cx];
}

function project(mesh, width, height) {
  const scale = Math.min(width, height) * 0.13;
  const corners = new Float32Array((mesh.data.length / 8) * 8);
  for (let from = 0, to = 0; from < mesh.data.length; from += 8, to += 8) {
    const point = turn(mesh.data.slice(from, from + 3));
    const normal = turn(mesh.data.slice(from + 3, from + 6));
    const far = 1 / (1 - point[2] * 0.045);
    corners.set([
      width * 0.6 + point[0] * far * scale,
      height * 0.51 - point[1] * far * scale,
      point[2],
      ...normal,
      mesh.data[from + 6],
      mesh.data[from + 7],
    ], to);
  }
  return corners;
}

// Keep the nearest and farthest surfaces. Their separation supplies both the
// visible overlap order and an approximation of optical thickness.
function rasterize(corners, indices, width, height) {
  const front = new Int32Array(width * height).fill(-1);
  const back = new Int32Array(width * height).fill(-1);
  const near = new Float32Array(width * height).fill(-Infinity);
  const far = new Float32Array(width * height).fill(Infinity);
  for (let at = 0; at < indices.length; at += 3) {
    const [a, b, c] = [indices[at] * 8, indices[at + 1] * 8, indices[at + 2] * 8];
    const ax = corners[a], ay = corners[a + 1], bx = corners[b], by = corners[b + 1], cx = corners[c], cy = corners[c + 1];
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (!area) continue;
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
    const right = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
    const bottom = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
    for (let y = top; y <= bottom; y += 1) {
      for (let x = left; x <= right; x += 1) {
        const wb = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / area;
        const wc = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / area;
        if (wb < -1e-4 || wc < -1e-4 || wb + wc > 1.0001) continue;
        const z = corners[a + 2] + wb * (corners[b + 2] - corners[a + 2]) + wc * (corners[c + 2] - corners[a + 2]);
        const pixel = y * width + x;
        if (z > near[pixel]) {
          near[pixel] = z;
          front[pixel] = at;
        }
        if (z < far[pixel]) {
          far[pixel] = z;
          back[pixel] = at;
        }
      }
    }
  }
  return { front, back, near, far };
}

const LIGHT = unit([-0.46, 0.66, 0.62]);
const HALF = unit([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);

function surfaceAt(corners, indices, at, x, y) {
  const [ia, ib, ic] = [indices[at], indices[at + 1], indices[at + 2]];
  const a = ia * 8, b = ib * 8, c = ic * 8;
  const ax = corners[a], ay = corners[a + 1];
  const area = (corners[b] - ax) * (corners[c + 1] - ay) - (corners[b + 1] - ay) * (corners[c] - ax);
  const wb = ((x - ax) * (corners[c + 1] - ay) - (y - ay) * (corners[c] - ax)) / area;
  const wc = ((corners[b] - ax) * (y - ay) - (corners[b + 1] - ay) * (x - ax)) / area;
  const wa = 1 - wb - wc;
  let normal = [3, 4, 5].map((offset) => corners[a + offset] * wa + corners[b + offset] * wb + corners[c + offset] * wc);
  normal = unit(normal);
  if (normal[2] < 0) normal = normal.map((part) => -part);
  const along = corners[a + 6] * wa + corners[b + 6] * wb + corners[c + 6] * wc;
  const facing = dot(normal, LIGHT);
  const edge = (1 - Math.min(1, Math.abs(normal[2]))) ** 2.1;
  const reflection = Math.max(0, 2 * facing * normal[2] - LIGHT[2]);
  // Mirror direction for a straight-on view; the rounded upper-left softbox
  // lives where the curved glass turns toward it, just like the app icons.
  const rx = 2 * normal[2] * normal[0];
  const ry = 2 * normal[2] * normal[1];
  const pane = Math.max(0, 1 - ((rx + 0.36) / 0.56) ** 2 - ((ry - 0.44) / 0.58) ** 2);
  const softbox = smooth(0.08, 0.82, pane);
  const glint = Math.max(0, dot(normal, HALF)) ** 52;
  return { normal, along, facing, edge, reflection, softbox, glint };
}

function shade(surface, colors, back, thickness) {
  const { normal, along, facing, edge, reflection, softbox, glint } = surface;
  const pink = Math.max(0, Math.sin(along * TAU - 0.7)) ** 4 * 0.64;
  const mint = Math.max(0, Math.sin(along * TAU + 2.1)) ** 4 * 0.54;
  const lemon = Math.max(0, Math.sin(along * TAU + 4.2)) ** 6 * 0.4;
  const density = smooth(0.12, 1.5, thickness) * 0.16;
  const lit = Math.max(0, facing);
  const out = [0, 0, 0];
  for (let part = 0; part < 3; part += 1) {
    let paint = mix(colors.deep[part], mix(colors.body[part], colors.bright[part], 0.22 + lit * 0.52), 0.86);
    paint = mix(paint, colors.blush[part], pink);
    paint = mix(paint, colors.mint[part], mint);
    paint = mix(paint, colors.lemon[part], lemon);
    if (back) paint = mix(mix(paint, colors.under[part], 0.32), colors.deep[part], 0.16);
    paint = mix(paint, colors.deep[part], density);
    const spectral = part === 0 ? colors.blush[part] : part === 1 ? colors.mint[part] : colors.bright[part];
    paint = mix(paint, spectral, edge * 0.24);
    const film = mix(colors.mint[part], colors.blush[part], 0.5 + 0.5 * Math.sin(along * TAU + normal[0] * 1.7));
    const thinFilm = mix(film, colors.lemon[part], (0.5 + 0.5 * Math.sin(along * TAU * 2 - 1)) * 0.34);
    paint = mix(paint, thinFilm, edge * 0.34);
    const caustic = Math.max(0, -facing) ** 2 * edge * 0.2;
    paint = mix(paint, mix(colors.mint[part], colors.blush[part], 0.5 + 0.5 * Math.sin(along * TAU)), caustic);
    const highlight = Math.min(0.95, edge * 0.68 + reflection ** 4 * 0.16 + softbox * 0.36 + glint * 0.64);
    paint = mix(paint, colors.ice[part], highlight);
    out[part] = paint * 255;
  }
  return out;
}

// Transparent RGBA pictures, one per palette. The alpha and silhouette are
// identical across themes; only the glass tint and lighting change.
export function renderSculpture(width, height, palettes, mesh = sculptureMesh()) {
  const corners = project(mesh, width, height);
  const { front, back, near, far } = rasterize(corners, mesh.indices, width, height);
  const pictures = palettes.map(() => new Uint8ClampedArray(width * height * 4));
  for (let pixel = 0; pixel < front.length; pixel += 1) {
    const frontAt = front[pixel];
    if (frontAt < 0) continue;
    const x = pixel % width;
    const y = (pixel - x) / width;
    const backAt = back[pixel];
    const thickness = Math.max(0, near[pixel] - far[pixel]);
    const frontFace = surfaceAt(corners, mesh.indices, frontAt, x, y);
    const rearFace = backAt >= 0 && backAt !== frontAt ? surfaceAt(corners, mesh.indices, backAt, x, y) : null;
    // Clear centres stay glassy; the silhouette, softbox and depth build up
    // opacity. Geometry decides alpha, so every theme shares one silhouette.
    const alpha = Math.round(Math.min(0.95, 0.62 + frontFace.edge * 0.28 + frontFace.softbox * 0.1 + Math.min(0.2, thickness * 0.15)) * 255);
    palettes.forEach((colors, index) => {
      const paint = shade(frontFace, colors, false, thickness);
      if (rearFace) {
        const through = shade(rearFace, colors, true, thickness);
        for (let part = 0; part < 3; part += 1) paint[part] = mix(paint[part], through[part], 0.28);
      }
      const to = pixel * 4;
      pictures[index][to] = paint[0];
      pictures[index][to + 1] = paint[1];
      pictures[index][to + 2] = paint[2];
      pictures[index][to + 3] = alpha;
    });
  }

  // Sparse sealed microbubbles: small enough to read as material detail, never
  // as noise. Candidates and radii are deterministic and shared by all themes.
  const candidates = [];
  for (let pixel = 0; pixel < front.length; pixel += 487) if (front[pixel] >= 0) candidates.push(pixel);
  const unit = Math.min(width, height);
  const count = Math.min(48, candidates.length);
  for (let index = 0; index < count; index += 1) {
    const pixel = candidates[(index * 37) % candidates.length];
    const cx = pixel % width;
    const cy = (pixel - cx) / width;
    const radius = Math.max(0.65, unit * (0.0012 + (index % 4) * 0.00032));
    for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(height - 1, Math.ceil(cy + radius)); y += 1) {
      for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(width - 1, Math.ceil(cx + radius)); x += 1) {
        const target = y * width + x;
        if (front[target] < 0) continue;
        const distance = Math.hypot(x - cx, y - cy) / radius;
        if (distance > 1) continue;
        const light = (1 - distance) * (0.28 + (index % 3) * 0.07);
        palettes.forEach((colors, paletteIndex) => {
          const to = target * 4;
          for (let part = 0; part < 3; part += 1) pictures[paletteIndex][to + part] = mix(pictures[paletteIndex][to + part], colors.ice[part] * 255, light);
        });
      }
    }
  }
  return pictures;
}
