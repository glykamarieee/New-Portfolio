"use client";

import { useSettings, WALLPAPERS, type Wallpaper } from "@/lib/store/settings";
import { MiniMac } from "./mac";
import { Choice, stage } from "./parts";

const ABOUT: Record<Wallpaper, string> = {
  grid: "Paper for laying things out.",
  dots: "For sketching screens by hand.",
  storyboard: "Empty frames, waiting for a film.",
  mat: "The green mat under every paper cut.",
  blueprint: "How a thing is built, before it is.",
  contour: "Hills drawn from a few smooth waves.",
  bridge: "The way to Cordova, drawn in code. Its lights come on in dark mode.",
  plain: "Nothing but paper.",
};

export function WallpaperPage() {
  const s = useSettings();
  const current = WALLPAPERS.find((x) => x.id === s.wallpaper) ?? WALLPAPERS[0];
  return (
    <>
      <div className={`flex flex-wrap items-center justify-center gap-x-7 gap-y-4 bg-window-2 px-6 pb-7 pt-6 ${stage}`}>
        <MiniMac className="w-[350px] max-w-full" />
        <div className="min-w-[150px] flex-1 phone:text-center" aria-live="polite">
          <h3 className="text-xl font-semibold tracking-[-0.015em]">{current.name}</h3>
          <p className="mt-1 text-label-2">{ABOUT[current.id]}</p>
        </div>
      </div>
      <div role="radiogroup" aria-label="Wallpaper" className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-3">
        {WALLPAPERS.map((w) => (
          <Choice key={w.id} label={w.name} checked={s.wallpaper === w.id} onPick={() => s.set({ wallpaper: w.id })}>
            {/* Day in one half, night in the other. */}
            <span className="relative block aspect-[16/10] overflow-hidden rounded-[11px] shadow-[0_0_0_0.5px_var(--hairline-2)] outline-accent-text transition-[outline-offset] duration-200 group-hover:outline-offset-2 group-aria-checked:outline group-aria-checked:outline-[2.5px] group-aria-checked:outline-offset-[3px]">
              <span data-paper="light" className="absolute inset-0"><Tile id={w.id} /></span>
              <span data-theme="dark" className="absolute inset-0 [clip-path:polygon(64%_0,100%_0,100%_100%,36%_100%)]"><Tile id={w.id} /></span>
            </span>
            <span className="mt-2 block text-xs group-aria-checked:font-semibold">{w.name}</span>
          </Choice>
        ))}
      </div>
    </>
  );
}

/** Drawn three times too large, then made small, so its pattern keeps the right scale. */
const Tile = ({ id }: { id: Wallpaper }) => <span data-wall={id} data-small className="absolute left-0 top-0 block size-[300%] origin-top-left scale-[.3334]" />;
