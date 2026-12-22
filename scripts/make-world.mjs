// Draws the dotted world map for Clock: one bit per dot, land or sea.
// Run `npm run world` to make it again.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";

const COLS = 144; // One dot every 2.5 degrees.
const TOP = 80;
const BOTTOM = -57.5;

const world = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("world-atlas/land-50m.json"), "utf8"));
const shapes = feature(world, world.objects.land).features.flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates));
const boxes = shapes.map(([outer]) => outer.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [180, 90, -180, -90]));

const inside = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
const land = (x, y) => shapes.some((rings, i) => x >= boxes[i][0] && x <= boxes[i][2] && y >= boxes[i][1] && y <= boxes[i][3] && inside(rings[0], x, y) && !rings.slice(1).some((hole) => inside(hole, x, y)));

const rows = [];
for (let lat = TOP - 1.25; lat > BOTTOM; lat -= 2.5) {
  let bits = "";
  for (let c = 0; c < COLS; c++) {
    const lon = -180 + 1.25 + c * 2.5;
    // A dot counts as land when any part of its square touches some, so small islands stay.
    bits += [[0, 0], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].filter(([a, b]) => land(lon + a, lat + b)).length >= 2 ? "1" : "0";
  }
  rows.push(bits.match(/.{4}/g).map((b) => parseInt(b, 2).toString(16)).join(""));
}
writeFileSync(new URL("../lib/world.json", import.meta.url), `${JSON.stringify({ cols: COLS, top: TOP, step: 2.5, rows })}\n`);
console.log(`${rows.length} rows, ${rows.join("").split("").reduce((n, h) => n + parseInt(h, 16).toString(2).replaceAll("0", "").length, 0)} dots of land`);
