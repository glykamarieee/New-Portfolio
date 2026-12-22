"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { deleteNote } from "@/lib/actions";
import { useCalm } from "@/lib/hooks";
import { NOTE_COLORS, useDesktop, type Note, type NoteColor } from "@/lib/store/desktop";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { Lines, NOTE_PAPER } from "../system/stickies";
import { useWindow } from "../system/window-context";

const named = (color: NoteColor) => color[0].toUpperCase() + color.slice(1);

/** The desktop's notes on one board. On a phone, this is where they live. */
export default function StickiesApp() {
  const { id, setTitle, shell } = useWindow();
  const notes = useDesktop((s) => s.notes);
  const board = useRef<HTMLUListElement>(null);
  const calm = useCalm();

  const add = (color: NoteColor) => {
    const { addNote, updateNote } = useDesktop.getState();
    const made = addNote();
    updateNote(made, { color });
    requestAnimationFrame(() => board.current?.querySelector<HTMLInputElement>(`[data-note="${made}"] input`)?.select());
  };

  useEffect(() => setTitle("Stickies"), [setTitle]);
  useMenus(id, () => [{ title: "File", items: NOTE_COLORS.map((color) => ({ label: `New ${named(color)} Note`, run: () => add(color) })) }], []);

  return (
    <div className="flex h-full flex-col bg-window-2">
      <div className="flex min-h-[44px] flex-none flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2">
        <span>New note</span>
        <span className="flex gap-1.5">
          {NOTE_COLORS.map((color) => (
            <Paper key={color} color={color} label={`New ${color} note`} onClick={() => add(color)}>
              <Glyph name="plus" size={13} />
            </Paper>
          ))}
        </span>
        <span className="ml-auto text-xs text-label-2">{shell === "phone" ? "Saved in this browser" : "Also on your desktop, saved in this browser"}</span>
      </div>
      <div className="scroll min-h-0 flex-1 p-4">
        {notes.length === 0 && <p className="py-10 text-center text-label-2">No notes. Pick a color above to start one.</p>}
        <ul ref={board} className="grid grid-cols-[repeat(auto-fill,minmax(224px,1fr))] items-start gap-4">
          <AnimatePresence initial={false}>
            {notes.map((note) => (
              <motion.li
                key={note.id}
                layout={calm ? false : "position"}
                initial={{ opacity: 0, scale: calm ? 1 : 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: calm ? 1 : 0.94, transition: { duration: 0.14 } }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              >
                <Card note={note} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

function Card({ note }: { note: Note }) {
  const update = useDesktop((s) => s.updateNote);
  const look = NOTE_PAPER[note.color];
  return (
    <div
      role="group"
      data-note={note.id}
      aria-label={`Sticky note: ${note.title}`}
      className="rounded-[3px] shadow-[0_0_0_0.5px_rgb(0_0_0/.14),0_6px_14px_-7px_rgb(0_0_0/.32)] dark:brightness-[0.9]"
      style={{ background: look.paper, color: look.ink }}
    >
      <div className="flex h-[28px] items-center justify-end gap-1 rounded-t-[3px] px-1.5 touch:h-[44px]" style={{ background: look.strip }}>
        {NOTE_COLORS.filter((c) => c !== note.color).map((color) => (
          <Paper key={color} small color={color} label={`Make it ${color}`} onClick={() => update(note.id, { color })} />
        ))}
        <button type="button" aria-label={`Delete ${note.title}`} title="Delete" onClick={() => deleteNote(note)} className="ml-1 grid size-[24px] place-items-center rounded-[4px] hover:bg-black/10 touch:size-[40px]">
          <Glyph name="trash" size={14} />
        </button>
      </div>
      <div className="px-3 pb-3 pt-2">
        <input value={note.title} aria-label="Note title" onChange={(e) => update(note.id, { title: e.target.value })} className="selectable mb-1 w-full bg-transparent font-semibold outline-none" />
        <Lines note={note} />
      </div>
    </div>
  );
}

/** A little square of note paper, used as a button. */
function Paper({ color, label, small, onClick, children }: { color: NoteColor; label: string; small?: boolean; onClick: () => void; children?: React.ReactNode }) {
  const look = NOTE_PAPER[color];
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid place-items-center hover:brightness-95 ${small ? "size-[24px] touch:size-[40px]" : "size-[26px] touch:size-[40px]"}`}
    >
      <span className={`grid place-items-center rounded-[3px] shadow-[0_0_0_0.5px_rgb(0_0_0/.3)] ${small ? "size-[13px]" : "size-full"}`} style={{ background: look.paper, color: look.ink }}>
        {children}
      </span>
    </button>
  );
}
