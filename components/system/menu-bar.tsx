"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { closeAll, closeWindow, openApp, openInfo } from "@/lib/actions";
import { apps, type AppId } from "@/lib/apps";
import { site } from "@/lib/content";
import { useNow } from "@/lib/hooks";
import { useDesktop } from "@/lib/store/desktop";
import { useUI, type MenuEntry, type MenuSpec } from "@/lib/store/ui";
import { useWindows, type Win } from "@/lib/store/windows";
import { Glyph, Monogram, type GlyphName } from "../icons/glyphs";
import { Menu } from "../ui/menu";
import { lockScreen } from "./startup";
import { BatteryGlyph, StatusPanel, useBattery, useOnline } from "./status";
import { welcome } from "./notices";

const go = (label: string, app: AppId, params?: { project?: string; item?: string }) =>
  apps[app].visible ? [{ label, run: () => openApp(app, params) }] : [];

function restart() {
  closeAll();
  sessionStorage.removeItem("gm.entered");
  delete document.documentElement.dataset.booted;
  useUI.getState().setOverlay(null);
  useUI.getState().setPhase("boot");
}

const logoMenu = (simple: () => void): MenuSpec => ({
  title: "logo",
  items: [
    { label: "About This Portfolio", run: () => openApp("about") },
    "divider",
    { label: "System Settings…", run: () => openApp("settings") },
    { label: "Simple View", run: simple },
    "divider",
    { label: "Restart…", run: restart },
    { label: "Lock Screen", run: lockScreen },
  ],
});

const finderMenus: MenuSpec[] = [
  {
    title: "File",
    items: [
      { label: "New Finder Window", run: () => openApp("finder") },
      { label: "New Sticky", run: () => void useDesktop.getState().addNote() },
      "divider",
      { label: "Get Info", run: () => openInfo("portfolio", "Portfolio") },
    ],
  },
  {
    title: "View",
    items: [
      { label: "Clean Up", run: () => useDesktop.getState().cleanUp() },
      { label: "Change Wallpaper…", run: () => openApp("settings", { item: "wallpaper" }) },
      { label: "Show Launchpad", run: () => openApp("launchpad") },
    ],
  },
  {
    title: "Go",
    items: [
      ...go("Projects", "safari"),
      ...go("About Me", "notes"),
      ...go("Experience and Education", "calendar"),
      ...go("Certificates", "wallet"),
      ...go("Resume", "preview"),
      ...go("Services", "appstore"),
      "divider",
      ...go("Contact", "mail"),
    ],
  },
];

function appMenu(win: Win | undefined): MenuSpec {
  if (!win)
    return {
      title: "Finder",
      items: [
        { label: "About Finder", run: () => openInfo("app:finder", "Finder") },
        "divider",
        { label: "Empty Trash…", run: () => openApp("trash", { item: "empty" }) },
      ],
    };
  const { name } = apps[win.app];
  return {
    title: name,
    items: [
      { label: `About ${name}`, run: () => openInfo(`app:${win.app}`, name) },
      "divider",
      { label: `Hide ${name}`, run: () => useWindows.getState().minimize(win.id) },
      { label: `Quit ${name}`, hint: "Esc", run: () => closeWindow(win.id) },
    ],
  };
}

function windowMenu(win: Win | undefined, list: Win[]): MenuSpec {
  const w = useWindows.getState();
  const items: MenuEntry[] = win
    ? [
        { label: "Minimize", run: () => w.minimize(win.id) },
        { label: win.before ? "Restore Size" : "Zoom", run: () => w.zoom(win.id) },
        "divider",
        { label: "Move to Left Half", run: () => w.tile(win.id, "left") },
        { label: "Move to Right Half", run: () => w.tile(win.id, "right") },
        "divider",
        { label: "Close Window", hint: "Esc", run: () => closeWindow(win.id) },
      ]
    : [{ label: "No Open Windows", disabled: true, run: () => {} }];
  if (list.length) {
    if (win) items.push("divider");
    else items.length = 0;
    for (const each of list) {
      items.push({ label: each.title || apps[each.app].name, checked: each.id === win?.id, run: () => w.focus(each.id) });
    }
  }
  return { title: "Window", items };
}

const helpMenu = (simple: () => void): MenuSpec => ({
  title: "Help",
  items: [
    { label: "Search…", hint: "Ctrl K", run: () => useUI.getState().setOverlay("spotlight") },
    { label: "Ask the Assistant", run: () => openApp("messages") },
    { label: "Show Welcome Again", run: () => welcome() },
    "divider",
    { label: "Simple View", run: simple },
  ],
});

export function MenuBar() {
  const list = useWindows((s) => s.list);
  const active = useWindows((s) => s.active);
  const supplied = useUI((s) => (active ? s.menus[active] : undefined));
  const overlay = useUI((s) => s.overlay);
  const toggle = useUI((s) => s.toggleOverlay);
  const [open, setOpen] = useState<number | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const battery = useBattery();
  const online = useOnline();

  const router = useRouter();
  const simple = () => router.push("/simple");

  const win = list.find((w) => w.id === active);
  const menus: MenuSpec[] = [logoMenu(simple), appMenu(win), ...(win ? (supplied ?? []) : finderMenus), windowMenu(win, list), helpMenu(simple)];

  const focusTitle = (i: number) => bar.current?.querySelectorAll<HTMLElement>("[data-title]")[i]?.focus({ preventScroll: true });
  const move = (step: number) => {
    const next = ((open ?? 0) + step + menus.length) % menus.length;
    setOpen(next);
  };

  return (
    <div className="absolute inset-x-0 top-0 z-[600] flex h-[28px] items-stretch justify-between px-[10px] text-sm text-ink">
      {/* The blur sits on its own layer. Inside a blurred parent, the menus below could not blur anything. */}
      <div className="vibrant absolute inset-0 -z-10 bg-[var(--bar)] shadow-[0_0.5px_0_var(--hairline)]" />
      <div ref={bar} role="menubar" aria-label="Menu bar" className="flex h-full min-w-0 flex-1 flex-wrap overflow-hidden">
        {menus.map((menu, i) => (
          <button
            key={`${menu.title}-${i}`}
            type="button"
            role="menuitem"
            data-title
            aria-haspopup="menu"
            aria-expanded={open === i}
            aria-label={i === 0 ? "Portfolio menu" : undefined}
            tabIndex={i === 0 ? 0 : -1}
            onPointerDown={(e) => {
              e.preventDefault();
              useUI.getState().setOverlay(null);
              setOpen(open === i ? null : i);
            }}
            onPointerEnter={() => open !== null && setOpen(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") focusTitle((i + 1) % menus.length);
              else if (e.key === "ArrowLeft") focusTitle((i - 1 + menus.length) % menus.length);
              else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") setOpen(i);
              else return;
              e.preventDefault();
            }}
            className={`flex h-[28px] items-center rounded-[5px] px-[10px] leading-none outline-offset-[-3px] aria-expanded:bg-fill-2 ${i === 1 ? "font-semibold" : ""}`}
          >
            {i === 0 ? <Monogram size={12} /> : menu.title}
          </button>
        ))}
      </div>

      {open !== null && menus[open] && (
        <MenuUnder bar={bar} index={open}>
          <Menu
            key={open}
            label={menus[open].title}
            items={menus[open].items}
            anchor={bar}
            onSide={move}
            onClose={(why) => {
              setOpen(null);
              if (why === "escape") focusTitle(open);
            }}
          />
        </MenuUnder>
      )}

      <div ref={right} className="flex flex-none items-center">
        <BarButton label={battery.label} expanded={overlay === "battery"} onClick={() => toggle("battery")}>
          <BatteryGlyph level={battery.level} charging={battery.charging} />
        </BarButton>
        <BarIcon glyph={online ? "wifi" : "wifioff"} label={online ? "Wi-Fi, connected" : "Wi-Fi, offline"} expanded={overlay === "wifi"} onClick={() => toggle("wifi")} />
        <BarIcon glyph="search" size={15} label="Spotlight search" expanded={overlay === "spotlight"} onClick={() => toggle("spotlight")} />
        <BarIcon glyph="control" label="Control Center" expanded={overlay === "control"} onClick={() => toggle("control")} />
        <BarIcon glyph="assistant" label={`Ask ${site.assistant.name}`} onClick={(e) => openApp("messages", undefined, e.currentTarget)} />
        <Clock />
      </div>

      <AnimatePresence>
        {(overlay === "battery" || overlay === "wifi" || overlay === "control") && (
          <motion.div
            key={overlay}
            className="absolute right-[10px] top-[34px]"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            <StatusPanel kind={overlay} anchor={right} battery={battery} online={online} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Places a menu under its title. */
function MenuUnder({ bar, index, children }: { bar: React.RefObject<HTMLDivElement | null>; index: number; children: React.ReactNode }) {
  return (
    <div
      ref={(el) => {
        const title = bar.current?.querySelectorAll<HTMLElement>("[data-title]")[index];
        if (el && title) el.style.left = `${Math.min(title.getBoundingClientRect().left, window.innerWidth - el.offsetWidth - 8)}px`;
      }}
      className="absolute top-[30px]"
    >
      {children}
    </div>
  );
}

function BarButton({ label, expanded, onClick, children }: { label: string; expanded?: boolean; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={expanded}
      onClick={onClick}
      className="flex h-[24px] items-center rounded-[5px] px-[8px] outline-offset-[-2px] hover:bg-fill aria-expanded:bg-fill-2 [[data-shell=tablet]_&]:px-[10px]"
    >
      {children}
    </button>
  );
}

function BarIcon({ glyph, size = 17, ...rest }: { glyph: GlyphName; size?: number; label: string; expanded?: boolean; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <BarButton {...rest}>
      <Glyph name={glyph} size={size} />
    </BarButton>
  );
}

function Clock() {
  const now = useNow(1000);
  if (!now) return <span className="w-[150px]" />;
  const date = new Date(now);
  const day = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "");
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return (
    <BarButton label={`${day}, ${time}. Open Calendar`} onClick={(e) => openApp("calendar", undefined, e.currentTarget)}>
      <time dateTime={date.toISOString()} className="tnum whitespace-nowrap leading-none">
        {day}&ensp;{time}
      </time>
    </BarButton>
  );
}
