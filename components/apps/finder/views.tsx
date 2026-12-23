"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { nodeAt, trail, type FileNode } from "@/lib/files";
import { Glyph } from "../../icons/glyphs";
import { FileArtwork } from "./art";
import { Details, hint, openNode } from "./preview";

export type Handlers = (node: FileNode) => {
  onClick: (e: MouseEvent) => void;
  onDoubleClick: (e: MouseEvent) => void;
  onContextMenu: (e: MouseEvent) => void;
};
export interface ViewProps {
  items: FileNode[];
  chosen: string | null;
  handlers: Handlers;
  choose: (path: string | null) => void;
}

/* ------------------------------------------------------------------- icons */

export function IconView({ items, chosen, handlers, choose, size, phone }: ViewProps & { size: number; phone: boolean }) {
  const grid = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent) => {
    const all = [...(grid.current?.children ?? [])] as HTMLElement[];
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const across = Math.max(1, all.filter((el) => el.offsetTop === all[0].offsetTop).length);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.min(all.length - 1, Math.max(0, at + step));
    all[next]?.focus();
    choose(items[next].path);
  };
  return (
    <div
      ref={grid}
      className="scroll grid flex-1 content-start gap-x-2 gap-y-4 px-5 py-5 phone:gap-x-1 phone:px-3"
      style={{ gridTemplateColumns: phone ? "repeat(3, minmax(0, 1fr))" : `repeat(auto-fill, minmax(${size + 34}px, 1fr))` }}
      onClick={(e) => e.target === e.currentTarget && choose(null)}
      onKeyDown={move}
    >
      {items.map((node) => {
        const on = node.path === chosen;
        return (
          <button key={node.path} type="button" data-file={node.path} aria-pressed={phone ? undefined : on} {...handlers(node)} className="flex min-w-0 flex-col items-center rounded-[10px]">
            <span className={`grid place-items-center rounded-[14px] transition-colors duration-150 ${on ? "bg-fill-2" : ""}`} style={{ width: size + 22, height: size + 18 }}>
              <FileArtwork art={node.art} size={size} />
            </span>
            <span className={`mt-1.5 line-clamp-2 max-w-full break-words rounded-[6px] px-1.5 text-center phone:px-0 text-sm leading-[1.3] ${on ? "bg-accent text-white" : ""}`}>{node.name}</span>
            {size >= 76 && <span className="tnum mt-0.5 max-w-full truncate text-2xs text-label-2">{hint(node)}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------- list */

export function ListView({ items, chosen, handlers, phone }: ViewProps & { phone: boolean }) {
  const [sort, setSort] = useState<{ by: "name" | "kind" | "date"; up: boolean } | null>(null);
  const rows = useMemo(() => {
    if (!sort) return items;
    return [...items].sort((a, b) => (a[sort.by] ?? "").localeCompare(b[sort.by] ?? "", "en", { numeric: true }) * (sort.up ? 1 : -1));
  }, [items, sort]);

  return (
    <div className={`scroll flex-1 ${phone ? "" : "px-2.5 pb-2"}`}>
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        {!phone && (
          <thead className="sticky top-0 z-10 bg-window text-xs text-label-2">
            <tr>
              {(["name", "date", "kind"] as const).map((by) => (
                <th key={by} scope="col" aria-sort={sort?.by === by ? (sort.up ? "ascending" : "descending") : "none"} className={`border-b border-line px-3 font-medium ${by === "name" ? "" : by === "date" ? "w-[120px]" : "w-[150px]"}`}>
                  <button type="button" onClick={() => setSort((s) => (s?.by === by ? { by, up: !s.up } : { by, up: true }))} className="flex h-[30px] w-full items-center gap-1 text-left">
                    {{ name: "Name", date: "Date", kind: "Kind" }[by]}
                    {sort?.by === by && <Glyph name={sort.up ? "up" : "down"} size={10} />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((node, i) => {
            const on = node.path === chosen;
            const cell = `truncate px-3 ${on ? "" : "text-label-2"}`;
            return (
              <tr key={node.path} onContextMenu={handlers(node).onContextMenu} className={on ? "bg-accent text-white" : !phone && i % 2 ? "bg-fill/60" : ""}>
                <td className={`p-0 ${phone ? "border-b border-line" : "rounded-l-[8px]"}`} colSpan={phone ? 3 : 1}>
                  <button type="button" data-file={node.path} {...handlers(node)} className={`flex w-full items-center gap-2.5 text-left -outline-offset-2 ${phone ? "min-h-[62px] gap-3.5 px-4" : "min-h-[34px] rounded-[8px] px-3 tablet:min-h-[46px]"}`}>
                    <span className={`grid flex-none place-items-center ${phone ? "size-[44px]" : "size-[26px]"}`}>
                      <FileArtwork art={node.art} size={phone ? 44 : 25} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{node.name}</span>
                      {phone && <span className="tnum block truncate text-xs text-label-2">{hint(node)}</span>}
                    </span>
                    {phone && <Glyph name="right" size={13} className="text-label-3" />}
                  </button>
                </td>
                {!phone && <td className={`tnum ${cell}`}>{node.date ?? ""}</td>}
                {!phone && <td className={`${cell} rounded-r-[8px]`}>{node.children ? `${node.kind}, ${hint(node)}` : node.kind}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ----------------------------------------------------------------- columns */

export function ColumnView({ path, chosen, choose, go, context, touch }: { path: string; chosen: string | null; choose: (path: string | null) => void; go: (path: string) => void; context: (node: FileNode) => (e: MouseEvent) => void; touch: boolean }) {
  const folders = trail(path);
  const leaf = nodeAt(chosen ?? undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    root.current?.scrollTo({ left: root.current.scrollWidth, behavior: "smooth" });
  }, [path, chosen]);

  return (
    <div ref={root} className="scroll flex flex-1">
      {folders.map((folder, depth) => (
        <ul
          key={folder.path}
          aria-label={folder.name}
          className="scroll h-full w-[222px] flex-none border-r border-line p-[7px]"
          onKeyDown={(e) => {
            const buttons = [...e.currentTarget.querySelectorAll("button")];
            const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
            if (e.key === "ArrowDown") buttons[Math.min(buttons.length - 1, at + 1)]?.focus();
            else if (e.key === "ArrowUp") buttons[Math.max(0, at - 1)]?.focus();
            else if (e.key === "ArrowRight") buttons[at]?.click();
            else if (e.key === "ArrowLeft" && depth > 0) go(folders[depth - 1].path);
            else return;
            e.preventDefault();
          }}
        >
          {folder.children?.map((node) => {
            const inTrail = folders[depth + 1]?.path === node.path;
            const on = inTrail || chosen === node.path;
            return (
              <li key={node.path}>
                <button
                  type="button"
                  data-file={node.path}
                  aria-current={on ? "true" : undefined}
                  onClick={(e) => {
                    if (node.children) go(node.path);
                    else if ((e.detail === 0 || touch) && chosen === node.path) openNode(node, e.currentTarget);
                    else choose(node.path);
                  }}
                  onDoubleClick={(e) => openNode(node, e.currentTarget)}
                  onContextMenu={context(node)}
                  className={`flex min-h-[31px] w-full items-center gap-2 rounded-[8px] px-2 text-left tablet:min-h-[46px] ${on ? (inTrail ? "bg-fill-2" : "bg-accent text-white") : "hover:bg-fill"}`}
                >
                  <span className="grid size-[22px] flex-none place-items-center"><FileArtwork art={node.art} size={22} /></span>
                  <span className="min-w-0 flex-1 truncate">{node.name}</span>
                  {node.children && <Glyph name="right" size={10} className={inTrail ? "" : "text-label-3"} />}
                </button>
              </li>
            );
          })}
        </ul>
      ))}
      {leaf && !leaf.children && <div className="min-w-[260px] max-w-[380px] flex-1"><Details node={leaf} /></div>}
    </div>
  );
}

/* ----------------------------------------------------------------- gallery */

/** One file at a time, large, over a strip of all of them. */
export function GalleryView({ items, chosen, handlers, choose, touch }: ViewProps & { touch: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const at = Math.max(0, items.findIndex((n) => n.path === chosen));
  const node = items[at];

  useEffect(() => {
    const el = strip.current?.children[at] as HTMLElement | undefined;
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [at]);
  if (!node) return <div className="flex-1" />;
  const { onDoubleClick, onContextMenu } = handlers(node);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-0 flex-1" onDoubleClick={onDoubleClick} onContextMenu={onContextMenu}>
        <div key={node.path} className="looks-in absolute inset-x-6 bottom-3 top-5 grid place-items-center">
          {node.art.type === "image" ? (
            <Image src={node.art.src} alt={node.note ?? node.name} fill sizes="900px" draggable={false} className="object-contain [filter:drop-shadow(0_0_.6px_rgb(0_0_0/.5))_drop-shadow(0_10px_24px_rgb(0_0_0/.24))]" />
          ) : (
            <FileArtwork art={node.art} size={230} />
          )}
        </div>
      </div>
      <p className="px-6 pb-2.5 text-center text-sm"><b className="font-semibold">{node.name}</b> <span className="tnum text-label-2">{hint(node)}</span></p>
      <div
        ref={strip}
        role="listbox"
        aria-label="Files"
        aria-orientation="horizontal"
        className="no-bar relative flex h-[92px] flex-none items-center gap-1 overflow-x-auto border-t border-line bg-window-2 px-4"
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (!step) return;
          e.preventDefault();
          const next = Math.min(items.length - 1, Math.max(0, at + step));
          choose(items[next].path);
          (strip.current?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
        }}
      >
        {items.map((n, i) => (
          <button
            key={n.path}
            type="button"
            role="option"
            data-file={n.path}
            aria-selected={i === at}
            aria-label={n.name}
            title={n.name}
            tabIndex={i === at ? 0 : -1}
            onClick={(e) => (touch && i === at ? handlers(n).onClick(e) : e.detail === 0 ? handlers(n).onClick(e) : choose(n.path))}
            onDoubleClick={handlers(n).onDoubleClick}
            onContextMenu={handlers(n).onContextMenu}
            className="grid size-[72px] flex-none place-items-center rounded-[12px] transition-colors duration-150 first:ml-auto last:mr-auto hover:bg-fill aria-selected:bg-fill-2 aria-selected:shadow-[inset_0_0_0_2px_var(--accent-text)]"
          >
            <FileArtwork art={n.art} size={54} />
          </button>
        ))}
      </div>
    </div>
  );
}
