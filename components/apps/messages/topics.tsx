"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { topics } from "@/lib/assistant/topics";
import { useCalm } from "@/lib/hooks";
import { Glyph } from "../../icons/glyphs";
import { Mark } from "./cards";

/** Opens and closes at the height of what is inside. */
export function Fold({ open, id, onOpened, children }: { open: boolean; id: string; onOpened?: () => void; children: ReactNode }) {
  const calm = useCalm();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={calm ? { duration: 0 } : { height: { type: "spring", visualDuration: 0.3, bounce: 0 }, opacity: { duration: 0.18 } }}
          onAnimationComplete={onOpened}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Topics that open to the questions inside. One is open at a time. `roomy` makes the rows easy to tap. */
export function Topics({ busy, roomy, onAsk }: { busy: boolean; roomy?: boolean; onAsk: (text: string) => void }) {
  const [open, setOpen] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const calm = useCalm();
  const id = useId();

  /** Questions that opened below the edge scroll up into view. */
  const show = (i: number) => {
    const row = list.current?.children[i];
    const box = row?.closest(".scroll");
    if (!row || !box || !open) return;
    const under = row.getBoundingClientRect().bottom + 8 - box.getBoundingClientRect().bottom;
    if (under > 0) box.scrollBy({ top: under, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <ul ref={list} className="space-y-px">
      {topics.map(({ label, icon, questions }, i) => {
        const on = open === label;
        return (
          <li key={label} className={`rounded-[13px] transition-[background-color,box-shadow] duration-200 ${on ? "bg-white shadow-[0_0_0_.5px_rgb(0_0_0/.1),0_1px_3px_rgb(0_0_0/.08)] dark:bg-white/[.09] dark:shadow-none" : ""}`}>
            <button
              type="button"
              aria-expanded={on}
              aria-controls={on ? `${id}${i}` : undefined}
              onClick={() => setOpen(on ? "" : label)}
              className={`group/topic flex w-full items-center rounded-[13px] text-left outline-offset-[-2px] transition-colors duration-150 ${on ? "" : "hover:bg-fill active:bg-fill-2"} ${roomy ? "min-h-[46px] gap-3 px-2" : "gap-2.5 px-2 py-[5px]"}`}
            >
              <Mark icon={icon} size={roomy ? 32 : 28} />
              <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
              <Glyph name="down" size={12} className={`mr-1 flex-none text-label-3 transition-[rotate,color] duration-300 group-hover/topic:text-label ${on ? "rotate-180 text-label" : ""}`} />
            </button>
            <Fold open={on} id={`${id}${i}`} onOpened={() => show(i)}>
              <ul className="px-1 pb-1">
                {questions.map((q) => (
                  <li key={q.label} className="border-t border-line">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onAsk(q.ask)}
                      className={`group/ask flex w-full items-center gap-2 rounded-[9px] pr-1.5 text-left outline-offset-[-2px] transition-colors duration-150 hover:bg-fill active:bg-fill-2 disabled:opacity-55 ${roomy ? "min-h-[44px] pl-3" : "py-[4px] pl-2 text-sm"}`}
                    >
                      <span className="min-w-0 flex-1 leading-snug">{q.label}</span>
                      <span aria-hidden="true" className="grid size-[18px] flex-none scale-75 place-items-center rounded-full bg-accent text-white opacity-0 transition-[opacity,scale] duration-150 group-hover/ask:scale-100 group-hover/ask:opacity-100 group-focus-visible/ask:scale-100 group-focus-visible/ask:opacity-100 pointer-coarse:hidden">
                        <Glyph name="sendup" size={11} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Fold>
          </li>
        );
      })}
    </ul>
  );
}
