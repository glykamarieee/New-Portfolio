import kept from "@/content/github.json";
import { site } from "@/lib/content";
import { ask, FRESH, readActivity } from "@/lib/github";

const DAY = 86_400;

/**
 * Public activity for the GitHub app, never more than a few minutes old.
 * GitHub limits how often a server may ask without a token, so a copy kept in
 * content/github.json stands in when it says no, and the visitor's own browser
 * asks instead. Refresh that copy with: npm run github
 */
export async function GET() {
  const user = site.profile.socials.find((s) => s.label === "GitHub")?.handle ?? "";
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = { "User-Agent": "portfolio", ...(token && { Authorization: `Bearer ${token}` }) };
  const keep = { "Cache-Control": "public, max-age=0, s-maxage=60" };
  try {
    const activity = await readActivity(user, site.profile.timeZone, (path, settled) =>
      ask(path, { next: { revalidate: settled ? DAY : FRESH / 1000 }, signal: AbortSignal.timeout(8000) }, headers),
    );
    return Response.json(activity, { headers: keep });
  } catch (error) {
    console.error("github:", error instanceof Error ? error.message : error);
    return Response.json({ ...kept, saved: true }, { headers: keep });
  }
}
