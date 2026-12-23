"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { WindowContext, type WindowInfo } from "./window-context";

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

/** The home screen: projects and the essentials first, everything else a swipe away. */
export function Phone() {
  const list = useWindows((s) => s.list);
  const active = useWindows((s) => s.active);
  const pages = useMemo<Tile[][]>(() => {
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
  const [page, setPage] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  usePull(strip, true);
  const busy = Boolean(active);
  const front = list.find((w) => w.id === active);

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
      <StatusBar dark={Boolean(front && apps[front.app].tone === "dark")} />
      <div inert={busy} className="absolute inset-0 flex flex-col pt-[calc(env(safe-area-inset-top)+44px)]">
        <div
          ref={strip}
          role="region"
          aria-label="Home screen"
          className="no-bar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
          onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {pages.map((tiles, i) => (
            <div key={i} className="flex w-full flex-none snap-center flex-col px-[22px]">
              {i === 0 && <Welcome />}
              <Grid tiles={tiles} />
            </div>
          ))}
        </div>
        <div className="flex h-[30px] flex-none items-center justify-center gap-[2px]">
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
        <nav aria-label="Dock" className="vibrant mx-3 mb-[calc(env(safe-area-inset-bottom)+12px)] flex flex-none justify-around rounded-[32px] bg-[var(--dock)] px-3 py-[13px] shadow-[inset_0_0_0_0.5px_var(--edge),0_0_0_0.5px_var(--hairline)]">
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
      className="flex min-h-[116px] flex-1 flex-col items-center justify-center text-center text-ink"
    >
      <h1 className="sr-only">Welcome to my portfolio.</h1>
      <span aria-hidden="true" className="block text-[16px] leading-none">welcome to my</span>
      <Word className="mb-[0.04em] mt-[0.06em] text-[clamp(63px,21.8vw,100px)]" />
      <p className="text-[13px] leading-snug text-[var(--ink-2)]">{site.profile.name}</p>
      <p className="text-[13px] leading-snug text-[var(--ink-2)]">{site.profile.role}</p>
      <p className="mt-0.5 text-xs text-[var(--ink-2)] [@media(max-height:760px)]:hidden">Every letter does something. Tap one.</p>
    </motion.header>
  );
}

function Grid({ tiles }: { tiles: Tile[] }) {
  return (
    <ul className="grid grid-cols-4 gap-x-[14px] gap-y-[clamp(8px,1.9vh,20px)] pb-2 pt-2">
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
      <span className="block size-[clamp(48px,14.6vw,60px)]">{tile.icon}</span>
      {!bare && <span className="w-[90px] max-w-[24vw] truncate text-center text-[11px] font-medium leading-[15px] tracking-[-0.02em] text-ink">{tile.label}</span>}
    </button>
  );
}

/** `dark`: an app that is always dark is in front. */
function StatusBar({ dark }: { dark: boolean }) {
  const now = useNow(1000);
  const battery = useBattery();
  const online = useOnline();
  const time = now ? new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "") : "";
  return (
    <div data-theme={dark ? "dark" : undefined} className="pointer-events-none absolute inset-x-0 top-[env(safe-area-inset-top)] z-[300] flex h-[44px] items-center justify-between px-[26px] text-[16px] font-semibold text-ink">
      <span className="tnum">{time}</span>
      <span className="flex items-center gap-[7px]" role="img" aria-label={`${online ? "Online" : "Offline"}. ${battery.label}`}>
        <Glyph name={online ? "wifi" : "wifioff"} size={18} />
        <BatteryGlyph level={battery.level} charging={battery.charging} />
      </span>
    </div>
  );
}

/** One full-screen app. Swipe the bar at the bottom up to go home. */
function PhoneApp({ win, active }: { win: Win; active: boolean }) {
  const calm = useCalm();
  const accent = useSettings((s) => s.accent);
  const def = apps[win.app];
  const { id, app, origin } = win;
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
        className={`absolute inset-0 isolate flex flex-col overflow-hidden pt-[calc(env(safe-area-inset-top)+44px)] ${def.tone ? BACKS[def.tone] : "bg-window"}`}
        style={{ scale, y, borderRadius: radius, ["--lights" as string]: "16px" }}
      >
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
          className="grid h-[calc(env(safe-area-inset-bottom)+26px)] flex-none touch-none items-start justify-center pt-[11px]"
        >
          <span className="h-[5px] w-[138px] rounded-full bg-label/85" />
        </button>
      </motion.div>
    </motion.section>
  );
}
