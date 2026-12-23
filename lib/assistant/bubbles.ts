const ITEM = /^\s*(?:[-*\u2022]|\d+[.)])\s/;

/**
 * Splits a reply into chat bubbles, one for each paragraph. Code between ```
 * lines stays whole, and a list with blank lines in it stays one list.
 */
export function bubbles(text: string): string[] {
  const out: string[] = [];
  let part: string[] = [];
  let code = false;
  const close = () => {
    const whole = part.join("\n").trim();
    part = [];
    if (!whole) return;
    const above = out.at(-1);
    if (above && ITEM.test(whole) && ITEM.test(above.split("\n").at(-1)!)) out[out.length - 1] = `${above}\n${whole}`;
    else out.push(whole);
  };
  for (const line of text.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      if (!code) close();
      part.push(line);
      code = !code;
      if (!code) close();
    } else if (!code && !line.trim()) close();
    else part.push(line);
  }
  close();
  return out;
}

/** One piece of a bubble, ready to show. */
export type Piece = { kind: "text"; text: string } | { kind: "list" | "steps"; items: string[] } | { kind: "code"; text: string };

/** Reads the simple formatting inside one bubble: lists, numbered steps and code. */
export function pieces(bubble: string): Piece[] {
  if (bubble.startsWith("```")) return [{ kind: "code", text: bubble.replace(/^```.*\n?/, "").replace(/\n?```\s*$/, "") }];
  const out: Piece[] = [];
  for (const line of bubble.split("\n")) {
    const kind = /^\s*[-*\u2022]\s/.test(line) ? "list" : /^\s*\d+[.)]\s/.test(line) ? "steps" : "text";
    const last = out.at(-1);
    if (kind === "text") {
      // Models sometimes write headings anyway. They become plain bold text.
      const words = line.replace(/^#{1,6}\s+(.+?)\s*$/, "**$1**");
      if (last?.kind === "text") last.text += `\n${words}`;
      else out.push({ kind, text: words });
    } else {
      const item = line.replace(ITEM, "").trim();
      if (last?.kind === kind) last.items.push(item);
      else out.push({ kind, items: [item] });
    }
  }
  return out;
}
