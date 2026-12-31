"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { site } from "../content";

export const NOTE_COLORS = ["yellow", "blue", "green", "pink"] as const;
export type NoteColor = (typeof NOTE_COLORS)[number];

export interface Note {
  id: string;
  title: string;
  color: NoteColor;
  /** Top-left corner on the desktop. */
  x: number;
  y: number;
  items: { text: string; done: boolean }[];
}

/** A moved icon remembers its distance from the nearest side of the screen. */
export interface IconSpot {
  side: "left" | "right";
  dx: number;
  y: number;
}

interface DesktopState {
  notes: Note[];
  spots: Record<string, IconSpot>;
  /** True after Clean Up, until an icon is moved again. */
  tidy: boolean;
  /** Apps this visitor has opened. */
  seen: string[];
  addNote: (at?: { x: number; y: number }) => string;
  updateNote: (id: string, change: Partial<Note>) => void;
  removeNote: (id: string) => void;
  markSeen: (app: string) => void;
  moveIcons: (spots: Record<string, IconSpot>) => void;
  cleanUp: () => void;
}

const firstNote: Note = {
  id: "todo",
  title: "To do",
  color: "yellow",
  x: 24,
  y: 48,
  items: site.todos,
};

export const useDesktop = create<DesktopState>()(
  persist(
    (set) => ({
      notes: [firstNote],
      spots: {},
      tidy: false,
      seen: [],

      addNote: (at) => {
        const id = `note-${Date.now().toString(36)}`;
        set((s) => ({
          notes: [
            ...s.notes,
            {
              id,
              title: "New note",
              color: NOTE_COLORS[s.notes.length % NOTE_COLORS.length],
              x: at?.x ?? 60 + (s.notes.length % 5) * 28,
              y: at?.y ?? 90 + (s.notes.length % 5) * 28,
              items: [{ text: "", done: false }],
            },
          ],
        }));
        return id;
      },

      updateNote: (id, change) => set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, ...change } : n)) })),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      markSeen: (app) =>
        set((s) => (s.seen.includes(app) ? s : { seen: [...s.seen, app] })),

      moveIcons: (spots) => set((s) => ({ spots: { ...s.spots, ...spots }, tidy: false })),
      cleanUp: () => set({ spots: {}, tidy: true }),
    }),
    {
      name: "gm.desktop",
      // Raise this by one whenever the to-do list in content/extras.ts changes.
      version: 3,
      skipHydration: true,
      // The first note changed. Someone who has been here before gets the new one, where they left it.
      migrate: (old) => {
        const state = old as DesktopState;
        return { ...state, notes: state.notes.map((n) => (n.id === firstNote.id ? { ...n, items: firstNote.items } : n)) };
      },
    },
  ),
);
