"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useCalm } from "@/lib/hooks";
import { LaptopFrame, PhoneFrame, WatchFrame } from "../../devices/frames";
import { WatchApp } from "../../devices/watch-app";
import { ProjectIcon } from "../../icons/project-icon";
import { useWindow } from "../../system/window-context";

const soft = [0.22, 1, 0.36, 1] as const;

/** A walk through the café, one picture after another. */
const STEPS = Array.from({ length: 17 }, (_, i) => `/media/cafe/wide/${String(i * 2).padStart(2, "0")}.webp`);

function Cafe({ on, calm }: { on: boolean; calm: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!on || calm) return;
    const draw = canvas.current?.getContext("2d");
    if (!draw) return;
    const pictures = STEPS.map((src) => Object.assign(new window.Image(), { src }));
    let frame = 0;
    let start = 0;
    const walk = (now: number) => {
      start ||= now;
      const at = Math.min(1, (now - start) / 4600) * (pictures.length - 1);
      const near = Math.floor(at);
      for (const [i, alpha] of [[near, 1], [near + 1, at - near]] as const) {
        const picture = pictures[i];
        if (!picture?.complete || !picture.naturalWidth) continue;
        draw.globalAlpha = alpha;
        draw.drawImage(picture, 0, 0, 640, 360);
      }
      if (at < pictures.length - 1) frame = requestAnimationFrame(walk);
    };
    frame = requestAnimationFrame(walk);
    return () => cancelAnimationFrame(frame);
  }, [on, calm]);
  return (
    <span className="absolute inset-0 block bg-[#3b1f10]">
      <Image src={STEPS[0]} alt="" fill sizes="420px" className="object-cover" />
      <canvas ref={canvas} width={640} height={360} className="absolute inset-0 size-full object-cover" />
      <i className="absolute inset-0 bg-[linear-gradient(80deg,rgb(24_11_4/.82),rgb(24_11_4/.2)_58%,transparent)]" />
    </span>
  );
}

/** The way home from school, with the phone that follows it. */
function Home({ on, calm }: { on: boolean; calm: boolean }) {
  const way = "M-10 128C46 120 52 84 104 86s52 34 104 20 44-66 92-70 60 26 112 6";
  return (
    <span className="absolute inset-0 block bg-[#15803d]">
      <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none" strokeLinecap="round">
        <path d="M-10 40 140 20 260 170M60-10l60 190M-10 100l420-70M300-10l40 180M180-10 90 170" stroke="#fff" strokeOpacity=".1" strokeWidth="9" />
        <path d={way} stroke="#0c5a2a" strokeWidth="7" />
        <motion.path d={way} stroke="#fff" strokeWidth="3.5" initial={{ pathLength: calm ? 1 : 0 }} animate={{ pathLength: on || calm ? 1 : 0 }} transition={{ duration: on && !calm ? 4.2 : 0, ease: "easeInOut" }} />
      </svg>
      <motion.span className="absolute right-[24%] top-[9%] block w-[23%]" initial={false} animate={{ y: on || calm ? "0%" : "45%" }} transition={{ duration: calm ? 0 : 0.9, ease: soft }}>
        <PhoneFrame bar={false}><Image src="/media/projects/safetrack-home.webp" alt="" fill sizes="120px" className="object-cover" /></PhoneFrame>
      </motion.span>
      <motion.span className="absolute bottom-[-4%] right-[2%] block w-[25%]" initial={false} animate={{ y: on || calm ? "0%" : "60%", rotate: on || calm ? 8 : 24 }} transition={{ duration: calm ? 0 : 1.1, ease: soft }}>
        <WatchFrame strap={0.34}><WatchApp still="home" /></WatchFrame>
      </motion.span>
      <i className="absolute inset-0 bg-[linear-gradient(80deg,rgb(6_54_25/.72),transparent_52%)]" />
    </span>
  );
}

/** The soap rises while the page that watches it stands in it. */
function Soap({ on, calm }: { on: boolean; calm: boolean }) {
  const wave = "M0 14C50 0 90 0 140 12s90 16 140 4 90-14 140-2 90 14 140 2 90-14 140-2 90 14 140 2V400H0Z";
  return (
    <span className="absolute inset-0 block bg-[#e9efe8]">
      <motion.span className="absolute inset-x-0 top-0 block h-full" initial={false} animate={{ y: on || calm ? "38%" : "88%" }} transition={{ duration: calm ? 0 : 3.6, ease: soft }}>
        <motion.svg viewBox="0 0 840 400" preserveAspectRatio="none" className="absolute left-0 top-0 h-[260%] w-[210%]" animate={calm || !on ? { x: 0 } : { x: ["0%", "-33.33%"] }} transition={{ duration: 7, ease: "linear", repeat: calm || !on ? 0 : Infinity }}>
          <path d={wave} fill="#0f6b35" fillOpacity=".93" />
        </motion.svg>
      </motion.span>
      <motion.span className="absolute right-[4%] top-[12%] block w-[54%]" initial={false} animate={{ y: on || calm ? "0%" : "30%" }} transition={{ duration: calm ? 0 : 1, ease: soft }}>
        <LaptopFrame><Image src="/media/projects/restocksense-detail.webp" alt="" fill sizes="260px" className="object-cover" /></LaptopFrame>
      </motion.span>
    </span>
  );
}

/** A line of tickets that moves up one place at a time. */
function Line({ on, calm }: { on: boolean; calm: boolean }) {
  return (
    <span className="absolute inset-0 block bg-[#1f3a5f]">
      <motion.span className="absolute right-[27%] top-[20%] flex gap-[10px] font-overpass" initial={false} animate={{ x: on && !calm ? ["0%", "16%", "16%", "33%", "33%", "50%"] : "0%" }} transition={{ duration: on && !calm ? 4.6 : 0, times: [0, 0.12, 0.42, 0.54, 0.84, 1], ease: soft }}>
        {["A-017", "P-016", "A-014", "P-013", "A-012"].map((label) => (
          <span key={label} className={`tnum block rounded-[6px] px-3 py-2 text-lg font-extrabold leading-none text-[#20262d] ${label[0] === "P" ? "bg-[#f6b93b]" : "bg-[#f5f5f2]"}`}>{label}</span>
        ))}
      </motion.span>
      <motion.span className="absolute right-[5%] top-[14%] block w-[24%]" initial={false} animate={{ y: on || calm ? "0%" : "40%" }} transition={{ duration: calm ? 0 : 0.9, ease: soft }}>
        <PhoneFrame bar={false}><Image src="/media/projects/queueai-phone.webp" alt="" fill sizes="120px" className="object-cover" /></PhoneFrame>
      </motion.span>
      <i className="absolute inset-0 bg-[linear-gradient(80deg,rgb(16_32_56/.86),transparent_60%)]" />
    </span>
  );
}

const SCENES: { slug: string; art: (p: { on: boolean; calm: boolean }) => ReactNode }[] = [
  { slug: "nuu", art: Cafe },
  { slug: "safetrack", art: Home },
  { slug: "restocksense", art: Soap },
  { slug: "queueai", art: Line },
];

/** The projects, playing in turn. Moving the pointer along the card picks one. */
export function Reel() {
  const calm = useCalm();
  const { active } = useWindow();
  const box = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (calm || held || !active) return;
    const timer = setTimeout(() => setAt((at + 1) % SCENES.length), 5600);
    return () => clearTimeout(timer);
  }, [at, calm, held, active]);

  useEffect(() => {
    // The button over the scenes takes the pointer, so the card around both is what listens.
    const card = box.current?.closest<HTMLElement>("[data-card]");
    if (!card) return;
    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      setHeld(true);
      setAt(Math.max(0, Math.min(SCENES.length - 1, Math.floor(((e.clientX - r.left) / r.width) * SCENES.length))));
    };
    const out = () => setHeld(false);
    card.addEventListener("pointermove", over);
    card.addEventListener("pointerleave", out);
    return () => {
      card.removeEventListener("pointermove", over);
      card.removeEventListener("pointerleave", out);
    };
  }, []);

  return (
    <span ref={box} className="absolute inset-0 isolate block bg-[#15803d]">
      {SCENES.map(({ slug, art: Art }, i) => (
        <span key={slug} className={`absolute inset-0 block overflow-hidden transition-[clip-path] ease-out-soft ${calm ? "duration-0" : "duration-700"} ${i === at ? "z-[1] [clip-path:inset(0)]" : i < at ? "[clip-path:inset(0_100%_0_0)]" : "[clip-path:inset(0_0_0_100%)]"}`}>
          <Art on={i === at} calm={calm} />
        </span>
      ))}
      <span className="absolute left-3 top-3 z-[2] flex gap-1.5">
        {SCENES.map(({ slug }, i) => (
          <span key={slug} className={`block rounded-[9px] transition-[scale,opacity,box-shadow] duration-300 ${i === at ? "shadow-[0_0_0_2px_#fff,0_4px_10px_rgb(0_0_0/.35)]" : "scale-[.86] opacity-75"}`}>
            <ProjectIcon slug={slug} size={30} />
          </span>
        ))}
      </span>
    </span>
  );
}
