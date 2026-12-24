// The words that come up beside a thing under the pointer or with the focus. Its
// `title` stays the source: it is taken off while the pointer is there, so that the
// browser does not show its own, and put back afterwards.
const WAIT_MS = 520;
const AGAIN_MS = 400; // so long after one has gone the next comes at once
const GAP = 8;
const EDGE = 8;

// "Preview (Space)" → what it does, and the keys for it
export function splitHint(title) {
  const [, words, keys] = /^(.+?)\s*\(((?:Space|Esc|Enter|Tab|F\d+|[⌘⌃⌥⇧].*|(?:[A-Z][\w/]*\+).+))\)$/.exec(title) || [, title, ""];
  return { words, keys };
}

// Below the thing, above it where there is no room, and never beyond the edges.
// `point` is where its little light sits, along the edge towards the thing.
export function tooltipPlace(box, size, screen) {
  const below = box.bottom + GAP + size.height <= screen.height - EDGE;
  const middle = (box.left + box.right) / 2;
  const left = Math.max(EDGE, Math.min(screen.width - size.width - EDGE, middle - size.width / 2));
  const top = below ? box.bottom + GAP : Math.max(EDGE, box.top - GAP - size.height);
  return { left, top, side: below ? "below" : "above", point: Math.max(12, Math.min(size.width - 12, middle - left)) };
}

// What can be read on the thing itself is not said again.
export const saysMore = (title, shown, cut) => Boolean(title.trim()) && (cut || shown.replace(/\s+/g, " ").trim() !== title.replace(/\s+/g, " ").trim());

export function installTooltips(root, { reduced }) {
  const taken = new Map(); // element → its title
  let tip = null;
  let owner = null;
  let timer = 0;
  let goneAt = -Infinity;

  // The nearest one says what it is; those around it must not speak up instead.
  const take = (element) => {
    for (let part = element; part && part !== root.parentElement; part = part.parentElement) {
      const title = part.getAttribute("title");
      if (title === null) continue;
      taken.set(part, title);
      part.removeAttribute("title");
      watcher.observe(part, { attributes: true, attributeFilter: ["title"] });
    }
  };
  const giveBack = () => {
    watcher.disconnect();
    for (const [part, title] of taken) if (!part.hasAttribute("title")) part.setAttribute("title", title);
    taken.clear();
  };
  // A clock or a switch may get a new title while the pointer is on it.
  const watcher = new MutationObserver((changes) => {
    for (const { target } of changes) {
      const title = target.getAttribute("title");
      if (title === null || !taken.has(target)) continue;
      taken.set(target, title);
      target.removeAttribute("title");
      if (tip && target === owner) write(title);
    }
  });

  const write = (title) => {
    const { words, keys } = splitHint(title);
    tip.replaceChildren(words);
    if (keys) tip.append(Object.assign(document.createElement("kbd"), { textContent: keys }));
    const place = tooltipPlace(owner.getBoundingClientRect(), { width: tip.offsetWidth, height: tip.offsetHeight }, { width: window.innerWidth, height: window.innerHeight });
    tip.style.translate = `${Math.round(place.left)}px ${Math.round(place.top)}px`;
    tip.style.setProperty("--tip-point", `${place.point}px`);
    tip.dataset.side = place.side;
  };

  const show = () => {
    if (!owner?.isConnected) return leave();
    const title = taken.get(owner);
    if (!title || !saysMore(title, owner.textContent, owner.scrollWidth > owner.clientWidth + 1)) return;
    const next = performance.now() - goneAt < AGAIN_MS;
    tip = Object.assign(document.createElement("div"), { className: "tooltip", id: "tooltip" });
    tip.setAttribute("role", "tooltip");
    root.append(tip);
    write(title);
    owner.setAttribute("aria-describedby", "tooltip");
    if (!reduced()) tip.animate([{ opacity: 0, transform: next ? "none" : `translateY(${tip.dataset.side === "below" ? -4 : 4}px) scale(0.96)` }, { opacity: 1, transform: "none" }], { duration: next ? 90 : 180, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  };

  const leave = () => {
    window.clearTimeout(timer);
    if (tip) {
      goneAt = performance.now();
      tip.remove();
      tip = null;
      owner?.removeAttribute("aria-describedby");
    }
    owner = null;
    giveBack();
  };

  const enter = (target, wait) => {
    // Its title may be taken already.
    const element = target.closest?.("[title]");
    const held = owner && owner.contains(target) && !(element && owner.contains(element) && element !== owner);
    if (held) return;
    leave();
    if (!element || !root.contains(element)) return;
    owner = element;
    take(element);
    timer = window.setTimeout(show, performance.now() - goneAt < AGAIN_MS ? 0 : wait);
  };

  root.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "touch" && !event.buttons) enter(event.target, WAIT_MS);
  });
  root.addEventListener("pointerleave", leave);
  root.addEventListener("focusin", (event) => {
    if (event.target.matches(":focus-visible") && !event.target.matches("input, textarea")) enter(event.target, WAIT_MS);
  });
  root.addEventListener("focusout", leave);
  // It goes as soon as something is done.
  for (const type of ["pointerdown", "wheel", "keydown", "scroll"]) window.addEventListener(type, () => (tip || owner) && quiet(), { capture: true, passive: true });
  // The titles stay away until the pointer has left.
  const quiet = () => {
    window.clearTimeout(timer);
    tip?.remove();
    tip = null;
    owner?.removeAttribute("aria-describedby");
  };
}
