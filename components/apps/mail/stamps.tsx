import type { ReactNode } from "react";

export const STAMPS = [
  { id: "bridge", name: "Bridge" },
  { id: "mango", name: "Mangoes" },
  { id: "guitar", name: "Guitar" },
  { id: "jeepney", name: "Jeepney" },
] as const;
export type StampId = (typeof STAMPS)[number]["id"];

const times = (n: number, part: string) => part.repeat(n);
/** A rectangle with a row of holes along every side. */
const EDGE = `M0 0${times(9, "h2a2 2 0 0 0 4 0h2")}${times(11, "v2a2 2 0 0 0 0 4v2")}${times(9, "h-2a2 2 0 0 0-4 0h-2")}${times(11, "v-2a2 2 0 0 0 0-4v-2")}Z`;

/** Four stamps from Cebu, each 60 by 76. */
const ART: Record<StampId, ReactNode> = {
  bridge: (
    <>
      <path fill="#f3a65a" d="M0 0h60v76H0z" />
      <path fill="#ee8a4c" d="M0 25h60v51H0z" />
      <path fill="#dd6a45" d="M0 41h60v35H0z" />
      <circle cx="39" cy="33" r="10.5" fill="#ffe3a3" />
      <path fill="#a94a4a" d="M0 51q14-11 27-5t33-4v14H0z" />
      <path fill="#1f4a66" d="M0 55h60v21H0z" />
      <path stroke="#ffe3a3" strokeWidth="1.3" strokeLinecap="round" d="M32 59h15M35 63h9M31 67h13M36 71h7" />
      <g stroke="#16324a" fill="none" strokeLinecap="round">
        <path strokeWidth="2.2" d="M0 53Q18 49 60 52" />
        <path strokeWidth=".6" d="M21 22 5 51M21 27l-10 23M21 32l-5 18M21 22l15 28M21 27l10 23M21 32l5 18M47 27 35 50M47 32l-7 18M47 27l12 24M47 32l7 19" />
        <path strokeWidth="2.3" d="M21 14v22M16.5 58 20 34M25.5 58 22 34M47 20v18M43.5 57 46.3 36M50.5 57l-2.8-21" />
        <path strokeWidth="2.2" strokeLinecap="butt" d="M17.5 19h7M44 25h6" />
      </g>
    </>
  ),
  mango: (
    <>
      <path fill="#1f6f57" d="M0 0h60v76H0z" />
      <path fill="#2b8568" d="M60 0v76H22C44 58 50 26 34 0z" />
      <path fill="#f3b63c" d="M43 24c10 2 14 14 9 24s-16 14-23 8 1-14 4-20 2-13 10-12z" />
      <path fill="#dd8a2a" d="M52 48c-5 10-16 14-23 8 9 2 17-2 21-11s2-15-2-19c6 4 8 13 4 22z" />
      <path fill="#ffce4f" d="M23 25c11-2 20 6 20 18s-8 23-19 22-17-9-15-19 6-20 14-21z" />
      <path fill="#f2a030" d="M43 43c0 12-8 23-19 22-8-1-13-5-15-11 5 6 14 8 21 4s11-14 9-24c3 2 4 5 4 9z" />
      <path fill="#fff1b8" d="M17 36c2-4 5-6 8-6-4 2-7 7-8 12-1-2-1-4 0-6z" />
      <path stroke="#5b3a1e" strokeWidth="2" strokeLinecap="round" fill="none" d="M24 25c0-5 3-9 8-12M42 25c-1-5-4-9-10-12M32 13V8" />
      <path fill="#a8d36b" d="M32 13C22 14 13 10 9 3c10-2 20 1 23 10z" />
      <path fill="#86ba50" d="M32 13c7 3 16 1 21-6-8-4-18-3-21 6z" />
      <path stroke="#5e8f35" strokeWidth=".8" fill="none" d="M12 5q11 2 19 8M50 7.5Q40 8 33 12.5" />
    </>
  ),
  guitar: (
    <>
      <path fill="#f2dfb8" d="M0 0h60v76H0z" />
      <g fill="#e8c98e">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M30 44 26-30h8z" transform={`rotate(${i * 30} 30 44)`} />)}
      </g>
      <g transform="rotate(24 30 40)">
        <path fill="#3d2417" d="M27.5-2h5v34h-5z" />
        <path fill="#2a180f" d="M25.8-9h8.4l-.8 10h-6.8z" />
        <path stroke="#e9d9b4" strokeWidth=".6" d="M27.5 4h5M27.5 9h5M27.5 14h5M27.5 19h5M27.5 24h5" />
        <path fill="#b8562a" d="M30 28c7 0 11 4 11 9 0 4-2 5-2 8 0 4 6 6 6 14 0 9-7 13-15 13s-15-4-15-13c0-8 6-10 6-14 0-3-2-4-2-8 0-5 4-9 11-9z" />
        <path fill="#93401d" d="M41 37c0 4-2 5-2 8 0 4 6 6 6 14 0 9-7 13-15 13 7-1 11-5 11-12 0-8-6-10-6-15 0-3 3-5 3-9 0-3-1-5-3-7 4 2 6 5 6 8z" />
        <circle cx="30" cy="48" r="5.5" fill="#2a180f" />
        <circle cx="30" cy="48" r="6.8" fill="none" stroke="#f2dfb8" strokeWidth=".9" />
        <path fill="#2a180f" d="M24 62h12v2.5H24z" />
        <path stroke="#fff3d6" strokeWidth=".45" d="M28.3 0v63M29.4 0v63M30.6 0v63M31.7 0v63" />
      </g>
    </>
  ),
  jeepney: (
    <>
      <path fill="#2a83a6" d="M0 0h60v76H0z" />
      <path fill="#3c9bbd" d="M0 0h60v22q-30 12-60 0z" />
      <path fill="#54606b" d="M0 62h60v14H0z" />
      <path stroke="#f4d35e" strokeWidth="1.6" strokeDasharray="7 5" d="M0 71h60" />
      <path fill="#1d2a36" d="M13 60h8v8h-8zM39 60h8v8h-8z" />
      <path fill="#d8352f" d="M11 27q19-5 38 0l2 17v18H9V44z" />
      <path fill="#f4c430" d="M9 44h42v5H9z" />
      <path fill="#fff" d="M14 19h32v7H14z" />
      <path fill="#1d4f91" d="M14 19h32v7H14zm1.5 1.5v4h29v-4z" />
      <path fill="#1d4f91" d="M19 21.5h22v2H19z" />
      <path fill="#bfe3f0" d="M14 30q16-3.5 32 0l1.5 11h-35z" />
      <path fill="#e8f6fb" d="M17 30.5l7-1-4 11.5h-6z" />
      <path stroke="#d8352f" strokeWidth="1.8" d="M30 28v13" />
      <path fill="#e8edf0" d="M20 50h20v9H20z" />
      <path stroke="#7d8b96" strokeWidth="1.1" d="M23 50v9M26 50v9M29 50v9M32 50v9M35 50v9M38 50v9" />
      <circle cx="14.5" cy="54.5" r="3.6" fill="#fff6cf" stroke="#e8edf0" strokeWidth="1.3" />
      <circle cx="45.5" cy="54.5" r="3.6" fill="#fff6cf" stroke="#e8edf0" strokeWidth="1.3" />
      <path fill="#e8edf0" d="M7 60h46v3.5H7z" />
      <path stroke="#f4c430" strokeWidth="1.5" strokeLinecap="round" fill="none" d="M20 19v-6M30 19v-8M40 19v-6" />
      <path fill="#f4c430" d="M20 9l6 2-6 2.5zM40 9l6 2-6 2.5z" />
      <path fill="#fff" d="M30 7l7 2.3-7 2.7z" />
    </>
  ),
};

export function Stamp({ id, width = 62, className = "" }: { id: StampId; width?: number; className?: string }) {
  return (
    <svg width={width} height={(width * 88) / 72} viewBox="0 0 72 88" aria-hidden="true" className={`block overflow-visible ${className}`} style={{ filter: "drop-shadow(0 1px 1.5px rgb(20 30 40 / .35))" }}>
      <path d={EDGE} fill="#fffdf6" />
      <svg x="6" y="6" width="60" height="76" viewBox="0 0 60 76">
        {ART[id]}
      </svg>
    </svg>
  );
}

/** Ink over the stamp, once the letter is on its way. */
export function Postmark({ date, className = "" }: { date: string; className?: string }) {
  return (
    <svg width="118" height="62" viewBox="0 0 118 62" aria-hidden="true" className={className} fill="none" stroke="#26313b" strokeWidth="1.5">
      <circle cx="31" cy="31" r="28" />
      <circle cx="31" cy="31" r="18.5" strokeWidth="1" />
      <g fill="#26313b" stroke="none" fontWeight="700" textAnchor="middle">
        <path id="mark-ring" d="M9.5 31a21.5 21.5 0 0 1 43 0" fill="none" />
        <text fontSize="7.5" letterSpacing="1.6"><textPath href="#mark-ring" startOffset="50%">CEBU</textPath></text>
        <text x="31" y="34" fontSize="8.5">{date}</text>
      </g>
      {[15, 23, 31, 39, 47].map((y) => <path key={y} d={`M60 ${y}q7-5 14 0t14 0 14 0 14 0`} />)}
    </svg>
  );
}
