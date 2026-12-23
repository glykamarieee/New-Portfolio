"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { copyText, openInfo } from "@/lib/actions";
import { site } from "@/lib/content";
import { findFiles, home, nodeAt, parentOf, trail, type FileNode } from "@/lib/files";
import { useTrail } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { useMenus, useUI } from "@/lib/store/ui";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { hasProjectIcon, ProjectIcon } from "../icons/project-icon";
import { useSize, useWindow } from "../system/window-context";
import { SearchField, Slider, ToolButton } from "../ui/bits";
import { Segments, SideHeading, SideItem } from "../ui/panes";
import { FileArtwork } from "./finder/art";
import { Details, linkTo, Nothing, openNode, QuickLook } from "./finder/preview";
import { ColumnView, GalleryView, IconView, ListView, type Handlers } from "./finder/views";

type View = "icons" | "list" | "columns" | "gallery";
const VIEWS: { value: View; label: string; glyph: GlyphName }[] = [
  { value: "icons", label: "Icons", glyph: "grid" },
  { value: "list", label: "List", glyph: "list" },
  { value: "columns", label: "Columns", glyph: "columns" },
  { value: "gallery", label: "Gallery", glyph: "gallery" },
];

const PLACES: { path: string; glyph: GlyphName }[] = [
  { path: "", glyph: "home" },
  { path: "about", glyph: "person" },
  { path: "certificates", glyph: "pass" },
  { path: "skills", glyph: "code" },
  { path: "photos", glyph: "image" },
  { path: "applications", glyph: "grid" },
];

/** Folders of pictures open as a gallery. The rest open as icons, larger where there are few. */
const naturalView = (path: string): View => (path === "certificates" || path.startsWith("photos/") ? "gallery" : "icons");
const naturalSize = (count: number) => (count <= 8 ? 110 : count <= 16 ? 98 : 78);

export default function Finder() {
  const { id, params, setParams, setTitle, compact, shell } = useWindow();
  const path = nodeAt(params.item)?.children ? (params.item ?? "") : parentOf(params.item ?? "");
  const folder = nodeAt(path) ?? home;
  const [picked, setPicked] = useState<View | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [side, setSide] = useState(true);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string | null>(params.item && params.item !== path ? params.item : null);
  const [look, setLook] = useState<{ x: number; y: number } | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const { w } = useSize(body);
  const phone = shell === "phone";
  const touch = shell !== "desktop";

  const searching = query.trim() !== "";
  const found = useMemo(() => findFiles(query), [query]);
  const items = searching ? found : (folder.children ?? []);
  const wanted = picked ?? naturalView(path);
  const view: View = phone ? (picked === "list" ? "list" : "icons") : searching && wanted === "columns" ? "list" : wanted;
  const size = phone ? 84 : (zoom ?? naturalSize(items.length));
  const file = items.find((n) => n.path === chosen) ?? (view === "gallery" ? items[0] : undefined);
  const aside = side && !compact && view !== "columns" && w >= 620;

  useEffect(() => setTitle(searching ? "Search" : folder.name), [folder.name, searching, setTitle]);

  const go = (next: string) => {
    setQuery("");
    setChosen(null);
    setLook(null);
    setParams(next ? { item: next } : {});
  };
  const { canBack, canForward, back, forward } = useTrail(path, go);
  const activate = (node: FileNode, from?: Element | null) => (node.children ? go(node.path) : openNode(node, from));

  /** Quick Look grows out of the file it shows. */
  const peek = () => {
    if (look || !file) return setLook(null);
    const box = body.current?.getBoundingClientRect();
    const el = body.current?.querySelector(`[data-file="${CSS.escape(file.path)}"]`)?.getBoundingClientRect();
    setChosen(file.path);
    setLook(box && el ? { x: el.left + el.width / 2 - box.left - box.width / 2, y: el.top + el.height / 2 - box.top - box.height / 2 } : { x: 0, y: 0 });
  };
  const step = (by: number) => {
    const at = items.findIndex((n) => n.path === file?.path);
    const next = items[(at + by + items.length) % items.length];
    if (next) setChosen(next.path);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === " " && file && (e.target as HTMLElement).dataset.file) {
      e.preventDefault();
      peek();
    } else if (look && e.key === "Escape") {
      e.stopPropagation();
      setLook(null);
    } else if (look && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      e.stopPropagation();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  };

  useMenus(
    id,
    () => [
      {
        title: "File",
        items: [
          { label: "Open", disabled: !file, run: () => file && activate(file) },
          { label: "Quick Look", disabled: !file, run: peek },
          { label: "Get Info", run: () => openInfo(path.startsWith("projects/") ? `project:${path.split("/")[1]}` : path === "about" ? "folder:about" : "portfolio", folder.name) },
          { label: "Copy Link to Folder", run: () => void copyText(window.location.origin + appPath("finder", path ? { item: path } : {})) },
        ],
      },
      {
        title: "View",
        items: [...VIEWS.map((v) => ({ label: `As ${v.label}`, checked: view === v.value, run: () => setPicked(v.value) })), "divider", { label: "Show Preview", checked: side, run: () => setSide(!side) }],
      },
      {
        title: "Go",
        items: [
          { label: "Back", disabled: !canBack, run: back },
          { label: "Forward", disabled: !canForward, run: forward },
          { label: "Enclosing Folder", disabled: !path, run: () => go(parentOf(path)) },
          "divider",
          ...["", "projects", ...PLACES.slice(1).map((p) => p.path)].flatMap((p) => nodeAt(p) ?? []).map((node) => ({ label: node.name, run: () => go(node.path) })),
        ],
      },
    ],
    [file?.path, path, view, side, look, canBack, canForward],
  );

  const context = (node: FileNode) => (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setChosen(node.path);
    useUI.getState().openContext({
      x: e.clientX,
      y: e.clientY,
      label: node.name,
      items: [
        { label: "Open", run: () => activate(node) },
        { label: "Copy Link", run: () => void copyText(linkTo(node)) },
      ],
    });
  };

  /** One click selects, two open. A tap or Enter opens straight away. */
  const handlers: Handlers = (node) => ({
    onClick: (e) => {
      if (e.detail === 0 || touch) activate(node, e.currentTarget);
      else setChosen(node.path);
    },
    onDoubleClick: (e) => !touch && activate(node, e.currentTarget),
    onContextMenu: context(node),
  });
  const shared = { items, chosen: file?.path ?? null, handlers, choose: setChosen };

  return (
    <div className="flex h-full">
      {!compact && (
        <div className="vibrant flex w-[204px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
          <div data-drag className="h-[52px] flex-none" />
          <nav aria-label="Places" className="scroll flex-1 px-[10px] pb-3">
            <SideHeading>Favorites</SideHeading>
            {PLACES.map(({ path: place, glyph }) => {
              const node = nodeAt(place);
              return node && <SideItem key={place} glyph={glyph} label={node.name} active={!searching && place === path} onClick={() => go(place)} />;
            })}
            <SideHeading>Projects</SideHeading>
            <SideItem glyph="folder" label="All projects" active={!searching && path === "projects"} onClick={() => go("projects")} />
            {site.projects.map((p) => (
              <SideItem
                key={p.slug}
                icon={hasProjectIcon(p.slug) ? <ProjectIcon slug={p.slug} size={18} className="-ml-px" /> : undefined}
                glyph="folder"
                label={p.title}
                active={!searching && path === `projects/${p.slug}`}
                onClick={() => go(`projects/${p.slug}`)}
              />
            ))}
          </nav>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <div data-drag className={`flex h-[52px] flex-none items-center gap-1 border-b border-line pr-3 ${compact ? "lights-gap" : "pl-3"}`}>
          <span className={phone ? "contents" : "mr-1 flex rounded-full bg-fill p-[2px]"}>
            <ToolButton glyph="left" label="Back" disabled={!canBack && !(compact && path)} onClick={() => (canBack ? back() : go(parentOf(path)))} />
            {!phone && <ToolButton glyph="right" label="Forward" disabled={!canForward} onClick={forward} />}
          </span>
          <h2 className="ml-1 min-w-0 flex-1 truncate text-base font-semibold">{searching ? "Search" : folder.name}</h2>
          {phone ? (
            <ToolButton glyph={view === "list" ? "grid" : "list"} label={view === "list" ? "Show as icons" : "Show as a list"} onClick={() => setPicked(view === "list" ? "icons" : "list")} />
          ) : (
            <Segments label="View" value={view} onChange={setPicked} options={VIEWS} />
          )}
          {!compact && <ToolButton glyph="info" label={side ? "Hide preview" : "Show preview"} active={side} onClick={() => setSide(!side)} className="ml-1" />}
          <SearchField label="Search" value={query} onChange={setQuery} className={phone ? "w-[116px]" : "ml-1 w-[160px]"} />
        </div>

        <div className="flex min-h-0 flex-1" onKeyDownCapture={keys}>
          <div ref={body} className="relative flex min-w-0 flex-1 flex-col">
            {searching && !items.length ? (
              <Nothing query={query} />
            ) : view === "icons" ? (
              <IconView {...shared} size={size} phone={phone} />
            ) : view === "list" ? (
              <ListView {...shared} phone={phone} />
            ) : view === "gallery" ? (
              <GalleryView {...shared} touch={touch} />
            ) : (
              <ColumnView path={path} chosen={chosen} choose={setChosen} go={go} context={context} touch={touch} />
            )}
            <AnimatePresence>
              {look && file && <QuickLook key="look" node={file} from={look} at={`${items.indexOf(file) + 1} of ${items.length}`} onClose={() => setLook(null)} onStep={step} />}
            </AnimatePresence>
          </div>
          {aside && (
            <aside aria-label="Preview" className="w-[252px] flex-none border-l border-line bg-window">
              <Details node={file ?? folder} onLook={peek} plain={view === "gallery"} />
            </aside>
          )}
        </div>

        <div className="flex h-[32px] flex-none items-center gap-4 border-t border-line px-4 text-xs text-label-2 touch:h-[44px]">
          <ol className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden" aria-label="Path">
            {trail(path).map((node, i, all) => (
              <li key={node.path} className="flex min-w-0 items-center gap-1">
                {i > 0 && <Glyph name="right" size={9} />}
                <button type="button" onClick={() => go(node.path)} aria-current={i === all.length - 1 ? "location" : undefined} className="flex min-w-0 items-center gap-1.5 rounded-[5px] px-1 py-0.5 hover:bg-fill hover:text-label touch:min-h-[40px] touch:px-1.5">
                  <span className="flex-none phone:hidden"><FileArtwork art={node.art} size={15} /></span>
                  <span className="truncate">{node.name}</span>
                </button>
              </li>
            ))}
          </ol>
          <span className="tnum flex-none" aria-live="polite">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
          {!phone && view === "icons" && (
            <span className="flex w-[96px] flex-none items-center">
              <Slider label="Icon size" min={56} max={168} value={size} text={`${size} pixels`} onChange={setZoom} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
