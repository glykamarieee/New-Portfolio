"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ask, Unanswered } from "../assistant/ask";
import { LIMITS, type Reason } from "../assistant/config";
import { site } from "../content";
import { play } from "../sound";

export interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  at: number;
  /** Button codes from the fixed list. */
  actions?: string[];
  /** Set when there was no answer. `cut` means it stopped halfway. */
  failed?: { reason: Reason; wait: number; cut: boolean };
}

interface Chat {
  messages: Message[];
  /** waiting: nothing has arrived yet. writing: the reply is coming in. */
  state: "idle" | "waiting" | "writing";
  send: (text: string) => void;
  /** Asks the last question again. */
  retry: () => void;
  stop: () => void;
  clear: () => void;
}

let current: AbortController | null = null;
let last = 0;
const nextId = () => (last = Math.max(last + 1, Date.now()));

/** The conversation. Kept for this tab only, and it carries on if the window closes. */
export const useChat = create<Chat>()(
  persist(
    (set, get) => {
      const add = (message: Omit<Message, "id" | "at">) => {
        const id = nextId();
        set((s) => ({ messages: [...s.messages, { id, at: Date.now(), ...message }] }));
        return id;
      };

      const answer = async () => {
        const mine = new AbortController();
        current = mine;
        set({ state: "waiting" });
        const turns = get()
          .messages.filter((m) => !m.failed && m.text)
          .slice(-LIMITS.history)
          .map(({ role, text }) => ({ role, text }));
        let id = 0;
        let text = "";
        const change = (part: Partial<Message>) => set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, ...part } : m)) }));
        try {
          if (!site.hasAssistant) {
            // Without a key there is nobody to ask. Say so, after a beat.
            await new Promise((resolve) => setTimeout(resolve, 500));
            throw new Unanswered("off");
          }
          const actions = await ask(
            turns,
            (piece) => {
              if (current !== mine) return;
              text += piece;
              if (id) return change({ text });
              if (!text.trim()) return;
              set({ state: "writing" });
              id = add({ role: "assistant", text });
              play("receive");
            },
            mine.signal,
          );
          if (current !== mine) return;
          if (!id) throw new Unanswered("down");
          change({ text: text.trim(), actions });
        } catch (error) {
          // Stopped or cleared by the visitor. Nothing went wrong.
          if (current !== mine) return;
          add({ role: "assistant", text: "", failed: { ...(error instanceof Unanswered ? { reason: error.reason, wait: error.wait } : { reason: "down", wait: 0 }), cut: id > 0 } });
          play("bad");
        }
        current = null;
        set({ state: "idle" });
      };

      const halt = () => {
        const running = current;
        current = null;
        running?.abort();
        set({ state: "idle" });
      };

      return {
        messages: [],
        state: "idle",
        send: (text) => {
          const clean = text.trim().slice(0, LIMITS.question);
          if (!clean || get().state !== "idle") return;
          add({ role: "user", text: clean });
          play("send");
          void answer();
        },
        retry: () => {
          if (get().state !== "idle") return;
          const { messages } = get();
          const asked = messages.findLastIndex((m) => m.role === "user");
          if (asked < 0) return;
          set({ messages: messages.slice(0, asked + 1) });
          void answer();
        },
        stop: halt,
        clear: () => {
          halt();
          set({ messages: [] });
        },
      };
    },
    { name: "gm.chat", storage: createJSONStorage(() => sessionStorage), partialize: ({ messages }) => ({ messages }) },
  ),
);
