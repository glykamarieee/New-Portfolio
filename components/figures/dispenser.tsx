"use client";

import { useState } from "react";
import { fillLevel, type Level } from "@/lib/rules";
import { Slider } from "../ui/bits";
import { FigureFrame } from "./frame";

const BOTTLE = 60;
const FULL = 500;
const words: Record<Level, { label: string; tone: string }> = {
  empty: { label: "Refill now", tone: "text-bad" },
  half: { label: "Running low", tone: "text-warn" },
  full: { label: "Healthy", tone: "text-good" },
};

/** Change the weight on the scale and see what the dashboard would show. */
export function DispenserFigure() {
  const [weight, setWeight] = useState(214);
  const { percent, level } = fillLevel(weight, BOTTLE, FULL);
  const top = 212 - (percent / 100) * 128;

  return (
    <FigureFrame
      caption="A working model of the level calculation, using the thresholds from the project's server code. The empty bottle weighs 60 g and a full one 500 g."
      result={
        <div aria-live="polite" className="flex items-end justify-between gap-4">
          <p>
            <span className="block text-xs text-label-2">The dashboard shows</span>
            <span className={`text-base font-semibold ${words[level].tone}`}>{words[level].label}</span>
          </p>
          <p className="tnum text-2xl font-semibold">{percent}%</p>
        </div>
      }
      controls={
        <label className="block">
          <span className="flex justify-between">
            <span>Weight on the scale</span>
            <span className="tnum text-label-2">{weight} g</span>
          </span>
          <Slider label="Weight on the scale" value={weight} min={BOTTLE} max={FULL} step={2} text={`${weight} grams`} onChange={setWeight} />
        </label>
      }
    >
      <svg viewBox="0 0 380 270" className="block w-full bg-window-2" role="img" aria-label={`Soap bottle on a scale, ${percent} percent full`}>
        <defs>
          <clipPath id="bottle">
            <path d="M146 96q0-14 14-14h60q14 0 14 14v104q0 14-14 14h-60q-14 0-14-14z" />
          </clipPath>
        </defs>
        <rect y="238" width="380" height="32" fill="var(--fill)" />
        <path d="M181 82V58h18v24z" fill="var(--label-3)" />
        <path d="M172 48h44q10 0 14 9l3 8h-10l-3-5h-48q-6 0-6-6t6-6z" fill="var(--label-2)" />
        <g clipPath="url(#bottle)">
          <rect x="140" y="80" width="100" height="140" fill="var(--window)" />
          <g style={{ transform: `translateY(${top - 84}px)`, transition: "transform .25s var(--ease-out-soft)" }}>
            <path d="M140 84q12-5 25 0t25 0 25 0 25 0v150H140z" fill="#1d6b45" fillOpacity=".82" />
          </g>
        </g>
        <path d="M146 96q0-14 14-14h60q14 0 14 14v104q0 14-14 14h-60q-14 0-14-14z" fill="none" stroke="var(--label-3)" strokeWidth="2" />
        <path d="M154 100v92" stroke="#fff" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
        <rect x="118" y="215" width="144" height="8" rx="3" fill="var(--label-2)" />
        <path d="M108 224h164l8 15H100z" fill="var(--label)" />
        <rect x="164" y="227.500" width="52" height="9" rx="2" fill="#0d3a26" />
        <text x="190" y="235.200" textAnchor="middle" fontSize="8" fontWeight="600" fill="#9df5c4" className="tnum">
          {weight} g
        </text>
      </svg>
    </FigureFrame>
  );
}
