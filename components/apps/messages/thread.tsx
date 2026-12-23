"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { bubbles } from "@/lib/assistant/bubbles";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { useChat, type Message } from "@/lib/store/chat";
import { Glyph } from "../../icons/glyphs";
import { Button } from "../../ui/bits";
import { Cards } from "./cards";
import { Rich } from "./rich";
import { Starters } from "./starters";
import { Reaction, TapBar } from "./taps";

const { assistant } = site;
const hello = assistant.greeting;

export const clock = (at: number) => new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const day = (at: number) => {
  const date = new Date(at);
  return date.toDateString() === new Date().toDateString() ? "Today" : date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};
const QUIET = 20 * 60_000;

/** True once the greeting has been typed out. It is not typed again when the window opens a second time. */
let greeted = false;

function useGreeting(skip: boolean): number {
  const calm = useCalm();
  const [count, setCount] = useState(() => (greeted ? hello.length : 0));
  const all = skip || calm || count >= hello.length;
  useEffect(() => {
    if (all) {
      greeted = true;
      return;
    }
    const timer = setTimeout(() => setCount(count + 1), count ? 850 : 650);
    return () => clearTimeout(timer);
  }, [all, count]);
  return all ? hello.length : count;
}

export function Thread() {
  const { messages, state, send, retry, tap } = useChat();
  const scroller = useRef<HTMLDivElement>(null);
  /** False once the visitor scrolls up to read. New text then leaves them there. */
  const following = useRef(true);
  const [opened] = useState(() => messages[0]?.at ?? Date.now());
  /** The bubble whose reactions are open, as "message:bubble". */
  const [picking, setPicking] = useState("");
  const close = useCallback(() => setPicking(""), []);
  const greeting = useGreeting(messages.length > 0);
  const latest = messages.at(-1);
  const asked = messages.findLast((m) => m.role === "user");

  useEffect(() => {
    const el = scroller.current;
    if (el && (following.current || latest?.role === "user")) el.scrollTop = el.scrollHeight;
  }, [messages, state, latest?.role]);

  return (
    <div
      ref={scroller}
      onScroll={(e) => {
        const el = e.currentTarget;
        following.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
      }}
      tabIndex={0}
      role="region"
      aria-label="Conversation"
      className="scroll thread-fade selectable relative min-h-0 flex-1 overflow-x-hidden px-4 pb-4 pt-[104px] outline-offset-[-3px]"
    >
      <p className="mx-auto mb-3 max-w-[48ch] text-center text-xs text-label-2">
        <span className="mb-0.5 block font-medium">
          {day(opened)} <span className="tnum">{clock(opened)}</span>
        </span>
        {site.hasAssistant ? "AI answers can be wrong. Questions go to Google Gemini, so leave out anything private." : "Automatic replies, written from the facts on this site."}
      </p>
      <div role="log" aria-label="Messages" aria-busy={state !== "idle"} className="flex flex-col">
        {hello.slice(0, greeting).map((text, i) => (
          <Said key={text} first={i === 0} last={i === hello.length - 1}>
            <Bubble tail={i === greeting - 1 && greeting === hello.length}><Rich text={text} /></Bubble>
          </Said>
        ))}
        {greeting < hello.length && <Typing first={greeting === 0} />}

        {messages.map((m, i) => {
          const before = messages[i - 1];
          const after = messages[i + 1];
          const mine = m.role === "user";
          const late = before && m.at - before.at > QUIET;
          const parts = mine ? [m.text] : bubbles(m.text);
          const more = !mine && !after && state === "writing";
          return (
            <div key={m.id}>
              {late && <p className="tnum py-3 text-center text-xs text-label-2">{day(m.at)} {clock(m.at)}</p>}
              {parts.map((text, n) => {
                const key = `${m.id}:${n}`;
                const end = n === parts.length - 1 && !more && after?.role !== m.role;
                return (
                  <Said key={n} mine={mine} first={n === 0 && (late || before?.role !== m.role)} last={end}>
                    <Bubble mine={mine} tail={end} wide={text.startsWith("```")} onOpen={mine ? undefined : () => setPicking(picking === key ? "" : key)} open={picking === key}>
                      <Rich text={text} />
                      {m.taps?.[n] && <Reaction tap={m.taps[n]} mine={mine} />}
                      {picking === key && (
                        <TapBar
                          chosen={m.taps?.[n]}
                          onClose={close}
                          onPick={(kind) => {
                            tap(m.id, n, kind);
                            close();
                          }}
                        />
                      )}
                    </Bubble>
                  </Said>
                );
              })}
              {m === asked && <Receipt message={m} read={state !== "waiting"} />}
              {m.actions && m.actions.length > 0 && <Rise><Cards codes={m.actions} /></Rise>}
              {m.retry && m === latest && state === "idle" && (
                <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-label-2">
                  {!m.asks && "The reply stopped halfway."}
                  <Button look="quiet" glyph="reload" onClick={retry}>Try again</Button>
                </p>
              )}
            </div>
          );
        })}
        {state !== "idle" && <Typing first={state === "waiting"} />}
      </div>

      {!messages.length && greeting === hello.length && (
        <Starters onAsk={send} wrap={(item, i, key) => <Rise as="li" key={key} order={i}>{item}</Rise>} />
      )}
      {state === "idle" && latest?.role === "assistant" && latest.asks && latest.asks.length > 0 && (
        <ul aria-label="Questions you could ask next" className="mt-4 flex flex-wrap justify-end gap-2 pl-8">
          {latest.asks.map((question, i) => (
            <Rise as="li" key={`${latest.id}${question}`} order={i + 1}>
              <button type="button" onClick={() => send(question)} className="min-h-[34px] rounded-[17px] bg-white/60 px-3.5 py-1.5 text-left font-medium text-accent-text shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent-text)_38%,transparent)] transition-colors duration-150 hover:bg-white dark:bg-white/[.04] dark:hover:bg-white/[.1] touch:min-h-[44px] touch:rounded-[22px]">
                {question}
              </button>
            </Rise>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One bubble's place in the conversation. It pops out of the corner its tail points to. */
function Said({ mine, first, last, children }: { mine?: boolean; first?: boolean; last?: boolean; children: ReactNode }) {
  const calm = useCalm();
  return (
    <motion.div
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={calm ? { duration: 0.18 } : { type: "spring", visualDuration: 0.32, bounce: 0.3 }}
      style={{ transformOrigin: mine ? "100% 100%" : "0% 100%" }}
      className={`${first ? "mt-3" : "mt-[3px]"} ${last ? "mb-0.5" : ""}`}
    >
      <span className="sr-only">{mine ? "You: " : `${assistant.name}: `}</span>
      {children}
    </motion.div>
  );
}

const theirs = "bg-white text-[#1d1d1f] dark:bg-[#2c312f] dark:text-[#f2f2f4]";
const TAIL = "M0 17V0h13v7c0 5 1.6 8.8 5 11-4.2.5-7.6-.5-10-2.7C5.6 17 3 17.4 0 17Z";

function Bubble({ mine, tail, wide, open, onOpen, children }: { mine?: boolean; tail?: boolean; wide?: boolean; open?: boolean; onOpen?: () => void; children: ReactNode }) {
  return (
    <div className={`group/bubble flex items-center gap-1.5 ${mine ? "justify-end pl-12" : "pr-2"}`}>
      <div
        onDoubleClick={onOpen}
        className={`relative w-fit rounded-[19px] px-[13px] py-[7.5px] leading-[1.42] phone:text-base ${wide ? "max-w-full" : "max-w-[min(100%,480px)]"} ${mine ? "bg-accent bg-[linear-gradient(#0000,rgb(0_0_0/.1))] text-white" : `${theirs} drop-shadow-[0_.5px_.8px_rgb(0_0_0/.16)]`}`}
      >
        {tail && (
          <svg aria-hidden="true" viewBox="0 0 18 18" className={`absolute bottom-0 size-[18px] ${mine ? "-right-[5px] text-[color-mix(in_srgb,var(--accent),#000_9%)]" : "-left-[5px] -scale-x-100 text-white dark:text-[#2c312f]"}`}>
            <path d={TAIL} fill="currentColor" />
          </svg>
        )}
        <div className="relative min-w-0 break-words">{children}</div>
      </div>
      {onOpen && (
        <button
          type="button"
          aria-label="React to this message"
          title="React"
          aria-expanded={open}
          onPointerDown={(e) => open && e.stopPropagation()}
          onClick={onOpen}
          className={`grid size-[28px] flex-none place-items-center rounded-full text-label-3 opacity-0 transition-opacity duration-150 hover:bg-fill-2 hover:text-label focus-visible:opacity-100 group-hover/bubble:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-70 touch:size-[36px] ${tail ? "" : "pointer-coarse:hidden"}`}
        >
          <Glyph name="react" size={17} />
        </button>
      )}
    </div>
  );
}

/** Three dots while the next bubble is on its way. */
function Typing({ first }: { first?: boolean }) {
  return (
    <Said first={first} last>
      <Bubble tail>
        <span className="sr-only">Writing a reply</span>
        <span aria-hidden="true" className="typing flex h-[20px] items-center gap-[5px] px-0.5 text-label-2"><i /><i /><i /></span>
      </Bubble>
    </Said>
  );
}

const Receipt = ({ message, read }: { message: Message; read: boolean }) => (
  <p className="mt-1 pr-1 text-right text-2xs font-medium text-label-2">
    {read ? <>Read <span className="tnum font-normal">{clock(message.at)}</span></> : "Delivered"}
  </p>
);

/** For everything around the bubbles: cards and suggestions slide up a little. */
function Rise({ as = "div", order = 0, children }: { as?: "div" | "li"; order?: number; children: ReactNode }) {
  const calm = useCalm();
  const Box = as === "li" ? motion.li : motion.div;
  return (
    <Box initial={{ opacity: 0, y: calm ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: calm ? 0.15 : 0.34, delay: calm ? 0 : order * 0.06, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </Box>
  );
}
