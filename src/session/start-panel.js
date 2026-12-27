// The start and the end in a box in the middle of the screen, as systems of the nineties had
// them, for the Boot and Login Sets with `panel` (screen-sets.js): the name in a sunken picture,
// a line that says what comes now, a bar that fills block by block, and the parts of the system
// as a row of pictures at the bottom left. styles.css moves all of it by steps, over the time the
// stage takes. No DOM; session-view.js draws it.
import { osName } from "../design/brand.js";
import { classicMark } from "../design/classic-logo.js";
import { LAMPS } from "./boot-log.js";
import { t } from "../i18n.js";
import { svgIcon } from "../design/icons.js";

const ICONS = ["drive", "archive", "clock", "chat", "globe", "wifi", "volume", "battery", "users"];
const parts = LAMPS.map(([, what], index) => ({ what, icon: ICONS[index] }));

const bar = '<div class="start-bar"><i></i></div>';
// The bar alone, which fills in `takes`
export const waitBar = (takes) => `<div class="start-bar" style="--takes:${takes}ms"><i></i></div>`;
const row = (list) => `<div class="start-parts" aria-hidden="true">${list.map(({ icon }, index) => `<i style="--at:${index}">${svgIcon(icon)}</i>`).join("")}</div>`;
const lines = (list) => `<div class="start-lines" aria-hidden="true" style="--lines:${list.length}"><div>${list.map((line) => `<p>${line}</p>`).join("")}</div></div>`;
const picture = () => `<div class="start-picture">${classicMark()}<p>${osName({ manner: "classic" })}</p></div>`;

export const startMarkup = ({ label, takes }) => `<div class="start-screen" style="--takes:${takes}ms">
  <div class="start-panel" role="status" aria-label="${label}">${picture()}${lines(parts.map(({ what }) => t("Starting: {name}", { name: t(what) })))}${bar}</div>${row(parts)}</div>`;

// At the end the parts go out from last to first. A computer without a switch of its own for the
// current then says that it can be switched off (`last`); one that starts again only goes dark.
export const endMarkup = ({ label, takes, last = "" }) => `<div class="start-screen is-ending" style="--takes:${takes}ms">
  <div class="start-panel" role="status" aria-label="${label}">${picture()}${lines([label])}${bar}</div>${row(parts)}
  <div class="start-over"><p>${last}</p></div></div>`;

// Logging out: only a small box over the wallpaper
export const waitMarkup = ({ label, takes }) => `<div class="start-panel is-small" role="status" style="--takes:${takes}ms"><p>${label}</p>${bar}</div>`;

// The same, still and small, in the picture of a Boot Set
export const panelSample = () => `<span class="start-panel">${classicMark()}${bar}</span>`;
