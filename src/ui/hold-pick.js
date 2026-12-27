// Holding an option and dragging to others of its group moves the look of the
// selection along; its glass stays under the pointer (glide.js). The option the pointer is let go over is clicked, so it works
// for every group whose options are picked by a click; let go anywhere else,
// nothing changes. Nor does it when an option is only held for long and let go again.
// A menu opens when its button is held or dragged from, and the
// entry the pointer is let go over is picked; the same goes for a click menu
// while the right button stays down.
import { GLIDE_GROUPS, holdGlide, lie } from "./glide.js";

export const HOLD_MS = 280;
export const LONG_MS = 500; // from here on a press that stays where it is is no click any more
const SLACK = 8; // pixels a press may move and still count as held
const SHAKE = 24; // the same for a quick click with the right button

const GAP = 6; // pixels between two options that still belong to one of them

// Left out: where a click on an item opens something, or where dragging already
// has a meaning.
const MENUS = [".context-menu", ".popover"];
const OTHERS = [".palette-results", ".files-icons, .files-list", ...MENUS];
export const PICK_GROUPS = [...GLIDE_GROUPS.filter(([containers]) => !OTHERS.includes(containers)), [".picture-choice", ".picture-option"]];
// Lists out of which one is chosen too, but whose selection does not go along with the pointer
export const STILL_ITEMS = ".result-row, .mail-row, .cal-cell, .photo-strip button";
// Buttons that open a menu, and what is in one
export const MENU_BUTTONS = '.select-button, [data-app-menu], [data-status-app-menu], [data-gallery-menu], [data-popover-action="power"]';
// Dragging from this one moves the window, so it has to be held.
const MOVES = ".window .window-app-button";
const ENTRIES = ":is(.context-menu, .popover) .menu-item:not(.option-list *), .power-item";

const EDGE = 36; // pixels at the ends of a list in which it scrolls
const FASTEST = 900; // pixels in a second

// How fast a list from `start` to `end` scrolls while the pointer is at `at`: the
// closer to the end, or the farther beyond it, the faster; negative is back.
export function edgeSpeed(at, start, end) {
  const zone = Math.min(EDGE, (end - start) / 4);
  const depth = at > end - zone ? at - (end - zone) : at < start + zone ? at - (start + zone) : 0;
  const share = Math.min(1, Math.abs(depth) / zone);
  return depth ? Math.sign(depth) * FASTEST * share * share : 0;
}

// The one of `boxes` that is nearest to a point; -1 without any within `reach`
export function nearest(boxes, x, y, reach = Infinity) {
  let best = -1;
  let least = reach;
  boxes.forEach(({ left, top, right, bottom }, index) => {
    if (right <= left) return;
    const distance = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
    if (distance < least) [best, least] = [index, distance];
  });
  return best;
}

// The one a point beside the options belongs to. Between two that follow each
// other it is the nearer one, however much lies between them, such as a heading
// or a line; elsewhere only one that is close.
export function beside(boxes, x, y) {
  const real = boxes.filter(({ width }) => width);
  const inside = real.some((box, index) => {
    const next = real[index + 1];
    return next && lie(box, next) && x >= Math.min(box.left, next.left) && x <= Math.max(box.right, next.right) && y >= Math.min(box.top, next.top) && y <= Math.max(box.bottom, next.bottom);
  });
  return nearest(boxes, x, y, inside ? Infinity : GAP);
}

// Which option a press ends on: that under the pointer once it has been to another one, and
// where it never left its own that one, unless it was held for long. -1 is none.
export const pickedOption = ({ start, left, at, time }) => (left ? at : time < LONG_MS ? start : -1);

// The click of the browser would land on what was pressed.
function swallowClick() {
  const swallow = (click) => {
    if (!click.isTrusted) return;
    click.preventDefault();
    click.stopImmediatePropagation();
  };
  window.addEventListener("click", swallow, true);
  window.setTimeout(() => window.removeEventListener("click", swallow, true));
}

// `rests(target, forMenu)` says where a press means something else.
export function installHoldPick(root, { rests = () => false } = {}) {
  let hold = null;
  let still = null; // a press on one of STILL_ITEMS
  const buttonOf = (item) => (item.matches("button") ? item : item.querySelector("button"));

  // The group may be drawn again meanwhile, so it is looked up by its place.
  const groupOf = (target) => {
    for (const [containers, items, selected = ".is-active"] of PICK_GROUPS) {
      const item = target.closest(items);
      const container = item?.closest(containers);
      if (!container || !buttonOf(item)?.contains(target)) continue;
      const scope = container.closest(".window") || container.closest("[id]");
      const place = [...scope.querySelectorAll(containers)].indexOf(container);
      return { containers, items: () => [...(scope.querySelectorAll(containers)[place]?.querySelectorAll(items) || [])].filter((other) => !buttonOf(other)?.disabled), selected };
    }
    return null;
  };

  // The option under a point, or the one beside the gap it is in
  // The glass goes on over one that is not available, but it cannot be picked.
  const isClosed = ({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest(":disabled"));
  const optionAt = ({ x, y }) => {
    const items = hold.items();
    const under = document.elementFromPoint(x, y);
    const index = items.findIndex((item) => item.contains(under));
    if (index >= 0 || !under || !items[0]?.closest(hold.containers)?.contains(under)) return index;
    return beside(items.map((item) => item.getBoundingClientRect()), x, y);
  };

  // Only the look of the selection goes along (and glides, see glide.js).
  // Outside the options it is back where it was, as letting go changes nothing.
  const show = (index) => {
    const items = hold.items();
    hold.home ??= items.flatMap((item, at) => (item.matches(hold.selected) ? [at] : []));
    if (index !== hold.index) root.querySelectorAll("button.is-pressed").forEach((button) => button.classList.remove("is-pressed"));
    hold.index = index;
    const shown = index < 0 ? hold.home : [index];
    items.forEach((item, at) => item.classList.toggle(hold.selected.slice(1), shown.includes(at)));
    // Whoever keeps the selection up to date leaves it alone for so long.
    hold.container = items[0]?.closest(hold.containers);
    hold.container?.classList.add("is-picking");
    // The glass stays under the pointer, also between two options.
    holdGlide(items[index], hold.x, hold.y);
  };

  // It goes along from the selected option at once, and from another only when the pointer
  // leaves that one: as long as it stays there nothing would be chosen.
  const follow = () => {
    const index = optionAt(hold);
    if (hold.start === undefined) {
      hold.start = index;
      hold.fromChosen = Boolean(hold.items()[index]?.matches(hold.selected));
    }
    hold.left ||= index !== hold.start;
    if (hold.left || hold.fromChosen) show(index);
  };

  // The entry under a point, or the one beside the gap it is in
  const menuEntry = ({ x, y }) => {
    const under = document.elementFromPoint(x, y);
    const entry = under?.closest(ENTRIES);
    if (entry && !entry.disabled) return entry;
    const menu = under?.closest(MENUS.join(", "));
    if (!menu) return null;
    const entries = entriesOf(menu);
    return entries[beside(entries.map((other) => other.getBoundingClientRect()), x, y)] || null;
  };
  const entriesOf = (menu) => [...menu.querySelectorAll(ENTRIES)].filter((entry) => !entry.disabled && entry.closest(MENUS.join(", ")) === menu);

  // In a menu the look of the selection goes along as well. In a pull-down menu
  // it comes from the chosen option and is back there outside the menu.
  const mark = (entry) => {
    holdGlide(entry, hold.x, hold.y);
    if (entry === hold.entry) return;
    const menu = entry?.closest(MENUS.join(", ")) || null;
    if (menu !== hold.marked?.menu) {
      hold.marked?.home.forEach((home) => home.classList.add("is-active"));
      hold.entry?.classList.toggle("is-active", Boolean(hold.marked?.home.includes(hold.entry)));
      hold.marked = menu && { menu, home: entriesOf(menu).filter((other) => other.matches(".is-active")) };
    }
    hold.entry = entry;
    if (menu) entriesOf(menu).forEach((other) => other.classList.toggle("is-active", other === entry));
    if (entry) entry.focus({ preventScroll: true });
    else if (document.activeElement?.matches(ENTRIES)) document.activeElement.blur();
  };
  const isMenuOpen = () => [...root.querySelectorAll(ENTRIES)].some((entry) => !entry.closest(".gallery-menus") && entry.checkVisibility());

  // At the end of a list that goes on, it scrolls while the pointer stays there, and
  // the look of the selection goes to what comes under the pointer.
  const look = () => (hold.button || hold.menu ? mark(menuEntry(hold)) : follow());
  const listOf = () => {
    let area = hold.items ? hold.items()[0] : (hold.entry || document.elementFromPoint(hold.x, hold.y)?.closest(MENUS.join(", ")));
    while (area && area !== root && !(area.scrollHeight > area.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(area).overflowY))) area = area.parentElement;
    return area === root ? null : area;
  };
  const scroll = (now) => {
    if (!hold?.held) return;
    hold.frame = requestAnimationFrame(scroll);
    const seconds = Math.min(0.05, (now - (hold.now ?? now)) / 1000);
    hold.now = now;
    // Who only holds an option at the end does not want to go anywhere.
    hold.away ||= Math.hypot(hold.x - hold.from.x, hold.y - hold.from.y) > SLACK;
    if (!hold.away) return;
    if (!hold.list?.isConnected) hold.list = listOf();
    if (!hold.list) return;
    const { left, right, top, bottom } = hold.list.getBoundingClientRect();
    const speed = hold.x < left || hold.x > right ? 0 : edgeSpeed(hold.y, top, bottom);
    // The browser keeps whole pixels only, so the rest is kept here.
    hold.rest = speed ? (hold.rest || 0) + speed * seconds : 0;
    const step = Math.trunc(hold.rest);
    if (!step) return;
    hold.rest -= step;
    const before = hold.list.scrollTop;
    hold.list.scrollTop = before + step;
    if (hold.list.scrollTop !== before) look();
  };

  const begin = () => {
    hold.held = true;
    hold.frame = requestAnimationFrame(scroll);
    if (hold.pointerType !== "mouse") root.setPointerCapture?.(hold.id);
    if (hold.button) {
      hold.picked = true;
      // A window or thumbnail does not come along any more.
      window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: hold.id }));
      if (!isMenuOpen()) hold.button.click();
    } else if (hold.menu) mark(menuEntry(hold));
    else follow();
  };

  const end = () => {
    window.clearTimeout(hold?.timer);
    cancelAnimationFrame(hold?.frame);
    if (hold?.home) show(-1);
    hold?.container?.classList.remove("is-picking");
    if (hold?.marked) mark(null);
    holdGlide(null);
    hold = null;
  };

  root.addEventListener("pointerdown", (event) => {
    end();
    const { target, button, isPrimary, clientX: x, clientY: y, pointerId: id, pointerType } = event;
    still = button === 0 && isPrimary && target.closest(STILL_ITEMS) ? { id, since: event.timeStamp } : null;
    if (![0, 2].includes(button) || !isPrimary || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const right = button === 2;
    const opener = right ? null : target.closest(MENU_BUTTONS);
    const menu = right || Boolean(target.closest(ENTRIES));
    const group = opener || menu ? {} : groupOf(target);
    if (!group || rests(target, Boolean(opener || menu))) return;
    hold = { ...group, button: opener, menu, right, x, y, from: { x, y }, id, pointerType, index: -1, held: false, picked: false };
    hold.since = event.timeStamp;
    // In a menu there is nothing else a drag could mean. A finger may scroll.
    if (menu && pointerType === "mouse") begin();
    else hold.timer = window.setTimeout(begin, HOLD_MS);
  }, true);

  window.addEventListener("pointermove", (event) => {
    if (!hold || event.pointerId !== hold.id) return;
    [hold.x, hold.y] = [event.clientX, event.clientY];
    if (!hold.held) {
      if (Math.hypot(hold.x - hold.from.x, hold.y - hold.from.y) <= SLACK) return;
      if (!hold.button || hold.pointerType !== "mouse" || hold.button.matches(MOVES)) {
        end();
        return;
      }
      window.clearTimeout(hold.timer);
      begin();
    }
    if (hold.button || hold.menu) {
      const entry = menuEntry(hold);
      // Along a menu bar the menu of the word under the pointer opens.
      const word = hold.button && document.elementFromPoint(hold.x, hold.y)?.closest(MENU_BUTTONS);
      if (word && word !== hold.button && word.parentElement === hold.button.parentElement) {
        hold.button = word;
        word.click();
      }
      mark(entry);
    } else follow();
  }, true);

  window.addEventListener("pointerup", (event) => {
    if (still?.id === event.pointerId && event.timeStamp - still.since >= LONG_MS) swallowClick();
    still = null;
    if (!hold || event.pointerId !== hold.id) return;
    [hold.x, hold.y] = [event.clientX, event.clientY];
    const open = hold.held && !isClosed(hold);
    const time = event.timeStamp - hold.since;
    if (hold.items && open) follow();
    const option = hold.items && open ? hold.items()[pickedOption({ ...hold, at: optionAt(hold), time })] : null;
    const entry = open && (hold.button || hold.menu) ? menuEntry(hold) : null;
    const last = hold;
    end();
    if (!last.held) return;
    const quick = last.right && time < HOLD_MS;
    const moved = Math.hypot(last.x - last.from.x, last.y - last.from.y) > (quick ? SHAKE : SLACK);
    if (!last.items && !last.picked && !moved) return;
    swallowClick();
    if (entry && moved) entry.click();
    else if (!entry && document.activeElement?.matches(ENTRIES)) document.activeElement.blur();
    if (option) buttonOf(option).click();
  }, true);

  for (const type of ["pointercancel", "blur"]) window.addEventListener(type, (event) => event.isTrusted && (type === "pointercancel" || event.target === window) && end(), true);
  // A finger that holds neither scrolls nor opens the menu of the window.
  root.addEventListener("touchmove", (event) => hold?.held && event.preventDefault(), { passive: false });
  root.addEventListener("contextmenu", (event) => {
    if (!hold?.held || hold.right) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}
