import assert from "node:assert/strict";
import { test } from "node:test";
import { rulerStep, stepFrame, timecode } from "../lib/timecode.ts";

test("timecode counts frames, then seconds, then minutes", () => {
  assert.equal(timecode(0, 30), "00:00:00:00");
  assert.equal(timecode(1.5, 30), "00:00:01:15");
  assert.equal(timecode(59.999, 24), "00:01:00:00");
  assert.equal(timecode(3725, 25), "01:02:05:00");
  assert.equal(timecode(-4, 30), "00:00:00:00");
});

test("stepping moves exactly one frame and stops at both ends", () => {
  let at = 0;
  for (let i = 0; i < 30; i++) at = stepFrame(at, 1, 30, 10);
  assert.equal(timecode(at, 30), "00:00:01:00");
  assert.equal(timecode(stepFrame(at, -1, 30, 10), 30), "00:00:00:29");
  assert.ok(stepFrame(0, -1, 30, 10) < 0.01);
  assert.equal(stepFrame(10, 1, 30, 10), 10);
});

test("ruler marks never crowd each other", () => {
  for (const pps of [0.4, 2, 9, 33, 180]) assert.ok(rulerStep(pps) * pps >= 70 || rulerStep(pps) === 1200);
});
