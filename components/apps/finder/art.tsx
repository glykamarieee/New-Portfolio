import Image from "next/image";
import type { ReactNode } from "react";
import type { FileArt } from "@/lib/files";
import { AppIcon, FolderIcon, picture } from "../../icons/app-icons";
import { Brand, BrandShape, hasBrand, isShape, isTile } from "../../icons/brand";
import { hasProjectIcon, projectIcon } from "../../icons/project-icon";
import { SkillMark } from "../activity/marks";

/** How everything in Finder looks: a file shows what is in it, not a stock icon. */
export function FileArtwork({ art, size }: { art: FileArt; size: number }) {
  if (art.type === "folder") return <FolderIcon size={size} emblem={art.emblem} tint={art.tint} inside={size >= 44 && art.inside?.length ? contents(art.inside) : undefined} />;
  if (art.type === "app") return <AppIcon id={art.app} size={size * 0.9} />;
  if (art.type === "skill") return <Sticker name={art.name} category={art.category} size={size * 0.86} />;
  if (art.type === "package") return <Package project={art.project} size={size} />;
  if (art.type === "site") return <Site src={art.src} size={size} />;
  if (art.type === "text" || art.type === "code") return <Paper art={art} size={size} />;
  return (
    <span className="relative block" style={{ width: size, height: size }}>
      <Image src={art.src} alt="" fill draggable={false} sizes={`${Math.min(1200, Math.ceil(size * 1.6))}px`} className="object-contain [filter:drop-shadow(0_0_.6px_rgb(0_0_0/.6))_drop-shadow(0_1.5px_2.5px_rgb(0_0_0/.28))]" />
    </span>
  );
}

/* -------------------------------------------------------------- in a folder */

/** Left, right, then the middle one in front. */
const SLOTS = [
  { x: 9, y: 8, turn: -9 },
  { x: 51, y: 9, turn: 9 },
  { x: 29, y: 2, turn: -1 },
];

function contents(inside: FileArt[]): ReactNode {
  const shown = inside.filter((a) => a.type === "image" || a.type === "app" || (a.type === "skill" && hasBrand(a.name))).slice(0, 3);
  const slots = shown.length === 1 ? [SLOTS[2]] : shown.length === 2 ? [{ x: 13, y: 5, turn: -7 }, { x: 45, y: 7, turn: 7 }] : SLOTS;
  return shown.map((a, i) => {
    const { x, y, turn } = slots[i];
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${turn} 21 50)`}>
        {a.type === "image" && (
          <>
            <rect width="42" height="52" rx="1.6" y=".9" opacity=".2" />
            <rect width="42" height="52" rx="1.6" fill="#fff" stroke="#000" strokeOpacity=".16" strokeWidth=".6" />
            <image href={picture(a.src, 256)} x="2.4" y="2.4" width="37.2" height="47" preserveAspectRatio="xMidYMin slice" />
          </>
        )}
        {a.type === "app" && <AppIcon id={a.app} size={42} />}
        {a.type === "skill" && (
          <>
            <rect width="42" height="50" rx="8" y=".9" opacity=".2" />
            <rect width="42" height="50" rx="8" fill="#fff" stroke="#000" strokeOpacity=".14" strokeWidth=".6" />
            {/* The outer two show only their outer half, so that is where their logos go. */}
            <g transform={shown.length < 3 || i === 2 ? `translate(${shown.length === 2 ? (i ? 14 : 5) : 9.5} 8) scale(.96)` : `translate(${i ? 21 : 4} 8) scale(.71)`}><BrandShape name={a.name} /></g>
          </>
        )}
      </g>
    );
  });
}

/* ------------------------------------------------------------------- pages */

const TAGS: Record<string, string> = { PDF: "#d6362b", MD: "#3f4d63", TXT: "#6b7280" };

/** A sheet with its corner turned down. It has the real text of the file, or the logo of what it is written in. */
function Paper({ art, size }: { art: Extract<FileArt, { type: "text" | "code" }>; size: number }) {
  return (
    <span className="relative block [filter:drop-shadow(0_0_.6px_rgb(0_0_0/.55))_drop-shadow(0_1.5px_2px_rgb(0_0_0/.22))]" style={{ width: size * 0.76, height: size * 0.97 }}>
      <span data-paper="light" className="absolute inset-0 overflow-hidden rounded-[3%] bg-white text-left text-[#2a2d33] [clip-path:polygon(0_0,73%_0,100%_21%,100%_100%,0_100%)] [container-type:size]">
        {art.type === "text" ? (
          <span className="absolute inset-0 block overflow-hidden px-[9%] pt-[11%] text-[5cqh] leading-[1.45]">
            {art.tag === "PDF" ? (
              <>
                <b className="block max-w-[64%] text-[7.5cqh] font-bold leading-[1.1] tracking-[-0.02em]">{art.lines[0]}</b>
                <span className="mb-[3cqh] mt-[1cqh] block text-[#6a6f78]">{art.lines[1]}</span>
                {art.lines.slice(2).map((line) => <span key={line} className="mb-[2cqh] block">{line}</span>)}
              </>
            ) : (
              art.lines.map((line, i) => <span key={line} className={`mb-[2.5cqh] block ${i ? "" : "[text-wrap:pretty]"}`}>{i ? line : <><span className="float-right h-[13cqh] w-[24cqw]" />{line}</>}</span>)
            )}
          </span>
        ) : (
          <span className="absolute inset-x-0 top-[26%] grid place-items-center">
            <Brand name={art.skill} size={size * 0.34} />
          </span>
        )}
        {size >= 44 && (
          <span className="absolute inset-x-0 bottom-0 grid h-[19cqh] place-items-center bg-[linear-gradient(transparent,#fff_36%)] pt-[3cqh] text-[8.2cqh] font-bold tracking-[0.02em]" style={{ color: TAGS[art.tag] ?? "#6a6f78" }}>
            {art.tag}
          </span>
        )}
      </span>
      <svg viewBox="0 0 27 21" preserveAspectRatio="none" aria-hidden="true" className="absolute right-0 top-0 h-[21%] w-[27%]"><path d="M0 0v18a3 3 0 0 0 3 3h24Z" fill="#e4e7ec" /></svg>
    </span>
  );
}

/* ------------------------------------------------------------------ things */

const lean = (name: string) => ((name.length * 7 + name.charCodeAt(0)) % 13) - 6;

/** A tool as a die-cut sticker, the kind that ends up on a laptop. */
function Sticker({ name, category, size }: { name: string; category: Extract<FileArt, { type: "skill" }>["category"]; size: number }) {
  const cut = hasBrand(name) && !isTile(name);
  return (
    <span data-paper="light" className="grid place-items-center [filter:drop-shadow(0_0_.7px_rgb(0_0_0/.5))_drop-shadow(0_1.5px_2px_rgb(0_0_0/.26))]" style={{ width: size, height: size, rotate: size >= 44 ? `${lean(name)}deg` : undefined }}>
      {cut ? (
        <Brand name={name} size={Math.round(size * 0.74)} className={size < 36 ? "" : isShape(name) ? "die-cut" : "die-cut-file"} />
      ) : (
        <span className="grid place-items-center bg-white" style={{ padding: size * 0.06, borderRadius: size * 0.24 }}>
          <SkillMark skill={{ name, category }} size={Math.round(size * 0.72)} />
        </span>
      )}
    </span>
  );
}

/** An app to install, in the box it came in. */
function Package({ project, size }: { project: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="flex-none overflow-visible">
      <ellipse cx="50" cy="90.5" rx="42" ry="3" opacity=".2" />
      <path d="M9 34 23 15h54l14 19Z" fill="#e8cfa8" />
      <path d="M9 34h82v50a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5Z" fill="#cfa877" />
      <path d="M9 34h82v5H9Z" opacity=".1" />
      <path d="M41.5 34 43 15h14l1.5 19v13.5l-2.8-2-2.9 2-2.8-2-2.8 2-2.9-2-2.8 2Z" fill="#f6ead2" opacity=".86" />
      {hasProjectIcon(project) && <image href={picture(projectIcon(project), 256)} x="31" y="46" width="38" height="38" style={{ filter: "drop-shadow(0 1px 1px rgb(60 36 8 / .45))" }} />}
      <path d="M9.6 34.5h80.8" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" />
    </svg>
  );
}

/** A web address: its page in a small window. */
function Site({ src, size }: { src: string; size: number }) {
  return (
    <span className="relative block" style={{ width: size, height: size * 0.76 }}>
      <span className="absolute inset-0 overflow-hidden rounded-[6%] bg-white shadow-[0_0_0_.6px_rgb(0_0_0/.35),0_2px_5px_rgb(0_0_0/.25)]">
        <span className="absolute inset-x-0 top-0 z-10 flex h-[13%] items-center gap-[3%] bg-[#eceef0] px-[4%]">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="aspect-square w-[4.5%] rounded-full" style={{ background: c }} />)}
        </span>
        <span className="absolute inset-x-0 bottom-0 top-[13%]"><Image src={src} alt="" fill draggable={false} sizes={`${Math.ceil(size * 2)}px`} className="object-cover object-top" /></span>
      </span>
      {size >= 44 && <span className="absolute -bottom-[8%] -left-[3%]"><AppIcon id="safari" size={size * 0.34} /></span>}
    </span>
  );
}
