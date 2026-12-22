import saved from "@/content/github.json";
import { site } from "@/lib/content";
import { readActivity } from "@/lib/github";

const HOUR = 3600;

/**
 * Public activity for the GitHub app. GitHub limits how often a server may ask
 * without a token, so a copy saved in content/github.json stands in when it
 * says no. Refresh that copy with: npm run github
 */
export async function GET() {
  const user = site.profile.socials.find((s) => s.label === "GitHub")?.handle ?? "";
  const token = process.env.GITHUB_TOKEN;
  try {
    const activity = await readActivity(user, site.profile.timeZone, async (path) => {
      const reply = await fetch(`https://api.github.com${path}`, {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        next: { revalidate: HOUR },
        signal: AbortSignal.timeout(8000),
      });
      // An empty repository answers 409.
      if (reply.status === 409 || reply.status === 404) return null;
      if (!reply.ok) throw new Error(`GitHub answered ${reply.status}`);
      return reply.json();
    });
    return Response.json(activity, { headers: { "Cache-Control": `public, max-age=300, s-maxage=${HOUR}, stale-while-revalidate=86400` } });
  } catch (error) {
    console.error("github:", error instanceof Error ? error.message : error);
    return Response.json(saved, { headers: { "Cache-Control": "public, max-age=60, s-maxage=600" } });
  }
}
