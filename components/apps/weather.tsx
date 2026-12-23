"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { site } from "@/lib/content";
import { useCalm, useNow } from "@/lib/hooks";
import { hourText, wallTime } from "@/lib/time";
import { useJson } from "@/lib/use-json";
import { describe, toFahrenheit, type Forecast } from "@/lib/weather";
import { SkyIcon } from "../icons/weather";
import { useSize, useWindow } from "../system/window-context";
import { Button } from "../ui/bits";
import { Segments } from "../ui/panes";
import { Swipe } from "../ui/swipe";
import { moonPhase, paintOf, Scene, type Phase } from "./weather/scene";

const hourOf = (iso: string) => {
  const [h, m] = iso.slice(11).split(":").map(Number);
  return h + (m || 0) / 60;
};
const clock = (iso: string) => hourText(hourOf(iso));
const weekday = (date: string) => new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
const POINTS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const SHADES = ["Low", "Moderate", "High", "Very high", "Extreme"];
const shadeOf = (uv: number) => (uv < 3 ? 0 : uv < 6 ? 1 : uv < 8 ? 2 : uv < 11 ? 3 : 4);

/** Keeps the numbers readable over any sky. */
const SHADE = "linear-gradient(90deg, rgb(8 20 36 / .5), rgb(8 20 36 / .18) 36%, transparent 56%)";

/** Where the sun or the moon stands now, and what that does to the light. */
function light(hour: number, day: Forecast["days"][number] | undefined): { phase: Phase; progress: number } {
  const rise = day?.sunrise ? hourOf(day.sunrise) : 6;
  const set = day?.sunset ? hourOf(day.sunset) : 18;
  if (hour >= rise - 0.4 && hour <= set + 0.35) {
    return { phase: hour < rise + 0.75 ? "dawn" : hour > set - 0.75 ? "dusk" : "day", progress: Math.min(0.97, Math.max(0.03, (hour - rise) / (set - rise))) };
  }
  return { phase: "night", progress: Math.min(0.97, Math.max(0.03, ((hour - set + 24) % 24) / (24 - set + rise))) };
}

export default function Weather() {
  const { setTitle, shell } = useWindow();
  const { data, failed, retry } = useJson<Forecast>("/api/weather");
  const [unit, setUnit] = useState<"c" | "f">("c");
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const minute = useNow(60_000);
  const show = (celsius: number) => `${unit === "c" ? celsius : toFahrenheit(celsius)}°`;
  const { city, timeZone } = site.profile;
  const wide = w >= 700;
  // The sky stays in sight while the forecast scrolls. A phone scrolls the whole page.
  const phone = shell === "phone";

  useEffect(() => setTitle(`Weather in ${city}`), [setTitle, city]);

  const now = data && describe(data.now.code, data.now.day);
  const wall = minute ? wallTime(timeZone, minute) : null;
  const { phase, progress } = light(wall ? wall.hour + wall.minute / 60 : 12, data?.days[0]);
  const { deep, top } = paintOf(now?.sky ?? "clear", phase);
  const today = data?.days[0];

  return (
    <div ref={box} data-theme="dark" className="flex h-full flex-col text-white transition-colors duration-500" style={{ background: deep, ["--label-2" as string]: "rgb(255 255 255 / .86)", ["--label-3" as string]: "rgb(255 255 255 / .8)", ["--hairline" as string]: "rgb(255 255 255 / .18)" }}>
      {phone && (
        <div aria-hidden="true" className="fixed inset-0 -z-10" style={{ background: deep }}>
          <div className="h-[140px]" style={{ background: `${SHADE}, ${top}` }} />
        </div>
      )}
      {!data || !now || !today ? (
        <>
          <div data-drag className="h-[52px] flex-none" />
          <div className="grid flex-1 place-content-center justify-items-center gap-3 px-6 text-center" aria-busy={!failed}>
            {failed ? (
              <>
                <p>The forecast did not load.</p>
                <Button onClick={retry}>Try again</Button>
              </>
            ) : (
              <p role="status">Checking the sky over {city}</p>
            )}
          </div>
        </>
      ) : (
        <div className={`min-h-0 flex-1 ${phone ? "scroll" : "flex flex-col"}`}>
          <div className={`relative overflow-hidden ${phone ? "h-[390px]" : "h-[min(310px,52%)] flex-none"}`}>
            {minute > 0 && <Stage sky={now.sky} phase={phase} progress={progress} moon={moonPhase(minute)} wind={data.now.wind} />}
            <div aria-hidden="true" className="absolute inset-0" style={{ background: SHADE }} />
            <div data-drag className="lights-gap absolute inset-x-0 top-0 flex h-[52px] items-center justify-end pr-3">
              <span className="rounded-full bg-[#0b1a2b]/70">
                <Segments
                  label="Temperature unit"
                  value={unit}
                  onChange={setUnit}
                  options={[
                    { value: "c", label: "°C" },
                    { value: "f", label: "°F" },
                  ]}
                />
              </span>
            </div>
            <div className="absolute left-6 top-[54px] phone:left-5 phone:top-[44px]">
              <h2 className="text-xl font-semibold">{city}</h2>
              <p className="tnum -ml-1.5 text-[92px] font-extralight leading-[96px] tracking-[-0.05em]">{show(data.now.temp)}</p>
              <p className="mt-0.5 text-lg font-medium leading-tight">{now.text}</p>
              <p className="tnum text-label-2">
                High {show(today.high)}, low {show(today.low)}
              </p>
            </div>
          </div>

          <div className={phone ? "" : "scroll min-h-0 flex-1"} tabIndex={0} role="region" aria-label={`Forecast for ${city}`}>
          <div className={`grid gap-3 px-3 pb-3 pt-3 ${wide ? "grid-cols-[minmax(0,1fr)_292px] grid-rows-[auto_1fr]" : ""}`}>
            <section aria-label="Next hours" className="min-w-0 overflow-hidden rounded-[14px] bg-black/20">
              <h3 className="px-4 pt-3 text-sm font-semibold">The next 24 hours</h3>
              <Hours hours={data.hours.map((h, i) => (i ? h : { ...h, temp: data.now.temp, code: data.now.code, day: data.now.day }))} show={show} />
            </section>
            <section aria-label="This week" className={`rounded-[14px] bg-black/20 px-4 pb-2 pt-3 ${wide ? "row-span-2" : ""}`}>
              <h3 className="text-sm font-semibold">This week</h3>
              <Week days={data.days} show={show} now={data.now.temp} />
            </section>
            <section aria-label="Details" className="grid grid-cols-2 gap-3">
              <Tile name="Wind" value={`${data.now.wind} km/h`} note={`From the ${POINTS[Math.round(data.now.from / 45) % 8]}`}>
                <Compass from={data.now.from} />
              </Tile>
              <Tile name="Humidity" value={`${data.now.humidity}%`} note={`Feels like ${show(data.now.feels)}`}>
                <Drop level={data.now.humidity / 100} />
              </Tile>
              <Tile name={data.now.day ? "Sunset" : "Sunrise"} value={clock(data.now.day ? today.sunset : (hourOf(data.at) < 12 ? today : (data.days[1] ?? today)).sunrise)} note={`${Math.round(hourOf(today.sunset) - hourOf(today.sunrise))} hours of daylight`}>
                <Arc phase={phase} progress={progress} />
              </Tile>
              <Tile name="Sun strength" value={SHADES[shadeOf(today.uv)]} note={`UV index ${today.uv} at its highest`}>
                <Strength uv={today.uv} />
              </Tile>
            </section>
          </div>
          <p className="px-6 pb-3 text-xs text-label-2 phone:px-5">
            Read at {clock(data.at)} in {city}. Weather data by{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              Open-Meteo.com<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          </div>
        </div>
      )}
    </div>
  );
}

/** The picture fills whatever room it is given. */
function Stage(scene: Omit<Parameters<typeof Scene>[0], "w" | "h">) {
  const ref = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(ref);
  const calm = useCalm();
  return (
    <div ref={ref} data-calm={calm} className="absolute inset-0">
      {w > 0 && <Scene {...scene} w={w} h={h} />}
    </div>
  );
}

const STEP = 58;
const RISE = 46;

/** One line for the temperature, and a column of rain under each hour. */
function Hours({ hours, show }: { hours: Forecast["hours"]; show: (celsius: number) => string }) {
  const temps = hours.map((h) => h.temp);
  const [low, high] = [Math.min(...temps), Math.max(...temps)];
  const at = (temp: number) => 78 + RISE - ((temp - low) / Math.max(1, high - low)) * RISE;
  const points = temps.map((t, i) => [STEP * (i + 0.5), at(t)] as const);
  const line = points.map(([x, y], i) => (i ? `C${x - STEP / 2} ${points[i - 1][1]} ${x - STEP / 2} ${y} ${x} ${y}` : `M${x} ${y}`)).join("");
  return (
    <Swipe label="Next hours" row="relative h-[196px]">
      {hours.map((h, i) => {
        const d = describe(h.code, h.day);
        return (
          <li key={h.time} className="tnum relative z-[1] flex-none text-center" style={{ width: STEP }}>
            <span className="absolute inset-x-0 top-[8px] text-xs text-label-2">{i ? clock(h.time) : "Now"}</span>
            <span className="absolute inset-x-0 top-[26px] flex justify-center">
              <SkyIcon sky={d.sky} day={h.day} size={26} />
            </span>
            <span className="sr-only">{d.text}</span>
            <span className="absolute inset-x-0 font-semibold" style={{ top: at(h.temp) - 23 }}>{show(h.temp)}</span>
            <span className="absolute inset-x-0 bottom-[8px] text-2xs text-label-2">{h.rain >= 10 ? `${h.rain}%` : <span className="sr-only">Rain unlikely</span>}</span>
          </li>
        );
      })}
      <li aria-hidden="true" className="absolute left-0 top-0">
        <svg width={STEP * hours.length} height="196" className="block">
          <linearGradient id="sky-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd98a" stopOpacity=".34" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></linearGradient>
          <path d={`${line}V148H${STEP / 2}Z`} fill="url(#sky-warm)" />
          <path d={line} fill="none" stroke="#ffd98a" strokeWidth="2.5" strokeLinecap="round" />
          {points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i ? 2.6 : 5} fill={i ? "#ffd98a" : "#fff"} stroke={i ? "none" : "#e0a63c"} strokeWidth="2.5" />)}
          {hours.map((h, i) => <rect key={h.time} x={STEP * i + STEP / 2 - 8} y={174 - h.rain * 0.24} width="16" height={Math.max(h.rain ? 2 : 0, h.rain * 0.24)} rx="3" fill="#8fd0ff" opacity=".9" />)}
        </svg>
      </li>
    </Swipe>
  );
}

function Week({ days, show, now }: { days: Forecast["days"]; show: (celsius: number) => string; now: number }) {
  const low = Math.min(...days.map((d) => d.low));
  const span = Math.max(1, Math.max(...days.map((d) => d.high)) - low);
  const place = (t: number) => `${((t - low) / span) * 100}%`;
  return (
    <ul className="mt-1 divide-y divide-line">
      {days.map((d, i) => {
        const sky = describe(d.code);
        return (
          <li key={d.date} className="tnum grid min-h-[48px] grid-cols-[30px_1fr] items-center gap-x-3">
            <SkyIcon sky={sky.sky} day size={30} />
            <div className="py-1.5">
              <p className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{i ? weekday(d.date) : "Today"}</span>
                <span className="text-xs text-label-2">
                  <span className="sr-only">{sky.text}, </span>
                  {d.rain >= 10 && `${d.rain}% rain`}
                </span>
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-sm">
                <span className="w-[28px] text-label-2">
                  <span className="sr-only">low </span>
                  {show(d.low)}
                </span>
                <span aria-hidden="true" className="relative h-[6px] flex-1 rounded-full bg-black/30">
                  <span className="absolute inset-y-0 rounded-full bg-[linear-gradient(90deg,#9ad3c9,#ffd98a_55%,#f79a4c)]" style={{ left: place(d.low), right: `calc(100% - ${place(d.high)})` }} />
                  {i === 0 && <span className="absolute top-1/2 size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_2px_rgb(0_0_0/.4)]" style={{ left: place(Math.min(d.high, Math.max(d.low, now))) }} />}
                </span>
                <span className="w-[28px] text-right font-medium">
                  <span className="sr-only">high </span>
                  {show(d.high)}
                </span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Tile({ name, value, note, children }: { name: string; value: string; note: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[78px] items-center gap-3.5 overflow-hidden rounded-[14px] bg-black/20 px-3.5 py-2.5 phone:flex-col phone:items-start phone:gap-2 phone:py-3">
      <span aria-hidden="true" className="grid w-[62px] flex-none place-items-center phone:h-[54px] phone:w-auto">{children}</span>
      <div className="min-w-0">
        <h3 className="text-xs text-label-2">{name}</h3>
        <p className="tnum text-lg font-semibold leading-tight">{value}</p>
        <p className="text-xs text-label-2">{note}</p>
      </div>
    </div>
  );
}

function Compass({ from }: { from: number }) {
  return (
    <svg width="54" height="54" viewBox="-27 -27 54 54">
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0-25V${i % 6 ? -22.5 : -20}`} transform={`rotate(${i * 15})`} stroke="#fff" strokeOpacity={i % 6 ? 0.4 : 0.9} strokeWidth={i % 6 ? 1 : 1.8} />)}
      {/* Blows from there, across the dial. */}
      <g transform={`rotate(${from + 180})`}>
        <path d="M0 15V-9" stroke="#8fd0ff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M0-16.5-5.5-7h11Z" fill="#8fd0ff" />
        <circle cy="15" r="2.8" fill="#8fd0ff" />
      </g>
    </svg>
  );
}

function Drop({ level }: { level: number }) {
  const shape = "M20 3C28 15 35 23 35 33a15 15 0 0 1-30 0C5 23 12 15 20 3Z";
  return (
    <svg width="42" height="54" viewBox="0 0 40 51">
      <clipPath id="sky-drop"><path d={shape} /></clipPath>
      <path d={shape} fill="#fff" opacity=".14" />
      <g clipPath="url(#sky-drop)">
        <path d={`M-10 ${48 - level * 45}q7.5-4 15 0t15 0 15 0 15 0V52H-10Z`} fill="#8fd0ff" />
      </g>
      <path d={shape} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
    </svg>
  );
}

function Arc({ phase, progress }: { phase: Phase; progress: number }) {
  const x = 6 + progress * 58;
  const y = 36 - Math.sin(Math.PI * progress) * 30;
  const night = phase === "night";
  return (
    <svg width="62" height="43" viewBox="0 0 70 48">
      <path d="M6 36Q35-24 64 36" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" strokeDasharray="1.5 4" strokeLinecap="round" />
      <path d="M0 36H70" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
      {night ? <circle cx={x} cy={44} r="3.4" fill="#ffd98a" opacity=".7" /> : <><circle cx={x} cy={y} r="8.5" fill="#ffd98a" opacity=".25" /><circle cx={x} cy={y} r="5" fill="#ffd98a" /></>}
    </svg>
  );
}

function Strength({ uv }: { uv: number }) {
  const level = Math.min(11, uv);
  return (
    <svg width="58" height="44" viewBox="-29 -29 58 40">
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (i / 10) * Math.PI;
        return <path key={i} d={`M${(Math.cos(a) * 19).toFixed(1)} ${(Math.sin(a) * 19).toFixed(1)}L${(Math.cos(a) * 27).toFixed(1)} ${(Math.sin(a) * 27).toFixed(1)}`} stroke={i < level ? (i < 5 ? "#ffd98a" : i < 8 ? "#f79a4c" : "#f0604a") : "#fff"} strokeOpacity={i < level ? 1 : 0.3} strokeWidth="4" strokeLinecap="round" />;
      })}
      <circle r="9" cy="0" fill="#ffd98a" clipPath="inset(0 0 50% 0)" />
      <path d="M-13 0H13" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
    </svg>
  );
}
