"use client";

import { motion } from "motion/react";
import { Fragment, useState, type ComponentType, type ReactNode } from "react";

/*
 * The ideas themselves, each running on a sheet of 420 by 280. They are bad on
 * purpose. Nothing here may be used anywhere else on this site.
 */
type Idea = ComponentType<{ /** Lying flat and in view. */ live: boolean }>;

/* ------------------------------------------------------ the gradient page */

const Gradient: Idea = () => (
  <div className="relative h-full text-center text-white" style={{ background: "linear-gradient(120deg, #8b2ff5, #5b45f0 48%, #1f7bff)" }}>
    <div className="flex items-center justify-between px-5 pt-3.5 text-[9px] font-medium">
      <span className="flex items-center gap-1.5 text-[11px] font-bold">
        <span className="size-[13px] rounded-full bg-white/90" />
        YourBrand
      </span>
      <span className="flex gap-3.5">
        <span>Product</span>
        <span>Pricing</span>
        <span>Blog</span>
      </span>
      <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#5b45f0]">Get started</span>
    </div>
    <p className="mx-auto mt-6 w-[320px] text-balance text-[27px] font-extrabold leading-[1.08] tracking-[-0.02em]">Unlock the power of tomorrow, today</p>
    <p className="mt-2 text-[10px]">The all-in-one platform for teams that need a platform.</p>
    <div className="mt-3.5 flex justify-center gap-2 text-[10px] font-semibold">
      <span className="rounded-full bg-white px-4 py-1.5 text-[#5b45f0]">Start for free</span>
      <span className="rounded-full border border-white/60 px-4 py-1.5">Watch demo</span>
    </div>
    <div className="absolute inset-x-5 bottom-4 grid grid-cols-3 gap-2.5 text-left">
      {["Fast", "Simple", "Fast and simple"].map((title) => (
        <span key={title} className="rounded-[10px] bg-white/15 p-2.5">
          <span className="block size-[15px] rounded-[5px] bg-white/70" />
          <span className="mt-1.5 block text-[10px] font-bold">{title}</span>
          <span className="mt-1 block h-[3px] rounded bg-white/35" />
          <span className="mt-1 block h-[3px] w-2/3 rounded bg-white/35" />
        </span>
      ))}
    </div>
  </div>
);

/* ---------------------------------------------------------- the blob, v1–7 */

const BLOB = { background: "radial-gradient(circle at 34% 32%, #ff6ad5, #8a3dff 56%, #2b5bff)", borderRadius: "58% 42% 47% 53% / 46% 57% 43% 54%" };

const Blob: Idea = ({ live }) => (
  <div className="relative h-full bg-[#15151a] text-white">
    <motion.span
      className="absolute left-[72px] top-[36px] size-[148px]"
      style={{ ...BLOB, filter: "blur(11px)" }}
      animate={live ? { scale: [1, 1.13, 1], rotate: [0, 9, 0] } : { scale: 1, rotate: 0 }}
      transition={live ? { duration: 1.7, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
    />
    <svg viewBox="0 0 420 280" className="absolute inset-0" fill="#fff" stroke="#3d9bff" strokeWidth="1.2">
      <path d="M62 26h168v168H62z" fill="none" />
      {[62, 146, 230].flatMap((x) => [26, 110, 194].map((y) => x === 146 && y === 110 ? null : <rect key={`${x}-${y}`} x={x - 3} y={y - 3} width="6" height="6" />))}
    </svg>
    <span className="absolute left-[118px] top-[200px] rounded-[4px] bg-[#1f7fe6] px-1.5 text-[9px] font-medium leading-[15px]">168 × 168</span>
    <span className="absolute left-[208px] top-[62px] grid size-[24px] place-items-center rounded-[12px_12px_12px_3px] bg-[#ff7a3d] text-[10px] font-bold">G</span>
    <span className="absolute left-[238px] top-[62px] w-[158px] rounded-[3px_12px_12px_12px] bg-white px-3 py-2 text-[11px] leading-[1.35] text-[#1d1f23]">Why does it pulse?</span>
    <span className="absolute left-[238px] top-[102px] flex w-[52px] items-center justify-center gap-[4px] rounded-[3px_12px_12px_12px] bg-white/15 py-2.5">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="size-[5px] rounded-full bg-white" animate={live ? { opacity: [0.25, 1, 0.25] } : { opacity: 0.6 }} transition={live ? { duration: 1.1, repeat: Infinity, delay: i * 0.16 } : { duration: 0 }} />
      ))}
    </span>
    <span className="absolute left-[238px] top-[134px] text-[9px] text-white/55">Someone is typing, since Tuesday</span>
    <div className="absolute inset-x-5 bottom-3.5 flex justify-between text-center text-[9px] text-white/60">
      {["v1", "v2", "v2b", "v3", "v5", "v6", "v7"].map((name, i) => (
        <span key={name} className={`w-[46px] rounded-[6px] py-1.5 ${i === 6 ? "bg-white/15 text-white" : ""}`}>
          <span className="mx-auto mb-1 block size-[18px]" style={{ ...BLOB, filter: "blur(1.5px)" }} />
          {name}
        </span>
      ))}
    </div>
  </div>
);

/* ------------------------------------------------------- glass on glass */

const PANES = [
  { x: 22, y: 18, w: 190, h: 116, turn: -5, head: "Welcome back", body: "You can almost read this line." },
  { x: 176, y: 30, w: 206, h: 118, turn: 4, head: "Your balance", body: "It is behind the other card." },
  { x: 40, y: 112, w: 206, h: 122, turn: 3, head: "Important", body: "This is the one you needed." },
  { x: 204, y: 122, w: 190, h: 124, turn: -4, head: "Terms", body: "You have just agreed to these." },
];

const Glass: Idea = () => (
  <div className="relative h-full overflow-hidden bg-[#7fb1c9] bg-cover bg-center" style={{ backgroundImage: "url(/wallpapers/bridge-day.webp)" }}>
    {PANES.map((p) => (
      <span
        key={p.head}
        className="absolute rounded-[20px] border border-white/60 bg-white/25 p-4 text-white/60 shadow-[inset_0_1px_0_rgb(255_255_255/.7),0_12px_30px_rgb(0_0_0/.14)] backdrop-blur-[4px]"
        style={{ left: p.x, top: p.y, width: p.w, height: p.h, rotate: `${p.turn}deg` }}
      >
        <span className="block text-[17px] font-semibold">{p.head}</span>
        <span className="mt-1 block text-[11px] leading-snug">{p.body}</span>
        <span className="mt-2.5 inline-block rounded-full border border-white/50 bg-white/20 px-3 py-1 text-[10px]">Continue</span>
      </span>
    ))}
  </div>
);

/* ------------------------------------------------------------ neon mode */

const BRICKS = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="48"><path d="M0 23h60M0 47h60M29 0v23M59 24v23" stroke="#0c090f" stroke-width="2"/></svg>')}")`;
const LEVELS = [
  { note: "Thank you.", next: "Turn it back on", pink: "#4d3c47", blue: "#35444b", glow: "" },
  { note: "Lower.", next: "Turn it off", pink: "#c2427f", blue: "#3f8ea0", glow: "drop-shadow(0 0 5px rgb(255 63 164 / .45))" },
  { note: "Could you turn that down?", next: "Turn it down", pink: "#ff5cb3", blue: "#58e6ff", glow: "drop-shadow(0 0 3px #ff3fa4) drop-shadow(0 0 13px #ff3fa4) drop-shadow(0 0 34px #ff3fa4)" },
];

const Neon: Idea = ({ live }) => {
  const [level, setLevel] = useState(2);
  const { note, next, pink, blue, glow } = LEVELS[level];
  return (
    <div className="relative h-full bg-[#241c29]" style={{ backgroundImage: BRICKS }}>
      <span className="absolute inset-0 transition-opacity duration-300" style={{ opacity: level / 2, background: "radial-gradient(ellipse at 45% 38%, rgb(255 63 164 / .5), transparent 68%)" }} />
      <motion.svg viewBox="0 0 420 280" className="absolute inset-0" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: glow || undefined }} animate={live && level === 2 ? { opacity: [1, 0.72, 1, 1, 0.86, 1] } : { opacity: 1 }} transition={live && level === 2 ? { duration: 0.42, repeat: Infinity, repeatDelay: 2.2 } : { duration: 0.2 }}>
        <g stroke={pink} strokeWidth="6.5">
          <path d="M42 58v66M42 91h36M78 58v66M102 58v66M126 124V58h20a17 17 0 0 1 0 34h-20M147 92l17 32M224 58h-36v66h36M188 91h30" />
          <path d="M262 124V58l25 42 25-42v66M372 58h-36v66h36M336 91h30" />
        </g>
        <path d="m42 152 22 13 22-13 22 13 22-13 22 13 22-13 22 13 22-13 22 13 22-13 22 13 22-13 22 13 22-13 22 13" stroke={blue} strokeWidth="4.5" />
        {level > 0 && <path d="M42 58v66M42 91h36M78 58v66M102 58v66M126 124V58h20a17 17 0 0 1 0 34h-20M147 92l17 32M224 58h-36v66h36M188 91h30M262 124V58l25 42 25-42v66M372 58h-36v66h36M336 91h30" stroke="#fff" strokeOpacity={level === 2 ? 0.85 : 0.25} strokeWidth="1.8" />}
      </motion.svg>
      <span className="absolute bottom-[28px] left-[22px] w-[142px] rotate-[-3deg] bg-[#fdf6d8] px-3 pb-3 pt-2.5 text-[#1d1f23] shadow-[0_6px_14px_rgb(0_0_0/.5)]">
        <span className="absolute -top-2 left-1/2 h-[13px] w-[44px] -translate-x-1/2 bg-[#e8dba6]/90" />
        <span className="block text-[9px] text-[#5d5a4c]">From the recruiter</span>
        <span className="mt-0.5 block text-[13px] font-semibold leading-tight">{note}</span>
      </span>
      <button type="button" onClick={() => setLevel((l) => (l + 2) % 3)} className="group absolute bottom-[14px] left-[176px] grid w-[92px] justify-items-center gap-1.5 text-[10px] font-medium text-white">
        <span className="grid h-[62px] w-[42px] place-items-center rounded-[6px] bg-[#e9e5dd] shadow-[0_4px_10px_rgb(0_0_0/.5),inset_0_1px_0_#fff]">
          <span className="relative h-[34px] w-[16px] rounded-[4px] bg-[#c9c4b9] shadow-[inset_0_1px_3px_rgb(0_0_0/.4)]">
            <span className="absolute inset-x-[2px] h-[12px] rounded-[3px] bg-white shadow-[0_1px_2px_rgb(0_0_0/.4)] transition-[top] duration-200" style={{ top: 20 - level * 9 }} />
          </span>
        </span>
        <span className="whitespace-nowrap rounded-[5px] bg-black/55 px-1.5 py-0.5 group-hover:bg-black/80">{next}</span>
      </button>
    </div>
  );
};

/* ------------------------------------------- the menu made of little pictures */

const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
const MENU: [label: string, art: ReactNode][] = [
  [
    "Home",
    <g key="0" transform="rotate(45 20 20)">
      <path d="M15.5 28h9l-1.5 6-3 6-3-6Z" fill="#ffb02e" />
      <path d="M18 28h4l-2 8Z" fill="#fff2b3" />
      <path d="m12.5 18-6 8v6l6.5-4ZM27.5 18l6 8v6L27 28Z" fill="#c42f33" />
      <path d="M20 2c6 5 8 12 8 19v7H12v-7c0-7 2-14 8-19Z" fill="#e6ebf1" />
      <path d="M20 2c3.4 2.8 5.5 6.3 6.7 10H13.3C14.5 8.3 16.6 4.8 20 2Z" fill="#e23b3b" />
      <circle cx="20" cy="18.5" r="3.5" fill="#5db4ef" stroke="#8796a5" strokeWidth="1.5" />
    </g>,
  ],
  ["About", <path key="1" d={`${star(16, 22, 14)}${star(31, 9, 7)}${star(32, 32, 5.5)}`} fill="#ffc62e" />],
  [
    "Skills",
    <Fragment key="2">
      <path d="M21 2c1 7 12 11 12 22a13 13 0 0 1-26 0c0-5 3-8 5-11 1 3 2 4 4 5 1-6 1-10 5-16Z" fill="#ff7a1a" />
      <path d="M20 18c1 4 6.5 6 6.5 12a6.5 6.5 0 0 1-13 0c0-4 5-6 6.5-12Z" fill="#ffd23f" />
    </Fragment>,
  ],
  [
    "Prices",
    <g key="3" fill="none" stroke="#e0242f" strokeWidth="3.6" strokeLinecap="round">
      <path d="m5 11 5-4-2.5 17M17.5 7c4-1 5 3 4 8s-3 9-6 8-3-5-2-9 2-6.5 4-7ZM31.5 7c4-1 5 3 4 8s-3 9-6 8-3-5-2-9 2-6.5 4-7Z" />
      <path d="M5 32q14-4 29-3M10 37.5q10-2.5 19-2" strokeWidth="2.6" />
    </g>,
  ],
  [
    "Contact",
    <Fragment key="4">
      <circle cx="18" cy="22" r="16" fill="#e23b3b" />
      <circle cx="18" cy="22" r="11.5" fill="#fff" />
      <circle cx="18" cy="22" r="7" fill="#e23b3b" />
      <path d="M18 22 33 7" stroke="#39424e" strokeWidth="2.2" strokeLinecap="round" />
      <path d="m30 10 1-7 3 3 4 1-5 4Z" fill="#3b8fe0" />
    </Fragment>,
  ],
  [
    "Blog",
    <Fragment key="5">
      <path d="M20 2.5A12.5 12.5 0 0 0 12.5 25c1.7 1.3 2 2.6 2 4.5h11c0-1.9.300-3.2 2-4.5A12.5 12.5 0 0 0 20 2.5Z" fill="#ffd84a" />
      <path d="M16.5 18 18 29h4l1.5-11-2 2-1.5-2-1.5 2Z" fill="#f0a92c" />
      <path d="M15 31.5h10M15.5 35h9" stroke="#8a95a3" strokeWidth="2.6" strokeLinecap="round" />
    </Fragment>,
  ],
  [
    "Log out",
    <Fragment key="6">
      <path d="m4 37 9-24 15 15Z" fill="#ffb02e" />
      <path d="m8.5 25 8 8.5M11 18.5l12 12" stroke="#e23b3b" strokeWidth="2.6" />
      <path d="M21 15q-1-7 5-10M27 21q6-4 10-1" stroke="#3b8fe0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M14 4h4v4h-4zM32 12l3 3-3 3-3-3zM33 27h4v4h-4z" fill="#37b36b" />
      <circle cx="34" cy="5.5" r="2.2" fill="#e64fa0" />
    </Fragment>,
  ],
  [
    "Search",
    <g key="7">
      <ellipse cx="11" cy="20" rx="8.5" ry="13" fill="#fff" stroke="#aab4c0" strokeWidth="1.6" />
      <ellipse cx="29" cy="20" rx="8.5" ry="13" fill="#fff" stroke="#aab4c0" strokeWidth="1.6" />
      <circle cx="8" cy="22" r="4.5" fill="#20252b" />
      <circle cx="26" cy="22" r="4.5" fill="#20252b" />
    </g>,
  ],
];

const Pictures: Idea = ({ live }) => (
  <div className="h-full bg-[#fdfdfc] px-6 pt-4 text-[#1d1f23]">
    <p className="text-[15px] font-bold">Menu</p>
    <div className="mt-2.5 grid grid-cols-4 gap-x-3 gap-y-3 text-center text-[11px] font-medium">
      {MENU.map(([label, art], i) => (
        <span key={label}>
          <motion.svg
            viewBox="0 0 40 40"
            className="mx-auto block size-[58px] overflow-visible"
            animate={live ? (i ? { y: [0, -7, 0] } : { x: [0, -1.5, 1.5, -1.5, 1.5, 420, 420, 0], y: [0, 1.5, -1.5, 1.5, -1.5, -420, 90, 0] }) : { x: 0, y: 0 }}
            transition={live ? (i ? { duration: 0.5, repeat: Infinity, repeatDelay: 3, delay: 0.6 + i * 0.07 } : { duration: 2.6, times: [0, 0.08, 0.16, 0.24, 0.32, 0.6, 0.601, 1], repeat: Infinity, repeatDelay: 1.6, delay: 0.7, opacity: { duration: 0 } }) : { duration: 0 }}
          >
            {art}
          </motion.svg>
          <span className="mt-1.5 block">{label}</span>
        </span>
      ))}
    </div>
  </div>
);

/* ---------------------------------------------------- the passionate bio */

const HAND = { fontFamily: '"Bradley Hand", "Segoe Print", "Marker Felt", cursive' };
const RED = "#cf2a2a";
const LINES: { word: string; note: string; at: [x: number, y: number]; keep?: boolean }[][] = [
  [
    { word: "Passionate", note: "who isn’t?", at: [6, -34] },
    { word: "developer", note: "keep this", at: [44, -36], keep: true },
  ],
  [
    { word: "crafting", note: "making", at: [4, 38] },
    { word: "digital", note: "as opposed to?", at: [-14, 44] },
    { word: "experiences.", note: "websites", at: [34, 38] },
  ],
];

const Bio: Idea = ({ live }) => {
  let turn = 0;
  return (
    <div className="flex h-full flex-col justify-center gap-[22px] bg-[#fffefb] pl-9 text-[27px] text-[#26282c]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
      {LINES.map((words, row) => (
        <p key={row} className="flex gap-[0.32em]">
          {words.map(({ word, note, at, keep }) => {
            const delay = 0.15 + turn++ * 0.42;
            return (
              <span key={word} className="relative">
                {word}
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-[-5px] inset-y-0 h-full w-[calc(100%+10px)] overflow-visible" fill="none" stroke={RED} strokeWidth="2.6" strokeLinecap="round">
                  <motion.path
                    vectorEffect="non-scaling-stroke"
                    d={keep ? "M70-4C28-9-2 3-2 20s26 26 55 25 50-10 49-26S72-5 42-3" : "M1 23q22-7 40-1t30-3 28 1"}
                    initial={{ pathLength: live ? 0 : 1 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: live ? delay : 0, duration: live ? 0.32 : 0 }}
                  />
                </svg>
                <motion.span
                  className="absolute whitespace-nowrap text-[16px] font-semibold"
                  style={{ ...HAND, color: RED, left: at[0], top: at[1], rotate: row ? 2 : -4 }}
                  initial={{ opacity: live ? 0 : 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: live ? delay + 0.24 : 0, duration: 0.15 }}
                >
                  {note}
                </motion.span>
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
};

/* -------------------------------------------------- three happy clients */

const CLIENTS = [
  { name: "Dolor Sit Amet", role: "CEO, Consectetur", quote: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", extra: null },
  { name: "D. S. Amet", role: "Also CEO, Consectetur", quote: "Sed do eiusmod tempor incididunt ut labore et dolore.", extra: <path d="M12.5 17.5h6.5v4.5h-6.5zM21 17.5h6.5v4.5H21zM19 19h2" fill="none" stroke="#2b3038" strokeWidth="1.4" /> },
  { name: "Dolor S. Amet Jr.", role: "No relation", quote: "Ut enim ad minim veniam, quis nostrud exercitation.", extra: <path d="M10.5 15C10 8 14 5 20 5s10 3 9.5 10l6 1.5c.5 1-.5 2-1.5 2Z" fill="#3b6ea8" /> },
];

const Clients: Idea = () => (
  <div className="h-full bg-white px-6 pt-5 text-[#23262b]">
    <p className="text-[19px] font-bold tracking-[-0.01em]" style={{ fontFamily: "Cambria, Georgia, serif", color: "#2b579a" }}>
      What our clients say
    </p>
    <div className="mt-3 grid grid-cols-3 gap-3">
      {CLIENTS.map((c) => (
        <span key={c.name} className="border border-[#d5d9df] p-2.5">
          <svg viewBox="0 0 40 40" className="block size-[44px] rounded-full bg-[#dfe4ea]">
            <path d="M20 9a9 9 0 0 1 9 9.5c0 5.5-3.5 10.5-9 10.5s-9-5-9-10.5A9 9 0 0 1 20 9ZM4 42c1-8 7-11 16-11s15 3 16 11Z" fill="#9aa5b3" />
            {c.extra}
          </svg>
          <span className="mt-2 flex gap-[2px]">
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} viewBox="0 0 20 20" className="size-[11px]" fill="#e8a317">
                <path d="m10 1.5 2.6 5.6 6 .7-4.5 4.1 1.2 6L10 14.9 4.7 17.9l1.2-6L1.4 7.8l6-.7Z" />
              </svg>
            ))}
          </span>
          <span className="mt-1.5 block text-[10px] leading-[1.55] underline decoration-[#e03131] decoration-wavy decoration-[0.7px] underline-offset-2">{c.quote}</span>
          <span className="mt-2 block text-[10px] font-bold leading-tight">{c.name}</span>
          <span className="block text-[9px] text-[#5d6570]">{c.role}</span>
        </span>
      ))}
    </div>
    <p className="mt-3 text-[9px] text-[#5d6570]">Page 1 of 1, 25 words, 25 spelling mistakes</p>
  </div>
);

/** One drawing for each file in content/extras.ts, by its name. */
export const IDEAS: Record<string, Idea> = {
  "purple-to-blue-gradient.css": Gradient,
  "glowing-blob-FINAL-v7.svg": Blob,
  "glass-cards-everywhere.fig": Glass,
  "neon-mode.tsx": Neon,
  "emoji-icon-set.zip": Pictures,
  "passionate-developer-bio.txt": Bio,
  "lorem-ipsum-testimonials.docx": Clients,
};
