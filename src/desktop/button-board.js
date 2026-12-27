// Settings › Windows: a title bar whose buttons can be dragged to where they belong, left or
// right of the title, as in KDE Plasma. Below it is the place for those that are left out:
// dragged there a button is taken away, with its name above it, dragged back it returns. The
// title is dragged in the same way, to the left, the middle or the right. All windows follow meanwhile.
import { windowButton } from "../ui/components.js";
import { escapeText } from "../ui/text.js";
import { dropButton, dropTitle, layoutGroups, removeButton, stepButton, stepTitle } from "./window-frame.js";

const SLACK = 4; // pixels a press may move and still be no drag
const REACH = 14; // pixels above and below the bar that still belong to it

const ENDS = ["left", "right", "off"];

// `buttons`: [name, label, icon markup]; `picture`: the icon of an app; `at`: where the title is.
// nameBoard gives the names and what can be done with each.
export function buttonBoard({ layout, label, title, hint, buttons, picture, at }) {
  const items = (names) => names.map((name) => {
    const [, text, icon] = buttons.find(([id]) => id === name);
    return windowButton({ name, content: `${icon}<span class="board-name" aria-hidden="true">${escapeText(text)}</span>`, attrs: { "data-board-button": name } });
  }).join("");
  const [left, right, off] = layoutGroups(layout).map((names) => items(names));
  return `<div class="button-editor" role="group" aria-label="${escapeText(label)}">
    <div class="titlebar button-board" data-title-at="${at}"><div class="window-controls" data-end="left">${left}</div><button class="window-app-button" type="button" data-board-title>${picture}<span class="window-title">${escapeText(title)}</span></button><div class="window-controls" data-end="right">${right}</div></div>
    <div class="button-pool"><div class="button-pool-items" data-end="off">${off}</div><small>${escapeText(hint)}</small></div>
  </div>`;
}

// Puts the buttons of a title bar, or of the board, where the layout has them
export function placeButtons(root, layout) {
  const groups = ENDS.map((end) => root.querySelector(`[data-end="${end}"]`));
  const buttons = new Map(groups.flatMap((group) => [...group.children]).map((button) => [/win-(close|minimize|maximize)/.exec(button.className)[1], button]));
  layoutGroups(layout).forEach((names, index) => {
    const place = names.map((name) => buttons.get(name));
    if (groups[index].children.length !== place.length || place.some((button, at) => groups[index].children[at] !== button)) groups[index].append(...place);
  });
}

const middle = (element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
};

// `layout` and `titleAt`: what is in use; `show`: draws the windows and the boards with a
// change of the frame; `keep`: stores what is shown
export function installButtonBoard(root, { layout, titleAt, frame, show, keep, moves }) {
  const PARTS = "[data-board-button], [data-board-title]";
  let drag = null;
  let dragged = false; // the click after a drag means nothing
  const button = () => drag.board.querySelector(drag.name ? `[data-board-button="${drag.name}"]` : "[data-board-title]");

  // The others glide to where they are now.
  const change = (board, next) => {
    const before = new Map([...board.querySelectorAll(PARTS)].map((item) => [item, middle(item)[0]]));
    show(next);
    if (!moves()) return;
    for (const [item, was] of before) {
      const by = was - middle(item)[0];
      if (by && !(drag && item === button())) item.animate([{ translate: `${by}px` }, { translate: "0px" }], { duration: 160, easing: "ease-out" });
    }
  };

  const hold = (x, y) => {
    const held = button();
    held.style.translate = "";
    const [atX, atY] = middle(held);
    held.style.translate = `${x - drag.grip[0] - atX}px ${y - drag.grip[1] - atY}px`;
  };

  const end = (dropped) => {
    if (!drag) return;
    const { board, was, moved } = drag;
    const held = button();
    held.classList.remove("is-held");
    held.style.translate = "";
    board.classList.remove("is-removing");
    drag = null;
    if (!moved) return;
    if (dropped) keep();
    else change(board, was);
  };

  root.addEventListener("pointerdown", (event) => {
    dragged = false;
    const held = event.target.closest(PARTS);
    if (!held || event.button !== 0) return;
    const [x, y] = middle(held);
    drag = { board: held.closest(".button-editor"), name: held.dataset.boardButton, id: event.pointerId, from: [event.clientX, event.clientY], grip: [event.clientX - x, event.clientY - y], was: frame(), moved: false };
  });

  document.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.board.isConnected) {
      drag = null;
      return;
    }
    if (!drag.moved && Math.hypot(event.clientX - drag.from[0], event.clientY - drag.from[1]) < SLACK) return;
    drag.moved = dragged = true;
    button().classList.add("is-held");
    const bar = drag.board.querySelector(".button-board");
    const box = bar.getBoundingClientRect();
    const { top, bottom } = box;
    if (!drag.name) {
      const place = dropTitle(event.clientX - drag.grip[0], box);
      if (place !== titleAt()) change(drag.board, { titlePlace: place });
      hold(event.clientX, event.clientY);
      return;
    }
    const out = event.clientY < top - REACH || event.clientY > bottom + REACH;
    const others = [...bar.querySelectorAll("[data-board-button]")].filter((item) => item.dataset.boardButton !== drag.name);
    const next = out ? removeButton(layout(), drag.name) : dropButton(layout(), drag.name, event.clientX - drag.grip[0], others.map((item) => [item.dataset.boardButton, middle(item)[0]]), middle(bar)[0]);
    if (next !== layout()) change(drag.board, { buttons: next });
    drag.board.classList.toggle("is-removing", out);
    hold(event.clientX, event.clientY);
  });

  document.addEventListener("pointerup", (event) => drag?.id === event.pointerId && end(true));
  document.addEventListener("pointercancel", (event) => drag?.id === event.pointerId && end(false));

  const turn = (held, next) => {
    const board = held.closest(".button-editor");
    change(board, next);
    keep();
    held.focus();
  };

  // One that is left out returns with a click or Enter too.
  root.addEventListener("click", (event) => {
    const held = !dragged && event.target.closest(".button-pool [data-board-button]");
    if (held) turn(held, { buttons: stepButton(layout(), held.dataset.boardButton, -1) });
  });

  // Escape lets go without a change; the arrow keys move the button or the title that has
  // the focus, Delete takes a button away.
  window.addEventListener("keydown", (event) => {
    if (drag && event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      end(false);
      return;
    }
    const held = event.target.closest?.(PARTS);
    if (!held || drag || event.ctrlKey || event.altKey || event.metaKey) return;
    const name = held.dataset.boardButton;
    const next = !name ? { ArrowLeft: () => stepTitle(titleAt(), -1), ArrowRight: () => stepTitle(titleAt(), 1) }[event.key] : { ArrowLeft: () => stepButton(layout(), name, -1), ArrowRight: () => stepButton(layout(), name, 1), Delete: () => removeButton(layout(), name), Backspace: () => removeButton(layout(), name) }[event.key];
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    turn(held, name ? { buttons: next() } : { titlePlace: next() });
  }, true);
}
