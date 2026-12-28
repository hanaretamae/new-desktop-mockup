// The way from power-on to the desktop and back, without the DOM: which stage
// follows which, and who can sign in. session-view.js draws the stages.

// The official name, and where it breaks on screens with room for it
export const OS_LINES = ["Michealsoft Codename", "Shorthorn"];
export const OS_NAME = OS_LINES.join(" ");
export const OS_BUILD = "Build 4075.shorthorn";

export const USERS = [
  { id: "sora", name: "Sora" },
  // `empty`: has nothing on the workspaces and shelves at first.
  { id: "nagi", name: "Nagi", empty: true },
  // Signs in without a password.
  { id: "guest", name: "Guest", open: true, empty: true },
];

// Stages with `next` go on by themselves after `after` ms.
export const STAGES = {
  off: {},
  firmware: { next: "boot", after: 3200 },
  setup: {}, // of the firmware
  menu: {}, // ways to start (boot-menu.js)
  boot: { next: "login", after: 5400 },
  login: {},
  welcome: { next: "desktop", after: 1200 },
  desktop: {},
  lock: {},
  logout: { next: "login", after: 1500 },
  shutdown: { next: "off", after: 6600 },
  restart: { next: "firmware", after: 6600 },
};

// After these the computer is off or starts again: the page is loaded anew there, so
// that the next stage begins with the code as it is now. Logging out goes on without.
export const isRenewal = (stage) => ["shutdown", "restart"].includes(stage);

// The screens of the computer itself, before a system runs. From and to them the picture changes at once.
export const isMachine = (stage) => ["off", "firmware", "setup", "menu"].includes(stage);

// While the computer is at work by itself there is no pointer (styles.css).
export const isAtWork = (stage) => ["firmware", "boot", "welcome", "logout", "shutdown", "restart"].includes(stage);
// The setup of the firmware and the boot menu have that of the browser.
export const hasSystemPointer = (stage) => !isAtWork(stage) && !["setup", "menu"].includes(stage);

// How long the screen of an end is `shown` and when the stage is over (`after`), in ms: the screen
// stays for as long as its sound lasts. `hasLast`: a last line follows on black, which has to be read.
export function endTimes(stage, { sound = 0, hasLast = false } = {}) {
  const rest = hasLast ? 2300 : 1300;
  const shown = Math.max(STAGES[stage].after - rest, sound);
  return { shown, after: shown + rest };
}

const ACTIONS = {
  power: { from: ["off"], to: "firmware" },
  setup: { from: ["firmware", "menu"], to: "setup" },
  leaveSetup: { from: ["setup"], to: "firmware" },
  bootMenu: { from: ["firmware"], to: "menu" },
  leaveMenu: { from: ["menu"], to: "firmware" },
  startNormally: { from: ["menu"], to: "boot" },
  startSafely: { from: ["menu"], to: "boot" }, // `safe` until the computer goes off or starts again
  startConsole: { from: ["menu"], to: "boot" },
  switchOff: { from: ["menu"], to: "off" },
  skip: { from: ["firmware", "menu", "boot"], to: "login" },
  signIn: { from: ["login"], to: "welcome" },
  lock: { from: ["desktop"], to: "lock" },
  unlock: { from: ["lock"], to: "desktop" },
  switchUser: { from: ["lock"], to: "login" },
  logout: { from: ["desktop"], to: "logout" },
  shutdown: { from: ["desktop", "login", "lock"], to: "shutdown" },
  restart: { from: ["desktop", "login", "lock"], to: "restart" },
  // The firmware then opens its setup by itself.
  restartToSetup: { from: ["desktop", "login", "lock"], to: "restart" },
};

export function userById(id) {
  return USERS.find((user) => user.id === id) || USERS[0];
}

// The session after an action, or the same one if it does not apply.
export function act(session, action) {
  const rule = ACTIONS[action];
  if (!rule?.from.includes(session.stage)) return session;
  const { setup, safe, ...rest } = session;
  return { ...rest, ...((action === "startSafely" || (safe && !isRenewal(rule.to))) && { safe: true }), stage: rule.to, signedIn: signedInAfter(session, action), returning: action === "switchUser" || (session.returning && action === "signIn"), ...(action === "restartToSetup" && { setup: true }) };
}

// Switching leaves the others signed in; whoever logs out is not any more.
function signedInAfter({ signedIn = [], userId }, action) {
  if (["shutdown", "restart", "restartToSetup"].includes(action)) return [];
  const others = signedIn.filter((id) => id !== userId);
  if (action === "logout") return others;
  return action === "signIn" ? [...others, userId] : signedIn;
}

// The users as they stand on the shelf: [signed in, not signed in]
export function shelfUsers({ signedIn = [] }) {
  const isIn = ({ id }) => signedIn.includes(id);
  return [USERS.filter(isIn), USERS.filter((user) => !isIn(user))];
}

export function advance(session) {
  const { next } = STAGES[session.stage];
  if (!next) return session;
  if (session.stage === "firmware" && session.setup) {
    const { setup, ...rest } = session;
    return { ...rest, stage: "setup" };
  }
  // Whoever logged out and is back at the sign-in
  return { ...session, stage: next, returning: session.stage === "logout" || (session.returning && next !== "login") };
}

// Any password will do, but there has to be one.
export function acceptsPassword(user, password) {
  return Boolean(user.open) || password.length > 0;
}

// In a new tab the computer is off and waits for its button; a reload returns to the stage it was in. One
// that was on its way somewhere has arrived, except for a start, which begins
// again.
export function restoreSession(stored) {
  const userId = userById(stored?.userId).id;
  const known = Object.hasOwn(STAGES, stored?.stage ?? "") ? stored.stage : "off";
  if (["firmware", "boot", "restart"].includes(known)) return { stage: "firmware", userId, signedIn: [], returning: false, ...(stored.setup === true && { setup: true }) };
  // Whoever is at the desktop, or has locked it, is signed in.
  const inside = ["welcome", "desktop", "lock"].includes(known) ? [userId] : [];
  const kept = known === "off" || known === "shutdown" || !Array.isArray(stored?.signedIn) ? [] : stored.signedIn;
  const signedIn = USERS.map(({ id }) => id).filter((id) => kept.includes(id) || inside.includes(id));
  return advance({ stage: known, userId, signedIn, returning: stored?.returning === true, ...(stored?.safe === true && !["off", "shutdown"].includes(known) && { safe: true }), ...(Number.isFinite(stored?.since) && { since: stored.since }) });
}

// Keeps in mind since when the system runs, for its uptime.
export function timed(session, now) {
  const { since, ...rest } = session;
  return isMachine(session.stage) ? rest : { ...rest, since: since ?? now };
}

// Before the first of the users has signed in, the desktop begins from the start.
export const beginsAnew = ({ stage, signedIn = [] }) => ["off", "firmware", "setup", "menu", "boot", "login"].includes(stage) && !signedIn.length;

// Whose wallpaper a stage shows: "desktop", "login" or "lock". The ways out keep
// what was there.
export function wallpaperPlace(stage, before = "login") {
  if (stage === "desktop" || stage === "lock") return stage;
  return stage === "shutdown" || stage === "restart" ? before : "login";
}
