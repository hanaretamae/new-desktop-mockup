// Behind the sign-in and lock screens, and on the desktop if the user wants, the
// wallpaper is alive, each thing in the
// way of what it is made of. The flower flies on the spot: its petals beat like
// slow wings, the tips after the roots, and each beat lifts it a little. The balls
// are stiff glass and bob on their own without changing shape. The sheets of light
// billow like northern lights: long waves run along their hems, shorter ones ride
// on them, and bright folds wander, flare up and fade. Everything has a layer of
// its own.
//
// `amount` says how far all this goes. At 0 it is the still wallpaper to the
// pixel, so a still desktop takes over without a seam.
// The other drawn wallpapers have their own movement (drawn-wallpaper.js).
import { DRAWN_MOTIONS, wallpaperAddress } from "./drawn-wallpaper.js";
import { areaOf } from "../session/screen-sets.js";
import { paintWallpaperParts } from "./wallpaper.js";

const STILL_STAGES = ["desktop", "off", "firmware", "setup", "menu", "boot"];
const WAKE_MS = 4200;
const SETTLE_MS = 1900;
const LOOK_MS = 700;
const CHANGE_MS = 1100;
const UNCOVER_MS = 900;
const FILM_SCALE = 0.5; // the largest of the blurred pictures has half the size
// On the desktop there is work to do beside it: half the frames are enough.
const DESKTOP_FRAME_MS = 1000 / 30 - 4;

export const isMoving = (stage, onDesktop = false, onScreen = true) => (stage === "desktop" ? onDesktop : onScreen && !STILL_STAGES.includes(stage));

// From one amount to another, with a soft start and a soft end
export function amountAt(from, to, elapsed, duration) {
  const way = Math.max(0, Math.min(1, elapsed / duration));
  return from + (to - from) * way * way * way * (way * (way * 6 - 15) + 10);
}

const VERTEX = `
attribute vec2 corner;
varying vec2 place;
void main() {
  place = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

// Lengths are in parts of the shorter side. The flower stands at 0.6, 0.51, its
// light at 0.59, 0.8 and the balls where auroraScene in prism-wallpaper.js has them.
const BLOOM_FRAGMENT = `
precision highp float;
uniform sampler2D still;
uniform sampler2D sky;
uniform sampler2D plate;
uniform sampler2D flower;
uniform sampler2D shade;
uniform sampler2D balls;
uniform vec2 size;
uniform vec2 look;
uniform float time;
uniform float amount;
varying vec2 place;

// What is nearer grows a little more and follows the pointer more.
vec2 nearer(vec2 at, vec2 whole, float depth) {
  vec2 middle = whole * 0.5;
  return middle + (at - middle) / (1.0 + depth * amount) + amount * 0.19 * depth * look;
}

// Where the point of the sheets of light that is seen at "at" comes from. The far
// one, which hangs higher, is behind the near one in time.
vec2 sheetFrom(vec2 at) {
  float late = time - at.y * 5.0;
  // Now stronger, now weaker, and never everywhere at once
  float strength = 0.75 + 0.35 * sin(at.x * 0.9 - late * 0.23 + 0.8);
  float hem = 0.034 * sin(at.x * 2.1 - late * 0.44) + 0.014 * sin(at.x * 4.3 - late * 0.71 + 1.7) + 0.004 * sin(at.x * 9.1 - late * 1.2);
  float drift = 0.036 * sin(at.x * 2.7 - late * 0.36 + 0.6) + 0.01 * sin(at.x * 6.1 - late * 0.63);
  return at + amount * strength * vec2(drift, hem);
}

// Brighter folds wander along the sheets.
float foldLight(vec2 at) {
  float late = time - at.y * 3.0;
  float slow = sin(at.x * 3.0 - late * 0.5 + 1.5 * sin(at.x * 1.3 + late * 0.19));
  float fine = sin(at.x * 10.0 - late * 0.9 + 1.4 * sin(at.x * 2.7 - late * 0.37));
  float flare = max(0.0, sin(at.x * 1.6 - late * 0.31 + 2.0));
  return 1.0 + amount * (0.42 * slow + 0.2 * fine * (0.5 + 0.5 * slow) + 0.35 * flare * flare * flare);
}

// A beat of the petals, from -1 to 1: down with a push, up at leisure. It is
// stronger and weaker by turns.
float beat(float at) {
  float turn = at * 1.25 + 0.5 * sin(at * 0.23);
  return sin(turn + 0.45 * sin(turn)) * (0.78 + 0.22 * sin(at * 0.31 + 1.1));
}

float yaw() {
  return 0.13 * sin(time * 0.23);
}

vec2 flowerFrom(vec2 at, vec2 whole) {
  vec2 heart = whole * vec2(0.6, 0.51);
  vec2 from = nearer(at, whole, 0.075) - amount * vec2(0.005 * sin(time * 0.27), 0.012 * sin(time * 0.31) + 0.009 * beat(time - 1.1));
  vec2 arm = from - heart;

  // It leans into its way, with a little perspective.
  float roll = amount * 0.022 * sin(time * 0.27 - 1.2);
  arm = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * arm;
  vec2 tilt = amount * vec2(yaw(), 0.07 * sin(time * 0.41 + 1.2));
  arm *= (1.0 + 0.5 * dot(arm, sin(tilt))) / cos(tilt);

  // The petals are wings: held at the root, and the tip follows the beat. Seen a
  // little from the side, a raised petal is shorter and stands higher.
  float reach = length(arm);
  float free = smoothstep(0.1, 0.44, reach);
  float side = arm.x / max(reach, 0.001);
  float lift = beat(time - reach * 1.7 - 0.25 * side) * free;
  arm *= 1.0 + amount * (0.11 * lift + 0.07 * lift * lift);
  arm += amount * free * lift * vec2(0.02 * side, 0.066);
  return heart + arm;
}

// The balls are lighter and bob on their own; they only move, so they stay round.
vec4 ballsAt(vec2 at, vec2 whole) {
  vec2 from = nearer(at, whole, 0.06);
  bool large = from.x > whole.x * 0.55;
  vec2 way = large ? vec2(0.004 * sin(time * 0.33), 0.011 * sin(time * 0.61)) : vec2(0.003 * sin(time * 0.39 + 2.0), 0.008 * sin(time * 0.74 + 2.4));
  return texture2D(balls, (from - amount * way) / whole);
}

void main() {
  vec2 whole = size / min(size.x, size.y);
  vec2 at = place * whole;
  vec2 heart = whole * vec2(0.6, 0.51);

  vec2 back = nearer(at, whole, 0.03);
  vec2 hung = sheetFrom(nearer(at, whole, 0.045));
  vec3 light = texture2D(plate, hung / whole).rgb - texture2D(sky, hung / whole).rgb;
  vec3 color = clamp(texture2D(sky, back / whole).rgb + light * foldLight(hung), 0.0, 1.0);
  // Water light under the flower
  vec2 pool = (at - whole * vec2(0.59, 0.81)) / vec2(0.36, 0.09);
  float ripple = 0.5 + 0.5 * sin(at.x * 6.0 - time * 0.4 + 1.2 * sin(at.y * 7.0 + time * 0.35));
  color *= 1.0 + amount * 0.05 * ripple * exp(-dot(pool, pool));

  vec2 from = flowerFrom(at, whole);
  vec4 dim = texture2D(shade, mix(at, from, 0.7) / whole);
  color = color * (1.0 - dim.a) + dim.rgb;

  vec4 glass = texture2D(flower, from / whole);
  // A soft reflection that crosses the petals as the flower turns
  float across = dot(from - heart, vec2(0.86, -0.51)) - yaw() * 1.9;
  glass.rgb += amount * glass.a * 0.2 * exp(-across * across * 70.0) * (glass.rgb + 0.25);
  // A raised petal catches more light.
  float outer = smoothstep(0.1, 0.44, distance(from, heart));
  glass.rgb *= 1.0 + amount * 0.14 * outer * beat(time - distance(from, heart) * 1.7);
  color = color * (1.0 - glass.a) + min(glass.rgb, vec3(glass.a));
  vec4 ball = ballsAt(at, whole);
  color = color * (1.0 - ball.a) + ball.rgb;

  gl_FragColor = vec4(mix(texture2D(still, place).rgb, color, smoothstep(0.0, 0.05, amount)), 1.0);
}`;

// What a wallpaper needs to move: the names of its layers, which `paint` makes,
// and the shader that puts them together.
const MOTIONS = {
  bloom: { layers: ["sky", "plate", "flower", "shade", "balls"], fragment: BLOOM_FRAGMENT, paint: paintWallpaperParts },
  ...DRAWN_MOTIONS,
};
export const movingWallpapers = Object.keys(MOTIONS);

// While the system starts and ends the wallpaper stays as it is at that moment, wherever it was.
export const isFrozen = (stage) => areaOf(stage) === "boot";

// How far a wallpaper goes on a stage: not at all if it has no movement of its own, or if the screen has a
// ground of its own and hides it (`covered`).
export const motionOn = (stage, wallpaper, { onDesktop = false, onScreen = true, covered = false } = {}) => (isMoving(stage, onDesktop, onScreen) && !covered && movingWallpapers.includes(wallpaper) ? 1 : 0);

// Covers a picture's worth of `size`, as the stylesheet does with the still one
async function covering(blob, { width, height }) {
  const picture = await createImageBitmap(blob);
  if (picture.width === width && picture.height === height) return picture;
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width, height });
  const scale = Math.max(width / picture.width, height / picture.height);
  const [across, down] = [picture.width * scale, picture.height * scale];
  canvas.getContext("2d").drawImage(picture, (width - across) / 2, (height - down) / 2, across, down);
  picture.close();
  return createImageBitmap(canvas);
}

// One canvas has one context; each wallpaper has a program and textures in it.
function createPainter(canvas, motion) {
  const names = ["still", ...motion.layers];
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, motion.fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries([...names, "size", "look", "time", "amount", "dark"].map((name) => [name, gl.getUniformLocation(program, name)]));
  const textures = names.map((name, unit) => {
    const texture = gl.createTexture();
    gl.uniform1i(at[name], unit);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [key, value] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) {
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${key}`], gl[value]);
    }
    return texture;
  });
  return {
    motion,
    free() {
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
    take(pictures, dark) {
      const { width, height } = pictures.still;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(at.size, width, height);
      gl.uniform1f(at.dark, dark ? 1 : 0);
      names.forEach((name, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name]);
        pictures[name].close();
      });
    },
    // Smaller by `scale` it is in the lower left corner. Returns the part of the
    // canvas it is in.
    draw(seconds, much, look, scale = 1) {
      const width = Math.round(canvas.width * scale);
      const height = Math.round(canvas.height * scale);
      gl.viewport(0, 0, width, height);
      gl.uniform1f(at.time, seconds);
      gl.uniform1f(at.amount, much);
      gl.uniform2f(at.look, look.x, look.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return [0, canvas.height - height, width, height];
    },
  };
}

// Returns { setStage(stage), refresh(), change(apply), uncover(), picture(), follow(copy), lookAgain() }. Wallpapers
// without a movement stay still; in a browser without WebGL those that have one only drift
// a little as a whole. `onDesktop()` tells whether the desktop moves, `onScreen()` whether the sign-in or lock screen shown does, `covered()` whether the
// screen hides the wallpaper behind a ground of its own, `cuts()` whether one
// picture takes the place of another at once. `change` lets another wallpaper fade in; `picture` is
// what is to be seen of the moving one now, and `follow` lets a copy of the wallpaper element go on moving with it,
// as in the overview; `lookAgain` is for when windows have come or gone. `film` (scenery.js) gets the wallpaper
// ahead of time, for windows of Scenery Glass.
export function installWallpaperMotion(app, { reduced, cuts = reduced, onDesktop = () => false, onScreen = () => true, covered = () => false, film = null }) {
  const wallpaper = app.querySelector(".wallpaper");
  const canvas = document.createElement("canvas");
  canvas.className = "wallpaper-motion";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  wallpaper.after(canvas);

  let painter; // made when first needed; null if there is none
  let taken = ""; // the picture whose layers the painter has
  let asked = "";
  let amount = 0;
  let moved = ""; // the wallpaper that `amount` is about
  let frozen = false;
  let change = { from: 0, to: 0, start: 0, duration: 1 };
  let frame = 0;
  let last = 0;
  let time = 0; // of the animation, in seconds
  let stage = "off";
  const followers = new Map(); // copies of the wallpaper elsewhere that move with it, and the canvas in each
  let cover = null; // { sheet, moving, url, wallpaper } over the desktop while that comes up
  // The layers shift a little with the pointer, the near ones more.
  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };

  canvas.addEventListener("webglcontextlost", () => {
    painter = null;
  });
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  const head = (to, duration) => {
    change = { from: amount, to, start: performance.now(), duration };
    film?.forget(time);
  };

  const source = () => (MOTIONS[app.dataset.wallpaper] ? wallpaperAddress(app) : "");

  const take = async (url) => {
    asked = url;
    const { motion } = painter;
    try {
      const dark = Boolean(motion.isDark?.(app));
      const [blob, parts] = await Promise.all([fetch(url).then((answer) => answer.blob()), motion.paint(app)]);
      const still = await covering(blob, parts[motion.layers[0]]);
      if (asked !== url || painter?.motion !== motion) return;
      painter.take({ still, ...parts }, dark);
      taken = url;
      film?.clear();
      amount = 0; // the still picture has been showing until now
      head(change.to, WAKE_MS);
    } catch {
      // The picture was replaced meanwhile; the next frame asks for the new one.
      if (asked === url && url !== source()) asked = "";
    }
  };

  const tick = (now) => {
    frame = 0;
    const calm = stage === "desktop" && amount === 1 && change.to === 1;
    if (!reduced() && calm && now - last < DESKTOP_FRAME_MS) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (reduced()) head(0, 1);
    amount = reduced() ? 0 : amountAt(change.from, change.to, now - change.start, change.duration);
    const done = amount === 0 && change.to === 0;
    const url = source();
    const motion = MOTIONS[app.dataset.wallpaper];
    if (url && painter && painter.motion !== motion) {
      painter.free();
      painter = undefined;
      asked = "";
      taken = "";
    }
    if (url && painter === undefined && !done) painter = createPainter(canvas, motion);
    if (url && painter && url !== asked && !done) take(url);
    const follow = 1 - Math.exp(-Math.min(100, now - last) / LOOK_MS);
    time += Math.min(100, now - last) / 1000;
    last = now;
    // The pointer has other things to do on the desktop.
    const to = stage === "desktop" ? { x: 0, y: 0 } : pointer;
    look.x += (to.x - look.x) * follow;
    look.y += (to.y - look.y) * follow;
    // Another theme: its still picture shows until its layers are there.
    const drawn = Boolean(url && painter && taken === url);
    const filmed = Boolean(film) && !done && stage === "desktop" && film.wanted(now);
    if (drawn && filmed) {
      const next = film.due(time);
      if (next !== null) {
        const then = amountAt(change.from, change.to, now - change.start + (next - time) * 1000, change.duration);
        film.take(next, canvas, painter.draw(next, then, look, FILM_SCALE));
      }
      film.show(time);
    }
    if (drawn && !done) painter.draw(time, amount, look);
    canvas.hidden = !drawn || done;
    const drifts = !done && Boolean(motion) && painter === null;
    wallpaper.style.transform = drifts ? `scale(${1 + 0.05 * amount}) translate(${(amount * Math.sin(now / 5200)).toFixed(3)}%, ${(amount * Math.cos(now / 6700)).toFixed(3)}%)` : "";
    followCover(drawn && !done);
    leadCopies();
    if (filmed && !drawn) film.drift(wallpaper.style.transform || "none");
    else if (!filmed) film?.clear();
    if (!done) frame = requestAnimationFrame(tick);
  };

  const refresh = () => {
    const { wallpaper: id } = app.dataset;
    if (isFrozen(stage)) {
      cancelAnimationFrame(frame);
      frame = 0;
      frozen = true;
      if (id !== moved) canvas.hidden = true;
      return;
    }
    const to = reduced() ? 0 : motionOn(stage, id, { onDesktop: onDesktop(), onScreen: onScreen(), covered: covered() });
    // Another one takes its place at rest: it has not moved yet, so it has nothing to come back from.
    const fresh = id !== moved && amount > 0;
    if (id !== moved) {
      moved = id;
      amount = 0;
      head(to, to ? WAKE_MS : 1);
    } else if (to !== change.to || frozen) head(to, to ? WAKE_MS : SETTLE_MS);
    frozen = false;
    if (frame || !(to || amount || fresh)) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const picture = () => {
    if (canvas.hidden || !painter) return null;
    painter.draw(time, amount, look); // what was drawn before is gone by now
    const copy = document.createElement("canvas");
    Object.assign(copy, { width: canvas.width, height: canvas.height, className: "wallpaper-motion" });
    copy.setAttribute("aria-hidden", "true");
    copy.getContext("2d").drawImage(canvas, 0, 0);
    return copy;
  };

  // In the frame in which the wallpaper itself was drawn, so that none is behind another
  const leadCopies = () => {
    for (const [copy, sheet] of followers) {
      if (!copy.isConnected) followers.delete(copy);
      copy.style.transform = wallpaper.style.transform;
      if (canvas.hidden) sheet?.remove();
      else if (sheet?.isConnected) sheet.getContext("2d").drawImage(canvas, 0, 0, sheet.width, sheet.height);
      else if (copy.isConnected) follow(copy);
    }
  };

  // It has to be on the page by the next frame. Windows that come with it are looked up then too.
  const follow = (copy) => {
    const sheet = picture();
    if (sheet) copy.append(sheet);
    followers.set(copy, sheet);
    film?.lookAgain();
  };

  // The wallpaper as it is without the canvas, as an element of its own
  const still = () => {
    const old = document.createElement("i");
    old.className = "wallpaper-before";
    const { backgroundImage, backgroundColor, backgroundSize, backgroundPosition, backgroundRepeat } = getComputedStyle(wallpaper);
    const drawn = app.dataset.wallpaper === "bloom" && app.classList.contains("has-wallpaper-picture");
    old.style.background = drawn ? `${app.style.getPropertyValue("--wallpaper-picture")} center / cover no-repeat` : "";
    if (!drawn) Object.assign(old.style, { backgroundImage, backgroundColor, backgroundSize, backgroundPosition, backgroundRepeat });
    old.style.transform = wallpaper.style.transform;
    return old;
  };

  // What lies on the cover goes on moving like the wallpaper below it, unless that is another one by now.
  const followCover = (drawn) => {
    if (!cover || cover.wallpaper !== app.dataset.wallpaper) return;
    if (!cover.moving) cover.sheet.style.transform = wallpaper.style.transform;
    else if (drawn && cover.url === taken) cover.sheet.getContext("2d").drawImage(canvas, 0, 0, cover.sheet.width, cover.sheet.height);
  };

  return {
    // The desktop comes up from under the wallpaper, which goes from above it. If the desktop faded in
    // itself, its glass would have nothing behind it until the last moment and then flash.
    uncover() {
      if (cuts()) return;
      const element = document.createElement("div");
      element.className = "wallpaper-cover";
      element.setAttribute("aria-hidden", "true");
      const copy = picture();
      const sheet = copy ?? still();
      const mark = app.querySelector(":scope > .watermark");
      element.append(sheet, ...(mark ? [mark.cloneNode(true)] : []));
      app.append(element);
      app.classList.add("is-uncovering");
      const own = { sheet, moving: Boolean(copy), url: taken, wallpaper: app.dataset.wallpaper };
      cover = own;
      const gone = () => {
        element.remove();
        if (cover !== own) return;
        cover = null;
        app.classList.remove("is-uncovering");
      };
      element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: UNCOVER_MS, delay: 120, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "both" }).finished.then(gone, gone);
    },
    setStage(next) {
      stage = next;
      refresh();
    },
    refresh,
    picture,
    follow,
    lookAgain: () => film?.lookAgain(),
    change(apply) {
      let old = null;
      if (!cuts() && stage !== "off") {
        old = picture();
        old ||= still();
      }
      apply();
      if (!old) return;
      canvas.after(old);
      const gone = () => old.remove();
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CHANGE_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }).finished.then(gone, gone);
    },
  };
}
