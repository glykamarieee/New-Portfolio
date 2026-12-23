"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { LaptopFrame, PhoneFrame, WatchFrame } from "../../devices/frames";
import { WatchApp, type WatchHandle, type WatchView } from "../../devices/watch-app";
import { Brand, hasBrand, isTile } from "../../icons/brand";
import { Glyph } from "../../icons/glyphs";
import { ProjectIcon } from "../../icons/project-icon";
import { Rise } from "./rise";

const { assistant, profile } = site;
const move = "transition-transform duration-700 ease-out-soft";

/* ------------------------------------------------------- what has been built */

/** The real screens on a table by a window. */
function Work() {
  return (
    <span className="absolute inset-0 block bg-[linear-gradient(#e3ebe2,#cfddd0_81%,#a9beaf_81%,#bccdbf)] dark:bg-[linear-gradient(#2b4235,#1f3328_81%,#15251c_81%,#1b2d23)]">
      <span className="absolute -top-[30%] left-[4%] flex h-[150%] w-[58%] -skew-x-[24deg] gap-[7%] opacity-80 blur-[5px] [mask-image:linear-gradient(#000,transparent_62%)] dark:opacity-[.07]">
        <i className="h-full w-[38%] bg-[#fbfaf0]" />
        <i className="h-full w-[38%] bg-[#fbfaf0]" />
      </span>
      <span className="absolute bottom-0 right-[-1.5%] block h-full w-[66%]">
        <span className={`absolute bottom-[8%] right-[9%] block w-[83%] ${move} group-hover:-translate-y-[2px]`}>
          <LaptopFrame><Image src="/media/projects/restocksense-detail.webp" alt="" fill sizes="260px" className="object-cover" /></LaptopFrame>
        </span>
        <span className={`absolute bottom-[4.5%] left-0 block w-[20.5%] ${move} group-hover:-translate-x-[3px] group-hover:-translate-y-[7px]`}>
          <PhoneFrame bar={false}><Image src="/media/projects/safetrack-home.webp" alt="" fill sizes="110px" className="object-cover" /></PhoneFrame>
        </span>
        <span className={`absolute bottom-[1%] right-[1%] block w-[23%] rotate-[7deg] ${move} group-hover:-translate-y-[9px] group-hover:rotate-[3deg]`}>
          <WatchFrame strap={0.34}><WatchApp still="home" /></WatchFrame>
        </span>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------- the SOS watch */

/** The watch runs its own app: it is shaken, counts down, sends, and the guardian's phone hears about it. */
function Sos() {
  const calm = useCalm();
  const watch = useRef<WatchHandle>(null);
  const [round, setRound] = useState(0);
  const [view, setView] = useState<WatchView>("home");
  const [shaken, setShaken] = useState(false);
  const away = view === "sending" || view === "sent";

  useEffect(() => {
    if (calm) return;
    const later = (run: () => void, ms: number) => {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    };
    if (view === "sent") return later(() => setRound((n) => n + 1), 4200);
    if (view !== "home") return;
    return shaken
      ? later(() => {
          setShaken(false);
          watch.current?.shake();
        }, 620)
      : later(() => setShaken(true), 3600);
  }, [calm, view, shaken, round]);

  return (
    <span className="absolute inset-0 block bg-[radial-gradient(120%_70%_at_50%_34%,#1c5a3e,#0b2418_72%)]">
      <span className="absolute left-1/2 top-[37%] block w-[74%] max-w-[158px] -translate-x-1/2 -translate-y-1/2">
        {away && [0, 1, 2].map((i) => <i key={i} className="sos-ring absolute inset-0 m-auto block aspect-square rounded-full border-2 border-[#ff7a6e]" style={{ animationDelay: `${i * 0.9}s` }} />)}
        <motion.span className="block" animate={shaken ? { rotate: [0, -9, 8, -8, 7, -4, 0], x: [0, -5, 5, -5, 4, -2, 0] } : { rotate: 0, x: 0 }} transition={{ duration: shaken ? 0.6 : 0 }}>
          <WatchFrame strap={0.66}><WatchApp key={round} ref={watch} still={calm ? "home" : undefined} onView={setView} /></WatchFrame>
        </motion.span>
      </span>
      <AnimatePresence>
        {view === "sent" && (
          <motion.span
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -64, opacity: 0 }}
            transition={{ type: "spring", visualDuration: 0.42, bounce: 0.24, delay: 0.35 }}
            className="absolute inset-x-2 top-2 flex items-center gap-2 rounded-[15px] bg-white p-[7px] text-[#1d1d1f] shadow-[0_10px_22px_-6px_rgb(0_0_0/.6)]"
          >
            <ProjectIcon slug="safetrack" size={28} />
            <span className="min-w-0 text-[11px] leading-[14px]">
              <span className="block font-semibold">SafeTrack</span>
              <span className="block truncate">Mia Santos needs help</span>
            </span>
          </motion.span>
        )}
      </AnimatePresence>
      <i className="absolute inset-x-0 bottom-0 h-[56%] bg-[linear-gradient(transparent,#0b2418_64%)]" />
    </span>
  );
}

/* ----------------------------------------------------------- the video tools */

type Clip = [left: number, width: number, picture: string, at: string];
/** Footage on the lower track, titles above it, sound below. Positions are shares of the width. */
const SHOTS: Clip[] = [
  [0, 19, "/wallpapers/bridge-day-small.webp", "0%"],
  [19.4, 13, "/media/portraits/with-camera.webp", "38%"],
  [32.8, 24, "/wallpapers/bridge-night-small.webp", "20%"],
  [57.2, 15, "/media/portraits/with-camera.webp", "60%"],
  [72.6, 27.4, "/wallpapers/bridge-day-small.webp", "72%"],
];
const TITLES: [number, number][] = [[4, 17], [37, 12], [61, 22]];
const SOUND: [number, number][] = [[0, 44], [44.4, 55.6]];
/** One sound wave, always the same. */
const WAVE = Array.from({ length: 150 }, (_, i) => {
  const h = 1.2 + 6.4 * Math.abs(Math.sin(i * 0.23) * Math.sin(i * 1.93 + 1) * (0.5 + 0.5 * Math.sin(i * 0.071 + 2)));
  return `M${i * 2 + 1} ${(8 - h).toFixed(1)}V${(8 + h).toFixed(1)}`;
}).join("");
const software = site.skills.filter((s) => s.category === "Video and filming" && hasBrand(s.name)).slice(0, 4);

function Video() {
  return (
    <span className="absolute inset-0 block bg-[#191a1d]">
      <span className={`absolute left-1/2 top-[43%] block h-[104px] w-[430px] [transform:translate(-50%,-50%)_perspective(620px)_rotateX(42deg)_rotateZ(-19deg)] ${move} group-hover:[transform:translate(-52%,-52%)_perspective(620px)_rotateX(34deg)_rotateZ(-15deg)]`}>
        <i className="absolute inset-x-0 top-0 h-[7px] bg-[repeating-linear-gradient(90deg,rgb(255_255_255/.45)_0_1px,transparent_1px_9px)]" />
        {TITLES.map(([left, width]) => (
          <i key={left} className="absolute top-[13px] h-[17px] rounded-[3px] bg-[#e58a3c] shadow-[inset_0_1px_0_rgb(255_255_255/.4)]" style={{ left: `${left}%`, width: `${width}%` }}>
            <b className="absolute left-[6px] top-1/2 h-[3px] w-[45%] -translate-y-1/2 rounded-full bg-[#7a3d0c]/70" />
          </i>
        ))}
        {SHOTS.map(([left, width, picture, at]) => (
          <i key={left} className="absolute top-[33px] h-[34px] overflow-hidden rounded-[3px] bg-[length:54px_auto] bg-repeat-x shadow-[inset_0_0_0_1.5px_#4aa3a2]" style={{ left: `${left}%`, width: `${width}%`, backgroundImage: `url(${picture})`, backgroundPosition: `${at} 34%` }} />
        ))}
        {SOUND.map(([left, width]) => (
          <i key={left} className="absolute top-[70px] h-[25px] overflow-hidden rounded-[3px] bg-[#1f7d57] shadow-[inset_0_1px_0_rgb(255_255_255/.25)]" style={{ left: `${left}%`, width: `${width}%` }}>
            <svg viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d={WAVE} stroke="#9fe6c3" strokeWidth="1.1" /></svg>
          </i>
        ))}
        <span className="playhead absolute inset-0"><i className="absolute inset-y-0 left-0 w-[2px] bg-white"><b className="absolute -left-[5px] -top-[3px] block h-[9px] w-[12px] bg-white [clip-path:polygon(0_0,100%_0,100%_45%,50%_100%,0_45%)]" /></i></span>
      </span>
      <i className="absolute inset-0 bg-[linear-gradient(rgb(25_26_29/.42),transparent_30%_46%,rgb(25_26_29/.9)_70%,#191a1d)]" />
      <span className="absolute left-3.5 top-3.5 flex gap-1.5 [color-scheme:light]">
        {software.map((s) => (
          <span key={s.name} className="grid size-[32px] place-items-center overflow-hidden rounded-[8px] bg-white shadow-[0_4px_10px_rgb(0_0_0/.5)]">
            <Brand name={s.name} size={isTile(s.name) ? 32 : 21} />
          </span>
        ))}
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- the person */

function Person() {
  return (
    <span className="@container/person absolute inset-0 block bg-[radial-gradient(90%_110%_at_76%_38%,#f3c552,#e3aa2c_70%)] dark:brightness-[.88]">
      {profile.portrait && (
        <Image src="/media/portraits/portrait-poster.webp" alt="" width={880} height={879} sizes="190px" className={`absolute -bottom-[7%] -right-[32%] h-[80%] w-auto max-w-none origin-bottom @min-[160px]/person:-right-[21%] @min-[160px]/person:h-[87%] @min-[190px]/person:-right-[15%] @min-[190px]/person:h-[99%] drop-shadow-[0_0_14px_rgb(90_55_0/.35)] ${move} group-hover:scale-[1.05]`} />
      )}
      <span className="absolute left-3 top-3 flex h-[24px] items-center gap-1.5 rounded-full bg-white pl-2 pr-2.5 text-[11px] font-semibold text-[#1d1d1f] shadow-[0_1px_3px_rgb(60_35_0/.3)]">
        {profile.availability && <i className="live-dot size-[7px] flex-none rounded-full bg-[#1fa53f]" />}
        {profile.availability ? "Available" : profile.city}
      </span>
    </span>
  );
}

/* ----------------------------------------------------------------- the cards */

const scenes: Record<string, { art: () => ReactNode; place: string; text: string }> = {
  work: { art: Work, place: "col-span-2", text: "max-w-[37%] text-[17px] leading-[21px] tracking-[-0.015em] text-[#12291c] @max-[330px]:text-[15px] @min-[560px]:text-[19px] @min-[560px]:leading-[23px] dark:text-white" },
  watch: { art: Sos, place: "row-span-2", text: "text-white" },
  video: { art: Video, place: "", text: "text-white" },
  person: { art: Person, place: "", text: "mb-[22px] max-w-[52%] text-[#2b1d05]" },
};

/** The first questions. Each one is a small scene from the work it asks about. */
export function Starters({ onAsk }: { onAsk: (text: string) => void }) {
  return (
    <div className="@container mt-4 max-w-[680px]">
      <ul aria-label="Questions to start with" className="grid grid-flow-row-dense auto-rows-[154px] grid-cols-2 gap-2.5 @min-[470px]:auto-rows-[162px] @min-[470px]:grid-cols-3">
        {assistant.starters.map(({ ask, picture }, i) => {
          const { art: Art, place, text } = scenes[picture] ?? scenes.work;
          return (
            <Rise as="li" key={ask} order={i} className={place}>
              <div className="group relative isolate size-full overflow-hidden rounded-[22px] shadow-[0_0_0_.5px_rgb(0_0_0/.2),0_1px_2px_rgb(0_0_0/.08)] transition-[translate,scale,box-shadow] duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-[0_0_0_.5px_rgb(0_0_0/.22),0_16px_28px_-12px_rgb(0_0_0/.45)] active:translate-y-0 active:scale-[.985]">
                <div aria-hidden="true" inert><Art /></div>
                <button type="button" onClick={() => onAsk(ask)} className="absolute inset-0 flex items-end rounded-[inherit] p-3.5 text-left outline-offset-[-4px]">
                  <span className={`block text-balance text-[15px] font-semibold leading-[19px] ${text}`}>{ask}</span>
                  <span aria-hidden="true" className="absolute bottom-3 right-3 grid size-[28px] scale-75 place-items-center rounded-full bg-accent text-white opacity-0 shadow-[0_3px_8px_rgb(0_0_0/.35)] transition-[opacity,scale] duration-200 group-hover:scale-100 group-hover:opacity-100 pointer-coarse:hidden">
                    <Glyph name="sendup" size={16} />
                  </span>
                </button>
              </div>
            </Rise>
          );
        })}
      </ul>
    </div>
  );
}
