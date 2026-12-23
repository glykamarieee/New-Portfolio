import assert from "node:assert/strict";
import { test } from "node:test";
import { canClearEntry, press, show, START } from "../lib/calculator.ts";
import { bounds, calendar, factsOf, firstDay, readActivity, stepOf } from "../lib/github.ts";
import { cutAt, LEAD, PENALTY, scoreOf, TAKES, type Cut } from "../lib/game.ts";
import { describe, readForecast, toFahrenheit } from "../lib/weather.ts";

const keys = (line: string) => line.split(" ").reduce(press, START).screen;

test("calculator: × and ÷ go first, and noise is rounded away", () => {
  assert.equal(keys("2 + 3 * 4 ="), "14");
  assert.equal(keys("2 * 3 + 4 ="), "10");
  assert.equal(keys("2 + 3 * 4 - 5 ="), "9");
  assert.equal(keys(". 1 + . 2 ="), "0.3");
  assert.equal(keys("1 / 3 * 3 ="), "1");
});

test("calculator: repeated =, swapped operators, percent and sign", () => {
  assert.equal(keys("2 + 3 = = ="), "11");
  assert.equal(keys("5 + ="), "10");
  assert.equal(keys("2 + 3 * + 4 ="), "9");
  assert.equal(keys("1 0 0 + 1 0 % ="), "110");
  assert.equal(keys("5 0 %"), "0.5");
  assert.equal(keys("5 sign + 8 ="), "3");
  assert.equal(keys("9 - sign 4 ="), "13");
});

test("calculator: errors, clearing and typing", () => {
  assert.equal(keys("8 / 0 ="), "Error");
  assert.equal(keys("8 / 0 = + 7"), "7");
  assert.equal(keys("1 2 back back"), "0");
  assert.equal(keys("1 . . 5"), "1.5");
  assert.equal(keys("1 2 3 4 5 6 7 8 9 0 1 2 3 4"), "123456789012");
  // Clearing a typed number keeps the sum: 6 + (9 cleared) 2.
  assert.equal(keys("6 + 9 clear 2 ="), "8");
  assert.equal(keys("6 + 9 clear clear 2 ="), "2");
  assert.equal(canClearEntry(["6", "+"].reduce(press, START)), false);
  assert.equal(show("-1234567.50"), "\u22121,234,567.50");
  assert.equal(show("Error"), "Error");
});

test("weather: starts at the current hour and survives gaps", () => {
  const raw = {
    current: { time: "2026-12-22T14:30", temperature_2m: 29.6, apparent_temperature: 33.2, relative_humidity_2m: 71, wind_speed_10m: 12.4, wind_direction_10m: 48, weather_code: 2, is_day: 1 },
    hourly: {
      time: ["2026-12-22T13:00", "2026-12-22T14:00", "2026-12-22T15:00"],
      temperature_2m: [30, 29.6, null],
      weather_code: [1, 2, 61],
      precipitation_probability: [0, 10, 55],
      is_day: [1, 1, 1],
    },
    daily: { time: ["2026-12-22"], weather_code: [61], temperature_2m_max: [31.4], temperature_2m_min: [25.1], precipitation_probability_max: [60], sunrise: ["2026-12-22T05:55"], sunset: ["2026-12-22T17:32"] },
  };
  const f = readForecast(raw);
  assert.deepEqual(f.hours.map((h) => h.time.slice(11)), ["14:00", "15:00"]);
  assert.equal(f.now.temp, 30);
  assert.equal(f.hours[1].temp, 0);
  assert.equal(f.days[0].high, 31);
  assert.equal(f.now.from, 48);
  assert.equal(f.days[0].uv, 0);
  assert.throws(() => readForecast({ error: true }));
  assert.equal(describe(0, false).text, "Clear");
  assert.equal(describe(95).sky, "storm");
  assert.equal(toFahrenheit(30), 86);
});

test("github: 26 weeks from a Sunday to today, with no future days", () => {
  assert.equal(firstDay("2026-12-22"), "2026-06-28");
  const weeks = calendar({ "2026-12-22": 3 }, "2026-12-22");
  assert.equal(weeks.length, 26);
  assert.equal(weeks[25].length, 3);
  assert.deepEqual(weeks[25][2], { date: "2026-12-22", count: 3 });
  assert.deepEqual(bounds(41), [2, 10, 23]);
  assert.deepEqual([0, 1, 2, 3, 10, 11, 24, 41].map((n) => stepOf(n, 41)), [0, 1, 1, 2, 2, 3, 4, 4]);
  assert.deepEqual([1, 2, 3].map((n) => stepOf(n, 3)), [1, 2, 3]);
});

test("github: counts by local day, skips forks, reads every page", async () => {
  const asked: string[] = [];
  const full = Array.from({ length: 100 }, () => ({ commit: { author: { date: "2026-12-01T03:00:00Z" } } }));
  const activity = await readActivity(
    "someone",
    "Asia/Manila",
    async (path) => {
      asked.push(path);
      if (path.startsWith("/users/")) {
        return [
          { name: "a", html_url: "https://github.com/someone/a", fork: false, private: false, pushed_at: "2026-12-20T00:00:00Z", language: "TypeScript", description: null },
          { name: "copy", html_url: "x", fork: true, private: false, pushed_at: "2026-12-20T00:00:00Z" },
          { name: "old", html_url: "y", fork: false, private: false, pushed_at: "2024-01-01T00:00:00Z" },
        ];
      }
      return path.endsWith("page=1") ? full : [{ commit: { author: { date: "2026-12-21T17:30:00Z" } } }];
    },
    Date.parse("2026-12-22T06:00:00Z"),
  );
  // 17:30 in UTC is already the next day in Manila.
  assert.deepEqual(activity.days, { "2026-12-01": 100, "2026-12-22": 1 });
  assert.deepEqual(activity.repos.map((r) => r.name), ["a", "old"]);
  assert.deepEqual(activity.repos.map((r) => r.days), [activity.days, {}]);
  assert.equal(asked.length, 3);
});

test("github: commits the filter misses are found by name", async () => {
  const made = (login: string | null) => ({ commit: { author: { date: "2026-12-21T04:00:00Z" } }, author: login && { login } });
  const activity = await readActivity(
    "someone",
    "Asia/Manila",
    async (path) => (path.startsWith("/users/") ? [{ name: "a", html_url: "u", fork: false, private: false, pushed_at: "2026-12-21T00:00:00Z" }] : path.includes("author=") ? [] : [made("someone"), made("teammate"), made(null)]),
    Date.parse("2026-12-22T06:00:00Z"),
  );
  assert.deepEqual(activity.days, { "2026-12-21": 1 });
});

test("github: busiest day, longest run and favorite weekday", () => {
  const days = [3, 0, 2, 2, 9, 0, 0, 1, 1].map((count, i) => ({ date: `2026-11-0${i + 1}`, count }));
  assert.deepEqual(factsOf(days), {
    total: 18,
    active: 6,
    busiest: { date: "2026-11-05", count: 9 },
    run: { from: "2026-11-03", to: "2026-11-05", length: 3 },
    weekday: { index: 4, count: 9 },
  });
  assert.deepEqual(factsOf([{ date: "2026-11-01", count: 0 }]), { total: 0, active: 0, busiest: null, run: null, weekday: null });
});

test("game: presses match the nearest free beat, and misses cost frames", () => {
  const { beats } = TAKES[0];
  assert.equal(beats[0], LEAD);
  const made: Cut[] = [];
  made.push(cutAt(beats[0] + 0.05, beats, made));
  assert.deepEqual([made[0].beat, made[0].off], [0, 2]);
  // A second press on the same beat is extra.
  made.push(cutAt(beats[0] + 0.1, beats, made));
  assert.equal(made[1].beat, null);
  const score = scoreOf(beats, made);
  assert.deepEqual([score.hit, score.missed, score.extra], [1, 7, 1]);
  assert.equal(score.average, Math.round(((2 + 8 * PENALTY) / 8) * 10) / 10);
  const perfect = beats.reduce<Cut[]>((all, beat) => [...all, cutAt(beat, beats, all)], []);
  assert.equal(scoreOf(beats, perfect).average, 0);
});
