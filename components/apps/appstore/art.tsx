"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Service } from "@/content/types";
import { useDark } from "@/lib/hooks";
import { LaptopFrame, PhoneFrame, WatchFrame } from "../../devices/frames";
import { WatchApp } from "../../devices/watch-app";
import { Glyph } from "../../icons/glyphs";
import { Streets } from "../safari/pages/safetrack";

export interface Look {
  /** The ground the card stands on, and whether its words are white. */
  ground: string;
  light: boolean;
}
export const LOOKS: Record<Service["icon"], Look> = {
  code: { ground: "#1b5fd9", light: true },
  phone: { ground: "#15803d", light: true },
  layout: { ground: "light-dark(#e8edf2,#2a3037)", light: false },
  film: { ground: "#131416", light: true },
  camera: { ground: "#131416", light: true },
};

/** The working picture for a service. `wide` ones leave room for words beside them, unless they stand `alone`. */
export function ServiceArt({ kind, wide, alone }: { kind: Service["icon"]; wide?: boolean; alone?: boolean }) {
  if (kind === "code") return <Web wide={wide} alone={alone} />;
  if (kind === "phone") return <Apps wide={wide} alone={alone} />;
  if (kind === "layout") return <Compare />;
  if (kind === "film") return <Grade wide={wide} alone={alone} />;
  return <Finder />;
}

const fill = "absolute inset-0";

/* -------------------------------------------------------- websites: on two screens */

function Web({ wide, alone }: { wide?: boolean; alone?: boolean }) {
  return (
    <div aria-hidden="true" className={`${fill} overflow-hidden`}>
      <i className="absolute inset-x-0 bottom-0 h-[21%] bg-[#144bb0]" />
      <div className={`absolute transition-transform duration-500 ease-out-soft group-hover:-translate-y-1 ${wide ? `bottom-[5%] w-[61%] ${alone ? "right-[12%]" : "right-[-5%]"}` : "bottom-[7%] right-[-16%] w-[min(102%,430px)]"}`}>
        <LaptopFrame>
          <Image src="/media/projects/restocksense-detail.webp" alt="" fill sizes="640px" className="object-cover" priority={wide} />
        </LaptopFrame>
      </div>
      <div className={`absolute transition-transform duration-500 ease-out-soft group-hover:-translate-y-2.5 ${wide ? `bottom-[3%] w-[15.5%] ${alone ? "right-[67%]" : "right-[49%]"}` : "bottom-[4%] left-[6%] w-[min(29%,122px)]"}`}>
        <PhoneFrame><Image src="/media/projects/desktop-phone.webp" alt="" fill sizes="170px" className="object-cover" /></PhoneFrame>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- apps: the pair */

function Apps({ wide, alone }: { wide?: boolean; alone?: boolean }) {
  return (
    <div aria-hidden="true" inert className={`${fill} overflow-hidden`}>
      <Streets />
      <div className={`absolute transition-transform duration-500 ease-out-soft group-hover:-translate-y-2 ${wide ? `top-[9%] w-[29%] ${alone ? "right-[42%]" : "right-[21%]"}` : "left-[9%] top-[33%] w-[52%]"}`}>
        <PhoneFrame dark><Image src="/media/projects/safetrack-location.webp" alt="" fill sizes="260px" className="object-cover object-top" /></PhoneFrame>
      </div>
      <div className={`absolute rotate-[7deg] transition-transform duration-500 ease-out-soft group-hover:-translate-y-4 ${wide ? `top-[20%] w-[22%] ${alone ? "right-[23%]" : "right-[4%]"}` : "right-[5%] top-[41%] w-[40%]"}`}>
        <WatchFrame strap={0.42}><WatchApp still="home" /></WatchFrame>
      </div>
    </div>
  );
}

/* -------------------------------------------- design: the sketch and the finished page */

/** Drag across to turn the wireframe into the page that was built from it. */
function Compare() {
  const [at, setAt] = useState(46);
  const box = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setAt(Math.min(97, Math.max(3, ((e.clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={box}
      className={`${fill} z-10 cursor-ew-resize touch-pan-y select-none overflow-hidden`}
      onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), move(e))}
      onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons ? move(e) : undefined)}
    >
      <Image src="/media/projects/restocksense-screen.webp" alt="The finished RestockSense page" fill sizes="900px" draggable={false} className="object-cover object-[50%_0]" />
      <div className={fill} style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
        <Image src="/media/projects/restocksense-wireframe.webp" alt="The same page as a wireframe" fill sizes="900px" draggable={false} className="object-cover object-[50%_0]" />
      </div>
      <i aria-hidden="true" className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#0d8bf0]" style={{ left: `${at}%` }}>
        <span className="absolute left-1/2 top-[44%] grid h-[34px] w-[46px] -translate-x-1/2 -translate-y-1/2 grid-flow-col place-content-center rounded-full bg-[#0d8bf0] text-white shadow-[0_4px_14px_rgb(0_60_120/.35)]"><Glyph name="left" size={14} /><Glyph name="right" size={14} /></span>
      </i>
      <input type="range" min={3} max={97} value={Math.round(at)} onChange={(e) => setAt(Number(e.target.value))} aria-label="Wireframe to finished page" className="pointer-events-none absolute bottom-0 left-0 w-full opacity-0" />
    </div>
  );
}

/* ----------------------------------------------------- editing: a grade by the wheel */

const RING = "conic-gradient(from 90deg, #ff5a4d, #ff4fb0, #9a5cff, #3f74ff, #22b8e6, #1fc98b, #7bcf2f, #f2c524, #ff5a4d)";
const PRESETS = [
  { name: "As shot", x: 0, y: 0 },
  { name: "Golden", x: 0.56, y: 0.3 },
  { name: "Night", x: -0.42, y: -0.52 },
];

/** A real photo under a color wheel. The further out the point, the stronger the grade. */
function Grade({ wide, alone }: { wide?: boolean; alone?: boolean }) {
  // On its own page the wheel gets the space the words have on the card.
  const desk = wide && alone;
  const [at, setAt] = useState(PRESETS[1]);
  const wheel = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const strength = Math.min(1, Math.hypot(at.x, at.y));
  // The wheel runs counter-clockwise from red on the right, like the ones in grading software.
  const hue = (Math.atan2(at.y, at.x) * 180) / Math.PI;
  const color = `hsl(${(hue + 360) % 360} 92% 54%)`;
  const move = (e: PointerEvent) => {
    const r = wheel.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    const far = Math.max(1, Math.hypot(x, y) / 0.86);
    setAt({ name: "", x: x / far, y: y / far });
  };
  const nudge = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const x = at.x + step[0], y = at.y + step[1], far = Math.max(1, Math.hypot(x, y) / 0.86);
    setAt({ name: "", x: x / far, y: y / far });
  };
  const ease = held ? "" : "transition-[opacity,background-color,filter] duration-500";
  return (
    <div className={`${fill} overflow-hidden`}>
      <div className={`absolute inset-y-0 right-0 ${desk ? "left-[42%]" : wide ? "left-[34%]" : "left-0"}`}>
        <Image src="/media/portraits/with-camera.webp" alt="Glyka outdoors at dusk, holding a camera on a grip" fill sizes="700px" className={`object-cover object-[50%_26%] ${ease}`} style={{ filter: `contrast(${1 + strength * 0.04}) saturate(${1 - strength * 0.1})` }} />
        <i aria-hidden="true" className={`${fill} mix-blend-soft-light ${ease}`} style={{ backgroundColor: color, opacity: strength * 0.42 }} />
        <i aria-hidden="true" className={`${fill} mix-blend-color ${ease}`} style={{ backgroundColor: color, opacity: strength * 0.2 }} />
        {wide && <i aria-hidden="true" className="absolute inset-y-0 left-0 w-[34%] bg-[linear-gradient(90deg,#131416,transparent)]" />}
      </div>
      <i aria-hidden="true" className={`absolute inset-x-0 h-[46%] ${wide || alone ? "hidden" : "top-0 bg-[linear-gradient(#131416_18%,transparent)]"}`} />
      <div className={`absolute z-10 flex gap-3 ${desk ? "inset-y-0 left-0 w-[46%] flex-col items-center justify-center gap-5" : wide ? "bottom-5 right-5 items-end" : "bottom-4 left-4 right-4 items-end"}`}>
        <div
          ref={wheel}
          tabIndex={0}
          role="application"
          aria-label="Color wheel. Use the arrow keys to grade the picture."
          onKeyDown={nudge}
          onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), setHeld(true), move(e))}
          onPointerMove={(e) => (e.buttons ? move(e) : undefined)}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
          onDoubleClick={() => setAt(PRESETS[0])}
          className={`relative flex-none cursor-crosshair touch-none rounded-full shadow-[0_8px_24px_rgb(0_0_0/.5)] ${desk ? "size-[196px]" : "size-[112px]"}`}
          style={{ background: RING }}
        >
          <i aria-hidden="true" className="absolute inset-[5px] rounded-full bg-[#1b1c1f]" />
          <i aria-hidden="true" className="absolute inset-[5px] rounded-full opacity-35" style={{ background: `radial-gradient(circle, #1b1c1f 12%, transparent 72%), ${RING}` }} />
          <i aria-hidden="true" className="absolute inset-[5px] rounded-full bg-[linear-gradient(#fff4,#fff4)_50%/1px_100%_no-repeat,linear-gradient(#fff4,#fff4)_50%/100%_1px_no-repeat]" />
          <i aria-hidden="true" className={`absolute size-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white shadow-[0_1px_5px_rgb(0_0_0/.6)] ${held ? "" : "transition-[left,top] duration-500 ease-out-soft"}`} style={{ left: `${(at.x + 1) * 50}%`, top: `${(1 - at.y) * 50}%`, background: strength > 0.05 ? color : "#1b1c1f" }} />
        </div>
        <Chips label="Grades">
          {PRESETS.map((p) => <Chip key={p.name} on={at.name === p.name} onClick={() => setAt(p)}>{p.name}</Chip>)}
        </Chips>
      </div>
    </div>
  );
}

const Chips = ({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) => (
  <div role="group" aria-label={label} className={`flex rounded-full bg-black/60 p-[3px] text-xs font-semibold text-white backdrop-blur-md ${className}`}>{children}</div>
);
const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className="min-h-[28px] whitespace-nowrap rounded-full px-3 aria-pressed:bg-white aria-pressed:text-[#131416] touch:min-h-[40px]">{children}</button>
);

/* -------------------------------------------------- videography: through the viewfinder */

const LENSES = [24, 35, 50, 85];

/** The Cebu bridge from the wallpapers, through four lenses. Point to frame it. */
function Finder() {
  const dark = useDark();
  const [lens, setLens] = useState(35);
  const [aim, setAim] = useState({ x: 0.62, y: 0.5 });
  const zoom = lens / 24;
  const look = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAim({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  };
  const corner = "absolute size-[22px] border-white";
  return (
    <div className={`${fill} z-10 cursor-crosshair overflow-hidden`} onPointerMove={look} onPointerDown={look}>
      <div className={`${fill} transition-transform duration-700 ease-out-soft`} style={{ transform: `scale(${zoom})`, transformOrigin: `${aim.x * 100}% ${aim.y * 100}%` } as CSSProperties}>
        <Image src={`/wallpapers/bridge-${dark ? "night" : "day"}.webp`} alt="A drawing of a cable-stayed bridge in Cebu, seen through a viewfinder" fill sizes="1600px" draggable={false} className="object-cover object-[60%_50%]" />
      </div>
      <svg aria-hidden="true" viewBox="0 0 300 300" preserveAspectRatio="none" className={`${fill} size-full`} stroke="#fff" strokeOpacity=".5" vectorEffect="non-scaling-stroke">
        {[100, 200].map((n) => <path key={n} d={`M${n} 0V300M0 ${n}H300`} vectorEffect="non-scaling-stroke" strokeWidth="1" />)}
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 [filter:drop-shadow(0_0_2px_rgb(0_0_0/.5))]">
        <i className={`${corner} left-0 top-0 border-l-2 border-t-2`} /><i className={`${corner} right-0 top-0 border-r-2 border-t-2`} />
        <i className={`${corner} bottom-0 left-0 border-b-2 border-l-2`} /><i className={`${corner} bottom-0 right-0 border-b-2 border-r-2`} />
      </div>
      <i aria-hidden="true" className="pointer-events-none absolute size-[54px] -translate-x-1/2 -translate-y-1/2 border-[1.5px] border-[#ffd60a] transition-[left,top] duration-300 ease-out-soft [clip-path:polygon(0_0,32%_0,32%_100%,68%_100%,68%_0,100%_0,100%_100%,68%_100%,68%_0,32%_0,32%_100%,0_100%)]" style={{ left: `${aim.x * 100}%`, top: `${aim.y * 100}%` }} />
      <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center">
        <Chips label="Lens">{LENSES.map((l) => <Chip key={l} on={lens === l} onClick={() => setLens(l)}>{l} mm</Chip>)}</Chips>
      </div>
    </div>
  );
}
