"use client";

import { motion } from "motion/react";
import { site } from "@/lib/content";
import { Postmark, Stamp, type StampId } from "./stamps";

const { profile } = site;
const SERIF = "ui-serif, 'New York', Georgia, 'Times New Roman', serif";
const AIRMAIL = "repeating-linear-gradient(-45deg, #c5473c 0 9px, #fdf9ef 9px 18px, #2d5f9c 18px 27px, #fdf9ef 27px 36px)";
export const today = () => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date()).toUpperCase();

/** The side with the address. `posted` is the date in the postmark. */
export function Front({ about, stamp, posted, children }: { about: string; stamp: StampId; posted?: string; children?: React.ReactNode }) {
  return (
    <div className="relative size-full rounded-[5px] p-[7px] text-[#26313b] shadow-[0_1px_1px_rgb(20_30_40/.2),0_16px_30px_-12px_rgb(20_30_40/.5)]" style={{ background: AIRMAIL }}>
      <div className="relative size-full overflow-hidden rounded-[2px] bg-[#fdf9ef]">
        <p className="absolute left-3 top-2.5 max-w-[46%] text-[11px] leading-[15px]">
          <span className="opacity-75">About</span>
          <span className="line-clamp-2 break-words font-medium">{about}</span>
        </p>
        <Stamp id={stamp} width={52} className="absolute right-3 top-2.5 rotate-[1.5deg]" />
        <p className="absolute bottom-[15%] left-[34%] right-3 text-[17px] leading-[24px]" style={{ fontFamily: SERIF }}>
          <span className="block border-b border-[#26313b]/25">{profile.name}</span>
          <span className="block border-b border-[#26313b]/25">
            {profile.city}, {profile.country}
          </span>
        </p>
        {posted && <Postmark date={posted} className="absolute right-[20px] top-[20px] -rotate-6 opacity-80" />}
        {children}
      </div>
    </div>
  );
}

const [W, H] = [340, 214];
const TOTAL = 2.9;
const at = (...seconds: number[]) => seconds.map((s) => s / TOTAL);

/** The letter goes in, the flap closes, and the envelope turns over and leaves. */
export function Sending({ about, stamp, onDone }: { about: string; stamp: StampId; onDone: () => void }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 z-20 grid place-items-center overflow-hidden [perspective:1500px]">
      <motion.div className="absolute inset-0 bg-[light-dark(#dbe3e2,#171c1f)]" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.86, 0.86, 0] }} transition={{ duration: TOTAL, times: at(0, 0.25, 2.35, TOTAL) }} />
      <motion.div
        className="relative [transform-style:preserve-3d]"
        style={{ width: W, height: H }}
        initial={{ y: 520, x: 0, rotateY: 0, rotate: 0, scale: 1 }}
        animate={{ y: [520, 40, 40, -560], x: [0, 0, 0, 640], rotateY: [0, 0, 180, 180], rotate: [3, 0, 0, -13], scale: [1, 1, 1, 0.6] }}
        transition={{
          duration: TOTAL,
          y: { duration: TOTAL, times: at(0, 0.42, 2.3, TOTAL), ease: ["easeOut", "linear", "easeIn"] },
          x: { duration: TOTAL, times: at(0, 0.42, 2.3, TOTAL), ease: ["linear", "linear", "easeIn"] },
          rotate: { duration: TOTAL, times: at(0, 0.42, 2.3, TOTAL), ease: ["easeOut", "linear", "easeIn"] },
          scale: { duration: TOTAL, times: at(0, 0.42, 2.3, TOTAL), ease: "easeIn" },
          rotateY: { duration: TOTAL, times: at(0, 1.35, 1.85, TOTAL), ease: "easeInOut" },
        }}
        onAnimationComplete={onDone}
      >
        <div className="absolute inset-0 [backface-visibility:hidden]">
          <div className="absolute inset-0 rounded-[5px] bg-[#e4d9c2] shadow-[0_24px_44px_-18px_rgb(20_30_40/.6)]" />
          <motion.svg width={W} height={H * 0.6} viewBox="0 0 340 128" className="absolute left-0 top-0 origin-top" initial={{ rotateX: 180, zIndex: 0 }} animate={{ rotateX: [180, 180, 0], zIndex: [0, 0, 4] }} transition={{ duration: 1.3, times: [0, 0.72, 1], zIndex: { duration: 1.3, times: [0, 0.8, 0.81] }, ease: "easeInOut" }} style={{ transformPerspective: 900 }}>
            <path d="M3 0H337Q341 2 336 6L180 122Q170 129 160 122L4 6Q-1 2 3 0Z" fill="#f6eedd" stroke="#d9ccb1" />
          </motion.svg>
          <motion.div className="absolute inset-x-[14px] top-0 z-[1] h-[186px] rounded-[2px] bg-[#fffdf7] px-5 pt-5 shadow-[0_2px_8px_rgb(20_30_40/.25)]" initial={{ y: -420 }} animate={{ y: 14 }} transition={{ delay: 0.3, duration: 0.55, ease: [0.3, 0.9, 0.3, 1] }}>
            <span className="block h-[9px] w-2/5 rounded-full bg-[#33414d]" />
            {[92, 84, 96, 70].map((w) => <span key={w} className="mt-[13px] block h-[5px] rounded-full bg-[#c9d1d8]" style={{ width: `${w}%` }} />)}
          </motion.div>
          <svg width={W} height={H} viewBox="0 0 340 214" className="absolute inset-0 z-[2]">
            <path d="M0 4 162 112 0 212Z" fill="#f1e7d3" />
            <path d="M340 4 178 112l162 100Z" fill="#f1e7d3" />
            <path d="M4 214 158 104q12-8 24 0l154 110Z" fill="#f8f0e0" stroke="#dccfb5" />
          </svg>
        </div>
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Front about={about} stamp={stamp}>
            <motion.span className="absolute right-[20px] top-[20px]" initial={{ opacity: 0, scale: 2, rotate: -6 }} animate={{ opacity: 0.8, scale: 1, rotate: -6 }} transition={{ delay: 1.9, duration: 0.14, ease: "easeIn" }}>
              <Postmark date={today()} />
            </motion.span>
          </Front>
        </div>
      </motion.div>
    </div>
  );
}
