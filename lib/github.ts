/** Public commits and repositories, read from GitHub's official API. */

export interface Repo {
  name: string;
  url: string;
  about: string;
  language: string;
  /** When code was last pushed. */
  pushed: string;
  /** Commits per day in this repository, only days that have some. */
  days: Record<string, number>;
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

export interface Facts {
  total: number;
  /** Days that have commits. */
  active: number;
  busiest: { date: string; count: number } | null;
  /** The most days in a row with commits. */
  run: { from: string; to: string; length: number } | null;
  /** The day of the week with the most commits. 0 is Sunday. */
  weekday: { index: number; count: number } | null;
}

export function factsOf(days: { date: string; count: number }[]): Facts {
  const facts: Facts = { total: 0, active: 0, busiest: null, run: null, weekday: null };
  const week = Array<number>(7).fill(0);
  let length = 0;
  days.forEach((day, i) => {
    length = day.count ? length + 1 : 0;
    if (!day.count) return;
    facts.total += day.count;
    facts.active += 1;
    week[new Date(utc(day.date)).getUTCDay()] += day.count;
    if (day.count > (facts.busiest?.count ?? 0)) facts.busiest = { date: day.date, count: day.count };
    if (length > (facts.run?.length ?? 0)) facts.run = { from: days[i - length + 1].date, to: day.date, length };
  });
  const most = Math.max(...week);
  if (most) facts.weekday = { index: week.indexOf(most), count: most };
  return facts;
}

type Get = (path: string) => Promise<unknown>;
interface Commit { commit?: { author?: { date?: string } }; author?: { login?: string } | null }

const inOrder = (days: Record<string, number>) => Object.fromEntries(Object.entries(days).sort());

/** Repositories that stay out of the list. */
const LEFT_OUT = new Set(["Portfolio"]);

/** `get` fetches one API path. It returns null for a repository with nothing in it. */
export async function readActivity(user: string, zone: string, get: Get, now = Date.now()): Promise<Activity> {
  const since = firstDay(dayIn(zone, now));
  const list = ((await get(`/users/${user}/repos?type=owner&sort=pushed&per_page=100`)) ?? []) as Record<string, unknown>[];
  const own = list.filter((r) => !r.fork && !r.private);
  const recent = own.filter((r) => String(r.pushed_at) >= since);
  const days: Record<string, number> = {};
  const each: Record<string, Record<string, number>> = {};
  await Promise.all(
    recent.map(async (repo) => {
      const its: Record<string, number> = (each[String(repo.name)] = {});
      const read = async (filter: string) => {
        const all: Commit[] = [];
        for (let page = 1; page <= 5; page++) {
          const found = ((await get(`/repos/${user}/${repo.name}/commits?${filter}since=${since}T00:00:00Z&per_page=100&page=${page}`)) ?? []) as Commit[];
          all.push(...found);
          if (found.length < 100) break;
        }
        return all;
      };
      // GitHub's own filter can miss commits made with a private address, so an empty answer is checked by name.
      let found = await read(`author=${user}&`);
      if (!found.length) found = (await read("")).filter((c) => c.author?.login === user);
      for (const { commit } of found) {
        const date = commit?.author?.date;
        if (!date) continue;
        const day = dayIn(zone, date);
        if (day < since) continue;
        days[day] = (days[day] ?? 0) + 1;
        its[day] = (its[day] ?? 0) + 1;
      }
    }),
  );
  return {
    asOf: new Date(now).toISOString(),
    days: inOrder(days),
    repos: own.filter((r) => !LEFT_OUT.has(String(r.name))).map((r) => ({
      name: String(r.name),
      url: String(r.html_url),
      about: String(r.description ?? ""),
      language: String(r.language ?? ""),
      pushed: String(r.pushed_at),
      days: inOrder(each[String(r.name)] ?? {}),
    })),
  };
}
