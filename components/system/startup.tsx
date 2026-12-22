"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { site } from "@/lib/content";
import { useCalm, useNow } from "@/lib/hooks";
import { useSettings } from "@/lib/store/settings";
import { useUI } from "@/lib/store/ui";
import { Monogram } from "../icons/glyphs";

const BOOT_MS = 1150;

export function enterDesktop() {
  sessionStorage.setItem("gm.entered", "1");
  document.documentElement.dataset.booted = "1";
  useUI.getState().setPhase("ready");
}

export function lockScreen() {
  useUI.getState().setOverlay(null);
  useUI.getState().setPhase("lock");
}

/** Boot, then lock screen. Any click or key goes straight to the desktop. */
export function Startup() {
  const phase = useUI((s) => s.phase);
  const calm = useCalm();

  useEffect(() => {
    if (phase !== "boot") return;
    if (document.documentElement.dataset.booted) {
      useUI.getState().setPhase("ready");
      return;
    }
    // The bar started with the page, so count from there and not from hydration.
    const left = Math.max(150, BOOT_MS - (performance.now() < 6000 ? performance.now() : 0));
    const timer = window.setTimeout(() => useUI.getState().setPhase("lock"), left);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "ready") return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey || e.key === "Shift") return;
      e.preventDefault();
      enterDesktop();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [phase]);

  return (
    <>
      <AnimatePresence initial={false}>
        {phase === "boot" && (
          <motion.div
            key="boot"
            data-boot
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={enterDesktop}
            className="absolute inset-0 z-[900] grid place-items-center bg-paper text-ink"
          >
            <div className="flex flex-col items-center gap-[clamp(40px,8vh,72px)]">
              <Monogram size={58} />
              <div role="progressbar" aria-label="Starting up" className="h-[5px] w-[188px] overflow-hidden rounded-full bg-fill-2">
                <div className="h-full origin-left rounded-full bg-ink" style={{ animation: `boot ${BOOT_MS}ms cubic-bezier(.5,.1,.3,1) both` }} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {phase === "lock" && (
          <motion.div
            key="lock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0 z-[890]"
          >
            <LockScreen calm={calm} />
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@keyframes boot{0%{transform:scaleX(0)}45%{transform:scaleX(.42)}70%{transform:scaleX(.6)}100%{transform:scaleX(1)}}`}</style>
    </>
  );
}

function LockScreen({ calm }: { calm: boolean }) {
  const now = useNow(1000);
  const date = new Date(now || 0);
  const wallpaper = useSettings((s) => s.wallpaper);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <button
      ref={ref}
      type="button"
      onClick={enterDesktop}
      aria-label={`${site.profile.name}. Click or press any key to enter`}
      data-wall={wallpaper}
      className="flex h-full w-full flex-col items-center justify-between pb-[9vh] pt-[11vh] text-ink outline-none"
    >
      <motion.span
        className="flex flex-col items-center"
        exit={calm ? undefined : { y: -40 }}
        transition={{ duration: 0.3 }}
        suppressHydrationWarning
      >
        <span className="text-[clamp(16px,1.6vw,22px)] font-semibold leading-tight">
          {date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </span>
        <span className="tnum text-[clamp(84px,11vw,148px)] font-semibold leading-[1.02] tracking-[-0.045em]">
          {date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "")}
        </span>
      </motion.span>
      <motion.span className="flex flex-col items-center" exit={calm ? undefined : { y: 24 }} transition={{ duration: 0.3 }}>
        <Portrait size={76} />
        <span className="mt-3 text-lg font-semibold">{site.profile.name}</span>
        <span className="mt-1 text-sm text-[var(--ink-2)]">
          <span className="pointer-coarse:hidden">Click or press any key</span>
          <span className="hidden pointer-coarse:inline">Tap</span> to enter
        </span>
      </motion.span>
    </button>
  );
}

export function Portrait({ size, className = "" }: { size: number; className?: string }) {
  const { portrait, monogram } = site.profile;
  return (
    <span
      className={`relative block flex-none overflow-hidden rounded-full bg-[#dfe2e6] shadow-[0_0_0_0.5px_rgb(0_0_0/.16)] ${className}`}
      style={{ width: size, height: size }}
    >
      {portrait ? (
        <Image src={portrait} alt="" fill sizes={`${size * 2}px`} className="scale-[1.32] object-cover object-[50%_22%]" />
      ) : (
        <span className="grid h-full place-items-center font-semibold text-[#17191c]" style={{ fontSize: size * 0.36 }}>
          {monogram}
        </span>
      )}
    </span>
  );
}
