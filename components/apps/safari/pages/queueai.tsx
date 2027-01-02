"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useCalm } from "@/lib/hooks";
import { nextTicket, PRIORITY_RATIO } from "@/lib/rules";
import { LAPTOP, LaptopFrame, PhoneFrame } from "../../../devices/frames";
import { ProjectIcon } from "../../../icons/project-icon";
import { Act, Away, BuiltWith, Chapter, Crop, NextUp, Sheet, Story, Truth, WRAP, type PageProps, type Skin } from "../kit";

const skin: Skin = {
  font: "font-host",
  bg: "light-dark(#f1fafc,#05202b)",
  ink: "light-dark(#062b3a,#ecf8fb)",
  muted: "light-dark(#48636f,#a2bfca)",
  line: "light-dark(#d2e5eb,#1a4453)",
  card: "light-dark(#ffffff,#0b2b38)",
  accent: "light-dark(#0860b8,#ffdb5c)",
};
const SCREEN: [number, number] = [LAPTOP.w, LAPTOP.h];

export function QueueAiPage(props: PageProps) {
  const { project: p } = props;
  return (
    <Sheet skin={skin} label={p.title}>
      <Hero {...props} />
      <Story project={p} />
      <Chapter title="One visit, from the door to the counter" wide>
        <div className="grid gap-10 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-14">
          <div className="mx-auto w-[min(270px,74vw)] @3xl:mx-0">
            <PhoneFrame><Image src="/media/projects/ducq-phone-branch.webp" alt="A branch page on a phone, with each service, how many are waiting and a button to join" fill sizes="270px" className="object-cover object-top" /></PhoneFrame>
          </div>
          <ol className="self-center border-t border-[var(--pl)]">
            {p.flow.map(({ step, detail }) => (
              <li key={step} className="border-b border-[var(--pl)] py-6 @3xl:grid @3xl:grid-cols-[110px_minmax(0,1fr)] @3xl:gap-6">
                <h4 className="text-xl font-extrabold tracking-[-0.02em]">{step}</h4>
                <p className="mt-1 max-w-[46ch] text-base leading-[1.55] text-[var(--pm)] @3xl:mt-0">{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </Chapter>
      {p.sections.map((s, i) => (
        <Chapter key={s.heading} title={s.heading} lead={s.body} wide={i > 0}>
          {i === 0 && <Crop src="/media/projects/ducq-branch.webp" of={SCREEN} box={[152, 196, 710, 430]} alt="Two services at one branch, each with the people waiting and an estimated time" radius={14} className="shadow-[0_0_0_1px_var(--pl),0_24px_50px_-30px_rgb(0_0_0/.5)]" sizes="(min-width: 780px) 620px, 92vw" />}
        </Chapter>
      ))}
      <Screens {...props} />
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}

/* ------------------------------------------------------ the ticket machine */

interface Ticket { id: number; label: string; priority: boolean }
const ticket = (id: number, priority: boolean): Ticket => ({ id, label: `${priority ? "P" : "A"}-${String(id).padStart(3, "0")}`, priority });
const START = { now: ticket(11, false), waiting: [12, 13, 14, 15, 16].map((n) => ticket(n, n === 13 || n > 14)), streak: 0, last: 16, why: "Press the button to call the next ticket." };
const ROOM = 8;

function Hero({ project: p, go }: PageProps) {
  const calm = useCalm();
  const [line, setLine] = useState(START);
  const { now, waiting, why } = line;
  const full = waiting.length >= ROOM;

  const call = () =>
    setLine((l) => {
      const next = nextTicket(l.waiting, l.streak);
      if (!next) return l;
      const called = l.waiting[next.at];
      const held = l.waiting.some((t) => t.priority);
      return {
        ...l,
        now: called,
        waiting: l.waiting.filter((t) => t !== called),
        streak: next.streak,
        why: called.priority
          ? `Priority ticket ${next.streak} of ${PRIORITY_RATIO} in a row.`
          : held
            ? `${PRIORITY_RATIO} priority tickets have gone, so a regular one goes now.`
            : "The regular ticket that waited longest.",
      };
    });
  const take = (priority: boolean) => setLine((l) => (l.waiting.length >= ROOM ? l : { ...l, last: l.last + 1, waiting: [...l.waiting, ticket(l.last + 1, priority)] }));

  return (
    <header className="relative isolate overflow-hidden bg-[#0859ac] text-white">
      <div className={`${WRAP} pb-10 pt-9 @3xl:pb-14 @3xl:pt-14`}>
        <div className="grid gap-10 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)] @3xl:items-end @3xl:gap-14">
          <div>
            <div className="flex items-start gap-4">
              <ProjectIcon slug={p.slug} size={62} eager className="rounded-[14px] ring-1 ring-white/30" />
              <p className="pt-1 text-sm font-medium leading-[1.5]">{p.role}<br />{p.year}</p>
            </div>
            <h2 className="mt-7 text-[min(76px,19cqw)] font-extrabold leading-[.92] tracking-[-0.05em] @5xl:text-[112px]">{p.title}</h2>
            <p className="mt-4 max-w-[26ch] text-[22px] [text-wrap:balance] leading-[1.24] tracking-[-0.015em] @3xl:text-[27px]">{p.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {p.live && <Act onClick={() => go(`${p.slug}#live`)}>Use the live site</Act>}
              {p.code && <Away href={p.code}>Read the code</Away>}
            </div>
          </div>

          <div className="drop-shadow-[0_22px_30px_rgb(0_0_0/.32)]">
            <Image src="/media/projects/ducq-puddle.webp" alt="Puddle, the blue plush duck that helps people in Ducq" width={480} height={480} sizes="170px" className="mx-auto -mb-5 block h-auto w-[170px]" />
            <Stub>
              <div className="px-6 pb-5 pt-6">
                <p className="text-base font-bold">Now calling</p>
                <div className="relative h-[92px] overflow-hidden @3xl:h-[104px]" role="status" aria-label={`Now calling ${now.label}. ${why}`}>
                  <AnimatePresence initial={false}>
                    <motion.p
                      key={now.id}
                      aria-hidden="true"
                      className="tnum absolute inset-0 text-[84px] font-extrabold leading-[1.16] tracking-[-0.045em] @3xl:text-[96px]"
                      initial={calm ? { opacity: 0 } : { y: "100%" }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={calm ? { opacity: 0 } : { y: "-100%" }}
                      transition={calm ? { duration: 0.15 } : { type: "spring", visualDuration: 0.45, bounce: 0.12 }}
                    >
                      {now.label}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
              <div className="border-t-2 border-dashed border-[#d2e5eb] px-6 pb-6 pt-5">
                <p aria-hidden="true" className="min-h-[44px] text-base leading-[1.35] text-[#48636f]">{why}</p>
                <Act look="ink" onClick={call} disabled={!waiting.length} className="mt-4 w-full !rounded-full !bg-[#0a70d2] !text-white">Call next</Act>
              </div>
            </Stub>
          </div>
        </div>

        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold">{waiting.length ? `${waiting.length} waiting` : "Nobody is waiting"}</h3>
            <div className="flex flex-wrap gap-2">
              <Act look="ghost" onClick={() => take(false)} disabled={full}>Take a number</Act>
              <Act look="ghost" onClick={() => take(true)} disabled={full}>Take a priority number</Act>
            </div>
          </div>
          <ul className="mt-5 flex min-h-[70px] flex-wrap gap-3">
            <AnimatePresence initial={false} mode="popLayout">
              {waiting.map((t) => (
                <motion.li
                  key={t.id}
                  layout={!calm}
                  initial={calm ? { opacity: 0 } : { opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={calm ? { opacity: 0 } : { opacity: 0, y: -40 }}
                  transition={{ type: "spring", visualDuration: 0.38, bounce: 0.16 }}
                  className={`tnum min-w-[104px] rounded-[14px] px-4 py-2.5 text-[#062b3a] ${t.priority ? "bg-[#ffdb5c]" : "bg-white"}`}
                >
                  <b className="block text-xl font-extrabold leading-[1.2] tracking-[-0.02em]">{t.label}</b>
                  <span className="block text-xs font-medium">{t.priority ? "Priority" : "Regular"}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
        <Truth className="mt-6 max-w-[64ch] text-white/85">The calling rule from the real database, on made-up tickets.</Truth>
      </div>
    </header>
  );
}

/** A paper ticket, with a bite out of each side where it tears. */
const Stub = ({ children }: { children: ReactNode }) => (
  <div className="relative overflow-hidden rounded-[24px] bg-white text-[#062b3a] [mask:radial-gradient(circle_11px_at_0_161px,transparent_98%,#000)_left/51%_100%_no-repeat,radial-gradient(circle_11px_at_100%_161px,transparent_98%,#000)_right/51%_100%_no-repeat] @3xl:[mask:radial-gradient(circle_11px_at_0_173px,transparent_98%,#000)_left/51%_100%_no-repeat,radial-gradient(circle_11px_at_100%_173px,transparent_98%,#000)_right/51%_100%_no-repeat]">
    {children}
  </div>
);

/* ----------------------------------------------------------------- screens */

function Screens({ project: p, zoom }: PageProps) {
  const wide = p.images.map((image, i) => ({ image, i })).filter(({ image }) => image.width > image.height);
  const [first, ...rest] = wide;
  if (!first) return null;
  return (
    <Chapter title="The real screens" wide>
      <button type="button" aria-label={`Enlarge: ${first.image.caption}`} onClick={() => zoom(first.i)} className="block w-full outline-offset-4 transition-transform duration-300 ease-out-soft hover:-translate-y-1">
        <LaptopFrame><Image src={first.image.src} alt={first.image.alt} fill sizes="(min-width: 780px) 1040px, 92vw" className="object-cover" /></LaptopFrame>
      </button>
      <div className="mt-12 grid gap-x-8 gap-y-10 @3xl:grid-cols-3">
        {rest.map(({ image, i }) => (
          <figure key={image.src}>
            <button type="button" aria-label={`Enlarge: ${image.caption}`} onClick={() => zoom(i)} className="block w-full overflow-hidden rounded-[12px] shadow-[0_0_0_1px_var(--pl)] outline-offset-4 transition-transform duration-300 ease-out-soft hover:-translate-y-1">
              <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 780px) 340px, 92vw" className="block h-auto w-full" />
            </button>
            <figcaption className="mt-3 text-sm text-[var(--pm)]">{image.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Chapter>
  );
}
