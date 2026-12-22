"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useCalm, useMounted } from "@/lib/hooks";
import { LAPTOP, LaptopFrame, PHONE, PhoneFrame } from "../../../devices/frames";
import { LiveScreen, type LiveHandle } from "../../../devices/live-screen";
import { ProjectIcon } from "../../../icons/project-icon";
import { Slider } from "../../../ui/bits";
import { Act, Away, BuiltWith, Chapter, NextUp, Sheet, Story, Truth, WRAP, type PageProps, type Skin } from "../kit";

const skin: Skin = {
  font: "",
  bg: "light-dark(#fbfaf7,#15171b)",
  ink: "light-dark(#1b1a18,#f3f2ed)",
  muted: "light-dark(#5e5a54,#aeb0b7)",
  line: "light-dark(#e5e1d9,#2c2f36)",
  card: "light-dark(#f1ede5,#20232a)",
  accent: "light-dark(#a8432b,#ffb48a)",
};

export function NewPortfolioPage(props: PageProps) {
  const { project: p } = props;
  return (
    <Sheet skin={skin} label={p.title}>
      <Hero {...props} />
      <Story project={p} />
      <Layers />
      <Screens {...props} />
      <BuiltWith project={p} />
      <NextUp {...props} />
    </Sheet>
  );
}

function Hero({ project: p }: PageProps) {
  const desk = useRef<LiveHandle>(null);
  const [open, setOpen] = useState(false);
  const mounted = useMounted();
  /** A desktop that already sits inside a laptop does not open another one. */
  const inside = mounted && window.self !== window.top;
  return (
    <header className="relative isolate overflow-hidden text-white">
      <picture className="absolute inset-0 -z-10 dark:hidden"><source srcSet="/media/lock/day-wide.avif" type="image/avif" /><img src="/media/lock/day-wide.webp" alt="" className="size-full object-cover object-[50%_40%]" /></picture>
      <picture className="absolute inset-0 -z-10 hidden dark:block"><source srcSet="/media/lock/night-wide.avif" type="image/avif" /><img src="/media/lock/night-wide.webp" alt="" loading="lazy" className="size-full object-cover object-[50%_40%]" /></picture>
      <i aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(24_30_44/.62),rgb(24_30_44/.3)_46%,rgb(24_30_44/.1))]" />
      <div className={`${WRAP} pt-9 @3xl:pt-14`}>
        <div className="flex items-start gap-4">
          <ProjectIcon slug={p.slug} size={62} eager />
          <p className="pt-1 text-sm font-medium leading-[1.5]">{p.role}<br />{p.year}</p>
        </div>
        <h2 className="mt-7 max-w-[9ch] text-[58px] font-bold leading-[.94] tracking-[-0.055em] @3xl:max-w-none @3xl:text-[98px]">{p.title}</h2>
        <p className="mt-4 max-w-[24ch] text-[22px] font-medium leading-[1.24] tracking-[-0.022em] @3xl:text-[26px]">{p.tagline}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {!inside && <Act disabled={open} onClick={() => (setOpen(true), desk.current?.start())}>{open ? "You are inside" : "Open it inside itself"}</Act>}
          {p.code && <Away href={p.code}>Read the code</Away>}
        </div>
        <div className="mx-auto mt-11 w-full max-w-[900px] @3xl:-mb-[34px]">
          <LaptopFrame notch={false}>
            {inside ? (
              <Image src="/media/projects/desktop-light.webp" alt="The desktop" fill sizes="600px" className="object-cover" />
            ) : (
              <LiveScreen ref={desk} eager readyOnLoad src="/" title="this desktop, inside itself" poster="/media/projects/desktop-light.webp" posterDark="/media/projects/desktop-dark.webp" width={LAPTOP.w} height={LAPTOP.h} sizes="820px" onLive={() => setOpen(true)} />
            )}
          </LaptopFrame>
        </div>
        <div className="h-9 @3xl:hidden" />
      </div>
    </header>
  );
}

/* ------------------------------------------------------------- the layers */

const sheets = [
  { src: "/media/projects/layer-wallpaper.webp", name: "Wallpaper", says: "Turns to night with your computer." },
  { src: "/media/projects/layer-icons.webp", name: "Icons and title", says: "Drag them anywhere. The title looks back at you." },
  { src: "/media/projects/layer-window.webp", name: "Windows", says: "Move, resize, tile and put them away, as on a Mac." },
  { src: "/media/projects/layer-dock.webp", name: "Menu bar and Dock", says: "The Dock swells under the cursor." },
];

function Layers() {
  const [gap, setGap] = useState(62);
  const calm = useCalm();
  const target = useMotionValue(62);
  const lift = useSpring(target, calm ? { duration: 0 } : { stiffness: 120, damping: 20 });
  return (
    <Chapter title="Taken apart" lead="The desktop is four layers of ordinary web page. Pull them apart to see what each one does." wide>
      <div className="grid items-center gap-8 @3xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div aria-hidden="true" className="relative h-[330px] [perspective:1800px] @3xl:h-[560px]">
          <div className="absolute left-1/2 top-[66%] aspect-[8/5] w-[78%] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d] @3xl:w-[80%]" style={{ transform: "rotateX(54deg) rotateZ(-30deg)" }}>
            {sheets.map((sheet, i) => <Layer key={sheet.name} {...sheet} i={i} lift={lift} />)}
          </div>
        </div>
        <div>
          <ol className="space-y-4">
            {[...sheets].reverse().map((sheet) => (
              <li key={sheet.name} className="border-l-[3px] border-[var(--pa)] pl-4">
                <h4 className="text-lg font-semibold tracking-[-0.015em]">{sheet.name}</h4>
                <p className="text-base text-[var(--pm)]">{sheet.says}</p>
              </li>
            ))}
          </ol>
          <label className="mt-7 block text-sm font-medium">
            Pull apart
            <Slider label="How far apart the layers are" value={gap} min={0} max={100} text={`${gap} percent`} onChange={(v) => (setGap(v), target.set(v))} />
          </label>
        </div>
      </div>
    </Chapter>
  );
}

function Layer({ src, i, lift }: { src: string; i: number; lift: MotionValue<number> }) {
  const z = useTransform(lift, (v) => i * (4 + v * 1.35));
  return (
    <motion.div className="absolute inset-0" style={{ z }}>
      <Image src={src} alt="" fill sizes="(min-width: 780px) 640px, 80vw" className={`object-cover ${i ? "drop-shadow-[0_18px_14px_rgb(20_20_30/.28)]" : "rounded-[14px] shadow-[0_40px_60px_-20px_rgb(20_20_30/.45)]"}`} />
    </motion.div>
  );
}

/* ----------------------------------------------------------------- screens */

function Screens({ project: p, zoom }: PageProps) {
  const phone = p.images.findIndex((image) => image.height > image.width);
  const wide = p.images.map((image, i) => ({ image, i })).filter(({ i }) => i !== phone);
  return (
    <Chapter title="The real screens" wide>
      <div className="grid items-end gap-9 @3xl:grid-cols-[minmax(0,1fr)_236px] @3xl:gap-14">
        <div className="space-y-9">
          {wide.map(({ image, i }) => (
            <figure key={image.src}>
              <button type="button" aria-label={`Enlarge: ${image.caption}`} onClick={() => zoom(i)} className="block w-full overflow-hidden rounded-[18px] shadow-[0_0_0_1px_var(--pl),0_26px_54px_-34px_rgb(0_0_0/.6)] outline-offset-4">
                <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 780px) 760px, 92vw" className="block h-auto w-full transition-transform duration-500 ease-out-soft hover:scale-[1.02]" />
              </button>
              <figcaption className="mt-3 text-sm text-[var(--pm)]">{image.caption}</figcaption>
            </figure>
          ))}
        </div>
        {phone >= 0 && (
          <figure className="mx-auto w-[236px] @3xl:sticky @3xl:bottom-10">
            <button type="button" aria-label={`Enlarge: ${p.images[phone].caption}`} onClick={() => zoom(phone)} className="block w-full rounded-[36px] outline-offset-4">
              <PhoneFrame bar={false}>
                <Image src={p.images[phone].src} alt={p.images[phone].alt} width={PHONE.w} height={PHONE.h} sizes="240px" className="size-full object-cover" />
              </PhoneFrame>
            </button>
            <figcaption className="mt-4 text-sm text-[var(--pm)]">{p.images[phone].caption}</figcaption>
          </figure>
        )}
      </div>
      <Truth className="mt-6 text-[var(--pm)]">The bridge on the lock screen is the Cebu&ndash;Cordova Link Expressway. It is drawn in code.</Truth>
    </Chapter>
  );
}
