"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { closeWindow, openApp } from "@/lib/actions";
import { apps, launchable, type AppId } from "@/lib/apps";
import { site } from "@/lib/content";
import { useCalm, useNow } from "@/lib/hooks";
import { appPath } from "@/lib/links";
import { track } from "@/lib/pointer";
import { useSettings } from "@/lib/store/settings";
import { useUI } from "@/lib/store/ui";
import { useWindows, type Win } from "@/lib/store/windows";
import { AppView, preload } from "../apps";
import { usePull } from "../ui/swipe";
import { AppIcon, FileIcon, FolderIcon } from "../icons/app-icons";
import { Glyph } from "../icons/glyphs";
import { Word } from "./hero";
import { BatteryGlyph, useBattery, useOnline } from "./status";
import { useSize, WindowContext, type WindowInfo } from "./window-context";

const BAR: AppId[] = ["safari", "messages", "mail", "contacts"];
/** Behind the status bar, so an app's own color reaches the edges of the screen. */
const BACKS = { grey: "bg-[#ececea] dark:bg-[#17181a]", dark: "bg-[#121315] text-label", sage: "bg-[#eef1ec] dark:bg-[#141715]" };
const FIRST: AppId[] = ["notes", "calendar", "wallet", "photos", "appstore", "vscode", "findmy", "activity", "settings"];

interface Tile {
  key: string;
  label: string;
  icon: React.ReactNode;
  app: AppId;
  params?: { project?: string; item?: string };
}

/** Shorter names, so nothing is cut off under an icon. */
const SHORT: Partial<Record<AppId, string>> = { activity: "Activity", settings: "Settings" };
const appTile = (id: AppId): Tile => ({ key: id, label: SHORT[id] ?? apps[id].name, icon: <AppIcon id={id} size="100%" />, app: id });

/** The name under an icon, with the space above it. */
const LABEL = 20;

/**
 * How many icons go on a page. It is measured, because the bars of a browser leave
 * very different room on the same phone. On its side, the title moves to the left.
 */
function layout(w: number, h: number) {
  const wide = w > h * 1.4;
  const icon = wide ? 48 : Math.min(60, Math.max(48, w * 0.146));
  const gap = wide ? 6 : Math.min(20, Math.max(8, h * 0.026));
  const word = wide ? Math.min(100, (w * 0.42 - 30) / 3.78) : Math.min(100, Math.max(63, w * 0.218));
  const header = wide ? 0 : word * 1.02 + 60;
  const rows = (room: number) => Math.max(1, Math.floor((room - 16 + gap) / (icon + LABEL + gap)));
  const columns = (room: number) => (wide ? Math.max(3, Math.floor(room / 86)) : 4);
  const [first, others] = [columns(w * 0.58 - 40), columns(w - 44)];
  return { wide, icon, gap, word, first: { columns: first, fits: first * Math.min(4, rows(h - header)) }, others: { columns: others, fits: others * rows(h) } };
}

/** The home screen: projects and the essentials first, everything else a swipe away. */
export function Phone() {
  const list = useWindows((s) => s.list);
  const active = useWindows((s) => s.active);
  const strip = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(strip);
  const plan = layout(w || 390, h || 600);
  const { first: front, others } = plan;
  const [main, more] = useMemo<[Tile[], Tile[]]>(() => {
    const projects = site.projects.map<Tile>((p) => ({
      key: p.slug,
      label: p.title || "[TODO]",
      icon: <FolderIcon size="106%" emblem={p.emblem} className="-m-[3%]" />,
      app: "safari",
      params: { project: p.slug },
    }));
    const resume: Tile[] = apps.preview.visible ? [{ key: "resume", label: "Resume", icon: <FileIcon size="100%" tag="PDF" />, app: "preview" }] : [];
    const seen = new Set<string>([...BAR, ...FIRST, "preview"]);
    const first = [...projects, ...resume, ...FIRST.filter((id) => apps[id].visible).map(appTile)];
    const rest = launchable.filter((a) => !seen.has(a.id)).map((a) => appTile(a.id));
    return [first, rest];
  }, []);
  // What does not fit on the first page starts the second.
  const after = [...main.slice(front.fits), ...more];
  const pages = [main.slice(0, front.fits), ...Array.from({ length: Math.ceil(after.length / others.fits) }, (_, i) => after.slice(i * others.fits, (i + 1) * others.fits))];
  const [page, setPage] = useState(0);
  usePull(strip, true);
  const busy = Boolean(active);
  const top = list.find((win) => win.id === active);

  // The phone's back button closes the app in front.
  useEffect(() => {
    const back = () => {
      const { active: open } = useWindows.getState();
      if (open) closeWindow(open);
    };
    window.addEventListener("popstate", back);
    let had = Boolean(useWindows.getState().active);
    const stop = useWindows.subscribe(({ list: wins, active: now }) => {
      const win = wins.find((w) => w.id === now);
      const path = win && win.app !== "info" ? appPath(win.app, win.params) : "/";
      if (path === window.location.pathname + window.location.search) return;
      if (win && !had) window.history.pushState(null, "", path);
      else window.history.replaceState(null, "", path);
      had = Boolean(win);
    });
    return () => {
      window.removeEventListener("popstate", back);
      stop();
    };
  }, []);

  return (
    <>
      <StatusBar dark={Boolean(top && apps[top.app].tone === "dark")} inApp={busy} />
      <div inert={busy} className="absolute inset-0 flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[calc(env(safe-area-inset-top)+var(--status))]" style={{ "--icon": `${plan.icon}px`, "--gap": `${plan.gap}px`, "--word": `${plan.word}px` } as CSSProperties}>
        <div
          ref={strip}
          role="region"
          aria-label="Home screen"
          className="no-bar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
          onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {pages.map((tiles, i) => (
            <div key={i} className={`flex w-full flex-none snap-center px-[22px] ${plan.wide ? "" : "flex-col"}`}>
              {i === 0 && <Welcome />}
              <Grid tiles={tiles} columns={i ? others.columns : front.columns} />
            </div>
          ))}
        </div>
        <div className={`flex flex-none items-center justify-center gap-[2px] ${plan.wide ? "h-[24px]" : "h-[30px]"}`}>
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Page ${i + 1}`}
              aria-current={i === page}
              onClick={() => strip.current?.scrollTo({ left: i * (strip.current.clientWidth ?? 0), behavior: "smooth" })}
              className="grid size-[24px] place-items-center"
            >
              <span className={`size-[7px] rounded-full bg-ink ${i === page ? "" : "opacity-30"}`} />
            </button>
          ))}
        </div>
        <nav aria-label="Dock" className={`vibrant flex flex-none justify-around bg-[var(--dock)] shadow-[inset_0_0_0_0.5px_var(--edge),0_0_0_0.5px_var(--hairline)] ${plan.wide ? "mx-auto mb-[max(6px,env(safe-area-inset-bottom))] gap-5 rounded-[22px] px-4 py-[7px]" : "mx-3 mb-[calc(env(safe-area-inset-bottom)+12px)] rounded-[32px] px-3 py-[13px]"}`}>
          {BAR.filter((id) => apps[id].visible).map((id) => (
            <HomeIcon key={id} tile={appTile(id)} bare />
          ))}
        </nav>
      </div>
      <AnimatePresence>
        {list.filter((w) => !w.minimized).map((win) => (
          <PhoneApp key={win.id} win={win} active={win.id === active} />
        ))}
      </AnimatePresence>
    </>
  );
}

function Welcome() {
  const ready = useUI((s) => s.phase === "ready");
  return (
    <motion.header
      initial={false}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-min min-w-0 flex-1 flex-col items-center justify-center text-center text-ink"
    >
      <h1 className="sr-only">{site.profile.name}. Welcome to my portfolio.</h1>
      <span aria-hidden="true" className="block text-[16px] leading-none">welcome to my</span>
      <Word className="mb-[0.04em] mt-[0.06em] text-[length:var(--word)]" />
      <p className="text-[13px] leading-snug text-[var(--ink-2)]">{site.profile.name}</p>
      <p className="text-[13px] leading-snug text-[var(--ink-2)]">{site.profile.role}</p>
      <p className="mt-0.5 text-xs text-[var(--ink-2)] [@media(max-height:760px)]:hidden">Every letter does something. Tap one.</p>
    </motion.header>
  );
}

function Grid({ tiles, columns }: { tiles: Tile[]; columns: number }) {
  const wide = columns !== 4;
  return (
    <ul className={`grid content-start gap-y-[var(--gap)] pb-2 pt-2 ${wide ? "mx-auto flex-none" : "gap-x-[14px]"}`} style={{ gridTemplateColumns: wide ? `repeat(${columns}, 86px)` : "repeat(4, minmax(0, 1fr))" }}>
      {tiles.map((tile) => (
        <li key={tile.key} className="flex justify-center">
          <HomeIcon tile={tile} />
        </li>
      ))}
    </ul>
  );
}

function HomeIcon({ tile, bare }: { tile: Tile; bare?: boolean }) {
  return (
    <button
      type="button"
      aria-label={tile.label}
      onPointerDown={() => preload(tile.app)}
      onClick={(e) => openApp(tile.app, tile.params, e.currentTarget.firstElementChild)}
      className="flex w-[74px] flex-col items-center gap-[5px] active:brightness-75"
    >
      <span className="block size-[var(--icon)]">{tile.icon}</span>
      {!bare && <span className="w-[90px] max-w-[22vw] truncate [@media(max-height:480px)]:w-[84px] text-center text-[11px] font-medium leading-[15px] [@media(max-width:350px)]:text-[10.5px] tracking-[-0.02em] text-ink">{tile.label}</span>}
    </button>
  );
}

/** `dark`: an app that is always dark is in front. `inApp`: the back button has the left side. */
function StatusBar({ dark, inApp }: { dark: boolean; inApp: boolean }) {
  const now = useNow(1000);
  const battery = useBattery();
  const online = useOnline();
  const time = now ? new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "") : "";
  return (
    <div data-theme={dark ? "dark" : undefined} className="pointer-events-none absolute left-[env(safe-area-inset-left)] right-[env(safe-area-inset-right)] top-[env(safe-area-inset-top)] z-[300] flex h-[var(--status)] items-center justify-between px-[26px] text-[16px] font-semibold text-ink">
      <span className="tnum">{!inApp && time}</span>
      <span className="flex items-center gap-[7px]" role="img" aria-label={`${online ? "Online" : "Offline"}. ${battery.label}`}>
        {inApp && <span className="tnum mr-1">{time}</span>}
        <Glyph name={online ? "wifi" : "wifioff"} size={18} />
        <BatteryGlyph level={battery.level} charging={battery.charging} />
      </span>
    </div>
  );
}

/** One full-screen app. The button at the top goes back, and so does swiping the bar at the bottom up. */
function PhoneApp({ win, active }: { win: Win; active: boolean }) {
  const calm = useCalm();
  const accent = useSettings((s) => s.accent);
  const def = apps[win.app];
  const { id, app, origin } = win;
  // Back returns to the page the app opened on, then to the home screen.
  const [first] = useState(win.params);
  const deeper = JSON.stringify(win.params) !== JSON.stringify(first);
  const lift = useMotionValue(0);
  const scale = useTransform(lift, [0, 420], [1, 0.52]);
  const radius = useTransform(lift, [0, 60], [0, 40]);
  const y = useTransform(lift, (v) => -v * 0.52);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (active && !ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
  }, [active]);

  const info = useMemo<WindowInfo>(
    () => ({
      id,
      app,
      params: win.params,
      setParams: (params) => useWindows.getState().setParams(id, params),
      setTitle: (title) => useWindows.getState().setTitle(id, title),
      active,
      shell: "phone",
      compact: true,
      close: () => closeWindow(id),
    }),
    [id, app, win.params, active],
  );

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const small =
    calm || !origin
      ? { opacity: 0 }
      : { opacity: 0, x: origin.x + origin.w / 2 - vw / 2, y: origin.y + origin.h / 2 - vh / 2, scaleX: origin.w / vw, scaleY: origin.h / vh };

  return (
    <motion.section
      ref={ref}
      data-window={id}
      role="dialog"
      aria-label={win.title || def.name}
      aria-modal="true"
      tabIndex={-1}
      className="absolute inset-0 outline-none"
      style={{ zIndex: 100 + win.z }}
      initial={small}
      animate={{ opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1 }}
      exit={calm ? { opacity: 0 } : { ...small, transition: { duration: 0.24, ease: [0.4, 0, 0.6, 1], opacity: { duration: 0.14, delay: 0.09 } } }}
      transition={calm ? { duration: 0.18 } : { type: "spring", visualDuration: 0.34, bounce: 0.08, opacity: { duration: 0.1 } }}
    >
      <motion.div
        data-theme={def.tone === "dark" ? "dark" : undefined}
        data-accent={def.tone === "dark" ? accent : undefined}
        className={`absolute inset-0 isolate flex flex-col overflow-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[calc(env(safe-area-inset-top)+var(--status))] ${def.tone ? BACKS[def.tone] : "bg-window"}`}
        style={{ scale, y, borderRadius: radius, ["--lights" as string]: "16px" }}
      >
        <button
          type="button"
          aria-label={deeper ? "Back" : "Back to the home screen"}
          onClick={() => (deeper ? useWindows.getState().setParams(id, first) : closeWindow(id))}
          className="group absolute left-[env(safe-area-inset-left)] top-[env(safe-area-inset-top)] z-[60] flex h-[max(44px,var(--status))] items-center pl-3 pr-4 text-label"
        >
          <span className="flex h-[32px] items-center gap-0.5 rounded-full bg-fill-2 pl-1.5 pr-3 text-[15px] font-semibold group-active:opacity-60">
            <Glyph name="left" size={18} />
            {deeper ? "Back" : "Home"}
          </span>
        </button>
        {def.chrome === "titled" && <div className="grid h-[44px] flex-none place-items-center border-b border-line text-[17px] font-semibold">{win.title || def.name}</div>}
        <div className="relative min-h-0 flex-1">
          <WindowContext.Provider value={info}>
            <AppView app={app} />
          </WindowContext.Provider>
        </div>
        <button
          type="button"
          aria-label={`Close ${win.title || def.name} and go home`}
          onClick={() => closeWindow(id)}
          onPointerDown={(e) =>
            track(
              e.nativeEvent,
              (_, dy) => !calm && lift.set(Math.max(0, -dy)),
              (moved, ev) => {
                if (!moved) return;
                if (e.clientY - ev.clientY > 70) closeWindow(id);
                else animate(lift, 0, { type: "spring", stiffness: 420, damping: 36 });
              },
              6,
            )
          }
          className="grid h-[calc(env(safe-area-inset-bottom)+var(--home-bar))] flex-none touch-none items-start justify-center pt-[calc(var(--home-bar)-15px)]"
        >
          <span className="h-[5px] w-[138px] rounded-full bg-label/85" />
        </button>
      </motion.div>
    </motion.section>
  );
}
