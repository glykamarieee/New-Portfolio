import assert from "node:assert/strict";
import { test } from "node:test";
import { actions, MAX_BUTTONS, splitter } from "../lib/assistant/actions";
import { bubbles, pieces } from "../lib/assistant/bubbles";
import { LIMITS, readTurns } from "../lib/assistant/config";
import { passages } from "../lib/assistant/knowledge";
import { answerFromFiles, type Said } from "../lib/assistant/local";
import { instructionsFor, rightNow } from "../lib/assistant/prompt";
import { byMeaning, join } from "../lib/assistant/retrieve";
import { search } from "../lib/assistant/search";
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

test("a code inside a sentence leaves a word behind", () => {
  for (const [said, shown] of [["You can reach out via [[mail]].", "You can reach out via a message to Glyka."], ["Have a look at [[project:safetrack]] first.", "Have a look at SafeTrack first."], ["- SafeTrack, a safety app [[project:safetrack]]", "- SafeTrack, a safety app"], ["Want to write? [[mail]]", "Want to write?"]])
    for (const size of [1, 3, 50]) {
      const { take } = splitter();
      let text = "";
      for (let i = 0; i < said.length; i += size) text += take(said.slice(i, i + size));
      assert.equal((text + take("", true)).trim(), shown);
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
  assert.equal(many.codes.length, MAX_BUTTONS);
});

test("the assistant knows the content, but not the private parts", () => {
  const instructions = instructionsFor(passages);
  for (const p of site.projects) assert.ok(instructions.includes(p.title), p.title);
  for (const c of site.certificates) assert.ok(instructions.includes(c.title), c.title);
  assert.ok(!instructions.includes(site.profile.email), "email address");
  assert.ok(!/\b09\d{9}\b|\+63/.test(instructions), "phone number");
  assert.ok(!instructions.includes(String(site.profile.latitude)), "coordinates");
  assert.ok(!instructions.includes("[TODO]") && !instructions.includes("undefined"));
  assert.ok(instructions.length < 40_000, `${instructions.length} characters`);
});

test("the search finds the facts that fit the question", async () => {
  const ids = async (...asked: string[]) => (await search(asked.map((text) => ({ role: "user" as const, text })))).found.map((p) => p.id);
  assert.ok((await ids("Which tools does Glyka edit video with?")).slice(0, 3).includes("skills/video-and-filming-software"));
  assert.ok((await ids("How does the SafeTrack watch send an SOS?")).includes("safetrack-watch/how-it-works"));
  assert.ok((await ids("Tell me about RestockSense", "How does it work?")).includes("restocksense/how-it-works"), "a follow-up question");
  assert.deepEqual(await ids("???"), []);
  // Every project is still named when nothing was found.
  for (const p of site.projects) assert.ok(instructionsFor([]).includes(p.title), p.title);
  assert.equal(new Set(passages.map((p) => p.id)).size, passages.length, "every passage has its own name");
  assert.deepEqual(byMeaning([[0, 1], [1, 0.1], undefined], [1, 0]), [1]);
  assert.deepEqual(join([[2, 1], [1, 3]], 2), [1, 2]);
});

test("suggested questions are cut out of a reply too", () => {
  const whole = "Yes, on Android.\n[[project:safetrack]] [[ask: Can I try it?]] [[Ask:  How does   it work? ]] [[ask: Can I try it?]] [[ask: x]]";
  for (let size = 1; size < 9; size++) {
    const { take, codes, asks } = splitter();
    let text = "";
    for (let i = 0; i < whole.length; i += size) text += take(whole.slice(i, i + size));
    text += take("", true);
    assert.equal(text.trim(), "Yes, on Android.", `pieces of ${size}`);
    assert.deepEqual(codes, ["project:safetrack"]);
    assert.deepEqual(asks, ["Can I try it?", "How does it work?"]);
  }
});

test("every button leads somewhere", () => {
  for (const { app, params } of actions.values()) assert.ok(app && (!params?.project || site.projects.some((p) => p.slug === params.project)));
});

test("the assistant knows the day in Cebu", () => {
  assert.match(rightNow(new Date("2026-12-22T17:30:00Z")), /Wednesday, December 23, 2026 at 1:30/);
});

test("without AI, questions still get an answer in sentences", () => {
  const expected: [string, RegExp][] = [
    ["Hi!", /good to have you/i],
    ["Which tools does Glyka edit video with?", /Premiere Pro, DaVinci Resolve and CapCut/],
    ["What has Glyka built?", /SafeTrack.*RestockSense/s],
    ["How does the SafeTrack watch send an SOS?", /SafeTrack Watch.*Sent until accepted/s],
    ["Is Glyka available for work?", /available for projects/],
    ["I need a website for my bakery", /Websites and web apps/],
    ["I want to order a system for our school", /takes on/],
    ["How much does it cost?", /no price list/],
    ["Does Glyka know Python?", /Yes, Glyka uses \*\*Python\*\*/],
    ["does glyka use rust?", /don't see \*\*rust\*\*/],
    ["Does Glyka know After Effects?", /learning right now/],
    ["what languages does glyka use?", /Kotlin/],
    ["What did Glyka study?", /Bachelor of Science in Information Technology/],
    ["any awards?", /TOPCIT/],
    ["what experience does glyka have", /Media Officer/],
    ["Where is Glyka based?", /Cebu, Philippines/],
    ["How do I contact Glyka?", /Mail is the quickest/],
    ["are you a real person?", /not a person/],
    ["how old is glyka", /personal/],
    ["why should I hire glyka", /one person instead of two/],
    ["can i see the resume", /resume/],
  ];
  for (const [question, answer] of expected) {
    const reply = answerFromFiles(question);
    assert.match(reply.text, answer, question);
    assert.ok(!reply.lost, question);
  }
  assert.ok(answerFromFiles("What is the capital of France?").lost);
  for (const { ask: q } of site.assistant.starters) assert.ok(!answerFromFiles(q).lost, q);
});

test("answers without AI follow the conversation and lead on", () => {
  const before: Said[] = [];
  const ask = (question: string) => {
    const reply = answerFromFiles(question, before);
    before.push({ role: "user", text: question }, { role: "assistant", text: reply.text, actions: reply.actions });
    return reply;
  };
  ask("Tell me about RestockSense");
  assert.match(ask("How does it work?").text, /load cell/);
  assert.match(ask("Is it live?").text, /RestockSense.*online/);
  ask("And SafeTrack Watch?");
  assert.match(ask("Can I try it?").text, /Wear OS/);
  // Whatever is suggested next has an answer as well, and no reply gives the email away or shows a gap.
  const seen = new Set<string>();
  const queue = [...site.assistant.starters.map((s) => s.ask), "Hi", "What is the capital of France?"];
  while (queue.length) {
    const question = queue.pop()!;
    if (seen.has(question)) continue;
    seen.add(question);
    const reply = answerFromFiles(question);
    if (question !== "What is the capital of France?") assert.ok(!reply.lost, question);
    assert.ok(!/undefined|\*\*\*\*|\[TODO\]|@/.test(reply.text), question);
    assert.ok(reply.actions.every((code) => actions.has(code)), question);
    queue.push(...reply.asks);
  }
  assert.ok(seen.size > 25, `${seen.size} questions`);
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

test("a reply becomes bubbles, and lists and code stay in one piece", () => {
  assert.deepEqual(bubbles("Yes.\n\nIt works like this:\n- one\n\n- two\n\n\nTry it?\n"), ["Yes.", "It works like this:\n- one\n- two", "Try it?"]);
  const code = "Here:\n```js\nconst a = 1;\n\nconst b = 2;\n```\nDone.";
  assert.deepEqual(bubbles(code), ["Here:", "```js\nconst a = 1;\n\nconst b = 2;\n```", "Done."]);
  assert.deepEqual(pieces(bubbles(code)[1]), [{ kind: "code", text: "const a = 1;\n\nconst b = 2;" }]);
  assert.deepEqual(pieces("# Plan\n1. Ask\n2. Build\nThen *ship*"), [{ kind: "text", text: "**Plan**" }, { kind: "steps", items: ["Ask", "Build"] }, { kind: "text", text: "Then *ship*" }]);
  assert.deepEqual(bubbles("  \n\n "), []);
});
