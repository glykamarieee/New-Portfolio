"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { bounds, calendar, dayIn, stepOf, WEEKS, type Activity } from "@/lib/github";
import { useJson } from "@/lib/use-json";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, LinkButton } from "../ui/bits";
import { Segments } from "../ui/panes";

/** One hue, five steps. Checked for contrast against both window colors. */
const STEPS = [
  "fill-[var(--fill)]",
  "fill-[#84b4f2] dark:fill-[#2a5490]",
  "fill-[#4f8fe6] dark:fill-[#3a74c4]",
  "fill-[#2366cb] dark:fill-[#5f9bec]",
  "fill-[#0b4197] dark:fill-[#a5ccff]",
];
const LABELS = 32;
const GAP = 3;

const { profile } = site;
const written = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`));
const count = (n: number) => `${n || "No"} ${n === 1 ? "commit" : "commits"}`;

export default function GitHub() {
  const { setTitle } = useWindow();
  const { data, failed, retry } = useJson<Activity>("/api/github");
  const [view, setView] = useState<"chart" | "table">("chart");
  const link = profile.socials.find((s) => s.label === "GitHub");

  useEffect(() => setTitle("GitHub"), [setTitle]);

  if (!data)
    return (
      <div className="grid h-full place-content-center justify-items-center gap-3 bg-window px-6 text-center" aria-busy={!failed}>
        {failed ? (
          <>
            <p>GitHub activity did not load.</p>
            <span className="flex gap-2">
              <Button onClick={retry}>Try again</Button>
              {link && <LinkButton href={link.url}>Open GitHub</LinkButton>}
            </span>
          </>
        ) : (
          <p role="status" className="text-label-2">Reading public activity</p>
        )}
      </div>
    );

  const weeks = calendar(data.days, dayIn(profile.timeZone, data.asOf));
  const total = weeks.flat().reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="scroll h-full bg-window px-6 pb-6 pt-5 phone:px-4" tabIndex={0} role="region" aria-label="GitHub activity">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="tnum text-xl font-semibold">{total} commits</h2>
          <p className="text-label-2">to public repositories in the last {WEEKS} weeks</p>
        </div>
        {link && (
          <LinkButton href={link.url} glyph="external">
            {link.handle}
          </LinkButton>
        )}
      </div>

      <div className="mt-5">{view === "chart" ? <Heatmap weeks={weeks} /> : <Table weeks={weeks} />}</div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-label-2">
          Read from GitHub on {new Intl.DateTimeFormat("en-US", { timeZone: profile.timeZone, month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(data.asOf))}, {profile.city} time
        </p>
        <Segments
          label="Show commits as"
          value={view}
          onChange={setView}
          options={[
            { value: "chart", label: "Chart" },
            { value: "table", label: "Table" },
          ]}
        />
      </div>

      <h3 className="mt-6 text-base font-semibold">Repositories</h3>
      <ul className="mt-1 divide-y divide-line border-b border-line">
        {data.repos.map((repo) => (
          <li key={repo.name}>
            <a href={repo.url} target="_blank" rel="noreferrer" className="flex min-h-[38px] items-center gap-3 py-1.5 outline-offset-[-2px] hover:bg-fill touch:min-h-[48px]">
              <Glyph name="branch" size={15} className="text-label-2" />
              <span className="min-w-0 flex-1">
                <span className="font-medium">{repo.name}</span>
                {repo.about && <span className="block truncate text-xs text-label-2">{repo.about}</span>}
              </span>
              <span className="text-label-2 phone:hidden">{repo.language}</span>
              <span className="tnum w-[92px] text-right text-label-2">{written(repo.pushed.slice(0, 10), { month: "short", day: "numeric", year: "numeric" })}</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Names each month over its first week. A month too short for its name goes without. */
function monthNames(weeks: ReturnType<typeof calendar>): string[] {
  const months = weeks.map((week) => written(week[0].date, { month: "short" }));
  return months.map((month, i) => (month !== months[i - 1] && month === months[Math.min(i + 2, months.length - 1)] ? month : ""));
}

function Heatmap({ weeks }: { weeks: ReturnType<typeof calendar> }) {
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);
  const days = weeks.flat();
  const most = Math.max(...days.map((d) => d.count));
  const busiest = days.find((d) => d.count === most);
  const cell = Math.min(20, Math.max(8, Math.floor((w - LABELS) / weeks.length) - GAP));
  const pitch = cell + GAP;
  const [a, b, c] = bounds(most);
  const range = (from: number, to: number) => (from >= to ? `${to}` : `${from}\u2013${to}`);

  const months = monthNames(weeks);

  return (
    <figure>
      <div ref={box} className="relative min-h-[120px]">
        {w > 0 && (
          <svg
            width={LABELS + weeks.length * pitch}
            height={20 + 7 * pitch}
            role="img"
            aria-label={`Commits per day over ${weeks.length} weeks.${busiest ? ` The busiest day was ${written(busiest.date, { month: "long", day: "numeric" })}, with ${count(most)}.` : ""} Switch to Table to read every week.`}
            onPointerLeave={() => setTip(null)}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const [i, d] = [Math.floor((e.clientX - r.left - LABELS + GAP / 2) / pitch), Math.floor((e.clientY - r.top - 20 + GAP / 2) / pitch)];
              const day = weeks[i]?.[d];
              setTip(day && d >= 0 ? { x: LABELS + i * pitch + cell / 2, y: 20 + d * pitch, text: `${count(day.count)} on ${written(day.date, { weekday: "short", month: "short", day: "numeric" })}` } : null);
            }}
            className="block"
          >
            {months.map((name, i) => name && <text key={i} x={LABELS + i * pitch} y={11} className="fill-label-2 text-[11px]">{name}</text>)}
            {["Mon", "Wed", "Fri"].map((name, i) => <text key={name} x={0} y={20 + (i * 2 + 1) * pitch + cell - 1.5} className="fill-label-2 text-[11px]">{name}</text>)}
            {weeks.map((week, i) =>
              week.map((day, d) => <rect key={day.date} x={LABELS + i * pitch} y={20 + d * pitch} width={cell} height={cell} rx={2.5} className={STEPS[stepOf(day.count, most)]} />),
            )}
          </svg>
        )}
        {tip && (
          <span role="presentation" className="shadow-menu pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[6px] bg-[#24262a] px-2 py-1 text-xs text-white" style={{ left: Math.min(Math.max(tip.x, 78), w - 78), top: tip.y - 5 }}>
            {tip.text}
          </span>
        )}
      </div>
      <figcaption className="tnum mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-label-2" style={{ paddingLeft: LABELS }}>
        <span>Commits in a day:</span>
        {["0", range(1, a), range(a + 1, b), range(b + 1, c), range(c + 1, most)].map((label, i) =>
          i < 4 || most > c ? (
            <span key={i} className="flex items-center gap-1.5">
              <svg width="11" height="11" aria-hidden="true"><rect width="11" height="11" rx="2.5" className={STEPS[i]} /></svg>
              {label}
            </span>
          ) : null,
        )}
      </figcaption>
    </figure>
  );
}

function Table({ weeks }: { weeks: ReturnType<typeof calendar> }) {
  const rows = weeks.map((week) => ({ from: week[0].date, total: week.reduce((sum, d) => sum + d.count, 0), active: week.filter((d) => d.count).length })).reverse();
  return (
    <div className="scroll max-h-[260px] rounded-[8px] border border-line" tabIndex={0} role="region" aria-label="Commits per week">
      <table className="tnum w-full text-left">
        <thead className="sticky top-0 bg-window-2 text-xs text-label-2">
          <tr>
            <th scope="col" className="px-3 py-1.5 font-medium">Week of</th>
            <th scope="col" className="px-3 text-right font-medium">Days with commits</th>
            <th scope="col" className="px-3 text-right font-medium">Commits</th>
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
