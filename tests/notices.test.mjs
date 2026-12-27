import test from "node:test";
import assert from "node:assert/strict";

import { APPS } from "../src/data.js";
import { THREADS, addMessage, messageRows, nextAnswer, readThread, threadOf } from "../src/apps/messages.js";
import { noticeMore, noticeTools, noticeWords, noticeList, noticeOlder } from "../src/desktop/notice-view.js";
import { saysMore, splitHint, tooltipPlace } from "../src/ui/tooltip.js";
import { answerNotice, codeOf, groupNotices, normalizeNoticeGroups, sampleCode, BANNER_PLACES, INITIAL_NOTICES, MAX_HISTORY, MAX_NOTICES, NOTICE_SAMPLES, addNotice, dragMeans, bannerGrowth, bannerPlace, currentNotices, dismissNotices, initialNotices, noticeAge, pastNotices, removeNotice, restoreNotices, surplusBanners, swipeEnds, RANDOM_SENDER, noticesToSend } from "../src/desktop/notices.js";
import ja from "../src/locales/ja.js";

test("new notifications come first and the list has an end", () => {
  let list = initialNotices(0);
  for (let index = 0; index < 40; index += 1) list = addNotice(list, { id: `n${index}` });
  assert.equal(currentNotices(list).length, MAX_NOTICES);
  assert.equal(pastNotices(list).length, 40 + INITIAL_NOTICES.length - MAX_NOTICES, "what does not fit is in the history");
  assert.equal(list[0].id, "n39");
  assert.ok(!removeNotice(list, "n39").some(({ id }) => id === "n39"));
});

test("one that is swiped away stays in the history until that is cleared, also after a reload", () => {
  const list = dismissNotices(initialNotices(0), ["notice-2"]);
  assert.deepEqual(pastNotices(list).map(({ id }) => id), ["notice-2"]);
  assert.equal(currentNotices(list).length, INITIAL_NOTICES.length - 1);
  assert.deepEqual(restoreNotices(JSON.parse(JSON.stringify(list))), list);
  let long = [];
  for (let index = 0; index < MAX_HISTORY + 50; index += 1) long = dismissNotices(addNotice(long, { id: `n${index}` }), [`n${index}`]);
  assert.equal(long.length, MAX_HISTORY);
  assert.equal(long[0].id, `n${MAX_HISTORY + 49}`);
});

test("only a list of notifications is restored", () => {
  assert.equal(restoreNotices(null), null);
  assert.deepEqual(restoreNotices([]), [], "a cleared history stays empty");
  const [notice, ...others] = restoreNotices([{ id: "a", title: "A", text: "B", at: 1, color: "red;x:y", extra: 1 }, { id: "b" }, null]);
  assert.deepEqual(others, []);
  assert.deepEqual(notice, { id: "a", title: "A", text: "B", at: 1, icon: "bell", color: "#8fb8ff" });
});

test("a banner grows out of a pill at its own side of the screen", () => {
  assert.equal(bannerPlace("nowhere"), "top-right");
  const size = { width: 348, height: 72, radius: 18 };
  const start = (place) => ({ ...bannerGrowth(place, size, 40).shell[0], ...bannerGrowth(place, size, 40).banner[0] });
  assert.equal(start("top-left").inset, "0px 216px 40px 0px");
  assert.equal(start("top-center").inset, "0px 108px 40px 108px");
  assert.equal(start("bottom-right").inset, "40px 0px 0px 216px");
  for (const place of BANNER_PLACES) {
    assert.equal(start(place).transform, `translateY(${place.startsWith("top") ? -40 : 40}px)`);
    const { banner, shell } = bannerGrowth(place, size, 40);
    assert.equal(banner.at(-1).transform, "none");
    assert.equal(shell.at(-1).inset, "0px 0px 0px 0px");
    assert.equal(shell.at(-1).borderRadius, "18px");
  }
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
  const people = THREADS.map(({ name }) => name);
  for (const { title, text, more = [], choices = [], kind } of [...INITIAL_NOTICES, ...NOTICE_SAMPLES]) {
    for (const words of [title, text, ...more, ...choices, ...(kind ? [kind] : [])]) assert.ok(ja[words] || people.includes(words) || words === "Studio North", words);
  }
});

test("notifications of one app are a group, the one with the newest first", () => {
  const list = [{ id: "1", appId: "mail" }, { id: "2" }, { id: "3", appId: "mail" }, { id: "4", icon: "bell" }];
  assert.deepEqual(groupNotices(list).map(({ key, notices }) => [key, notices.map(({ id }) => id)]), [["mail", ["1", "3"]], ["system", ["2", "4"]]]);
  assert.deepEqual(normalizeNoticeGroups(null), { center: true, popups: true });
  assert.deepEqual(normalizeNoticeGroups({ popups: false }), { center: true, popups: false });
  assert.equal(noticeMore(0, {}), "");
  assert.match(noticeMore(2, {}), /aria-expanded="false".*is-double/);
});

test("a notification can be answered in place and is in the history with its answer", () => {
  const base = { id: "1", title: "A", text: "B", at: 0, appId: "messages" };
  assert.equal(noticeTools(base), "");
  assert.match(noticeTools({ ...base, reply: { thread: "mina" } }), /data-notice-tool="reply"/);
  assert.match(noticeTools({ ...base, reply: { thread: "mina" } }, { draft: 'a"<' }), /data-notice-form.*value="a&quot;&lt;"/);
  assert.equal(noticeTools({ ...base, choices: ["Accept", "Maybe"] }).match(/data-choice/g).length, 2);
  const code = { ...base, code: "012345", until: 30000 };
  assert.match(noticeTools(code, { now: 10000 }), /--code-age:-10000ms.*012 345.*data-notice-tool="copy"/);
  assert.doesNotMatch(noticeTools(code, { now: 30000 }), /012|copy/, "over");
  assert.equal(codeOf(sampleCode(() => 0.0001)), "000 100");
  const [done] = answerNotice([{ ...base, reply: { thread: "mina" } }], "1", "<b>", true);
  assert.ok(done.past);
  assert.equal(noticeTools(done), "");
  assert.match(noticeWords(done), /You: &lt;b&gt;/);
  assert.deepEqual(restoreNotices([{ ...done, choices: [1], code: "12", until: 5 }])[0], done);
});

test("what is sent is in the conversation, and the answers follow each other", () => {
  let threads = addMessage(THREADS, "jon", { own: true, text: "Will do.", time: "1:00" });
  assert.equal(threadOf(threads, "jon").messages.length, THREADS[1].messages.length + 1);
  const first = nextAnswer(threadOf(threads, "jon"));
  threads = addMessage(threads, "jon", { text: first, time: "1:01" }, { unread: true });
  assert.equal(threadOf(threads, "jon").unread, 1);
  assert.equal(threadOf(readThread(threads, "jon"), "jon").unread, 0);
  threads = addMessage(threads, "jon", { own: true, text: "<i>", time: "1:02" });
  assert.notEqual(nextAnswer(threadOf(threads, "jon")), first);
  assert.match(messageRows(threadOf(threads, "jon")), /&lt;i&gt;/);
  for (const { messages, answers } of THREADS) for (const text of [...messages.map((message) => message.text), ...answers]) assert.ok(ja[text], text);
});

test("tooltips stay on the screen, part the keys and do not repeat what can be read", () => {
  const screen = { width: 1000, height: 600 };
  const box = (left, top) => ({ left, right: left + 20, top, bottom: top + 20 });
  assert.deepEqual(tooltipPlace(box(490, 100), { width: 100, height: 30 }, screen), { left: 450, top: 128, side: "below", point: 50 });
  assert.equal(tooltipPlace(box(490, 570), { width: 100, height: 30 }, screen).side, "above");
  const corner = tooltipPlace(box(976, 0), { width: 100, height: 30 }, screen);
  assert.equal(corner.left, 892);
  assert.equal(corner.point, 88);
  assert.deepEqual(splitHint("Preview (Space)"), { words: "Preview", keys: "Space" });
  assert.deepEqual(splitHint("Open launcher (Ctrl/Cmd+K)"), { words: "Open launcher", keys: "Ctrl/Cmd+K" });
  assert.deepEqual(splitHint("Notes (old)"), { words: "Notes (old)", keys: "" });
  assert.equal(saysMore("Files", " Files ", false), false);
  assert.equal(saysMore("Files", "Files", true), true);
  assert.equal(saysMore("Close", "", false), true);
});

test("lines set a group that is spread out apart from its neighbours", () => {
  const row = { markup: "r" };
  const group = { markup: "g", spread: true };
  const lines = (...parts) => noticeList(parts).replace(/<hr[^>]*>/g, "|").replace(/<[^>]*>/g, "");
  assert.equal(lines(row, row), "rr");
  assert.equal(lines(row, group, row), "r|g|r");
  assert.equal(lines(group, group), "g|g");
  assert.equal(lines(group), "g");
});

test("the others of a group in a pop-up look like the newest one", () => {
  const markup = noticeOlder([NOTICE_SAMPLES[4]], { attrs: () => ({ "data-older": "x" }), age: () => "4m" });
  assert.match(markup, /class="banner-main"[^>]*data-older="x"/);
  assert.match(markup, /notification-icon/);
  assert.match(markup, /<time>4m<\/time>/);
});

test("test notifications come from one app in a row, or from another each time", () => {
  const group = noticesToSend(4, 10);
  assert.equal(group.length, 10);
  assert.ok(group.every(({ appId, more, kind }) => appId === "mail" && more === undefined && kind === undefined));
  assert.equal(new Set(group.slice(0, 3).map(({ text }) => text)).size, 3);
  for (const random of [Math.random, () => 0, () => 0.999]) {
    const mixed = noticesToSend(RANDOM_SENDER, 10, random);
    assert.equal(mixed.length, 10);
    mixed.slice(1).forEach(({ title }, index) => assert.notEqual(title, mixed[index].title));
  }
});

test("a notification that is swiped away is never carried to a shelf by mistake", () => {
  assert.equal(dragMeans(3, 4), null);
  assert.equal(dragMeans(900, 0), "swipe", "however far");
  assert.equal(dragMeans(300, 90), "swipe", "also when the hand slips");
  assert.equal(dragMeans(-60, 50), "swipe");
  assert.equal(dragMeans(4, 12), null, "the first pixels do not decide yet");
  assert.equal(dragMeans(20, 60), "carry");
  assert.equal(dragMeans(-20, -60), "carry");
});

test("where its time runs down like sand, a short text goes sooner than a long one", async () => {
  const { bannerStay } = await import("../src/desktop/notices.js");
  assert.deepEqual([bannerStay(), bannerStay(false, 3)], [5200, 5200]);
  assert.deepEqual([1, 2, 3].map((lines) => bannerStay(true, lines)), [4000, 8000, 8000]);
  const { VISUAL_SETS } = await import("../src/design/visual-sets.js");
  assert.deepEqual(VISUAL_SETS.filter(({ countdown }) => countdown === "sand").map(({ id }) => id), ["enamel"]);
});

test("the sets without movement say in figures how long a banner stays", async () => {
  const { VISUAL_SETS } = await import("../src/design/visual-sets.js");
  const { bannerCountdown } = await import("../src/ui/components.js");
  assert.deepEqual(VISUAL_SETS.filter(({ countdown }) => countdown).map(({ id }) => id), ["enamel", "aquarelle", "bevel"]);
  assert.match(bannerCountdown(), /class="banner-time"[^>]*><i><b><\/b><\/i><span><em><\/em> s left<\/span>/);
});
