import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { beginsAnew, STAGES, USERS, acceptsPassword, act, advance, isMachine, restoreSession, shelfUsers, userById, isRenewal } from "../src/session/session.js";
import { soundForStage } from "../src/sound/sounds.js";
import { DEFAULT_STATUS_LAYOUT, STATUS_PARTS, joinStatusParts, normalizeCustomization, normalizeStatusLayout, placeStatusPart, restoreCustomization } from "../src/state.js";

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
  for (const stage of ["desktop", "lock", "login", "off"]) {
    const signedIn = stage === "desktop" || stage === "lock" ? ["nagi"] : [];
    assert.deepEqual(restoreSession(at(stage)), { ...at(stage), signedIn, returning: false });
  }
  const moved = { welcome: "desktop", logout: "login", shutdown: "off", boot: "firmware", restart: "firmware" };
  for (const [from, to] of Object.entries(moved)) assert.equal(restoreSession(at(from)).stage, to, from);
});

test("the shelf tells who is signed in from the others", () => {
  const shelf = (session) => shelfUsers(session).map((side) => side.map(({ id }) => id));
  const all = USERS.map(({ id }) => id);
  let session = act({ ...restoreSession(null), stage: "login", userId: "nagi" }, "signIn");
  session = act(act(advance(session), "lock"), "switchUser");
  assert.deepEqual(shelf(session), [["nagi"], ["sora", "guest"]]);
  assert.deepEqual(shelf(restoreSession(session)), [["nagi"], ["sora", "guest"]], "also after a reload");
  session = advance(act({ ...session, userId: "guest" }, "signIn"));
  assert.deepEqual(shelf(session), [["nagi", "guest"], ["sora"]]);
  assert.deepEqual(shelf(act(session, "logout")), [["nagi"], ["sora", "guest"]], "only the one who logs out");
  assert.deepEqual(shelf(act(session, "restart")), [[], all]);
  assert.deepEqual(shelf(act(act(act(session, "lock"), "switchUser"), "shutdown")), [[], all]);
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

test("only the first user finds something on the workspaces and shelves", () => {
  assert.deepEqual(USERS.filter(({ empty }) => empty).map(({ id }) => id), ["nagi", "guest"]);
});

test("everyone but the guest needs some password", () => {
  assert.equal(acceptsPassword(userById("sora"), ""), false);
  assert.equal(acceptsPassword(userById("sora"), "x"), true);
  assert.equal(acceptsPassword(userById("guest"), ""), true);
  assert.equal(userById("nobody"), USERS[0]);
});

test("controls that are new since a customization was stored join the Control Center", () => {
  const old = { tray: ["wifi"], center: ["focus"], dock: [] };
  assert.deepEqual(restoreCustomization(old).center, ["focus", "theme", "language", "shelves"]);
  const known = ["tiling", "wifi", "focus", "nightShift", "volume", "battery", "theme", "language", "shelves"];
  assert.deepEqual(restoreCustomization({ ...old, known }).center, ["focus"], "removed ones stay away");
  assert.deepEqual(restoreCustomization({ ...old, tray: ["theme"] }).center, ["focus", "language", "shelves"]);
});

test("every part of the status bar has exactly one place", () => {
  const all = (layout) => Object.values(layout).flat().sort();
  assert.deepEqual(normalizeStatusLayout(null), DEFAULT_STATUS_LAYOUT);
  const odd = normalizeStatusLayout({ left: ["clock", "clock", "bogus"], right: ["clock", "app"] });
  assert.deepEqual(odd, { left: ["clock", "island", "workspaces"], center: [], right: ["app", "tray", "notices", "control"] });
  const moved = placeStatusPart(DEFAULT_STATUS_LAYOUT, "clock", "left", 0);
  assert.deepEqual(moved, { left: ["clock", "workspaces", "app"], center: ["island"], right: ["tray", "notices", "control"] });
  assert.deepEqual(all(moved), [...STATUS_PARTS].sort());
  assert.deepEqual(placeStatusPart(moved, "clock", "right").right, ["tray", "notices", "control", "clock"]);
  assert.deepEqual(placeStatusPart(moved, "clock", "nowhere"), moved);
  assert.deepEqual(DEFAULT_STATUS_LAYOUT.left, ["workspaces", "app"], "the defaults stay as they are");
});

test("a joined part of the status bar stays beside the other, a separate one where it is put", () => {
  // Stored before there were separate parts: nothing moves away.
  const old = normalizeCustomization({ status: { left: ["tray", "workspaces"], center: ["app"], right: ["clock"] } });
  assert.deepEqual(old.links, { island: true, center: true });
  assert.deepEqual(old.status, { left: ["tray", "notices", "control", "workspaces"], center: ["app"], right: ["clock", "island"] });

  const joined = joinStatusParts(placeStatusPart(placeStatusPart(DEFAULT_STATUS_LAYOUT, "clock", "left"), "control", "center"), { island: true, center: true });
  assert.deepEqual(joined, { left: ["workspaces", "app", "clock", "island"], center: ["notices", "control"], right: ["tray"] });

  const status = placeStatusPart(placeStatusPart(DEFAULT_STATUS_LAYOUT, "island", "left"), "notices", "center", 0);
  assert.deepEqual(normalizeCustomization({ status, links: { island: false, center: false } }).status, status);
  assert.deepEqual(normalizeCustomization({ status, links: { island: false } }).status.right, ["tray", "notices", "control"]);
});

test("shutting down and restarting load the page anew and go on after it, logging out does not", () => {
  assert.deepEqual(Object.keys(STAGES).filter(isRenewal), ["shutdown", "restart"]);
  for (const [stage, next] of [["shutdown", "off"], ["restart", "firmware"]]) {
    const kept = advance({ stage, userId: "nagi", signedIn: [], returning: false });
    const after = restoreSession(JSON.parse(JSON.stringify(kept)));
    assert.equal(after.stage, next);
    assert.equal(after.userId, "nagi");
    assert.deepEqual(after.signedIn, []);
  }
});

test("the desktop begins from the start only when nobody is signed in", () => {
  for (const stage of ["off", "firmware", "boot", "login"]) {
    assert.equal(beginsAnew({ stage, signedIn: [] }), true, stage);
    assert.equal(beginsAnew({ stage, signedIn: ["sora"] }), false, stage);
  }
  for (const stage of ["welcome", "desktop", "lock", "restart"]) assert.equal(beginsAnew({ stage, signedIn: [] }), false, stage);
});

test("the console shows the log of a start and an end as time passes", async () => {
  const { hasLog, logAt } = await import("../src/session/boot-log.js");
  assert.deepEqual(Object.keys(STAGES).filter(hasLog).sort(), ["boot", "restart", "shutdown"]);
  for (const stage of ["boot", "shutdown", "restart"]) {
    const counts = [0, 1000, 2500, 4000, STAGES[stage].after].map((passed) => logAt(stage, passed).length);
    assert.ok(counts[0] === 0 && counts.every((count, index) => !index || count > counts[index - 1]), stage);
    assert.equal(logAt(stage, STAGES[stage].after).length, logAt(stage, 1e9).length, "all is said before the stage ends");
  }
  assert.match(logAt("shutdown", 1e9).at(-1)[1], /power off/);
  assert.match(logAt("restart", 1e9).at(-1)[1], /starting again/);
  const [lit, out] = [["boot", "lit"], ["shutdown", "out"]].map(([stage, mark]) => logAt(stage, 1e9).filter(([own]) => own === mark).map(([, text]) => text));
  assert.deepEqual(lit.filter((text) => !out.includes(text)), [], "what is lit is put out");
  const { DRIVES, ROOT } = await import("../src/apps/file-tree.js");
  const names = JSON.stringify(DRIVES) + JSON.stringify(["boot", "shutdown", "restart"].flatMap((stage) => logAt(stage, 1e9))) + JSON.stringify(ROOT, (key, value) => (value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value)) : value));
  assert.doesNotMatch(names, /systemd|systemctl|pipewire|wayland|grub|linux|btrfs|ext4|vfat|exfat|ntfs|d-bus|networkmanager|bluetooth|plymouth/i, "no real software");
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  assert.doesNotMatch(view, /Esc(ape)?[^"\n]*<\/|<kbd>Esc/, "no word of it on the screen");
});

test("a click does not skip the start", async () => {
  const { readFile } = await import("node:fs/promises");
  const view = await readFile(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  const clicks = view.slice(view.indexOf('layer.addEventListener("click"'), view.indexOf('layer.addEventListener("pointermove"'));
  assert.ok(clicks.length > 100 && !clicks.includes("skip"));
});

test("Aquarelle starts and ends with four strokes, and asks on a page", async () => {
  const { SCREEN_SETS, formOf } = await import("../src/session/screen-sets.js");
  const { BOOT_FORMS: { bands: bandsMarkup }, pageMarkup } = await import("../src/session/paper-screens.js");
  assert.deepEqual(["boot", "login", "lock"].map((area) => SCREEN_SETS[area].map((set) => formOf(area, set))), [[null, "shapes", "run", "bands", null], [null, "shapes", "ledge", "page", "plates"], [null, "shapes", "ledge", "page", "plates"]]);
  const start = bandsMarkup({ label: "Starting", takes: 5400 });
  assert.equal(start.match(/--at:\d/g).length, 4);
  assert.match(start, /role="status" aria-label="Starting"/);
  assert.ok(!start.includes("<p>Starting") && bandsMarkup({ label: "Restarting…", takes: 1, ending: true }).includes("<p>Restarting…"));
  assert.match(pageMarkup({ heading: "Welcome", note: "Click", then: "Type" }), /<h1>Welcome<\/h1><p>Click<\/p><p class="page-then">Type/);
});

test("each form of the start says what goes on, and in words only at the end", async () => {
  const { BOOT_FORMS } = await import("../src/session/paper-screens.js");
  const { SCREEN_SETS } = await import("../src/session/screen-sets.js");
  assert.deepEqual(Object.keys(BOOT_FORMS), SCREEN_SETS.boot.map(({ form }) => form).filter(Boolean));
  for (const [form, draw] of Object.entries(BOOT_FORMS)) {
    assert.match(draw({ label: "Starting", takes: 5400 }), /role="status" aria-label="Starting"/, form);
    assert.doesNotMatch(draw({ label: "Starting", takes: 5400 }), /<p>Starting|undefined/, form);
    assert.match(draw({ label: "Restarting…", takes: 1, ending: true }), /is-ending[\s\S]*<p>Restarting…/, form);
  }
});

test("a screen hides the wallpaper only with a ground of its own, whatever its form", async () => {
  const { SCREEN_SETS, hidesWallpaper } = await import("../src/session/screen-sets.js");
  for (const [area, own] of [["login", ["enamel", "aquarelle", "bevel"]], ["lock", ["enamel", "aquarelle", "bevel"]]]) assert.deepEqual(SCREEN_SETS[area].filter((set) => hidesWallpaper(area, set)).map(({ id }) => id), own, area);
  assert.equal(hidesWallpaper("desktop"), false);
});

test("the ledge of Enamel has people, power and time on it, before the same folds of light when signing in and when locked", async () => {
  const { SCREEN_SETS, groundMoves, screenValues } = await import("../src/session/screen-sets.js");
  const { screenSetChoice } = await import("../src/design/set-previews.js");
  for (const area of ["login", "lock"]) {
    const set = SCREEN_SETS[area].find(({ id }) => id === "enamel");
    const values = screenValues(area, set);
    assert.equal(values["screen-veil"], "none", area);
    assert.notEqual(values["screen-ground"], "none", area);
    assert.ok(groundMoves(area, set), area);
    const choice = screenSetChoice(area, "enamel", "stage");
    assert.match(choice, /<i class="session-ledge">/, area);
    assert.ok(choice.includes("session-beams"), area);
  }
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  assert.match(view, /if \(onLedge\(\)\) return bringUp\(id\);/);
  assert.match(view, /if \(onLedge\(\)\) return letGo\(focus\);/);
  assert.match(view, /if \(ground\) lightSilk\(ground, /);
  assert.match(readFileSync(new URL("../src/design/set-previews.js", import.meta.url), "utf8"), /querySelectorAll\("\.session-beams"\)\) sampleSilk\(/, "the picture in the settings has the same light");
  assert.match(view, /old\.classList\.toggle\("is-covered", covers\);/, "the wallpaper does not shine through between two screens");
  assert.match(view, /shiftTiles\(\(\) => tile\.classList\.add\("is-away"\)/, "whoever is chosen leaves the ledge");
  assert.match(view, /home\.classList\.remove\("is-away"\);\s*leaving\?\.classList\.add\("is-away"\);/, "and has the place back afterwards");
  assert.match(view, /class="session-ask"[^\n]*Enter your password to begin/, "asked for above the field");
  const { beams } = await import("../src/session/paper-screens.js");
  assert.doesNotMatch(beams, /NaN|undefined| id=/, "drawn twice on a page, so without names");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.is-ledge > \.session-ledge \{/);
  assert.match(css, /--bowed: polygon\([\s\S]*?\.is-block \.slab-sway > i,[\s\S]*?clip-path: var\(--bowed\);/, "square glass with corners that are only just rounded and sides that are bent a little");
  assert.match(view, /onLedge\(\) \? glassMark\("ox-login"\) : loginLogo\(\)/, "the ox is of the same glass");
  assert.match(view, /onLedge\(\) \? SMALL_BLOCK : ""/, "the small pictures have the glass of the large one");
  assert.match(css, /\.is-ledge \.session-user:is\(:hover, :focus-visible\) \.user-avatar::before \{\s*opacity: 0;/, "who is pointed at is seen in colour");
  assert.doesNotMatch(css, /#ffb23e/, "no orange line around people or field");
  assert.match(view, /if \(view\.matches\("\.is-ledge"\)\) return sinkAway\(view\);/, "ledge and people sink as one piece");
  assert.match(css, /\.is-ledge\.is-flying > :is\(\.session-beams, \.session-brand\) \{/, "ground and logo go last");
  assert.doesNotMatch(css, /is-tray\b/, "nothing is left of the panel it had before");
});

test("people in Pebble have two outlines each, and no two the same", async () => {
  const { faceShapes } = await import("../src/session/paper-screens.js");
  const faces = [0, 1, 2].map(faceShapes);
  assert.equal(new Set(faces).size, 3);
  for (const face of faces) assert.match(face, /^--face:polygon\([^"]+\);--face-lit:polygon\([^"]+\)$/);
});

test("in Pebble the clock lies on a shape, and all there is to do stands on one panel beside it", async () => {
  const { CLOCK_SHAPE } = await import("../src/session/paper-screens.js");
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(CLOCK_SHAPE, /^--clock-shape:polygon\([^"]+\)$/);
  assert.match(css, /\.is-shapes > \.session-clock::before \{[^}]*clip-path: var\(--clock-shape\);/);
  assert.match(css.split("\n.shape-panel {")[1].split("}")[0], /background: var\(--opaque-bg\);/);
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  assert.equal(view.match(/inPanel\(\) \? (?:`\$\{clockMarkup\(\)\}\$\{)?panelMarkup\(/g).length, 3, "signing in, the greeting and the lock screen");
  assert.match(view, /if \(inPanel\(\)\) return growRow\(id\);/, "nobody flies: a row grows where it is");
  const { BOOT_FORMS } = await import("../src/session/paper-screens.js");
  assert.doesNotMatch(BOOT_FORMS.shapes({ label: "Starting", takes: 1 }), /shape-piece/, "nothing but the logo and the name");
  const { SCREEN_SETS } = await import("../src/session/screen-sets.js");
  assert.equal(SCREEN_SETS.boot.find(({ id }) => id === "pebble").values["screen-boot-ground"], "#000000");
});

test("Bevel starts and ends with a box that shows every part of the system", async () => {
  const { endMarkup, startMarkup, waitMarkup } = await import("../src/session/start-panel.js");
  const { LAMPS } = await import("../src/session/boot-log.js");
  const { ICONS } = await import("../src/design/icons.js");
  const { SCREEN_SETS, hasPanel } = await import("../src/session/screen-sets.js");
  const { ja } = await import("../src/locales/ja.js").then((module) => ({ ja: module.ja ?? module.default }));
  assert.deepEqual(["boot", "login", "lock"].map((area) => SCREEN_SETS[area].map((set) => hasPanel(area, set))), [[false, false, false, false, true], [false, false, false, false, true], [false, false, false, false, false]]);
  const start = startMarkup({ label: "Starting", takes: STAGES.boot.after });
  assert.ok(start.includes(`--takes:${STAGES.boot.after}ms`));
  for (const [, what] of LAMPS) assert.ok(start.includes(`Starting: ${what}`) && ja[what], what);
  assert.equal(start.match(/--at:\d/g).length, LAMPS.length);
  assert.ok(!start.includes("undefined") && ICONS);
  assert.match(endMarkup({ label: "Shutting down…", takes: 1, last: "You can now switch off the computer." }), /start-over"><p>You can now/);
  assert.match(endMarkup({ label: "Restarting…", takes: 1 }), /start-over"><p><\/p>/);
  assert.match(waitMarkup({ label: "Logging out…", takes: 1 }), /role="status"/);
});

test("the sign-in screen says who is signed in: in a list at once, on the shelf once chosen", async () => {
  const { readFileSync } = await import("node:fs");
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  assert.match(view, /isIn && \(isPage\(\) \|\| inPanel\(\)\) \? `<small>\$\{t\("Signed in"\)\}/);
  assert.match(view, /const isInside = \(user\) => session\.stage === "login" && /, "not on the lock screen or in the greeting");
  assert.match(view, /<p>\$\{isInside\(user\) \? t\("Signed in"\) : ""\}<\/p>/);
});

test("the screen of the end stays for as long as its sound", async () => {
  const { endTimes } = await import("../src/session/session.js");
  assert.equal(endTimes("shutdown").after, STAGES.shutdown.after, "as before without a sound");
  assert.deepEqual(endTimes("restart", { sound: 10400 }), { shown: 10400, after: 11700 });
  const read = endTimes("shutdown", { sound: 10400, hasLast: true });
  assert.ok(read.shown === 10400 && read.after - read.shown >= 2000, "the last line can be read");
});

test("the lock screen on plates says who is using the computer, in both languages", () => {
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  const ja = readFileSync(new URL("../src/locales/ja.js", import.meta.url), "utf8");
  assert.match(view, /lockNotice = \(\) => formOf\("lock"\) === "plates"/);
  assert.match(view, /Only \{name\} can unlock it\.", \{ name: t\(currentUser\(\)\.name\) \}/);
  for (const text of ["This computer is in use and has been locked.", "Only {name} can unlock it."]) assert.ok(ja.includes(`"${text}"`));
  assert.match(view, /pageLogo\("lock"\) \}\)\}\$\{clockMarkup\(\)\}\$\{lockNotice\(\)\}/);
});

test("from and to the screens of the computer the picture changes at once, and what an end shows goes at once", () => {
  assert.deepEqual(["off", "firmware", "setup", "menu", "boot", "login", "shutdown", "restart"].filter(isMachine), ["off", "firmware", "setup", "menu"]);
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  assert.match(view, /const cuts = isMachine\(stage\) \|\| isMachine\(before\);/);
  assert.match(view, /if \(cuts\) old\.remove\(\);/);
  assert.match(view, /const first = !before \|\| cuts;/, "and the new one does not fade in");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const ends = css.match(/animation: session-out [^;]*var\(--shown[^;]*;/g);
  assert.equal(ends.length, 4);
  for (const end of ends) assert.match(end, /session-out 0\.01s /);
});

test("with one thing of the tray open the pointer opens the others, up to the Control Center", () => {
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(main, /els\.statusbar\.addEventListener\("pointermove", openTrayUnderPointer\);/);
  const body = main.split("function openTrayUnderPointer(event) {")[1].split("\n}\n")[0];
  assert.match(body, /closest\("\.permission-popup"\) \? document\.elementsFromPoint/, "also under the open permissions, which cover the icons");
  assert.match(body, /if \(!ui\.permissionsOpen && kind !== "control" && kind !== "detail"\) return;/, "nothing opens before a press");
  for (const part of ["#task-tray [data-control-detail]", "#notices-button, #control-center-button", ".permission-summary"]) assert.ok(body.includes(part), part);
});

test("words below the password in Pebble may take two lines", () => {
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css.split(".shape-panel .session-who .session-note {")[1].split("}")[0], /white-space: normal;/);
});

test("the start of Enamel shows no words below the bar, the end says what it does", async () => {
  const { BOOT_FORMS } = await import("../src/session/paper-screens.js");
  const [start, end] = [false, true].map((ending) => BOOT_FORMS.run({ label: "Starting", takes: 5400, ending }));
  assert.match(start, /<p><\/p>/);
  assert.match(start, /aria-label="Starting"/, "it is read out");
  assert.match(end, /<p>Starting<\/p>/);
});

test("the name goes with the logo of glass at the start, when signing in and in the apps", async () => {
  const { osName } = await import("../src/design/brand.js");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(osName({ manner: "glass" }), /class="os-name is-glass"/);
  for (const place of ["\\.run-plate \\.shorthorn-word", "\\.session-brand \\.os-name\\.os-name \\.shorthorn-word", "\\.os-name\\.is-glass\\.is-glass\\.is-glass \\.shorthorn-word"]) assert.match(css, new RegExp(`${place}[^{]*\\{[^}]*font-weight: 300;`), place);
});

test("a Theme Set can be chosen before the computer is on", () => {
  const view = readFileSync(new URL("../src/session/session-view.js", import.meta.url), "utf8");
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(view, /off: \(\) =>[\s\S]*?class="session-options">[^\n]*class="session-design"[^\n]*options\.designs\(\)\}<\/span><\/div>/, "among the options at the bottom right");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /\.session-options button/, "the white words of the buttons are not for the menu");
  assert.match(main, /designs: \(\) => themeSetMenu\(/, "as a pull-down menu");
  assert.match(view, /if \(stage === "off"\) options\.selectKey\(event\);/, "with the keys as well");
  assert.match(view, /if \(design\) options\.chooseDesign\(design\);/);
});

test("the light on the pane of the clock on the ledge runs out softly", async () => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const pane = css.match(/\.is-ledge > \.session-clock strong \{([^}]*)\}/)[1];
  const lights = pane.match(/background: ([^;]+);/)[1];
  assert.match(lights, /^radial-gradient\([^,]*at 50% -/, "from above");
  // Two steps close to each other would be an edge.
  for (const light of lights.split(/, (?=radial-gradient|linear-gradient)/)) {
    const steps = [...light.matchAll(/(?:\)|transparent) ([\d.]+)(%|px)/g)];
    for (const [, at, unit] of steps) assert.ok(unit === "%" && (Number(at) >= 15 || Number(at) === 0), light);
  }
  assert.match(css, /\n\.session-clock strong i \{\s*font-style: normal;/, "the colon is upright on every screen");
});
