// A button that is pressed sinks at once and springs back. :active alone is
// over too soon to be seen in a quick click, and there is none for a click
// with the keyboard, so `is-pressed` stays for at least PRESS_MS.
export const PRESS_MS = 130;

// How much longer it has to stay down when it is let go after `held` ms
export const pressRest = (held) => Math.max(0, PRESS_MS - held);

// Its classes without those that come and go under the pointer
const kindOf = (button) => [...button.classList].filter((name) => !["is-pressed", "has-pointer-light"].includes(name)).join(" ");

export function installPress(root) {
  let pressed = null;

  const down = (button) => {
    button.classList.add("is-pressed");
    const { left, top, width, height } = button.getBoundingClientRect();
    return { button, since: performance.now(), x: left + width / 2, y: top + height / 2 };
  };
  const up = ({ button, since, x, y }) => {
    const until = performance.now() + Math.max(20, pressRest(performance.now() - since));
    const kind = kindOf(button);
    let shown = button;
    const watch = () => {
      if (performance.now() >= until) {
        if (pressed?.button !== shown) shown.classList.remove("is-pressed");
        return;
      }
      // The click may have drawn the button anew: the one in its place goes on.
      if (!shown.isConnected) {
        const other = document.elementFromPoint(x, y)?.closest("button");
        if (other && kindOf(other) === kind) {
          shown = other;
          shown.classList.add("is-pressed");
        }
      }
      window.requestAnimationFrame(watch);
    };
    window.requestAnimationFrame(watch);
  };
  const release = () => {
    if (!pressed) return;
    const last = pressed;
    pressed = null;
    up(last);
  };

  root.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("button");
    release();
    if (event.button === 0 && button && !button.disabled) pressed = down(button);
  }, { passive: true, capture: true });
  for (const type of ["pointerup", "pointercancel", "blur"]) window.addEventListener(type, release, { capture: true, passive: true });
  // Enter and space click without a pointer.
  root.addEventListener("click", (event) => {
    const button = event.detail === 0 && event.isTrusted && event.target.closest("button");
    if (button && !button.disabled) up(down(button));
  }, { passive: true, capture: true });
}
