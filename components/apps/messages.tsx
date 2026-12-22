"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { copyText, openApp } from "@/lib/actions";
import { actions, related } from "@/lib/assistant/actions";
import { LIMITS, type Reason } from "@/lib/assistant/config";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { useChat, type Message } from "@/lib/store/chat";
import { useMenus } from "@/lib/store/ui";
import { AppIcon } from "../icons/app-icons";
import { Glyph } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { Button, ToolButton } from "../ui/bits";

const { assistant, profile } = site;

const seconds = (wait: number) => (wait < 90 ? `${wait} seconds` : `${Math.ceil(wait / 60)} minutes`);
const failures: Record<Reason, (wait: number) => string> = {
  off: () => (site.hasAssistant ? "The AI behind this chat is switched off right now, so there is no written answer. This is where to find it:" : "This is where to find it:"),
  limit: (wait) => `That is a lot of questions in a short time. Ask again${wait ? ` in ${seconds(wait)}` : " later"}, or look here:`,
  quota: () => "The assistant has used up its answers for now. This is where to find it yourself:",
  down: () => "No answer came back. Try again, or look here:",
};

const failure = ({ reason, wait, cut }: NonNullable<Message["failed"]>) => (cut ? "The reply stopped halfway. Try again, or look here:" : failures[reason](wait));

/** Before there is a Gemini key, the assistant only shows people the way. */
const greeting = site.hasAssistant
  ? assistant.greeting
  : `Hi, I'm an assistant, not ${profile.firstName}. My AI is not switched on yet, so I can't write answers, but I can point you to the right place. What are you looking for?`;

export default function Messages() {
  const { id, setTitle, active, shell, compact } = useWindow();
  const { messages, state, send, stop, clear } = useChat();
  const field = useRef<HTMLTextAreaElement>(null);
  const reply = messages.findLast((m) => m.role === "assistant" && m.text);

  const startOver = () => {
    clear();
    if (shell === "desktop") field.current?.focus({ preventScroll: true });
  };

  useEffect(() => setTitle(assistant.name), [setTitle]);
  // On touch screens this would bring up the keyboard before anyone asked.
  useEffect(() => {
    if (active && shell === "desktop") field.current?.focus({ preventScroll: true });
  }, [active, shell]);
  useMenus(
    id,
    () => [
      {
        title: "File",
        items: [
          { label: "New Chat", disabled: !messages.length, run: startOver },
          { label: `Write to ${profile.firstName}`, run: () => openApp("mail") },
        ],
      },
      { title: "Edit", items: [{ label: "Copy Last Reply", disabled: !reply, run: () => reply && void copyText(reply.text) }] },
    ],
    [messages.length, reply?.text],
  );

  return (
    <div className="flex h-full">
      {!compact && <People latest={messages.at(-1)} />}
      <div className="flex min-w-0 flex-1 flex-col bg-window">
        <header data-drag className={`flex flex-none items-center gap-2.5 border-b border-line pr-3 ${compact ? "lights-gap h-[56px]" : "h-[52px] pl-4"}`}>
          <Robot size={compact ? 34 : 30} />
          <div className="min-w-0 flex-1 leading-tight">
            <h2 className="truncate text-sm font-semibold">{assistant.name}</h2>
            <p className="text-xs text-label-2">AI assistant</p>
          </div>
          <ToolButton glyph="compose" label="New chat" disabled={!messages.length} onClick={startOver} />
        </header>
        <Thread />
        <Composer field={field} busy={state !== "idle"} onSend={send} onStop={stop} />
      </div>
    </div>
  );
}

/** The assistant and the person, kept clearly apart. */
function People({ latest }: { latest?: Message }) {
  const { active } = useWindow();
  return (
    <div className="vibrant flex w-[266px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
      <div data-drag className="h-[52px] flex-none" />
      <ul className="space-y-0.5 px-[10px]">
        <li aria-current="true" className={`flex gap-2.5 rounded-[8px] p-2 ${active ? "bg-accent text-white" : "bg-fill-2"}`}>
          <Robot size={40} />
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-2">
              <span className="truncate font-semibold">{assistant.name}</span>
              {latest && <span className={`tnum flex-none text-xs ${active ? "text-white/90" : "text-label-2"}`}>{clock(latest.at)}</span>}
            </p>
            <p className={`line-clamp-2 text-xs ${active ? "text-white/90" : "text-label-2"}`}>{latest ? (latest.failed ? failure(latest.failed) : latest.text.replaceAll("**", "")) : "AI assistant. Ask about projects, skills or experience."}</p>
          </div>
        </li>
        <li>
          <button type="button" onClick={(e) => openApp("mail", undefined, e.currentTarget)} className="flex w-full gap-2.5 rounded-[8px] p-2 text-left hover:bg-fill">
            <Image src={profile.portrait} alt="" width={40} height={40} className="size-[40px] flex-none rounded-full object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{profile.firstName}</span>
              <span className="block text-xs text-label-2">The person. Opens Mail, so you can write directly.</span>
            </span>
          </button>
        </li>
      </ul>
    </div>
  );
}

/** Not a face, so nobody takes it for one. */
function Robot({ size }: { size: number }) {
  return (
    <span aria-hidden="true" className="grid flex-none place-items-center rounded-full bg-[#1c7d3a] text-white" style={{ width: size, height: size }}>
      <Glyph name="assistant" size={size * 0.56} />
    </span>
  );
}

const clock = (at: number) => new Date(at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const day = (at: number) => {
  const date = new Date(at);
  return date.toDateString() === new Date().toDateString() ? "Today" : date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};
const QUIET = 20 * 60_000;

function Thread() {
  const { messages, state, send } = useChat();
  const scroller = useRef<HTMLDivElement>(null);
  /** False once the visitor scrolls up to read. New text then leaves them there. */
  const following = useRef(true);
  const [opened] = useState(() => messages[0]?.at ?? Date.now());

  useEffect(() => {
    const el = scroller.current;
    if (el && (following.current || messages.at(-1)?.role === "user")) el.scrollTop = el.scrollHeight;
  }, [messages, state]);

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
      className="scroll selectable min-h-0 flex-1 px-4 pb-3 pt-3 outline-offset-[-3px]"
    >
      <p className="mx-auto mb-4 max-w-[46ch] text-center text-xs text-label-2">
        <span className="mb-1 block font-medium">
          {day(opened)} <span className="tnum">{clock(opened)}</span>
        </span>
        {site.hasAssistant && "AI answers can be wrong. Questions go to Google Gemini, so leave out anything private."}
      </p>
      <div role="log" aria-label="Messages" aria-busy={state === "writing"} className="flex flex-col">
        <Said first last>
          <Bubble tail>{greeting}</Bubble>
        </Said>
        {messages.map((m, i) => {
          const before = messages[i - 1];
          const after = messages[i + 1];
          const late = before && m.at - before.at > QUIET;
          return (
            <div key={m.id}>
              {late && <p className="tnum py-3 text-center text-xs text-label-2">{day(m.at)} {clock(m.at)}</p>}
              <Said mine={m.role === "user"} first={late || before?.role !== m.role} last={after?.role !== m.role}>
                {m.failed ? (
                  <Unanswered failed={m.failed} question={messages.slice(0, i).findLast((q) => q.role === "user")?.text ?? ""} latest={i === messages.length - 1} />
                ) : (
                  <>
                    <Bubble mine={m.role === "user"} tail={after?.role !== m.role}>
                      <Rich text={m.text} />
                    </Bubble>
                    {m.actions && <Actions codes={m.actions} />}
                  </>
                )}
              </Said>
            </div>
          );
        })}
        {state === "waiting" && (
          <Said first last>
            <Bubble tail>
              <span className="sr-only">Writing a reply</span>
              <span aria-hidden="true" className="typing flex h-[20px] items-center gap-[5px]">
                <i /><i /><i />
              </span>
            </Bubble>
          </Said>
        )}
      </div>
      {messages.length === 0 && (
        <ul aria-label="Questions to start with" className="mt-5 flex flex-col items-end gap-2">
          {assistant.starters.map((question) => (
            <li key={question}>
              <button
                type="button"
                onClick={() => send(question)}
                className="min-h-[34px] rounded-[17px] border border-accent-text/45 px-3.5 py-1.5 text-left text-accent-text transition-colors duration-150 hover:bg-accent-soft touch:min-h-[44px] touch:rounded-[22px]"
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One message. It pops out of the corner its tail points to. */
function Said({ mine, first, last, children }: { mine?: boolean; first?: boolean; last?: boolean; children: ReactNode }) {
  const calm = useCalm();
  return (
    <motion.div
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={calm ? { duration: 0.18 } : { type: "spring", visualDuration: 0.3, bounce: 0.28 }}
      style={{ transformOrigin: mine ? "100% 100%" : "0% 100%" }}
      className={`${first ? "mt-3" : "mt-[3px]"} ${last ? "mb-1" : ""}`}
    >
      <span className="sr-only">{mine ? "You: " : `${assistant.name}: `}</span>
      {children}
    </motion.div>
  );
}

function Bubble({ mine, tail, children }: { mine?: boolean; tail?: boolean; children: ReactNode }) {
  return (
    <div className={`relative w-fit max-w-[min(84%,470px)] rounded-[18px] px-[13px] py-[7px] leading-[1.42] phone:text-base ${mine ? "ml-auto bg-accent text-white" : "bg-[#e9e9eb] text-[#1d1d1f] dark:bg-[#3a3b40] dark:text-[#f2f2f4]"}`}>
      {tail && (
        <svg
          aria-hidden="true"
          viewBox="0 0 18 18"
          className={`absolute bottom-0 size-[18px] ${mine ? "-right-[5px] text-accent" : "-left-[5px] -scale-x-100 text-[#e9e9eb] dark:text-[#3a3b40]"}`}
        >
          <path d="M0 18V0h13v7c0 5 1.6 8.8 5 11-4.2.5-7.6-.5-10-2.7C5.5 17.2 3 18 0 18Z" fill="currentColor" />
        </svg>
      )}
      <div className="relative break-words">{children}</div>
    </div>
  );
}

/** Paragraphs, simple lists and bold. Anything else in a reply stays plain text. */
function Rich({ text }: { text: string }) {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((part, i) => {
      const lines = part.split("\n");
      const items = lines.filter((l) => /^\s*[-*\u2022]\s+/.test(l));
      const words = lines.filter((l) => !items.includes(l));
      return (
        <div key={i} className="mt-2 first:mt-0">
          {words.length > 0 && <p className="whitespace-pre-wrap"><Bold text={words.join("\n")} /></p>}
          {items.length > 0 && (
            <ul className="mt-1 list-disc space-y-0.5 pl-[1.1em]">
              {items.map((l, n) => (
                <li key={n}><Bold text={l.replace(/^\s*[-*\u2022]\s+/, "")} /></li>
              ))}
            </ul>
          )}
        </div>
      );
    });
}

const Bold = ({ text }: { text: string }) => text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i} className="font-semibold">{part}</strong> : part));

/** Only codes on the fixed list become buttons. */
function Actions({ codes, children }: { codes: string[]; children?: ReactNode }) {
  const list = codes.flatMap((code) => actions.get(code) ?? []);
  if (!list.length && !children) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {list.map((a) => (
        <Button key={a.label} onClick={(e) => openApp(a.app, a.params, e.currentTarget)} className="!pl-1.5">
          <AppIcon id={a.app} size={20} />
          {a.label}
        </Button>
      ))}
      {children}
    </div>
  );
}

function Unanswered({ failed, question, latest }: { failed: NonNullable<Message["failed"]>; question: string; latest: boolean }) {
  const { retry, state } = useChat();
  const again = latest && state === "idle" && (failed.cut || failed.reason === "down" || failed.reason === "limit");
  return (
    <>
      <Bubble tail>{failure(failed)}</Bubble>
      <Actions codes={[...new Set([...related(question), "mail", "contacts"])]}>
        {again && (
          <Button look="quiet" glyph="reload" onClick={retry}>
            Try again
          </Button>
        )}
      </Actions>
    </>
  );
}

function Composer({ field, busy, onSend, onStop }: { field: React.RefObject<HTMLTextAreaElement | null>; busy: boolean; onSend: (text: string) => void; onStop: () => void }) {
  const [draft, setDraft] = useState("");
  const left = LIMITS.question - draft.length;
  const submit = () => {
    if (busy || !draft.trim()) return;
    onSend(draft);
    setDraft("");
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex-none border-t border-line px-3 py-2.5"
    >
      <div className="flex min-h-[36px] items-end gap-1 rounded-[18px] border border-line-2 bg-window pl-3.5 pr-[3px] focus-within:outline focus-within:outline-2 focus-within:outline-offset-[-1px] focus-within:outline-accent-text touch:min-h-[46px] touch:rounded-[23px]">
        <div className="grid min-w-0 flex-1 self-center py-[7px] leading-[20px] phone:text-base">
          {/* The hidden copy grows the box to fit what is typed. */}
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 max-h-[120px] overflow-hidden whitespace-pre-wrap break-words">
            {`${draft} `}
          </span>
          <textarea
            ref={field}
            rows={1}
            value={draft}
            maxLength={LIMITS.question}
            enterKeyHint="send"
            aria-label={`Message to ${assistant.name}`}
            placeholder={`Ask about ${profile.firstName}'s work`}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              submit();
            }}
            className="selectable col-start-1 row-start-1 resize-none overflow-y-auto bg-transparent outline-none placeholder:text-label-3"
          />
        </div>
        {left <= 100 && (
          <span role="status" className="tnum self-center px-1 text-xs text-label-2">
            {left}<span className="sr-only"> characters left</span>
          </span>
        )}
        {busy ? (
          <button type="button" aria-label="Stop the reply" title="Stop" onClick={onStop} className="mb-[3px] grid size-[28px] flex-none place-items-center rounded-full bg-label text-window touch:size-[38px]">
            <Glyph name="stop" size={16} />
          </button>
        ) : (
          <button type="submit" aria-label="Send" title="Send" disabled={!draft.trim()} className="mb-[3px] grid size-[28px] flex-none place-items-center rounded-full bg-accent text-white transition-opacity duration-150 disabled:opacity-35 touch:size-[38px]">
            <Glyph name="sendup" size={17} />
          </button>
        )}
      </div>
    </form>
  );
}
