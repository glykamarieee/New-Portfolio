"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useNow } from "@/lib/hooks";
import { useChat } from "@/lib/store/chat";
import { useMenus } from "@/lib/store/ui";
import { useWindow } from "../system/window-context";
import { ToolButton } from "../ui/bits";
import { Portrait } from "../ui/portrait";
import { Mark } from "./messages/cards";
import { Composer, topics } from "./messages/composer";
import { Face, type Mood } from "./messages/face";
import { Thread } from "./messages/thread";

const { assistant, profile } = site;

export default function Messages() {
  const { id, setTitle, active, shell, compact } = useWindow();
  const { messages, state, glad, send, stop, clear } = useChat();
  const [draft, setDraft] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const reply = messages.findLast((m) => m.role === "assistant" && m.text);
  const mood: Mood = glad ? "happy" : state === "waiting" ? "thinking" : state === "writing" ? "writing" : draft ? "reading" : "idle";
  const at = Math.min(1, (draft.split("\n").at(-1)!.length % 64) / 56);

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
      { title: "Edit", items: [{ label: "Copy Last Reply", disabled: !reply, run: () => reply && void copyText(reply.text.replaceAll("**", "")) }] },
    ],
    [messages.length, reply?.text],
  );

  return (
    <div className="flex h-full">
      {!compact && <Sidebar mood={mood} at={at} busy={state !== "idle"} onAsk={send} />}
      <div className="relative flex min-w-0 flex-1 flex-col bg-[var(--thread)] [--thread:#eef1ec] dark:[--thread:#141715]">
        <div aria-hidden="true" className="doodles pointer-events-none absolute inset-0 text-[#1f5a31] opacity-[.085] dark:text-[#cfe8d6] dark:opacity-[.06]" />
        <header data-drag className="absolute inset-x-0 top-0 z-10 flex h-[92px] flex-col items-center pt-2.5">
          <Face size={52} mood={mood} at={at} />
          <h2 className="relative -mt-[7px] flex h-[23px] max-w-[60%] items-center gap-1.5 rounded-full bg-white px-2.5 text-xs font-semibold shadow-[0_0_0_.5px_rgb(0_0_0/.12),0_1px_3px_rgb(0_0_0/.12)] dark:bg-[#2c312f]">
            <span className="truncate">{assistant.name}</span>
            {site.hasAssistant && <span className="flex-none font-normal text-label-2">AI</span>}
          </h2>
          <div className="absolute right-3 top-3 flex">
            {compact && <ToolButton glyph="mail" label={`Write to ${profile.firstName}`} onClick={(e) => openApp("mail", undefined, e.currentTarget)} />}
            <ToolButton glyph="compose" label="New chat" disabled={!messages.length} onClick={startOver} />
          </div>
        </header>
        <Thread />
        <Composer field={field} busy={state !== "idle"} draft={draft} onDraft={setDraft} onSend={send} onStop={stop} plus={compact} />
      </div>
    </div>
  );
}

/** The assistant and the person side by side, then things to ask about. */
function Sidebar({ mood, at, busy, onAsk }: { mood: Mood; at: number; busy: boolean; onAsk: (text: string) => void }) {
  const { active } = useWindow();
  return (
    <div className="vibrant flex w-[250px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
      <div data-drag className="h-[48px] flex-none" />
      <ul className="grid flex-none grid-cols-2 gap-1.5 px-3">
        <li aria-current="true" className={`flex flex-col items-center gap-1.5 rounded-[16px] pb-2 pt-3 ${active ? "bg-accent text-white" : "bg-fill-2"}`}>
          <span className="relative">
            <Face size={72} mood={mood} at={at} />
            {busy && (
              <span aria-hidden="true" className="typing absolute -right-[14px] -top-[5px] flex h-[24px] items-center gap-[3.5px] rounded-full bg-white px-2.5 text-[#5b5c61] shadow-[0_1px_4px_rgb(0_0_0/.25)] [&_i]:!size-[5px]"><i /><i /><i /></span>
            )}
          </span>
          <span className="text-xs font-semibold">Assistant</span>
        </li>
        <li>
          <button type="button" title={`Write to ${profile.firstName} in Mail`} onClick={(e) => openApp("mail", undefined, e.currentTarget)} className="flex w-full flex-col items-center gap-1.5 rounded-[16px] pb-2 pt-3 transition-colors duration-150 hover:bg-fill">
            <Portrait size={72} />
            <span className="text-xs font-semibold">{profile.firstName}<span className="sr-only">: write in Mail</span></span>
          </button>
        </li>
      </ul>
      <h3 className="mt-3.5 px-5 text-2xs font-semibold text-label-2">Ask about</h3>
      <ul className="scroll min-h-0 flex-1 px-2.5 pb-2.5 pt-1">
        {topics.map((t) => (
          <li key={t.label}>
            <button type="button" disabled={busy} onClick={() => onAsk(t.ask)} className="flex w-full items-center gap-2.5 rounded-[10px] px-2 py-[5px] text-left transition-colors duration-150 hover:bg-fill active:bg-fill-2 disabled:opacity-55">
              <Mark icon={t.icon} size={32} />
              <span className="min-w-0 flex-1 truncate font-medium">{t.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <Here />
    </div>
  );
}

/** What time it is for the person behind the site, and the way to reach them. */
function Here() {
  const now = useNow(30_000);
  const at = { timeZone: profile.timeZone, hour: "numeric", minute: "2-digit" } as const;
  const hour = Number(new Date(now).toLocaleString("en-US", { timeZone: profile.timeZone, hour: "numeric", hourCycle: "h23" }));
  const day = hour >= 6 && hour < 18;
  return (
    <button type="button" onClick={(e) => openApp("mail", undefined, e.currentTarget)} className="group relative m-2.5 mt-0 block flex-none overflow-hidden rounded-[14px] p-3 text-left text-white shadow-[inset_0_0_0_.5px_rgb(0_0_0/.2)]">
      <Image src={`/wallpapers/bridge-${day ? "day" : "night"}-small.webp`} alt="" fill sizes="240px" className="object-cover object-[50%_60%] transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
      <span className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/.18),rgb(0_0_0/.62))]" />
      <span className="relative block text-shadow-sm">
        <span className="tnum block font-semibold">{new Date(now).toLocaleTimeString("en-US", at)} in {profile.city}</span>
        <span className="block text-xs">Write to {profile.firstName} directly</span>
      </span>
    </button>
  );
}
