"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { deleteNote } from "@/lib/actions";
import { useCalm } from "@/lib/hooks";
import { NOTE_COLORS, useDesktop, type Note, type NoteColor } from "@/lib/store/desktop";
import { useMenus } from "@/lib/store/ui";
import { Glyph } from "../icons/glyphs";
import { Lines, NOTE_PAPER } from "../system/stickies";
import { useWindow } from "../system/window-context";

/** Each note keeps its own small tilt, worked out from its name. */
const tilt = (id: string) => (([...id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 9973, 7) % 9) - 4) * 0.62;
const PINS: Record<NoteColor, [string, string]> = { yellow: ["#e2493a", "#8f1d13"], blue: ["#f4bd22", "#9a6c02"], green: ["#3a7be0", "#163f8c"], pink: ["#2f9e5b", "#0f5229"] };

const named = (color: NoteColor) => color[0].toUpperCase() + color.slice(1);

/** The desktop's notes on one board. On a phone, this is where they live. */
export default function StickiesApp() {
  const { id, setTitle, shell } = useWindow();
  const notes = useDesktop((s) => s.notes);
  const board = useRef<HTMLUListElement>(null);
  const calm = useCalm();

  const add = (color: NoteColor) => {
    const { addNote, updateNote } = useDesktop.getState();
    let made = "";
    flushSync(() => {
      made = addNote();
      updateNote(made, { color });
    });
    // Straight away, inside the press: an iPhone only brings up its keyboard then.
    board.current?.querySelector<HTMLInputElement>(`[data-note="${made}"] input`)?.select();
  };

  useEffect(() => setTitle("Stickies"), [setTitle]);
  useMenus(id, () => [{ title: "File", items: NOTE_COLORS.map((color) => ({ label: `New ${named(color)} Note`, run: () => add(color) })) }], []);

  return (
    <div className="flex h-full flex-col">
      <div className="relative z-10 flex flex-none flex-wrap items-end gap-x-5 gap-y-4 bg-window px-5 pb-3.5 pt-4 shadow-[0_1px_0_var(--hairline),0_8px_14px_-8px_rgb(0_0_0/.5)]">
        <span className="flex gap-4">
          {NOTE_COLORS.map((color, i) => (
            <Pad key={color} color={color} turn={[-3, 2, -1.5, 3][i % 4]} onClick={() => add(color)} />
          ))}
        </span>
        <span className="min-w-[180px] flex-1 pb-0.5 text-sm text-label-2">
          Pull a sheet off a pad to pin a new note. {shell === "phone" ? "They are saved in this browser." : "They also show on your desktop, and stay in this browser."}
        </span>
      </div>
      <div className="cork scroll min-h-0 flex-1 px-6 pb-8 pt-7 shadow-[inset_0_0_26px_rgb(60_30_6/.45)]">
        {notes.length === 0 && (
          <p className="relative mx-auto mt-10 w-[230px] rotate-[-1.4deg] bg-[#fffdf6] px-5 pb-6 pt-8 text-center text-[#2f2a20] shadow-[0_10px_18px_-8px_rgb(0_0_0/.55)]">
            <Pin color="yellow" />
            Nothing pinned. Choose a pad above.
          </p>
        )}
        <ul ref={board} className="grid grid-cols-[repeat(auto-fill,minmax(214px,1fr))] items-start gap-x-7 gap-y-8">
          <AnimatePresence initial={false}>
            {notes.map((note) => (
              <motion.li
                key={note.id}
                layout={calm ? false : "position"}
                initial={{ opacity: 0, scale: calm ? 1 : 1.16, y: calm ? 0 : -46 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={calm ? { opacity: 0 } : { opacity: 0, y: 120, rotate: 14, transition: { duration: 0.34, ease: "easeIn" } }}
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
      className="group/note relative origin-[50%_6px] transition-[rotate] duration-300 focus-within:!rotate-0 hover:!rotate-0 dark:brightness-[0.93]"
      style={{ color: look.ink, rotate: `${tilt(note.id)}deg` }}
    >
      <i aria-hidden="true" className="absolute inset-x-[10px] bottom-[1px] h-[18px] rotate-[1.6deg] shadow-[0_12px_14px_rgb(30_12_0/.62)]" />
      <div className="relative" style={{ background: `linear-gradient(176deg, ${look.strip}, ${look.paper} 34px, ${look.paper} 72%, color-mix(in srgb, ${look.paper}, #000 7%))`, borderRadius: "1px 1px 34px 3px / 1px 1px 7px 3px", boxShadow: "0 2px 5px -1px rgb(30 12 0 / .4)" }}>
      <Pin color={note.color} />
      <div className="flex h-[32px] items-center gap-0.5 px-1.5 opacity-0 transition-opacity duration-150 group-focus-within/note:opacity-100 group-hover/note:opacity-100 pointer-coarse:opacity-100 touch:h-[44px]">
        {NOTE_COLORS.filter((c) => c !== note.color).map((color) => (
          <Paper key={color} color={color} label={`Make it ${color}`} onClick={() => update(note.id, { color })} />
        ))}
        <button type="button" aria-label={`Delete ${note.title}`} title="Delete" onClick={() => deleteNote(note)} className="ml-auto grid size-[26px] place-items-center rounded-[5px] hover:bg-black/10 touch:size-[40px]">
          <Glyph name="trash" size={14} />
        </button>
      </div>
      <div className="px-4 pb-5">
        <input value={note.title} aria-label="Note title" onChange={(e) => update(note.id, { title: e.target.value })} className="selectable mb-1 w-full bg-transparent font-semibold outline-none" />
        <Lines note={note} />
      </div>
      </div>
    </div>
  );
}

function Pin({ color }: { color: NoteColor }) {
  const [light, dark] = PINS[color];
  return <i aria-hidden="true" className="absolute left-1/2 top-[-6px] z-10 size-[15px] -translate-x-1/2 rounded-full" style={{ background: `radial-gradient(circle at 34% 28%, #fff 0 7%, ${light} 30%, ${light} 52%, ${dark})`, boxShadow: "4px 9px 5px -1px rgb(30 12 0 / .5)" }} />;
}

/** A block of notes. The top sheet lifts when it is about to be pulled off. */
function Pad({ color, turn, onClick }: { color: NoteColor; turn: number; onClick: () => void }) {
  const look = NOTE_PAPER[color];
  const label = `New ${color} note`;
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="group relative block size-[50px]" style={{ rotate: `${turn}deg` }}>
      <span className="absolute inset-0 rounded-[2px]" style={{ background: look.strip, boxShadow: `0 1px 0 ${look.paper}, 0 2px 0 ${look.strip}, 0 3px 0 ${look.paper}, 0 4px 0 ${look.strip}, 0 5px 0 ${look.paper}, 0 6px 0 ${look.strip}, 0 6px 0 0.5px rgb(0 0 0 / .25), 0 10px 9px -3px rgb(0 0 0 / .4)` }} />
      <span className="absolute inset-0 grid origin-[50%_0] place-items-center rounded-[2px] shadow-[0_0_0_0.5px_rgb(0_0_0/.12)] transition-[transform,box-shadow] duration-200 group-hover:shadow-[0_9px_10px_-4px_rgb(0_0_0/.4)] group-hover:[transform:perspective(160px)_rotateX(28deg)_translateY(-3px)] group-active:[transform:translateY(5px)]" style={{ background: `linear-gradient(180deg, ${look.strip} 11px, ${look.paper} 11px)`, color: look.ink }}>
        <Glyph name="plus" size={18} className="mt-2" />
      </span>
    </button>
  );
}

/** A little square of note paper, used as a button. */
function Paper({ color, label, onClick }: { color: NoteColor; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-[24px] place-items-center rounded-[5px] hover:bg-black/10 touch:size-[40px]">
      <span className="size-[14px] rounded-[2px] shadow-[0_0_0_0.75px_rgb(0_0_0/.45)]" style={{ background: NOTE_PAPER[color].paper }} />
    </button>
  );
}
