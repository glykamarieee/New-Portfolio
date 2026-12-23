"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const ACCENTS = ["blue", "purple", "pink", "red", "orange", "green", "graphite"] as const;
export type Accent = (typeof ACCENTS)[number];

export const WALLPAPERS = [
  { id: "grid", name: "Drafting grid" },
  { id: "dots", name: "Dot paper" },
  { id: "storyboard", name: "Storyboard" },
  { id: "mat", name: "Cutting mat" },
  { id: "blueprint", name: "Blueprint" },
  { id: "contour", name: "Contour map" },
  { id: "bridge", name: "Cebu bridge" },
  { id: "plain", name: "Plain paper" },
] as const;
export type Wallpaper = (typeof WALLPAPERS)[number]["id"];

export interface SettingsState {
  appearance: "auto" | "light" | "dark";
  accent: Accent;
  wallpaper: Wallpaper;
  dockSize: number;
  magnify: boolean;
  /** 40–100 percent. */
  brightness: number;
  sound: boolean;
  /** 0–100 percent. */
  volume: number;
  motion: "auto" | "full" | "reduced";
}

export const DEFAULTS: SettingsState = {
  appearance: "auto",
  accent: "blue",
  wallpaper: "grid",
  dockSize: 52,
  magnify: true,
  brightness: 100,
  sound: false,
  volume: 50,
  motion: "auto",
};

interface Settings extends SettingsState {
  set: (patch: Partial<SettingsState>) => void;
  reset: () => void;
}

/** Read by the inline script in app/layout.tsx too. Keep the key in step. */
export const SETTINGS_KEY = "gm.settings";

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      set: (patch) => set(patch),
      reset: () => set(DEFAULTS),
    }),
    { name: SETTINGS_KEY, version: 1, skipHydration: true },
  ),
);

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export const isDark = (appearance: SettingsState["appearance"]) =>
  appearance === "dark" || (appearance === "auto" && systemDark());

/** Mirrors the settings onto <html>, where the CSS tokens pick them up. */
export function applySettings(s: SettingsState) {
  const root = document.documentElement;
  root.dataset.theme = isDark(s.appearance) ? "dark" : "light";
  root.dataset.accent = s.accent;
  root.dataset.wallpaper = s.wallpaper;
}
