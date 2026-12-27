// The movement of the Visual Set in use for what a script plays: the same times and
// curves as in the styles (--time-*, --ease-*), read from the page when first needed.
import { CSS_SPRINGS, springEasing } from "./motion.js";
import { TIMES } from "../design/scale.js";

const kept = new Map();

// Another set has another pace.
export const forgetPace = () => kept.clear();

// A value of the set by its name without dashes; empty where there is no page
export function styleValue(name) {
  if (!kept.has(name)) {
    const value = globalThis.document ? getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim() : "";
    if (!value) return ""; // the styles are not there yet
    kept.set(name, value);
  }
  return kept.get(name);
}

export const milliseconds = (value) => parseFloat(value) * (/ms$/.test(value) ? 1 : 1000);

// How long a step takes, in ms: press, short, move, long or light
export const pace = (step) => milliseconds(styleValue(`time-${step}`)) || TIMES[step];

// A curve: "apple" for movement, "spring" with a small swing
export const curve = (name) => styleValue(`ease-${name}`) || springEasing(CSS_SPRINGS[`ease-${name}`]);
