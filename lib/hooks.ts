"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { useSettings } from "./store/settings";

export function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The current time, updated on each full `step` (milliseconds). 0 on the server. */
export function useNow(step = 1000): number {
  const subscribe = useCallback(
    (notify: () => void) => {
      let timer = 0;
      const tick = () => {
        notify();
        timer = window.setTimeout(tick, step - (Date.now() % step) + 4);
      };
      timer = window.setTimeout(tick, step - (Date.now() % step) + 4);
      return () => window.clearTimeout(timer);
    },
    [step],
  );
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / step) * step,
    () => 0,
  );
}

let viewport = "1440x900";
const readViewport = () => (viewport = `${window.innerWidth}x${window.innerHeight}`);

export function useViewport(): { w: number; h: number } {
  const value = useSyncExternalStore(
    (notify) => {
      window.addEventListener("resize", notify);
      return () => window.removeEventListener("resize", notify);
    },
    readViewport,
    () => viewport,
  );
  const [w, h] = value.split("x").map(Number);
  return { w, h };
}

export type Shell = "desktop" | "tablet" | "phone";

/** Narrow, or a phone on its side. A tablet with its keyboard open is short too, but wider. */
const PHONE = "(max-width: 639px), ((max-height: 480px) and (max-width: 1000px) and (pointer: coarse))";
const TABLET = "(max-width: 1023px), (pointer: coarse)";

export function readShell(): Shell {
  if (window.matchMedia(PHONE).matches) return "phone";
  return window.matchMedia(TABLET).matches ? "tablet" : "desktop";
}

export function useShell(): Shell {
  const phone = useMedia(PHONE);
  const tablet = useMedia(TABLET);
  return phone ? "phone" : tablet ? "tablet" : "desktop";
}

/** True when movement should be swapped for simple fades. */
export function useCalm(): boolean {
  const system = useMedia("(prefers-reduced-motion: reduce)");
  const choice = useSettings((s) => s.motion);
  return choice === "auto" ? system : choice === "reduced";
}

/** A page shown inside another page may not take the keyboard before someone clicks in it. */
export const mayFocus = () => window.self === window.top || navigator.userActivation?.hasBeenActive !== false;

export function readCalm(): boolean {
  const { motion } = useSettings.getState();
  return motion === "auto" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : motion === "reduced";
}

/** False during server render and the first client render. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Back and forward for an app that shows one page at a time. It follows
 * `current`, so opening a page from anywhere else is remembered too.
 */
export function useTrail(current: string, show: (value: string) => void) {
  const [trail, setTrail] = useState({ list: [current], at: 0 });
  if (trail.list[trail.at] !== current) {
    setTrail({ list: [...trail.list.slice(0, trail.at + 1), current], at: trail.at + 1 });
  }
  const step = (by: number) => {
    const to = trail.list[trail.at + by];
    if (to === undefined) return;
    setTrail({ ...trail, at: trail.at + by });
    show(to);
  };
  return {
    canBack: trail.at > 0,
    canForward: trail.at < trail.list.length - 1,
    back: () => step(-1),
    forward: () => step(1),
  };
}

const onTheme = (tell: () => void) => {
  const seen = new MutationObserver(tell);
  seen.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => seen.disconnect();
};
/** Is the site in dark mode right now? */
export const useDark = () => useSyncExternalStore(onTheme, () => document.documentElement.dataset.theme === "dark", () => false);
