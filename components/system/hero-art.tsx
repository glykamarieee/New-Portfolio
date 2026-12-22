"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * The things that stand in for letters in the title. All of them are drawn here,
 * around their own center, in the units of the letters (1000 to the em).
 */

/** Every round letter is this big. */
export const R = 222;
/** The middle of the small letters, above the baseline. */
export const MID = -207;
/** Where the reel sits, because the film has to reach it. */
export const REEL_X = 2142;

const fixed = (n: number) => +n.toFixed(1);
const between = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** Colors and shapes shared by the drawings. Goes in the word's <defs>. */
export function HeroDefs() {
  return (
    <>
      <linearGradient id="hero-barrel" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#7d838d" />
        <stop offset=".45" stopColor="#2b2e33" />
        <stop offset="1" stopColor="#0c0d0f" />
      </linearGradient>
      <radialGradient id="hero-cone">
        <stop offset=".8" stopColor="#0c0d0f" />
        <stop offset="1" stopColor="#30343b" />
      </radialGradient>
      <radialGradient id="hero-deep">
        <stop stopColor="#0f3038" />
        <stop offset=".6" stopColor="#0b3640" />
        <stop offset="1" stopColor="#04090b" />
      </radialGradient>
      <radialGradient id="hero-gloss" cx=".34" cy=".28" r=".8">
        <stop stopColor="#fff" stopOpacity=".22" />
        <stop offset=".5" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="hero-sheen" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#fff" stopOpacity=".38" />
        <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#5a2c00" stopOpacity=".36" />
      </linearGradient>
      <linearGradient id="hero-day" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#5db7ea" />
        <stop offset=".56" stopColor="#ffe9c0" />
      </linearGradient>
      <linearGradient id="hero-night" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#0b1430" />
        <stop offset=".6" stopColor="#34508c" />
      </linearGradient>
      <clipPath id="hero-glass">
        <circle r={GLASS} />
      </clipPath>
      <clipPath id="hero-pane">
        <circle r="178" />
      </clipPath>
      <clipPath id="hero-face">
        <circle r="72" />
      </clipPath>
    </>
  );
}

/* ------------------------------------------------------------------ the lens */

const GLASS = 134;
const BLADES = 7;

/** One blade of the iris: what lies between a seven-sided opening and the ring around it. */
function blade(k: number, opening: number) {
  const twist = 1.15 - opening / 96;
  const corner = (n: number) => {
    const turn = (2 * Math.PI * n) / BLADES + twist;
    return [opening * Math.cos(turn), opening * Math.sin(turn)];
  };
  // A side of the opening, carried on until it meets the ring.
  const meets = (n: number) => {
    const [x, y] = corner(n);
    const [x2, y2] = corner(n + 1);
    const length = Math.hypot(x2 - x, y2 - y);
    const ux = (x2 - x) / length;
    const uy = (y2 - y) / length;
    const b = x * ux + y * uy;
    const t = -b + Math.sqrt(b * b - (x * x + y * y - GLASS * GLASS));
    return [x + ux * t, y + uy * t];
  };
  const at = (p: number[]) => `${fixed(p[0])} ${fixed(p[1])}`;
  return `M${at(corner(k))}L${at(meets(k - 1))}A${GLASS} ${GLASS} 0 0 1 ${at(meets(k))}L${at(corner(k + 1))}Z`;
}

function Blade({ k, opening }: { k: number; opening: MotionValue<number> }) {
  const d = useTransform(opening, (o) => blade(k, o));
  const light = Math.round(24 + 44 * ((1 + Math.cos((2 * Math.PI * (k + 0.2)) / BLADES + 2.6)) / 2));
  return <motion.path d={d} fill={`rgb(${light},${light + 3},${light + 8})`} stroke="#fff" strokeOpacity=".14" strokeWidth="2.5" />;
}

/**
 * The first o is a camera lens. It opens up as the cursor comes close, the glass
 * mirrors the cursor, and `shots` fires the shutter.
 */
export function Lens({ near, dx, dy, seen, shots }: { near: MotionValue<number>; dx: MotionValue<number>; dy: MotionValue<number>; seen: MotionValue<number>; shots: number }) {
  const shut = useMotionValue(0);
  const opening = useTransform([near, shut], ([n, s]: number[]) => (46 + 50 * n) * (1 - s) + 7 * s);
  useEffect(() => {
    if (shots) animate(shut, [0, 1, 1, 0], { duration: 0.42, times: [0, 0.3, 0.5, 1], ease: "easeOut" });
  }, [shots, shut]);
  const mx = useTransform(dx, (v) => v * 74);
  const my = useTransform(dy, (v) => v * 74);
  return (
    <>
      <circle r={R} fill="url(#hero-barrel)" />
      <circle r="206" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="24" strokeDasharray="7.2 7.2" />
      <path d="M-196-104A222 222 0 0 1 104-196" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
      <circle r="190" fill="#121417" />
      <circle r="183" fill="none" stroke="#ee3b2c" strokeWidth="9" />
      <circle r="174" fill="url(#hero-cone)" />
      {Array.from({ length: 40 }, (_, i) => (
        <path key={i} d={`M0-164v${i % 5 ? 6 : 13}`} transform={`rotate(${i * 9})`} stroke="#fff" strokeOpacity={i % 5 ? 0.3 : 0.62} strokeWidth="3.4" />
      ))}
      <circle r="143" fill="#050607" />
      <g clipPath="url(#hero-glass)">
        <circle r={GLASS} fill="url(#hero-deep)" />
        <path d="M-86 60A104 104 0 0 0 96 40 130 130 0 0 1-86 60Z" fill="#f7a823" opacity=".8" />
        <path d="M-70-62A94 94 0 0 1 62-70 128 128 0 0 0-70-62Z" fill="#35c3ae" opacity=".7" />
        {/* The visitor's own cursor, mirrored in the glass. */}
        <motion.path d="M0-26V15L-10 6-17 22-24 19-17 3H-30Z" fill="#fff" stroke="#0b0d10" strokeWidth="4" strokeLinejoin="round" style={{ x: mx, y: my, opacity: seen }} />
        {Array.from({ length: BLADES }, (_, k) => (
          <Blade key={k} k={k} opening={opening} />
        ))}
        <circle r={GLASS} fill="url(#hero-gloss)" />
        <path d="M-102-46C-92-88-58-112-18-114-10-114-8-104-16-100-50-90-70-70-80-38-84-28-104-34-102-46Z" fill="#fff" opacity=".9" />
        <ellipse cx="66" cy="72" rx="20" ry="11" transform="rotate(-46 66 72)" fill="#fff" opacity=".34" />
      </g>
      <circle r="139" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="4" />
    </>
  );
}

/* ------------------------------------------------------------------ the film */

/** The film leaves the top of the reel, runs through f and t as their crossbar, then curls up. */
const FILM = { y: MID - R + 52, turn: 1478, low: 128, high: 82, tail: 1.12, pitch: 80 };
const RUN = REEL_X - FILM.turn;
const RISE = (Math.PI / 2) * FILM.low;
const LENGTH = RUN + RISE + (Math.PI / 2 + FILM.tail) * FILM.high;
/** Five stills of one day at sea: sky, sun, how low the sun is, water. */
const STILLS = [
  ["#ffd9a0", "#fff6dc", 10, "#e58a5b"],
  ["#ffe7a6", "#ff9d1c", -2, "#4fa79c"],
  ["#9ddcf5", "#fffbe6", -12, "#2a8fb2"],
  ["#f0663f", "#ffe09a", 8, "#8c2f3a"],
  ["#20305e", "#ffe9ae", -10, "#0f1b3c"],
] as const;
const FRAMES = 15;
const LOOP = FRAMES * FILM.pitch;

/** A point on the film, by its distance from the reel, as an SVG transform. */
function onFilm(s: number) {
  const { y, turn, low, high } = FILM;
  if (s <= RUN) return `translate(${fixed(REEL_X - s)} ${y})`;
  if (s <= RUN + RISE) {
    const q = Math.PI / 2 + (s - RUN) / low;
    return `translate(${fixed(turn + low * Math.cos(q))} ${fixed(y - low + low * Math.sin(q))}) rotate(${fixed((q * 180) / Math.PI - 90)})`;
  }
  const q = -(s - RUN - RISE) / high;
  return `translate(${fixed(turn - low - high + high * Math.cos(q))} ${fixed(y - low + high * Math.sin(q))}) rotate(${fixed((q * 180) / Math.PI + 90)})`;
}

/** The same line, `off` to its outer side. */
function filmLine(off: number) {
  const { y, turn, low, high, tail } = FILM;
  const q = -(Math.PI / 2 + tail);
  return `M${REEL_X} ${fixed(y + off)}H${turn}A${low + off} ${low + off} 0 0 1 ${fixed(turn - low - off)} ${y - low}A${high - off} ${high - off} 0 0 0 ${fixed(turn - low - high + (high - off) * Math.cos(q))} ${fixed(y - low + (high - off) * Math.sin(q))}`;
}

const frameAt = (k: number, slip: number) => ((((k * FILM.pitch + slip) % LOOP) + LOOP) % LOOP) - 20;
const onShow = (s: number) => s > 0 && s < LENGTH - 42;

/** `slip` is how far the film has been pulled. It moves the frames, the holes and the reel. */
export function Film({ slip, ready, calm, wait }: { slip: MotionValue<number>; ready: boolean; calm: boolean; wait: number }) {
  const frames = useRef<(SVGGElement | null)[]>([]);
  useMotionValueEvent(slip, "change", (v) => {
    frames.current.forEach((el, k) => {
      if (!el) return;
      const s = frameAt(k, v);
      el.setAttribute("transform", onFilm(s));
      el.style.display = onShow(s) ? "" : "none";
    });
  });
  const holes = useTransform(slip, (v) => -(v % 20));
  const shown = ready || calm;
  return (
    <>
      <motion.path
        d={filmLine(0)}
        fill="none"
        strokeWidth="104"
        className="stroke-[#1c1512] dark:stroke-[#5b493f]"
        initial={false}
        animate={{ pathLength: shown ? 1 : 0, opacity: ready ? 1 : 0 }}
        transition={calm || !ready ? { duration: 0.2 } : { pathLength: { duration: 0.8, delay: wait, ease: [0.3, 0.7, 0.2, 1] }, opacity: { duration: 0.1, delay: wait } }}
      />
      <motion.g initial={false} animate={{ opacity: ready ? 1 : 0 }} transition={calm || !ready ? { duration: 0.2 } : { duration: 0.35, delay: wait + 0.5 }}>
        {Array.from({ length: FRAMES }, (_, k) => {
          const [sky, sun, low, sea] = STILLS[k % STILLS.length];
          const s = frameAt(k, 0);
          return (
            <g key={k} ref={(el) => void (frames.current[k] = el)} transform={onFilm(s)} style={onShow(s) ? undefined : { display: "none" }}>
              <g transform="translate(-33 -29)">
                <rect width="66" height="58" rx="5" fill={sky} />
                <circle cx="33" cy={30 + low} r="11.5" fill={sun} />
                <path d="M0 38q8-6 16.5 0t16.5 0 16.5 0 16.5 0v15a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5Z" fill={sea} />
              </g>
            </g>
          );
        })}
        <g fill="none" strokeWidth="11" strokeDasharray="11 9" className="stroke-paper">
          <motion.path d={filmLine(41)} style={{ strokeDashoffset: holes }} />
          <motion.path d={filmLine(-41)} style={{ strokeDashoffset: holes }} />
        </g>
      </motion.g>
    </>
  );
}

const reelHoles = Array.from({ length: 5 }, (_, k) => {
  const turn = (k / 5) * 2 * Math.PI - Math.PI / 2;
  return `M${fixed(121 * Math.cos(turn) - 57)} ${fixed(121 * Math.sin(turn))}a57 57 0 1 0 114 0 57 57 0 1 0-114 0Z`;
}).join("");

/** The middle o is the reel the film comes from. */
export function Reel({ slip }: { slip: MotionValue<number> }) {
  const turn = useTransform(slip, (v) => 14 - (v / 196) * 57.3);
  return (
    <>
      <circle r={R} fill="#1c1512" />
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} r={196 - i * 12} fill="none" stroke="#5a4438" strokeWidth="3.4" />
      ))}
      <motion.g style={{ rotate: turn }}>
        <path fillRule="evenodd" d={`M-222 0a222 222 0 1 0 444 0 222 222 0 1 0-444 0Z${reelHoles}`} fill="#f6a81f" />
        <path d={reelHoles} fill="none" stroke="#a75e05" strokeWidth="7" />
        <circle r="40" fill="#fff1cf" stroke="#a75e05" strokeWidth="6" />
        <path d="M-7-26h14v19h19v14h-19v19h-14v-19h-19v-14h19Z" fill="#2a1d14" />
      </motion.g>
      <circle r={R} fill="url(#hero-sheen)" />
      <circle r="216" fill="none" stroke="#a75e05" strokeOpacity=".6" strokeWidth="5" />
      <path d="M-178-98A203 203 0 0 1 98-178" fill="none" stroke="#fff" strokeOpacity=".62" strokeWidth="8" strokeLinecap="round" />
    </>
  );
}

/* ----------------------------------------------------------- the ship's window */

/** A strip of water that can slide sideways by one wave without a seam. */
const wave = (y: number, step: number, height: number) =>
  `M${-3 * step} ${y}${`q${step / 4}-${height} ${step / 2} 0t${step / 2} 0`.repeat(6)}V240H${-3 * step}Z`;

const tint = "transition-[fill] duration-1000";
const fade = "transition-opacity duration-1000";

/** Near things move more than far ones when the visitor looks around. */
function useDepth(dx: MotionValue<number>, dy: MotionValue<number>, depth: number) {
  return { x: useTransform(dx, (v) => -v * depth), y: useTransform(dy, (v) => -v * depth * 0.5) };
}

/** The last o looks out to sea from Cebu. The sun and the moon hang on one wheel. */
export function SeaWindow({ dx, dy }: { dx: MotionValue<number>; dy: MotionValue<number> }) {
  const sky = useDepth(dx, dy, 5);
  const hills = useDepth(dx, dy, 9);
  const boat = useDepth(dx, dy, 20);
  const front = useDepth(dx, dy, 30);
  return (
    <>
      <circle r={R} fill="currentColor" />
      <g clipPath="url(#hero-pane)">
        <rect x="-190" y="-190" width="380" height="380" fill="url(#hero-day)" />
        <rect x="-190" y="-190" width="380" height="380" fill="url(#hero-night)" className={`opacity-0 dark:opacity-100 ${fade}`} />
        <motion.g style={sky}>
          <g className={`opacity-0 dark:opacity-100 ${fade}`} fill="#fff">
            {[[-120, -60, 5], [-84, -120, 6], [-40, -84, 4], [-10, -142, 5], [116, -120, 4], [-134, -8, 4], [128, -44, 5]].map(([x, y, r], i) => (
              <circle key={x} cx={x} cy={y} r={r} className="sea-star" style={{ animationDelay: `${i * -0.7}s` }} />
            ))}
          </g>
          <g transform="translate(0 34)">
            <g className="sea-wheel">
              <circle r="190" fill="none" />
              <circle cx="56" cy="-106" r="76" fill="#fff" opacity=".28" />
              <circle cx="56" cy="-106" r="46" fill="#ffb31a" />
              <circle cx="-56" cy="106" r="70" fill="#fff" opacity=".09" />
              <circle cx="-56" cy="106" r="46" fill="#fdefc3" />
              <g fill="#e6d29a">
                <circle cx="-42" cy="118" r="10" />
                <circle cx="-70" cy="94" r="13" />
                <circle cx="-64" cy="130" r="6" />
                <circle cx="-40" cy="86" r="6" />
              </g>
            </g>
          </g>
          <path d="M-150-70a24 24 0 0 1 24-24 34 34 0 0 1 64-6 26 26 0 0 1 34 30Z" fill="#fff" className={`opacity-95 dark:opacity-10 ${fade}`} />
        </motion.g>
        <motion.g style={hills}>
          <path d="M-230 60V34C-168-6-136-22-104 0-84-24-52-30-24 34V60Z" className={`fill-[#5fa58f] dark:fill-[#22366a] ${tint}`} />
          <path d="M60 60V34c22-26 48-38 74-18 20-16 44-10 96 18V60Z" className={`fill-[#3d8a7a] dark:fill-[#1b2c59] ${tint}`} />
        </motion.g>
        <path d={wave(34, 80, 12)} className={`sea-far fill-[#46b5c4] dark:fill-[#1e3a72] ${tint}`} />
        <path d="M34 46h46l24 26H12ZM6 80h104l12 20H-6Z" className={`fill-white opacity-40 dark:fill-[#fdefc3] dark:opacity-25 ${fade}`} />
        <motion.g style={boat}>
          <g transform="translate(-14 66)">
            <g className="sea-boat">
              <path d="M-84 20h168" stroke="#7a4a22" strokeWidth="5" strokeLinecap="round" />
              <path d="M-46 4-66 19M46 4 66 19" stroke="#7a4a22" strokeWidth="4" />
              <path d="M0-104V4" stroke="#6b3f1c" strokeWidth="6" strokeLinecap="round" />
              <path d="M6-104C50-78 66-44 60-10H6Z" className={`fill-[#f6a81f] dark:fill-[#a8752a] ${tint}`} />
              <path d="M6-60h49c4 9 6 18 6 27H6Z" className={`fill-[#ee3b2c] dark:fill-[#93302c] ${tint}`} />
              <path d="M-6-92-50-10H-6Z" className={`fill-white dark:fill-[#9aa6c4] ${tint}`} />
              <path d="M-72-2Q0 12 72-2C64 20 46 28 30 28H-30C-46 28-64 20-72-2Z" className={`fill-[#fffaf0] dark:fill-[#a3aac0] ${tint}`} />
              <path d="M-66 8Q0 22 66 8L61 15Q0 28-61 15Z" className={`fill-[#ee3b2c] dark:fill-[#93302c] ${tint}`} />
              <g className={`opacity-0 dark:opacity-100 ${fade}`}>
                <circle cx="-34" cy="-16" r="34" fill="#ffcf6b" opacity=".3" />
                <circle cx="-34" cy="-16" r="9" fill="#fff1c4" />
              </g>
            </g>
          </g>
        </motion.g>
        <path d={wave(92, 96, 16)} className={`sea-mid fill-[#1f93ad] dark:fill-[#152c5b] ${tint}`} />
        <motion.g style={front}>
          <path d={wave(132, 120, 18)} className={`sea-near fill-[#0f6f8d] dark:fill-[#0d1f45] ${tint}`} />
        </motion.g>
        <circle r="180" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="18" />
        <path d="M-142-58C-128-104-96-136-52-148" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="13" strokeLinecap="round" />
      </g>
      {Array.from({ length: 8 }, (_, k) => {
        const turn = (k / 8 + 1 / 16) * 2 * Math.PI;
        return <circle key={k} cx={fixed(200 * Math.cos(turn))} cy={fixed(200 * Math.sin(turn))} r="8.5" className="fill-white opacity-40 dark:fill-black dark:opacity-30" />;
      })}
    </>
  );
}

/* ----------------------------------------------------------------- small parts */

/** i is for I: Glyka, with headphones on. */
export function Head({ photo, listening, dx }: { photo: string; listening: boolean; dx: MotionValue<number> }) {
  const turn = useTransform(dx, (v) => v * 12);
  return (
    <motion.g style={{ rotate: turn, originX: 0.5, originY: 1 }}>
      <g className={listening ? "hero-nod" : ""}>
        <g clipPath="url(#hero-face)">
          <image href={photo} x="-104" y="-92" width="208" height="260" preserveAspectRatio="xMidYMin slice" />
        </g>
        <path d="M-93 4A93 93 0 0 1 93 4" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
        <rect x="-110" y="-18" width="36" height="64" rx="17" fill="#ee3b2c" />
        <rect x="74" y="-18" width="36" height="64" rx="17" fill="#ee3b2c" />
      </g>
    </motion.g>
  );
}

/** The l is the slash in </>. The brackets step aside when it is pointed at. */
export function Brackets({ open }: { open: boolean }) {
  const step = "transition-[translate] duration-300 ease-out-soft";
  return (
    <g fill="none" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" className="stroke-accent-text">
      <path d="M74-50 28 0 74 50" className={step} style={{ translate: open ? "-20px 0" : "0 0" }} />
      <path d="M296-50 342 0 296 50" className={step} style={{ translate: open ? "20px 0" : "0 0" }} />
    </g>
  );
}

/** The full stop is an unread message. */
export function Badge() {
  return (
    <>
      <circle r="70" fill="#f0392b" />
      <path d="M-22-18 4-38H16V38H-3V-14L-22-1Z" fill="#fff" />
    </>
  );
}

/** How far the cursor is from a point, as -1 to 1 each way, and how close (0 to 1). */
export function useLook(home: { current: { x: number; y: number } }, px: MotionValue<number>, py: MotionValue<number>, far: number) {
  const soft = { stiffness: 120, damping: 18 };
  const dx = useSpring(useTransform(px, (x) => (x === far ? 0 : between((x - home.current.x) / 420, 1))), soft);
  const dy = useSpring(useTransform(py, (y) => (y === far ? 0 : between((y - home.current.y) / 320, 1))), soft);
  const near = useSpring(useTransform([px, py], ([x, y]: number[]) => (x === far ? 0 : Math.max(0, 1 - Math.hypot(x - home.current.x, y - home.current.y) / 380))), soft);
  const seen = useTransform(px, (x): number => (x === far ? 0 : 0.92));
  return { dx, dy, near, seen };
}
