// The scroll bars of the desktop. They lie over the contents and take no room:
// one appears while something scrolls or the pointer moves over an area that
// can, and fades when nothing happens. It grows under the pointer and can be
// dragged; a press beside the knob goes on by a page.

const MIN_KNOB = 32;
const EDGE = 4; // to the ends of the area
const REST_MS = 1100;
// Shelves and the drop bar show by a fade that there is more.
const OWN = ".shelf-scroll, .workspace-drop-bar";
const HOSTS = ".window, .popover, .palette-panel, .clipboard-panel";

// Where the knob is on a track, for `content` px seen through `view` px.
export function knobPlace(content, view, scrolled, track) {
  const length = Math.min(track, Math.max(MIN_KNOB, (track * view) / content));
  const share = content > view ? Math.min(1, Math.max(0, scrolled / (content - view))) : 0;
  return { length, start: (track - length) * share };
}

// How far to scroll when the knob is moved by `distance` px.
export function scrollBy(content, view, track, distance) {
  const { length } = knobPlace(content, view, 0, track);
  return track > length ? (distance / (track - length)) * (content - view) : 0;
}

const AXES = {
  y: { overflow: "overflowY", content: "scrollHeight", view: "clientHeight", scrolled: "scrollTop", point: "clientY" },
  x: { overflow: "overflowX", content: "scrollWidth", view: "clientWidth", scrolled: "scrollLeft", point: "clientX" },
};

// `isAway` says of an area whether it is just leaving, like a sidebar that slides back
// under the page. `leave(element)` of what is returned takes the bars in it away at once.
export function installScrollbars(root, { isAway = () => false } = {}) {
  const canScroll = (element, axis) => {
    if (isAway(element)) return false;
    const { overflow, content, view } = AXES[axis];
    return element[content] > element[view] + 1 && /auto|scroll/.test(getComputedStyle(element)[overflow]);
  };

  const areaAround = (node, axis) => {
    for (let element = node; element && element !== root; element = element.parentElement) {
      if (element.matches(OWN)) return null;
      if (canScroll(element, axis)) return element;
    }
    return null;
  };

  const createBar = (axis) => {
    const { content, view, scrolled, point } = AXES[axis];
    const bar = document.createElement("scroll-bar");
    bar.className = `is-${axis}`;
    bar.setAttribute("aria-hidden", "true");
    const knob = bar.appendChild(document.createElement("i"));
    let area = null;
    let timer = 0;
    let drag = null;
    let track = 0;

    const place = () => {
      const host = bar.parentElement;
      const box = host.getBoundingClientRect();
      const rect = area.getBoundingClientRect();
      // A window that is opening or tilted is drawn smaller than it is.
      const scale = box.width / host.offsetWidth || 1;
      const left = (rect.left - box.left) / scale - host.clientLeft + host.scrollLeft;
      const top = (rect.top - box.top) / scale - host.clientTop + host.scrollTop;
      track = area[view] - 2 * EDGE;
      const { length, start } = knobPlace(area[content], area[view], area[scrolled], track);
      if (axis === "y") Object.assign(bar.style, { left: `${left + area.offsetWidth}px`, top: `${top + EDGE}px`, height: `${track}px` });
      else Object.assign(bar.style, { left: `${left + EDGE}px`, top: `${top + area.offsetHeight}px`, width: `${track}px` });
      knob.style[axis === "y" ? "height" : "width"] = `${length}px`;
      knob.style.translate = axis === "y" ? `0 ${start}px` : `${start}px 0`;
    };

    const hide = () => {
      if (drag || bar.matches(".is-over")) return rest();
      bar.classList.remove("is-shown");
    };

    function rest() {
      window.clearTimeout(timer);
      timer = window.setTimeout(hide, REST_MS);
    }

    const show = (element) => {
      if (drag) return;
      if (element !== area || !bar.isConnected) {
        area = element;
        const own = area.closest(HOSTS);
        (own && own !== area ? own : own?.parentElement || area.parentElement.closest(HOSTS) || root).append(bar);
        // The ink of an app may be its own; popups have that of the system.
        bar.style.color = area.closest(".window") ? getComputedStyle(area).color : "var(--ink)";
        void bar.offsetWidth; // so that it fades in at its new place
      }
      place();
      bar.classList.add("is-shown");
      rest();
    };

    const press = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const box = knob.getBoundingClientRect();
      const [before, after] = axis === "y" ? [box.top, box.bottom] : [box.left, box.right];
      if (event[point] < before || event[point] > after) {
        area.scrollBy({ [axis === "y" ? "top" : "left"]: area[view] * 0.9 * (event[point] < before ? -1 : 1), behavior: "smooth" });
        return;
      }
      drag = { from: event[point], scrolled: area[scrolled] };
      bar.setPointerCapture(event.pointerId);
      bar.classList.add("is-dragged");
    };
    bar.addEventListener("pointermove", (event) => {
      if (drag) area[scrolled] = drag.scrolled + scrollBy(area[content], area[view], track, event[point] - drag.from);
    });
    const letGo = () => {
      drag = null;
      bar.classList.remove("is-dragged");
      rest();
    };
    bar.addEventListener("pointerup", letGo);
    bar.addEventListener("pointercancel", letGo);
    bar.addEventListener("click", (event) => event.stopPropagation());
    bar.addEventListener("wheel", (event) => {
      event.preventDefault();
      event.stopPropagation();
      area.scrollBy({ left: event.deltaX, top: event.deltaY });
    }, { passive: false });

    // The empty part of a shelf can lie over the edge of a window.
    const isOver = ({ target, clientX, clientY }) => {
      if (!bar.matches(".is-shown") || !(bar.contains(target) || target.matches?.(".shelf-scroll"))) return false;
      const { left, right, top, bottom } = bar.getBoundingClientRect();
      return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
    };

    return {
      press: (event) => isOver(event) && press(event),
      point: (event) => bar.classList.toggle("is-over", isOver(event)),
      show,
      leave: (element) => {
        if (!area || !element.contains(area)) return;
        window.clearTimeout(timer);
        drag = null;
        bar.classList.remove("is-shown", "is-over", "is-dragged");
        bar.remove();
      },
      // The contents may have changed since.
      follow: (element) => {
        if (drag) place();
        else if (canScroll(element, axis)) show(element);
      },
    };
  };

  const bars = { y: createBar("y"), x: createBar("x") };
  const seen = new WeakMap();

  // `scroll` does not bubble. It does not say in which direction either.
  root.addEventListener("scroll", (event) => {
    const area = event.target;
    if (!(area instanceof Element) || area.matches(OWN) || area === root) return;
    const last = seen.get(area) || { x: 0, y: 0 };
    seen.set(area, { x: area.scrollLeft, y: area.scrollTop });
    if (area.scrollTop !== last.y) bars.y.follow(area);
    if (area.scrollLeft !== last.x) bars.x.follow(area);
  }, { capture: true, passive: true });

  root.addEventListener("pointerdown", (event) => {
    for (const bar of Object.values(bars)) bar.press(event);
  }, true);

  let frame = 0;
  let under = null;
  root.addEventListener("pointermove", (event) => {
    under = event.buttons ? null : event.target;
    for (const bar of Object.values(bars)) bar.point(event);
    frame ||= window.requestAnimationFrame(() => {
      frame = 0;
      if (!under?.isConnected || under.closest("scroll-bar")) return;
      for (const axis of ["y", "x"]) {
        const area = areaAround(under, axis);
        if (area) bars[axis].show(area);
      }
    });
  }, { passive: true });

  return { leave: (element) => Object.values(bars).forEach((bar) => bar.leave(element)) };
}
