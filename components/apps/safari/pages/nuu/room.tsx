"use client";

import { animate, motion, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useCalm } from "@/lib/hooks";
import { WRAP } from "../../kit";

/* ------------------------------------------------- one room, 8AM to midnight */

const [OPEN, CLOSE] = [8 * 60, 24 * 60];
const NOTES: [until: number, says: string][] = [
  [600, "Doors open, and the sun comes in through the blinds."],
  [1020, "Coffee, pastries and brunch under the bamboo."],
  [1260, "The sun goes down and the columns light up, one by one."],
  [1380, "The evening belongs to the lamps."],
  [CLOSE + 1, "Last orders are in. Doors close at midnight."],
];
/** Where each spotlight stands in the photo, and when it comes on. From the site's own shader. */
const LAMPS = [[15.5, 87, 0.5], [79, 87, 0.535], [26.5, 66, 0.565], [70, 66, 0.585], [50, 59, 0.605], [33, 15.5, 0.625], [67, 15.5, 0.64], [50, 93, 0.655]];
const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export function AllDay() {
  const calm = useCalm();
  const box = useRef<HTMLElement>(null);
  const seen = useInView(box, { once: true, amount: 0.45 });
  const touched = useRef(false);
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!seen || touched.current) return;
    const run = animate(0, 0.6, { duration: calm ? 0 : 3.4, ease: [0.4, 0, 0.3, 1], onUpdate: (v) => (touched.current ? run.stop() : setP(v)) });
    return () => run.stop();
  }, [seen, calm]);

  const minutes = Math.round((OPEN + p * (CLOSE - OPEN)) / 15) * 15;
  const dusk = span(p, 0.3, 0.5), dark = span(p, 0.45, 0.62), late = p > 0.52, full = span(p, 0.68, 0.8);
  const lamps = LAMPS.map(([x, y, on]) => {
    const lit = span(p, on - 0.02, on + 0.14);
    return `radial-gradient(ellipse ${lit * 46}% ${lit * 62}% at ${x}% ${y}%, #000 30%, transparent)`;
  });
  const mask = full >= 1 ? "none" : [...lamps, `linear-gradient(rgb(0 0 0/${full}),rgb(0 0 0/${full}))`].join(",");
  const sun = p < 0.52, arc = sun ? p / 0.52 : (p - 0.52) / 0.48;

  return (
    <section ref={box} className="mt-20 transition-colors duration-500 @3xl:mt-28" style={{ background: late ? "#241b15" : `color-mix(in srgb, #cc9670 ${Math.round(dusk * 100)}%, #e4e0d6)`, color: late ? "#f6efe4" : "#241b15" }}>
      <div className={`${WRAP} grid items-center gap-9 py-12 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] @3xl:gap-14 @3xl:py-20`}>
        <div className="relative aspect-[1000/924] overflow-hidden rounded-t-[999px] rounded-b-[14px]" role="img" aria-label={`The cafe seen from upstairs at ${clock(minutes)}: bamboo columns over the tables and the pastry counter`}>
          <Image src="/media/cafe/day.webp" alt="" fill sizes="(min-width: 780px) 640px, 92vw" className="object-cover" style={{ filter: `brightness(${1 - dusk * 0.18 - dark * 0.6}) sepia(${dusk * 0.45}) saturate(${1 + dusk * 0.3})` }} />
          <Image src="/media/cafe/night.webp" alt="" fill sizes="(min-width: 780px) 640px, 92vw" className="object-cover" style={{ maskImage: mask, WebkitMaskImage: mask }} />
        </div>
        <div>
          <h3 className="font-nuu text-[30px] leading-[1.05] @3xl:text-[40px]">One room, all day</h3>
          <p className="mt-5 font-nuu text-[56px] leading-none @3xl:text-[72px]">{clock(minutes)}</p>
          <p className="mt-4 min-h-[3.2em] max-w-[30ch] text-base leading-[1.6]">{NOTES.find(([until]) => minutes < until)?.[1]}</p>
          <label className="relative mt-14 block">
            <span className="sr-only">Time of day</span>
            <i aria-hidden="true" className="pointer-events-none absolute top-0 size-[30px] rounded-full transition-colors duration-300" style={{ left: `calc(${p * 100}% - ${p * 30}px)`, transform: `translateY(${-14 - Math.sin(arc * Math.PI * (sun ? 1 : 0.7)) * 34}px)`, background: sun ? "#e8a33c" : "#f1ead9", boxShadow: sun ? "none" : "inset -8px -4px 0 #cfc4ac" }} />
            <input
              type="range" min={OPEN} max={CLOSE} step={15} value={minutes} aria-valuetext={clock(minutes)}
              onChange={(e) => {
                touched.current = true;
                setP((Number(e.target.value) - OPEN) / (CLOSE - OPEN));
              }}
              className="block w-full"
              style={{ "--accent": "#c98a45", "--fill-2": "color-mix(in srgb, currentColor 30%, transparent)", "--fill-to": `${p * 100}%` } as CSSProperties}
            />
            <span aria-hidden="true" className="mt-1 flex justify-between text-sm"><span>8 AM</span><span>12 AM</span></span>
          </label>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------- the hall from above, three seats */

const SEATS = [
  { name: "Upstairs", says: "Level with the tops of the columns, looking over the whole room.", src: "seat-upstairs", x: 13.3, y: 50 },
  { name: "Under the columns", says: "Rattan chairs and round tables, a few steps from the counter.", src: "seat-columns", x: 52.1, y: 58.2 },
  { name: "By the garden", says: "Cushioned benches and tall windows onto the plants outside.", src: "seat-garden", x: 50.8, y: 17 },
];

export function Seats() {
  const calm = useCalm();
  const [at, setAt] = useState(-1);
  const seat = SEATS[at];
  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-[14px] bg-[#0d0a07]">
        <Image src="/media/cafe/plan.webp" alt="The cafe from above, cut open like a floor plan" fill sizes="(min-width: 1100px) 1040px, 96vw" className="object-cover" />
        {SEATS.map((s, i) => (
          <button key={s.name} type="button" onClick={() => setAt(i)} aria-label={`Sit ${s.name.toLowerCase()}`} tabIndex={at < 0 ? 0 : -1} className="group absolute grid size-[48px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-white" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <i aria-hidden="true" className="nuu-seat absolute inset-[7px] rounded-full border-[1.5px] border-[#ffe2b4]" style={{ animationDelay: `${i * 0.7}s` }} />
            <i aria-hidden="true" className="size-[15px] rounded-full bg-[#ffe2b4] transition-transform group-hover:scale-125" />
          </button>
        ))}
        {SEATS.map((s, i) => (
          <motion.div key={s.name} aria-hidden={i !== at} className="pointer-events-none absolute inset-0" initial={false} animate={{ clipPath: `circle(${i === at ? 105 : 0}% at ${s.x}% ${s.y}%)`, zIndex: i === at ? 2 : 1 }} transition={{ duration: calm ? 0 : i === at ? 0.85 : 0.45, ease: [0.5, 0, 0.2, 1], zIndex: { duration: 0 } }}>
            <Image src={`/media/cafe/${s.src}.webp`} alt={`The view ${s.name.toLowerCase()}`} fill sizes="(min-width: 1100px) 1040px, 96vw" className="object-cover" />
          </motion.div>
        ))}
        {seat && (
          <button type="button" onClick={() => setAt(-1)} className="absolute bottom-3 right-3 z-10 min-h-[40px] rounded-full bg-[#241b15] px-4 text-sm font-bold text-[#f6efe4] outline-white phone:min-h-[46px]">Back to the plan</button>
        )}
      </div>
      <ul className="mt-5 grid gap-x-8 @3xl:grid-cols-3">
        {SEATS.map((s, i) => (
          <li key={s.name}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i === at ? -1 : i)} className={`block w-full border-t-2 py-3.5 text-left transition-colors ${i === at ? "border-[var(--pa)]" : "border-[var(--pl)] hover:border-[var(--pm)]"}`}>
              <span className={`block font-nuu text-[21px] leading-[1.1] ${i === at ? "text-[var(--pa)]" : ""}`}>{s.name}</span>
              <span className="mt-1.5 block text-sm leading-[1.5] text-[var(--pm)]">{s.says}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
