"use client";

import { motion, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { useCalm } from "@/lib/hooks";
import { BUBBLE } from "../../icons/app-icons";

export type Mood = "idle" | "reading" | "thinking" | "writing" | "happy";

const SPRING = { stiffness: 340, damping: 30 };

/**
 * The assistant: a speech bubble with eyes, so nobody takes it for a person.
 * It follows the pointer, reads along while the visitor types and looks up when
 * it has to think.
 */
export function Face({ size, mood = "idle", at = 0, className = "" }: {
  size: number;
  mood?: Mood;
  /** How far along the line the visitor has typed, 0 to 1. */
  at?: number;
  className?: string;
}) {
  const box = useRef<SVGSVGElement>(null);
  const calm = useCalm();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  useEffect(() => {
    if (calm) {
      x.jump(0);
      y.jump(0);
      return;
    }
    if (mood === "thinking") {
      let side = 1;
      const wander = () => {
        x.set(5 * side);
        y.set(-6);
        side = -side;
      };
      wander();
      const timer = setInterval(wander, 850);
      return () => clearInterval(timer);
    }
    if (mood !== "idle") {
      x.set(mood === "reading" ? -6.5 + at * 13 : -5.5);
      y.set(5.5);
      return;
    }
    let frame = 0;
    const follow = ({ clientX, clientY }: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = box.current?.getBoundingClientRect();
        if (!r?.width) return;
        const dx = clientX - r.left - r.width / 2;
        const dy = clientY - r.top - r.height / 2;
        const far = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, far / 200);
        x.set((dx / far) * 8 * reach);
        y.set((dy / far) * 6 * reach);
      });
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", follow);
    };
  }, [calm, mood, at, x, y]);

  return (
    <svg ref={box} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={`flex-none overflow-visible rounded-full shadow-[0_1px_3px_rgb(0_0_0/.18)] ${className}`}>
      <circle cx="50" cy="50" r="50" fill="url(#ico-messages)" />
      <g transform="translate(50 50) scale(.88) translate(-50 -47.5)">
        <path d={BUBBLE} fill="#0a7a22" opacity=".28" transform="translate(0 2.6)" />
        <path d={BUBBLE} fill="url(#ico-white)" />
        {mood === "happy" ? (
          <path d="M32 51c1.5-7.5 11-7.5 12.5 0M55.5 51c1.5-7.5 11-7.5 12.5 0" fill="none" stroke="#0f3d1c" strokeWidth="4.6" strokeLinecap="round" />
        ) : (
          <motion.g style={{ x, y }} fill="#0f3d1c">
            <ellipse className="blink" cx="39" cy="48" rx="4.6" ry="7.4" />
            <ellipse className="blink" cx="61" cy="48" rx="4.6" ry="7.4" />
          </motion.g>
        )}
      </g>
      <circle cx="50" cy="50" r="49" fill="none" stroke="url(#ico-rim)" strokeWidth="2" />
    </svg>
  );
}
