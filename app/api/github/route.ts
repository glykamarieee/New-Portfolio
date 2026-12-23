import copy from "@/content/github.json";
import { site } from "@/lib/content";
import { ask, FRESH, joined, look, readCounts, readWork, type Activity } from "@/lib/github";

const DAY = 86_400;
const kept = copy as unknown as Activity;

/**
 * GitHub activity for the GitHub app, never more than a few minutes old.
 * The counts come from the public profile, the repositories from the API.
 * GitHub limits how often a server may ask. When it says no to one of the two,
 * the copy in content/github.json stands in for that part, and what the other
 * part knows is added to it. Refresh that copy with: npm run github
 */
export async function GET() {
  const user = site.profile.socials.find((s) => s.label === "GitHub")?.handle ?? "";
  const zone = site.profile.timeZone;
  const token = process.env.GITHUB_TOKEN;
  const now = Date.now();
  const keep = (settled?: boolean): RequestInit => ({ next: { revalidate: settled ? DAY : FRESH / 1000 }, signal: AbortSignal.timeout(8000) });
  const [counts, work] = await Promise.allSettled([
    readCounts(user, zone, (path, settled) => look(path, keep(settled)), now),
    readWork(user, zone, (path, settled) => ask(path, keep(settled), { "User-Agent": "portfolio", ...(token && { Authorization: `Bearer ${token}` }) }), now),
  ]);
  for (const part of [counts, work]) if (part.status === "rejected") console.error("github:", part.reason instanceof Error ? part.reason.message : part.reason);
  const activity: Activity = {
    asOf: new Date(Math.floor(now / FRESH) * FRESH).toISOString(),
    ...joined(counts.status === "fulfilled" ? counts.value : kept, work.status === "fulfilled" ? work.value : { ...kept, own: {} }),
    ...(work.status === "rejected" && { saved: true }),
  };
  return Response.json(activity, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
}
