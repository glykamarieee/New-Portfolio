"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { openApp } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { play } from "@/lib/sound";
import { useUI } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { Portrait } from "../ui/portrait";

/** The one notification a visitor gets: where to start. */
export function welcome() {
  const { profile } = site;
  useUI.getState().notify({
    id: "welcome",
    title: `Hi, I'm ${profile.firstName}`,
    body: `${window.matchMedia("(pointer: coarse)").matches ? "Tap" : "Double-click"} a folder to see a project, or start with one of these.`,
    actions: [
      ...(apps.safari.visible ? [{ label: "Projects", run: () => openApp("safari") }] : []),
      ...(apps.preview.visible ? [{ label: "Resume", run: () => openApp("preview") }] : []),
      { label: "Contact", run: () => openApp("mail") },
    ],
  });
  play("receive");
}

export function Notices() {
  const notices = useUI((s) => s.notices);
  const dismiss = useUI((s) => s.dismiss);
  const calm = useCalm();
  const covered = useUI((s) => s.overlay === "launchpad");

  return (
    <div role="region" aria-label="Notifications" aria-live="polite" className={`pointer-events-none absolute right-3 top-[40px] z-[580] w-[336px] max-w-[calc(100vw-24px)] ${covered ? "invisible" : ""}`}>
      <AnimatePresence>
        {notices.map((n) => (
          <motion.div
            key={n.id}
            initial={calm ? { opacity: 0 } : { opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={calm ? { opacity: 0 } : { opacity: 0, x: 60 }}
            transition={calm ? { duration: 0.2 } : { type: "spring", stiffness: 320, damping: 32 }}
            className="vibrant shadow-menu group pointer-events-auto relative mb-2 rounded-[22px] bg-menu p-3.5"
          >
            <div className="flex gap-3">
              {n.brief ? <Timer id={n.id} /> : <Portrait size={38} />}
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight">{n.title}</p>
                <p className="mt-[3px] leading-snug text-label-2">{n.body}</p>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(n.id)}
                className="-mr-1 -mt-1 grid size-[24px] flex-none place-items-center rounded-full text-label-2 hover:bg-fill"
              >
                <Glyph name="close" size={12} />
              </button>
            </div>
            {n.actions && (
              <div className="mt-3 flex gap-1.5">
                {n.actions.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => {
                      dismiss(n.id);
                      a.run();
                    }}
                    className="min-h-[28px] flex-1 rounded-[8px] bg-fill px-2 font-medium transition-colors hover:bg-fill-2 tablet:min-h-[44px]"
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Clears a short notice after six seconds. */
function Timer({ id }: { id: string }) {
  useEffect(() => {
    const wait = window.setTimeout(() => useUI.getState().dismiss(id), 6000);
    return () => window.clearTimeout(wait);
  }, [id]);
  return null;
}
