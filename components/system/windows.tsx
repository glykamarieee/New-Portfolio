"use client";

import { animate, AnimatePresence, motion, useMotionValue } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { closeWindow, dockIcon, rectOf } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { useCalm, useShell } from "@/lib/hooks";
import { track } from "@/lib/pointer";
import { play } from "@/lib/sound";
import { useSettings } from "@/lib/store/settings";
import { desktopArea, useWindows, type Win } from "@/lib/store/windows";
import { toDock } from "@/lib/windows/dock-motion";
import { clampRect, resizeRect, tileRect, zoomRect, type Edge, type Rect } from "@/lib/windows/geometry";
import { AppView } from "../apps";
import { WindowContext, type WindowInfo } from "./window-context";

const COMPACT = 640;
/** Pressing on one of these inside a title bar should not drag the window. */
const BUSY = "button,a,input,textarea,select,label,[role=tab],[role=slider],[contenteditable=true],[data-still]";
const EDGES: [Edge, string][] = [
  ["n", "inset-x-2 -top-[3px] h-[6px] cursor-ns-resize"],
  ["s", "inset-x-2 -bottom-[4px] h-[8px] cursor-ns-resize"],
  ["w", "inset-y-2 -left-[4px] w-[8px] cursor-ew-resize"],
  ["e", "inset-y-2 -right-[4px] w-[8px] cursor-ew-resize"],
  ["nw", "-left-[5px] -top-[5px] size-[14px] cursor-nwse-resize"],
  ["ne", "-right-[5px] -top-[5px] size-[14px] cursor-nesw-resize"],
  ["sw", "-bottom-[5px] -left-[5px] size-[14px] cursor-nesw-resize"],
  ["se", "-bottom-[5px] -right-[5px] size-[16px] cursor-nwse-resize"],
];

type Snap = "left" | "right" | "full" | null;

const mix = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
  h: a.h + (b.h - a.h) * t,
});
const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

export function WindowLayer() {
  const list = useWindows((s) => s.list);
  const active = useWindows((s) => s.active);
  const [snap, setSnap] = useState<Snap>(null);

  useEffect(() => {
    const refit = () => useWindows.getState().refit();
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-[100] isolate">
      <AnimatePresence>{snap && <SnapPreview key="snap" snap={snap} />}</AnimatePresence>
      <AnimatePresence>
        {list.map((win) => (
          <WindowFrame key={win.id} win={win} active={active === win.id} onSnap={setSnap} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Shows where a window will land when it is dragged to the edge. */
function SnapPreview({ snap }: { snap: NonNullable<Snap> }) {
  const top = useWindows((s) => s.top);
  const area = desktopArea();
  const r = snap === "full" ? zoomRect(area) : tileRect(snap, area);
  return (
    <motion.div
      className="absolute rounded-[20px] border border-accent/60 bg-accent/15"
      style={{ left: r.x + 6, top: r.y + 6, width: r.w - 12, height: r.h - 12, zIndex: top }}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
    />
  );
}

function WindowFrame({ win, active, onSnap }: { win: Win; active: boolean; onSnap: (snap: Snap) => void }) {
  const def = apps[win.app];
  const calm = useCalm();
  const shell = useShell();
  const accent = useSettings((s) => s.accent);
  const frame = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const x = useMotionValue(win.rect.x);
  const y = useMotionValue(win.rect.y);
  const w = useMotionValue(win.rect.w);
  const h = useMotionValue(win.rect.h);
  const live = useRef(win.rect);
  const wasMinimized = useRef(win.minimized);
  const [compact, setCompact] = useState(win.rect.w < COMPACT);

  const fixed = def.size[0] === def.min[0] && def.size[1] === def.min[1];
  const panel = def.place === "system" && win.app !== "trash";
  const title = win.title || def.name;
  const { id, app } = win;

  const put = useCallback(
    (r: Rect) => {
      live.current = r;
      x.set(r.x);
      y.set(r.y);
      w.set(r.w);
      h.set(r.h);
      setCompact(r.w < COMPACT);
    },
    [h, w, x, y],
  );

  // Zoom, tile and browser resizes change the stored size. Glide there.
  useEffect(() => {
    const from = live.current;
    const to = win.rect;
    if (same(from, to)) return;
    const run = animate(0, 1, {
      duration: calm ? 0 : 0.28,
      ease: [0.22, 0.8, 0.3, 1],
      onUpdate: (t) => put(mix(from, to, t)),
      onComplete: () => put(to),
    });
    return () => run.stop();
  }, [win.rect, calm, put]);

  // Into the Dock, and back out.
  useLayoutEffect(() => {
    if (wasMinimized.current === win.minimized) return;
    wasMinimized.current = win.minimized;
    const outer = frame.current;
    const inner = body.current;
    if (!outer || !inner) return;
    const icon = rectOf(dockIcon(app));
    // Whichever way it was last sent, that is how it ends.
    const settle = () => {
      if (useWindows.getState().list.find((each) => each.id === id)?.minimized) outer.style.visibility = "hidden";
      for (const run of inner.getAnimations()) if (run.playState === "finished") run.cancel();
    };
    if (win.minimized) play("minimize");
    if (calm || !icon) {
      outer.style.visibility = "";
      void inner.animate({ opacity: win.minimized ? [1, 0] : [0, 1] }, { duration: 160, fill: "both" }).finished.then(settle, () => {});
      return;
    }
    outer.style.visibility = "";
    void toDock(inner, icon, !win.minimized).then(settle, () => {});
  }, [win.minimized, app, id, calm]);

  // Bring keyboard focus along when a window opens or comes forward.
  useEffect(() => {
    if (!active || win.minimized) return;
    const outer = frame.current;
    if (outer && !outer.contains(document.activeElement)) outer.focus({ preventScroll: true });
  }, [active, win.minimized]);

  const info = useMemo<WindowInfo>(
    () => ({
      id,
      app,
      params: win.params,
      setParams: (params) => useWindows.getState().setParams(id, params),
      setTitle: (next) => useWindows.getState().setTitle(id, next),
      active,
      shell,
      compact,
      close: () => closeWindow(id),
    }),
    [id, app, win.params, active, shell, compact],
  );

  const grab = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (e.button !== 0 || !target.closest("[data-drag]") || target.closest(BUSY)) return;
    let start = live.current;
    let snap: Snap = null;
    let first = true;
    track(
      e.nativeEvent,
      (dx, dy, ev) => {
        const area = desktopArea();
        if (first && win.before) {
          // Dragging a zoomed window gives it back its own size, under the pointer.
          const along = (e.clientX - start.x) / start.w;
          start = { ...win.before, x: e.clientX - along * win.before.w, y: start.y };
        }
        first = false;
        put(clampRect({ ...start, x: start.x + dx, y: start.y + dy }, area));
        const next: Snap = fixed ? null : ev.clientX <= 2 ? "left" : ev.clientX >= area.w - 3 ? "right" : ev.clientY <= 4 ? "full" : null;
        if (next !== snap) onSnap((snap = next));
      },
      (moved) => {
        onSnap(null);
        const store = useWindows.getState();
        if (!moved) return;
        if (snap === "full") store.zoom(id);
        else if (snap) store.tile(id, snap);
        else store.setRect(id, live.current);
      },
    );
  };

  const stretch = (edge: Edge) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    useWindows.getState().focus(id);
    const start = live.current;
    track(
      e.nativeEvent,
      (dx, dy) => put(resizeRect(start, edge, dx, dy, def.min, desktopArea())),
      (moved) => moved && useWindows.getState().setRect(id, live.current),
      1,
    );
  };

  // The window grows out of the icon it was opened from.
  const { origin, rect } = win;
  const small =
    calm || !origin
      ? { opacity: 0, scale: calm ? 1 : 0.95 }
      : {
          opacity: 0,
          x: origin.x + origin.w / 2 - (rect.x + rect.w / 2),
          y: origin.y + origin.h / 2 - (rect.y + rect.h / 2),
          scaleX: Math.max(0.04, origin.w / rect.w),
          scaleY: Math.max(0.04, origin.h / rect.h),
        };

  return (
    <motion.section
      ref={frame}
      data-window={id}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      onPointerDownCapture={() => useWindows.getState().focus(id)}
      onFocusCapture={() => useWindows.getState().focus(id)}
      onPointerDown={grab}
      onDoubleClick={(e) => {
        const target = e.target as HTMLElement;
        if (!fixed && target.closest("[data-drag]") && !target.closest(BUSY)) useWindows.getState().zoom(id);
      }}
      className="pointer-events-auto absolute left-0 top-0"
      style={{ x, y, width: w, height: h, zIndex: win.z }}
    >
      <motion.div
        ref={body}
        data-theme={def.tone === "dark" ? "dark" : undefined}
        data-accent={def.tone === "dark" ? accent : undefined}
        className={`absolute inset-0 flex flex-col overflow-hidden rounded-[20px] ${active ? "shadow-window" : "shadow-window-idle"} ${def.chrome === "titled" ? "bg-window" : ""} ${def.tone === "dark" ? "text-label" : ""}`}
        style={{ ["--lights" as string]: def.chrome === "titled" ? "16px" : shell === "tablet" ? "128px" : "94px" }}
        initial={small}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1 }}
        exit={{ opacity: 0, scale: calm ? 1 : 0.96, transition: { duration: 0.16, ease: "easeOut" } }}
        transition={calm ? { duration: 0.18 } : { type: "spring", visualDuration: 0.3, bounce: 0.14, opacity: { duration: 0.11 } }}
      >
        <Lights win={win} active={active} fixed={fixed} panel={panel} title={title} touch={shell === "tablet"} unified={def.chrome === "unified"} />
        {def.chrome === "titled" && (
          <div data-drag className="grid h-[33px] flex-none place-items-center border-b border-line bg-window-2 px-20 text-sm font-semibold tablet:h-[42px]">
            <span className={`truncate ${active ? "" : "text-label-3"}`}>{title}</span>
          </div>
        )}
        <div className="relative min-h-0 flex-1">
          <WindowContext.Provider value={info}>
            <AppView app={app} />
          </WindowContext.Provider>
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-[20px] shadow-[inset_0_0_0_0.5px_var(--edge)]" />
      </motion.div>
      {!fixed && EDGES.map(([edge, place]) => <div key={edge} data-edge={edge} onPointerDown={stretch(edge)} className={`absolute z-10 touch-none ${place}`} />)}
    </motion.section>
  );
}

const signs = {
  close: <path d="m3.6 3.6 4.8 4.8M8.4 3.6 3.6 8.4" />,
  minimize: <path d="M3 6h6" />,
  zoom: <path d="M3.6 6.6v1.8h1.8M8.4 5.4V3.6H6.6" />,
};

function Lights({
  win, active, fixed, panel, title, touch, unified,
}: {
  win: Win;
  active: boolean;
  fixed: boolean;
  panel: boolean;
  title: string;
  touch: boolean;
  unified: boolean;
}) {
  const store = useWindows.getState();
  const all = [
    { kind: "close", label: `Close ${title}`, color: "#ff5f57", rim: "#dd4238", ink: "#6e0b05", run: () => closeWindow(win.id), off: false },
    { kind: "minimize", label: `Minimize ${title}`, color: "#febc2e", rim: "#dd9d1c", ink: "#7a4d00", run: () => store.minimize(win.id), off: panel },
    { kind: "zoom", label: win.before ? `Restore ${title}` : `Zoom ${title}`, color: "#28c840", rim: "#1ba52f", ink: "#0a4d14", run: () => store.zoom(win.id), off: fixed },
  ] as const;

  return (
    <div
      className={`group/lights absolute z-20 flex items-center ${touch ? "gap-[16px]" : "gap-[10px]"} ${unified ? (touch ? "left-[20px] top-[18px]" : "left-[18px] top-[19px]") : touch ? "left-[18px] top-[14px]" : "left-[14px] top-[9.5px]"}`}
    >
      {all.map(({ kind, label, color, rim, ink, run, off }) => (
        <button
          key={kind}
          type="button"
          aria-label={label}
          disabled={off}
          onClick={run}
          className={`relative grid place-items-center rounded-full before:absolute ${touch ? "size-[16px] before:-inset-x-[8px] before:-inset-y-[14px]" : "size-[14px] before:-inset-x-[5px] before:-inset-y-[7px]"}`}
          style={
            off || !active
              ? { background: "var(--light-off)", boxShadow: "inset 0 0 0 0.5px var(--hairline-2)" }
              : { background: color, boxShadow: `inset 0 0 0 0.5px ${rim}` }
          }
        >
          {!off && (
            <svg viewBox="0 0 12 12" width="100%" height="100%" fill="none" stroke={active ? ink : "var(--label-2)"} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="opacity-0 group-hover/lights:opacity-100 group-focus-within/lights:opacity-100">
              {signs[kind]}
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
