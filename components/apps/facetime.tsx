"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { Todo } from "../ui/bits";

const { profile } = site;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** One full-bleed picture with the call controls floating over it. */
export default function FaceTime() {
  const { id, setTitle, shell } = useWindow();
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState({ at: 0, of: 0 });
  const [failed, setFailed] = useState(false);
  const has = Boolean(profile.introVideo) && !failed;

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setFailed(true));
    else v.pause();
  };

  useEffect(() => setTitle("FaceTime"), [setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "Video",
        items: [
          { label: playing ? "Pause" : "Play", disabled: !has, run: toggle },
          { label: muted ? "Unmute" : "Mute", disabled: !has, run: () => setMuted((m) => !m) },
          { label: "Full Screen", disabled: !has, run: () => void stage.current?.requestFullscreen?.() },
        ],
      },
    ],
    [playing, muted, has],
  );

  return (
    <div ref={stage} data-drag className="relative flex h-full flex-col overflow-hidden bg-[#121315] text-white">
      {has ? (
        <video
          ref={video}
          src={profile.introVideo}
          poster={profile.introVideoPoster || undefined}
          muted={muted}
          playsInline
          preload="metadata"
          onClick={toggle}
          onPlay={() => { setPlaying(true); setStarted(true); }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          onTimeUpdate={(e) => setTime({ at: e.currentTarget.currentTime, of: e.currentTarget.duration || 0 })}
          onLoadedMetadata={(e) => setTime({ at: 0, of: e.currentTarget.duration || 0 })}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <span className="absolute left-1/2 top-[43%] w-[min(38%,200px)] min-w-[140px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[#2a2c30] [aspect-ratio:1]">
          <Image src={profile.portrait} alt={profile.portraitAlt} fill sizes="200px" className="object-cover object-top" priority />
        </span>
      )}
      {has && <div aria-hidden="true" className={`pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(0_0_0/.5),transparent_26%,transparent_58%,rgb(0_0_0/.72))] transition-opacity duration-200 ${playing ? "opacity-60" : ""}`} />}

      <div data-drag className="lights-gap relative flex h-[52px] flex-none items-center justify-between pr-4 phone:h-[64px]">
        <div>
          <h2 className="text-base font-semibold leading-tight">{profile.name}</h2>
          <p className="tnum text-xs text-white/85">{has ? (started ? `${clock(time.at)} of ${clock(time.of)}` : "Video introduction") : profile.role}</p>
        </div>
      </div>

      {has && !started && (
        <button type="button" onClick={toggle} aria-label="Play the introduction" className="absolute left-1/2 top-1/2 grid size-[76px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-[#121315] outline-white hover:bg-white">
          <Glyph name="play" size={34} />
        </button>
      )}

      <div className="relative mt-auto space-y-3 p-4 phone:pb-8">
        {SHOW_TODO && (
          <div className="flex flex-wrap justify-center gap-2 [&>span]:border-[#ffbe5c]/70 [&>span]:bg-black/70 [&>span]:text-[#ffbe5c]">
            {!profile.introVideo && <Todo file="content/profile.ts">Intro video, 30 to 60 seconds, as introVideo</Todo>}
            {!profile.bookingUrl && <Todo file="content/profile.ts">Booking link, as bookingUrl</Todo>}
          </div>
        )}
        {failed && <p role="alert" className="text-center">The video did not load. You can still write or book a call.</p>}
        {has && started && (
          <input
            type="range"
            aria-label="Position"
            aria-valuetext={`${clock(time.at)} of ${clock(time.of)}`}
            min={0}
            max={time.of || 1}
            step={0.1}
            value={time.at}
            onChange={(e) => {
              if (video.current) video.current.currentTime = Number(e.target.value);
            }}
            style={{ ["--fill-to" as string]: `${(time.at / (time.of || 1)) * 100}%` }}
            className="w-full"
          />
        )}
        <div className="flex items-start justify-center gap-5">
          {has && <Round glyph={playing ? "pause" : "play"} label={playing ? "Pause" : "Play"} onClick={toggle} />}
          {has && <Round glyph={muted ? "mute" : "volume"} label={muted ? "Unmute" : "Mute"} onClick={() => setMuted((m) => !m)} />}
          {profile.bookingUrl && <Round glyph="calendar" label="Book a call" href={profile.bookingUrl} strong />}
          <Round glyph="mail" label="Write" onClick={(e) => openApp("mail", undefined, e.currentTarget)} strong={!profile.bookingUrl} />
          {has && shell !== "phone" && <Round glyph="expand" label="Full screen" onClick={() => (document.fullscreenElement ? void document.exitFullscreen() : void stage.current?.requestFullscreen?.())} />}
        </div>
      </div>
    </div>
  );
}

function Round({ glyph, label, onClick, href, strong }: { glyph: GlyphName; label: string; onClick?: (e: React.MouseEvent<HTMLElement>) => void; href?: string; strong?: boolean }) {
  const look = `grid size-[48px] place-items-center rounded-full outline-white ${strong ? "bg-[#1c7d3a] hover:brightness-110" : "bg-[#3a3c41]/92 hover:bg-[#4a4c52]"}`;
  const body = (
    <>
      <span className={look}>
        <Glyph name={glyph} size={22} />
      </span>
      <span className="mt-1 block text-xs">{label}</span>
    </>
  );
  const shape = "group block min-w-[64px] text-center [&>span:first-child]:mx-auto";
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={shape}>
      {body}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <button type="button" onClick={onClick} className={shape}>
      {body}
    </button>
  );
}
