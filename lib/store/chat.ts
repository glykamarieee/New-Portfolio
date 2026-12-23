"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ask, Unanswered } from "../assistant/ask";
import { bubbles } from "../assistant/bubbles";
import { LIMITS, type Reason } from "../assistant/config";
import { answerFromFiles } from "../assistant/local";
import { site } from "../content";
import { play } from "../sound";

export const TAPS = ["heart", "up", "haha", "bang", "what"] as const;
export type Tap = (typeof TAPS)[number];

export interface Message {
  id: number;
  role: "user" | "assistant";
  /** A blank line starts a new bubble. */
  text: string;
  at: number;
  /** Button codes from the fixed list. */
  actions?: string[];
  /** Questions to offer next. */
  asks?: string[];
  /** Asking the same question again may bring a better answer. */
  retry?: boolean;
  /** Reactions, by bubble. On an own message, the assistant left it. */
  taps?: Record<number, Tap>;
}

interface Chat {
  messages: Message[];
  /** waiting: thinking about it. writing: some of the reply is there and more is coming. */
  state: "idle" | "waiting" | "writing";
  /** For a moment after a kind word or a reaction. */
  glad: boolean;
  send: (text: string) => void;
  /** Asks the last question again. */
  retry: () => void;
  stop: () => void;
  clear: () => void;
  /** Reacts to a bubble, or takes the reaction back. */
  tap: (id: number, bubble: number, tap: Tap) => void;
}

const seconds = (wait: number) => (wait < 90 ? `${wait} seconds` : `${Math.ceil(wait / 60)} minutes`);
/** Said when the AI is away and the files have no answer either. */
const sorry: Record<Exclude<Reason, "off">, (wait: number) => string> = {
  limit: (wait) => `That's a lot of questions in a short time. Give me ${wait ? seconds(wait) : "a little while"}, then ask again.`,
  quota: () => `I've used up my answers for now, and this one isn't in my notes. Try again later, or ask ${site.profile.firstName} directly.`,
  down: () => "The connection dropped before I could answer that. Try again?",
};
const WARM = /\b(thanks|thank (you|u)|thx|tysm|salamat|love (it|this|that|your)|amazing|awesome|beautiful|impressive|(great|good|nice) (work|job)|so (cool|good|nice)|well done|wow)\b/i;

let current: AbortController | null = null;
let last = 0;
let gladTimer: ReturnType<typeof setTimeout> | undefined;
const nextId = () => (last = Math.max(last + 1, Date.now()));
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The conversation. Kept for this tab only, and it carries on if the window closes. */
export const useChat = create<Chat>()(
  persist(
    (set, get) => {
      const add = (message: Omit<Message, "id" | "at">) => {
        const id = nextId();
        set((s) => ({ messages: [...s.messages, { id, at: Date.now(), ...message }] }));
        return id;
      };
      const change = (id: number, part: Partial<Message>) => set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, ...part } : m)) }));
      const smile = () => {
        set({ glad: true });
        clearTimeout(gladTimer);
        gladTimer = setTimeout(() => set({ glad: false }), 1800);
      };

      const answer = async () => {
        const mine = new AbortController();
        current = mine;
        const stopped = () => current !== mine;
        const done = () => {
          current = null;
          set({ state: "idle" });
        };
        set({ state: "waiting" });
        const said = get().messages.filter((m) => m.text);
        const question = said.at(-1);
        if (!question) return done();
        if (WARM.test(question.text))
          setTimeout(() => {
            change(question.id, { taps: { 0: "heart" } });
            smile();
          }, 550);

        // The bubbles come one after another, with a pause in between, the way people text.
        let id = 0;
        let shown = 0;
        let ready: string[] = [];
        let line = Promise.resolve();
        const tell = (list: string[], first: number, perLetter: number) => {
          ready = list;
          line = line.then(async () => {
            while (shown < ready.length && !stopped()) {
              await pause(shown ? 360 + Math.min(1000, ready[shown].length * perLetter) : first);
              if (stopped()) return;
              shown++;
              const text = ready.slice(0, shown).join("\n\n");
              if (id) change(id, { text });
              else id = add({ role: "assistant", text });
              set({ state: "writing" });
              play("receive");
            }
          });
          return line;
        };

        let reason: Reason = "off";
        let wait = 0;
        if (site.hasAssistant) {
          let text = "";
          try {
            const { actions, asks } = await ask(
              said.slice(-LIMITS.history).map(({ role, text }) => ({ role, text })),
              (piece) => {
                text += piece;
                // The last bubble may still be growing.
                void tell(bubbles(text).slice(0, -1), 0, 4);
              },
              mine.signal,
            );
            await tell(bubbles(text), 0, 4);
            if (stopped()) return;
            if (!id) throw new Unanswered("down");
            change(id, { actions, asks });
            return done();
          } catch (error) {
            await line;
            // Stopped or cleared by the visitor. Nothing went wrong.
            if (stopped()) return;
            if (id) {
              change(id, { retry: true });
              play("bad");
              return done();
            }
            reason = error instanceof Unanswered ? error.reason : "down";
            wait = error instanceof Unanswered ? error.wait : 0;
          }
        }

        // No AI right now, so the answer comes from the files on this site.
        const reply = answerFromFiles(question.text, said.slice(0, -1));
        const away = reply.lost && reason !== "off";
        await tell(away ? [sorry[reason as Exclude<Reason, "off">](wait)] : bubbles(reply.text), 750, 6);
        if (stopped()) return;
        change(id, { actions: reply.actions, asks: reply.asks, retry: away });
        done();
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
        glad: false,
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
        tap: (id, bubble, tap) => {
          const message = get().messages.find((m) => m.id === id);
          if (!message) return;
          const taps = { ...message.taps };
          if (taps[bubble] === tap) delete taps[bubble];
          else {
            taps[bubble] = tap;
            if (tap !== "what") smile();
            play("tick");
          }
          change(id, { taps });
        },
      };
    },
    {
      name: "gm.chat",
      version: 2,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ messages }) => ({ messages }),
      // Messages from before this version had another shape.
      migrate: () => ({ messages: [] }),
    },
  ),
);
