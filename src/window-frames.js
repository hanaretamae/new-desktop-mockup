// Windows that come and go as a frame, as on machines too slow to draw a whole window on
// the way: a line jumps in a few steps from the one place to the other, and only then is the
// window there. For Visual Sets with `frames` (visual-sets.js).

const STEPS = 6;
const TRAIL = 3; // frames seen at once
const EACH = 34; // milliseconds a step stays

export const FRAMES_TAKE = (STEPS + TRAIL - 1) * EACH;

// The rectangles on the way, the last of which is the goal. The steps grow, as every one
// is the same share larger than the one before.
export function framesBetween(from, to, steps = STEPS) {
  const sides = ["left", "top", "width", "height"];
  return Array.from({ length: steps }, (_, index) => {
    const share = ((index + 1) / steps) ** 1.6;
    return Object.fromEntries(sides.map((side) => [side, Math.round(from[side] + (to[side] - from[side]) * share)]));
  });
}

export function jumpFrames(root, from, to) {
  const way = framesBetween(from, to);
  const lines = Array.from({ length: TRAIL }, () => {
    const line = document.createElement("i");
    line.className = "window-frame";
    line.setAttribute("aria-hidden", "true");
    return line;
  });
  let step = 0;
  const jump = () => {
    lines.forEach((line, behind) => {
      const place = way[step - behind];
      line.hidden = !place;
      if (place) for (const [side, value] of Object.entries(place)) line.style[side] = `${value}px`;
    });
    step += 1;
    if (step < STEPS + TRAIL) window.setTimeout(jump, EACH);
    else lines.forEach((line) => line.remove());
  };
  root.append(...lines);
  jump();
}

// Only the title bar makes the way, from `from` to `to`: for sets that move the "bar". It keeps
// its height, as it is the bar and not a picture of the window that goes.
export function barFlight(from, to, height) {
  const place = ({ left, top, width }) => ({ transform: `translate(${Math.round(left)}px, ${Math.round(top)}px)`, width: `${Math.round(width)}px`, height: `${height}px` });
  return [place(from), place(to)];
}

export function flyBar(root, windowElement, from, to, { duration, easing }) {
  const bar = windowElement.querySelector(".titlebar");
  const line = document.createElement("i");
  line.className = "window-bar";
  line.setAttribute("aria-hidden", "true");
  line.textContent = bar?.querySelector(".window-title, .browser-tab.is-active")?.textContent.trim() ?? "";
  root.append(line);
  const flight = line.animate(barFlight(from, to, 30), { duration, easing, fill: "both" });
  flight.onfinish = flight.oncancel = () => line.remove();
}

// The entry of a menu that was chosen stays where it was, for as long as it takes to see that
// it was the right one. `gone` tells whether its menu has closed.
const ECHO = 260;
export function echoChoice(root, item, gone) {
  const { left, top, width, height } = item.getBoundingClientRect();
  const echo = item.cloneNode(true);
  requestAnimationFrame(() => {
    if (!gone()) return;
    for (const name of ["id", "title", "autofocus"]) echo.removeAttribute(name);
    echo.setAttribute("aria-hidden", "true");
    echo.inert = true;
    echo.classList.add("choice-echo");
    Object.assign(echo.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    root.append(echo);
    const fade = echo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ECHO, easing: "linear", fill: "forwards" });
    fade.onfinish = fade.oncancel = () => echo.remove();
  });
}
