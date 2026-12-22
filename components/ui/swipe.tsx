"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useCalm } from "@/lib/hooks";
import { Glyph } from "../icons/glyphs";

/**
 * Lets a mouse pull a sideways row along, the way a finger already can.
 * `paged` rows come to rest on a whole page.
 */
export function usePull(row: RefObject<HTMLElement | null>, paged = false) {
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    let from: { x: number; left: number } | null = null;
    let moved = false;
    let last = 0;
    let at = 0;
    let speed = 0;
    let frame = 0;
    let timer = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const down = (e: PointerEvent) => {
      moved = false;
      if (e.pointerType !== "mouse" || e.button) return;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      from = { x: e.clientX, left: el.scrollLeft };
      last = e.clientX;
      at = e.timeStamp;
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (!from) return;
      if (!moved) {
        if (Math.abs(e.clientX - from.x) < 5) return;
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.style.scrollSnapType = "none";
        el.dataset.pulling = "";
      }
      el.scrollLeft = from.left - (e.clientX - from.x);
      speed = 0.55 * speed + 0.45 * ((e.clientX - last) / Math.max(1, e.timeStamp - at));
      last = e.clientX;
      at = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      if (!from) return;
      from = null;
      if (!moved) return;
      delete el.dataset.pulling;
      let v = e.timeStamp - at > 90 ? 0 : speed * 16;
      if (paged) {
        const wide = el.clientWidth;
        const page = Math.abs(v) > 6 ? (v < 0 ? Math.ceil(el.scrollLeft / wide) : Math.floor(el.scrollLeft / wide)) : Math.round(el.scrollLeft / wide);
        el.scrollTo({ left: page * wide, behavior: still.matches ? "auto" : "smooth" });
        timer = window.setTimeout(() => (el.style.scrollSnapType = ""), 520);
        return;
      }
      const coast = () => {
        v *= 0.95;
        el.scrollLeft -= v;
        if (Math.abs(v) > 0.35) frame = requestAnimationFrame(coast);
      };
      if (!still.matches) coast();
    };
    // The press that ends a pull is not a click on whatever is under it.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const hold = (e: DragEvent) => e.preventDefault();
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("dragstart", hold);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", hold);
    };
  }, [row, paged]);
}

/** A row that runs past the edge. Swipe it, pull it with a mouse, or use the arrows. */
export function Swipe({ label, children, className = "", row = "", middle = "50%" }: {
  /** What is in the row, for screen readers. */
  label: string;
  children: ReactNode;
  className?: string;
  /** Classes for the list itself: its gap and padding. */
  row?: string;
  /** How far down the arrows sit. */
  middle?: string;
}) {
  const list = useRef<HTMLUListElement>(null);
  const calm = useCalm();
  const [more, setMore] = useState({ back: false, on: false });
  usePull(list);
  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const back = el.scrollLeft > 4;
    const on = el.scrollLeft < el.scrollWidth - el.clientWidth - 4;
    setMore((was) => (was.back === back && was.on === on ? was : { back, on }));
  }, []);
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    for (const item of el.children) watch.observe(item);
    return () => watch.disconnect();
  }, [measure]);
  const step = (way: 1 | -1) => list.current?.scrollBy({ left: way * list.current.clientWidth * 0.72, behavior: calm ? "auto" : "smooth" });
  const arrow = "absolute z-10 grid size-[46px] -translate-y-1/2 place-items-center rounded-full bg-white text-[#111312] shadow-[0_0_0_.5px_rgb(0_0_0/.14),0_8px_22px_-6px_rgb(0_0_0/.5)] transition-[transform,opacity] duration-200 hover:scale-[1.08] active:scale-95 pointer-coarse:hidden";
  return (
    <div className={`relative ${className}`}>
      <ul ref={list} aria-label={label} onScroll={measure} className={`no-bar flex cursor-grab select-none overflow-x-auto data-[pulling]:cursor-grabbing data-[pulling]:*:pointer-events-none ${row}`}>
        {children}
      </ul>
      {more.back && <button type="button" aria-label="Back" onClick={() => step(-1)} className={`${arrow} left-3`} style={{ top: middle }}><Glyph name="left" size={20} /></button>}
      {more.on && <button type="button" aria-label="More" onClick={() => step(1)} className={`${arrow} right-3`} style={{ top: middle }}><Glyph name="right" size={20} /></button>}
    </div>
  );
}
