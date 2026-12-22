"use client";

import { useState } from "react";
import { FileMark } from "./marks";

export interface Command {
  label: string;
  hint?: string;
  checked?: boolean;
  /** Matched against a key press, e.g. "ctrl+shift+p". */
  keys?: string[];
  run: () => void;
}

/** Go to a file by name, or type ">" for commands. */
export function Palette({ start, files, commands, onFile, onClose }: { start: string; files: string[]; commands: Command[]; onFile: (path: string) => void; onClose: () => void }) {
  const [text, setText] = useState(start);
  const [at, setAt] = useState(0);
  const asking = text.startsWith(">");
  const words = (asking ? text.slice(1) : text).toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (value: string) => words.every((w) => value.toLowerCase().includes(w));
  const list = asking
    ? commands.filter((c) => matches(c.label)).map((c) => ({ id: c.label, label: c.label, hint: c.hint, run: c.run }))
    : files.filter(matches).map((path) => ({ id: path, label: path, hint: undefined, run: () => onFile(path) }));
  const chosen = Math.min(at, list.length - 1);

  const go = (i: number) => {
    const item = list[i];
    if (!item) return;
    onClose();
    item.run();
  };

  return (
    <div className="absolute inset-0 z-30" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mx-auto mt-[7px] flex max-h-[min(400px,80%)] w-[min(560px,calc(100%-24px))] flex-col rounded-[8px] bg-[#f8f8f8] p-1.5 shadow-menu dark:bg-[#222223]">
        <input
          autoFocus
          value={text}
          role="combobox"
          aria-expanded="true"
          aria-controls="vs-palette"
          aria-activedescendant={list.length ? `vs-palette-${chosen}` : undefined}
          aria-label={asking ? "Type a command" : "Go to a file by name"}
          placeholder="Go to a file, or type > for commands"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setText(e.target.value);
            setAt(0);
          }}
          onBlur={onClose}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              onClose();
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(chosen);
            } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (list.length) setAt((chosen + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length);
            }
          }}
          className="selectable h-[28px] flex-none rounded-[4px] bg-white px-2 outline outline-1 outline-accent-text dark:bg-[#1b1b1c] touch:h-[42px]"
        />
        <ul id="vs-palette" role="listbox" aria-label={asking ? "Commands" : "Files"} className="scroll mt-1.5 min-h-0 flex-1">
          {list.map((item, i) => (
            <li
              key={item.id}
              id={`vs-palette-${i}`}
              role="option"
              aria-selected={i === chosen}
              ref={(el) => {
                if (i === chosen) el?.scrollIntoView({ block: "nearest" });
              }}
              // Keep the field focused, so a press is not read as leaving.
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(i)}
              className="flex min-h-[24px] items-center gap-2 rounded-[4px] px-2 hover:bg-black/[0.045] aria-selected:bg-accent aria-selected:text-white dark:hover:bg-white/[0.06] touch:min-h-[42px] [&[aria-selected=true]_*]:text-white"
            >
              {!asking && <FileMark name={item.label} />}
              <span className="min-w-0 flex-1 truncate">{asking ? item.label : item.label.split("/").pop()}</span>
              <span className="flex-none text-xs text-label-2">{asking ? item.hint : item.label.split("/").slice(0, -1).join("/")}</span>
            </li>
          ))}
          {!list.length && <li className="px-2 py-1.5 text-label-2">Nothing matches. {asking ? "" : "Type > to search commands instead."}</li>}
        </ul>
      </div>
    </div>
  );
}
