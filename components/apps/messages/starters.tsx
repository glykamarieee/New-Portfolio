import Image from "next/image";
import type { ReactNode } from "react";
import { site } from "@/lib/content";
import { Portrait } from "../../ui/portrait";

const { assistant, profile } = site;
const shot = (slug: string, at = 0) => site.projects.find((p) => p.slug === slug)?.images[at]?.src ?? "";
const [home, watch, dispenser] = [shot("safetrack"), shot("safetrack-watch"), shot("restocksense")];

const ease = "transition-transform duration-500 ease-out";

function Watch({ size, className = "" }: { size: number; className?: string }) {
  return (
    <span className={`absolute block rounded-full bg-[#0c0f0e] p-[4px] shadow-[inset_0_0_0_1px_rgb(255_255_255/.25),0_6px_14px_-4px_rgb(0_0_0/.6)] ${className}`} style={{ width: size, height: size }}>
      {watch && <Image src={watch} alt="" width={size} height={size} className="size-full rounded-full" />}
    </span>
  );
}

/** Three tracks of a timeline, the way the edits in Premiere Pro are laid out. */
const TRACKS: [left: number, width: number, color: string][][] = [
  [[6, 20, "#b28cf0"], [28, 30, "#b28cf0"], [70, 22, "#b28cf0"]],
  [[0, 24, "#57a0e8"], [25, 33, "#57a0e8"], [59, 18, "#57a0e8"], [78, 22, "#57a0e8"]],
  [[0, 58, "#3fb98a"], [59, 41, "#3fb98a"]],
];

const pictures: Record<string, ReactNode> = {
  work: (
    <span className="absolute inset-0 bg-[#cfe0d3] dark:bg-[#24382d]">
      <span className={`absolute left-[27%] top-[17px] block w-[150px] overflow-hidden rounded-[7px] bg-white shadow-[0_0_0_.5px_rgb(0_0_0/.2),0_10px_20px_-6px_rgb(0_0_0/.4)] ${ease} group-hover:-translate-y-1`}>
        {dispenser && <Image src={dispenser} alt="" width={150} height={94} className="block h-auto w-full" />}
      </span>
      <span className={`absolute left-[10%] top-[22px] block w-[52px] -rotate-[7deg] rounded-[10px] bg-[#0c0f0e] p-[2px] shadow-[0_0_0_.5px_rgb(255_255_255/.25),0_8px_16px_-4px_rgb(0_0_0/.5)] ${ease} group-hover:-translate-y-2`}>
        {home && <Image src={home} alt="" width={96} height={208} className="block h-auto w-full rounded-[8px]" />}
      </span>
      <Watch size={54} className={`right-[7%] top-[44px] ${ease} group-hover:-translate-y-1.5`} />
    </span>
  ),
  watch: (
    <span className="absolute inset-0 bg-[#0d2a1e]">
      <span className="absolute left-1/2 top-1/2 size-0">
        {[0, 1, 2].map((i) => <i key={i} className="sos-ring absolute -left-[37px] -top-[37px] block size-[74px] rounded-full border-[1.5px] border-[#ff6a5e]" style={{ animationDelay: `${i * 0.9}s` }} />)}
        <Watch size={74} className="-left-[37px] -top-[37px]" />
      </span>
    </span>
  ),
  video: (
    <span className="absolute inset-0 bg-[#1b1b20]">
      <span className="absolute inset-x-0 top-0 h-[17px] bg-[repeating-linear-gradient(90deg,rgb(255_255_255/.32)_0_1px,transparent_1px_12px)] [background-position:0_100%] [background-repeat:repeat-x] [background-size:100%_6px]" />
      {TRACKS.map((clips, t) => (
        <span key={t} className="absolute inset-x-2.5 h-[19px]" style={{ top: 23 + t * 22 }}>
          {clips.map(([left, width, color], i) => (
            <i key={i} className="absolute inset-y-0 rounded-[3px] shadow-[inset_0_1px_0_rgb(255_255_255/.35),inset_0_0_0_.5px_rgb(0_0_0/.4)]" style={{ left: `${left}%`, width: `calc(${width}% - 1px)`, background: t === 2 ? `repeating-linear-gradient(90deg, rgb(0 0 0 / .38) 0 1.5px, transparent 1.5px 4px) 0 50% / auto ${i ? 9 : 12}px repeat-x, ${color}` : color }} />
          ))}
        </span>
      ))}
      <span className="playhead absolute inset-y-0 left-2.5 right-2.5"><i className="absolute inset-y-0 left-0 w-[1.5px] bg-[#6cb8ff]"><b className="absolute -left-[4.5px] top-0 block h-[8px] w-[10.5px] bg-[#6cb8ff] [clip-path:polygon(0_0,100%_0,100%_45%,50%_100%,0_45%)]" /></i></span>
    </span>
  ),
  person: (
    <span className="absolute inset-0 bg-[#d5dde6] dark:bg-[#2b333c]">
      <Portrait size={70} className={`!absolute left-[14%] top-[11px] shadow-[0_0_0_3px_#fff,0_6px_14px_-4px_rgb(0_0_0/.4)] ${ease} group-hover:scale-105`} />
      <span className="absolute left-[calc(14%+58px)] top-[30px] flex h-[30px] items-center gap-1.5 rounded-full rounded-bl-[8px] bg-white px-2.5 text-2xs font-semibold text-[#1d1d1f] shadow-[0_1px_3px_rgb(0_0_0/.18),0_6px_14px_-8px_rgb(0_0_0/.4)]">
        <i className="size-[8px] flex-none rounded-full bg-[#1fb141]" />
        {profile.availability ? "Available" : profile.city}
      </span>
    </span>
  ),
};

/** The first questions, each with a picture of what it is about. */
export function Starters({ onAsk, wrap }: { onAsk: (text: string) => void; wrap: (item: ReactNode, i: number, key: string) => ReactNode }) {
  return (
    <ul aria-label="Questions to start with" className="mt-4 grid grid-cols-2 gap-2.5">
      {assistant.starters.map(({ ask, picture }, i) =>
        wrap(
          <button type="button" onClick={() => onAsk(ask)} className="group flex h-full w-full flex-col overflow-hidden rounded-[18px] bg-white text-left shadow-[0_0_0_.5px_rgb(0_0_0/.12),0_1px_2px_rgb(0_0_0/.06)] transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_0_.5px_rgb(0_0_0/.14),0_12px_22px_-10px_rgb(0_0_0/.35)] active:translate-y-0 dark:bg-[#262b28]">
            <span aria-hidden="true" className="relative block h-[92px] w-full flex-none overflow-hidden">{pictures[picture]}</span>
            <span className="flex min-h-[52px] flex-1 items-center px-3.5 py-2 font-medium leading-snug">{ask}</span>
          </button>,
          i,
          ask,
        ),
      )}
    </ul>
  );
}
