"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { deleteNote } from "@/lib/actions";
import { useCalm, useShell, useViewport } from "@/lib/hooks";
import { track } from "@/lib/pointer";
import { FIRST_NOTE } from "@/lib/scatter";
import { play } from "@/lib/sound";
import { NOTE_COLORS, useDesktop, type Note, type NoteColor } from "@/lib/store/desktop";
import { useUI } from "@/lib/store/ui";
import { useWindows } from "@/lib/store/windows";
import { MENU_BAR } from "@/lib/windows/geometry";
import { Glyph } from "../icons/glyphs";

export const NOTE_PAPER: Record<NoteColor, { paper: string; strip: string; ink: string; soft: string }> = {
  yellow: { paper: "#fee689", strip: "#fbd95f", ink: "#362b02", soft: "#6b5a16" },
  blue: { paper: "#c5e3fa", strip: "#a9d3f3", ink: "#0f2c42", soft: "#3b5a71" },
  green: { paper: "#cdeec5", strip: "#b2e0a8", ink: "#15331a", soft: "#3f6145" },
  pink: { paper: "#fbd3df", strip: "#f4bccd", ink: "#401525", soft: "#74455a" },
};

export function Stickies() {
  const notes = useDesktop((s) => s.notes);
  const ready = useUI((s) => s.phase === "ready");
  const calm = useCalm();
  const { w: width } = useShell() === "tablet" ? FIRST_NOTE.touch : FIRST_NOTE.mouse;
  return (
    <AnimatePresence>
      {ready &&
        notes.map((note) => (
          <motion.div
            key={note.id}
            initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.9, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: calm ? 1 : 0.92, transition: { duration: 0.15 } }}
            transition={calm ? { duration: 0.2 } : { type: "spring", stiffness: 280, damping: 22 }}
            className="pointer-events-none absolute inset-0"
            style={{ transformOrigin: `${note.x + width / 2}px ${note.y + 80}px` }}
          >
            <Sticky note={note} width={width} />
          </motion.div>
        ))}
    </AnimatePresence>
  );
}

function Sticky({ note, width }: { note: Note; width: number }) {
  const { w: vw, h: vh } = useViewport();
  const dock = useWindows((s) => s.dockSpace);
  const update = useDesktop((s) => s.updateNote);
  const ref = useRef<HTMLDivElement>(null);
  const x = Math.min(Math.max(0, note.x), vw - width);
  const y = Math.min(Math.max(MENU_BAR, note.y), vh - dock - 60);
  const colors = NOTE_PAPER[note.color];

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`Sticky note: ${note.title}`}
      className="group/note pointer-events-auto absolute left-0 top-0 rounded-[3px] shadow-[0_0_0_0.5px_rgb(0_0_0/.14),0_9px_20px_-8px_rgb(0_0_0/.34)] dark:brightness-[0.9]"
      style={{ width, transform: `translate3d(${x}px,${y}px,0)`, background: colors.paper, color: colors.ink }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        useUI.getState().openContext({
          x: e.clientX,
          y: e.clientY,
          label: note.title,
          items: [
            { label: "New Sticky", run: () => void useDesktop.getState().addNote({ x: x + 26, y: y + 26 }) },
            "divider",
            ...NOTE_COLORS.map((color) => ({ label: color[0].toUpperCase() + color.slice(1), checked: color === note.color, run: () => update(note.id, { color }) })),
            "divider",
            { label: "Delete Note", run: () => deleteNote(note) },
          ],
        });
      }}
    >
      <div
        className="flex h-[21px] touch-none items-center gap-[5px] rounded-t-[3px] px-[6px] touch:h-[34px] touch:px-[9px]"
        style={{ background: colors.strip }}
        onPointerDown={(e) => {
          if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
          track(
            e.nativeEvent,
            (dx, dy) => ref.current && (ref.current.style.translate = `${dx}px ${dy}px`),
            (moved, ev) => {
              if (ref.current) ref.current.style.translate = "";
              if (moved) update(note.id, { x: Math.max(0, x + ev.clientX - e.clientX), y: Math.max(MENU_BAR, y + ev.clientY - e.clientY) });
            },
          );
        }}
      >
        <button
          type="button"
          aria-label={`Close ${note.title}`}
          onClick={() => deleteNote(note)}
          className="relative grid size-[13px] place-items-center rounded-[3px] opacity-0 before:absolute before:-inset-[6px] touch:size-[18px] touch:before:-inset-[10px] hover:bg-black/10 focus-visible:opacity-100 group-focus-within/note:opacity-100 group-hover/note:opacity-100 pointer-coarse:opacity-100"
        >
          <Glyph name="close" size={10} />
        </button>
      </div>
      <div className="px-3 pb-3 pt-2">
        <input
          value={note.title}
          aria-label="Note title"
          onChange={(e) => update(note.id, { title: e.target.value })}
          className="selectable mb-1 w-full bg-transparent font-semibold outline-none"
        />
        <Lines note={note} />
      </div>
    </div>
  );
}

/** The checklist. Enter adds a line, Backspace on an empty line removes it. */
export function Lines({ note }: { note: Note }) {
  const update = useDesktop((s) => s.updateNote);
  const list = useRef<HTMLUListElement>(null);
  const { soft } = NOTE_PAPER[note.color];
  const change = (items: Note["items"]) => update(note.id, { items });

  const focusLine = (i: number) => requestAnimationFrame(() => list.current?.querySelectorAll("textarea")[i]?.focus());

  return (
    <ul ref={list}>
      {note.items.map((item, i) => (
        <li key={i} className="flex items-start gap-[7px] py-[3px] touch:gap-[10px] touch:py-[5px]">
          <button
            type="button"
            role="checkbox"
            aria-checked={item.done}
            aria-label={item.text || "Empty line"}
            onClick={() => {
              change(note.items.map((each, n) => (n === i ? { ...each, done: !each.done } : each)));
              play("tick");
            }}
            className="relative mt-[2.5px] grid size-[13px] flex-none place-items-center rounded-[3.5px] border-[1.3px] border-current before:absolute before:-inset-[5px] touch:mt-[2px] touch:size-[19px] touch:rounded-[5px] touch:before:-inset-x-[11px] touch:before:-inset-y-[7px]"
            style={{ color: item.done ? soft : undefined }}
          >
            {item.done && <Glyph name="check" size={11} />}
          </button>
          <span className="relative grid min-w-0 flex-1 leading-[18px] touch:text-[16px] touch:leading-[22px]" style={{ color: item.done ? soft : undefined }}>
            {/* The hidden copy gives the text box its height and carries the strike. */}
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap break-words">
              {item.text || " "}
            </span>
            <textarea
              rows={1}
              value={item.text}
              aria-label={`Line ${i + 1}`}
              placeholder="Write something"
              spellCheck={false}
              onChange={(e) => change(note.items.map((each, n) => (n === i ? { ...each, text: e.target.value.replace(/\n/g, "") } : each)))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  change([...note.items.slice(0, i + 1), { text: "", done: false }, ...note.items.slice(i + 1)]);
                  focusLine(i + 1);
                } else if (e.key === "Backspace" && !item.text && note.items.length > 1) {
                  e.preventDefault();
                  change(note.items.filter((_, n) => n !== i));
                  focusLine(Math.max(0, i - 1));
                }
              }}
              className="selectable col-start-1 row-start-1 resize-none overflow-hidden bg-transparent outline-none placeholder:text-current placeholder:opacity-60"
              style={{ textDecorationLine: item.done ? "line-through" : "none", textDecorationThickness: 1.3 }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}
