"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { useUI } from "@/lib/store/ui";
import { LockScreen } from "./lock-screen";
import { FILM_S, Opening } from "./opening";

/** With reduced motion the logo stands still, so it needs less time. */
const CALM_MS = 1100;
/** The lock screen comes in over the last moment of the film. */
const FADE_S = 0.35;
/** A film that has not moved for this long is not coming: a slow line, or a browser that blocks it. */
const STALL_MS = 2500;
/** Long enough to see the password type itself. */
const OPEN_MS = 380;
/** Set after the first visit in a tab. app/layout.tsx reads it before the first paint. */
const SEEN = "gm.entered";

function enterDesktop() {
  sessionStorage.setItem(SEEN, "1");
  useUI.getState().setPhase("ready");
}

function show(phase: "lock" | "boot") {
  // How this page began no longer counts. It would keep the screen hidden.
  delete document.documentElement.dataset.start;
  useUI.getState().setOverlay(null);
  useUI.getState().setPhase(phase);
}

/** Whether someone clicked the lock screen before this script had arrived. app/layout.tsx notes it. */
function knocked() {
  (window as { gmEarly?: AbortController }).gmEarly?.abort();
  const { dataset } = document.documentElement;
  const early = "knock" in dataset;
  delete dataset.knock;
  return early;
}

export const lockScreen = () => show("lock");

/** Shut down and start again, from the logo. */
export const restart = () => show("boot");

/**
 * The first visit starts up with the logo. Every load after that goes straight to the
 * lock screen, like a Mac that was closed and opened again. Only a shared link to an
 * app skips it, and only the first time.
 */
export function Startup() {
  const phase = useUI((s) => s.phase);
  const calm = useCalm();
  const [opening, setOpening] = useState(false);
  const timer = useRef(0);
  const black = useRef<HTMLDivElement>(null);

  // Before the browser paints, so what the first HTML shows does not flash.
  useLayoutEffect(() => {
    if (phase !== "boot") return;
    const { start } = document.documentElement.dataset;
    if (knocked() || start === "desktop") return enterDesktop();
    if (start === "lock") return useUI.getState().setPhase("lock");
    const end = () => useUI.getState().setPhase("lock");
    const film = black.current?.querySelector("video");
    if (calm || !film) {
      // The logo started with the page, not with this script, so ask it how far it is.
      const played = Number(black.current?.getAnimations?.()[0]?.currentTime ?? 0);
      const still = window.setTimeout(end, Math.max(150, CALM_MS - played));
      return () => window.clearTimeout(still);
    }
    film.muted = true;
    film.play()?.catch(() => {}); // Blocked: the watch below moves on.
    let at = -1;
    let moved = performance.now();
    const watch = window.setInterval(() => {
      const now = performance.now();
      if (film.currentTime !== at) {
        at = film.currentTime;
        moved = now;
      }
      if (film.ended || at >= FILM_S - FADE_S || now - moved > STALL_MS) end();
    }, 40);
    return () => window.clearInterval(watch);
  }, [phase, calm]);

  const open = useCallback(() => {
    if (timer.current) return;
    if (calm) return enterDesktop();
    setOpening(true);
    timer.current = window.setTimeout(() => {
      timer.current = 0;
      enterDesktop();
      setOpening(false);
    }, OPEN_MS);
  }, [calm]);

  useEffect(() => {
    if (phase === "ready") return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey || e.key === "Shift") return;
      e.preventDefault();
      if (phase === "boot") useUI.getState().setPhase("lock");
      else open();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase, open]);

  return (
    <>
      <AnimatePresence initial={false}>
        {/* Already there under the logo, and in the first HTML. */}
        {phase !== "ready" && (
          <motion.div
            key="lock"
            data-lock
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: calm ? 0.12 : 0.36 }}
            className="absolute inset-0 z-[890]"
          >
            <LockScreen opening={opening} calm={calm} onOpen={open} />
          </motion.div>
        )}
        {phase === "boot" && (
          <motion.div
            key="boot"
            ref={black}
            data-boot
            data-still={calm || undefined}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => useUI.getState().setPhase("lock")}
            className="absolute inset-0 z-[900] overflow-hidden"
          >
            <Opening />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
