"use client";

import Image from "next/image";
import type { Download, Project } from "@/content/types";
import { PhoneFrame, WatchFrame } from "../../../devices/frames";
import { WatchApp } from "../../../devices/watch-app";
import { CopyIcon } from "../../../ui/bits";
import { QrCode } from "../../../ui/qr";
import { Away, Truth, WRAP } from "../kit";
import { Streets } from "./safetrack";

const day = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** The apps themselves, ready to install, each beside the thing it goes on. */
export function Install({ project: p }: { project: Project }) {
  const phone = p.downloads?.find((d) => d.device === "phone");
  const watch = p.downloads?.find((d) => d.device === "watch");
  if (!phone && !watch) return null;
  const newest = phone ?? watch!;
  return (
    <section className={`${WRAP} mt-20 @3xl:mt-28`}>
      <h3 className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] @3xl:text-[36px]">Put it on your own</h3>
      <div className="mt-8 grid gap-4 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {phone && <OnPhone app={phone} />}
        {watch && <OnWatch app={watch} />}
      </div>
      <Truth className="mt-5 max-w-[78ch] text-[var(--pm)]">
        Version {newest.version}, from {day(newest.date)}. Google Drive shows a warning before the download, because it does not scan app files. Android then asks to allow installs from your browser. The apps use the team&rsquo;s real service, so you sign up to use them.
      </Truth>
    </section>
  );
}

const Facts = ({ app }: { app: Download }) => <p className="mt-2 text-base font-medium text-white/85">{app.needs}. {app.size}.</p>;

function OnPhone({ app }: { app: Download }) {
  return (
    <div className="relative isolate min-h-[620px] overflow-hidden rounded-[34px] bg-[#15803d] text-white @lg:min-h-[640px]">
      <Streets />
      <div className="relative p-7 @lg:max-w-[250px] @3xl:p-9 @3xl:pr-0">
        <h4 className="text-[34px] font-extrabold leading-[1.02] tracking-[-0.045em] @5xl:text-[40px]">{app.name}</h4>
        <Facts app={app} />
        <div className="mt-6"><Away href={app.url} look="light">Download</Away></div>
        <div className="mt-12 hidden @lg:block">
          <span className="block w-fit rounded-[18px] bg-white p-2"><QrCode text={app.url} size={124} label={`QR code that downloads ${app.name}`} /></span>
          <p className="mt-3 max-w-[16ch] text-base font-bold leading-[1.35]">Or point your phone&rsquo;s camera here</p>
        </div>
      </div>
      <div aria-hidden="true" className="absolute left-1/2 top-[252px] w-[252px] -translate-x-1/2 @lg:left-auto @lg:right-8 @lg:top-11 @lg:translate-x-0">
        <PhoneFrame dark><Image src="/media/projects/safetrack-location.webp" alt="" fill sizes="262px" className="object-cover object-top" /></PhoneFrame>
      </div>
    </div>
  );
}

function OnWatch({ app }: { app: Download }) {
  const line = `adb install ${app.file}`;
  return (
    <div className="relative isolate min-h-[640px] overflow-hidden rounded-[34px] bg-[#0d2a1e] text-white @lg:min-h-[420px] @3xl:min-h-[640px]">
      <div className="relative p-7 @lg:max-w-[330px] @3xl:max-w-none @3xl:p-9">
        <h4 className="max-w-[9ch] text-[34px] font-extrabold leading-[1.02] tracking-[-0.045em] @5xl:text-[40px]">{app.name}</h4>
        <Facts app={app} />
        <div className="mt-6"><Away href={app.url} look="light">Download</Away></div>
        <p className="mt-5 max-w-[34ch] text-sm font-medium leading-[1.5] text-white/80">With wireless debugging on, send it to the watch from a computer:</p>
        <p data-theme="dark" className="mt-2 flex w-fit max-w-full items-center gap-1 rounded-full bg-black/35 py-0.5 pl-4 pr-1 font-mono text-xs">
          <span className="truncate">{line}</span>
          <CopyIcon text={line} label="Copy the command" />
        </p>
      </div>
      <div aria-hidden="true" inert className="absolute -bottom-[62px] left-1/2 w-[212px] -translate-x-1/2 rotate-[-9deg] @lg:-bottom-[30px] @lg:left-auto @lg:right-10 @lg:translate-x-0 @3xl:-bottom-[62px] @3xl:left-1/2 @3xl:right-auto @3xl:-translate-x-1/2">
        <WatchFrame strap={0.3}><WatchApp still="home" /></WatchFrame>
      </div>
    </div>
  );
}
