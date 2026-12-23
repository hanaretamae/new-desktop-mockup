// Draws the stages of session.js over the desktop: firmware, start, sign-in,
// lock screen and the way out. The wallpaper behind them is the desktop's own.
import { avatarUrl } from "./avatars.js";
import { MAKER_NAME, makerMark, osName, shorthornMark } from "./brand.js";
import { getLanguage, t } from "./i18n.js";
import { svgIcon } from "./icons.js";
import { OS_BUILD, OS_NAME, STAGES, USERS, acceptsPassword, act, advance, restoreSession, userById } from "./session.js";
import { slabExit, slabFlight, slabLean, slabTurn, slabTurns } from "./slab.js";

const STORAGE_KEY = "new-desktop-mockup/session-v1";
const FADE_MS = 600;
const FLIGHT_MS = 1050;
const EXIT_MS = 1250;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
let layer = null;
let options = null;
let session = null;
let timer = 0;
let revealed = false; // the lock screen asks for the password
let picked = null; // the user whose slab has left the tiles of the sign-in screen
let pointer = null; // where the mouse is on the screen
let leaning = 0; // the running frame of lean()

function load() {
  try {
    return restoreSession(JSON.parse(window.sessionStorage.getItem(STORAGE_KEY)));
  } catch {
    return restoreSession(null);
  }
}

function save() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Only decides where a reload goes on.
  }
}

export const currentUser = () => userById(session?.userId);
export const isDesktopShown = () => session?.stage === "desktop";
export const isLocked = () => session?.stage === "lock";

export function sessionAction(action) {
  go(act(session, action));
}

function go(next) {
  if (next === session) return;
  const previous = session.stage;
  session = next;
  revealed = false;
  save();
  options.onStage(session.stage, previous, Boolean(session.returning));
  draw();
}

// ---------- Markup ----------

export function avatarMarkup(user) {
  return `<span class="user-avatar" style="--picture:${avatarUrl(user.id)}" aria-hidden="true"></span>`;
}

function passwordMarkup(user) {
  if (user.open) return `<form class="session-form" data-session-form><button class="session-enter is-wide" type="submit">${t("Sign in")}</button></form>`;
  // No type="password": browsers would offer to save it.
  return `<form class="session-form" data-session-form autocomplete="off">
    <input class="session-password" type="text" name="mock-pass" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64" placeholder="${t("Password")}" aria-label="${t("Password")}">
    <button class="session-show" type="button" data-session-action="showPassword" aria-pressed="false" aria-label="${t("Show password")}" title="${t("Show password")}">${svgIcon("eye")}</button>
    <button class="session-enter" type="submit" aria-label="${t("Sign in")}">${svgIcon("arrowRight")}</button>
    <p class="session-note" role="status">${t("Any password works in this mockup.")}</p></form>`;
}

const powerMarkup = () => `<div class="session-power">
  <button class="session-round" type="button" data-session-action="shutdown"><i>${svgIcon("power")}</i><span>${t("Shut down")}</span></button>
  <button class="session-round" type="button" data-session-action="restart"><i>${svgIcon("restart")}</i><span>${t("Restart")}</span></button></div>`;

// The lock screen asks who locked it; everyone else is a button away.
const switchMarkup = () => `<div class="session-power session-switch"><button class="session-round" type="button" data-session-action="switchUser"><i>${svgIcon("users")}</i><span>${t("Switch user")}</span></button></div>`;

const brandMarkup = () => `<p class="session-brand">${shorthornMark()}<span>${osName()}<small>${t("Evaluation copy")} ${OS_BUILD}</small></span></p>`;
const busyMarkup = (text) => `<div class="session-busy" role="status"><i class="session-spinner" aria-hidden="true"></i><p>${text}</p></div>`;

const CLOCK = '<div class="session-clock" data-session-clock></div>';

// The picture as a card, as on the shelf, and beside it the name and the
// field, halfway up the picture.
const passMarkup = (user) => `<div class="session-pass">
  <div class="session-slab" aria-hidden="true"><div class="slab-turn"><div class="slab-sway" style="--picture:${avatarUrl(user.id)}">
    <i class="slab-back"></i><i class="slab-face"></i></div></div></div>
  <div class="session-who"><div class="session-name"><strong>${t(user.name)}</strong><p></p></div>${passwordMarkup(user)}</div></div>`;

// The users wait on a shelf at the bottom, all facing the front. The one who is asked for the password is not on it.
const tileMarkup = (user) => `<button class="session-user" type="button" tabindex="${user === currentUser() ? 0 : -1}" data-session-user="${user.id}"><span class="shelf-face">${avatarMarkup(user)}</span><span class="session-user-name">${t(user.name)}</span></button>`;
const shelfMarkup = () => `<div class="session-shelf" role="group" tabindex="-1" aria-label="${t("Choose a user")}">${USERS.map(tileMarkup).join("")}</div>`;

const VIEWS = {
  off: () => `<button class="session-switch-on" type="button" data-session-action="power">${svgIcon("power")}<span>${t("Press to turn on")}</span></button>
    <div class="session-options">${options.choices().map(({ id, icon, label, value }) => `<button type="button" data-session-choice="${id}" aria-label="${value ? `${label}: ${value}` : label}" title="${label}">${svgIcon(icon)}<span>${value ?? label}</span></button>`).join("")}</div>`,
  firmware: () => `<div class="session-firmware" data-session-skip>${makerMark()}<strong>${MAKER_NAME}</strong><small>UEFI BIOS</small><p><kbd>F2</kbd> ${t("Setup")}<kbd>F12</kbd> ${t("Boot menu")}</p></div>`,
  boot: () => `<div class="session-boot" data-session-skip role="status" aria-label="${t("Starting {name}", { name: OS_NAME })}">${shorthornMark()}<p>${osName()}</p><i class="session-spinner" aria-hidden="true"></i></div>`,
  login: () => `${CLOCK}${brandMarkup()}${shelfMarkup()}${powerMarkup()}`,
  // Only drawn if there is no sign-in screen to stay on
  welcome: () => `${CLOCK}${brandMarkup()}${passMarkup(currentUser())}`,
  lock: () => `${CLOCK}<p class="session-hint" data-session-reveal>${svgIcon("lock")} ${t("Click or press any key to unlock")}</p>
    <div class="session-unlock" inert>${passMarkup(currentUser())}${switchMarkup()}${powerMarkup()}</div>`,
  logout: () => busyMarkup(t("Logging out…")),
  shutdown: () => busyMarkup(t("Shutting down…")),
  restart: () => busyMarkup(t("Restarting…")),
};

// ---------- Drawing ----------

function tickClock() {
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const now = new Date();
  for (const clock of layer.querySelectorAll("[data-session-clock]")) {
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    const date = now.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" });
    if (clock.dataset.shown === time + date) continue;
    clock.dataset.shown = time + date;
    clock.innerHTML = `<strong>${time}</strong><span>${date}</span>`;
  }
}

const shownStage = () => layer.querySelector(".session-stage:not(.is-leaving)");

function focusField() {
  shownStage()?.querySelector(".session-pass:not(.is-returning) :is(input, .session-enter)")?.focus({ preventScroll: true });
}

// While someone is asked for the password the wallpaper is out of focus.
function focusWallpaper() {
  const asking = Boolean(picked) || session.stage === "welcome" || (isLocked() && revealed);
  layer.classList.toggle("is-asking", asking);
}

function draw() {
  const { stage } = session;
  window.clearTimeout(timer);
  const calm = options.reduced();
  // What was open on the lock screen stays so while it fades.
  if (layer.classList.contains("is-revealed")) shownStage()?.classList.add("was-revealed");
  layer.classList.remove("is-revealed");
  // Welcome is said on the sign-in screen itself.
  const staying = stage === "welcome" ? shownStage()?.querySelector(".session-pass") : null;
  let leaving = FADE_MS;
  for (const old of staying ? [] : layer.querySelectorAll(".session-stage")) {
    if (old.classList.contains("is-leaving")) continue;
    const flying = stage === "desktop" && !calm && old.querySelector(".session-pass");
    if (flying) {
      flyAway(old);
      leaving = EXIT_MS;
    }
    old.classList.add("is-leaving");
    old.inert = true;
    window.setTimeout(() => old.remove(), calm ? 0 : leaving);
  }
  if (stage !== "welcome") picked = null;
  // The first stage is simply there; later ones fade in.
  const first = !options.root.dataset.session;
  options.root.dataset.session = stage;
  const away = stage !== "desktop";
  layer.hidden = false;
  focusWallpaper();
  // What lies under the layer cannot be reached while it is up.
  for (const part of options.root.children) {
    if (part !== layer && !part.matches(options.keep)) part.inert = away;
  }
  if (staying) welcome(staying, calm);
  else if (away) {
    const view = document.createElement("section");
    view.className = `session-stage session-stage-${stage}${first ? " is-first" : ""}`;
    view.innerHTML = VIEWS[stage]();
    layer.append(view);
    if (stage === "welcome") lean();
    tickClock();
    if (stage === "login") view.querySelector(".session-shelf").focus({ preventScroll: true });
    else view.querySelector(".session-switch-on")?.focus({ preventScroll: true });
  } else {
    window.setTimeout(() => {
      if (isDesktopShown()) layer.hidden = true;
    }, calm ? 0 : leaving);
  }
  if (STAGES[stage].next) timer = window.setTimeout(() => go(advance(session)), STAGES[stage].after);
}

// ---------- The slab ----------

// Where an element lies at rest, not raised by the pointer
function flatRect(element) {
  const rect = { left: 0, top: 0, width: element.offsetWidth, height: element.offsetHeight };
  for (let part = element; part && part !== layer; part = part.offsetParent) {
    rect.left += part.offsetLeft;
    rect.top += part.offsetTop;
  }
  return rect;
}

// The card beside the password sways by itself and follows the pointer.
function lean(after = FLIGHT_MS * 0.8) {
  window.cancelAnimationFrame(leaning);
  const slab = shownStage()?.querySelector(".session-pass:not(.is-returning) .session-slab");
  if (!slab || options.reduced()) return;
  const sway = slab.querySelector(".slab-sway");
  const start = performance.now() + after;
  const now = { turn: 0, nod: 0 };
  let last = performance.now();
  const step = (time) => {
    if (!slab.isConnected || layer.hidden) return;
    leaning = window.requestAnimationFrame(step);
    const box = slab.getBoundingClientRect();
    const x = pointer ? ((pointer.x - box.left) / box.width) * 2 - 1 : 2;
    const y = pointer ? ((pointer.y - box.top) / box.height) * 2 - 1 : 2;
    const over = time > start && Math.abs(x) <= 1 && Math.abs(y) <= 1;
    const goal = slabLean(Math.max(0, time - start) / 1000, over ? { x, y } : null);
    // Gently into the new position, whatever the frame rate
    const part = 1 - Math.exp(-Math.max(0, time - last) / (over ? 130 : 420));
    last = time;
    for (const axis of ["turn", "nod"]) now[axis] += (goal[axis] - now[axis]) * part;
    sway.style.transform = `rotateX(${now.nod.toFixed(2)}deg) rotateY(${now.turn.toFixed(2)}deg)`;
    sway.style.setProperty("--light", `${(50 + now.turn * 2 - now.nod).toFixed(1)}%`);
  };
  leaning = window.requestAnimationFrame(step);
}

// A picture on the shelf gives way where the pointer is, like the card above.
// The style sheet uses the angles only while the pointer is over the tile.
function tiltTile(tile) {
  if (options.reduced()) return;
  const { left, top, width, height } = flatRect(tile.querySelector(".user-avatar"));
  const across = (value, start, length) => Math.max(-1, Math.min(1, ((value - start) / length) * 2 - 1));
  const { turn, nod } = slabLean(0, { x: across(pointer.x, left, width), y: across(pointer.y, top, height) });
  tile.style.setProperty("--turn", `${turn.toFixed(1)}deg`);
  tile.style.setProperty("--nod", `${nod.toFixed(1)}deg`);
}

// The slab flies from `tile` (a rectangle) to its place, turning once, and the
// password sweeps out from behind it.
function flyIn(pass, tile) {
  lean();
  const slab = pass.querySelector(".session-slab");
  if (options.reduced()) return;
  const timing = { duration: FLIGHT_MS, fill: "backwards" };
  slab.animate(slabFlight(tile, slab.getBoundingClientRect()), timing);
  slab.querySelector(".slab-turn").animate(slabTurn(), timing);
  pass.querySelector(".session-who").animate(
    [
      { opacity: 0, transform: "translateX(-170px)", filter: "blur(12px)" },
      { opacity: 1, transform: "translateX(10px)", filter: "blur(0px)", offset: 0.62, easing: "ease-in-out" },
      { opacity: 1, transform: "none", filter: "blur(0px)" },
    ],
    { duration: 640, delay: 640, fill: "backwards", easing: EASE },
  );
}

// On the lock screen the user is there at once: picture and field rise together.
function comeUp(pass) {
  lean(0);
  if (options.reduced()) return;
  const timing = { duration: 620, fill: "backwards", easing: EASE };
  pass.querySelector(".session-slab").animate([{ opacity: 0, transform: "translateY(46px) scale(0.86)" }, { opacity: 1, transform: "none" }], timing);
  pass.querySelector(".session-who").animate([{ opacity: 0, transform: "translateY(34px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0px)" }], { ...timing, delay: 90 });
}

// The card can be turned by dragging it, about the axis across the drag. Let go
// in a hurry it goes on that way for a few turns before it faces the user again.
const DRAG_SLACK = 4;
let drag = null;

function turnCard(card, axis, from, to, timing) {
  const pose = (angle) => ({ transform: axis === "x" ? `rotateY(${angle}deg)` : `rotateX(${-angle}deg)` });
  return card.animate([pose(from), pose(to)], { fill: "forwards", ...timing });
}

function grabCard(event) {
  const slab = event.target.closest(".session-slab");
  if (!slab || event.button !== 0 || drag || options.reduced()) return;
  drag = { slab, card: slab.querySelector(".slab-turn"), id: event.pointerId, x: event.clientX, y: event.clientY, axis: "", way: 0, speed: 0, at: event.timeStamp, hold: null };
  slab.setPointerCapture(event.pointerId);
}

function dragCard(event) {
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
  // Half a turn for a drag as long as the card is wide
  drag.angle = (way / drag.slab.offsetWidth) * 180;
  drag.hold = turnCard(drag.card, drag.axis, drag.angle, drag.angle, { duration: 1 });
}

function letCardGo(event) {
  if (drag?.id !== event.pointerId) return;
  const { slab, card, axis, angle, speed, at, hold } = drag;
  drag = null;
  slab.classList.remove("is-dragged");
  if (!axis) return;
  // Held still before letting go, it is not flung.
  const turns = event.type === "pointercancel" || event.timeStamp - at > 80 ? 0 : slabTurns(speed);
  // Back to the front it can see, or on through whole turns
  const rest = turns ? turns * 360 : Math.round(angle / 360) * 360;
  const back = turnCard(card, axis, angle, rest, { fill: "none", duration: 700 + Math.abs(turns) * 260, easing: turns ? "cubic-bezier(0.12, 0.6, 0.2, 1)" : "cubic-bezier(0.3, 1.3, 0.5, 1)" });
  hold.cancel();
  return back;
}

// The tiles that stay close the gap or make room.
function shiftTiles(change) {
  const tiles = [...shownStage().querySelectorAll(".session-user")];
  const before = tiles.map((tile) => tile.offsetLeft);
  change();
  if (options.reduced()) return;
  tiles.forEach((tile, index) => {
    const x = before[index] - tile.offsetLeft;
    if (x && tile.offsetWidth) tile.animate([{ translate: `${x}px 0` }, { translate: "0 0" }], { duration: 420, easing: EASE });
  });
}

function pickUser(id) {
  if (id === picked) return focusField();
  putBack();
  picked = id;
  session = { ...session, userId: userById(id).id };
  save();
  const view = shownStage();
  const tile = view.querySelector(`[data-session-user="${id}"]`);
  const from = flatRect(tile.querySelector(".user-avatar"));
  shiftTiles(() => tile.classList.add("is-away"));
  view.insertAdjacentHTML("beforeend", passMarkup(currentUser()));
  flyIn(view.lastElementChild, from);
  focusWallpaper();
  focusField();
  return undefined;
}

// The slab returns to its tile.
function putBack(focus = false) {
  if (!picked) return;
  const view = shownStage();
  const tile = view.querySelector(`[data-session-user="${picked}"]`);
  const pass = view.querySelector(".session-pass:not(.is-returning)");
  picked = null;
  focusWallpaper();
  shiftTiles(() => tile.classList.remove("is-away"));
  for (const other of view.querySelectorAll(".session-user")) other.tabIndex = other === tile ? 0 : -1;
  // The shelf, so that no user looks chosen; the arrow keys go on from here.
  if (focus) view.querySelector(".session-shelf").focus({ preventScroll: true });
  if (options.reduced()) return pass.remove();
  pass.classList.add("is-returning");
  pass.inert = true;
  const picture = tile.querySelector(".user-avatar");
  const slab = pass.querySelector(".session-slab");
  // Measured at rest: the slab may still be on its way in.
  for (const animation of pass.getAnimations({ subtree: true })) if (!(animation instanceof CSSAnimation)) animation.cancel();
  const timing = { duration: 560, direction: "reverse", fill: "both", easing: "ease-in-out" };
  const free = slabFlight(flatRect(picture), slab.getBoundingClientRect());
  picture.style.visibility = "hidden";
  pass.querySelector(".session-who").animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(-60px)", filter: "blur(8px)" }], { duration: 180, fill: "forwards", easing: "ease-in" });
  slab.querySelector(".slab-turn").animate(slabTurn(), timing);
  const done = () => {
    pass.remove();
    picture.style.visibility = "";
  };
  slab.animate(free, timing).finished.then(done, done);
  return undefined;
}

// The question makes way for the greeting; the picture stays where it is.
function welcome(pass, calm) {
  const form = pass.querySelector("form");
  pass.querySelector(".session-name p").textContent = t("Welcome");
  pass.classList.add("is-welcome");
  pass.inert = true;
  if (!calm) form.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards", easing: "ease-out" });
}

// Everything leaves on its own: the shelf sinks away one by one, and
// the slab flies to the Control Center, where the user is found from now on.
function flyAway(view) {
  view.classList.add("is-flying");
  view.querySelectorAll(".session-user:not(.is-away)").forEach((part, index) => {
    part.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(150px)" }], { duration: 340, delay: index * 50, fill: "both", easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" });
  });
  view.querySelector(".session-who").animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(24px)", filter: "blur(6px)" }], { duration: 220, fill: "forwards", easing: "ease-in" });
  const slab = view.querySelector(".session-slab");
  const from = slab.getBoundingClientRect();
  const button = options.root.querySelector("#control-center-button").getBoundingClientRect();
  const { flight, turn } = slabExit({
    x: button.left + button.width / 2 - (from.left + from.width / 2),
    y: button.top + button.height / 2 - (from.top + from.height / 2),
    size: 26 / from.width,
  });
  const timing = { duration: EXIT_MS - 60, fill: "forwards" };
  slab.animate(flight, timing);
  slab.querySelector(".slab-turn").animate(turn, timing);
}

// After a choice on the power screen, or a change of the language
export function redrawPowerScreen() {
  const view = layer?.querySelector(".session-stage-off:not(.is-leaving)");
  if (!view) return;
  const chosen = document.activeElement?.dataset.sessionChoice;
  view.innerHTML = VIEWS.off();
  view.querySelector(chosen ? `[data-session-choice="${chosen}"]` : ".session-switch-on").focus({ preventScroll: true });
}

export function setLockRevealed(on) {
  if (!isLocked() || revealed === on) return;
  revealed = on;
  const view = layer.querySelector(".session-stage-lock:not(.is-leaving)");
  layer.classList.toggle("is-revealed", on);
  focusWallpaper();
  view.querySelector(".session-unlock").inert = !on;
  if (on) {
    comeUp(view.querySelector(".session-pass"));
    focusWallpaper();
    focusField();
  } else view.querySelector("form").reset();
}

function showPassword(form) {
  const shown = form.classList.toggle("is-shown");
  form.querySelector(".session-show").setAttribute("aria-pressed", String(shown));
  form.querySelector("input").focus({ preventScroll: true });
}

function submit(form) {
  const input = form.querySelector("input");
  if (!acceptsPassword(currentUser(), input?.value || "")) {
    form.querySelector(".session-note").textContent = t("Enter a password. Anything will do.");
    if (!options.reduced()) form.animate([0, -9, 8, -5, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380 });
    input.focus();
    options.onRefuse();
    return;
  }
  sessionAction(isLocked() ? "unlock" : "signIn");
}

// ---------- Input ----------

// The desktop's shortcuts rest while a stage is up, so keys end here.
function onKey(event) {
  if (isDesktopShown()) return;
  event.stopImmediatePropagation();
  if (event.type !== "keydown") return;
  const { stage } = session;
  const plain = !event.metaKey && !event.ctrlKey && !event.altKey;
  if ((stage === "firmware" || stage === "boot") && ["Enter", " ", "Escape"].includes(event.key)) {
    event.preventDefault();
    sessionAction("skip");
  } else if (stage === "lock") {
    if (event.key === "Escape") setLockRevealed(false);
    // The key itself is typed into the field that just got the focus.
    else if (!revealed && plain && !["Tab", "Shift"].includes(event.key)) {
      if (event.key === "Enter" || event.key === " ") event.preventDefault();
      setLockRevealed(true);
    }
  } else if (stage === "login" && event.key === "Escape") {
    putBack(true);
  } else if (stage === "login" && !event.target.closest?.(".session-pass, .session-power")) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const tiles = [...shownStage().querySelectorAll(".session-user:not(.is-away)")];
    const from = tiles.indexOf(event.target.closest?.("[data-session-user]"));
    // The first press only shows where one is.
    const next = from < 0 ? tiles.find((tile) => tile.tabIndex === 0) || tiles[0] : tiles[(from + step + tiles.length) % tiles.length];
    for (const tile of tiles) tile.tabIndex = tile === next ? 0 : -1;
    next.focus({ preventScroll: true });
  }
}

// settings: root (#app), layer, reduced(), keep (selector of the parts that
// stay usable), onStage(stage, previous, returning), choices() and
// choose(id, button) for the options on the power screen.
export function installSession(settings) {
  options = settings;
  layer = settings.layer;
  session = load();
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("keyup", onKey, true);
  layer.addEventListener("click", (event) => {
    const action = event.target.closest("[data-session-action]")?.dataset.sessionAction;
    const user = event.target.closest("[data-session-user]")?.dataset.sessionUser;
    const choice = event.target.closest("[data-session-choice]");
    if (choice) options.choose(choice.dataset.sessionChoice, choice);
    else if (action === "showPassword") showPassword(event.target.closest("form"));
    else if (action) sessionAction(action);
    else if (user) pickUser(user);
    else if (session.stage === "login" && !event.target.closest(".session-pass, .session-shelf, .session-power")) putBack(true);
    else if (event.target.closest(".session-stage-firmware, .session-stage-boot")) sessionAction("skip");
    else if (isLocked() && !revealed) setLockRevealed(true);
    else if (isLocked() && !event.target.closest(".session-pass, .session-shelf, .session-power")) setLockRevealed(false);
  });
  layer.addEventListener("pointermove", (event) => {
    pointer = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY };
    const tile = pointer && event.target.closest("[data-session-user]");
    if (tile) tiltTile(tile);
  });
  layer.addEventListener("pointerdown", grabCard);
  // The password keeps the focus.
  layer.addEventListener("mousedown", (event) => {
    if (event.target.closest(".session-slab")) event.preventDefault();
  });
  layer.addEventListener("pointermove", dragCard);
  for (const type of ["pointerup", "pointercancel"]) layer.addEventListener(type, letCardGo);
  document.addEventListener("pointerleave", () => {
    pointer = null;
  });
  layer.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(event.target);
  });
  window.setInterval(tickClock, 1000);
  options.onStage(session.stage, null);
  draw();
}
