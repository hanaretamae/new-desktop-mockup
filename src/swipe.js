// Swiping something aside, with a drag or with two fingers on a trackpad.
import { swipeEnds } from "./notices.js";

const SLACK = 6;
const WHEEL_REST = 140;

// `gone(element)` is called once the element has left the screen.
export function installSwipe(root, selector, { reduced, gone }) {
  let swipe = null;
  let wheel = null;

  const place = (element, dx) => {
    element.style.translate = `${dx}px 0`;
    element.style.opacity = String(1 - Math.min(0.75, Math.abs(dx) / (element.offsetWidth * 1.2)));
  };

  const finish = ({ element, dx, speed = 0 }, allowed = true) => {
    element.classList.remove("is-swiping");
    const away = allowed && swipeEnds(dx, speed, element.offsetWidth);
    const from = { translate: `${dx}px 0`, opacity: element.style.opacity };
    if (!away) {
      element.style.translate = "";
      element.style.opacity = "";
      if (dx && !reduced()) element.animate([from, { translate: "0 0", opacity: 1 }], { duration: 420, easing: "cubic-bezier(0.2, 1.2, 0.3, 1)" });
      return;
    }
    element.inert = true;
    if (reduced()) return gone(element);
    const to = { translate: `${Math.sign(dx) * (element.offsetWidth + 40)}px 0`, opacity: 0 };
    element.animate([from, to], { duration: 200, easing: "ease-out", fill: "forwards" }).finished.then(() => gone(element), () => {});
  };

  root.addEventListener("pointerdown", (event) => {
    const element = event.target.closest(selector);
    if (!element || event.button !== 0 || swipe) return;
    swipe = { element, pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, speed: 0, at: event.timeStamp, moving: false };
  });

  window.addEventListener("pointermove", (event) => {
    if (swipe?.pointer !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    if (!swipe.moving) {
      const dy = Math.abs(event.clientY - swipe.y);
      if (Math.max(Math.abs(dx), dy) < SLACK) return;
      // Up and down belongs to the list.
      if (dy > Math.abs(dx)) {
        swipe = null;
        return;
      }
      swipe.moving = true;
      swipe.element.classList.add("is-swiping");
    }
    const time = Math.max(1, event.timeStamp - swipe.at);
    swipe.speed = swipe.speed * 0.4 + ((dx - swipe.dx) / time) * 0.6;
    Object.assign(swipe, { dx, at: event.timeStamp });
    place(swipe.element, dx);
  });

  const release = (event) => {
    if (swipe?.pointer !== event.pointerId) return;
    const ended = swipe;
    swipe = null;
    if (!ended.moving) return;
    // The click that follows a swipe is not one.
    const swallow = (click) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", swallow, true), 0);
    if (event.timeStamp - ended.at > 90) ended.speed = 0;
    finish(ended, event.type === "pointerup");
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  root.addEventListener("wheel", (event) => {
    const element = event.target.closest(selector);
    if (!element || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    if (element.inert) return;
    if (wheel && wheel.element !== element) return;
    wheel ||= { element, dx: 0 };
    wheel.dx -= event.deltaX;
    element.classList.add("is-swiping");
    place(element, wheel.dx);
    window.clearTimeout(wheel.timer);
    wheel.timer = window.setTimeout(() => {
      const ended = wheel;
      wheel = null;
      if (ended.element.isConnected) finish(ended);
    }, WHEEL_REST);
  }, { passive: false });
}
