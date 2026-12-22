"use client";

import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { LaptopFrame } from "../../../devices/frames";
import { ProjectIcon } from "../../../icons/project-icon";
import { Act, Away, BuiltWith, NextUp, Sheet, Story, WRAP, type PageProps, type Skin } from "../kit";

const LIME = "#c6ff3d";
const skin: Skin = {
  font: "font-geist",
  bg: "light-dark(#ffffff,#0a0a0b)",
  ink: "light-dark(#0a0a0b,#f5f5f6)",
  muted: "light-dark(#5f5f66,#a5a5ad)",
  line: "light-dark(#e4e4e7,#26262a)",
  card: "light-dark(#f1f1f3,#17171a)",
  accent: "light-dark(#0a0a0b,#c6ff3d)",
};
const shot = (name: string) => `/media/projects/portfolio-${name}.webp`;

export function FirstPortfolioPage(props: PageProps) {
  const { project: p } = props;
  return (
    <Sheet skin={skin} label={p.title}>
      <Hero {...props} />
      <Story project={p} />
      <Manifesto />
      <Reel {...props} />
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}

/* ------------------------------------------------------------------- hero */

/** The site opens with cards floating around a line of type. So does its page. */
const cards = [
  { name: "film", at: "right-[2%] top-[7%] w-[27%]", turn: 7, depth: 34 },
  { name: "timeline", at: "right-[33%] top-[3%] w-[21%]", turn: -8, depth: 18 },
  { name: "pass", at: "right-[-3%] top-[47%] w-[20%]", turn: -6, depth: 46 },
  { name: "archive", at: "right-[26%] top-[50%] w-[19%]", turn: 9, depth: 28 },
];

function Hero({ project: p, go }: PageProps) {
  const calm = useCalm();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const dx = useSpring(px, { stiffness: 60, damping: 18 });
  const dy = useSpring(py, { stiffness: 60, damping: 18 });
  return (
    <header
      className="relative isolate overflow-hidden bg-[#0a0a0b] text-white"
      onPointerMove={(e) => {
        if (calm || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - box.left) / box.width - 0.5);
        py.set((e.clientY - box.top) / Math.min(box.height, 700) - 0.5);
      }}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 hidden h-[600px] @3xl:block">
        {cards.map((card) => <Floating key={card.name} {...card} dx={dx} dy={dy} />)}
      </div>
      <div className={`${WRAP} pt-9 @3xl:pt-14`}>
        <div className="flex items-start gap-4">
          <ProjectIcon slug={p.slug} size={62} eager />
          <p className="pt-1 text-sm leading-[1.5]">{p.role}<br />{p.year}</p>
        </div>
        <h2 className="mt-9 text-[60px] font-medium leading-[.92] tracking-[-0.06em] @3xl:mt-12 @3xl:text-[128px]">
          First
          <br />
          <span className="relative inline-block">
            Portfolio
            <i aria-hidden="true" className="absolute -right-[.17em] bottom-[.13em] size-[.12em] rounded-full bg-[#ff4b3e]" />
            <motion.svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-[.13em] left-0 h-[.17em] w-full overflow-visible" fill="none" initial={{ clipPath: calm ? "inset(-60% -4% -60% -4%)" : "inset(-60% 104% -60% -4%)" }} animate={{ clipPath: "inset(-60% -4% -60% -4%)" }} transition={{ duration: 0.8, delay: 0.25, ease: "easeInOut" }}>
              <path d="M4 16C60 4 120 3 170 9s80 6 126-4" stroke={LIME} strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </motion.svg>
          </span>
        </h2>
        <p className="mt-8 max-w-[24ch] text-[22px] leading-[1.22] tracking-[-0.03em] @3xl:text-[27px]">{p.tagline}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {p.live && (
            <Act look="light" onClick={() => go(`${p.slug}#live`)} className="!bg-[#c6ff3d] !text-[#0a0a0b] hover:!bg-[#d3ff66]">
              <span aria-hidden="true" className="live-dot" />
              Use the live site
            </Act>
          )}
          {p.code && <Away href={p.code}>Read the code</Away>}
        </div>
        <button type="button" disabled={!p.live} onClick={() => go(`${p.slug}#live`)} aria-label="Use the live site" className="group mx-auto mt-14 block w-full max-w-[880px] rounded-[18px] outline-offset-8 @3xl:-mb-[90px] @3xl:mt-16">
          <LaptopFrame className="transition-transform duration-500 ease-out-soft group-hover:-translate-y-3">
            <Image src={shot("home-dark")} alt="The first portfolio's opening screen in dark mode: Interfaces that feel alive, with tilted cards around it" fill sizes="(min-width: 780px) 800px, 92vw" loading="eager" className="object-cover object-top" />
          </LaptopFrame>
        </button>
        <div className="h-9 @3xl:hidden" />
      </div>
    </header>
  );
}

function Floating({ name, at, turn, depth, dx, dy }: (typeof cards)[number] & { dx: ReturnType<typeof useSpring>; dy: ReturnType<typeof useSpring> }) {
  const x = useTransform(dx, (v) => v * -depth);
  const y = useTransform(dy, (v) => v * -depth);
  return (
    <motion.div className={`absolute ${at}`} style={{ x, y, rotate: turn }}>
      <Image src={shot(name)} alt="" width={1600} height={1000} sizes="300px" className="h-auto w-full rounded-[12px] shadow-[0_0_0_1px_rgb(255_255_255/.14),0_24px_50px_-18px_#000]" />
    </motion.div>
  );
}

/* ------------------------------------------------- one line, three crafts */

const WORDS = ["I design.", "I build.", "I create."];
const passes = [
  { id: "code", name: "Code", says: "First it is typed, like any other line of code." },
  { id: "cut", name: "Cut", says: "Then it is cut like a film, one shot for each sentence." },
  { id: "capture", name: "Capture", says: "Last, it is framed and brought into focus." },
] as const;

function Manifesto() {
  const calm = useCalm();
  const [at, setAt] = useState(0);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.45 });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (touched || calm || !seen) return;
    const timer = window.setTimeout(() => setAt((n) => (n + 1) % passes.length), 4600);
    return () => window.clearTimeout(timer);
  }, [at, touched, calm, seen]);
  const pass = passes[at];
  return (
    <section ref={box} className={`${WRAP} mt-20 @3xl:mt-28`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="max-w-[14ch] text-[32px] font-medium leading-[1.02] tracking-[-0.05em] @3xl:text-[52px]">One line, played three ways</h3>
        <div role="group" aria-label="Which way" className="flex gap-1.5">
          {passes.map((each, i) => (
            <button key={each.id} type="button" aria-pressed={i === at} onClick={() => (setAt(i), setTouched(true))} className="relative min-h-[40px] overflow-hidden rounded-full bg-[var(--pc)] px-5 text-sm font-medium aria-pressed:bg-[#0a0a0b] aria-pressed:text-[#c6ff3d] dark:aria-pressed:bg-[#c6ff3d] dark:aria-pressed:text-[#0a0a0b] phone:min-h-[46px]">
              {each.name}
            </button>
          ))}
        </div>
      </div>
      <div className="relative mt-7 aspect-[4/3] overflow-hidden rounded-[22px] bg-[#0a0a0b] text-white @3xl:aspect-[21/9]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={pass.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {pass.id === "code" ? <Typed calm={calm} /> : pass.id === "cut" ? <Cut calm={calm} /> : <Capture calm={calm} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-4 text-base text-[var(--pm)]">{pass.says}</p>
    </section>
  );
}

function Typed({ calm }: { calm: boolean }) {
  const text = WORDS.join(" ");
  const [n, setN] = useState(calm ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) return;
    const timer = window.setTimeout(() => setN(n + 1), 62);
    return () => window.clearTimeout(timer);
  }, [n, text.length]);
  return (
    <div className="grid size-full place-items-center px-6 font-mono text-[15px] leading-[1.9] @3xl:text-[30px]">
      <p aria-label={text}>
        <span aria-hidden="true">
          <span className="text-[#8f8f99]">1&nbsp;&nbsp;</span><span className="text-[#a99bff]">export const</span> manifesto <span className="text-[#8f8f99]">=</span>
          <br />
          <span className="text-[#8f8f99]">2&nbsp;&nbsp;</span>&nbsp;&nbsp;<span className="text-[#c6ff3d]">&quot;{text.slice(0, n)}</span>
          <i className="mx-[1px] inline-block h-[1.1em] w-[.55em] translate-y-[.2em] bg-[#c6ff3d]" />
          {n >= text.length && <span className="text-[#c6ff3d]">&quot;</span>}
        </span>
      </p>
    </div>
  );
}

function Cut({ calm }: { calm: boolean }) {
  const [n, setN] = useState(calm ? WORDS.length : 0);
  useEffect(() => {
    if (n >= WORDS.length) return;
    const timer = window.setTimeout(() => setN(n + 1), 900);
    return () => window.clearTimeout(timer);
  }, [n]);
  const holes = "h-[13px] bg-[repeating-linear-gradient(90deg,transparent_0_12px,#f5f5f6_12px_26px,transparent_26px_34px)] opacity-90 [border-radius:3px]";
  return (
    <div className="flex size-full flex-col justify-between bg-[#0a0a0b] py-3">
      <i aria-hidden="true" className={holes} />
      <div className="relative mx-3 my-3 flex-1 overflow-hidden rounded-[8px] bg-[#c6ff3d] text-[#0a0a0b]">
        {WORDS.map((word, i) => (
          <p key={word} className={`absolute inset-0 grid place-items-center text-[13cqw] font-semibold leading-none tracking-[-0.07em] @3xl:text-[116px] ${i % 2 ? "bg-[#0a0a0b] text-[#c6ff3d]" : "bg-[#c6ff3d]"}`} style={{ visibility: Math.min(n, WORDS.length - 1) === i ? "visible" : "hidden" }}>
            {word}
          </p>
        ))}
      </div>
      <i aria-hidden="true" className={holes} />
    </div>
  );
}

function Capture({ calm }: { calm: boolean }) {
  const corner = "absolute size-[34px] border-[#c6ff3d]";
  return (
    <div className="absolute inset-0">
      <Image src="/media/lock/night-wide.webp" alt="" fill sizes="(min-width: 780px) 1000px, 92vw" className="object-cover opacity-60" />
      <motion.div className="absolute inset-0 grid place-items-center text-center text-[10cqw] font-semibold leading-[.98] tracking-[-0.06em] @3xl:text-[80px]" initial={calm ? false : { filter: "blur(22px)", scale: 1.08 }} animate={{ filter: "blur(0px)", scale: 1 }} transition={{ duration: 1.7, ease: [0.3, 0, 0.1, 1] }}>
        <p>{WORDS.map((word) => <span key={word} className="block">{word}</span>)}</p>
      </motion.div>
      <i aria-hidden="true" className={`${corner} left-5 top-5 border-l-[3px] border-t-[3px]`} />
      <i aria-hidden="true" className={`${corner} right-5 top-5 border-r-[3px] border-t-[3px]`} />
      <i aria-hidden="true" className={`${corner} bottom-5 left-5 border-b-[3px] border-l-[3px]`} />
      <i aria-hidden="true" className={`${corner} bottom-5 right-5 border-b-[3px] border-r-[3px]`} />
      <span aria-hidden="true" className="absolute left-8 top-8 flex items-center gap-2 text-sm font-medium"><i className="watch-pulse size-[9px] rounded-full bg-[#ff4b3e]" />Rec</span>
    </div>
  );
}

/* ------------------------------------------------------------ the real one */

function Reel({ project: p, zoom }: PageProps) {
  const holes = "h-[16px] bg-[repeating-linear-gradient(90deg,transparent_0_13px,#fff_13px_31px,transparent_31px_40px)] bg-[position:0_0]";
  return (
    <section className="mt-20 bg-[#0a0a0b] py-14 text-white @3xl:mt-28 @3xl:py-20">
      <h3 className={`${WRAP} text-[32px] font-medium leading-[1.02] tracking-[-0.05em] @3xl:text-[52px]`}>The real screens</h3>
      <div className="no-bar mt-9 overflow-x-auto">
        <div className="w-max min-w-full bg-[#1b1b1e] py-[13px]">
          <i aria-hidden="true" className={`block ${holes}`} />
          <ul className="flex gap-[14px] px-5 py-[13px] @3xl:px-12">
            {p.images.map((image, i) => (
              <li key={image.src} className="flex-none">
                <button type="button" onClick={() => zoom(i)} aria-label={`Enlarge: ${image.caption}`} className="group relative block h-[230px] overflow-hidden rounded-[6px] outline-offset-2 outline-[#c6ff3d] @3xl:h-[330px]" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
                  <Image src={image.src} alt={image.alt} fill sizes="560px" className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-[1.035]" />
                </button>
              </li>
            ))}
          </ul>
          <i aria-hidden="true" className={`block ${holes}`} />
        </div>
      </div>
      <p className={`${WRAP} mt-5 text-base text-white/75`}>Pull the film sideways. Every frame is the site itself.</p>
    </section>
  );
}
