"use client";

import { animate, motion, motionValue, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "motion/react";
import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { useSettings } from "@/lib/store/settings";
import { useUI } from "@/lib/store/ui";
import { Badge, Brackets, Film, Head, HeroDefs, Lens, MID, R, Reel, REEL_X, SeaWindow, useLook } from "./hero-art";
import { anchors, LETTERS } from "./letters";

/** The part of the drawing that is shown, in thousandths of the font size. */
const VIEW = { x: -162, y: -700, w: 3780, h: 910 };
const REACH = 300;
const FAR = -9999;
/** Where each letter starts, or the middle of it when it is a thing. */
const AT = { p: 0, lens: 740, r: 946, t: 1306, f: 1612, l: 2402, i: 2684, sea: 3206, dot: 3478 };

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

const round = (x: number): Box => [x - R - 8, MID - R - 8, 2 * R + 16, 2 * R + 16];
/** The film leads to the edits, or to planning one while there are none to show. */
const film = apps.premiere.visible
  ? { name: apps.premiere.name, text: `Film, fresh off the reel. Opens ${apps.premiere.name}, video edits on a timeline.`, show: true, run: (el: Element) => openApp("premiere", undefined, el) }
  : { name: "Video", text: "Film, fresh off the reel. Opens Blueprint, with a video edit on the sheet.", show: apps.blueprint.visible, run: (el: Element) => openApp("blueprint", { item: "editing" }, el) };

/** Every letter works. This is what each one does. */
const spots: Spot[] = [
  { id: "p", name: "Projects", box: [-82, -436, 530, 636], text: "p is for projects. Opens them all in Finder.", show: apps.safari.visible, run: (el) => openApp("finder", { item: "projects" }, el) },
  { id: "lens", name: apps.photos.name, box: round(AT.lens), text: "The lens sees you too. Opens Photos.", show: apps.photos.visible, run: (el) => openApp("photos", undefined, el) },
  { id: "r", name: "Resume", box: [962, -436, 340, 456], text: "r is for resume. Opens the PDF.", show: apps.preview.visible, run: (el) => openApp("preview", undefined, el) },
  { id: "film", box: [1322, -640, REEL_X + R + 8 - 1322, 662], ...film },
  { id: "code", name: apps.vscode.name, box: [AT.l + 6, -660, 362, 682], text: "The slash in </>. Opens the code behind the projects.", show: apps.vscode.visible, run: (el) => openApp("vscode", undefined, el) },
  { id: "me", name: "Bio", box: [AT.i + 22, -664, 298, 686], text: "i is for I. Hi, I'm Glyka. Opens the bio.", show: apps.notes.visible, run: (el) => openApp("notes", undefined, el) },
  { id: "sea", name: "Day and night", box: round(AT.sea), text: "A window on the sea off Cebu. It turns day into night, and back.", show: true, run: () => useSettings.getState().set({ appearance: document.documentElement.dataset.theme === "dark" ? "light" : "dark" }) },
  { id: "dot", name: apps.mail.name, box: [AT.dot - 78, -134, 156, 156], text: "One message is missing: yours. Opens Mail.", show: apps.mail.visible, run: (el) => openApp("mail", undefined, el) },
];

const place = ([x, y, w, h]: Box) => ({
  left: `${((x - VIEW.x) / VIEW.w) * 100}%`,
  top: `${((y - VIEW.y) / VIEW.h) * 100}%`,
  width: `${(w / VIEW.w) * 100}%`,
  height: `${(h / VIEW.h) * 100}%`,
});

export function Hero() {
  const calm = useCalm();
  const ready = useUI((s) => s.phase === "ready");
  const [active, setActive] = useState("");
  const [tried, setTried] = useState(false);
  const about = spots.find((s) => s.id === active)?.text;

  const late = (delay: number) => (calm || !ready ? { duration: 0.2 } : { duration: 0.5, delay });

  return (
    <header className="pointer-events-none absolute inset-x-0 top-[44%] flex -translate-y-1/2 flex-col items-center text-center text-ink">
      <h1 className="sr-only">{site.profile.name}. Welcome to my portfolio.</h1>
      <Typed ready={ready} calm={calm} />
      <Word className="mt-[0.05em] text-[clamp(72px,min(13.3vw,28vh),240px)]" onPoint={(id) => { setActive(id); setTried(true); }} />
      <motion.p initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={late(0.5)} className="mt-3 text-[clamp(13px,1.05vw,15px)] leading-snug text-[var(--ink-2)]">
        {about ?? `${site.profile.name}, ${site.profile.role.toLowerCase()}`}
      </motion.p>
      <motion.p initial={false} animate={{ opacity: ready && !about ? 1 : 0 }} transition={tried ? { duration: 0.15 } : late(1.6)} className="mt-1 text-xs text-[var(--ink-2)]">
        Every letter does something. Try one.
      </motion.p>
    </header>
  );
}

/**
 * The word is what Glyka does: a lens, a reel of film, a line of code, a view of the sea.
 * Its size comes from the font size in `className`.
 */
export function Word({ className, onPoint }: { className: string; onPoint?: (id: string) => void }) {
  const calm = useCalm();
  const ready = useUI((s) => s.phase === "ready");
  const [hot, setHot] = useState("");
  const [shots, setShots] = useState(0);
  // How far each letter has lifted, so its frame can go along.
  const [lifts] = useState(() => Object.fromEntries(spots.map((s) => [s.id, motionValue(0)])));
  const x = useMotionValue(FAR);
  const y = useMotionValue(FAR);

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

  const point = (id: string) => {
    setHot(id);
    onPoint?.(id);
  };
  const shared = { px: x, py: y, calm };
  const ink = { ready, calm };
  const slip = useFilm(x, ready, calm, hot === "film");

  return (
    <div className={`relative h-[0.91em] w-[3.78em] ${className}`}>
      <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <HeroDefs />
        </defs>
        <Piece at={AT.p} out={lifts.p} {...shared}>
          <Ink d={LETTERS.p} order={0} {...ink} />
          <Points d={LETTERS.p} show={hot === "p"} />
        </Piece>
        <Piece at={AT.lens} out={lifts.lens} y={MID} lean={0} {...shared}>
          <Pop order={1} {...ink}>
            <LensHere px={x} py={y} shots={shots} />
          </Pop>
        </Piece>
        <Piece at={AT.r} out={lifts.r} {...shared}>
          <Ink d={LETTERS.r} order={2} {...ink} />
          <Points d={LETTERS.r} show={hot === "r"} />
        </Piece>
        {/* One machine: the film runs over the t, under the f and onto the reel. */}
        <Piece at={0} out={lifts.film} lean={0} {...shared}>
          <g transform={`translate(${AT.t} 0)`}>
            <Ink d={LETTERS.t} order={3} {...ink} />
          </g>
          <Film slip={slip} wait={0.95} {...ink} />
          <g transform={`translate(${AT.f} 0)`}>
            <Ink d={LETTERS.f} order={4} {...ink} />
          </g>
          <g transform={`translate(${REEL_X} ${MID})`}>
            <Pop order={5} {...ink}>
              <Reel slip={slip} />
            </Pop>
          </g>
        </Piece>
        <Piece at={AT.l} out={lifts.code} {...shared}>
          <Ink d={LETTERS.l} order={6} {...ink} />
          <g transform="translate(0 -556)">
            <Pop order={9} {...ink}>
              <Brackets open={hot === "code"} />
            </Pop>
          </g>
        </Piece>
        <Piece at={AT.i} out={lifts.me} {...shared}>
          <Ink d={LETTERS.i} order={7} {...ink} />
          <g transform="translate(212 -560)">
            <Pop order={10} {...ink}>
              <HeadHere px={x} py={y} listening={hot === "me"} />
            </Pop>
          </g>
        </Piece>
        <Piece at={AT.sea} out={lifts.sea} y={MID} lean={0} {...shared}>
          <Pop order={8} {...ink}>
            <SeaHere px={x} py={y} />
          </Pop>
        </Piece>
        <Piece at={AT.dot} out={lifts.dot} y={-56} lean={0} {...shared}>
          <Pop order={12} {...ink}>
            <Badge />
          </Pop>
        </Piece>
      </svg>
      {spots
        .filter((s) => s.show)
        .map((s) => (
          <button
            key={s.id}
            type="button"
            aria-label={s.text}
            onPointerEnter={() => point(s.id)}
            onPointerLeave={() => point("")}
            onFocus={() => point(s.id)}
            onBlur={() => point("")}
            onClick={(e) => {
              if (s.id === "lens") setShots((n) => n + 1);
              s.run(e.currentTarget);
            }}
            // The full stop is tiny on a phone, so it can be hit from the empty space around it.
            className={`group/spot pointer-events-auto absolute text-[11px] outline-none ${s.id === "dot" ? "touch:after:absolute touch:after:-bottom-[14px] touch:after:-left-[5px] touch:after:-right-[24px] touch:after:-top-[24px] touch:after:content-['']" : ""}`}
            style={place(s.box)}
          >
            {/* Picked like a layer in a design file. */}
            <Frame lift={lifts[s.id]} className="absolute -inset-[4px] border-[1.5px] border-accent opacity-0 transition-opacity duration-100 group-hover/spot:opacity-100 group-focus-visible/spot:opacity-100">
              {["left-[-4px] top-[-4px]", "right-[-4px] top-[-4px]", "bottom-[-4px] left-[-4px]", "bottom-[-4px] right-[-4px]"].map((corner) => (
                <span key={corner} className={`absolute size-[7px] border-[1.5px] border-accent bg-white ${corner}`} />
              ))}
              <span className="absolute left-1/2 top-full mt-[8px] -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-accent px-[7px] py-[2px] font-semibold leading-[1.4] text-white">{s.name}</span>
            </Frame>
          </button>
        ))}
    </div>
  );
}

/** "welcome to my", typed out behind a caret. The typing is in globals.css. */
function Typed({ ready, calm }: { ready: boolean; calm: boolean }) {
  const typing = ready && !calm;
  return (
    <span aria-hidden="true" className={`relative text-[clamp(17px,1.65vw,25px)] leading-none tracking-[-0.012em] ${ready ? "" : "opacity-0"}`}>
      <span className={`block ${typing ? "typed" : ""}`}>welcome to my</span>
      {typing && <span className="typed-caret" />}
    </span>
  );
}

/**
 * How far the film has been pulled. Moving across the page scrubs it, like a
 * playhead; pointing at it lets it run.
 */
function useFilm(px: MotionValue<number>, ready: boolean, calm: boolean, running: boolean) {
  const start = useMotionValue(0);
  const ran = useMotionValue(0);
  const last = useRef(0);
  const pulled = useTransform(px, (x) => (x === FAR ? last.current : (last.current = x * 1.15)));
  const total = useTransform([start, ran, pulled], ([a, b, c]: number[]) => a + b + c);
  const slip = useSpring(total, { stiffness: 90, damping: 20, mass: 0.7 });
  useEffect(() => {
    if (calm || !ready) return;
    // The reel spins up as the film shoots out.
    const spin = animate(start, start.get() + 900, { duration: 1.7, delay: 0.9, ease: [0.16, 0.84, 0.3, 1] });
    return () => spin.stop();
  }, [calm, ready, start]);
  useEffect(() => {
    if (calm || !running) return;
    const run = animate(ran, ran.get() + 6000, { duration: 24, ease: "linear", repeat: Infinity, repeatType: "reverse" });
    return () => run.stop();
  }, [calm, ran, running]);
  return slip;
}

/** Where the piece a drawing belongs to sits on screen. */
const Home = createContext({ current: { x: 0, y: 0 } });

/** Moves up and down with the letter it is drawn around. */
function Frame({ lift, className, children }: { lift: MotionValue<number>; className: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(lift, "change", (v) => {
    const el = ref.current;
    const word = el?.closest("div");
    if (el && word) el.style.transform = `translateY(${((v / VIEW.h) * word.clientHeight).toFixed(2)}px)`;
  });
  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}

/** Part of the word. It makes way for the cursor, like grass around a hand. */
function Piece({ at, out, y: down = 0, lean = 1, px, py, calm, children }: { at: number; out: MotionValue<number>; y?: number; lean?: number; px: MotionValue<number>; py: MotionValue<number>; calm: boolean; children: ReactNode }) {
  const ref = useRef<SVGGElement>(null);
  const home = useRef({ x: 0, y: 0 });
  useEffect(() => {
    // Where it sits on screen, measured when the layout can change.
    const measure = () => {
      const r = ref.current?.getBoundingClientRect();
      if (r) home.current = { x: r.left + r.width / 2, y: r.top + r.height * 0.55 };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const pull = (axis: "lift" | "lean") => ([cx, cy]: number[]) => {
    const dx = home.current.x - cx;
    const near = Math.max(0, 1 - Math.hypot(dx, (home.current.y - cy) * 1.15) / REACH);
    if (near === 0) return 0;
    const force = near * near * (3 - 2 * near);
    return axis === "lift" ? -40 * force : Math.max(-1, Math.min(1, dx / 90)) * 5 * force * lean;
  };
  const spring = { stiffness: 210, damping: 15, mass: 0.55 };
  const lift = useSpring(useTransform([px, py], pull("lift")), spring);
  const turn = useSpring(useTransform([px, py], pull("lean")), spring);
  useMotionValueEvent(lift, "change", (v) => out.set(v));
  return (
    <g ref={ref} transform={`translate(${at} ${down})`}>
      <motion.g style={calm ? undefined : { y: lift, rotate: turn, originX: 0.5, originY: 0.9 }}><Home value={home}>{children}</Home></motion.g>
    </g>
  );
}

/** First the pen draws the outline, then the ink fills it. */
function Ink({ d, order, ready, calm }: { d: string; order: number; ready: boolean; calm: boolean }) {
  const wait = 0.12 + order * 0.06;
  return (
    <>
      {!calm && (
        <motion.path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          initial={false}
          animate={ready ? { pathLength: [0, 1, 1], opacity: [1, 1, 0] } : { pathLength: 0, opacity: 0 }}
          transition={ready ? { duration: 1.3, times: [0, 0.75, 1], delay: wait, ease: "easeInOut" } : { duration: 0 }}
        />
      )}
      <motion.path d={d} fill="currentColor" initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={calm || !ready ? { duration: 0.2 } : { duration: 0.45, delay: wait + 0.62 }} />
    </>
  );
}

/** Things arrive with a small bounce. */
function Pop({ order, ready, calm, children }: { order: number; ready: boolean; calm: boolean; children: ReactNode }) {
  const wait = 0.42 + order * 0.07;
  return (
    <motion.g
      initial={false}
      animate={{ opacity: ready ? 1 : 0, scale: ready || calm ? 1 : 0.5 }}
      transition={calm || !ready ? { duration: 0.2 } : { scale: { type: "spring", stiffness: 260, damping: 17, delay: wait }, opacity: { duration: 0.18, delay: wait } }}
    >
      {children}
    </motion.g>
  );
}

/** The points and handles of a letter, as if it were open in a drawing app. */
function Points({ d, show }: { d: string; show: boolean }) {
  if (!show) return null;
  return (
    <g className="fill-white stroke-accent" strokeWidth="5">
      <path d={d} fill="none" strokeWidth="6" />
      {anchors(d).map(([x, y], i) => (
        <rect key={i} x={x - 8} y={y - 8} width="16" height="16" />
      ))}
    </g>
  );
}

function LensHere({ px, py, shots }: { px: MotionValue<number>; py: MotionValue<number>; shots: number }) {
  return <Lens {...useLook(use(Home), px, py, FAR)} shots={shots} />;
}

function HeadHere({ px, py, listening }: { px: MotionValue<number>; py: MotionValue<number>; listening: boolean }) {
  const { dx } = useLook(use(Home), px, py, FAR);
  return <Head photo={site.profile.portrait ?? ""} listening={listening} dx={dx} />;
}

function SeaHere({ px, py }: { px: MotionValue<number>; py: MotionValue<number> }) {
  const { dx, dy } = useLook(use(Home), px, py, FAR);
  return <SeaWindow dx={dx} dy={dy} />;
}
