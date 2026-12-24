// The screens outside the desktop as systems had them between the nineties and today, for the sets
// with a `form` (screen-sets.js, docs/design/aquarelle/): "bands", the start and the end as a name on
// black with four strokes of colour that light up in turn, and "page", signing in and the lock
// screen on a sheet of paper with a coloured strip at its edge. In the form "plates" (docs/design/bevel/)
// the same things are grey plates on a ground that gets dark in steps. No DOM; session-view.js draws it.
import { osName } from "./brand.js";
import { washMark } from "./classic-logo.js";
import { OS_BUILD, OS_LINES } from "./session.js";
import { t } from "./i18n.js";

export const bands = `<div class="bands" aria-hidden="true">${[0, 1, 2, 3].map((index) => `<i style="--at:${index}"></i>`).join("")}</div>`;

// What it does is written below them only at the end, and else read out. At the end they go out one by one.
export const bandsMarkup = ({ label, takes, ending = false }) => `<div class="bands-screen${ending ? " is-ending" : ""}" style="--takes:${takes}ms">
  <div class="bands-plate" role="status" aria-label="${label}">${washMark()}<div>${osName({ manner: "wash" })}${bands}<p>${ending ? label : ""}</p></div></div></div>`;

export const pageStrip = () => `<div class="page-strip" aria-hidden="true"><strong>${OS_LINES[1]}</strong></div>`;
// The strip with the name, the heading and what is to be done. Everything else lies on the page
// where styles.css puts it.
export const pageMarkup = ({ heading, note = "", then = "", mark = washMark() }) => `${pageStrip()}
  <header class="page-head">${mark}<h1>${heading}</h1><p>${note}</p>${then ? `<p class="page-then">${then}</p>` : ""}</header>`;
export const pageFoot = () => `<p class="page-foot">${t("Evaluation copy")}<br>${OS_BUILD}</p>`;

// The same, still and small, in the pictures of the sets
export const bandsSample = () => `<span class="bands-plate">${washMark()}<span><strong class="shorthorn-word">${OS_LINES[1]}</strong>${bands}</span></span>`;
export const pageSample = ({ asks }) => `<i class="page-strip"></i><i class="page-word"></i><i class="page-rows">${(asks ? [0, 1, 2] : [0]).map(() => "<i><b></b></i>").join("")}</i>`;
