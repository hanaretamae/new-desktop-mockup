// Opens and closes the menus of selectButton (components.js) within `root`.
import { escapeText } from "./text.js";
import { pace } from "./pace.js";

const EDGE = 8;

// The chosen option lies over the button, as far as the window has room.
export function menuPlace(button, menu, chosenTop, view) {
  const within = (value, size, room) => Math.max(EDGE, Math.min(room - size - EDGE, value));
  return { left: within(button.right - menu.width, menu.width, view.width), top: within(button.top - chosenTop, menu.height, view.height) };
}

// Shows on the button what is chosen in its menu, after a change from elsewhere
// or by a click.
export function syncSelect(select) {
  const button = select.querySelector(".select-button");
  const show = (text) => {
    button.firstElementChild.innerHTML = escapeText(text);
    button.setAttribute("aria-label", `${button.dataset.selectLabel}: ${text}`);
  };
  if (button.dataset.selectOtherwise) show(button.dataset.selectOtherwise);
  for (const item of select.querySelectorAll(".menu-item")) {
    const active = item.classList.contains("is-active");
    item.setAttribute("aria-checked", String(active));
    if (!active) continue;
    show(item.querySelector(".menu-label").textContent);
  }
}

// Gives back what it does with a key, for a layer that keeps the keys to itself.
export function installSelects(root, { reduced = () => false } = {}) {
  const parts = (inside) => {
    const select = inside.closest(".select");
    return { button: select.querySelector(".select-button"), menu: select.querySelector(".select-menu") };
  };

  const open = (button) => {
    const { menu } = parts(button);
    menu.showPopover({ source: button });
    const chosen = menu.querySelector(".is-active") || menu.firstElementChild;
    const chosenTop = chosen.offsetTop - (button.offsetHeight - chosen.offsetHeight) / 2;
    const { left, top } = menuPlace(button.getBoundingClientRect(), { width: menu.offsetWidth, height: menu.offsetHeight }, chosenTop, { width: window.innerWidth, height: window.innerHeight });
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    // It grows out of the button and goes back into it (styles.css).
    const { left: x, top: y, width, height } = button.getBoundingClientRect();
    menu.style.transformOrigin = `${x + width / 2 - left}px ${y + height / 2 - top}px`;
    chosen.focus({ preventScroll: true });
    chosen.scrollIntoView({ block: "nearest" });
    if (!reduced(menu)) menu.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: pace("short"), easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  };

  root.addEventListener("click", (event) => {
    const button = event.target.closest(".select > .select-button");
    if (button) {
      const { menu } = parts(button);
      if (menu.matches(":popover-open")) menu.hidePopover();
      else open(button);
      return;
    }
    const option = event.target.closest(".select-menu .menu-item");
    if (!option) return;
    const { button: owner, menu } = parts(option);
    for (const item of menu.children) item.classList.toggle("is-active", item === option);
    syncSelect(owner.parentElement);
    menu.hidePopover();
    owner.focus({ preventScroll: true });
  }, true);

  root.addEventListener("toggle", (event) => {
    if (event.target.matches?.(".select-menu")) parts(event.target).button.setAttribute("aria-expanded", String(event.newState === "open"));
  }, true);

  const onKey = (event) => {
    const button = event.target.closest(".select > .select-button");
    if (button && (event.key === "ArrowDown" || event.key === "ArrowUp")) open(button);
    else {
      const menu = event.target.closest(".select-menu");
      if (!menu) return;
      const items = [...menu.children];
      const index = items.indexOf(document.activeElement);
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key];
      if (next === undefined) return;
      items[(next + items.length) % items.length].focus();
    }
    event.preventDefault();
    event.stopPropagation();
  };
  root.addEventListener("keydown", onKey);
  return onKey;
}
