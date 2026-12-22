"use client";

import { useEffect } from "react";
import { site } from "@/lib/content";
import { useNow } from "@/lib/hooks";
import { differenceText, hourText, localZone, offsetOf, wallTime, type Wall } from "@/lib/time";
import { useWindow } from "../system/window-context";

const dayName = (zone: string, at: number) => new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "long", month: "short", day: "numeric" }).format(at);

/** Two clocks, side by side: the city this portfolio is from, and the visitor's. */
export default function ClockApp() {
  const { setTitle } = useWindow();
  const now = useNow(1000);
  const { city, timeZone } = site.profile;
  const mine = localZone();
  const ahead = offsetOf(timeZone, now) - offsetOf(mine, now);
  const place = mine.split("/").pop()?.replace(/_/g, " ");

  useEffect(() => setTitle("Clock"), [setTitle]);

  return (
    <div className="scroll grid h-full place-items-center bg-window px-6 py-5">
      <div className="grid w-full max-w-[520px] grid-cols-[repeat(auto-fit,minmax(150px,1fr))] justify-items-center gap-x-8 gap-y-6">
        <Zone name={city} note={differenceText(ahead)} zone={timeZone} now={now} />
        <Zone name="You" note={place && mine !== "UTC" ? `Time zone: ${place}` : "Time zone: UTC"} zone={mine} now={now} />
      </div>
    </div>
  );
}

function Zone({ name, note, zone, now }: { name: string; note: string; zone: string; now: number }) {
  const wall = wallTime(zone, now);
  const time = hourText(wall.hour + wall.minute / 60);
  return (
    <section aria-label={`${name}, ${time}`} className="flex flex-col items-center text-center">
      <Face wall={wall} />
      <h2 className="mt-4 text-base font-semibold">{name}</h2>
      <p className="tnum text-xl">{wall.minute ? time : time.replace(" ", ":00 ")}</p>
      <p className="text-label-2">{dayName(zone, now)}</p>
      <p className="mt-0.5 text-label-2">{note}</p>
    </section>
  );
}

/** Light by day, dark by night, like the sky over that clock. */
function Face({ wall }: { wall: Wall }) {
  const night = wall.hour < 6 || wall.hour >= 18;
  const [paper, ink, soft] = night ? ["#22252b", "#f4f4f2", "#8b9099"] : ["#fdfdfb", "#1d1f23", "#8a8c92"];
  const minutes = wall.minute + wall.second / 60;
  const turn = (degrees: number) => `rotate(${degrees} 100 100)`;
  return (
    <svg viewBox="0 0 200 200" className="w-[168px] max-w-full" aria-hidden="true">
      <circle cx="100" cy="100" r="98" fill={paper} stroke={night ? "#4a4f58" : "#c9cbcf"} strokeWidth="1.5" />
      {Array.from({ length: 60 }, (_, i) => (
        <path key={i} d={i % 5 ? "M100 7v4" : "M100 7v8"} stroke={i % 5 ? soft : ink} strokeWidth={i % 5 ? 1.2 : 2.2} strokeLinecap="round" transform={turn(i * 6)} />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * Math.PI) / 6;
        return (
          <text key={i} x={(100 + 71 * Math.sin(a)).toFixed(2)} y={(100 - 71 * Math.cos(a) + 6.2).toFixed(2)} textAnchor="middle" fontSize="17" fontWeight="500" fill={ink}>
            {i + 1}
          </text>
        );
      })}
      <path d="M100 108V54" stroke={ink} strokeWidth="6.5" strokeLinecap="round" transform={turn((wall.hour % 12) * 30 + minutes / 2)} />
      <path d="M100 110V28" stroke={ink} strokeWidth="4.5" strokeLinecap="round" transform={turn(minutes * 6)} />
      <g transform={turn(wall.second * 6)}>
        <path d="M100 118V22" stroke="#e2452f" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="100" cy="100" r="4.5" fill="#e2452f" />
      </g>
      <circle cx="100" cy="100" r="1.6" fill={paper} />
    </svg>
  );
}
