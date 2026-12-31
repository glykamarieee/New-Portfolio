"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { byType, projectBySlug, projectsUsing, site } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import type { Skill, SkillCategory } from "@/content/types";
import { Brand, hasBrand } from "../../icons/brand";
import { ProjectIcon } from "../../icons/project-icon";
import { useSize } from "../../system/window-context";
import { HUES } from "./marks";
import { tile, type Box } from "./tile";

interface Cell extends Box {
  skill: Skill;
  /** Words that stand in for a logo, and the size that fits them. */
  text?: number;
  /** Shown in place of the name when that would be too small to read. */
  mark?: string;
}
interface Block extends Box {
  category: SkillCategory;
  cells: Cell[];
}

/** Row Level Security becomes RLS, and Uvicorn becomes Uv. */
const initials = (name: string) => {
  const words = name.split(/[ -]/).filter((word) => /^\w/.test(word));
  return words.length > 1 ? words.slice(0, 3).map((word) => word[0].toUpperCase()).join("") : name.slice(0, 2);
};

/** Room for the name of a block, above its cells. */
const LABEL = 15;
const SHORT: Partial<Record<SkillCategory, string>> = { "AI and machine learning": "AI", "Cloud and deployment": "Cloud", "Mobile and wearable": "Mobile", "Networking and IoT": "Networks", "Design and 3D": "Design", "Developer tools": "Tools", "Video and filming": "Video", "Learning now": "Learning" };
/** A skill used in more projects gets more of the chip. */
/** The largest text at which the longest word of a name stays inside its cell. */
const fits = (c: { w: number; skill: Skill }) => (c.w - 3) / (Math.max(...c.skill.name.split(" ").map((word) => word.length)) * 0.6);
const weigh = (s: Skill) => 1 + Math.max(0, projectsUsing(s.projects).length - 1) * 0.65;

const types = byType(site.skills)
  .map(({ category, skills }) => ({ category, skills: [...skills].sort((a, b) => weigh(b) - weigh(a)), weight: skills.reduce((sum, s) => sum + weigh(s), 0.9) }))
  .sort((a, b) => b.weight - a.weight);

/** Where everything goes on a chip of this size. */
function plan(w: number, h: number): Block[] {
  return tile(types.map((t) => t.weight), { x: 0, y: 0, w, h }).map((area, i) => {
    const { category, skills } = types[i];
    const block = { x: area.x + 2.5, y: area.y + 2.5, w: area.w - 5, h: area.h - 5 };
    const cells = tile(skills.map(weigh), { x: 3, y: LABEL, w: block.w - 6, h: block.h - LABEL - 3 }).map((c, k): Cell => {
      const skill = skills[k];
      const cell = { x: c.x + 1, y: c.y + 1, w: c.w - 2, h: c.h - 2, skill };
      if (hasBrand(skill.name)) return cell;
      const words = skill.name.split(/[ -]/);
      const text = Math.min(10.5, (cell.w - 5) / (Math.max(...words.map((x) => x.length)) * 0.57), (cell.h - 5) / (words.length * 1.15));
      if (text >= 8) return { ...cell, text };
      const mark = initials(skill.name);
      return { ...cell, mark, text: Math.min(15, (cell.w - 4) / (mark.length * 0.7), (cell.h - 4) / 1.15) };
    });
    return { ...block, category, cells };
  });
}

/**
 * Every skill as one cell on a chip. A type zooms in on its block, a project
 * lights the cells it runs on, and the metal catches the light of the pointer.
 */
export function Die({ picked, type, project, found, onPick, onType, still }: {
  picked?: Skill;
  type?: SkillCategory;
  project?: string;
  /** What the search matches. */
  found?: Set<Skill>;
  onPick?: (skill: Skill) => void;
  onType?: (type?: SkillCategory) => void;
  /** A picture of the chip, with nothing to press. */
  still?: boolean;
}) {
  const calm = useCalm();
  const frame = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const blocks = useMemo(() => (w > 0 && h > 0 ? plan(w, h) : []), [w, h]);
  const [over, setOver] = useState<{ block: Block; cell: Cell } | null>(null);

  const near = still ? undefined : blocks.find((b) => b.category === type);
  const zoom = near ? Math.min(3.3, (w - 12) / near.w, (h - 12) / near.h) : 1;
  const hold = (middle: number, room: number) => Math.max(room - room * zoom, Math.min(0, room / 2 - middle * zoom));
  const left = near ? hold(near.x + near.w / 2, w) : 0;
  const top = near ? hold(near.y + near.h / 2, h) : 0;

  const lit = (s: Skill) => (!found || found.has(s)) && (!project || s.projects.includes(project)) && (!near || s.category === near.category);
  const first = blocks.flatMap((b) => b.cells).find((c) => lit(c.skill))?.skill;
  const stop = picked && lit(picked) ? picked : first;
  const amount = site.skills.filter(lit).length;

  const shine = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || calm) return;
    const r = e.currentTarget.getBoundingClientRect();
    frame.current?.style.setProperty("--mx", `${(100 - ((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    frame.current?.style.setProperty("--my", `${(100 - ((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };

  // Arrow keys go to the closest cell that way.
  const steer = (e: KeyboardEvent) => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [0, 0];
    if (e.key === "Escape" && near) {
      e.stopPropagation();
      onType?.();
    }
    const from = (e.target as HTMLElement).dataset.cell;
    if ((!dx && !dy) || !from) return;
    e.preventDefault();
    const all = blocks.flatMap((b) => b.cells.filter((c) => lit(c.skill)).map((c) => ({ name: c.skill.name, skill: c.skill, x: b.x + c.x + c.w / 2, y: b.y + c.y + c.h / 2 })));
    const here = all.find((c) => c.name === from);
    if (!here) return;
    const [next] = all
      .map((c) => ({ c, ahead: (c.x - here.x) * dx + (c.y - here.y) * dy, aside: Math.abs((c.x - here.x) * dy) + Math.abs((c.y - here.y) * dx) }))
      .filter((c) => c.ahead > 4)
      .sort((a, b) => a.ahead + a.aside * 2.4 - (b.ahead + b.aside * 2.4));
    if (!next) return;
    onPick?.(next.c.skill);
    frame.current?.querySelector<HTMLElement>(`[data-cell="${CSS.escape(next.c.name)}"]`)?.focus({ preventScroll: true });
  };

  const tip = over && !near && !still ? over : null;
  const tipAt = tip && { x: Math.max(76, Math.min(w - 76, tip.block.x + tip.cell.x + tip.cell.w / 2)), y: tip.block.y + tip.cell.y, under: tip.block.y + tip.cell.y < 44 };

  return (
    <div ref={frame} data-theme="dark" onPointerMove={still ? undefined : shine} onPointerLeave={() => setOver(null)} className={`die relative flex size-full flex-col rounded-[16px] text-[#d9dbdf] ${still ? "p-[11px]" : "px-[17px] pb-[9px] pt-[17px]"}`}>
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <i key={side} aria-hidden="true" data-side={side} className="die-pads absolute" />
      ))}
      <div ref={box} className="relative min-h-0 flex-1">
        <div className="absolute inset-0 isolate overflow-hidden rounded-[4px] bg-[#070809] shadow-[0_0_0_1px_rgb(255_255_255/.1),0_2px_10px_rgb(0_0_0/.6)]">
          <div
            onKeyDown={steer}
            className={`absolute inset-0 origin-top-left ${calm ? "" : "transition-transform duration-[620ms] ease-[cubic-bezier(.22,.9,.26,1)]"}`}
            style={{ transform: `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px) scale(${zoom.toFixed(4)})` }}
          >
            {blocks.map((b, i) => {
              const name = SHORT[b.category] && b.w < 150 ? SHORT[b.category] : b.category;
              const dim = near && near !== b;
              return (
                <div key={b.category} role={still ? undefined : "group"} aria-label={still ? undefined : b.category} data-weave={i % 5} className="die-block absolute rounded-[3px]" style={{ left: b.x, top: b.y, width: b.w, height: b.h, "--hue": HUES[b.category] } as CSSProperties}>
                  {still ? null : (
                    <button
                      type="button"
                      aria-label={near === b ? "Show the whole chip" : `Zoom in on ${b.category}`}
                      onClick={() => onType?.(near === b ? undefined : b.category)}
                      className={`absolute inset-x-0 top-0 z-10 truncate px-[5px] text-left font-medium leading-[15px] outline-offset-[-1px] hover:text-white ${dim ? "opacity-30" : ""}`}
                      style={{ height: LABEL, fontSize: near === b ? 13 / zoom : 10, color: "color-mix(in oklab, var(--hue) 52%, #fff)" }}
                    >
                      {name}
                    </button>
                  )}
                  {b.cells.map((c) => {
                    const on = lit(c.skill);
                    const chosen = !still && c.skill === picked;
                    const body = (
                      <>
                        {c.text ? (
                          <span className="font-semibold leading-[1.12] tracking-[-0.01em]" style={{ fontSize: near === b ? Math.min(12.5 / zoom, fits(c)) : c.text }}>{near === b ? c.skill.name : (c.mark ?? c.skill.name)}</span>
                        ) : (
                          <>
                            <Brand name={c.skill.name} size={Math.min(c.w, c.h) * (near === b ? 0.4 : c.w < 30 ? 0.62 : 0.52)} />
                            {near === b && <span className="mt-[5%] max-w-full px-[3%] font-medium leading-[1.15]" style={{ fontSize: Math.min(11 / zoom, fits(c)) }}>{c.skill.name}</span>}
                          </>
                        )}
                      </>
                    );
                    const look: CSSProperties = { left: c.x, top: c.y, width: c.w, height: c.h, opacity: on ? 1 : 0.16, animationDelay: calm ? undefined : `${Math.round(Math.hypot(b.x + c.x - w / 2, b.y + c.y - h / 2) * 0.85)}ms` };
                    const shape = `die-cell absolute flex flex-col items-center justify-center overflow-hidden rounded-[3px] text-center ${calm ? "" : "die-on"}`;
                    if (still) return <span key={c.skill.name} className={shape} style={look}>{body}</span>;
                    const using = projectsUsing(c.skill.projects);
                    return (
                      <button
                        key={c.skill.name}
                        type="button"
                        data-cell={c.skill.name}
                        data-lit={(project && on) || undefined}
                        aria-pressed={chosen}
                        aria-label={using.length ? `${c.skill.name}, used in ${using.map((p) => p.title).join(", ")}` : c.skill.name}
                        tabIndex={c.skill === stop ? 0 : -1}
                        onClick={() => onPick?.(c.skill)}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setOver({ block: b, cell: c })}
                        onPointerLeave={() => setOver(null)}
                        className={shape}
                        style={look}
                      >
                        {body}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <i aria-hidden="true" className="die-shine pointer-events-none absolute inset-0" />
        </div>
        {tip && tipAt && (
          <span className="pointer-events-none absolute z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[#f4f4f3] px-2.5 py-1 text-xs font-semibold text-[#17191c] shadow-[0_6px_18px_rgb(0_0_0/.5)]" style={{ left: tipAt.x, top: tipAt.under ? tipAt.y + tip.cell.h + 6 : tipAt.y - 32 }}>
            {tip.cell.skill.name}
            {projectsUsing(tip.cell.skill.projects).map((p) => <ProjectIcon key={p.slug} slug={p.slug} size={15} eager />)}
          </span>
        )}
      </div>
      {!still && (
        <p className="flex h-[23px] flex-none items-end justify-between gap-4 text-2xs leading-[15px] text-[#a7abb2]" aria-live="polite">
          <span className="truncate">
            {project ? `${projectBySlug(project)?.title} runs on ${amount} of ${site.skills.length} cells` : found ? `${amount} of ${site.skills.length} cells match` : near ? `${near.category}, ${amount} cells` : `${site.skills.length} skills and tools, one cell each`}
          </span>
          {near ? (
            <button type="button" onClick={() => onType?.()} className="flex-none font-semibold text-white underline-offset-2 hover:underline">
              Show the whole chip
            </button>
          ) : (
            !project && !found && <span className="flex-none max-sm:hidden">The bigger the cell, the more projects use it</span>
          )}
        </p>
      )}
    </div>
  );
}
