import assert from "node:assert/strict";
import { test } from "node:test";
import { differenceText, hourText, offsetOf, sharedHours, wallTime, within } from "../lib/time.ts";

const summer = Date.UTC(2026, 6, 1, 12);
const winter = Date.UTC(2026, 11, 22, 12);

test("offsets follow each zone, including daylight saving", () => {
  assert.equal(offsetOf("Asia/Manila", winter), 480);
  assert.equal(offsetOf("America/New_York", winter), -300);
  assert.equal(offsetOf("America/New_York", summer), -240);
  assert.equal(offsetOf("Asia/Kolkata", winter), 330);
  assert.equal(offsetOf("UTC", winter + 123), 0, "fractions of a second do not matter");
});

test("wall time crosses midnight correctly", () => {
  const w = wallTime("Asia/Manila", Date.UTC(2026, 11, 31, 16, 0, 5));
  assert.deepEqual([w.year, w.month, w.day, w.hour, w.second], [2027, 1, 1, 0, 5]);
});

test("differences read like a sentence", () => {
  assert.equal(differenceText(0), "Same time as you");
  assert.equal(differenceText(420), "7 hours ahead of you");
  assert.equal(differenceText(-60), "1 hour behind you");
  assert.equal(differenceText(-330), "5 hours 30 minutes behind you");
});

test("hours wrap past midnight", () => {
  assert.equal(hourText(0), "12 AM");
  assert.equal(hourText(12), "12 PM");
  assert.equal(hourText(25), "1 AM");
  assert.equal(hourText(14.5), "2:30 PM");
  assert.equal(within(1, { start: 22, end: 6 }), true);
  assert.equal(within(12, { start: 22, end: 6 }), false);
});

test("shared hours count only the time both are at work", () => {
  const day = { start: 9, end: 18 };
  assert.equal(sharedHours(day, day, 0), 9);
  assert.equal(sharedHours(day, day, 420), 2);
  assert.equal(sharedHours(day, day, 13 * 60), 0);
  assert.equal(sharedHours(day, { start: 20, end: 4 }, 13 * 60), 6);
});
