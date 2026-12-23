"use client";

import { animate, motion, useAnimationFrame, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";

const HITS = [-0.17, 0.17, 0.5, 0.75, 0.92];
const TALL = [1, 0.6, 0.33, 0.12];
const [FLOOR, RISE] = [128, 100];

/** Where a dropped ball is at each moment, and how much it is squashed. */
function ball(t: number) {
  const i = HITS.findIndex((hit, n) => t >= hit && t < (HITS[n + 1] ?? 9));
  const [a, b] = [HITS[i], HITS[i + 1]];
  const s = b ? (t - a) / (b - a) : 0;
  const squash = Math.max(0, 1 - Math.min(...HITS.map((h) => Math.abs(t - h))) / 0.03) * (b ? TALL[i] : 0);
  return { x: 26 + t * 288, y: b ? 4 * TALL[i] * s * (1 - s) * RISE : 0, squash };
}
const PATH = Array.from({ length: 121 }, (_, i) => ball(i / 120)).map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${(FLOOR - 11 - y).toFixed(1)}`).join("");
const GHOSTS = Array.from({ length: 25 }, (_, i) => ball(i / 24));
const KEYS = [0, 0.17, 0.335, 0.5, 0.625, 0.75, 0.835, 0.92];

/** A bouncing ball, its path, and the keyframes under it. */
export function Keyframes() {
  const calm = useCalm();
  const t = useMotionValue(0.41);
  const held = useRef(false);
  useAnimationFrame((_, delta) => {
    if (!calm && !held.current) t.set((t.get() + delta / 2600) % 1.12);
  });
  const now = useTransform(t, (v) => Math.min(1, v));
  const x = useTransform(now, (v) => ball(v).x);
  const y = useTransform(now, (v) => FLOOR - 11 - ball(v).y);
  const scaleX = useTransform(now, (v) => 1 + ball(v).squash * 0.34);
  const scaleY = useTransform(now, (v) => 1 - ball(v).squash * 0.38);
  const head = useTransform(now, (v) => 26 + v * 288);
  const scrub = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    held.current = true;
    t.set(Math.min(1, Math.max(0, (((e.clientX - box.left) / box.width) * 340 - 26) / 288)));
  };
  return (
    <svg viewBox="0 0 340 212" role="img" aria-label="A bouncing ball with its path and keyframes" className="block size-full touch-pan-y cursor-ew-resize bg-[#1c1d21]" onPointerMove={scrub} onPointerLeave={() => (held.current = false)}>
      <path d={`M0 ${FLOOR}H340V146H0Z`} fill="#26282d" />
      <path d={PATH} fill="none" stroke="#7f8a96" strokeWidth="1" strokeDasharray="1.5 3.5" strokeLinecap="round" />
      {GHOSTS.map((g, i) => <circle key={i} cx={g.x} cy={FLOOR - 11 - g.y} r="11" fill="none" stroke="#f2a63b" strokeOpacity=".2" />)}
      <motion.g style={{ x, y, scaleX, scaleY, originX: "50%", originY: "100%" }}>
        <circle r="11" fill="#f2a63b" />
        <path d="M-7-4a8 8 0 0 1 6-4" stroke="#ffe2ad" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </motion.g>
      <path d="M0 146H340V212H0Z" fill="#17181b" />
      {Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${26 + i * 12} ${i % 6 ? 153 : 150}V158`} stroke="#5d6570" strokeWidth="1" />)}
      <rect x="26" y="164" width="288" height="15" rx="2.5" fill="#3f7f83" />
      <path d="M26 192H314" stroke="#363a41" />
      {KEYS.map((k) => <path key={k} d={`M${26 + k * 288} 186.5l5.5 5.5-5.5 5.5-5.5-5.5Z`} fill="#f2c14e" />)}
      <motion.g style={{ x: head }}>
        <path d="M0 152V206" stroke="#4da3ff" strokeWidth="1.5" />
        <path d="M-5.5 147H5.5V152L0 157.5-5.5 152Z" fill="#4da3ff" />
      </motion.g>
    </svg>
  );
}

type Curve = [number, number, number, number];
const BOX = { x: 34, y: 34, w: 118, h: 118 };
const px = (v: number) => BOX.x + v * BOX.w;
const py = (v: number) => BOX.y + BOX.h - v * BOX.h;

/** Two handles bend the curve, and the shape beside it moves to match. */
export function Easing() {
  const calm = useCalm();
  const [curve, setCurve] = useState<Curve>([0.72, -0.18, 0.2, 1.2]);
  const [grabbed, setGrabbed] = useState(-1);
  const go = useMotionValue(calm ? 1 : 0);
  const [x1, y1, x2, y2] = curve;
  useEffect(() => {
    if (calm) return;
    const run = animate(go, [0, 1], { duration: 1.25, ease: [x1, y1, x2, y2], repeat: Infinity, repeatType: "reverse", repeatDelay: 0.4 });
    return () => run.stop();
  }, [calm, go, x1, y1, x2, y2]);
  const y = useTransform(go, (v) => 152 - v * 104);
  const rotate = useTransform(go, (v) => v * 180);
  const rx = useTransform(go, (v) => Math.min(17, Math.max(0, v * 17)));

  const set = (n: number, x: number, y: number) =>
    setCurve((was) => {
      const next = [...was] as Curve;
      next[n * 2] = Math.round(Math.min(1, Math.max(0, x)) * 100) / 100;
      next[n * 2 + 1] = Math.round(Math.min(1.25, Math.max(-0.25, y)) * 100) / 100;
      return next;
    });
  const pull = (e: React.PointerEvent<SVGSVGElement>) => {
    if (grabbed < 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    set(grabbed, (((e.clientX - box.left) / box.width) * 340 - BOX.x) / BOX.w, (BOX.y + BOX.h - ((e.clientY - box.top) / box.height) * 212) / BOX.h);
  };
  const handles = [
    { x: x1, y: y1, from: [0, 0], name: "Start handle" },
    { x: x2, y: y2, from: [1, 1], name: "End handle" },
  ];
  return (
    <svg viewBox="0 0 340 212" className="block size-full bg-[#20242a]" onPointerMove={pull} onPointerUp={() => setGrabbed(-1)} onPointerCancel={() => setGrabbed(-1)}>
      <g stroke="#3a4149">
        {[0, 0.25, 0.5, 0.75, 1].map((v) => <path key={v} d={`M${px(v)} ${py(0)}V${py(1)}M${px(0)} ${py(v)}H${px(1)}`} />)}
      </g>
      <path d={`M${px(0)} ${py(0)}C${px(x1)} ${py(y1)} ${px(x2)} ${py(y2)} ${px(1)} ${py(1)}`} fill="none" stroke="#f4f6f8" strokeWidth="3" strokeLinecap="round" />
      {handles.map((h, n) => (
        <g key={h.name}>
          <path d={`M${px(h.from[0])} ${py(h.from[1])}L${px(h.x)} ${py(h.y)}`} stroke="#5fb8c9" strokeWidth="1.5" />
          <circle
            cx={px(h.x)}
            cy={py(h.y)}
            r="7"
            fill="#5fb8c9"
            stroke="#20242a"
            strokeWidth="2"
            tabIndex={0}
            role="slider"
            aria-label={h.name}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(h.x * 100)}
            aria-valuetext={`${h.x} across, ${h.y} up`}
            className="cursor-grab touch-none outline-offset-2 active:cursor-grabbing"
            onPointerDown={(e) => {
              e.preventDefault();
              (e.target as Element).releasePointerCapture?.(e.pointerId);
              setGrabbed(n);
            }}
            onKeyDown={(e) => {
              const by = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
              if (!by) return;
              e.preventDefault();
              set(n, h.x + by[0], h.y + by[1]);
            }}
          />
        </g>
      ))}
      <text x={BOX.x} y="196" fill="#aeb8c2" fontSize="10.5" className="tnum">{`cubic-bezier(${curve.join(", ")})`}</text>
      <path d="M196 169H316" stroke="#3a4149" />
      <path d="M256 152V48" stroke="#3a4149" strokeDasharray="2 5" strokeLinecap="round" />
      <motion.g style={{ x: 256, y }}>
        <motion.rect x="-17" y="-17" width="34" height="34" rx={rx} fill="#e9694b" style={{ rotate, originX: "50%", originY: "50%" }} />
      </motion.g>
    </svg>
  );
}
