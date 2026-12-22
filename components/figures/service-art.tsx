import type { ReactNode } from "react";
import type { Service } from "@/content/types";

type Kind = Service["icon"];

/** One base color per service. The listing icon and the artwork share it. */
export const SERVICE_COLOR: Record<Kind, string> = {
  code: "#12464a",
  phone: "#a8430f",
  layout: "#7b2b48",
  film: "#2d3138",
  camera: "#3f5a34",
};

/**
 * Flat scenes drawn for the App Store listings: what each service makes, not a
 * picture of someone at a desk. They crop from the left when space is short.
 */
export function ServiceArt({ kind, className = "" }: { kind: Kind; className?: string }) {
  return (
    <svg viewBox="0 0 800 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false" className={className} style={{ background: SERVICE_COLOR[kind] }}>
      {scenes[kind]}
    </svg>
  );
}

const CREAM = "#f6f1e4";
const INK = "#17231f";

const scenes: Record<Kind, ReactNode> = {
  // One layout at two sizes.
  code: (
    <>
      <path d="M0 236h800v64H0Z" fill="#0d3639" />
      <rect x="376" y="44" width="330" height="212" rx="10" fill="#0a2b2e" opacity=".45" transform="translate(0 10)" />
      <rect x="376" y="40" width="330" height="212" rx="10" fill={CREAM} />
      <path d="M376 50a10 10 0 0 1 10-10h310a10 10 0 0 1 10 10v14H376Z" fill="#dcd5c2" />
      <circle cx="391" cy="52" r="3.5" fill="#b2402c" /><circle cx="403" cy="52" r="3.5" fill="#d99a2b" /><circle cx="415" cy="52" r="3.5" fill="#3f7d4c" />
      <rect x="470" y="46.5" width="142" height="11" rx="5.5" fill={CREAM} />
      <rect x="396" y="82" width="126" height="13" rx="2" fill={INK} /><rect x="396" y="101" width="96" height="13" rx="2" fill={INK} />
      <path d="M396 127h118M396 136h104M396 145h112" stroke="#8d9288" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="396" y="160" width="58" height="18" rx="9" fill="#d9672b" />
      <rect x="546" y="80" width="140" height="100" rx="5" fill="#e6a53c" />
      <path d="m546 158 40-34 28 22 26-30 46 44v15a5 5 0 0 1-5 5H551a5 5 0 0 1-5-5Z" fill="#1c6166" /><circle cx="576" cy="104" r="9" fill={CREAM} />
      <path d="M396 200h290" stroke="#dcd5c2" strokeWidth="1.5" />
      <rect x="396" y="212" width="88" height="24" rx="3" fill="#cfd8cd" /><rect x="497" y="212" width="88" height="24" rx="3" fill="#cfd8cd" /><rect x="598" y="212" width="88" height="24" rx="3" fill="#cfd8cd" />
      <rect x="664" y="104" width="86" height="172" rx="14" fill="#0a2b2e" />
      <rect x="669" y="109" width="76" height="162" rx="10" fill={CREAM} />
      <rect x="677" y="122" width="52" height="8" rx="2" fill={INK} /><rect x="677" y="134" width="38" height="8" rx="2" fill={INK} />
      <rect x="677" y="150" width="60" height="46" rx="4" fill="#e6a53c" /><path d="m677 186 18-15 13 10 11-13 18 18v6a4 4 0 0 1-4 4h-52a4 4 0 0 1-4-4Z" fill="#1c6166" /><circle cx="690" cy="161" r="4.5" fill={CREAM} />
      <path d="M677 207h56M677 214h46" stroke="#8d9288" strokeWidth="3" strokeLinecap="round" />
      <rect x="677" y="224" width="60" height="15" rx="7.5" fill="#d9672b" /><rect x="677" y="247" width="60" height="14" rx="3" fill="#cfd8cd" />
    </>
  ),
  // A phone and a watch that know the same place.
  phone: (
    <>
      <path d="M0 0h800v300H0Z" fill="#a8430f" />
      <path d="M300 300 520 0h280v300Z" fill="#8d350a" />
      <path d="M500 190C560 60 640 250 716 128" stroke={CREAM} strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" fill="none" />
      <rect x="430" y="28" width="138" height="262" rx="22" fill="#4a1b05" opacity=".4" transform="translate(0 9)" />
      <rect x="430" y="24" width="138" height="262" rx="22" fill="#1d1512" />
      <clipPath id="art-phone"><rect x="438" y="32" width="122" height="246" rx="15" /></clipPath>
      <g clipPath="url(#art-phone)">
        <path d="M438 32h122v246H438Z" fill="#e9e2cf" />
        <path d="M438 96c40-14 62 22 122-6v-58H438Z" fill="#cfdcc4" /><path d="M438 250c36-30 80 10 122-26v54H438Z" fill="#b9d4db" />
        <path d="M430 150h140M476 20v270M430 206l140-34M524 20v270" stroke="#fff" strokeWidth="7" /><path d="M430 150h140M476 20v270" stroke="#f7d774" strokeWidth="3" />
        <circle cx="500" cy="158" r="42" fill="#d95f22" fillOpacity=".2" stroke="#d95f22" strokeWidth="2" />
        <path d="M500 132c-10 0-17.5 7.2-17.5 16.6 0 11.6 17.5 27.4 17.5 27.4s17.5-15.8 17.5-27.4C517.5 139.2 510 132 500 132Z" fill="#b8390b" /><circle cx="500" cy="149" r="6.5" fill="#fff" />
        <rect x="446" y="232" width="106" height="38" rx="9" fill="#fff" /><circle cx="463" cy="251" r="9" fill="#3c7a4e" /><path d="m459 251 3 3 5.5-6" stroke="#fff" strokeWidth="2" fill="none" /><path d="M480 246h54M480 256h36" stroke="#9a938a" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <path d="M688 64h58l7 48h-72ZM688 236h58l7-48h-72Z" fill="#33211a" />
      <rect x="668" y="98" width="98" height="104" rx="28" fill="#1d1512" /><rect x="766" y="138" width="6" height="22" rx="3" fill="#33211a" />
      <circle cx="717" cy="150" r="33" fill="none" stroke="#5d2a16" strokeWidth="7" /><path d="M717 117a33 33 0 1 1-31.4 22.8" stroke="#ff8a4a" strokeWidth="7" strokeLinecap="round" fill="none" />
      <text x="717" y="156" textAnchor="middle" fontSize="18" fontWeight="700" fill={CREAM}>SOS</text>
    </>
  ),
  // Frames, columns and a curve being drawn.
  layout: (
    <>
      <path d="M0 0h800v300H0Z" fill="#7b2b48" />
      <path d="M0 20h800M0 60h800M0 100h800M0 140h800M0 180h800M0 220h800M0 260h800M320 0v300M360 0v300M400 0v300M440 0v300M480 0v300M520 0v300M560 0v300M600 0v300M640 0v300M680 0v300M720 0v300M760 0v300" stroke="#fff" strokeOpacity=".07" />
      <text x="388" y="50" fontSize="11" fill="#f4c9d6">Home, phone</text>
      <rect x="388" y="58" width="122" height="214" fill={CREAM} />
      <path d="M396 58h26v214h-26ZM436 58h26v214h-26ZM476 58h26v214h-26Z" fill="#e4486b" fillOpacity=".13" />
      <rect x="396" y="74" width="66" height="9" fill={INK} /><rect x="396" y="88" width="106" height="62" fill="#e8b23a" /><circle cx="449" cy="119" r="17" fill="#7b2b48" />
      <path d="M396 164h92M396 173h72" stroke="#a49c90" strokeWidth="4" /><rect x="396" y="190" width="49" height="34" fill="#e7dccb" /><rect x="453" y="190" width="49" height="34" fill="#e7dccb" /><rect x="396" y="236" width="106" height="20" fill="#7b2b48" />
      <path d="M388 58h122v214H388Z" fill="none" stroke="#ff9db8" strokeWidth="1.5" />
      {[[388, 58], [510, 58], [388, 272], [510, 272]].map(([x, y]) => <rect key={`${x}-${y}`} x={x - 3.5} y={y - 3.5} width="7" height="7" fill="#fff" stroke="#ff9db8" strokeWidth="1.5" />)}
      <path d="M560 226C590 90 676 90 738 176" stroke="#ffd36b" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M560 226 578 104M738 176 690 78" stroke="#ff9db8" strokeWidth="1.5" />
      <circle cx="578" cy="104" r="5.5" fill="#fff" stroke="#ff9db8" strokeWidth="1.5" /><circle cx="690" cy="78" r="5.5" fill="#fff" stroke="#ff9db8" strokeWidth="1.5" />
      <rect x="554" y="220" width="12" height="12" fill="#fff" stroke="#ff9db8" strokeWidth="1.5" /><rect x="732" y="170" width="12" height="12" fill="#ff9db8" stroke="#fff" strokeWidth="1.5" />
      <path d="m744 184 22 58 9-24 25-8Z" fill="#fff" stroke="#17231f" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  // An edit in progress.
  film: (
    <>
      <path d="M0 0h800v300H0Z" fill="#2d3138" /><path d="M0 168h800v132H0Z" fill="#22252b" />
      <rect x="430" y="22" width="224" height="126" fill="#10151b" />
      <path d="M430 22h224v82H430Z" fill="#e79a54" /><circle cx="566" cy="92" r="22" fill="#fbe3ae" />
      <path d="m430 104 52-34 34 24 42-40 46 42 50-26v78H430Z" fill="#43605f" /><path d="M430 124c70-22 140 16 224-10v34H430Z" fill="#1f3335" />
      <path d="M430 22h224v11H430ZM430 137h224v11H430Z" fill="#0b0d10" />
      {[182, 212, 246, 272].map((y) => <path key={y} d={`M330 ${y}h470`} stroke="#fff" strokeOpacity=".06" />)}
      <rect x="352" y="184" width="92" height="25" rx="3" fill="#c5791f" /><rect x="600" y="184" width="74" height="25" rx="3" fill="#c5791f" />
      <rect x="340" y="214" width="142" height="29" rx="3" fill="#2f7f8b" /><rect x="485" y="214" width="66" height="29" rx="3" fill="#3a93a0" /><rect x="554" y="214" width="110" height="29" rx="3" fill="#2f7f8b" /><rect x="667" y="214" width="140" height="29" rx="3" fill="#3a93a0" />
      <rect x="340" y="249" width="324" height="30" rx="3" fill="#2d6b46" /><rect x="667" y="249" width="140" height="30" rx="3" fill="#37805a" />
      <path d={wave(346, 264, 312)} stroke="#a6e2bd" strokeWidth="2" strokeLinecap="round" /><path d={wave(673, 264, 124)} stroke="#a6e2bd" strokeWidth="2" strokeLinecap="round" />
      <path d="M552 160v140" stroke="#ff6a55" strokeWidth="2.5" /><path d="M543 156h18v9l-9 9-9-9Z" fill="#ff6a55" />
    </>
  ),
  // Through the viewfinder.
  camera: (
    <>
      <path d="M0 0h800v300H0Z" fill="#e2a864" /><path d="M0 0h800v128H0Z" fill="#d98a4c" />
      <circle cx="620" cy="118" r="38" fill="#fbe8bd" />
      <path d="m0 190 130-74 90 48 122-92 118 96 92-46 88 44 70-34 90 50v118H0Z" fill="#6d7f4c" />
      <path d="M0 226c120-52 250 22 380-14s260-26 420 10v78H0Z" fill="#3f5a34" /><path d="M0 262c180-30 300 26 480 4s220-8 320 2v32H0Z" fill="#2a4026" />
      <path d="M512 262v-54a9 9 0 0 1 18 0v54Z" fill="#18241a" /><circle cx="521" cy="189" r="10" fill="#18241a" /><path d="m521 212 34-10" stroke="#18241a" strokeWidth="6" strokeLinecap="round" /><rect x="551" y="192" width="17" height="12" rx="2" fill="#18241a" />
      <path d="M441 26v248M601 26v248M282 109h478M282 191h478" stroke="#fff" strokeOpacity=".5" />
      <path d="M282 58V26h34M726 26h34v32M760 242v32h-34M316 274h-34v-32" stroke="#fff" strokeWidth="4" fill="none" />
      <circle cx="304" cy="48" r="6" fill="#e5382a" /><text x="317" y="53" fontSize="14" fontWeight="600" fill="#fff">REC</text>
    </>
  ),
};

/** A waveform that is the same on the server and in the browser. */
function wave(x: number, y: number, width: number): string {
  let d = "";
  for (let i = 0; i * 4.5 < width; i++) {
    const h = 2 + Math.abs(Math.sin(i * 0.7) * 6 + Math.sin(i * 0.23) * 4);
    d += `M${(x + i * 4.5).toFixed(1)} ${(y - h).toFixed(1)}v${(h * 2).toFixed(1)}`;
  }
  return d;
}
