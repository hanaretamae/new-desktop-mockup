// How the whole screen changes its look: a new theme spreads like light from
// where it was chosen, a new language is swept in by a band of glass. The
// browser holds a picture of the old screen meanwhile (View Transitions);
// without that, or without motion, the change is immediate.

// How far the light has to go from a point to fill the screen.
export function reach(x, y, width, height) {
  return Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
}

let latest = 0;

function run(app, kind, change, calm) {
  if (calm || typeof document.startViewTransition !== "function" || document.hidden) {
    change();
    return;
  }
  latest += 1;
  const own = latest;
  const root = document.documentElement;
  root.dataset.changing = kind;
  const light = document.createElement("i");
  light.className = `change-light is-${kind}`;
  light.setAttribute("aria-hidden", "true");
  const transition = document.startViewTransition(() => {
    change();
    app.append(light);
  });
  const done = () => {
    light.remove();
    // A later one may be under way.
    if (own === latest) delete root.dataset.changing;
  };
  // A skipped transition has still changed everything.
  transition.ready.catch(() => {});
  transition.finished.then(done, done);
}

export function changeWithWave(app, change, { anchor, calm = false } = {}) {
  const box = anchor?.isConnected ? anchor.getBoundingClientRect() : null;
  const { innerWidth: width, innerHeight: height } = window;
  const x = box?.width ? box.left + box.width / 2 : width / 2;
  const y = box?.width ? box.top + box.height / 2 : height / 2;
  const { style } = document.documentElement;
  style.setProperty("--wave-x", `${x}px`);
  style.setProperty("--wave-y", `${y}px`);
  style.setProperty("--wave-reach", `${reach(x, y, width, height)}px`);
  run(app, "theme", change, calm);
}

export function changeWithSweep(app, change, { calm = false } = {}) {
  run(app, "language", change, calm);
}
