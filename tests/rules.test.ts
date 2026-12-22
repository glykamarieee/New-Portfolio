import assert from "node:assert/strict";
import { test } from "node:test";
import { fillLevel, insideZone } from "../lib/rules/index.ts";

test("a poor indoor fix does not report a child as gone", () => {
  assert.equal(insideZone(true, 190, 100, 100), true);
  assert.equal(insideZone(true, 201, 100, 100), false);
  assert.equal(insideZone(true, 260, 100, 400), false, "the margin stops at 150 m");
});

test("coming back needs a reading inside the zone itself", () => {
  assert.equal(insideZone(false, 140, 100, 100), false);
  assert.equal(insideZone(false, 99, 100, 100), true);
});

test("fill level uses the same limits as the server", () => {
  assert.deepEqual(fillLevel(500, 60, 500), { percent: 100, level: "full" });
  assert.equal(fillLevel(60 + 440 * 0.2, 60, 500).level, "empty");
  assert.equal(fillLevel(60 + 440 * 0.5, 60, 500).level, "half");
  assert.equal(fillLevel(0, 60, 500).percent, 0);
});
