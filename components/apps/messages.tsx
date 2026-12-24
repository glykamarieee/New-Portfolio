"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { useNow } from "@/lib/hooks";
import { useChat } from "@/lib/store/chat";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { ToolButton } from "../ui/bits";
import { Portrait } from "../ui/portrait";
import { Composer } from "./messages/composer";
import { Face, type Mood } from "./messages/face";
import { Thread } from "./messages/thread";
import { Fold, Topics } from "./messages/topics";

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
  const [open, setOpen] = useState(true);
  const list = useId();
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
      <h3 className="mt-2.5 flex-none px-2.5">
        <button type="button" aria-expanded={open} aria-controls={open ? list : undefined} onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1 text-left text-2xs font-semibold text-label-2 outline-offset-[-2px] transition-colors duration-150 hover:bg-fill hover:text-label">
          <span className="flex-1">Ask about</span>
          <Glyph name="down" size={12} className={`mr-0.5 flex-none transition-[rotate] duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div className={`scroll min-h-0 overscroll-contain px-2.5 pb-1 pt-0.5 [mask-image:linear-gradient(#000_calc(100%-14px),transparent)] ${open ? "flex-1" : "flex-none"}`}>
        <Fold open={open} id={list}>
          <div className="p-px"><Topics busy={busy} onAsk={onAsk} /></div>
        </Fold>
      </div>
      <Here big={!open} />
    </div>
  );
}

/** What time it is for the person behind the site, and the way to reach them. */
function Here({ big }: { big: boolean }) {
  const now = useNow(30_000);
  const at = { timeZone: profile.timeZone, hour: "numeric", minute: "2-digit" } as const;
  const hour = Number(new Date(now).toLocaleString("en-US", { timeZone: profile.timeZone, hour: "numeric", hourCycle: "h23" }));
  const day = hour >= 6 && hour < 18;
  const time = new Date(now).toLocaleTimeString("en-US", at);
  return (
    <button type="button" onClick={(e) => openApp("mail", undefined, e.currentTarget)} className={`group relative m-2.5 flex min-h-[60px] flex-col justify-end overflow-hidden rounded-[14px] p-3 text-left ${big ? "mt-1.5 flex-1" : "mt-0 flex-none"} text-white shadow-[inset_0_0_0_.5px_rgb(0_0_0/.2)]`}>
      <Image src={`/wallpapers/bridge-${day ? "day" : "night"}.webp`} alt="" fill sizes={big ? "800px" : "260px"} className="object-cover object-[50%_60%] transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
      <span className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/.18),rgb(0_0_0/.62))]" />
      <span className="relative block text-shadow-sm">
        {big && <span className="tnum block text-[34px] font-semibold leading-[1.05] tracking-[-0.03em]">{time}</span>}
        <span className="tnum block font-semibold">{big ? `${day ? "Daytime" : "Night"} in ${profile.city}` : `${time} in ${profile.city}`}</span>
        <span className="block text-xs">Write to {profile.firstName} directly</span>
      </span>
    </button>
  );
}
