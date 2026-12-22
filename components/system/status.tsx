"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { openApp } from "@/lib/actions";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { isDark, useSettings } from "@/lib/store/settings";
import { useUI } from "@/lib/store/ui";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { Slider } from "../ui/bits";

export interface Battery {
  /** 0–1, or null when the browser keeps it private. */
  level: number | null;
  charging: boolean;
  label: string;
}

interface BatteryManager extends EventTarget {
  level: number;
  charging: boolean;
}

/** The visitor's own battery, where the browser shares it. */
export function useBattery(): Battery {
  const [state, setState] = useState<{ level: number | null; charging: boolean }>({ level: null, charging: false });

  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    let manager: BatteryManager | undefined;
    const read = () => manager && setState({ level: manager.level, charging: manager.charging });
    nav
      .getBattery?.()
      .then((b) => {
        manager = b;
        read();
        b.addEventListener("levelchange", read);
        b.addEventListener("chargingchange", read);
      })
      .catch(() => {});
    return () => {
      manager?.removeEventListener("levelchange", read);
      manager?.removeEventListener("chargingchange", read);
    };
  }, []);

  const label =
    state.level === null ? "Battery" : `Battery, ${Math.round(state.level * 100)} percent${state.charging ? ", charging" : ""}`;
  return { ...state, label };
}

export function useOnline(): boolean {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener("online", notify);
      window.addEventListener("offline", notify);
      return () => {
        window.removeEventListener("online", notify);
        window.removeEventListener("offline", notify);
      };
    },
    () => navigator.onLine,
    () => true,
  );
}

export function BatteryGlyph({ level, charging }: { level: number | null; charging: boolean }) {
  const fill = level ?? 1;
  return (
    <svg width="26" height="13" viewBox="0 0 26 13" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="22" height="12" rx="3.6" fill="none" stroke="currentColor" opacity="0.42" />
      <path d="M24 4.300v4.400c.9-.3 1.500-1.200 1.500-2.200S24.900 4.600 24 4.300Z" fill="currentColor" opacity="0.5" />
      <rect x="2" y="2" width={Math.max(2.5, 19 * fill)} height="9" rx="2.200" fill={fill <= 0.2 && !charging ? "#e0362c" : "currentColor"} />
      {charging && <path d="M12.600 1.600 8.700 7.100h2.700l-.6 4.300 4-5.700h-2.700l.5-4.100Z" fill="var(--paper)" stroke="var(--paper)" strokeWidth="0.6" strokeLinejoin="round" />}
    </svg>
  );
}

const panel = "vibrant shadow-menu rounded-[13px] bg-menu text-label";

export function StatusPanel({
  kind,
  anchor,
  battery,
  online,
}: {
  kind: "battery" | "wifi" | "control";
  anchor: RefObject<HTMLElement | null>;
  battery: Battery;
  online: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const close = () => useUI.getState().setOverlay(null);
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !anchor.current?.contains(t)) close();
    };
    window.addEventListener("pointerdown", outside, true);
    return () => window.removeEventListener("pointerdown", outside, true);
  }, [anchor]);

  const shared = {
    ref,
    tabIndex: -1,
    role: "dialog" as const,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        useUI.getState().setOverlay(null);
        anchor.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
      }
    },
  };

  if (kind === "battery")
    return (
      <div {...shared} aria-label="Battery" className={`${panel} w-[264px] p-4 outline-none`}>
        <p className="flex justify-between font-semibold">
          <span>Battery</span>
          <span className="tnum font-normal text-label-2">{battery.level === null ? "Not shared" : `${Math.round(battery.level * 100)}%`}</span>
        </p>
        <p className="mt-1 text-xs text-label-2">
          {battery.level === null
            ? "This is your battery, not Glyka's. Your browser keeps the level private."
            : `Your own battery, read by your browser. Power source: ${battery.charging ? "power adapter" : "battery"}.`}
        </p>
      </div>
    );

  if (kind === "wifi")
    return (
      <div {...shared} aria-label="Wi-Fi" className={`${panel} w-[264px] p-4 outline-none`}>
        <p className="flex items-center justify-between font-semibold">
          <span>Wi-Fi</span>
          <span className={`font-normal ${online ? "text-good" : "text-bad"}`}>{online ? "Connected" : "Offline"}</span>
        </p>
        <p className="mt-1 text-xs text-label-2">
          {online
            ? "You are online, so the assistant, weather and GitHub activity can load."
            : "Everything already on this desktop still works. The assistant, weather and GitHub activity need a connection."}
        </p>
      </div>
    );

  return (
    <div {...shared} aria-label="Control Center" className={`${panel} w-[326px] p-3 outline-none`}>
      <ControlCenter />
    </div>
  );
}

const tile = "rounded-[12px] bg-control/60 shadow-control dark:bg-white/[0.07]";

export function ControlCenter() {
  const s = useSettings();
  const calm = useCalm();
  const dark = isDark(s.appearance);

  return (
    <div className="grid grid-cols-2 gap-[10px]">
      <Toggle
        glyph={dark ? "moon" : "sun"}
        label="Dark mode"
        state={dark ? "On" : "Off"}
        on={dark}
        onClick={() => s.set({ appearance: dark ? "light" : "dark" })}
      />
      <Toggle
        glyph="motion"
        label="Reduce motion"
        state={calm ? "On" : "Off"}
        on={calm}
        onClick={() => s.set({ motion: calm ? "full" : "reduced" })}
      />
      <div className={`${tile} col-span-2 px-3 pb-2 pt-2.5`}>
        <p className="text-xs font-semibold">Brightness</p>
        <div className="mt-1 flex items-center gap-2 text-label-2">
          <Glyph name="sun" size={14} />
          <Slider label="Brightness" min={40} value={s.brightness} text={`${s.brightness} percent`} onChange={(brightness) => s.set({ brightness })} />
        </div>
      </div>
      <div className={`${tile} col-span-2 px-3 pb-2 pt-2.5`}>
        <p className="flex justify-between text-xs font-semibold">
          Sound <span className="font-normal text-label-2">{s.sound && s.volume > 0 ? `${s.volume}%` : "Off"}</span>
        </p>
        <div className="mt-1 flex items-center gap-2 text-label-2">
          <button
            type="button"
            aria-label={s.sound ? "Turn sound off" : "Turn sound on"}
            onClick={() => {
              s.set({ sound: !s.sound, volume: s.volume || 50 });
              if (!s.sound) requestAnimationFrame(() => play("tick"));
            }}
            className="-m-1 rounded-[5px] p-1 hover:bg-fill"
          >
            <Glyph name={s.sound && s.volume > 0 ? "volume" : "mute"} size={15} />
          </button>
          <Slider
            label="Sound volume"
            value={s.sound ? s.volume : 0}
            text={s.sound ? `${s.volume} percent` : "Off"}
            onChange={(volume) => {
              s.set({ volume, sound: volume > 0 });
              play("tick");
            }}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={(e) => openApp("settings", undefined, e.currentTarget)}
        className={`${tile} col-span-2 flex items-center justify-between px-3 py-2 text-left hover:brightness-[0.98]`}
      >
        All settings <Glyph name="right" size={13} className="text-label-3" />
      </button>
    </div>
  );
}

function Toggle({ glyph, label, state, on, onClick }: { glyph: GlyphName; label: string; state: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`${tile} flex min-h-[58px] items-center gap-2 px-2.5 text-left`}>
      <span className={`grid size-[30px] flex-none place-items-center rounded-full transition-colors duration-200 ${on ? "bg-accent text-white" : "bg-fill-2 text-label"}`}>
        <Glyph name={glyph} size={16} />
      </span>
      <span className="leading-tight">
        <span className="block text-xs font-semibold">{label}</span>
        <span className="block text-2xs text-label-2">{state}</span>
      </span>
    </button>
  );
}
