// Behind the sign-in and lock screens the wallpaper is alive. One wind blows
// from left to right: it runs along the ribbons, reaches the flower a little
// later, and bends its petals, whose tips follow after their roots. The flower
// floats as one body, tilts a little in depth and catches the light as it
// does. Sky and ribbons, flower and shadow are layers of their own, so nothing
// is dragged along by its neighbour.
//
// `amount` says how far all this goes. At 0 it is the still wallpaper to the
// pixel, so the desktop takes over without a seam.
import { paintWallpaperParts } from "./wallpaper.js";

const STILL_STAGES = ["desktop", "off", "firmware", "boot"];
const WAKE_MS = 4200;
const SETTLE_MS = 1900;
const LOOK_MS = 700;

export const isMoving = (stage) => !STILL_STAGES.includes(stage);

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
// light at 0.59, 0.8 and the pearls where auroraScene in prism-wallpaper.js has them.
const FRAGMENT = `
precision highp float;
uniform sampler2D still;
uniform sampler2D plate;
uniform sampler2D flower;
uniform sampler2D shade;
uniform vec2 size;
uniform vec2 look;
uniform float time;
uniform float amount;
varying vec2 place;

// Never the same twice, and never sudden
float gust(float at) {
  return 0.5 * sin(at * 0.37) + 0.32 * sin(at * 0.61 + 1.3) + 0.18 * sin(at * 1.07 + 4.0);
}

float near(vec2 at, vec2 pearl) {
  return 1.0 - smoothstep(0.05, 0.15, distance(at, pearl));
}

// Where the point of the sky and ribbons that is seen at "at" comes from
vec2 plateFrom(vec2 at, vec2 whole) {
  vec2 middle = whole * 0.5;
  vec2 from = middle + (at - middle) / (1.0 + 0.05 * amount) + amount * 0.005 * look;
  // All of a pearl moves as its middle does, so it stays round.
  vec2 large = whole * vec2(0.83, 0.22);
  vec2 small = whole * vec2(0.28, 0.66);
  float atLarge = near(from, large);
  float atSmall = near(from, small);
  vec2 held = mix(mix(from, large, atLarge), small, atSmall);
  float wind = 0.7 + 0.3 * gust(time - held.x * 1.1);
  float wave = 0.019 * sin(held.x * 1.9 + held.y * 0.8 - time * 0.46)
    + 0.009 * sin(held.x * 3.7 - held.y * 0.6 - time * 0.79 + 1.7)
    + 0.003 * sin(held.x * 7.3 - time * 1.31);
  float pearls = max(atLarge, atSmall);
  // The light on the ground is calmer than what flies above it.
  float ground = smoothstep(0.66, 0.8, held.y / whole.y) * (1.0 - smoothstep(0.25, 0.6, abs(held.x - whole.x * 0.59)));
  from.y += amount * wind * wave * (1.0 - 0.75 * ground) * (1.0 - 0.6 * pearls);
  from += amount * (atLarge * vec2(0.006 * sin(time * 0.31), 0.015 * sin(time * 0.52)) + atSmall * vec2(0.005 * sin(time * 0.37 + 2.0), 0.012 * sin(time * 0.63 + 2.4)));
  return from;
}

// Where the body of the flower is, and how it is turned about its upright axis
vec2 floating() {
  return vec2(0.007 * sin(time * 0.31) + 0.006 * gust(time - 1.0), 0.012 * sin(time * 0.47 + 0.8));
}

float yaw() {
  return 0.17 * sin(time * 0.33) + 0.07 * gust(time);
}

vec2 flowerFrom(vec2 at, vec2 whole) {
  vec2 middle = whole * 0.5;
  vec2 heart = whole * vec2(0.6, 0.51);
  vec2 from = middle + (at - middle) / (1.0 + 0.075 * amount) + amount * (0.014 * look - floating());
  vec2 arm = from - heart;

  // The body: a slow roll, and a tilt in depth with a little perspective
  float roll = amount * (0.045 * gust(time * 0.8 + 2.0) + 0.02 * sin(time * 0.29));
  arm = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * arm;
  vec2 tilt = amount * vec2(yaw(), 0.13 * sin(time * 0.41 + 1.2));
  arm *= (1.0 + 0.5 * dot(arm, sin(tilt))) / cos(tilt);

  // The petals: held at the root, free at the tip, which feels the wind later
  float reach = length(arm);
  float angle = atan(arm.y, arm.x);
  float free = smoothstep(0.07, 0.4, reach);
  float late = time - reach * 2.2;
  arm -= amount * free * free * 0.034 * (0.35 + gust(late * 1.7)) * vec2(0.95, -0.3);
  float sway = amount * free * (0.05 * sin(late * 0.83 + angle * 2.0) + 0.03 * sin(late * 1.37 - angle * 3.0 + 1.0));
  arm = mat2(cos(sway), sin(sway), -sin(sway), cos(sway)) * arm;
  arm *= 1.0 - amount * free * (0.04 * sin(late * 0.55) + 0.022 * sin(late * 0.91 + angle * 3.0));
  return heart + arm;
}

void main() {
  vec2 whole = size / min(size.x, size.y);
  vec2 at = place * whole;
  vec2 heart = whole * vec2(0.6, 0.51);

  vec3 color = texture2D(plate, plateFrom(at, whole) / whole).rgb;
  // Water light under the flower
  vec2 pool = (at - whole * vec2(0.59, 0.81)) / vec2(0.36, 0.09);
  float ripple = 0.5 + 0.5 * sin(at.x * 6.0 - time * 0.6 + 1.2 * sin(at.y * 7.0 + time * 0.35));
  color *= 1.0 + amount * 0.05 * ripple * exp(-dot(pool, pool));

  vec2 from = flowerFrom(at, whole);
  vec4 dim = texture2D(shade, mix(at, from, 0.7) / whole);
  color = color * (1.0 - dim.a) + dim.rgb;

  vec4 glass = texture2D(flower, from / whole);
  // A soft reflection that crosses the petals as the flower turns
  float across = dot(from - heart, vec2(0.86, -0.51)) - yaw() * 1.9;
  glass.rgb += amount * glass.a * 0.2 * exp(-across * across * 70.0) * (glass.rgb + 0.25);
  color = color * (1.0 - glass.a) + glass.rgb;

  gl_FragColor = vec4(mix(texture2D(still, place).rgb, color, smoothstep(0.0, 0.05, amount)), 1.0);
}`;

const LAYERS = ["still", "plate", "flower", "shade"];

function createPainter(canvas) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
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
  const at = Object.fromEntries([...LAYERS, "size", "look", "time", "amount"].map((name) => [name, gl.getUniformLocation(program, name)]));
  LAYERS.forEach((name, unit) => {
    gl.uniform1i(at[name], unit);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]]) {
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${key}`], gl[value]);
    }
  });
  return {
    take(pictures) {
      const { width, height } = pictures.still;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(at.size, width, height);
      LAYERS.forEach((name, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name]);
        pictures[name].close();
      });
    },
    draw(seconds, much, look) {
      gl.uniform1f(at.time, seconds);
      gl.uniform1f(at.amount, much);
      gl.uniform2f(at.look, look.x, look.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

// Returns setStage(stage). The other wallpapers, and a browser without WebGL,
// only drift a little as a whole.
export function installWallpaperMotion(app, { reduced }) {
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
  let change = { from: 0, to: 0, start: 0, duration: 1 };
  let frame = 0;
  let last = 0;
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
  };

  const source = () => app.dataset.wallpaper === "bloom" ? app.style.getPropertyValue("--wallpaper-picture").slice(5, -2) : "";

  const take = async (url) => {
    asked = url;
    try {
      const [still, parts] = await Promise.all([fetch(url).then((answer) => answer.blob()).then(createImageBitmap), paintWallpaperParts(app)]);
      if (asked !== url || !painter) return;
      painter.take({ still, ...parts });
      taken = url;
      amount = 0; // the still picture has been showing until now
      head(change.to, WAKE_MS);
    } catch {
      // The picture was replaced meanwhile; the next frame asks for the new one.
      if (asked === url && url !== source()) asked = "";
    }
  };

  const tick = (now) => {
    frame = 0;
    if (reduced()) head(0, 1);
    amount = reduced() ? 0 : amountAt(change.from, change.to, now - change.start, change.duration);
    const done = amount === 0 && change.to === 0;
    const url = source();
    if (url && painter === undefined && !done) painter = createPainter(canvas);
    if (url && painter && url !== asked && !done) take(url);
    const follow = 1 - Math.exp(-Math.min(100, now - last) / LOOK_MS);
    last = now;
    look.x += (pointer.x - look.x) * follow;
    look.y += (pointer.y - look.y) * follow;
    // Another theme: its still picture shows until its layers are there.
    const drawn = Boolean(url && painter && taken === url);
    if (drawn && !done) painter.draw(now / 1000, amount, look);
    canvas.hidden = !drawn || done;
    const drifts = !done && (app.dataset.wallpaper !== "bloom" || painter === null);
    wallpaper.style.transform = drifts ? `scale(${1 + 0.05 * amount}) translate(${(amount * Math.sin(now / 5200)).toFixed(3)}%, ${(amount * Math.cos(now / 6700)).toFixed(3)}%)` : "";
    if (!done) frame = requestAnimationFrame(tick);
  };

  return (stage) => {
    const to = isMoving(stage) && !reduced() ? 1 : 0;
    if (to !== change.to) head(to, to ? WAKE_MS : SETTLE_MS);
    if (!frame && (to || amount)) frame = requestAnimationFrame(tick);
  };
}
