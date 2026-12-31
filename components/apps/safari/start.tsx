"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import type { Project } from "@/content/types";
import { WatchFrame } from "../../devices/frames";
import { WatchApp } from "../../devices/watch-app";
import { AppIcon } from "../../icons/app-icons";
import { ProjectIcon } from "../../icons/project-icon";
import { useSize } from "../../system/window-context";
import { Todo } from "../../ui/bits";
import { Swipe } from "../../ui/swipe";
import { Crop, Product } from "./kit";

type Go = (slug: string) => void;

/** Where each product stands. `left` and `width` are shares of the stage, `up` is how far back it stands. */
const spots: Record<string, { left: number; up: number; width: number; layer: number; drift: number }> = {
  restocksense: { left: 28, up: 9.5, width: 41, layer: 2, drift: 14 },
  queueai: { left: 2.5, up: 5.2, width: 13, layer: 3, drift: 24 },
  safetrack: { left: 18, up: 3, width: 13.6, layer: 4, drift: 30 },
  nuu: { left: 66, up: 3.4, width: 13.6, layer: 3, drift: 26 },
  "safetrack-watch": { left: 84, up: 3.4, width: 11.6, layer: 3, drift: 34 },
};
const voices: Record<string, string> = {
  safetrack: "font-jakarta font-extrabold tracking-[-0.06em]",
  "safetrack-watch": "font-jakarta font-extrabold tracking-[-0.06em]",
  queueai: "font-overpass font-extrabold tracking-[-0.055em]",
  nuu: "font-nuu",
  restocksense: "font-geist font-light tracking-[-0.07em]",
};
const plainVoice = "font-bold tracking-[-0.058em]";

export function StartPage({ go }: { go: Go }) {
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const github = site.profile.socials.find((s) => s.label === "GitHub");
  if (!site.projects.length) return <p className="p-8"><Todo file="content/projects.ts">Add a project</Todo></p>;
  return (
    <div ref={box} className="@container min-h-full pb-12">
      <h2 className="sr-only">Projects</h2>
      {w > 0 && (w >= 640 ? <Stage go={go} /> : <Slides go={go} />)}

      <nav aria-label="Favorites" className="mx-auto max-w-[1080px] px-5 pt-9 @3xl:px-10">
        <ul className="grid grid-cols-4 gap-x-1 gap-y-6 @3xl:grid-cols-8">
          {site.projects.map((p) => (
            <Favorite key={p.slug} label={p.title} onClick={() => go(p.slug)} icon={<ProjectIcon slug={p.slug} size={64} eager />} />
          ))}
          {github && <Favorite label="GitHub" href={github.url} icon={<AppIcon id="github" size={64} />} />}
          <Favorite label="Contact card" onClick={(e) => openApp("contacts", undefined, e.currentTarget)} icon={<AppIcon id="contacts" size={64} />} />
          <Favorite label="All on one page" href="/simple" icon={<AppIcon id="notes" size={64} />} />
        </ul>
      </nav>

      <Closeups go={go} />
    </div>
  );
}

function Favorite({ label, icon, href, onClick }: { label: string; icon: ReactNode; href?: string; onClick?: (e: React.MouseEvent<HTMLElement>) => void }) {
  const inside = (
    <>
      <span className="block transition-transform duration-300 ease-out-soft group-hover:-translate-y-1.5 group-active:translate-y-0">{icon}</span>
      <span className="mt-2.5 block px-1 text-xs font-medium leading-[1.3]">{label}</span>
    </>
  );
  const shape = "group flex w-full flex-col items-center rounded-[16px] py-1 text-center";
  const away = href?.startsWith("http");
  return (
    <li>
      {href ? (
        <a href={href} className={shape} {...(away ? { target: "_blank", rel: "noreferrer" } : {})}>{inside}{away && <span className="sr-only">(opens in a new tab)</span>}</a>
      ) : (
        <button type="button" onClick={onClick} className={shape}>{inside}</button>
      )}
    </li>
  );
}

/* ------------------------------------------------- the products, on a stage */

function Stage({ go }: { go: Go }) {
  const calm = useCalm();
  const [on, setOn] = useState("");
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 70, damping: 20 });
  const y = useSpring(py, { stiffness: 70, damping: 20 });
  const lit = site.projects.find((p) => p.slug === on);
  const paint = { "--stage": lit?.color.base ?? "light-dark(#d6dcdf,#191c20)", color: lit?.color.ink ?? "light-dark(#14171a,#f2f4f5)" } as CSSProperties;
  return (
    <section
      aria-label="Projects"
      className="relative isolate overflow-hidden bg-[var(--stage)] transition-[background-color,color] duration-500"
      style={paint}
      onPointerMove={(e) => {
        if (calm || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => (setOn(""), px.set(0), py.set(0))}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOn("")}
    >
      {/* The light above and the floor below. */}
      <i aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(255_255_255/.26),transparent_52%)] dark:bg-[linear-gradient(180deg,rgb(255_255_255/.07),transparent_52%)]" />
      <i aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[31%] bg-[linear-gradient(180deg,rgb(0_0_0/.17),rgb(0_0_0/.05))]" />

      <div className="@container relative mx-auto aspect-[100/51] max-w-[1240px]">
        <div aria-hidden={!lit} className="pointer-events-none absolute inset-x-0 top-[1.7cqw] grid place-items-center text-center leading-none">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={lit?.slug ?? "start"}
              className={`whitespace-nowrap text-[10.9cqw] ${lit ? voices[lit.slug] ?? plainVoice : plainVoice}`}
              initial={calm ? { opacity: 0 } : { opacity: 0, y: "18%", filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.34, ease: [0.22, 0.8, 0.3, 1] }}
            >
              {lit?.title ?? "Pick one up"}
            </motion.p>
          </AnimatePresence>
        </div>

        {site.projects.map((p, i) => (
          <Standing key={p.slug} project={p} at={i} on={on} setOn={setOn} go={go} x={x} y={y} calm={calm} />
        ))}

        <div className="absolute inset-x-[33%] bottom-[2.4cqw] z-10 text-center">
          <p className="text-sm font-medium leading-[1.35] [text-wrap:balance] @3xl:text-base">{lit ? lit.tagline : "Every screen here is the real project."}</p>
        </div>
      </div>
    </section>
  );
}

function Standing({ project: p, at, on, setOn, go, x, y, calm }: { project: Project; at: number; on: string; setOn: (slug: string) => void; go: Go; x: MotionValue<number>; y: MotionValue<number>; calm: boolean }) {
  const spot = spots[p.slug] ?? { left: 40, up: 26, width: 20, layer: 0, drift: 6 };
  const dx = useTransform(x, (v) => v * -spot.drift);
  const dy = useTransform(y, (v) => v * spot.drift * -0.35);
  const lit = on === p.slug;
  return (
    <motion.div className="absolute" style={{ left: `${spot.left}%`, bottom: `${spot.up}cqw`, width: `${spot.width}%`, zIndex: lit ? 6 : spot.layer, x: dx, y: dy }}>
      <motion.div
        className="origin-bottom"
        initial={calm ? false : { y: 70, opacity: 0 }}
        animate={{ y: lit && !calm ? -12 : 0, opacity: 1, scale: lit ? 1.09 : 1, filter: on && !lit ? "brightness(.5) saturate(.7)" : "brightness(1) saturate(1)" }}
        transition={{ type: "spring", visualDuration: 0.42, bounce: 0.2, delay: on ? 0 : at * 0.05, filter: { duration: 0.3 } }}
      >
        <Product slug={p.slug} eager strap={0.34} sizes={`${Math.round(spot.width * 12.4)}px`} />
      </motion.div>
      <button
        type="button"
        aria-label={`${p.title}. ${p.tagline}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOn(p.slug)}
        onFocus={() => setOn(p.slug)}
        onClick={() => go(p.slug)}
        className="absolute inset-0 cursor-pointer rounded-[18px] outline-offset-4 outline-current"
      />
    </motion.div>
  );
}

/** The same products where there is no room to stand side by side. */
function Slides({ go }: { go: Go }) {
  return (
    <Swipe label="Projects" row="gap-3 px-4 pt-4 pointer-coarse:snap-x pointer-coarse:snap-mandatory">
      {site.projects.map((p, i) => {
        const watch = p.slug === "safetrack-watch";
        return (
          <li key={p.slug} className="relative h-[470px] w-[86%] max-w-[380px] flex-none snap-center overflow-hidden rounded-[30px]" style={{ background: p.color.base, color: p.color.ink }}>
            <div className="px-6 pt-6">
              <ProjectIcon slug={p.slug} size={50} eager={i < 2} />
              <p className={`mt-4 text-[38px] leading-[.98] ${voices[p.slug] ?? plainVoice}`}>{p.title}</p>
              <p className="mt-2 max-w-[24ch] text-base leading-[1.35] opacity-90">{p.tagline}</p>
            </div>
            <div aria-hidden="true" className={`absolute ${["safetrack", "nuu", "queueai"].includes(p.slug) ? "left-1/2 top-[212px] w-[232px] -translate-x-1/2" : watch ? "left-1/2 top-[214px] w-[196px] -translate-x-1/2" : "-right-[38%] bottom-9 w-[126%]"}`}>
              <Product slug={p.slug} eager={i < 2} strap={0.3} sizes="380px" />
            </div>
            <button type="button" onClick={() => go(p.slug)} aria-label={`Open ${p.title}`} className="absolute inset-0 rounded-[30px] outline-offset-[-6px] outline-current" />
          </li>
        );
      })}
    </Swipe>
  );
}

/* ------------------------------------------ straight to the interesting part */

const PHONE_SCREEN: [number, number] = [390, 844];
const LAPTOP_SCREEN: [number, number] = [1440, 900];

function Closeups({ go }: { go: Go }) {
  const has = (slug: string) => site.projects.some((p) => p.slug === slug);
  const cards: { slug: string; title: string; says: string; wide: boolean; full?: boolean; dark: boolean; paint: string; art: ReactNode }[] = [
    {
      slug: "safetrack-watch", title: "Hold SOS on the watch", says: "Three seconds, and a phone beside it rings.", wide: false, dark: true, paint: "#7d1a12",
      art: (
        <div inert className="absolute -right-[92px] top-1/2 w-[262px] -translate-y-1/2 rotate-[-14deg] transition-transform duration-500 ease-out-soft group-hover:-translate-x-3 group-hover:rotate-[-8deg] @3xl:-right-[104px] @3xl:w-[310px]">
          <WatchFrame strap={0.4}><WatchApp still="home" /></WatchFrame>
        </div>
      ),
    },
    {
      slug: "safetrack", title: "Walk Mia home from school", says: "The app follows, street by street.", wide: true, dark: true, paint: "#15803d",
      art: (
        <div className="absolute inset-0">
          <Crop src="/media/projects/safetrack-location.webp" dark="/media/projects/safetrack-location-dark.webp" of={PHONE_SCREEN} box={[0, 238, 335, 206]} alt="" radius={0} sizes="480px" className="ml-auto w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.05] @lg:w-[480px]" />
          <i className="absolute inset-0 bg-[linear-gradient(90deg,#0d3d22_4%,rgb(13_61_34/.72)_34%,transparent_70%)] @lg:bg-[linear-gradient(90deg,#0d3d22_0,#0d3d22_calc(100%-479px),rgb(13_61_34/.66)_calc(100%-330px),transparent_calc(100%-150px))]" />
        </div>
      ),
    },
    {
      slug: "nuu", title: "Walk into a bamboo hall", says: "Scroll from the door to your table.", wide: true, full: true, dark: true, paint: "#241b15",
      art: (
        <div className="absolute inset-0">
          <Image src="/media/cafe/seat-upstairs.webp" alt="" fill sizes="(min-width: 780px) 1000px, 92vw" className="object-cover object-[50%_58%] transition-transform duration-[1400ms] ease-out-soft group-hover:scale-[1.12]" />
          <i className="absolute inset-0 bg-[linear-gradient(90deg,rgb(30_20_13/.92),rgb(30_20_13/.5)_38%,transparent_66%)]" />
        </div>
      ),
    },
    {
      slug: "restocksense", title: "Take some soap", says: "Watch the level fall, then refill it.", wide: true, dark: false, paint: "#e1e3e1",
      art: (
        <div className="absolute inset-y-0 right-0 @3xl:right-6">
          <Crop src="/media/projects/restocksense-detail.webp" of={LAPTOP_SCREEN} box={[592, 292, 470, 462]} alt="" radius={0} sizes="840px" className="h-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.05]" />
          <i className="absolute inset-y-0 -left-px w-[90px] bg-[linear-gradient(90deg,#e1e3e1,transparent)]" />
          <i className="absolute inset-y-0 -right-px w-[40px] bg-[linear-gradient(270deg,#e1e3e1,transparent)]" />
        </div>
      ),
    },
    {
      slug: "queueai", title: "Call the next ticket", says: "See who goes first, and why.", wide: false, dark: true, paint: "#1f3a5f",
      art: (
        <Crop src="/media/projects/queueai-home.webp" of={LAPTOP_SCREEN} box={[796, 142, 460, 362]} alt="" radius={10} sizes="300px" className="!absolute -right-[112px] top-[44%] w-[262px] -translate-y-1/2 rotate-[7deg] shadow-[0_20px_40px_-14px_rgb(0_0_0/.6)] transition-transform duration-500 ease-out-soft group-hover:-translate-x-4 group-hover:rotate-[3deg] @3xl:-right-[136px] @3xl:w-[300px]" />
      ),
    },
  ];
  return (
    <section className="mx-auto max-w-[1080px] px-5 pt-12 @3xl:px-10">
      <h3 className="text-xl font-bold tracking-[-0.022em]">Skip to the good part</h3>
      <ul className="mt-4 grid gap-3 @3xl:grid-cols-12">
        {cards.filter((card) => has(card.slug)).map((card) => (
          <li
            key={card.slug}
            className={`group relative isolate h-[208px] overflow-hidden rounded-[26px] @3xl:h-[236px] ${card.full ? "@3xl:col-span-12" : card.wide ? "@3xl:col-span-7" : "@3xl:col-span-5"} ${card.dark ? "text-white" : "text-[#111312]"}`}
            style={{ background: card.paint }}
          >
            <div aria-hidden="true" className="absolute inset-0 -z-10">{card.art}</div>
            <div className={`flex h-full flex-col justify-end py-6 pl-6 ${card.wide ? "max-w-[240px]" : "max-w-[47%]"}`}>
              <h4 className="text-[23px] font-bold leading-[1.06] tracking-[-0.032em] [text-wrap:balance]">{card.title}</h4>
              <p className="mt-1.5 text-sm leading-[1.4] opacity-90">{card.says}</p>
            </div>
            <button type="button" onClick={() => go(card.slug)} aria-label={card.title} className="absolute inset-0 cursor-pointer rounded-[26px] outline-offset-[-5px] outline-current" />
          </li>
        ))}
      </ul>
    </section>
  );
}
