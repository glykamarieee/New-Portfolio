"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/lib/content";
import { ask, bounds, calendar, dayIn, factsOf, FRESH, joined, readWork, type Activity, type Push, type Repo, type Work } from "@/lib/github";
import { useCalm, useDark, useNow } from "@/lib/hooks";
import { useJson } from "@/lib/use-json";
import { Brand, hasBrand } from "../icons/brand";
import { ProjectIcon } from "../icons/project-icon";
import { useSize, useWindow } from "../system/window-context";
import { Button, LinkButton } from "../ui/bits";
import { Segments } from "../ui/panes";
import { City, type Day, type Lit, type Spot } from "./github/city";

/** One hue, five steps. Checked for contrast against both window colors. */
const STEPS = ["bg-[#dfe6ec] dark:bg-[#223040]", "bg-[#84b4f2] dark:bg-[#2a5490]", "bg-[#4f8fe6] dark:bg-[#3a74c4]", "bg-[#2366cb] dark:bg-[#5f9bec]", "bg-[#0b4197] dark:bg-[#a5ccff]"];
const WEEKDAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
type View = "city" | "calendar" | "table";

const { profile } = site;
const link = profile.socials.find((s) => s.label === "GitHub");
const written = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));
const count = (n: number, what = "contribution") => `${n ? n.toLocaleString("en-US") : "No"} ${what}${n === 1 ? "" : "s"}`;
const inARow = (n: number) => `${n} ${n === 1 ? "day" : "days in a row"}`;
const projectOf = (repo: string) => site.projects.find((p) => p.code?.endsWith(`/${repo}`));

const relative = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
/** "just now", "5 minutes ago", "yesterday", then a date. */
function ago(at: string, now: number): string {
  const minutes = Math.floor((now - Date.parse(at)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), "hour");
  if (minutes < 7 * 1440) return relative.format(-Math.floor(minutes / 1440), "day");
  return written(dayIn(profile.timeZone, at), { month: "short", day: "numeric" });
}

/** Read again while the window is open. If GitHub's API turns the site away, the visitor's own browser asks. */
function useActivity() {
  const { data, failed, retry } = useJson<Activity>("/api/github", FRESH);
  const [own, setOwn] = useState<Work | null>(null);
  useEffect(() => {
    if (!data?.saved || !link) return;
    let wanted = true;
    readWork(link.handle, profile.timeZone, (path, settled) => ask(path, { cache: settled ? "force-cache" : "default" }))
      .then((work) => wanted && setOwn(work))
      .catch(() => {});
    return () => {
      wanted = false;
    };
  }, [data]);
  const shown = useMemo(() => (data?.saved && own ? { ...data, ...joined(data, own), saved: false } : data), [data, own]);
  return { data: shown, failed, retry };
}

export default function GitHub() {
  const { setTitle } = useWindow();
  const { data, failed, retry } = useActivity();
  useEffect(() => setTitle("GitHub"), [setTitle]);

  if (data) return <Board data={data} />;
  return (
    <div className="flex h-full flex-col bg-window">
      <div data-drag className="h-[52px] flex-none" />
      <div className="grid flex-1 place-content-center justify-items-center gap-3 px-6 pb-[52px] text-center" aria-busy={!failed}>
        {failed ? (
          <>
            <p>GitHub activity did not load.</p>
            <span className="flex gap-2">
              <Button onClick={retry}>Try again</Button>
              {link && <LinkButton href={link.url}>Open GitHub</LinkButton>}
            </span>
          </>
        ) : (
          <p role="status" className="text-label-2">Counting contributions</p>
        )}
      </div>
    </div>
  );
}

/** The table the model stands on. */
const TABLE = "bg-[light-dark(#e4ecf3,#101a26)]";

function Board({ data }: { data: Activity }) {
  // The city stays in sight while the list below it scrolls. A phone scrolls the whole page.
  const phone = useWindow().shell === "phone";
  const [view, setView] = useState<View>("city");
  const [pin, setPin] = useState("");
  const [near, setNear] = useState<Lit>(null);
  const now = useNow(20_000);
  // Compared as text, so a reading with nothing new in it leaves the city standing.
  const [counts, today] = [JSON.stringify(data.days), dayIn(profile.timeZone, data.asOf)];
  const weeks = useMemo(() => calendar(JSON.parse(counts), today), [counts, today]);
  // The numbers are live unless GitHub answered neither for the profile nor for the repositories.
  const old = data.saved && data.upTo !== today;
  const facts = useMemo(() => {
    const days = weeks.flat();
    const found = factsOf(days);
    const only = (keep: (day: Day) => boolean) => new Map(days.filter((d) => d.count && keep(d)).map((d) => [d.date, d.count]));
    const { busiest, last, run, streak, weekday } = found;
    const within = ({ from, to }: { from: string; to: string }) => only((d) => d.date >= from && d.date <= to);
    const short = (date: string) => written(date, { month: "short", day: "numeric" });
    return {
      ...found,
      list: [
        streak ? { id: "streak", name: "Current streak", value: inARow(streak.length), note: `since ${short(streak.from)}`, lit: within(streak) } : last && { id: "streak", name: "Current streak", value: "0 days", note: `last active ${short(last)}`, lit: only((d) => d.date === last) },
        run && { id: "run", name: "Longest streak", value: inARow(run.length), note: run.length > 1 ? `${short(run.from)} to ${short(run.to)}` : short(run.from), lit: within(run) },
        busiest && { id: "busiest", name: "Busiest day", value: written(busiest.date, { month: "long", day: "numeric" }), note: count(busiest.count), lit: only((d) => d.date === busiest.date) },
        weekday && { id: "weekday", name: "Most work gets done on", value: WEEKDAYS[weekday.index], note: count(weekday.count), lit: only((d) => new Date(`${d.date}T00:00:00Z`).getUTCDay() === weekday.index) },
      ].filter((f) => !!f),
    };
  }, [weeks]);
  const lit = near ?? facts.list.find((f) => f.id === pin)?.lit ?? null;
  const point = (days: Lit) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setNear(days),
    onPointerLeave: () => setNear(null),
  });

  return (
    <div className={`h-full bg-window ${phone ? "scroll" : "flex flex-col"}`}>
      {phone && <div aria-hidden="true" className={`fixed inset-x-0 top-0 -z-10 h-[140px] ${TABLE}`} />}
      <section aria-label="Contributions" className={`relative overflow-hidden border-b border-line ${phone ? "h-[472px]" : "h-[min(440px,64%)] flex-none"} ${TABLE}`}>
        {view === "table" ? (
          <div className="absolute inset-x-6 bottom-[60px] top-[142px] phone:inset-x-4 phone:bottom-[70px]">
            <Table weeks={weeks} />
          </div>
        ) : (
          <CityView weeks={weeks} flat={view === "calendar"} lit={lit} />
        )}
        <div data-drag className="lights-gap absolute inset-x-0 top-0 flex h-[52px] items-center justify-end pr-3">
          {link && (
            <LinkButton href={link.url} glyph="external">
              {link.handle}
            </LinkButton>
          )}
        </div>
        <div className="pointer-events-none absolute left-6 top-[52px] phone:left-4">
          <h2 className="tnum text-[30px] font-semibold leading-[36px] tracking-[-0.02em]">{count(facts.total)}</h2>
          <p className="tnum text-label-2">in the last year, {data.commits.toLocaleString("en-US")} of them commits</p>
          {old ? (
            <p className="tnum mt-1 text-sm text-label-2">GitHub is busy. This is the copy from {written(data.upTo, { month: "long", day: "numeric" })}.</p>
          ) : (
            <p className="tnum mt-1.5 flex items-center gap-2 text-sm font-medium">
              <span aria-hidden="true" className="size-[7px] rounded-full bg-[#1fc15b] [animation:live_2.2s_ease-out_infinite]" />
              Live from GitHub, checked {ago(data.asOf, now)}
            </p>
          )}
        </div>
        <div className="absolute inset-x-6 bottom-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 phone:inset-x-4">
          {view === "calendar" ? <Steps most={facts.busiest?.count ?? 1} /> : <p className="text-xs text-label-2">{view === "city" ? "One floor for every contribution. Drag to turn the city." : "Newest week first"}</p>}
          <Segments
            label="Show contributions as"
            value={view}
            onChange={setView}
            options={[
              { value: "city", label: "City" },
              { value: "calendar", label: "Calendar" },
              { value: "table", label: "Table" },
            ]}
          />
        </div>
      </section>

      <div className={phone ? "" : "scroll min-h-0 flex-1"} tabIndex={0} role="region" aria-label="Repositories and records">
      <ul className="grid grid-cols-4 border-b border-line max-sm:grid-cols-2 phone:grid-cols-2">
        {facts.list.map((f, i) => (
          <li key={f.id} className={`border-line ${i ? "border-l" : ""} ${i % 2 ? "" : "max-sm:border-l-0 phone:border-l-0"} ${i > 1 ? "max-sm:border-t phone:border-t" : ""}`}>
            <button type="button" aria-pressed={pin === f.id} onClick={() => setPin((was) => (was === f.id ? "" : f.id))} {...point(f.lit)} className="tnum block h-full w-full px-6 py-3 text-left max-sm:px-4 outline-offset-[-3px] transition-colors hover:bg-fill aria-pressed:bg-accent-soft phone:px-4">
              <span className="block text-xs text-label-2">{f.name}</span>
              <span className="block text-base font-semibold">{f.value}</span>
              <span className="block text-sm text-label-2">{f.note}</span>
            </button>
          </li>
        ))}
      </ul>

      {data.latest.length > 0 && (
        <>
          <h3 className="px-6 pt-5 text-base font-semibold phone:px-4">Latest commits</h3>
          <ol className="relative px-3 pt-1 phone:px-1">
            <AnimatePresence initial={false} mode="popLayout">
              {data.latest.map((push, i) => (
                <motion.li key={push.id} layout initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
                  <Latest push={push} now={now} last={i === data.latest.length - 1} {...point(new Map([[dayIn(profile.timeZone, push.at), 1]]))} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </>
      )}

      <h3 className="px-6 pt-5 text-base font-semibold phone:px-4">Repositories</h3>
      <ul className="px-3 pb-2 pt-1 phone:px-1">
        {data.repos.map((repo) => (
          <li key={repo.name}>
            <Row repo={repo} weeks={weeks} {...point(new Map(Object.entries(repo.days)))} />
          </li>
        ))}
      </ul>
      <p className="tnum px-6 pb-5 text-xs text-label-2 phone:px-4">
        Read from GitHub on {new Intl.DateTimeFormat("en-US", { timeZone: profile.timeZone, month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(data.asOf))}, {profile.city} time, and checked again every two minutes. GitHub counts commits, new repositories, pull requests, issues and reviews as contributions.
      </p>
      </div>
    </div>
  );
}

interface Point {
  onPointerEnter: (e: React.PointerEvent) => void;
  onPointerLeave: () => void;
}

/** A commit on the branch, marked with its project's icon. */
function Latest({ push, now, last, ...point }: { push: Push; now: number; last: boolean } & Point) {
  const project = projectOf(push.repo);
  return (
    <a href={push.url} target="_blank" rel="noreferrer" {...point} className="relative grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3.5 rounded-[12px] px-3 py-1.5 outline-offset-[-2px] transition-colors hover:bg-fill">
      {!last && <span aria-hidden="true" className="absolute left-[31px] top-1/2 h-full w-[2px] bg-line-2" />}
      <span className="relative grid size-[26px] place-items-center justify-self-center rounded-[7px] bg-window">
        {project ? <ProjectIcon slug={project.slug} size={24} /> : <Brand name="GitHub" size={20} />}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium phone:line-clamp-2 phone:whitespace-normal">{push.text}</span>
        <span className="tnum block truncate text-xs text-label-2">
          {project?.title ?? push.repo}
          <span className="hidden phone:inline">, {ago(push.at, now)}</span>
        </span>
      </span>
      <time dateTime={push.at} className="tnum text-right text-xs text-label-2 phone:hidden">{ago(push.at, now)}</time>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Row({ repo, weeks, ...point }: { repo: Repo; weeks: Day[][] } & Point) {
  const project = projectOf(repo.name);
  const about = project?.tagline ?? (repo.name === link?.handle ? "The front page of my GitHub profile" : repo.about);
  const sums = weeks.map((week) => week.reduce((sum, d) => sum + (repo.days[d.date] ?? 0), 0));
  const [total, most] = [sums.reduce((a, b) => a + b, 0), Math.max(1, ...sums)];
  const bars = sums.slice(-26);
  return (
    <a href={repo.url} target="_blank" rel="noreferrer" {...point} className="grid grid-cols-[40px_minmax(0,1fr)_auto_96px] items-center gap-x-3.5 rounded-[12px] px-3 py-2.5 outline-offset-[-2px] transition-colors hover:bg-fill phone:grid-cols-[40px_minmax(0,1fr)_auto]">
      {project ? <ProjectIcon slug={project.slug} size={40} /> : <span className="grid size-[40px] place-items-center rounded-[10px] bg-fill"><Brand name="GitHub" size={22} /></span>}
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="truncate font-semibold">{repo.name}</span>
          <span className="flex flex-none items-center gap-1 text-xs text-label-2">
            {hasBrand(repo.language) && <Brand name={repo.language} size={13} />}
            <span className="phone:sr-only">{repo.language}</span>
          </span>
        </span>
        {about && <span className="block truncate text-sm text-label-2">{about}</span>}
      </span>
      <svg width={bars.length * 6 - 2} height="30" aria-hidden="true" className="phone:hidden">
        {bars.map((n, i) => <rect key={i} x={i * 6} y={n ? 29 - (n / most) * 27 : 28} width="4" height={n ? 1 + (n / most) * 27 : 1} rx={n ? 1 : 0} className={n ? "fill-[#4f8fe6]" : "fill-fill-2"} />)}
      </svg>
      <span className="tnum text-right text-sm">
        <span className="block font-medium">{count(total, "commit")}</span>
        <span className="block text-xs text-label-2">
          <span className="sr-only">Last changed </span>
          {written(repo.pushed.slice(0, 10), { month: "short", day: "numeric" })}
        </span>
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function CityView({ weeks, flat, lit }: { weeks: Day[][]; flat: boolean; lit: Lit }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const city = useRef<City>(null);
  const { w, h } = useSize(box);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [night, calm] = [useDark(), useCalm()];
  const days = weeks.flat();
  const busiest = days.reduce((a, b) => (b.count > a.count ? b : a));

  useEffect(() => {
    if (!canvas.current) return;
    const made = (city.current = new City(canvas.current, setSpot));
    return () => made.stop();
  }, []);
  useEffect(() => city.current?.fill(weeks, (date) => written(date, { month: "short" })), [weeks]);
  useEffect(() => city.current?.dress(night, calm), [night, calm]);
  useEffect(() => city.current?.lay(flat), [flat]);
  useEffect(() => city.current?.light(lit), [lit]);
  useEffect(() => city.current?.size(w, h), [w, h]);

  return (
    <div ref={box} className="absolute inset-0">
      <canvas
        ref={canvas}
        tabIndex={0}
        role="img"
        aria-label={`Contributions per day over ${weeks.length} weeks. The busiest day was ${written(busiest.date, { month: "long", day: "numeric" })}, with ${count(busiest.count)}. Switch to Table to read every week.`}
        onKeyDown={(e) => {
          const way = { ArrowLeft: 0.18, ArrowRight: -0.18 }[e.key];
          if (!way) return;
          e.preventDefault();
          city.current?.spin(way);
        }}
        className={`block size-full touch-pan-y outline-offset-[-4px] ${flat ? "" : "cursor-grab active:cursor-grabbing"}`}
      />
      {spot && (
        <span role="presentation" className="shadow-menu tnum pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[7px] bg-[#1d2733] px-2.5 py-1.5 text-xs text-white" style={{ left: Math.min(Math.max(spot.x, 90), w - 90), top: spot.y - 10 }}>
          <b className="font-semibold">{count(spot.day.count)}</b> on {written(spot.day.date, { weekday: "short", month: "short", day: "numeric" })}
        </span>
      )}
    </div>
  );
}

function Steps({ most }: { most: number }) {
  const [a, b, c] = bounds(most);
  const range = (from: number, to: number) => (from >= to ? `${to}` : `${from}\u2013${to}`);
  return (
    <p className="tnum flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-label-2">
      <span>In one day:</span>
      {["0", range(1, a), range(a + 1, b), range(b + 1, c), range(c + 1, most)].map((label, i) =>
        i < 4 || most > c ? (
          <span key={i} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-[11px] rounded-[2.5px] ${STEPS[i]}`} />
            {label}
          </span>
        ) : null,
      )}
    </p>
  );
}

function Table({ weeks }: { weeks: Day[][] }) {
  const rows = weeks.map((week) => ({ from: week[0].date, total: week.reduce((sum, d) => sum + d.count, 0), active: week.filter((d) => d.count).length })).reverse();
  return (
    <div className="scroll h-full rounded-[10px] border border-line bg-window" tabIndex={0} role="region" aria-label="Contributions per week">
      <table className="tnum w-full text-left">
        <thead className="sticky top-0 bg-window-2 text-xs text-label-2">
          <tr>
            <th scope="col" className="px-3 py-1.5 font-medium">Week of</th>
            <th scope="col" className="px-3 text-right font-medium">Active days</th>
            <th scope="col" className="px-3 text-right font-medium">Contributions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.from} className="border-t border-line">
              <th scope="row" className="px-3 py-1.5 font-normal">{written(r.from, { month: "short", day: "numeric", year: "numeric" })}</th>
              <td className="px-3 text-right">{r.active}</td>
              <td className="px-3 text-right">{r.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
