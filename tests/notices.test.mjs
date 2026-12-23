import test from "node:test";
import assert from "node:assert/strict";

import { APPS } from "../src/data.js";
import { INITIAL_NOTICES, MAX_NOTICES, NOTICE_SAMPLES, addNotice, initialNotices, noticeAge, removeNotice, surplusBanners, swipeEnds } from "../src/notices.js";
import ja from "../src/locales/ja.js";

test("new notifications come first and the list has an end", () => {
  let list = initialNotices(0);
  for (let index = 0; index < 40; index += 1) list = addNotice(list, { id: `n${index}` });
  assert.equal(list.length, MAX_NOTICES);
  assert.equal(list[0].id, "n39");
  assert.ok(!removeNotice(list, "n39").some(({ id }) => id === "n39"));
});

test("the age of a notification", () => {
  const minute = 60000;
  assert.deepEqual([0, 0.9, 4, 59, 60, 1440].map((minutes) => noticeAge(0, minutes * minute)), ["", "", "4m", "59m", "1h", "1d"]);
});

test("banners make room before alerts, the oldest first", () => {
  const banners = [{ id: "a", alert: true }, { id: "b" }, { id: "c" }, { id: "d" }];
  assert.deepEqual(surplusBanners(banners), ["b"]);
  assert.deepEqual(surplusBanners(banners.slice(0, 3)), []);
  assert.deepEqual(surplusBanners(["a", "b", "c", "d"].map((id) => ({ id, alert: true }))), ["a"]);
});

test("a notification goes when it is swiped far or fast, and not when pulled back", () => {
  assert.equal(swipeEnds(200, 0, 340), true);
  assert.equal(swipeEnds(-200, 0, 340), true);
  assert.equal(swipeEnds(60, 0.1, 340), false);
  assert.equal(swipeEnds(60, 0.9, 340), true);
  assert.equal(swipeEnds(60, -0.9, 340), false);
});

test("senders exist and their texts are translated", () => {
  for (const { appId } of NOTICE_SAMPLES) assert.ok(APPS[appId], appId);
  for (const { title, text } of [...INITIAL_NOTICES, ...NOTICE_SAMPLES]) assert.ok(ja[title] && ja[text], title);
});
