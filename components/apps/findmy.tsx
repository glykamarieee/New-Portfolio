"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { readCalm, useMounted, useNow } from "@/lib/hooks";
import map from "@/lib/map.json";
import { useMenus } from "@/lib/store/ui";
import { differenceText, hourText, localZone, offsetOf, sharedHours, within, type Hours } from "@/lib/time";
import { useSize, useWindow } from "../system/window-context";
import { Button, Field, LinkButton, ToolButton } from "../ui/bits";

const { profile } = site;
/** A usual working day, for the visitor. */
const DAY: Hours = { start: 9, end: 18 };
const MIN = 0.55;
const MAX = 16;

interface View {
  /** Map unit at the center of the window. */
  x: number;
  y: number;
  /** Screen pixels per map unit. */
  k: number;
}

const HOME = map.size / 2;
const COUNTRY: View = { x: HOME - 60, y: HOME - 30, k: 0.72 };
const REGION: View = { x: HOME, y: HOME, k: 3.1 };

/** A map that fills the window. On a phone it sits above the details. */
export default function FindMy() {
  const { id, setTitle, compact } = useWindow();
  const [view, setView] = useState<View>(REGION);
  const flight = useRef(0);

  const zoom = (by: number) => setView((v) => ({ ...v, k: Math.min(MAX, Math.max(MIN, v.k * by)) }));

  const fly = useCallback((to: View, from?: View) => {
    cancelAnimationFrame(flight.current);
    if (readCalm()) return setView(to);
    let start: number | null = null;
    let a = from ?? null;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / (from ? 1100 : 420));
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      setView((v) => {
        a ??= v;
        const k = a.k * (to.k / a.k) ** e;
        // Keeps the target steady on screen while the scale changes.
        const slide = to.k === a.k ? e : (1 / a.k - 1 / k) / (1 / a.k - 1 / to.k);
        return { k, x: a.x + (to.x - a.x) * slide, y: a.y + (to.y - a.y) * slide };
      });
      if (t < 1) flight.current = requestAnimationFrame(step);
    };
    flight.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => setTitle("Find My"), [setTitle]);
  // Starts wide, then closes in, so it is clear where in the world this is.
  useEffect(() => {
    if (readCalm()) return;
    const wait = window.setTimeout(() => fly(REGION, COUNTRY), 350);
    return () => {
      window.clearTimeout(wait);
      cancelAnimationFrame(flight.current);
    };
  }, [fly]);
  useMenus(
    id,
    () => [
      {
        title: "Map",
        items: [
          { label: "Zoom In", run: () => zoom(1.8) },
          { label: "Zoom Out", run: () => zoom(1 / 1.8) },
          "divider",
          { label: `Show ${profile.city}`, run: () => fly({ ...REGION, k: 7 }) },
          { label: `Show ${profile.country}`, run: () => fly(COUNTRY) },
        ],
      },
    ],
    [],
  );

  return (
    <div className={`flex h-full ${compact ? "flex-col" : ""}`}>
      <section aria-label="Details" className={compact ? "scroll order-2 min-h-0 flex-1 bg-window px-4 py-4 phone:pb-8" : "vibrant scroll flex w-[290px] flex-none flex-col bg-sidebar px-4 pb-4 shadow-[inset_-0.5px_0_0_var(--hairline)]"}>
        {!compact && <div data-drag className="-mx-4 h-[52px] flex-none" />}
        <Details />
      </section>
      <div className={compact ? "relative h-[44%] flex-none" : "relative min-w-0 flex-1"}>
        <Chart view={view} onView={setView} onGrab={() => cancelAnimationFrame(flight.current)} />
        {!compact && <div data-drag className="absolute inset-x-0 top-0 h-[28px]" />}
        <div className="absolute bottom-3 right-3 flex flex-col divide-y divide-line overflow-hidden rounded-[8px] bg-window shadow-menu">
          <ToolButton glyph="plus" label="Zoom in" onClick={() => fly({ ...view, k: Math.min(MAX, view.k * 1.8) })} className="rounded-none" />
          <ToolButton glyph="minus" label="Zoom out" onClick={() => fly({ ...view, k: Math.max(MIN, view.k / 1.8) })} className="rounded-none" />
          <ToolButton glyph="pin" label={`Center on ${profile.city}`} onClick={() => fly(REGION)} className="rounded-none" />
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- map */

function Chart({ view, onView, onGrab }: { view: View; onView: (to: View | ((v: View) => View)) => void; onGrab: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const fingers = useRef(new Map<number, { x: number; y: number }>());

  // Scrolling zooms towards the pointer. React's own handler cannot stop the page.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      onGrab();
      const r = el.getBoundingClientRect();
      const [px, py] = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
      const by = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      onView((v) => {
        const k = Math.min(MAX, Math.max(MIN, v.k * by));
        return { k, x: v.x + px / v.k - px / k, y: v.y + py / v.k - py / k };
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [onView, onGrab]);

  const move = (e: React.PointerEvent) => {
    const held = fingers.current;
    const last = held.get(e.pointerId);
    if (!last) return;
    const next = { x: e.clientX, y: e.clientY };
    const other = [...held].find(([key]) => key !== e.pointerId)?.[1];
    held.set(e.pointerId, next);
    const spread = other ? Math.hypot(next.x - other.x, next.y - other.y) / Math.max(1, Math.hypot(last.x - other.x, last.y - other.y)) : 1;
    onView((v) => {
      const k = Math.min(MAX, Math.max(MIN, v.k * spread));
      const limit = (n: number) => Math.min(map.size * 1.3, Math.max(map.size * -0.3, n));
      const share = other ? 0.5 : 1;
      return { k, x: limit(v.x - ((next.x - last.x) * share) / k), y: limit(v.y - ((next.y - last.y) * share) / k) };
    });
  };
  const release = (e: React.PointerEvent) => fingers.current.delete(e.pointerId);
  const place = (x: number, y: number) => ({ x: w / 2 + (x - view.x) * view.k, y: h / 2 + (y - view.y) * view.k });
  const pin = place(HOME, HOME);
  const reach = 13 * map.km * view.k;

  return (
    <div
      ref={box}
      data-still
      role="application"
      aria-roledescription="map"
      aria-label={`Map of ${profile.country} with a pin on ${profile.city}. Arrow keys move it, plus and minus zoom.`}
      tabIndex={0}
      className="absolute inset-0 cursor-grab touch-none overflow-hidden bg-[#b3d6e4] outline-offset-[-4px] active:cursor-grabbing dark:bg-[#15242d]"
      onPointerDown={(e) => {
        onGrab();
        e.currentTarget.setPointerCapture(e.pointerId);
        fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onDoubleClick={() => onView((v) => ({ ...v, k: Math.min(MAX, v.k * 1.8) }))}
      onKeyDown={(e) => {
        const by = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key];
        if (by) onView((v) => ({ ...v, x: v.x + by[0] / v.k, y: v.y + by[1] / v.k }));
        else if (e.key === "+" || e.key === "=") onView((v) => ({ ...v, k: Math.min(MAX, v.k * 1.3) }));
        else if (e.key === "-") onView((v) => ({ ...v, k: Math.max(MIN, v.k / 1.3) }));
        else return;
        onGrab();
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {w > 0 && (
        <>
          <svg width={w} height={h} aria-hidden="true" className="absolute inset-0 text-[11.5px]">
            <g transform={`translate(${w / 2 - view.x * view.k} ${h / 2 - view.y * view.k}) scale(${view.k})`} strokeWidth={1 / view.k} strokeLinejoin="round">
              <path d={map.others} className="fill-[#dfe3d8] dark:fill-[#212b30]" />
              <path d={map.home} className="fill-[#f5f1e3] stroke-[#b9c7b5] dark:fill-[#313b3f] dark:stroke-[#475358]" />
            </g>
            <circle cx={pin.x} cy={pin.y} r={reach} fill="var(--accent)" fillOpacity=".16" stroke="var(--accent-text)" strokeOpacity=".6" />
            {map.labels
              .filter((l) => view.k >= l.from && !(l.kind === "country" && view.k > 1.6) && !(l.kind === "island" && view.k > 9))
              .map((l) => {
                const at = place(l.x, l.y);
                if (at.x < -60 || at.y < -20 || at.x > w + 60 || at.y > h + 20) return null;
                const city = l.kind === "city";
                return (
                  <g key={l.name}>
                    {city && <circle cx={at.x} cy={at.y} r="2.6" className="fill-[#5a615c] dark:fill-[#b7bfbc]" />}
                    <text
                      x={city ? at.x + 6 : at.x}
                      y={at.y + 4}
                      textAnchor={city ? "start" : "middle"}
                      className={
                        l.kind === "sea" ? "fill-[#2f6277] dark:fill-[#86a9b9]" : l.kind === "country" ? "fill-[#2b302c] text-[15px] font-semibold dark:fill-[#e5e8e6]" : city ? "fill-[#2b302c] dark:fill-[#dfe4e1]" : "fill-[#5d6656] font-medium dark:fill-[#a4aea9]"
                      }
                    >
                      {l.name}
                    </text>
                  </g>
                );
              })}
          </svg>
          <div className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${pin.x}px, ${pin.y}px)` }}>
            <span className="absolute -left-[5px] -top-[5px] size-[10px] rounded-full bg-accent shadow-[0_0_0_2.5px_#fff]" />
            <span className="absolute bottom-[12px] left-0 -translate-x-1/2">
              <span className="relative block size-[54px] overflow-hidden rounded-full border-[3px] border-white bg-white shadow-[0_3px_10px_rgb(0_0_0/.35)]">
                <Image src={profile.portrait} alt="" fill sizes="54px" className="object-cover object-top" />
              </span>
              <span className="absolute -bottom-[5px] left-1/2 size-[12px] -translate-x-1/2 rotate-45 rounded-[2px] bg-white" />
            </span>
            <span className="absolute left-[34px] top-[-46px] whitespace-nowrap rounded-[7px] bg-window px-2 py-1 text-xs font-semibold shadow-menu">
              {profile.firstName}
              <span className="block font-normal text-label-2">{profile.city}</span>
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- details */

function Details() {
  const now = useNow(1000);
  const ready = useMounted();
  if (!ready || !now) return null;
  const zone = localZone();
  const ahead = offsetOf(profile.timeZone, now) - offsetOf(zone, now);
  const show = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: profile.timeZone, ...options }).format(now);

  return (
    <>
      <div>
        <h2 className="text-lg font-semibold leading-tight">{profile.firstName}</h2>
        <p className="text-label-2">
          {profile.city}, {profile.country}
        </p>
      </div>
      <div className="mt-4">
        <p className="tnum text-3xl font-semibold leading-none tracking-[-0.03em]">{show({ hour: "numeric", minute: "2-digit" })}</p>
        <p className="mt-1.5">{show({ weekday: "long", month: "long", day: "numeric" })}</p>
        <p className="text-label-2">{differenceText(ahead)}</p>
      </div>
      <Overlap ahead={ahead} now={now} />
      <dl className="mt-4 divide-y divide-line border-y border-line">
        <Fact name="Remote work">
          <Field value={profile.remote} todo="Open to remote work?" file="content/profile.ts" />
        </Fact>
        <Fact name="Relocation">
          <Field value={profile.relocation} todo="Open to relocating?" file="content/profile.ts" />
        </Fact>
        {profile.availability && <Fact name="Availability">{profile.availability}</Fact>}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button look="primary" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>
          Write to {profile.firstName}
        </Button>
        <LinkButton href={`https://www.openstreetmap.org/#map=11/${profile.latitude}/${profile.longitude}`}>Open in Maps</LinkButton>
      </div>
    </>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  if (typeof children === "string" && !children) return null;
  return (
    <div className="py-2 has-[dd:empty]:hidden">
      <dt className="text-xs text-label-2">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** One day in both places, lined up so the same moment sits in one column. */
function Overlap({ ahead, now }: { ahead: number; now: number }) {
  const shift = ahead / 60;
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const midnight = (((now / 3_600_000 + offsetOf(profile.timeZone, now) / 60) % 24) + 24) % 24;
  const work = profile.workingHours;
  const shared = work ? sharedHours(work, DAY, -ahead) : 0;
  const row = (test: (hour: number) => boolean) => (
    <span className="flex gap-[1.5px]">
      {hours.map((h) => (
        <span key={h} className="h-[14px] flex-1 rounded-[2px]" style={{ background: test(h) ? "var(--accent-text)" : "color-mix(in srgb, var(--accent-text) 15%, var(--window))" }} />
      ))}
    </span>
  );
  return (
    <figure className="mt-4">
      <div aria-hidden="true" className="relative grid grid-cols-[34px_1fr] items-center gap-y-[3px] text-xs text-label-2">
        {work && (
          <>
            <span>{profile.city}</span>
            {row((h) => within(h, work))}
          </>
        )}
        <span>You</span>
        {row((h) => within(h - shift, DAY))}
        <span />
        <span className="tnum flex justify-between text-2xs text-label-3">
          {[0, 6, 12, 18, 24].map((h) => (
            <span key={h}>{hourText(h).replace(" ", "")}</span>
          ))}
        </span>
        <span className="absolute bottom-[14px] top-[-3px] w-[2px] rounded-full bg-bad" style={{ left: `calc(34px + (100% - 34px) * ${midnight / 24})` }} />
      </div>
      <figcaption className="mt-1.5 text-label-2">
        {ahead === 0
          ? `Your ${hourText(DAY.start)} to ${hourText(DAY.end)} is the same in ${profile.city}.`
          : `Your ${hourText(DAY.start)} to ${hourText(DAY.end)} is ${hourText(DAY.start + shift)} to ${hourText(DAY.end + shift)} in ${profile.city}.`}
        {work && ` ${shared ? `You share ${shared} working ${shared === 1 ? "hour" : "hours"}.` : "Working hours do not overlap, so messages cross overnight."}`}
      </figcaption>
    </figure>
  );
}
