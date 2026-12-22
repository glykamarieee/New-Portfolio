"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { closeWindow, copyText, openApp } from "@/lib/actions";
import { apps, dockApps, type AppId } from "@/lib/apps";
import { site } from "@/lib/content";
import { useCalm, useMedia, useViewport, type Shell } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { useBin } from "@/lib/store/bin";
import { useSettings } from "@/lib/store/settings";
import { useUI, type MenuEntry } from "@/lib/store/ui";
import { useWindows } from "@/lib/store/windows";
import { preload } from "../apps";
import { AppIcon, FolderIcon, TrashIcon } from "../icons/app-icons";
import { Glyph } from "../icons/glyphs";

type Item = { key: string; label: string } & ({ app: AppId } | { app?: undefined });

/** On tablets the Dock keeps the apps a visitor needs most, in this order. */
const TABLET: AppId[] = ["finder", "launchpad", "safari", "messages", "mail", "contacts", "preview", "notes", "calendar", "wallet", "photos", "vscode", "settings"];
const PAD_X = 8;
const PAD_Y = 6;
const FOOT = 5; // room under the icons for the running dots
const DIVIDER = 15;

/** The biggest icons that fit, up to the size chosen in System Settings. */
function measure(vw: number, count: number, wanted: number, zoom: number) {
  let size = wanted;
  const width = (s: number) => {
    const gap = Math.max(3, Math.round(s * 0.1));
    return PAD_X * 2 + count * s + (count - 1) * gap + DIVIDER + (zoom - 1) * s * 2.7;
  };
  while (size > 24 && width(size) > vw - 12) size -= 1;
  return { size, gap: Math.max(3, Math.round(size * 0.1)) };
}

export function Dock({ shell }: { shell: Shell }) {
  const { w: vw } = useViewport();
  const calm = useCalm();
  const emptied = useBin((s) => s.from !== null);
  const hover = useMedia("(hover: hover)");
  const wanted = useSettings((s) => s.dockSize);
  const magnify = useSettings((s) => s.magnify) && hover && !calm;
  const list = useWindows((s) => s.list);
  const active = useWindows((s) => s.active);
  const [bouncing, setBouncing] = useState<string | null>(null);
  const [fan, setFan] = useState(false);
  const [named, setNamed] = useState<string | null>(null);
  const [stop, setStop] = useState(0);

  const running = useMemo(() => new Set(list.map((w) => w.app)), [list]);
  const items = useMemo<Item[]>(() => {
    const base = shell === "tablet" ? TABLET.map((id) => apps[id]).filter((a) => a.visible) : dockApps;
    const room = shell === "tablet" ? Math.max(5, Math.floor((vw - 40) / 56) - 3) : base.length;
    const kept = base.slice(0, room);
    const extra = [...running].map((id) => apps[id]).filter((a) => a.place !== "system" && !kept.includes(a));
    return [
      ...[...kept, ...extra].map((a) => ({ key: a.id, label: a.name, app: a.id })),
      { key: "projects", label: "Projects" },
      { key: "trash", label: "Trash", app: "trash" as const },
    ];
  }, [running, shell, vw]);

  const zoom = magnify ? 1.62 : 1;
  const { size, gap } = measure(vw, items.length, shell === "tablet" ? Math.max(48, wanted) : wanted, zoom);
  const max = Math.round(size * zoom);
  const split = items.length - 2;
  const centers = useMemo(
    () => items.map((_, i) => PAD_X + size / 2 + i * (size + gap) + (i >= split ? DIVIDER : 0)),
    [items, size, gap, split],
  );
  const width = PAD_X * 2 + items.length * size + (items.length - 1) * gap + DIVIDER;
  const left = Math.round((vw - width) / 2);
  const height = size + PAD_Y * 2 + FOOT;

  useEffect(() => useWindows.getState().setDockSpace(height + 10), [height]);

  /* Magnification: two springs (how much, and where) drive every icon. */
  const nav = useRef<HTMLElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLLIElement | null)[]>([]);
  const motionState = useRef({ amount: 0, speed: 0, x: 0, vx: 0, goal: 0, goalX: 0, frame: 0, last: 0 });

  const layout = useCallback(() => {
    const { amount, x } = motionState.current;
    const reach = (size + gap) * 2.7;
    const grown = centers.map((c) => {
      const d = Math.abs(x - c) / reach;
      return d < 1 ? (max - size) * Math.cos((d * Math.PI) / 2) ** 2 * amount : 0;
    });
    // Everything left of the pointer moves left, everything right moves right.
    const before = grown.reduce((sum, g, i) => sum + g * Math.min(1, Math.max(0, (x - centers[i] + size / 2) / size)), 0);
    const total = grown.reduce((a, b) => a + b, 0);
    const shift = Math.min(Math.max(-before, 6 - left), vw - 6 - left - width - total);
    let sum = 0;
    grown.forEach((g, i) => {
      const cell = cells.current[i];
      if (cell) {
        cell.style.transform = `translate3d(${(shift + sum + g / 2).toFixed(2)}px,0,0)`;
        cell.style.setProperty("--grow", String((size + g) / max));
        cell.style.setProperty("--tall", `${(size + g).toFixed(1)}px`);
      }
      sum += g;
    });
    if (shelf.current) {
      shelf.current.style.transform = `translate3d(${shift.toFixed(2)}px,0,0)`;
      shelf.current.style.width = `${(width + total).toFixed(2)}px`;
    }
  }, [centers, gap, left, max, size, vw, width]);

  const run = useCallback(() => {
    const m = motionState.current;
    if (m.frame) return;
    m.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - m.last) / 1000);
      m.last = now;
      for (let i = 0; i < 2; i++) {
        const h = dt / 2;
        m.speed += ((m.goal - m.amount) * 420 - m.speed * 36) * h;
        m.amount += m.speed * h;
        m.vx += ((m.goalX - m.x) * 1500 - m.vx * 74) * h;
        m.x += m.vx * h;
      }
      const still = Math.abs(m.goal - m.amount) < 0.002 && Math.abs(m.speed) < 0.02 && Math.abs(m.goalX - m.x) < 0.2 && Math.abs(m.vx) < 4;
      if (still) {
        m.amount = m.goal;
        m.x = m.goalX;
        m.speed = m.vx = 0;
      }
      layout();
      m.frame = still ? 0 : requestAnimationFrame(step);
    };
    m.frame = requestAnimationFrame(step);
  }, [layout]);

  useLayoutEffect(() => {
    const m = motionState.current;
    layout();
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, [layout]);

  const point = (e: React.PointerEvent) => {
    if (!magnify || e.pointerType !== "mouse" || fan) return;
    const m = motionState.current;
    m.goalX = e.clientX - left;
    if (m.amount < 0.02) m.x = m.goalX;
    m.goal = 1;
    run();
  };
  const rest = () => {
    motionState.current.goal = 0;
    setNamed(null);
    run();
  };

  const press = (item: Item, el: HTMLElement) => {
    setNamed(null);
    if (!item.app) {
      setFan((open) => !open);
      return;
    }
    if (item.app !== "launchpad" && !running.has(item.app)) setBouncing(item.key);
    openApp(item.app, undefined, el.querySelector("svg"));
  };

  const menuFor = (item: Item): MenuEntry[] => {
    if (!item.app) return [{ label: "Open in Finder", run: () => openApp("finder", { item: "projects" }) }];
    const { app } = item;
    const open = list.find((w) => w.id === app);
    const share: MenuEntry = { label: "Copy Link", run: () => void copyText(window.location.origin + appPath(app)) };
    if (app === "launchpad") return [{ label: "Show Launchpad", run: () => openApp(app) }];
    if (!open) return [{ label: "Open", run: () => openApp(app) }, ...(app === "trash" ? [{ label: "Empty Trash…", run: () => openApp("trash", { item: "empty" }) }] : []), "divider", share];
    const w = useWindows.getState();
    return [
      { label: open.title || apps[app].name, checked: active === app, run: () => w.focus(app) },
      "divider",
      share,
      { label: "Hide", disabled: open.minimized, run: () => w.minimize(app) },
      { label: "Quit", run: () => closeWindow(app) },
    ];
  };

  const roving = Math.min(stop, items.length - 1);

  return (
    <nav
      ref={nav}
      aria-label="Dock"
      onPointerMove={point}
      onPointerLeave={rest}
      className="absolute z-[500] transition-[left,width] duration-200"
      style={{ left, width, height, bottom: 5 }}
    >
      <div ref={shelf} className="vibrant absolute inset-y-0 left-0 rounded-[18px] bg-[var(--dock)] shadow-[inset_0_0_0_0.5px_var(--edge),0_0_0_0.5px_var(--hairline-2),0_10px_30px_-8px_rgb(0_0_0/.28)]" style={{ width }} />
      <ul role="toolbar" aria-label="Apps" className="absolute inset-0">
        {items.map((item, i) => (
          <li
            key={item.key}
            ref={(el) => {
              cells.current[i] = el;
            }}
            className="pointer-events-none absolute transition-[left] duration-200"
            style={{ left: centers[i] - max / 2, width: max, height: max, bottom: PAD_Y + FOOT, ["--grow" as string]: size / max, ["--tall" as string]: `${size}px` }}
          >
            {i === split && <span className="absolute w-px bg-[var(--hairline-2)]" style={{ left: `calc((${max}px - var(--tall)) / 2 - ${(gap + DIVIDER) / 2}px)`, height: size * 0.86, bottom: size * 0.07 }} />}
            <button
              type="button"
              data-dock={item.key}
              aria-label={item.app && running.has(item.app) ? `${item.label}, open` : item.label}
              aria-haspopup={item.app ? undefined : "menu"}
              aria-expanded={item.app ? undefined : fan}
              tabIndex={i === roving ? 0 : -1}
              onFocus={(e) => {
                setStop(i);
                if (e.currentTarget.matches(":focus-visible")) setNamed(item.key);
              }}
              onBlur={() => setNamed(null)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setNamed(item.key);
                if (item.app) preload(item.app);
              }}
              onClick={(e) => press(item, e.currentTarget)}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const r = e.currentTarget.getBoundingClientRect();
                useUI.getState().openContext({ x: r.left, y: r.top - 10, up: true, label: item.label, items: menuFor(item) });
              }}
              onKeyDown={(e) => {
                const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : step ? (i + step + items.length) % items.length : null;
                if (next === null) return;
                e.preventDefault();
                cells.current[next]?.querySelector("button")?.focus();
              }}
              className="pointer-events-auto block size-full origin-bottom rounded-[22%] outline-offset-4 active:brightness-[0.8]"
              style={{ transform: "scale(var(--grow))" }}
            >
              <span
                className={`block size-full ${bouncing === item.key && !calm ? "animate-[bounce-in_640ms_cubic-bezier(.3,.6,.4,1)]" : ""}`}
                onAnimationEnd={() => setBouncing(null)}
              >
                {item.key === "projects" ? <FolderIcon size="100%" emblem="star" /> : item.key === "trash" ? <TrashIcon size="100%" full={!emptied} /> : <AppIcon id={item.app!} size="100%" />}
              </span>
            </button>
            {item.app && running.has(item.app) && <span className="absolute left-1/2 size-[4px] -translate-x-1/2 rounded-full bg-ink/75" style={{ bottom: -FOOT - 2 }} />}
            {named === item.key && !fan && (
              <span
                role="presentation"
                className="shadow-menu vibrant absolute left-1/2 whitespace-nowrap rounded-[7px] bg-menu px-[10px] py-[3px] text-sm text-label"
                style={{ bottom: 0, transform: "translate(-50%, calc(-1 * var(--tall) - 13px))" }}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ul>
      <AnimatePresence>{fan && <Fan key="fan" x={centers[split]} bottom={height + 8} onClose={() => setFan(false)} calm={calm} />}</AnimatePresence>
      <style>{`@keyframes bounce-in{0%,100%{transform:translateY(0)}28%{transform:translateY(-44%)}56%{transform:translateY(0)}76%{transform:translateY(-15%)}}`}</style>
    </nav>
  );
}

/** The Projects stack, fanned out. */
function Fan({ x, bottom, onClose, calm }: { x: number; bottom: number; onClose: () => void; calm: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const rows = [
    ...site.projects.map((p) => ({
      key: p.slug,
      label: p.title || "[TODO] Project",
      icon: <FolderIcon size={54} emblem={p.emblem} />,
      run: (el: HTMLElement) => openApp("safari", { project: p.slug }, el),
    })),
    {
      key: "finder",
      label: "Open in Finder",
      icon: (
        <span className="shadow-menu vibrant grid size-[42px] place-items-center rounded-full bg-menu">
          <Glyph name="folder" size={19} />
        </span>
      ),
      run: (el: HTMLElement) => openApp("finder", { item: "projects" }, el),
    },
  ];
  const pitch = 63;

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      const t = e.target as Element;
      if (!ref.current?.contains(t) && !t.closest('[data-dock="projects"]')) onClose();
    };
    // The wash behind the stack closes it too.
    window.addEventListener("pointerdown", outside, true);
    return () => window.removeEventListener("pointerdown", outside, true);
  }, [onClose]);

  return (
    <motion.div
      ref={ref}
      role="menu"
      aria-label="Projects"
      className="absolute"
      style={{ left: x, bottom }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onKeyDown={(e) => {
        const all = [...(ref.current?.querySelectorAll<HTMLElement>("button") ?? [])];
        const at = all.indexOf(document.activeElement as HTMLElement);
        if (e.key === "ArrowUp") all[(at + 1) % all.length]?.focus();
        else if (e.key === "ArrowDown") all[(at - 1 + all.length) % all.length]?.focus();
        else if (e.key === "Escape" || e.key === "Tab") {
          onClose();
          document.querySelector<HTMLElement>('[data-dock="projects"]')?.focus();
        } else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <motion.div
        className="fixed inset-0 -z-10 bg-[color-mix(in_srgb,var(--paper)_62%,transparent)] backdrop-blur-[5px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        onPointerDown={onClose}
      />
      {rows.map((row, i) => {
        const place = { x: -(i ** 1.75) * 3.1, y: -i * pitch, rotate: -i * 1.7 };
        return (
          <motion.div
            key={row.key}
            className="absolute bottom-0 left-0"
            style={{ transformOrigin: "50% 100%" }}
            initial={calm ? { ...place, opacity: 0 } : { x: 0, y: 40, rotate: 0, scale: 0.5, opacity: 0 }}
            animate={{ ...place, scale: 1, opacity: 1 }}
            transition={calm ? { duration: 0.2 } : { type: "spring", stiffness: 340, damping: 27, delay: i * 0.018, opacity: { duration: 0.1, delay: i * 0.018 } }}
          >
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={(e) => {
                row.run(e.currentTarget);
                onClose();
              }}
              className="group absolute bottom-0 right-[-27px] flex items-center gap-3 outline-none"
            >
              <span className="shadow-menu vibrant whitespace-nowrap rounded-[7px] bg-menu px-[10px] py-[3px] text-sm group-hover:bg-accent group-hover:text-white group-focus:bg-accent group-focus:text-white">
                {row.label}
              </span>
              <span className="grid size-[54px] place-items-center">{row.icon}</span>
            </button>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
