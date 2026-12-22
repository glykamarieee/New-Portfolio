"use client";

import { useRef, useState } from "react";
import { insideZone, slackFor } from "@/lib/rules";
import { Slider } from "../ui/bits";

const RADIUS = 100;
/** Drawing units per metre. */
const K = 0.72;
const W = 520;
const H = 400;
const CX = 238;
const CY = 218;

/**
 * Drag Mia, change the accuracy, and watch when an alert goes out. It looks like
 * the map in the app and uses the rule from its database.
 */
export function SafeZoneFigure() {
  const svg = useRef<SVGSVGElement>(null);
  const [state, setState] = useState({ x: 118, y: -52, accuracy: 100, inside: true });
  const { x, y, accuracy, inside } = state;
  const distance = Math.round(Math.hypot(x, y));
  const slack = slackFor(accuracy);
  const simple = distance <= RADIUS;

  const update = (next: Partial<typeof state>) =>
    setState((s) => {
      const merged = { ...s, ...next };
      merged.x = Math.max(-300, Math.min(360, merged.x));
      merged.y = Math.max(-190, Math.min(230, merged.y));
      merged.inside = insideZone(s.inside, Math.hypot(merged.x, merged.y), RADIUS, merged.accuracy);
      return merged;
    });

  const follow = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    const scale = W / box.width;
    update({ x: ((e.clientX - box.left) * scale - CX) / K, y: ((e.clientY - box.top) * scale - CY) / K });
  };

  return (
    <figure>
      <div className="relative overflow-hidden rounded-[30px] shadow-[0_24px_50px_-28px_rgb(8_30_18/.6)]">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="zone-map block w-full touch-none" role="group" aria-label={`A safe zone around home. Mia is ${distance} metres from the center.`}>
          <rect width={W} height={H} fill="var(--land)" />
          <path d="M340 400c10-60 60-84 104-96s60-30 76-44v140Z" fill="var(--water)" />
          <g fill="none" strokeLinecap="round">
            <g stroke="var(--road-edge)">
              <path strokeWidth="17" d="M-20 330C90 262 190 210 300 130S450 30 540-20" />
              <path strokeWidth="10" d="M-20 90c110 20 210 70 300 150s130 130 210 180M120-20c14 90 34 190 92 270s70 110 80 170M330-20c0 80 26 150 80 210s90 70 130 84M-20 230c70-14 120-40 170-84M60 420c20-70 60-110 120-150" />
            </g>
            <path stroke="var(--road-main)" strokeWidth="13" d="M-20 330C90 262 190 210 300 130S450 30 540-20" />
            <path stroke="var(--road)" strokeWidth="7" d="M-20 90c110 20 210 70 300 150s130 130 210 180M120-20c14 90 34 190 92 270s70 110 80 170M330-20c0 80 26 150 80 210s90 70 130 84M-20 230c70-14 120-40 170-84M60 420c20-70 60-110 120-150" />
          </g>
          <circle cx={CX} cy={CY} r={(RADIUS + slack) * K} fill="none" stroke="#15803d" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
          <circle cx={CX} cy={CY} r={RADIUS * K} fill="#f2a93b" fillOpacity=".17" stroke="#ec9a22" strokeWidth="2.5" />
          <circle cx={CX} cy={CY} r="9" fill="#ec9a22" stroke="#fff" strokeWidth="3" />
          <g>
            <rect x={CX - 29} y={CY + 16} width="58" height="24" rx="12" fill="#fff" />
            <text x={CX} y={CY + 32.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#101312">Home</text>
          </g>
          <circle cx={CX + x * K} cy={CY + y * K} r={Math.max(26, accuracy * K)} fill={inside ? "#22b35e" : "#b42318"} fillOpacity=".13" stroke={inside ? "#15803d" : "#b42318"} strokeOpacity=".35" />
          <g
            role="slider"
            tabIndex={0}
            aria-label="Mia's reported position. Use the arrow keys to move it."
            aria-valuemin={0}
            aria-valuemax={400}
            aria-valuenow={distance}
            aria-valuetext={`${distance} metres from home. ${inside ? "Inside Home" : "Left Home"}.`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              follow(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && follow(e)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
              if (!step) return;
              e.preventDefault();
              update({ x: x + step[0], y: y + step[1] });
            }}
            className="cursor-grab outline-offset-4 active:cursor-grabbing"
            transform={`translate(${CX + x * K} ${CY + y * K})`}
          >
            <circle r="30" fill="transparent" />
            <circle r="23" fill="#fff" />
            <circle r="19.5" fill={inside ? "#15803d" : "#b42318"} />
            <text textAnchor="middle" y="5.2" fontSize="14.5" fontWeight="800" fill="#fff">MS</text>
          </g>
        </svg>
        <div aria-live="polite" className="absolute left-4 right-4 top-4 flex items-center gap-3 rounded-[20px] bg-[#0d2a1e] p-3 text-white @3xl:right-auto @3xl:min-w-[300px]">
          <span className={`grid size-[42px] flex-none place-items-center rounded-[13px] transition-colors ${inside ? "bg-[#15803d]" : "bg-[#b42318]"}`}>
            <svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path d="M12 2.2 4 5.2v6.1c0 5 3.4 8.7 8 10.5 4.6-1.8 8-5.5 8-10.5V5.2Z" fill="#fff" />{inside ? <path d="m8.3 12 2.7 2.7 4.9-5.2" fill="none" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M12 7.8v4.6M12 15.6v.1" fill="none" stroke="#b42318" strokeWidth="2.4" strokeLinecap="round" />}</svg>
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-base font-extrabold">{inside ? "Inside Home" : "Left Home"}</span>
            <span className="block text-xs font-medium text-white/80">{inside ? (simple ? "Mia is where she should be" : "Too close to call, so nobody is worried") : "Far enough out to be sure"}</span>
          </span>
        </div>
      </div>
      <div className="mt-5 grid items-end gap-5 @3xl:grid-cols-[1fr_auto]">
        <label className="block text-sm font-medium">
          <span className="flex justify-between gap-3">
            <span>How far off the reading may be</span>
            <span className="tnum font-bold">{accuracy} m</span>
          </span>
          <Slider label="How far off the reading may be" value={accuracy} min={5} max={250} step={5} text={`${accuracy} metres`} onChange={(v) => update({ accuracy: v })} />
        </label>
        <p className="text-sm font-medium text-[var(--pm)]">
          A simple check would say <b className={`font-extrabold ${simple ? "text-[var(--pa)]" : "text-bad"}`}>{simple ? "at home" : "left home"}</b>
        </p>
      </div>
      <figcaption className="mt-3 text-xs leading-[1.5] text-[var(--pm)]">Drag MS around. The solid circle is the zone, and the dotted one adds the margin of error. Same rule as the project&apos;s database, on a drawn map.</figcaption>
    </figure>
  );
}
