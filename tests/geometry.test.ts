import assert from "node:assert/strict";
import { test } from "node:test";
import { clampRect, KEEP_X, placeRect, resizeRect, TITLE_BAR, tileRect, zoomRect, type Edge } from "../lib/windows/geometry.ts";

const area = { w: 1280, h: 800, top: 28, bottom: 76 };
const win = { x: 200, y: 120, w: 700, h: 460 };

test("a window thrown anywhere keeps its title bar within reach", () => {
  for (const x of [-9999, -300, 0, 640, 9999]) {
    for (const y of [-9999, 0, 400, 9999]) {
      const r = clampRect({ ...win, x, y }, area);
      assert.ok(r.x + r.w >= KEEP_X && r.x <= area.w - KEEP_X, `x ${x}`);
      assert.ok(r.y >= area.top && r.y + TITLE_BAR <= area.h - area.bottom, `y ${y}`);
    }
  }
});

test("a window larger than the screen is cut down to fit", () => {
  const r = clampRect({ x: 0, y: 0, w: 5000, h: 5000 }, area);
  assert.deepEqual([r.w, r.h], [1280, 772]);
});

test("resizing moves the dragged edge and leaves the opposite one alone", () => {
  const min: [number, number] = [300, 200];
  for (const edge of ["n", "s", "e", "w", "ne", "nw", "se", "sw"] as Edge[]) {
    const r = resizeRect(win, edge, -40, -30, min, area);
    if (edge.includes("w")) assert.equal(r.x + r.w, win.x + win.w);
    else assert.equal(r.x, win.x);
    if (edge.includes("n")) assert.equal(r.y + r.h, win.y + win.h);
    else assert.equal(r.y, win.y);
  }
});

test("resizing stops at the smallest size and at the menu bar", () => {
  const small = resizeRect(win, "se", -5000, -5000, [300, 200], area);
  assert.deepEqual([small.w, small.h], [300, 200]);
  assert.equal(resizeRect(win, "n", 0, -5000, [300, 200], area).y, area.top);
});

test("new windows open fully on screen, even on small screens", () => {
  for (const a of [area, { w: 768, h: 1024, top: 28, bottom: 80 }, { w: 1024, h: 600, top: 28, bottom: 60 }]) {
    for (let open = 0; open < 14; open++) {
      const r = placeRect([1140, 700], a, open);
      assert.ok(r.x >= 0 && r.x + r.w <= a.w, `x with ${open} open`);
      assert.ok(r.y >= a.top && r.y + r.h <= a.h - a.bottom + 1, `y with ${open} open`);
    }
  }
});

test("zoom and tiling fill the space between the menu bar and the Dock", () => {
  const full = zoomRect(area);
  assert.deepEqual(full, { x: 0, y: 28, w: 1280, h: 696 });
  const [left, right] = [tileRect("left", area), tileRect("right", area)];
  assert.equal(left.w + right.w, 1280);
  assert.equal(right.x, left.w);
});
