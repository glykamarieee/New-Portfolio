import assert from "node:assert/strict";
import { test } from "node:test";
import { month, parseDay, span, weeksOf } from "../lib/dates.ts";

test("dates keep only the precision they were given", () => {
  assert.equal(month("2026"), "2026");
  assert.equal(month("2026-03"), "March 2026");
  assert.equal(month("2026-04-21"), "April 21, 2026");
  assert.equal(parseDay("soon"), null);
});

test("a span covers the whole month or year it names", () => {
  const now = new Date(2026, 11, 22);
  const year = span("2026", "2026", now)!;
  assert.deepEqual([year.from.getMonth(), year.to.getMonth(), year.to.getDate()], [0, 11, 31]);
  const role = span("2024-08", "2025-05", now)!;
  assert.deepEqual([role.from.getMonth(), role.to.getFullYear(), role.to.getMonth(), role.to.getDate()], [7, 2025, 4, 31]);
  const school = span("2023-08", "present", now)!;
  assert.equal(school.open, true);
  assert.equal(school.to, now);
  const day = span("2026-04-21", "2026-04-21", now)!;
  assert.deepEqual([day.from.getDate(), day.to.getDate(), day.to.getMonth()], [21, 21, 3]);
});

test("a month grid starts on Sunday and covers every day", () => {
  const weeks = weeksOf(2026, 11);
  assert.equal(weeks[0][0].getDay(), 0);
  assert.equal(weeks.flat().filter((d) => d.getMonth() === 11).length, 31);
  assert.equal(weeksOf(2026, 1).length, 4, "February 2026 fits four weeks");
});
