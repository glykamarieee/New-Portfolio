"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useDesktop } from "@/lib/store/desktop";
import { ACCENTS, useSettings, WALLPAPERS, type Accent, type SettingsState } from "@/lib/store/settings";
import { useMenus } from "@/lib/store/ui";
import { AppIcon } from "../icons/app-icons";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { Button, Slider, Switch } from "../ui/bits";
import { SideItem, Split, Toolbar } from "../ui/panes";

const PAGES = [
  { id: "appearance", name: "Appearance", glyph: "moon", color: "#3b3d45" },
  { id: "wallpaper", name: "Wallpaper", glyph: "image", color: "#0f7f8c" },
  { id: "dock", name: "Dock", glyph: "layout", color: "#1f2024" },
  { id: "motion", name: "Motion", glyph: "motion", color: "#b4540a" },
  { id: "sound", name: "Sound", glyph: "volume", color: "#c0334b" },
  { id: "general", name: "General", glyph: "gear", color: "#6a6d75" },
] as const satisfies { id: string; name: string; glyph: GlyphName; color: string }[];
type Page = (typeof PAGES)[number]["id"];

const ACCENT_FILL: Record<Accent, string> = { blue: "#0a63e0", purple: "#8a3fc4", pink: "#c72a6d", red: "#cf2b2b", orange: "#b4540a", green: "#1c7d3a", graphite: "#5c5e66" };

export default function Settings() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const page = PAGES.find((p) => p.id === params.item) ?? PAGES[0];

  useEffect(() => setTitle(page.name), [page.name, setTitle]);
  useMenus(id, () => [{ title: "View", items: PAGES.map((p) => ({ label: p.name, checked: p.id === page.id, run: () => setParams({ item: p.id }) })) }], [page.id]);

  return (
    <Split
      picked={Boolean(params.item)}
      sideLabel="Settings"
      sideWidth={222}
      side={
        <>
          <button type="button" onClick={(e) => openApp("contacts", undefined, e.currentTarget)} className="mb-2 flex w-full items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left hover:bg-fill phone:px-0 phone:py-3">
            <span className="relative size-[38px] flex-none overflow-hidden rounded-full phone:size-[54px]">
              <Image src={site.profile.portrait} alt="" fill sizes="54px" className="object-cover object-top" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold">{site.profile.name}</span>
              <span className="block truncate text-xs text-label-2">Contact card</span>
            </span>
          </button>
          {PAGES.map((p) => (
            <SideItem
              key={p.id}
              icon={
                <span className="grid size-[20px] flex-none place-items-center rounded-[5px] text-white phone:size-[28px] phone:rounded-[7px]" style={{ background: p.color }}>
                  <Glyph name={p.glyph} size={14} />
                </span>
              }
              label={p.name}
              active={p.id === page.id}
              onClick={() => setParams({ item: p.id })}
            />
          ))}
        </>
      }
    >
      <Toolbar lights={compact} title={compact ? undefined : page.name} back={compact ? { label: "Settings", onClick: () => setParams({}) } : undefined} className="border-b-0" />
      <div key={page.id} className="scroll min-h-0 flex-1 space-y-4 px-5 pb-6 phone:px-4">
        {compact && <h2 className="text-2xl font-semibold tracking-[-0.02em]">{page.name}</h2>}
        {views[page.id]()}
      </div>
    </Split>
  );
}

const views: Record<Page, () => ReactNode> = {
  appearance: () => <Appearance />,
  wallpaper: () => <WallpaperPage />,
  dock: () => <DockPage />,
  motion: () => <MotionPage />,
  sound: () => <SoundPage />,
  general: () => <General />,
};

/* ---------------------------------------------------------------- building blocks */

function Group({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <section>
      <div className="divide-y divide-line rounded-[10px] bg-window-2 px-3.5 shadow-[inset_0_0_0_0.5px_var(--hairline)]">{children}</div>
      {note && <p className="mt-1.5 px-3.5 text-xs text-label-2">{note}</p>}
    </section>
  );
}

function Row({ label, note, children }: { label: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-x-6 gap-y-1.5 py-2 phone:min-h-[52px]">
      <span>
        <span className="block font-medium">{label}</span>
        {note && <span className="block text-xs text-label-2">{note}</span>}
      </span>
      {children}
    </div>
  );
}

function Choice({ checked, onPick, label, children, className = "" }: { checked: boolean; onPick: () => void; label: string; children: ReactNode; className?: string }) {
  return (
    <button type="button" role="radio" aria-checked={checked} aria-label={label} onClick={onPick} className={`group text-center ${className}`}>
      {children}
    </button>
  );
}

/* --------------------------------------------------------------------- pages */

function Appearance() {
  const s = useSettings();
  const looks: { id: SettingsState["appearance"]; name: string }[] = [
    { id: "light", name: "Light" },
    { id: "dark", name: "Dark" },
    { id: "auto", name: "Auto" },
  ];
  return (
    <>
      <Group>
        <Row label="Appearance" note="Auto follows your device">
          <div role="radiogroup" aria-label="Appearance" className="flex gap-3">
            {looks.map((l) => (
              <Choice key={l.id} label={l.name} checked={s.appearance === l.id} onPick={() => s.set({ appearance: l.id })}>
                <span className="block rounded-[8px] p-[2px] ring-accent-text group-aria-checked:ring-[2.5px]">
                  <Mini look={l.id} />
                </span>
                <span className="mt-1 block text-xs group-aria-checked:font-semibold">{l.name}</span>
              </Choice>
            ))}
          </div>
        </Row>
        <Row label="Accent color">
          <div role="radiogroup" aria-label="Accent color" className="flex gap-1">
            {ACCENTS.map((a) => (
              <Choice key={a} label={a[0].toUpperCase() + a.slice(1)} checked={s.accent === a} onPick={() => s.set({ accent: a })} className="grid size-[26px] place-items-center rounded-full touch:size-[38px]">
                <span className="grid size-[18px] place-items-center rounded-full text-white ring-offset-2 ring-offset-[var(--window-2)] group-aria-checked:ring-2 group-aria-checked:ring-accent-text touch:size-[26px]" style={{ background: ACCENT_FILL[a] }}>
                  {s.accent === a && <Glyph name="check" size={11} />}
                </span>
              </Choice>
            ))}
          </div>
        </Row>
      </Group>
      <Group>
        <Row label="Brightness">
          <div className="w-[200px]">
            <Slider label="Brightness" min={40} value={s.brightness} text={`${s.brightness} percent`} onChange={(brightness) => s.set({ brightness })} />
          </div>
        </Row>
      </Group>
    </>
  );
}

/** A tiny desktop in each look. */
function Mini({ look }: { look: SettingsState["appearance"] }) {
  const half = (dark: boolean) => (
    <g>
      <rect width="72" height="46" fill={dark ? "#1a1d21" : "#ecebe6"} />
      <rect width="72" height="4" fill={dark ? "#33363c" : "#fbfbfa"} />
      <rect x="14" y="10" width="44" height="26" rx="2.5" fill={dark ? "#33363c" : "#fff"} />
      <rect x="14" y="10" width="14" height="26" rx="2.5" fill={dark ? "#43464d" : "#dfe0dd"} />
      <rect x="33" y="17" width="19" height="3" rx="1" fill={dark ? "#888c95" : "#a4a6ab"} />
      <rect x="33" y="23" width="13" height="3" rx="1" fill={dark ? "#5f636b" : "#cfd0d3"} />
      <rect x="20" y="39.5" width="32" height="5" rx="2" fill={dark ? "#4a4e56" : "#fbfbfa"} />
    </g>
  );
  return (
    <svg width="72" height="46" viewBox="0 0 72 46" aria-hidden="true" className="block overflow-hidden rounded-[6px] shadow-[0_0_0_0.5px_var(--hairline-2)]">
      {half(look === "dark")}
      {look === "auto" && (
        <g clipPath="url(#settings-half)">
          {half(true)}
        </g>
      )}
      <clipPath id="settings-half">
        <path d="M36 0h36v46H36Z" />
      </clipPath>
    </svg>
  );
}

function WallpaperPage() {
  const s = useSettings();
  const current = WALLPAPERS.find((x) => x.id === s.wallpaper) ?? WALLPAPERS[0];
  return (
    <>
      <div data-wall={s.wallpaper} className="relative grid h-[190px] place-items-center overflow-hidden rounded-[10px] shadow-[0_0_0_0.5px_var(--hairline-2)] phone:h-[170px]">
        <span aria-hidden="true" className="font-[family-name:var(--font-hero)] text-[54px] italic leading-none text-ink">
          portfolio.
        </span>
      </div>
      <Group>
        <Row label={current.name} note="Every wallpaper has a light and a dark version" />
      </Group>
      <div role="radiogroup" aria-label="Wallpaper" className="grid grid-cols-3 gap-3">
        {WALLPAPERS.map((w) => (
          <Choice key={w.id} label={w.name} checked={s.wallpaper === w.id} onPick={() => s.set({ wallpaper: w.id })}>
            <span data-wall={w.id} className="block h-[72px] rounded-[8px] shadow-[0_0_0_0.5px_var(--hairline-2)] ring-accent-text ring-offset-2 ring-offset-window group-aria-checked:ring-[2.5px]" />
            <span className="mt-1.5 block text-xs group-aria-checked:font-semibold">{w.name}</span>
          </Choice>
        ))}
      </div>
    </>
  );
}

function DockPage() {
  const s = useSettings();
  const { shell } = useWindow();
  return (
    <>
      <Group note="Icons get smaller by themselves when the window is too narrow for all of them.">
        <Row label="Size">
          <div className="flex w-[240px] items-center gap-2.5 text-xs text-label-2">
            Small
            <Slider label="Dock size" min={36} max={68} value={s.dockSize} text={`${s.dockSize} pixels`} onChange={(dockSize) => s.set({ dockSize })} />
            Large
          </div>
        </Row>
        <Row label="Magnification" note={shell === "desktop" ? "Icons grow as the pointer comes near" : "Works with a mouse or trackpad"}>
          <Switch label="Magnification" checked={s.magnify} onChange={(magnify) => s.set({ magnify })} />
        </Row>
      </Group>
      <Group>
        <Row label="Desktop icons" note="Lines them up again if you moved them">
          <Button onClick={() => useDesktop.getState().cleanUp()}>Clean up</Button>
        </Row>
      </Group>
    </>
  );
}

function MotionPage() {
  const s = useSettings();
  const calm = useCalm();
  const [turn, setTurn] = useState(0);
  const options: { id: SettingsState["motion"]; name: string; note: string }[] = [
    { id: "auto", name: "Follow my device", note: "Uses the setting your system already has" },
    { id: "full", name: "Full", note: "Windows grow, warp and spring" },
    { id: "reduced", name: "Reduced", note: "Everything fades instead of moving" },
  ];
  return (
    <>
      <Group>
        <div role="radiogroup" aria-label="Motion" className="divide-y divide-line">
          {options.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={s.motion === o.id} onClick={() => { s.set({ motion: o.id }); setTurn((t) => t + 1); }} className="group flex w-full items-center gap-3 py-2 text-left phone:py-3">
              <span className="grid size-[16px] flex-none place-items-center rounded-full border border-line-2 group-aria-checked:border-accent group-aria-checked:bg-accent">
                <span className="size-[6px] rounded-full bg-white opacity-0 group-aria-checked:opacity-100" />
              </span>
              <span>
                <span className="block font-medium">{o.name}</span>
                <span className="block text-xs text-label-2">{o.note}</span>
              </span>
            </button>
          ))}
        </div>
      </Group>
      <div className="flex h-[128px] items-center justify-between rounded-[10px] bg-window-2 px-6 shadow-[inset_0_0_0_0.5px_var(--hairline)]">
        <div className="relative h-[64px] w-[150px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`${turn}-${calm}`}
              className="absolute left-0 top-0"
              initial={calm ? { opacity: 0, x: 74 } : { x: 0, scale: 0.5, opacity: 0 }}
              animate={calm ? { opacity: 1, x: 74 } : { x: 74, scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={calm ? { duration: 0.3 } : { type: "spring", visualDuration: 0.5, bounce: 0.35 }}
            >
              <AppIcon id="photos" size={64} />
            </motion.div>
          </AnimatePresence>
        </div>
        <Button onClick={() => setTurn((t) => t + 1)}>Show an example</Button>
      </div>
    </>
  );
}

function SoundPage() {
  const s = useSettings();
  const cues = [
    { cue: "open", name: "Open" },
    { cue: "minimize", name: "Minimize" },
    { cue: "send", name: "Send" },
    { cue: "trash", name: "Trash" },
  ] as const;
  return (
    <Group note="Sound is off until you turn it on.">
      <Row label="Interface sounds">
        <Switch
          label="Interface sounds"
          checked={s.sound}
          onChange={(sound) => {
            s.set({ sound });
            play("good");
          }}
        />
      </Row>
      <Row label="Volume">
        <div className="w-[200px]">
          <Slider label="Volume" value={s.volume} text={`${s.volume} percent`} onChange={(volume) => s.set({ volume })} />
        </div>
      </Row>
      <Row label="Listen">
        <div className="flex flex-wrap gap-2">
          {cues.map((c) => (
            <Button key={c.cue} disabled={!s.sound || !s.volume} onClick={() => play(c.cue)}>
              {c.name}
            </Button>
          ))}
        </div>
      </Row>
    </Group>
  );
}

function General() {
  const reset = useSettings((s) => s.reset);
  const [done, setDone] = useState(false);
  return (
    <>
      <Group note="Your choices, sticky notes and icon positions are saved in this browser and nowhere else.">
        <Row label="Reset settings" note="Appearance, wallpaper, Dock, motion and sound">
          <Button
            glyph={done ? "check" : undefined}
            onClick={() => {
              reset();
              setDone(true);
              window.setTimeout(() => setDone(false), 1800);
            }}
          >
            <span aria-live="polite">{done ? "Done" : "Reset"}</span>
          </Button>
        </Row>
        <Row label="About this portfolio" note="What it is and how it was built">
          <Button onClick={(e) => openApp("about", undefined, e.currentTarget)}>Show</Button>
        </Row>
      </Group>
    </>
  );
}
