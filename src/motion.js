// Spring-physics motion engine.
//
// Geometry changes (window placement, tiled-strip scrolling, column reflow)
// are driven by damped springs instead of fixed-duration CSS transitions. A
// spring keeps its velocity when its target changes mid-flight, so rapid
// input (wheel scrolling, repeated key presses, live drag previews) blends
// into one continuous motion instead of restarting a curve each time.
//
// The spring is parameterised like SwiftUI/UIKit springs: `response` is the
// period of the undamped oscillation in seconds and `dampingFraction` is the
// damping ratio (1 = critically damped, < 1 = slight overshoot).

export const DEFAULT_SPRING = Object.freeze({ response: 0.42, dampingFraction: 0.86 });

const STEP_SECONDS = 1 / 240;
const MAX_FRAME_SECONDS = 1 / 20;
const REST_DISTANCE = 0.25;
const REST_VELOCITY = 2;

export function springCoefficients({ response, dampingFraction } = DEFAULT_SPRING) {
  const safeResponse = Math.max(0.05, Number(response) || DEFAULT_SPRING.response);
  const ratio = Math.max(0.1, Number(dampingFraction) || DEFAULT_SPRING.dampingFraction);
  const omega = (2 * Math.PI) / safeResponse;
  return { stiffness: omega * omega, damping: 2 * ratio * omega };
}

// Advances one spring value by `seconds` (semi-implicit Euler in fixed
// sub-steps for stability). Returns the new { value, velocity, resting }.
export function stepSpring(current, velocity, target, seconds, coefficients) {
  let value = current;
  let speed = velocity;
  let remaining = Math.min(Math.max(0, seconds), MAX_FRAME_SECONDS);
  while (remaining > 1e-9) {
    const dt = Math.min(STEP_SECONDS, remaining);
    const force = -coefficients.stiffness * (value - target) - coefficients.damping * speed;
    speed += force * dt;
    value += speed * dt;
    remaining -= dt;
  }
  const resting =
    Math.abs(value - target) < REST_DISTANCE && Math.abs(speed) < REST_VELOCITY;
  return resting
    ? { value: target, velocity: 0, resting: true }
    : { value, velocity: speed, resting: false };
}

// Animates numeric properties of keyed targets. `apply(key, values)` writes
// the current values (e.g. to element styles) every frame; `read(key)` returns
// the values currently on screen and is used to start from the real position
// when a key is not already animating.
export function createMotion({ apply, read, spring = DEFAULT_SPRING, now, schedule, cancel } = {}) {
  const clock = now || (() => performance.now());
  const requestFrame = schedule || ((callback) => window.requestAnimationFrame(callback));
  const cancelFrame = cancel || ((handle) => window.cancelAnimationFrame(handle));
  const coefficients = springCoefficients(spring);
  const entries = new Map();
  let frame = null;
  let last = 0;

  function tick() {
    frame = null;
    const time = clock();
    const seconds = (time - last) / 1000;
    last = time;
    for (const [key, entry] of entries) {
      let resting = true;
      for (const name of Object.keys(entry.target)) {
        const next = stepSpring(
          entry.value[name],
          entry.velocity[name] || 0,
          entry.target[name],
          seconds,
          entry.coefficients,
        );
        entry.value[name] = next.value;
        entry.velocity[name] = next.velocity;
        if (!next.resting) resting = false;
      }
      apply(key, { ...entry.value });
      if (resting) {
        entries.delete(key);
        entry.onRest?.();
      }
    }
    if (entries.size) frame = requestFrame(tick);
  }

  function ensureRunning() {
    if (frame !== null) return;
    last = clock();
    frame = requestFrame(tick);
  }

  return {
    // Springs `key` toward `target` (an object of numbers).
    to(key, target, options = {}) {
      let entry = entries.get(key);
      if (!entry) {
        const start = { ...(read?.(key) || {}) };
        entry = { value: {}, velocity: {}, target: {}, coefficients };
        for (const name of Object.keys(target)) {
          entry.value[name] = Number.isFinite(start[name]) ? start[name] : target[name];
          entry.velocity[name] = 0;
        }
        entries.set(key, entry);
      }
      for (const [name, value] of Object.entries(target)) {
        if (!(name in entry.value)) {
          const start = read?.(key)?.[name];
          entry.value[name] = Number.isFinite(start) ? start : value;
          entry.velocity[name] = 0;
        }
        entry.target[name] = value;
      }
      entry.coefficients = options.spring ? springCoefficients(options.spring) : coefficients;
      entry.onRest = options.onRest || null;
      const settled = Object.keys(entry.target).every(
        (name) => entry.value[name] === entry.target[name] && !entry.velocity[name],
      );
      if (settled) {
        entries.delete(key);
        apply(key, { ...entry.target });
        return;
      }
      ensureRunning();
    },
    // Jumps `key` to `values` immediately, discarding any motion in flight.
    set(key, values) {
      entries.delete(key);
      apply(key, { ...values });
    },
    // Stops animating `key` where it currently is.
    stop(key) {
      entries.delete(key);
    },
    isAnimating(key) {
      return entries.has(key);
    },
    clear() {
      entries.clear();
      if (frame !== null) cancelFrame(frame);
      frame = null;
    },
  };
}
