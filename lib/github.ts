/** A year of contributions the way GitHub counts them, and the public repositories. Read from GitHub's pages and its API. */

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

/** One commit. */
export interface Push {
  id: string;
  repo: string;
  url: string;
  /** The first line of its message. */
  text: string;
  at: string;
}

/** The numbers on the GitHub profile. */
export interface Counts {
  /** Contributions per day over the last year, only days that have some. */
  days: Record<string, number>;
  /** How many of them are commits. */
  commits: number;
  /** The day these were read. */
  upTo: string;
}

/** What the API knows about one's own public repositories. */
export interface Work {
  repos: Repo[];
  /** The newest commits, latest first. */
  latest: Push[];
  /** Commits per day, only days that have some. */
  own: Record<string, number>;
}

export interface Activity extends Counts, Omit<Work, "own"> {
  /** When this was read from GitHub. */
  asOf: string;
  /** The API did not answer, so the repositories come from the copy in content/github.json. */
  saved?: boolean;
}

/** How long one reading is used for, in milliseconds. */
export const FRESH = 120_000;
const LATEST = 6;
/** A year, in the columns GitHub shows. */
export const WEEKS = 53;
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

/** The most contributions the first three steps cover. Busy days are rare, so the steps widen. */
export function bounds(most: number): [number, number, number] {
  const a = Math.max(1, Math.floor(most / 16));
  const b = Math.max(a + 1, Math.floor(most / 4));
  return [a, b, Math.max(b + 1, Math.floor((most * 9) / 16))];
}

/** Which of four steps a day falls in. 0 is a day without contributions. */
export function stepOf(count: number, most: number): number {
  if (!count) return 0;
  const step = bounds(most).findIndex((b) => count <= b);
  return step < 0 ? 4 : step + 1;
}

export interface Facts {
  total: number;
  /** Days that have contributions. */
  active: number;
  /** The last day that has some. */
  last: string | null;
  busiest: { date: string; count: number } | null;
  /** Days in a row up to now. Today may still be empty. */
  streak: { from: string; to: string; length: number } | null;
  /** The most days in a row. */
  run: { from: string; to: string; length: number } | null;
  /** The day of the week with the most contributions. 0 is Sunday. */
  weekday: { index: number; count: number } | null;
}

export function factsOf(days: { date: string; count: number }[]): Facts {
  const facts: Facts = { total: 0, active: 0, last: null, busiest: null, streak: null, run: null, weekday: null };
  const week = Array<number>(7).fill(0);
  let length = 0;
  days.forEach((day, i) => {
    length = day.count ? length + 1 : 0;
    if (!day.count) return;
    facts.total += day.count;
    facts.active += 1;
    facts.last = day.date;
    week[new Date(utc(day.date)).getUTCDay()] += day.count;
    if (day.count > (facts.busiest?.count ?? 0)) facts.busiest = { date: day.date, count: day.count };
    const run = { from: days[i - length + 1].date, to: day.date, length };
    if (length > (facts.run?.length ?? 0)) facts.run = run;
    if (i >= days.length - 2) facts.streak = run;
  });
  const most = Math.max(...week);
  if (most) facts.weekday = { index: week.indexOf(most), count: most };
  return facts;
}

/** `settled` means the answer stays the same until the next push, so it can be kept. */
type Get = (path: string, settled?: boolean) => Promise<unknown>;
interface Commit { sha?: string; html_url?: string; commit?: { message?: string; author?: { date?: string } }; author?: { login?: string } | null; parents?: unknown[] }

/** One answer from GitHub, or null for a repository with nothing in it. */
export async function ask(path: string, init: RequestInit = {}, headers: Record<string, string> = {}): Promise<unknown> {
  const reply = await fetch(`https://api.github.com${path}`, { ...init, headers: { Accept: "application/vnd.github+json", ...headers } });
  // An empty repository answers 409.
  if (reply.status === 409 || reply.status === 404) return null;
  if (!reply.ok) throw new Error(`GitHub answered ${reply.status}`);
  return reply.json();
}

/** One of GitHub's public pages, as text. */
export async function look(path: string, init: RequestInit = {}): Promise<string> {
  const reply = await fetch(`https://github.com${path}`, { ...init, headers: { Accept: "text/html", "X-Requested-With": "XMLHttpRequest", "User-Agent": "portfolio" } });
  if (!reply.ok) throw new Error(`GitHub's page answered ${reply.status}`);
  return reply.text();
}

const inOrder = (days: Record<string, number>) => Object.fromEntries(Object.entries(days).sort());
const numberIn = (said = "0") => Number(said.replaceAll(",", ""));

/** The calendar on the profile: each square has a date, and a label with its count. */
export function readCalendar(html: string): Record<string, number> {
  const of = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? "";
  const dates = new Map(Array.from(html.matchAll(/<td[^>]*\sdata-date=[^>]*>/g), ([tag]) => [of(tag, "id"), of(tag, "data-date")]));
  if (dates.size < 300) throw new Error("GitHub's calendar could not be read");
  const days: Record<string, number> = {};
  for (const [, tag, said] of html.matchAll(/(<tool-tip[^>]*>)\s*([\d,]+) contribution/g)) {
    const date = dates.get(of(tag, "for"));
    if (date) days[date] = numberIn(said);
  }
  return inOrder(days);
}

/** "Created 258 commits in 4 repositories", from the profile's list for one month. */
export function readCommits(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (!/[A-Z][a-z]+ 20\d\d/.test(text)) throw new Error("GitHub's list of commits could not be read");
  return numberIn(/Created ([\d,]+) commits? in/.exec(text)?.[1]);
}

/**
 * The numbers on the public profile. These cover every public project, shared
 * ones too, which the API only gives to somebody who is signed in.
 */
export async function readCounts(user: string, zone: string, page: (path: string, settled?: boolean) => Promise<string>, now = Date.now()): Promise<Counts> {
  const upTo = dayIn(zone, now);
  const at = Math.floor(now / FRESH);
  // The list shows one month at a time.
  const months: { from: string; to: string }[] = [];
  for (let from = firstDay(upTo); from <= upTo; ) {
    const [year, month] = from.split("-").map(Number);
    const next = Date.UTC(year, month, 1);
    months.push({ from, to: iso(next - DAY) });
    from = iso(next);
  }
  const [squares, ...lists] = await Promise.all([
    page(`/users/${user}/contributions?at=${at}`),
    ...months.map(({ from, to }) => page(`/${user}?tab=overview&include_header=no&from=${from}&to=${to}${to < upTo ? "" : `&at=${at}`}`, to < upTo)),
  ]);
  return { days: readCalendar(squares), commits: lists.reduce((sum, html) => sum + readCommits(html), 0), upTo };
}

/** GitHub's counts, with commits added that its profile does not show yet. */
export function joined({ days, commits, upTo }: Counts, { own, repos, latest }: Work): Omit<Activity, "asOf"> {
  const all = { ...days };
  for (const [day, count] of Object.entries(own)) {
    const more = day < upTo ? 0 : count - (all[day] ?? 0);
    if (more <= 0) continue;
    all[day] = count;
    commits += more;
  }
  return { days: inOrder(all), commits, upTo, repos, latest };
}

/** Repositories that stay out of the list. */
const LEFT_OUT = new Set(["Portfolio"]);

/**
 * `get` fetches one API path. The address of the list changes every two
 * minutes, and the address of a repository's commits changes with every push.
 * So each can be kept for as long as it is right, and a push shows up at once.
 */
export async function readWork(user: string, zone: string, get: Get, now = Date.now()): Promise<Work> {
  const since = firstDay(dayIn(zone, now));
  const list = ((await get(`/users/${user}/repos?type=owner&sort=pushed&per_page=100&at=${Math.floor(now / FRESH)}`)) ?? []) as Record<string, unknown>[];
  const own = list.filter((r) => !r.fork && !r.private);
  const recent = own.filter((r) => String(r.pushed_at) >= since);
  const days: Record<string, number> = {};
  const each: Record<string, Record<string, number>> = {};
  const pushes: Push[] = [];
  await Promise.all(
    recent.map(async (repo) => {
      const its: Record<string, number> = (each[String(repo.name)] = {});
      const settled = now - Date.parse(String(repo.pushed_at)) > 5 * FRESH;
      const read = async (filter: string) => {
        const all: Commit[] = [];
        for (let page = 1; page <= 5; page++) {
          const found = ((await get(`/repos/${user}/${repo.name}/commits?${filter}since=${since}T00:00:00Z&per_page=100&pushed=${repo.pushed_at}&page=${page}`, settled)) ?? []) as Commit[];
          all.push(...found);
          if (found.length < 100) break;
        }
        return all;
      };
      // GitHub's own filter can miss commits made with a private address, so an empty answer is checked by name.
      let found = await read(`author=${user}&`);
      if (!found.length) found = (await read("")).filter((c) => c.author?.login === user);
      for (const { sha, html_url, commit, parents } of found) {
        const date = commit?.author?.date;
        if (!date) continue;
        const day = dayIn(zone, date);
        if (day < since) continue;
        days[day] = (days[day] ?? 0) + 1;
        its[day] = (its[day] ?? 0) + 1;
        const text = commit.message?.split("\n")[0].trim();
        if (sha && html_url && text && (parents?.length ?? 1) < 2 && !LEFT_OUT.has(String(repo.name))) pushes.push({ id: sha, repo: String(repo.name), url: html_url, text, at: date });
      }
    }),
  );
  return {
    own: inOrder(days),
    repos: own.filter((r) => !LEFT_OUT.has(String(r.name))).map((r) => ({
      name: String(r.name),
      url: String(r.html_url),
      about: String(r.description ?? ""),
      language: String(r.language ?? ""),
      pushed: String(r.pushed_at),
      days: inOrder(each[String(r.name)] ?? {}),
    })),
    latest: pushes.sort((a, b) => b.at.localeCompare(a.at)).slice(0, LATEST),
  };
}
