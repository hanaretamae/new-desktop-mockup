// The aurora of the design Enamel behind signing in and locking: folds of light like silk in a slow wind. Each fold
// is lit along one sharp edge and runs out into the dark on its lower side; they rise from the lower left, cross and
// part, and fine threads run beside some of them. Drawn by a shader in the colours of the accent; without WebGL the
// still beams of paper-screens.js show.

// From the dark at the top to the light at the lower right: what is made of the accent
export const SILK_COLORS = {
  deep: "oklch(from var(--system-accent) 0.27 min(c, 0.16) calc(h + 12))",
  body: "oklch(from var(--system-accent) 0.41 min(c, 0.19) calc(h + 8))",
  azure: "oklch(from var(--system-accent) 0.58 min(c, 0.17) calc(h - 3))",
  edge: "oklch(from var(--system-accent) 0.54 min(c, 0.25) calc(h + 8))",
  pale: "oklch(from var(--system-accent) 0.72 min(c, 0.13) calc(h + 14))",
  cyan: "oklch(from var(--system-accent) 0.86 min(c, 0.11) calc(h - 32))",
};
const NAMES = Object.keys(SILK_COLORS);
const STILL_AT = 40; // the moment that shows while it rests, in seconds
const SCALE = 0.7; // of the screen: there is nothing sharper than a soft line in it
const MOST = 460000; // pixels, so that a large screen costs no more than a small one
const PACE = 1000 / 31; // as slow as it moves, thirty pictures a second are enough

const VERTEX = "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }";
export const SILK_FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
${NAMES.map((name) => `uniform vec3 ${name};`).join("\n")}

float any(float seed) { return fract(sin(seed * 127.1) * 43758.5453); }

// Bright at the edge, at once dark above it, and running out below
float fold(float below, float sharp, float wide) {
  return below < 0.0 ? exp(below / sharp) : exp(-below / wide);
}

vec3 lit(vec3 ground, vec3 light, float much) {
  return 1.0 - (1.0 - ground) * (1.0 - light * clamp(much, 0.0, 1.0));
}

void main() {
  // One is the height of the screen; the wider it is, the more there is to see at the sides.
  vec2 at = vec2(gl_FragCoord.x - size.x * 0.5, size.y * 0.5 - gl_FragCoord.y) / size.y;
  float along = at.x * 0.95 - at.y * 0.32;
  // How far below the middle line, which rises to the right and is bent
  float down = at.y + at.x * 0.37 + 0.055 * sin(along * 1.9 + 0.5 + time * 0.045) - 0.03 * sin(along * 3.7 - time * 0.06);

  vec3 color = mix(deep, body, smoothstep(-0.5, 0.2, down + 0.12 * sin(along * 1.4 + time * 0.03)));
  color = mix(color, azure, 0.95 * smoothstep(0.02, 0.62, down + 0.05 * sin(along * 2.3 - time * 0.05)));
  color = mix(color, azure, 0.75 * smoothstep(0.62, 1.15, -at.x * 0.55 - at.y * 1.0 + 0.1 * sin(time * 0.04)));
  color = lit(color, pale, 0.42 * smoothstep(0.45, 1.25, at.x * 0.7 + at.y));

  for (int index = 0; index < 9; index++) {
    float own = float(index);
    float a = any(own + 1.3);
    float b = any(own + 7.7);
    float middle = -0.46 + own * 0.105 + 0.055 * sin(time * (0.05 + 0.05 * a) + b * 6.28);
    float below = down - middle - (a - 0.5) * 0.34 * (along - 0.1) - 0.035 * sin(along * (1.6 + b) + a * 6.28 + time * (0.06 + 0.05 * b));
    // Bright only over a part of its length, which wanders
    float here = pow(0.5 + 0.5 * sin(along * (1.5 + a) + b * 6.28 + time * (0.09 + 0.06 * a)), 1.6);
    float crisp = mix(0.004, 0.022, pow(0.5 + 0.5 * sin(along * 1.3 + a * 9.0 - time * 0.05), 2.0));
    float wide = 0.05 + 0.13 * b;
    // The fold above lies in its shade.
    color *= 1.0 - 0.34 * here * exp(min(below, 0.0) / 0.07) * step(below, 0.0);
    float low = smoothstep(3.5, 7.0, own);
    color = lit(color, mix(mix(edge, pale, step(0.55, b)), mix(azure, cyan, 0.55), low), (0.2 + 0.36 * here) * fold(below, crisp * 2.2, wide) * mix(1.0, 0.6, low));
    color = lit(color, mix(mix(edge, pale, 0.45), cyan, low * 0.8), 0.85 * here * fold(below, crisp, 0.011 + 0.012 * a));
  }

  // Threads side by side that come together at one end
  for (int bundle = 0; bundle < 3; bundle++) {
    float own = float(bundle);
    float a = any(own + 21.5);
    float sweep = down - (-0.2 + own * 0.15) - (a - 0.45) * 0.4 * along - 0.045 * sin(time * 0.055 + own * 2.1);
    float apart = 0.006 + 0.03 * smoothstep(-0.9, 0.9, (a > 0.5 ? along : -along) + 0.3 * sin(time * 0.05 + own));
    for (int thread = 0; thread < 5; thread++) {
      float nth = float(thread);
      float off = sweep - (nth - 2.0) * apart - 0.008 * sin(along * 3.0 + nth * 1.7 + time * 0.08);
      float here = pow(0.5 + 0.5 * sin(along * 1.8 + nth * 0.8 + own * 2.4 - time * 0.1), 2.0);
      color = lit(color, mix(pale, cyan, 0.3 * own), 0.4 * here * fold(off, 0.0028, 0.012));
    }
  }

  // Broad soft rays at the lower right, across the azure
  float rays = 0.0;
  for (int index = 0; index < 4; index++) {
    float own = float(index);
    float off = down - 0.3 - own * 0.1 + 0.32 * (at.x - 0.3) * (0.5 + 0.22 * own) - 0.03 * sin(time * 0.07 + own * 1.9);
    rays += exp(-off * off / 0.0011) * (0.5 + 0.5 * sin(time * 0.11 + own * 2.3 + along * 1.6));
  }
  color = lit(color, mix(pale, cyan, 0.6), 0.36 * rays * smoothstep(-0.35, 0.55, along));

  // A grain finer than a step of colour, against bands
  color += (any(dot(gl_FragCoord.xy, vec2(0.129898, 0.78233))) - 0.5) / 170.0;
  gl_FragColor = vec4(color, 1.0);
}`;

// The colours as the shader wants them, whatever notation the browser answers in
function colorsOn(host) {
  const probe = host.appendChild(document.createElement("i"));
  const dot = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const colors = NAMES.map((name) => {
    probe.style.color = SILK_COLORS[name];
    dot.fillStyle = getComputedStyle(probe).color;
    dot.fillRect(0, 0, 1, 1);
    return [...dot.getImageData(0, 0, 1, 1).data].slice(0, 3).map((value) => value / 255);
  });
  probe.remove();
  return colors;
}

function createSilk(canvas, colors) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SILK_FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  NAMES.forEach((name, index) => gl.uniform3fv(gl.getUniformLocation(program, name), colors[index]));
  const [size, time] = ["size", "time"].map((name) => gl.getUniformLocation(program, name));
  return {
    draw(seconds, width, height) {
      if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
      gl.viewport(0, 0, width, height);
      gl.uniform2f(size, width, height);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    free: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

function lay(host, canvas) {
  host.append(canvas);
  host.classList.add("is-lit");
}

// The light at rest as a picture; it needs no context to stay.
function stillPicture(colors, width, height) {
  const canvas = document.createElement("canvas");
  const silk = createSilk(canvas, colors);
  if (!silk) return null;
  silk.draw(STILL_AT, width, height);
  const picture = Object.assign(document.createElement("canvas"), { width, height });
  picture.getContext("2d").drawImage(canvas, 0, 0);
  silk.free();
  return picture;
}

// The same light in a small picture of the screen (set-previews.js). It is drawn once for each set of colours, large
// enough that the fine threads are not lost.
const SAMPLE = [640, 400];
const samples = new Map();
export function sampleSilk(host) {
  const colors = colorsOn(host);
  const key = colors.join();
  if (!samples.has(key)) samples.set(key, stillPicture(colors, ...SAMPLE));
  const drawn = samples.get(key);
  if (!drawn) return;
  const canvas = Object.assign(document.createElement("canvas"), { width: SAMPLE[0], height: SAMPLE[1] });
  canvas.getContext("2d").drawImage(drawn, 0, 0);
  lay(host, canvas);
}

// Puts the light over the beams in `host`, for as long as that is on the page. All screens have the same time, so
// that nothing jumps when one follows another.
export function lightSilk(host, { moves }) {
  const extent = () => {
    const { clientWidth: width, clientHeight: height } = host;
    const scale = Math.min(SCALE, Math.sqrt(MOST / Math.max(1, width * height)));
    return [width, height].map((length) => Math.max(1, Math.round(length * scale)));
  };
  const colors = colorsOn(host);
  if (!moves) {
    const picture = stillPicture(colors, ...extent());
    if (picture) lay(host, picture);
    return;
  }
  const canvas = document.createElement("canvas");
  const silk = createSilk(canvas, colors);
  if (!silk) return;
  lay(host, canvas);
  canvas.addEventListener("webglcontextlost", () => {
    if (host.isConnected) host.classList.remove("is-lit");
  });
  let drawn = -PACE;
  const tick = (now) => {
    if (!host.isConnected) return void silk.free();
    if (now - drawn >= PACE - 2) {
      drawn = now;
      silk.draw(STILL_AT + now / 1000, ...extent());
    }
    requestAnimationFrame(tick);
  };
  tick(performance.now());
}
