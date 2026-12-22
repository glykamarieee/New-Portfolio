import { site } from "@/lib/content";
import { forecastUrl, readForecast } from "@/lib/weather";

const HALF_HOUR = 1800;

/** The forecast for the city in content/profile.ts. No key needed. */
export async function GET() {
  const { latitude, longitude, timeZone } = site.profile;
  try {
    const reply = await fetch(forecastUrl(latitude, longitude, timeZone), { next: { revalidate: HALF_HOUR }, signal: AbortSignal.timeout(8000) });
    if (!reply.ok) throw new Error(`Weather service answered ${reply.status}`);
    return Response.json(readForecast(await reply.json()), {
      headers: { "Cache-Control": `public, max-age=300, s-maxage=${HALF_HOUR}, stale-while-revalidate=21600` },
    });
  } catch (error) {
    console.error("weather:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
