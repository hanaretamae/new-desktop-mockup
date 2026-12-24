// How the whole screen changes its look, be it the theme or the wallpaper: the new
// one spreads like light from where it was chosen. The browser holds a picture of
// the old screen meanwhile (View Transitions); without that, or without motion,
// the change is immediate. A new language always changes at once.

// How far the light has to go from a point to fill the screen.
export function reach(x, y, width, height) {
  return Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
}

let latest = 0;

// Resolves when the new look fills the screen.
export async function changeWithWave(app, change, { anchor, calm = false } = {}) {
  if (calm || typeof document.startViewTransition !== "function" || document.hidden) {
    change();
    return;
  }
  const box = anchor?.isConnected ? anchor.getBoundingClientRect() : null;
  const { innerWidth: width, innerHeight: height } = window;
  const x = box?.width ? box.left + box.width / 2 : width / 2;
  const y = box?.width ? box.top + box.height / 2 : height / 2;
  latest += 1;
  const own = latest;
  const root = document.documentElement;
  root.style.setProperty("--wave-x", `${x}px`);
  root.style.setProperty("--wave-y", `${y}px`);
  root.style.setProperty("--wave-reach", `${reach(x, y, width, height)}px`);
  root.dataset.changing = "";
  const light = document.createElement("i");
  light.className = "change-light";
  light.setAttribute("aria-hidden", "true");
  const transition = document.startViewTransition(() => {
    change();
    app.append(light);
  });
  // A skipped transition has still changed everything.
  transition.ready.catch(() => {});
  await transition.finished.catch(() => {});
  light.remove();
  // A later one may be under way.
  if (own === latest) delete root.dataset.changing;
}
