"use client";

import { useRef, type ReactNode } from "react";
import { useNow } from "@/lib/hooks";
import { useSize } from "../system/window-context";

/**
 * A phone, a laptop and a watch. Every measurement is a share of the width, so
 * each one stays in proportion at any size.
 */

const clock = (now: number) => (now ? new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "") : "9:41");

export const PHONE = { w: 390, h: 844 };
const P = (n: number) => `${(n / 414) * 100}cqw`;

/** `dark` says the screen behind the clock is dark, so the clock turns white. `time` stops the clock, for a picture that says what part of the day it is. */
export function PhoneFrame({ children, dark = false, bar = true, time, className = "" }: { children: ReactNode; dark?: boolean; bar?: boolean; time?: string; className?: string }) {
  const now = useNow(60_000);
  return (
    <div className={`@container relative ${className}`}>
      <div
        className="device relative"
        style={{ borderRadius: P(60), padding: P(12), background: "linear-gradient(145deg,#8f9499,#4b4f54 16%,#2b2e31 50%,#54585d 84%,#a3a8ac)", boxShadow: `inset 0 0 0 ${P(1)} rgb(255 255 255/.28), inset 0 0 ${P(2)} ${P(2)} #0b0c0d, 0 ${P(2)} ${P(4)} rgb(0 0 0/.3), 0 ${P(36)} ${P(64)} ${P(-22)} rgb(0 0 0/.55)` }}
      >
        <i aria-hidden="true" className="absolute rounded-l-full bg-[linear-gradient(90deg,#6e7378,#33373a)]" style={{ left: P(-2.6), top: P(188), width: P(3), height: P(58) }} />
        <i aria-hidden="true" className="absolute rounded-r-full bg-[linear-gradient(90deg,#33373a,#7b8085)]" style={{ right: P(-2.6), top: P(168), width: P(3), height: P(92) }} />
        <div className="relative isolate overflow-hidden bg-[#0b0c0d]" style={{ borderRadius: P(49), aspectRatio: `${PHONE.w} / ${PHONE.h}`, boxShadow: `0 0 0 ${P(7)} #060707` }}>
          {children}
          {bar && (
            <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between font-semibold transition-colors duration-300 ${dark ? "text-white" : "text-[#101312]"}`} style={{ height: P(44), padding: `0 ${P(26)}`, fontSize: P(15), letterSpacing: "-0.01em" }}>
              <span className="tnum">{time ?? clock(now)}</span>
              <span className="flex items-center" style={{ gap: P(6) }}>
                <svg viewBox="0 0 18 12" fill="currentColor" style={{ width: P(17) }}><rect y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" width="3" height="12" rx="1" /></svg>
                <svg viewBox="0 0 17 12" fill="currentColor" style={{ width: P(16) }}><path d="M8.5 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8.5.6C5.7.6 3.2 1.7 1.3 3.5l1.2 1.3a8.7 8.7 0 0 1 6-2.4Z" /><path d="M8.5 6.1c1.3 0 2.5.5 3.4 1.4l1.2-1.3a6.7 6.7 0 0 0-9.2 0l1.2 1.3c.9-.9 2.1-1.4 3.4-1.4Z" /><path d="m8.5 11.8 2.2-2.5a3.2 3.2 0 0 0-4.4 0l2.2 2.5Z" /></svg>
                <svg viewBox="0 0 27 13" style={{ width: P(25) }}><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="2" y="2" width="16.5" height="9" rx="2.4" fill="currentColor" /><path d="M25 4.2v4.6c.9-.4 1.5-1.3 1.5-2.3S25.9 4.6 25 4.2Z" fill="currentColor" fillOpacity=".45" /></svg>
              </span>
            </div>
          )}
          <i aria-hidden="true" className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_38%_34%,#33414f_0_16%,#10151a_30%,#050607_62%)]" style={{ top: P(13), width: P(19), height: P(19) }} />
          <i aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]" style={{ boxShadow: `inset 0 0 0 ${P(1)} rgb(255 255 255/.07)` }} />
        </div>
      </div>
    </div>
  );
}

export const LAPTOP = { w: 1440, h: 900 };
/** How wide the whole laptop is when its screen is 1440 across. */
export const LAPTOP_BODY = 1660;
const L = (n: number) => `${(n / LAPTOP_BODY) * 100}cqw`;

/** `lid` is a class for the part with the screen, so it can be opened. */
export function LaptopFrame({ children, className = "", notch = true, lid = "" }: { children: ReactNode; className?: string; notch?: boolean; lid?: string }) {
  return (
    <div className={`@container relative ${className}`}>
      <div className={`relative mx-auto ${lid}`} style={{ width: L(1480) }}>
        <div className="relative" style={{ borderRadius: `${L(34)} ${L(34)} ${L(6)} ${L(6)}`, padding: `${L(22)} ${L(20)} ${L(26)}`, background: "#0b0c0d", boxShadow: `0 0 0 ${L(3)} #7c8084, inset 0 0 0 ${L(2)} #1f2224, 0 ${L(-6)} ${L(60)} rgb(0 0 0/.16)` }}>
          <div className="relative isolate overflow-hidden bg-[#15171a]" style={{ aspectRatio: `${LAPTOP.w} / ${LAPTOP.h}`, borderRadius: `${L(16)} ${L(16)} ${L(3)} ${L(3)}` }}>
            {children}
            <i aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(115deg,rgb(255_255_255/.07)_0_22%,transparent_22.2%)]" />
          </div>
          {notch && <i aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 bg-[#0b0c0d]" style={{ top: L(20), width: L(150), height: L(22), borderRadius: `0 0 ${L(11)} ${L(11)}` }} />}
        </div>
      </div>
      <div aria-hidden="true" className="relative" style={{ height: L(38), borderRadius: `${L(5)} ${L(5)} ${L(34)} ${L(34)}`, background: "linear-gradient(180deg,#f3f4f5,#c9ccd0 24%,#a2a6ab 62%,#5c6065)", boxShadow: `inset ${L(30)} 0 ${L(34)} ${L(-18)} rgb(40 44 48/.5), inset ${L(-30)} 0 ${L(34)} ${L(-18)} rgb(40 44 48/.5), 0 ${L(34)} ${L(54)} ${L(-18)} rgb(0 0 0/.5)` }}>
        <i className="absolute left-1/2 top-0 -translate-x-1/2 bg-[linear-gradient(180deg,#8f9398,#c5c8cc)]" style={{ width: L(230), height: L(15), borderRadius: `0 0 ${L(16)} ${L(16)}` }} />
      </div>
    </div>
  );
}

/** The Wear OS screen is a circle of 206 points. Children are drawn at that size and scaled. */
export const WATCH = 206;
const W = (n: number) => `${(n / 270) * 100}cqw`;

/** `strap` is how far the strap reaches past the case, as a share of the case. */
export function WatchFrame({ children, className = "", strap = 0.46, pressed = false }: { children: ReactNode; className?: string; strap?: number; pressed?: boolean }) {
  const screen = useRef<HTMLDivElement>(null);
  const { w } = useSize(screen);
  return (
    <div className={`@container relative ${className}`}>
      <div className="relative" style={{ padding: `${W(270 * strap)} 0` }}>
        {(["top", "bottom"] as const).map((side) => (
          <i
            key={side}
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              [side]: 0, width: W(176), height: W(270 * strap + 66),
              background: "linear-gradient(90deg,#0b0d0c,#2c312f 9%,#1d2120 30%,#232826 52%,#1a1e1c 74%,#2b302e 92%,#0a0c0b)",
              clipPath: side === "top" ? "polygon(9% 0,91% 0,100% 100%,0 100%)" : "polygon(0 0,100% 0,91% 100%,9% 100%)",
            }}
          />
        ))}
        <div className="relative" style={{ aspectRatio: 1 }}>
          <i aria-hidden="true" className="absolute transition-transform duration-150" style={{ right: W(-9), top: "50%", width: W(15), height: W(40), marginTop: W(-20), borderRadius: W(5), background: "repeating-linear-gradient(180deg,#878d8a 0 7%,#3e4341 7% 12%)", transform: pressed ? `translateX(${W(-3)})` : undefined }} />
          <div className="absolute inset-0 rounded-full" style={{ background: "conic-gradient(from 210deg,#6f7573,#dfe3e1 12%,#8d9391 24%,#4a4f4d 40%,#a4aaa7 55%,#e8ebea 66%,#767c79 80%,#565b59 92%,#6f7573)", boxShadow: `0 ${W(26)} ${W(48)} ${W(-14)} rgb(0 0 0/.6), 0 ${W(3)} ${W(8)} rgb(0 0 0/.35), inset 0 0 ${W(3)} rgb(0 0 0/.4)` }} />
          <div className="absolute rounded-full bg-[#050606]" style={{ inset: W(9), boxShadow: `inset 0 0 0 ${W(2)} #1b1f1d, inset 0 ${W(4)} ${W(10)} rgb(255 255 255/.12)` }} />
          <div ref={screen} className="absolute isolate overflow-hidden rounded-full bg-[#f6faf7]" style={{ inset: W(24) }}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: WATCH, height: WATCH, transform: `scale(${w ? w / WATCH : 1})` }}>
              {children}
            </div>
          </div>
          <i aria-hidden="true" className="pointer-events-none absolute rounded-full bg-[linear-gradient(140deg,rgb(255_255_255/.2),transparent_34%)]" style={{ inset: W(11) }} />
        </div>
      </div>
    </div>
  );
}
