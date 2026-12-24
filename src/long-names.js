// Names too long for their place. Those of files lose their middle, so that the
// beginning and the kind stay: <middle-name>. Those in a sidebar run past while the
// pointer is over them.

const TAIL = 4; // letters kept before the ending
const letters = (text) => [...text];

// The name with `count` letters in all, the sign of the gap among them. The end
// keeps the ending of a file and a few letters before it.
export function withoutMiddle(name, count) {
  const all = letters(name);
  if (all.length <= count) return name;
  const ending = name.match(/.(\.[^.\s]{1,9})$/)?.[1] || "";
  const tail = Math.min(letters(ending).length + TAIL, Math.floor((count - 1) / 2));
  const head = Math.max(1, count - 1 - tail);
  return `${all.slice(0, head).join("").trimEnd()}…${tail ? all.slice(-tail).join("").trimStart() : ""}`;
}

// The most letters that fit, found by halving. `fits(text)` tries one.
export function fitted(name, fits) {
  if (fits(name)) return name;
  let [low, high] = [2, letters(name).length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(withoutMiddle(name, middle))) low = middle;
    else high = middle - 1;
  }
  return withoutMiddle(name, low);
}

// How long a name runs past, in ms: at an even speed that can be read
export const runTime = (beyond) => 900 + (beyond / 36) * 1000;

export function installLongNames(root, { reduced }) {
  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) target.fit();
  });

  // What is written in it stays whole for the search and for copies; only what is
  // drawn is shortened.
  customElements.define("middle-name", class extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" }).innerHTML = "<slot></slot>";
      this.width = -1;
      sizes.observe(this);
    }

    disconnectedCallback() {
      sizes.unobserve(this);
    }

    fit() {
      if (this.clientWidth === this.width || !this.clientWidth) return;
      this.width = this.clientWidth;
      const name = this.textContent;
      const shown = fitted(name, (text) => {
        this.shadowRoot.textContent = text;
        return this.scrollWidth <= this.clientWidth && this.scrollHeight <= this.clientHeight + 1;
      });
      this.shadowRoot.textContent = shown;
    }
  });

  let running = null; // { row, moves }
  const stop = () => {
    for (const { label, move } of running?.moves || []) {
      const from = getComputedStyle(label).textIndent;
      move.cancel();
      const back = label.animate([{ textIndent: from }, { textIndent: "0px" }], { duration: pace("short"), easing: "ease-out" });
      const rest = () => { if (!running?.moves.some((other) => other.label === label)) label.classList.remove("is-running"); };
      back.finished.then(rest, rest);
    }
    running = null;
  };
  const run = (row) => {
    if (row === running?.row) return;
    stop();
    if (!row || reduced()) return;
    const moves = [...row.querySelectorAll("span, strong")].filter((label) => !label.childElementCount && label.scrollWidth > label.clientWidth + 1).map((label) => {
      const beyond = label.scrollWidth - label.clientWidth + 6;
      const duration = runTime(beyond);
      const rest = 450 / duration;
      label.classList.add("is-running");
      return { label, move: label.animate([{ textIndent: "0px" }, { textIndent: "0px", offset: rest }, { textIndent: `${-beyond}px`, offset: 1 - rest }, { textIndent: `${-beyond}px` }], { duration, iterations: Infinity, direction: "alternate" }) };
    });
    running = { row, moves };
  };
  const rowAt = (target) => target.closest?.("aside :is(.sidebar-row, .note-item, .browser-tab-main)") || null;
  root.addEventListener("pointerover", (event) => event.pointerType !== "touch" && run(rowAt(event.target)));
  root.addEventListener("pointerleave", () => run(null));
  root.addEventListener("focusin", (event) => event.target.matches(":focus-visible") && run(rowAt(event.target)));
  root.addEventListener("focusout", () => run(null));
}
