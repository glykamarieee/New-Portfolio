"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cityNamed, FIRST_CITIES } from "../cities";

interface ClockState {
  /** City names, in the order they are shown. */
  places: string[];
  add: (name: string) => void;
  remove: (name: string) => void;
  reset: () => void;
}

/** The clocks a visitor chose, kept in this browser. */
export const useClock = create<ClockState>()(
  persist(
    (set) => ({
      places: FIRST_CITIES,
      add: (name) => set((s) => (cityNamed(name) && !s.places.includes(name) ? { places: [...s.places, name] } : s)),
      remove: (name) => set((s) => ({ places: s.places.filter((p) => p !== name) })),
      reset: () => set({ places: FIRST_CITIES }),
    }),
    { name: "gm.clock", version: 1 },
  ),
);
