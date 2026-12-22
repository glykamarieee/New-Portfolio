"use client";

import { createContext, useContext, useEffect, useState, type RefObject } from "react";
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

/** The live size of an element. */
export function useSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
