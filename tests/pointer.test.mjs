import assert from "node:assert/strict";
import { allStyles } from "./stylesheet.mjs";
import test from "node:test";
import ja from "../src/locales/ja.js";
import { ICON_SETS, useIconSet } from "../src/icons.js";
import { POINTER_KINDS, POINTER_LOOKS, POINTER_PIXELS, POINTER_SIZES, SHAKE_MS, cursorKind, cursorValue, defaultPointer, isShake, normalizePointer, pointerMarkup, shakeForce, springStep, withSample } from "../src/pointer.js";

const css = allStyles();
const run = (places, step = 25) => places.map(([x, y], index) => ({ x, y, time: index * step }));

test("only known looks and sizes are taken", () => {
  assert.deepEqual(normalizePointer(null), defaultPointer());
  assert.deepEqual(normalizePointer({ look: "pink", size: "huge", shake: false }), { look: "auto", size: "huge", shake: false });
});

test("the body is black in white by default, the other way round, or yellow", () => {
  const colors = (look) => [...pointerMarkup("default", look, 32).matchAll(/stroke="(#\w+)"/g)].map(([, color]) => color);
  assert.deepEqual(colors("black"), ["#ffffff", "#0b0d12"]);
  assert.deepEqual(colors("white"), ["#0b0d12", "#ffffff"]);
  assert.deepEqual(colors("contrast"), ["#ffffff", "#000000", "#ffe500"]);
});

test("every cursor of the stylesheet has a shape and falls back to that of the browser", () => {
  const used = [...css.matchAll(/cursor: ([^;!]+?)(?: !important)?;/g)].map(([, value]) => value).filter((value) => value !== "inherit");
  assert.ok(used.length > 40);
  for (const value of used) {
    const [, kind, fallback] = value.match(/^var\(--cursor-([a-z-]+), ([a-z-]+)\)$/) || [];
    assert.ok(kind && kind === fallback && POINTER_KINDS.includes(kind), value);
  }
});

test("a cursor names its shape at the end, a blank one too", () => {
  for (const kind of POINTER_KINDS) {
    const value = cursorValue(kind, "black", 32);
    const [, x, y] = value.match(/"\) (\d+) (\d+), /);
    assert.ok(x < 32 && y < 32, kind);
    for (const text of [value, cursorValue(kind, "white", 80, true)]) assert.equal(cursorKind(text), kind);
  }
  assert.equal(cursorKind("auto"), "default");
});

test("shaking is told from moving", () => {
  const shake = run([[500, 300], [600, 310], [500, 300], [610, 290], [490, 300]]);
  assert.ok(shake.at(-1).time < SHAKE_MS);
  assert.ok(isShake(shake));
  assert.ok(isShake(shake.map(({ x, y, time }) => ({ x: y, y: x, time }))), "up and down as well");
  assert.ok(!isShake(run([[0, 0], [200, 50], [500, 90], [900, 200]])), "a long way in one direction");
  assert.ok(!isShake(run([[0, 0], [300, 0], [0, 0]])), "there and back");
  assert.ok(!isShake(run([[0, 0], [20, 0], [0, 0], [20, 0], [0, 0], [20, 0]])), "a trembling hand");
  assert.ok(!isShake([]));
});

test("looks and sizes are translated", () => {
  for (const [, label] of [...POINTER_LOOKS, ...POINTER_SIZES]) assert.ok(ja[label], label);
  assert.deepEqual(Object.keys(POINTER_PIXELS), POINTER_SIZES.map(([id]) => id));
});

test("the pointer swells like a drop: a little too far, then it rests", () => {
  let state = { value: 1, speed: 0 };
  let most = 0;
  for (let frame = 0; frame < 120; frame += 1) {
    state = springStep(state, 4, 1 / 60, { stiffness: 210, damping: 17 });
    most = Math.max(most, state.value);
  }
  assert.ok(most > 4.05 && most < 5, String(most));
  assert.ok(Math.abs(state.value - 4) < 0.01);
  const slow = springStep({ value: 1, speed: 0 }, 4, 0.05, { stiffness: 210, damping: 17 });
  assert.ok(slow.value > 1 && slow.value < 2, "a late frame does not throw it off");
});

test("wilder shaking makes it larger", () => {
  const force = (reach) => shakeForce(run([[0, 0], [reach, 0], [0, 0], [reach, 0]]));
  assert.ok(force(120) > force(60) && force(4000) === 1 && shakeForce([]) === 0.6);
});

test("only the large pointer is glossy", () => {
  assert.doesNotMatch(pointerMarkup("default", "black", 32), /gloss/);
  assert.match(pointerMarkup("default", "black", 32, "large"), /pointer-gloss/);
});

test("over a sample the pointer looks like it, and what it does not say stays as chosen", () => {
  const chosen = { look: "white", size: "large", shake: false };
  assert.deepEqual(withSample(chosen, { sampleLook: "contrast" }), { ...chosen, look: "contrast" });
  assert.deepEqual(withSample(chosen, { pointerSize: "small" }), { ...chosen, size: "small" });
  assert.deepEqual(withSample(chosen, { pointerLook: "system" }), { ...chosen, look: "system" });
  assert.deepEqual(withSample(chosen), chosen);
});

test("each design has a pointer of its own, in the look it asks for", () => {
  const arrows = new Set();
  for (const { id, pointers } of ICON_SETS) {
    useIconSet(id);
    for (const kind of POINTER_KINDS) assert.doesNotMatch(pointerMarkup(kind, "auto", 32), /undefined|NaN/, `${id} ${kind}`);
    assert.equal(pointerMarkup("default", "auto", 32), pointerMarkup("default", pointers.line?.own ?? "black", 32), id);
    arrows.add(pointers.shapes.default.strokes[0][0]);
  }
  assert.equal(arrows.size, ICON_SETS.length);
  useIconSet("enamel");
  assert.match(pointerMarkup("default", "auto", 32), /drop-shadow[\s\S]*fill="#c4d9f6"/);
  assert.doesNotMatch(pointerMarkup("default", "contrast", 32), /#c4d9f6/, "high contrast has no shades");
  useIconSet(ICON_SETS[0].id);
});
