"use client";

import { useRef, useState } from "react";
import { insideZone, slackFor } from "@/lib/rules";
import { Slider } from "../ui/bits";
import { FigureFrame } from "./frame";

const RADIUS = 100;
/** Drawing units per metre. */
const K = 0.62;
const W = 380;
const H = 300;
const CX = W / 2;
const CY = H / 2;

/** Drag the child, change the accuracy, and watch when an alert goes out. */
export function SafeZoneFigure() {
  const svg = useRef<SVGSVGElement>(null);
  const [state, setState] = useState({ x: 118, y: -62, accuracy: 100, inside: true });
  const { x, y, accuracy, inside } = state;
  const distance = Math.round(Math.hypot(x, y));
  const slack = slackFor(accuracy);
  const simple = distance <= RADIUS;

  const update = (next: Partial<typeof state>) =>
    setState((s) => {
      const merged = { ...s, ...next };
      merged.x = Math.max(-280, Math.min(280, merged.x));
      merged.y = Math.max(-215, Math.min(215, merged.y));
      merged.inside = insideZone(s.inside, Math.hypot(merged.x, merged.y), RADIUS, merged.accuracy);
      return merged;
    });

  const follow = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    const scale = W / box.width;
    update({ x: ((e.clientX - box.left) * scale - CX) / K, y: ((e.clientY - box.top) * scale - CY) / K });
  };

  return (
    <FigureFrame
      caption="A working model of the safe-zone check, using the rule from the project's database code. It is a demonstration, not a screenshot."
      controls={
        <label className="block">
          <span className="flex justify-between">
            <span>How far off the reading may be</span>
            <span className="tnum text-label-2">{accuracy} m</span>
          </span>
          <Slider label="How far off the reading may be" value={accuracy} min={5} max={250} step={5} text={`${accuracy} metres`} onChange={(v) => update({ accuracy: v })} />
        </label>
      }
      result={
        <div aria-live="polite" className="grid grid-cols-2 gap-3">
          <Verdict title="SafeTrack says" ok={inside} text={inside ? "At home" : "Left home"} />
          <Verdict title="A simple check says" ok={simple} text={simple ? "At home" : "Left home"} />
        </div>
      }
    >
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block w-full touch-none" role="group" aria-label={`Safe zone around home. The child is ${distance} metres from the center.`}>
        <defs>
          <pattern id="blocks" width="76" height="60" patternUnits="userSpaceOnUse" patternTransform="translate(14 0)">
            <rect x="7" y="7" width="62" height="46" rx="3" fill="var(--fill)" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="var(--window-2)" />
        <rect width={W} height={H} fill="url(#blocks)" />
        <circle cx={CX} cy={CY} r={(RADIUS + slack) * K} fill="none" stroke="var(--accent-text)" strokeOpacity=".7" strokeDasharray="3 5" />
        <circle cx={CX} cy={CY} r={RADIUS * K} fill="var(--accent-soft)" stroke="var(--accent-text)" strokeWidth="1.500" />
        <path d={`M${CX - 11} ${CY + 1}l11-10 11 10v11h-7v-7h-8v7h-7z`} fill="var(--accent-text)" />
        <circle cx={CX + x * K} cy={CY + y * K} r={Math.max(9, accuracy * K)} fill="var(--label)" fillOpacity=".05" stroke="var(--label)" strokeOpacity=".18" />
        <g
          role="slider"
          tabIndex={0}
          aria-label="The child's reported position. Use the arrow keys to move it."
          aria-valuemin={0}
          aria-valuemax={350}
          aria-valuenow={distance}
          aria-valuetext={`${distance} metres from home. ${inside ? "At home" : "Left home"}.`}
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
          className="cursor-grab active:cursor-grabbing"
        >
          <circle cx={CX + x * K} cy={CY + y * K} r="24" fill="transparent" />
          <circle cx={CX + x * K} cy={CY + y * K} r="11" fill={inside ? "#1c7d3a" : "#c02525"} stroke="#fff" strokeWidth="2.500" />
          <circle cx={CX + x * K} cy={CY + y * K - 2.6} r="2.800" fill="#fff" />
          <path d={`M${CX + x * K - 5} ${CY + y * K + 5.4}a5 4.600 0 0 1 10 0z`} fill="#fff" />
        </g>
        <text x={CX} y={CY + RADIUS * K + 16} textAnchor="middle" fontSize="11" fill="var(--label-2)">
          Home, {RADIUS} m
        </text>
      </svg>
    </FigureFrame>
  );
}

function Verdict({ title, ok, text }: { title: string; ok: boolean; text: string }) {
  return (
    <p>
      <span className="block text-xs text-label-2">{title}</span>
      <span className={`flex items-center gap-1.5 text-base font-semibold ${ok ? "text-good" : "text-bad"}`}>
        <span className="size-[8px] rounded-full bg-current" aria-hidden="true" />
        {text}
      </span>
    </p>
  );
}
