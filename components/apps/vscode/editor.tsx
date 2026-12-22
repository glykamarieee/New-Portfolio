"use client";

import { useEffect, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import type { CodeData, CodeFile } from "@/lib/code";
import { LEVELS, projectsUsing, SHOW_TODO } from "@/lib/content";
import { track } from "@/lib/pointer";
import type { Skill } from "@/content/types";
import { EmblemTile } from "../../icons/app-icons";
import { useSize } from "../../system/window-context";
import { Button, Todo } from "../../ui/bits";
import { ToolMark } from "./marks";

export interface Jump {
  path: string;
  line: number;
}

/** A read-only editor: a line can be picked, copied and scrolled to. */
export function Editor({
  file,
  colors,
  wrap,
  minimap,
  jump,
  onLine,
}: {
  file: CodeFile;
  colors: CodeData["colors"];
  wrap: boolean;
  minimap: boolean;
  jump: Jump | null;
  onLine: (line: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const [line, setLine] = useState(jump?.line ?? file.codeAt);
  const [seen, setSeen] = useState(jump);
  if (jump !== seen) {
    setSeen(jump);
    if (jump) setLine(jump.line);
  }

  useEffect(() => onLine(line), [line, onLine]);

  useEffect(() => {
    if (jump) scroller.current?.querySelector(`[data-line="${jump.line}"]`)?.scrollIntoView({ block: "center" });
  }, [jump]);

  const move = (to: number) => {
    const next = Math.max(0, Math.min(file.lines.length - 1, to));
    setLine(next);
    scroller.current?.querySelector(`[data-line="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const gutter = wrap ? "w-[38px] pr-2.5" : "w-[58px] pr-6";
  return (
    <div ref={box} className="relative flex min-h-0 flex-1">
      <style>{colors.map(([light, dark], i) => `.vs${i}{color:${light}}[data-theme=dark] .vs${i}{color:${dark}}`).join("")}</style>
      <div
        ref={scroller}
        role="region"
        aria-label={`${file.path}, read-only`}
        tabIndex={0}
        onKeyDown={(e) => {
          const to = { ArrowUp: line - 1, ArrowDown: line + 1, PageUp: line - 16, PageDown: line + 16, Home: 0, End: file.lines.length - 1 }[e.key];
          if (to === undefined || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          e.preventDefault();
          move(to);
        }}
        className="selectable scroll min-w-0 flex-1 pb-24 pt-1 font-mono text-[12.5px] leading-[19px] outline-offset-[-3px] [font-variant-ligatures:none] phone:text-[13px] phone:leading-[21px]"
      >
        <div className={wrap ? "" : "w-max min-w-full"}>
          {file.lines.map((tokens, i) => (
            <div key={i}>
              {i === file.codeAt && <Lens file={file} indent={gutter} />}
              <div data-line={i} onClick={() => setLine(i)} className={`flex ${i === line ? "bg-black/[0.045] dark:bg-white/[0.055]" : ""}`}>
                <span aria-hidden="true" className={`flex-none select-none text-right ${gutter} ${i === line ? "text-[#171717] dark:text-[#d4d4d4]" : "text-[#6a7078] dark:text-[#8b949e]"}`}>
                  {i + 1}
                </span>
                <code className={`min-h-[19px] min-w-0 pr-6 font-[inherit] ${wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre"}`}>
                  {tokens.map(([text, color], n) => (
                    <span key={n} className={text.includes("[TODO]") ? "font-semibold text-warn" : `vs${color}`}>
                      {text}
                    </span>
                  ))}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>
      {minimap && w > 560 && <Minimap file={file} colors={colors} scroller={scroller} />}
    </div>
  );
}

/** The links VS Code shows above a function. */
function Lens({ file, indent }: { file: CodeFile; indent: string }) {
  if (!file.projects.length && !file.source) return null;
  const link = "underline-offset-2 hover:text-accent-text hover:underline touch:min-h-[36px]";
  return (
    <div className="flex font-sans text-[11.5px] text-[#5f6368] dark:text-[#a0a4aa]">
      <span aria-hidden="true" className={`flex-none ${indent}`} />
      <span className="flex flex-wrap items-center [&>*+*]:before:mx-2 [&>*+*]:before:inline-block [&>*+*]:before:no-underline [&>*+*]:before:content-['|']">
        {file.projects.map((p) => (
          <span key={p.slug}>
            <button type="button" className={link} onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)}>
              Open {p.title}
            </button>
          </span>
        ))}
        {file.source && (
          <span>
            <a href={file.source.url} target="_blank" rel="noreferrer" className={`inline-flex items-center ${link}`}>
              See the whole file on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </span>
        )}
      </span>
    </div>
  );
}

const PITCH = 2.6;

function Minimap({ file, colors, scroller }: { file: CodeFile; colors: CodeData["colors"]; scroller: React.RefObject<HTMLDivElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const height = file.lines.length * PITCH;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const paint = () => {
      const dark = document.documentElement.dataset.theme === "dark" ? 1 : 0;
      const dpr = window.devicePixelRatio || 1;
      el.width = 78 * dpr;
      el.height = Math.ceil(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 0.62;
      file.lines.forEach((tokens, row) => {
        let x = 4;
        for (const [text, color] of tokens) {
          ctx.fillStyle = colors[color][dark];
          for (const word of text.matchAll(/\S+/g)) ctx.fillRect(x + word.index * 0.95, row * PITCH + 0.4, word[0].length * 0.95, 1.5);
          x += text.length * 0.95;
        }
      });
    };
    paint();
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => theme.disconnect();
  }, [file, colors, height]);

  // The slider marks the part of the file that is on screen.
  useEffect(() => {
    const view = scroller.current;
    if (!view) return;
    const place = () => {
      if (!slider.current) return;
      const scale = height / view.scrollHeight;
      slider.current.style.transform = `translateY(${view.scrollTop * scale}px)`;
      slider.current.style.height = `${Math.min(view.clientHeight * scale, height)}px`;
    };
    place();
    view.addEventListener("scroll", place, { passive: true });
    const observer = new ResizeObserver(place);
    observer.observe(view);
    return () => {
      view.removeEventListener("scroll", place);
      observer.disconnect();
    };
  }, [scroller, height, file]);

  return (
    <div
      aria-hidden="true"
      className="group/map w-[78px] flex-none cursor-default touch-none overflow-hidden"
      onPointerDown={(e) => {
        const view = scroller.current;
        if (!view) return;
        const top = e.currentTarget.getBoundingClientRect().top;
        const go = (y: number) => view.scrollTo({ top: ((y - top) / height) * view.scrollHeight - view.clientHeight / 2 });
        go(e.clientY);
        track(e.nativeEvent, (_, __, ev) => go(ev.clientY), () => {}, 1);
      }}
    >
      <div className="relative">
        <canvas ref={canvas} style={{ width: 78, height }} />
        <div ref={slider} className="absolute inset-x-0 top-0 bg-black/[0.07] opacity-0 transition-opacity duration-150 group-hover/map:opacity-100 dark:bg-white/[0.09]" />
      </div>
    </div>
  );
}

/** What an extension's page shows: one everyday tool. */
export function ToolPage({ tool }: { tool: Skill }) {
  const projects = projectsUsing(tool.projects);
  return (
    <article className="selectable scroll min-h-0 flex-1 px-7 py-6 phone:px-4">
      <header className="flex items-center gap-5">
        <ToolMark name={tool.name} size={84} />
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.01em]">{tool.name}</h2>
          <p className="text-label-2">{tool.category}</p>
        </div>
      </header>
      <p className="mt-6 max-w-[56ch] text-base">{tool.usedFor || <Todo file="content/skills.ts">What you use it for, in one line</Todo>}</p>
      <dl className="mt-5 grid max-w-[520px] grid-cols-[110px_1fr] gap-y-2.5 border-t border-line pt-4">
        {(tool.level > 0 || SHOW_TODO) && (
          <>
            <dt className="text-label-2">Level</dt>
            <dd>{tool.level ? `${LEVELS[tool.level]}, ${tool.level} of 5` : <Todo file="content/skills.ts">A number from 1 to 5</Todo>}</dd>
          </>
        )}
        {projects.length > 0 && (
          <>
            <dt className="text-label-2">Projects</dt>
            <dd className="flex flex-wrap gap-2">
              {projects.map((p) => (
                <button key={p.slug} type="button" onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)} className="flex min-h-[26px] items-center gap-1.5 rounded-[6px] pr-1.5 text-accent-text hover:underline touch:min-h-[44px]">
                  <EmblemTile emblem={p.emblem} color={p.color.base} size={18} />
                  {p.title}
                </button>
              ))}
            </dd>
          </>
        )}
      </dl>
      <Button className="mt-6" glyph="list" onClick={(e) => openApp("activity", { item: tool.name }, e.currentTarget)}>
        Compare in Activity Monitor
      </Button>
    </article>
  );
}
