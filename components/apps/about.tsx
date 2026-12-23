"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { launchable } from "@/lib/apps";
import { site } from "@/lib/content";
import { useCalm, useDark, useViewport } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { LAPTOP, LAPTOP_BODY, LaptopFrame } from "../devices/frames";
import { Brand } from "../icons/brand";
import { Monogram } from "../icons/glyphs";

/**
 * The laptop in this window shows the site, with this window open, which has a
 * laptop in it. Every copy is the same page at the same place, so moving in on
 * the screen ends where it began.
 */
const PAGE = { w: 380, h: 562 };
const WIDE = 316;
const TOP = 112;
/** Where the window sits on the desktop inside the laptop. */
const AT = { x: (LAPTOP.w - PAGE.w) / 2, y: 134 };
const RATIO = WIDE / LAPTOP_BODY;
/** The one point that stays still while the picture grows into its own copy. */
const STILL = `50% ${((AT.y + TOP + (22 * WIDE) / LAPTOP_BODY) / LAPTOP.h / (1 - RATIO)) * 100}%`;
const TOOLS = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"];
const version = process.env.NEXT_PUBLIC_VERSION ?? "";
const built = new Date(`${process.env.NEXT_PUBLIC_BUILT}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function About() {
  return (
    <div className="scroll h-full bg-window">
      <Page copies={3} live />
    </div>
  );
}

function Page({ copies, live = false }: { copies: number; live?: boolean }) {
  const calm = useCalm();
  const { w, h } = useViewport();
  const [deep, setDeep] = useState(0);
  const source = site.projects.find((p) => p.slug === "new-portfolio")?.code;
  const commit = version && source ? (live ? <a href={`${source}/commit/${version}`} target="_blank" rel="noreferrer" className="selectable font-mono text-xs underline decoration-current/40 underline-offset-2 hover:decoration-current">{version.slice(0, 7)}</a> : <span className="font-mono text-xs underline">{version.slice(0, 7)}</span>) : null;
  const facts: [string, ReactNode][] = [
    ["Made by", site.profile.name],
    ["Version", <>{commit}{commit && ", "}{built}</>],
    ["Inside", `${launchable.length} apps, ${site.projects.length} projects, ${site.skills.length} skills`],
    ["Your display", `${w} \u00d7 ${h}`],
  ];
  const button = "inline-flex min-h-[28px] items-center rounded-[6px] px-3 text-sm font-medium touch:min-h-[44px]";
  return (
    <div className="flex min-h-full flex-col bg-window" style={{ minHeight: PAGE.h }}>
      <div data-drag className="relative h-[334px] flex-none overflow-hidden bg-[#f2bb42] text-[#221b08] dark:bg-[#dca129]">
        <p aria-label="Portfolio" className="absolute inset-x-0 top-[27px] text-center font-hero text-[84px] italic leading-none tracking-[-0.01em]">
          portfolio.
        </p>
        <div className="absolute left-1/2 -translate-x-1/2" style={{ top: TOP, width: WIDE }}>
          <LaptopFrame lid={live && !calm ? "lid-opens" : ""}>
            <Screen copies={copies} live={live} onArrive={() => setDeep((d) => d + 1)} />
          </LaptopFrame>
        </div>
        <p aria-live={live ? "polite" : undefined} className="absolute inset-x-0 bottom-[9px] text-center text-sm">
          {deep === 0 || !live ? "Press the screen to look closer" : `${deep} ${deep === 1 ? "portfolio" : "portfolios"} deep${deep >= 5 ? ". There is no bottom" : ""}`}
        </p>
      </div>
      <ul aria-label="Built with" className="flex justify-center gap-5 pb-1 pt-4 touch:pt-3">
        {TOOLS.map((tool) => (
          <li key={tool} title={tool}>
            <Brand name={tool} size={24} />
            <span className="sr-only">{tool}</span>
          </li>
        ))}
      </ul>
      <dl className="mx-auto mt-3 grid w-[292px] grid-cols-[92px_1fr] gap-x-3 gap-y-[7px] text-sm touch:mt-2 touch:w-[344px] touch:gap-y-[4px]">
        {facts.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right text-label-2">{label}</dt>
            <dd className="tnum font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex justify-center gap-2 pb-5 pt-4 touch:pb-3.5 touch:pt-2.5">
        {live ? (
          <>
            {source && <a href={source} target="_blank" rel="noreferrer" className={`${button} bg-accent text-white hover:brightness-95`}>View source</a>}
            <Link href="/simple" className={`${button} bg-control shadow-control`}>Simple view</Link>
          </>
        ) : (
          <>
            <span className={`${button} bg-accent text-white`}>View source</span>
            <span className={`${button} bg-control shadow-control`}>Simple view</span>
          </>
        )}
      </div>
    </div>
  );
}

function Screen({ copies, live, onArrive }: { copies: number; live: boolean; onArrive: () => void }) {
  const calm = useCalm();
  const way = useMotionValue(0);
  const scale = useTransform(way, (z) => (1 / RATIO) ** z);
  const moving = useRef(false);

  const dive = async () => {
    if (moving.current) return;
    moving.current = true;
    play("open");
    if (!calm) await animate(way, 1, { duration: 1.9, ease: [0.55, 0, 0.25, 1] });
    way.set(0);
    onArrive();
    moving.current = false;
  };

  if (!live) return <Desk copies={copies} />;
  return (
    <>
      <motion.div className="absolute inset-0" style={{ scale, transformOrigin: STILL }}>
        <Desk copies={copies} />
      </motion.div>
      {!calm && (
        <span aria-hidden="true" className="wakes pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#0b0c0d] text-white">
          <Monogram size={30} />
        </span>
      )}
      <button type="button" aria-label="Look closer at the screen" onClick={() => void dive()} className="absolute inset-0 z-30 cursor-zoom-in outline-offset-[-3px]" />
    </>
  );
}

/** The desktop at its real size, made small enough for the laptop. */
function Desk({ copies }: { copies: number }) {
  const dark = useDark();
  return (
    <div aria-hidden="true" inert className="absolute left-0 top-0 origin-top-left" style={{ width: LAPTOP.w, height: LAPTOP.h, transform: `scale(${RATIO})` }}>
      <Image src={`/media/projects/desktop-${dark ? "dark" : "light"}.webp`} alt="" fill sizes="640px" className="object-cover object-top" draggable={false} />
      {copies > 0 && (
        <div className="absolute overflow-hidden rounded-[14px] bg-window shadow-window" style={{ left: AT.x, top: AT.y, width: PAGE.w, height: PAGE.h }}>
          <Page copies={copies - 1} />
          <span className="absolute left-[14px] top-[14px] flex gap-[8px]">
            {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
              <i key={color} className="size-[12px] rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/.2)]" style={{ background: color }} />
            ))}
          </span>
        </div>
      )}
    </div>
  );
}
