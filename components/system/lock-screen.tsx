"use client";

import { motion, useIsPresent } from "motion/react";
import { useEffect, useRef } from "react";
import { site } from "@/lib/content";
import { useNow } from "@/lib/hooks";
import { Glyph } from "../icons/glyphs";
import { Portrait } from "../ui/portrait";
import { BatteryGlyph, useBattery, useOnline } from "./status";

const DOTS = 8;

/**
 * The lock screen of a 2026 Mac: a glass clock in front of a picture. The picture is
 * the Cebu-Cordova bridge, by day or by night. Its styles are in globals.css.
 */
export function LockScreen({ opening, calm, onOpen }: { opening: boolean; calm: boolean; onOpen: () => void }) {
  const now = useNow(1000);
  const date = new Date(now || 0);
  const battery = useBattery();
  const online = useOnline();
  const ref = useRef<HTMLButtonElement>(null);
  // The server does not know what time it is where the visitor is. app/layout.tsx fills it in first.
  const day = now ? date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "\u00a0";
  const time = now ? date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "") : "\u00a0";

  // Also when it is locked again while it is still fading out.
  const present = useIsPresent();
  useEffect(() => {
    if (present) ref.current?.focus({ preventScroll: true });
  }, [present]);

  return (
    <button ref={ref} type="button" onClick={onOpen} aria-label={`${site.profile.name}. Click or press any key to enter`} className="absolute inset-0 overflow-hidden text-center text-white outline-none">
      <motion.span className="lock-wall absolute inset-0" exit={calm ? undefined : { scale: 1.05 }} transition={{ duration: 0.45 }} />
      <span className="lock-tint absolute inset-0" />

      <span className="lock-text absolute right-[clamp(14px,1.4vw,22px)] top-[clamp(9px,1.2vh,14px)] flex items-center gap-[14px] text-sm font-medium max-sm:hidden">
        <span className="flex items-center gap-[6px]">
          {battery.level !== null && <span className="tnum">{Math.round(battery.level * 100)}%</span>}
          <BatteryGlyph level={battery.level} charging={battery.charging} />
        </span>
        <Glyph name={online ? "wifi" : "wifioff"} size={17} />
      </span>

      <motion.span className="absolute inset-x-0 top-[clamp(54px,9.2vh,104px)] flex flex-col items-center" exit={calm ? undefined : { y: -46 }} transition={{ duration: 0.4 }}>
        <span suppressHydrationWarning className="lock-day lock-text text-[clamp(18px,1.62vw,24px)] font-semibold leading-tight tracking-[-0.01em]">{day}</span>
        <span className="lock-clock">
          <span suppressHydrationWarning className="lock-shade">{time}</span>
          <span suppressHydrationWarning className="lock-rim">{time}</span>
          <span suppressHydrationWarning className="lock-glass">{time}</span>
        </span>
      </motion.span>

      <motion.span className="absolute inset-x-0 bottom-[clamp(34px,6.4vh,72px)] flex flex-col items-center" exit={calm ? undefined : { y: 26 }} transition={{ duration: 0.4 }}>
        <Portrait size={64} className="lock-face" />
        <span className="lock-text mt-[10px] text-lg font-semibold">{site.profile.name}</span>
        <span className="lock-pill mt-[11px]">
          {opening ? (
            <span className="flex w-[148px] gap-[5px]">
              {Array.from({ length: DOTS }, (_, i) => (
                <span key={i} className="lock-dot" style={{ animationDelay: `${i * 34}ms` }} />
              ))}
            </span>
          ) : (
            <span className="w-[148px] whitespace-nowrap text-left text-sm font-medium">
              <span className="pointer-coarse:hidden">Click or press any key</span>
              <span className="hidden pointer-coarse:inline">Tap to enter</span>
            </span>
          )}
          <span className="lock-go">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1.5 6h9M6.8 2.3 10.5 6 6.8 9.7" />
            </svg>
          </span>
        </span>
      </motion.span>

      <span className="lock-text absolute bottom-[clamp(14px,2vh,20px)] left-[clamp(14px,1.4vw,22px)] text-xs font-medium opacity-90 max-lg:hidden">Cebu–Cordova bridge, drawn in code</span>
    </button>
  );
}
