"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type Ref } from "react";
import { openApp } from "@/lib/actions";
import { projectBySlug, site } from "@/lib/content";
import { play } from "@/lib/sound";
import { useSettings } from "@/lib/store/settings";
import { complete, guess, known, place, run, type Out, type Result, type Row } from "@/lib/terminal";
import type { SkillCategory } from "@/content/types";
import { HUES } from "../apps/activity/marks";
import { Drawing } from "../apps/terminal/drawing";
import { Glyph } from "../icons/glyphs";
import { ProjectIcon } from "../icons/project-icon";
import { useSize, useWindow } from "../system/window-context";

const SHORTCUTS = ["help", "projects", "skills", "resume", "contact", "clear"].filter((c) => c !== "resume" || site.hasResume);

interface Entry {
  id: number;
  cwd: string;
  line: string;
  out: Out[];
}

export interface ConsoleHandle {
  /** Runs a line as if the visitor had typed it. */
  type: (line: string) => void;
}

/** The working command line, used by Terminal and by the panel in VS Code. */
export function Console({ ref, greeting, first, keys, onExit }: {
  ref?: Ref<ConsoleHandle>;
  greeting?: string[];
  first?: string;
  /** Shows common commands as buttons with a mouse too. */
  keys?: boolean;
  onExit: () => void;
}) {
  const { active, shell } = useWindow();
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { w } = useSize(scroller);
  const [state, setState] = useState<{ entries: Entry[]; cwd: string; history: string[]; cleared: boolean }>({ entries: [], cwd: "", history: [], cleared: false });
  const [line, setLine] = useState("");
  const [recall, setRecall] = useState(-1);
  const [options, setOptions] = useState<string[]>([]);
  const failed = state.entries.at(-1)?.out.some((o) => o.kind === "text" && o.tone === "bad");
  const rest = guess(line, state.cwd, state.history);
  const touch = shell !== "desktop";

  const act = (result: Result) => {
    if (result.open) openApp(result.open.app, result.open.params);
    if (result.href) window.open(result.href, "_blank", "noreferrer");
    if (result.theme) useSettings.getState().set({ appearance: result.theme });
    if (result.exit) onExit();
  };

  const submit = (text: string) => {
    const history = text.trim() ? [...state.history, text] : state.history;
    const { appearance, accent } = useSettings.getState();
    const up = Math.floor(performance.now() / 1000);
    const result = run(text, {
      cwd: state.cwd,
      history,
      now: new Date(),
      columns: Math.max(30, Math.floor((w - 28) / (touch ? 8.6 : 7.7))),
      facts: [
        { left: "Display", right: `${window.innerWidth} x ${window.innerHeight}` },
        { left: "Appearance", right: `${appearance}, ${accent}` },
        { left: "Uptime", right: up < 60 ? `${up} seconds` : `${Math.floor(up / 60)} min ${up % 60} s` },
        { left: "Built with", right: projectBySlug("new-portfolio")?.stack.join(", ") ?? "" },
      ].filter((f) => f.right),
    });
    const id = (state.entries.at(-1)?.id ?? 0) + 1;
    setState({
      entries: result.clear ? [] : [...state.entries, { id, cwd: state.cwd, line: text, out: result.out }].slice(-80),
      cwd: result.cwd ?? state.cwd,
      history,
      cleared: state.cleared || Boolean(result.clear),
    });
    setLine("");
    setRecall(-1);
    setOptions([]);
    if (result.out.some((o) => o.kind === "text" && o.tone === "bad")) play("bad");
    act(result);
  };

  useImperativeHandle(ref, () => ({ type: submit }));

  // Runs once the width is known, so the output fits it.
  const started = useRef(false);
  const start = useEffectEvent(() => first && submit(first));
  useEffect(() => {
    if (!w || started.current) return;
    started.current = true;
    const frame = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(frame);
  }, [w]);

  // Follow the newest output, as a terminal does. The opening output is read
  // from its first line instead.
  const opening = Boolean(first) && state.entries.length === 1 && state.entries[0].id === 1;
  useEffect(() => {
    if (!opening) scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [state.entries, options, opening]);

  // On touch screens this would bring up the keyboard before anyone asked.
  useEffect(() => {
    if (active && !touch) input.current?.focus({ preventScroll: true });
  }, [active, touch]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const { history } = state;
    if (e.key === "ArrowRight" && rest && e.currentTarget.selectionStart === line.length) {
      e.preventDefault();
      setLine(line + rest);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!history.length) return;
      e.preventDefault();
      const from = recall < 0 ? history.length : recall;
      const to = from + (e.key === "ArrowUp" ? -1 : 1);
      if (to < 0) return;
      setRecall(to >= history.length ? -1 : to);
      setLine(history[to] ?? "");
    } else if (e.key === "Tab" && !e.shiftKey && line.trim()) {
      // With an empty line, or nothing to fill in, Tab moves on as usual.
      const next = complete(line, state.cwd);
      if (next.line === line && !next.options.length) return;
      e.preventDefault();
      setLine(next.line);
      setOptions(next.options);
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setState({ ...state, entries: [], cleared: true });
    } else if (e.ctrlKey && e.key.toLowerCase() === "u") {
      e.preventDefault();
      setLine("");
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && !window.getSelection()?.toString()) {
      e.preventDefault();
      setState({ ...state, entries: [...state.entries, { id: (state.entries.at(-1)?.id ?? 0) + 1, cwd: state.cwd, line: `${line}^C`, out: [] }] });
      setLine("");
    }
  };

  // A line longer than the window scrolls sideways, so it goes without color.
  const fits = (line.length + rest.length + place(state.cwd).length + 5) * (touch ? 8.6 : 7.7) < w;

  return (
    <div className="flex h-full flex-col font-mono text-[12.5px] [font-variant-ligatures:none] leading-[19px] phone:text-[14px] phone:leading-[21px] tablet:text-[13.5px] tablet:leading-[20px]">
      <div
        ref={scroller}
        className="selectable scroll min-h-0 flex-1 px-3.5 py-2.5"
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("button") && !window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
        }}
      >
        <div role="log" aria-label="Output">
          {!state.cleared && greeting?.map((text) => (
            <p key={text} className="text-label-2">
              {text}
            </p>
          ))}
          {state.entries.map((entry) => (
            <div key={entry.id} className="mt-1 first:mt-0">
              <p className="break-words">
                <Prompt cwd={entry.cwd} />
                <Colored line={entry.line} />
              </p>
              {entry.out.map((out, i) => (
                <Output key={i} out={out} onRun={submit} />
              ))}
            </div>
          ))}
        </div>
        <form
          className="mt-1"
          onSubmit={(e) => {
            e.preventDefault();
            submit(line);
          }}
        >
          <label className="flex">
            <Prompt cwd={state.cwd} bad={failed} />
            <span className="relative min-w-0 flex-1">
              {/* The typed line in color, with the rest of the guess behind it. */}
              {fits && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre">
                  <Colored line={line} />
                  <span className="text-label-3">{rest}</span>
                </span>
              )}
            <input
              ref={input}
              value={line}
              onChange={(e) => {
                setLine(e.target.value);
                setOptions([]);
              }}
              onKeyDown={onKeyDown}
              aria-label="Command"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              // Drawn at the size of the lines around it, while the phone still sees 16px and does not zoom in.
              className={`relative block w-full origin-top-left bg-transparent caret-accent-text outline-none [caret-shape:block] phone:h-[24px] phone:w-[114.29%] phone:scale-[.875] phone:leading-[24px] tablet:h-[23.7px] tablet:w-[118.52%] tablet:scale-[.84375] tablet:leading-[23.7px] touch:-mb-[3px] ${fits ? "text-transparent" : ""}`}
            />
            </span>
          </label>
        </form>
        {options.length > 0 && (
          <p aria-live="polite" className="flex flex-wrap gap-x-[3ch] text-label-2">
            {options.slice(0, 24).map((o) => (
              <span key={o}>{o}</span>
            ))}
          </p>
        )}
      </div>
      {(touch || keys) && (
        <div role="group" aria-label="Common commands" className="no-bar flex flex-none gap-1.5 overflow-x-auto border-t border-line px-3 py-2 touch:gap-2">
          {SHORTCUTS.map((c) => (
            <button key={c} type="button" onClick={() => submit(c)} className="min-h-[26px] flex-none rounded-[7px] bg-fill px-3 text-label-2 hover:bg-fill-2 hover:text-label active:bg-fill-2 touch:min-h-[42px] touch:px-3.5 touch:text-label">
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Where you are, then an arrow that turns red after a mistake. */
function Prompt({ cwd, bad }: { cwd: string; bad?: boolean }) {
  return (
    <span className="mr-[1ch] flex-none whitespace-nowrap font-semibold">
      <span className="text-accent-text">{place(cwd)}</span>
      <Glyph name="right" size={12} className={`mb-[2px] ml-[0.7ch] inline ${bad ? "text-bad" : "text-good"}`} />
    </span>
  );
}

/** A line the way a good shell shows it: what will work, what will not, and what is quoted. */
function Colored({ line }: { line: string }) {
  let first = true;
  return line.split(/(\s+|"[^"]*"?|'[^']*'?)/).map((part, i) => {
    if (!part.trim()) return part;
    const name = first;
    first = false;
    const color = name ? (known(part) || known(line) ? "text-good" : "text-bad") : /^["']/.test(part) ? "text-warn" : part.startsWith("-") ? "text-label-2" : "";
    return <span key={i} className={color}>{part}</span>;
  });
}

const tones = { soft: "text-label-2", bad: "text-bad", good: "text-good", strong: "font-semibold" };

function Output({ out, onRun }: { out: Out; onRun: (line: string) => void }) {
  if (out.kind === "text") return <p className={`max-w-[88ch] whitespace-pre-wrap break-words ${out.tone ? tones[out.tone] : ""}`}>{out.text}</p>;
  if (out.kind === "pre")
    return (
      <pre role={out.label ? "img" : undefined} aria-label={out.label} className={`overflow-hidden font-[inherit] ${out.label ? "my-1.5 leading-[1.15]" : "whitespace-pre-wrap"}`}>
        {out.text}
      </pre>
    );

  if (out.look === "me") return <Me rows={out.rows} />;
  if (out.look === "bars") return <Bars rows={out.rows} onRun={onRun} />;
  if (out.look === "cards") return <Cards rows={out.rows} onRun={onRun} />;

  // Next to rows that can be tapped, plain rows keep the same height.
  const tappable = out.rows.some((row) => row.run);
  const name = ({ left, run: command }: (typeof out.rows)[number]) =>
    command ? (
      <button type="button" onClick={() => onRun(command)} className="text-left text-accent-text underline-offset-[3px] hover:underline touch:min-h-[30px]">
        {left}
      </button>
    ) : (
      <span className={`font-semibold ${tappable ? "touch:inline-flex touch:min-h-[30px] touch:items-center" : ""}`}>{left}</span>
    );

  // Names alone flow into columns, the way `ls` prints them.
  if (out.rows.every((r) => !r.right))
    return (
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(24ch,1fr))] gap-x-[2ch]">
        {out.rows.map((row) => (
          <li key={row.left} className="min-w-0 break-words">
            {name(row)}
          </li>
        ))}
      </ul>
    );
  return (
    <dl className="grid grid-cols-[fit-content(24ch)_minmax(0,1fr)] items-baseline gap-x-[3ch]">
      {out.rows.map((row) => (
        <div key={row.left} className="contents">
          <dt className="min-w-0 break-words">{name(row)}</dt>
          <dd className="max-w-[72ch] break-words">{row.right}</dd>
        </div>
      ))}
    </dl>
  );
}

const ANSI = ["var(--bad)", "#c9763f", "var(--warn)", "var(--good)", "#3f97a8", "var(--accent-text)", "#ab6a88", "var(--label-2)"];

function Me({ rows }: { rows: Row[] }) {
  return (
    <div className="mb-3 mt-2 flex flex-wrap items-center gap-x-7 gap-y-4">
      <Drawing />
      <div className="min-w-[250px] flex-1">
        <p className="font-semibold">
          <span className="text-good">{site.profile.firstName.toLowerCase()}</span>
          <span className="text-label-3">@</span>
          <span className="text-good">portfolio</span>
        </p>
        <dl className="mt-1.5 border-t border-line-2 pt-1.5">
          {rows.map((row) => (
            <div key={row.left} className="flex gap-[1ch]">
              <dt className="w-[11ch] flex-none font-semibold text-accent-text">{row.left}</dt>
              <dd className="min-w-0 break-words">{row.right}</dd>
            </div>
          ))}
        </dl>
        <p aria-hidden="true" className="mt-3 flex">
          {ANSI.map((color) => <span key={color} className="h-[15px] w-[25px]" style={{ background: color }} />)}
        </p>
      </div>
    </div>
  );
}

function Bars({ rows, onRun }: { rows: Row[]; onRun: (line: string) => void }) {
  const most = Math.max(...rows.map((r) => r.value ?? 0));
  return (
    <ul className="my-1.5 grid gap-y-[3px]">
      {rows.map((row) => (
        <li key={row.left} className="relative grid grid-cols-[23ch_minmax(60px,15ch)_3ch_minmax(0,1fr)] items-center gap-x-[1.5ch] rounded-[4px] hover:bg-fill phone:grid-cols-[minmax(0,1fr)_64px_3ch] phone:py-1">
          <button type="button" onClick={() => row.run && onRun(row.run)} className="truncate text-left after:absolute after:inset-0">{row.left}</button>
          <span aria-hidden="true" className="h-[11px]" style={{ width: `${((row.value ?? 0) / most) * 100}%`, background: `repeating-linear-gradient(90deg, ${HUES[row.left as SkillCategory] ?? "var(--accent-text)"} 0 5px, transparent 5px 7px)` }} />
          <span className="tnum text-right">{row.value}</span>
          <span className="truncate text-label-3 phone:hidden">{row.right}</span>
        </li>
      ))}
    </ul>
  );
}

function Cards({ rows, onRun }: { rows: Row[]; onRun: (line: string) => void }) {
  return (
    <ul className="my-2 grid gap-1">
      {rows.map((row) => (
        <li key={row.left} className="relative flex items-center gap-3 rounded-[9px] py-1.5 pl-1.5 pr-3 hover:bg-fill">
          <ProjectIcon slug={row.left} size={38} eager />
          <span className="min-w-0">
            <button type="button" onClick={() => row.run && onRun(row.run)} className="block text-left font-semibold text-accent-text after:absolute after:inset-0">{row.left}</button>
            <span className="block text-label-2">{row.right}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
