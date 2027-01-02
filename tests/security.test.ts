import assert from "node:assert/strict";
import { test } from "node:test";
import { projects } from "@/content/projects";
import { contentPolicy, SAFETRACK_MAP, securityHeaders } from "@/lib/security";
import { limiter } from "@/lib/rate-limit";

const live = projects.map((p) => p.live ?? "");

test("the policy refuses everything that is not listed", () => {
  const policy = contentPolicy(live);
  assert.match(policy, /default-src 'self'/);
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /frame-ancestors 'self'/);
  assert.doesNotMatch(policy, /'unsafe-eval'|\*|http:/);
});

test("every live project can still open in Safari", () => {
  const frames = contentPolicy(live).match(/frame-src ([^;]+)/)![1];
  for (const url of live.filter(Boolean)) assert.ok(frames.includes(new URL(url).origin), url);
});

test("each security header is sent once", () => {
  const keys = securityHeaders(live).map((h) => h.key);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.includes("Permissions-Policy") && keys.includes("Strict-Transport-Security"));
});

test("a visitor who asks too often has to wait", () => {
  const wait = limiter([{ max: 2, ms: 60_000 }]);
  assert.equal(wait("a", 0), 0);
  assert.equal(wait("a", 1000), 0);
  assert.equal(wait("a", 2000), 58);
  assert.equal(wait("b", 2000), 0);
  assert.equal(wait("a", 61_000), 0);
});

test("the map library is allowed in SafeTrack only", () => {
  assert.doesNotMatch(contentPolicy(live), /unpkg/);
  assert.match(contentPolicy(live, false, SAFETRACK_MAP), /script-src [^;]*leaflet@1\.9\.4/);
});
