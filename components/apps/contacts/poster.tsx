"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { Glyph, Monogram, type GlyphName } from "../../icons/glyphs";
import type { Grade } from "./colors";

const { profile } = site;
const names = profile.name.trim().split(/\s+/);
const family = names.length > 1 ? names.pop()! : "";
const given = names.join(" ");
const PHOTO = "/media/portraits/portrait-poster.webp";

/** From SafeTrack: the button a child holds for help, and the zones around home. */
const CODE = "useEffect(()=>{progress.stopAnimation();if(!running){progress.setValue(0);return;}if(reduceMotion){progress.setValue(1);return;}const animation=Animated.timing(progress,{toValue:1,duration:durationMs,easing:Easing.linear});animation.start();return()=>animation.stop();},[running,durationMs]);v_distance:=public.distance_meters(v_location.latitude,v_location.longitude,v_zone.latitude,v_zone.longitude);v_inside:=case when v_previous='entry'then v_distance<=v_zone.radius_meters+v_slack else v_distance<=v_zone.radius_meters end;";
const NIGHT = "#0e151b";

/** The same photo, typed out: every character takes the color of the spot it covers. */
function Typed() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const photo = new window.Image();
    let gone = false;
    const draw = () => {
      const size = el.clientWidth;
      if (gone || !size || !photo.naturalWidth) return;
      const sharp = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      const [cw, ch] = [size / 96, size / 60];
      const small = document.createElement("canvas");
      [small.width, small.height] = [96, 60];
      const from = small.getContext("2d", { willReadFrequently: true })!;
      from.imageSmoothingQuality = "high";
      from.drawImage(photo, 0, 0, 96, 60);
      const { data } = from.getImageData(0, 0, 96, 60);
      el.width = el.height = Math.round(size * sharp);
      const pen = el.getContext("2d")!;
      pen.scale(sharp, sharp);
      pen.font = `700 ${ch * 1.12}px ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      for (let y = 0, n = 0; y < 60; y++) {
        for (let x = 0; x < 96; x++, n++) {
          const i = (y * 96 + x) * 4;
          if (data[i + 3] < 110) continue;
          pen.fillStyle = NIGHT;
          pen.fillRect(x * cw - 0.3, y * ch - 0.3, cw + 0.6, ch + 0.6);
          const light = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
          // Dark hair and cloth still need ink, so shadows are lifted toward a cool gray.
          const lift = Math.max(0, 0.34 - light) * 1.05;
          const gain = 1.5;
          const mix = [70, 104, 120].map((cool, c) => Math.min(255, Math.round(data[i + c] * gain * (1 - lift) + cool * lift * 2)));
          pen.fillStyle = `rgb(${mix.join(" ")})`;
          pen.fillText(CODE[n % CODE.length], (x + 0.5) * cw, (y + 0.52) * ch);
        }
      }
    };
    photo.onload = draw;
    photo.src = PHOTO;
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => {
      gone = true;
      watch.disconnect();
    };
  }, []);
  return <canvas ref={canvas} aria-hidden="true" className="block size-full" />;
}

/** Hours, minutes, seconds and frames since the window opened. */
function Timecode() {
  const text = useRef<HTMLSpanElement>(null);
  const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const start = performance.now();
    const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
    const timer = window.setInterval(() => {
      const s = (performance.now() - start) / 1000;
      if (text.current) text.current.textContent = `00:${two(s / 60)}:${two(s % 60)}:${two((s % 1) * 24)}`;
    }, 1000 / 12);
    return () => window.clearInterval(timer);
  }, [calm]);
  return <span ref={text}>00:00:00:00</span>;
}

const QUICK: { app: "mail" | "messages" | "blueprint"; glyph: GlyphName; label: string }[] = [
  { app: "mail", glyph: "mail", label: "Write" },
  { app: "messages", glyph: "assistant", label: "Ask" },
  { app: "blueprint", glyph: "layout", label: "Plan" },
];

function Name({ beside, outline }: { beside: boolean; outline?: boolean }) {
  const word = family || given;
  return (
    <span aria-hidden={outline} className="absolute inset-x-0 block text-center" style={{ bottom: beside ? "calc(97 * var(--u))" : "calc(min(100cqw, 420px) - 74px)" }}>
      <span className={`block font-semibold leading-none tracking-[-0.01em] ${beside ? "text-[length:calc(7.2*var(--u))]" : "text-[21px]"}`}>{family ? given : ""}</span>
      <span
        className="mt-[1.5cqw] block origin-top scale-y-[1.5] whitespace-nowrap font-extrabold leading-[0.95] tracking-[-0.045em]"
        style={{ fontSize: `min(${(86 / (0.655 * Math.max(4, word.length))).toFixed(1)} * ${beside ? "var(--u)" : "1cqw"}, 108px)`, marginBottom: "0.3em", ...(outline ? { color: NIGHT, WebkitTextStroke: "2.6px #7fd6b4", paintOrder: "stroke fill" } : {}) }}
      >
        {word}
      </span>
    </span>
  );
}

/** The Cebu bridge, a little out of focus, the way a lens sees it behind a face. */
function Scene({ grade, arrives }: { grade: Grade; arrives?: boolean }) {
  return (
    <span aria-hidden="true" className={`absolute inset-0 overflow-hidden ${arrives ? "ink-spreads" : ""}`}>
      <span className="scene-drifts absolute -inset-[5%]">
        <Image src={`/wallpapers/bridge-${grade.scene}.webp`} alt="" fill priority sizes="1200px" className="object-cover object-[2%_50%]" style={{ filter: `blur(1.6px) ${grade.filter}` }} draggable={false} />
      </span>
      <span className="absolute inset-0" style={{ background: grade.wash }} />
    </span>
  );
}

/**
 * One portrait, two jobs. Left of the handle Glyka is typed in code, right of
 * it Glyka is in the viewfinder.
 */
export function Poster({ grade, was, beside, low }: { grade: Grade; was: Grade; beside: boolean; low: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const [at, setAt] = useState(50);
  const moved = useRef(false);
  const put = useCallback((value: number) => root.current?.style.setProperty("--at", `${value}%`), []);

  // On arrival the code types across, then settles in the middle.
  useEffect(() => {
    if (calm) return;
    let frame = 0;
    const start = performance.now() + 350;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1500));
      if (moved.current) return;
      put(t < 0.55 ? 100 * (1 - (1 - t / 0.55) ** 3) : 100 - 50 * (1 - (1 - (t - 0.55) / 0.45) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      put(50);
    };
  }, [calm, put]);

  const move = (value: number) => {
    const next = Math.round(Math.min(97, Math.max(3, value)));
    moved.current = true;
    put(next);
    setAt(next);
  };
  const drag = (e: PointerEvent) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.stopPropagation();
    const r = root.current!.getBoundingClientRect();
    move(((e.clientX - r.left) / r.width) * 100);
  };
  const keys = (e: KeyboardEvent) => {
    const to = { ArrowLeft: at - 5, ArrowDown: at - 5, ArrowRight: at + 5, ArrowUp: at + 5, Home: 3, End: 97 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    move(to);
  };

  const photo: CSSProperties = beside ? { width: "calc(108 * var(--u))", bottom: 0 } : { width: "min(100cqw, 420px)", bottom: -36 };
  const soft = beside && !low ? undefined : "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)";
  const place = "pointer-events-none absolute left-1/2 aspect-[880/879] max-w-none -translate-x-1/2";
  return (
    <div
      ref={root}
      data-drag
      className={`relative flex-none select-none overflow-hidden ${beside ? "w-[41%] max-w-[380px] [--u:min(1cqw,.66cqh)] [container-type:size]" : "@container mx-3 mt-1 h-[clamp(520px,146vw,600px)] rounded-[28px]"}`}
      style={{ background: NIGHT, color: "#fff8ea", "--at": "50%" } as CSSProperties}
    >
      <h2 className="sr-only">{profile.name}</h2>
      {/* Behind the camera */}
      {was !== grade && <Scene grade={was} />}
      <Scene key={grade.name} grade={grade} arrives={was !== grade} />
      <span aria-hidden="true">
        <Name beside={beside} />
      </span>
      {profile.portrait ? (
        <span className={place} style={{ ...photo, maskImage: soft }}>
          <Image src={PHOTO} alt={profile.portraitAlt} fill priority sizes="(min-width: 640px) 400px, 100vw" className="drop-shadow-[0_0_26px_rgb(0_0_0/.22)]" draggable={false} />
        </span>
      ) : (
        <span className="grid h-full place-items-center">
          <Monogram size={64} />
        </span>
      )}
      <span aria-hidden="true" className="finder absolute inset-x-[14px] bottom-[112px] top-[50px] text-current" />
      <span className="absolute right-[26px] top-[62px] text-right leading-tight">
        <span className="block text-[17px] font-semibold tracking-[-0.01em]">Video editor</span>
        <span aria-hidden="true" className="tnum mt-1 flex items-center justify-end gap-1.5 text-sm">
          <span className="rec-dot size-[8px] rounded-full bg-[#ff4b3e]" />
          <Timecode />
        </span>
      </span>

      {/* In the editor */}
      <div className="absolute inset-0 text-[#d7e4ea]" style={{ background: NIGHT, clipPath: "inset(0 calc(100% - var(--at)) 0 0)" }}>
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[34px] border-r border-white/10 pt-[50px] text-right font-mono text-[11px] leading-[19px] text-[#5d7280]">
          {Array.from({ length: 48 }, (_, i) => (
            <span key={i} className="block pr-[7px]">{i + 1}</span>
          ))}
        </span>
        <Name beside={beside} outline />
        <span className="absolute left-[46px] top-[62px] leading-tight">
          <span className="block text-[17px] font-semibold tracking-[-0.01em]">Developer</span>
          <span aria-hidden="true" className="mt-1 block font-mono text-[12.5px] text-[#7fd6b4]">
            glyka.tsx<span className="caret-blink ml-[3px] inline-block h-[13px] w-[7px] translate-y-[2px] bg-[#7fd6b4]" />
          </span>
        </span>
        {profile.portrait && (
          <span className={place} style={{ ...photo, maskImage: soft }}>
            <Typed />
          </span>
        )}
      </div>

      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[150px] bg-gradient-to-t from-black/80 via-black/45 to-transparent" />
      <button
        type="button"
        role="slider"
        aria-label="Slide between developer and video editor"
        aria-valuemin={3}
        aria-valuemax={97}
        aria-valuenow={at}
        aria-valuetext={`${at}% developer, ${100 - at}% video editor`}
        onPointerDown={drag}
        onPointerMove={drag}
        onKeyDown={keys}
        className="group absolute bottom-[112px] top-0 w-[44px] -translate-x-1/2 cursor-ew-resize touch-pan-y outline-none"
        style={{ left: "var(--at)" }}
      >
        <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-white" />
        <span className="absolute left-1/2 top-[68%] grid h-[38px] w-[38px] -translate-x-1/2 -translate-y-1/2 grid-flow-col place-content-center gap-[3px] rounded-full bg-white text-[#14202a] shadow-[0_3px_12px_rgb(0_0_0/.4)] ring-offset-2 transition-transform group-hover:scale-110 group-focus-visible:ring-[3px] group-focus-visible:ring-accent group-active:scale-95">
          <Glyph name="left" size={13} />
          <Glyph name="right" size={13} />
        </span>
      </button>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-5 pb-[16px]">
        {QUICK.map((q) => (
          <button key={q.app} type="button" onClick={(e) => openApp(q.app, undefined, e.currentTarget)} className="group pointer-events-auto grid justify-items-center gap-1 text-sm font-medium text-white">
            <span className="grid size-[46px] place-items-center rounded-full bg-white text-[#14202a] shadow-[0_4px_12px_rgb(0_0_0/.3)] transition-transform duration-300 group-hover:scale-[1.07] group-active:scale-95">
              <Glyph name={q.glyph} size={21} />
            </span>
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
}
