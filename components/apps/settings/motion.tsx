"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { useCalm, useMedia } from "@/lib/hooks";
import { useSettings, type SettingsState } from "@/lib/store/settings";
import { AppIcon } from "../../icons/app-icons";
import { Button } from "../../ui/bits";
import { stage } from "./parts";

type Choice = SettingsState["motion"];

export function MotionPage() {
  const s = useSettings();
  const device = useMedia("(prefers-reduced-motion: reduce)");
  const [turn, setTurn] = useState(0);
  const options: { id: Choice; name: string; note: string }[] = [
    { id: "auto", name: "Follow my device", note: device ? "Your device asks for reduced motion" : "Your device allows full motion" },
    { id: "full", name: "Full", note: "Windows grow, warp and spring" },
    { id: "reduced", name: "Reduced", note: "Everything fades instead of moving" },
  ];
  return (
    <>
      <Graph key={turn} auto={turn > 0} onPlay={() => setTurn((t) => t + 1)} />
      <div role="radiogroup" aria-label="Motion" className="grid grid-cols-[repeat(auto-fit,minmax(168px,1fr))] gap-3">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={s.motion === o.id}
            onClick={() => {
              s.set({ motion: o.id });
              setTurn((t) => t + 1);
            }}
            className="group overflow-hidden rounded-[14px] bg-window-2 text-left shadow-[inset_0_0_0_0.5px_var(--hairline)] outline-accent-text aria-checked:outline aria-checked:outline-[2.5px] aria-checked:-outline-offset-1"
          >
            <span className="block h-[92px] border-b border-line bg-fill"><Frames kind={o.id === "auto" ? (device ? "reduced" : "full") : o.id} device={o.id === "auto"} /></span>
            <span className="block px-3.5 py-2.5">
              <span className="block font-medium">{o.name}</span>
              <span className="block text-xs text-label-2">{o.note}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

/** Four moments of a window opening, laid over each other like onion skin in an animation program. */
function Frames({ kind, device }: { kind: "full" | "reduced"; device: boolean }) {
  const at: [x: number, y: number, w: number, o: number][] =
    kind === "full"
      ? [[27, 72, 16, 0.4], [50, 63, 28, 0.55], [84, 52, 44, 0.75], [140, 43, 72, 1]]
      : [[27, 46, 38, 0.15], [75, 46, 38, 0.35], [123, 46, 38, 0.65], [171, 46, 38, 1]];
  return (
    <svg viewBox="0 0 200 92" className="h-full w-full" aria-hidden="true">
      {device && <path d="M44 8h112a5 5 0 0 1 5 5v64H39V13a5 5 0 0 1 5-5ZM30 77h140v3a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4Z" fill="var(--fill)" stroke="var(--label-3)" strokeOpacity=".5" />}
      <g transform={device ? "translate(24 5) scale(.76)" : undefined}>
        {kind === "full" && <path d="M27 72C52 66 84 54 140 43" fill="none" stroke="var(--accent-text)" strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />}
        {at.map(([x, y, w, o], i) => {
          const h = w * 0.62;
          const last = i === at.length - 1;
          return (
            <g key={i} opacity={o}>
              <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w * 0.09} fill="var(--window)" stroke="var(--accent-text)" strokeWidth={last ? 1.6 : 1.2} />
              <path d={[1, 2, 3].map((n) => `M${x - w / 2 + n * w * 0.08} ${y - h / 2 + w * 0.08}h.01`).join("")} stroke="var(--accent-text)" strokeWidth={w * 0.045} strokeLinecap="round" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

const W = 420;
const H = 172;
const TIME = 1.1;
/** A spring that goes a little too far and comes back, or a plain fade. */
const spring = (t: number) => 1 - Math.exp(-6.2 * t) * (Math.cos(10.5 * t) + 0.59 * Math.sin(10.5 * t));
const fade = (t: number) => Math.min(1, 1 - (1 - Math.min(1, t / 0.32)) ** 2);
const place = (t: number, v: number) => [24 + (t / TIME) * (W - 48), H - 34 - v * (H - 74)] as const;

/** The movement as a curve, the way it looks in an editing program. */
function Graph({ auto, onPlay }: { auto: boolean; onPlay: () => void }) {
  const calm = useCalm();
  const time = useMotionValue(0);
  const move = calm ? fade : spring;
  const cx = useTransform(time, (t) => place(t, 0)[0]);
  const cy = useTransform(time, (t) => place(t, move(t))[1]);
  const y = useTransform(time, (t) => (calm ? 0 : (1 - spring(t)) * 78));
  const opacity = useTransform(time, (t) => (calm ? fade(t) : 1));
  const scale = useTransform(time, (t) => (calm ? 1 : 0.5 + spring(t) * 0.5));
  const path = Array.from({ length: 90 }, (_, i) => (i / 89) * TIME).map((t, i) => `${i ? "L" : "M"}${place(t, move(t)).map((n) => n.toFixed(1)).join(" ")}`).join("");

  useEffect(() => {
    const run = animate(time, TIME, { duration: TIME * 1.5, ease: "linear", delay: auto ? 0.05 : 0.5 });
    return () => run.stop();
  }, [auto, time]);
  return (
    <div data-theme="dark" className={`flex flex-wrap bg-[#15171a] text-label ${stage}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[260px] flex-1" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${24 + (i / 6) * (W - 48)} 14V${H - 24}`} stroke="#fff" strokeOpacity=".07" />)}
        {[0, 0.5, 1].map((v) => <path key={v} d={`M24 ${place(0, v)[1]}H${W - 24}`} stroke="#fff" strokeOpacity={v === 1 ? 0.22 : 0.09} strokeDasharray={v === 1 ? "4 4" : undefined} />)}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => <text key={t} x={place(t, 0)[0]} y={H - 9} fontSize="9.5" fill="#fff" fillOpacity=".6" textAnchor="middle" className="tnum">{t}s</text>)}
        <path d={path} fill="none" stroke="#6cb8ff" strokeWidth="2.2" strokeLinejoin="round" />
        <motion.line x1={cx} x2={cx} y1="14" y2={H - 24} stroke="#ffb648" strokeWidth="1.2" />
        <motion.circle cx={cx} cy={cy} r="5" fill="#15171a" stroke="#ffb648" strokeWidth="2.2" />
      </svg>
      <div className="flex w-[150px] flex-none flex-col items-center justify-between py-4 pr-3 phone:w-full phone:flex-row phone:px-5 phone:pt-0">
        <motion.span style={{ y, opacity, scale }} className="block phone:!translate-y-0"><AppIcon id="photos" size={72} /></motion.span>
        <Button glyph="play" onClick={onPlay}>Play it</Button>
      </div>
    </div>
  );
}
