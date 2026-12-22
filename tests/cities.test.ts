import assert from "node:assert/strict";
import { test } from "node:test";
import { cities, cityNamed, daylight, findCities, FIRST_CITIES, sunAt } from "../lib/cities.ts";

test("every city has a real time zone and a place on the map", () => {
  for (const c of cities) {
    assert.doesNotThrow(() => new Intl.DateTimeFormat("en-US", { timeZone: c.zone }), c.name);
    assert.ok(Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180, c.name);
  }
  assert.equal(new Set(cities.map((c) => c.name)).size, cities.length);
  for (const name of FIRST_CITIES) assert.ok(cityNamed(name), name);
});

test("search ignores accents, finds countries and skips cities already shown", () => {
  assert.equal(findCities("sao paulo")[0].name, "São Paulo");
  assert.deepEqual(findCities("japan").map((c) => c.name).sort(), ["Osaka", "Tokyo"]);
  assert.deepEqual(findCities("japan", ["Tokyo"]).map((c) => c.name), ["Osaka"]);
  assert.equal(findCities("atlantis").length, 0);
});

test("the sun is where it should be", () => {
  const june = sunAt(Date.UTC(2026, 5, 21, 12));
  assert.ok(Math.abs(june.lat - 23.4) < 0.3 && Math.abs(june.lon) < 2);
  const cebu = [10.3, 123.9] as const;
  assert.ok(daylight(...cebu, sunAt(Date.UTC(2026, 11, 22, 4))) > 0.5, "noon in Cebu");
  assert.ok(daylight(...cebu, sunAt(Date.UTC(2026, 11, 22, 16))) < 0, "midnight in Cebu");
});
