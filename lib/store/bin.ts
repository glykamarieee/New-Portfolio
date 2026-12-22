"use client";

import { create } from "zustand";

interface Bin {
  /** Where the paper flies out from. Null while the Trash is full and quiet. */
  from: { x: number; y: number } | null;
  /** How many times it has been emptied. The ideas always come back. */
  times: number;
  empty: (from: { x: number; y: number }) => void;
  refill: () => void;
}

export const useBin = create<Bin>()((set) => ({
  from: null,
  times: 0,
  empty: (from) => set({ from }),
  refill: () => set((s) => (s.from ? { from: null, times: s.times + 1 } : s)),
}));
