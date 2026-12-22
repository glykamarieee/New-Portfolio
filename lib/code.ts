import { readFile } from "node:fs/promises";
import path from "node:path";
import { codeToTokens, type BundledLanguage } from "shiki";
import type { Skill } from "@/content/types";
import { byType, codeFile, LEVELS, projectsUsing, SHOW_TODO, site } from "./content";

/** The project shown in VS Code. Runs on the server only. */

export interface CodeFile {
  /** "frontend/react.tsx" */
  path: string;
  /** As the status bar names it. */
  language: string;
  indent: number;
  /** The skill it belongs to. Empty for README.md and package.json. */
  skill: string;
  projects: { slug: string; title: string }[];
  source?: { label: string; url: string };
  /** Line where the code starts, after the comment at the top. */
  codeAt: number;
  /** Each line is a list of [text, index into colors]. */
  lines: [string, number][][];
}

export interface CodeData {
  /** [light theme, dark theme] */
  colors: [string, string][];
  files: CodeFile[];
}

const NAMES: Record<string, string> = {
  tsx: "TypeScript JSX", ts: "TypeScript", js: "JavaScript", css: "CSS", html: "HTML", kotlin: "Kotlin", sql: "SQL", python: "Python",
  cpp: "C++", csharp: "C#", php: "PHP", java: "Java", c: "C", bash: "Shell Script", docker: "Dockerfile", yaml: "YAML", json: "JSON", markdown: "Markdown",
};

function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && line.length + word.length + 1 > width) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return line ? [...lines, line] : lines;
}

/** The facts about a skill, as the comment at the top of its file. */
function intro(skill: Skill, language: string, hasCode: boolean): string[] {
  const rows: [string, string][] = [
    ["Level", skill.level ? `${LEVELS[skill.level]} (${skill.level} of 5)` : SHOW_TODO ? "[TODO] a number from 1 to 5" : ""],
    ["Used for", skill.usedFor || (SHOW_TODO ? "[TODO] one line on what you use it for" : "")],
    ["Projects", projectsUsing(skill.projects).map((p) => p.title).join(", ") || (SHOW_TODO ? "[TODO] projects that use it" : "")],
    ["From", hasCode ? (skill.file?.source?.label ?? "") : ""],
    ["Code", hasCode || !SHOW_TODO ? "" : "[TODO] paste a short piece of your own code in content/snippets, then name it in content/skills.ts"],
  ];
  const body = [skill.name, ""];
  for (const [label, value] of rows) wrap(value, 58).forEach((part, i) => body.push(`${(i ? "" : label).padEnd(10)}${part}`));

  if (["python", "bash", "docker", "yaml"].includes(language)) return body.map((l) => `# ${l}`.trimEnd());
  if (language === "sql") return body.map((l) => `-- ${l}`.trimEnd());
  if (language === "html") return ["<!--", ...body.map((l) => `  ${l}`.trimEnd()), "-->"];
  return [...(language === "php" ? ["<?php"] : []), "/**", ...body.map((l) => ` * ${l}`.trimEnd()), " */"];
}

/** The whole list, by type. */
function readme(): string {
  const types = byType(site.skills).map(({ category, groups }) =>
    [`## ${category}`, "", ...groups.map(({ name, skills }) => `- ${name && `**${name}:** `}${skills.map((s) => s.name).join(", ")}`)].join("\n"),
  );
  return ["# Tech stack", "Everything I have used or learned, by type. The folders have a file for each one with code to show.", ...types].join("\n\n");
}

function indentOf(code: string): number {
  const depths = [...code.matchAll(/^( {2,})\S/gm)].map((m) => m[1].length);
  return depths.length ? Math.min(...depths) : 2;
}

/** Colors from the stock themes that are too faint to read at this size. */
const CLEARER: Record<string, string> = { "#808080": "#9a9a9a", "#267F99": "#20708a" };
const clear = (color: string) => CLEARER[color] ?? color;

export async function buildCode(): Promise<CodeData> {
  const colors: [string, string][] = [];
  const seen = new Map<string, number>();
  const root = process.cwd();

  const paint = async (code: string, language: string): Promise<CodeFile["lines"]> => {
    const { tokens } = await codeToTokens(code, { lang: language as BundledLanguage, themes: { light: "light-plus", dark: "dark-plus" } });
    return tokens.map((line) =>
      line.map((token) => {
        const style = token.htmlStyle as Record<string, string>;
        const pair: [string, string] = [clear(style.color), clear(style["--shiki-dark"])];
        const key = pair.join(" ");
        if (!seen.has(key)) {
          seen.set(key, colors.length);
          colors.push(pair);
        }
        return [token.content, seen.get(key)!];
      }),
    );
  };

  const files = await Promise.all(
    site.skills.map(async (skill): Promise<CodeFile | null> => {
      const file = codeFile(skill);
      if (!file) return null;
      const { language } = file;
      const code = file.snippet ? (await readFile(path.join(root, "content/snippets", file.snippet), "utf8").catch(() => "")).trimEnd() : "";
      const top = intro(skill, language, code !== "");
      return {
        path: file.path,
        language: NAMES[language] ?? language,
        indent: indentOf(code),
        skill: skill.name,
        projects: projectsUsing(skill.projects).map(({ slug, title }) => ({ slug, title })),
        source: file.source,
        codeAt: code ? top.length + 1 : top.length,
        lines: await paint([...top, ...(code ? ["", ...code.split("\n")] : [])].join("\n"), language),
      };
    }),
  );

  const top = async (name: string, language: string, code: string): Promise<CodeFile> => ({
    path: name,
    language: NAMES[language],
    indent: 2,
    skill: "",
    projects: [],
    codeAt: 0,
    lines: await paint(code.trimEnd(), language),
  });
  return {
    colors,
    files: [
      ...files.filter((f) => f !== null),
      await top("README.md", "markdown", readme()),
      await top("package.json", "json", await readFile(path.join(root, "package.json"), "utf8")),
    ],
  };
}
