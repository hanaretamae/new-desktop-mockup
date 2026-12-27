// The window switcher: Alt held and Tab pressed goes through all windows of the
// workspace, also those on its shelves; letting go of Alt picks one.
// Alt+Q does the same where the system keeps Alt+Tab. Browsers that resist
// fingerprinting (LibreWolf) hide Alt from pages, but not Ctrl: there Ctrl+`
// opens it. They do not say when Ctrl is let go, so it stays open for Enter.

// The key that is held for a switching shortcut, or null. Input methods may
// pass keys on without their `code`.
export function heldSwitchKey({ altKey, ctrlKey, metaKey, code, key = "" }) {
  if (metaKey || altKey === ctrlKey) return null;
  const is = (place, letter) => (code ? code === place : key.toLowerCase() === letter);
  if (altKey) return is("Tab", "tab") || is("KeyQ", "q") ? "Alt" : null;
  return is("Backquote", "`") ? "Control" : null;
}

export const nextIndex = (index, step, count) => (count ? (((index + step) % count) + count) % count : -1);

// `windows()` lists the windows, the one in use first; `draw()`
// is the markup with a .switcher-card for each of them; `pick(win)` brings it up; `rests()` says when not to open.
export function installSwitcher(root, { windows, draw, label, pick, rests }) {
  let open = null;

  const cards = () => [...open.element.querySelectorAll(".switcher-card")];

  const show = (index) => {
    open.index = index;
    cards().forEach((element, place) => {
      element.classList.toggle("is-active", place === index);
      element.setAttribute("aria-selected", String(place === index));
    });
    cards()[index]?.scrollIntoView({ block: "nearest" });
  };

  const close = (picked = false) => {
    if (!open) return;
    const { element, list, index } = open;
    open = null;
    element.remove();
    if (picked && list[index]) pick(list[index]);
  };

  const start = (held) => {
    const list = windows();
    const element = document.createElement("div");
    element.className = "window-switcher";
    element.setAttribute("role", "listbox");
    element.setAttribute("aria-label", label());
    element.innerHTML = draw();
    for (const thumb of element.querySelectorAll(".switcher-thumb")) thumb.inert = true;
    root.append(element);
    open = { element, list, index: -1, held };
    // With no window in use the first step goes to the first one.
    open.index = list[0]?.inUse ? 0 : -1;
  };

  // Pressing a card must not reach the desktop.
  for (const type of ["pointerdown", "pointerup", "click", "contextmenu"]) {
    root.addEventListener(type, (event) => {
      if (!open) return;
      event.preventDefault();
      event.stopPropagation();
      if (type !== "click") return;
      const place = cards().indexOf(event.target.closest(".switcher-card"));
      if (place >= 0) open.index = place;
      close(place >= 0);
    }, true);
  }

  window.addEventListener("keyup", (event) => {
    if (!open || event.key !== open.held) return;
    event.preventDefault();
    close(true);
  }, true);
  window.addEventListener("blur", () => close());

  // Opened without a key it stays until something is picked.
  const openToStay = () => {
    if (open) return;
    start(null);
    show(nextIndex(open.index, 1, open.list.length));
  };

  // Says whether the key was for the switcher.
  const handleKey = (event) => {
    const held = heldSwitchKey(event);
    const switches = Boolean(held) || (open && event.key === "Tab");
    if (!open && (!switches || rests())) return false;
    event.preventDefault();
    if (switches) {
      if (!open) start(held);
      show(nextIndex(Math.max(open.index, event.shiftKey ? 0 : -1), event.shiftKey ? -1 : 1, open.list.length));
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") show(nextIndex(open.index, 1, open.list.length));
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") show(nextIndex(open.index, -1, open.list.length));
    else if (event.key === "Escape") close();
    else if (event.key === "Enter") close(true);
    return true;
  };
  return { handleKey, openToStay };
}
