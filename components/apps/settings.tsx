"use client";

import { useEffect, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useSettings, WALLPAPERS, type SettingsState } from "@/lib/store/settings";
import { useMenus } from "@/lib/store/ui";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { SideItem, Split, Toolbar } from "../ui/panes";
import { Portrait } from "../ui/portrait";
import { Appearance } from "./settings/appearance";
import { DockPage } from "./settings/dock";
import { General } from "./settings/general";
import { MotionPage } from "./settings/motion";
import { SoundPage } from "./settings/sound";
import { WallpaperPage } from "./settings/wallpaper";

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

/** `now` is what is chosen, shown beside the name. */
const PAGES: { id: string; name: string; glyph: GlyphName; color: string; now?: (s: SettingsState) => string; view: () => ReactNode }[] = [
  { id: "appearance", name: "Appearance", glyph: "moon", color: "#33363f", now: (s) => capital(s.appearance), view: () => <Appearance /> },
  { id: "wallpaper", name: "Wallpaper", glyph: "image", color: "#0f8a99", now: (s) => WALLPAPERS.find((w) => w.id === s.wallpaper)?.name ?? "", view: () => <WallpaperPage /> },
  { id: "dock", name: "Dock", glyph: "layout", color: "#1d1f24", now: (s) => (s.magnify ? "Magnified" : "Flat"), view: () => <DockPage /> },
  { id: "motion", name: "Motion", glyph: "motion", color: "#d0650f", now: (s) => capital(s.motion), view: () => <MotionPage /> },
  { id: "sound", name: "Sound", glyph: "volume", color: "#d23a55", now: (s) => (s.sound ? `${s.volume}%` : "Off"), view: () => <SoundPage /> },
  { id: "general", name: "General", glyph: "gear", color: "#6f727b", view: () => <General /> },
];

export default function Settings() {
  const { id, params, setParams, setTitle, compact, shell } = useWindow();
  const settings = useSettings();
  // The row of apps on a phone does not swell, so there is nothing to choose.
  const pages = shell === "phone" ? PAGES.filter((p) => p.id !== "dock") : PAGES;
  const page = pages.find((p) => p.id === params.item) ?? pages[0];

  useEffect(() => setTitle(page.name), [page.name, setTitle]);
  useMenus(id, () => [{ title: "View", items: pages.map((p) => ({ label: p.name, checked: p.id === page.id, run: () => setParams({ item: p.id }) })) }], [page.id]);

  return (
    <Split
      picked={Boolean(params.item)}
      sideLabel="Settings"
      sideWidth={240}
      side={
        <>
          <button type="button" onClick={(e) => openApp("contacts", undefined, e.currentTarget)} className={`mb-3 flex w-full items-center gap-3 text-left ${compact ? "py-3" : "rounded-[12px] px-2 py-2 hover:bg-fill"}`}>
            <Portrait size={44} className="phone:size-[58px]!" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{site.profile.name}</span>
              <span className="block text-balance text-xs leading-[1.35] text-label-2">{site.profile.role}</span>
            </span>
          </button>
          {pages.map((p) => (
            <SideItem
              key={p.id}
              icon={
                <span className="my-[4px] grid size-[24px] flex-none place-items-center rounded-[7px] text-white shadow-[inset_0_.5px_0_rgb(255_255_255/.55),inset_0_0_0_.5px_rgb(0_0_0/.22),0_1px_1.5px_rgb(0_0_0/.2)] phone:size-[32px] phone:rounded-[9px]" style={{ background: `linear-gradient(color-mix(in srgb, ${p.color}, #fff 26%), ${p.color})` }}>
                  <Glyph name={p.glyph} size={16} />
                </span>
              }
              label={p.name}
              note={p.now?.(settings)}
              active={p.id === page.id}
              onClick={() => setParams({ item: p.id })}
            />
          ))}
        </>
      }
    >
      <Toolbar lights={compact} title={compact ? undefined : page.name} back={compact ? { label: "Settings", onClick: () => setParams({}) } : undefined} className="border-b-0" />
      <div key={page.id} className="scroll min-h-0 flex-1 space-y-4 px-5 pb-6 pt-0.5 phone:px-4">
        {compact && <h2 className="text-2xl font-semibold tracking-[-0.02em]">{page.name}</h2>}
        {page.view()}
      </div>
    </Split>
  );
}
