import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { resumePages } from "../lib/resume";

test("the phone's resume pictures belong to the current PDF", () => {
  const id = createHash("sha256").update(readFileSync("public/resume.pdf")).digest("hex").slice(0, 8);
  for (const page of resumePages) {
    assert.ok(page.includes(id), "public/resume.pdf changed: make new pictures of its pages");
    assert.ok(existsSync(`public${page}`));
  }
});
