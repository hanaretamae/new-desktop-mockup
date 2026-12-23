// Moves the glass chip of a selection from the old item to the new one. It
// watches the page, so it works however the selection was changed and also
// where a click draws the items again.

const GLIDE_MS = 360;
const GLIDE_EASING = "cubic-bezier(0.25, 1, 0.35, 1)";

// Groups in which one item is selected: container, item, selected item.
export const GLIDE_GROUPS = [
  [".workspace-track", ".workspace-slot"],
  [".language-switch", ".language-option"],
  [".menu-mode-segment", ".menu-mode-option"],
  [".palette-grouping", "button"],
  [".palette-view-toggle", ".palette-view-btn"],
  [".palette-results", ".result-row"],
  ["aside", ".sidebar-row, .note-item"],
  [".browser-tabs", ".browser-tab"],
  [".files-icons, .files-list", ".file-item"],
  [".island-cal-grid", ".island-cal-cell", ".is-selected"],
];
const ITEMS = GLIDE_GROUPS.map(([, item]) => item).join(", ");
const OWN = "glide-chip, pointer-light";
// Thumbnails, copies and popups on their way out stand still.
const COPIES = ".shelf-live-content, .drag-layer, .is-leaving-popup, [hidden]";

// What stays the same when an item is drawn again.
export function itemKey(item, index) {
  const data = { ...item.firstElementChild?.dataset, ...item.dataset };
  return Object.keys(data).length ? JSON.stringify(data) : String(index);
}

// A place in the container, free of the scale and scroll it is shown with.
export function placeIn(box, containerBox, { width, scrollLeft = 0, scrollTop = 0, clientLeft = 0, clientTop = 0 }) {
  const scale = width ? containerBox.width / width : 1;
  return {
    left: (box.left - containerBox.left) / scale - clientLeft + scrollLeft,
    top: (box.top - containerBox.top) / scale - clientTop + scrollTop,
    width: box.width / scale,
    height: box.height / scale,
  };
}

function place(element, container) {
  const { offsetWidth: width, scrollLeft, scrollTop, clientLeft, clientTop } = container;
  return placeIn(element.getBoundingClientRect(), container.getBoundingClientRect(), { width, scrollLeft, scrollTop, clientLeft, clientTop });
}

const frame = ({ left, top, width, height }) => ({ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });

export function installGlide(root, { reduced }) {
  let known = new Map();
  const running = new Map();

  const settle = (key) => {
    const glide = running.get(key);
    if (!glide) return;
    running.delete(key);
    glide.chip.remove();
    glide.container.classList.remove("has-glide", "has-glide-place");
    // The item gets its own chip back at once, without fading it in.
    glide.item.classList.remove("is-gliding");
    void glide.item.offsetWidth;
    glide.item.style.transition = "";
  };

  const start = (key, container, item, from, elapsed = 0) => {
    const to = place(item, container);
    if (!to.width || !from.width || (Math.abs(from.left - to.left) < 1 && Math.abs(from.top - to.top) < 1)) return;
    item.style.transition = "none";
    const look = getComputedStyle(item);
    const chip = document.createElement("glide-chip");
    chip.setAttribute("aria-hidden", "true");
    for (const name of ["background", "border", "borderRadius", "boxShadow"]) chip.style[name] = look[name];
    if (getComputedStyle(container).position === "static") container.classList.add("has-glide-place");
    container.classList.add("has-glide");
    item.classList.add("is-gliding");
    container.append(chip);
    const animation = chip.animate([frame(from), frame(to)], { duration: GLIDE_MS, easing: GLIDE_EASING, fill: "both" });
    animation.currentTime = elapsed;
    running.set(key, { chip, container, item, from, started: performance.now() - elapsed });
    animation.finished.then(() => running.get(key)?.chip === chip && settle(key), () => {});
  };

  const scan = () => {
    const now = new Map();
    for (const [containers, itemSelector, selected = ".is-active"] of GLIDE_GROUPS) {
      const counts = new Map();
      for (const container of root.querySelectorAll(containers)) {
        if (container.closest(COPIES)) continue;
        const scope = container.closest(".window")?.dataset.windowId || container.closest("[id]").id;
        const nth = counts.get(scope) || 0;
        counts.set(scope, nth + 1);
        const items = [...container.querySelectorAll(itemSelector)];
        const index = items.findIndex((item) => item.matches(selected));
        if (index < 0) continue;
        const key = `${scope}/${containers}/${nth}`;
        const id = itemKey(items[index], index);
        now.set(key, id);
        const before = known.get(key);
        const glide = running.get(key);
        if (before === undefined || reduced()) continue;
        if (before !== id) {
          const origin = items.find((item, at) => itemKey(item, at) === before);
          if (!origin) continue;
          const from = glide?.chip.isConnected ? place(glide.chip, container) : place(origin, container);
          settle(key);
          start(key, container, items[index], from);
        } else if (glide && !glide.item.isConnected) {
          // Drawn again on the way: go on from there.
          settle(key);
          start(key, container, items[index], glide.from, performance.now() - glide.started);
        }
      }
    }
    for (const key of [...running.keys()]) if (!now.has(key)) settle(key);
    known = now;
  };

  const elements = (nodes) => [...nodes].some((node) => node.nodeType === 1 && !node.matches(OWN));
  new MutationObserver((mutations) => {
    if (mutations.some((mutation) => (mutation.type === "childList"
      ? elements(mutation.addedNodes) || elements(mutation.removedNodes)
      : mutation.attributeName === "hidden" || mutation.target.matches(ITEMS)))) scan();
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"] });
  scan();
}
