"use client";

import { motion } from "motion/react";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { copyText, openApp, openInfo } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { site, SHOW_TODO } from "@/lib/content";
import { useCalm, useViewport, type Shell } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { track } from "@/lib/pointer";
import { useDesktop, type IconSpot } from "@/lib/store/desktop";
import { useUI, type MenuEntry } from "@/lib/store/ui";
import { useWindows } from "@/lib/store/windows";
import { MENU_BAR } from "@/lib/windows/geometry";
import { FileIcon, FolderIcon, TrashIcon } from "../icons/app-icons";

const CELL = { w: 128, h: 126 };

interface DesktopItem {
  id: string;
  label: string;
  kind: string;
  icon: ReactNode;
  open: (from: Element | null) => void;
  more?: MenuEntry[];
}

const copyLink = (path: string): MenuEntry => ({ label: "Copy Link", run: () => void copyText(window.location.origin + path) });

const about: DesktopItem = {
  id: "folder:about",
  label: "About Me",
  kind: "folder",
  icon: <FolderIcon size={90} emblem="person" />,
  open: (from) => openApp("finder", { item: "about" }, from),
  more: [{ label: "Read the Bio", run: () => openApp("notes") }],
};
const resume: DesktopItem = {
  id: "resume",
  label: "Resume.pdf",
  kind: "PDF document",
  icon: <FileIcon size={80} tag="PDF" />,
  open: (from) => openApp("preview", undefined, from),
  more: site.hasResume ? [{ label: "Download", run: () => window.open(site.profile.resume, "_blank") }] : undefined,
};
const bin: DesktopItem = {
  id: "trash",
  label: "Don't Look",
  kind: "trash can",
  icon: <TrashIcon size={78} peek />,
  open: (from) => openApp("trash", undefined, from),
  more: [{ label: "Empty Trash…", run: () => openApp("trash", { item: "empty" }) }],
};
const projects = site.projects.map<DesktopItem>((p) => ({
  id: `project:${p.slug}`,
  label: p.title || "[TODO] Project",
  kind: "project folder",
  icon: <FolderIcon size={90} emblem={p.emblem} />,
  open: (from) => openApp("safari", { project: p.slug }, from),
  more: [
    ...(p.live ? [{ label: "Open Live Site", run: () => openApp("safari", { project: p.slug, view: "live" }) }] : []),
    { label: "Show in Finder", run: () => openApp("finder", { item: `projects/${p.slug}` }) }, copyLink(appPath("safari", { project: p.slug })),
  ],
}));

const items: DesktopItem[] = [about, ...(site.hasResume || SHOW_TODO ? [resume] : []), ...projects, bin];

/** A loose scatter that never covers the hero, whatever the screen size. */
function scatter(vw: number, vh: number, dock: number): Record<string, { x: number; y: number }> {
  const spots: Record<string, { x: number; y: number }> = {};
  const floor = vh - dock - 18 - CELL.h;
  const wobble = [0, 13, -11, 8, -15, 10, -6, 14];
  const portrait = vh > vw;

  if (portrait) {
    const count = projects.length;
    const pitch = count > 1 ? (vw - 72 - CELL.w) / (count - 1) : 0;
    const top = vh * 0.56;
    projects.forEach((p, i) => (spots[p.id] = { x: 36 + i * pitch, y: top + (i % 2) * 64 + wobble[i % 8] }));
    spots[about.id] = { x: 44, y: Math.min(floor, top + 214) };
    spots[resume.id] = { x: 172, y: Math.min(floor, top + 226) };
  } else {
    const word = Math.min(250, vw * 0.14, vh * 0.29) * 3.4;
    const spread = Math.max(84, Math.min(250, (vw - word) / 2 - 32 - CELL.w));
    const top = Math.min(174, vh * 0.2);
    const room = floor - 116 - top;
    const step = projects.length > 1 ? Math.min(106, room / (projects.length - 1)) : 0;
    projects.forEach((p, i) => {
      const inner = i % 2 === 0;
      spots[p.id] = { x: vw - CELL.w - 26 - spread * (inner ? 0.86 : 0.14) - wobble[i % 8], y: top + i * step };
    });
    const under = Math.min(336, vh * 0.42);
    spots[about.id] = { x: 34, y: Math.min(under, floor - 134) };
    spots[resume.id] = { x: 48, y: Math.min(under + 134, floor) };
  }
  spots[bin.id] = { x: vw - CELL.w - 40, y: floor };
  return spots;
}

/** After Clean Up: columns from the top right, as on a Mac. */
function columns(vw: number, vh: number, dock: number) {
  const spots: Record<string, { x: number; y: number }> = {};
  const rows = Math.max(1, Math.floor((vh - dock - MENU_BAR - 24) / (CELL.h + 6)));
  items.forEach((item, i) => {
    spots[item.id] = { x: vw - 16 - CELL.w * (Math.floor(i / rows) + 1), y: MENU_BAR + 16 + (i % rows) * (CELL.h + 6) };
  });
  return spots;
}

export function DesktopIcons({ shell }: { shell: Shell }) {
  const { w: vw, h: vh } = useViewport();
  const calm = useCalm();
  const ready = useUI((s) => s.phase === "ready");
  const dock = useWindows((s) => s.dockSpace);
  const saved = useDesktop((s) => s.spots);
  const tidy = useDesktop((s) => s.tidy);
  const [selected, setSelected] = useState<string[]>([]);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const dragged = useRef(false);

  const places = useMemo(() => {
    const base = tidy ? columns(vw, vh, dock) : scatter(vw, vh, dock);
    return Object.fromEntries(
      items.map(({ id }) => {
        const spot = saved[id];
        const at = spot ? { x: spot.side === "left" ? spot.dx : vw - spot.dx - CELL.w, y: spot.y } : base[id];
        return [id, { x: Math.min(Math.max(0, at.x), vw - CELL.w), y: Math.min(Math.max(MENU_BAR + 4, at.y), Math.max(MENU_BAR + 4, vh - dock - CELL.h)) }];
      }),
    );
  }, [saved, tidy, vw, vh, dock]);

  const drag = (item: DesktopItem) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const many = e.shiftKey || e.ctrlKey || e.metaKey;
    const group = selected.includes(item.id) ? selected : many ? [...selected, item.id] : [item.id];
    if (!selected.includes(item.id)) setSelected(group);
    dragged.current = false;
    track(
      e.nativeEvent,
      (dx, dy) => {
        for (const id of group) {
          const node = nodes.current.get(id);
          if (node) {
            node.style.translate = `${dx}px ${dy}px`;
            node.style.zIndex = "5";
          }
        }
      },
      (moved, ev) => {
        if (!moved) {
          if (many && selected.includes(item.id)) setSelected(selected.filter((id) => id !== item.id));
          else if (!many) setSelected([item.id]);
          return;
        }
        const dx = ev.clientX - e.clientX;
        const dy = ev.clientY - e.clientY;
        const next: Record<string, IconSpot> = {};
        // Moving one icon keeps the others where they are now.
        for (const { id } of items) {
          const shift = group.includes(id) ? { dx, dy } : { dx: 0, dy: 0 };
          const x = Math.min(Math.max(0, places[id].x + shift.dx), vw - CELL.w);
          const y = Math.min(Math.max(MENU_BAR + 4, places[id].y + shift.dy), vh - dock - CELL.h);
          const left = x + CELL.w / 2 < vw / 2;
          next[id] = { side: left ? "left" : "right", dx: left ? x : vw - x - CELL.w, y };
        }
        useDesktop.getState().moveIcons(next);
        for (const id of group) {
          const node = nodes.current.get(id);
          if (node) node.style.translate = node.style.zIndex = "";
        }
        // The click that follows a drag must not open the folder.
        dragged.current = true;
      },
      5,
    );
  };

  /** Dragging on empty desktop draws a selection box. */
  const marquee = (e: React.PointerEvent) => {
    if (e.target !== root.current || e.button !== 0) return;
    setSelected([]);
    useWindows.getState().blur();
    if (e.pointerType !== "mouse") return;
    track(
      e.nativeEvent,
      (dx, dy) => {
        const r = { x: Math.min(e.clientX, e.clientX + dx), y: Math.min(e.clientY, e.clientY + dy), w: Math.abs(dx), h: Math.abs(dy) };
        setBox(r);
        setSelected(
          items.map((i) => i.id).filter((id) => {
            const p = places[id];
            return p.x + 18 < r.x + r.w && p.x + CELL.w - 18 > r.x && p.y + 8 < r.y + r.h && p.y + CELL.h - 14 > r.y;
          }),
        );
      },
      () => setBox(null),
    );
  };

  const walk = useCallback(
    (id: string, key: string) => {
      const here = places[id];
      const [ax, ay] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[key] ?? [0, 0];
      let best: string | null = null;
      let least = Infinity;
      for (const { id: other } of items) {
        if (other === id) continue;
        const dx = places[other].x - here.x;
        const dy = places[other].y - here.y;
        const ahead = dx * ax + dy * ay;
        if (ahead <= 4) continue;
        const cost = ahead + Math.abs(dx * ay + dy * ax) * 2.2;
        if (cost < least) [best, least] = [other, cost];
      }
      if (best) nodes.current.get(best)?.focus();
    },
    [places],
  );

  const context = (e: React.MouseEvent, item?: DesktopItem) => {
    e.preventDefault();
    if (!item) {
      if (e.target !== root.current) return;
      const at = { x: e.clientX, y: e.clientY };
      useUI.getState().openContext({
        ...at,
        label: "Desktop",
        items: [
          { label: "New Sticky", run: () => void useDesktop.getState().addNote(at) },
          "divider",
          { label: "Change Wallpaper…", run: () => openApp("settings", { item: "wallpaper" }) },
          { label: "Clean Up", run: () => useDesktop.getState().cleanUp() },
          "divider",
          { label: "Get Info", run: () => openInfo("portfolio", "Portfolio") },
        ],
      });
      return;
    }
    e.stopPropagation();
    const el = e.currentTarget as HTMLElement;
    if (!selected.includes(item.id)) setSelected([item.id]);
    useUI.getState().openContext({
      x: e.clientX || el.getBoundingClientRect().left + 40,
      y: e.clientY || el.getBoundingClientRect().top + 40,
      label: item.label,
      items: [
        { label: "Open", run: () => item.open(el) },
        "divider",
        ...(item.more ?? []),
        { label: "Get Info", run: () => openInfo(item.id, item.label, el) },
        "divider",
        { label: "Clean Up", run: () => useDesktop.getState().cleanUp() },
      ],
    });
  };

  return (
    <div
      ref={root}
      className="absolute inset-0"
      onPointerDown={marquee}
      onContextMenu={context}
      onDragStart={(e) => e.preventDefault()}
    >
      <p id="open-hint" className="sr-only">
        Press Enter to open.
      </p>
      {items
        .filter((item) => apps[item.id === "resume" ? "preview" : "finder"].visible)
        .map((item, i) => {
          const { x, y } = places[item.id];
          const chosen = selected.includes(item.id);
          return (
            <button
              key={item.id}
              ref={(el) => {
                if (el) nodes.current.set(item.id, el);
                else nodes.current.delete(item.id);
              }}
              type="button"
              aria-label={`${item.label}, ${item.kind}`}
              aria-describedby="open-hint"
              aria-pressed={chosen}
              onPointerDown={drag(item)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setSelected([item.id])}
              onClick={(e) => {
                const touch = (e.nativeEvent as unknown as PointerEvent).pointerType === "touch";
                if (dragged.current) dragged.current = false;
                else if (e.detail === 0 || touch || shell === "tablet") item.open(e.currentTarget);
              }}
              onDoubleClick={(e) => shell !== "tablet" && item.open(e.currentTarget)}
              onContextMenu={(e) => context(e, item)}
              onKeyDown={(e) => {
                if (!e.key.startsWith("Arrow")) return;
                e.preventDefault();
                walk(item.id, e.key);
              }}
              className={`absolute left-0 top-0 z-[1] flex touch-none flex-col items-center rounded-[10px] pt-[6px] text-ink outline-offset-0 ${tidy && !calm ? "transition-transform duration-300 ease-out-soft" : ""}`}
              style={{ width: CELL.w, height: CELL.h, transform: `translate3d(${x}px,${y}px,0)` }}
            >
              <motion.span
                className="flex flex-col items-center"
                initial={false}
                animate={{ opacity: ready ? 1 : 0, scale: ready || calm ? 1 : 0.86 }}
                transition={calm || !ready ? { duration: 0.2 } : { type: "spring", stiffness: 260, damping: 22, delay: 0.1 + i * 0.028 }}
              >
                <span className={`rounded-[9px] p-[3px] ${chosen ? "bg-fill-2 shadow-[inset_0_0_0_0.5px_var(--hairline-2)]" : ""}`}>{item.icon}</span>
                <span className={`mt-[3px] line-clamp-2 max-w-[124px] rounded-[4px] text-center px-[6px] text-xs font-medium ${chosen ? "bg-accent text-white" : "bg-[color-mix(in_srgb,var(--paper)_72%,transparent)]"}`}>
                  {item.label}
                </span>
              </motion.span>
            </button>
          );
        })}
      {box && <div className="absolute border border-accent/70 bg-accent/15" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />}
    </div>
  );
}
