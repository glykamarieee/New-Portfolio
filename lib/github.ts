/** Public commits and repositories, read from GitHub's official API. */

export interface Repo {
  name: string;
  url: string;
  about: string;
  language: string;
  /** When code was last pushed. */
  pushed: string;
}

export interface Activity {
  /** When this was read from GitHub. */
  asOf: string;
  /** Commits per day, only days that have some. */
  days: Record<string, number>;
  repos: Repo[];
}

export const WEEKS = 26;
const DAY = 86_400_000;

const utc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
export const dayIn = (zone: string, at: number | string) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(at));

/** The Sunday that starts the first week shown. */
export function firstDay(today: string, weeks = WEEKS): string {
  const time = utc(today);
  return iso(time - (new Date(time).getUTCDay() + (weeks - 1) * 7) * DAY);
}

/** Columns of up to seven days, Sunday first. Days still to come are left out. */
export function calendar(days: Record<string, number>, today: string, weeks = WEEKS): { date: string; count: number }[][] {
  const start = utc(firstDay(today, weeks));
  const end = utc(today);
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => start + (w * 7 + d) * DAY)
      .filter((time) => time <= end)
      .map((time) => ({ date: iso(time), count: days[iso(time)] ?? 0 })),
  );
}

/** The most commits the first three steps cover. Busy days are rare, so the steps widen. */
export function bounds(most: number): [number, number, number] {
  const a = Math.max(1, Math.floor(most / 16));
  const b = Math.max(a + 1, Math.floor(most / 4));
  return [a, b, Math.max(b + 1, Math.floor((most * 9) / 16))];
}

/** Which of four steps a day falls in. 0 is a day without commits. */
export function stepOf(count: number, most: number): number {
  if (!count) return 0;
  const step = bounds(most).findIndex((b) => count <= b);
  return step < 0 ? 4 : step + 1;
}

type Get = (path: string) => Promise<unknown>;

/** Repositories that stay out of the list. */
const LEFT_OUT = new Set(["Portfolio"]);

/** `get` fetches one API path. It returns null for a repository with nothing in it. */
export async function readActivity(user: string, zone: string, get: Get, now = Date.now()): Promise<Activity> {
  const since = firstDay(dayIn(zone, now));
  const list = ((await get(`/users/${user}/repos?type=owner&sort=pushed&per_page=100`)) ?? []) as Record<string, unknown>[];
  const own = list.filter((r) => !r.fork && !r.private);
  const recent = own.filter((r) => String(r.pushed_at) >= since);
  const days: Record<string, number> = {};
  await Promise.all(
    recent.map(async (repo) => {
      for (let page = 1; page <= 5; page++) {
        const found = ((await get(`/repos/${user}/${repo.name}/commits?author=${user}&since=${since}T00:00:00Z&per_page=100&page=${page}`)) ?? []) as {
          commit?: { author?: { date?: string } };
        }[];
        for (const { commit } of found) {
          const date = commit?.author?.date;
          if (!date) continue;
          const day = dayIn(zone, date);
          if (day >= since) days[day] = (days[day] ?? 0) + 1;
        }
        if (found.length < 100) break;
      }
    }),
  );
  return {
    asOf: new Date(now).toISOString(),
    days: Object.fromEntries(Object.entries(days).sort()),
    repos: own.filter((r) => !LEFT_OUT.has(String(r.name))).map((r) => ({
      name: String(r.name),
      url: String(r.html_url),
      about: String(r.description ?? ""),
      language: String(r.language ?? ""),
      pushed: String(r.pushed_at),
    })),
  };
}
