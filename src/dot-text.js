// Text without smooth edges, in whatever font a design has (Settings › Appearance › Bitmap text).
// An SVG filter makes every pixel of a letter either full or empty. It would do the same to a
// surface or a shadow, so each piece of text gets a <dot-text> of its own around it that has neither.
// How much of a pixel a letter covers is only known together with how opaque its colour is, so there
// is a filter for every step of that.

const STEPS = 20;
const CELLS = 100;
// A pixel covered by this much is full.
const COVERED = 0.42;
// Pictures of type, fields to write in, the firmware, and the game, which draws its own letters
const ELSEWHERE = "svg, script, style, textarea, select, [contenteditable], .os-name, .firmware-setup, .session-firmware, .boot-menu, [data-app-id=burger] .window-body";
const PRESSED = "button, a, li, label, tr, [role], [tabindex]";
const LOOK = ["class", "data-theme", "data-visual-set", "aria-selected", "aria-checked", "aria-disabled", "disabled"];

// How opaque a computed colour is
export function opacityOf(color) {
  if (color === "transparent") return 0;
  const last = color.match(/\/\s*([\d.e-]+)(%?)\s*\)$/) ?? color.match(/^rgba\((?:[^,]+,){3}\s*([\d.e-]+)(%?)\s*\)$/);
  return last ? Number(last[1]) / (last[2] ? 100 : 1) : 1;
}

export const opacityStep = (color) => Math.max(0, Math.ceil(opacityOf(color) * STEPS - 0.001));

export function dotFilters() {
  return Array.from({ length: STEPS }, (_, at) => {
    const opacity = (at + 1) / STEPS;
    const values = Array.from({ length: CELLS }, (_, cell) => ((cell + 0.5) / CELLS >= opacity * COVERED ? opacity : 0));
    return `<filter id="dot-text-${at + 1}" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="discrete" tableValues="${values.join(" ")}"/></feComponentTransfer></filter>`;
  }).join("");
}

// `set(on)` sets the text below `root` in dots, also what comes later, or takes it back.
export function installDotText(root) {
  let on = false;
  const moving = new Set();

  const paint = (pieces) => {
    // All is read before anything is written, so that styles are worked out once.
    const steps = pieces.map((piece) => opacityStep(getComputedStyle(piece).color));
    pieces.forEach((piece, at) => {
      const filter = steps[at] ? `url(#dot-text-${steps[at]})` : "";
      if (piece.dataset.step === String(steps[at])) return;
      piece.dataset.step = steps[at];
      piece.style.filter = filter;
    });
  };
  const piecesIn = (element) => (element.localName === "dot-text" ? [element] : [...element.querySelectorAll("dot-text")]);

  const wrap = (node) => {
    const texts = [];
    if (node.nodeType === 3) texts.push(node);
    else if (node.nodeType === 1) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) texts.push(walker.currentNode);
    }
    return texts.filter((text) => text.data.trim() && text.parentElement && !text.parentElement.closest(`dot-text, ${ELSEWHERE}`)).map((text) => {
      const piece = document.createElement("dot-text");
      text.replaceWith(piece);
      piece.append(text);
      return piece;
    });
  };

  const observer = new MutationObserver((changes) => {
    const pieces = new Set();
    const changed = new Set();
    for (const { type, target, addedNodes } of changes) {
      if (type === "attributes") changed.add(target);
      else for (const node of addedNodes) if (node.isConnected) {
        wrap(node).forEach((piece) => pieces.add(piece));
        if (node.nodeType === 1) changed.add(node);
      }
    }
    for (const element of changed) piecesIn(element).forEach((piece) => pieces.add(piece));
    if (pieces.size) paint([...pieces]);
    observer.takeRecords(); // its own
  });

  // A colour that changes little by little is followed until it is there.
  const follow = () => {
    for (const element of moving) {
      if (on && element.isConnected) paint(piecesIn(element));
      else moving.delete(element);
    }
    if (moving.size) requestAnimationFrame(follow);
  };
  const settles = ({ propertyName, target }) => {
    if (propertyName !== "color" || !moving.delete(target) || !on) return;
    paint(piecesIn(target));
  };
  root.addEventListener("transitionrun", ({ propertyName, target }) => {
    if (!on || propertyName !== "color") return;
    if (!moving.size) requestAnimationFrame(follow);
    moving.add(target);
  });
  root.addEventListener("transitionend", settles);
  root.addEventListener("transitioncancel", settles);

  // Under the pointer or with the focus a button may have another colour at once.
  const touched = ({ target }) => {
    const item = on && target.closest?.(PRESSED);
    if (item) paint(piecesIn(item));
  };
  for (const type of ["pointerover", "pointerout", "pointerdown", "pointerup", "focusin", "focusout"]) root.addEventListener(type, touched, { passive: true });

  return {
    set(next) {
      if (next === on) return;
      on = next;
      root.toggleAttribute("data-dot-text", on);
      if (on) {
        paint(wrap(root));
        observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: LOOK });
        return;
      }
      observer.disconnect();
      moving.clear();
      for (const piece of root.querySelectorAll("dot-text")) {
        const parent = piece.parentNode;
        piece.replaceWith(...piece.childNodes);
        parent.normalize();
      }
    },
  };
}
