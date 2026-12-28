import assert from "node:assert/strict";
import test from "node:test";
import { inSlices } from "../src/sound/audio.js";

test("a piece in slices has every note once, at its time, and the same length", () => {
  const parts = [{ score: [{ at: 0, id: 1 }, { at: 4.5, id: 2 }, { at: 2, id: 3 }], length: 5 }, { score: [{ at: 0.5, id: 4 }], length: 3.5 }];
  const slices = inSlices((index) => parts[index] ?? null, 2);
  const found = [];
  let begin = 0;
  for (let index = 0, slice; (slice = slices(index)); index += 1) {
    assert.equal(slice, slices(index), "the same object, by which a rendered one is found");
    for (const { at, id } of slice.score) {
      assert.ok(at >= 0 && at < 2);
      found.push([id, begin + at]);
    }
    begin += slice.length;
  }
  assert.equal(begin, 8.5);
  assert.deepEqual(found.sort(([a], [b]) => a - b), [[1, 0], [2, 4.5], [3, 2], [4, 5.5]]);
});

test("a piece without an end is read only as far as it is needed", () => {
  let read = 0;
  const slices = inSlices((index) => { read = index; return { score: [], length: 4 }; }, 2);
  assert.equal(slices(3).length, 2);
  assert.ok(read < 4);
});
