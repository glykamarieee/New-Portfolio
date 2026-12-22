"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { month, parseDay, span, weeksOf } from "@/lib/dates";
import { useNow } from "@/lib/hooks";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, Todo, ToolButton } from "../ui/bits";
import { Segments } from "../ui/panes";

type Kind = "education" | "experience" | "awards" | "availability";
type View = "timeline" | "month";

/** Each calendar keeps its color everywhere. Text stays in the text colors. */
const CALENDARS: Record<Kind, { name: string; color: string }> = {
  education: { name: "Education", color: "#2b70d9" },
  experience: { name: "Experience", color: "#c2570c" },
  awards: { name: "Awards", color: "#8a49bd" },
  availability: { name: "Availability", color: "#1f8a43" },
};

interface CalendarEvent {
  id: string;
  kind: Kind;
  title: string;
  where: string;
  dates: string;
  from: Date;
  to: Date;
  open: boolean;
  /** Only the year is known, so it is drawn as an outline over that year. */
  loose: boolean;
  points: string[];
  certificate?: string;
}

function build(now: Date): CalendarEvent[] {
  const long = (kind: Kind, list: typeof site.education | typeof site.experience) =>
    list.flatMap<CalendarEvent>((e, i) => {
      const s = span(e.start, e.end, now);
      if (!s) return [];
      return [{ id: `${kind}-${i}`, kind, title: e.role, where: e.organization, dates: e.dates, ...s, loose: false, points: [...e.points, ...("honors" in e ? e.honors : [])] }];
    });
  return [
    ...long("education", site.education),
    ...long("experience", site.experience),
    ...site.certificates.flatMap<CalendarEvent>((c) => {
      const s = span(c.date, c.date, now);
      if (!s) return [];
      return [{ id: c.id, kind: "awards", title: c.title, where: c.issuer, dates: month(c.date), ...s, loose: !parseDay(c.date)?.m, points: [c.detail], certificate: c.id }];
    }),
    ...(site.profile.availability
      ? [{ id: "available", kind: "availability" as const, title: site.profile.availability, where: "", dates: "From today", from: now, to: new Date(now.getFullYear() + 5, 0, 1), open: true, loose: false, points: [] }]
      : []),
  ];
}

export default function Calendar() {
  const { id, setTitle, compact, shell } = useWindow();
  const stamp = useNow(60_000);
  const day = Math.floor(stamp / 86_400_000);
  // Rebuilt once a day at most.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const now = useMemo(() => new Date(stamp), [day]);
  const events = useMemo(() => build(now), [now]);
  const [view, setView] = useState<View>("timeline");
  const [shown, setShown] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [hidden, setHidden] = useState<Kind[]>([]);
  const [choice, setPicked] = useState<string | null | undefined>();
  const visible = events.filter((e) => !hidden.includes(e.kind));
  // The timeline opens with the latest role already explained.
  const picked = choice === undefined ? (compact || view === "month" ? null : (events.find((e) => e.kind === "experience") ?? events[0])?.id ?? null) : choice;
  const event = visible.find((e) => e.id === picked);
  const heading = view === "timeline" ? (compact ? "Calendar" : "Timeline") : new Date(shown.y, shown.m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const move = (by: number) => {
    const to = new Date(shown.y, shown.m + by, 1);
    setShown({ y: to.getFullYear(), m: to.getMonth() });
  };
  const today = () => setShown({ y: now.getFullYear(), m: now.getMonth() });

  useEffect(() => setTitle(heading), [heading, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "View",
        items: [
          { label: "Timeline", checked: view === "timeline", run: () => setView("timeline") },
          { label: "Month", checked: view === "month", run: () => setView("month") },
          "divider",
          { label: "Go to Today", disabled: view !== "month", run: today },
        ],
      },
    ],
    [view, shown],
  );

  // Availability is always the first line on a phone, so it needs no switch there.
  const kinds = (Object.keys(CALENDARS) as Kind[]).filter((k) => events.some((e) => e.kind === k) && !(compact && k === "availability"));
  const toggles = (
    <ul className={compact ? "flex flex-wrap gap-x-3" : "space-y-0.5"}>
      {kinds.map((k) => {
        const on = !hidden.includes(k);
        return (
          <li key={k}>
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => setHidden((list) => (on ? [...list, k] : list.filter((x) => x !== k)))}
              className="flex min-h-[28px] items-center gap-2 rounded-[6px] px-1.5 touch:min-h-[44px]"
            >
              <span className="grid size-[15px] place-items-center rounded-[4px] border-[1.5px] text-white" style={{ background: on ? CALENDARS[k].color : "transparent", borderColor: CALENDARS[k].color }}>
                {on && <Glyph name="check" size={11} />}
              </span>
              {CALENDARS[k].name}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex h-full">
      {!compact && (
        <div className="vibrant flex w-[178px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
          <div data-drag className="h-[52px] flex-none" />
          <div className="px-3">{toggles}</div>
          <div className="mt-auto p-4">
            <Available />
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <div data-drag className={`flex h-[52px] flex-none items-center gap-2 border-b border-line pr-3 ${compact ? "lights-gap" : "pl-4"}`}>
          <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{heading}</h2>
          {view === "month" && (
            <div className="flex items-center">
              <ToolButton glyph="left" label="Previous month" onClick={() => move(-1)} />
              {shell !== "phone" && <Button onClick={today}>Today</Button>}
              <ToolButton glyph="right" label="Next month" onClick={() => move(1)} />
            </div>
          )}
          <Segments
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: "timeline", label: "Timeline" },
              { value: "month", label: "Month" },
            ]}
          />
        </div>
        {view === "timeline" ? (
          compact ? (
            <Agenda events={visible} now={now} picked={picked} onPick={setPicked} />
          ) : (
            <Timeline events={visible.filter((e) => e.kind !== "availability")} now={now} picked={picked} onPick={setPicked} />
          )
        ) : (
          <Month events={visible} now={now} shown={shown} picked={picked} onPick={setPicked} small={shell === "phone"} />
        )}
        {event && (view === "month" || !compact) && <Details event={event} onClose={() => setPicked(null)} />}
        {compact && (
          <div className="flex flex-none flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-2">
            {toggles}
          </div>
        )}
      </div>
    </div>
  );
}

function Available() {
  const { availability } = site.profile;
  if (!availability && !SHOW_TODO) return null;
  return (
    <div>
      <p className="font-semibold">{availability || <Todo file="content/profile.ts">Your availability</Todo>}</p>
      <Button className="mt-2" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>
        Ask for dates
      </Button>
    </div>
  );
}

/* --------------------------------------------------------------- timeline */

const LANE = 30;

function Timeline({ events, now, picked, onPick }: { events: CalendarEvent[]; now: Date; picked: string | null; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const first = Math.min(now.getFullYear(), ...events.map((e) => e.from.getFullYear()));
  const years = Array.from({ length: now.getFullYear() - first + 1 }, (_, i) => first + i);
  const start = new Date(first, 0, 1).getTime();
  const total = new Date(now.getFullYear() + 1, 0, 1).getTime() - start;
  const at = (d: Date) => (d.getTime() - start) / total;
  const groups = (["education", "experience", "awards"] as Kind[]).map((kind) => ({ kind, lanes: pack(events.filter((e) => e.kind === kind), at, w) })).filter((g) => g.lanes.length);

  return (
    <div ref={box} className="scroll relative min-h-0 flex-1">
      <div className="relative min-h-full pb-4">
        {years.map((y, i) => (
          <div key={y} className={`absolute inset-y-0 ${i ? "border-l border-line" : ""}`} style={{ left: `${(i / years.length) * 100}%`, width: `${100 / years.length}%` }}>
            <span className="tnum block px-3 pt-3 text-lg font-semibold">{y}</span>
            {[1, 2, 3].map((q) => (
              <span key={q} aria-hidden="true" className="absolute bottom-0 top-[46px] w-px bg-line opacity-60" style={{ left: `${q * 25}%` }} />
            ))}
          </div>
        ))}
        <div aria-hidden="true" className="absolute bottom-0 top-[40px] z-10 w-[1.5px] bg-[#e0352b]" style={{ left: `${at(now) * 100}%` }}>
          <span className="absolute -left-[3.5px] -top-[4px] size-[8px] rounded-full bg-[#e0352b]" />
        </div>
        <div className="relative space-y-6 pt-[58px]">
          {groups.map(({ kind, lanes }) => (
            <section key={kind} aria-label={CALENDARS[kind].name}>
              <h3 className="mb-1.5 px-3 text-xs font-semibold text-label-2">
                <span className="bg-window pr-1.5">{CALENDARS[kind].name}</span>
              </h3>
              <ul className="relative" style={{ height: lanes.length * LANE }}>
                {lanes.flatMap((lane, row) =>
                  lane.map(({ event: e, left, width, mark, inside, flip }) => {
                    const on = picked === e.id;
                    const { color } = CALENDARS[kind];
                    return (
                      <li key={e.id} className="absolute h-[26px]" style={{ top: row * LANE, left, width }}>
                        <button
                          type="button"
                          aria-pressed={on}
                          title={`${e.title}, ${e.dates}`}
                          onClick={() => onPick(e.id)}
                          className={`flex h-full w-full items-center gap-1.5 rounded-[6px] text-left text-xs font-medium ${flip ? "flex-row-reverse" : ""} ${on ? "ring-2 ring-accent-text" : ""}`}
                        >
                          {mark === DOT ? (
                            <span aria-hidden="true" className="size-[10px] flex-none rounded-full" style={{ background: color }} />
                          ) : (
                            <span
                              className="flex h-full flex-none items-center overflow-hidden whitespace-nowrap rounded-[6px] px-2"
                              style={{ width: mark, background: `color-mix(in srgb, ${color} ${e.loose ? 7 : 20}%, var(--window))`, boxShadow: e.loose ? `inset 0 0 0 1px color-mix(in srgb, ${color} 45%, transparent)` : `inset 3px 0 0 ${color}` }}
                            >
                              {inside ? e.title : textWidth(e.dates) <= mark && <span className="font-normal text-label-2">{e.dates}</span>}
                            </span>
                          )}
                          {!inside && <span className={`truncate bg-window ${flip ? "pl-1.5" : "pr-1.5"}`}>{e.title}</span>}
                        </button>
                      </li>
                    );
                  }),
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

const DOT = 10;
/** Close enough to lay labels out before they are drawn. */
const textWidth = (text: string) => text.length * 7 + 14;
/** Spare room for a title beside its bar, where it would otherwise be cut short. */
const BESIDE = 20;

interface Placed {
  event: CalendarEvent;
  left: number;
  width: number;
  /** Width of the bar itself, or DOT for a single day. */
  mark: number;
  /** The title fits in the bar. Otherwise it sits beside it. */
  inside: boolean;
  /** The title goes before the bar when there is no room after it. */
  flip: boolean;
}

/** Puts events on as few rows as possible without covering a label. */
function pack(events: CalendarEvent[], at: (d: Date) => number, w: number): Placed[][] {
  const lanes: { placed: Placed[]; taken: [number, number][] }[] = [];
  for (const event of [...events].sort((a, b) => a.from.getTime() - b.from.getTime())) {
    const start = at(event.from) * w;
    const day = !event.loose && event.to.getTime() - event.from.getTime() < 40 * 86_400_000;
    const mark = day ? DOT : Math.max(18, (at(event.to) - at(event.from)) * w - 2);
    const x = day ? start - DOT / 2 : start;
    const inside = !day && textWidth(event.title) <= mark;
    const width = inside ? mark : mark + textWidth(event.title) + BESIDE;
    const flip = !inside && x + width > w - 4;
    const left = Math.max(8, flip ? x + mark - width : x);
    const range: [number, number] = [left, left + width];
    let lane = lanes.find((l) => l.taken.every(([a, b]) => range[1] < a || range[0] > b));
    if (!lane) lanes.push((lane = { placed: [], taken: [] }));
    lane.placed.push({ event, left, width: flip ? x + mark - left : width, mark, inside, flip });
    lane.taken.push(range);
  }
  return lanes.map((l) => l.placed);
}

/* ----------------------------------------------------------------- agenda */

function Agenda({ events, now, picked, onPick }: { events: CalendarEvent[]; now: Date; picked: string | null; onPick: (id: string | null) => void }) {
  const rows = [...events].sort((a, b) => (b.kind === "availability" ? 1 : 0) - (a.kind === "availability" ? 1 : 0) || (b.open ? now.getTime() : b.to.getTime()) - (a.open ? now.getTime() : a.to.getTime()));
  return (
    <ul className="scroll min-h-0 flex-1 px-4 py-2">
      {rows.map((e) => {
        const on = picked === e.id;
        return (
          <li key={e.id} className="border-b border-line last:border-b-0">
            <button type="button" aria-expanded={on} onClick={() => onPick(on ? null : e.id)} className="flex w-full gap-3 py-3 text-left">
              <span aria-hidden="true" className="w-[4px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold leading-snug">{e.title}</span>
                {e.where && <span className="block text-label-2">{e.where}</span>}
                <span className="block text-xs text-label-3">{e.dates}</span>
              </span>
            </button>
            {on && <More event={e} className="pb-4 pl-4" />}
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ month */

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function Month({
  events, now, shown, picked, onPick, small,
}: {
  events: CalendarEvent[];
  now: Date;
  shown: { y: number; m: number };
  picked: string | null;
  onPick: (id: string) => void;
  small: boolean;
}) {
  const weeks = weeksOf(shown.y, shown.m);
  // An event with only a year has no day to sit on.
  const dated = events.filter((e) => !e.loose);
  const during = dated.filter((e) => dayStart(e.from) <= new Date(shown.y, shown.m + 1, 0).getTime() && e.to.getTime() >= new Date(shown.y, shown.m, 1).getTime());

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={`flex flex-col ${small ? "flex-none px-2" : "min-h-0 flex-1"}`}>
        <div className="grid flex-none grid-cols-7 text-right text-xs text-label-2">
          {WEEKDAYS.map((d) => (
            <span key={d} className={`py-1 ${small ? "text-center" : "px-2"}`}>
              <abbr title={d} className="no-underline">
                {small ? d[0] : d.slice(0, 3)}
              </abbr>
            </span>
          ))}
        </div>
        <div className={`grid min-h-0 border-t border-line ${small ? "" : "flex-1"}`} style={{ gridTemplateRows: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
          {weeks.map((week) => {
            const from = dayStart(week[0]);
            const to = dayStart(week[6]) + 86_399_000;
            const bars = dated.filter((e) => dayStart(e.from) <= to && e.to.getTime() >= from);
            return (
              <div key={from} className={`relative grid grid-cols-7 border-b border-line last:border-b-0 ${small ? "h-[52px]" : "min-h-[64px]"}`}>
                {week.map((d) => {
                  const isToday = sameDay(d, now);
                  return (
                    <div key={d.getTime()} className={`px-1 pt-1 text-right ${small ? "text-center" : "border-l border-line first:border-l-0"} ${d.getMonth() === shown.m ? "" : "text-label-3"}`}>
                      <time dateTime={`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`} className={`tnum inline-grid size-[24px] place-items-center rounded-full ${isToday ? "bg-[#d3281e] font-semibold text-white" : ""}`}>
                        {d.getDate()}
                      </time>
                      {small && (
                        <span aria-hidden="true" className="mt-0.5 flex justify-center gap-[3px]">
                          {bars
                            .filter((e) => dayStart(e.from) <= d.getTime() && e.to.getTime() >= d.getTime())
                            .slice(0, 3)
                            .map((e) => (
                              <span key={e.id} className="size-[5px] rounded-full" style={{ background: CALENDARS[e.kind].color }} />
                            ))}
                        </span>
                      )}
                    </div>
                  );
                })}
                {!small && (
                  <ul className="absolute inset-x-0 top-[29px] space-y-[2px]">
                    {bars.slice(0, 3).map((e) => {
                      const a = Math.max(0, Math.round((dayStart(e.from) - from) / 86_400_000));
                      const b = Math.min(6, Math.floor((e.to.getTime() - from) / 86_400_000));
                      return (
                        <li key={e.id} className="h-[19px] px-[3px]" style={{ marginLeft: `${(a / 7) * 100}%`, width: `${((b - a + 1) / 7) * 100}%` }}>
                          <button
                            type="button"
                            aria-pressed={picked === e.id}
                            title={`${e.title}, ${e.dates}`}
                            onClick={() => onPick(e.id)}
                            className={`block size-full truncate rounded-[4px] px-1.5 text-left text-2xs font-medium leading-[19px] ${picked === e.id ? "ring-2 ring-accent-text" : ""}`}
                            style={{ background: `color-mix(in srgb, ${CALENDARS[e.kind].color} 20%, var(--window))`, boxShadow: `inset 3px 0 0 ${CALENDARS[e.kind].color}` }}
                          >
                            {e.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {small && (
        <ul className="scroll min-h-0 flex-1 border-t border-line px-4">
          {during.map((e) => (
            <li key={e.id} className="flex gap-3 border-b border-line py-3">
              <span aria-hidden="true" className="w-[4px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
              <span>
                <span className="block font-semibold">{e.title}</span>
                <span className="block text-xs text-label-2">{e.dates}</span>
              </span>
            </li>
          ))}
          {!during.length && <li className="py-6 text-center text-label-2">Nothing this month.</li>}
        </ul>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- details */

function Details({ event: e, onClose }: { event: CalendarEvent; onClose: () => void }) {
  return (
    <section aria-label="Event details" className="selectable relative flex-none border-t border-line bg-window-2 px-5 py-4 pr-14">
      <h3 className="flex items-baseline gap-2 text-lg font-semibold leading-snug">
        <span aria-hidden="true" className="size-[10px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
        {e.title}
      </h3>
      <p className="text-label-2">{[e.where, e.dates].filter(Boolean).join(", ")}</p>
      <More event={e} className="mt-2" />
      <ToolButton glyph="close" label="Close details" size={14} onClick={onClose} className="absolute right-3 top-3" />
    </section>
  );
}

function More({ event: e, className = "" }: { event: CalendarEvent; className?: string }) {
  return (
    <div className={className}>
      {e.points.length > 0 && (
        <ul className="max-w-[76ch] space-y-1">
          {e.points.map((p) => (
            <li key={p} className="relative pl-3.5 before:absolute before:left-0 before:top-[0.62em] before:h-px before:w-[7px] before:bg-label-2">
              {p}
            </li>
          ))}
        </ul>
      )}
      {(e.certificate || e.kind === "availability") && (
        <Button className="mt-2.5" onClick={(ev) => (e.certificate ? openApp("wallet", { item: e.certificate }, ev.currentTarget) : openApp("mail", undefined, ev.currentTarget))}>
          {e.certificate ? "Show in Wallet" : `Write to ${site.profile.firstName}`}
        </Button>
      )}
    </div>
  );
}
