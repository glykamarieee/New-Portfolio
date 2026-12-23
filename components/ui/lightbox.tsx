"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useCalm } from "@/lib/hooks";
import { Glyph } from "../icons/glyphs";

export interface Picture {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

const spring = { type: "spring", visualDuration: 0.34, bounce: 0.12 } as const;

/** The small version. It hands its place over to the large one when opened. */
export function Thumb({
  picture, group, onOpen, sizes, className = "", rounded = 8, eager, viewing,
}: {
  picture: Picture;
  group: string;
  onOpen: () => void;
  sizes: string;
  className?: string;
  rounded?: number;
  /** For pictures that are on screen from the start. */
  eager?: boolean;
  /** True while the viewer is open. It moves only then, not when the page is laid out again. */
  viewing: boolean;
}) {
  const calm = useCalm();
  return (
    <button type="button" aria-label={`Enlarge: ${picture.alt}`} onClick={onOpen} className={`block w-full cursor-zoom-in ${className}`}>
      <motion.span
        layoutId={calm ? undefined : `${group}-${picture.src}`}
        layoutDependency={viewing}
        transition={spring}
        className="relative block w-full overflow-hidden bg-fill"
        style={{ aspectRatio: `${picture.width} / ${picture.height}`, borderRadius: rounded }}
      >
        <Image src={picture.src} alt={picture.alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover object-top" />
        <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_0.5px_var(--hairline-2)]" />
      </motion.span>
    </button>
  );
}

/** Fills the window it is in. Escape, a click or the arrows work as expected. */
export function Lightbox({ pictures, at, group, onChange }: { pictures: Picture[]; at: number | null; group: string; onChange: (at: number | null) => void }) {
  const calm = useCalm();
  const root = useRef<HTMLDivElement>(null);
  const picture = at === null ? undefined : pictures[at];
  const open = picture !== undefined;

  // Takes keyboard focus while it is open, and gives it back afterwards.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const frame = root.current?.closest<HTMLElement>("[data-window]");
    root.current?.focus({ preventScroll: true });
    return () => (before?.isConnected && before !== document.body ? before : frame)?.focus({ preventScroll: true });
  }, [open]);

  const step = (by: number) => at !== null && onChange((at + by + pictures.length) % pictures.length);

  return (
    <AnimatePresence>
      {picture && (
        <motion.div
          key="lightbox"
          ref={root}
          role="dialog"
          aria-modal="true"
          aria-label={picture.caption}
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === "Escape") onChange(null);
            else if (e.key === "ArrowRight") step(1);
            else if (e.key === "ArrowLeft") step(-1);
            else return;
            e.stopPropagation();
            e.preventDefault();
          }}
          className="absolute inset-0 z-30 flex flex-col bg-[#101113] text-[#f1f1f2] outline-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.18 }}
        >
          <div data-drag className="lights-gap flex h-[52px] flex-none items-center justify-between gap-3 pr-3">
            <p className="min-w-0 truncate text-sm font-medium">
              {picture.caption}
              {pictures.length > 1 && (
                <span className="tnum ml-2 text-white/70">
                  {at! + 1} of {pictures.length}
                </span>
              )}
            </p>
            <button type="button" aria-label="Close picture" onClick={() => onChange(null)} className="grid size-[32px] place-items-center rounded-[6px] hover:bg-white/12 phone:size-[44px] tablet:size-[44px]">
              <Glyph name="close" size={15} />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 px-4 pb-4" onClick={() => onChange(null)}>
            <motion.div
              key={picture.src}
              layoutId={calm ? undefined : `${group}-${picture.src}`}
              transition={spring}
              className="relative mx-auto h-full overflow-hidden rounded-[6px]"
              style={{ aspectRatio: `${picture.width} / ${picture.height}`, maxWidth: "100%" }}
            >
              <Image src={picture.src} alt={picture.alt} fill sizes="100vw" className="object-contain" />
            </motion.div>
          </div>
          {pictures.length > 1 && (
            <div className="flex h-[58px] flex-none items-center justify-center gap-3 px-3 pb-3">
              <Step label="Previous picture" glyph="left" onClick={() => step(-1)} />
              <Film pictures={pictures} at={at!} onChange={onChange} />
              <Step label="Next picture" glyph="right" onClick={() => step(1)} />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Every picture in a row, with the one on show given more room. */
function Film({ pictures, at, onChange }: { pictures: Picture[]; at: number; onChange: (at: number) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current;
    const item = el?.children[at] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - el.clientWidth / 2 + 26, behavior: "smooth" });
  }, [at]);
  return (
    <div ref={strip} role="group" aria-label="All pictures" className="no-bar relative flex min-w-0 gap-[3px] overflow-x-auto">
      {pictures.map((p, i) => (
        <button key={p.src} type="button" aria-label={p.caption} aria-current={i === at ? "true" : undefined} onClick={() => onChange(i)} className={`relative h-[38px] flex-none overflow-hidden rounded-[5px] transition-[width,margin,opacity] duration-200 ${i === at ? "mx-[5px] w-[52px]" : "w-[27px] opacity-55 hover:opacity-100"}`}>
          <Image src={p.src} alt="" fill sizes="60px" className="object-cover object-top" draggable={false} />
        </button>
      ))}
    </div>
  );
}

function Step({ label, glyph, onClick }: { label: string; glyph: "left" | "right"; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="grid size-[34px] place-items-center rounded-full bg-white/12 hover:bg-white/20 phone:size-[44px] tablet:size-[44px]">
      <Glyph name={glyph} size={16} />
    </button>
  );
}
