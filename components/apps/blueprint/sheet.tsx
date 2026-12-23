"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, type CSSProperties } from "react";
import type { Kind, Part } from "@/lib/blueprint";
import { useCalm } from "@/lib/hooks";
import { useSize } from "../../system/window-context";
import { DRAWINGS, FRAMES } from "./drawings";
import { plot } from "./plot";

/** Drafting paper: a grid in two sizes, and the creases of a plan that was folded twice. */
const crease = (way: string, at: string) => `linear-gradient(${way}, transparent calc(${at} - 18px), rgb(6 28 58 / .13) ${at}, rgb(255 255 255 / .085) calc(${at} + 1px), transparent calc(${at} + 20px))`;
const ruled = (alpha: number) => ["", "90deg, "].map((way) => `linear-gradient(${way}rgb(255 255 255 / ${alpha}) 1px, transparent 1px)`).join(", ");
export const PAPER: CSSProperties = {
  backgroundColor: "#245a93",
  backgroundImage: [crease("90deg", "34%"), crease("90deg", "67%"), crease("180deg", "51%"), ruled(0.085), ruled(0.04)].join(", "),
  backgroundSize: "auto, auto, auto, 60px 60px, 60px 60px, 12px 12px, 12px 12px",
};
/** The yellow of a drafting pencil. */
export const PENCIL = "#ffdc6b";

/** One part in its frame, drawn line by line. */
export function Drawing({ kind, part, scale, wait = 0 }: { kind: Kind; part: Part; scale: number; wait?: number }) {
  const [w, h] = kind.size;
  const { radius, lines } = FRAMES[kind.frame];
  const line = 1.2 / scale;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="block size-full overflow-visible" fill="none" stroke="currentColor" strokeLinejoin="round">
      <rect width={w} height={h} rx={radius} fill="currentColor" fillOpacity=".055" strokeWidth={line * 1.35} />
      {[...lines, ...(DRAWINGS[kind.id]?.[part.id] ?? [])].map((d, i) => {
        const wrote = { "--wait": `${wait + i * 60}ms` } as CSSProperties;
        if (d.startsWith("*")) return <path key={i} d={d.slice(1)} fill="currentColor" stroke="none" className="inked" style={wrote} />;
        const heavy = d.startsWith("=");
        return <path key={i} d={heavy ? d.slice(1) : d} pathLength={1} strokeWidth={line * (heavy ? 1.9 : 0.85)} className="plotted" style={wrote} />;
      })}
    </svg>
  );
}

const spring = { type: "spring", stiffness: 210, damping: 28 } as const;

/** The plan so far. It makes room by itself for whatever is added. */
export function Sheet({ kind, parts, near, onNear }: { kind: Kind; parts: Part[]; near: string; onNear: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const calm = useCalm();
  const { boxes, rails, tips } = useMemo(() => plot(parts.length - 1, kind.size, w, h), [parts.length, kind.size, w, h]);
  const first = boxes[0];
  return (
    <div
      ref={box}
      role="img"
      aria-label={`${kind.name}: ${parts.map((p) => p.name).join(", ")}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const at = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", `${e.clientX - at.left}px`);
        e.currentTarget.style.setProperty("--y", `${e.clientY - at.top}px`);
      }}
      onPointerLeave={() => onNear("")}
      className="group/sheet absolute inset-0 overflow-hidden"
    >
      {/* The edge of the drawing, with a mark in the middle of each side. */}
      <div className="absolute inset-[9px] border border-white/40">
        {["left-1/2 top-0 h-[7px] w-px", "bottom-0 left-1/2 h-[7px] w-px", "left-0 top-1/2 h-px w-[7px]", "right-0 top-1/2 h-px w-[7px]"].map((place) => (
          <span key={place} className={`absolute bg-white/70 ${place}`} />
        ))}
      </div>
      <span className="absolute inset-y-[9px] left-0 w-px translate-x-(--x) bg-white/30 opacity-0 transition-opacity group-hover/sheet:opacity-100" />
      <span className="absolute inset-x-[9px] top-0 h-px translate-y-(--y) bg-white/30 opacity-0 transition-opacity group-hover/sheet:opacity-100" />
      {w > 0 && (
        <>
          <svg width={w} height={h} aria-hidden="true" className="absolute inset-0" fill="none" stroke="#fff" strokeWidth="1.1">
            <g key={rails.join()}>
              {rails.map((d, i) => <path key={i} d={d} pathLength={1} strokeOpacity=".8" className="plotted" style={{ "--wait": `${140 + i * 110}ms` } as CSSProperties} />)}
              <path d={tips} fill="#fff" stroke="none" className="inked" style={{ "--wait": "420ms" } as CSSProperties} />
            </g>
            <path key={`${first.x} ${first.y} ${first.w}`} d={`M${first.x} ${first.y - 15}h${first.w}M${first.x} ${first.y - 21}v15M${first.x + first.w} ${first.y - 21}v15`} strokeOpacity=".65" pathLength={1} className="plotted" style={{ "--wait": "200ms" } as CSSProperties} />
          </svg>
          <AnimatePresence>
            {parts.map((part, i) => {
              const { x, y, w: width, h: height } = boxes[i] ?? first;
              const place = { x, y, width, height };
              return (
                <motion.div
                  key={`${kind.id} ${part.id}`}
                  initial={{ ...place, opacity: 0 }}
                  animate={{ ...place, opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.14 } }}
                  transition={calm ? { duration: 0 } : { ...spring, opacity: { duration: 0.18 } }}
                  onPointerEnter={() => onNear(part.id)}
                  className="absolute left-0 top-0 transition-colors duration-150"
                  style={{ color: near === part.id ? PENCIL : "#fff" }}
                >
                  {!i && (
                    <span className="tnum absolute left-1/2 top-[-24px] -translate-x-1/2 whitespace-nowrap bg-[#245a93] px-1.5 text-xs leading-[18px] text-white">{kind.measure}</span>
                  )}
                  <Drawing kind={kind} part={part} scale={width / kind.size[0]} wait={i * 45} />
                  <span className={`absolute left-1/2 top-full -translate-x-1/2 whitespace-nowrap pt-[5px] leading-[16px] ${i ? "text-xs" : "text-sm font-semibold"}`}>{part.name}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
