"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { useUI } from "@/lib/store/ui";

// Letters move one by one, so the kerning the font would apply between them is
// added back by hand (in em, measured from the font).
const WORD: [string, number][] = [
  ["p", 0], ["o", 0.031], ["r", 0], ["t", -0.041], ["f", 0], ["o", -0.02], ["l", 0], ["i", 0.005], ["o", 0], [".", -0.031],
];

const REACH = 300;
const FAR = -9999;

export function Hero() {
  const calm = useCalm();
  const ready = useUI((s) => s.phase === "ready");
  const x = useMotionValue(FAR);
  const y = useMotionValue(FAR);

  useEffect(() => {
    if (calm || !window.matchMedia("(hover: hover)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const leave = () => {
      x.set(FAR);
      y.set(FAR);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [calm, x, y]);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-[44%] flex -translate-y-1/2 flex-col items-center text-center text-ink">
      <h1 className="flex flex-col items-center">
        <span className="sr-only">Welcome to my portfolio. </span>
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={{ duration: 0.35 }}
          className="text-[clamp(17px,1.65vw,25px)] leading-none tracking-[-0.012em]"
        >
          welcome to my
        </motion.span>
        <span
          aria-hidden="true"
          className="mt-[0.02em] whitespace-nowrap font-hero text-[clamp(76px,min(14vw,29vh),250px)] italic leading-[1.16] tracking-[-0.012em]"
        >
          {WORD.map(([char, kern], i) => (
            <Letter key={i} char={char} kern={kern} index={i} x={x} y={y} ready={ready} calm={calm} />
          ))}
        </span>
      </h1>
      <motion.p
        initial={false}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.4, delay: ready && !calm ? 0.35 : 0 }}
        className="mt-1 text-[clamp(13px,1.05vw,15px)] leading-snug text-[var(--ink-2)]"
      >
        {site.profile.name}, {site.profile.role.toLowerCase()}
      </motion.p>
    </header>
  );
}

function Letter({
  char, kern, index, x, y, ready, calm,
}: {
  char: string;
  kern: number;
  index: number;
  x: MotionValue<number>;
  y: MotionValue<number>;
  ready: boolean;
  calm: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const home = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const measure = () => {
      const r = ref.current?.getBoundingClientRect();
      if (r) home.current = { x: r.left + r.width / 2, y: r.top + r.height * 0.55 };
    };
    measure();
    void document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Close letters part around the cursor like grass around a hand.
  const pull = (axis: "lift" | "lean") => ([px, py]: number[]) => {
    const dx = home.current.x - px;
    const near = Math.max(0, 1 - Math.hypot(dx, (home.current.y - py) * 1.15) / REACH);
    if (near === 0) return 0;
    const force = near * near * (3 - 2 * near);
    return axis === "lift" ? -13 * force : Math.max(-1, Math.min(1, dx / 90)) * 8 * force;
  };
  const spring = { stiffness: 210, damping: 15, mass: 0.55 };
  const lift = useSpring(useTransform([x, y], pull("lift")), spring);
  const lean = useSpring(useTransform([x, y], pull("lean")), spring);

  return (
    <span ref={ref} className="inline-block" style={{ marginLeft: `${kern}em` }}>
      <motion.span
        className="inline-block will-change-transform"
        initial={false}
        animate={{ opacity: ready ? 1 : 0, y: ready || calm ? "0em" : "0.16em" }}
        transition={
          calm || !ready ? { duration: 0.25 } : { type: "spring", stiffness: 170, damping: 19, delay: 0.05 + index * 0.032 }
        }
      >
        <motion.span className="inline-block" style={calm ? undefined : { y: lift, rotate: lean, transformOrigin: "50% 78%" }}>
          {char}
        </motion.span>
      </motion.span>
    </span>
  );
}
