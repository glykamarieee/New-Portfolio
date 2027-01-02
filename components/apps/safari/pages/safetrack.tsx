"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCalm, useDark } from "@/lib/hooks";
import { PhoneFrame, PHONE } from "../../../devices/frames";
import { LiveScreen, type LiveHandle } from "../../../devices/live-screen";
import { SafeZoneFigure } from "../../../figures/safe-zone";
import { ProjectIcon } from "../../../icons/project-icon";
import { Swipe } from "../../../ui/swipe";
import { Install } from "./install";
import { Act, Away, BuiltWith, Chapter, Crop, EVENING, NextUp, Sheet, Story, Truth, WRAP, type PageProps, type Skin } from "../kit";

export const safetrackSkin: Skin = {
  font: "font-jakarta",
  bg: "light-dark(#f6faf7,#08130d)",
  ink: "light-dark(#0d2a1e,#ecf6f0)",
  muted: "light-dark(#4a5f54,#a3b8ac)",
  line: "light-dark(#dce8e0,#1f3529)",
  card: "light-dark(#e6f4ea,#11261b)",
  accent: "light-dark(#15803d,#3ddc84)",
};

/** Home to school along real streets in Mandaue City. The app on the phone uses the same points. */
const ROUTE =
  "M40 40L41.8 43.4L45.2 47.9L54.1 59.4L68.4 72.3L72.1 75.6L85.5 86.2L98.2 95.8L101.8 98.6L124.1 114.4L131.8 119.8L136.1 124.1L137.7 128.2L138.3 135.7L152.6 138.3L176.9 143.3L204.7 150.3L211.5 152.5L213.9 153.3L229.9 158.7L243.7 163.9L249.2 166.2L257.4 169.7L264 172.6L269 174.7L285.7 182.6L302.8 191.1L309.3 194.1L317.1 197.6L341.1 210.4L345.1 212.5L353.2 217.2L355.2 218.3L357.1 219.4L358.8 220.2L376.5 230.7L407.6 248.5L411.6 250.5L422.1 254.3L419.8 263.1L417.9 265.9L417 269.9L416.5 274.6L416.6 278.4L417.3 283.3L418.6 287.9L419.6 291.5L420.1 294.1L420.3 296.1L420.2 297.9L420 299.9L419.6 301.6L423.5 303.2L425.2 303.9L433.8 307.3L438.2 309.1L450.8 314.1L460.1 317.9L471.8 322.6L488.3 328.9L509.1 336.8L507.9 340";
const METRES = 1249;
const TESTS = 177;
const SCREEN: [number, number] = [PHONE.w, PHONE.h];
const shot = (name: string) => `/media/projects/safetrack-${name}.webp`;

/** The app's own three kinds of map, with their pictures from its layer sheet. */
const maps = [["standard", "Map", "street"], ["satellite", "Satellite", "satellite"], ["terrain", "Terrain", "terrain"]] as const;

type Alarm = "" | "active" | "acknowledged" | "cancelled";

export function SafeTrackPage(props: PageProps) {
  const { project: p } = props;
  const last = p.sections.length > 1 ? p.sections.at(-1) : undefined;
  return (
    <Sheet skin={safetrackSkin} label={p.title}>
      <Hero {...props} />
      <Story project={p} />
      <Journey project={p} />
      {p.sections[0] && (
        <Chapter title={p.sections[0].heading} lead={p.sections[0].body}>
          <SafeZoneFigure />
        </Chapter>
      )}
      <Screens {...props} />
      <Install project={p} />
      {p.sections.slice(1, -1).map((s) => <Chapter key={s.heading} title={s.heading} lead={s.body} wide />)}
      {last && <Tests title={last.heading} body={last.body} />}
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}

/* ------------------------------------------------------------------- hero */

function Hero({ project: p }: PageProps) {
  const calm = useCalm();
  const phone = useRef<LiveHandle>(null);
  const [round, setRound] = useState(0);
  const [walk, setWalk] = useState<"school" | "going" | "home">("school");
  const [at, setAt] = useState(0);
  const [alarm, setAlarm] = useState<Alarm>("");
  const [dark, setDark] = useState(true);
  const [live, setLive] = useState(false);
  const [map, setMap] = useState<string>("standard");
  const [startMap, setStartMap] = useState<string>("standard");
  const [notice, setNotice] = useState<{ id: number; title: string; details: string } | null>(null);
  const count = useRef(0);
  const onLive = useCallback(() => setLive(true), []);

  const hear = useCallback((data: Record<string, unknown>) => {
    if (data.safetrack === "tone") setDark(Boolean(data.dark));
    if (data.safetrack === "step") {
      setAt(Number(data.at));
      if (Number(data.at) >= 1) setWalk("home");
    }
    if (data.safetrack === "notice") setNotice({ id: (count.current += 1), title: String(data.title), details: String(data.details) });
    if (data.safetrack === "acknowledged" || data.safetrack === "cancelled") setAlarm(data.safetrack);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const again = () => {
    setRound((n) => n + 1);
    setWalk("school");
    setAt(0);
    setAlarm("");
    setDark(true);
    setLive(false);
    setStartMap(map);
  };
  const status =
    alarm === "active" ? "Mia needs help. The phone shows it now: tap Open to answer."
    : alarm === "acknowledged" ? "Ana has seen the alert."
    : alarm === "cancelled" ? "The alert was called off."
    : walk === "school" ? "Mia is at school."
    : walk === "home" ? "Mia is home. Ana was told the moment she arrived."
    : `Mia is walking home, ${Math.max(0, Math.round(((1 - at) * METRES) / 10) * 10)} metres to go.`;

  return (
    <header className="relative overflow-hidden bg-[#15803d] text-white">
      <Streets />
      <i aria-hidden="true" className="absolute inset-0 bg-[#b42318] transition-opacity duration-500" style={{ opacity: alarm === "active" ? 1 : 0 }} />
      {alarm === "active" && <Streets />}
      <div className={`${WRAP} relative grid gap-9 pt-9 @3xl:grid-cols-[minmax(0,1fr)_292px] @3xl:gap-12 @3xl:pt-14`}>
        <div className="flex min-w-0 flex-col @3xl:pb-12">
          <div className="flex items-start gap-4">
            <ProjectIcon slug={p.slug} size={62} eager />
            <p className="pt-1 text-sm font-medium leading-[1.5]">{p.role}<br />{p.year}</p>
          </div>
          <h2 className="mt-7 text-[52px] font-extrabold leading-[.95] tracking-[-0.055em] @3xl:text-[88px]">{p.title}</h2>
          <p className="mt-4 max-w-[22ch] text-[22px] font-bold leading-[1.2] tracking-[-0.025em] @3xl:text-[27px]">{p.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.downloads?.map((d) => <Away key={d.device} href={d.url} look={d.device === "phone" ? "light" : "ghost"}>{d.device === "phone" ? "Android APK" : "Watch APK"}</Away>)}
            {p.code && <Away href={p.code}>Read the code</Away>}
          </div>

          <div className="mt-9 @3xl:mt-auto @3xl:pt-10">
            <Walk at={at} alarm={alarm === "active"} calm={calm} />
            <p role="status" className="mt-2 min-h-[48px] max-w-[40ch] text-base font-bold leading-[1.45]">{status}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {walk === "home" && !alarm ? (
                <Act glyph="reload" onClick={again}>Start again</Act>
              ) : (
                <Act glyph="play" disabled={walk !== "school"} onClick={() => (setWalk("going"), phone.current?.send({ safetrack: "walk" }))}>
                  {walk === "school" ? "Walk Mia home" : "On the way"}
                </Act>
              )}
              {alarm === "active" ? (
                <Act look="ghost" onClick={() => phone.current?.send({ safetrack: "cancel" })}>Call it off</Act>
              ) : (
                <Act look="ghost" onClick={() => (setAlarm("active"), phone.current?.send({ safetrack: "sos", method: "tap_and_hold" }))}>Press SOS</Act>
              )}
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-[min(292px,80vw)] @3xl:-mb-16 @3xl:mt-0">
          <PhoneFrame dark={dark} time={live ? undefined : EVENING}>
            <LiveScreen
              key={round}
              ref={phone}
              eager
              src={`/apps/safetrack/home?demo=live&top=44&theme=light&map=${startMap}`}
              title="the SafeTrack app"
              poster={shot("home")}
              width={PHONE.w}
              height={PHONE.h}
              sizes="300px"
              onMessage={hear}
              onLive={onLive}
            />
          </PhoneFrame>
          <AnimatePresence>
            {notice && (
              <motion.div
                key={notice.id}
                role="status"
                className="absolute -left-3 top-[92px] z-10 flex w-[250px] items-start gap-2.5 rounded-[20px] bg-white p-3 text-[#0d2a1e] shadow-[0_14px_34px_-8px_rgb(0_0_0/.45)] @3xl:-left-[150px]"
                initial={{ opacity: 0, x: calm ? 0 : 34, scale: calm ? 1 : 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: calm ? 1 : 0.96 }}
                transition={{ type: "spring", visualDuration: 0.35, bounce: 0.25 }}
              >
                <ProjectIcon slug={p.slug} size={34} />
                <span className="min-w-0 leading-tight">
                  <span className="block text-[13.5px] font-extrabold">{notice.title}</span>
                  <span className="mt-0.5 block text-[12.5px] font-medium text-[#4a5f54]">{notice.details}</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <div role="group" aria-label="Map on the phone" className="mt-5 flex justify-center gap-4 @3xl:absolute @3xl:-left-[74px] @3xl:bottom-[132px] @3xl:mt-0 @3xl:flex-col @3xl:gap-2.5">
            {maps.map(([type, label, picture]) => (
              <button
                key={type}
                type="button"
                aria-pressed={map === type}
                onClick={() => (setMap(type), phone.current?.send({ safetrack: "map", type }))}
                className="group grid w-[60px] justify-items-center gap-1 rounded-[16px] pb-0.5 text-xs font-bold"
              >
                <Image src={`/apps/safetrack/map/${picture}.webp`} alt="" width={52} height={52} className="size-[52px] rounded-[15px] border-[3px] border-white/45 transition-[border-color,transform] duration-200 ease-out-soft group-hover:scale-105 group-aria-pressed:border-white phone:size-[56px]" />
                <span className="opacity-80 group-aria-pressed:opacity-100">{label}</span>
              </button>
            ))}
          </div>
          <Truth className="pb-9 pt-4 text-center font-medium @3xl:hidden">The real app, on made-up data. Tap it to use it.</Truth>
        </div>
      </div>
      <div className={`${WRAP} relative hidden pb-5 @3xl:block`}>
        <Truth className="max-w-[60ch] font-medium">The phone runs the real SafeTrack app, on a made-up family. Go ahead and use it.</Truth>
      </div>
    </header>
  );
}

/** The street pattern from the app's own header, continued across the page. */
export const Streets = () => (
  <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full" fill="none" stroke="#fff" strokeOpacity=".075">
    <path strokeWidth="26" d="M-40 560C190 470 330 330 520 236S930 80 1260-30" />
    <path strokeWidth="16" d="M-30 210C150 250 330 330 480 452s260 210 420 290M250-20c40 130 50 260 128 372s180 230 220 380M700-30c-10 120 30 230 110 340s220 210 270 420" />
    <path strokeWidth="9" d="M-20 60c170 30 330 60 520 170M60 720c60-130 130-210 230-290M470-20c20 80 60 170 110 230M590 230c90 60 170 90 330 100M520 460c120-20 230-90 300-140M900-20c10 90 60 170 150 230s130 90 190 100M860 430c90-10 210-60 360-160M640 720c30-90 70-170 160-240M1000 700c10-80 60-160 220-230M130 330c70-60 130-90 230-110" />
    <g fill="#fff" fillOpacity=".055" stroke="none">
      <path d="m150 90 92 22-18 66-92-22zM330 120l104 34-26 70-98-34zM620 60l70-22 24 92-66 18zM770 520l84 60-44 62-82-58zM980 330l96-32 22 72-92 30zM90 420l74 40-40 66-72-42zM430 560l84 46-38 70-82-48z" />
    </g>
  </svg>
);

/** Where Mia is between home and school, as the phone reports it. */
function Walk({ at, alarm, calm }: { at: number; alarm: boolean; calm: boolean }) {
  const line = useRef<SVGPathElement>(null);
  const [spot, setSpot] = useState({ x: 507.9, y: 340 });
  useEffect(() => {
    const path = line.current;
    if (!path) return;
    const { x, y } = path.getPointAtLength(path.getTotalLength() * (1 - at));
    setSpot({ x, y });
  }, [at]);
  return (
    <svg viewBox="0 0 600 392" className="block w-full max-w-[470px] overflow-visible" role="img" aria-label="The way from home to school, with Mia on it">
      <path d={ROUTE} fill="none" stroke="#0b3f1f" strokeOpacity=".45" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path ref={line} d={ROUTE} fill="none" stroke="#fff" strokeOpacity=".42" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d={ROUTE} pathLength="1" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${at} 2`} strokeDashoffset={-(1 - at)} style={{ transition: calm ? undefined : "stroke-dasharray .6s linear, stroke-dashoffset .6s linear" }} opacity={at ? 1 : 0} />
      <Place x={40} y={40} label="Home" />
      <Place x={507.9} y={340} label="School" />
      <g style={{ transform: `translate(${spot.x}px,${spot.y}px)`, transition: calm ? undefined : "transform .6s linear" }}>
        <circle r="34" fill="#fff" className="watch-ripple" style={{ transformBox: "fill-box", transformOrigin: "center" }} opacity=".4" />
        <circle r="25" fill="#fff" />
        <circle r="21" fill={alarm ? "#b42318" : "#15803d"} />
        <text textAnchor="middle" y="6" fontSize="16" fontWeight="800" fill="#fff">MS</text>
      </g>
    </svg>
  );
}
const Place = ({ x, y, label }: { x: number; y: number; label: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="32" fill="#ffc861" fillOpacity=".22" stroke="#ffc861" strokeWidth="3" />
    <circle r="8" fill="#ffc861" stroke="#fff" strokeWidth="3.5" />
    <text x="44" y="-14" fontSize="19" fontWeight="800" fill="#fff">{label}</text>
  </g>
);

/* ------------------------------------------------------------ how it works */

const stops = [
  { src: shot("home"), dark: shot("home-dark"), box: [22, 684, 346, 80], alt: "The app's latest-location card: Smartwatch, updated just now, within 6 metres" },
  { src: shot("location"), dark: shot("location-dark"), box: [18, 230, 312, 226], alt: "The app's map with safe zones around home and school, and Mia inside the school's circle" },
  { src: shot("safety"), dark: shot("safety-dark"), box: [20, 616, 350, 96], alt: "The app's movement-pattern review, marked as advice for the guardian" },
  { src: shot("location"), dark: shot("location-dark"), box: [10, 48, 370, 92], alt: "The app's notice that Mia is inside school, with the time and the street" },
] as const;

function Journey({ project: p }: Pick<PageProps, "project">) {
  return (
    <Chapter title="How it works" wide>
      <ol className="relative grid gap-x-16 gap-y-12 @3xl:grid-cols-2 @3xl:pb-24">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full @3xl:block" fill="none">
          <path d="M22 12C52 6 48 32 76 30S52 62 22 60 50 94 77 84" stroke="var(--pa)" strokeWidth="3" strokeDasharray="1 11" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {p.flow.map(({ step, detail }, i) => {
          const stop = stops[i];
          return (
            <li key={step} className="relative @3xl:even:translate-y-24">
              <div className="grid min-h-[190px] place-items-center rounded-[30px] bg-[var(--pc)] px-5 py-8 @3xl:min-h-[270px] @3xl:px-9">
                {stop && <Crop src={stop.src} dark={stop.dark} of={SCREEN} box={[...stop.box]} alt={stop.alt} radius={22} className="w-full shadow-[0_18px_36px_-18px_rgb(8_30_18/.5)]" />}
              </div>
              <div className="relative w-fit bg-[var(--pb)] pr-4 pt-5">
                <h4 className="text-xl font-bold tracking-[-0.02em]">{step}</h4>
                <p className="mt-1 max-w-[44ch] text-base leading-[1.55] text-[var(--pm)]">{detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Chapter>
  );
}

/* ----------------------------------------------------------------- screens */

function Screens({ project: p, zoom }: PageProps) {
  const site = useDark();
  const [asked, setNight] = useState<boolean | null>(null);
  const night = asked ?? site;
  const shown = p.images.map((image, i) => ({ image, i })).filter(({ image }) => image.src.includes("-dark") === night);
  return (
    <section className="mt-20 overflow-hidden @3xl:mt-28">
      <div className={`${WRAP} flex flex-wrap items-end justify-between gap-4`}>
        <h3 className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] @3xl:text-[36px]">The real screens</h3>
        <div role="group" aria-label="Appearance of the screens" className="flex rounded-full bg-[var(--pc)] p-1 text-sm font-bold">
          {[false, true].map((dark) => (
            <button key={String(dark)} type="button" aria-pressed={night === dark} onClick={() => setNight(dark)} className="min-h-[34px] rounded-full px-4 aria-pressed:bg-[var(--pa)] aria-pressed:text-[var(--pb)] phone:min-h-[44px] tablet:min-h-[44px]">
              {dark ? "Dark" : "Light"}
            </button>
          ))}
        </div>
      </div>
      <Swipe key={String(night)} label="Screens of the app" className="mt-8" row="gap-7 px-5 pb-12 pointer-coarse:snap-x @3xl:px-12" middle="232px">
        {shown.map(({ image, i }) => (
          <li key={image.src} className="w-[196px] flex-none snap-center @3xl:w-[214px]">
            <button type="button" onClick={() => zoom(i)} aria-label={`Enlarge: ${image.caption}`} className="block w-full rounded-[34px] outline-offset-4 transition-transform duration-300 ease-out-soft hover:-translate-y-2">
              <PhoneFrame dark={night || /home|sos|location/.test(image.src)}>
                <Image src={image.src} alt={image.alt} fill sizes="220px" className="object-cover" />
              </PhoneFrame>
            </button>
            <p className="mt-4 text-sm font-medium leading-[1.45] text-[var(--pm)]">{image.caption}</p>
          </li>
        ))}
      </Swipe>
    </section>
  );
}

/* ------------------------------------------------------------------- tests */

function Tests({ title, body }: { title: string; body: string }) {
  const calm = useCalm();
  return (
    <Chapter title={title} lead={body}>
      <motion.div
        role="img"
        aria-label={`${TESTS} squares, one for each automated test file`}
        className="grid grid-cols-[repeat(auto-fill,minmax(20px,1fr))] gap-[5px]"
        initial={calm ? "on" : "off"}
        whileInView="on"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.007 }}
      >
        {Array.from({ length: TESTS }, (_, i) => (
          <motion.i key={i} className="grid aspect-square place-items-center rounded-[6px] bg-[var(--pa)] text-[var(--pb)]" variants={{ off: { opacity: 0.12, scale: 0.7 }, on: { opacity: 1, scale: 1 } }} style={{ filter: `brightness(${0.88 + ((i * 7) % 5) * 0.06})` }}>
            <svg viewBox="0 0 12 12" className="w-[58%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2.5 6.3 2.4 2.4 4.6-5" /></svg>
          </motion.i>
        ))}
      </motion.div>
      <p className="mt-4 text-sm font-medium text-[var(--pm)]">One square for each of the {TESTS} test files in the repository.</p>
    </Chapter>
  );
}
