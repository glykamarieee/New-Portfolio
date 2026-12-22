"use client";

import { createContext, useContext, useLayoutEffect, useState, type RefObject } from "react";
import type { AppId } from "@/lib/apps";
import type { Shell } from "@/lib/hooks";
import type { Params } from "@/lib/links";

export interface WindowInfo {
  id: string;
  app: AppId;
  /** What this window is showing. Mirrored in the address bar. */
  params: Params;
  setParams: (params: Params) => void;
  setTitle: (title: string) => void;
  active: boolean;
  shell: Shell;
  /** Too narrow for a sidebar beside the content. Always true on phones. */
  compact: boolean;
  close: () => void;
}

export const WindowContext = createContext<WindowInfo | null>(null);

export function useWindow(): WindowInfo {
  const info = useContext(WindowContext);
  if (!info) throw new Error("useWindow must be used inside a window");
  return info;
}

/**
 * The live size of an element, without its padding. The first reading is taken
 * before anything is painted, so a layout is never shown at the wrong width.
 */
export function useSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const put = (width: number, height: number) => {
      const w = Math.round(width);
      const h = Math.round(height);
      setSize((old) => (old.w === w && old.h === h ? old : { w, h }));
    };
    const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(el);
    put(el.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight), el.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom));
    const observer = new ResizeObserver(([entry]) => put(entry.contentRect.width, entry.contentRect.height));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
