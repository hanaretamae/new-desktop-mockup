// Pictures of the users as background images. An Icon Set may have its own (`users`); these
// are for those that have none, cast like the app icons (docs/design/aurora/ICONS.md, 7). Each says what the name means: Sora is the sky, Nagi a
// calm sea, and a guest is met with a flower.
import { MELTS, cast, userArt } from "../design/icons.js";

// The picture fills its frame, so what is a tile for an icon is a place here.
const place = (define, from, to) => `<path d="M0 0h24v24H0z" fill="${define("place", (name) => `<linearGradient id="${name}" x1="3" y1="0" x2="17" y2="24" gradientUnits="userSpaceOnUse"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`)}"/>`;

const PICTURES = {
  // A cloud, and a glass kite that flies before it
  sora: cast(({ solid, glass, define }) => {
    const sky = `${place(define, "#4f9df2", "#c4ecff")}<path transform="translate(.9 -.3)" d="M4.6 21.4a4.3 4.3 0 0 1-.3-8.6 5.9 5.9 0 0 1 11.2-1.5 5 5 0 0 1 2.7 10.1z" fill="${solid("milk")}"/>`;
    return `${sky}
  <path d="M10.9 15.4c-1.7 1.3-.5 2.6-2.1 3.8-1.2.9-2.5.5-3.5 1.7" fill="none" stroke="${MELTS.berry[0]}" stroke-width="1.1" stroke-linecap="round"/>
  ${glass('path d="M18.9 2.9a1.2 1.2 0 0 1 1.6 1.4l-2.3 8.3a1.3 1.3 0 0 1-.8.9l-5.9 2.3a1.2 1.2 0 0 1-1.5-.6L7.3 9.6a1.3 1.3 0 0 1 .5-1.7z"', "berry", sky, 0.78)}<path d="M19.6 3.6 10.9 15.3" stroke="#fff" stroke-opacity=".75" stroke-width="1.1"/>`;
  }),

  // The evening sun, and a glass sea it sinks into
  nagi: cast(({ glass, define }) => {
    const evening = `${place(define, "#3b3f9e", "#ffb489")}<circle cx="13.8" cy="12.2" r="5.4" fill="${MELTS.honey[2]}"/>`;
    return `${evening}
  ${glass('path d="M-2 14.3c3-1.2 5.5-1.2 8.5 0s6 1.2 9 0 6.5-1.2 10.5.2V26H-2z"', "dusk", evening, 0.46)}<path d="M11 18h5.6M12 20.8h3.6" stroke="#fff" stroke-opacity=".9" stroke-width="1.2" stroke-linecap="round"/>`;
  }),

  // A flower, whose heart is a drop of glass
  guest: cast(({ solid, glass, define }) => {
    const flower = `${place(define, "#2aa577", "#c5f0a4")}${Array.from({ length: 7 }, (_, index) => `<ellipse cx="12" cy="6.7" rx="3" ry="4.5" transform="rotate(${((index * 360) / 7).toFixed(2)} 12 12)" fill="${solid("milk")}" stroke="${MELTS.milk[0]}" stroke-opacity=".5" stroke-width=".35"/>`).join("")}`;
    return `${flower}
  ${glass('circle cx="12" cy="12" r="4.4"', "honey", flower, 0.86)}`;
  }),
};

// `set` is another Icon Set than that in use.
export function avatarUrl(id, set) {
  const draw = userArt(id, set) ?? PICTURES[id];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="240" height="240" fill="none" stroke-linecap="round" stroke-linejoin="round">${draw(`user-${id}`)}</svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg).replaceAll("'", "%27")}')`;
}
