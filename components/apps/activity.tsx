"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { byType, codeFile, LEVELS, projectBySlug, projectsUsing, site } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import type { Skill, SkillCategory } from "@/content/types";
import { EmblemTile } from "../icons/app-icons";
import { Glyph, type GlyphName } from "../icons/glyphs";
import { useWindow } from "../system/window-context";
import { Button, SearchField, Todo } from "../ui/bits";
import { SideHeading, SideItem, Split, Toolbar } from "../ui/panes";

type Key = "name" | "level" | "projects";
/** Without a sort, the list stays by type. */
type Sort = { key: Key; down: boolean } | null;

const types = byType(site.skills);
const stacks = site.projects.map((project) => ({ project, count: site.skills.filter((s) => s.projects.includes(project.slug)).length })).filter((s) => s.count > 0);

const GLYPHS: Record<SkillCategory, GlyphName> = {
  Frontend: "layout",
  "Mobile and watch": "phone",
  Backend: "server",
  Database: "database",
  "AI and machine learning": "nodes",
  Hardware: "chip",
  "Maps and APIs": "pin",
  "Hosting and deployment": "cloud",
  Testing: "check",
  "Developer tools": "terminal",
  Design: "color",
  "Video and filming": "film",
  "Learning now": "book",
};

const count = (s: Skill) => projectsUsing(s.projects).length;
const compare: Record<Key, (a: Skill, b: Skill) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  level: (a, b) => a.level - b.level || count(a) - count(b),
  projects: (a, b) => count(a) - count(b) || a.level - b.level,
};

/** Every skill and tool. Pick a type or a project on the left, and a row to read more. */
export default function Activity() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const table = useRef<HTMLTableElement>(null);

  const project = projectBySlug(params.project);
  const type = project ? undefined : types.find((t) => t.category === params.view);
  const heading = project?.title ?? type?.category ?? "All skills";

  const sections = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const from = project ? site.skills.filter((s) => s.projects.includes(project.slug)) : (type?.skills ?? site.skills);
    const found = from.filter((s) => words.every((word) => `${s.name} ${s.category} ${s.group ?? ""} ${s.usedFor}`.toLowerCase().includes(word)));
    if (sort) return [{ name: "", skills: [...found].sort((a, b) => compare[sort.key](a, b) * (sort.down ? -1 : 1)) }];
    return type ? (byType(found)[0]?.groups ?? []) : byType(found).map(({ category, skills }) => ({ name: category as string, skills }));
  }, [project, type, query, sort]);

  const rows = sections.flatMap((s) => s.skills);
  const picked = rows.find((s) => s.name === params.item) ?? (compact ? undefined : rows[0]);
  const levels = !compact && rows.some((s) => s.level > 0);

  // A heading sorts one way, then the other, then goes back to types.
  const sortBy = (key: Key) =>
    setSort((now) => {
      const first = key !== "name";
      if (now?.key !== key) return { key, down: first };
      return now.down === first ? { key, down: !first } : null;
    });

  useEffect(() => setTitle("Activity Monitor"), [setTitle]);
  // Keep a skill opened by link on screen.
  useEffect(() => {
    table.current?.querySelector("[data-on]")?.scrollIntoView({ block: "nearest" });
  }, [params.item]);
  useMenus(
    id,
    () => [
      {
        title: "View",
        items: [
          { label: "All Skills", checked: !type && !project, run: () => setParams({ view: "all" }) },
          ...types.map(({ category }) => ({ label: category, checked: type?.category === category, run: () => setParams({ view: category }) })),
          "divider",
          { label: "Sort by Type", checked: !sort, run: () => setSort(null) },
          { label: "Sort by Name", checked: sort?.key === "name", run: () => setSort({ key: "name", down: false }) },
          { label: "Sort by Level", checked: sort?.key === "level", run: () => setSort({ key: "level", down: true }) },
          { label: "Sort by Project Count", checked: sort?.key === "projects", run: () => setSort({ key: "projects", down: true }) },
        ],
      },
    ],
    [type, project, sort],
  );

  const side = (
    <>
      <SideItem glyph="list" label="All skills" note={site.skills.length} active={!type && !project} onClick={() => setParams({ view: "all" })} />
      <SideHeading>By type</SideHeading>
      {types.map(({ category, skills }) => (
        <SideItem key={category} glyph={GLYPHS[category]} label={category} note={skills.length} active={type?.category === category} onClick={() => setParams({ view: category })} />
      ))}
      <SideHeading>By project</SideHeading>
      {stacks.map(({ project: p, count: n }) => (
        <SideItem key={p.slug} icon={<EmblemTile emblem={p.emblem} color={p.color.base} size={17} />} label={p.title} note={n} active={project === p} onClick={() => setParams({ project: p.slug })} />
      ))}
    </>
  );

  return (
    <Split side={side} sideWidth={236} sideLabel="Skills" picked={Boolean(params.view || params.project || params.item)}>
      <Toolbar lights={compact} title={heading} back={compact ? { label: "Skills", onClick: () => setParams({}) } : undefined} className="border-b-0">
        <SearchField value={query} onChange={setQuery} label={compact ? "Search" : `Search ${type || project ? heading : "skills"}`} className="ml-auto w-[190px] flex-none phone:w-[130px]" />
      </Toolbar>

      <div className="scroll min-h-0 flex-1 border-t border-line">
        <table
          ref={table}
          className="w-full table-fixed border-collapse text-left"
          onKeyDown={(e) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!step || !picked || !(e.target as HTMLElement).dataset.skill) return;
            e.preventDefault();
            const next = rows[Math.max(0, Math.min(rows.length - 1, rows.indexOf(picked) + step))];
            setParams({ ...params, item: next.name });
            table.current?.querySelector<HTMLElement>(`[data-skill="${CSS.escape(next.name)}"]`)?.focus();
          }}
        >
          <caption className="sr-only">{heading}: what each one is used for, and the projects that use it</caption>
          <thead className="sticky top-0 z-10 bg-window-2 text-xs text-label-2 shadow-[inset_0_-1px_0_var(--hairline)]">
            <tr>
              <Head id="name" label="Name" sort={sort} onSort={sortBy} className={`pl-4 ${compact ? "" : "w-[34%]"}`} />
              {!compact && (
                <th scope="col" className="p-0 font-medium">
                  Used for
                </th>
              )}
              {levels && <Head id="level" label="Level" sort={sort} onSort={sortBy} className="w-[92px]" />}
              <Head id="projects" label="Projects" sort={sort} onSort={sortBy} className="w-[122px]" />
            </tr>
          </thead>
          {sections.map(({ name, skills }) => (
            <tbody key={name}>
              {name && (
                <tr>
                  <th scope="rowgroup" colSpan={2 + (compact ? 0 : 1) + (levels ? 1 : 0)} className="px-4 pb-1 pt-4 text-xs font-semibold text-label-2">
                    {name}
                  </th>
                </tr>
              )}
              {skills.map((s) => {
                const on = s === picked;
                const using = projectsUsing(s.projects);
                return (
                  <tr key={s.name} data-on={on || undefined} onClick={() => setParams({ ...params, item: s.name })} className={on ? "bg-accent-soft" : "hover:bg-fill"}>
                    <th scope="row" className="py-0 pl-4 pr-3 font-medium">
                      <button type="button" data-skill={s.name} aria-current={on ? "true" : undefined} title={s.name} className="block min-h-[27px] w-full text-left outline-offset-[-2px] touch:min-h-[44px] touch:py-1.5">
                        <span className="block truncate">{s.name}</span>
                        {compact && s.usedFor && <span className="block truncate text-xs font-normal text-label-2">{s.usedFor}</span>}
                      </button>
                    </th>
                    {!compact && (
                      <td title={s.usedFor || undefined} className="truncate pr-4 text-label-2">
                        {s.usedFor}
                      </td>
                    )}
                    {levels && (
                      <td>
                        <Meter level={s.level} />
                      </td>
                    )}
                    <td className="pr-4" title={using.map((p) => p.title).join(", ") || undefined}>
                      <span className="flex gap-1">
                        {using.map((p) => (
                          <EmblemTile key={p.slug} emblem={p.emblem} color={p.color.base} size={17} />
                        ))}
                      </span>
                      <span className="sr-only">{using.map((p) => p.title).join(", ")}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
        {!rows.length && (
          <div className="grid justify-items-center gap-3 p-8 text-center text-label-2">
            <p>
              Nothing in {heading} matches &ldquo;{query}&rdquo;.
            </p>
            {(type || project) && <Button onClick={() => setParams({ view: "all" })}>Search all skills</Button>}
          </div>
        )}
      </div>

      {picked && <Inspector skill={picked} fixed={!compact} />}
    </Split>
  );
}

function Head({ id, label, sort, onSort, className = "" }: { id: Key; label: string; sort: Sort; onSort: (key: Key) => void; className?: string }) {
  const on = sort?.key === id;
  return (
    <th scope="col" aria-sort={on ? (sort?.down ? "descending" : "ascending") : "none"} className={`p-0 font-medium ${className}`}>
      <button type="button" onClick={() => onSort(id)} className={`flex min-h-[26px] w-full items-center gap-1 outline-offset-[-2px] touch:min-h-[44px] ${on ? "font-semibold text-label" : ""}`}>
        {label}
        {on && <Glyph name={sort?.down ? "down" : "up"} size={12} />}
      </button>
    </th>
  );
}

/** Five steps of one color. The word is in the note below the table. */
function Meter({ level }: { level: Skill["level"] }) {
  if (!level) return null;
  return (
    <span title={`${LEVELS[level]}, ${level} of 5`} className="flex gap-[2px]">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} aria-hidden="true" className="h-[8px] w-[12px] rounded-[2px]" style={{ background: n <= level ? "var(--accent-text)" : "color-mix(in srgb, var(--accent-text) 20%, transparent)" }} />
      ))}
      <span className="sr-only">{LEVELS[level]}</span>
    </span>
  );
}

function Inspector({ skill: s, fixed }: { skill: Skill; fixed: boolean }) {
  const code = codeFile(s);
  return (
    <section aria-label={`About ${s.name}`} aria-live="polite" className={`selectable scroll flex-none border-t border-line bg-window-2 px-4 py-3 ${fixed ? "h-[136px]" : "max-h-[45%]"}`}>
      <div className="flex min-h-[28px] items-center justify-between gap-3">
        <h3 className="text-base font-semibold leading-snug">{s.name}</h3>
        {code && (
          <Button look="quiet" glyph="code" onClick={(e) => openApp("vscode", { item: code.path }, e.currentTarget)}>
            Open in VS Code
          </Button>
        )}
      </div>
      <p className="-mt-0.5 text-xs text-label-2">
        {[s.category, s.group].filter(Boolean).join(", ")}
        {s.level > 0 && `. ${LEVELS[s.level]}, ${s.level} of 5`}
      </p>
      <p className="mt-1.5 max-w-[68ch]">{s.usedFor || <Todo file="content/skills.ts">What you use it for, in one line</Todo>}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {projectsUsing(s.projects).map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)}
            className="flex min-h-[28px] items-center gap-1.5 rounded-full bg-control pl-1.5 pr-3 font-medium shadow-control hover:brightness-[0.98] dark:hover:brightness-110 touch:min-h-[44px]"
          >
            <EmblemTile emblem={p.emblem} color={p.color.base} size={18} />
            {p.title}
          </button>
        ))}
      </div>
    </section>
  );
}
