"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { openApp } from "@/lib/actions";
import { isAppId } from "@/lib/apps";
import { useCalm, useMounted, useShell, type Shell } from "@/lib/hooks";
import { parseLink } from "@/lib/links";
import { applySettings, useSettings } from "@/lib/store/settings";
import { useDesktop } from "@/lib/store/desktop";
import { useUI } from "@/lib/store/ui";
import { IconDefs } from "../icons/app-icons";
import { Burst } from "./burst";
import { DesktopIcons } from "./desktop-icons";
import { Dock } from "./dock";
import { Hero } from "./hero";
import { MenuBar } from "./menu-bar";
import { Notices, welcome } from "./notices";
import { Overlays } from "./overlays";
import { Phone } from "./phone";
import { Startup } from "./startup";
import { Stickies } from "./stickies";
import { useAddress, useShortcuts } from "./use-desktop";
import { WindowLayer } from "./windows";

export function Desktop() {
  const mounted = useMounted();
  const shell = useShell();
  const calm = useCalm();
  const phase = useUI((s) => s.phase);
  const wallpaper = useSettings((s) => s.wallpaper);
  const brightness = useSettings((s) => s.brightness);

  // Saved settings, then whatever the link asked for.
  useEffect(() => {
    void useSettings.persist.rehydrate();
    void useDesktop.persist.rehydrate();
    applySettings(useSettings.getState());
    const stop = useSettings.subscribe(applySettings);
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applySettings(useSettings.getState());
    system.addEventListener("change", follow);
    const link = parseLink(window.location.search, isAppId);
    if (link && isAppId(link.app)) openApp(link.app, link.params);
    return () => {
      stop();
      system.removeEventListener("change", follow);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = calm ? "reduced" : "full";
  }, [calm]);

  // One welcome per session, once the desktop is showing and nothing is open.
  useEffect(() => {
    if (phase !== "ready" || sessionStorage.getItem("gm.welcomed") || /[?&]app=/.test(window.location.search)) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem("gm.welcomed", "1");
      welcome();
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const busy = mounted && phase !== "ready";

  return (
    <MotionConfig reducedMotion={calm ? "always" : "never"}>
      <IconDefs />
      <main data-desktop data-shell={mounted ? shell : undefined} className="fixed inset-0 select-none overflow-hidden overscroll-none">
        <div inert={busy} className="absolute inset-0">
          <div data-wall={wallpaper} className="absolute inset-0" />
          {/* Its own layer: the icons lie on top of the title, and both stay under the windows. */}
          <div className="absolute inset-0 isolate max-sm:hidden">
            {mounted && shell !== "phone" && <DesktopIcons shell={shell} />}
            {/* Rendered on the server too, so the first paint already has the hero. */}
            <div className="pointer-events-none absolute inset-0">{(!mounted || shell !== "phone") && <Hero />}</div>
          </div>
          {mounted && (shell === "phone" ? <Phone /> : <Mac shell={shell} />)}
          {mounted && <Notices />}
          {mounted && <Burst />}
        </div>
        <Startup />
        {brightness < 100 && (
          <div className="pointer-events-none absolute inset-0 z-[1000] bg-black" style={{ opacity: (100 - brightness) / 100 }} />
        )}
      </main>
    </MotionConfig>
  );
}

function Mac({ shell }: { shell: Shell }) {
  useShortcuts();
  useAddress();
  return (
    <>
      <Stickies />
      <WindowLayer />
      <div data-genie className="pointer-events-none absolute inset-0 z-[490]" />
      <Dock shell={shell} />
      <MenuBar />
      <Overlays />
    </>
  );
}
