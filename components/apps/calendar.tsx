"use client";

import { useEffect, useMemo, useState } from "react";
import { openApp } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { weeksOf } from "@/lib/dates";
import { useNow } from "@/lib/hooks";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { Button, Todo, ToolButton } from "../ui/bits";
import { Segments } from "../ui/panes";
import { CALENDARS, covers, dayStart, eventsAt, type CalendarEvent, type Kind } from "./calendar/events";
import { EventPicture, MONTH_GAP, MONTHS, Strip, YearDots, Years } from "./calendar/years";

type View = "years" | "month";

export default function Calendar() {
  const { id, setTitle, compact, shell } = useWindow();
  const stamp = useNow(60_000);
  const day = Math.floor(stamp / 86_400_000);
  // Rebuilt once a day at most.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const now = useMemo(() => new Date(stamp), [day]);
  const events = useMemo(() => eventsAt(now), [now]);
  const [view, setView] = useState<View>("years");
  const [shown, setShown] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [hidden, setHidden] = useState<Kind[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [pointed, setPointed] = useState<string | null>(null);
  const visible = useMemo(() => events.filter((e) => !hidden.includes(e.kind)), [events, hidden]);
  const event = visible.find((e) => e.id === picked);
  const lit = visible.find((e) => e.id === pointed) ?? event ?? null;
  const heading = view === "years" ? "Calendar" : new Date(shown.y, shown.m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const move = (by: number) => {
    const to = new Date(shown.y, shown.m + by, 1);
    setShown({ y: to.getFullYear(), m: to.getMonth() });
  };
  const today = () => setShown({ y: now.getFullYear(), m: now.getMonth() });
  const showMonth = (e: CalendarEvent) => {
    setShown({ y: e.from.getFullYear(), m: e.from.getMonth() });
    setView("month");
  };

  useEffect(() => setTitle(heading), [heading, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "View",
        items: [
          { label: "Years", checked: view === "years", run: () => setView("years") },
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
              <span className="grid size-[15px] place-items-center rounded-full border-[1.5px] text-white" style={{ background: on ? CALENDARS[k].color : "transparent", borderColor: CALENDARS[k].color }}>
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
        <div data-drag className={`flex h-[52px] flex-none items-center gap-2 pr-3 ${view === "month" ? "border-b border-line" : ""} ${compact ? "lights-gap" : "pl-5"}`}>
          <h2 className="min-w-0 flex-1 truncate text-lg font-semibold">{view === "years" && !compact ? "Every dot is a day" : heading}</h2>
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
              { value: "years", label: "Years" },
              { value: "month", label: "Month" },
            ]}
          />
        </div>
        {view === "years" ? (
          <div className="scroll min-h-0 flex-1">
            {compact ? (
              <div className="px-4 pb-4 pt-2"><Years events={visible} now={now} lit={lit} onPick={setPicked} small /></div>
            ) : (
              <div className="grid min-h-full items-center px-5 py-4"><Years events={visible} now={now} lit={lit} onPick={setPicked} /></div>
            )}
            {compact && <Agenda events={visible} now={now} picked={picked} onPick={setPicked} />}
          </div>
        ) : (
          <>
            {!compact && <YearPicker events={visible} now={now} shown={shown} onShow={setShown} />}
            <Month events={visible} now={now} shown={shown} picked={picked} onPick={setPicked} small={shell === "phone"} />
          </>
        )}
        {!compact && !event && view === "years" && <div className="flex-none border-t border-line"><Strip events={visible} onPick={setPicked} onPoint={setPointed} /></div>}
        {event && (view === "month" || !compact) && <Details key={event.id} event={event} list={visible} onPick={setPicked} onMonth={view === "years" && !event.loose ? () => showMonth(event) : undefined} />}
        {compact && <div className="flex flex-none flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-2">{toggles}</div>}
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

/** The year in dots above a month. Each month in it opens. */
function YearPicker({ events, now, shown, onShow }: { events: CalendarEvent[]; now: Date; shown: { y: number; m: number }; onShow: (to: { y: number; m: number }) => void }) {
  return (
    <div className="relative flex-none border-b border-line px-5 pb-3 pt-[26px]">
      <YearDots year={shown.y} events={events} today={dayStart(now)} lit={null} />
      <div className="absolute inset-x-5 inset-y-0 grid" style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))", columnGap: MONTH_GAP }}>
        {MONTHS.map((m, i) => (
          <button key={m} type="button" aria-label={new Date(shown.y, i, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })} aria-pressed={shown.m === i} onClick={() => onShow({ y: shown.y, m: i })} className="-mx-[4px] my-[3px] rounded-[9px] px-[4px] pt-[3px] text-left text-xs font-medium text-label-2 [align-content:start] hover:bg-fill aria-pressed:text-[#cf2a21] aria-pressed:shadow-[inset_0_0_0_1.5px_currentColor] dark:aria-pressed:text-[#ff7a70]">
            <span className="block h-full">{m}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- agenda */

function Agenda({ events, now, picked, onPick }: { events: CalendarEvent[]; now: Date; picked: string | null; onPick: (id: string | null) => void }) {
  const rows = [...events].sort((a, b) => (b.kind === "availability" ? 1 : 0) - (a.kind === "availability" ? 1 : 0) || (b.open ? now.getTime() : b.to.getTime()) - (a.open ? now.getTime() : a.to.getTime()));
  return (
    <ul className="border-t border-line px-4 py-1">
      {rows.map((e) => {
        const on = picked === e.id;
        return (
          <li key={e.id} className="border-b border-line last:border-b-0">
            <button type="button" aria-expanded={on} onClick={() => onPick(on ? null : e.id)} className="flex w-full items-start gap-3 py-3 text-left">
              <span aria-hidden="true" className="mt-[7px] size-[9px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold leading-snug">{e.title}</span>
                {e.where && <span className="block text-label-2">{e.where}</span>}
                <span className="block text-xs text-label-3">{e.dates}</span>
              </span>
              {e.kind !== "availability" && <EventPicture event={e} sizes="84px" className="mt-1 h-[54px] w-[78px] flex-none rounded-[9px] shadow-[0_0_0_.5px_rgb(0_0_0/.16)] [container-type:inline-size]" />}
            </button>
            {on && <More event={e} className="pb-4 pl-[21px]" />}
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ month */

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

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
            const all = dated.filter((e) => dayStart(e.from) <= to && e.to.getTime() >= from);
            const bars = small ? all : all.filter((e) => !e.picture);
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
                {!small &&
                  week.map((d, col) => {
                    const given = all.filter((e) => e.picture && covers(e, d.getTime()));
                    return given.length ? (
                      <div key={d.getTime()} className="absolute bottom-[4px] top-[3px] z-10 flex gap-[3px] pl-[4px] pr-[32px]" style={{ left: `${(col / 7) * 100}%`, width: `${100 / 7}%` }}>
                        {given.map((e) => (
                          <button key={e.id} type="button" aria-label={`${e.title}, ${e.dates}`} aria-pressed={picked === e.id} title={e.title} onClick={() => onPick(e.id)} className="min-w-0 flex-1 rounded-[7px] shadow-[0_0_0_2px_#9a4fd1,0_6px_14px_-6px_rgb(0_0_0/.45)] transition-transform duration-200 ease-out-soft hover:scale-105 aria-pressed:shadow-[0_0_0_3px_var(--accent-text)]">
                            <EventPicture event={e} sizes="110px" className="size-full rounded-[7px]" />
                          </button>
                        ))}
                      </div>
                    ) : null;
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

function Details({ event: e, list, onPick, onMonth }: { event: CalendarEvent; list: CalendarEvent[]; onPick: (id: string | null) => void; onMonth?: () => void }) {
  const order = [...list].sort((a, b) => a.from.getTime() - b.from.getTime() || a.to.getTime() - b.to.getTime());
  const at = order.findIndex((x) => x.id === e.id);
  return (
    <section aria-label="Event details" className="selectable relative flex flex-none items-start gap-5 border-t border-line px-5 py-4 pr-[108px] phone:pr-[60px]">
      {e.kind !== "availability" && <EventPicture event={e} sizes="230px" className="hidden h-[150px] w-[214px] flex-none rounded-[13px] shadow-[0_0_0_.5px_rgb(0_0_0/.16),0_10px_24px_-12px_rgb(0_0_0/.5)] [container-type:inline-size] md:block" />}
      <div className="min-w-0 flex-1">
        <h3 className="flex items-baseline gap-2 text-xl font-semibold leading-snug tracking-[-0.018em]">
          <span aria-hidden="true" className="size-[11px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
          {e.title}
        </h3>
        <p className="mt-0.5 text-label-2">{[e.where, e.dates].filter(Boolean).join(", ")}</p>
        <More event={e} className="mt-2.5" onMonth={onMonth} />
      </div>
      <div className="absolute right-3 top-3 flex">
        <ToolButton glyph="left" label="Earlier" disabled={at < 1} onClick={() => onPick(order[at - 1].id)} className="phone:hidden" />
        <ToolButton glyph="right" label="Later" disabled={at >= order.length - 1} onClick={() => onPick(order[at + 1].id)} className="phone:hidden" />
        <ToolButton glyph="close" label="Close details" size={14} onClick={() => onPick(null)} />
      </div>
    </section>
  );
}

function More({ event: e, className = "", onMonth }: { event: CalendarEvent; className?: string; onMonth?: () => void }) {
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
      {(e.certificate || e.kind === "availability" || onMonth) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {(e.certificate || e.kind === "availability") && (
            <Button onClick={(ev) => (e.certificate ? openApp("wallet", { item: e.certificate }, ev.currentTarget) : openApp("mail", undefined, ev.currentTarget))}>
              {e.certificate ? "Show in Wallet" : `Write to ${site.profile.firstName}`}
            </Button>
          )}
          {onMonth && <Button look="quiet" onClick={onMonth}>Show the month</Button>}
        </div>
      )}
    </div>
  );
}
