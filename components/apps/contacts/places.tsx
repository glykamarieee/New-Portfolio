"use client";

import Image from "next/image";
import { useMemo, type ReactNode } from "react";
import type { Social } from "@/content/types";
import { site } from "@/lib/content";
import { calendar, dayIn, FRESH, stepOf, type Activity } from "@/lib/github";
import { useNow } from "@/lib/hooks";
import { useJson } from "@/lib/use-json";
import { Brand, hasBrand } from "../../icons/brand";
import { Glyph } from "../../icons/glyphs";

const GREENS = ["#1d242c", "#0e4429", "#006d32", "#26a641", "#39d353"];
const WEEKS = 16;

/** The last weeks on GitHub, in GitHub's own squares. */
function Squares() {
  const { data } = useJson<Activity>("/api/github", FRESH);
  const today = dayIn(site.profile.timeZone, useNow(60_000));
  const weeks = useMemo(() => calendar(data?.days ?? {}, today, WEEKS), [data, today]);
  const most = Math.max(1, ...Object.values(data?.days ?? {}));
  return (
    <svg viewBox={`0 0 ${WEEKS * 12 - 2} 82`} aria-hidden="true" className="absolute inset-x-3.5 top-3.5 w-[calc(100%-28px)]">
      {weeks.flatMap((week, x) => week.map((d, y) => <rect key={d.date} x={x * 12} y={y * 12} width="10" height="10" rx="2.4" fill={GREENS[stepOf(d.count, most)]} className="transition-[fill] duration-500" />))}
    </svg>
  );
}

/** A portrait in the ring that marks a new story. */
function Story() {
  return (
    <span aria-hidden="true" className="absolute left-1/2 top-[13px] grid size-[88px] -translate-x-1/2 place-items-center">
      <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,#feda75,#fa7e1e,#d62976,#962fbf,#d62976,#fa7e1e,#feda75)] transition-transform duration-700 ease-out-soft group-hover:rotate-180" />
      <span className="absolute inset-[3px] rounded-full bg-white" />
      <span className="absolute inset-[6px] overflow-hidden rounded-full bg-[#dfe6e2]">
        <Image src="/media/portraits/portrait.webp" alt="" fill sizes="120px" className="scale-[1.35] object-cover object-[50%_30%]" draggable={false} />
      </span>
    </span>
  );
}

const FRAMES = [1, 1.35, 1.8, 2.35, 1];
/** One shot that pushes in, frame by frame. */
function Film() {
  return (
    <span aria-hidden="true" className="film absolute -left-3 top-[9px] flex -rotate-[4deg] gap-[5px] bg-[#0b0b0c] px-1 py-[11px] transition-transform duration-[900ms] ease-out-soft group-hover:-translate-x-[74px]">
      {FRAMES.map((zoom, i) => (
        <span key={i} className="relative block h-[68px] w-[86px] flex-none overflow-hidden rounded-[2px]">
          <Image src="/media/portraits/with-camera.webp" alt="" fill sizes="180px" className="object-cover object-[50%_22%]" style={{ transform: `scale(${zoom})`, transformOrigin: "36% 34%" }} draggable={false} />
        </span>
      ))}
    </span>
  );
}

/** The top of a profile: a cover and the picture that overlaps it. */
function Cover() {
  return (
    <span aria-hidden="true">
      <span className="absolute inset-x-0 top-0 h-[80px] overflow-hidden">
        <Image src="/wallpapers/bridge-night-small.webp" alt="" fill sizes="280px" className="object-cover object-[30%_62%] transition-transform duration-[1200ms] ease-out-soft group-hover:scale-110" draggable={false} />
      </span>
      <span className="absolute left-3.5 top-[34px] size-[72px] overflow-hidden rounded-full bg-[#e3aa2c] ring-[4px] ring-[#0a5fe0]">
        <Image src="/media/portraits/portrait-cut.webp" alt="" fill sizes="90px" className="object-cover object-top" draggable={false} />
      </span>
    </span>
  );
}

function Mark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <use href={`/brand/tech.svg#${name}`} width="24" height="24" />
    </svg>
  );
}

const LOOKS: Record<string, { tile: string; art: ReactNode; logo?: ReactNode }> = {
  GitHub: { tile: "bg-[#0d1117] text-white", art: <Squares />, logo: <Mark name="github" className="size-[22px]" /> },
  Instagram: { tile: "bg-[#fbeef0] text-[#26161c]", art: <Story /> },
  "Instagram, film": { tile: "bg-[#ffc93d] text-[#241a02]", art: <Film /> },
  Facebook: { tile: "bg-[#0a5fe0] text-white", art: <Cover /> },
};
const PLAIN = { tile: "bg-fill text-label", art: null, logo: undefined };

/** Where else to find Glyka. Every tile shows what is behind it. */
export function Place({ social }: { social: Social }) {
  const look = LOOKS[social.label] ?? PLAIN;
  const brand = social.label.split(",")[0];
  return (
    <a href={social.url} target="_blank" rel="noreferrer" className={`group relative block h-[164px] overflow-hidden rounded-[16px] transition-transform active:scale-[0.985] ${look.tile}`}>
      {look.art}
      <span className="absolute inset-x-3.5 bottom-3 flex items-center gap-2.5 phone:inset-x-2.5 phone:gap-2">
        {look.logo ?? (hasBrand(brand) ? <Brand name={brand} size={24} /> : <Glyph name="link" size={22} />)}
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate font-semibold phone:text-[14px]">{social.handle || social.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
          <span className="block truncate text-sm opacity-85">{social.label}</span>
        </span>
        <Glyph name="external" size={13} className="flex-none opacity-80 phone:hidden transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
