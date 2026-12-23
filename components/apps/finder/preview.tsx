"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import type { CodeData } from "@/lib/code";
import { loadCode } from "@/lib/code-data";
import { nodeAt, parentOf, type FileNode } from "@/lib/files";
import { useCalm, useDark } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { Brand, hasBrand } from "../../icons/brand";
import { Glyph } from "../../icons/glyphs";
import { Button, ToolButton } from "../../ui/bits";
import { FileArtwork } from "./art";

export const openNode = (node: FileNode, from?: Element | null) => {
  if (node.href) window.open(node.href, "_blank", "noreferrer");
  else if (node.open) openApp(node.open.app, node.open.params, from);
};
export const linkTo = (node: FileNode) => node.href ?? window.location.origin + (node.children ? appPath("finder", node.path ? { item: node.path } : {}) : node.open ? appPath(node.open.app, node.open.params) : "/");

/** "4 items", "780 × 1688" or "PDF document": the small line under a name. */
export const hint = (node: FileNode) => (node.children ? `${node.children.length} ${node.children.length === 1 ? "item" : "items"}` : (node.facts?.find(([label]) => label === "Dimensions")?.[1] ?? node.date ?? node.kind));

/* ------------------------------------------------------------ side preview */

/** The chosen file, or the folder you are in. */
export function Details({ node, onLook, plain }: { node: FileNode; onLook?: () => void; /** Without the picture, when it is already large beside it. */ plain?: boolean }) {
  const parent = nodeAt(parentOf(node.path));
  const facts: [string, string][] = [...(node.facts ?? []), ...(node.date && !node.facts?.some(([label]) => label === "Year") ? [["Date", node.date] as [string, string]] : []), ...(node.path && parent ? [["Where", parent.name] as [string, string]] : [])];
  const study = node.children?.find((c) => c.path.endsWith("/case-study"));
  return (
    <div className="scroll flex h-full flex-col px-5 pb-5 pt-4">
      {!plain && (
        <div key={node.path} className="looks-in mb-3 grid min-h-[176px] flex-none place-items-center">
          <FileArtwork art={node.art} size={node.art.type === "image" ? 208 : node.children ? 148 : 158} />
        </div>
      )}
      <h3 className="text-pretty break-words text-lg font-semibold leading-tight tracking-[-0.01em]">{node.name}</h3>
      <p className="mt-0.5 text-xs text-label-2">{node.children ? `${node.kind}, ${hint(node)}` : node.kind}</p>
      {node.note && node.kind !== "Plain text" && <p className="selectable mt-3 text-pretty text-sm">{node.note}</p>}
      {facts.length > 0 && (
        <dl className="mt-4 border-t border-line text-xs">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-line py-1.5">
              <dt className="flex-none text-label-2">{label}</dt>
              <dd className="selectable min-w-0 break-words text-right">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {node.stack && (
        <ul aria-label="Made with" className="mt-4 flex flex-wrap gap-2">
          {node.stack.map((name) => hasBrand(name) && <li key={name} title={name} className="grid size-[30px] place-items-center rounded-[9px] bg-fill"><Brand name={name} size={18} /><span className="sr-only">{name}</span></li>)}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {study && <Button look="primary" onClick={(e) => openNode(study, e.currentTarget)}>Case study</Button>}
        {!node.children && <Button look="primary" onClick={(e) => openNode(node, e.currentTarget)}>{node.kind.endsWith("app") && node.href ? "Download" : "Open"}</Button>}
        {onLook && !node.children && <Button onClick={onLook}>Quick Look</Button>}
        {(node.children || !onLook) && <Button onClick={() => void copyText(linkTo(node))}>Copy link</Button>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- quick look */

/** Space shows the file without opening its app, like on a Mac. */
export function QuickLook({ node, from, onClose, onStep, at }: { node: FileNode; from: { x: number; y: number }; onClose: () => void; onStep: (by: number) => void; at: string }) {
  const calm = useCalm();
  return (
    <motion.div
      role="group"
      aria-label={`Quick Look: ${node.name}`}
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.2, x: from.x, y: from.y }}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.2, x: from.x, y: from.y }}
      transition={calm ? { duration: 0.12 } : { type: "spring", stiffness: 380, damping: 34 }}
      className="absolute inset-x-[7%] inset-y-[4%] z-30 flex flex-col overflow-hidden rounded-[18px] bg-window shadow-window phone:inset-x-2"
    >
      <div className="flex h-[46px] flex-none items-center gap-1 border-b border-line pl-2 pr-3">
        <ToolButton glyph="close" label="Close Quick Look" onClick={onClose} />
        <h3 className="min-w-0 flex-1 truncate pl-1 font-semibold">{node.name}</h3>
        <span className="tnum mr-1 text-xs text-label-2 phone:hidden">{at}</span>
        <ToolButton glyph="left" label="Previous file" onClick={() => onStep(-1)} />
        <ToolButton glyph="right" label="Next file" onClick={() => onStep(1)} />
        <Button look="primary" onClick={(e) => openNode(node, e.currentTarget)}>{node.href ? "Visit" : "Open"}</Button>
      </div>
      <div className="relative min-h-0 flex-1 bg-window-2">
        <Inside node={node} />
      </div>
    </motion.div>
  );
}

function Inside({ node }: { node: FileNode }) {
  if (node.art.type === "image")
    return (
      <span className="absolute inset-5">
        <Image key={node.path} src={node.art.src} alt={node.note ?? node.name} fill sizes="900px" className="object-contain [filter:drop-shadow(0_0_.6px_rgb(0_0_0/.5))_drop-shadow(0_8px_22px_rgb(0_0_0/.22))]" />
      </span>
    );
  if (node.text)
    return (
      <div className="scroll absolute inset-0">
        <div className="selectable mx-auto max-w-[62ch] space-y-4 px-6 py-8 text-base leading-relaxed">{node.text.map((p) => <p key={p}>{p}</p>)}</div>
      </div>
    );
  if (node.code) return <Code path={node.code} />;
  return (
    <div className="scroll absolute inset-0 grid place-items-center p-6">
      <div className="grid max-w-[46ch] justify-items-center text-center">
        <FileArtwork art={node.art} size={210} />
        <p className="mt-6 text-lg font-semibold">{node.name}</p>
        <p className="text-label-2">{[node.kind, ...(node.facts ?? []).map(([label, value]) => `${label}: ${value}`)].join(", ")}</p>
        {node.note && <p className="selectable mt-3 text-pretty">{node.note}</p>}
      </div>
    </div>
  );
}

/** The real lines of a source file. */
function Code({ path }: { path: string }) {
  const dark = useDark();
  const [data, setData] = useState<CodeData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    loadCode().then((d) => alive && setData(d), () => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);
  const file = data?.files.find((f) => f.path === path);
  if (failed || (data && !file)) return <p className="grid h-full place-items-center text-label-2">This file could not be loaded.</p>;
  if (!data || !file) return <p className="grid h-full place-items-center text-label-2">Loading…</p>;
  return (
    <div className="scroll absolute inset-0 bg-window">
      <ol className="selectable w-max min-w-full py-4 pr-6 font-mono text-[12.5px] leading-[1.65]">
        {file.lines.map((line, i) => (
          <li key={i} className="flex whitespace-pre">
            <span aria-hidden="true" className="tnum w-[52px] flex-none select-none pr-4 text-right text-label-3">{i + 1}</span>
            <span>{line.map(([text, color], n) => <span key={n} style={{ color: data.colors[color][dark ? 1 : 0] }}>{text}</span>)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Shown when a search finds nothing. */
export function Nothing({ query }: { query: string }) {
  return (
    <div className="grid flex-1 place-content-center justify-items-center gap-2 text-center text-label-2">
      <Glyph name="search" size={34} className="text-label-3" />
      <p>No files match “{query}”.</p>
    </div>
  );
}
