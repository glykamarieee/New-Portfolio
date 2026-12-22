"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { useUI } from "@/lib/store/ui";
import { Monogram } from "../icons/glyphs";
import { LockScreen } from "./lock-screen";

const BOOT_MS = 1150;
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

  // Before the browser paints, so what the first HTML shows does not flash.
  useLayoutEffect(() => {
    if (phase !== "boot") return;
    const { start } = document.documentElement.dataset;
    if (knocked() || start === "desktop") return enterDesktop();
    if (start === "lock") return useUI.getState().setPhase("lock");
    // The bar started with the page, so count from there and not from hydration.
    const left = Math.max(150, BOOT_MS - (performance.now() < 6000 ? performance.now() : 0));
    const boot = window.setTimeout(() => useUI.getState().setPhase("lock"), left);
    return () => window.clearTimeout(boot);
  }, [phase]);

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
            data-boot
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={() => useUI.getState().setPhase("lock")}
            className="absolute inset-0 z-[900] grid place-items-center bg-black text-white"
          >
            <div className="flex flex-col items-center gap-[clamp(40px,8vh,72px)]">
              <Monogram size={58} />
              <div role="progressbar" aria-label="Starting up" className="h-[5px] w-[188px] overflow-hidden rounded-full bg-white/25">
                <div className="h-full origin-left rounded-full bg-white" style={{ animation: `boot ${BOOT_MS}ms cubic-bezier(.5,.1,.3,1) both` }} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes boot{0%{transform:scaleX(0)}45%{transform:scaleX(.42)}70%{transform:scaleX(.6)}100%{transform:scaleX(1)}}`}</style>
    </>
  );
}
