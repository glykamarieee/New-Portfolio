/**
 * Counts recent requests per visitor, in memory. Each running server keeps its
 * own count, so the limits are close rather than exact.
 */
export function limiter(limits: { max: number; ms: number }[], room = 5000) {
  const seen = new Map<string, number[]>();
  const longest = Math.max(...limits.map((l) => l.ms));

  /** Returns 0 and counts the request, or how many seconds to wait. */
  return (who: string, now = Date.now()): number => {
    const recent = (seen.get(who) ?? []).filter((t) => now - t < longest);
    for (const { max, ms } of limits) {
      const inside = recent.filter((t) => now - t < ms);
      if (inside.length >= max) return Math.max(1, Math.ceil((inside[inside.length - max] + ms - now) / 1000));
    }
    recent.push(now);
    seen.delete(who);
    seen.set(who, recent);
    // Forget whoever has been quiet the longest.
    if (seen.size > room) seen.delete(seen.keys().next().value as string);
    return 0;
  };
}

/** The visitor's address as the host reports it. Used for counting only, and never logged. */
export const visitor = (request: Request) => request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
