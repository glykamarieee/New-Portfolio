"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { site } from "@/lib/content";
import { useCalm, useNow } from "@/lib/hooks";
import { useSettings } from "@/lib/store/settings";
import { useUI } from "@/lib/store/ui";
import { wallTime } from "@/lib/time";
import { HOLE, LETTERS } from "./letters";

/** The part of the drawing that is shown, in thousandths of the font size. */
const VIEW = { x: -162, y: -690, w: 3500, h: 900 };
const REACH = 300;
const FAR = -9999;
/** The space inside an o leans like the letter: center, then the slant. */
const INSIDE = "translate(211.5 -207) skewX(-15.6)";

type Box = [x: number, y: number, w: number, h: number];
interface Spot {
  id: string;
  /** On the small tag. */
  name: string;
  box: Box;
  /** Shown under the word. */
  text: string;
  show: boolean;
  run: (from: Element) => void;
}

const restock = site.projects.find((p) => p.emblem === "bottle");
const safe = site.projects.find((p) => p.emblem === "pin");

/** Every letter works. This is what each one does. */
const spots: Spot[] = [
  { id: "p", name: "Bio", box: [-82, -430, 540, 620], text: "p is for profile. Opens the bio.", show: apps.notes.visible, run: (el) => openApp("notes", undefined, el) },
  { id: "lens", name: "Photos", box: [512, -440, 378, 465], text: "A lens that keeps an eye on you. Opens Photos.", show: apps.photos.visible, run: (el) => openApp("photos", undefined, el) },
  { id: "r", name: "Resume", box: [926, -440, 330, 465], text: "r is for resume. Opens the PDF.", show: apps.preview.visible, run: (el) => openApp("preview", undefined, el) },
  { id: "cut", name: "Calendar", box: [1290, -645, 545, 670], text: "A timeline, cut like a video. Opens Calendar.", show: apps.calendar.visible, run: (el) => openApp("calendar", undefined, el) },
  { id: "watch", name: "Clock", box: [1848, -440, 378, 465], text: "A watch set to Glyka's time. Opens Clock.", show: apps.clock.visible, run: (el) => openApp("clock", undefined, el) },
  { id: "level", name: restock?.title ?? "", box: [2272, -655, 236, 680], text: "Soap left in the bottle. Opens the RestockSense site, live.", show: Boolean(restock?.live), run: (el) => openApp("safari", { project: restock?.slug ?? "", view: "live" }, el) },
  { id: "pin", name: safe?.title ?? "", box: [2514, -665, 256, 690], text: "A pin that keeps someone safe. Opens SafeTrack.", show: Boolean(safe), run: (el) => openApp("safari", { project: safe?.slug ?? "" }, el) },
  { id: "sky", name: "Day and night", box: [2780, -440, 350, 465], text: "The sky runs the theme. Click for day or night.", show: true, run: () => useSettings.getState().set({ appearance: document.documentElement.dataset.theme === "dark" ? "light" : "dark" }) },
  { id: "rec", name: "Mail", box: [3136, -118, 142, 146], text: "The record light is on. Say hi by mail.", show: apps.mail.visible, run: (el) => openApp("mail", undefined, el) },
];

const place = ([x, y, w, h]: Box) => ({
  left: `${((x - VIEW.x) / VIEW.w) * 100}%`,
  top: `${((y - VIEW.y) / VIEW.h) * 100}%`,
  width: `${(w / VIEW.w) * 100}%`,
  height: `${(h / VIEW.h) * 100}%`,
});

/** The word is a small machine: a lens, a timeline, a watch, a gauge, a pin and a sky. */
export function Hero() {
  const calm = useCalm();
  const ready = useUI((s) => s.phase === "ready");
  const x = useMotionValue(FAR);
  const y = useMotionValue(FAR);
  const [active, setActive] = useState("");
  const about = spots.find((s) => s.id === active)?.text;

  useEffect(() => {
    if (calm || !window.matchMedia("(hover: hover)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const leave = () => {
      x.set(FAR);
      y.set(FAR);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [calm, x, y]);

  const late = (delay: number) => (calm || !ready ? { duration: 0.2 } : { duration: 0.5, delay });
  const shared = { px: x, py: y, ready, calm };

  return (
    <header className="pointer-events-none absolute inset-x-0 top-[44%] flex -translate-y-1/2 flex-col items-center text-center text-ink">
      <h1 className="sr-only">Welcome to my portfolio.</h1>
      <Typed ready={ready} calm={calm} />
      <div className="relative mt-[0.05em] h-[0.9em] w-[3.5em] text-[clamp(76px,min(14vw,29vh),250px)]">
        <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <clipPath id="hero-hole">
              <path d={HOLE} />
            </clipPath>
            <clipPath id="hero-l">
              <path d={LETTERS[6].d} />
            </clipPath>
          </defs>
          {/* The bar shared by t and f, cut into clips. */}
          <motion.g initial={false} animate={{ opacity: ready ? 1 : 0, scaleX: ready || calm ? 1 : 0.6 }} transition={late(1.15)}>
            <rect x="1296" y="-448" width="180" height="68" rx="13" fill="#f2a032" />
            <rect x="1484" y="-448" width="212" height="68" rx="13" fill="#1f9e8f" />
            <rect x="1704" y="-448" width="172" height="68" rx="13" fill="#e5603f" />
          </motion.g>
          {LETTERS.map((letter, i) => (
            <Letter key={letter.x} {...letter} index={i} {...shared} fill={i === 9 ? "#f0392b" : "currentColor"}>
              {i === 1 && <Lens px={x} py={y} calm={calm} />}
              {i === 5 && <Watch ready={ready} />}
              {i === 6 && <Level />}
              {i === 7 && <Pin />}
              {i === 8 && <Sky />}
              {i === 9 && <circle cx="62" cy="-38" r="50" fill="none" stroke="#f0392b" strokeWidth="9" className="hero-pulse" />}
            </Letter>
          ))}
          <motion.g initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={late(1.4)}>
            <g className="hero-play">
              <path d="M1306-494h36v20l-18 18-18-18Z" fill="#f0392b" />
              <path d="M1324-470v124" stroke="#f0392b" strokeWidth="8" strokeLinecap="round" />
            </g>
          </motion.g>
        </svg>
        {spots
          .filter((s) => s.show)
          .map((s) => (
            <button
              key={s.id}
              type="button"
              aria-label={s.text}
              onPointerEnter={() => setActive(s.id)}
              onPointerLeave={() => setActive("")}
              onFocus={() => setActive(s.id)}
              onBlur={() => setActive("")}
              onClick={(e) => s.run(e.currentTarget)}
              className="group/spot pointer-events-auto absolute text-[11px] outline-none"
              style={place(s.box)}
            >
              {/* Picked like a layer in a design file. */}
              <span className="absolute -inset-[4px] border-[1.5px] border-accent opacity-0 transition-opacity duration-100 group-hover/spot:opacity-100 group-focus-visible/spot:opacity-100">
                {["left-[-4px] top-[-4px]", "right-[-4px] top-[-4px]", "bottom-[-4px] left-[-4px]", "bottom-[-4px] right-[-4px]"].map((corner) => (
                  <span key={corner} className={`absolute size-[7px] border-[1.5px] border-accent bg-white ${corner}`} />
                ))}
                <span className="absolute left-1/2 top-full mt-[8px] -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-accent px-[7px] py-[2px] font-semibold leading-[1.4] text-white">{s.name}</span>
              </span>
            </button>
          ))}
      </div>
      <motion.p initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={late(0.5)} className="mt-3 text-[clamp(13px,1.05vw,15px)] leading-snug text-[var(--ink-2)]">
        {about ?? `${site.profile.name}, ${site.profile.role.toLowerCase()}`}
      </motion.p>
      <motion.p initial={false} animate={{ opacity: ready && !about ? 1 : 0 }} transition={late(1.6)} className="mt-1 text-xs text-[var(--ink-2)]">
        Every letter does something. Try one.
      </motion.p>
    </header>
  );
}

/** "welcome to my", typed out behind a caret. */
function Typed({ ready, calm }: { ready: boolean; calm: boolean }) {
  const shown = ready || calm;
  const pace = calm || !ready ? { duration: 0 } : { duration: 0.7, ease: "linear" as const };
  return (
    <motion.span aria-hidden="true" initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.1 }} className="relative text-[clamp(17px,1.65vw,25px)] leading-none tracking-[-0.012em]">
      <motion.span className="block" initial={false} animate={{ clipPath: shown ? "inset(-20% 0% -40% 0%)" : "inset(-20% 100% -40% 0%)" }} transition={pace}>
        welcome to my
      </motion.span>
      {!calm && (
        <motion.span className="absolute top-[-0.04em] h-[1.1em] w-[2px] bg-accent" initial={false} animate={ready ? { left: ["0%", "101%", "101%"], opacity: [1, 1, 0] } : { left: "0%", opacity: 0 }} transition={ready ? { duration: 1.5, times: [0, 0.47, 1], ease: "linear" } : { duration: 0 }} />
      )}
    </motion.span>
  );
}

/** Where a letter sits on screen, measured when the layout can change. */
function useHome() {
  const ref = useRef<SVGGElement>(null);
  const home = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const measure = () => {
      const r = ref.current?.getBoundingClientRect();
      if (r) home.current = { x: r.left + r.width / 2, y: r.top + r.height * 0.55 };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return { ref, home };
}

const between = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

function Letter({
  x: from, d, index, px, py, ready, calm, fill, children,
}: {
  x: number;
  d: string;
  index: number;
  px: MotionValue<number>;
  py: MotionValue<number>;
  ready: boolean;
  calm: boolean;
  fill: string;
  children?: ReactNode;
}) {
  const { ref, home } = useHome();
  // Close letters part around the cursor like grass around a hand.
  const pull = (axis: "lift" | "lean") => ([cx, cy]: number[]) => {
    const dx = home.current.x - cx;
    const near = Math.max(0, 1 - Math.hypot(dx, (home.current.y - cy) * 1.15) / REACH);
    if (near === 0) return 0;
    const force = near * near * (3 - 2 * near);
    return axis === "lift" ? -52 * force : between(dx / 90, 1) * 6 * force;
  };
  const spring = { stiffness: 210, damping: 15, mass: 0.55 };
  const lift = useSpring(useTransform([px, py], pull("lift")), spring);
  const lean = useSpring(useTransform([px, py], pull("lean")), spring);
  const wait = 0.12 + index * 0.06;
  const later = (delay: number) => (calm || !ready ? { duration: 0.2 } : { duration: 0.45, delay: wait + delay });
  return (
    <g ref={ref} transform={`translate(${from} 0)`}>
      <motion.g style={calm ? undefined : { y: lift, rotate: lean, originX: 0.5, originY: 0.9 }}>
        {/* First the pen draws the outline, then the ink fills it. */}
        {!calm && (
          <motion.path
            d={d}
            fill="none"
            stroke={fill}
            strokeWidth="5"
            initial={false}
            animate={ready ? { pathLength: [0, 1, 1], opacity: [1, 1, 0] } : { pathLength: 0, opacity: 0 }}
            transition={ready ? { duration: 1.3, times: [0, 0.75, 1], delay: wait, ease: "easeInOut" } : { duration: 0 }}
          />
        )}
        <motion.path d={d} fill={fill} initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={later(0.62)} />
        {children && (
          <motion.g initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={later(0.95)}>
            {children}
          </motion.g>
        )}
      </motion.g>
    </g>
  );
}

/** The first o. Its iris follows the cursor. */
function Lens({ px, py, calm }: { px: MotionValue<number>; py: MotionValue<number>; calm: boolean }) {
  const { ref, home } = useHome();
  const look = (axis: "x" | "y") => ([cx, cy]: number[]) => {
    if (cx === FAR) return 0;
    return axis === "x" ? between((cx - home.current.x) / 420, 1) * 25 : between((cy - home.current.y) / 320, 1) * 70;
  };
  const spring = { stiffness: 140, damping: 18 };
  const dx = useSpring(useTransform([px, py], look("x")), spring);
  const dy = useSpring(useTransform([px, py], look("y")), spring);
  return (
    <g ref={ref}>
      <g transform="translate(211.5 -207) scale(.88) translate(-211.5 207)">
        <path d={HOLE} fill="#14252e" stroke="#86b6c4" strokeWidth="7" />
      </g>
      <g clipPath="url(#hero-hole)">
        <motion.g style={calm ? undefined : { x: dx, y: dy }}>
          <g transform={INSIDE}>
            <ellipse rx="50" ry="116" fill="#2f7486" />
            <ellipse rx="37" ry="86" fill="#1a4855" />
            <ellipse rx="23" ry="54" fill="#04070a" />
          </g>
        </motion.g>
        <g transform={INSIDE} fill="#fff">
          <ellipse cx="-29" cy="-92" rx="12" ry="29" opacity=".88" />
          <ellipse cx="29" cy="94" rx="6.5" ry="15" opacity=".42" />
        </g>
      </g>
    </g>
  );
}

/** A point inside the o, by turn (0 to 1, clockwise from the top) and distance. */
const onDial = (turn: number, reach: number) => `${(78 * reach * Math.sin(turn * 2 * Math.PI)).toFixed(1)} ${(-192 * reach * Math.cos(turn * 2 * Math.PI)).toFixed(1)}`;

/** The second o, telling Glyka's time. */
function Watch({ ready }: { ready: boolean }) {
  return (
    <g transform={INSIDE} stroke="currentColor" strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${onDial(i / 12, i % 3 ? 0.84 : 0.76)}L${onDial(i / 12, 0.93)}`} strokeWidth={i % 3 ? 5 : 9} />
      ))}
      {ready && <Hands />}
    </g>
  );
}

function Hands() {
  const { hour, minute, second } = wallTime(site.profile.timeZone, useNow(1000));
  const minutes = minute + second / 60;
  return (
    <>
      <path d={`M0 0L${onDial(((hour % 12) + minutes / 60) / 12, 0.46)}`} strokeWidth="15" />
      <path d={`M0 0L${onDial(minutes / 60, 0.7)}`} strokeWidth="10" />
      <path d={`M${onDial(second / 60 + 0.5, 0.14)}L${onDial(second / 60, 0.76)}`} stroke="#f28a1e" strokeWidth="5" />
      <circle r="9" fill="#f28a1e" stroke="none" />
    </>
  );
}

/** The l is a bottle that is a little over half full. */
function Level() {
  return (
    <g clipPath="url(#hero-l)">
      <path className="hero-wave" d="M-240-352q40-20 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V60H-240Z" fill="#22b061" />
    </g>
  );
}

/** The dot of the i. */
function Pin() {
  return (
    <g transform="translate(206 -462)">
      <ellipse rx="58" ry="20" fill="none" stroke="#e5372c" strokeWidth="7" className="hero-pulse" />
      <path d="M0 0C-12-36-64-62-64-114a64 64 0 0 1 128 0C64-62 12-36 0 0Z" fill="#e5372c" />
      <circle cy="-114" r="24" fill="#fff" />
    </g>
  );
}

/** The last o. The sun sets when the page goes dark. */
function Sky() {
  return (
    <g clipPath="url(#hero-hole)">
      <rect x="60" y="-460" width="320" height="520" className="fill-[#bfe2fb] transition-[fill] duration-700 dark:fill-[#22355c]" />
      <g className="transition-[translate] duration-700 ease-out-soft dark:translate-y-[440px]">
        <g transform="translate(211.5 -214)">
          <circle r="47" fill="#ffae12" />
          <path className="hero-rays" d="M0-60v-21M0 60v21M-60 0h-21M60 0h21M-42.4-42.4l-14.8-14.8M42.4 42.4l14.8 14.8M-42.4 42.4l-14.8 14.8M42.4-42.4l14.8-14.8" stroke="#ffae12" strokeWidth="11" strokeLinecap="round" />
        </g>
      </g>
      <g className="-translate-y-[440px] transition-[translate] duration-700 ease-out-soft dark:translate-y-0" fill="#ffe08a">
        <path d="M22-54A58 58 0 1 0 54 22 46 46 0 0 1 22-54Z" transform="translate(206 -200)" />
        <circle cx="262" cy="-318" r="7" />
        <circle cx="170" cy="-84" r="6" />
        <circle cx="232" cy="-352" r="4.5" />
      </g>
    </g>
  );
}
