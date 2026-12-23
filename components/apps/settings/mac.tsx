"use client";

import { useRef } from "react";
import { dockApps } from "@/lib/apps";
import { useSettings } from "@/lib/store/settings";
import { LAPTOP, LaptopFrame } from "../../devices/frames";
import { AppIcon } from "../../icons/app-icons";
import { useSize } from "../../system/window-context";

/** This desktop on a small laptop. It has the real wallpaper, color, look and Dock size, so it changes as you choose. */
export function MiniMac({ className }: { className?: string }) {
  const { wallpaper, dockSize } = useSettings();
  const screen = useRef<HTMLDivElement>(null);
  const { w } = useSize(screen);
  return (
    <div aria-hidden="true" className={className}>
      <LaptopFrame>
        <div ref={screen} className="absolute inset-0">
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: LAPTOP.w, height: LAPTOP.h, transform: `scale(${w / LAPTOP.w})` }}>
            <div data-wall={wallpaper} className="absolute inset-0 transition-[background-color] duration-300" />
            <div className="absolute inset-x-0 top-0 flex h-[34px] items-center gap-5 bg-[var(--menu)] px-6">
              {[34, 84, 46, 52, 46].map((width, i) => <i key={i} className={`h-[10px] rounded-full bg-label ${i ? "opacity-45" : "opacity-85"}`} style={{ width }} />)}
              <i className="ml-auto h-[10px] w-[150px] rounded-full bg-label opacity-45" />
            </div>
            <span className="absolute left-[78px] top-[350px] font-hero text-[186px] italic leading-none text-ink">portfolio.</span>
            <div className="absolute right-[90px] top-[130px] flex h-[420px] w-[520px] overflow-hidden rounded-[30px] bg-window shadow-window">
              <div className="w-[170px] bg-window-2 p-6">
                <span className="flex gap-[9px]">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-[18px] rounded-full" style={{ background: c }} />)}</span>
                {[0, 1, 2, 3, 4].map((i) => <i key={i} className={`mt-[14px] block h-[34px] rounded-[10px] first-of-type:mt-7 ${i === 1 ? "bg-accent" : "bg-fill"}`} />)}
              </div>
              <div className="flex-1 p-8">
                <i className="block h-[26px] w-[200px] rounded-full bg-label opacity-80" />
                {[270, 240, 262, 180].map((width) => <i key={width} className="mt-[18px] block h-[13px] rounded-full bg-label opacity-20" style={{ width }} />)}
                <span className="mt-[40px] flex gap-4"><i className="h-[46px] w-[130px] rounded-full bg-accent" /><i className="h-[46px] w-[110px] rounded-full bg-fill-2" /></span>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-[14px] flex justify-center">
              <div className="flex items-end gap-[6px] rounded-[26px] bg-[var(--dock)] px-3 pb-3 pt-[9px] shadow-[inset_0_0_0_1px_var(--edge),0_0_0_1px_rgb(0_0_0/.12)]">
                {dockApps.slice(0, 18).map((a) => <AppIcon key={a.id} id={a.id} size={dockSize} />)}
              </div>
            </div>
          </div>
        </div>
      </LaptopFrame>
    </div>
  );
}
