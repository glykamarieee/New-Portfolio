import type { ReactNode } from "react";
import type { AppId } from "@/lib/apps";

/**
 * The app icons. Drawn for this site as one set: the same rounded square, light
 * from above, one object per tile and a short shadow under it.
 * Everything sits on a 100-unit canvas.
 */

const TILE =
  "M62.74 0c13.3155 0 19.9732 0 25.0224 2.6734a23 23 0 0 1 9.5642 9.5642c2.6734 5.0492 2.6734 11.7069 2.6734 25.0224L100 62.74c0 13.3155 0 19.9732-2.6734 25.0224a23 23 0 0 1-9.5642 9.5642c-5.0492 2.6734-11.7069 2.6734-25.0224 2.6734L37.26 100c-13.3155 0-19.9732 0-25.0224-2.6734a23 23 0 0 1-9.5642-9.5642c-2.6734-5.0492-2.6734-11.7069-2.6734-25.0224L0 37.26c0-13.3155 0-19.9732 2.6734-25.0224a23 23 0 0 1 9.5642-9.5642c5.0492-2.6734 11.7069-2.6734 25.0224-2.6734Z";

const bases = {
  finder: ["#86cdfb", "#2b7ae0"],
  launchpad: ["#f7f8f9", "#cbd0d8"],
  safari: ["#45acf6", "#1454cb"],
  messages: ["#63e077", "#1ca73c"],
  mail: ["#5fbaff", "#1763df"],
  findmy: ["#e4f3d9", "#bcdfae"],
  photos: ["#ffffff", "#e4e8ed"],
  facetime: ["#3fd1ae", "#0b7e68"],
  calendar: ["#ffffff", "#eceef1"],
  contacts: ["#e6bd8e", "#b47c49"],
  notes: ["#fffdf6", "#f0e8d2"],
  reminders: ["#ffffff", "#e8ebef"],
  wallet: ["#444851", "#17191d"],
  appstore: ["#fff4df", "#eed3a4"],
  activity: ["#343a43", "#13161a"],
  terminal: ["#45484e", "#111215"],
  preview: ["#d5e9fc", "#8db9e6"],
  settings: ["#eceef1", "#a5abb5"],
  vscode: ["#2f86dc", "#113a78"],
  premiere: ["#54309a", "#1d0f3d"],
  trash: ["#eceef1", "#b9bfc8"],
  stickies: ["#fbfbfa", "#dcdfe4"],
  weather: ["#74c1fa", "#2870d4"],
  clock: ["#363a41", "#0e0f11"],
  calculator: ["#565b64", "#25282d"],
  books: ["#ffa94a", "#e9621a"],
  github: ["#363d47", "#12151a"],
  game: ["#ff7a63", "#cf2b2f"],
  about: ["#363a42", "#101114"],
  info: ["#eceef1", "#b9bfc8"],
} satisfies Record<AppId, [string, string]>;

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
          <stop stopColor="#fff" stopOpacity=".62" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".12" />
          <stop offset=".72" stopColor="#000" stopOpacity=".04" />
          <stop offset="1" stopColor="#000" stopOpacity=".2" />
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
          <stop stopColor="#ff6a5c" />
          <stop offset="1" stopColor="#e23a30" />
        </linearGradient>
        <linearGradient id="ico-gold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffdf63" />
          <stop offset="1" stopColor="#f4b41b" />
        </linearGradient>
        <linearGradient id="ico-folder" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8ed0fb" />
          <stop offset="1" stopColor="#4a9ff0" />
        </linearGradient>
        <linearGradient id="ico-folder-back" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4a9ceb" />
          <stop offset="1" stopColor="#2c78cf" />
        </linearGradient>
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

const gear = (() => {
  const teeth = 12;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const step = 360 / teeth;
    const mid = i * step;
    for (const [angle, radius] of [
      [mid - step * 0.33, 28.5],
      [mid - step * 0.2, 35],
      [mid + step * 0.2, 35],
      [mid + step * 0.33, 28.5],
    ]) {
      const [x, y] = at(angle, radius);
      d += `${d ? "L" : "M"}${x} ${y}`;
    }
  }
  return `${d}Z`;
})();

const compass = {
  major: range(4).map((i) => spoke(i * 90, 30, 37)).join(""),
  minor: range(24).filter((i) => i % 6).map((i) => spoke(i * 15, 33.5, 37)).join(""),
};

const art: Partial<Record<AppId, ReactNode>> = {
  finder: (
    <>
      <path d="M18 36a6 6 0 0 1 6-6h16a6 6 0 0 1 4.2 1.7l4 3.7a6 6 0 0 0 4.1 1.6H76a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z" fill="#0b4a9e" opacity=".22" transform="translate(0 2.5)" />
      <path d="M18 34a6 6 0 0 1 6-6h16a6 6 0 0 1 4.2 1.7l4 3.7a6 6 0 0 0 4.1 1.6H76a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z" fill="#c4e1fb" />
      <rect x="18" y="40.5" width="64" height="35" rx="6.5" fill="url(#ico-white)" />
      <path d="M39.5 50v6.5M60.5 50v6.5" stroke="#1c5fb8" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M37.5 63.5c6.5 5.4 18.5 5.4 25 0" stroke="#1c5fb8" strokeWidth="3.8" strokeLinecap="round" fill="none" />
    </>
  ),
  launchpad: (
    <>
      {["#ff6b5e", "#ffb02e", "#3ecf63", "#3aa0f7", "#8e6bf0", "#f06fb1", "#2fbfc4", "#6f7782", "#f58a3c"].map((fill, i) => {
        const x = 18.5 + (i % 3) * 22;
        const y = 18.5 + Math.floor(i / 3) * 22;
        return (
          <g key={fill}>
            <rect x={x} y={y + 1.6} width="19" height="19" rx="5.6" fill="#3d4652" opacity=".2" />
            <rect x={x} y={y} width="19" height="19" rx="5.6" fill={fill} />
          </g>
        );
      })}
    </>
  ),
  safari: (
    <>
      <path d={compass.minor} stroke="#fff" strokeOpacity=".62" strokeWidth="1.5" strokeLinecap="round" />
      <path d={compass.major} stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      <g transform="rotate(42 50 50)">
        <path d="M50 20.5 57.5 50h-15ZM50 79.5 57.5 50h-15Z" fill="#06276a" opacity=".28" transform="translate(1.5 1.5)" />
        <path d="M50 20.5 57.5 50h-15Z" fill="#ff705c" />
        <path d="M50 79.5 57.5 50h-15Z" fill="#fff" />
        <path d="M50 20.5 57.5 50H50Z" fill="#7a1408" opacity=".24" />
        <path d="M50 79.5 57.5 50H50Z" fill="#1b3f80" opacity=".18" />
      </g>
      <circle cx="50" cy="50" r="2.7" fill="#1454cb" />
    </>
  ),
  messages: (
    <>
      <path d="M50 21.5c18 0 32.5 11.5 32.5 25.7S68 72.9 50 72.9c-3 0-6-.3-8.8-.9-3.5 3-8.4 5.7-14.6 6.4 2.7-3 4.1-6.4 4.3-9.6-8.3-4.6-13.4-12.6-13.4-21.6C17.5 33 32 21.5 50 21.5Z" fill="#0b6b22" opacity=".25" transform="translate(0 2.4)" />
      <path d="M50 21.5c18 0 32.5 11.5 32.5 25.7S68 72.9 50 72.9c-3 0-6-.3-8.8-.9-3.5 3-8.4 5.7-14.6 6.4 2.7-3 4.1-6.4 4.3-9.6-8.3-4.6-13.4-12.6-13.4-21.6C17.5 33 32 21.5 50 21.5Z" fill="url(#ico-white)" />
      <path d="M50 32.5c2 10 4.8 12.8 14.8 14.8-10 2-12.8 4.8-14.8 14.8-2-10-4.8-12.8-14.8-14.8 10-2 12.8-4.8 14.8-14.8Z" fill="#1fab40" />
    </>
  ),
  mail: (
    <>
      <rect x="16" y="30.5" width="68" height="45" rx="7" fill="#0a3b92" opacity=".26" />
      <rect x="16" y="28" width="68" height="45" rx="7" fill="url(#ico-white)" />
      <rect x="18.5" y="30.5" width="63" height="40" rx="4.8" fill="none" stroke="#ef5a4c" strokeWidth="3.4" strokeDasharray="6.3 13" />
      <rect x="18.5" y="30.5" width="63" height="40" rx="4.8" fill="none" stroke="#2f7fe6" strokeWidth="3.4" strokeDasharray="6.3 13" strokeDashoffset="-9.6" />
      <path d="m24.5 36.5 21.3 17a6.8 6.8 0 0 0 8.4 0l21.3-17" fill="none" stroke="#9fb1c9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  findmy: (
    <>
      <path d="M0 62c18-6 22 8 36 10s16 14 18 28H0Z" fill="#8fcaf2" />
      <path d="M-4 30 42 41l24-46M42 41l14 26 50-12M56 67l6 40" stroke="#fff" strokeWidth="7" fill="none" strokeLinejoin="round" />
      <path d="M70 32 106 24" stroke="#fff" strokeWidth="4.5" />
      <circle cx="51" cy="50" r="25" fill="#2475e0" opacity=".2" />
      <circle cx="51" cy="52" r="13" fill="#123e78" opacity=".24" />
      <circle cx="51" cy="50" r="13" fill="#fff" />
      <circle cx="51" cy="50" r="8.8" fill="#2475e0" />
    </>
  ),
  photos: (
    <>
      <g transform="rotate(-12 50 50)">
        <rect x="19" y="24" width="54" height="47" rx="4.5" fill="#fff" stroke="#c5ccd5" strokeWidth="1.2" />
        <rect x="23.5" y="28.5" width="45" height="34" rx="2" fill="#f6a043" />
        <circle cx="35" cy="40" r="6" fill="#ffe3a8" />
      </g>
      <g transform="rotate(6 52 54)">
        <rect x="27" y="33" width="54" height="47" rx="4.5" fill="#4b5563" opacity=".2" />
        <rect x="27" y="31" width="54" height="47" rx="4.5" fill="#fff" stroke="#c5ccd5" strokeWidth="1.2" />
        <rect x="31.5" y="35.5" width="45" height="34" rx="2" fill="#7fcaf6" />
        <circle cx="66" cy="45" r="4.8" fill="#fff6c9" />
        <path d="M31.5 69.5V62l13-13.5 10 10.5 6-5.5 16 14v2Z" fill="#2c9a5c" />
        <path d="m44.5 48.5 10 10.5-7 10.5h-16V62Z" fill="#46b876" />
      </g>
    </>
  ),
  facetime: (
    <>
      <path d="M26 33.5h28a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9H26a9 9 0 0 1-9-9v-18a9 9 0 0 1 9-9ZM67 48l12.2-8.2a2.6 2.6 0 0 1 4 2.2v19a2.6 2.6 0 0 1-4 2.2L67 55Z" fill="#06493c" opacity=".28" transform="translate(0 2.4)" />
      <path d="M26 31.5h28a9 9 0 0 1 9 9v19a9 9 0 0 1-9 9H26a9 9 0 0 1-9-9v-19a9 9 0 0 1 9-9Z" fill="url(#ico-white)" />
      <path d="m67 46.5 12.2-8.2a2.6 2.6 0 0 1 4 2.2v19a2.6 2.6 0 0 1-4 2.2L67 53.5Z" fill="url(#ico-white)" />
      <circle cx="27.5" cy="41.5" r="3.7" fill="#ef5a4c" />
    </>
  ),
  contacts: (
    <>
      <path d="M0 0h11v100H0Z" fill="#7d4f24" opacity=".32" />
      {["#ef5a4c", "#ffc53d", "#3aa0f7"].map((fill, i) => (
        <path key={fill} d={`M100 ${19 + i * 23}v15H92a3.5 3.5 0 0 1-3.5-3.5v-8A3.5 3.5 0 0 1 92 ${19 + i * 23}Z`} fill={fill} />
      ))}
      <circle cx="51" cy="52" r="26" fill="#6c4319" opacity=".28" />
      <circle cx="51" cy="50" r="26" fill="#fff5e6" />
      <circle cx="51" cy="42.5" r="8.8" fill="#8a5a2e" />
      <path d="M33.2 68.9C34.5 59.5 41.6 55 51 55s16.5 4.5 17.8 13.9a26 26 0 0 1-35.6 0Z" fill="#8a5a2e" />
    </>
  ),
  notes: (
    <>
      <path d="M0 0h100v27H0Z" fill="url(#ico-gold)" />
      <path d="M0 27h100v1.6H0Z" fill="#a87a06" opacity=".35" />
      <path d="M17 45h50M17 58h38M17 71h28" stroke="#cbbf9c" strokeWidth="3.6" strokeLinecap="round" />
      <g transform="translate(65 56) rotate(40)">
        <path d="M-6-34h12v46L0 26l-6-14Z" fill="#4a3f1c" opacity=".2" transform="translate(2 2)" />
        <path d="M-6-28h12v40H-6Z" fill="#3b8ff0" />
        <path d="M-6-28h4v40h-4Z" fill="#fff" opacity=".28" />
        <path d="M-6-33a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3H-6Z" fill="#ff8b80" />
        <path d="M-6-31H6v4H-6Z" fill="#ccd3db" />
        <path d="M-6 12H6L0 26Z" fill="#f4d3a3" />
        <path d="M-2.3 20.7h4.6L0 26Z" fill="#23262b" />
      </g>
    </>
  ),
  reminders: (
    <>
      {[
        ["#2f86ee", 29, 78, true],
        ["#f29425", 50, 70, true],
        ["#22ab4c", 71, 75, false],
      ].map(([color, y, end, done]) => (
        <g key={String(y)}>
          <circle cx="26" cy={Number(y)} r="7" fill={done ? String(color) : "none"} stroke={String(color)} strokeWidth="2.8" />
          {done && <path d={`m22.7 ${Number(y) + 0.3} 2.5 2.6 4.6-5.2`} stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          <path d={`M42 ${y}H${end}`} stroke={done ? "#cdd3db" : "#8d95a1"} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  wallet: (
    <>
      <rect x="24" y="24" width="52" height="58" rx="6" fill="#3aa0f7" transform="rotate(-13 50 80)" />
      <rect x="24" y="24" width="52" height="58" rx="6" fill="#ffc53d" transform="rotate(11 50 80)" />
      <rect x="24" y="27" width="52" height="58" rx="6" fill="#000" opacity=".3" />
      <rect x="24" y="24" width="52" height="58" rx="6" fill="url(#ico-white)" />
      <path d="M32 71h36M37 77h26" stroke="#bcc6d3" strokeWidth="3" strokeLinecap="round" />
      <path d="m42 50-3 14 11-5 11 5-3-14Z" fill="#c9342b" />
      <circle cx="50" cy="43" r="12.5" fill="#ef5a4c" />
      <path d="m50 35.5 2.3 4.8 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.7 5.2-.7Z" fill="#fff" />
    </>
  ),
  appstore: (
    <>
      <path d="M20 44h60v38a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4Z" fill="#a4662f" />
      <path d="M25.5 51H53v21H25.5Z" fill="#a9d9f5" />
      <path d="M25.5 51H53L36 72H25.5Z" fill="#fff" opacity=".42" />
      <path d="M59 51h16v35H59Z" fill="#7b4519" />
      <circle cx="71" cy="69" r="1.9" fill="#ffd46b" />
      <path d="M13 28h74v18a6.17 6.17 0 0 1-12.33 0 6.17 6.17 0 0 1-12.33 0 6.17 6.17 0 0 1-12.34 0 6.17 6.17 0 0 1-12.33 0 6.17 6.17 0 0 1-12.33 0A6.17 6.17 0 0 1 13 46Z" fill="#5a3413" opacity=".26" transform="translate(0 2.2)" />
      {range(6).map((i) => {
        const x = 13 + i * 12.33;
        return (
          <path
            key={i}
            d={`M${20 + i * 10} 17h10L${x + 12.33} 30v15a6.17 6.17 0 0 1-12.33 0V30Z`}
            fill={i % 2 ? "#fff" : "#ee5745"}
          />
        );
      })}
      <path d="M13 30h74" stroke="#000" strokeOpacity=".1" strokeWidth="1.5" />
    </>
  ),
  activity: (
    <>
      <path d="M0 25h100M0 50h100M0 75h100M25 0v100M50 0v100M75 0v100" stroke="#fff" strokeOpacity=".075" strokeWidth="1.5" />
      <path d="M10 55h19l7-17 10.5 36L57 25l8.5 30H90" stroke="#4fe57f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  terminal: (
    <>
      <path d="m23 33 17 15.5L23 64" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M49 65.5h27" stroke="#62e07b" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  preview: (
    <>
      <g transform="rotate(-5 46 48)">
        <rect x="21" y="17" width="49" height="64" rx="4.5" fill="#1d4a7c" opacity=".24" />
        <rect x="21" y="14.5" width="49" height="64" rx="4.5" fill="url(#ico-white)" />
        <path d="M29 26h17" stroke="#2f7fe6" strokeWidth="4.6" strokeLinecap="round" />
        <path d="M29 37h33M29 45h33M29 53h26M29 61h30" stroke="#b9c5d4" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="m76 73 10.5 11" stroke="#2d333b" strokeWidth="8" strokeLinecap="round" />
      <circle cx="65" cy="61" r="15.5" fill="#eaf5ff" opacity=".82" />
      <circle cx="65" cy="61" r="15.5" fill="none" stroke="#4c5560" strokeWidth="5" />
      <path d="M56.5 57.5a9.5 9.5 0 0 1 6-5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </>
  ),
  settings: (
    <>
      <path d={gear} fill="#2c323a" opacity=".28" stroke="#2c323a" strokeWidth="3" strokeLinejoin="round" transform="translate(0 2.2)" />
      <path d={gear} fill="url(#ico-steel)" stroke="url(#ico-steel)" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="19" fill="#dfe2e7" />
      <circle cx="50" cy="50" r="19" fill="none" stroke="#2c323a" strokeOpacity=".35" strokeWidth="1.5" />
      <path d={[0, 120, 240].map((a) => spoke(a, 7, 18)).join("")} stroke="#5a626d" strokeWidth="5.5" />
      <circle cx="50" cy="50" r="7.5" fill="#5a626d" />
      <circle cx="50" cy="50" r="2.8" fill="#dfe2e7" />
    </>
  ),
  vscode: (
    <>
      <path d="M36 31 17.5 50 36 69M64 31l18.5 19L64 69" stroke="#06224d" strokeOpacity=".4" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" transform="translate(0 2.4)" />
      <path d="M36 31 17.5 50 36 69M64 31l18.5 19L64 69" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M56.5 24.5 43.5 75.5" stroke="#86d5ff" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  premiere: (
    <>
      <rect x="33" y="24" width="29" height="14" rx="3" fill="#ffc53d" />
      <rect x="11" y="42" width="38" height="16" rx="3" fill="#9d6cf0" />
      <rect x="52" y="42" width="37" height="16" rx="3" fill="#c9a2ff" />
      <rect x="11" y="62" width="78" height="14" rx="3" fill="#35b99a" />
      <path d="M17 69v0M22 66v6M27 67.5v3M32 65v8M37 67v4M42 65.5v7M47 68v2M52 65v8M57 66.5v5M62 68v2M67 65v8M72 67v4M77 66v6M82 68v2" stroke="#d9fff4" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M57 20v64" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M50.5 13.5h13V20L57 26l-6.5-6Z" fill="#fff" />
    </>
  ),
  stickies: (
    <>
      <rect x="34" y="22" width="46" height="46" rx="3" fill="#8fc7f7" transform="rotate(9 57 45)" />
      <g transform="rotate(-5 45 55)">
        <path d="M20 34h50v40L58 84H20Z" fill="#6f5a12" opacity=".26" transform="translate(1 2.4)" />
        <path d="M20 32h50v38L58 82H20Z" fill="url(#ico-gold)" />
        <path d="M58 82V70h12Z" fill="#cf9410" />
        <path d="M28 46h32M28 55h26M28 64h18" stroke="#8c6a0b" strokeWidth="3" strokeLinecap="round" />
      </g>
    </>
  ),
  weather: (
    <>
      <circle cx="64" cy="36" r="17" fill="#ffd451" />
      <circle cx="64" cy="36" r="24" fill="#ffe9a0" opacity=".28" />
      <path d="M34 79a16 16 0 0 1-1.5-31.9A20 20 0 0 1 71 52.5 13.4 13.4 0 0 1 71 79Z" fill="#0b3d86" opacity=".22" transform="translate(0 2.4)" />
      <path d="M34 77a16 16 0 0 1-1.5-31.9A20 20 0 0 1 71 50.5 13.4 13.4 0 0 1 71 77Z" fill="url(#ico-white)" />
    </>
  ),
  calculator: (
    <>
      <rect x="17" y="15" width="66" height="20" rx="4.5" fill="#c9e6cf" />
      <text x="77.5" y="30.5" textAnchor="end" fontSize="15" fontWeight="600" fill="#2c5637">
        42
      </text>
      {range(12).map((i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        return <rect key={i} x={17 + col * 17.3} y={42 + row * 15} width="14" height="11.5" rx="3.6" fill={col === 3 ? "#ff9d36" : "#dfe3e8"} />;
      })}
    </>
  ),
  books: (
    <>
      <path d="M50 34c-8-6-20-7.5-33-7.5V71c13 0 25 1.5 33 7.5 8-6 20-7.5 33-7.5V26.5C70 26.5 58 28 50 34Z" fill="#7c2f05" opacity=".28" transform="translate(0 2.5)" />
      <path d="M50 33c-8-6-20-7.5-33-7.5V70c13 0 25 1.5 33 7.5Z" fill="#fff" />
      <path d="M50 33c8-6 20-7.5 33-7.5V70c-13 0-25 1.5-33 7.5Z" fill="#fbe5d2" />
      <path d="M25 38c6 .3 12 1.3 17 4M25 48c6 .3 12 1.3 17 4M25 58c6 .3 12 1.3 17 4M75 38c-6 .3-12 1.3-17 4M75 48c-6 .3-12 1.3-17 4" stroke="#e0a981" strokeWidth="2.8" strokeLinecap="round" fill="none" />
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

function CalendarArt({ date }: { date: Date }) {
  return (
    <>
      <path d="M0 0h100v30H0Z" fill="url(#ico-red)" />
      <text x="50" y="21.5" textAnchor="middle" fontSize="17" fontWeight="600" fill="#fff">
        {date.toLocaleDateString("en-US", { weekday: "short" })}
      </text>
      <text x="50" y="80" textAnchor="middle" fontSize="49" fontWeight="500" letterSpacing="-2.5" fill="#1d1d1f">
        {date.getDate()}
      </text>
    </>
  );
}

function ClockArt({ date }: { date: Date }) {
  const minutes = date.getMinutes();
  const hours = (date.getHours() % 12) + minutes / 60;
  return (
    <>
      <circle cx="50" cy="50" r="37" fill="url(#ico-white)" />
      <path d={range(12).map((i) => spoke(i * 30, i % 3 ? 31 : 28, 33)).join("")} stroke="#2b2e34" strokeWidth="2.6" strokeLinecap="round" />
      <path d={spoke(hours * 30, 0, 18)} stroke="#17191c" strokeWidth="5" strokeLinecap="round" />
      <path d={spoke(minutes * 6, 0, 27)} stroke="#17191c" strokeWidth="3.6" strokeLinecap="round" />
      <path d={spoke(135, -6, 29)} stroke="#ee5745" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="50" cy="50" r="3" fill="#ee5745" />
    </>
  );
}

export function AppIcon({ id, size = 48, className }: { id: AppId; size?: number | string; className?: string }) {
  if (id === "trash") return <TrashIcon size={size} className={className} full />;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <path d={TILE} transform="translate(0 1.7)" opacity=".2" />
      <path d={TILE} fill={`url(#ico-${id})`} />
      <g clipPath="url(#ico-tile)">
        {id === "calendar" ? <CalendarArt date={new Date()} /> : id === "clock" ? <ClockArt date={new Date()} /> : art[id]}
        {/* Twice as wide as it looks: the clip takes the outer half, which keeps the corners smooth. */}
        <path d={TILE} fill="none" stroke="url(#ico-rim)" strokeWidth="3" />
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

export function FolderIcon({ size = 64, emblem, className }: { size?: number | string; emblem?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} style={{ flex: "none", overflow: "visible" }}>
      <path d="M5 28a7 7 0 0 1 7-7h20.5a8 8 0 0 1 5.5 2.2l3.8 3.6a8 8 0 0 0 5.5 2.2H88a7 7 0 0 1 7 7v45a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7Z" opacity=".17" transform="translate(0 2)" />
      <path d="M5 25a7 7 0 0 1 7-7h20.5a8 8 0 0 1 5.5 2.2l3.8 3.6a8 8 0 0 0 5.5 2.2H88a7 7 0 0 1 7 7v45H5Z" fill="url(#ico-folder-back)" />
      <path d="M10 31.5h80V50H10Z" fill="#f4f8fc" />
      <path d="M5 42a6.5 6.5 0 0 1 6.5-6.5h77A6.5 6.5 0 0 1 95 42v38a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7Z" fill="url(#ico-folder)" />
      <path d="M5.7 42.5a6 6 0 0 1 6-6.2h76.6a6 6 0 0 1 6 6.2" stroke="#fff" strokeOpacity=".6" strokeWidth="1.4" fill="none" />
      {emblem && emblem in emblems && (
        <g transform="translate(0 -.5)">
          <g fill="#fff" opacity=".42" transform="translate(0 1.2)">{emblems[emblem as Emblem]}</g>
          <g fill="#2a78c9">{emblems[emblem as Emblem]}</g>
        </g>
      )}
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
  PDF: "#d6362b", TXT: "#6b7280", MD: "#475569", APP: "#2563c9", PNG: "#0f7f8c", WEBP: "#0f7f8c", CSS: "#2563c9", SVG: "#b45309", FIG: "#7c3aed", TSX: "#0e7490", ZIP: "#6b7280", DOCX: "#2563c9", CERT: "#b45309", MP4: "#7c3aed", LINK: "#0a63e0", SKILL: "#475569", TS: "#0e7490", JS: "#8a6a00", PY: "#2f6690", SQL: "#0f7f5c", CPP: "#3b4a9b", PHP: "#5b559b", JAVA: "#a8480f", C: "#3b4a9b", KT: "#7c3aed", HTML: "#b8431c", SH: "#3f4650",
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
