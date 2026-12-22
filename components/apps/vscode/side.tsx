"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { CodeFile } from "@/lib/code";
import type { Skill } from "@/content/types";
import { Glyph } from "../../icons/glyphs";
import { SearchField } from "../../ui/bits";
import { FileMark, ToolMark } from "./marks";

const row = "flex min-h-[24px] w-full items-center gap-1.5 pr-2 text-left outline-offset-[-2px] hover:bg-black/[0.045] dark:hover:bg-white/[0.06] touch:min-h-[44px]";
const picked = "bg-black/[0.08] dark:bg-white/[0.12]";

export function SidePanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <h2 className="flex h-[35px] flex-none items-center px-5 text-xs text-label-2">{title}</h2>
      <div className="scroll min-h-0 flex-1 pb-3">{children}</div>
    </div>
  );
}

/** Up and Down move between rows, as they do in the real file list. */
const walk = (e: React.KeyboardEvent<HTMLElement>) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!step) return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
  const next = all[all.indexOf(document.activeElement as HTMLElement) + step];
  if (next) {
    e.preventDefault();
    next.focus();
  }
};

export function Explorer({ files, current, onOpen }: { files: CodeFile[]; current: string; onOpen: (path: string, keep: boolean) => void }) {
  const home = current.includes("/") ? current.split("/")[0] : "";
  const [opened, setOpened] = useState([home]);
  const [last, setLast] = useState(current);
  // A file opened from somewhere else shows up in the list too.
  if (current !== last) {
    setLast(current);
    if (!opened.includes(home)) setOpened([...opened, home]);
  }
  const folders = [...new Set(files.filter((f) => f.path.includes("/")).map((f) => f.path.split("/")[0]))];

  const fileRow = (file: CodeFile, depth: number) => (
    <li key={file.path}>
      <button
        type="button"
        aria-current={file.path === current ? "page" : undefined}
        onClick={() => onOpen(file.path, false)}
        onDoubleClick={() => onOpen(file.path, true)}
        className={`${row} ${file.path === current ? picked : ""}`}
        style={{ paddingLeft: 12 + depth * 14 }}
      >
        <FileMark name={file.path} />
        <span className="truncate">{file.path.split("/").pop()}</span>
      </button>
    </li>
  );

  return (
    <ul onKeyDown={walk}>
      {folders.map((folder) => {
        const open = opened.includes(folder);
        return (
          <li key={folder}>
            <button type="button" aria-expanded={open} onClick={() => setOpened(open ? opened.filter((f) => f !== folder) : [...opened, folder])} className={row} style={{ paddingLeft: 8 }}>
              <Glyph name={open ? "down" : "right"} size={12} className="text-label-2" />
              <span className="truncate">{folder}</span>
            </button>
            {open && <ul>{files.filter((f) => f.path.startsWith(`${folder}/`)).map((f) => fileRow(f, 1))}</ul>}
          </li>
        );
      })}
      {files.filter((f) => !f.path.includes("/")).map((f) => fileRow(f, 0))}
    </ul>
  );
}

const flat = (file: CodeFile) => file.lines.map((tokens) => tokens.map(([text]) => text).join(""));

export function FindInFiles({ files, onOpen }: { files: CodeFile[]; onOpen: (path: string, line: number) => void }) {
  const [query, setQuery] = useState("");
  const text = useMemo(() => files.map((file) => ({ file, lines: flat(file) })), [files]);
  const needle = query.trim().toLowerCase();
  const results = needle.length < 2 ? [] : text.map(({ file, lines }) => ({ file, hits: lines.flatMap((line, i) => (line.toLowerCase().includes(needle) ? [{ i, line }] : [])) })).filter((r) => r.hits.length);
  const total = results.reduce((sum, r) => sum + r.hits.length, 0);

  return (
    <>
      <div className="px-3">
        <SearchField value={query} onChange={setQuery} label="Search in all files" autoFocus className="w-full" />
        <p aria-live="polite" className="min-h-[26px] px-1 pt-1.5 text-xs text-label-2">
          {needle.length < 2 ? "" : total ? `${total} ${total === 1 ? "result" : "results"} in ${results.length} ${results.length === 1 ? "file" : "files"}` : "No results. Try a shorter word."}
        </p>
      </div>
      <ul onKeyDown={walk}>
        {results.map(({ file, hits }) => (
          <li key={file.path}>
            <h3 className="flex items-center gap-1.5 px-3 pt-1.5 font-medium">
              <FileMark name={file.path} />
              <span className="truncate">{file.path}</span>
            </h3>
            <ul>
              {hits.slice(0, 12).map(({ i, line }) => {
                const at = line.toLowerCase().indexOf(needle);
                const from = at > 18 ? at - 14 : line.search(/\S/);
                return (
                  <li key={i}>
                    <button type="button" onClick={() => onOpen(file.path, i)} className={`${row} pl-[36px] font-mono text-[11.5px]`}>
                      <span className="truncate">
                        {line.slice(from, at)}
                        <mark className="rounded-[2px] bg-[#ffd76a] text-[#1d1d1f] dark:bg-[#8a6a14] dark:text-white">{line.slice(at, at + needle.length)}</mark>
                        {line.slice(at + needle.length, at + needle.length + 60)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Extensions({ tools, current, onOpen }: { tools: { path: string; tool: Skill }[]; current: string; onOpen: (path: string, keep: boolean) => void }) {
  return (
    <ul onKeyDown={walk}>
      {tools.map(({ path, tool }) => (
        <li key={path}>
          <button
            type="button"
            aria-current={path === current ? "page" : undefined}
            onClick={() => onOpen(path, false)}
            onDoubleClick={() => onOpen(path, true)}
            className={`${row} gap-3 px-4 py-2 ${path === current ? picked : ""}`}
          >
            <ToolMark name={tool.name} size={34} />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{tool.name}</span>
              <span className="block truncate text-xs text-label-2">{tool.usedFor || tool.category}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
