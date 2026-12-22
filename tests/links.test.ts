import assert from "node:assert/strict";
import { test } from "node:test";
import { appPath, parseLink } from "../lib/links.ts";

const known = (id: string) => ["safari", "notes"].includes(id);

test("a shared link opens the same view again", () => {
  const path = appPath("safari", { project: "safetrack" });
  assert.equal(path, "/?app=safari&project=safetrack");
  assert.deepEqual(parseLink(path.slice(1), known), { app: "safari", params: { project: "safetrack" } });
});

test("unknown apps and unsafe values are ignored", () => {
  assert.equal(parseLink("?app=toString", known), null);
  assert.equal(parseLink("", known), null);
  assert.deepEqual(parseLink("?app=notes&item=%3Cscript%3E", known), { app: "notes", params: {} });
  assert.deepEqual(parseLink(`?app=notes&item=${"a".repeat(200)}`, known), { app: "notes", params: {} });
});
