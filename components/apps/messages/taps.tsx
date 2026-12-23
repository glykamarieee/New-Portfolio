"use client";

import { motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { useCalm } from "@/lib/hooks";
import { TAPS, type Tap } from "@/lib/store/chat";

const words = (text: string, size: number, y: number) => (
  <text x="10" y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill="currentColor" stroke="none" style={{ fontFamily: "inherit", letterSpacing: "-.02em" }}>{text}</text>
);
const art: Record<Tap, { label: string; draw: ReactNode }> = {
  heart: { label: "Love it", draw: <path d="M10 17C5 13.3 2.6 10.7 2.6 7.7A4 4 0 0 1 10 5.6a4 4 0 0 1 7.4 2.1c0 3-2.4 5.6-7.4 9.3Z" /> },
  up: { label: "Like it", draw: <path d="M3 9h2.8v8H3a.8.8 0 0 1-.8-.8V9.8A.8.8 0 0 1 3 9Zm4 .2 2.7-6.1c1.5-.3 2.6.7 2.6 2.1l-.4 2.7h4.3c1.1 0 1.9 1 1.7 2.1l-1 5.3a2 2 0 0 1-2 1.7H7Z" /> },
  haha: { label: "Funny", draw: <>{words("HA", 8.6, 9)}{words("HA", 8.6, 17)}</> },
  bang: { label: "Important", draw: words("!!", 16, 16) },
  what: { label: "Not sure", draw: words("?", 16.5, 16) },
};

const Sign = ({ tap, size }: { tap: Tap; size: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{art[tap].draw}</svg>
);

/** The reaction, stuck to the corner of a bubble. */
export function Reaction({ tap, mine }: { tap: Tap; /** On the visitor's own bubble. The assistant left it. */ mine?: boolean }) {
  const calm = useCalm();
  return (
    <motion.span
      initial={calm ? { opacity: 0 } : { scale: 0, rotate: mine ? 24 : -24 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={calm ? { duration: 0.15 } : { type: "spring", stiffness: 520, damping: 17 }}
      className={`absolute -top-[21px] z-[1] grid size-[29px] place-items-center rounded-full shadow-[0_0_0_2px_var(--thread)] ${mine ? "-left-[26px] bg-[#e3e5e4] text-[#e0245e] dark:bg-[#3d4340] dark:text-[#ff6b93]" : "-right-[26px] bg-accent text-white"}`}
    >
      <Sign tap={tap} size={15} />
      <i className={`absolute -bottom-[2px] size-[8px] rounded-full ${mine ? "right-0 bg-[#e3e5e4] dark:bg-[#3d4340]" : "left-0 bg-accent"}`} />
      <span className="sr-only">{mine ? `The assistant reacted: ${art[tap].label}` : `You reacted: ${art[tap].label}`}</span>
    </motion.span>
  );
}

/** The five reactions, over the bubble they are for. */
export function TapBar({ chosen, onPick, onClose }: { chosen?: Tap; onPick: (tap: Tap) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const bar = box.current;
    bar?.querySelector("button")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => !bar?.contains(e.target as Node) && onClose();
    document.addEventListener("pointerdown", away, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      if (bar?.contains(document.activeElement)) opener?.focus({ preventScroll: true });
    };
  }, [onClose]);
  return (
    <motion.div
      ref={box}
      role="group"
      aria-label="React"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        onClose();
      }}
      initial={{ opacity: 0, scale: calm ? 1 : 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={calm ? { duration: 0.15 } : { type: "spring", visualDuration: 0.26, bounce: 0.32 }}
      style={{ transformOrigin: "14px 100%" }}
      className="absolute bottom-[calc(100%+11px)] -left-[9px] z-[3] flex gap-0.5 rounded-full bg-white p-1 text-[#5b5c61] shadow-menu dark:bg-[#34393a] dark:text-[#c9ccd0]"
    >
      {TAPS.map((tap) => (
        <button key={tap} type="button" aria-label={art[tap].label} title={art[tap].label} aria-pressed={chosen === tap} onClick={() => onPick(tap)} className="grid size-[34px] place-items-center rounded-full transition-[transform,background-color] duration-150 hover:scale-110 hover:bg-fill hover:text-label aria-pressed:bg-accent aria-pressed:text-white touch:size-[42px]">
          <Sign tap={tap} size={18} />
        </button>
      ))}
    </motion.div>
  );
}
