"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { hardPeaks, isShake, SHAKE } from "@/lib/rules";

const motions = {
  Walking: { size: 5, beats: 1.9, turn: 1.4, rough: 0.5 },
  Running: { size: 16, beats: 2.7, turn: 3.1, rough: 0.34 },
  Waving: { size: 12.5, beats: 1.6, turn: 6.2, rough: 0.25 },
  Shaking: { size: 29, beats: 3.6, turn: 9.4, rough: 0.2 },
} as const;
type Motion = keyof typeof motions;

const RATE = 50;
const N = Math.round(SHAKE.window * RATE);
const W = 560;
const H = 250;
const TOP = 40;
const x = (i: number) => (i / N) * W;
const y = (a: number) => H - (a / TOP) * H;

/** What an accelerometer on a wrist might read, made up from a beat and some roughness. */
function readings({ size, beats, rough }: (typeof motions)[Motion]) {
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / RATE;
    const beat = Math.abs(Math.sin(Math.PI * beats * t)) ** 1.6;
    return size * (beat * (1 - rough * (0.5 + 0.5 * Math.sin(t * 5.3 + size))) + 0.05 * (1 + Math.sin(t * 41)));
  });
}

/** Four ways to move a wrist, judged by the watch app's own rule. */
export function ShakeFigure() {
  const calm = useCalm();
  const [motion, setMotion] = useState<Motion>("Running");
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(N);
  const all = useMemo(() => readings(motions[motion]), [motion]);
  const frame = useRef(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (calm || !run) return;
    const start = performance.now();
    const tick = (now: number) => {
      const i = Math.min(N, Math.round(((now - start) / 1000) * RATE));
      setDone(i);
      if (i < N) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [run, calm]);

  const seen = all.slice(0, done + 1);
  const peaks = hardPeaks(seen);
  const { turn } = motions[motion];
  const sos = isShake(seen, turn);
  const finished = done >= N;

  return (
    <div ref={box}>
      <div role="group" aria-label="Move the wrist" className="flex flex-wrap gap-2">
        {(Object.keys(motions) as Motion[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={motion === name}
            onClick={() => {
              setMotion(name);
              setDone(calm ? N : 0);
              setRun((n) => n + 1);
            }}
            className="min-h-[38px] rounded-full bg-[var(--pc)] px-4 text-sm font-bold aria-pressed:bg-[var(--pi)] aria-pressed:text-[var(--pb)] phone:min-h-[46px] tablet:min-h-[44px]"
          >
            {name}
          </button>
        ))}
      </div>
      <div className="relative mt-5">
        <svg viewBox={`-2 -14 ${W + 4} ${H + 18}`} className="block w-full overflow-visible" role="img" aria-label={`${motion}: ${peaks.length} hard peaks in 2.5 seconds`}>
          {[0, 10, 30].map((a) => <path key={a} d={`M0 ${y(a)}H${W}`} stroke="var(--pl)" strokeWidth="1.2" />)}
          <path d={`M0 ${y(SHAKE.peak)}H${W}`} stroke="#b42318" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" className="dark:stroke-[#ff8a7d]" />
          <text x={W} y={y(SHAKE.peak) - 9} textAnchor="end" fontSize="14" fontWeight="700" className="fill-[#b42318] dark:fill-[#ff8a7d]">Hard enough: 20 m/s²</text>
          <path d={seen.map((a, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(a).toFixed(1)}`).join("")} fill="none" stroke="var(--pi)" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
          {peaks.map((i) => <circle key={i} cx={x(i)} cy={y(seen[i])} r="8" fill="#b42318" stroke="var(--pb)" strokeWidth="3.5" />)}
        </svg>
      </div>
      <div aria-live="polite" className="mt-5 grid grid-cols-3 gap-4 border-t border-[var(--pl)] pt-4">
        <Reading label="Hard peaks" value={`${peaks.length} of ${SHAKE.peaks}`} ok={peaks.length >= SHAKE.peaks} />
        <Reading label="Wrist turning" value={turn >= SHAKE.turn ? "Yes" : "No"} ok={turn >= SHAKE.turn} />
        <Reading label="Counts as SOS" value={sos ? "Yes" : finished ? "No" : "Listening"} ok={sos} />
      </div>
    </div>
  );
}

function Reading({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <p>
      <span className="block text-sm text-[var(--pm)]">{label}</span>
      <span className={`tnum block text-xl font-extrabold tracking-[-0.02em] ${ok ? "text-[#b42318] dark:text-[#ff8a7d]" : ""}`}>{value}</span>
    </p>
  );
}
