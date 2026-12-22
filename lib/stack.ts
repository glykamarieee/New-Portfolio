import type { Skill } from "../content/types";

/** The whole stack as aligned text: one line per category, wrapped to `width`. */
export function stackText(skills: Pick<Skill, "name" | "category">[], width = 72): string {
  const groups = new Map<string, string[]>();
  for (const { name, category } of skills) groups.set(category, [...(groups.get(category) ?? []), name]);
  const gap = Math.max(...[...groups.keys()].map((k) => k.length)) + 3;

  const lines: string[] = [];
  for (const [category, names] of groups) {
    let line = category.padEnd(gap);
    names.forEach((name, i) => {
      const piece = i < names.length - 1 ? `${name}, ` : name;
      if (line.length + piece.trimEnd().length > width && line.trim() !== category && line.trim() !== "") {
        lines.push(line.trimEnd());
        line = " ".repeat(gap);
      }
      line += piece;
    });
    lines.push(line.trimEnd());
  }
  return lines.join("\n");
}
