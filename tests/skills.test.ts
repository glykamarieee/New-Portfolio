import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { LIVE } from "@/components/apps/vscode/live-list";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { byType, codeFile, stackOf } from "@/lib/content";
import { appPath, parseLink } from "@/lib/links";
import { stackText } from "@/lib/stack";
import { run } from "@/lib/terminal";

const repeats = (list: string[]) => list.filter((item, i) => list.indexOf(item) !== i);

test("each skill has its own name and its own file", () => {
  assert.deepEqual(repeats(skills.map((s) => s.name)), []);
  assert.deepEqual(repeats(skills.flatMap((s) => codeFile(s)?.path ?? [])), []);
});

test("skills only point at projects and snippets that exist", () => {
  const slugs = projects.map((p) => p.slug);
  for (const s of skills) {
    for (const slug of s.projects) assert.ok(slugs.includes(slug), `${s.name} names the project ${slug}`);
    if (s.file?.snippet) assert.ok(existsSync(`content/snippets/${s.file.snippet}`), `${s.name} needs ${s.file.snippet}`);
  }
});

test("every live preview belongs to a file with code", () => {
  const files = skills.filter((s) => s.file?.snippet).map((s) => codeFile(s)?.path);
  for (const path of Object.keys(LIVE)) assert.ok(files.includes(path), `no code for ${path}`);
});

test("grouping by type keeps every skill once", () => {
  const types = byType(skills);
  assert.deepEqual(types.flatMap((t) => t.skills).map((s) => s.name), skills.map((s) => s.name));
  for (const t of types) assert.deepEqual(t.groups.flatMap((g) => g.skills).length, t.skills.length);
});

test("the short stack on a project is part of its full stack", () => {
  for (const p of projects) {
    const all = stackOf(p.slug).flatMap((t) => t.skills).map((s) => s.name);
    for (const name of p.stack) assert.ok(all.includes(name), `${p.title}: ${name} is not in content/skills.ts with this project`);
  }
});

test("the printed stack fits its width, wide or narrow", () => {
  for (const width of [34, 48, 60, 84, 110]) for (const line of stackText(skills, width).split("\n")) assert.ok(line.length <= width, `${width}: ${line}`);
  assert.match(stackText(skills, 34), /^Languages\n {2}TypeScript/);
  assert.match(stackText(skills, 84), /^Languages {3,}TypeScript/);
});

test("a link can name any skill", () => {
  for (const s of skills) assert.equal(parseLink(appPath("activity", { item: s.name }).slice(1), () => true)?.params.item, s.name);
});

test("Terminal finds a type by its name or by a word in it", () => {
  const ask = (line: string) => run(line, { cwd: "", history: [], now: new Date(), columns: 80, facts: [] }).out.flatMap((o) => (o.kind === "rows" ? o.rows.map((r) => r.left) : []));
  for (const t of byType(skills)) assert.deepEqual(ask(`skills ${t.category.toLowerCase()}`), t.skills.map((s) => s.name));
  assert.ok(ask("skills tools").includes("Git"));
  assert.ok(ask("skills apis").includes("Mapbox"));
});
