import test from "node:test";
import assert from "node:assert/strict";

import { FIRMWARE_ITEMS, FIRMWARE_PAGES, firmwareDefaults, firmwareSettings, isChanged, isUsable, keepsLogo, loadFirmware, normalizeFirmware, saidOf, saveFirmware, turned } from "../src/session/firmware.js";
import { firmwareMarkup } from "../src/session/firmware-view.js";
import { act, advance, restoreSession } from "../src/session/session.js";
import { allStyles } from "./stylesheet.mjs";

const storage = (entries = {}) => {
  const items = new Map(Object.entries(entries));
  return { items, getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
};

test("the setup is reached from the firmware and starts the computer again", () => {
  const setup = act({ stage: "firmware", userId: "sora" }, "setup");
  assert.equal(setup.stage, "setup");
  assert.equal(advance(setup), setup, "it waits");
  assert.equal(restoreSession(setup).stage, "setup", "also after a reload");
  assert.equal(act(setup, "leaveSetup").stage, "firmware");
  assert.equal(act({ stage: "boot" }, "setup").stage, "boot", "too late");
});

test("the system can restart to the setup, once", () => {
  let session = act({ stage: "desktop", userId: "sora", signedIn: ["sora"] }, "restartToSetup");
  assert.deepEqual([session.stage, session.signedIn], ["restart", []]);
  // The page is loaded anew on the way.
  session = restoreSession(JSON.parse(JSON.stringify(advance(session))));
  assert.equal(session.stage, "firmware");
  session = advance(session);
  assert.equal(session.stage, "setup");
  session = act(session, "leaveSetup");
  assert.equal(advance(session).stage, "boot");
  assert.equal(advance(advance(act({ stage: "desktop" }, "restart"))).stage, "boot", "a plain restart goes past it");
});

test("choices go round, and what needs the logo rests without it", () => {
  let settings = firmwareDefaults();
  for (const { id, options } of FIRMWARE_ITEMS) {
    let next = settings;
    for (const [, label] of options) {
      assert.ok(label && saidOf(next, id));
      next = turned(next, id);
    }
    assert.deepEqual(next, settings, id);
    assert.deepEqual(turned(turned(settings, id), id, -1), settings);
    assert.ok(isChanged(turned(settings, id), settings));
  }
  settings = turned(turned(settings, "keepLogo"), "logo");
  assert.ok(!isUsable(settings, "logoColor") && isUsable(settings, "colors"));
  assert.equal(turned(settings, "logoColor"), settings);
  assert.ok(!keepsLogo(settings) && keepsLogo(turned(settings, "logo")));
  assert.deepEqual(FIRMWARE_PAGES.flatMap(({ items = [] }) => items), FIRMWARE_ITEMS.map(({ id }) => id));
});

test("its settings are kept apart, and those from the time before are taken over", () => {
  const old = storage({ "new-desktop-mockup/config/long-login": "start {\n maker-logo #true\n maker-color #true\n}" });
  assert.deepEqual(loadFirmware(old), { ...firmwareDefaults(), keepLogo: true, logoColor: "color" });
  old.items.delete("new-desktop-mockup/config/long-login");
  assert.equal(loadFirmware(old).keepLogo, true, "once and for all");
  saveFirmware(old, { ...firmwareDefaults(), colors: "blue" });
  assert.equal(firmwareSettings().colors, "blue");
  assert.equal(loadFirmware(old).colors, "blue");
  assert.deepEqual(loadFirmware(storage({ "new-desktop-mockup/firmware-v1": "{" })), firmwareDefaults());
  assert.deepEqual(normalizeFirmware({ colors: "pink", logo: 1 }), firmwareDefaults());
});

test("at power-on there is the logo or the self-test, and the way to the setup", () => {
  const [logo, test] = [firmwareMarkup(firmwareDefaults()), firmwareMarkup({ ...firmwareDefaults(), logo: false })];
  assert.ok(logo.includes("maker-mark") && !logo.includes("firmware-test"));
  assert.ok(!test.includes("maker-mark") && test.includes("16384 MB  OK"));
  for (const markup of [logo, test]) {
    assert.equal(markup.match(/data-session-action="(setup|bootMenu)"/g).join(), 'data-session-action="setup",data-session-action="bootMenu"');
    assert.ok(markup.includes("F8") && !markup.includes("F12"), "not the key of the tools of the browser");
  }
  assert.match(firmwareMarkup({ ...firmwareDefaults(), logoColor: "color" }), /maker-blue/);
});

test("F8 leads to the ways to start, and each of them does what it says", async () => {
  const { START_OPTIONS, bootMenuMarkup } = await import("../src/session/boot-menu.js");
  const { STAGES, isRenewal } = await import("../src/session/session.js");
  const menu = act({ stage: "firmware", userId: "sora" }, "bootMenu");
  assert.equal(menu.stage, "menu");
  assert.equal(advance(menu), menu, "it waits");
  assert.equal(restoreSession(menu).stage, "menu", "also after a reload");
  assert.equal(act(menu, "leaveMenu").stage, "firmware");
  assert.deepEqual(START_OPTIONS.map(({ action }) => act(menu, action).stage), ["boot", "boot", "boot", "login", "setup", "off"]);
  for (const { action, label, help } of START_OPTIONS) assert.ok(label && help && bootMenuMarkup().includes(`data-session-action="${action}"`), action);
  // A safe start lasts until the computer goes off or starts again.
  assert.ok(!act(menu, "startNormally").safe);
  let session = act(menu, "startSafely");
  for (const step of ["signIn", "lock", "unlock", "logout"]) {
    session = act(STAGES[session.stage].next ? advance(session) : session, step);
    assert.equal(session.safe, true, step);
    if (session.stage === "welcome") session = advance(session);
  }
  assert.equal(restoreSession({ ...session, stage: "desktop" }).safe, true);
  for (const way of ["shutdown", "restart"]) {
    const end = act({ ...session, stage: "desktop" }, way);
    assert.ok(isRenewal(end.stage) && !end.safe && !advance(end).safe, way);
  }
});

test("neither a set nor the theme reaches the screens of the computer", () => {
  const css = allStyles();
  const fixed = css.match(/#app \.session \.session-stage:is\(\.session-stage-firmware, \.session-stage-setup, \.session-stage-menu\) \{([^}]*)\}/)[1];
  // Every value of a set or of the theme that their styles use has one of its own there.
  for (const [, found, body] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = found.replace(/:not\(\.firmware-setup[^)]*\)/, "");
    if (!/\.(firmware-|boot-menu|maker-|session-firmware(?!\.is-starting))/.test(selector) || /is-starting/.test(selector)) continue;
    for (const [, name] of body.matchAll(/var\(--([\w-]+)/g)) assert.ok(name.startsWith("fw-") || fixed.includes(`--${name}:`), `${selector.trim()}: ${name}`);
  }
});

test("words can be read in all colours of the setup", async () => {
  const { parseColor, relativeLuminance } = await import("../src/design/color.js");
  const css = allStyles();
  const base = css.match(/\n\.firmware-setup \{([^}]*)\}/)[1];
  for (const [id] of FIRMWARE_ITEMS.find((item) => item.id === "colors").options) {
    const own = css.match(new RegExp(`\\.firmware-setup\\[data-colors="${id}"\\] \\{([^}]*)\\}`))?.[1] ?? (id === "graphite" ? "" : assert.fail(id));
    const color = (name) => relativeLuminance(parseColor([...(base + own).matchAll(new RegExp(`--fw-${name}: (#[0-9a-f]{6})`, "g"))].at(-1)[1]));
    for (const [ink, ground] of [["ink", "ground"], ["soft", "ground"], ["value", "ground"], ["bar-ink", "bar"], ["pick-ink", "pick"]]) {
      const [light, dark] = [color(ink), color(ground)].sort((a, b) => b - a);
      assert.ok((light + 0.05) / (dark + 0.05) >= 4.5, `${id}: ${ink} on ${ground}`);
    }
  }
});
