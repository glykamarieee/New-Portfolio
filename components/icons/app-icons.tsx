import type { ReactNode } from "react";
import type { AppId } from "@/lib/apps";

/**
 * The app icons, drawn for this site in the style of the current Mac icons:
 * a rounder tile, one plain object, light from above and a bright glass edge.
 * VS Code is the exception. It uses Microsoft's own logo file, unchanged.
 * Everything sits on a 100-unit canvas.
 */

const TILE =
  "M56.8 0c15.1214 0 22.6821 0 28.4577 2.9428a27 27 0 0 1 11.7994 11.7994c2.9428 5.7756 2.9428 13.3363 2.9428 28.4577L100 56.8c0 15.1214 0 22.6821-2.9428 28.4577a27 27 0 0 1-11.7994 11.7994c-5.7756 2.9428-13.3363 2.9428-28.4577 2.9428L43.2 100c-15.1214 0-22.6821 0-28.4577-2.9428a27 27 0 0 1-11.7994-11.7994c-2.9428-5.7756-2.9428-13.3363-2.9428-28.4577L0 43.2c0-15.1214 0-22.6821 2.9428-28.4577a27 27 0 0 1 11.7994-11.7994c5.7756-2.9428 13.3363-2.9428 28.4577-2.9428Z";

const bases = {
  finder: ["#1fd0ff", "#0a8dff"],
  launchpad: ["#ffffff", "#e6e8ee"],
  safari: ["#ffffff", "#e6e9ef"],
  messages: ["#66f57d", "#1ccc3b"],
  mail: ["#2db2ff", "#0a72fb"],
  findmy: ["#f6f7f9", "#d6dae1"],
  photos: ["#ffffff", "#eceef2"],
  facetime: ["#66f57d", "#1ccc3b"],
  calendar: ["#ffffff", "#eceef2"],
  contacts: ["#efe5d5", "#cbbca3"],
  notes: ["#ffffff", "#ededf0"],
  reminders: ["#ffffff", "#ebedf1"],
  wallet: ["#3d3f45", "#0c0c0e"],
  appstore: ["#23b4ff", "#185df0"],
  activity: ["#30333a", "#070809"],
  terminal: ["#3f4147", "#0b0b0d"],
  preview: ["#ffffff", "#e2e6ec"],
  settings: ["#e4e6ea", "#989da7"],
  vscode: ["#ffffff", "#e8ecf2"],
  premiere: ["#0b0b73", "#00004b"],
  trash: ["#eceef1", "#b9bfc8"],
  stickies: ["#ffffff", "#e5e8ed"],
  weather: ["#46b0ff", "#0b67ee"],
  clock: ["#ffffff", "#e6e8ec"],
  calculator: ["#f1f2f5", "#c6cad2"],
  books: ["#ffb145", "#ff7a0f"],
  github: ["#363d47", "#12151a"],
  game: ["#ff7a63", "#cf2b2f"],
  about: ["#363a42", "#101114"],
  info: ["#eceef1", "#b9bfc8"],
} satisfies Record<AppId, [string, string]>;

/** Folder colors: front top, front bottom, back top, back bottom. */
const tints = {
  blue: ["#93d6ff", "#4ba5f6", "#3d93ea", "#2569ba"],
  slate: ["#b3c1d3", "#73869f", "#66788f", "#44546b"],
  green: ["#96e3ab", "#3db26a", "#349b5b", "#1d6f3f"],
  amber: ["#ffd884", "#f2a032", "#da8a22", "#a45f0f"],
  ink: ["#757c89", "#3c424c", "#363b45", "#1d2128"],
  rose: ["#ffbcae", "#ee7260", "#d9604e", "#a53b2c"],
} satisfies Record<string, [string, string, string, string]>;

/** Shared paints. Rendered once at the root of the page. */
export function IconDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="ico-tile">
          <path d={TILE} />
        </clipPath>
        {Object.entries(bases).map(([id, [top, bottom]]) => (
          <linearGradient key={id} id={`ico-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
        ))}
        <linearGradient id="ico-rim" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity=".85" />
          <stop offset=".24" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".08" />
          <stop offset="1" stopColor="#fff" stopOpacity=".38" />
        </linearGradient>
        <linearGradient id="ico-white" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#e6ecf4" />
        </linearGradient>
        <linearGradient id="ico-steel" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#737b87" />
          <stop offset="1" stopColor="#3b414a" />
        </linearGradient>
        <linearGradient id="ico-red" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ff5b50" />
          <stop offset="1" stopColor="#e23a30" />
        </linearGradient>
        <linearGradient id="ico-gold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffdf63" />
          <stop offset="1" stopColor="#f4b41b" />
        </linearGradient>
        <linearGradient id="ico-sea" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#22b0fb" />
          <stop offset="1" stopColor="#0a63ea" />
        </linearGradient>
        <linearGradient id="ico-sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#59b8ff" />
          <stop offset="1" stopColor="#d3f0ff" />
        </linearGradient>
        {Object.entries(tints).map(([id, [top, bottom, backTop, backBottom]]) => (
          <g key={id}>
            <linearGradient id={`ico-front-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={top} />
              <stop offset="1" stopColor={bottom} />
            </linearGradient>
            <linearGradient id={`ico-back-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor={backTop} />
              <stop offset="1" stopColor={backBottom} />
            </linearGradient>
          </g>
        ))}
        <linearGradient id="ico-can" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#c3c8d0" />
          <stop offset=".28" stopColor="#f4f5f7" />
          <stop offset=".7" stopColor="#d9dde3" />
          <stop offset="1" stopColor="#a9b0ba" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const at = (angle: number, radius: number) => {
  const a = ((angle - 90) * Math.PI) / 180;
  return [50 + Math.cos(a) * radius, 50 + Math.sin(a) * radius].map((v) => Math.round(v * 100) / 100);
};
const spoke = (angle: number, from: number, to: number) => {
  const [a, b] = at(angle, from);
  const [c, d] = at(angle, to);
  return `M${a} ${b}L${c} ${d}`;
};

/** A toothed ring with a round hole. */
const cog = (teeth: number, out: number, root: number, hole: number) => {
  const step = 360 / teeth;
  const points = range(teeth).flatMap((i) => [[-0.34, root], [-0.2, out], [0.2, out], [0.34, root]].map(([turn, r]) => at((i + turn) * step, r).join(" ")));
  return `M${points.join("L")}ZM${50 - hole} 50a${hole} ${hole} 0 1 0 ${hole * 2} 0a${hole} ${hole} 0 1 0 ${-hole * 2} 0Z`;
};

const BUBBLE =
  "M50 18c20.2 0 36.5 13.4 36.5 30S70.2 78 50 78c-6 0-11.6-1.2-16.5-3.3C29.5 77.5 24 79.3 18.5 78.8c-1.4-.1-1.8-1.5-.9-2.5 2.8-3 4.3-6.3 4.5-9.9C16.6 61.4 13.5 55 13.5 48 13.5 31.4 29.8 18 50 18Z";
const PETALS = ["#ff9f1c", "#f4d321", "#93d32c", "#2dbf77", "#2ba6f7", "#7b6df2", "#d950b6", "#ff4d4d"];

const art: Partial<Record<AppId, ReactNode>> = {
  finder: (
    <>
      <path d="M59 8h15.5C85 8 92 15 92 25.5v49C92 85 85 92 74.5 92H59c-4.2-9.5-7-20.5-8.2-33.5h-7.4c-2.3 0-3.7-1.9-3-4.2C44 37.5 48 20 55.5 10.5 56.6 8.9 57.6 8 59 8Z" fill="url(#ico-white)" stroke="#0a6fd6" strokeOpacity=".35" strokeWidth="1.2" />
      <path d="M27.6 32.5v7M68.4 32.5v7" stroke="#10151d" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M22 67.5c15 13.4 38 13.4 53 0" stroke="#10151d" strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  ),
  launchpad: (
    <>
      <rect x="14" y="16" width="72" height="15.5" rx="7.75" fill="#d9dde4" />
      <circle cx="23" cy="23" r="3.2" fill="none" stroke="#7c828d" strokeWidth="1.8" />
      <path d="m25.4 25.4 2.6 2.6M33 23.75h20" stroke="#7c828d" strokeWidth="1.8" strokeLinecap="round" />
      {["#159bff", "#2fcf57", "#ff3b62", "#ff9a0a", "#a855e8", "#8a8f99"].map((fill, i) => (
        <rect key={fill} x={14 + (i % 3) * 26} y={38 + Math.floor(i / 3) * 25} width="20" height="20" rx="6.6" fill={fill} />
      ))}
    </>
  ),
  safari: (
    <>
      <circle cx="50" cy="51.4" r="40.5" fill="#0b3f94" opacity=".16" />
      <circle cx="50" cy="50" r="40.5" fill="url(#ico-sea)" />
      <path d={range(60).filter((i) => i % 5).map((i) => spoke(i * 6, 34, 37)).join("")} stroke="#fff" strokeOpacity=".75" strokeWidth="1" strokeLinecap="round" />
      <path d={range(12).map((i) => spoke(i * 30, 32, 37)).join("")} stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      <g transform="rotate(45 50 50)">
        <path d="M50 18 56 50H44ZM50 82 56 50H44Z" fill="#06285f" opacity=".3" transform="translate(1.6 1.2)" />
        <path d="M50 18 56 50H44Z" fill="#ff453a" />
        <path d="M50 82 56 50H44Z" fill="#fff" />
        <path d="M50 18 56 50h-6Z" fill="#7a0c06" opacity=".22" />
        <path d="M50 82 56 50h-6Z" fill="#24508f" opacity=".2" />
      </g>
    </>
  ),
  messages: (
    <>
      <path d={BUBBLE} fill="#0a7a22" opacity=".25" transform="translate(0 2.2)" />
      <path d={BUBBLE} fill="url(#ico-white)" />
    </>
  ),
  mail: (
    <>
      <rect x="12.5" y="27.4" width="75" height="50" rx="9" fill="#063f9c" opacity=".26" />
      <rect x="12.5" y="25" width="75" height="50" rx="9" fill="url(#ico-white)" />
      <path d="M16 71.8 39.5 49M84 71.8 60.5 49" stroke="#8cc6ff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M15 29.2 43 55.6a10.2 10.2 0 0 0 14 0l28-26.4" stroke="#4fa9ff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </>
  ),
  findmy: (
    <>
      <circle cx="50" cy="51.4" r="40" fill="#12461f" opacity=".16" />
      <circle cx="50" cy="50" r="40" fill="#2fc653" />
      <circle cx="50" cy="50" r="26.5" fill="#64e27f" />
      <path d="M50 50 30 15.4a40 40 0 0 1 40 0Z" fill="#0d8fd8" opacity=".82" />
      <circle cx="50" cy="51.2" r="12.6" fill="#0c3d1c" opacity=".22" />
      <circle cx="50" cy="50" r="12.6" fill="#fff" />
      <circle cx="50" cy="50" r="8.4" fill="#0a84ff" />
    </>
  ),
  photos: (
    <g style={{ isolation: "isolate" }}>
      {PETALS.map((fill, i) => (
        <rect key={fill} x="39.2" y="9.5" width="21.6" height="35.5" rx="10.8" fill={fill} opacity=".9" transform={`rotate(${i * 45} 50 50)`} style={{ mixBlendMode: "multiply" }} />
      ))}
    </g>
  ),
  facetime: (
    <>
      <path d="M26 32h27a11 11 0 0 1 11 11v18a11 11 0 0 1-11 11H26a11 11 0 0 1-11-11V43a11 11 0 0 1 11-11Z" fill="#0a7a22" opacity=".24" />
      <rect x="15" y="29.8" width="49" height="40.4" rx="11.5" fill="url(#ico-white)" />
      <path d="M68 44.8 80.2 35.4a3.7 3.7 0 0 1 6 2.9v23.4a3.7 3.7 0 0 1-6 2.9L68 55.2Z" fill="url(#ico-white)" />
    </>
  ),
  contacts: (
    <>
      {["#19bfe6", "#ff9a0a", "#2fcf57"].map((fill, i) => (
        <path key={fill} d={`M100 ${20 + i * 21.5}v16.5h-6.5a4 4 0 0 1-4-4v-8.5a4 4 0 0 1 4-4Z`} fill={fill} />
      ))}
      <circle cx="47" cy="51.4" r="30" fill="#4e3d22" opacity=".2" />
      <circle cx="47" cy="50" r="30" fill="#8c8071" />
      <circle cx="47" cy="41.5" r="10.4" fill="#fff" />
      <path d="M26.6 72c1.8-11 9.8-16.4 20.4-16.4S65.6 61 67.4 72a30 30 0 0 1-40.8 0Z" fill="#fff" />
    </>
  ),
  notes: (
    <>
      <path d="M0 0h100v26H0Z" fill="url(#ico-gold)" />
      <path d="M7 34h88" stroke="#a7abb3" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0 6.6" />
      <path d="M17 53h66M17 70h44" stroke="#c3c7ce" strokeWidth="4.4" strokeLinecap="round" />
    </>
  ),
  reminders: (
    <>
      {[["#0a84ff", 25.5, 80], ["#ff3b30", 50, 70], ["#ff9500", 74.5, 76]].map(([color, y, end]) => (
        <g key={String(color)}>
          <circle cx="24.5" cy={Number(y)} r="7" fill="none" stroke={String(color)} strokeWidth="4.6" />
          <path d={`M42 ${y}H${end}`} stroke="#c3c7ce" strokeWidth="4.6" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  wallet: (
    <>
      {["#2c9dff", "#ffb52e", "#35d05f", "#ff5a5f"].map((fill, i) => (
        <rect key={fill} x="15" y={19 + i * 9.5} width="70" height="46" rx="8" fill={fill} stroke="#000" strokeOpacity=".22" strokeWidth="1" />
      ))}
      <path d="M15 57h19.5c3.3 0 5 1.7 6.2 4.6 1.5 3.7 4.9 6 9.3 6s7.8-2.3 9.3-6c1.2-2.9 2.9-4.6 6.2-4.6H85v16a9 9 0 0 1-9 9H24a9 9 0 0 1-9-9Z" fill="#e5e7eb" />
      <path d="M15.8 58h18.7c2.9 0 4.3 1.5 5.3 4 1.7 4.2 5.5 6.7 10.2 6.7s8.5-2.5 10.2-6.7c1-2.5 2.4-4 5.3-4h18.7" stroke="#fff" strokeWidth="1.4" fill="none" />
    </>
  ),
  appstore: (
    <g strokeLinecap="round" strokeWidth="9.6" fill="none">
      <g stroke="#06359c" opacity=".2" transform="translate(0 2)"><path d="M56.5 21.5 28 71M43.5 21.5 72 71M17.5 60.5h65" /></g>
      <path d="M17.5 60.5h65" stroke="#d7ebff" />
      <path d="M43.5 21.5 72 71" stroke="#fff" strokeOpacity=".88" />
      <path d="M56.5 21.5 28 71" stroke="#fff" />
    </g>
  ),
  activity: (
    <>
      <path d="M0 25h100M0 50h100M0 75h100M25 0v100M50 0v100M75 0v100" stroke="#fff" strokeOpacity=".09" strokeWidth="1.3" />
      <path d="M8 55h20l7-18 10.5 38L57 23l8.5 32H92" stroke="#3ff07a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  terminal: (
    <path d="m19 25 13.5 10.5L19 46M39 47h19" stroke="#fff" strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  ),
  preview: (
    <>
      <rect x="13" y="13" width="74" height="74" rx="17" fill="url(#ico-sky)" />
      <circle cx="34" cy="33" r="8" fill="#fff3b0" />
      <path d="M13 66 33 46l15 15 15-19 24 25v3a17 17 0 0 1-17 17H30a17 17 0 0 1-17-17Z" fill="#37b57c" />
      <path d="M13 72c14-8 26 4 40 0s24-9 34-3v1a17 17 0 0 1-17 17H30a17 17 0 0 1-17-17Z" fill="#1c8f8a" />
      <path d="m72 71 14 14" stroke="#23272e" strokeWidth="9.5" strokeLinecap="round" />
      <circle cx="57" cy="56" r="21" fill="#fff" opacity=".42" />
      <circle cx="57" cy="56" r="21" fill="none" stroke="#fff" strokeWidth="5.5" />
      <circle cx="57" cy="56" r="24" fill="none" stroke="#23272e" strokeOpacity=".32" strokeWidth="1.2" />
      <path d="M45.5 51a13.5 13.5 0 0 1 8-7.6" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" fill="none" />
    </>
  ),
  settings: (
    <>
      <path d={cog(44, 42, 38.4, 32)} fill="#2f343c" opacity=".22" fillRule="evenodd" transform="translate(0 1.6)" />
      <path d={cog(44, 42, 38.4, 32)} fill="url(#ico-steel)" fillRule="evenodd" />
      <path d={[0, 60, 120, 180, 240, 300].map((a) => spoke(a, 9, 33.5)).join("")} stroke="#666c77" strokeWidth="4.6" />
      <path d={cog(30, 27, 24.4, 17.5)} fill="#4b515b" fillRule="evenodd" />
      <circle cx="50" cy="50" r="9.5" fill="#4b515b" />
      <circle cx="50" cy="50" r="3.8" fill="#dfe1e6" />
    </>
  ),
  vscode: <image href="/brand/vscode.svg" x="21" y="21" width="58" height="58" />,
  premiere: (
    <text x="50" y="66.5" textAnchor="middle" fontSize="47" fontWeight="600" letterSpacing="-1.5" fill="#9999ff">
      Pr
    </text>
  ),
  stickies: (
    <>
      <rect x="40" y="15" width="43" height="43" rx="4.5" fill="#78dc84" transform="rotate(8 61 36)" />
      <rect x="15" y="18" width="43" height="43" rx="4.5" fill="#ff8dbd" transform="rotate(-9 36 39)" />
      <g transform="rotate(-2 50 60)">
        <path d="M31 38h43a4.5 4.5 0 0 1 4.5 4.5V72L64 86.5H31a4.5 4.5 0 0 1-4.5-4.5V42.5A4.5 4.5 0 0 1 31 38Z" fill="#6f5a12" opacity=".22" transform="translate(0 2)" />
        <path d="M31 38h43a4.5 4.5 0 0 1 4.5 4.5V72L64 86.5H31a4.5 4.5 0 0 1-4.5-4.5V42.5A4.5 4.5 0 0 1 31 38Z" fill="url(#ico-gold)" />
        <path d="M64 86.5V76.5A4.5 4.5 0 0 1 68.5 72h10Z" fill="#cf9410" />
        <path d="M35.5 51h34M35.5 61h25" stroke="#8c6a0b" strokeWidth="3.2" strokeLinecap="round" />
      </g>
    </>
  ),
  weather: (
    <>
      <circle cx="37" cy="38" r="25" fill="#ffe27a" opacity=".22" />
      <circle cx="37" cy="38" r="17.5" fill="#ffd21f" />
      <path d="M38 78a15.5 15.5 0 0 1-1.3-31A20 20 0 0 1 75 51.3 13.5 13.5 0 0 1 74 78Z" fill="#06347f" opacity=".2" transform="translate(0 2.2)" />
      <path d="M38 78a15.5 15.5 0 0 1-1.3-31A20 20 0 0 1 75 51.3 13.5 13.5 0 0 1 74 78Z" fill="url(#ico-white)" opacity=".95" />
    </>
  ),
  calculator: (
    <>
      <rect x="22" y="13.5" width="56" height="76" rx="12" fill="#30343c" opacity=".2" />
      <rect x="22" y="12" width="56" height="76" rx="12" fill="#26282d" />
      <rect x="28.5" y="18.5" width="43" height="15" rx="5" fill="#565b64" />
      <path d="M61 22.5v7M66 22.5v7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      {range(16).map((i) => (
        <circle key={i} cx={33.5 + (i % 4) * 11} cy={44 + Math.floor(i / 4) * 11.5} r="4.4" fill={i % 4 === 3 ? "#ff9f0a" : i < 4 ? "#b4b7bd" : "#6b7079"} />
      ))}
    </>
  ),
  books: (
    <>
      <path d="M50 34c-8-6.5-20-8.5-34-8.5v46c14 0 26 2 34 8.5 8-6.5 20-8.5 34-8.5v-46c-14 0-26 2-34 8.5Z" fill="#8a3503" opacity=".24" transform="translate(0 1)" />
      <path d="M50 32c-8-6.5-20-8.5-34-8.5v46c14 0 26 2 34 8.5Z" fill="#fff" />
      <path d="M50 32c8-6.5 20-8.5 34-8.5v46c-14 0-26 2-34 8.5Z" fill="#ffe6cc" />
    </>
  ),
  github: (
    <>
      {[0, 1, 0, 3, 1, 1, 3, 2, 0, 2, 0, 2, 3, 1, 3, 2, 1, 0, 3, 2, 1, 0, 2, 1, 3].map((level, i) => (
        <rect
          key={i}
          x={16.5 + (i % 5) * 14}
          y={16.5 + Math.floor(i / 5) * 14}
          width="11"
          height="11"
          rx="2.8"
          fill={["#454d58", "#1f7a3d", "#33b158", "#6ff08f"][level]}
        />
      ))}
    </>
  ),
  game: (
    <>
      {[
        ["M-4 27h52v38H-4Z", 0],
        ["M52 36h52v38H52Z", 9],
      ].map(([d, drop]) => (
        <g key={String(d)}>
          <path d={String(d)} fill="#2a1114" />
          {range(5).map((i) => {
            const x = (drop ? 55 : 1) + i * 10;
            return (
              <g key={i} fill="#ffd9d2">
                <rect x={x} y={30 + Number(drop)} width="5" height="4.5" rx="1" />
                <rect x={x} y={57.5 + Number(drop)} width="5" height="4.5" rx="1" />
              </g>
            );
          })}
          <rect x={drop ? 56 : -4} y={38 + Number(drop)} width={drop ? 50 : 48} height="16" rx="1.5" fill={drop ? "#ffc53d" : "#6cc3ff"} />
        </g>
      ))}
      <path d="M50 10v80" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
    </>
  ),
  about: (
    <g fill="none" stroke="#f5f5f2" strokeWidth="2.7" transform="translate(13.5 26.5) scale(2.28)">
      <path d="M13.9 5.4A7 7 0 1 0 15.2 11.35V9.95H8.8" />
      <path d="M19.35 17V4.6L24.8 12.2L30.25 4.6V17" />
    </g>
  ),
  info: (
    <>
      <path d="M50 46v24" stroke="#4a515b" strokeWidth="9" strokeLinecap="round" />
      <circle cx="50" cy="30" r="5.6" fill="#4a515b" />
    </>
  ),
};

/** This month as dots, with today in red. */
function CalendarArt({ date }: { date: Date }) {
  const first = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const days = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const rows = Math.ceil((first + days) / 7);
  const gap = Math.min(13.5, 54 / (rows - 1));
  const top = 62 - ((rows - 1) * gap) / 2;
  return (
    <>
      <path d="M0 0h100v24.5H0Z" fill="url(#ico-red)" />
      {range(days).map((i) => {
        const cell = first + i;
        const today = i + 1 === date.getDate();
        return <circle key={i} cx={15.5 + (cell % 7) * 11.5} cy={Math.round((top + Math.floor(cell / 7) * gap) * 100) / 100} r={today ? 4.8 : 3} fill={today ? "#ff3b30" : "#1d1d1f"} />;
      })}
    </>
  );
}

/** Shows the visitor's time. */
function ClockArt({ date }: { date: Date }) {
  const minutes = date.getMinutes();
  const hours = (date.getHours() % 12) + minutes / 60;
  return (
    <>
      <path d={range(12).filter((i) => i % 3).map((i) => spoke(i * 30, 36, 41)).join("")} stroke="#8d9199" strokeWidth="2.6" strokeLinecap="round" />
      {[12, 3, 6, 9].map((n) => {
        const [x, y] = at(n * 30, 36);
        return (
          <text key={n} x={x} y={y + 5.8} textAnchor="middle" fontSize="16.5" fontWeight="600" fill="#1d1d1f">
            {n}
          </text>
        );
      })}
      <path d={spoke(hours * 30, 0, 19)} stroke="#17191c" strokeWidth="6" strokeLinecap="round" />
      <path d={spoke(minutes * 6, 0, 29)} stroke="#17191c" strokeWidth="4.2" strokeLinecap="round" />
      <path d={spoke(135, -7, 32)} stroke="#ff9500" strokeWidth="2" strokeLinecap="round" />
      <circle cx="50" cy="50" r="3.6" fill="#ff9500" />
    </>
  );
}

export function AppIcon({ id, size = 48, className }: { id: AppId; size?: number | string; className?: string }) {
  if (id === "trash") return <TrashIcon size={size} className={className} full />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <path d={TILE} transform="translate(0 1.7)" opacity=".2" />
      <path d={TILE} fill={`url(#ico-${id})`} stroke="#000" strokeOpacity=".12" strokeWidth=".9" />
      <g clipPath="url(#ico-tile)">
        {id === "calendar" ? <CalendarArt date={new Date()} /> : id === "clock" ? <ClockArt date={new Date()} /> : art[id]}
        {/* Twice as wide as it looks: the clip takes the outer half, which keeps the corners smooth. */}
        <path d={TILE} fill="none" stroke="url(#ico-rim)" strokeWidth="3.4" />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------- folders, files, trash */

/** Marks pressed into the front of a folder. */
const emblems = {
  person: <path d="M50 47.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM35.5 80c.8-9.3 6.4-14 14.5-14s13.7 4.7 14.5 14Z" />,
  pin: <path d="M50 43.5c-8.2 0-14.3 6-14.3 13.7C35.7 67 50 80.5 50 80.5S64.3 67 64.3 57.2c0-7.7-6.1-13.7-14.3-13.7Zm0 19.2a5.4 5.4 0 1 1 0-10.8 5.4 5.4 0 0 1 0 10.8Z" />,
  watch: <path d="M43.5 43h13l1.6 8a6 6 0 0 1 4 5.7v10.6a6 6 0 0 1-4 5.7l-1.6 8h-13l-1.6-8a6 6 0 0 1-4-5.7V56.7a6 6 0 0 1 4-5.7ZM44 55.7a1.7 1.7 0 0 0-1.7 1.7v9.2a1.7 1.7 0 0 0 1.7 1.7h12a1.7 1.7 0 0 0 1.7-1.7v-9.2a1.7 1.7 0 0 0-1.7-1.7Z" fillRule="evenodd" />,
  bottle: <path d="M44 42.5h10.5a4 4 0 0 1 4 4v1.2h-4.7v3.6h2.7a7 7 0 0 1 7 7V75a6 6 0 0 1-6 6h-15a6 6 0 0 1-6-6V58.3a7 7 0 0 1 7-7h2.7v-3.6H44Zm-3 21V75a1.7 1.7 0 0 0 1.7 1.7h14.6A1.7 1.7 0 0 0 59 75V63.5Z" fillRule="evenodd" />,
  film: <path d="M36 46h28a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V50a4 4 0 0 1 4-4Zm.3 4.3v4.2h4.2v-4.2Zm0 9.6v4.2h4.2v-4.2Zm0 9.6v4.2h4.2v-4.2Zm23.2-19.2v4.2h4.2v-4.2Zm0 9.6v4.2h4.2v-4.2Zm0 9.6v4.2h4.2v-4.2ZM44.5 50.3v23.4h11V50.3Z" fillRule="evenodd" />,
  window: <path d="M36 45.5h28a4.5 4.5 0 0 1 4.5 4.5v24a4.5 4.5 0 0 1-4.5 4.5H36a4.5 4.5 0 0 1-4.5-4.5V50a4.5 4.5 0 0 1 4.5-4.5Zm0 11v17.5h28V56.5Zm1-6.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm5.5 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm5.5 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z" fillRule="evenodd" />,
  code: <path d="m42.5 50.5 3.7 3.7-8 7.8 8 7.8-3.7 3.7L31 62Zm15 0L69 62 57.5 73.5l-3.7-3.7 8-7.8-8-7.8Z" />,
  star: <path d="m50 44 5.3 11.3 12.3 1.5-9.1 8.5 2.4 12.2L50 71.5l-10.9 6 2.4-12.2-9.1-8.5 12.3-1.5Z" />,
  phone: <path d="M42 42.5h16a4.5 4.5 0 0 1 4.5 4.5v30a4.5 4.5 0 0 1-4.5 4.5H42a4.5 4.5 0 0 1-4.5-4.5V47a4.5 4.5 0 0 1 4.5-4.5Zm-.3 4.4v26h16.6v-26Zm6 28.9a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0-4.6 0Z" fillRule="evenodd" />,
  layout: <path d="M36 45.5h28a4.5 4.5 0 0 1 4.5 4.5v24a4.5 4.5 0 0 1-4.5 4.5H36a4.5 4.5 0 0 1-4.5-4.5V50a4.5 4.5 0 0 1 4.5-4.5Zm0 4.6v23.8h8.4V50.1Zm12.8 0v9.3H64v-9.3Zm0 13.7v10.1H64V63.8Z" fillRule="evenodd" />,
  camera: <path d="m43.8 48.2 2.3-3.7h7.8l2.3 3.7H64a4.5 4.5 0 0 1 4.5 4.5v20.8A4.5 4.5 0 0 1 64 78H36a4.5 4.5 0 0 1-4.5-4.5V52.7a4.5 4.5 0 0 1 4.5-4.5ZM50 54.3a8.6 8.6 0 1 0 0 17.2 8.6 8.6 0 0 0 0-17.2Zm0 4.3a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6Z" fillRule="evenodd" />,
} satisfies Record<string, ReactNode>;

export type Emblem = keyof typeof emblems;

const stripes = (y: number) => range(5).map((i) => <path key={i} d={`M${29.5 + i * 10.4} ${y}h5.4l-4 8h-5.4Z`} fill="#23262c" />);

/** What looks out of a folder: the real thing that project is about. */
const scenes: Record<string, { tint: keyof typeof tints; live?: boolean; load: ReactNode }> = {
  pin: {
    tint: "blue",
    load: (
      <g transform="rotate(-6 50 34)">
        <rect x="19" y="8" width="62" height="52" rx="5" fill="#edf4e6" stroke="#000" strokeOpacity=".14" />
        <path d="M19.5 40c12-7 20 4 32 0s18-7 29-3v23h-61Z" fill="#a5d8f7" />
        <path d="M19.5 22h61M37 8.5v51M65 8.5v51" stroke="#fff" strokeWidth="3.6" />
        <circle cx="51" cy="30" r="16" fill="#1d7bf0" fillOpacity=".16" stroke="#1d7bf0" strokeWidth="1.5" strokeDasharray="3.2 2.4" />
        <path d="M51 34.5s-9-8.2-9-14.9a9 9 0 0 1 18 0c0 6.7-9 14.9-9 14.9Z" fill="#e5372c" />
        <circle cx="51" cy="19.6" r="3.5" fill="#fff" />
      </g>
    ),
  },
  watch: {
    tint: "slate",
    load: (
      <g transform="rotate(8 50 34)">
        <path d="M39 0h22l3 14H36ZM36 50h28l-3 16H39Z" fill="#2a313c" />
        <rect x="69.5" y="25" width="3.6" height="9" rx="1.8" fill="#9aa4b2" />
        <rect x="29.5" y="8.5" width="41" height="46" rx="13" fill="#aab3c0" />
        <rect x="32" y="11" width="36" height="41" rx="11" fill="#08090c" />
        <circle cx="50" cy="29.5" r="15" fill="none" stroke="#ff4438" strokeOpacity=".5" strokeWidth="1.8" />
        <circle cx="50" cy="29.5" r="12" fill="#e5372c" />
        <text x="50" y="32.9" textAnchor="middle" fontSize="9.4" fontWeight="700" fill="#fff">SOS</text>
      </g>
    ),
  },
  bottle: {
    tint: "green",
    live: true,
    load: (
      <g transform="rotate(-5 50 36)">
        <path d="M45 3.5h16a4 4 0 0 1 4 4V11H53v5h-6V9.5h-2a3 3 0 0 1 0-6Z" fill="#dfe5ec" stroke="#000" strokeOpacity=".16" strokeWidth=".8" />
        <rect x="41.5" y="15" width="17" height="6" rx="1.8" fill="#c5ced9" />
        <rect x="32" y="21" width="36" height="50" rx="9" fill="#fdfefe" stroke="#000" strokeOpacity=".16" strokeWidth=".8" />
        <path d="M35.5 32c4.8-2.8 9.6 2.6 14.5 0s9.7-2.2 14.5 0v33a5 5 0 0 1-5 5h-19a5 5 0 0 1-5-5Z" fill="#24b863" />
        <path d="M60 27h4.5M60 34h4.5M60 41h4.5" stroke="#0d5e30" strokeOpacity=".7" strokeWidth="1.6" />
      </g>
    ),
  },
  film: {
    tint: "amber",
    load: (
      <g transform="rotate(-6 50 36)">
        <rect x="23" y="20" width="54" height="42" rx="4" fill="#23262c" />
        <path d="M23 20h54v8H23Z" fill="#fff" />
        {stripes(20)}
        <path d="M30 35h28M30 41h19" stroke="#fff" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
        <g className="folder-clap">
          <rect x="23" y="10.5" width="54" height="8" rx="1.5" fill="#fff" />
          {stripes(10.5)}
        </g>
      </g>
    ),
  },
  window: {
    tint: "ink",
    load: (
      <g transform="rotate(4 50 34)">
        <rect x="16" y="8" width="68" height="52" rx="6" fill="#fbfaf7" stroke="#000" strokeOpacity=".2" />
        <path d="M27.3 15v44M38.6 15v44M50 15v44M61.3 15v44M72.6 15v44M16.5 26h67M16.5 37h67" stroke="#dedcd4" strokeWidth=".8" />
        <path d="M16.5 15.5V14A5.5 5.5 0 0 1 22 8.5h56a5.5 5.5 0 0 1 5.5 5.5v1.5Z" fill="#e8e6df" />
        <g><circle cx="22.5" cy="12" r="1.7" fill="#ff5f57" /><circle cx="27.7" cy="12" r="1.7" fill="#febc2e" /><circle cx="32.9" cy="12" r="1.7" fill="#28c840" /></g>
        <text x="50" y="34" textAnchor="middle" fontSize="18" className="font-hero italic" fill="#17191c">portfolio.</text>
      </g>
    ),
  },
  person: {
    tint: "rose",
    load: (
      <g transform="rotate(-7 50 34)">
        <rect x="26" y="2" width="48" height="58" rx="2.5" fill="#fff" stroke="#000" strokeOpacity=".14" />
        <image href="/_next/image?url=%2Fmedia%2Fportraits%2Fportrait.webp&w=128&q=75" x="29.5" y="5.5" width="41" height="41" preserveAspectRatio="xMidYMin slice" />
      </g>
    ),
  },
  star: {
    tint: "blue",
    load: (
      <>
        <rect x="26" y="12" width="40" height="50" rx="5" fill="#3cc173" transform="rotate(-14 46 60)" />
        <rect x="34" y="12" width="40" height="50" rx="5" fill="#ffb52e" transform="rotate(13 54 60)" />
        <rect x="30" y="9" width="40" height="52" rx="5" fill="#fff" stroke="#000" strokeOpacity=".12" />
        <path d="M37 19h18M37 26h26M37 33h22" stroke="#9fb2c9" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
};

const BACK = "M5 29a7.5 7.5 0 0 1 7.5-7.5h19a9 9 0 0 1 6.2 2.5l3.3 3.1a9 9 0 0 0 6.2 2.5h40.3A7.5 7.5 0 0 1 95 37v44a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8Z";

/** Point at one and it opens a little. The movement is in globals.css. */
export function FolderIcon({ size = 64, emblem = "", className }: { size?: number | string; emblem?: string; className?: string }) {
  const large = typeof size !== "number" || size >= 44;
  const scene = scenes[emblem];
  const tint = scene?.tint ?? "blue";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <path d={BACK} opacity=".18" transform="translate(0 2.4)" />
      <path d={BACK} fill={`url(#ico-back-${tint})`} />
      <g className="folder-load">
        {large && scene ? scene.load : <path d="M12 33.5h76V60H12Z" fill="#f6f9fc" />}
      </g>
      <g className="folder-front">
        <path d="M5 49a7.5 7.5 0 0 1 7.5-7.5h75A7.5 7.5 0 0 1 95 49v32a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8Z" fill={`url(#ico-front-${tint})`} />
        <path d="M5.7 49.5a7 7 0 0 1 7-7.2h74.6a7 7 0 0 1 7 7.2" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" fill="none" />
        {!(large && scene) && emblem in emblems && (
          <g transform="translate(0 3)">
            <g fill="#fff" opacity=".45" transform="translate(0 1.2)">{emblems[emblem as Emblem]}</g>
            <g fill="#000" fillOpacity=".34">{emblems[emblem as Emblem]}</g>
          </g>
        )}
        {large && scene?.live && (
          <g>
            <rect x="51" y="70" width="38" height="13.5" rx="6.75" fill="#fff" />
            <circle cx="59" cy="76.75" r="2.9" fill="#12a34a" />
            <text x="65" y="80.2" fontSize="9.6" fontWeight="650" fill="#14532d">Live</text>
          </g>
        )}
      </g>
    </svg>
  );
}

/** A project's mark on its own color, used where a website would have its icon. */
export function EmblemTile({ emblem, color, size = 32, className }: { emblem: string; color: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none" }}>
      <rect width="100" height="100" rx="23" fill={color} />
      <rect x="1" y="1" width="98" height="98" rx="22" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="2" />
      <g fill="#fff" transform="translate(50 50) scale(1.42) translate(-50 -62)">{emblems[emblem as Emblem] ?? emblems.window}</g>
    </svg>
  );
}

const tagColors: Record<string, string> = {
  PDF: "#d6362b", TXT: "#6b7280", MD: "#475569", APP: "#2563c9", PNG: "#0f7f8c", WEBP: "#0f7f8c", CSS: "#2563c9", SVG: "#b45309", FIG: "#7c3aed", TSX: "#0e7490", ZIP: "#6b7280", DOCX: "#2563c9", CERT: "#b45309", MP4: "#7c3aed", LINK: "#0a63e0", SKILL: "#475569", TS: "#0e7490", JS: "#8a6a00", PY: "#2f6690", SQL: "#0f7f5c", CPP: "#3b4a9b", PHP: "#5b559b", JAVA: "#a8480f", C: "#3b4a9b", KT: "#7c3aed", HTML: "#b8431c", SH: "#3f4650", CS: "#5a3e99", YML: "#8f3a3a", FILE: "#1f5f8b",
};

/** A sheet of paper with its type on it. */
export function FileIcon({ size = 64, tag, className }: { size?: number | string; tag: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <path d="M23 6h36l20 20v62a6 6 0 0 1-6 6H23a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z" opacity=".18" transform="translate(1.5 2)" />
      <path d="M23 6h36l20 20v62a6 6 0 0 1-6 6H23a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z" fill="#fff" stroke="#c4cad3" strokeWidth="1.2" />
      <path d="M59 6v14a6 6 0 0 0 6 6h14Z" fill="#dbe1e8" stroke="#c4cad3" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M27 32h25M27 41h42M27 50h42M27 59h33" stroke="#c9d1dc" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="17" y="68" width="62" height="18" fill={tagColors[tag] ?? "#475569"} />
      <text x="48" y="81.5" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing=".4" fill="#fff">
        {tag}
      </text>
    </svg>
  );
}

const ball = (x: number, y: number, r: number) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <path d="M-9-3-5-9l7-1 7 5 1 7-5 7-8 1-6-5Z" fill="#fff" stroke="#b8bfc9" strokeWidth="1" strokeLinejoin="round" />
    <path d="m-5-9 3 7-7-1M-2-2l6 3 6-1M4 1-1 9M4 1l-2-11" stroke="#c9cfd8" strokeWidth="1.1" fill="none" />
  </g>
);

/** One crumpled idea. */
export function PaperBall() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full overflow-visible">
      {ball(50, 50, 48)}
    </svg>
  );
}

export function TrashIcon({ size = 48, full, peek, className }: { size?: number | string; full?: boolean; peek?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <ellipse cx="50" cy="94" rx="29" ry="4" opacity=".18" />
      <path d="M17 21h66l-3 8H20Z" fill="#6d7580" />
      {peek && (
        <g className="trash-eyes">
          <circle cx="40" cy="20" r="7" fill="#fff" stroke="#8b939e" strokeWidth="1" />
          <circle cx="60" cy="20" r="7" fill="#fff" stroke="#8b939e" strokeWidth="1" />
          <circle cx="41.5" cy="21" r="3.2" fill="#17191c" />
          <circle cx="61.5" cy="21" r="3.2" fill="#17191c" />
        </g>
      )}
      {full && !peek && [ball(35, 18, 11), ball(63, 17, 12), ball(49, 12, 11)]}
      <path d="M18.5 24h63l-6.2 64a7 7 0 0 1-7 6.3H31.7a7 7 0 0 1-7-6.3Z" fill="url(#ico-can)" />
      <path d="M31 33.5 35 86M43.7 33.5 45 87M56.3 33.5 55 87M69 33.5 65 86" stroke="#7b8490" strokeOpacity=".62" strokeWidth="3" strokeLinecap="round" />
      <rect x="14.5" y="20.5" width="71" height="7.5" rx="3.7" fill="url(#ico-can)" stroke="#8b939e" strokeWidth=".8" />
      {peek && (
        <g className="trash-lid">
          <path d="M40 9.5a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v3h-4.5V10h-11v2.5H40Z" fill="#8b939e" />
          <path d="M18 20a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8Z" fill="url(#ico-can)" stroke="#8b939e" strokeWidth=".8" />
        </g>
      )}
    </svg>
  );
}
