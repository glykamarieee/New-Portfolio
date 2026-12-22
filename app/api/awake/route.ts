import { projectBySlug } from "@/lib/content";

export const maxDuration = 30;

/**
 * Says whether a project's website is up. Free hosting answers with an error
 * page while it wakes, and a browser may not look at another site's answer,
 * so the server looks. It only ever asks the addresses in content/projects.ts.
 */
export async function GET(request: Request) {
  const live = projectBySlug(new URL(request.url).searchParams.get("project") ?? "")?.live;
  if (!live) return Response.json({ error: "unknown project" }, { status: 404 });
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
