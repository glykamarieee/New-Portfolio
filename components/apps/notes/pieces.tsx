"use client";

import Image from "next/image";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { ProjectIcon } from "../../icons/project-icon";
import { Lightbox, Thumb } from "../../ui/lightbox";
import { CRAFT } from "./craft";

/* --------------------------------------------------------------- short bio */

/** The two halves of the offer, marked with a pen. */
const MARKED = ["web and mobile applications", "edit the films"];

/** Cuts a text at the phrases it contains, in order. */
function cut(text: string, phrases: string[]): { text: string; phrase: boolean }[] {
  const out: { text: string; phrase: boolean }[] = [];
  let rest = text;
  for (const { p } of phrases.map((p) => ({ p, at: text.indexOf(p) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)) {
    const at = rest.indexOf(p);
    if (at < 0) continue;
    if (at) out.push({ text: rest.slice(0, at), phrase: false });
    out.push({ text: p, phrase: true });
    rest = rest.slice(at + p.length);
  }
  if (rest) out.push({ text: rest, phrase: false });
  return out;
}

const prints = site.albums.flatMap((a) => a.photos).filter((p) => p.src.includes("/portraits/")).slice(0, 2);

export function ShortBio({ text }: { text: string }) {
  const [at, setAt] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const parts = cut(text, MARKED);
  return (
    <div className="@container">
      <p className="text-[clamp(25px,6.5cqw,37px)] font-semibold leading-[1.19] tracking-[-0.031em]">
        {parts.map((p, i) => (p.phrase ? <mark key={i} className="pen" style={{ animationDelay: `${0.45 + 0.6 * parts.slice(0, i).filter((x) => x.phrase).length}s` }}>{p.text}</mark> : p.text))}
      </p>
      <ul className="mt-9 flex pl-2">
        {prints.map((p, i) => (
          <li key={p.src} className="relative w-[clamp(130px,31cqw,176px)] transition-transform duration-300 ease-out-soft hover:z-10 hover:!rotate-0 hover:scale-[1.04]" style={{ rotate: i ? "4.5deg" : "-4deg", marginLeft: i ? -14 : 0, marginTop: i ? 14 : 0 }}>
            <i aria-hidden="true" className="absolute -top-[11px] left-1/2 z-10 h-[24px] w-[74px] -translate-x-1/2 bg-[#f3dd86]/80 shadow-[0_1px_2px_rgb(0_0_0/.18)] [clip-path:polygon(0_0,3%_50%,0_100%,100%_100%,97%_50%,100%_0)]" style={{ rotate: i ? "-7deg" : "5deg" }} />
            <div className="bg-white p-[7px] pb-0 shadow-[0_0_0_.5px_rgb(0_0_0/.12),0_12px_26px_-10px_rgb(0_0_0/.45)]">
              <Thumb picture={p} group="notes" rounded={1} sizes="180px" onOpen={() => (setAt(i), setLast(i))} viewing={at !== null || last === i} />
              <p className="py-[7px] text-center text-xs font-medium text-[#3a3a3d]">{p.caption}</p>
            </div>
          </li>
        ))}
      </ul>
      <Lightbox pictures={prints} at={at} group="notes" onChange={setAt} />
    </div>
  );
}

/* ---------------------------------------------------------------- long bio */

interface Smart { find: string; project?: string; pass?: string }
/** Words in the bio that lead to the thing itself. */
const SMART: Smart[] = [
  { find: "SafeTrack", project: "safetrack" },
  { find: "NÚU Cafe", project: "nuu" },
  { find: "QueueAI", project: "queueai" },
  { find: "RestockSense", project: "restocksense" },
  { find: "third in a UI/UX Figma competition", pass: "uiux-figma-3rd-place" },
  { find: "TOPCIT exam at Level 2", pass: "topcit-level-2" },
  { find: "media officer and graphic designer", pass: "cares-recognition" },
];

export function LongBio({ list }: { list: string[] }) {
  return (
    <div className="space-y-5">
      {list.map((p, i) => (
        <p key={p} className={i ? "text-lg leading-[1.68]" : "text-[22px] font-semibold leading-[1.38] tracking-[-0.018em]"}>
          {cut(p, SMART.map((s) => s.find)).map((part, k) => {
            const link = part.phrase && SMART.find((s) => s.find === part.text);
            return link ? <SmartLink key={k} link={link}>{part.text}</SmartLink> : part.text;
          })}
        </p>
      ))}
    </div>
  );
}

function SmartLink({ link, children }: { link: Smart; children: ReactNode }) {
  const [end, setEnd] = useState(false);
  const project = site.projects.find((p) => p.slug === link.project);
  const pass = site.certificates.find((c) => c.id === link.pass);
  if (!project && !pass) return children;
  const picture = pass ? { src: pass.image, tall: false } : { src: project!.slug === "safetrack" ? "/media/projects/safetrack-location.webp" : (project!.images[0]?.src ?? ""), tall: project!.slug === "safetrack" };
  const [app, params] = project ? (["safari", { project: project.slug }] as const) : (["wallet", { item: pass!.id }] as const);
  // The picture opens to the side that has room for it.
  const place = (el: HTMLElement) => setEnd(el.getBoundingClientRect().left + 250 > (el.closest("article")?.getBoundingClientRect().right ?? Infinity));
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    openApp(app, params, e.currentTarget);
  };
  return (
    <span className="group/link relative" onPointerEnter={(e) => place(e.currentTarget)} onFocus={(e) => place(e.currentTarget)}>
      <a
        href={appPath(app, params)}
        onClick={go}
        className="font-semibold underline decoration-[#e0a800] decoration-2 underline-offset-[4px] [text-decoration-skip-ink:none] hover:bg-[#ffd95e]/35"
      >
        {project ? <ProjectIcon slug={project.slug} size={20} className="mr-1 inline-block align-[-4px]" /> : null}
        {children}
      </a>
      <span aria-hidden="true" className={`shadow-menu pointer-events-none absolute bottom-[calc(100%+8px)] ${end ? "right-0" : "left-0"} z-20 block w-[236px] origin-bottom-left scale-95 overflow-hidden rounded-[13px] bg-window opacity-0 transition-[opacity,scale] duration-200 ease-out-soft group-focus-within/link:scale-100 group-focus-within/link:opacity-100 group-hover/link:scale-100 group-hover/link:opacity-100 pointer-coarse:hidden`}>
        <span className="relative block h-[142px] bg-fill">
          {picture.src && <Image src={picture.src} alt="" fill sizes="240px" className={`object-cover ${picture.tall ? "object-[50%_42%]" : "object-top"}`} />}
        </span>
        <span className="block px-3 py-2 text-sm font-semibold leading-snug">{project ? project.title : pass!.title}</span>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ values */

/** Drawn the way the letters are made: points, handles and an outline. */
function Craft() {
  return (
    <svg viewBox={`2 -4 ${CRAFT.w - 2} 176`} aria-hidden="true" className="group/craft block w-full max-w-[520px]">
      <path d={CRAFT.outline} fill="var(--label)" className="opacity-[.05] transition-opacity duration-300 group-hover/craft:opacity-100" />
      <g className="transition-opacity duration-300 group-hover/craft:opacity-0">
        <path d={CRAFT.arms} fill="none" stroke="#0d8bf0" strokeWidth=".8" opacity=".7" />
        <path d={CRAFT.knobs} fill="none" stroke="#0d8bf0" strokeWidth="4.4" strokeLinecap="round" />
        <path d={CRAFT.outline} fill="none" stroke="var(--label)" strokeWidth="1.5" />
        <path d={CRAFT.anchors} fill="var(--window)" stroke="#0d8bf0" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

const SHOTS = [
  { name: "Wide", size: "17cqw", x: "50%", y: "52%" },
  { name: "Medium", size: "41cqw", x: "50%", y: "50%" },
  { name: "Close-up", size: "150cqw", x: "14%", y: "44%" },
];

/** One word, covered the way a scene is: wide, medium, close-up. */
function Story() {
  return (
    <div aria-hidden="true" className="relative max-w-[520px]">
      <div className="flex gap-[5px]">
        {SHOTS.map((s) => (
          <div key={s.name} className="min-w-0 flex-1">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[5px] bg-[linear-gradient(#26282c,#0f1012_62%,#1b1d20_62%,#0c0d0e)] [container-type:inline-size]">
              <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-bold leading-none tracking-[-0.05em] text-[#f6f3ea]" style={{ fontSize: s.size, left: s.x, top: s.y }}>Story</span>
            </div>
            <p className="mt-1.5 text-xs font-medium text-label-2">{s.name}</p>
          </div>
        ))}
      </div>
      <i className="story-head absolute -top-[5px] bottom-[17px] left-0 w-[2px] rounded-full bg-[#e5342a]" />
    </div>
  );
}

const FACES = [
  { fontFamily: "var(--font-inter)", fontWeight: 700 },
  { fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontStyle: "italic" },
  { fontFamily: "var(--font-jakarta-file)", fontWeight: 800 },
  { fontFamily: "ui-monospace, 'Cascadia Mono', Consolas, monospace", fontWeight: 400 },
  { fontFamily: "var(--font-geist-file)", fontWeight: 200 },
  { fontFamily: "Impact, 'Arial Narrow Bold', sans-serif", fontWeight: 400 },
  { fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700 },
  { fontFamily: "'Trebuchet MS', 'Gill Sans', sans-serif", fontWeight: 400 },
];
const WORD = "Curiosity";

/** Each letter keeps trying on another typeface. Point at one to change it yourself. */
function Curiosity() {
  const calm = useCalm();
  const [faces, setFaces] = useState(() => [...WORD].map((_, i) => (i * 3 + 1) % FACES.length));
  const turn = (i: number) => setFaces((list) => list.map((f, k) => (k === i ? (f + 1) % FACES.length : f)));
  useEffect(() => {
    if (calm) return;
    let i = 0;
    const timer = window.setInterval(() => turn((i = (i + 4) % WORD.length)), 720);
    return () => window.clearInterval(timer);
  }, [calm]);
  return (
    <p aria-hidden="true" className="flex h-[1.12em] max-w-[520px] items-baseline text-[clamp(62px,19cqw,106px)] leading-none">
      {[...WORD].map((letter, i) => (
        <span key={i} onPointerEnter={() => turn(i)} className="cursor-default" style={FACES[faces[i]]}>{letter}</span>
      ))}
    </p>
  );
}

const PIECES: Record<string, (() => ReactNode) | undefined> = { Craft, Story, Curiosity };

export function Values({ list }: { list: { title: string; body: string }[] }) {
  return (
    <div className="space-y-12 pt-2 @container">
      {list.map((v) => {
        const Piece = PIECES[v.title];
        return (
          <section key={v.title}>
            <h3 className={Piece ? "sr-only" : "text-3xl font-semibold tracking-[-0.02em]"}>{v.title}</h3>
            {Piece && <Piece />}
            <p className="mt-3.5 text-lg font-medium">{v.body}</p>
          </section>
        );
      })}
    </div>
  );
}
