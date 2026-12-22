"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/content";
import { useJson } from "@/lib/use-json";
import { hourText } from "@/lib/time";
import { describe, toFahrenheit, type Forecast, type Sky } from "@/lib/weather";
import { SkyIcon } from "../icons/weather";
import { useWindow } from "../system/window-context";
import { Button } from "../ui/bits";
import { Swipe } from "../ui/swipe";
import { Segments } from "../ui/panes";

/** One flat color for each sky. White text passes AA on all of them. */
const SKIES: Record<Sky, { day: string; night: string }> = {
  clear: { day: "#1f62a8", night: "#14233c" },
  partly: { day: "#2f618e", night: "#1a2a41" },
  cloudy: { day: "#465a6d", night: "#26313e" },
  fog: { day: "#53606a", night: "#2b3239" },
  rain: { day: "#3a4f62", night: "#202b38" },
  storm: { day: "#333d4d", night: "#1b222c" },
  snow: { day: "#4b6278", night: "#273443" },
};

const clock = (iso: string) => {
  const [h, m] = iso.slice(11).split(":").map(Number);
  return hourText(h + (m || 0) / 60);
};
const weekday = (date: string) => new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export default function Weather() {
  const { setTitle, shell } = useWindow();
  const { data, failed, retry } = useJson<Forecast>("/api/weather");
  const [unit, setUnit] = useState<"c" | "f">("c");
  const show = (celsius: number) => `${unit === "c" ? celsius : toFahrenheit(celsius)}°`;
  const { city } = site.profile;

  useEffect(() => setTitle(`Weather in ${city}`), [setTitle, city]);

  const now = data && describe(data.now.code, data.now.day);
  const color = now ? SKIES[now.sky][data.now.day ? "day" : "night"] : SKIES.cloudy.day;

  return (
    <div data-theme="dark" className="flex h-full flex-col text-white transition-colors duration-300" style={{ background: color, ["--label-2" as string]: "rgb(255 255 255 / .86)", ["--label-3" as string]: "rgb(255 255 255 / .8)", ["--hairline" as string]: "rgb(255 255 255 / .2)" }}>
      {/* On a phone the sky reaches behind the clock and the home bar. */}
      {shell === "phone" && <div aria-hidden="true" className="fixed inset-0 -z-10 transition-colors duration-300" style={{ background: color }} />}
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center justify-end pr-3">
        <Segments
          label="Temperature unit"
          value={unit}
          onChange={setUnit}
          options={[
            { value: "c", label: "°C" },
            { value: "f", label: "°F" },
          ]}
        />
      </div>
      {!data || !now ? (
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
      ) : (
        <div className="scroll min-h-0 flex-1 px-5 pb-5" tabIndex={0} role="region" aria-label={`Weather in ${city}`}>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">{city}</h2>
              <p className="tnum -ml-1 text-[76px] font-light leading-[80px] tracking-[-0.03em]">{show(data.now.temp)}</p>
              <p className="text-base">{now.text}</p>
              {data.days[0] && (
                <p className="tnum text-label-2">
                  High {show(data.days[0].high)}, low {show(data.days[0].low)}
                </p>
              )}
            </div>
            <span className="mb-6 mr-1">
              <SkyIcon sky={now.sky} day={data.now.day} size={92} />
            </span>
          </div>

          <h3 className="sr-only">Next hours</h3>
          <Swipe label="Next hours" className="-mx-5 mt-5 border-y border-line" row="px-4 py-3">
            {data.hours.map((h, i) => {
              const d = describe(h.code, h.day);
              return (
                <li key={h.time} className="tnum flex min-w-[54px] flex-1 flex-col items-center gap-1 text-center">
                  <span className="text-xs">{i ? clock(h.time) : "Now"}</span>
                  <SkyIcon sky={d.sky} day={h.day} size={28} />
                  <span className="sr-only">{d.text}</span>
                  <span className="font-medium">{show(h.temp)}</span>
                  <span className="text-2xs text-label-2">{h.rain >= 10 ? `${h.rain}%` : <span className="sr-only">Rain unlikely</span>}</span>
                </li>
              );
            })}
          </Swipe>

          <h3 className="sr-only">This week</h3>
          <Week days={data.days} show={show} />

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4">
            {[
              ["Feels like", show(data.now.feels)],
              ["Humidity", `${data.now.humidity}%`],
              ["Wind", `${data.now.wind} km/h`],
              data.now.day ? ["Sunset", clock(data.days[0].sunset)] : ["Sunrise", clock((data.days[1] ?? data.days[0]).sunrise)],
            ].map(([term, value]) => (
              <div key={term}>
                <dt className="text-xs text-label-2">{term}</dt>
                <dd className="tnum text-lg font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-label-2">
            Read at {clock(data.at)} in {city}. Weather data by{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              Open-Meteo.com<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      )}
    </div>
  );
}

function Week({ days, show }: { days: Forecast["days"]; show: (celsius: number) => string }) {
  const low = Math.min(...days.map((d) => d.low));
  const span = Math.max(1, Math.max(...days.map((d) => d.high)) - low);
  return (
    <ul className="py-2">
      {days.map((d, i) => {
        const sky = describe(d.code);
        return (
          <li key={d.date} className="tnum flex min-h-[34px] items-center gap-2">
            <span className="w-[46px]">{i ? weekday(d.date) : "Today"}</span>
            <SkyIcon sky={sky.sky} day size={24} />
            <span className="sr-only">{sky.text}, </span>
            <span className="w-[36px] text-xs text-label-2">{d.rain >= 10 ? <><span className="sr-only">rain </span>{d.rain}%</> : ""}</span>
            <span className="w-[32px] text-right text-label-2">
              <span className="sr-only">low </span>
              {show(d.low)}
            </span>
            <span aria-hidden="true" className="relative mx-1 h-[4px] flex-1 rounded-full bg-white/25">
              <span className="absolute inset-y-0 rounded-full bg-[#ffd98a]" style={{ left: `${((d.low - low) / span) * 100}%`, right: `${100 - ((d.high - low) / span) * 100}%` }} />
            </span>
            <span className="w-[32px] text-right">
              <span className="sr-only">high </span>
              {show(d.high)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
