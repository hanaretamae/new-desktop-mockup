import assert from "node:assert/strict";
import test from "node:test";
import { calculate, calculatorMarkup, figure, keyFor, shortened, typed } from "../src/apps/calculator.js";

test("it works out what is typed in the usual order", () => {
  for (const [text, result] of [["1+2×3", 7], ["(1+2)×3", 9], ["2^3^2", 512], ["−2^2", -4], ["7÷2", 3.5], ["0.1+0.2", 0.3], ["50+10%", 55], ["(2+3", 5], ["√(16)", 4], ["sin(30)", 0.5]]) {
    assert.equal(Number(calculate(text).toPrecision(12)), result, text);
  }
  assert.ok(Math.abs(calculate("sin(30)", { degrees: false }) - Math.sin(30)) < 1e-12);
});

test("what cannot be worked out is no number, and nothing throws", () => {
  assert.equal(calculate("2+"), null);
  assert.equal(calculate(""), null);
  assert.ok(!Number.isFinite(calculate("1÷0")));
  for (const text of ["", "(", ")", "×2", "alert(1)", "..", "2(", "%"]) assert.doesNotThrow(() => calculate(text), text);
  assert.match(figure(calculate("1÷0")), /defined|large/i);
});

test("keys of the keyboard are keys of the pad", () => {
  assert.equal(keyFor("7"), "7");
  assert.equal(keyFor("*"), "×");
  assert.equal(keyFor("/"), "÷");
  assert.equal(keyFor("Enter"), "=");
  assert.equal(keyFor("F5"), undefined);
});

test("a sign goes on from the result, a digit begins anew, and a function goes as a whole", () => {
  assert.equal(typed({ entry: "1+2", done: true, result: 3 }, "+"), "3+");
  assert.equal(typed({ entry: "1+2", done: true, result: 3 }, "4"), "4");
  assert.equal(typed({ entry: "2+", done: false }, "×"), "2×", "one sign takes the place of another");
  assert.equal(shortened("2+sin("), "2+");
});

test("the pad is drawn with and without the scientific keys", () => {
  const shown = { mode: "basic", degrees: true, list: [{ entry: "1+1", result: 2 }], entry: "1+1", done: false };
  for (const mode of ["basic", "more"]) assert.doesNotMatch(calculatorMarkup({ ...shown, mode }), /undefined|NaN/);
});
