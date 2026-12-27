// A copy of a part that is on the screen, to be looked at in the Design Gallery. It cannot be used: it takes
// no pointer and no focus, and has none of the names by which the desktop finds the part and what is pressed.

// Data attributes that only the stylesheet asks for
const LOOKS = /^data-(status-zone|status-part|ink|material|island-side|app-glyph|placement)$/;

export const isKept = (name) => !/^(id|for|title|aria-controls|aria-describedby|aria-labelledby)$/.test(name) && (!name.startsWith("data-") || LOOKS.test(name));

export function stillCopy(part, change = () => {}) {
  const copy = part.cloneNode(true);
  change(copy);
  for (const element of [copy, ...copy.querySelectorAll("*")]) {
    for (const { name } of [...element.attributes]) if (!isKept(name) && !element.closest("svg")) element.removeAttribute(name);
  }
  copy.setAttribute("inert", "");
  return copy;
}
