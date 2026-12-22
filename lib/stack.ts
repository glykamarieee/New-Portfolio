import type { Skill } from "../content/types";

/**
 * The whole stack as text, wrapped to `width`. Types go on the left and names
 * on the right. With little room, the names go under their type.
 */
export function stackText(skills: Pick<Skill, "name" | "category">[], width = 84): string {
  const types = new Map<string, string[]>();
  for (const { name, category } of skills) types.set(category, [...(types.get(category) ?? []), name]);
  const gap = Math.max(...[...types.keys()].map((k) => k.length)) + 3;
  const beside = width >= gap * 2 + 8;
  const indent = beside ? gap : 2;

  const lines: string[] = [];
  for (const [type, names] of types) {
    if (!beside) lines.push(type);
    let line = beside ? type.padEnd(indent) : " ".repeat(indent);
    names.forEach((name, i) => {
      const piece = i < names.length - 1 ? `${name}, ` : name;
      if (line.length > indent && line.length + piece.trimEnd().length > width) {
        lines.push(line.trimEnd());
        line = " ".repeat(indent);
      }
      line += piece;
    });
    lines.push(line.trimEnd());
  }
  return lines.join("\n");
}
