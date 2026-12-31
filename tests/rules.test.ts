import assert from "node:assert/strict";
import { test } from "node:test";
import { fillLevel, insideZone, isShake, nextTicket, SOS_CANCEL, SOS_HOLD, steady } from "../lib/rules/index.ts";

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

test("a shake needs six hard peaks and a turning wrist", () => {
  const beats = (n: number, size: number) => Array.from({ length: n }, () => [2, size, 3]).flat();
  assert.equal(isShake(beats(6, 24), 8), true);
  assert.equal(isShake(beats(5, 24), 8), false, "five peaks are not enough");
  assert.equal(isShake(beats(8, 17), 8), false, "a run stays under the line");
  assert.equal(isShake(beats(6, 24), 2), false, "the wrist has to turn");
});

test("the watch waits as long as the real one", () => {
  assert.equal(SOS_HOLD, 3000);
  assert.equal(SOS_CANCEL, 5000);
});

test("the scale averages noise and jumps to real changes", () => {
  assert.equal(steady(null, 300), 300);
  assert.equal(steady(300, 304), 302, "small noise moves it half way");
  assert.equal(steady(300, 285), 285, "a press of the pump shows at once");
});

test("priority tickets go first, but never more than two in a row while others wait", () => {
  const line = [false, true, true, true, false].map((priority) => ({ priority }));
  const order: boolean[] = [];
  for (let streak = 0, next = nextTicket(line, streak); next; next = nextTicket(line, streak)) {
    order.push(line.splice(next.at, 1)[0].priority);
    streak = next.streak;
  }
  assert.deepEqual(order, [true, true, false, true, false]);
  assert.equal(nextTicket([], 0), null);
  assert.deepEqual(nextTicket([{ priority: true }], 2), { at: 0, streak: 2 }, "nobody else is waiting");
});
