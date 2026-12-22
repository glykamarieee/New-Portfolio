"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { copyText, openApp, openInfo } from "@/lib/actions";
import { findFiles, home, nodeAt, parentOf, trail, type FileArt, type FileNode } from "@/lib/files";
import { useTrail } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { useMenus, useUI } from "@/lib/store/ui";
import { AppIcon, FileIcon, FolderIcon, TrashIcon } from "../icons/app-icons";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { SearchField, ToolButton } from "../ui/bits";
import { Segments, SideHeading, SideItem } from "../ui/panes";

type View = "icons" | "list" | "columns";

const PLACES: { path: string; glyph: GlyphName }[] = [
  { path: "", glyph: "home" },
  { path: "projects", glyph: "folder" },
  { path: "about", glyph: "person" },
  { path: "certificates", glyph: "pass" },
  { path: "skills", glyph: "code" },
  { path: "photos", glyph: "image" },
  { path: "applications", glyph: "grid" },
];

export function FileArtwork({ art, size }: { art: FileArt; size: number }) {
  if (art.type === "folder") return <FolderIcon size={size} emblem={art.emblem} />;
  if (art.type === "app") return <AppIcon id={art.app} size={size * 0.9} />;
  if (art.type === "trash") return <TrashIcon size={size} full />;
  if (art.type === "file") return <FileIcon size={size} tag={art.tag} />;
  return (
    <span className="relative block overflow-hidden rounded-[3px] bg-white shadow-[0_0_0_1px_var(--hairline),0_1px_4px_rgb(0_0_0/.2)]" style={{ width: size, height: size * 0.76 }}>
      <Image src={art.src} alt="" fill sizes={`${Math.ceil(size * 2)}px`} className="object-cover object-top" />
    </span>
  );
}

const openNode = (node: FileNode, from?: Element | null) => {
  if (node.href) window.open(node.href, "_blank", "noreferrer");
  else if (node.open) openApp(node.open.app, node.open.params, from);
};

export default function Finder() {
  const { id, params, setParams, setTitle, compact, shell } = useWindow();
  const path = nodeAt(params.item)?.children ? (params.item ?? "") : parentOf(params.item ?? "");
  const folder = nodeAt(path) ?? home;
  const [view, setView] = useState<View>("icons");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string | null>(null);
  const phone = shell === "phone";
  const touch = shell !== "desktop";
  const shown = phone ? "list" : view;

  const found = useMemo(() => findFiles(query), [query]);
  const items = query.trim() ? found : (folder.children ?? []);
  const picked = items.find((n) => n.path === chosen);

  useEffect(() => setTitle(query.trim() ? "Search" : folder.name), [folder.name, query, setTitle]);

  const go = (next: string) => {
    setQuery("");
    setChosen(null);
    setParams(next ? { item: next } : {});
  };
  const { canBack, canForward, back, forward } = useTrail(path, go);
  const activate = (node: FileNode, from?: Element | null) => (node.children ? go(node.path) : openNode(node, from));

  useMenus(
    id,
    () => [
      {
        title: "File",
        items: [
          { label: "Open", disabled: !picked, run: () => picked && activate(picked) },
          { label: "Get Info", run: () => openInfo(path.startsWith("projects/") ? `project:${path.split("/")[1]}` : path === "about" ? "folder:about" : "portfolio", folder.name) },
          { label: "Copy Link to Folder", run: () => void copyText(window.location.origin + appPath("finder", path ? { item: path } : {})) },
        ],
      },
      {
        title: "View",
        items: [
          { label: "As Icons", checked: view === "icons", run: () => setView("icons") },
          { label: "As List", checked: view === "list", run: () => setView("list") },
          { label: "As Columns", checked: view === "columns", run: () => setView("columns") },
        ],
      },
      {
        title: "Go",
        items: [
          { label: "Back", disabled: !canBack, run: back },
          { label: "Forward", disabled: !canForward, run: forward },
          { label: "Enclosing Folder", disabled: !path, run: () => go(parentOf(path)) },
          "divider",
          ...PLACES.filter((p) => nodeAt(p.path)).map((p) => ({ label: nodeAt(p.path)!.name, run: () => go(p.path) })),
        ],
      },
    ],
    [picked?.path, path, view, canBack, canForward],
  );

  const context = (node: FileNode) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setChosen(node.path);
    const link = node.href ?? (node.children ? appPath("finder", { item: node.path }) : node.open ? appPath(node.open.app, node.open.params) : "/");
    useUI.getState().openContext({
      x: e.clientX,
      y: e.clientY,
      label: node.name,
      items: [
        { label: "Open", run: () => activate(node) },
        { label: "Copy Link", run: () => void copyText(node.href ? link : window.location.origin + link) },
      ],
    });
  };

  /** One click selects, two open. A tap or Enter opens straight away. */
  const handlers = (node: FileNode) => ({
    onClick: (e: React.MouseEvent) => {
      if (e.detail === 0 || touch) activate(node, e.currentTarget);
      else setChosen(node.path);
    },
    onDoubleClick: (e: React.MouseEvent) => !touch && activate(node, e.currentTarget),
    onContextMenu: context(node),
  });

  return (
    <div className="flex h-full">
      {!compact && (
        <div className="vibrant flex w-[184px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
          <div data-drag className="h-[52px] flex-none" />
          <nav aria-label="Places" className="scroll flex-1 px-[10px] pb-3">
            <SideHeading>Favorites</SideHeading>
            {PLACES.map(({ path: place, glyph }) => {
              const node = nodeAt(place);
              return node && <SideItem key={place} glyph={glyph} label={node.name} active={!query && place === path} onClick={() => go(place)} />;
            })}
          </nav>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <div data-drag className={`flex h-[52px] flex-none items-center gap-1 border-b border-line pr-3 ${compact ? "lights-gap" : "pl-2"}`}>
          <ToolButton glyph="left" label="Back" disabled={!canBack && !(compact && path)} onClick={() => (canBack ? back() : go(parentOf(path)))} />
          {!phone && <ToolButton glyph="right" label="Forward" disabled={!canForward} onClick={forward} />}
          <h2 className="ml-1 min-w-0 flex-1 truncate text-base font-semibold">{query.trim() ? "Search" : folder.name}</h2>
          {!phone && (
            <Segments
              label="View"
              value={view}
              onChange={setView}
              options={[
                { value: "icons", label: "Icons", glyph: "grid" },
                { value: "list", label: "List", glyph: "list" },
                { value: "columns", label: "Columns", glyph: "columns" },
              ]}
            />
          )}
          <SearchField label="Search" value={query} onChange={setQuery} className={phone ? "w-[128px]" : "ml-2 w-[150px]"} />
        </div>

        {query.trim() && !items.length ? (
          <p className="grid flex-1 place-items-center text-label-2">No files match “{query}”.</p>
        ) : shown === "icons" ? (
          <IconView items={items} chosen={chosen} handlers={handlers} onClear={() => setChosen(null)} />
        ) : shown === "list" ? (
          <ListView items={items} chosen={chosen} handlers={handlers} phone={phone} />
        ) : query.trim() ? (
          <ListView items={items} chosen={chosen} handlers={handlers} phone={false} />
        ) : (
          <ColumnView path={path} chosen={chosen} setChosen={setChosen} go={go} context={context} touch={touch} />
        )}

        <div className="flex h-[27px] flex-none items-center justify-between gap-3 border-t border-line px-3 text-xs text-label-2 [[data-shell=phone]_&]:h-[36px]">
          <ol className="flex min-w-0 items-center gap-1 overflow-hidden" aria-label="Path">
            {trail(path).map((node, i, all) => (
              <li key={node.path} className="flex min-w-0 items-center gap-1">
                {i > 0 && <Glyph name="right" size={9} />}
                <button type="button" onClick={() => go(node.path)} aria-current={i === all.length - 1 ? "location" : undefined} className="truncate rounded-[3px] px-0.5 hover:text-label hover:underline">
                  {node.name}
                </button>
              </li>
            ))}
          </ol>
          <span className="flex-none" aria-live="polite">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>
      </div>
    </div>
  );
}

type Handlers = (node: FileNode) => {
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
};

function IconView({ items, chosen, handlers, onClear }: { items: FileNode[]; chosen: string | null; handlers: Handlers; onClear: () => void }) {
  const grid = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={grid}
      className="scroll grid flex-1 content-start gap-x-1 gap-y-2 p-3"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))" }}
      onClick={(e) => e.target === e.currentTarget && onClear()}
      onKeyDown={(e) => {
        const all = [...(grid.current?.children ?? [])] as HTMLElement[];
        const at = all.indexOf(document.activeElement as HTMLElement);
        if (at < 0) return;
        const across = Math.max(1, all.filter((el) => el.offsetTop === all[0].offsetTop).length);
        const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: across, ArrowUp: -across }[e.key];
        if (!step) return;
        e.preventDefault();
        all[Math.min(all.length - 1, Math.max(0, at + step))]?.focus();
      }}
    >
      {items.map((node) => {
        const on = node.path === chosen;
        return (
          <button key={node.path} type="button" title={node.kind} aria-pressed={on} {...handlers(node)} className="flex h-[112px] flex-col items-center rounded-[8px] pt-1">
            <span className={`grid size-[74px] place-items-center rounded-[8px] ${on ? "bg-fill-2" : ""}`}>
              <FileArtwork art={node.art} size={62} />
            </span>
            <span className={`mt-1 line-clamp-2 max-w-full break-words rounded-[4px] px-1.5 text-center text-xs ${on ? "bg-accent text-white" : ""}`}>{node.name}</span>
          </button>
        );
      })}
    </div>
  );
}

function ListView({ items, chosen, handlers, phone }: { items: FileNode[]; chosen: string | null; handlers: Handlers; phone: boolean }) {
  const [sort, setSort] = useState<{ by: "name" | "kind" | "date"; up: boolean } | null>(null);
  const rows = useMemo(() => {
    if (!sort) return items;
    return [...items].sort((a, b) => (a[sort.by] ?? "").localeCompare(b[sort.by] ?? "", "en", { numeric: true }) * (sort.up ? 1 : -1));
  }, [items, sort]);

  return (
    <div className="scroll flex-1">
      <table className="w-full table-fixed border-collapse text-left">
        {!phone && <thead className="sticky top-0 z-10 bg-window text-xs text-label-2">
          <tr>
            {(["name", "date", "kind"] as const).map((by) => (
              <th key={by} scope="col" aria-sort={sort?.by === by ? (sort.up ? "ascending" : "descending") : "none"} className={`border-b border-line px-3 font-medium ${by === "name" ? "" : by === "date" ? "w-[120px]" : "w-[150px]"}`}>
                <button type="button" onClick={() => setSort((s) => (s?.by === by ? { by, up: !s.up } : { by, up: true }))} className="flex h-[26px] w-full items-center gap-1 text-left">
                  {{ name: "Name", date: "Date", kind: "Kind" }[by]}
                  {sort?.by === by && <Glyph name={sort.up ? "up" : "down"} size={10} />}
                </button>
              </th>
            ))}
          </tr>
        </thead>}
        <tbody>
          {rows.map((node, i) => {
            const on = node.path === chosen;
            return (
              <tr key={node.path} onContextMenu={handlers(node).onContextMenu} className={on ? "bg-accent text-white" : phone ? "border-b border-line" : i % 2 ? "bg-fill/50" : ""}>
                <td className="p-0" colSpan={phone ? 3 : 1}>
                  <button type="button" {...handlers(node)} className={`flex w-full items-center gap-2 px-3 text-left outline-offset-[-2px] ${phone ? "min-h-[56px] gap-3 px-4" : "min-h-[26px] [[data-shell=tablet]_&]:min-h-[44px]"}`}>
                    <span className={`grid flex-none place-items-center ${phone ? "size-[36px]" : "size-[18px]"}`}>
                      <FileArtwork art={node.art} size={phone ? 34 : 18} />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{node.name}</span>
                    {phone && <Glyph name="right" size={13} className="text-label-3" />}
                  </button>
                </td>
                {!phone && <td className={`truncate px-3 ${on ? "" : "text-label-2"}`}>{node.date ?? ""}</td>}
                {!phone && <td className={`truncate px-3 ${on ? "" : "text-label-2"}`}>{node.kind}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ColumnView({
  path, chosen, setChosen, go, context, touch,
}: {
  path: string;
  chosen: string | null;
  setChosen: (path: string | null) => void;
  go: (path: string) => void;
  context: (node: FileNode) => (e: React.MouseEvent) => void;
  touch: boolean;
}) {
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
          className="scroll h-full w-[214px] flex-none border-r border-line p-[5px]"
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
                  aria-current={on ? "true" : undefined}
                  onClick={(e) => {
                    if (node.children) go(node.path);
                    else if (e.detail === 0 || touch) {
                      if (chosen === node.path) openNode(node, e.currentTarget);
                      else setChosen(node.path);
                    } else setChosen(node.path);
                  }}
                  onDoubleClick={(e) => openNode(node, e.currentTarget)}
                  onContextMenu={context(node)}
                  className={`flex min-h-[25px] w-full items-center gap-2 rounded-[5px] px-1.5 text-left [[data-shell=tablet]_&]:min-h-[44px] ${on ? (inTrail ? "bg-fill-2" : "bg-accent text-white") : ""}`}
                >
                  <span className="grid size-[18px] flex-none place-items-center">
                    <FileArtwork art={node.art} size={18} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{node.name}</span>
                  {node.children && <Glyph name="right" size={10} />}
                </button>
              </li>
            );
          })}
        </ul>
      ))}
      {leaf && !leaf.children && (
        <div className="flex w-[250px] flex-none flex-col items-center gap-3 p-5 text-center">
          <FileArtwork art={leaf.art} size={132} />
          <p className="text-base font-semibold leading-tight">{leaf.name}</p>
          <p className="text-xs text-label-2">{[leaf.kind, leaf.date].filter(Boolean).join(", ")}</p>
          {leaf.note && <p className="selectable line-clamp-6 text-label-2">{leaf.note}</p>}
          <button type="button" onClick={(e) => openNode(leaf, e.currentTarget)} className="rounded-[6px] bg-accent px-4 py-1.5 font-medium text-white">
            Open
          </button>
        </div>
      )}
    </div>
  );
}
