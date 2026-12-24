"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from "react";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { Glyph } from "../../icons/glyphs";
import { FACES } from "./faces";

const COUNT = FACES.length;
const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT;
const PEEK = 23;
const COLUMNS = 4;

/** A desk card file. Turn a knob, pull a tab, swipe or scroll, and the cards flip over the rail. */
export function CardFile() {
  const calm = useCalm();
  const [front, setFront] = useState(0);
  /** Cards on their way down over the rail, or back up. */
  const [turning, setTurning] = useState<Record<number, "down" | "up">>({});
  const timer = useRef(0);
  const now = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const rolled = useRef({ sum: 0, at: 0 });
  useEffect(() => () => window.clearInterval(timer.current), []);

  const step = (way: 1 | -1) => {
    const card = way > 0 ? now.current : mod(now.current - 1);
    now.current = mod(now.current + way);
    if (!calm) setTurning((t) => ({ ...t, [card]: way > 0 ? "down" : "up" }));
    setFront(now.current);
    play("tick");
  };
  /** Riffles there one card at a time, the short way round. */
  const turnTo = (card: number) => {
    window.clearInterval(timer.current);
    const ahead = mod(card - now.current);
    if (!ahead) return;
    const way = ahead <= COUNT / 2 ? 1 : -1;
    step(way);
    timer.current = window.setInterval(() => {
      if (now.current === card) window.clearInterval(timer.current);
      else step(way);
    }, 115);
  };
  const by = (way: 1 | -1) => {
    window.clearInterval(timer.current);
    step(way);
  };

  const keys = (e: KeyboardEvent) => {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key] as 1 | -1 | undefined;
    if (!way) return;
    e.preventDefault();
    by(way);
  };
  const wheel = (e: WheelEvent) => {
    const pane = e.currentTarget.closest(".scroll");
    if (pane && pane.scrollHeight > pane.clientHeight + 4) return;
    const r = rolled.current;
    if (e.timeStamp - r.at > 220) r.sum = 0;
    r.at = e.timeStamp;
    r.sum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(r.sum) < 60) return;
    by(r.sum > 0 ? 1 : -1);
    r.sum = 0;
  };
  const lift = (e: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from || e.pointerType === "mouse") return;
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) by(dx < 0 ? 1 : -1);
  };

  return (
    <section aria-label="Card file" onKeyDown={keys} onWheel={wheel} onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })} onPointerUp={lift} className="@container relative touch-pan-y select-none">
      <div className="relative mx-[26px] phone:mx-[14px]" style={{ paddingTop: (COUNT - 1) * PEEK + 30 }}>
        <div className="relative aspect-[1.62] min-h-[238px] w-full">
          {FACES.map((face, i) => {
            const back = mod(i - front);
            const live = back === 0;
            return (
              <div
                key={face.tab}
                className={turning[i] === "down" ? "card-down absolute inset-0" : turning[i] === "up" ? "card-up absolute inset-0" : "absolute inset-0"}
                onAnimationEnd={(e) => {
                  if (e.target !== e.currentTarget) return;
                  setTurning((t) => Object.fromEntries(Object.entries(t).filter(([k]) => +k !== i)));
                }}
                style={{ zIndex: COUNT - back, transform: `translateY(${-back * PEEK}px) scale(${1 - back * 0.012})`, transition: calm || turning[i] ? undefined : "transform .32s cubic-bezier(.25,.8,.3,1)", color: face.ink }}
              >
                <button
                  type="button"
                  aria-label={`${face.tab} card`}
                  aria-pressed={live}
                  onClick={() => turnTo(i)}
                  className="absolute -top-[23px] h-[32px] rounded-t-[8px] px-0.5 pb-[9px] text-center text-sm phone:text-[13px] font-semibold leading-none shadow-[inset_0_1px_0_rgb(255_255_255/.35),0_-1px_4px_rgb(0_0_0/.16)] transition-transform hover:-translate-y-[3px]"
                  style={{ background: face.paper, left: `${3 + (i % COLUMNS) * 23.6}%`, width: "23%" }}
                >
                  <span className="block truncate">{face.tab}</span>
                </button>
                <div
                  inert={!live}
                  className="@container absolute inset-0 overflow-hidden rounded-[11px] shadow-[inset_0_1px_0_rgb(255_255_255/.35),0_-1px_5px_rgb(0_0_0/.2)]"
                  style={{ background: face.paper }}
                >
                  {(live || turning[i] || back <= 1 || back === COUNT - 1) && face.body}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* The rail the cards are clipped to, with a knob at each end. */}
      <div className="relative z-20 -mt-[30px] flex items-center">
        <Knob way={-1} turn={by} label="Previous card" at={front} />
        <span aria-hidden="true" className="relative h-[20px] flex-1 bg-[linear-gradient(#8b9197,#f3f5f6_28%,#aeb4b9_52%,#5d646a)] shadow-[0_6px_10px_-3px_rgb(0_0_0/.45)]" />
        <Knob way={1} turn={by} label="Next card" at={front} />
      </div>
      <span aria-hidden="true" className="mx-auto -mt-[19px] block h-[30px] w-[74%] bg-[linear-gradient(#2c3136,#15181b)] [clip-path:polygon(6%_0,94%_0,100%_100%,0_100%)]" />
      <span aria-hidden="true" className="mx-auto block h-[9px] w-[82%] rounded-[3px] bg-[linear-gradient(#3d444a,#1c2023)] shadow-[0_14px_20px_-6px_rgb(0_0_0/.5)]" />
      <span className="sr-only" aria-live="polite">{FACES[front].tab}</span>
    </section>
  );
}

function Knob({ way, turn, label, at }: { way: 1 | -1; turn: (way: 1 | -1) => void; label: string; at: number }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => turn(way)}
      className={`group relative grid h-[58px] w-[38px] flex-none place-items-center overflow-hidden bg-[#1f2428] text-white shadow-[0_8px_14px_-4px_rgb(0_0_0/.55)] ${way < 0 ? "rounded-l-[12px] rounded-r-[5px]" : "rounded-l-[5px] rounded-r-[12px]"}`}
    >
      <span aria-hidden="true" className="absolute inset-x-0 -inset-y-[12px] bg-[repeating-linear-gradient(#4a5258_0_2px,#171b1e_2px_6px)] transition-transform duration-200" style={{ transform: `translateY(${(at % 2) * 6}px)` }} />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/.65),transparent_35%,rgb(255_255_255/.16)_48%,transparent_62%,rgb(0_0_0/.7))]" />
      <span className="relative grid size-[24px] place-items-center rounded-full bg-[#12161a]/85 transition-transform group-hover:scale-110 group-active:scale-90">
        <Glyph name={way < 0 ? "left" : "right"} size={13} />
      </span>
    </button>
  );
}
