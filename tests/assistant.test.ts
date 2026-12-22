import assert from "node:assert/strict";
import { test } from "node:test";
import { actions, related, splitter } from "../lib/assistant/actions";
import { LIMITS, readTurns } from "../lib/assistant/config";
import { instructions } from "../lib/assistant/prompt";
import { site } from "../lib/content";
import { limiter } from "../lib/rate-limit";

const ask = (text: string) => ({ role: "user", text });

test("requests are checked before anything else happens", () => {
  assert.deepEqual(readTurns({ turns: [ask("  Hello  ")] }), [{ role: "user", text: "Hello" }]);
  for (const bad of [null, {}, { turns: [] }, { turns: "hi" }, { turns: [null] }, { turns: [ask("   ")] }, { turns: [{ role: "system", text: "hi" }] }, { turns: [{ role: "user", text: 4 }] }])
    assert.equal(readTurns(bad), null, JSON.stringify(bad));
  assert.equal(readTurns({ turns: [ask("x".repeat(LIMITS.question + 1))] }), null, "a long question");
  assert.equal(readTurns({ turns: [ask("Hi"), { role: "assistant", text: "Hello" }] }), null, "must end with the visitor");
  assert.equal(readTurns({ turns: Array(61).fill(ask("Hi")) }), null, "too many messages");
});

test("only recent messages are sent, starting with the visitor", () => {
  const long = Array.from({ length: 21 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: `m${i}` }));
  const turns = readTurns({ turns: long })!;
  assert.ok(turns.length <= LIMITS.history);
  assert.equal(turns[0].role, "user");
  assert.equal(turns.at(-1)!.text, "m20");
  const wordy = readTurns({ turns: [ask("Hi"), { role: "assistant", text: "y".repeat(9000) }, ask("Ok")] })!;
  assert.equal(wordy[1].text.length, LIMITS.reply);
});

test("button codes are cut out, however the reply is split", () => {
  const whole = "SafeTrack is a safety app. [ok] a[0]\n[[project:safetrack]] [[MAIL]] [[rm -rf]] [[mail]]";
  for (let size = 1; size < 12; size++) {
    const { take, codes } = splitter();
    let text = "";
    for (let i = 0; i < whole.length; i += size) text += take(whole.slice(i, i + size));
    text += take("", true);
    assert.equal(text.trim(), "SafeTrack is a safety app. [ok] a[0]", `pieces of ${size}`);
    assert.deepEqual(codes, ["project:safetrack", "mail"], `pieces of ${size}`);
  }
});

test("unfinished and oversized codes do no harm", () => {
  const cut = splitter();
  assert.equal(cut.take("Done. [[proj") + cut.take("", true), "Done. ");
  const long = splitter();
  const text = `[[${"a".repeat(200)}`;
  assert.equal(long.take(text) + long.take("", true), text);
  const many = splitter();
  many.take([...actions.keys()].map((c) => `[[${c}]]`).join(""), true);
  assert.equal(many.codes.length, 3);
});

test("the assistant knows the content, but not the private parts", () => {
  for (const p of site.projects) assert.ok(instructions.includes(p.title), p.title);
  for (const c of site.certificates) assert.ok(instructions.includes(c.title), c.title);
  assert.ok(!instructions.includes(site.profile.email), "email address");
  assert.ok(!/\b09\d{9}\b|\+63/.test(instructions), "phone number");
  assert.ok(!instructions.includes(String(site.profile.latitude)), "coordinates");
  assert.ok(!instructions.includes("[TODO]") && !instructions.includes("undefined"));
  assert.ok(instructions.length < 40_000, `${instructions.length} characters`);
});

test("every button leads somewhere, and questions find one without AI", () => {
  for (const { app, params } of actions.values()) assert.ok(app && (!params?.project || site.projects.some((p) => p.slug === params.project)));
  assert.equal(related("How does SafeTrack Watch send an SOS?")[0], "project:safetrack-watch");
  assert.ok(related("Any awards?").includes("certificates"));
  assert.ok(related("asdf").length > 0);
  for (const q of site.assistant.starters) assert.ok(related(q).every((code) => actions.has(code)), q);
});

test("the limiter counts per visitor and frees up again", () => {
  const check = limiter([{ max: 2, ms: 1000 }, { max: 3, ms: 10_000 }]);
  assert.equal(check("a", 0), 0);
  assert.equal(check("a", 100), 0);
  assert.equal(check("a", 200), 1);
  assert.equal(check("b", 200), 0, "someone else is not affected");
  assert.equal(check("a", 1050), 0);
  assert.equal(check("a", 5000), 5, "the longer limit still counts");
  assert.equal(check("a", 10_001), 0);
});
