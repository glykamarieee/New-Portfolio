"use client";

import Image from "next/image";
import type { Skill } from "@/content/types";
import { openApp } from "@/lib/actions";
import { LEVELS, projectsUsing, SHOW_TODO, site } from "@/lib/content";
import { slug } from "@/lib/files";
import { ProjectIcon } from "../../icons/project-icon";
import { Button, Todo } from "../../ui/bits";
import { SkillMark } from "../activity/marks";
import { ToolMark } from "./marks";

/** An extension's page: one tool I use every day. */
export function ToolPage({ tool, onOpen }: { tool: Skill; onOpen: (path: string) => void }) {
  const projects = projectsUsing(tool.projects);
  const beside = site.skills.filter((s) => s.category === tool.category && s.name !== tool.name).slice(0, 8);
  return (
    <article className="selectable scroll @container min-h-0 flex-1 px-8 py-8 phone:px-4 phone:py-5">
      <header className="flex items-start gap-6 phone:gap-4">
        <span className="phone:hidden"><ToolMark name={tool.name} size={118} /></span>
        <span className="hidden phone:block"><ToolMark name={tool.name} size={72} /></span>
        <div className="min-w-0 pt-0.5">
          <h2 className="text-[30px] font-semibold leading-tight tracking-[-0.02em] phone:text-2xl">{tool.name}</h2>
          <p className="mt-1 text-label-2">{tool.category}{tool.group ? `, ${tool.group.toLowerCase()}` : ""}</p>
          {(tool.level > 0 || SHOW_TODO) && (
            <p className="mt-3 flex items-center gap-2.5">
              {tool.level ? (
                <>
                  <span role="img" aria-label={`Level ${tool.level} of 5`} className="flex gap-[3px]">
                    {[1, 2, 3, 4, 5].map((i) => <i key={i} className={`h-[7px] w-[26px] rounded-full ${i <= tool.level ? "bg-accent" : "bg-fill-2"}`} />)}
                  </span>
                  {LEVELS[tool.level]}
                </>
              ) : <Todo file="content/skills.ts">A number from 1 to 5</Todo>}
            </p>
          )}
          <Button className="mt-4" glyph="chip" onClick={(e) => openApp("activity", { item: tool.name }, e.currentTarget)}>Compare with the rest</Button>
        </div>
      </header>
      <p className="mt-8 max-w-[48ch] border-t border-line pt-6 text-xl leading-[1.45] tracking-[-0.01em]">{tool.usedFor || <Todo file="content/skills.ts">What you use it for, in one line</Todo>}</p>
      {projects.length > 0 && (
        <section className="mt-8">
          <h3 className="font-semibold">Used in</h3>
          <ul className="mt-3 grid gap-4 @xl:grid-cols-2">
            {projects.map((p) => (
              <li key={p.slug}>
                <button type="button" onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)} className="group block w-full overflow-hidden rounded-[12px] border border-line text-left">
                  {p.images[0] && (
                    <span className="relative block aspect-[16/9] overflow-hidden bg-fill">
                      <Image src={(p.images.find((i) => i.width > i.height) ?? p.images[0]).src} alt="" fill sizes="420px" className="object-cover object-top transition-transform duration-500 ease-out-soft group-hover:scale-[1.03]" />
                    </span>
                  )}
                  <span className="flex items-center gap-2.5 px-3 py-2.5">
                    <ProjectIcon slug={p.slug} size={30} />
                    <span className="min-w-0"><span className="block truncate font-semibold">{p.title}</span><span className="block truncate text-xs text-label-2">{p.tagline}</span></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {beside.length > 0 && (
        <section className="mt-8">
          <h3 className="font-semibold">Next to it on the shelf</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {beside.map((s) => (
              <li key={s.name}>
                <button type="button" onClick={(e) => (s.everyday ? onOpen(`extensions/${slug(s.name)}`) : openApp("activity", { item: s.name }, e.currentTarget))} className="flex h-[34px] items-center gap-2 rounded-full bg-fill pl-2 pr-3.5 hover:bg-fill-2 touch:h-[44px]">
                  <SkillMark skill={s} size={20} />
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
