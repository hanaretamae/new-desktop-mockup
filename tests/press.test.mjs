import test from "node:test";
import assert from "node:assert/strict";

import { PRESS_MS, pressRest } from "../src/ui/press.js";

test("a quick click keeps the button down long enough to be seen, a long one no longer", () => {
  assert.equal(pressRest(20), PRESS_MS - 20);
  assert.equal(pressRest(PRESS_MS), 0);
  assert.equal(pressRest(900), 0);
});
