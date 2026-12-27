"use client";

import Image from "next/image";
import { LaptopFrame, PhoneFrame } from "../../../../devices/frames";
import { BuiltWith, Chapter, NextUp, Sheet, Story, Truth, WRAP, type PageProps, type Skin } from "../../kit";
import { Raise } from "./build";
import { Plates } from "./plates";
import { AllDay, Seats } from "./room";
import { TakeATray } from "./tray";
import { Walk } from "./walk";

/** Husk, bark and clay: the cafe's own colors. */
const skin: Skin = {
  font: "font-sans",
  bg: "light-dark(#f4f3ef,#1a130e)",
  ink: "light-dark(#241b15,#f6efe4)",
  muted: "light-dark(#63564d,#b9a998)",
  line: "light-dark(#d9d5ca,#3b2d23)",
  card: "light-dark(#e6e2d8,#2a1f18)",
  accent: "light-dark(#87461f,#dba869)",
};

export function NuuPage(props: PageProps) {
  const { project: p } = props;
  return (
    <Sheet skin={skin} label={p.title}>
      <Walk {...props} />
      <div className="[&_h3]:font-nuu [&_h3]:font-normal [&_h3]:tracking-normal">
        <Story project={p} big={<span className="font-nuu font-normal leading-[1.08] tracking-normal">{p.problem}</span>} />
        <Raise />
        <AllDay />
        <Chapter title="Try the seat first" lead="The same 3D hall, seen from above. Choose a light to sit down there." wide><Seats /></Chapter>
        <TakeATray />
        <Screens {...props} />
        {p.sections[0] && <Chapter title={p.sections[0].heading} lead={p.sections[0].body}><Steps project={p} /></Chapter>}
        <BuiltWith project={p} />
        <Truth className={`${WRAP} mt-10 text-[var(--pm)]`}>An independent design concept, not run by the cafe. The name, logo and photos belong to NÚU Cafe. The 3D hall is an illustration based on photos of it.</Truth>
      </div>
      <NextUp {...props} />
    </Sheet>
  );
}

const Steps = ({ project: p }: Pick<PageProps, "project">) => (
  <dl>
    {p.flow.map(({ step, detail }) => (
      <div key={step} className="grid gap-x-6 gap-y-1 border-t border-[var(--pl)] py-4 @xl:grid-cols-[120px_minmax(0,1fr)]">
        <dt className="font-nuu text-[21px] leading-[1.2] text-[var(--pa)]">{step}</dt>
        <dd className="text-base leading-[1.6]">{detail}</dd>
      </div>
    ))}
  </dl>
);

/** The menu on a laptop, and three phones laid over the edge of it. */
function Screens({ project: p, zoom }: PageProps) {
  const at = (name: string) => p.images.findIndex((image) => image.src.endsWith(`/${name}.webp`));
  const screen = (name: string, sizes: string) => {
    const i = at(name), image = p.images[i];
    if (!image) return null;
    return (
      <>
        <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover object-top" />
        <button type="button" onClick={() => zoom(i)} aria-label={`Look closer: ${image.caption}`} className="absolute inset-0 z-30 cursor-zoom-in outline-offset-[-6px] outline-[#87461f]" />
      </>
    );
  };
  return (
    <Chapter title="A menu on plates" lead="All 18 dishes and 45 drinks were modeled in Blender. Tap a price and it goes onto a kitchen ticket for pickup." wide>
      <Plates />
      <div className="relative mt-10 @3xl:pb-[90px]">
        <div className="@3xl:w-[80%]"><LaptopFrame notch={false}>{screen("cafe-menu", "(min-width: 780px) 860px, 92vw")}</LaptopFrame></div>
        <ul className="mt-8 grid grid-cols-3 gap-3 @3xl:absolute @3xl:bottom-0 @3xl:right-0 @3xl:mt-0 @3xl:w-[52%] @3xl:gap-5">
          {["cafe-phone-hall", "cafe-phone-menu", "cafe-phone-tray"].map((name, i) => (
            <li key={name} style={{ translate: `0 ${[0, -9, 3][i]}%` }}><PhoneFrame dark>{screen(name, "190px")}</PhoneFrame></li>
          ))}
        </ul>
      </div>
    </Chapter>
  );
}
