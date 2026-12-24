"use client";

import Image from "next/image";
import { useMemo, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import type { AppId } from "@/lib/apps";
import { daylight, sunAt } from "@/lib/cities";
import { site } from "@/lib/content";
import { calendar, dayIn, FRESH, stepOf, type Activity } from "@/lib/github";
import { useNow } from "@/lib/hooks";
import { useJson } from "@/lib/use-json";
import { vcard } from "@/lib/vcard";
import { Glyph } from "../../icons/glyphs";
import { CopyIcon } from "../../ui/bits";
import { QrCode } from "../../ui/qr";
import { Postmark, Stamp } from "../mail/stamps";

const { profile } = site;
const inZone = (options: Intl.DateTimeFormatOptions, at: number) => new Intl.DateTimeFormat("en-US", { ...options, timeZone: profile.timeZone }).format(at);

const go = "group/go inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-[filter,transform] hover:brightness-110 active:scale-[0.97] touch:min-h-[42px]";
const Arrow = ({ out }: { out?: boolean }) => <Glyph name={out ? "external" : "right"} size={12} className="transition-transform group-hover/go:translate-x-0.5" />;

function Open({ app, look, children }: { app: AppId; look: string; children: ReactNode }) {
  return (
    <button type="button" onClick={(e) => openApp(app, undefined, e.currentTarget)} className={`${go} ${look}`}>
      {children} <Arrow />
    </button>
  );
}
function Out({ href, look, children }: { href: string; look: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`${go} ${look}`}>
      {children} <Arrow out />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
const Title = ({ children }: { children: ReactNode }) => <span className="block text-[clamp(22px,6.4cqw,31px)] font-bold leading-[1.04] tracking-[-0.035em]">{children}</span>;

function Hello() {
  // Fewer lines make a coarser code, which cameras read more easily.
  const short = useMemo(() => vcard({ ...profile, socials: [] }, window.location.origin), []);
  return (
    <>
      <span aria-hidden="true" className="absolute -bottom-[4cqw] -left-[2cqw] text-[45cqw] font-extrabold leading-none tracking-[-0.09em] text-[#f1ead9] [text-shadow:-1px_-1px_0.5px_rgb(80_60_20/.22),1px_1px_0.5px_#fff]">{profile.monogram}</span>
      <span className="absolute bottom-[32px] left-[22px] max-w-[52%]">
        <Title>{profile.name}</Title>
        <span className="mt-1.5 block text-sm text-[#5c5546]">{profile.role}</span>
      </span>
      <span className="absolute right-[20px] top-1/2 w-[36%] -translate-y-1/2 text-center text-sm leading-tight">
        <span className="mb-1.5 block rounded-[12px] bg-white p-[5px] shadow-[0_1px_4px_rgb(80_60_20/.25)] [&_svg]:h-auto [&_svg]:w-full">
          <QrCode text={short} size={150} label="QR code that adds this contact to a phone" />
        </span>
        Scan to save me
      </span>
    </>
  );
}

function Letter() {
  const now = useNow(60_000);
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(transparent_0_33px,#c9d8df_33px_34px)] [background-position:0_22px]" />
      <span className="absolute right-[18px] top-[18px] rotate-[3deg]">
        <Stamp id="bridge" width={74} />
      </span>
      <Postmark date={inZone({ month: "short", day: "numeric" }, now)} className="pointer-events-none absolute right-[56px] top-[58px] -rotate-[11deg] opacity-55 mix-blend-multiply" />
      <span className="absolute left-[22px] top-[24px]">
        <Title>Dear {profile.firstName},</Title>
      </span>
      <span className="absolute inset-x-[22px] bottom-[30px]">
        <span className="mb-3 flex items-center gap-1 [&_button]:text-[#3d4a52] [&_button:hover]:bg-black/5 [&_button:hover]:text-black">
          <a href={`mailto:${profile.email}`} className="min-w-0 break-all text-[clamp(15px,4.4cqw,20px)] font-medium text-[#0a4fb3] hover:underline">{profile.email}</a>
          <CopyIcon text={profile.email} label="Copy email address" />
        </span>
        <Open app="mail" look="bg-[#17324a] text-white">Finish this letter</Open>
      </span>
    </>
  );
}

function Home() {
  const now = useNow(10_000);
  const day = daylight(profile.latitude, profile.longitude, sunAt(now)) > 0;
  const [time, half] = inZone({ hour: "numeric", minute: "2-digit" }, now).split(/\s/);
  return (
    <>
      <Image src={`/wallpapers/bridge-${day ? "day" : "night"}-small.webp`} alt="" fill sizes="480px" className="object-cover object-[10%_50%]" draggable={false} />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(transparent_20%,rgb(8_18_28/.8)_88%)]" />
      <span className="absolute inset-x-[22px] bottom-[30px] flex flex-wrap items-end justify-between gap-3">
        <span>
          <span className="tnum block text-[clamp(46px,15cqw,72px)] font-bold leading-[0.9] tracking-[-0.05em]">
            {time}
            <span className="ml-1.5 text-[20px] font-semibold tracking-normal">{half}</span>
          </span>
          <span className="mt-2 block text-sm font-medium">{inZone({ weekday: "long" }, now)} in {profile.city}, {profile.country}</span>
        </span>
        <Open app="findmy" look="bg-white text-[#14202a]">See the map</Open>
      </span>
    </>
  );
}

/** A plan for the visitor's project, half drawn. */
function Plan() {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/.1)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.1)_1px,transparent_1px)] [background-size:20px_20px]" />
      <svg viewBox="0 0 220 150" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="absolute right-[16px] top-[12px] w-[42%]">
        <path d="M12 118V22a6 6 0 0 1 6-6h122a6 6 0 0 1 6 6v96M2 118h154l-8 10H10zM12 32h134M20 24h.1M27 24h.1M34 24h.1" />
        <path d="M24 44h52v34H24zM86 46h48M86 55h48M86 64h30M24 90h26v12H24z" strokeWidth="1.2" />
        <path d="M168 40h34a6 6 0 0 1 6 6v82a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6V46a6 6 0 0 1 6-6zM180 47h10" fill="#1d5796" />
        <path d="M171 58h28M171 66h20M171 78h28v22h-28z" strokeWidth="1.2" strokeDasharray="4 4" />
        <path d="M12 142h134M12 138v8M146 138v8" strokeWidth="1" />
      </svg>
      <span className="absolute inset-x-[22px] bottom-[30px]">
        <Title>{profile.availability || "Start a project"}</Title>
        <span className="mb-3 mt-1.5 block text-sm">Pick the parts and watch your idea get drawn.</span>
        <Open app="blueprint" look="bg-white text-[#154a83]">Plan yours</Open>
      </span>
    </>
  );
}

const GREENS = ["#1d242c", "#0e4429", "#006d32", "#26a641", "#39d353"];
const WEEKS = 26;
function Code({ url }: { url: string }) {
  const { data } = useJson<Activity>("/api/github", FRESH);
  const today = dayIn(profile.timeZone, useNow(60_000));
  const weeks = useMemo(() => calendar(data?.days ?? {}, today, WEEKS), [data, today]);
  const most = Math.max(1, ...Object.values(data?.days ?? {}));
  const total = weeks.flat().reduce((sum, d) => sum + d.count, 0);
  return (
    <>
      <svg viewBox={`0 0 ${WEEKS * 12 - 2} 82`} aria-hidden="true" className="absolute inset-x-[22px] top-[24px] w-[calc(100%-44px)]">
        {weeks.flatMap((week, x) => week.map((d, y) => <rect key={d.date} x={x * 12} y={y * 12} width="10" height="10" rx="2.4" fill={GREENS[stepOf(d.count, most)]} className="transition-[fill] duration-500" />))}
      </svg>
      <span className="absolute inset-x-[22px] bottom-[30px] flex flex-wrap items-end justify-between gap-3">
        <span>
          <Title>glykamarieee</Title>
          <span className="tnum mt-1.5 block text-sm text-[#b6c2cd]">{data ? `${total.toLocaleString("en-US")} contributions in ${WEEKS} weeks` : "Reading GitHub"}</span>
        </span>
        <Out href={url} look="bg-[#2ea043] text-[#04140a]">Open GitHub</Out>
      </span>
    </>
  );
}

function Portrait({ url, handle }: { url: string; handle: string }) {
  return (
    <>
      <span aria-hidden="true" className="absolute right-[20px] top-1/2 w-[41%] max-w-[190px] -translate-y-1/2 rotate-[4deg] bg-white p-[8px] pb-[30px] shadow-[0_8px_20px_-6px_rgb(90_10_50/.5)]">
        <span className="relative block aspect-[0.92] overflow-hidden bg-[#dfe6e2]">
          <Image src="/media/portraits/portrait.webp" alt="" fill sizes="220px" className="scale-[1.2] object-cover object-[50%_40%]" draggable={false} />
        </span>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="#e0295f" className="absolute bottom-[7px] left-[9px]"><path d="M12 21C5.5 16 2.5 12.6 2.5 8.7 2.5 5.7 4.8 3.5 7.6 3.5c1.8 0 3.4.9 4.4 2.5 1-1.6 2.6-2.5 4.4-2.5 2.8 0 5.1 2.2 5.1 5.2 0 3.9-3 7.3-9.5 12.3z" /></svg>
      </span>
      <span className="absolute bottom-[30px] left-[22px] max-w-[52%]">
        <Title>Everyday<br />Glyka</Title>
        <span className="mb-3 mt-1.5 block text-sm">{handle}</span>
        <Out href={url} look="bg-white text-[#a3164f]">Instagram</Out>
      </span>
    </>
  );
}

const FRAMES = [1, 1.3, 1.7, 2.2, 2.8];
/** One shot that pushes in, frame by frame. */
function Film({ url, handle }: { url: string; handle: string }) {
  return (
    <>
      <span aria-hidden="true" className="film absolute -left-4 top-[12px] phone:top-[9px] flex -rotate-[3deg] gap-[6px] bg-[#0b0b0c] px-1 py-[13px] shadow-[0_6px_14px_-4px_rgb(60_40_0/.5)]">
        {FRAMES.map((zoom) => (
          <span key={zoom} className="relative block h-[19cqw] w-[25cqw] phone:h-[15.5cqw] phone:w-[21cqw] flex-none overflow-hidden rounded-[2px]">
            <Image src="/media/portraits/with-camera.webp" alt="" fill sizes="260px" className="object-cover object-[50%_22%]" style={{ transform: `scale(${zoom})`, transformOrigin: "36% 34%" }} draggable={false} />
          </span>
        ))}
      </span>
      <span className="absolute inset-x-[22px] bottom-[30px] flex flex-wrap items-end justify-between gap-3">
        <span>
          <Title>Behind the camera</Title>
          <span className="mt-1.5 block text-sm">{handle}</span>
        </span>
        <Out href={url} look="bg-[#241a02] text-[#ffd76a]">Watch the films</Out>
      </span>
    </>
  );
}

function Friends({ url, handle }: { url: string; handle: string }) {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[47%] overflow-hidden">
        <Image src="/wallpapers/bridge-night-small.webp" alt="" fill sizes="480px" className="object-cover object-[30%_62%]" draggable={false} />
      </span>
      <span aria-hidden="true" className="absolute left-[22px] top-[20%] size-[104px] overflow-hidden rounded-full bg-[#e3aa2c] ring-[5px] ring-[#0a5fe0]">
        <Image src="/media/portraits/portrait-cut.webp" alt="" fill sizes="130px" className="object-cover object-top" draggable={false} />
      </span>
      <span className="absolute inset-x-[22px] bottom-[30px] flex flex-wrap items-end justify-between gap-3">
        <span>
          <Title>{handle}</Title>
          <span className="mt-1.5 block text-sm">Say hi on Facebook</span>
        </span>
        <Out href={url} look="bg-white text-[#0a4fc0]">Facebook</Out>
      </span>
    </>
  );
}

export interface Face {
  tab: string;
  paper: string;
  ink: string;
  body: ReactNode;
}

const PLACES: Record<string, Omit<Face, "body"> & { Body: (p: { url: string; handle: string }) => ReactNode }> = {
  GitHub: { tab: "GitHub", paper: "#0d1117", ink: "#fff", Body: Code },
  Instagram: { tab: "Instagram", paper: "#c2185b", ink: "#fff", Body: Portrait },
  "Instagram, film": { tab: "Films", paper: "#ffc93d", ink: "#241a02", Body: Film },
  Facebook: { tab: "Facebook", paper: "#0a5fe0", ink: "#fff", Body: Friends },
};
function Plain({ url, handle }: { url: string; handle: string }) {
  return (
    <span className="absolute inset-x-[22px] bottom-[30px]">
      <Title>{handle || url.replace(/^https?:\/\/(www\.)?/, "")}</Title>
      <span className="mt-3 block"><Out href={url} look="bg-[#17324a] text-white">Open</Out></span>
    </span>
  );
}

/** Every card in the file, front to back. */
export const FACES: Face[] = [
  { tab: "Glyka", paper: "#fbf6ea", ink: "#221d12", body: <Hello /> },
  { tab: "Email", paper: "#eef4f6", ink: "#15232c", body: <Letter /> },
  { tab: "Projects", paper: "#1d5796", ink: "#fff", body: <Plan /> },
  { tab: profile.city, paper: "#2f6f86", ink: "#fff", body: <Home /> },
  ...profile.socials.filter((s) => s.url).map((s) => {
    const { Body, ...look } = PLACES[s.label] ?? { tab: s.label, paper: "#dfe3e2", ink: "#17191c", Body: Plain };
    return { ...look, body: <Body url={s.url} handle={s.handle} /> };
  }),
];
