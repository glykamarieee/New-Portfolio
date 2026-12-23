import type { Sky } from "@/lib/weather";

export type Phase = "night" | "dawn" | "day" | "dusk";

interface Paint { top: string; mid: string; low: string; sea: string; deep: string; far: string; near: string; cloud: string; shade: string }

const CLEAR: Record<Phase, Paint> = {
  night: { top: "#0b1830", mid: "#14304c", low: "#2f536b", sea: "#15344c", deep: "#0b1c2d", far: "#1b3a50", near: "#10293a", cloud: "#4c6478", shade: "#33495c" },
  dawn: { top: "#2a4f7a", mid: "#d08a62", low: "#f7cf98", sea: "#5b7f92", deep: "#1c3f57", far: "#6d7f86", near: "#35525c", cloud: "#fbe3c8", shade: "#dfa988" },
  day: { top: "#1c62a8", mid: "#4796d3", low: "#b5dcee", sea: "#2f8db4", deep: "#0f4a6d", far: "#6fa3ae", near: "#2f6f6a", cloud: "#ffffff", shade: "#cfe2ee" },
  dusk: { top: "#233f66", mid: "#c4653f", low: "#f8b267", sea: "#6b6a70", deep: "#1d3248", far: "#5b5560", near: "#2d3b48", cloud: "#f3bf95", shade: "#b8745a" },
};
const GREY: Record<Phase, Paint> = {
  night: { top: "#141d29", mid: "#26323f", low: "#3a4754", sea: "#22303c", deep: "#121b25", far: "#2a3743", near: "#1a252f", cloud: "#4a5865", shade: "#34414d" },
  dawn: { top: "#41546a", mid: "#94908c", low: "#cdbfae", sea: "#6c7c84", deep: "#2b3d4a", far: "#7b8486", near: "#485a60", cloud: "#dcd9d3", shade: "#a9aaaa" },
  day: { top: "#40576d", mid: "#7690a3", low: "#b9c8d0", sea: "#5d7f8f", deep: "#274252", far: "#7d929a", near: "#466066", cloud: "#dfe6ea", shade: "#aab9c3" },
  dusk: { top: "#323e50", mid: "#7d6f6c", low: "#b99a84", sea: "#575d66", deep: "#243240", far: "#625f66", near: "#38434d", cloud: "#b9aaa2", shade: "#837a7a" },
};

export const paintOf = (sky: Sky, phase: Phase): Paint => (sky === "clear" || sky === "partly" ? CLEAR : GREY)[phase];

/** The same small numbers every time, so nothing jumps between renders. */
const some = (n: number, seed: number) => {
  const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const f = (n: number) => Math.round(n * 10) / 10;

/** How much of the moon is lit: 0 new, 0.5 full, 1 new again. */
export const moonPhase = (at: number) => ((((at - Date.UTC(2000, 0, 6, 18, 14)) / 86_400_000) % 29.530588) + 29.530588) % 29.530588 / 29.530588;

function Moon({ x, y, r, phase }: { x: number; y: number; r: number; phase: number }) {
  const bend = Math.cos(phase * 2 * Math.PI) * r;
  const right = phase < 0.5;
  // From the top, down the lit side, and back up along the edge of the shadow.
  const lit = `M0 ${-r}A${r} ${r} 0 0 ${right ? 1 : 0} 0 ${r}A${f(Math.abs(bend))} ${r} 0 0 ${(bend > 0) === right ? 0 : 1} 0 ${-r}Z`;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(-24)`}>
      <circle r={r * 1.9} fill="#f4ecd2" opacity=".07" />
      <circle r={r} fill="#f4ecd2" opacity=".13" />
      <path d={lit} fill="#f6efd8" />
      <g fill="#d9cfb1" opacity=".55" clipPath="url(#sky-moon)">
        <circle cx={-r * 0.3} cy={-r * 0.25} r={r * 0.2} />
        <circle cx={r * 0.28} cy={r * 0.3} r={r * 0.26} />
        <circle cx={r * 0.35} cy={-r * 0.4} r={r * 0.13} />
      </g>
      <clipPath id="sky-moon"><path d={lit} /></clipPath>
    </g>
  );
}

const CLOUD = "M14 46a17 17 0 0 1 2-34 27 27 0 0 1 50-5 20 20 0 0 1 32 9 15.5 15.5 0 0 1 2 30Z";

/** The bridge between Cebu City and Cordova. Its towers end in a cross. */
function Bridge({ x, y, s, w, night, ink }: { x: number; y: number; s: number; w: number; night: boolean; ink: string }) {
  const towers = [x, x + 178 * s];
  const deck = y - 20 * s;
  const top = y - 128 * s;
  const cables = [16, 30, 44, 58, 72, 86];
  return (
    <g stroke={ink} fill="none" strokeLinecap="round">
      <path d={`M0 ${f(deck + 11 * s)}Q${f(towers[0] - 170 * s)} ${f(deck + 8 * s)} ${f(towers[0] - 60 * s)} ${f(deck + 1 * s)}T${f(towers[1])} ${f(deck)}T${w + 20} ${f(deck + 9 * s)}`} strokeWidth={3.2 * s} />
      {Array.from({ length: Math.ceil(w / (34 * s)) + 1 }, (_, i) => i * 34 * s).filter((px) => px < towers[0] - 70 * s || px > towers[1] + 70 * s).map((px) => <path key={px} d={`M${f(px)} ${f(deck + 6 * s)}V${f(y + 1)}`} strokeWidth={2.4 * s} />)}
      {towers.map((tx) => (
        <g key={tx}>
          {cables.map((c) => (
            <g key={c} strokeWidth={0.7 * s} opacity=".75">
              <path d={`M${f(tx)} ${f(top + (28 + (86 - c) * 0.36) * s)}L${f(tx - c * s)} ${f(deck + 1)}`} />
              <path d={`M${f(tx)} ${f(top + (28 + (86 - c) * 0.36) * s)}L${f(tx + c * s)} ${f(deck + 1)}`} />
            </g>
          ))}
          <path d={`M${f(tx - 9 * s)} ${f(y + 1)}L${f(tx - 2.5 * s)} ${f(top + 38 * s)}M${f(tx + 9 * s)} ${f(y + 1)}L${f(tx + 2.5 * s)} ${f(top + 38 * s)}`} strokeWidth={3.4 * s} />
          <path d={`M${f(tx)} ${f(top + 42 * s)}V${f(top)}M${f(tx - 8.5 * s)} ${f(top + 13 * s)}H${f(tx + 8.5 * s)}`} strokeWidth={4.4 * s} strokeLinecap="butt" />
        </g>
      ))}
      {night && (
        <g stroke="none">
          {Array.from({ length: Math.ceil(w / (17 * s)) }, (_, i) => <circle key={i} cx={f(i * 17 * s)} cy={f(deck - 2 * s + (i * 17 * s < towers[0] - 90 * s ? 8 * s : i * 17 * s > towers[1] + 90 * s ? 5 * s : 0))} r={1.15 * s} fill="#ffdf9a" />)}
          {towers.map((tx) => <circle key={tx} cx={f(tx)} cy={f(top - 3 * s)} r={1.8 * s} fill="#ff6a5a" className="sky-star" />)}
        </g>
      )}
    </g>
  );
}

/** A boat with outriggers, the kind that sails around Cebu. */
function Boat({ x, y, s, sail, hull, flip = false, late = 0 }: { x: number; y: number; s: number; sail: [string, string]; hull: string; flip?: boolean; late?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`}>
      <g className="sky-boat" style={{ animationDelay: `${late}s` }}>
        <path d="M2-7 3-52 32-9Z" fill={sail[0]} />
        <path d="M2.6-34 3-52 14.8-34.5Z" fill={sail[1]} />
        <path d="M-1-8-1.5-44-21-9Z" fill={sail[1]} />
        <path d="M1-5V-55" stroke={hull} strokeWidth="1.6" />
        <path d="M-31-7C-22-3 22-3 36-9 32-1 24 3 15 3H-15C-24 3-29-2-31-7Z" fill={hull} />
        <path d="M-24 6.5C-10 8.5 14 8.5 29 5.5M-14-3-17 7M14-3 18 7" stroke={hull} strokeWidth="1.7" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Palm({ x, y, s, ink, wind, flip = false }: { x: number; y: number; s: number; ink: string; wind: number; flip?: boolean }) {
  const fronds = ["M0 0C-22-20-52-16-66 6-50-6-28-6 0 4Z", "M0 0C-10-30-38-44-62-34-40-34-18-20 0 4Z", "M0 0C6-30 28-48 54-42 34-36 16-20 2 4Z", "M0 0C22-18 50-14 64 10 48-4 26-6 0 4Z", "M0 0C16-2 38 14 42 36 30 18 16 8-2 6Z", "M0 0C-16 0-36 16-38 38-28 20-14 10 2 6Z"];
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`} fill={ink}>
      <path d="M-3.5 0C-1 44 8 92 22 140H34C18 92 8 44 4 0Z" />
      <g>
        {fronds.map((d, i) => <path key={i} d={d} className="sky-sway" style={{ animationDuration: `${f(Math.max(0.9, 3.4 - wind * 0.05) + i * 0.17)}s`, transformOrigin: "0 0" }} />)}
      </g>
    </g>
  );
}

/** Cebu's shore, drawn for the hour and the weather there. The sun and the moon keep to the right, clear of the numbers. */
export function Scene({ w, h, sky, phase, progress, moon, wind }: { w: number; h: number; sky: Sky; phase: Phase; /** How far the sun or the moon is along its way, 0 to 1. */ progress: number; moon: number; wind: number }) {
  const p = paintOf(sky, phase);
  const dark = phase === "night";
  const small = w < 560;
  const horizon = Math.round(h * (small ? 0.79 : 0.74));
  const s = Math.min(1.12, Math.max(0.62, h / 330));
  const x = w * (small ? 0.52 : 0.46) + progress * w * (small ? 0.4 : 0.46);
  // Clouds gather to the right of the numbers and thin out at the far side.
  const from = w * (small ? 0.36 : 0.24);
  const y = horizon - 12 - Math.sin(Math.PI * progress) * (horizon - 78);
  const seen = sky === "clear" || sky === "partly";
  const clouds = { clear: 1, partly: 4, cloudy: 7, fog: 5, rain: 7, storm: 8, snow: 6 }[sky];
  const wet = sky === "rain" || sky === "storm" || sky === "snow";
  const slant = Math.min(46, wind * 1.6);
  const glow = phase === "day" ? "#fff6cf" : phase === "night" ? "#dfe9f2" : "#ffe0a8";
  const wave = (gap: number, tall: number) => `M-20 0${Array.from({ length: Math.ceil((w + 260) / gap) }, () => `q${gap / 4} ${-tall} ${gap / 2} 0t${gap / 2} 0`).join("")}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" className="absolute inset-0 block">
      <defs>
        <linearGradient id="sky-air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.top} /><stop offset=".62" stopColor={p.mid} /><stop offset="1" stopColor={p.low} /></linearGradient>
        <linearGradient id="sky-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sea} /><stop offset="1" stopColor={p.deep} /></linearGradient>
        <clipPath id="sky-shine"><rect x="0" y={horizon} width={w} height={h - horizon} /></clipPath>
      </defs>
      <rect width={w} height={horizon + 1} fill="url(#sky-air)" />

      {dark && sky !== "storm" && Array.from({ length: seen ? 70 : 12 }, (_, i) => <circle key={i} cx={f(some(i, 1) * w)} cy={f(some(i, 2) * horizon * 0.86)} r={f(0.5 + some(i, 3) * 0.95)} fill="#fff" opacity={f(0.45 + some(i, 4) * 0.5)} className={i % 3 ? undefined : "sky-star"} style={i % 3 ? undefined : { animationDelay: `${f(-some(i, 5) * 6)}s` }} />)}

      {seen && (dark ? <Moon x={x} y={y} r={19 * s} phase={moon} /> : (
        <g>
          <circle cx={f(x)} cy={f(y)} r={62 * s} fill={glow} opacity=".13" />
          <circle cx={f(x)} cy={f(y)} r={40 * s} fill={glow} opacity=".2" />
          <circle cx={f(x)} cy={f(y)} r={23 * s} fill={phase === "day" ? "#ffe07a" : "#ffd08a"} />
        </g>
      ))}

      {Array.from({ length: clouds }, (_, i) => {
        const size = (0.62 + some(i, 6) * 0.95) * s;
        const top = 8 + some(i, 7) * horizon * (wet ? 0.34 : 0.46);
        const pace = Math.max(38, 150 - wind * 2.4) * (1.5 - size * 0.4);
        return (
          <g key={i} className="sky-cloud" style={{ ["--from" as string]: `${f(from)}px`, ["--to" as string]: `${w + 40}px`, animationDuration: `${f(pace)}s`, animationDelay: `${f(-pace * ((i + some(i, 8) * 0.6) / clouds))}s`, transform: `translateX(${f(from + ((i + 0.4) / clouds) * (w - from))}px)` }}>
            <g transform={`translate(0 ${f(top)}) scale(${f(size)})`} opacity={sky === "clear" ? 0.8 : 0.94}>
              <path d={CLOUD} fill={p.cloud} />
              <path d="M8 40.5a17 17 0 0 0 6 5.5H98a15.5 15.5 0 0 0 11-8C84 45 34 45 8 40.5Z" fill={p.shade} />
            </g>
          </g>
        );
      })}

      {sky === "storm" && (
        <g className="sky-flash">
          <rect width={w} height={horizon} fill="#fff" opacity=".2" />
          <path d={`M${f(w * 0.7)} 46l-16 46h13l-19 58 44-74h-15l17-30Z`} fill="#fff3c4" />
        </g>
      )}

      <path d={`M0 ${horizon}V${horizon - 34 * s}Q${w * 0.1} ${horizon - 66 * s} ${w * 0.2} ${horizon - 44 * s}T${w * 0.42} ${horizon - 58 * s}T${w * 0.66} ${horizon - 26 * s}T${w * 0.86} ${horizon - 20 * s}T${w} ${horizon - 8 * s}V${horizon}Z`} fill={p.far} />
      {/* The city along the shore. */}
      {Array.from({ length: Math.ceil((w * 0.44) / (11 * s)) }, (_, i) => {
        const tall = (6 + some(i, 9) * 26 * (1 - Math.abs(i / Math.ceil((w * 0.44) / (11 * s)) - 0.5))) * s;
        const bx = i * 11 * s;
        return (
          <g key={i}>
            <rect x={f(bx)} y={f(horizon - tall)} width={f((8 + some(i, 10) * 4) * s)} height={f(tall)} fill={p.near} />
            {dark && tall > 12 * s && [0, 1, 2].map((n) => some(i * 7 + n, 11) > 0.45 && <rect key={n} x={f(bx + (2 + (n % 2) * 3.5) * s)} y={f(horizon - tall + (3 + n * 4) * s)} width={1.6 * s} height={1.8 * s} fill="#ffdf9a" />)}
          </g>
        );
      })}

      <rect y={horizon} width={w} height={h - horizon} fill="url(#sky-sea)" />
      {seen && (
        <g clipPath="url(#sky-shine)" fill={glow}>
          {Array.from({ length: 11 }, (_, i) => {
            const wide = (46 - i * 1.6) * (0.4 + some(i, 12)) * s;
            return <rect key={i} x={f(x - wide / 2 + (some(i, 13) - 0.5) * 16 * s)} y={f(horizon + 4 + i * ((h - horizon) / 11))} width={f(wide)} height={f(1.6 * s)} rx="1" opacity={f(0.62 - i * 0.045)} className={i % 2 ? "sky-star" : undefined} />;
          })}
        </g>
      )}
      <Bridge x={w * (small ? 0.4 : 0.55)} y={horizon} s={s * (small ? 0.7 : 1)} w={w} night={dark} ink={dark ? "#7fa0b5" : phase === "day" ? "#eef4f6" : "#fbe7d0"} />
      {[[0.3, 90, 1.4, 21], [0.58, 120, 2, 15], [0.86, 120, 2.8, 10]].map(([at, gap, tall, pace]) => (
        <g key={at} transform={`translate(0 ${f(horizon + (h - horizon) * at)})`}>
          <path d={wave(gap, tall)} className="sky-wave" style={{ ["--gap" as string]: `${-gap}px`, animationDuration: `${pace}s` }} stroke="#fff" strokeOpacity={dark ? 0.13 : 0.26} strokeWidth="1.3" fill="none" />
        </g>
      ))}
      <Boat x={w * (small ? 0.2 : 0.4)} y={horizon + (h - horizon) * 0.62} s={(small ? 0.7 : 0.86) * s} sail={dark ? ["#8d6a55", "#5f7687"] : ["#f0b02d", "#d9492f"]} hull={dark ? "#0b1620" : "#2b3036"} />
      {!small && <Boat x={w * 0.9} y={horizon + (h - horizon) * 0.3} s={0.5 * s} sail={dark ? ["#5f7687", "#80909b"] : ["#ffffff", "#2f8f83"]} hull={dark ? "#0b1620" : "#2b3036"} flip late={-1.7} />}

      {sky === "fog" && [0.4, 0.58, 0.72, 0.84].map((at, i) => <rect key={at} x={-60} y={f(h * at)} width={w + 120} height={f(26 * s)} rx="13" fill={p.cloud} opacity={f(0.3 + i * 0.08)} />)}
      {wet && Array.from({ length: Math.round(w / (sky === "snow" ? 16 : 9)) }, (_, i) => {
        const pace = sky === "snow" ? 6 + some(i, 14) * 4 : 0.75 + some(i, 14) * 0.5;
        return (
          <g key={i} className="sky-rain" style={{ ["--slant" as string]: `${-slant}px`, animationDuration: `${f(pace)}s`, animationDelay: `${f(-some(i, 15) * pace)}s`, transformBox: "view-box" }}>
            {sky === "snow" ? <circle cx={f(some(i, 16) * (w + slant))} cy={f(some(i, 17) * h)} r="1.8" fill="#fff" opacity=".85" /> : <path d={`M${f(some(i, 16) * (w + slant))} ${f(some(i, 17) * h)}l${f(-slant * 0.12)} 13`} stroke="#d6ecfb" strokeWidth="1.2" strokeLinecap="round" opacity={f(0.35 + some(i, 18) * 0.4)} />}
          </g>
        );
      })}
      {!small && <Palm x={w - 34} y={h - 112 * s} s={s} ink={dark ? "#07111b" : phase === "day" ? "#123c3a" : "#1b2a33"} wind={wind} />}
    </svg>
  );
}
