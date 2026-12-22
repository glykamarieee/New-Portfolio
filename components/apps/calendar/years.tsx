"use client";

import Image from "next/image";
import { memo, useCallback, useMemo, useRef, useState, type PointerEvent } from "react";
import { useCalm } from "@/lib/hooks";
import { Swipe } from "../../ui/swipe";
import { CALENDARS, covers, dayStart, onDay, type CalendarEvent } from "./events";

const CELL = 10;
const MONTH = 7 * CELL;
const GAP = 14;
const WIDE = 12 * MONTH + 11 * GAP;
const HIGH = 6 * CELL;
/** The space between two months, for things laid over them. */
export const MONTH_GAP = `${(GAP / WIDE) * 100}%`;
export const MONTHS = Array.from({ length: 12 }, (_, m) => new Date(2024, m, 1).toLocaleDateString("en-US", { month: "short" }));

interface Dot { t: number; x: number; y: number }

function dotsOf(year: number): Dot[] {
  return MONTHS.flatMap((_, m) => {
    const first = new Date(year, m, 1).getDay();
    return Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, d) => ({
      t: new Date(year, m, d + 1).getTime(),
      x: m * (MONTH + GAP) + ((first + d) % 7) * CELL + CELL / 2,
      y: Math.floor((first + d) / 7) * CELL + CELL / 2,
    }));
  });
}
const draw = (dots: Dot[]) => dots.map((d) => `M${d.x} ${d.y}h0`).join("");

/** The day under a point on the drawing, or null between months. */
function dayAt(year: number, box: DOMRect, clientX: number, clientY: number): number | null {
  const x = ((clientX - box.left) / box.width) * WIDE;
  const y = ((clientY - box.top) / box.height) * HIGH;
  const m = Math.floor(x / (MONTH + GAP));
  const col = Math.floor((x - m * (MONTH + GAP)) / CELL);
  const row = Math.floor(y / CELL);
  if (m < 0 || m > 11 || col < 0 || col > 6 || row < 0 || row > 5) return null;
  const d = row * 7 + col - new Date(year, m, 1).getDay() + 1;
  return d < 1 || d > new Date(year, m + 1, 0).getDate() ? null : new Date(year, m, d).getTime();
}

/** One year, a dot for each day, in twelve small months. */
export const YearDots = memo(function YearDots({ year, events, today, lit }: { year: number; events: CalendarEvent[]; today: number; lit: CalendarEvent | null }) {
  const days = useMemo(() => dotsOf(year), [year]);
  const paths = useMemo(() => {
    const sets: Record<string, Dot[]> = { past: [], ahead: [], education: [], experience: [], availability: [], awards: [] };
    for (const d of days) sets[onDay(events, d.t)[0]?.kind ?? (d.t > today ? "ahead" : "past")].push(d);
    return Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, draw(v)]));
  }, [days, events, today]);
  const bright = useMemo(() => (lit ? days.filter((d) => covers(lit, d.t)) : []), [days, lit]);
  const now = days.find((d) => d.t === today);
  return (
    <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" className="block w-full overflow-visible" fill="none" strokeLinecap="round">
      <g strokeWidth="7.2" className="transition-opacity duration-200" opacity={lit ? 0.2 : 1}>
        <path d={paths.past} stroke="var(--fill-2)" />
        <path d={paths.ahead} stroke="var(--fill-2)" strokeOpacity=".55" />
        <path d={paths.availability} stroke={CALENDARS.availability.color} strokeOpacity=".42" />
        <path d={paths.education} stroke={CALENDARS.education.color} />
        <path d={paths.experience} stroke={CALENDARS.experience.color} />
        <path d={paths.awards} stroke="var(--window)" strokeWidth="18" />
        <path d={paths.awards} stroke={CALENDARS.awards.color} strokeWidth="13" />
      </g>
      {lit && <path d={draw(bright)} stroke="var(--window)" strokeWidth={bright.length < 4 ? 22 : 9.4} />}
      {lit && <path d={draw(bright)} stroke={CALENDARS[lit.kind].color} strokeOpacity={lit.loose ? 0.55 : 1} strokeWidth={bright.length < 4 ? 17 : 8.2} />}
      {now && (
        <>
          <path d={draw([now])} stroke="var(--window)" strokeWidth="17" />
          <path d={draw([now])} stroke="#e5342a" strokeWidth="12" />
        </>
      )}
    </svg>
  );
});

interface Spot { day: number; x: number; y: number; w: number }

/** Every day since the first year, with what happened on it. */
export function Years({ events, now, lit, onPick, small }: { events: CalendarEvent[]; now: Date; lit: CalendarEvent | null; onPick: (id: string) => void; small?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const [spot, setSpot] = useState<Spot | null>(null);
  const today = dayStart(now);
  const first = Math.min(now.getFullYear(), ...events.map((e) => e.from.getFullYear()));
  const years = Array.from({ length: now.getFullYear() - first + 1 }, (_, i) => first + i);

  const point = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const day = dayAt(Number(e.currentTarget.dataset.year), e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
    const frame = box.current?.getBoundingClientRect();
    setSpot(day && frame ? { day, x: e.clientX - frame.left, y: e.clientY - frame.top, w: frame.width } : null);
  }, []);
  const here = spot ? onDay(events, spot.day) : [];

  return (
    <div ref={box} className="relative" onPointerLeave={() => setSpot(null)}>
      <div className={`grid items-center ${small ? "grid-cols-[38px_minmax(0,1fr)] gap-x-2.5 gap-y-3.5" : "grid-cols-[62px_minmax(0,1fr)] gap-x-4 gap-y-[26px]"}`}>
        {!small && <span />}
        {!small && (
          <div aria-hidden="true" className="grid text-xs font-medium text-label-2" style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))", columnGap: MONTH_GAP, marginBottom: -16 }}>
            {MONTHS.map((m) => <span key={m}>{m}</span>)}
          </div>
        )}
        {years.map((year, i) => (
          <div key={year} className="contents">
            <h3 className={`tnum font-semibold tracking-[-0.03em] ${small ? "text-base" : "text-2xl"} ${year === now.getFullYear() ? "text-[#cf2a21] dark:text-[#ff7a70]" : ""}`}>{year}</h3>
            <div
              data-year={year}
              onPointerMove={small ? undefined : point}
              onClick={() => here[0] && onPick(here[0].id)}
              className={here.length ? "cursor-pointer" : ""}
              style={calm ? undefined : { animation: `print-in .75s cubic-bezier(.3,.6,.3,1) ${0.08 + i * 0.17}s both` }}
            >
              <YearDots year={year} events={events} today={today} lit={lit} />
            </div>
          </div>
        ))}
      </div>
      {spot && (
        <div role="presentation" className="shadow-menu pointer-events-none absolute z-20 w-max max-w-[260px] -translate-x-1/2 rounded-[9px] bg-[#1d1d1f] px-3 py-2 text-xs leading-snug text-white dark:bg-[#f2f2f3] dark:text-[#1d1d1f]" style={{ left: Math.min(Math.max(spot.x, 128), spot.w - 128), ...(spot.y > 120 ? { bottom: `calc(100% - ${spot.y - 14}px)` } : { top: spot.y + 20 }) }}>
          <span className="block font-semibold">{spot.day === today ? "Today, " : ""}{new Date(spot.day).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
          {here.filter((e) => e.kind !== "availability" || here.length === 1).map((e) => (
            <span key={e.id} className="mt-0.5 flex items-baseline gap-1.5">
              <i className="size-[7px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
              {e.title}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** What stands for an event: the real certificate, or a few large letters. */
export function EventPicture({ event: e, sizes, className = "" }: { event: CalendarEvent; sizes: string; className?: string }) {
  return (
    <span className={`relative block overflow-hidden ${className}`} style={{ background: e.picture ? "#fff" : CALENDARS[e.kind].color }}>
      {e.picture ? (
        <Image src={e.picture.src} alt="" fill sizes={sizes} className="object-cover object-top" />
      ) : (
        <>
          <span className="absolute inset-0 opacity-35" style={{ backgroundImage: "radial-gradient(circle, #fff 32%, transparent 36%)", backgroundSize: "9px 9px", maskImage: "linear-gradient(115deg, transparent 38%, #000)" }} />
          <span className="absolute bottom-[8%] left-[8%] text-[clamp(13px,24cqw,40px)] font-bold leading-none tracking-[-0.05em] text-white">{e.mark}</span>
        </>
      )}
    </span>
  );
}

/** The same days as things to look at, oldest first. Pointing at one lights its days above. */
export function Strip({ events, onPick, onPoint }: { events: CalendarEvent[]; onPick: (id: string) => void; onPoint: (id: string | null) => void }) {
  const list = [...events].sort((a, b) => a.from.getTime() - b.from.getTime() || a.to.getTime() - b.to.getTime());
  return (
    <Swipe label="Events, oldest first" row="gap-4 px-5 pb-5 pt-4" middle="72px">
      {list.map((e) => (
        <li key={e.id} className="w-[158px] flex-none">
          <button type="button" onClick={() => onPick(e.id)} onPointerEnter={() => onPoint(e.id)} onPointerLeave={() => onPoint(null)} onFocus={() => onPoint(e.id)} onBlur={() => onPoint(null)} className="group block w-full rounded-[12px] text-left outline-offset-4">
            <EventPicture event={e} sizes="160px" className="h-[106px] rounded-[11px] shadow-[0_0_0_.5px_rgb(0_0_0/.16),0_6px_16px_-8px_rgb(0_0_0/.4)] transition-transform duration-300 ease-out-soft [container-type:inline-size] group-hover:-translate-y-1" />
            <span className="mt-2 flex items-start gap-1.5 font-semibold leading-[1.3]">
              <i aria-hidden="true" className="mt-[5px] size-[8px] flex-none rounded-full" style={{ background: CALENDARS[e.kind].color }} />
              <span className="line-clamp-2">{e.title}</span>
            </span>
            <span className="mt-0.5 block pl-[14px] text-xs text-label-2">{e.dates}</span>
          </button>
        </li>
      ))}
    </Swipe>
  );
}
