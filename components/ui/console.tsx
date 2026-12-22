"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type Ref } from "react";
import { openApp } from "@/lib/actions";
import { projectBySlug, site } from "@/lib/content";
import { play } from "@/lib/sound";
import { useSettings } from "@/lib/store/settings";
import { complete, place, run, type Out, type Result } from "@/lib/terminal";
import { useSize, useWindow } from "../system/window-context";

const USER = `visitor@${site.profile.firstName.toLowerCase()}`;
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
export function Console({ ref, greeting, first, onExit }: { ref?: Ref<ConsoleHandle>; greeting?: string[]; first?: string; onExit: () => void }) {
  const { active, shell } = useWindow();
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { w } = useSize(scroller);
  const [state, setState] = useState<{ entries: Entry[]; cwd: string; history: string[]; cleared: boolean }>({ entries: [], cwd: "", history: [], cleared: false });
  const [line, setLine] = useState("");
  const [recall, setRecall] = useState(-1);
  const [options, setOptions] = useState<string[]>([]);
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
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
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
                {entry.line}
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
            <Prompt cwd={state.cwd} />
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
              className="min-w-0 flex-1 bg-transparent caret-accent-text outline-none [caret-shape:block]"
            />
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
      {touch && (
        <div role="group" aria-label="Common commands" className="no-bar flex flex-none gap-2 overflow-x-auto border-t border-line px-3 py-2">
          {SHORTCUTS.map((c) => (
            <button key={c} type="button" onClick={() => submit(c)} className="min-h-[40px] flex-none rounded-[8px] bg-fill px-3.5 active:bg-fill-2">
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Prompt({ cwd }: { cwd: string }) {
  return (
    <span className="mr-[1ch] flex-none whitespace-nowrap">
      <span className="text-good">{USER}</span> {place(cwd)} %
    </span>
  );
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
