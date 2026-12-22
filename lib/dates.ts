/** Dates in /content are YYYY, YYYY-MM or YYYY-MM-DD. These keep that precision. */

export interface Day {
  y: number;
  /** 1–12. Undefined when only the year is known. */
  m?: number;
  d?: number;
}

export function parseDay(text: string): Day | null {
  const found = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(text.trim());
  if (!found) return null;
  return { y: Number(found[1]), m: found[2] ? Number(found[2]) : undefined, d: found[3] ? Number(found[3]) : undefined };
}

/** "March 2026", "21 April 2026" style text at the precision that is known. */
export function month(text: string): string {
  const day = parseDay(text);
  if (!day) return text;
  if (!day.m) return String(day.y);
  return new Date(day.y, day.m - 1, day.d ?? 1).toLocaleDateString("en-US", { year: "numeric", month: "long", ...(day.d ? { day: "numeric" } : {}) });
}

/** First and last moment a date can mean. "2026" runs from January to December. */
export function span(start: string, end: string, now: Date): { from: Date; to: Date; open: boolean } | null {
  const a = parseDay(start);
  if (!a) return null;
  const open = end.trim().toLowerCase() === "present";
  const b = open ? null : (parseDay(end) ?? a);
  return {
    from: new Date(a.y, (a.m ?? 1) - 1, a.d ?? 1),
    to: b ? new Date(b.y, b.m ? b.m - (b.d ? 1 : 0) : 12, b.d ?? 0, 23, 59) : now,
    open,
  };
}

/** The weeks shown for a month, Sunday first, as local dates. */
export function weeksOf(year: number, monthIndex: number): Date[][] {
  const first = new Date(year, monthIndex, 1);
  const start = new Date(year, monthIndex, 1 - first.getDay());
  const count = Math.ceil((first.getDay() + new Date(year, monthIndex + 1, 0).getDate()) / 7);
  return Array.from({ length: count }, (_, w) => Array.from({ length: 7 }, (_, d) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d)));
}
