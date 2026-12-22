"use client";

import { useEffect } from "react";
import { closeWindow } from "@/lib/actions";
import { apps } from "@/lib/apps";
import { site } from "@/lib/content";
import { appPath } from "@/lib/links";
import { useUI } from "@/lib/store/ui";
import { useWindows } from "@/lib/store/windows";

const isField = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement =>
  el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !["range", "checkbox", "radio", "button"].includes(el.type));

/** Ctrl/Cmd+K, Ctrl+` and Escape. */
export function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const ui = useUI.getState();
      if (ui.phase !== "ready" || e.defaultPrevented) return;

      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.toggleOverlay("spotlight");
        return;
      }
      const { list, active, focus } = useWindows.getState();
      if (e.ctrlKey && e.code === "Backquote" && list.length > 1) {
        // Step through open windows, oldest use first.
        e.preventDefault();
        const next = list.filter((w) => w.id !== active).sort((a, b) => a.z - b.z)[0];
        if (next) focus(next.id);
        return;
      }
      if (e.key !== "Escape") return;
      if (ui.context) ui.closeContext();
      else if (ui.overlay) ui.setOverlay(null);
      else {
        const field = document.activeElement;
        // The first Escape leaves a field with text in it. The second closes.
        if (isField(field) && field.value) {
          const parent = field.closest<HTMLElement>("[data-window]");
          field.blur();
          parent?.focus({ preventScroll: true });
        } else if (active) closeWindow(active);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/** Keeps the address bar on whatever is in front, so any view can be shared. */
export function useAddress() {
  useEffect(() => {
    const base = document.title;
    const sync = () => {
      const { list, active } = useWindows.getState();
      const win = list.find((w) => w.id === active);
      const path = win && win.app !== "info" ? appPath(win.app, win.params) : "/";
      if (path !== window.location.pathname + window.location.search) window.history.replaceState(window.history.state, "", path);
      document.title = win ? `${win.title || apps[win.app].name} | ${site.profile.name}` : base;
    };
    sync();
    return useWindows.subscribe(sync);
  }, []);
}
