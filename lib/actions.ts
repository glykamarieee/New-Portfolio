"use client";

import { apps, type AppId } from "./apps";
import type { Params } from "./links";
import { play } from "./sound";
import { useDesktop, type Note } from "./store/desktop";
import { useUI } from "./store/ui";
import { useWindows } from "./store/windows";
import type { Rect } from "./windows/geometry";

/** What had focus when a window opened, so closing can hand it back. */
const openers = new Map<string, HTMLElement>();

export function rectOf(element: Element | null | undefined): Rect | null {
  if (!element) return null;
  const r = element.getBoundingClientRect();
  return r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
}

export const dockIcon = (app: string) => document.querySelector<HTMLElement>(`[data-dock="${app}"]`);

/** Opens an app, or brings its window back. The window grows from `from`. */
export function openApp(app: AppId, params?: Params, from?: Element | null) {
  if (!apps[app].visible) return;
  const ui = useUI.getState();

  if (app === "launchpad") {
    ui.toggleOverlay("launchpad");
    return;
  }

  const focused = document.activeElement;
  const opener = from instanceof HTMLElement ? from : focused instanceof HTMLElement && focused !== document.body ? focused : null;
  if (opener && !opener.closest("[data-window]") && !useWindows.getState().list.some((w) => w.id === app)) {
    openers.set(app, opener);
  }

  ui.setOverlay(null);
  ui.dismiss("welcome");
  useDesktop.getState().completeFor(app);
  useWindows.getState().open(app, { params, origin: rectOf(from) ?? rectOf(dockIcon(app)) });
  play("open");
}

export function openInfo(item: string, title: string, from?: Element | null) {
  const id = `info:${item}`;
  if (from instanceof HTMLElement) openers.set(id, from);
  useUI.getState().setOverlay(null);
  useWindows.getState().open("info", { id, params: { item }, title, origin: rectOf(from) });
  play("open");
}

export function closeWindow(id: string) {
  useWindows.getState().close(id);
  play("close");
  const back = openers.get(id);
  openers.delete(id);
  requestAnimationFrame(() => {
    const next = useWindows.getState().active;
    if (next) document.querySelector<HTMLElement>(`[data-window="${CSS.escape(next)}"]`)?.focus({ preventScroll: true });
    else if (back?.isConnected) back.focus({ preventScroll: true });
    else dockIcon(id)?.focus({ preventScroll: true });
  });
}

export function closeAll() {
  for (const win of useWindows.getState().list) useWindows.getState().close(win.id);
}

/** Deletes a sticky note, with a way back. */
export function deleteNote(note: Note) {
  const { notes, removeNote } = useDesktop.getState();
  const at = notes.findIndex((n) => n.id === note.id);
  removeNote(note.id);
  useUI.getState().notify({
    id: "note",
    title: "Note deleted",
    body: note.title,
    brief: true,
    actions: [
      {
        label: "Undo",
        run: () => {
          useDesktop.setState((s) => ({ notes: [...s.notes.slice(0, at), note, ...s.notes.slice(at)] }));
          useUI.getState().dismiss("note");
        },
      },
    ],
  });
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}
