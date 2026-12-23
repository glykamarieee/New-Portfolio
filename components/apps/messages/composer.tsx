"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { LIMITS } from "@/lib/assistant/config";
import { site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { Glyph } from "../../icons/glyphs";
import { Mark } from "./cards";

const { assistant, profile } = site;

/** Things to ask about. A row in the sidebar, or behind the plus on a phone. */
export const topics: { label: string; ask: string; icon: string }[] = [
  ...site.projects.map((p) => ({ label: p.title, ask: `Tell me about ${p.title}`, icon: p.slug })),
  { label: "Skills", ask: `What is ${profile.firstName} good at?`, icon: "activity" },
  { label: "A website or app", ask: `Can ${profile.firstName} build an app for me?`, icon: "appstore" },
  { label: "A video", ask: "I need a video edited", icon: "premiere" },
];

export function Composer({ field, busy, draft, onDraft, onSend, onStop, plus }: {
  field: RefObject<HTMLTextAreaElement | null>;
  busy: boolean;
  draft: string;
  onDraft: (text: string) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  /** Shows the plus button with the topics. */
  plus: boolean;
}) {
  const [open, setOpen] = useState(false);
  const left = LIMITS.question - draft.length;
  const ready = draft.trim() !== "";
  const submit = () => {
    if (busy || !ready) return;
    onSend(draft);
    onDraft("");
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="relative flex flex-none items-end gap-2 px-3 pb-3 pt-1"
    >
      {plus && (
        <>
          <button type="button" aria-label="Things to ask about" aria-expanded={open} disabled={busy} onClick={() => setOpen(!open)} className="grid size-[40px] flex-none place-items-center rounded-full bg-white text-label-2 shadow-control transition-transform duration-200 aria-expanded:rotate-45 disabled:opacity-45 dark:bg-[#2c312f] touch:size-[46px]">
            <Glyph name="plus" size={20} />
          </button>
          {open && <Topics onClose={() => setOpen(false)} onPick={onSend} />}
        </>
      )}
      <div className="flex min-h-[40px] min-w-0 flex-1 items-end gap-1 rounded-[20px] bg-white pl-4 pr-[5px] shadow-[0_0_0_.5px_rgb(0_0_0/.14),0_1px_2px_rgb(0_0_0/.06),0_6px_16px_-10px_rgb(0_0_0/.3)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-[-1px] focus-within:outline-accent-text dark:bg-[#1f2321] dark:shadow-[0_0_0_.5px_rgb(255_255_255/.18)] touch:min-h-[46px] touch:rounded-[23px]">
        <label className="grid min-w-0 flex-1 cursor-text self-center py-[9px] leading-[20px] touch:py-[13px] touch:text-base touch:leading-[20px]">
          {/* The hidden copy grows the box to fit what is typed. */}
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 max-h-[120px] overflow-hidden whitespace-pre-wrap break-words">{`${draft} `}</span>
          <textarea
            ref={field}
            rows={1}
            value={draft}
            maxLength={LIMITS.question}
            enterKeyHint="send"
            aria-label={`Message to ${assistant.name}`}
            placeholder="Ask me anything"
            onChange={(e) => onDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              submit();
            }}
            className="selectable col-start-1 row-start-1 resize-none overflow-y-auto bg-transparent outline-none placeholder:text-label-3 touch:text-[17px]"
          />
        </label>
        {left <= 100 && (
          <span role="status" className="tnum self-center px-1 text-xs text-label-2">
            {left}<span className="sr-only"> characters left</span>
          </span>
        )}
        {busy ? (
          <button type="button" aria-label="Stop the reply" title="Stop" onClick={onStop} className="mb-[5px] grid size-[30px] flex-none place-items-center rounded-full bg-label text-window touch:size-[36px]">
            <Glyph name="stop" size={16} />
          </button>
        ) : (
          <button type="submit" aria-label="Send" title="Send" disabled={!ready} className="mb-[5px] grid size-[30px] flex-none place-items-center rounded-full bg-accent text-white transition-[opacity,scale] duration-200 disabled:scale-[.86] disabled:opacity-35 touch:size-[36px]">
            <Glyph name="sendup" size={17} />
          </button>
        )}
      </div>
    </form>
  );
}

function Topics({ onClose, onPick }: { onClose: () => void; onPick: (text: string) => void }) {
  const box = useRef<HTMLUListElement>(null);
  const calm = useCalm();
  useEffect(() => {
    const away = (e: PointerEvent) => !box.current?.parentElement?.contains(e.target as Node) && onClose();
    document.addEventListener("pointerdown", away, true);
    return () => document.removeEventListener("pointerdown", away, true);
  }, [onClose]);
  return (
    <motion.ul
      ref={box}
      aria-label="Things to ask about"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        onClose();
      }}
      initial={{ opacity: 0, scale: calm ? 1 : 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={calm ? { duration: 0.15 } : { type: "spring", visualDuration: 0.28, bounce: 0.2 }}
      style={{ transformOrigin: "22px 100%" }}
      className="absolute bottom-[calc(100%-2px)] left-3 z-10 w-[250px] rounded-[20px] bg-white p-1.5 shadow-menu dark:bg-[#2a2f2d]"
    >
      {topics.map((t) => (
        <li key={t.label}>
          <button
            type="button"
            onClick={() => {
              onPick(t.ask);
              onClose();
            }}
            className="flex min-h-[46px] w-full items-center gap-3 rounded-[14px] px-2 text-left font-medium hover:bg-fill active:bg-fill-2"
          >
            <Mark icon={t.icon} size={32} />
            {t.label}
          </button>
        </li>
      ))}
    </motion.ul>
  );
}
