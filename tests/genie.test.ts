import assert from "node:assert/strict";
import { test } from "node:test";
import { funnel } from "../lib/windows/dock-motion";

const box = { x: 200, y: 90, w: 900, h: 600 };
const icon = { x: 1000, y: 830, w: 52, h: 52 };

/** Where the matrix puts a point of the window on the screen. */
function place(transform: string, x: number, y: number) {
  const m = transform.slice(9, -1).split(",").map(Number);
  const d = m[3] * x + m[7] * y + m[15];
  return [(m[0] * x + m[4] * y + m[12]) / d + box.x, (m[1] * x + m[5] * y + m[13]) / d + box.y];
}

test("the genie starts as the whole window", () => {
  const { transform } = funnel(box, icon, 0);
  assert.deepEqual(place(transform, 0, 0).map(Math.round), [200, 90]);
  assert.deepEqual(place(transform, 900, 600).map(Math.round), [1100, 690]);
});

test("the genie ends inside the icon and never breaks on the way", () => {
  for (let p = 0; p <= 1; p += 0.05) {
    const { transform, clipPath } = funnel(box, icon, p);
    assert.ok(!/NaN|Infinity/.test(transform + clipPath), `broken at ${p}`);
  }
  for (const [x, y] of [[0, 0], [900, 600]]) {
    const [px, py] = place(funnel(box, icon, 1).transform, x, y);
    assert.ok(px >= icon.x && px <= icon.x + icon.w && py >= icon.y && py <= icon.y + icon.h);
  }
});
