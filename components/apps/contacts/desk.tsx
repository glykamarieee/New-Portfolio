"use client";

import Image from "next/image";
import { openApp } from "@/lib/actions";
import { daylight, sunAt } from "@/lib/cities";
import { site } from "@/lib/content";
import { useNow } from "@/lib/hooks";
import { Glyph } from "../../icons/glyphs";
import { CopyIcon } from "../../ui/bits";
import { Postmark, Stamp } from "../mail/stamps";
import type { Color } from "./colors";

const { profile } = site;
const inZone = (options: Intl.DateTimeFormatOptions, at: number) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: profile.timeZone }).format(at);

/** An envelope that already has the address on it. Pointing at it lifts the letter out. */
export function Envelope({ color }: { color: Color }) {
  const now = useNow(60_000);
  return (
    <div className="group relative pt-[30px] text-[#1c2126]">
      <button
        type="button"
        onClick={(e) => openApp("mail", undefined, e.currentTarget)}
        className="absolute inset-x-[18px] top-0 h-[84px] rounded-t-[5px] bg-white text-left shadow-[0_0_0_0.5px_rgb(0_0_0/.12),0_2px_8px_rgb(0_0_0/.12)] transition-transform duration-300 ease-out-soft group-hover:-translate-y-[9px] group-focus-within:-translate-y-[9px]"
      >
        <span className="absolute inset-x-4 top-[7px] flex items-center justify-between text-sm">
          <span>Hi {profile.firstName},</span>
          <span className="flex items-center gap-1.5 font-medium text-[#0a58c9]">
            <Glyph name="compose" size={14} /> Write the rest
          </span>
        </span>
      </button>
      <div
        className="relative rounded-[6px] p-[7px] shadow-[0_0_0_0.5px_rgb(0_0_0/.14),0_10px_22px_-8px_rgb(0_0_0/.35)] transition-[background] duration-500"
        style={{ background: `repeating-linear-gradient(115deg, ${color.paper} 0 13px, #fbf9f3 13px 22px, #c9ccc9 22px 35px, #fbf9f3 35px 44px)` }}
      >
        <div className="relative min-h-[118px] rounded-[2px] bg-[#fbf9f3] py-3.5 pl-4 pr-[92px] phone:pr-[72px]">
          <span className="block text-sm text-[#5d646b]">To</span>
          <span className="block text-base font-semibold leading-snug">{profile.name}</span>
          <span className="block text-sm text-[#5d646b]">
            {profile.city}, {profile.country}
          </span>
          <span className="mt-1.5 flex items-center gap-1 phone:-mr-[60px] phone:mt-2.5 [&_button]:text-[#4a5158] [&_button:hover]:bg-black/5 [&_button:hover]:text-black">
            <a href={`mailto:${profile.email}`} className="min-w-0 break-all text-base text-[#0a58c9] underline decoration-[#0a58c9]/30 underline-offset-[3px] hover:decoration-current">
              {profile.email}
            </a>
            <CopyIcon text={profile.email} label="Copy email address" />
          </span>
          <span className="absolute right-3 top-3 rotate-[2.5deg] phone:right-2.5 phone:top-2.5 phone:[&_svg]:h-auto phone:[&_svg]:w-[52px]">
            <Stamp id="bridge" width={64} />
          </span>
          <Postmark date={inZone({ month: "short", day: "numeric" }, now)} className="pointer-events-none absolute right-[44px] top-[42px] -rotate-[11deg] opacity-55 mix-blend-multiply phone:hidden" />
        </div>
      </div>
    </div>
  );
}

/** The bridge at home, by day or by night, with the time there now. */
export function HomeWindow() {
  const now = useNow(10_000);
  const day = daylight(profile.latitude, profile.longitude, sunAt(now)) > 0;
  const [time, half] = inZone({ hour: "numeric", minute: "2-digit" }, now).split(/\s/);
  return (
    <button
      type="button"
      onClick={(e) => openApp("findmy", undefined, e.currentTarget)}
      className="group relative block h-[172px] w-full overflow-hidden rounded-[16px] text-left text-white transition-transform active:scale-[0.985]"
    >
      <Image src={`/wallpapers/bridge-${day ? "day" : "night"}-small.webp`} alt="" fill sizes="280px" className="object-cover object-[16%_50%] transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.09]" draggable={false} />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(transparent_22%,rgb(8_18_28/.78)_82%)]" />
      <span className="absolute inset-x-4 bottom-3">
        <span className="tnum block text-[34px] font-semibold leading-none tracking-[-0.035em]">
          {time}
          <span className="ml-1 text-[15px] font-medium tracking-normal">{half}</span>
        </span>
        <span className="mt-1.5 flex items-end justify-between gap-2 text-sm leading-tight">
          <span>
            {inZone({ weekday: "long" }, now)} in {profile.city}
          </span>
          <Glyph name="pin" size={17} className="flex-none" />
        </span>
      </span>
      <span className="sr-only">Show on the map</span>
    </button>
  );
}

/** A shop sign on a nail. It swings when touched and opens the project planner. */
export function Sign({ color, text }: { color: Color; text: string }) {
  return (
    <button
      type="button"
      onClick={(e) => openApp("blueprint", undefined, e.currentTarget)}
      className="group relative block h-[172px] w-full overflow-hidden rounded-[16px] bg-[#e9e4da] text-left dark:bg-[#35332f]"
      style={{ backgroundImage: "repeating-linear-gradient(90deg, rgb(0 0 0 / .09) 0 1px, transparent 1px 38px)" }}
    >
      <span className="shop-sign absolute inset-x-[15px] top-[15px] block">
        <svg viewBox="0 0 180 34" preserveAspectRatio="none" aria-hidden="true" className="block h-[34px] w-full text-[#6d655a] dark:text-[#b5ab9b]">
          <path d="M22 34 90 4l68 30" fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          className="relative block rounded-[9px] px-3 pb-3 pt-3.5 text-center shadow-[0_9px_14px_-5px_rgb(0_0_0/.42),inset_0_1px_0_rgb(255_255_255/.22)] transition-[background,color] duration-500"
          style={{ background: color.paper, color: color.ink }}
        >
          <span aria-hidden="true" className="absolute inset-[4px] rounded-[6px] border border-current opacity-35" />
          <span className="block text-[19px] font-bold leading-[1.12] tracking-[-0.025em] text-balance">{text}</span>
          <span className="mt-2 flex items-center justify-center gap-1 text-sm">
            Plan yours <Glyph name="right" size={12} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
      </span>
      <span aria-hidden="true" className="absolute left-1/2 top-[13px] size-[11px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#a8a49b_45%,#5e5a52)] shadow-[0_2px_3px_rgb(0_0_0/.35)]" />
    </button>
  );
}
