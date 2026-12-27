import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { APP_ABOUT, APP_LINKS, APP_RELEASES, APPS, SYSTEM_MAKER } from "../src/data.js";
import { ICONS } from "../src/design/icons.js";
import ja from "../src/locales/ja.js";
import { MEMORY, MONITOR_SECTIONS, SAMPLES, addSample, appLoad, latest, monitorMarkup, plotMarkup, plotPoints, plotTable, sampleAt, sampleOf } from "../src/apps/monitor.js";
import * as State from "../src/state.js";
import { twoWindows } from "./two-windows.mjs";

const app = (id, open = 1, stored = 0) => ({ id, name: id, open, stored, csd: false, docked: true, permissions: ["Files"] });

test("an app uses more with more windows, and nothing without one", () => {
  assert.deepEqual(appLoad("notes", { open: 0, stored: 0 }), { cpu: 0, memory: 0 });
  for (let tick = 0; tick < 50; tick += 1) {
    const one = appLoad("browser", { open: 1, stored: 0 }, tick);
    const three = appLoad("browser", { open: 3, stored: 0 }, tick);
    assert.ok(three.cpu > one.cpu && three.memory > one.memory && one.cpu > 0);
    const all = sampleOf(Object.keys(APPS).map((id) => app(id, 5)), tick, 60);
    assert.ok(all.cpu <= 100 && all.memory <= MEMORY);
  }
});

test("a minute of samples is kept, the newest at the right", () => {
  let samples = [];
  for (let tick = 0; tick < SAMPLES + 5; tick += 1) samples = addSample(samples, sampleOf([app("notes")], tick, tick));
  assert.equal(samples.length, SAMPLES);
  assert.equal(latest("frames", samples), `${SAMPLES + 4} fps`);
  const points = plotPoints([0, 50, 100], 100);
  assert.equal(points.at(-1)[0], 100);
  assert.deepEqual(points.map(([, y]) => y), [100, 50, 0]);
  assert.equal(sampleAt(3, 1), 2);
  assert.equal(sampleAt(3, 0), -1, "nothing was measured that early");
  assert.match(plotMarkup("cpu", samples, 0.5), /plot-tip/);
  assert.doesNotMatch(plotMarkup("cpu", samples), /plot-tip/);
  assert.equal(plotTable(samples).match(/<tr>/g).length, 1 + SAMPLES / 5);
});

test("the pages of the monitor say what is simulated, and are translated", () => {
  const data = { apps: [app("notes")], chosen: app("notes"), tick: 1, samples: [sampleOf([app("notes")], 1, 60)], view: "charts", names: (id) => id, permissions: [{ title: "Files and folders", description: "D", apps: ["code"] }] };
  const [apps, performance, permissions] = MONITOR_SECTIONS.map((section) => monitorMarkup(section, data));
  assert.match(apps, /data-monitor-app="notes" aria-pressed="true"[\s\S]*simulated[\s\S]*data-monitor-close="notes"/);
  assert.equal(performance.match(/<small>Simulated<\/small>/g).length, 2);
  assert.match(performance, /Measured in this browser/);
  assert.match(permissions, /data-app-glyph="code"/);
  for (const { label, title, icon } of MONITOR_SECTIONS) assert.ok(ja[label] && ja[title] && ICONS[icon], label);
});

test("every app has a version, a sentence and links", () => {
  for (const [id, { thirdParty }] of Object.entries(APPS)) {
    const [version, since, maker = SYSTEM_MAKER] = APP_RELEASES[id];
    assert.match(version, /^\d+\.\d+$/);
    assert.ok(since > 2000);
    assert.equal(maker !== SYSTEM_MAKER, Boolean(thirdParty), id);
    assert.ok(ja[APP_ABOUT[id]], id);
  }
  for (const [, label] of APP_LINKS) assert.ok(ja[label], label);
});

test("details are a window of their own that the app itself does not count", () => {
  const start = twoWindows();
  const shown = State.openAbout(start, "music");
  const about = Object.values(shown.windows).find(State.isAbout);
  assert.equal(about.appId, "music");
  assert.equal(shown.focusedWindowId, about.id);
  assert.equal(Object.values(State.openAbout(shown, "music").windows).filter(State.isAbout).length, 1, "a second time it is only focused");
  const tiles = (state) => State.getTiledWindows(state).map(({ id }) => id);
  assert.deepEqual(tiles(shown), tiles(start), "it takes no tile");
  const placed = State.openAbout(start, "music", { x: 610, y: 251 });
  const { x, y } = placed.windows[placed.focusedWindowId];
  assert.deepEqual([x, y], [610, 251]);
  const other = State.focusWindow(shown, tiles(shown)[0]);
  assert.ok(State.getWindowZIndex(other, other.windows[about.id]) > State.getWindowZIndex(other, other.windows[tiles(shown)[0]], true), "tiles stay below it");
  const more = State.openNewWindow(shown, "music");
  assert.equal(more.windows[more.focusedWindowId].content, "music");
  assert.notEqual(State.launchApp(shown, "music").focusedWindowId, about.id);
  const app = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(app, /csd: false, supportsMenu: false/);
});
