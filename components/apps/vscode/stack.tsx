"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Skill } from "@/content/types";
import { openApp } from "@/lib/actions";
import { byType, codeFile, FOLDERS, LEVELS, projectsUsing, site } from "@/lib/content";
import { slug } from "@/lib/files";
import { useCalm } from "@/lib/hooks";
import { brandId } from "../../icons/brand";
import { ProjectIcon } from "../../icons/project-icon";
import { SkillMark } from "../activity/marks";

/** The colors VS Code gives to code. */
const INK = {
  word: "light-dark(#0000ff,#569cd6)",
  type: "light-dark(#20708a,#4ec9b0)",
  name: "light-dark(#001080,#9cdcfe)",
  text: "light-dark(#a31515,#ce9178)",
  note: "light-dark(#13730f,#7aa965)",
  call: "light-dark(#795e26,#dcdcaa)",
  flow: "light-dark(#af00db,#c586c0)",
  outer: "light-dark(#0431fa,#ffd700)",
  inner: "light-dark(#2c7a2c,#da70d6)",
} as const;
const T = ({ c, children }: { c: keyof typeof INK; children: ReactNode }) => <span style={{ color: INK[c] }}>{children}</span>;

/** One logo for each brand. Skills that share it, or have none, are written out. */
const TYPES = byType(site.skills).map(({ category, skills }) => {
  const seen = new Set<string>();
  const logos = skills.filter(({ name }) => {
    const id = brandId(name);
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  return { category, skills, logos, rest: skills.filter((s) => !logos.includes(s)) };
});
const PROJECTS = site.projects.filter((p) => site.skills.some((s) => s.projects.includes(p.slug)));

/** Where a press on a skill leads. */
function target(skill: Skill): { label: string; path?: string } {
  const file = codeFile(skill);
  if (file) return { label: `Open ${file.name}`, path: file.path };
  if (skill.everyday) return { label: "Open its page", path: `extensions/${slug(skill.name)}` };
  return { label: "Find it in Activity Monitor" };
}

interface Peek {
  skill: Skill;
  x: number;
  y: number;
  /** Shown above the logo when there is no room below. */
  up: boolean;
}
const CARD = { w: 332, h: 190 };

/** The whole stack as one piece of code. The values are real logos, and each one opens. */
export function StackPage({ compact, onOpen, onRun }: { compact: boolean; onOpen: (path: string) => void; onRun: () => void }) {
  const page = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const [from, setFrom] = useState("");
  const [names, setNames] = useState(compact);
  const [opened, setOpened] = useState<string[]>([]);
  const [peek, setPeek] = useState<Peek | null>(null);

  const used = (s: Skill) => !from || s.projects.includes(from);
  const total = site.skills.filter(used).length;
  const open = (skill: Skill) => {
    const { path } = target(skill);
    if (path) onOpen(path);
    else openApp("activity", { item: skill.name });
  };
  const look = (skill: Skill, el: HTMLElement) => {
    const box = page.current!.getBoundingClientRect();
    const at = el.getBoundingClientRect();
    const up = at.bottom + CARD.h > box.bottom && at.top - box.top > CARD.h;
    setPeek({ skill, up, x: Math.max(8, Math.min(at.left - box.left - 18, box.width - CARD.w - 14)), y: up ? box.bottom - at.top + 6 : at.bottom - box.top + 6 });
  };

  let order = 0;
  const item = (skill: Skill, drawn: boolean) => {
    const on = used(skill);
    return (
      <button
        key={skill.name}
        type="button"
        aria-label={skill.name}
        onClick={(e) => (compact ? (peek?.skill === skill ? setPeek(null) : look(skill, e.currentTarget)) : open(skill))}
        onPointerEnter={(e) => e.pointerType === "mouse" && look(skill, e.currentTarget)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPeek(null)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && look(skill, e.currentTarget)}
        onBlur={() => setPeek(null)}
        className={`flex h-[30px] items-center rounded-[6px] outline-offset-1 transition-[opacity,filter,background-color] duration-200 hover:bg-black/[0.07] dark:hover:bg-white/[0.1] touch:h-[44px] ${drawn && !names ? "w-[32px] justify-center" : "gap-1.5 px-1"} ${on ? "" : "opacity-[0.16] grayscale hover:opacity-60"}`}
      >
        {drawn && (
          <span className={calm ? "" : "lands"} style={{ animationDelay: `${120 + order++ * 9}ms` }}>
            <SkillMark skill={skill} size={compact ? 24 : 23} />
          </span>
        )}
        {(names || !drawn) && <span className="whitespace-nowrap text-left text-[12.5px]" style={{ color: INK.text }}>&quot;{skill.name}&quot;</span>}
      </button>
    );
  };

  const lens = "underline-offset-2 hover:text-accent-text hover:underline touch:min-h-[36px]";
  const rows: { body: ReactNode; bare?: true; tall?: true }[] = [
    { body: <T c="note">{"// Everything I have used or learned, by type."}</T> },
    { body: <T c="note">{compact ? "// Press a logo to read about it." : "// Point at a logo to read about it. Press it to see its code."}</T> },
    {
      body: (
        <span role="radiogroup" aria-label="Show what was used in" className="flex flex-wrap items-center gap-y-0.5">
          <span className="mr-2"><T c="word">type</T> <T c="type">From</T> =</span>
          {[{ slug: "", title: "all" }, ...PROJECTS].map((p, i) => (
            <span key={p.slug} className="flex items-center">
              {i > 0 && <span className="mx-0.5 text-label-2">|</span>}
              <button
                type="button"
                role="radio"
                aria-checked={from === p.slug}
                onClick={() => setFrom(p.slug)}
                className="flex h-[24px] items-center gap-1.5 rounded-[5px] px-1.5 hover:bg-black/[0.06] aria-checked:bg-accent/[0.14] aria-checked:ring-1 aria-checked:ring-accent/50 dark:hover:bg-white/[0.08] dark:aria-checked:bg-accent/[0.28] touch:h-[40px]"
              >
                {p.slug && <ProjectIcon slug={p.slug} size={17} />}
                <T c="text">&quot;{p.title}&quot;</T>
              </button>
            </span>
          ))}
        </span>
      ),
    },
    { body: null },
    {
      bare: true,
      body: (
        <span className="flex flex-wrap items-center font-sans text-[11.5px] text-[#5f6368] dark:text-[#a0a4aa] [&>*+*]:before:mx-2 [&>*+*]:before:inline-block [&>*+*]:before:content-['|']">
          <span aria-live="polite" className="tnum">{from ? `${total} of ${site.skills.length} skills` : `${site.skills.length} skills, ${TYPES.length} types`}</span>
          <span><button type="button" className={lens} onClick={onRun}>Run npm run stack</button></span>
          <span><button type="button" className={lens} aria-pressed={names} onClick={() => setNames(!names)}>{names ? "Hide names" : "Show names"}</button></span>
          <span><button type="button" className={lens} onClick={() => onOpen("README.md")}>Read it as a list</button></span>
        </span>
      ),
    },
    { body: <><T c="word">export const</T> <T c="name">stack</T> = <T c="outer">{"{"}</T></> },
    ...TYPES.map(({ category, skills, logos, rest }) => {
      const all = names || rest.length < 3 || opened.includes(category);
      const here = skills.filter(used).length;
      return {
        tall: true as const,
        body: (
          <span className={`flex pl-[2ch] ${compact ? "flex-col" : ""}`}>
            <span className={`flex h-[36px] flex-none items-center ${compact ? "" : "w-[150px]"}`}>
              <T c="name">{FOLDERS[category]}</T>:
              <span title={category} className="tnum mx-1.5 rounded-[4px] bg-black/[0.055] px-1 font-sans text-[11px] leading-[16px] text-label-2 dark:bg-white/[0.09]">{from ? `${here}/${skills.length}` : skills.length}</span>
              <span className={compact ? "" : "ml-auto mr-1.5"}><T c="inner">[</T></span>
            </span>
            <span className={`flex min-w-0 flex-1 flex-wrap items-center gap-x-1 py-[3px] ${compact ? "pl-[2ch]" : ""}`}>
              {logos.map((s) => item(s, true))}
              {all ? (
                rest.map((s) => item(s, false))
              ) : (
                <button
                  type="button"
                  aria-expanded={false}
                  aria-label={`Show ${rest.length} more in ${category}`}
                  onClick={() => setOpened([...opened, category])}
                  className={`h-[26px] rounded-[5px] px-1.5 text-[12.5px] hover:bg-black/[0.07] dark:hover:bg-white/[0.1] touch:h-[44px] ${from && !rest.some(used) ? "opacity-30" : ""}`}
                >
                  ...<T c="name">{rest.length} more</T>
                </button>
              )}
              <span><T c="inner">]</T>,</span>
            </span>
          </span>
        ),
      };
    }),
    { body: <><T c="outer">{"}"}</T> <T c="flow">satisfies</T> <T c="type">Skills</T>;</> },
    { body: null },
    { body: <T c="note">{"// Need one of these in your project?"}</T> },
    {
      body: (
        <button type="button" onClick={(e) => openApp("messages", {}, e.currentTarget)} className="rounded-[4px] underline decoration-dotted decoration-1 underline-offset-[5px] hover:decoration-solid touch:min-h-[44px]">
          <T c="flow">await</T> <T c="call">message</T><T c="outer">(</T><T c="text">&quot;{site.profile.firstName}&quot;</T><T c="outer">)</T>;
        </button>
      ),
    },
  ];

  let n = 0;
  return (
    <div ref={page} className="relative flex min-h-0 flex-1 flex-col">
      <div className="scroll min-h-0 flex-1 pb-10 pt-3 font-mono text-[13px] leading-[23px] [font-variant-ligatures:none]" onScroll={() => peek && setPeek(null)}>
        {rows.map(({ body, bare, tall }, i) => (
          <div key={i} className="group flex hover:bg-black/[0.03] dark:hover:bg-white/[0.035]">
            <span aria-hidden="true" className="w-[52px] flex-none select-none pr-5 text-right text-[12px] text-[#6a7078] dark:text-[#8b949e] phone:w-[32px] phone:pr-2.5" style={tall && { lineHeight: "36px" }}>{bare ? "" : ++n}</span>
            <div className="min-h-[23px] min-w-0 flex-1 pr-4">{body}</div>
          </div>
        ))}
      </div>
      {peek && <Card peek={peek} touch={compact} onOpen={() => open(peek.skill)} />}
    </div>
  );
}

/** The box VS Code shows when the pointer rests on a word. */
function Card({ peek: { skill, x, y, up }, touch, onOpen }: { peek: Peek; touch: boolean; onOpen: () => void }) {
  const projects = projectsUsing(skill.projects);
  return (
    <div
      role={touch ? "dialog" : "tooltip"}
      aria-label={touch ? skill.name : undefined}
      // The logo keeps the focus, so a press in here does not close the box first.
      onPointerDown={(e) => e.preventDefault()}
      onMouseDown={(e) => e.preventDefault()}
      className={`absolute z-20 max-w-[calc(100%-16px)] overflow-hidden rounded-[7px] border border-[#d0d0d0] bg-[#fbfbfb] text-sm shadow-menu dark:border-[#454545] dark:bg-[#252526] ${touch ? "" : "pointer-events-none"}`}
      style={{ left: x, width: CARD.w, [up ? "bottom" : "top"]: y }}
    >
      <p className="truncate border-b border-[#e2e2e2] px-3 py-1.5 font-mono text-[12.5px] dark:border-[#3a3a3b]">
        <T c="word">const</T> <T c="name">{skill.name}</T>
        {skill.level > 0 && <>: <T c="text">&quot;{LEVELS[skill.level]}&quot;</T></>}
      </p>
      <div className="flex gap-3 px-3 py-2.5">
        <SkillMark skill={skill} size={38} />
        <div className="min-w-0 flex-1">
          <p className="text-pretty leading-[1.4]">{skill.usedFor || skill.category}</p>
          {skill.level > 0 && (
            <span role="img" aria-label={`Level ${skill.level} of 5`} className="mt-2 flex gap-[3px]">
              {[1, 2, 3, 4, 5].map((i) => <i key={i} className={`h-[4px] w-[22px] rounded-full ${i <= skill.level ? "bg-accent" : "bg-fill-2"}`} />)}
            </span>
          )}
          {projects.length > 0 && (
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-label-2">
              {projects.map((p) => <span key={p.slug} className="flex items-center gap-1.5"><ProjectIcon slug={p.slug} size={16} />{p.title}</span>)}
            </p>
          )}
        </div>
      </div>
      {touch ? (
        <button type="button" onClick={onOpen} className="block min-h-[44px] w-full border-t border-[#e2e2e2] px-3 text-left font-medium text-accent-text dark:border-[#3a3a3b]">{target(skill).label}</button>
      ) : (
        <p className="border-t border-[#e2e2e2] px-3 py-1.5 text-xs text-label-2 dark:border-[#3a3a3b]">Press: {target(skill).label.replace(/^\w/, (c) => c.toLowerCase())}</p>
      )}
    </div>
  );
}
