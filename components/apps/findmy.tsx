"use client";

import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { cities, daylight, sunAt, type City } from "@/lib/cities";
import { site } from "@/lib/content";
import { readCalm, useDark, useMounted, useNow } from "@/lib/hooks";
import map from "@/lib/map.json";
import { useMenus } from "@/lib/store/ui";
import { differenceText, hourText, localZone, offsetOf, sharedHours, wallTime, type Hours } from "@/lib/time";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, Field, LinkButton } from "../ui/bits";
import { Portrait } from "../ui/portrait";
import { distance, Globe, type Look, type Pilot } from "./findmy/globe";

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

const SPOT: [number, number] = [profile.longitude, profile.latitude];
const PANEL = 300;

/** The visitor's city, guessed from the time zone. None when it is Glyka's own. */
function guess(): City | null {
  const zone = localZone();
  return zone === profile.timeZone ? null : (cities.find((c) => c.zone === zone) ?? null);
}

/** A globe that lands on the city. The details float over the map, or sit below it on a phone. */
export default function FindMy() {
  const { id, setTitle, compact } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  /** A phone on its side. */
  const beside = compact && w > h * 1.25;
  const dark = useDark();
  const ready = useMounted();
  const [look, setLook] = useState<Look>("map");
  const [flat, setFlat] = useState(false);
  const [tilted, setTilted] = useState(false);
  const pilot = useRef<Pilot | null>(null);
  const you = useMemo(() => (ready ? guess() : null), [ready]);

  useEffect(() => setTitle("Find My"), [setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "Map",
        items: [
          { label: "Map", checked: look === "map", disabled: flat, run: () => setLook("map") },
          { label: "Satellite", checked: look === "satellite", disabled: flat, run: () => setLook("satellite") },
          { label: "3D View", checked: tilted, disabled: flat, run: () => pilot.current?.tilt() },
          "divider",
          { label: "Zoom In", run: () => pilot.current?.zoom(1) },
          { label: "Zoom Out", run: () => pilot.current?.zoom(-1) },
          "divider",
          { label: `Show ${profile.city}`, run: () => pilot.current?.show("home") },
          { label: `Show ${profile.country}`, run: () => pilot.current?.show("country") },
          ...(you ? [{ label: "Show Both of Us", run: () => pilot.current?.show("both") }] : []),
        ],
      },
    ],
    [look, tilted, flat, you],
  );

  const key = "grid size-[38px] place-items-center text-label hover:bg-fill touch:size-[46px]";
  const other: Look = look === "map" ? "satellite" : "map";

  return (
    <div ref={box} className={`relative flex h-full ${compact && !beside ? "flex-col" : ""}`}>
      <div className={beside ? "relative h-full min-w-0 flex-1" : compact ? "relative h-[46%] flex-none" : "absolute inset-0"}>
        {ready &&
          (flat ? (
            <FlatMap pilot={pilot} />
          ) : (
            <Globe
              home={SPOT}
              you={you}
              look={look}
              dark={dark}
              pad={compact ? 0 : PANEL}
              label={`Map with ${profile.firstName} in ${profile.city}, ${profile.country}. Arrow keys move it, plus and minus zoom.`}
              pilot={pilot}
              onTilt={setTilted}
              onFail={() => setFlat(true)}
              pin={<Pin />}
              youPin={you && <YouPin city={you} />}
            />
          ))}
        {!compact && <div data-drag className="absolute inset-x-0 top-0 h-[24px]" />}

        <div className="absolute bottom-7 right-3 flex flex-col gap-2 phone:bottom-3">
          <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] bg-window shadow-menu">
            <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => pilot.current?.zoom(1)} className={`${key} phone:hidden`}><Glyph name="plus" size={17} /></button>
            <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => pilot.current?.zoom(-1)} className={`${key} phone:hidden`}><Glyph name="minus" size={17} /></button>
            {!flat && <button type="button" aria-label="3D view" title="3D view" aria-pressed={tilted} onClick={() => pilot.current?.tilt()} className={`${key} text-xs font-bold ${tilted ? "bg-accent-soft !text-accent-text" : ""}`}>3D</button>}
            <button type="button" aria-label={`Center on ${profile.city}`} title={`Center on ${profile.city}`} onClick={() => pilot.current?.show("home")} className={key}><Glyph name="pin" size={17} /></button>
          </div>
        </div>

        {!flat && (
          <button
            type="button"
            onClick={() => setLook(other)}
            className="absolute right-3 top-3 h-[62px] w-[78px] overflow-hidden rounded-[10px] border-2 border-white bg-cover text-left shadow-menu transition-transform duration-150 hover:scale-[1.04]"
            style={{ backgroundImage: `url(/apps/safetrack/map/${other === "map" ? "street" : "satellite"}.webp)` }}
          >
            <span className={`absolute inset-x-0 bottom-0 px-1.5 pb-1 pt-4 text-xs font-semibold ${other === "map" ? "bg-[linear-gradient(transparent,#fffd_60%)] text-[#17191c]" : "bg-[linear-gradient(transparent,#000b)] text-white"}`}>{other === "map" ? "Map" : "Satellite"}</span>
          </button>
        )}
        {!flat && (
          <p className="absolute bottom-1 right-2 flex gap-x-1.5 rounded-[4px] bg-white/80 px-1.5 text-2xs text-[#33373d] phone:bottom-auto phone:right-auto phone:left-2 phone:top-2">
            {look === "satellite" && <a href="https://www.esri.com/" target="_blank" rel="noreferrer" className="hover:underline">Esri, Maxar</a>}
            <a href="https://openfreemap.org" target="_blank" rel="noreferrer" className="hover:underline">OpenFreeMap</a>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="hover:underline">© OpenStreetMap</a>
          </p>
        )}
      </div>

      <section
        aria-label="Details"
        className={compact ? `scroll selectable min-h-0 bg-window px-4 py-4 phone:pb-8 ${beside ? "h-full w-[46%] flex-none" : "flex-1"}` : "scroll selectable absolute bottom-2 left-2 top-2 rounded-[13px] bg-window px-4 pb-4 shadow-[0_0_0_0.5px_rgb(0_0_0/.16),0_14px_34px_-10px_rgb(0_0_0/.4)]"}
        style={compact ? undefined : { width: PANEL - 16 }}
      >
        {!compact && <div data-drag className="-mx-4 h-[44px] flex-none" />}
        <Details you={you} onShow={(what) => pilot.current?.show(what)} />
      </section>
    </div>
  );
}

function Pin() {
  return (
    <span className="pointer-events-none relative block pb-[17px]">
      <span className="relative block rounded-full border-[3px] border-white bg-white shadow-[0_4px_12px_rgb(0_0_0/.45)]">
        <Portrait size={50} />
      </span>
      <span className="absolute bottom-[12px] left-1/2 size-[12px] -translate-x-1/2 rotate-45 rounded-[2px] bg-white" />
      <span className="absolute -bottom-[5px] left-1/2 size-[11px] -translate-x-1/2 rounded-full bg-[#1a73e8] shadow-[0_0_0_2.5px_#fff,0_1px_5px_2px_rgb(0_0_0/.35)]" />
    </span>
  );
}

function YouPin({ city }: { city: City }) {
  return (
    <span className="pointer-events-none relative block whitespace-nowrap pb-[13px]">
      <span className="block rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#17191c] shadow-[0_3px_10px_rgb(0_0_0/.4)]">You, near {city.name}</span>
      <span className="absolute -bottom-[4px] left-1/2 size-[9px] -translate-x-1/2 rounded-full bg-[#1e8a44] shadow-[0_0_0_2.5px_#fff]" />
    </span>
  );
}

/* --------------------------------------------------------------- spare map */

/** Drawn from the site's own files, for a browser that cannot show the real one. */
function FlatMap({ pilot }: { pilot: React.RefObject<Pilot | null> }) {
  const [view, setView] = useState<View>(REGION);
  const flight = useRef(0);
  const fly = useCallback((to: (v: View) => View) => {
    cancelAnimationFrame(flight.current);
    if (readCalm()) return setView(to);
    let start: number | null = null;
    let a: View | null = null;
    let end: View | null = null;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / 420);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      setView((v) => {
        a ??= v;
        end ??= to(v);
        const k = a.k * (end.k / a.k) ** e;
        // Keeps the target steady on screen while the scale changes.
        const slide = end.k === a.k ? e : (1 / a.k - 1 / k) / (1 / a.k - 1 / end.k);
        return { k, x: a.x + (end.x - a.x) * slide, y: a.y + (end.y - a.y) * slide };
      });
      if (t < 1) flight.current = requestAnimationFrame(step);
    };
    flight.current = requestAnimationFrame(step);
  }, []);
  useImperativeHandle(
    pilot,
    () => ({
      zoom: (by) => fly((v) => ({ ...v, k: Math.min(MAX, Math.max(MIN, v.k * 1.8 ** by)) })),
      show: (what) => fly(() => (what === "home" ? REGION : COUNTRY)),
      tilt: () => {},
    }),
    [fly],
  );
  useEffect(() => () => cancelAnimationFrame(flight.current), []);
  return <Chart view={view} onView={setView} onGrab={() => cancelAnimationFrame(flight.current)} />;
}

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
              <span className="relative block rounded-full border-[3px] border-white bg-white shadow-[0_3px_10px_rgb(0_0_0/.35)]">
                <Portrait size={48} />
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

function Details({ you, onShow }: { you: City | null; onShow: (what: "home" | "both") => void }) {
  const now = useNow(1000);
  if (!now) return null;
  const ahead = offsetOf(profile.timeZone, now) - offsetOf(localZone(), now);
  const show = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: profile.timeZone, ...options }).format(now);
  const light = daylight(profile.latitude, profile.longitude, sunAt(now));
  const far = you && Math.round(distance([you.lon, you.lat], SPOT) / 50) * 50;
  const person = "flex w-full items-center gap-3 rounded-[10px] px-2 py-2 text-left hover:bg-fill";

  return (
    <>
      <h2 className="text-xl font-semibold tracking-[-0.015em]">People</h2>
      <div className="-mx-2 mt-1.5">
        <button type="button" onClick={() => onShow("home")} className={person}>
          <Portrait size={40} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold leading-tight">{profile.name}</span>
            <span className="block text-label-2">
              {profile.city}, {profile.country}
            </span>
          </span>
        </button>
        {you && (
          <button type="button" onClick={() => onShow("both")} className={person}>
            <span className="grid size-[40px] flex-none place-items-center rounded-full bg-[#1e8a44] text-white">
              <Glyph name="person" size={21} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-tight">You</span>
              <span className="block text-label-2">Near {you.name}, going by your time zone</span>
            </span>
          </button>
        )}
      </div>

      <div className="mt-3 border-t border-line pt-3.5">
        <p className="tnum whitespace-nowrap text-[42px] font-light leading-none tracking-[-0.035em]">{show({ hour: "numeric", minute: "2-digit" })}</p>
        <p className="mt-2">
          {show({ weekday: "long", month: "long", day: "numeric" })}, {light > 0.05 ? "daytime" : light > -0.1 ? "twilight" : "night"}
        </p>
        <p className="text-label-2">
          {differenceText(ahead)}
          {far ? `, and about ${far.toLocaleString("en-US")} km away` : ""}
        </p>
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
        <LinkButton href={`https://www.google.com/maps/@${profile.latitude},${profile.longitude},11z`}>Open in Maps</LinkButton>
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

/** Sky colors by how high the sun stands. */
const SKY: [number, number[]][] = [[-0.3, [16, 28, 52]], [-0.12, [44, 62, 96]], [0, [226, 139, 92]], [0.14, [246, 199, 137]], [0.34, [122, 184, 228]], [1, [84, 158, 216]]];
function skyColor(light: number): string {
  const i = Math.max(1, SKY.findIndex(([at]) => light <= at));
  const [[from, a], [to, b]] = [SKY[i - 1], SKY[i]];
  const t = Math.min(1, Math.max(0, (light - from) / (to - from)));
  return `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * t)).join(" ")})`;
}

/** The whole day in Cebu, painted as its real sky, with the visitor's working hours under it. */
function Overlap({ ahead, now }: { ahead: number; now: number }) {
  const shift = ahead / 60;
  const wall = wallTime(profile.timeZone, now);
  const hour = wall.hour + wall.minute / 60;
  const dawn = Math.floor((now - hour * 3_600_000) / 1_800_000) * 1_800_000;
  const sky = useMemo(() => {
    const lights = Array.from({ length: 49 }, (_, i) => daylight(profile.latitude, profile.longitude, sunAt(dawn + i * 1_800_000)));
    return { paint: `linear-gradient(90deg, ${lights.map(skyColor).join(", ")})`, noon: lights.indexOf(Math.max(...lights)) / 48 };
  }, [dawn]);
  const work = profile.workingHours;
  const shared = work ? sharedHours(work, DAY, -ahead) : 0;
  // A range that runs past midnight comes back in on the left.
  const from = (((DAY.start + shift) % 24) + 24) % 24;
  const to = from + (DAY.end - DAY.start);
  const bars = to > 24 ? [[from, 24], [0, to - 24]] : [[from, to]];
  return (
    <figure className="mt-4">
      <div aria-hidden="true">
        <div className="relative h-[46px] rounded-[9px]" style={{ background: sky.paint }}>
          {[[3, 12], [6, 30], [10, 18], [13, 36], [94, 14], [97, 32], [90, 26]].map(([x, y]) => <i key={x} className="absolute size-[2px] rounded-full bg-white/80" style={{ left: `${x}%`, top: y }} />)}
          <i className="absolute top-[9px] size-[13px] -translate-x-1/2 rounded-full bg-[#fff3c9] shadow-[0_0_0_4px_rgb(255_243_201/.35)]" style={{ left: `${sky.noon * 100}%` }} />
          <i className="absolute -bottom-[3px] -top-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[#e5342b] shadow-[0_0_0_1.5px_#fff]" style={{ left: `${(hour / 24) * 100}%` }} />
        </div>
        <div className="relative mt-[6px] h-[7px] rounded-full bg-fill-2">
          {bars.map(([x, y]) => <i key={x} className="absolute inset-y-0 rounded-full bg-accent" style={{ left: `${(x / 24) * 100}%`, right: `${100 - (y / 24) * 100}%` }} />)}
        </div>
        <span className="tnum mt-1 flex justify-between text-2xs text-label-3">
          {[0, 6, 12, 18, 24].map((h) => (
            <span key={h}>{hourText(h)}</span>
          ))}
        </span>
      </div>
      <figcaption className="mt-2 flex gap-2 text-label-2">
        <i aria-hidden="true" className="mt-[6px] h-[7px] w-[16px] flex-none rounded-full bg-accent" />
        <span>
          {ahead === 0
            ? `Your ${hourText(DAY.start)} to ${hourText(DAY.end)} is the same in ${profile.city}.`
            : `Your ${hourText(DAY.start)} to ${hourText(DAY.end)} is ${hourText(DAY.start + shift)} to ${hourText(DAY.end + shift)} in ${profile.city}.`}
          {work && ` ${shared ? `You share ${shared} working ${shared === 1 ? "hour" : "hours"}.` : "Working hours do not overlap, so messages cross overnight."}`}
        </span>
      </figcaption>
    </figure>
  );
}
