"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { site } from "@/lib/content";
import { useCalm, useNow } from "@/lib/hooks";
import type { Album, Photo } from "@/content/types";
import { Glyph } from "../../icons/glyphs";

const SECONDS = 7;
const FALLBACK = "#26323a";
const phones = (album: Album) => album.photos.filter((p) => p.height / p.width > 1.6);
const screens = (album: Album) => album.photos.filter((p) => p.width / p.height > 1.3);
/** True when dark letters are the ones that can be read on a color. */
const pale = (hex: string) => [1, 3, 5].reduce((sum, at, i) => sum + parseInt(hex.slice(at, at + 2), 16) * [0.299, 0.587, 0.114][i], 0) > 150;

/** A moving picture for every album, one after the other. */
export function Memories({ albums, onOpen, className = "" }: { albums: Album[]; onOpen?: (name: string) => void; className?: string }) {
  const calm = useCalm();
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const album = albums[at];
  const color = album.color ?? FALLBACK;
  const moving = playing && !calm;
  const ink = pale(color) ? "#16181b" : "#ffffff";
  const count = `${album.photos.length} ${album.photos.length === 1 ? "picture" : "pictures"}`;

  return (
    <section aria-label={albums.length > 1 ? "Albums in motion" : album.name} className={`relative isolate overflow-hidden ${className}`} style={{ color: ink, background: color }}>
      <AnimatePresence initial={false}>
        <motion.div key={album.name} aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: color }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.7 }}>
          <Scene album={album} moving={moving} />
          <span className="absolute inset-0" style={{ background: `linear-gradient(75deg, ${color} 8%, color-mix(in srgb, ${color} 70%, transparent) 30%, transparent 58%)` }} />
        </motion.div>
      </AnimatePresence>
      <div data-drag className="absolute inset-x-0 top-0 h-[52px]" />
      <div className="absolute inset-x-6 bottom-5 phone:inset-x-5 phone:bottom-4">
        <div className="max-w-[62%] phone:max-w-none">
          <h2 className="text-balance text-[38px] font-bold leading-[1.02] tracking-[-0.03em] phone:text-[32px]">{album.name}</h2>
          <p className="mt-1 text-base">
            {count}
            {onOpen && (
              <button type="button" onClick={() => onOpen(album.name)} className="ml-2.5 inline-flex min-h-[28px] items-center gap-0.5 font-medium underline decoration-current/40 underline-offset-[3px] hover:decoration-current touch:min-h-[44px]">
                Open album
              </button>
            )}
          </p>
        </div>
      </div>
      {albums.length > 1 && (
          <div className="absolute bottom-4 right-4 flex h-[36px] items-center gap-[3px] rounded-full bg-[#101214]/75 pl-3 pr-1 text-white phone:bottom-auto phone:right-3 phone:top-3 touch:h-[44px]">
            {albums.map((a, i) => (
              <button key={a.name} type="button" aria-label={`Show ${a.name}`} aria-current={i === at ? "true" : undefined} onClick={() => setAt(i)} className="group grid h-[28px] w-[24px] place-items-center touch:h-[44px]">
                <span className="block h-[4px] w-full overflow-hidden rounded-full bg-current/30 transition-[height] group-hover:h-[7px]">
                  {i === at && (
                    <span
                      key={`${at}-${calm}`}
                      className="block h-full origin-left rounded-full bg-current"
                      style={calm ? undefined : { animation: `fill-up ${SECONDS}s linear forwards`, animationPlayState: playing ? "running" : "paused" }}
                      onAnimationEnd={() => setAt((at + 1) % albums.length)}
                    />
                  )}
                </span>
              </button>
            ))}
            {!calm && (
              <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying((p) => !p)} className="ml-0.5 grid size-[28px] place-items-center rounded-full hover:bg-current/15 touch:size-[44px]">
                <Glyph name={playing ? "pause" : "play"} size={15} />
              </button>
            )}
          </div>
        )}
    </section>
  );
}

function Scene({ album, moving }: { album: Album; moving: boolean }): ReactNode {
  const wide = screens(album);
  const tall = phones(album);
  if (wide.length >= 2) return <Desks photos={wide} moving={moving} />;
  if (tall.length >= 3) return <Strip photos={tall} moving={moving} />;
  const [photo] = album.photos;
  if (photo.src === site.profile.portrait) return <Poster moving={moving} />;
  return /scenes|film|video/i.test(album.name) ? <Viewfinder photo={photo} moving={moving} /> : <Print photo={photo} moving={moving} />;
}

/** Phone screens on a belt that never ends. */
function Strip({ photos, moving }: { photos: Photo[]; moving: boolean }) {
  const step = 172;
  return (
    <div className="absolute left-[27%] top-[46%] -translate-y-1/2 rotate-[-11deg] phone:left-[4%] phone:top-[40%]">
      <div className="flex gap-[20px]" style={{ width: "max-content", animation: `belt ${photos.length * 6}s linear infinite`, animationPlayState: moving ? "running" : "paused", ["--far" as string]: `${-step * photos.length}px` }}>
        {[...photos, ...photos].map((p, i) => (
          <span key={i} className="relative block h-[330px] w-[152px] flex-none overflow-hidden rounded-[24px] border-[5px] border-[#0b0c0d] bg-[#0b0c0d] shadow-[0_24px_40px_-14px_rgb(0_0_0/.6)]" style={{ marginTop: i % 2 ? 46 : 0 }}>
            <Image src={p.src} alt="" fill sizes="180px" className="rounded-[18px] object-cover" draggable={false} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Computer screens laid out on a floor. */
function Desks({ photos, moving }: { photos: Photo[]; moving: boolean }) {
  const all = Array.from({ length: 8 }, (_, i) => photos[(i + Math.floor(i / 2)) % photos.length]);
  return (
    <div className="absolute left-[20%] top-[-88%] phone:left-[-34%] phone:top-[-70%]" style={{ perspective: 1500 }}>
      <div style={{ transform: "rotateX(46deg) rotateZ(-27deg)", transformStyle: "preserve-3d" }}>
        <motion.div className="grid w-[880px] grid-cols-2 gap-[22px] phone:w-[640px]" animate={{ y: moving ? -150 : -60 }} initial={{ y: 0 }} transition={{ duration: moving ? SECONDS * 2.4 : 0, ease: "linear" }}>
          {all.map((p, i) => (
            <span key={i} className="relative block aspect-[1.6] overflow-hidden rounded-[14px] bg-black/20 shadow-[-26px_34px_44px_-10px_rgb(0_0_0/.42),0_0_0_1px_rgb(0_0_0/.12)]" style={{ marginTop: i % 2 ? 60 : 0, marginBottom: i % 2 ? -60 : 0 }}>
              <Image src={p.src} alt="" fill sizes="440px" className="object-cover object-top" draggable={false} />
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function Poster({ moving }: { moving: boolean }) {
  return (
    <motion.div className="absolute bottom-[-24%] right-[3%] aspect-square h-[113%] phone:portrait:bottom-[-16%] phone:portrait:right-[-20%] phone:portrait:h-[98%]" initial={{ scale: 1, x: 14 }} animate={{ scale: moving ? 1.07 : 1, x: moving ? -10 : 0 }} transition={{ duration: moving ? SECONDS + 1 : 0, ease: "linear" }}>
      <Image src="/media/portraits/portrait-poster.webp" alt="" fill sizes="520px" className="object-contain" draggable={false} />
    </motion.div>
  );
}

/** What the camera sees while it is filming. */
function Viewfinder({ photo, moving }: { photo: Photo; moving: boolean }) {
  const now = useNow(1000);
  const two = (n: number) => String(n).padStart(2, "0");
  const time = now ? new Date(now) : null;
  const corner = "absolute size-[22px] border-white";
  return (
    <>
      <Image src={photo.src} alt="" fill sizes="800px" className="scale-110 object-cover opacity-55 blur-[14px]" draggable={false} />
      <div className="absolute right-[7%] top-1/2 h-[86%] -translate-y-1/2 overflow-hidden rounded-[6px] bg-black shadow-[0_20px_50px_-10px_rgb(0_0_0/.7)] phone:right-[-6%] phone:h-[80%]" style={{ aspectRatio: "1.02" }}>
        <motion.div className="absolute inset-0" initial={{ scale: 1.04 }} animate={{ scale: moving ? 1.16 : 1.04 }} transition={{ duration: moving ? SECONDS + 1 : 0, ease: "linear" }}>
          <Image src={photo.src} alt="" fill sizes="420px" className="object-cover object-[50%_42%]" draggable={false} />
        </motion.div>
        <i className={`${corner} left-[14px] top-[14px] border-l-2 border-t-2`} />
        <i className={`${corner} right-[14px] top-[14px] border-r-2 border-t-2`} />
        <i className={`${corner} bottom-[14px] left-[14px] border-b-2 border-l-2`} />
        <i className={`${corner} bottom-[14px] right-[14px] border-b-2 border-r-2`} />
        <span className="tnum absolute left-1/2 top-[13px] flex -translate-x-1/2 items-center gap-1.5 text-[11px] font-semibold text-white [text-shadow:0_1px_3px_rgb(0_0_0/.8)]">
          <i className="size-[8px] rounded-full bg-[#ff3b30]" style={moving ? { animation: "blink 1.6s steps(1) infinite" } : undefined} />
          {time ? `${two(time.getHours())}:${two(time.getMinutes())}:${two(time.getSeconds())}` : "00:00:00"}
        </span>
      </div>
    </>
  );
}

function Print({ photo, moving }: { photo: Photo; moving: boolean }) {
  return (
    <motion.div className="absolute right-[8%] top-1/2 h-[84%] -translate-y-1/2 bg-white p-[10px] pb-[30px] shadow-[0_22px_46px_-14px_rgb(0_0_0/.6)]" style={{ aspectRatio: `${photo.width} / ${photo.height}` }} initial={{ rotate: 5 }} animate={{ rotate: moving ? 1.5 : 3 }} transition={{ duration: moving ? SECONDS : 0, ease: "linear" }}>
      <span className="relative block size-full">
        <Image src={photo.src} alt="" fill sizes="420px" className="object-cover" draggable={false} />
      </span>
    </motion.div>
  );
}

/** A few pictures in a pile, the first one on top. */
export function Covers({ photos, size }: { photos: Photo[]; size: number }) {
  const pile = photos.slice(0, 3);
  return (
    <span aria-hidden="true" className="relative block flex-none" style={{ width: size, height: size }}>
      {pile.map((p, i) => (
        <span
          key={p.src}
          className="absolute inset-0 overflow-hidden rounded-[22%] bg-fill shadow-[0_0_0_1.5px_#fff,0_2px_5px_rgb(0_0_0/.35)] transition-transform duration-300 dark:shadow-[0_0_0_1.5px_#e9eaec,0_2px_5px_rgb(0_0_0/.5)]"
          style={{ zIndex: 3 - i, transform: `translate(${i * 9}%, ${i * -5}%) rotate(${[0, 9, 17][i]}deg) scale(${1 - i * 0.07})` }}
        >
          <Image src={p.src} alt="" fill sizes={`${size * 2}px`} className="object-cover object-top" draggable={false} />
        </span>
      ))}
    </span>
  );
}
