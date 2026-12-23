"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cityNamed, daylight, findCities, sunAt, type City } from "@/lib/cities";
import { site } from "@/lib/content";
import { useNow, useViewport } from "@/lib/hooks";
import { useClock } from "@/lib/store/clock";
import { differenceText, hourText, localZone, offsetOf, wallTime, type Wall } from "@/lib/time";
import world from "@/lib/world.json";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, Slider } from "../ui/bits";

const HOUR = 3_600_000;
const TOP = world.top;
const SPAN = world.rows.length * world.step;

const timeText = (wall: Wall) => {
  const text = hourText(wall.hour + wall.minute / 60);
  return wall.minute ? text : text.replace(" ", ":00 ");
};
const dayText = (zone: string, at: number) => new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" }).format(at);

/** Times around the world: Glyka's, the visitor's, and any city they add. */
export default function ClockApp() {
  const { setTitle, compact } = useWindow();
  const now = useNow(1000);
  const [shift, setShift] = useState(0);
  const [adding, setAdding] = useState(false);
  const { places, remove, reset } = useClock();
  const at = now + shift * HOUR;
  const { city, timeZone, latitude, longitude } = site.profile;
  const mine = localZone();
  const you = mine.split("/").pop()?.replace(/_/g, " ") ?? "UTC";

  useEffect(() => setTitle("World Clock"), [setTitle]);

  const chosen = useMemo(() => places.map(cityNamed).filter((c): c is City => Boolean(c)), [places]);
  const home = { name: city, lat: latitude, lon: longitude };

  return (
    <div className="flex h-full flex-col bg-window">
      <WorldMap at={at} home={home} pins={chosen} />
      <div className="flex flex-none flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-5 py-2.5">
        <label className="flex min-w-[220px] flex-1 items-center gap-3">
          <span className="flex-none text-label-2">Compare times</span>
          <Slider value={shift} min={-12} max={12} step={0.5} onChange={setShift} label="Move every clock by up to 12 hours" text={shiftText(shift)} />
        </label>
        <span aria-live="polite" className="tnum min-w-[104px] font-medium">{shiftText(shift)}</span>
        {shift !== 0 && <Button onClick={() => setShift(0)}>Back to now</Button>}
        <Button look="primary" glyph="plus" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add a city</Button>
      </div>
      {adding && <AddCity close={() => setAdding(false)} />}
      <div className="scroll min-h-0 flex-1 px-5 py-5">
        <ul className={`grid gap-x-3 gap-y-6 ${compact ? "grid-cols-[repeat(auto-fill,minmax(128px,1fr))]" : "grid-cols-[repeat(auto-fill,minmax(142px,1fr))]"}`}>
          <Zone name={city} country="Glyka's time" zone={timeZone} at={at} mine={mine} lead />
          <Zone name="You" country={mine === "UTC" ? "UTC" : you} zone={mine} at={at} mine={mine} lead />
          {chosen.map((c) => (
            <Zone key={c.name} name={c.name} country={c.country} zone={c.zone} at={at} mine={mine} remove={() => remove(c.name)} />
          ))}
        </ul>
        {!chosen.length && (
          <p className="mt-6 text-center text-label-2">
            No other cities yet. <button type="button" onClick={reset} className="font-medium text-accent-text hover:underline">Bring back the first set</button>
          </p>
        )}
      </div>
    </div>
  );
}

const shiftText = (hours: number) => {
  if (!hours) return "Right now";
  const size = Math.abs(hours);
  return `${size % 1 ? size.toFixed(1) : size} ${size === 1 ? "hour" : "hours"} ${hours > 0 ? "later" : "earlier"}`;
};

function Zone({ name, country, zone, at, mine, lead, remove }: { name: string; country: string; zone: string; at: number; mine: string; lead?: boolean; remove?: () => void }) {
  const wall = wallTime(zone, at);
  const ahead = offsetOf(zone, at) - offsetOf(mine, at);
  const time = timeText(wall);
  return (
    <li className="group relative flex flex-col items-center text-center">
      <Face wall={wall} lead={lead} />
      <h2 className="mt-2.5 text-sm font-semibold leading-tight">{name}</h2>
      <p className="text-xs text-label-2">{country}</p>
      <p className="tnum mt-0.5 text-lg font-medium leading-tight">{time}</p>
      <p className="text-xs text-label-2">{dayText(zone, at)}</p>
      {name !== "You" && <p className="text-xs text-label-2">{differenceText(ahead)}</p>}
      {remove && (
        <button
          type="button"
          aria-label={`Remove ${name}`}
          title={`Remove ${name}`}
          onClick={remove}
          className="absolute right-[calc(50%-58px)] top-[-6px] grid size-[24px] place-items-center rounded-full bg-control text-label-2 opacity-0 shadow-control hover:text-label focus-visible:opacity-100 group-hover:opacity-100 touch:size-[34px] touch:opacity-100"
        >
          <Glyph name="close" size={11} />
        </button>
      )}
    </li>
  );
}

/** Light by day, dark by night, like the sky over that city. */
function Face({ wall, lead }: { wall: Wall; lead?: boolean }) {
  const night = wall.hour < 6 || wall.hour >= 18;
  const [paper, ink, soft] = night ? ["#1d2026", "#f5f5f3", "#7f8590"] : ["#ffffff", "#17191c", "#a3a5ab"];
  const minutes = wall.minute + wall.second / 60;
  const turn = (degrees: number) => `rotate(${degrees} 100 100)`;
  return (
    <svg viewBox="0 0 200 200" className="w-[104px]" aria-hidden="true">
      <circle cx="100" cy="103" r="94" opacity=".12" />
      <circle cx="100" cy="100" r="95" fill={paper} stroke={lead ? "var(--accent)" : night ? "#454a54" : "#d3d5d9"} strokeWidth={lead ? 7 : 2} />
      {Array.from({ length: 60 }, (_, i) => (
        <path key={i} d={i % 5 ? "M100 13v5" : "M100 13v10"} stroke={i % 5 ? soft : ink} strokeWidth={i % 5 ? 1.8 : 3.6} strokeLinecap="round" transform={turn(i * 6)} />
      ))}
      {[12, 3, 6, 9].map((n) => {
        const a = (n * Math.PI) / 6;
        return (
          <text key={n} x={(100 + 62 * Math.sin(a)).toFixed(2)} y={(100 - 62 * Math.cos(a) + 9).toFixed(2)} textAnchor="middle" fontSize="26" fontWeight="600" fill={ink}>
            {n}
          </text>
        );
      })}
      <path d="M100 100V56" stroke={ink} strokeWidth="10" strokeLinecap="round" transform={turn((wall.hour % 12) * 30 + minutes / 2)} />
      <path d="M100 100V30" stroke={ink} strokeWidth="7" strokeLinecap="round" transform={turn(minutes * 6)} />
      <g transform={turn(wall.second * 6)}>
        <path d="M100 120V24" stroke="#ff8a00" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="100" r="7" fill="#ff8a00" />
      </g>
      <circle cx="100" cy="100" r="2.8" fill={paper} />
    </svg>
  );
}

/* -------------------------------------------------------------------- map */

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Land as dots. Each one is lit by where the sun really is at that moment. */
function WorldMap({ at, home, pins }: { at: number; home: { name: string; lat: number; lon: number }; pins: City[] }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { w } = useSize(box);
  const { h: screen } = useViewport();
  const h = Math.round(Math.min(250, screen * 0.3, Math.max(130, w * 0.3)));
  const minute = Math.floor(at / 60_000) * 60_000;
  // The world keeps its shape: it is centered, and the ocean fills the rest.
  const scale = Math.min(w / 360, h / SPAN) * 1.02;
  const left = (w - 360 * scale) / 2;
  const top = (h - SPAN * scale) / 2;
  const spot = (lat: number, lon: number) => ({ x: left + (lon + 180) * scale, y: top + (TOP - lat) * scale });

  useEffect(() => {
    const el = canvas.current;
    const ink = el?.getContext("2d");
    if (!el || !ink || !w) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = w * dpr;
    el.height = h * dpr;
    ink.scale(dpr, dpr);
    const sun = sunAt(minute);
    const size = scale * world.step * 0.4;
    world.rows.forEach((row, r) => {
      const lat = TOP - world.step * (r + 0.5);
      for (let c = 0; c < world.cols; c++) {
        if (!(parseInt(row[c >> 2], 16) & (8 >> (c & 3)))) continue;
        const lon = -180 + world.step * (c + 0.5);
        const light = Math.min(1, Math.max(0, (daylight(lat, lon, sun) + 0.16) / 0.42));
        const [red, green, blue] = light < 0.5 ? mix([58, 74, 104], [255, 150, 74], light * 2) : mix([255, 150, 74], [255, 236, 196], light * 2 - 1);
        ink.fillStyle = `rgb(${red} ${green} ${blue})`;
        ink.beginPath();
        ink.arc(left + (lon + 180) * scale, top + (TOP - lat) * scale, size, 0, 7);
        ink.fill();
      }
    });
  }, [w, h, minute, scale, left, top]);

  const homeAt = spot(home.lat, home.lon);
  // A name goes right of its dot, or left of it. One that would cover another name is left out.
  const taken = [{ x: homeAt.x - 7, y: homeAt.y - 9, w: 18 + home.name.length * 7.2, h: 18 }];
  const sides = pins.map((c) => {
    const { x, y } = spot(c.lat, c.lon);
    const long = c.name.length * 6.3;
    return (["start", "end"] as const).find((side) => {
      const name = { x: side === "start" ? x - 4 : x - 8 - long, y: y - 8, w: long + 13, h: 16 };
      const fits = name.x > 0 && name.x + name.w < w && !taken.some((t) => name.x < t.x + t.w && name.x + name.w > t.x && name.y < t.y + t.h && name.y + name.h > t.y);
      if (fits) taken.push(name);
      return fits;
    });
  });
  return (
    <div ref={box} className="relative flex-none overflow-hidden bg-[#0d1526]" style={{ height: h }}>
      <canvas ref={canvas} className="absolute inset-0 size-full" role="img" aria-label="World map. Bright dots are where it is day, dark blue dots are where it is night." />
      {w > 0 && (
        <svg width={w} height={h} className="absolute inset-0" aria-hidden="true">
          {pins.map((c, i) => {
            const { x, y } = spot(c.lat, c.lon);
            const side = sides[i];
            return (
              <g key={c.name}>
                <circle cx={x} cy={y} r="3.4" fill="#fff" stroke="#0d1526" strokeWidth="1.4" />
                {w > 560 && side && (
                  <text x={x + (side === "end" ? -7 : 7)} y={y + 3.6} textAnchor={side} fontSize="11" fontWeight="600" fill="#fff" stroke="#0d1526" strokeWidth="3" paintOrder="stroke">
                    {c.name}
                  </text>
                )}
              </g>
            );
          })}
          <circle cx={homeAt.x} cy={homeAt.y} r="5" fill="#ff5a4d" stroke="#fff" strokeWidth="1.8" />
          <text x={homeAt.x + 9} y={homeAt.y + 4} fontSize="12" fontWeight="700" fill="#ffb4ab" stroke="#0d1526" strokeWidth="3.4" paintOrder="stroke">
            {home.name}
          </text>
        </svg>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- add a city */

function AddCity({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const { places, add } = useClock();
  const list = useId();
  const found = findCities(query, places);
  const pick = (name?: string) => {
    if (!name) return;
    add(name);
    close();
  };
  return (
    <div className="flex-none border-b border-line bg-window-2 px-5 py-3">
      <label className="flex h-[32px] items-center gap-2 rounded-[8px] bg-window px-2.5 shadow-control focus-within:ring-2 focus-within:ring-accent-text touch:h-[44px]">
        <Glyph name="search" size={14} className="text-label-2" />
        <input
          autoFocus
          role="combobox"
          aria-label="Search for a city or country"
          aria-expanded="true"
          aria-controls={list}
          aria-activedescendant={found[cursor] ? `${list}-${cursor}` : undefined}
          placeholder="City or country"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setCursor(Math.min(found.length - 1, cursor + 1));
            else if (e.key === "ArrowUp") setCursor(Math.max(0, cursor - 1));
            else if (e.key === "Enter") pick(found[cursor]?.name);
            else if (e.key === "Escape") close();
            else return;
            e.preventDefault();
            e.stopPropagation();
          }}
          className="selectable w-full min-w-0 bg-transparent outline-none placeholder:text-label-3"
        />
      </label>
      <ul id={list} role="listbox" aria-label="Cities" className="scroll mt-2 grid max-h-[148px] grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-0.5">
        {found.map((c, i) => (
          <li
            key={c.name}
            id={`${list}-${i}`}
            role="option"
            aria-selected={i === cursor}
            onPointerEnter={() => setCursor(i)}
            onClick={() => pick(c.name)}
            className="group/city flex min-h-[28px] items-center gap-1.5 truncate rounded-[6px] px-2 aria-selected:bg-accent aria-selected:text-white touch:min-h-[44px]"
          >
            <span className="font-medium">{c.name}</span>
            <span className="truncate text-label-2 group-aria-selected/city:text-white">{c.country}</span>
          </li>
        ))}
        {!found.length && <li className="px-2 py-1.5 text-label-2">No city matches that. Try the country, or a bigger city nearby.</li>}
      </ul>
    </div>
  );
}
