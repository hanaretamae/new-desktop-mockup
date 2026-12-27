import test from "node:test";
import assert from "node:assert/strict";

import { addDays, addMonths, dayKey, monthDays } from "../src/apps/calendar.js";

test("a month is always six weeks from Sunday", () => {
  const days = monthDays(2026, 11).map(dayKey);
  assert.equal(days.length, 42);
  assert.deepEqual([days[0], days[2], days[32], days[41]], ["2026-11-29", "2026-12-01", "2026-12-31", "2027-01-09"]);
  assert.equal(monthDays(2026, 1).map(dayKey)[0], "2026-02-01", "a month that starts on Sunday");
  assert.equal(monthDays(2026, 1, 1).map(dayKey)[0], "2026-01-26", "from Monday");
  assert.equal(monthDays(2026, 5, 1).map(dayKey)[0], "2026-06-01");
});

test("moving by days and months crosses month and year ends", () => {
  assert.equal(dayKey(addDays({ year: 2026, month: 11, day: 31 }, 1)), "2027-01-01");
  assert.equal(dayKey(addDays({ year: 2026, month: 2, day: 1 }, -7)), "2026-02-22");
  assert.equal(dayKey(addMonths({ year: 2026, month: 0, day: 31 }, 1)), "2026-02-28");
  assert.equal(dayKey(addMonths({ year: 2026, month: 0, day: 15 }, -1)), "2025-12-15");
});
