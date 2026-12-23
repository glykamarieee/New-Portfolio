"use client";

import { motion, useAnimate } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { PhoneFrame, PHONE, WatchFrame } from "../../../devices/frames";
import { LiveScreen, type LiveHandle } from "../../../devices/live-screen";
import { WatchApp, type WatchHandle, type WatchView } from "../../../devices/watch-app";
import { ShakeFigure } from "../../../figures/shake";
import { ProjectIcon } from "../../../icons/project-icon";
import { useSize } from "../../../system/window-context";
import { Switch } from "../../../ui/bits";
import { Swipe } from "../../../ui/swipe";
import { Act, Away, BuiltWith, Chapter, Crop, EVENING, NextUp, Sheet, Story, Truth, WRAP, type PageProps } from "../kit";
import { Install } from "./install";
import { safetrackSkin } from "./safetrack";

export function WatchPage(props: PageProps) {
  const { project: p } = props;
  return (
    <Sheet skin={safetrackSkin} label={p.title}>
      <Hero {...props} />
      <Story project={p} />
      <Order project={p} />
      {p.sections[0] && (
        <Chapter title={p.sections[0].heading} lead={p.sections[0].body}>
          <ShakeFigure />
          <Truth className="mt-4 text-[var(--pm)]">The movements are made up. The rule that judges them is the one in the watch app.</Truth>
        </Chapter>
      )}
      <Faces />
      <Install project={p} />
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}

/* ------------------------------------------------------------------- hero */

const says: Record<WatchView, string> = {
  home: "Press and hold the red button for three seconds.",
  place: "The watch shows whether you are somewhere safe.",
  status: "Everything the watch knows about itself.",
  counting: "Cancel it if this was a mistake.",
  sending: "Saved on the watch first. Now it goes out.",
  waiting: "No signal. The alert stays on the watch and keeps trying by itself.",
  sent: "Sent. The guardian's phone has it.",
  ask: "A child has to say they are safe before an alert is called off.",
  cancelled: "Cancelled in time. Nothing left the watch.",
  withdrawn: "Called off. The guardian was told it was a mistake.",
};

function Hero({ project: p }: PageProps) {
  const calm = useCalm();
  const box = useRef<HTMLElement>(null);
  const { w } = useSize(box);
  /** The watch stands beside the words, and further on the guardian's phone does too. */
  const beside = w >= 672;
  const wide = w >= 960;
  const watch = useRef<WatchHandle>(null);
  const phone = useRef<LiveHandle>(null);
  const [arm, animateArm] = useAnimate<HTMLDivElement>();
  const [signal, setSignal] = useState(true);
  const [view, setView] = useState<WatchView>("home");
  const [left, setLeft] = useState(5);
  const [sent, setSent] = useState(false);
  const [dark, setDark] = useState(true);
  const [live, setLive] = useState(false);
  const onLive = useCallback(() => setLive(true), []);
  const red = view === "counting";

  const onView = useCallback((next: WatchView, rest: number) => {
    setView(next);
    setLeft(rest);
    if (next === "counting") phone.current?.start();
    if (next === "home" || next === "withdrawn") setSent(false);
  }, []);
  const onSos = useCallback((method: string) => {
    setSent(true);
    phone.current?.send({ safetrack: "sos", method });
  }, []);
  const onWithdraw = useCallback(() => phone.current?.send({ safetrack: "cancel" }), []);
  const hear = useCallback((data: Record<string, unknown>) => {
    if (data.safetrack === "tone") setDark(Boolean(data.dark));
  }, []);

  const shake = async () => {
    if (!calm) await animateArm(arm.current, { x: [0, -26, 24, -28, 26, -22, 18, 0], rotate: [0, -7, 6, -8, 7, -5, 4, 0] }, { duration: 1.1, ease: "easeInOut" });
    watch.current?.shake();
  };

  return (
    <header ref={box} className="relative overflow-hidden bg-[#0d2a1e] text-white">
      <i aria-hidden="true" className="absolute inset-0 bg-[#b42318] [--x:50%] [--y:46%] @2xl:[--x:76%] @2xl:[--y:50%] @min-[960px]:[--x:55%]" style={{ clipPath: `circle(${red ? 150 : 0}% at var(--x) var(--y))`, transition: calm ? undefined : "clip-path .7s cubic-bezier(.22,.8,.3,1)" }} />
      <div className={`${WRAP} relative grid @2xl:min-h-[600px] @2xl:grid-cols-[minmax(0,1fr)_280px] @2xl:gap-6 @min-[960px]:min-h-[640px] @min-[960px]:grid-cols-[minmax(0,1fr)_minmax(270px,320px)_minmax(150px,204px)]`}>
        <div className="relative flex min-w-0 flex-col pt-9 @2xl:pb-9 @3xl:pt-14">
          {red && (
            <motion.p key={left} aria-hidden="true" className="tnum pointer-events-none absolute -left-3 top-1/2 hidden -translate-y-1/2 text-[380px] font-extrabold leading-[.8] tracking-[-0.08em] @2xl:block @min-[960px]:text-[440px]" initial={{ opacity: calm ? 1 : 0, scale: calm ? 1 : 1.14 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}>
              {left}
            </motion.p>
          )}
          <div className={`transition-opacity duration-300 ${red ? "@2xl:opacity-0" : ""}`}>
            <div className="flex items-start gap-4">
              <ProjectIcon slug={p.slug} size={62} eager />
              <p className="pt-1 text-sm font-medium leading-[1.5]">{p.role}<br />{p.year}</p>
            </div>
            <h2 className="mt-7 text-[50px] font-extrabold leading-[.95] tracking-[-0.055em] @3xl:text-[52px] @5xl:text-[72px]">{p.title}</h2>
            <p className="mt-4 max-w-[20ch] text-[22px] font-bold leading-[1.2] tracking-[-0.025em] @3xl:text-[25px]">{p.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {p.downloads?.filter((d) => d.device === "watch").map((d) => <Away key={d.device} href={d.url} look="light">Watch APK</Away>)}
              {p.code && <Away href={p.code}>Read the code</Away>}
            </div>
          </div>
          <div className="relative mt-auto hidden pt-8 @2xl:block">
            <Controls view={view} signal={signal} setSignal={setSignal} shake={shake} />
            {sent && beside && !wide && <Arrived />}
          </div>
        </div>

        <div className="relative mx-auto mb-5 mt-6 w-[270px] @2xl:m-0 @2xl:w-auto">
          <div ref={arm} className="@2xl:absolute @2xl:inset-x-0 @2xl:top-1/2 @2xl:-translate-y-1/2">
            <WatchFrame strap={beside ? 0.72 : 0.22} pressed={red}>
              <WatchApp ref={watch} signal={signal} onView={onView} onSos={onSos} onWithdraw={onWithdraw} />
            </WatchFrame>
          </div>
        </div>

        <div className="relative hidden flex-col justify-end @min-[960px]:flex">
          {wide && (
            <motion.div className="relative" animate={sent && !calm ? { y: -26, rotate: [0, -2.4, 2.4, -2, 2, 0] } : { y: 0, rotate: 0 }} transition={{ y: { type: "spring", visualDuration: 0.5, bounce: 0.2 }, rotate: { duration: 0.55, delay: 0.35 } }}>
              <p className="mb-3 text-center text-sm font-bold leading-[1.4]">{sent ? "It has arrived" : "The guardian's phone"}</p>
              <div className="-mb-20">
                <PhoneFrame dark={dark} time={live ? undefined : EVENING}>
                  <LiveScreen ref={phone} eager src="/apps/safetrack/home?demo=still&top=44&theme=light" title="the guardian's SafeTrack app" poster="/media/projects/safetrack-home.webp" width={PHONE.w} height={PHONE.h} sizes="220px" onMessage={hear} onLive={onLive} />
                </PhoneFrame>
              </div>
            </motion.div>
          )}
        </div>

        <div className="relative pb-9 @2xl:hidden">
          <Controls view={view} signal={signal} setSignal={setSignal} shake={shake} />
          {sent && !beside && <Arrived />}
        </div>
      </div>
    </header>
  );
}

/** What the guardian sees, where there is no room for the whole phone. */
function Arrived() {
  const calm = useCalm();
  return (
    <motion.figure className="mt-6 rounded-[24px] bg-white p-2 text-[#0d2a1e]" initial={{ opacity: 0, y: calm ? 0 : 24 }} animate={{ opacity: 1, y: 0 }}>
      <Crop src="/media/projects/safetrack-sos.webp" of={[PHONE.w, PHONE.h]} box={[0, 40, 390, 68]} alt="The guardian's phone: SOS active, Mia Santos needs help" radius={18} />
      <figcaption className="px-2 pb-1 pt-2 text-sm font-bold">The guardian&apos;s phone, a moment later</figcaption>
    </motion.figure>
  );
}

function Controls({ view, signal, setSignal, shake }: { view: WatchView; signal: boolean; setSignal: (on: boolean) => void; shake: () => void }) {
  return (
    <>
      <p role="status" className="min-h-[46px] max-w-[34ch] text-base font-bold leading-[1.45]">{says[view]}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Act disabled={!["home", "place", "status"].includes(view)} onClick={shake}>Shake the watch</Act>
        <span className="flex items-center gap-2.5 text-sm font-bold">
          <Switch checked={signal} onChange={setSignal} label="Watch has a signal" />
          Watch has a signal
        </span>
      </div>
      <Truth className="mt-5 max-w-[44ch] font-medium">Rebuilt for the web from the watch app&apos;s source, with the same screens and timings. Nothing is sent.</Truth>
    </>
  );
}

/* -------------------------------------------------------------- the order */

const at: WatchView[] = ["home", "counting", "sending", "sent"];

function Order({ project: p }: Pick<PageProps, "project">) {
  return (
    <Chapter title="From a wrist to a guardian" wide>
      <ol className="grid gap-x-6 gap-y-12 @lg:grid-cols-2 @3xl:grid-cols-4">
        {p.flow.map(({ step, detail }, i) => (
          <li key={step} className="relative">
            {i > 0 && <i aria-hidden="true" className="absolute right-[calc(100%-18px)] top-[98px] hidden h-[3px] w-[60px] rounded-full bg-[var(--pa)] @3xl:block" />}
            <div className="relative mx-auto w-[196px] @3xl:w-full @3xl:max-w-[216px]" inert>
              <WatchFrame strap={0.1}><WatchApp still={at[i]} /></WatchFrame>
            </div>
            <h4 className="mt-4 text-lg font-bold tracking-[-0.02em]">{step}</h4>
            <p className="mt-1 text-base leading-[1.5] text-[var(--pm)]">{detail}</p>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}

const faces: [WatchView, string][] = [["place", "Whether you are somewhere safe"], ["status", "Whether the watch is working"], ["waiting", "Honest about having no signal"], ["ask", "Asks before it calls an alert off"], ["cancelled", "Says plainly that nothing was sent"]];

function Faces() {
  return (
    <section className="mt-20 overflow-hidden bg-[#0d2a1e] py-14 text-white @3xl:mt-28 @3xl:py-20">
      <div className={WRAP}>
        <h3 className="max-w-[18ch] text-[28px] font-bold leading-[1.1] tracking-[-0.03em] @3xl:text-[36px]">Written for a child to read</h3>
        <p className="mt-3 max-w-[52ch] text-base leading-[1.6] text-white/80">Short words, one thing on each screen, and buttons that a small thumb can hit.</p>
      </div>
      <Swipe label="Screens of the watch app" className="mt-10" row="gap-9 px-5 pb-2 @3xl:gap-7 @3xl:px-12 @6xl:justify-center" middle="96px">
        {faces.map(([view, text]) => (
          <li key={view} className="w-[190px] flex-none text-center @3xl:w-[186px] @3xl:shrink">
            <div inert><WatchFrame strap={0.08}><WatchApp still={view} /></WatchFrame></div>
            <p className="mx-auto mt-4 max-w-[20ch] text-sm font-medium leading-[1.4] text-white/85">{text}</p>
          </li>
        ))}
      </Swipe>
    </section>
  );
}
