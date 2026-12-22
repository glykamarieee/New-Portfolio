"use client";

import { create } from "zustand";
import { apps, type AppId } from "../apps";
import type { Params } from "../links";
import { clampRect, MENU_BAR, placeRect, tileRect, zoomRect, type Area, type Rect } from "../windows/geometry";

export interface Win {
  /** The app id, or "info:<item>" for an info panel. */
  id: string;
  app: AppId;
  params: Params;
  rect: Rect;
  /** Where to return after zoom. */
  before: Rect | null;
  z: number;
  minimized: boolean;
  /** The icon this window grew from, in screen pixels. */
  origin: Rect | null;
  title: string;
}

interface Windows {
  list: Win[];
  active: string | null;
  top: number;
  /** Space the Dock takes at the bottom. Set by the Dock itself. */
  dockSpace: number;
  setDockSpace: (px: number) => void;
  open: (app: AppId, options?: { params?: Params; origin?: Rect | null; id?: string; title?: string }) => string;
  close: (id: string) => void;
  minimize: (id: string) => void;
  focus: (id: string) => void;
  blur: () => void;
  setRect: (id: string, rect: Rect) => void;
  zoom: (id: string) => void;
  tile: (id: string, side: "left" | "right") => void;
  setParams: (id: string, params: Params) => void;
  setTitle: (id: string, title: string) => void;
  refit: () => void;
}

export const desktopArea = (): Area => ({
  w: window.innerWidth,
  h: window.innerHeight,
  top: MENU_BAR,
  bottom: useWindows.getState().dockSpace,
});

const topmost = (list: Win[]) =>
  list.filter((w) => !w.minimized).reduce<Win | null>((best, w) => (!best || w.z > best.z ? w : best), null);

export const useWindows = create<Windows>()((set, get) => {
  const patch = (id: string, change: Partial<Win>) =>
    set((s) => ({ list: s.list.map((w) => (w.id === id ? { ...w, ...change } : w)) }));

  return {
    list: [],
    active: null,
    top: 1,
    dockSpace: 76,

    setDockSpace: (dockSpace) => set({ dockSpace }),

    open: (app, { params, origin = null, id = app, title = "" } = {}) => {
      const { list, top } = get();
      const existing = list.find((w) => w.id === id);
      const z = top + 1;
      if (existing) {
        patch(id, { z, minimized: false, params: params ?? existing.params });
        set({ active: id, top: z });
        return id;
      }
      const rect = placeRect(apps[app].size, desktopArea(), list.filter((w) => !w.minimized).length);
      const win: Win = { id, app, params: params ?? {}, rect, before: null, z, minimized: false, origin, title };
      set({ list: [...list, win], active: id, top: z });
      return id;
    },

    close: (id) =>
      set((s) => {
        const list = s.list.filter((w) => w.id !== id);
        return { list, active: s.active === id ? (topmost(list)?.id ?? null) : s.active };
      }),

    minimize: (id) =>
      set((s) => {
        const list = s.list.map((w) => (w.id === id ? { ...w, minimized: true } : w));
        return { list, active: s.active === id ? (topmost(list)?.id ?? null) : s.active };
      }),

    focus: (id) => {
      const { active, top, list } = get();
      const win = list.find((w) => w.id === id);
      if (!win || (active === id && !win.minimized)) return;
      patch(id, { z: top + 1, minimized: false });
      set({ active: id, top: top + 1 });
    },

    blur: () => set({ active: null }),

    setRect: (id, rect) => patch(id, { rect, before: null }),

    zoom: (id) => {
      const win = get().list.find((w) => w.id === id);
      if (!win) return;
      const area = desktopArea();
      patch(id, win.before ? { rect: clampRect(win.before, area), before: null } : { rect: zoomRect(area), before: win.rect });
    },

    tile: (id, side) => {
      const win = get().list.find((w) => w.id === id);
      if (win) patch(id, { rect: tileRect(side, desktopArea()), before: win.before ?? win.rect });
    },

    setParams: (id, params) => patch(id, { params }),
    setTitle: (id, title) => {
      if (get().list.some((w) => w.id === id && w.title !== title)) patch(id, { title });
    },

    /** After the browser is resized, pull every window back within reach. */
    refit: () =>
      set((s) => {
        const area = desktopArea();
        return {
          list: s.list.map((w) => ({
            ...w,
            rect: w.before && w.rect.x === 0 && w.rect.w > area.w * 0.7 ? zoomRect(area) : clampRect(w.rect, area),
          })),
        };
      }),
  };
});
