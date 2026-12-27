import test from "node:test";
import assert from "node:assert/strict";

import { installScrollbars, knobPlace, scrollBy } from "../src/ui/scrollbar.js";

test("the knob shows how much is seen and where", () => {
  assert.deepEqual(knobPlace(1000, 500, 0, 400), { length: 200, start: 0 });
  assert.deepEqual(knobPlace(1000, 500, 250, 400), { length: 200, start: 100 });
  assert.deepEqual(knobPlace(1000, 500, 900, 400), { length: 200, start: 200 }, "not past the end");
});

test("the knob of a long page can still be taken", () => {
  const { length, start } = knobPlace(100000, 500, 99500, 400);
  assert.equal(length, 32);
  assert.equal(start + length, 400);
  assert.equal(knobPlace(1000, 20, 0, 12).length, 12, "but it is never longer than its track");
});

test("dragging the knob from end to end scrolls from end to end", () => {
  const { length } = knobPlace(3000, 500, 0, 480);
  assert.equal(Math.round(scrollBy(3000, 500, 480, 480 - length)), 2500);
  assert.equal(scrollBy(500, 500, 480, 50), 0, "nothing to scroll");
});

test("each panel that gets a bar is what the bar is placed in, whatever the material", async () => {
  const { allStyles } = await import("./stylesheet.mjs");
  const css = allStyles();
  for (const host of [".window", ".popover", ".palette-panel", ".clipboard-panel"]) {
    const own = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selectors]) => selectors.replace(/\/\*[\s\S]*?\*\//g, "").split(",").some((selector) => selector.trim() === host));
    assert.ok(own.some(([, , body]) => /(^|[\s;])position: (relative|absolute|fixed)/.test(body)), host);
  }
});

test("the bar of a sidebar goes with it, and does not come back while the sidebar is away", (context) => {
  // Just enough of a page: one area that scrolls, in a sidebar, in a window
  const made = [];
  const node = (parentElement = null) => {
    const names = new Set();
    return {
      parentElement, names, style: {}, offsetWidth: 200, offsetHeight: 500, clientLeft: 0, clientTop: 0, scrollLeft: 0, scrollTop: 0,
      scrollHeight: 200, clientHeight: 200, scrollWidth: 200, clientWidth: 200,
      get isConnected() { return Boolean(this.parentElement); },
      classList: { add: (...all) => all.forEach((name) => names.add(name)), remove: (...all) => all.forEach((name) => names.delete(name)), toggle: (name, on) => (on ? names.add(name) : names.delete(name)) },
      setAttribute() {}, addEventListener() {}, matches: () => false,
      append(child) { child.parentElement = this; }, appendChild(child) { child.parentElement = this; return child; }, remove() { this.parentElement = null; },
      contains(other) { for (let at = other; at; at = at.parentElement) if (at === this) return true; return false; },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 500, right: 200, bottom: 500 }),
    };
  };
  const heard = {};
  const root = Object.assign(node(), { addEventListener: (type, act) => { (heard[type] ??= []).push(act); } });
  const frame = node(root);
  const aside = node(frame);
  const area = Object.assign(node(aside), { scrollHeight: 2000, closest: () => frame });
  const old = Object.fromEntries(["document", "window", "getComputedStyle", "Element"].map((name) => [name, globalThis[name]]));
  Object.assign(globalThis, {
    Element: Object,
    document: { createElement: () => { const made1 = node(); made.push(made1); return made1; }, addEventListener: (type, act) => { (heard[type] ??= []).push(act); } },
    window: { setTimeout: () => 1, clearTimeout() {}, addEventListener() {} },
    getComputedStyle: () => ({ overflowY: "auto", overflowX: "hidden", color: "black" }),
  });
  context.after(() => Object.assign(globalThis, old));
  let away = false;
  const bars = installScrollbars(root, { isAway: () => away });
  const scroll = () => { area.scrollTop += 10; heard.scroll.forEach((act) => act({ target: area })); };
  const shown = () => made.filter(({ names, parentElement }) => names.has("is-shown") && parentElement).length;
  scroll();
  assert.equal(shown(), 1);
  bars.leave(node());
  assert.equal(shown(), 1, "another sidebar leaves it alone");
  away = true;
  bars.leave(aside);
  assert.equal(shown(), 0);
  scroll();
  assert.equal(shown(), 0);
  away = false;
  scroll();
  assert.equal(shown(), 1);
});
