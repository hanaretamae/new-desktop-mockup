import test from "node:test";
import assert from "node:assert/strict";

import { logAt } from "../src/session/boot-log.js";
import { COMPUTER, CORES, HOST, PROCESSOR } from "../src/computer.js";
import { FIRMWARE_PAGES, SELF_TEST } from "../src/session/firmware.js";
import { nodeAt } from "../src/apps/folders.js";
import { FETCH_GROUPS, fetched, hornfetchMarkup, uptime } from "../src/apps/hornfetch.js";
import { MEMORY } from "../src/apps/monitor.js";
import { runCommand } from "../src/apps/shell.js";
import { act, restoreSession, timed } from "../src/session/session.js";

const now = { up: 95 * 60000, memory: 4096, width: 1920, height: 1200, theme: "Dark", locale: "ja_JP.UTF-8" };

test("hornfetch tells of the system, the computer and what runs on it", () => {
  const facts = Object.fromEntries(fetched(now).flat());
  assert.deepEqual(Object.keys(facts).map((name) => name.replace(/ \(.*/, "")), ["OS", "Host", "Kernel", "Packages", "Uptime", "CPU", "GPU", "Memory", "Swap", "Disk", "Display", "Battery", "DE", "Window Manager", "Theme", "Shell", "Terminal", "Locale"]);
  assert.equal(facts.Uptime, "1 hour, 35 mins");
  assert.equal(facts.Memory, "4.00 GiB / 16.00 GiB (25%)");
  assert.match(facts[`Display (${COMPUTER.display.name})`], /^1920x1200 @ 60 Hz/);
  const markup = hornfetchMarkup("<sora>", now);
  assert.ok(markup.includes("&lt;sora&gt;") && !markup.includes("undefined"));
  assert.equal(markup.match(/<i style/g).length, 16);
});

test("its settings list what it shows, and every console starts it", () => {
  const listed = [...nodeAt("~/.config/hornfetch/config.kdl").text.matchAll(/^ {4}(\w+)$/gm)].map(([, name]) => name).filter((name) => !["title", "line", "colors"].includes(name));
  assert.deepEqual(listed, FETCH_GROUPS.flat());
  assert.match(nodeAt("~/.shotshrc").text, /^hornfetch$/m);
  assert.ok(nodeAt("/usr/bin/hornfetch") && nodeAt("/usr/bin/fastfetch") === undefined);
  assert.match(runCommand("help", { cwd: "~", user: "sora" }).lines[0].map(({ text }) => text).join(""), /hornfetch/);
});

test("the processor is of another company than the computer, and all agree on both", () => {
  assert.notEqual(COMPUTER.processor.maker, COMPUTER.maker);
  assert.ok(!PROCESSOR.includes(COMPUTER.maker) && HOST.startsWith(COMPUTER.maker));
  const cores = `${PROCESSOR}, ${CORES} cores`;
  assert.ok(SELF_TEST.some((line) => line.includes(cores)));
  assert.ok(FIRMWARE_PAGES[0].info.some(([, value]) => value === cores));
  assert.ok(logAt("boot", 1e9).some(([, text]) => text.includes(cores)));
  assert.ok(nodeAt("/proc/cpuinfo").text.includes(`vendor_id   : ${COMPUTER.processor.maker}`));
  assert.equal(MEMORY, COMPUTER.memory);
});

test("the uptime counts from the start of the system, also after a reload", () => {
  assert.equal(uptime(0), "0 mins");
  assert.equal(uptime((4 * 1440 + 4 * 60 + 1) * 60000), "4 days, 4 hours, 1 min");
  const session = timed({ stage: "boot", userId: "sora" }, 100);
  assert.equal(timed(act(session, "skip"), 900).since, 100);
  assert.equal(restoreSession({ ...session, stage: "desktop" }).since, 100);
  assert.equal(timed({ ...session, stage: "firmware" }, 900).since, undefined);
});
