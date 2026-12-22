"use client";

import { motion, useMotionValueEvent, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { EditClip, EditKind, EditTrack, VideoEdit } from "@/content/types";
import { track } from "@/lib/pointer";
import { rulerStep, timecode } from "@/lib/timecode";
import { Glyph, type GlyphName } from "../../icons/glyphs";
import { useSize } from "../../system/window-context";
import { Todo } from "../../ui/bits";
import type { Player } from "./player";

/** White text stays readable on every one of these. */
export const KINDS: Record<EditKind, { name: string; color: string; glyph: GlyphName; does: string }> = {
  cut: { name: "Cut", color: "#3a68a3", glyph: "cut", does: "Where and why the picture changes" },
  color: { name: "Color", color: "#855194", glyph: "color", does: "Correction and grade" },
  sound: { name: "Sound", color: "#27734f", glyph: "sound", does: "Music, voice and effects" },
  motion: { name: "Motion graphics", color: "#a1561a", glyph: "motion", does: "Titles and moving elements" },
};

const TRACKS: EditTrack[] = ["V2", "V1", "A1", "A2"];
const LABELS = 44;
const ROW = 38;
const RULER = 26;

const short = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}${s % 1 ? `.${Math.round((s % 1) * 10)}` : ""}`;

export function Timeline({ edit, player, picked, onPick }: { edit: VideoEdit; player: Player; picked: EditClip | null; onPick: (clip: EditClip) => void }) {
  const { time, length, seek, step, playing } = player;
  const scroller = useRef<HTMLDivElement>(null);
  const lane = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const { w } = useSize(scroller);
  const [zoom, setZoom] = useState(1);
  const width = Math.max(1, (w - LABELS - 12) * zoom);
  const scale = width / length;
  const x = useTransform(time, (t) => (t / length) * width);
  const gap = rulerStep(scale);
  const marks = Array.from({ length: Math.floor(length / gap) + 1 }, (_, i) => i * gap);

  // The slider reports its place without re-rendering sixty times a second.
  const report = (t: number) => {
    handle.current?.setAttribute("aria-valuenow", t.toFixed(2));
    handle.current?.setAttribute("aria-valuetext", timecode(t, edit.fps));
  };
  useMotionValueEvent(time, "change", (t) => {
    report(t);
    const view = scroller.current;
    if (!view || !playing || zoom === 1) return;
    const at = LABELS + (t / length) * width;
    if (at > view.scrollLeft + view.clientWidth - 40 || at < view.scrollLeft + LABELS) view.scrollLeft = at - LABELS - 60;
  });
  useEffect(() => report(time.get()));

  const at = (clientX: number) => (lane.current ? (clientX - lane.current.getBoundingClientRect().left) / scale : 0);
  const scrub = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    player.pause();
    seek(at(e.clientX));
    track(e.nativeEvent, (_, __, ev) => seek(at(ev.clientX)), () => {}, 0);
  };

  return (
    <section aria-label="Timeline" className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-[#202123]">
      <div className="flex h-[34px] flex-none items-center gap-3 px-3 touch:h-[46px]">
        <h2 className="min-w-0 truncate text-xs text-label-2">{edit.title || "Sequence"}</h2>
        <Time player={player} fps={edit.fps} className="text-[#6db3f8]" />
        <span className="flex-1" />
        <label className="flex items-center gap-2 text-xs text-label-2">
          Zoom
          <span className="w-[92px]">
            <input type="range" min={1} max={8} step={0.25} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-valuetext={`${zoom} times`} style={{ ["--fill-to" as string]: `${((zoom - 1) / 7) * 100}%` }} />
          </span>
        </label>
      </div>

      <div ref={scroller} className="scroll relative min-h-0 flex-1 border-t border-black/50">
        <div className="relative" style={{ width: LABELS + width + 12, height: RULER + ROW * TRACKS.length }}>
          {/* Ruler. Press anywhere on it to move the playhead. */}
          <div data-still onPointerDown={scrub} className="absolute top-0 cursor-ew-resize touch-none overflow-hidden border-b border-black/50 bg-[#26272a]" style={{ left: LABELS, width: width + 12, height: RULER }}>
            {marks.map((s) => (
              <span key={s} aria-hidden="true" className="tnum pointer-events-none absolute top-0 h-full border-l border-white/20 pl-1 text-[10.5px] leading-[18px] text-label-2" style={{ left: s * scale }}>
                {(length - s) * scale > 26 && short(s)}
              </span>
            ))}
          </div>

          {TRACKS.map((name, row) => (
            <div key={name} className="absolute inset-x-0 border-b border-black/40" style={{ top: RULER + row * ROW, height: ROW, background: name.startsWith("A") ? "#1b1c1e" : "#1f2022" }}>
              <span className="sticky left-0 z-10 grid h-full place-items-center border-r border-black/50 bg-[#26272a] text-xs text-label-2" style={{ width: LABELS }}>
                {name}
              </span>
            </div>
          ))}

          <div ref={lane} className="absolute" style={{ left: LABELS, top: RULER, width, height: ROW * TRACKS.length }}>
            <div data-still onPointerDown={scrub} className="absolute inset-0 touch-none" />
            {edit.clips.map((clip) => {
              const kind = KINDS[clip.kind];
              const on = clip === picked;
              return (
                <button
                  key={`${clip.track}-${clip.start}`}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${clip.label}. ${kind.name}, ${short(clip.start)} to ${short(clip.end)}, track ${clip.track}`}
                  onClick={() => onPick(clip)}
                  className={`absolute flex items-center gap-1.5 overflow-hidden rounded-[4px] px-1.5 text-left text-xs text-white outline-offset-1 hover:brightness-110 ${on ? "z-[1] ring-2 ring-white" : "ring-1 ring-inset ring-black/35"}`}
                  style={{ left: clip.start * scale + 0.5, width: Math.max(9, (clip.end - clip.start) * scale - 1), top: TRACKS.indexOf(clip.track) * ROW + 3, height: ROW - 7, background: kind.color }}
                >
                  {(clip.end - clip.start) * scale > 34 && <Glyph name={kind.glyph} size={13} />}
                  <span className="truncate">{clip.label}</span>
                </button>
              );
            })}
            {!edit.clips.length && (
              <p className="pointer-events-none absolute inset-0 grid place-items-center">
                <Todo file="content/media.ts">Add clips to explain the cuts, color, sound and motion</Todo>
              </p>
            )}
          </div>

          <motion.div className="pointer-events-none absolute top-0 z-20 h-full" style={{ left: LABELS, x }}>
            <div
              ref={handle}
              role="slider"
              tabIndex={0}
              aria-label="Playhead"
              aria-valuemin={0}
              aria-valuemax={Number(length.toFixed(2))}
              aria-valuenow={0}
              onPointerDown={scrub}
              onKeyDown={(e) => {
                const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                if (by) step(e.shiftKey ? by * 5 : by);
                else if (e.key === "Home") seek(0);
                else if (e.key === "End") seek(length);
                else return;
                e.preventDefault();
                e.stopPropagation();
              }}
              className="pointer-events-auto absolute -left-[8px] top-0 grid h-[24px] w-[16px] cursor-ew-resize touch-none place-items-start justify-center rounded-[3px] touch:-left-[14px] touch:w-[28px]"
            >
              <svg width="13" height="17" viewBox="0 0 13 17" aria-hidden="true">
                <path d="M1.5.5h10a1 1 0 0 1 1 1V9l-6 7-6-7V1.5a1 1 0 0 1 1-1Z" fill="#4aa3ff" />
              </svg>
            </div>
            <span aria-hidden="true" className="absolute -left-[0.5px] top-[14px] h-[calc(100%-14px)] w-px bg-[#4aa3ff]" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** The current timecode, kept in step with the picture. */
export function Time({ player, fps, className = "" }: { player: Player; fps: number; className?: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const write = (t: number) => {
    if (text.current) text.current.textContent = timecode(t, fps);
  };
  useMotionValueEvent(player.time, "change", write);
  useEffect(() => write(player.time.get()));
  return <span ref={text} className={`tnum font-mono text-sm ${className}`} />;
}
