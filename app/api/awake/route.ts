import { projectBySlug } from "@/lib/content";
import { limiter, visitor } from "@/lib/rate-limit";

export const maxDuration = 30;

/** Enough for the page, which asks every second or so for a minute. */
const perVisitor = limiter([{ max: 90, ms: 60_000 }]);

/**
 * Says whether a project's website is up. Free hosting answers with an error
 * page while it wakes, and a browser may not look at another site's answer,
 * so the server looks. It only ever asks the addresses in content/projects.ts.
 */
export async function GET(request: Request) {
  const live = projectBySlug(new URL(request.url).searchParams.get("project") ?? "")?.live;
  if (!live) return Response.json({ error: "unknown project" }, { status: 404 });
  const wait = perVisitor(visitor(request));
  if (wait) return Response.json({ error: "too many requests" }, { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(wait) } });
  let up = false;
  try {
    const reply = await fetch(live, { cache: "no-store", headers: { "User-Agent": "portfolio" }, signal: AbortSignal.timeout(20_000) });
    up = reply.ok;
    await reply.body?.cancel();
  } catch {
    // Still asleep.
  }
  return Response.json({ up }, { headers: { "Cache-Control": up ? "public, s-maxage=30" : "no-store" } });
}
