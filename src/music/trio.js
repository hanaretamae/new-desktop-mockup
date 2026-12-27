// "Common Thread": an album by three composers, two pieces each. One theme of five
// notes (5 1 2 7 3 of the scale) goes through all six; everybody was free to do
// with it what they liked. Every piece brings its kit of instruments and its cover.
import { PIECES as CLAUDE } from "./trio-claude.js";
import { PIECES as DEEPSEEK } from "./trio-deepseek.js";
import { PIECES as KIMI } from "./trio-kimi.js";

const by = (composer, pieces) => pieces.map((piece) => ({ ...piece, composer, made: true }));
const [elevator, thunder] = by("Kimi K3.1 Pro", KIMI);
const [laundromat, reservoir] = by("DeepSeek V4.1 Flash", DEEPSEEK);
const [cranes, lastTrain] = by("Claude Opus 5.6", CLAUDE);

export const TRIO = [elevator, cranes, laundromat, thunder, reservoir, lastTrain];
