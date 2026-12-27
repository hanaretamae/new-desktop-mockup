// A picture that is a thing: a card of glass with a cover or a person on it. It
// leans away under the pointer, whose light falls on it (light.js), sways by itself while its attribute `swaying` is
// set, can be turned round by dragging, and flung it spins a few times before it
// faces the front again. With another picture it turns round once. The angles are
// in slab.js; the look is `picture-card` in the style sheet.
// The set in use decides (--card-moves) whether it is such a thing at all, or a plain
// picture that stays as it is. With --card-block it is
// a thick block of clear glass: the picture lies at its back, below a shallow dome from rim to rim.
import { slabLean, slabTurns } from "./slab.js";
import { escapeText } from "./text.js";

const DRAG_SLACK = 4;
const AWAY_MS = 170; // until a card that gets another picture is seen from its edge
const FRONT_MS = 760;

// The glass over a picture, from the back to the front: the edges of its round side, which draw in a little towards
// the front in a curve, and the dome on top. `--at` is how far to the front, from -0.5 to 0.5, `--in` how much they
// have drawn in, from 0 to 1.
const glassSides = (layers = 24) => Array.from({ length: layers }, (_, index) => {
  const front = (index + 0.5) / layers;
  return `<i class="glass-layer" style="--at:${(front - 0.5).toFixed(3)};--in:${(1 - Math.sqrt(1 - front ** 2)).toFixed(3)}"></i>`;
}).join("");

// The dome alone, for a picture that only faces the front, as the covers in Music. It is there only where
// --card-block is 1.
export const GLASS_COVER = '<i class="glass-cover"></i>';
// What makes a small picture such a block, laid over it: fewer edges are enough there.
export const SMALL_BLOCK = `${glassSides(12)}${GLASS_COVER}`;

export const pictureCard = (picture, { className = "", swaying = false, attrs = "" } = {}) =>
  `<picture-card class="picture-card ${escapeText(className)}" ${attrs} ${swaying ? "swaying" : ""} aria-hidden="true"><div class="slab-turn"><div class="slab-sway" style="--picture:${picture}"><i class="slab-back"></i><i class="slab-face"></i></div></div></picture-card>`;

// Turns about the axis across the drag
function turnCard(card, axis, from, to, timing) {
  const pose = (angle) => ({ transform: axis === "x" ? `rotateY(${angle}deg)` : `rotateX(${-angle}deg)` });
  return card.animate([pose(from), pose(to)], { fill: "forwards", ...timing });
}

export function installPictureCards(root, { reduced }) {
  const lies = (card) => card.classList.contains("is-still") || reduced(card);
  const shown = new Set();
  let pointer = null; // where the mouse is, and the card it is over
  let drag = null;
  let before = 0;
  let asked = 0;

  const tick = (now) => {
    asked = 0;
    const passed = Math.min(100, now - before);
    before = now;
    let busy = false;
    for (const card of shown) busy = card.step(passed) || busy;
    if (busy) wake();
  };
  const wake = () => {
    if (asked) return;
    if (performance.now() - before > 100) before = performance.now();
    asked = requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) shown.add(target);
      else shown.delete(target);
    }
    wake();
  });

  window.customElements.define("picture-card", class extends HTMLElement {
    static observedAttributes = ["swaying"];
    angles = { turn: 0, nod: 0 };
    swayed = 0; // milliseconds
    most = 1; // how far it leans, times the usual

    connectedCallback() {
      const style = getComputedStyle(this);
      this.classList.toggle("is-still", style.getPropertyValue("--card-moves").trim() === "0");
      if (style.getPropertyValue("--card-block").trim() === "1" && !this.classList.contains("is-block")) {
        this.classList.add("is-block");
        const face = this.querySelector(".slab-face");
        face.insertAdjacentHTML("beforebegin", glassSides());
        face.insertAdjacentHTML("afterbegin", GLASS_COVER);
      }
      const most = parseFloat(style.getPropertyValue("--card-lean"));
      this.most = Number.isFinite(most) ? most : 1;
      seen.observe(this);
    }

    disconnectedCallback() {
      seen.unobserve(this);
      shown.delete(this);
    }

    attributeChangedCallback() {
      wake();
    }

    // Sways from now on, but first keeps still for a while
    sway(after = 0) {
      this.swayed = -after;
      this.setAttribute("swaying", "");
    }

    // One moment; false once it is at rest
    step(passed) {
      if (lies(this)) {
        this.lean({ turn: 0, nod: 0 });
        return false;
      }
      const swaying = this.hasAttribute("swaying");
      if (swaying) this.swayed += passed;
      const over = pointer?.card === this && this.swayed >= 0;
      let goal = swaying ? slabLean(Math.max(0, this.swayed) / 1000) : { turn: 0, nod: 0 };
      if (over) {
        const { left, top, width, height } = this.getBoundingClientRect();
        const across = (value, start, length) => Math.max(-1, Math.min(1, ((value - start) / length) * 2 - 1));
        goal = slabLean(0, { x: across(pointer.x, left, width), y: across(pointer.y, top, height) });
      }
      goal = { turn: goal.turn * this.most, nod: goal.nod * this.most };
      // Gently into the new position, whatever the frame rate
      const part = 1 - Math.exp(-passed / (over ? 130 : 420));
      const { turn, nod } = this.angles;
      this.lean({ turn: turn + (goal.turn - turn) * part, nod: nod + (goal.nod - nod) * part });
      return swaying || over || Math.abs(goal.turn - turn) + Math.abs(goal.nod - nod) > 0.05;
    }

    lean(angles) {
      this.angles = angles;
      const sway = this.querySelector(".slab-sway");
      sway.style.transform = `rotateX(${angles.nod.toFixed(2)}deg) rotateY(${angles.turn.toFixed(2)}deg)`;
      sway.style.setProperty("--turned", (angles.turn / 27).toFixed(3));
      sway.style.setProperty("--light", `${(50 + angles.turn * 2 - angles.nod).toFixed(1)}%`);
    }

    // Turns round to another picture, which it gets while it is seen from its edge
    async show(picture) {
      const sway = this.querySelector(".slab-sway");
      const old = this.next ?? sway.style.getPropertyValue("--picture");
      if (old === picture) return;
      const turning = this.next !== undefined;
      this.next = picture;
      if (turning) return;
      const card = this.querySelector(".slab-turn");
      const still = lies(this) || !shown.has(this) || drag?.slab === this;
      const away = still ? null : turnCard(card, "x", 0, -90, { duration: AWAY_MS, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" });
      await away?.finished.catch(() => {});
      sway.style.setProperty("--picture", this.next);
      this.next = undefined;
      if (still) return;
      turnCard(card, "x", -90, -360, { fill: "none", duration: FRONT_MS, easing: "cubic-bezier(0.16, 0.7, 0.24, 1)" });
      away.cancel();
    }
  });

  root.addEventListener("pointermove", (event) => {
    const card = event.pointerType === "touch" ? null : event.target.closest?.("picture-card");
    const last = pointer;
    pointer = card ? { x: event.clientX, y: event.clientY, card } : null;
    if (pointer || last) wake();
  });
  document.addEventListener("pointerleave", () => {
    pointer = null;
  });

  root.addEventListener("pointerdown", (event) => {
    const slab = event.target.closest("picture-card");
    if (!slab || event.button !== 0 || event.altKey || event.metaKey || drag || lies(slab)) return;
    drag = { slab, card: slab.querySelector(".slab-turn"), id: event.pointerId, x: event.clientX, y: event.clientY, axis: "", way: 0, speed: 0, at: event.timeStamp, hold: null };
    slab.setPointerCapture(event.pointerId);
  });

  root.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const moved = { x: event.clientX - drag.x, y: event.clientY - drag.y };
    if (!drag.axis) {
      if (Math.hypot(moved.x, moved.y) < DRAG_SLACK) return;
      drag.axis = Math.abs(moved.x) >= Math.abs(moved.y) ? "x" : "y";
      drag.slab.classList.add("is-dragged");
    }
    const way = moved[drag.axis];
    const passed = Math.max(1, event.timeStamp - drag.at);
    drag.speed = drag.speed * 0.4 + ((way - drag.way) / passed) * 0.6;
    Object.assign(drag, { way, at: event.timeStamp });
    drag.hold?.cancel();
    // Half a turn for a drag as long as the card is wide, but small ones are not
    // turned faster than the eye can follow.
    drag.angle = (way / Math.max(120, drag.slab.offsetWidth)) * 180;
    drag.hold = turnCard(drag.card, drag.axis, drag.angle, drag.angle, { duration: 1 });
  });

  for (const type of ["pointerup", "pointercancel"]) {
    root.addEventListener(type, (event) => {
      if (drag?.id !== event.pointerId) return;
      const { slab, card, axis, angle, speed, at, hold } = drag;
      drag = null;
      slab.classList.remove("is-dragged");
      if (!axis) return;
      // Held still before letting go, it is not flung.
      const turns = type === "pointercancel" || event.timeStamp - at > 80 ? 0 : slabTurns(speed);
      // Back to the front it can see, or on through whole turns
      const rest = turns ? turns * 360 : Math.round(angle / 360) * 360;
      turnCard(card, axis, angle, rest, { fill: "none", duration: 700 + Math.abs(turns) * 260, easing: turns ? "cubic-bezier(0.12, 0.6, 0.2, 1)" : "cubic-bezier(0.3, 1.3, 0.5, 1)" });
      hold.cancel();
    });
  }
}
