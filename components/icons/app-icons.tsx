import type { ReactNode } from "react";
import type { AppId } from "@/lib/apps";
import { hasProjectIcon, ProjectIcon } from "./project-icon";

/**
 * The app icons, drawn for this site in the style of the current Mac icons:
 * a rounder tile, one plain object, light from above and a bright glass edge.
 * VS Code, GitHub and Premiere Pro carry their makers' own logos, unchanged.
 * Everything sits on a 100-unit canvas.
 */

const TILE =
  "M56.8 0c15.1214 0 22.6821 0 28.4577 2.9428a27 27 0 0 1 11.7994 11.7994c2.9428 5.7756 2.9428 13.3363 2.9428 28.4577L100 56.8c0 15.1214 0 22.6821-2.9428 28.4577a27 27 0 0 1-11.7994 11.7994c-5.7756 2.9428-13.3363 2.9428-28.4577 2.9428L43.2 100c-15.1214 0-22.6821 0-28.4577-2.9428a27 27 0 0 1-11.7994-11.7994c-2.9428-5.7756-2.9428-13.3363-2.9428-28.4577L0 43.2c0-15.1214 0-22.6821 2.9428-28.4577a27 27 0 0 1 11.7994-11.7994c5.7756-2.9428 13.3363-2.9428 28.4577-2.9428Z";

const bases = {
  finder: ["#1fd0ff", "#0a8dff"],
  launchpad: ["#ffffff", "#e6e8ee"],
  safari: ["#ffffff", "#ececec"],
  messages: ["#5bf273", "#1fcf3d"],
  mail: ["#0a9bff", "#0076fa"],
  findmy: ["#dcdcdc", "#bdbdbf"],
  photos: ["#ffffff", "#eceef2"],
  facetime: ["#66f57d", "#1ccc3b"],
  calendar: ["#ffffff", "#eceef2"],
  contacts: ["#d8d8cc", "#c5c5b7"],
  notes: ["#ffffff", "#ececec"],
  reminders: ["#ffffff", "#ececec"],
  wallet: ["#323232", "#101010"],
  appstore: ["#23b4ff", "#185df0"],
  activity: ["#30333a", "#070809"],
  terminal: ["#3f4147", "#0b0b0d"],
  preview: ["#ffffff", "#e2e6ec"],
  settings: ["#e4e6ea", "#989da7"],
  vscode: ["#ffffff", "#e8ecf2"],
  premiere: ["#00005b", "#00005b"],
  trash: ["#eceef1", "#b9bfc8"],
  stickies: ["#ffffff", "#e5e8ed"],
  weather: ["#3799ff", "#1a6bd8"],
  clock: ["#ffffff", "#ececec"],
  calculator: ["#dadada", "#bbbbbd"],
  books: ["#ffb145", "#ff7a0f"],
  github: ["#ffffff", "#ececee"],
  blueprint: ["#3f86cc", "#1c5293"],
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
  pine: ["#6f9a84", "#28523d", "#244936", "#0f2a1d"],
  bamboo: ["#eac48b", "#b87c3e", "#a56b31", "#6c4018"],
  chalk: ["#fbfcfd", "#cfd5da", "#c2c9cf", "#8f989f"],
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
          <stop stopColor="#ffd633" />
          <stop offset="1" stopColor="#ffcf1f" />
        </linearGradient>
        <linearGradient id="ico-sea" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#04b4ff" />
          <stop offset="1" stopColor="#0a7bff" />
        </linearGradient>
        <linearGradient id="ico-sun" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffcf08" />
          <stop offset="1" stopColor="#ffab00" />
        </linearGradient>
        <linearGradient id="ico-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#e3effd" />
          <stop offset="1" stopColor="#93c1f7" />
        </linearGradient>
        <radialGradient id="ico-glow">
          <stop offset=".55" stopColor="#ffdca6" />
          <stop offset="1" stopColor="#ffdca6" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ico-cloud-cut">
          <path d={CLOUD} />
        </clipPath>
        {/* The white edge of a sticker, for logos that are pictures. */}
        <filter id="ico-cut" x="-.25" y="-.25" width="1.5" height="1.5" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.4" />
          <feGaussianBlur stdDeviation="1.5" />
          <feComponentTransfer result="edge">
            <feFuncA type="linear" slope="9" intercept="-2.2" />
          </feComponentTransfer>
          <feFlood floodColor="#fff" />
          <feComposite in2="edge" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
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

export const BUBBLE =
  "M50 18c20.2 0 36.5 13.4 36.5 30S70.2 78 50 78c-6 0-11.6-1.2-16.5-3.3C29.5 77.5 24 79.3 18.5 78.8c-1.4-.1-1.8-1.5-.9-2.5 2.8-3 4.3-6.3 4.5-9.9C16.6 61.4 13.5 55 13.5 48 13.5 31.4 29.8 18 50 18Z";
const PETALS = ["#ff9208", "#ffc60a", "#8ccf10", "#0ccd77", "#0a9cff", "#8c7ae0", "#ff5fa2", "#ff4a55"];
const CLOUD = "M26.5 76A14.8 14.8 0 0 1 22.7 46.9 18.3 18.3 0 0 1 57.6 42.5 17 17 0 1 1 63 76Z";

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
      <circle cx="50" cy="51.6" r="40" fill="#0b4fb0" opacity=".2" />
      <circle cx="50" cy="50" r="40" fill="url(#ico-sea)" />
      <path d={range(36).filter((i) => i % 3).map((i) => spoke(i * 10, 33, 36.4)).join("")} stroke="#62ecff" strokeWidth="1.3" strokeLinecap="round" />
      <path d={range(12).map((i) => spoke(i * 30, 30.4, 36.4)).join("")} stroke="#62ecff" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M24.2 75.8 45 46.2 54.6 54.2Z" fill="#06285f" opacity=".22" transform="translate(1 2)" />
      <path d="M24.2 75.8c-.5-.5-.4-1 0-1.6L44.6 48l8 8L25.8 76c-.6.4-1.2.3-1.6-.2Z" fill="#fff" />
      <path d="M75.8 24.2c.5.5.4 1 0 1.6L54.9 53.4a5.7 5.7 0 1 1-8.3-8.3L74.2 24.2c.6-.4 1.1-.5 1.6 0Z" fill="#ff1f14" />
      <circle cx="50" cy="50" r="3.2" fill="#ffb3b0" />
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
      <rect x="12.8" y="27.2" width="74.4" height="50" rx="8" fill="#053c94" opacity=".26" />
      <rect x="12.8" y="25" width="74.4" height="50" rx="8" fill="#b9daff" />
      <path d="M14.4 71.6 37 49.6h26l22.6 22a8 8 0 0 1-6.4 3.4H20.8a8 8 0 0 1-6.4-3.4Z" fill="#e6f0fe" />
      <path d="M14.6 71 37.6 49M85.4 71 62.4 49" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14.2 28.4c1.4-2.1 3.8-3.4 6.6-3.4h58.4c2.8 0 5.2 1.3 6.6 3.4L57.2 56.2a10.6 10.6 0 0 1-14.4 0Z" fill="#2f7fe0" opacity=".22" transform="translate(0 1.4)" />
      <path d="M14.2 28.4c1.4-2.1 3.8-3.4 6.6-3.4h58.4c2.8 0 5.2 1.3 6.6 3.4L57.2 56.2a10.6 10.6 0 0 1-14.4 0Z" fill="#fff" />
    </>
  ),
  findmy: (
    <>
      <circle cx="50" cy="51.6" r="40" fill="#0a3d14" opacity=".22" />
      <circle cx="50" cy="50" r="40" fill="#04d72c" />
      <circle cx="50" cy="50" r="26.2" fill="#0df53a" stroke="#6dff86" strokeWidth=".9" />
      <path d="M50 50 31 15.2a40 40 0 0 1 38 0Z" fill="#1787c8" opacity=".78" />
      <path d="M50 50 31 15.2M50 50l19-34.8" stroke="#7fe3c0" strokeOpacity=".6" strokeWidth=".8" />
      <circle cx="50" cy="51.4" r="12.2" fill="#06451a" opacity=".25" />
      <circle cx="50" cy="50" r="12.2" fill="#fff" />
      <circle cx="50" cy="50" r="8.4" fill="#0a7dff" />
    </>
  ),
  photos: (
    <g style={{ isolation: "isolate" }}>
      {PETALS.map((fill, i) => (
        <rect key={fill} x="39" y="10" width="22" height="33.4" rx="11" fill={fill} opacity=".92" transform={`rotate(${i * 45} 50 50)`} style={{ mixBlendMode: "multiply" }} />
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
      <path d="M86 0h14v33.4H86Z" fill="#45baf9" />
      <path d="M86 33.3h14v33.4H86Z" fill="#ff8f05" />
      <path d="M86 66.6h14V100H86Z" fill="#2fd252" />
      <path d="M0 0h87.4v100H0Z" fill="url(#ico-contacts)" />
      <path d="M87.4 0v100" stroke="#fff" strokeOpacity=".75" strokeWidth="1" />
      <circle cx="43.7" cy="50" r="31.4" fill="#a7a498" stroke="#8d8a7d" strokeWidth=".8" />
      <ellipse cx="43.7" cy="42.5" rx="12.8" ry="13.4" fill="#fff" />
      <path d="M20 70.7c6.2-5.6 14.6-9 23.7-9s17.5 3.4 23.7 9a31.4 31.4 0 0 1-47.4 0Z" fill="#fff" />
    </>
  ),
  notes: (
    <>
      <path d="M0 0h100v25H0Z" fill="url(#ico-gold)" />
      <path d="M6.2 28.4h88" stroke="#b9bbbf" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0 6.28" />
      <path d="M13.3 50h73.4M13.3 75h73.4" stroke="#bfc1c4" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  reminders: (
    <>
      {[["#0a96ff", "#bfe6ff", 25], ["#ff4146", "#ffcace", 50], ["#ff9708", "#ffe2b3", 75]].map(([ring, inner, y]) => (
        <g key={String(ring)}>
          <circle cx="20.6" cy={Number(y) + 1} r="8.8" fill={String(ring)} opacity=".28" />
          <circle cx="20.6" cy={y} r="8.8" fill={String(ring)} />
          <circle cx="20.6" cy={y} r="4.6" fill={String(inner)} />
          <path d={`M38.4 ${y}h48.5`} stroke="#c3c5c8" strokeWidth="1.9" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  wallet: (
    <>
      <rect x="12.8" y="22" width="74.4" height="56" rx="5.4" fill="#dcd7cc" />
      {["#08a5fb", "#ffc51f", "#ff4b34"].map((fill, i) => (
        <rect key={fill} x="17.4" y={26.6 + i * 7.3} width="65.2" height={48 - i * 7.3} rx="3.6" fill={fill} stroke="#000" strokeOpacity=".16" strokeWidth=".7" />
      ))}
      <path d="M12.8 50h20c5.6 0 7.8 3.3 9.8 6.6 1.7 2.7 4 4.3 7.4 4.3s5.7-1.6 7.4-4.3c2-3.3 4.2-6.6 9.8-6.6h20v22.6a5.4 5.4 0 0 1-5.4 5.4H18.2a5.4 5.4 0 0 1-5.4-5.4Z" fill="#d8c9c0" />
      <path d="M13.2 50.5h19.6c5.2 0 7.3 3 9.4 6.4 1.8 2.9 4.3 4.6 7.8 4.6s6-1.7 7.8-4.6c2.1-3.4 4.2-6.4 9.4-6.4h19.6" stroke="#fff" strokeWidth="1.1" fill="none" />
      <rect x="13.2" y="22.4" width="73.6" height="55.2" rx="5" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth=".8" />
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
  vscode: <image href="/brand/logos/vscode.svg" x="21" y="21" width="58" height="58" />,
  premiere: <path d="M60.8 175.04V65.28c0-.747.32-1.173 1.067-1.173l1.548-.003l1.198-.01l.845-.016l.9-.023l.967-.034l.515-.021c.96-.04 1.935-.065 2.93-.086l3.055-.064q.521-.012 1.051-.028l1.07-.035q1.44-.052 2.952-.08l3.093-.055l2.141-.047l1.095-.032c2.204-.07 4.361-.094 6.502-.102l3.204-.004c8.747 0 16 1.066 21.974 3.306A38.1 38.1 0 0 1 131.2 75.52a34 34 0 0 1 7.787 12.16c1.6 4.48 2.453 9.067 2.453 13.867q0 13.76-6.4 22.72c-4.267 5.973-10.24 10.453-17.173 13.013c-7.012 2.578-14.721 3.56-23.128 3.623H91.69l-1.187-.012l-.761-.018l-.448-.019l-.402-.024l-.359-.03a16 16 0 0 0-.692-.052l-.52-.023l-.57-.015l-.951-.013l-1.853-.004v34.24c.106.747-.427 1.387-1.174 1.494H62.08c-.853 0-1.28-.427-1.28-1.387m23.253-90.347v35.84l1.254.09a43 43 0 0 0 2.906.124h5.654c4.16 0 8.32-.64 12.266-1.92c3.414-.96 6.4-2.987 8.747-5.654c2.24-2.666 3.307-6.293 3.307-10.986a17.56 17.56 0 0 0-2.454-9.494c-1.737-2.657-4.161-4.727-7.082-5.928l-.384-.152c-3.947-1.6-8.214-2.24-12.587-2.133l-2.466.003l-1.159.007l-1.107.015l-1.051.024q-.769.02-1.47.058a37 37 0 0 0-.688-.028l-.639-.014l-.3-.002l-.566.003l-.514.014l-.238.01l-.437.025l-.384.03l-.173.016l-.303.035zm72.32 6.187h18.667c1.007 0 1.825.666 2.182 1.549l.058.158c.32.853.533 1.706.64 2.666c.213 1.067.427 2.24.533 3.307l.09 1.032c.07.881.124 1.818.124 2.808a39.7 39.7 0 0 1 10.82-8.849l.593-.324c4.907-2.774 10.56-4.16 16.213-4.16c.747-.107 1.387.426 1.494 1.173v21.227c0 .853-.534 1.173-1.707 1.173c-3.584-.1-7.26.173-10.77.903l-.75.164q-4.64.96-8.96 2.88c-2.027.96-3.947 2.24-5.44 3.946v54.4c0 1.067-.427 1.494-1.387 1.494H157.76c-.853.106-1.6-.427-1.707-1.28v-59.52c0-2.56 0-5.227-.106-8l-.064-2.08l-.086-4.16q-.024-1.04-.064-2.08c0-2.454-.213-4.8-.426-7.254c-.107-.533.213-1.066.746-1.173c0-.091.157-.104.269-.04z" fill="#99f" transform="translate(-2.6 -1.4) scale(.411)" />,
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
      <circle cx="68.4" cy="39.3" r="19.6" fill="url(#ico-sun)" />
      <path d={CLOUD} fill="#06347f" opacity=".16" transform="translate(0 1.8)" />
      <path d={CLOUD} fill="url(#ico-cloud)" />
      <g clipPath="url(#ico-cloud-cut)"><circle cx="68.4" cy="39.3" r="21" fill="url(#ico-glow)" /></g>
      <path d={CLOUD} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" />
    </>
  ),
  calculator: (
    <>
      <rect x="25.3" y="14.6" width="49.4" height="74.4" rx="6.6" opacity=".22" />
      <rect x="25.3" y="12.8" width="49.4" height="74.4" rx="6.6" fill="#2c2a2c" stroke="#5c5a5c" strokeWidth=".8" />
      <rect x="31.4" y="19" width="37.2" height="18.4" rx="2.4" fill="#828284" stroke="#a5a5a7" strokeWidth=".6" />
      {range(9).map((i) => <circle key={i} cx={36.1 + (i % 3) * 13.85} cy={48.6 + Math.floor(i / 3) * 13.9} r="4.8" fill={i % 3 === 2 ? "#ff9a14" : "#dcdcde"} />)}
    </>
  ),
  books: (
    <>
      <path d="M50 34c-8-6.5-20-8.5-34-8.5v46c14 0 26 2 34 8.5 8-6.5 20-8.5 34-8.5v-46c-14 0-26 2-34 8.5Z" fill="#8a3503" opacity=".24" transform="translate(0 1)" />
      <path d="M50 32c-8-6.5-20-8.5-34-8.5v46c14 0 26 2 34 8.5Z" fill="#fff" />
      <path d="M50 32c8-6.5 20-8.5 34-8.5v46c-14 0-26 2-34 8.5Z" fill="#ffe6cc" />
    </>
  ),
  github: <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" fill="#1b1f24" transform="translate(11.6 12.1) scale(4.8)" />,
  blueprint: (
    <>
      <path d="M0 13.5h100M0 32h100M0 50.5h100M0 69h100M0 87.5h100M13.5 0v100M32 0v100M50.5 0v100M69 0v100M87.5 0v100" stroke="#fff" strokeOpacity=".2" strokeWidth=".9" />
      <g fill="none" stroke="#fff" strokeWidth="2.8" strokeLinejoin="round">
        <rect x="15" y="20" width="58" height="40" rx="4" />
        <path d="M15 30h58" />
        <path d="M23 40h17M23 48h11" strokeLinecap="round" />
        <rect x="58" y="36" width="26" height="45" rx="5.5" fill="#2f6fb4" />
        <path d="M67 43h8" strokeLinecap="round" />
      </g>
      <circle cx="20.7" cy="25" r="1.5" fill="#fff" />
      <circle cx="26" cy="25" r="1.5" fill="#fff" />
      <g transform="translate(14 88) rotate(-34)">
        <path d="M0 0 11-5v10Z" fill="#f6dcae" />
        <path d="M0 0 4.2-1.9v3.8Z" fill="#26313d" />
        <path d="M11-5h27v3.3H11Z" fill="#ffe588" />
        <path d="M11-1.7h27v3.4H11Z" fill="#ffd23f" />
        <path d="M11 1.7h27V5H11Z" fill="#eeb01f" />
        <path d="M38-5h4.5V5H38Z" fill="#d5dce3" />
        <path d="M42.5-5H46a2.5 2.5 0 0 1 2.5 2.5v5A2.5 2.5 0 0 1 46 5h-3.5Z" fill="#ff8f86" />
      </g>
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

/** A mark that starts on the edge of a square face, as on the real icon. */
const tick = (angle: number, long: number) => {
  const [x, y] = [Math.sin((angle * Math.PI) / 180), -Math.cos((angle * Math.PI) / 180)];
  const edge = 44.4 / Math.max(Math.abs(x), Math.abs(y));
  return `M${[edge, edge - long].map((r) => `${Math.round((50 + x * r) * 100) / 100} ${Math.round((50 + y * r) * 100) / 100}`).join("L")}`;
};

/** Shows the visitor's time. */
function ClockArt({ date }: { date: Date }) {
  const minutes = date.getMinutes();
  const hours = (date.getHours() % 12) + minutes / 60;
  return (
    <>
      <path d={range(60).filter((i) => i % 5 && (i % 15 < 5 || i % 15 > 10)).map((i) => tick(i * 6, 6.4)).join("")} stroke="#c6c6c8" strokeWidth="1.2" strokeLinecap="round" />
      <path d={range(12).map((i) => tick(i * 30, i % 3 ? 14.5 : 9)).join("")} stroke="#4a4a4c" strokeWidth="1.4" strokeLinecap="round" />
      {[[12, 50, 27.6], [3, 78, 54.7], [6, 50, 81.4], [9, 21.6, 54.7]].map(([n, x, y]) => (
        <text key={n} x={x} y={y} textAnchor="middle" fontSize="13" fontWeight="600" fill="#565658">
          {n}
        </text>
      ))}
      <path d={spoke(hours * 30, 0, 24) + spoke(minutes * 6, 0, 36)} stroke="#151517" strokeWidth="1.8" strokeLinecap="round" />
      <path d={spoke(hours * 30, 9, 23.5) + spoke(minutes * 6, 9, 35.5)} stroke="#151517" strokeWidth="4.3" strokeLinecap="round" />
      <circle cx="50" cy="50" r="3.4" fill="#151517" />
      <path d={spoke(180, -6, 38.5)} stroke="#ff9f0a" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="50" cy="50" r="1.9" fill="#fff" stroke="#ff9f0a" strokeWidth="1.3" />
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

/** A real picture, made small by the image service. */
export const picture = (path: string, width = 256) => `/_next/image?url=${encodeURIComponent(path)}&w=${width}&q=75`;
const screen = (name: string) => picture(`/media/projects/${name}.webp`);

/** A phone with one of the app's real screens on it. */
const handset = (name: string, x: number, y: number, turn: number) => (
  <g transform={`rotate(${turn} ${x + 15} ${y + 40})`}>
    <rect x={x} y={y} width="30" height="63" rx="5.4" fill="#0e1110" />
    <rect x={x + 0.5} y={y + 0.5} width="29" height="62" rx="5" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth=".7" />
    <image href={screen(name)} x={x + 1.7} y={y + 1.7} width="26.6" height="57.6" style={{ clipPath: "inset(0 round 3.8px)" }} />
  </g>
);

/** Part of a real screen as a printed card. `from` is its corner and width, in the screen's own units. */
const print = (name: string, [x, y, w, h]: number[], from: [left: number, top: number, width: number], turn: number, round = 3.4) => (
  <g transform={`rotate(${turn} ${x + w / 2} ${y + h})`}>
    <rect x={x} y={y + 0.9} width={w} height={h} rx={round} opacity=".22" />
    <image
      href={screen(name)}
      width="1440"
      height="900"
      transform={`translate(${x} ${y}) scale(${w / from[2]}) translate(${-from[0]} ${-from[1]})`}
      style={{ clipPath: `inset(${from[1]}px ${1440 - from[0] - from[2]}px ${900 - from[1] - (from[2] * h) / w}px ${from[0]}px round ${(round * from[2]) / w}px)` }}
    />
    <rect x={x} y={y} width={w} height={h} rx={round} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth=".7" />
  </g>
);

const tileOf = (slug: string, x: number, y: number, size: number, turn: number) => (
  <image href={picture(`/brand/projects/${slug}.webp`, 128)} x={x} y={y} width={size} height={size} transform={`rotate(${turn} ${x + size / 2} ${y + size})`} />
);

/** What looks out of a folder: the project itself. */
const scenes: Record<string, { tint: keyof typeof tints; live?: boolean; load: ReactNode }> = {
  safetrack: {
    tint: "green",
    load: (
      <>
        {handset("safetrack-location", 52, 5, 9)}
        {handset("safetrack-home", 20, 3, -7)}
      </>
    ),
  },
  "safetrack-watch": {
    tint: "pine",
    load: (
      <g transform="rotate(8 50 34)">
        <path d="M35.5-6h29L68 14H32ZM32 44h36l-3 20H35Z" fill="#191d1b" />
        <rect x="73.6" y="23.6" width="4" height="9.6" rx="1.8" fill="#8d9491" />
        <circle cx="50" cy="28.5" r="25" fill="#a9afac" />
        <circle cx="50" cy="28.5" r="24.2" fill="#0a0c0b" />
        <image href={screen("safetrack-watch-face")} x="28.4" y="6.9" width="43.2" height="43.2" style={{ clipPath: "circle(50%)" }} />
      </g>
    ),
  },
  queueai: {
    tint: "slate",
    load: (
      <>
        {print("queueai-home", [38, 6, 52, 41], [796, 142, 460], 9)}
        {handset("queueai-phone", 18, 3, -7)}
      </>
    ),
  },
  nuu: {
    tint: "bamboo",
    load: (
      <>
        {print("cafe-hall", [27, 4, 46, 40], [330, 40, 780], 0)}
        <image href={picture("/media/cafe/column.webp")} x="1" y="1" width="43" height="48" transform="rotate(-9 22 48)" />
        <image href={picture("/media/cafe/column.webp")} x="56" y="1" width="43" height="48" transform="rotate(9 78 48)" />
      </>
    ),
  },
  restocksense: {
    tint: "chalk",
    live: true,
    load: (
      <>
        {print("restocksense-fleet", [44, 9, 46, 46], [60, 120, 640], 8)}
        {print("restocksense-detail", [16, 5, 50, 52], [545, 296, 330], -6)}
      </>
    ),
  },
  person: {
    tint: "rose",
    load: (
      <g transform="rotate(-7 50 34)">
        <rect x="26" y="2" width="48" height="58" rx="2.5" fill="#fff" stroke="#000" strokeOpacity=".14" />
        <image href={picture("/media/portraits/portrait.webp", 128)} x="29.5" y="5.5" width="41" height="41" preserveAspectRatio="xMidYMin slice" />
      </g>
    ),
  },
  star: {
    tint: "blue",
    load: (
      <>
        {tileOf("safetrack", 10, 9, 38, -13)}
        {tileOf("restocksense", 52, 9, 38, 13)}
        {tileOf("safetrack-watch", 30, 1, 41, -1)}
      </>
    ),
  },
};

const BACK = "M5 29a7.5 7.5 0 0 1 7.5-7.5h19a9 9 0 0 1 6.2 2.5l3.3 3.1a9 9 0 0 0 6.2 2.5h40.3A7.5 7.5 0 0 1 95 37v44a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8Z";

/** Point at one and it opens a little. The movement is in globals.css. */
export type FolderTint = keyof typeof tints;

export function FolderIcon({ size = 64, emblem = "", tint: chosen = "blue", inside, className }: { size?: number | string; emblem?: string; tint?: FolderTint; /** What looks out of it, drawn on the same 100 by 100 grid. */ inside?: ReactNode; className?: string }) {
  const large = typeof size !== "number" || size >= 44;
  const scene = scenes[emblem];
  const tint = scene?.tint ?? chosen;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <path d={BACK} opacity=".18" transform="translate(0 2.4)" />
      <path d={BACK} fill={`url(#ico-back-${tint})`} />
      <g className="folder-load">
        {large && (scene?.load ?? inside) ? (scene?.load ?? inside) : <path d="M12 33.5h76V60H12Z" fill="#f6f9fc" />}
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

/** A project's own icon, or a drawn mark on its color for one that has no icon file yet. */
export function EmblemTile({ emblem, color, size = 32, className }: { emblem: string; color: string; size?: number; className?: string }) {
  if (hasProjectIcon(emblem)) return <ProjectIcon slug={emblem} size={size} className={className} />;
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
