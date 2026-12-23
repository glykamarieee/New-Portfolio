import assert from "node:assert/strict";
import { test } from "node:test";
import { FIRST_NOTE, scatter, titleBox } from "../lib/scatter.ts";

const ids = { projects: ["a", "b", "c", "d"], about: "about", resume: "resume", bin: "bin" };
const DOCK = 81;
const touch = ["960x560", "1024x600", "1024x650", "1024x768", "1080x736", "1133x670", "1180x746", "1180x820", "1194x760", "744x1060", "768x1024", "820x1180", "1024x1366"];
const mouse = ["1040x700", "1100x640", "1200x760", "1280x593", "1280x720", "1280x800", "1366x640", "1366x950", "1440x900", "1536x730", "1920x960", "2560x1300"];

type Box = { left: number; top: number; right: number; bottom: number };
const meet = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

for (const [kind, sizes] of [["touch", touch], ["mouse", mouse]] as const) {
  for (const size of sizes) {
    test(`desktop icons keep clear of each other at ${size} (${kind})`, () => {
      const [vw, vh] = size.split("x").map(Number);
      const spots = scatter(vw, vh, DOCK, FIRST_NOTE[kind], ids);
      // The picture, and the name under it.
      const drawn = Object.entries(spots).map(([id, { x, y }]): [string, Box] => [id, { left: x + 20, top: y + 12, right: x + 108, bottom: y + 121 }]);
      const note = { left: FIRST_NOTE.x, top: FIRST_NOTE.y, right: FIRST_NOTE.x + FIRST_NOTE[kind].w, bottom: FIRST_NOTE.y + FIRST_NOTE[kind].h };
      const title = titleBox(vw, vh);
      drawn.forEach(([id, box], i) => {
        for (const [other, b] of drawn.slice(i + 1)) assert.ok(!meet(box, b), `${id} covers ${other}`);
        assert.ok(!meet(box, note), `the note covers ${id}`);
        assert.ok(!meet(box, title), `${id} covers the title`);
        assert.ok(box.left >= 0 && box.right <= vw && box.top >= 28 && box.bottom <= vh - DOCK, `${id} is off the screen`);
      });
    });
  }
}
