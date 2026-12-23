"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { useCalm } from "@/lib/hooks";
import { LAPTOP, LaptopFrame, PHONE, PhoneFrame } from "../../../devices/frames";
import { LiveScreen, type LiveHandle } from "../../../devices/live-screen";
import { ScaleTrace } from "../../../figures/scale-trace";
import { ProjectIcon } from "../../../icons/project-icon";
import { useSize } from "../../../system/window-context";
import { Act, Away, BuiltWith, Chapter, Crop, NextUp, Sheet, Story, Truth, WRAP, type PageProps, type Skin } from "../kit";

const skin: Skin = {
  font: "font-geist",
  bg: "light-dark(#fafaf8,#111312)",
  ink: "light-dark(#111312,#f5f6f3)",
  muted: "light-dark(#5e625f,#a5aaa6)",
  line: "light-dark(#e2e4df,#2b2f2c)",
  card: "light-dark(#eeefeb,#1c1f1d)",
  accent: "light-dark(#0a7a33,#1fd65f)",
};
const SCREEN: [number, number] = [LAPTOP.w, LAPTOP.h];

export function RestockSensePage(props: PageProps) {
  const { project: p } = props;
  return (
    <Sheet skin={skin} label={p.title}>
      <Hero {...props} />
      <Story project={p} />
      <Chain project={p} />
      {p.sections[0] && (
        <Chapter title={p.sections[0].heading} lead={p.sections[0].body}>
          <Crop src="/media/projects/restocksense-calibrate.webp" of={SCREEN} box={[60, 60, 1320, 560]} alt="The setup page: empty the scale, add a known weight, check the reading" radius={22} className="shadow-[0_0_0_1px_var(--pl),0_24px_50px_-30px_rgb(0_0_0/.5)]" sizes="(min-width: 780px) 620px, 92vw" />
        </Chapter>
      )}
      <Screens {...props} />
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}

/** The dashboard's own colors for a level. */
const paint = (level: number) => (level <= 20 ? "#f2603f" : level <= 50 ? "#f2ab45" : "#1fd65f");

function Hero({ project: p, go }: PageProps) {
  const calm = useCalm();
  const box = useRef<HTMLElement>(null);
  const { w } = useSize(box);
  const wide = w >= 768;
  const screen = useRef<LiveHandle>(null);
  const [soap, setSoap] = useState({ percent: 68, name: "Clinic" });
  const hear = useCallback((data: Record<string, unknown>) => {
    if (data.restocksense === "level") setSoap({ percent: Number(data.percent), name: String(data.name) });
  }, []);
  const { percent, name } = soap;
  const color = paint(percent);

  return (
    <header ref={box} className="relative isolate overflow-hidden bg-[#fafaf8] text-[#111312]">
      <Contours />
      {/* The soap behind everything stands as high as the soap in the bottle. */}
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10" initial={false} animate={{ y: `${100 - 8 - percent * 0.56}%` }} transition={calm ? { duration: 0 } : { type: "spring", visualDuration: 1.1, bounce: 0.18 }}>
        <svg viewBox="0 0 2400 90" preserveAspectRatio="none" className="soap-wave absolute -top-[42px] left-0 h-[44px] w-[200%]" style={{ fill: color, transition: "fill .6s" }}>
          <path d="M0 46C150 6 300 6 450 40s300 40 450 6 200-40 300-6v50H0ZM1200 46c150-40 300-40 450-6s300 40 450 6 200-40 300-6v50H1200Z" />
        </svg>
        <div className="absolute inset-0" style={{ background: color, transition: "background .6s" }} />
        {[[12, 9, 14], [26, 26, 8], [44, 12, 10], [61, 30, 16], [78, 14, 9], [90, 34, 12]].map(([left, top, size], i) => (
          <i key={i} className="soap-bubble absolute rounded-full border-[1.5px] border-white/60 bg-white/20" style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${i * -1.3}s` }} />
        ))}
      </motion.div>

      <div className={`${WRAP} relative pt-9 @3xl:pt-14`}>
        <div className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:items-start">
          <div>
            <div className="flex items-start gap-4">
              <ProjectIcon slug={p.slug} size={62} eager />
              <p className="pt-1 text-sm leading-[1.5]">{p.role}<br />{p.year}</p>
            </div>
            <h2 className="mt-7 text-[min(54px,15.2cqw)] font-light leading-[.92] tracking-[-0.065em] @3xl:text-[70px] @5xl:text-[104px]">{p.title}</h2>
            <p className="mt-4 max-w-[25ch] text-[22px] leading-[1.22] tracking-[-0.03em] @3xl:text-[27px]">{p.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {p.live && (
                <Act look="ink" onClick={() => go(`${p.slug}#live`)} className="!bg-[#111312] !text-white">
                  <span aria-hidden="true" className="live-dot" />
                  Use the live site
                </Act>
              )}
              {p.code && <Away href={p.code}>Read the code</Away>}
            </div>
          </div>
          <div className="@3xl:pt-[92px] @3xl:text-right">
            <p role="status" aria-label={`${percent} percent left in ${name}`} className="tnum text-[84px] font-light leading-[.8] tracking-[-0.075em] @3xl:text-[96px] @5xl:text-[124px]">
              {percent}<span className="text-[.45em] tracking-[-0.04em]">%</span>
            </p>
            <p className="mt-3 text-base">{percent <= 20 ? "Refill now" : percent <= 50 ? "Running low" : "Plenty left"} in {name}</p>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap gap-2">
          <Act look="light" onClick={() => screen.current?.send({ restocksense: "dispense" })} className="shadow-[0_1px_3px_rgb(0_0_0/.25)]">Take some soap</Act>
          <Act look="light" onClick={() => screen.current?.send({ restocksense: "refill" })} className={`shadow-[0_1px_3px_rgb(0_0_0/.25)] ${percent <= 20 && !calm ? "watch-nudge" : ""}`}>Refill it</Act>
        </div>
        <div className={`relative mx-auto mt-8 ${wide ? "w-full max-w-[900px]" : "w-[min(300px,82vw)]"}`}>
          {wide ? (
            <LaptopFrame>
              <LiveScreen key="wide" ref={screen} eager src="/apps/restocksense/index.html?view=detail&pick=3" title="the RestockSense dashboard" poster="/media/projects/restocksense-detail.webp" width={LAPTOP.w} height={LAPTOP.h} sizes="820px" onMessage={hear} />
            </LaptopFrame>
          ) : (
            <PhoneFrame>
              <LiveScreen key="narrow" ref={screen} eager src="/apps/restocksense/index.html?view=detail&pick=3&top=44" title="the RestockSense dashboard" poster="/media/projects/restocksense-phone.webp" width={PHONE.w} height={PHONE.h} sizes="300px" onMessage={hear} />
            </PhoneFrame>
          )}
        </div>
        <Truth className="mx-auto max-w-[62ch] pb-6 pt-5 text-center text-[#111312]">The real dashboard, on made-up dispensers. Try it here, or open the live site.</Truth>
      </div>
    </header>
  );
}

/** The contour lines from the dashboard's own background. */
const Contours = () => (
  <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 -z-20 size-full" fill="none" stroke="#111312" strokeOpacity=".075" strokeWidth="1.3">
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const s = 1 + i * 0.3;
      return (
        <g key={i}>
          <path vectorEffect="non-scaling-stroke" transform={`translate(985 175) scale(${s}) rotate(${i * 5})`} d="M-92-8c10-44 58-66 98-52s78 20 82 62-46 58-88 66S-102 36-92-8Z" />
          <path vectorEffect="non-scaling-stroke" transform={`translate(180 560) scale(${s}) rotate(${-i * 6})`} d="M-104 10c-4-48 40-88 92-82S88-46 98 0 70 74 16 82-100 58-104 10Z" />
          <path vectorEffect="non-scaling-stroke" transform={`translate(560 330) scale(${s * 0.8}) rotate(${i * 8})`} d="M-70 0c0-40 36-60 74-54s66 30 62 62-40 50-74 48-62-20-62-56Z" />
        </g>
      );
    })}
  </svg>
);

/* ------------------------------------------------------------ how it works */

function Chain({ project: p }: Pick<PageProps, "project">) {
  const [weigh, smooth, send, act] = p.flow;
  if (!act) return null;
  return (
    <Chapter title="From a drop of soap to a list of jobs" wide>
      <ol className="grid gap-x-14 gap-y-14 @3xl:grid-cols-12">
        <li className="@3xl:col-span-5">
          <Crop src="/media/projects/restocksense-detail.webp" of={SCREEN} box={[476, 330, 520, 470]} alt="The dashboard's picture of a bottle standing on its scale, with the ESP32 board and the load cell pointed out" radius={26} className="w-full" />
          <Step {...weigh} />
        </li>
        <li className="@3xl:col-span-7">
          <div className="rounded-[26px] border border-[var(--pl)] p-5 @3xl:p-8"><ScaleTrace /></div>
          <Step {...smooth} />
        </li>
        <li className="@3xl:col-span-4 @3xl:row-span-2 @3xl:grid @3xl:grid-rows-subgrid @3xl:gap-y-0">
          <div className="grid h-[190px] place-items-center overflow-hidden rounded-[26px] bg-[#111312] text-white @3xl:h-full @3xl:min-h-[230px]">
            <Sending />
          </div>
          <div><Step {...send} /></div>
        </li>
        <li className="@3xl:col-span-8 @3xl:row-span-2 @3xl:grid @3xl:grid-rows-subgrid @3xl:gap-y-0">
          <Crop src="/media/projects/restocksense-fleet.webp" of={SCREEN} box={[60, 384, 1320, 480]} alt="The dashboard counting six dispensers: two to refill now, one running low, three healthy" radius={26} className="w-full self-start shadow-[0_0_0_1px_var(--pl)]" sizes="(min-width: 780px) 720px, 92vw" />
          <div><Step {...act} /></div>
        </li>
      </ol>
    </Chapter>
  );
}
const Step = ({ step, detail }: { step: string; detail: string }) => (
  <>
    <h4 className="mt-5 text-xl font-medium tracking-[-0.03em]">{step}</h4>
    <p className="mt-1 max-w-[46ch] text-base leading-[1.55] text-[var(--pm)]">{detail}</p>
  </>
);

/** An ESP32 board, sending a reading three times a second. */
const Sending = () => (
  <svg viewBox="0 0 300 220" className="w-[270px]" fill="none" aria-hidden="true">
    <g stroke="#1fd65f" strokeWidth="3" strokeLinecap="round">
      {[26, 46, 66].map((r, i) => <path key={r} className="soap-signal" style={{ animationDelay: `${i * 0.16}s` }} d={`M${150 - r} ${62 - r * 0.12}a${r * 1.12} ${r * 1.12} 0 0 1 ${r * 2} 0`} />)}
    </g>
    <rect x="86" y="76" width="128" height="122" rx="9" fill="#1b2a22" stroke="#33503f" strokeWidth="1.5" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M78 ${88 + i * 12.4}h12M210 ${88 + i * 12.4}h12`} stroke="#d8b464" strokeWidth="5" />)}
    <rect x="110" y="84" width="80" height="62" rx="4" fill="#b9bfbb" />
    <rect x="114" y="88" width="72" height="54" rx="2.5" fill="none" stroke="#8d9490" />
    <text x="150" y="121" textAnchor="middle" fontSize="13" fontWeight="600" fill="#3a403c">ESP32</text>
    <rect x="136" y="176" width="28" height="17" rx="3" fill="#aab0ac" />
    <circle cx="112" cy="166" r="4" fill="#1fd65f" className="watch-pulse" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
    <rect x="172" y="158" width="20" height="13" rx="2" fill="#0c120f" />
  </svg>
);

/* ----------------------------------------------------------------- screens */

function Screens({ project: p, zoom }: PageProps) {
  const [first, ...rest] = p.images;
  if (!first) return null;
  const frame = "block w-full overflow-hidden rounded-[18px] shadow-[0_0_0_1px_var(--pl),0_26px_54px_-34px_rgb(0_0_0/.6)] outline-offset-4 transition-transform duration-300 ease-out-soft hover:-translate-y-1.5";
  return (
    <Chapter title="The real screens" wide>
      <div className="grid gap-x-8 gap-y-10 @3xl:grid-cols-2">
        {[first, ...rest].map((image, i) => (
          <figure key={image.src} className={i % 2 ? "@3xl:translate-y-14" : ""}>
            <button type="button" aria-label={`Enlarge: ${image.caption}`} onClick={() => zoom(i)} className={frame}>
              <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 780px) 540px, 92vw" className="block h-auto w-full" />
            </button>
            <figcaption className="mt-3 text-sm text-[var(--pm)]">{image.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="@3xl:h-14" />
    </Chapter>
  );
}
