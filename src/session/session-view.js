// Draws the stages of session.js over the desktop: firmware, start, sign-in,
// lock screen and the way out. The wallpaper behind them is the desktop's own.
import { avatarUrl } from "./avatars.js";
import { glassMark, osName, shapeMark, shorthornMark } from "../design/brand.js";
import { classicMark, washMark } from "../design/classic-logo.js";
import { waitRing } from "../ui/components.js";
import { getLanguage, t } from "../i18n.js";
import { bootMenuMarkup, openBootMenu } from "./boot-menu.js";
import { firmwareMarkup, makerLogo, openSetup } from "./firmware-view.js";
import { firmwareSettings, keepsLogo } from "./firmware.js";
import { svgIcon } from "../design/icons.js";
import { beginsAnew, endTimes, OS_BUILD, OS_NAME, STAGES, USERS, acceptsPassword, act, advance, isMachine, isRenewal, restoreSession, shelfUsers, userById, timed } from "./session.js";
import { hasLog, logAt } from "./boot-log.js";
import { milliseconds } from "../ui/pace.js";
import { SMALL_BLOCK, pictureCard } from "../ui/picture-card.js";
import { CLOCK_SHAPE, bands, beams, BOOT_FORMS, faceShapes, pageFoot, pageMarkup, pageStrip } from "./paper-screens.js";
import { areaOf, formOf, hasPanel, screenStyle, screenValues } from "./screen-sets.js";
import { endMarkup, startMarkup, waitMarkup, waitBar } from "./start-panel.js";
import { lightSilk } from "./silk-light.js";
import { blockRise, slabExit, slabFlight, slabLean, slabReturn, slabTurn } from "../ui/slab.js";

const STORAGE_KEY = "new-desktop-mockup/session-v1";
const RENEW_KEY = "new-desktop-mockup/renewing"; // read in index.html
const COVER_MS = 500; // as in styles.css
// A time of the set in use for the screen that is up, in ms
const timeOf = (name, area = areaOf(session.stage)) => milliseconds(screenValues(area)[`screen-${name}`]);
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SPRING = "cubic-bezier(0.38, 1.21, 0.22, 1)"; // as --ease-spring of Pebble
let layer = null;
let options = null;
let session = null;
let timer = 0;
let revealed = false; // the lock screen asks for the password
let picked = null; // the user whose slab has left the tiles of the sign-in screen
let pointer = null; // where the mouse is on the screen
let ownKeys = null; // takes the keys while the setup of the firmware or the boot menu is open

function load() {
  try {
    return restoreSession(JSON.parse(window.sessionStorage.getItem(STORAGE_KEY)));
  } catch {
    return restoreSession(null);
  }
}

function save(kept = session) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
  } catch {
    // Only decides where a reload goes on.
  }
}

export const runningFor = () => Date.now() - (session?.since ?? Date.now());
export const currentUser = () => userById(session?.userId);
export const isDesktopShown = () => session?.stage === "desktop";
export const isBeforeSignIn = () => Boolean(session) && beginsAnew(session);
export const isLocked = () => session?.stage === "lock";
// Started without glass, light and animations (boot-menu.js)
export const isSafeStart = () => Boolean(session?.safe);
// Signing in and the lock screen on a sheet of paper or in plates (paper-screens.js)
const PAGE_FORMS = ["page", "plates"];
const pageForm = (stage) => PAGE_FORMS.find((form) => form === formOf(areaOf(stage)));
const isPage = (stage = session.stage) => Boolean(pageForm(stage));
const PAGE_LOGOS = { plates: classicMark, page: washMark };
const pageLogo = (area) => ({ mark: PAGE_LOGOS[formOf(area)]() });
// Those with the parts of the first set in another manner: people in shapes, or on a ledge along the foot of the screen
const PART_FORMS = ["shapes", "ledge"];
const partForm = (stage = session.stage) => PART_FORMS.find((form) => form === formOf(areaOf(stage)));
const onLedge = () => partForm() === "ledge";
// A clock on a shape, and beside it one panel with all there is to do
const inPanel = () => partForm() === "shapes";
// Behind it is a ground of its own.
const ledge = () => `${beams}<i class="session-ledge" aria-hidden="true"></i>`;
const faceOf = (user) => (partForm() === "shapes" ? ` style="${faceShapes(USERS.indexOf(user))}"` : "");

export function sessionAction(action) {
  if (action === "startConsole") consoleOn = true;
  go(act(session, action));
}

function go(next) {
  if (next === session) return;
  const previous = session.stage;
  session = timed(next, Date.now());
  revealed = false;
  save();
  options.onStage(session.stage, previous, Boolean(session.returning));
  draw();
}

// Loads the page again under a black cover, and goes on with the next stage there.
// If the page cannot be reached any more, the stage follows without that.
async function renew() {
  const next = advance(session);
  const root = document.documentElement;
  const reached = await fetch(window.location.href, { method: "HEAD", cache: "no-store" }).then(({ ok }) => ok, () => false);
  if (!reached) return go(next);
  root.classList.add("is-covered");
  await new Promise((done) => window.setTimeout(done, options.reduced() ? 0 : COVER_MS));
  try {
    save(next);
    window.sessionStorage.setItem(RENEW_KEY, "1");
  } catch {
    // The reload then begins as a new tab does.
  }
  window.location.reload();
}

// The cover goes once the first stage is there.
function uncover() {
  window.requestAnimationFrame(() => window.requestAnimationFrame(() => document.documentElement.classList.remove("is-covered")));
}

// ---------- Markup ----------

export function avatarMarkup(user) {
  return `<span class="user-avatar" style="--picture:${avatarUrl(user.id)}" aria-hidden="true"></span>`;
}

function passwordMarkup(user) {
  if (user.open) return `<form class="session-form" data-session-form><button class="session-enter is-wide" type="submit">${t("Sign in")}</button></form>`;
  // No type="password": browsers would offer to save it.
  // On the ledge the words that ask for it stand above the field and not in it.
  return `<form class="session-form" data-session-form autocomplete="off">${onLedge() ? `<span class="session-ask" aria-hidden="true">${t("Enter your password to begin")}</span>` : ""}
    <input class="session-password" type="text" name="mock-pass" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64" placeholder="${onLedge() ? " " : t("Password")}" aria-label="${t("Password")}">
    <button class="session-show" type="button" data-session-action="showPassword" aria-pressed="false" aria-label="${t("Show password")}" title="${t("Show password")}">${svgIcon("eye")}</button>
    <button class="session-enter" type="submit" aria-label="${t("Sign in")}">${svgIcon("arrowRight")}</button>
    <p class="session-note" role="status">${t("Any password works in this mockup.")}</p></form>`;
}

const powerMarkup = () => `<div class="session-power">
  <button class="session-round" type="button" data-session-action="shutdown"><i>${svgIcon("power")}</i><span>${t("Shut down")}</span></button>
  <button class="session-round" type="button" data-session-action="restart"><i>${svgIcon("restart")}</i><span>${t("Restart")}</span></button></div>`;

// The lock screen asks who locked it; everyone else is a button away.
const switchMarkup = () => `<div class="session-power session-switch"><button class="session-round" type="button" data-session-action="switchUser"><i>${svgIcon("users")}</i><span>${t("Switch user")}</span></button></div>`;

// The logo and the name go with the time a Login Set is from.
const LOGIN_MANNERS = { plates: "classic", page: "wash", shapes: "shape" };
const loginLogo = () => ({ classic: classicMark, wash: washMark, shape: shapeMark })[LOGIN_MANNERS[formOf("login")]]?.() ?? shorthornMark();
const brandMarkup = () => `<p class="session-brand">${onLedge() ? glassMark("ox-login") : loginLogo()}<span>${osName({ manner: LOGIN_MANNERS[formOf("login")] })}<small>${t("Evaluation copy")} ${OS_BUILD}</small></span></p>`;
const busyMarkup = ({ label }) => `<div class="session-busy" role="status">${onLedge() ? "" : waitRing({ size: "large", round: true })}<p>${label}</p></div>`;

// In shapes the clock has one of its own to lie on (styles.css).
const clockMarkup = () => `<div class="session-clock"${["login", "lock"].some((area) => formOf(area) === "shapes") ? ` style="${CLOCK_SHAPE}"` : ""} data-session-clock></div>`;

// The picture as a card, as on the shelf, and beside it the name and the
// field, halfway up the picture.
// Said beside the name of whoever is signed in while someone chooses a user; the greeting takes its place.
const isInside = (user) => session.stage === "login" && (session.signedIn ?? []).includes(user.id);
const passMarkup = (user) => `<div class="session-pass${isInside(user) ? " is-inside" : ""}"${faceOf(user)}>
  ${pictureCard(avatarUrl(user.id), { className: "session-slab" })}
  <div class="session-who"><div class="session-name"><strong>${t(user.name)}</strong><p>${isInside(user) ? t("Signed in") : ""}</p></div>${passwordMarkup(user)}</div></div>`;

// The users wait on a shelf at the bottom, all facing the front: first those who are signed in, then a line and the others.
// A list on paper says so beside the name too; on the shelf it is said once the card is taken.
// The one who is asked for the password is not on it.
const tileMarkup = (user, isIn) => `<button class="session-user" type="button"${isIn ? ` aria-label="${t("{name}, signed in", { name: t(user.name) })}"` : ""} tabindex="${user === currentUser() ? 0 : -1}" data-session-user="${user.id}"${faceOf(user)}><span class="shelf-face">${avatarMarkup(user)}${onLedge() ? SMALL_BLOCK : ""}</span><span class="session-user-name">${t(user.name)}${isIn && (isPage() || inPanel()) ? `<small>${t("Signed in")}</small>` : ""}</span></button>`;
const shelfMarkup = () => {
  const [inside, others] = shelfUsers(session);
  const line = inside.length && others.length ? '<i class="session-divider" role="separator" aria-orientation="vertical"></i>' : "";
  return `<div class="session-shelf" role="group" tabindex="-1" aria-label="${t("Choose a user")}">${inside.map((user) => tileMarkup(user, true)).join("")}${line}${others.map((user) => tileMarkup(user, false)).join("")}</div>`;
};

// On paper the users are a list, and the one who is asked opens in it. The heading says what to do.
const loginPage = (inside) => `${pageMarkup({ heading: t("Welcome"), note: t("To sign in, click your name."), ...pageLogo("login") })}${clockMarkup()}${inside}${powerMarkup()}${pageFoot()}`;
// On the plates it says as well who is using the computer, as Windows NT did.
const lockNotice = () => formOf("lock") === "plates" ? `<p class="page-notice"><strong>${t("This computer is in use and has been locked.")}</strong>${t("Only {name} can unlock it.", { name: t(currentUser().name) })}</p>` : "";
const lockPage = () => `${pageMarkup({ heading: t("Locked"), note: t("Click or press any key to unlock"), then: t("Type your password to go on."), ...pageLogo("lock") })}${clockMarkup()}${lockNotice()}
  <div class="session-unlock" inert><div class="session-shelf">${passMarkup(currentUser())}</div>${switchMarkup()}${powerMarkup()}</div>`;
const panelMarkup = ({ heading, people, before = "" }) => `<section class="shape-panel">${brandMarkup()}<div class="shape-ask"><h1>${heading}</h1>${people}</div><div class="shape-tools">${before}${powerMarkup()}</div></section>`;
const passRow = () => `<div class="session-shelf">${passMarkup(currentUser())}</div>`;
const passPage = (user) => loginPage(`<div class="session-shelf">${passMarkup(user)}</div>`);

const VIEWS = {
  off: () => `<button class="session-switch-on" type="button" data-session-action="power">${svgIcon("power")}<span>${t("Press to turn on")}</span></button>
    <div class="session-options">${options.choices().map(({ id, icon, label, value }) => `<button type="button" data-session-choice="${id}" aria-label="${value ? `${label}: ${value}` : label}" title="${label}">${svgIcon(icon)}<span>${value ?? label}</span></button>`).join("")}<span class="session-design" title="${t("Theme Set")}">${svgIcon("brush")}${options.designs()}</span></div>`,
  // Always English: the firmware does not know the language of the system
  firmware: () => firmwareMarkup(),
  setup: () => "", // drawn by openSetup
  menu: bootMenuMarkup,
  // Aurora shows the logo without the name; it is read out all the same.
  // The logo of the maker stays where the firmware put it, as UEFI hands it over
  boot: () => {
    const label = t("Starting {name}", { name: OS_NAME });
    if (hasPanel("boot") && !keepsLogo(firmwareSettings())) return startMarkup({ label, takes: STAGES.boot.after });
    if (formOf("boot") && !keepsLogo(firmwareSettings())) return BOOT_FORMS[formOf("boot")]({ label, takes: STAGES.boot.after });
    const status = `role="status" aria-label="${label}"`;
    return keepsLogo(firmwareSettings())
      ? `<div class="session-firmware is-starting" ${status}>${makerLogo(firmwareSettings())}${waitRing({ size: "large", round: !hasPanel("boot") && !formOf("boot") })}<footer class="session-boot-os">${shorthornMark()}${hasPanel("boot") || formOf("boot") ? `<span>${osName()}</span>` : ""}</footer></div>`
      : `<div class="session-boot" ${status}>${shorthornMark()}${waitRing({ size: "large", round: true })}</div>`;
  },
  login: () => isPage() ? loginPage(shelfMarkup()) : inPanel() ? `${clockMarkup()}${panelMarkup({ heading: t("Welcome"), people: shelfMarkup() })}` : `${onLedge() ? ledge() : ""}${clockMarkup()}${brandMarkup()}${shelfMarkup()}${powerMarkup()}`,
  // Only drawn if there is no sign-in screen to stay on
  welcome: () => isPage() ? passPage(currentUser()) : inPanel() ? `${clockMarkup()}${panelMarkup({ heading: t("Welcome"), people: passRow() })}` : `${onLedge() ? ledge() : ""}${clockMarkup()}${brandMarkup()}${passMarkup(currentUser())}`,
  lock: () => isPage() ? lockPage() : `${onLedge() ? ledge() + brandMarkup() : ""}${clockMarkup()}<p class="session-hint" data-session-reveal>${svgIcon("lock")} ${t("Click or press any key to unlock")}</p>
    <div class="session-unlock" inert>${inPanel() ? panelMarkup({ heading: t("Locked"), people: passRow(), before: switchMarkup() }) : `${passMarkup(currentUser())}${switchMarkup()}${powerMarkup()}`}</div>`,
  logout: () => {
    if (isPage() && !hasPanel("login")) return `${pageMarkup({ heading: t("Logging out…"), ...pageLogo("login") })}`;
    return `${isPage() ? pageStrip() : onLedge() ? ledge() + brandMarkup() : ""}${(hasPanel("login") ? waitMarkup : busyMarkup)({ label: t("Logging out…"), takes: STAGES.logout.after })}`;
  },
  shutdown: () => endView({ label: t("Shutting down…"), takes: lastsOf("shutdown"), last: t("You can now switch off the computer.") }),
  restart: () => endView({ label: t("Restarting…"), takes: lastsOf("restart") }),
};

// The screen of the end stays until its sound is over.
const endOf = (stage) => endTimes(stage, { sound: options.soundLasts?.(stage) ?? 0, hasLast: !formOf("boot") && hasPanel("boot") });
const lastsOf = (stage) => (isRenewal(stage) ? endOf(stage).after : STAGES[stage].after);

// The end follows the start.
function endView(said) {
  if (formOf("boot")) return BOOT_FORMS[formOf("boot")]({ ...said, ending: true });
  return (hasPanel("boot") ? endMarkup : busyMarkup)(said);
}

// ---------- Drawing ----------

function tickClock() {
  const locale = getLanguage() === "ja" ? "ja-JP" : "en-US";
  const now = new Date();
  for (const clock of layer.querySelectorAll("[data-session-clock]")) {
    const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    const date = now.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" });
    if (clock.dataset.shown === time + date) continue;
    clock.dataset.shown = time + date;
    clock.innerHTML = `<strong>${time.replace(":", "<i>:</i>")}</strong><span>${date}</span>`;
  }
}

// The screen puts the focus on a button by itself, so that Enter works at once.
// The browser would draw its ring there as if someone had come with Tab; that
// starts with the first key.
function focusQuietly(element) {
  if (!element) return;
  element.classList.add("is-quietly-focused");
  const show = () => element.classList.remove("is-quietly-focused");
  element.addEventListener("keydown", show, { once: true });
  element.addEventListener("blur", show, { once: true });
  element.focus({ preventScroll: true });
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

// ---------- Console ----------
// Escape shows what the system does while it starts or ends, and the picture again.
// Pressed while the firmware has the screen, it holds for the start that follows.
let begun = 0; // when the stage came up
let consoleOn = false;
let consoleTimer = null;

function setConsole(on) {
  consoleOn = on;
  window.clearInterval(consoleTimer);
  const view = shownStage();
  if (!hasLog(session.stage) || !view) return;
  view.classList.toggle("is-console", on);
  view.querySelector(".session-console")?.remove();
  if (!on) return;
  const log = document.createElement("pre");
  log.className = "session-console";
  log.lang = "en";
  view.append(log);
  const write = () => {
    const pace = STAGES[session.stage].after / lastsOf(session.stage); // the log goes on for as long as the stage
    for (const [mark, text] of logAt(session.stage, (performance.now() - begun) * pace).slice(log.childElementCount)) {
      const line = document.createElement("span");
      if (mark) line.innerHTML = `[  <b>${mark}</b>  ] `;
      line.append(text);
      log.append(line);
    }
  };
  write();
  consoleTimer = window.setInterval(write, 60);
}

function draw() {
  const { stage } = session;
  begun = performance.now();
  window.clearTimeout(timer);
  window.clearInterval(consoleTimer);
  const calm = options.reduced();
  // What was open on the lock screen stays so while it fades.
  if (layer.classList.contains("is-revealed")) shownStage()?.classList.add("was-revealed");
  layer.classList.remove("is-revealed");
  // Welcome is said on the sign-in screen itself.
  const staying = stage === "welcome" ? shownStage()?.querySelector(".session-pass") : null;
  // A screen with a ground of its own hides the one before, which stays below until then.
  const covers = stage !== "desktop" && (isPage() || onLedge());
  const before = options.root.dataset.session;
  const cuts = isMachine(stage) || isMachine(before);
  let leaving = 0;
  for (const old of staying ? [] : layer.querySelectorAll(".session-stage")) {
    if (cuts) old.remove();
    if (cuts || old.classList.contains("is-leaving")) continue;
    leaving = Math.max(leaving, covers ? timeOf("enter") + 60 : timeOf("leave", old.dataset.area));
    const flying = stage === "desktop" && !calm && !old.matches(".is-page") && old.querySelector(".session-pass");
    if (flying) {
      flyAway(old);
      leaving = timeOf("exit", old.dataset.area);
    }
    old.classList.add("is-leaving");
    old.classList.toggle("is-covered", covers);
    old.inert = true;
    window.setTimeout(() => old.remove(), calm ? 0 : leaving);
  }
  if (stage !== "welcome") picked = null;
  // The first stage is simply there, as is what the computer hands over to; later ones fade in.
  const first = !before || cuts;
  options.root.dataset.session = stage;
  const away = stage !== "desktop";
  layer.hidden = false;
  focusWallpaper();
  // The veil behind the screens is that of the one that comes up.
  if (away) layer.style.cssText = screenStyle(areaOf(stage));
  // What lies under the layer cannot be reached while it is up.
  for (const part of options.root.children) {
    if (part !== layer && !part.matches(options.keep)) part.inert = away;
  }
  if (staying) welcome(staying, calm);
  else if (away) {
    const view = document.createElement("section");
    view.className = `session-stage session-stage-${stage}${first ? " is-first" : ""}${isPage() ? ` is-page is-${pageForm(stage)}` : partForm(stage) ? ` is-${partForm(stage)}` : ""}`;
    view.dataset.area = areaOf(stage);
    view.style.cssText = screenStyle(areaOf(stage)); // kept while it leaves
    if (isRenewal(stage)) view.style.setProperty("--shown", `${endOf(stage).shown}ms`);
    view.innerHTML = VIEWS[stage]();
    layer.append(view);
    const ground = view.querySelector(".session-beams");
    if (ground) lightSilk(ground, { moves: Boolean(options.groundMoves?.(areaOf(stage))) });
    if (stage === "welcome") lean();
    tickClock();
    ownKeys = stage === "setup" ? openSetup(view, { leave: () => sessionAction("leaveSetup") }) : stage === "menu" ? openBootMenu(view, { leave: () => sessionAction("leaveMenu") }) : null;
    if (stage === "login") view.querySelector(".session-shelf").focus({ preventScroll: true });
    else focusQuietly(view.querySelector(".session-switch-on"));
  } else {
    window.setTimeout(() => {
      if (isDesktopShown()) layer.hidden = true;
    }, calm ? 0 : leaving);
  }
  if (hasLog(stage)) setConsole(consoleOn);
  else if (stage !== "firmware") consoleOn = false;
  if (STAGES[stage].next) timer = window.setTimeout(() => {
    // Loading the page anew would cut off the sound of the end, which may have begun late.
    if (isRenewal(stage)) timer = window.setTimeout(renew, options.soundRests?.() ?? 0);
    else go(advance(session));
  }, lastsOf(stage));
}

// ---------- The slab ----------

// In low windows the pictures on the shelf are zoomed; offsets do not say so.
const zoomOf = (element) => element.currentCSSZoom ?? 1;

// Where an element lies at rest, not raised by the pointer
function flatRect(element) {
  const rect = { left: 0, top: 0, width: element.offsetWidth * zoomOf(element), height: element.offsetHeight * zoomOf(element) };
  for (let part = element; part && part !== layer; part = part.offsetParent) {
    rect.left += part.offsetLeft * zoomOf(part);
    rect.top += part.offsetTop * zoomOf(part);
  }
  return rect;
}

// The card beside the password sways by itself and follows the pointer
// (picture-card.js).
function lean(after = timeOf("flight") * 0.8) {
  shownStage()?.querySelector(".session-pass:not(.is-returning) .session-slab")?.sway(after);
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
  tile.style.setProperty("--turned", (turn / 27).toFixed(3));
}

// The slab flies from `tile` (a rectangle) to its place, turning once, and the
// password sweeps out from behind it.
function flyIn(pass, tile) {
  lean();
  const slab = pass.querySelector(".session-slab");
  if (options.reduced()) return;
  const timing = { duration: timeOf("flight"), fill: "backwards" };
  slab.animate(slabFlight(tile, slab.getBoundingClientRect()), timing);
  if (!slab.classList.contains("is-still")) slab.querySelector(".slab-turn").animate(slabTurn(), timing);
  sweepOut(pass);
}

// Name and password come out from behind the picture, and go back there.
function sweepOut(pass) {
  pass.querySelector(".session-who").animate(
    [
      { opacity: 0, transform: "translateX(-170px)", filter: "blur(12px)" },
      { opacity: 1, transform: "translateX(10px)", filter: "blur(0px)", offset: 0.62, easing: "ease-in-out" },
      { opacity: 1, transform: "none", filter: "blur(0px)" },
    ],
    { duration: timeOf("flight") * 0.61, delay: timeOf("flight") * 0.61, fill: "backwards", easing: EASE },
  );
}

function sweepBack(pass) {
  pass.querySelector(".session-who").animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(-60px)", filter: "blur(8px)" }], { duration: 300, fill: "forwards", easing: "ease-in" });
}

// On the lock screen the user is there at once: picture and field rise together.
function comeUp(pass) {
  lean(0);
  if (options.reduced()) return;
  const timing = { duration: timeOf("rise"), fill: "backwards", easing: EASE };
  pass.querySelector(".session-slab").animate([{ opacity: 0, transform: "translateY(46px) scale(0.86)" }, { opacity: 1, transform: "none" }], timing);
  pass.querySelector(".session-who").animate([{ opacity: 0, transform: "translateY(34px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "blur(0px)" }], { ...timing, delay: 90 });
}

// The tiles that stay close the gap or make room.
function shiftTiles(change, duration = 420) {
  const view = shownStage();
  const parts = [...view.querySelectorAll(".session-user, .session-divider")];
  // On the screen: the shelf is centred and moves with what stands on it.
  const placeOf = (part) => part.offsetWidth ? flatRect(part).left : null;
  const before = parts.map(placeOf);
  change();
  if (options.reduced()) return;
  const timing = { duration, easing: EASE };
  parts.forEach((part, index) => {
    const now = placeOf(part);
    if (now === null) return;
    // It has just come: there is no way it could have moved.
    if (before[index] === null) {
      (part.querySelector(".session-user-name") || part).animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "ease-in-out" });
      return;
    }
    const x = before[index] - now;
    if (!x) return;
    part.animate([{ translate: `${x}px 0` }, { translate: "0 0" }], { ...timing, composite: "add" });
    // A card on its way to this tile goes along.
    const card = view.querySelector(`[data-returning="${part.dataset.sessionUser}"] .session-slab`);
    card?.animate([{ translate: "0 0" }, { translate: `${-x}px 0` }], { ...timing, fill: "forwards", composite: "add" });
  });
}

// On paper nobody flies: the row of a user opens where it is, and closes again.
function openRow(id) {
  if (picked) closeRow();
  const tile = shownStage().querySelector(`[data-session-user="${id}"]`);
  picked = id;
  session = { ...session, userId: userById(id).id };
  save();
  tile.classList.add("is-away");
  tile.insertAdjacentHTML("beforebegin", passMarkup(currentUser()));
  focusWallpaper();
  focusField();
}

function closeRow(focus = false) {
  if (!picked) return;
  const view = shownStage();
  view.querySelector(".session-pass").remove();
  for (const tile of view.querySelectorAll(".session-user")) {
    tile.classList.remove("is-away");
    tile.tabIndex = tile.dataset.sessionUser === picked ? 0 : -1;
  }
  picked = null;
  focusWallpaper();
  if (focus) view.querySelector(".session-shelf").focus({ preventScroll: true });
}

// In the panel the row of a user grows into a card, picture and all, while the one that was open becomes a row again.
function growRow(id, focus = false) {
  const view = shownStage();
  const partOf = (user) => {
    const row = user === picked ? view.querySelector(".session-pass") : view.querySelector(`[data-session-user="${user}"]`);
    return { row, picture: row.querySelector(".session-slab, .user-avatar") };
  };
  const sizes = (user) => {
    const { row, picture } = partOf(user);
    return { row: row.offsetHeight, picture: picture.offsetWidth };
  };
  const changing = [picked, id].filter(Boolean);
  const before = changing.map(sizes);
  if (id) openRow(id);
  else closeRow(focus);
  if (options.reduced()) return;
  changing.forEach((user, index) => {
    const { row, picture } = partOf(user);
    const now = sizes(user);
    const timing = { duration: timeOf("flight"), easing: SPRING };
    row.animate([{ height: `${before[index].row}px` }, { height: `${now.row}px` }], timing);
    picture.animate([before[index].picture, now.picture].map((size) => ({ width: `${size}px`, height: `${size}px` })), timing);
    row.querySelector(".session-who, .session-user-name").animate([{ opacity: 0 }, { opacity: 1 }], { duration: timeOf("flight") * 0.6, easing: "ease-out" });
  });
}

// The large picture comes up out of the small one on the ledge as a block of glass that turns round once, and goes
// back the same way.
function rise(from, slab, timing) {
  const { flight, turn, shine } = blockRise(from, slab.getBoundingClientRect());
  const flown = slab.animate(flight, timing);
  slab.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.06 }, { opacity: 1, offset: 0.24 }, { opacity: 1 }], timing);
  if (!slab.classList.contains("is-still")) {
    slab.querySelector(".slab-turn").animate(turn, timing);
    for (const side of slab.querySelectorAll(".slab-face, .slab-back")) side.animate(shine, timing);
  }
  return flown;
}

// On the ledge the small picture itself comes up: its place closes, and opens again when it goes back.
function bringUp(id) {
  const tile = shownStage().querySelector(`[data-session-user="${id}"]`);
  // Called back on its way down, it turns round where it is.
  const returning = shownStage().querySelector(`[data-returning="${id}"]`);
  const from = returning ? returning.querySelector(".session-slab").getBoundingClientRect() : flatRect(tile.querySelector(".user-avatar"));
  if (returning) {
    returning.remove();
    arrive(tile);
  }
  if (picked) letGo(false, tile);
  else shiftTiles(() => tile.classList.add("is-away"), 620);
  picked = id;
  session = { ...session, userId: userById(id).id };
  save();
  const view = shownStage();
  view.insertAdjacentHTML("beforeend", passMarkup(currentUser()));
  lean(0);
  if (!options.reduced()) {
    const time = timeOf("flight");
    rise(from, view.lastElementChild.querySelector(".session-slab"), { duration: time, fill: "backwards" });
    sweepOut(view.lastElementChild);
  }
  focusWallpaper();
  focusField();
}

// `leaving` may come up meanwhile, so that the others move only once.
function letGo(focus = false, leaving = null) {
  if (!picked) return;
  const view = shownStage();
  const pass = view.querySelector(".session-pass:not(.is-returning)");
  const home = view.querySelector(`[data-session-user="${picked}"]`);
  pass.dataset.returning = picked;
  picked = null;
  focusWallpaper();
  shiftTiles(() => {
    home.classList.remove("is-away");
    leaving?.classList.add("is-away");
  }, 620);
  for (const tile of view.querySelectorAll(".session-user")) tile.tabIndex = tile === home ? 0 : -1;
  if (focus) view.querySelector(".session-shelf").focus({ preventScroll: true });
  if (options.reduced()) return void pass.remove();
  pass.classList.add("is-returning");
  pass.inert = true;
  const picture = home.querySelector(".user-avatar");
  const slab = pass.querySelector(".session-slab");
  // Measured at rest: it may still be on its way up.
  for (const animation of slab.getAnimations({ subtree: true })) if (!(animation instanceof CSSAnimation)) animation.cancel();
  picture.style.visibility = "hidden";
  home.classList.add("is-arriving");
  const flown = rise(flatRect(picture), slab, { duration: timeOf("return"), direction: "reverse", fill: "both" });
  sweepBack(pass);
  flown.finished.then(() => {
    // Picked again meanwhile
    if (!pass.isConnected) return;
    pass.remove();
    arrive(home);
    if (!home.matches(":hover")) home.querySelector(".user-avatar").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out", pseudoElement: "::before" });
  }, () => {});
}

function pickUser(id) {
  if (id === picked) return focusField();
  if (isPage()) return openRow(id);
  if (onLedge()) return bringUp(id);
  if (inPanel()) return growRow(id);
  const view = shownStage();
  const tile = view.querySelector(`[data-session-user="${id}"]`);
  // Called back on its way to the shelf, it turns round where it is.
  const returning = view.querySelector(`[data-returning="${id}"]`);
  const from = returning ? returning.querySelector(".session-slab").getBoundingClientRect() : flatRect(tile.querySelector(".user-avatar"));
  if (returning) {
    returning.remove();
    arrive(tile);
  }
  // Who was asked before goes back as this one leaves, so that the shelf moves
  // once and the card knows where it will lie.
  if (picked) putBack(false, tile);
  else shiftTiles(() => tile.classList.add("is-away"));
  picked = id;
  session = { ...session, userId: userById(id).id };
  save();
  view.insertAdjacentHTML("beforeend", passMarkup(currentUser()));
  flyIn(view.lastElementChild, from);
  focusWallpaper();
  focusField();
  return undefined;
}

// The picture lies on the shelf again.
function arrive(tile) {
  tile.classList.remove("is-arriving");
  tile.querySelector(".user-avatar").style.visibility = "";
}

// The slab returns to its tile, while `leaving` may go from the shelf.
function putBack(focus = false, leaving = null) {
  if (isPage()) return closeRow(focus);
  if (onLedge()) return letGo(focus);
  if (inPanel()) return picked ? growRow(null, focus) : undefined;
  if (!picked) return;
  const view = shownStage();
  const tile = view.querySelector(`[data-session-user="${picked}"]`);
  const pass = view.querySelector(".session-pass:not(.is-returning)");
  pass.dataset.returning = picked;
  picked = null;
  focusWallpaper();
  shiftTiles(() => {
    tile.classList.remove("is-away");
    leaving?.classList.add("is-away");
  }, 760);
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
  const timing = { duration: timeOf("return"), fill: "both" };
  const { flight, turn } = slabReturn(flatRect(picture), slab.getBoundingClientRect());
  picture.style.visibility = "hidden";
  // The tile lies flat until the card is there, also under the pointer.
  tile.classList.add("is-arriving");
  sweepBack(pass);
  if (!slab.classList.contains("is-still")) slab.querySelector(".slab-turn").animate(turn, timing);
  // However it swayed, it faces the front before it arrives.
  const sway = slab.querySelector(".slab-sway");
  sway.animate([{ transform: getComputedStyle(sway).transform }, { transform: "none" }], { duration: timeOf("return") * 0.7, fill: "forwards", easing: "ease-in-out" });
  // The card takes on the look of the tile, so that nothing changes at the end.
  const small = picture.offsetWidth / slab.offsetWidth; // a zoomed length is as much smaller as the picture
  const look = getComputedStyle(picture);
  const settle = { duration: timeOf("return") * 0.6, delay: timeOf("return") * 0.3, fill: "forwards", easing: "ease-in-out" };
  const face = slab.querySelector(".slab-face");
  for (const side of [face, slab.querySelector(".slab-back")]) side.animate([{ borderRadius: `${parseFloat(look.borderTopLeftRadius) / small}px` }], settle);
  face.animate([{ boxShadow: look.boxShadow.replace(/(-?[\d.]+)px/g, (_, length) => `${(length / small).toFixed(2)}px`) }], settle);
  face.animate([{ opacity: 0 }], { ...settle, pseudoElement: "::after" });
  slab.animate(flight, timing).finished.then(async () => {
    // Picked again meanwhile
    if (!pass.isConnected) return;
    picture.style.visibility = "";
    await slab.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" }).finished;
    if (!pass.isConnected) return;
    pass.remove();
    arrive(tile);
  }, () => {});
  return undefined;
}

// The question makes way for the greeting; the picture stays where it is.
function welcome(pass, calm) {
  const form = pass.querySelector("form");
  pass.querySelector(".session-name p").textContent = t(isPage() || inPanel() ? "Signing in…" : "Welcome"); // page and panel have welcomed everyone
  pass.classList.add("is-welcome");
  // In a page it says so where the field was, with what the start of the set waits with.
  if (isPage()) pass.querySelector(".session-name").insertAdjacentHTML("beforeend", { plates: waitBar(STAGES.welcome.after) }[pageForm("login")] ?? bands);
  pass.inert = true;
  if (!calm) form.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards", easing: "ease-out" });
}

// Power and time are gone at once. The ledge sinks with all who stand on it, as one piece, while the picture
// flies up to the Control Center, small and blurred by its speed. The name stays until it is on its way.
// Ground and logo fade meanwhile (styles.css).
function sinkAway(view) {
  const ledge = view.querySelector(".session-ledge");
  const down = [{ transform: "translateY(0)" }, { transform: `translateY(${ledge.offsetHeight}px)` }];
  for (const part of [ledge, view.querySelector(".session-shelf")]) part?.animate(down, { duration: 380, delay: 40, fill: "both", easing: "cubic-bezier(0.45, 0.1, 0.85, 0.6)", composite: "add" });
  view.querySelector(".session-who").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: 200, fill: "both" });
  const slab = view.querySelector(".session-slab");
  const timing = { duration: timeOf("exit", view.dataset.area) - 100, delay: 40, fill: "both" };
  slab.animate(slabExit(wayToCenter(slab)).flight, timing);
  slab.animate([{ filter: "blur(0px)" }, { filter: "blur(0px)", offset: 0.25 }, { filter: "blur(7px)", offset: 0.55 }, { filter: "blur(3px)" }], timing);
}

// From the picture to the button of the Control Center, where the user is found from now on
function wayToCenter(slab) {
  const from = slab.getBoundingClientRect();
  const button = options.root.querySelector("#control-center-button").getBoundingClientRect();
  return {
    x: button.left + button.width / 2 - (from.left + from.width / 2),
    y: button.top + button.height / 2 - (from.top + from.height / 2),
    size: 26 / from.width,
  };
}

// Everything leaves on its own: the shelf sinks away one by one, and
// the slab flies to the Control Center, where the user is found from now on.
function flyAway(view) {
  view.classList.add("is-flying");
  if (view.matches(".is-shapes")) return undefined; // panel and clock leave by themselves (styles.css)
  if (view.matches(".is-ledge")) return sinkAway(view);
  view.querySelectorAll(".session-user:not(.is-away)").forEach((part, index) => {
    part.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(150px)" }], { duration: 340, delay: index * 50, fill: "both", easing: "cubic-bezier(0.5, 0, 0.8, 0.4)" });
  });
  view.querySelector(".session-who").animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(24px)", filter: "blur(6px)" }], { duration: 220, fill: "forwards", easing: "ease-in" });
  const slab = view.querySelector(".session-slab");
  const { flight, turn } = slabExit(wayToCenter(slab));
  const timing = { duration: timeOf("exit", view.dataset.area) - 60, fill: "forwards" };
  slab.animate(flight, timing);
  if (!slab.classList.contains("is-still")) slab.querySelector(".slab-turn").animate(turn, timing);
}

// After a choice on the power screen, or a change of the language
export function redrawPowerScreen() {
  const view = layer?.querySelector(".session-stage-off:not(.is-leaving)");
  if (!view) return;
  const own = document.activeElement?.dataset.sessionChoice;
  const chosen = own ? `[data-session-choice="${own}"]` : document.activeElement?.closest(".session-design") && ".session-design .select-button";
  const byKey = document.activeElement?.matches(":focus-visible:not(.is-quietly-focused)");
  view.innerHTML = VIEWS.off();
  const next = view.querySelector(chosen || ".session-switch-on");
  if (chosen && byKey) next.focus({ preventScroll: true });
  else focusQuietly(next);
}

export function setLockRevealed(on) {
  if (!isLocked() || revealed === on) return;
  revealed = on;
  const view = layer.querySelector(".session-stage-lock:not(.is-leaving)");
  layer.classList.toggle("is-revealed", on);
  focusWallpaper();
  view.querySelector(".session-unlock").inert = !on;
  if (on) {
    if (!isPage() && !inPanel()) comeUp(view.querySelector(".session-pass"));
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
  if (stage === "off") options.selectKey(event);
  else if (stage === "setup" || stage === "menu") ownKeys(event);
  else if (stage === "firmware" && ["F2", "F8", "Delete"].includes(event.key)) {
    event.preventDefault();
    sessionAction(event.key === "F8" ? "bootMenu" : "setup");
  } else if (stage === "firmware" && event.target.closest?.("[data-session-action]") && ["Enter", " "].includes(event.key)) return;
  else if ((stage === "firmware" || stage === "boot") && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    sessionAction("skip");
  } else if (event.key === "Escape" && (stage === "firmware" || hasLog(stage))) {
    event.preventDefault();
    if (!event.repeat) setConsole(!consoleOn);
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
// choose(id, button) for the options on the power screen, designs() for the
// pull-down menu of the Theme Sets there, chooseDesign(id) for the one that was
// clicked and selectKey(event) for the keys in that menu.
export function installSession(settings) {
  options = settings;
  layer = settings.layer;
  session = timed(load(), Date.now());
  save();
  window.addEventListener("keydown", onKey, true);
  window.addEventListener("keyup", onKey, true);
  layer.addEventListener("click", (event) => {
    const action = event.target.closest("[data-session-action]")?.dataset.sessionAction;
    const user = event.target.closest("[data-session-user]")?.dataset.sessionUser;
    const choice = event.target.closest("[data-session-choice]");
    const design = event.target.closest("[data-theme-set-choice]")?.dataset.themeSetChoice;
    if (design) options.chooseDesign(design);
    else if (choice) options.choose(choice.dataset.sessionChoice, choice);
    else if (action === "showPassword") showPassword(event.target.closest("form"));
    else if (action) sessionAction(action);
    else if (user) pickUser(user);
    else if (session.stage === "login" && !event.target.closest(".session-pass, .session-shelf, .session-power")) putBack(true);
    else if (isLocked() && !revealed) setLockRevealed(true);
    else if (isLocked() && !event.target.closest(".session-pass, .session-shelf, .session-power")) setLockRevealed(false);
  });
  layer.addEventListener("pointermove", (event) => {
    pointer = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY };
    const tile = pointer && event.target.closest("[data-session-user]");
    if (tile) tiltTile(tile);
  });
  // The password keeps the focus.
  layer.addEventListener("mousedown", (event) => {
    if (event.target.closest(".session-slab")) event.preventDefault();
  });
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
  uncover();
}
