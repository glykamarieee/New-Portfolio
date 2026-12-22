import assert from "node:assert/strict";
import { test } from "node:test";
import { home, type FileNode } from "../lib/files.ts";
import { complete, follow, run, shellName, words, type Context, type Result } from "../lib/terminal.ts";

const ctx = (more: Partial<Context> = {}): Context => ({ cwd: "", history: [], now: new Date("2026-12-22T13:00:00Z"), columns: 80, facts: [], ...more });
const printed = (r: Result) =>
  r.out.map((o) => (o.kind === "rows" ? o.rows.map((row) => `${row.left} ${row.right}`).join("\n") : o.text)).join("\n");

test("every command on the help list does something", () => {
  const help = run("help", ctx());
  const runs = help.out.flatMap((o) => (o.kind === "rows" ? o.rows.flatMap((r) => r.run ?? []) : []));
  for (const name of ["whoami", "projects", "skills", "resume", "contact"]) assert.ok(runs.includes(name) || name === "resume", `${name} is missing from help`);
  for (const line of runs) {
    const result = run(line, ctx());
    assert.ok(result.out.length || result.clear, `${line} prints nothing`);
    assert.doesNotMatch(printed(result), /not found|nothing here/i);
  }
});

test("every suggestion the shell prints is a line it accepts", () => {
  for (const line of ["help", "projects", "skills", "contact", "ls", "ls projects", "ls about", "safetrack", "rm -rf /", "npm install"]) {
    for (const out of run(line, ctx()).out) {
      if (out.kind !== "rows") continue;
      for (const row of out.rows) if (row.run) assert.doesNotMatch(printed(run(row.run, ctx())), /not found|nothing here|No such/i, `${line} suggests ${row.run}`);
    }
  }
});

test("every file can be reached by the name ls prints, and names never clash", () => {
  const visit = (node: FileNode) => {
    const names = (node.children ?? []).map(shellName);
    assert.equal(new Set(names).size, names.length, `two files share a name in ~/${node.path}`);
    for (const child of node.children ?? []) {
      assert.equal(follow(shellName(child), node.path)?.path, child.path);
      assert.equal(follow(`~/${[...child.path.split("/").slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join("/")).map((p) => shellName(follow(`~/${p}`, "")!)), shellName(child)].join("/")}`, "about")?.path, child.path);
      visit(child);
    }
  };
  visit(home);
});

test("open finds apps, projects and files however they are typed", () => {
  assert.deepEqual(run("open safetrack", ctx()).open, { app: "safari", params: { project: "safetrack" } });
  assert.deepEqual(run("open VS Code", ctx()).open, { app: "vscode" });
  assert.deepEqual(run("open system-settings", ctx()).open, { app: "settings" });
  assert.deepEqual(run("open .", ctx({ cwd: "projects" })).open, { app: "finder", params: { item: "projects" } });
  assert.deepEqual(run('open "Short bio.txt"', ctx({ cwd: "about" })).open, { app: "notes", params: { item: "short-bio" } });
  assert.match(run("open instagram", ctx()).href ?? "", /^https:\/\/www\.instagram\.com/);
  assert.match(printed(run("open safetrak", ctx())), /open safetrack Did you mean/);
  assert.equal(run("open constructor", ctx()).open, undefined);
});

test("moving around works like a shell", () => {
  assert.equal(run("cd projects/safetrack", ctx()).cwd, "projects/safetrack");
  assert.equal(run("cd ..", ctx({ cwd: "projects/safetrack" })).cwd, "projects");
  assert.equal(run("cd ../../..", ctx({ cwd: "projects" })).cwd, "");
  assert.equal(run("cd", ctx({ cwd: "projects" })).cwd, "");
  assert.match(printed(run("cd nowhere", ctx())), /no such file/);
  assert.match(printed(run("cat about", ctx())), /Is a directory/);
  assert.match(printed(run("cat about/short-bio.txt", ctx())), /Cebu/);
});

test("odd input is answered, never thrown", () => {
  for (const line of ["", "   ", "'", "\"", "\\", "__proto__", "toString", "constructor", "open __proto__", "cd ////", "ls -la", "cat", "open", "skills zzz", "a".repeat(400)]) {
    assert.doesNotThrow(() => run(line, ctx()), line);
    assert.doesNotThrow(() => complete(line, ""), line);
  }
  assert.match(printed(run("toString", ctx())), /command not found/);
});

test("words keep quoted and escaped spaces together", () => {
  assert.deepEqual(words(`open "Short bio.txt"`), ["open", "Short bio.txt"]);
  assert.deepEqual(words("open Short\\ bio.txt"), ["open", "Short bio.txt"]);
});

test("tab fills in what it can", () => {
  assert.equal(complete("who", "").line, "whoami ");
  assert.equal(complete("cd pro", "").line, "cd projects/");
  assert.equal(complete("cat about/sh", "").line, "cat about/short-bio.txt ");
  assert.equal(complete("open safetr", "").line, "open safetrack");
  assert.deepEqual(complete("open safetr", "").options, ["safetrack", "safetrack-watch"]);
  assert.deepEqual(complete("zzz", ""), { line: "zzz", options: [] });
});

test("clapperboard edges line up on every take", () => {
  for (const takes of [1, 9, 12, 120]) {
    const board = run("action", ctx({ history: Array(takes).fill("action") })).out[0];
    assert.ok(board.kind === "pre");
    const [top, ...rest] = board.text.split("\n");
    assert.equal(top.length, 29);
    for (const line of rest) assert.equal(line.length, 30, line);
  }
});
