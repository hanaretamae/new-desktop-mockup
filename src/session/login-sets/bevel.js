// The Login Set Bevel (docs/design/bevel/LOGIN.md): one grey plate with a sunken list of users on a
// ground with the logo stamped into it (`form` in screen-sets.js, paper-screens.js), and nothing that moves.
// screen-sets.js puts a set to use.

import { SHORTHORN_HEAD } from "../../design/brand.js";

// The head of the logo, stamped again and again into a ground of two tones in a chequer of single dots
const stamp = (color, off) => `%3Cg transform='translate(${off} ${off}) rotate(-14 75 75) translate(28 28) scale(3.8)' fill='%23${color}'%3E%3Cpath d='${SHORTHORN_HEAD}'/%3E%3C/g%3E`;
export const BEVEL_GROUND = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E${stamp("4d8f9d", 0)}${stamp("1c4852", 3)}${stamp("316b78", 1.5)}%3C/svg%3E"), conic-gradient(#2b5f6b 25%, #377381 0 50%, #2b5f6b 0 75%, #377381 0) 0 0 / 2px 2px`;

export const BEVEL_LOGIN = {
  "screen-ground": BEVEL_GROUND,
  "screen-ink": "255 255 255",
  "screen-veil": "none",
  "screen-veil-time": "0.01s",
  "screen-clock-top": "28px",
  "screen-clock-size": "4.4",
  "screen-clock-weight": "700",
  "screen-clock-spacing": "0",
  "screen-date-size": "var(--text-large)",
  "screen-pass-top": "47%",
  "screen-portrait": "84px",
  "screen-portrait-round": "0px",
  "screen-portrait-shadow": "0 0 0 1px #000000",
  "screen-portrait-moves": "0",
  "screen-name-size": "var(--text-heading)",
  "screen-name-weight": "700",
  "screen-field-height": "32px",
  "screen-field-round": "0px",
  "screen-field-bg": "#ffffff",
  "screen-field-ink": "#000000",
  "screen-field-edge": "inset 1px 1px 0 #7a7a7a, inset -1px -1px 0 #ffffff, inset 2px 2px 0 #000000, inset -2px -2px 0 #dedede",
  "screen-button-size": "44px",
  "screen-button-round": "0px",
  "screen-button-bg": "#c6c6c6",
  "screen-button-ink": "#000000",
  "screen-button-edge": "inset 1px 1px 0 #ffffff, inset -1px -1px 0 #000000, inset 2px 2px 0 #dedede, inset -2px -2px 0 #7a7a7a",
  "screen-users-bottom": "34px",
  "screen-users-gap": "0px",
  "screen-users-size": "56px",
  "screen-users-round": "0px",
  "screen-brand": "none",
  "screen-busy-size": "var(--text-body)",
  "screen-enter": "0.01s",
  "screen-leave": "0.01s",
  "screen-flight": "0.01s",
  "screen-return": "0.01s",
  "screen-exit": "0.01s",
};
