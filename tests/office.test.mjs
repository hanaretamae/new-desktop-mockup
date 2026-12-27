import assert from "node:assert/strict";
import test from "node:test";
import { answerMail, mailDefaults, mailMarkup, moveMail, readMail } from "../src/apps/mail.js";
import { calendarMarkup, comingUp } from "../src/apps/calendar-page.js";
import { SYSINFO_SECTIONS, reportOf, sysinfoMarkup } from "../src/apps/sysinfo.js";
import { APPS, CALENDAR_EVENTS } from "../src/data.js";
import { DRIVES } from "../src/apps/file-tree.js";

const boxOf = (boxes, id) => boxes.find((box) => box.id === id).messages;

test("a mail is put away, brought back and answered", () => {
  let boxes = mailDefaults();
  const [first, second] = boxOf(boxes, "inbox");
  boxes = moveMail(boxes, first.id, "archive");
  assert.equal(boxOf(boxes, "archive")[0].id, first.id);
  assert.ok(!boxOf(boxes, "inbox").some(({ id }) => id === first.id));
  boxes = moveMail(boxes, first.id, "inbox");
  assert.equal(boxOf(boxes, "inbox")[0].id, first.id);
  assert.equal(moveMail(boxes, first.id, "inbox"), boxes, "it is there already");
  assert.equal(answerMail(boxes, second.id, "  \n"), boxes, "nothing was written");
  boxes = answerMail(answerMail(boxes, second.id, "Yes.\nTuesday."), second.id, "And thanks");
  const [last, before] = boxOf(boxes, "sent");
  assert.equal(before.subject, `Re: ${second.subject}`);
  assert.deepEqual(before.body, ["Yes.", "Tuesday."]);
  assert.equal(last.preview, "And thanks");
  assert.notEqual(last.id, before.id);
});

test("a mail that was opened is no longer new", () => {
  const boxes = mailDefaults();
  const fresh = boxOf(boxes, "inbox").find(({ unread }) => unread);
  assert.ok(!boxOf(readMail(boxes, fresh.id), "inbox").some(({ unread }) => unread));
});

test("every mailbox is drawn, also without a mail", () => {
  for (const box of mailDefaults()) {
    assert.doesNotMatch(mailMarkup(mailDefaults(), box, box.messages[0], { answering: true }), /undefined|NaN/, box.id);
    assert.match(mailMarkup(mailDefaults(), { ...box, messages: [] }), /empty/);
  }
});

test("what an answer says is no markup", () => {
  const boxes = answerMail(mailDefaults(), mailDefaults()[0].messages[0].id, "<img src=x>");
  const sent = boxes.find(({ id }) => id === "sent");
  assert.doesNotMatch(mailMarkup(boxes, sent, sent.messages[0]), /<img/);
});

test("the calendar lists what comes after the chosen day, in order", () => {
  const today = { year: 2026, month: 11, day: 23 };
  assert.deepEqual(comingUp(CALENDAR_EVENTS, "2026-12-23", 2).map(([key]) => key), ["2026-12-26", "2026-12-28"]);
  for (const [key, { title, time, until, place }] of Object.entries(CALENDAR_EVENTS)) assert.ok(title && time < until && place, key);
  const page = calendarMarkup({ today, month: null, day: null, events: CALENDAR_EVENTS });
  assert.match(page, /is-today is-chosen/);
  assert.match(page, /09:00–12:00/);
  assert.match(calendarMarkup({ today, month: null, day: "2026-12-24", events: CALENDAR_EVENTS }), /Nothing is planned/);
});

test("the report on the computer holds every page and every app", () => {
  const now = { up: 7200, memory: 4800, width: 1440, height: 900, ratio: 1.5, depth: 24, theme: "Light", design: "Aurora", icons: "Aurora", sounds: "Aurora", language: "English", network: "Wi-Fi" };
  const report = reportOf(now);
  for (const { label } of SYSINFO_SECTIONS) assert.ok(report.includes(`\n${label}\n`), label);
  for (const { name } of Object.values(APPS)) assert.ok(report.includes(`${name}:`), name);
  for (const { name } of DRIVES) assert.ok(report.includes(`${name}:`), name);
  assert.match(report, /2160 × 1350/);
  assert.doesNotMatch(report, /undefined|NaN/);
  for (const section of SYSINFO_SECTIONS) assert.doesNotMatch(sysinfoMarkup(section, now), /undefined|NaN/, section.id);
});
