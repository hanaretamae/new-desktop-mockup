import test from "node:test";
import assert from "node:assert/strict";

import { STAGES, USERS, acceptsPassword, act, advance, restoreSession, userById } from "../src/session.js";
import { soundForStage } from "../src/sounds.js";
import { DEFAULT_STATUS_LAYOUT, STATUS_PARTS, normalizeStatusLayout, placeStatusPart, restoreCustomization } from "../src/state.js";

const at = (stage) => ({ stage, userId: "nagi" });
const arrive = (session) => {
  const seen = [session.stage];
  while (STAGES[session.stage].next) {
    session = advance(session);
    seen.push(session.stage);
  }
  return seen;
};

test("the computer starts up to the sign-in and from there to the desktop", () => {
  assert.deepEqual(arrive(act(at("off"), "power")), ["firmware", "boot", "login"]);
  assert.deepEqual(arrive(act(at("login"), "signIn")), ["welcome", "desktop"]);
});

test("the ways out of the desktop", () => {
  assert.deepEqual(arrive(act(at("desktop"), "lock")), ["lock"]);
  assert.equal(act(at("lock"), "unlock").stage, "desktop");
  assert.equal(act(at("lock"), "switchUser").stage, "login");
  assert.deepEqual(arrive(act(at("desktop"), "logout")), ["logout", "login"]);
  assert.deepEqual(arrive(act(at("desktop"), "shutdown")), ["shutdown", "off"]);
  assert.deepEqual(arrive(act(at("desktop"), "restart")), ["restart", "firmware", "boot", "login"]);
});

test("an action that does not fit the stage changes nothing", () => {
  for (const [stage, action] of [["lock", "signIn"], ["login", "unlock"], ["boot", "lock"], ["off", "shutdown"], ["desktop", "power"], ["desktop", "nonsense"]]) {
    const session = at(stage);
    assert.equal(act(session, action), session, `${action} in ${stage}`);
  }
});

test("a new tab waits for the power button, a reload stays where it was", () => {
  assert.equal(restoreSession(null).stage, "off");
  assert.equal(restoreSession({ stage: "nonsense" }).stage, "off");
  for (const stage of ["desktop", "lock", "login", "off"]) assert.deepEqual(restoreSession(at(stage)), { ...at(stage), returning: false });
  const moved = { welcome: "desktop", logout: "login", shutdown: "off", boot: "firmware", restart: "firmware" };
  for (const [from, to] of Object.entries(moved)) assert.equal(restoreSession(at(from)).stage, to, from);
});

test("only signing in after logging out, and unlocking, sound like signing in", () => {
  const sounds = (session, actions) => {
    const heard = [];
    const go = (next) => {
      heard.push(soundForStage(next.stage, session.stage, next.returning));
      session = next;
    };
    for (const action of actions) {
      go(act(session, action));
      while (STAGES[session.stage].next) go(advance(session));
    }
    return heard.filter(Boolean);
  };
  assert.deepEqual(sounds(restoreSession(null), ["power", "signIn"]), ["startup"]);
  assert.deepEqual(sounds(at("desktop"), ["logout", "signIn"]), ["signOut", "signIn"]);
  assert.deepEqual(sounds(at("desktop"), ["lock", "unlock"]), ["lock", "signIn"]);
  assert.deepEqual(sounds(at("desktop"), ["logout", "restart", "signIn"]), ["signOut", "shutdown", "startup"]);
});

test("everyone but the guest needs some password", () => {
  assert.equal(acceptsPassword(userById("sora"), ""), false);
  assert.equal(acceptsPassword(userById("sora"), "x"), true);
  assert.equal(acceptsPassword(userById("guest"), ""), true);
  assert.equal(userById("nobody"), USERS[0]);
});

test("controls that are new since a customization was stored join the Control Center", () => {
  const old = { tray: ["wifi"], center: ["focus"], dock: [] };
  assert.deepEqual(restoreCustomization(old).center, ["focus", "theme", "language"]);
  const known = ["tiling", "wifi", "focus", "nightShift", "volume", "battery", "theme", "language"];
  assert.deepEqual(restoreCustomization({ ...old, known }).center, ["focus"], "removed ones stay away");
  assert.deepEqual(restoreCustomization({ ...old, tray: ["theme"] }).center, ["focus", "language"]);
});

test("every part of the status bar has exactly one place", () => {
  const all = (layout) => Object.values(layout).flat().sort();
  assert.deepEqual(normalizeStatusLayout(null), DEFAULT_STATUS_LAYOUT);
  const odd = normalizeStatusLayout({ left: ["clock", "clock", "bogus"], right: ["clock", "app"] });
  assert.deepEqual(odd, { left: ["clock", "workspaces"], center: [], right: ["app", "tray"] });
  const moved = placeStatusPart(DEFAULT_STATUS_LAYOUT, "clock", "left", 0);
  assert.deepEqual(moved, { left: ["clock", "workspaces", "app"], center: [], right: ["tray"] });
  assert.deepEqual(all(moved), [...STATUS_PARTS].sort());
  assert.deepEqual(placeStatusPart(moved, "clock", "right").right, ["tray", "clock"]);
  assert.deepEqual(placeStatusPart(moved, "clock", "nowhere"), moved);
  assert.deepEqual(DEFAULT_STATUS_LAYOUT.left, ["workspaces", "app"], "the defaults stay as they are");
});
