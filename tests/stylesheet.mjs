// The styles as the page has them: the first Visual Set, then those of the system.
import { readFileSync } from "node:fs";
import { VISUAL_SETS } from "../src/design/visual-sets.js";

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
export const setStyles = ({ stylesheet }) => read(`design/visual-sets/${stylesheet}`);
export const systemStyles = () => read("styles.css");
export const allStyles = () => `${setStyles(VISUAL_SETS[0])}\n${systemStyles()}`;
