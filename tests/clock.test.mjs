import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { CITIES, CLOCK_SECTIONS, clockDefaults, clockMarkup, createClock, handsAt, lapMarks, lapTime, minutesAhead, minutesUntil, restoreClock, ringsAt, timeLeft, timerShare } from "../src/apps/clock.js";

const at = (hours, minutes, day = 21) => new Date(2026, 11, day, hours, minutes); // 21 December 2026 is a Monday
// What main.js gives the apps, with nothing on the screen
const deskOf = (extra = {}) => ({ read: () => null, write() {}, windows: () => [], redraw() {}, chosen: () => true, entry: (win, entries) => entries[0], timerChanged() {}, timerTicked() {}, sound() {}, ring() {}, ...extra });

test("the timer shows minutes, and hours only when there are some", () => {
  assert.equal(timeLeft(300), "5:00");
  assert.equal(timeLeft(9), "0:09");
  assert.equal(timeLeft(3661), "1:01:01");
  assert.equal(timerShare({ seconds: 75, length: 300 }), 0.25);
  assert.equal(timerShare({ seconds: 0, length: 0 }), 0);
});

test("a city is as far ahead as its zone", () => {
  assert.equal(minutesAhead("Asia/Kolkata", at(12, 0)) - minutesAhead("UTC", at(12, 0)), 330);
  assert.equal(minutesAhead("Asia/Tokyo", at(23, 30)) - minutesAhead("UTC", at(23, 30)), 540);
  for (const { zone, id } of CITIES) assert.ok(Number.isInteger(minutesAhead(zone, at(8, 0))), id);
});

test("an alarm rings at its next time, on the days it is set for", () => {
  assert.equal(minutesUntil({ time: "07:30", days: [] }, at(7, 0)), 30);
  assert.equal(minutesUntil({ time: "07:00", days: [] }, at(7, 0)), 1440, "this minute has passed");
  assert.equal(minutesUntil({ time: "07:00", days: [3] }, at(7, 0)), 2 * 1440);
  assert.equal(minutesUntil({ time: "06:00", days: [1] }, at(7, 0)), 7 * 1440 - 60, "a week later");
  assert.ok(ringsAt({ on: true, time: "07:00", days: [1] }, at(7, 0)));
  assert.ok(!ringsAt({ on: true, time: "07:00", days: [2] }, at(7, 0)));
  assert.ok(!ringsAt({ on: false, time: "07:00", days: [] }, at(7, 0)));
});

test("the shortest and the longest lap are marked from the third on", () => {
  assert.deepEqual(lapMarks([5, 3]), {});
  assert.deepEqual(lapMarks([5, 3, 9]), { best: 1, worst: 2 });
  assert.match(lapTime(61230), /1:01\.23/);
});

test("no hand of a dial ever runs back", () => {
  const [before, after] = [handsAt(at(23, 59)), handsAt(at(0, 1, 22))];
  for (const hand of ["hour", "minute", "second"]) assert.ok(after[hand] > before[hand], hand);
});

test("what is stored of the clock is checked", () => {
  assert.deepEqual(restoreClock(null), clockDefaults());
  const { cities, alarms, minutes } = restoreClock({ cities: ["paris", "atlantis"], alarms: [{ time: "99:99" }, "x"], minutes: -4 });
  assert.ok(!cities.includes("atlantis"));
  assert.ok(alarms.every(({ time }) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)));
  assert.ok(minutes >= 1);
});

test("the timer starts, stops, takes another length and is reset", () => {
  const clock = createClock(deskOf());
  assert.deepEqual([clock.timer.seconds, clock.timer.running], [300, false]);
  clock.toggleTimer();
  assert.ok(clock.timer.running && clock.timer.ends > Date.now());
  clock.act("timer-more");
  assert.equal(clock.timer.seconds, 360);
  clock.toggleTimer();
  assert.ok(!clock.timer.running);
  clock.act("timer-length", "10");
  assert.equal(clock.timer.seconds, 600);
  const { timer } = clock;
  clock.reset();
  assert.equal(clock.timer, timer, "main.js keeps hold of it");
  assert.equal(timer.seconds, 300);
});

test("the timer rings once when its time is up, however late the tick comes", () => {
  const rung = [];
  const clock = createClock(deskOf({ ring: (notice) => rung.push(notice) }));
  clock.toggleTimer();
  clock.timer.ends = Date.now() - 5000;
  clock.tick();
  clock.tick();
  assert.equal(rung.filter(({ target }) => target.clock === "timer").length, 1);
  assert.ok(!clock.timer.running);
});

test("every page of the clock is drawn", () => {
  const timer = { length: 300, seconds: 120, running: true, ends: 0 };
  for (const section of CLOCK_SECTIONS) {
    const page = clockMarkup(section, { kept: clockDefaults(), days: [1], watch: { running: false, laps: [3, 4, 5] }, passed: 12, timer }, at(9, 41));
    assert.doesNotMatch(page, /undefined|NaN/, section.id);
  }
});

test("what runs in the clock does not fade at its ends as a name that passes by does", () => {
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const names = readFileSync(new URL("../src/ui/long-names.js", import.meta.url), "utf8");
  const [, name] = names.match(/classList\.add\("([\w-]+)"\)/);
  assert.match(css, new RegExp(`\\.${name}:is\\([^{]*\\{[^}]*mask-image`), "the name itself still fades");
  assert.doesNotMatch(css, /(^|\n)#app#app \.is-running/);
  assert.notEqual(name, "is-running");
});
