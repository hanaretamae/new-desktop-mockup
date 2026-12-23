// The way from power-on to the desktop and back, without the DOM: which stage
// follows which, and who can sign in. session-view.js draws the stages.

// The official name, and where it breaks on screens with room for it
export const OS_LINES = ["Michealsoft™ Codename", "Shorthorn"];
export const OS_NAME = OS_LINES.join(" ");
export const OS_BUILD = "Build 4075.shorthorn";

export const USERS = [
  { id: "sora", name: "Sora" },
  { id: "nagi", name: "Nagi" },
  // Signs in without a password.
  { id: "guest", name: "Guest", open: true },
];

// Stages with `next` go on by themselves after `after` ms.
export const STAGES = {
  off: {},
  firmware: { next: "boot", after: 2400 },
  boot: { next: "login", after: 3600 },
  login: {},
  welcome: { next: "desktop", after: 1200 },
  desktop: {},
  lock: {},
  logout: { next: "login", after: 1500 },
  shutdown: { next: "off", after: 3200 },
  restart: { next: "firmware", after: 3200 },
};

const ACTIONS = {
  power: { from: ["off"], to: "firmware" },
  skip: { from: ["firmware", "boot"], to: "login" },
  signIn: { from: ["login"], to: "welcome" },
  lock: { from: ["desktop"], to: "lock" },
  unlock: { from: ["lock"], to: "desktop" },
  switchUser: { from: ["lock"], to: "login" },
  logout: { from: ["desktop"], to: "logout" },
  shutdown: { from: ["desktop", "login", "lock"], to: "shutdown" },
  restart: { from: ["desktop", "login", "lock"], to: "restart" },
};

export function userById(id) {
  return USERS.find((user) => user.id === id) || USERS[0];
}

// The session after an action, or the same one if it does not apply.
export function act(session, action) {
  const rule = ACTIONS[action];
  return rule?.from.includes(session.stage) ? { ...session, stage: rule.to, returning: action === "switchUser" || (session.returning && action === "signIn") } : session;
}

export function advance(session) {
  const { next } = STAGES[session.stage];
  if (!next) return session;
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
  if (["firmware", "boot", "restart"].includes(known)) return { stage: "firmware", userId, returning: false };
  return advance({ stage: known, userId, returning: stored?.returning === true });
}
