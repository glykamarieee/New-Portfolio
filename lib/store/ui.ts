"use client";

import { create } from "zustand";
import { useEffect, type DependencyList } from "react";

export interface MenuItem {
  label: string;
  /** Keyboard hint. Only shown when the key really works. */
  hint?: string;
  checked?: boolean;
  disabled?: boolean;
  run: () => void;
}
export type MenuEntry = MenuItem | "divider";
export interface MenuSpec {
  title: string;
  items: MenuEntry[];
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  actions?: { label: string; run: () => void }[];
  /** A short confirmation. It leaves by itself. */
  brief?: boolean;
}

export type Overlay = "launchpad" | "spotlight" | "control" | "battery" | "wifi" | "calendar" | null;

interface UI {
  phase: "boot" | "lock" | "ready";
  overlay: Overlay;
  /** `up`: the menu grows upward from the point, as it does over the Dock. */
  context: { x: number; y: number; up?: boolean; label: string; items: MenuEntry[] } | null;
  notices: Notice[];
  /** Menus supplied by open windows, keyed by window id. */
  menus: Record<string, MenuSpec[]>;
  setPhase: (phase: UI["phase"]) => void;
  setOverlay: (overlay: Overlay) => void;
  toggleOverlay: (overlay: Overlay) => void;
  openContext: (context: NonNullable<UI["context"]>) => void;
  closeContext: () => void;
  notify: (notice: Notice) => void;
  dismiss: (id: string) => void;
  setMenus: (id: string, menus: MenuSpec[]) => void;
  clearMenus: (id: string) => void;
}

export const useUI = create<UI>()((set) => ({
  phase: "boot",
  overlay: null,
  context: null,
  notices: [],
  menus: {},
  setPhase: (phase) => set({ phase }),
  setOverlay: (overlay) => set({ overlay, context: null }),
  toggleOverlay: (overlay) => set((s) => ({ overlay: s.overlay === overlay ? null : overlay, context: null })),
  openContext: (context) => set({ context, overlay: null }),
  closeContext: () => set({ context: null }),
  notify: (notice) => set((s) => ({ notices: [...s.notices.filter((n) => n.id !== notice.id), notice] })),
  dismiss: (id) => set((s) => ({ notices: s.notices.filter((n) => n.id !== id) })),
  setMenus: (id, menus) => set((s) => ({ menus: { ...s.menus, [id]: menus } })),
  clearMenus: (id) =>
    set((s) => {
      const rest = { ...s.menus };
      delete rest[id];
      return { menus: rest };
    }),
}));

/** An app calls this to fill the menu bar while its window is in front. */
export function useMenus(windowId: string, build: () => MenuSpec[], deps: DependencyList) {
  useEffect(() => {
    useUI.getState().setMenus(windowId, build());
    // `build` is rebuilt on every render; the caller lists what it reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowId, ...deps]);

  useEffect(() => () => useUI.getState().clearMenus(windowId), [windowId]);
}
