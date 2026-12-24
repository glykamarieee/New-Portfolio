"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as Press, type ReactNode } from "react";
import map from "@/lib/map.json";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { SOS_CANCEL } from "@/lib/rules";
import { WatchFrame } from "../../devices/frames";
import { WatchApp } from "../../devices/watch-app";
import { SafeZoneFigure } from "../../figures/safe-zone";
import { ScaleTrace } from "../../figures/scale-trace";
import { Button, Slider, ToolButton } from "../../ui/bits";
import { Segments } from "../../ui/panes";
import { LIVE } from "./live-list";
import { FileMark } from "./marks";

/**
 * Code samples, running. Each one uses the numbers from its own file, so what
 * moves here moves the same way in the project.
 */

const GREEN = "#1fd65f";
const AMBER = "#f0a43a";
const RED = "#ee5a3c";

/* ------------------------------------------------------- frontend/css.css */

const WAVE = "M-20 0q10-4 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0V240H-20z";
const MOVING = `
.vs-soap { fill: var(--lvl); transition: fill .9s ease; }
.vs-front { opacity: .9; animation: vs-wave 3.6s linear infinite; }
.vs-back { opacity: .4; transform: translateY(-3px); animation: vs-wave-back 5.4s linear infinite; }
@keyframes vs-wave { from { transform: translateX(0); } to { transform: translateX(-40px); } }
@keyframes vs-wave-back { from { transform: translate(-40px, -3px); } to { transform: translate(0, -3px); } }
.vs-bubble { fill: #fff; opacity: 0; animation: vs-bubble 4.4s ease-in infinite; }
.vs-bubble:nth-of-type(2) { animation-delay: 1.2s; animation-duration: 5.2s; }
.vs-bubble:nth-of-type(3) { animation-delay: 2.4s; animation-duration: 3.9s; }
.vs-bubble:nth-of-type(4) { animation-delay: 3.1s; animation-duration: 5.8s; }
.vs-bubble:nth-of-type(5) { animation-delay: .6s; animation-duration: 4.7s; }
@keyframes vs-bubble { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .7; } 85% { opacity: .55; } 100% { transform: translateY(-78px); opacity: 0; } }
.vs-pump { animation: vs-pump .42s ease-out; }
@keyframes vs-pump { 35% { transform: translateY(12px); } }
.vs-drop { opacity: 0; animation: vs-drop .7s .14s cubic-bezier(.5,0,.9,.6); }
@keyframes vs-drop { 0% { transform: translateY(-3px) scale(.4); opacity: 1; } 25% { transform: none; opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(64px); opacity: 0; } }
`;

function Dispenser() {
  const calm = useCalm();
  const [pct, setPct] = useState(76);
  const [pumps, setPumps] = useState(0);
  const [glug, setGlug] = useState(false);
  const color = pct <= 20 ? RED : pct <= 50 ? AMBER : GREEN;
  const press = () => {
    setGlug(false);
    setPumps(pumps + 1);
    setPct(Math.max(0, pct - 6));
  };
  return (
    <div className="flex flex-col items-center gap-5" style={{ "--lvl": color } as CSSProperties}>
      <style>{MOVING}</style>
      <svg viewBox="26 14 150 324" role="img" aria-label={`A soap dispenser, ${pct}% full`} className={`h-[310px] w-auto overflow-visible phone:h-[230px] ${calm ? "[&_*]:![animation:none]" : ""}`}>
        <defs>
          <linearGradient id="vs-metal"><stop stopColor="#9ea3a1" /><stop offset=".18" stopColor="#e9ebea" /><stop offset=".45" stopColor="#c3c7c5" /><stop offset=".7" stopColor="#f5f6f5" /><stop offset="1" stopColor="#8e9391" /></linearGradient>
          <linearGradient id="vs-collar"><stop stopColor="#151716" /><stop offset=".3" stopColor="#3a3e3c" /><stop offset=".55" stopColor="#202322" /><stop offset="1" stopColor="#0e0f0f" /></linearGradient>
          <linearGradient id="vs-shade"><stop stopOpacity=".22" /><stop offset=".3" stopColor="#fff" stopOpacity=".18" /><stop offset=".6" stopOpacity="0" /><stop offset="1" stopOpacity=".28" /></linearGradient>
          <linearGradient id="vs-glass"><stop stopColor="#fff" stopOpacity=".85" /><stop offset=".2" stopColor="#fff" stopOpacity=".28" /><stop offset=".75" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity=".6" /></linearGradient>
          <clipPath id="vs-bottle"><rect x="48" y="104" width="104" height="204" rx="24" /></clipPath>
        </defs>
        <ellipse cx="100" cy="331" rx="78" ry="5" opacity=".16" />
        <rect x="30" y="312" width="140" height="16" rx="5" className="fill-[#1b1e1d] dark:fill-[#4a4f4d]" />
        <rect x="34" y="313" width="132" height="2" rx="1" fill="#fff" opacity=".14" />
        <circle cx="157" cy="320" r="2.8" className="vs-soap" />
        <rect x="44" y="100" width="112" height="212" rx="28" fill="#fbfcfb" />
        <g clipPath="url(#vs-bottle)">
          <g style={{ transform: `translateY(${318 - pct * 2.02}px)`, transition: calm ? undefined : glug ? "transform 1.8s cubic-bezier(.45,-.25,.25,1.35)" : "transform .35s cubic-bezier(.2,.8,.2,1)" }}>
            <path className="vs-soap vs-back" d={WAVE} />
            <path className="vs-soap vs-front" d={WAVE} />
            {pct > 20 && [[72, 80, 2.6], [96, 96, 1.8], [122, 74, 3], [84, 110, 1.5], [112, 118, 2.1]].map(([cx, cy, r]) => <circle key={cx} className="vs-bubble" cx={cx} cy={cy} r={r} />)}
          </g>
          <rect x="44" y="100" width="112" height="212" fill="url(#vs-shade)" />
        </g>
        <rect x="44" y="100" width="112" height="212" rx="28" fill="url(#vs-glass)" stroke="#c9cdcb" strokeWidth="1.2" />
        <path d="M60 128v150" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".7" />
        <path d="M141 136v90" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".55" />
        <path d="M146 256h6M146 204h6M146 152h6" stroke="#111312" strokeWidth="1.4" strokeLinecap="round" opacity=".28" />
        {pumps > 0 && <path key={pumps} className="vs-drop" d="M165 54c3.4 4.6 5 7.4 5 10a5 5 0 0 1-10 0c0-2.6 1.6-5.4 5-10Z" fill={color} />}
        <g key={`head-${pumps}`} className={`cursor-pointer ${pumps ? "vs-pump" : ""}`} onClick={press}>
          <rect x="93" y="44" width="14" height="46" rx="3" fill="url(#vs-metal)" />
          <rect x="74" y="24" width="52" height="22" rx="6" fill="url(#vs-metal)" />
          <path d="M120 30h44a6 6 0 0 1 6 6 5 5 0 0 1-5 5h-45z" fill="url(#vs-metal)" />
          <rect x="160" y="36" width="10" height="16" rx="3" fill="url(#vs-metal)" />
          <rect x="74" y="24" width="52" height="6" rx="3" fill="#fff" opacity=".55" />
        </g>
        <rect x="70" y="80" width="60" height="24" rx="6" fill="url(#vs-collar)" />
      </svg>
      <label className="block w-full max-w-[280px] text-sm">
        <span className="flex justify-between"><span>Soap left</span><span className="tnum font-semibold">{pct}%</span></span>
        <Slider label="Soap left" value={pct} text={`${pct} percent`} onChange={(v) => { setGlug(false); setPct(v); }} />
      </label>
      <div className="flex gap-2">
        <Button onClick={press} disabled={!pct}>Press the pump</Button>
        <Button onClick={() => { setGlug(true); setPct(100); }}>Refill</Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------- languages/javascript.js */

/** Every value on the way, as the dashboard would show them. */
function rollTo(from: number, goal: number) {
  const list = [from];
  while (list.at(-1) !== goal) {
    const diff = goal - list.at(-1)!;
    list.push(Math.abs(diff) <= 0.05 ? goal : list.at(-1)! + diff * 0.45);
  }
  return list;
}

function Rolling() {
  const calm = useCalm();
  const [frames, setFrames] = useState(() => rollTo(86, 384.2));
  const timer = useRef(0);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const now = frames.at(-1)!;
  const roll = (goal: number) => {
    window.clearInterval(timer.current);
    if (calm) return setFrames([now, goal]);
    const all = rollTo(now, goal);
    let shown = 1;
    setFrames([now]);
    // One step each 80 ms, so the eye can follow. The dashboard takes one for each frame of the screen.
    timer.current = window.setInterval(() => {
      setFrames(all.slice(0, ++shown));
      if (shown >= all.length) window.clearInterval(timer.current);
    }, 80);
  };
  return (
    <div className="flex w-full max-w-[380px] flex-col gap-6">
      <p className="tnum text-[84px] font-extralight leading-none tracking-[-0.055em] phone:text-[64px]">
        {now.toFixed(1)}<span className="ml-2 text-2xl tracking-normal text-label-2">g</span>
      </p>
      <div className="flex h-[120px] items-end gap-[3px] border-b border-line" aria-hidden="true">
        {frames.map((v, i, all) => <i key={i} className={`w-full max-w-[14px] rounded-t-[2px] ${i === all.length - 1 ? "bg-accent" : "bg-fill-2"}`} style={{ height: `${Math.max(1, v / 5)}%` }} />)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => roll(Math.max(0, Math.round(now) - 60))}>Use some soap</Button>
        <Button onClick={() => roll(500)}>Refill to 500 g</Button>
        <Button onClick={() => roll(0)}>Lift the bottle</Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- frontend/gsap.ts */

function Magnet() {
  const STRENGTH = 0.35;
  const area = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const inner = [useTransform(x, (v) => v * 0.5), useTransform(y, (v) => v * 0.5)] as const;
  const [at, setAt] = useState<[number, number] | null>(null);
  const lean = (e: Press) => {
    const box = area.current!.getBoundingClientRect();
    const [dx, dy] = [e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2];
    setAt([dx, dy]);
    for (const [value, d] of [[x, dx], [y, dy]] as const) animate(value, d * STRENGTH, { duration: 0.4, ease: [0.16, 1, 0.3, 1] });
  };
  const back = () => {
    setAt(null);
    for (const value of [x, y]) animate(value, 0, { type: "spring", stiffness: 210, damping: 7, mass: 0.7 });
  };
  return (
    <div className="w-full max-w-[440px]">
      <div ref={area} onPointerMove={lean} onPointerLeave={back} onPointerUp={(e) => e.pointerType !== "mouse" && back()} className="relative grid h-[300px] touch-none place-items-center overflow-hidden rounded-[18px] bg-fill phone:h-[220px]">
        <svg aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 overflow-visible text-label-2" width="1" height="1">
          {[56, 96, 136].map((r) => <circle key={r} r={r} fill="none" stroke="currentColor" strokeOpacity=".3" strokeDasharray="1 7" strokeWidth="1.6" strokeLinecap="round" />)}
          {at && <path d={`M0 0L${at[0]} ${at[1]}`} stroke="currentColor" strokeOpacity=".6" strokeDasharray="4 4" />}
          <circle r="3" fill="currentColor" />
        </svg>
        <motion.div className="relative" style={{ x, y }}>
          <button type="button" onClick={(e) => openApp("messages", {}, e.currentTarget)} className="grid h-[56px] place-items-center rounded-full bg-label px-8 text-base font-semibold text-window shadow-menu">
            <motion.span style={{ x: inner[0], y: inner[1] }}>Say hello</motion.span>
          </button>
        </motion.div>
      </div>
      <p className="tnum mt-3 text-center font-mono text-xs text-label-2">
        {at ? `dx ${Math.round(at[0])} × 0.35 = ${Math.round(at[0] * STRENGTH)}, dy ${Math.round(at[1])} × 0.35 = ${Math.round(at[1] * STRENGTH)}` : "Move over it"}
      </p>
    </div>
  );
}

/* ------------------------------------------------ mobile/react-native.tsx */

function HoldRing() {
  const calm = useCalm();
  const ring = useMotionValue(0);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const [state, setState] = useState<"idle" | "held" | "sent">("idle");
  const [left, setLeft] = useState(5);
  useEffect(() => () => run.current?.stop(), []);
  const start = () => {
    if (state === "held") return;
    setState("held");
    setLeft(5);
    ring.set(0);
    run.current = animate(ring, 1, {
      duration: SOS_CANCEL / 1000,
      ease: "linear",
      onUpdate: (v) => setLeft(Math.max(1, Math.ceil(5 - v * 5))),
      onComplete: () => setState("sent"),
    });
  };
  const stop = () => {
    if (state !== "held") return;
    run.current?.stop();
    ring.set(0);
    setState("idle");
  };
  return (
    <div className="flex flex-col items-center gap-6">
      <button
        type="button"
        aria-label="Hold for 5 seconds"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => [" ", "Enter"].includes(e.key) && !e.repeat && start()}
        onKeyUp={(e) => [" ", "Enter"].includes(e.key) && stop()}
        onBlur={stop}
        className="relative grid size-[250px] touch-none select-none place-items-center rounded-full phone:size-[210px]"
      >
        <i aria-hidden="true" className={`absolute inset-0 rounded-full bg-[#b42318] opacity-[.09] ${state === "idle" && !calm ? "animate-[breathe_2.2s_ease-in-out_infinite_alternate]" : ""}`} />
        <svg viewBox="0 0 240 240" aria-hidden="true" className="absolute inset-0 -rotate-90">
          <circle cx="120" cy="120" r="114" fill="none" strokeWidth="12" className="stroke-[#f6d3cf] dark:stroke-[#4a1f1a]" />
          <motion.circle cx="120" cy="120" r="114" fill="none" stroke="#b42318" strokeWidth="12" strokeLinecap="round" style={{ pathLength: calm ? (state === "idle" ? 0 : 1) : ring, opacity: state === "idle" ? 0 : 1 }} />
        </svg>
        <span className={`relative grid size-[76%] place-items-center rounded-full text-white shadow-[0_16px_34px_-14px_rgb(180_35_24/.8)] transition-[transform,background-color] duration-200 ${state === "sent" ? "bg-[#15803d]" : "bg-[#b42318]"} ${state === "held" ? "scale-[.96]" : ""}`}>
          <span className="tnum text-center font-extrabold leading-none">
            <span className="block text-[46px] tracking-[-0.02em]">{state === "held" ? left : state === "sent" ? "Sent" : "SOS"}</span>
            <span className="mt-2 block text-xs font-semibold opacity-90">{state === "held" ? "Let go to cancel" : state === "sent" ? "In the real app" : "Hold for help"}</span>
          </span>
        </span>
      </button>
      <p aria-live="polite" className="min-h-[20px] text-label-2">{state === "sent" ? "The family would get an alert now." : state === "held" ? "Keep holding" : "Press and hold"}</p>
    </div>
  );
}

/* ------------------------------------------------------- mobile/compose.kt */

const Watch = () => <div className="w-[262px] phone:w-[210px]"><WatchFrame strap={0.34}><WatchApp /></WatchFrame></div>;

/* ------------------------------------------------------- languages/python.py */

const { latitude, longitude } = site.profile;
const RAD = Math.PI / 180;
/** Map units for each radian. The map is 1000 wide and covers 16 degrees. */
const SCALE = 1000 / (16 * RAD);
const tall = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2));
const toMap = (lat: number, lon: number) => ({ x: 500 + SCALE * RAD * (lon - longitude), y: 500 - SCALE * (tall(lat) - tall(latitude)) });
const toPlace = ({ x, y }: { x: number; y: number }) => ({ lon: longitude + (x - 500) / SCALE / RAD, lat: (2 * Math.atan(Math.exp(tall(latitude) - (y - 500) / SCALE)) - Math.PI / 2) / RAD });
const CITIES = ([["Cebu City", 10.3157, 123.8854], ["Manila", 14.5995, 120.9842], ["Davao City", 7.1907, 125.4553], ["Baguio", 16.4023, 120.596], ["Zamboanga City", 6.9214, 122.079], ["Puerto Princesa", 9.7392, 118.7353], ["Legazpi", 13.1391, 123.7438], ["Iloilo City", 10.7202, 122.5621], ["Tacloban", 11.2433, 125.0039], ["Cagayan de Oro", 8.4542, 124.6319]] as const).map(([name, lat, lon]) => ({ name, lat, lon, ...toMap(lat, lon) }));

function distance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const a = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function Globe() {
  const svg = useRef<SVGSVGElement>(null);
  const [pins, setPins] = useState(() => [CITIES[0], CITIES[1]].map(({ x, y }) => ({ x, y })));
  const VIEW = { x: 130, y: 90, w: 640, h: 690 };
  const places = pins.map((pin) => {
    const city = CITIES.find((c) => Math.hypot(c.x - pin.x, c.y - pin.y) < 13);
    const spot = city ?? toPlace(pin);
    return { x: city?.x ?? pin.x, y: city?.y ?? pin.y, lat: spot.lat, lon: spot.lon, name: city?.name };
  });
  const [a, b] = places;
  const metres = Math.round(distance(a.lat, a.lon, b.lat, b.lon));
  const move = (i: number, x: number, y: number) =>
    setPins(pins.map((p, n) => (n === i ? { x: Math.max(VIEW.x + 14, Math.min(VIEW.x + VIEW.w - 14, x)), y: Math.max(VIEW.y + 40, Math.min(VIEW.y + VIEW.h - 8, y)) } : p)));
  const follow = (i: number, e: Press) => {
    const box = svg.current!.getBoundingClientRect();
    const k = VIEW.w / box.width;
    move(i, VIEW.x + (e.clientX - box.left) * k, VIEW.y + (e.clientY - box.top) * k);
  };
  return (
    <div className="flex w-full max-w-[430px] flex-col gap-4">
      <svg ref={svg} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} role="group" aria-label="A map of the Philippines with two pins" className="zone-map block w-full touch-none rounded-[14px] bg-[var(--water)] phone:max-h-[300px]">
        <path d={map.others} fill="var(--land)" stroke="var(--road-edge)" />
        <path d={map.home} fill="var(--land)" stroke="var(--road-edge)" />
        {CITIES.map((c) => <g key={c.name}><circle cx={c.x} cy={c.y} r="4.5" className="fill-label" opacity=".55" /><text x={c.x + 10} y={c.y + 6} fontSize="17" className="fill-label" opacity=".75">{c.name}</text></g>)}
        <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} className="stroke-accent" strokeWidth="5" strokeDasharray="1 11" strokeLinecap="round" />
        {places.map((p, i) => (
          <g
            key={i}
            role="slider"
            tabIndex={0}
            aria-label={`Pin ${i + 1}. Use the arrow keys to move it.`}
            aria-valuemin={0}
            aria-valuemax={2000}
            aria-valuenow={Math.round(metres / 1000)}
            aria-valuetext={`${p.name ?? `${p.lat.toFixed(2)}, ${p.lon.toFixed(2)}`}. ${Math.round(metres / 1000)} kilometres apart`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              follow(i, e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && follow(i, e)}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
              if (!step) return;
              e.preventDefault();
              move(i, pins[i].x + step[0], pins[i].y + step[1]);
            }}
            className="cursor-grab outline-offset-2 active:cursor-grabbing"
            transform={`translate(${p.x} ${p.y})`}
          >
            <circle cy="-22" r="34" fill="transparent" />
            <ellipse cy="1" rx="8" ry="3" opacity=".25" />
            <path d="M0 0c-3-10-19-19-19-35a19 19 0 0 1 38 0C19-19 3-10 0 0Z" fill={i ? "#0a63e0" : "#e5483a"} stroke="#fff" strokeWidth="2.5" />
            <circle cy="-35" r="7" fill="#fff" />
          </g>
        ))}
      </svg>
      <div aria-live="polite">
        <p className="tnum text-[34px] font-light leading-none tracking-[-0.03em]">{(metres / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} km</p>
        <p className="tnum mt-2 break-words font-mono text-xs text-label-2">calculate_distance({[a.lat, a.lon, b.lat, b.lon].map((n) => n.toFixed(4)).join(", ")})</p>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- languages/kotlin.kt */

const MODES = { STILL: "Standing still", WALKING: "Walking", RUNNING: "Running", VEHICLE: "In a vehicle" };
/** The function in the file, line by line. */
function fromSpeed(speed: number, accuracy: number): [keyof typeof MODES, number] {
  const quality = accuracy <= 20 ? 1 : accuracy <= 50 ? 0.7 : 0.4;
  if (speed < 0.6) return ["STILL", 0.9 * quality];
  if (speed < 2.2) return ["WALKING", 0.8 * quality];
  if (speed < 5) return ["RUNNING", (speed < 3.5 ? 0.75 : 0.55) * quality];
  return ["VEHICLE", (speed < 7 ? 0.55 : 0.8) * quality];
}

function Moving() {
  const calm = useCalm();
  const [speed, setSpeed] = useState(1.4);
  const [accuracy, setAccuracy] = useState("10");
  const [mode, sure] = fromSpeed(speed, Number(accuracy));
  const scene = useRef<SVGSVGElement>(null);
  const pace = useRef(speed);
  useEffect(() => {
    pace.current = speed;
  }, [speed]);

  useEffect(() => {
    const el = scene.current!;
    const part = Object.fromEntries([...el.querySelectorAll<SVGGElement>("[data-part]")].map((g) => [g.dataset.part!, g]));
    let frame = 0;
    let before = performance.now();
    let phase = 0.9;
    let gone = 0;
    const turn = (name: string, deg: number, x = 0, y = 0) => part[name]?.setAttribute("transform", `translate(${x} ${y}) rotate(${deg.toFixed(2)})`);
    const draw = () => {
      const v = pace.current;
      const walk = v < 0.6 ? 0 : 1;
      const run = Math.max(0, Math.min(1, (v - 2) / 0.8));
      const swing = walk * (22 + run * 24);
      const bend = walk * (30 + run * 62);
      for (const [side, at] of [["near", phase], ["far", phase + Math.PI]] as const) {
        turn(`thigh-${side}`, -Math.sin(at) * swing);
        turn(`shin-${side}`, Math.max(0, Math.cos(at + 0.35)) * bend + run * 8, 0, 27);
        turn(`arm-${side}`, Math.sin(at) * swing * 0.9, 0, -36);
        turn(`hand-${side}`, -walk * (12 + run * 74), 0, 18);
      }
      turn("body", run * 9, 0, 0);
      turn("walker", 0, 210, 100 - walk * Math.abs(Math.sin(phase)) * (2 + run * 5));
      turn("wheel-a", (gone / 15 / RAD) % 360, 52, -15);
      turn("wheel-b", (gone / 15 / RAD) % 360, 186, -15);
      part.road?.setAttribute("transform", `translate(${-(gone % 60)} 0)`);
      part.palms?.setAttribute("transform", `translate(${-((gone * 0.35) % 420)} 0)`);
    };
    const tick = (now: number) => {
      const dt = Math.min(50, now - before) / 1000;
      before = now;
      const v = pace.current;
      if (v >= 0.6) {
        phase += dt * (3.6 + Math.min(v, 5) * 1.9);
        gone += dt * Math.min(v, 12) * 34;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    if (calm) draw();
    else frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [calm, mode]);

  const limb = (name: string, second: string, length: number, wide: number, color: string, foot?: string) => (
    <g data-part={name}>
      <path d={`M0 0V${length}`} stroke={color} strokeWidth={wide} strokeLinecap="round" />
      <g data-part={second}>
        <path d={`M0 0V${length - 3}`} stroke={color} strokeWidth={wide * 0.86} strokeLinecap="round" />
        {foot && <path d={`M-1 ${length - 1}h9`} stroke={foot} strokeWidth="6" strokeLinecap="round" />}
      </g>
    </g>
  );
  const palm = (x: number, h: number) => (
    <g key={x} transform={`translate(${x} 158)`} className="fill-[#8bb9a0] stroke-[#8bb9a0] dark:fill-[#2f5143] dark:stroke-[#2f5143]">
      <path d={`M0 0C2 ${-h * 0.4} -3 ${-h * 0.7} 4 ${-h}`} fill="none" strokeWidth="4" strokeLinecap="round" />
      <path d={`M4 ${-h}c-12-9-22-6-27 4 10-4 18-3 27-4ZM4 ${-h}c12-9 22-6 27 4-10-4-18-3-27-4ZM4 ${-h}c-4-13-13-17-23-14 9 3 14 8 23 14ZM4 ${-h}c4-13 13-17 23-14-9 3-14 8-23 14Z`} strokeWidth="1" />
    </g>
  );
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-5">
      <svg ref={scene} viewBox="0 0 420 200" role="img" aria-label={MODES[mode]} className="block w-full overflow-hidden rounded-[16px] bg-[#dff0ea] dark:bg-[#16211d]" fill="none">
        <circle cx="338" cy="46" r="17" fill="#f2b94b" />
        <path d="M0 158V122c50-26 92-22 136-6s86 12 132-6 100-16 152 10v38Z" className="fill-[#c3e0d2] dark:fill-[#20332b]" />
        <g data-part="palms">{[40, 150, 300, 460, 570, 720].map((x, i) => palm(x, [52, 40, 58, 52, 40, 58][i]))}</g>
        <rect y="158" width="420" height="42" className="fill-[#5a625e] dark:fill-[#2a2f2d]" />
        <g data-part="road">{Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 60} y="180" width="30" height="3.5" rx="1.7" fill="#fff" opacity=".6" />)}</g>
        {mode === "VEHICLE" ? (
          <g transform="translate(92 170)">
            <ellipse cx="118" cy="1" rx="122" ry="5" fill="#000" opacity=".22" />
            <path d="M2-24v-46q0-6 6-6h160q6 0 8 5l9 21 40 5q9 2 9 10v13q0 5-5 5H7q-5 0-5-7Z" fill="#dfe4e6" />
            <path d="M3-49h181l41 5q8 1 9 6H3Z" fill="#d23a2e" />
            <path d="M3-38h231v6H3Z" fill="#f2b94b" />
            <path d="M3-32h231v6H3Z" fill="#1c5fa8" />
            <path d="M12-70h26v18H12ZM43-70h26v18H43ZM74-70h26v18H74ZM105-70h26v18h-26ZM136-70h24l7 18h-31Z" fill="#17262c" />
            {[25, 56, 87, 118].map((x, i) => <g key={x}><circle cx={x} cy="-60" r="5" fill={["#c98d63", "#8d5b3d", "#b27a52", "#dba57c"][i]} /><path d={`M${x - 7}-52q7-6 14 0Z`} fill={["#f2b94b", "#7fb7a0", "#e98a7c", "#8fb4e0"][i]} /></g>)}
            <path d="M-2-79h178q4 0 4 4t-4 4H2q-5 0-4-8Z" fill="#17803d" />
            <rect x="132" y="-92" width="44" height="13" rx="2.5" fill="#fff" stroke="#17803d" strokeWidth="1.5" />
            <text x="154" y="-82" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#17803d">CEBU</text>
            <circle cx="222" cy="-35" r="6" fill="#fff3c9" stroke="#8b9296" strokeWidth="2" />
            <rect x="206" y="-19" width="34" height="6" rx="3" fill="#aab1b5" />
            <path d="M30-15a22 22 0 0 1 44 0ZM164-15a22 22 0 0 1 44 0Z" fill="#8b9296" />
            {["wheel-a", "wheel-b"].map((w, i) => (
              <g key={w} data-part={w} transform={`translate(${i ? 186 : 52} -15)`}>
                <circle r="15" fill="#17191a" /><circle r="7.5" fill="#d9dde0" /><path d="M-6 0H6M0-6V6" stroke="#7b8387" strokeWidth="2" />
              </g>
            ))}
          </g>
        ) : (
          <>
            <ellipse cx="212" cy="171" rx="24" ry="4" fill="#000" opacity=".25" />
            <g data-part="walker" transform="translate(210 100)">
              <g transform="translate(0 14)">
                {limb("thigh-far", "shin-far", 27, 10, "#27435f", "#c9cfcc")}
              </g>
              <g data-part="body"><g transform="translate(0 14)">
                {limb("arm-far", "hand-far", 18, 8, "#b87b52")}
              </g></g>
              <g transform="translate(0 14)">
                {limb("thigh-near", "shin-near", 27, 11, "#345a80", "#fff")}
              </g>
              <g data-part="body"><g transform="translate(0 14)">
                <path d="M0-2V-38" stroke="#22a35a" strokeWidth="19" strokeLinecap="round" />
                <path d="M-9-38q-7 3-7 12v14q0 5 6 5" fill="#f2b94b" />
                <circle cx="2" cy="-62" r="11.5" fill="#c98d63" />
                <path d="M-10-60c-2-12 5-17 13-16 7 0 11 4 11 9-7 1-12-1-15-2 0 5-2 8-4 12-2 1-4-1-5-3Z" fill="#1d1a1c" />
                {limb("arm-near", "hand-near", 18, 8.5, "#c98d63")}
              </g></g>
            </g>
          </>
        )}
      </svg>
      <div aria-live="polite" className="flex items-end justify-between gap-3">
        <p className="text-[30px] font-light leading-none tracking-[-0.03em]">{MODES[mode]}</p>
        <p className="tnum pb-0.5 font-mono text-xs text-label-2">Estimate({mode}, {sure.toFixed(2)})</p>
      </div>
      <label className="block text-sm">
        <span className="flex justify-between"><span>Speed</span><span className="tnum font-semibold">{(speed * 3.6).toFixed(1)} km/h</span></span>
        <Slider label="Speed" value={speed} min={0} max={12} step={0.1} text={`${speed.toFixed(1)} metres a second`} onChange={setSpeed} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        GPS is off by up to
        <Segments label="GPS is off by up to" value={accuracy} options={["10", "40", "90"].map((m) => ({ value: m, label: `${m} m` }))} onChange={setAccuracy} />
      </div>
    </div>
  );
}

/* ----------------------------------------------- ai/isolation-forest.py */

type Reading = [speed: number, metres: number];
interface Split { size: number; axis?: 0 | 1; at?: number; low?: Split; high?: Split }
/** The same numbers on every visit, like random_state=42. */
const seeded = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const usual = (n: number) => (n <= 1 ? 0 : n === 2 ? 1 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n);
function split(points: Reading[], left: number, random: () => number): Split {
  if (!left || points.length < 2) return { size: points.length };
  const axis = random() < 0.5 ? 0 : 1;
  const values = points.map((p) => p[axis]);
  const [min, max] = [Math.min(...values), Math.max(...values)];
  if (min === max) return { size: points.length };
  const at = min + random() * (max - min);
  return { size: points.length, axis, at, low: split(points.filter((p) => p[axis] < at), left - 1, random), high: split(points.filter((p) => p[axis] >= at), left - 1, random) };
}
const steps = (node: Split, p: Reading, taken = 0): number => (node.low ? steps(p[node.axis!] < node.at! ? node.low : node.high!, p, taken + 1) : taken + usual(node.size));

const WIDE = 45;
const FAR = 420;
const COLS = 60;
const ROWS = 44;
function train() {
  const random = seeded(42);
  const near = (middle: number, spread: number) => middle + spread * (random() + random() + random() - 1.5) * 1.4;
  const group = (count: number, speed: [number, number], metres: [number, number]) => Array.from({ length: count }, (): Reading => [Math.max(0.1, near(...speed)), Math.max(2, near(...metres))]);
  const points = [...group(66, [1.4, 1.1], [16, 12]), ...group(92, [5, 1.7], [58, 22]), ...group(62, [24, 5.5], [250, 48])];
  const trees = Array.from({ length: 150 }, () => split(points, 8, random));
  const score = (p: Reading) => 2 ** (-(trees.reduce((sum, tree) => sum + steps(tree, p), 0) / trees.length) / usual(points.length));
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => score([(((i % COLS) + 0.5) / COLS) * WIDE, (1 - (Math.floor(i / COLS) + 0.5) / ROWS) * FAR]));
  return { points: points.map((p) => ({ p, score: score(p) })), cells, score };
}

function Forest() {
  const model = useMemo(() => train(), []);
  const canvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [share, setShare] = useState(2);
  const [mine, setMine] = useState<Reading>([33, 70]);
  const limit = useMemo(() => {
    const sorted = model.points.map((d) => d.score).sort((a, b) => b - a);
    return sorted[Math.max(0, Math.round((share / 100) * sorted.length) - 1)];
  }, [model, share]);
  const odd = model.score(mine) >= limit;
  const W = 440;
  const H = 320;
  const X = (v: number) => 40 + (v / WIDE) * (W - 50);
  const Y = (v: number) => H - 34 - (v / FAR) * (H - 56);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const image = ctx.createImageData(COLS, ROWS);
    model.cells.forEach((score, i) => image.data.set([238, 120, 40, score >= limit ? 64 : 0], i * 4));
    ctx.putImageData(image, 0, 0);
  }, [model, limit]);

  const place = ([speed, metres]: Reading) => setMine([Math.max(0, Math.min(WIDE, speed)), Math.max(0, Math.min(FAR, metres))]);
  const follow = (e: Press) => {
    const box = svg.current!.getBoundingClientRect();
    const k = W / box.width;
    place([(((e.clientX - box.left) * k - 40) / (W - 50)) * WIDE, ((H - 34 - (e.clientY - box.top) * k) / (H - 56)) * FAR]);
  };
  return (
    <div className="flex w-full max-w-[470px] flex-col gap-4">
      <div className="relative">
        <canvas ref={canvas} width={COLS} height={ROWS} aria-hidden="true" className="absolute [image-rendering:pixelated]" style={{ left: `${(40 / W) * 100}%`, top: `${(22 / H) * 100}%`, width: `${((W - 50) / W) * 100}%`, height: `${((H - 56) / H) * 100}%` }} />
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="relative block w-full touch-none text-label-2" role="group" aria-label={`${model.points.length} made-up readings by speed and distance. The shaded area counts as unusual.`} onPointerDown={(e) => { svg.current!.setPointerCapture(e.pointerId); follow(e); }} onPointerMove={(e) => svg.current!.hasPointerCapture(e.pointerId) && follow(e)}>
          {[0, 100, 200, 300, 400].map((m) => <g key={m}><path d={`M40 ${Y(m)}H${W - 10}`} stroke="currentColor" strokeOpacity=".18" /><text x="34" y={Y(m) + 3.5} textAnchor="end" fontSize="10.5" fill="currentColor">{m}</text></g>)}
          {[0, 10, 20, 30, 40].map((v) => <text key={v} x={X(v)} y={H - 19} textAnchor="middle" fontSize="10.5" fill="currentColor">{v}</text>)}
          <text x={W - 10} y={H - 5} textAnchor="end" fontSize="10.5" fill="currentColor">Speed, km/h</text>
          <text x="40" y="12" fontSize="10.5" fill="currentColor">Metres since the last reading</text>
          {model.points.map(({ p, score }, i) => score >= limit
            ? <path key={i} transform={`translate(${X(p[0])} ${Y(p[1])})`} d="M-4-4 4 4M4-4-4 4" className="stroke-[#b8431c] dark:stroke-[#ff9a6b]" strokeWidth="2.2" strokeLinecap="round" />
            : <circle key={i} cx={X(p[0])} cy={Y(p[1])} r="2.8" className="fill-accent" fillOpacity=".62" />)}
          <g
            role="slider"
            tabIndex={0}
            aria-label="A new reading. Use the arrow keys to move it."
            aria-valuemin={0}
            aria-valuemax={WIDE}
            aria-valuenow={Math.round(mine[0])}
            aria-valuetext={`${Math.round(mine[0])} kilometres an hour, ${Math.round(mine[1])} metres. ${odd ? "Unusual" : "Ordinary"}`}
            onKeyDown={(e) => {
              const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
              if (!step) return;
              e.preventDefault();
              place([mine[0] + step[0], mine[1] + step[1]]);
            }}
            className="cursor-grab active:cursor-grabbing"
            transform={`translate(${X(mine[0])} ${Y(mine[1])})`}
          >
            <circle r="22" fill="transparent" />
            <circle r="9" fill={odd ? "#d2491f" : "#15803d"} stroke="#fff" strokeWidth="3" />
          </g>
        </svg>
      </div>
      <p className="-mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-label-2">
        <span className="flex items-center gap-1.5"><i aria-hidden="true" className="size-[7px] rounded-full bg-accent opacity-70" />Ordinary</span>
        <span className="flex items-center gap-1.5"><svg viewBox="0 0 10 10" width="9" aria-hidden="true" className="stroke-[#b8431c] dark:stroke-[#ff9a6b]"><path d="M1 1 9 9M9 1 1 9" strokeWidth="2.2" strokeLinecap="round" /></svg>Unusual</span>
        <span className="flex items-center gap-1.5"><i aria-hidden="true" className="h-[10px] w-[14px] rounded-[2px] bg-[rgb(238_120_40/.3)]" />Where a reading would be unusual</span>
      </p>
      <div aria-live="polite" className="flex items-end justify-between gap-3">
        <p className="text-[30px] font-light leading-none tracking-[-0.03em]">{odd ? "Unusual" : "Ordinary"}</p>
        <p className="tnum pb-0.5 text-right text-xs text-label-2">{Math.round(mine[0])} km/h, {Math.round(mine[1])} m. Drag the big dot.</p>
      </div>
      <label className="block text-sm">
        <span className="flex justify-between"><span>Share of readings treated as unusual</span><span className="tnum font-semibold">{(share / 100).toFixed(2)}</span></span>
        <Slider label="Share of readings treated as unusual" value={share} min={1} max={10} text={`${share} percent`} onChange={setShare} />
      </label>
    </div>
  );
}

/* ------------------------------------------------------------------------ */

const views: Record<string, () => ReactNode> = {
  "frontend/css.css": Dispenser,
  "languages/javascript.js": Rolling,
  "frontend/gsap.ts": Magnet,
  "languages/kotlin.kt": Moving,
  "mobile/react-native.tsx": HoldRing,
  "mobile/compose.kt": Watch,
  "languages/python.py": Globe,
  "languages/safe-zones.sql": () => <div className="w-full max-w-[470px]"><SafeZoneFigure /></div>,
  "ai/isolation-forest.py": Forest,
  "languages/firmware.cpp": () => <div className="w-full max-w-[470px]"><ScaleTrace /></div>,
};

/** The figures were made for the project pages, so they get the colors those pages have. */
const PAGE = { "--pb": "var(--window)", "--pi": "var(--label)", "--pm": "var(--label-2)", "--pl": "var(--hairline)", "--pc": "var(--fill)", "--pa": "light-dark(#15803d,#4ade80)" } as CSSProperties;

export function LivePreview({ path, onClose }: { path: string; onClose: () => void }) {
  const View = views[path];
  const { name, note } = LIVE[path];
  return (
    <section aria-label={`Preview: ${name}`} className="@container flex h-full min-h-0 flex-col bg-white dark:bg-[#1f1f1f]" style={PAGE}>
      <div className="flex h-[35px] flex-none items-center gap-2 border-b border-[#e2e2e2] bg-[#f8f8f8] pl-3 pr-1 dark:border-[#2b2b2b] dark:bg-[#181818] touch:h-[44px]">
        <FileMark path={path} />
        <h3 className="min-w-0 flex-1 truncate">Preview: {name}</h3>
        <ToolButton glyph="close" label="Close the preview" size={13} onClick={onClose} />
      </div>
      <div className="scroll flex min-h-0 flex-1 flex-col items-center px-6 py-7 phone:px-4 phone:py-5">
        <div className="my-auto flex w-full justify-center"><View /></div>
      </div>
      <p className="flex-none border-t border-[#e2e2e2] px-4 py-2 text-xs leading-[1.45] text-label-2 dark:border-[#2b2b2b]">{note}</p>
    </section>
  );
}
