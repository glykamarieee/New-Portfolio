"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { byType, codeFile, LEVELS, projectBySlug, projectsUsing, site } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import type { Skill } from "@/content/types";
import { Glyph } from "../icons/glyphs";
import { ProjectIcon } from "../icons/project-icon";
import { useWindow } from "../system/window-context";
import { Button, SearchField, Todo } from "../ui/bits";
import { Segments, SideHeading, SideItem, Split, Toolbar } from "../ui/panes";
import { Die } from "./activity/die";
import { HUES, SkillMark } from "./activity/marks";

type Key = "name" | "level" | "projects";
/** Without a sort, the list stays by type. */
type Sort = { key: Key; down: boolean } | null;

const types = byType(site.skills);
const stacks = site.projects.map((project) => ({ project, count: site.skills.filter((s) => s.projects.includes(project.slug)).length })).filter((s) => s.count > 0);

const count = (s: Skill) => projectsUsing(s.projects).length;
const compare: Record<Key, (a: Skill, b: Skill) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  level: (a, b) => a.level - b.level || count(a) - count(b),
  projects: (a, b) => count(a) - count(b) || a.level - b.level,
};

/** Every skill and tool, on one chip or in a list. Pick a type or a project on the left. */
export default function Activity() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [look, setLook] = useState<"chip" | "list">(compact ? "list" : "chip");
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

  const rows = useMemo(() => sections.flatMap((s) => s.skills), [sections]);
  const picked = rows.find((s) => s.name === params.item) ?? (compact || look === "chip" ? undefined : rows[0]);
  const found = useMemo(() => (query.trim() ? new Set(rows) : undefined), [query, rows]);
  const levels = !compact && rows.some((s) => s.level > 0);

  const sortAs = (next: Sort) => {
    setSort(next);
    setLook("list");
  };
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
          { label: "As a Chip", checked: look === "chip", run: () => setLook("chip") },
          { label: "As a List", checked: look === "list", run: () => setLook("list") },
          "divider",
          { label: "All Skills", checked: !type && !project, run: () => setParams({ view: "all" }) },
          ...types.map(({ category }) => ({ label: category, checked: type?.category === category, run: () => setParams({ view: category }) })),
          "divider",
          { label: "Sort by Type", checked: !sort, run: () => sortAs(null) },
          { label: "Sort by Name", checked: sort?.key === "name", run: () => sortAs({ key: "name", down: false }) },
          { label: "Sort by Level", checked: sort?.key === "level", run: () => sortAs({ key: "level", down: true }) },
          { label: "Sort by Project Count", checked: sort?.key === "projects", run: () => sortAs({ key: "projects", down: true }) },
        ],
      },
    ],
    [type, project, sort, look],
  );

  const side = (
    <>
      {compact && (
        <button
          type="button"
          aria-label="See every skill on one chip"
          onClick={() => {
            setLook("chip");
            setParams({ view: "all" });
          }}
          className="mb-2 block h-[236px] w-full rounded-[16px]"
        >
          <Die still />
        </button>
      )}
      <SideItem glyph="chip" label="All skills" note={site.skills.length} active={!type && !project} onClick={() => setParams({ view: "all" })} />
      <SideHeading>By type</SideHeading>
      {types.map(({ category, skills }) => (
        <SideItem key={category} icon={<Swatch color={HUES[category]} />} label={category} note={skills.length} active={type?.category === category} onClick={() => setParams({ view: category })} />
      ))}
      <SideHeading>By project</SideHeading>
      {stacks.map(({ project: p, count: n }) => (
        <SideItem key={p.slug} icon={<ProjectIcon slug={p.slug} size={17} eager />} label={p.title} note={n} active={project === p} onClick={() => setParams({ project: p.slug })} />
      ))}
    </>
  );

  return (
    <Split side={side} sideWidth={236} sideLabel="Skills" picked={Boolean(params.view || params.project || params.item)}>
      <Toolbar lights={compact} title={heading} back={compact ? { label: "Skills", onClick: () => setParams({}) } : undefined} className="border-b-0">
        <span className="flex-1" />
        <Segments
          label="View"
          value={look}
          onChange={setLook}
          options={[
            { value: "chip", label: "Chip", glyph: "chip" },
            { value: "list", label: "List", glyph: "list" },
          ]}
        />
        <SearchField value={query} onChange={setQuery} label={compact ? "Search" : `Search ${type || project ? heading : "skills"}`} className="ml-2 w-[180px] flex-none phone:w-[112px]" />
      </Toolbar>

      {look === "chip" ? (
        <div className={`min-h-0 flex-1 ${compact ? "scroll px-3 pb-3" : "px-4 pb-4"}`}>
          <div className={compact ? "h-[max(100%,660px)]" : "h-full"}>
            <Die
              picked={picked}
              type={type?.category}
              project={project?.slug}
              found={found}
              onPick={(skill) => setParams({ ...params, item: skill.name })}
              onType={(next) => setParams({ view: next ?? "all" })}
            />
          </div>
        </div>
      ) : (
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
                      <button type="button" data-skill={s.name} aria-current={on ? "true" : undefined} title={s.name} className="flex min-h-[32px] w-full items-center gap-2.5 text-left outline-offset-[-2px] touch:min-h-[48px] touch:gap-3 touch:py-1.5">
                        <SkillMark skill={s} size={compact ? 24 : 18} />
                        <span className="min-w-0">
                          <span className="block truncate">{s.name}</span>
                          {compact && s.usedFor && <span className="block truncate text-xs font-normal text-label-2">{s.usedFor}</span>}
                        </span>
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
                          <ProjectIcon key={p.slug} slug={p.slug} size={18} />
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
      )}

      {picked ? <Inspector skill={picked} fixed={!compact} /> : !compact && <Hint />}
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

/** A small piece of the chip, as the key to its colors. */
const Swatch = ({ color }: { color: string }) => (
  <span aria-hidden="true" className="size-[15px] flex-none rounded-[4px] shadow-[inset_0_0.5px_0_rgb(255_255_255/.5),inset_0_0_0_0.5px_rgb(0_0_0/.3)] touch:size-[20px] touch:rounded-[5px]" style={{ background: `repeating-linear-gradient(90deg, rgb(255 255 255/.2) 0 .5px, transparent .5px 2.5px), linear-gradient(150deg, ${color}, color-mix(in oklab, ${color} 62%, #000))` }} />
);

function Hint() {
  return <p className="grid h-[104px] flex-none place-items-center border-t border-line bg-window-2 px-6 text-center text-label-2">Press a cell to see what it is for and which projects run on it.</p>;
}

function Inspector({ skill: s, fixed }: { skill: Skill; fixed: boolean }) {
  const code = codeFile(s);
  const using = projectsUsing(s.projects);
  return (
    <section aria-label={`About ${s.name}`} aria-live="polite" className={`selectable scroll flex-none border-t border-line bg-window-2 px-4 py-3 ${fixed ? "h-[104px]" : "max-h-[45%]"}`}>
      <div className="flex items-start gap-4 phone:flex-wrap phone:gap-x-3.5">
        <span className="grid size-[60px] flex-none place-items-center rounded-[15px] bg-control shadow-control phone:size-[52px]">
          <SkillMark skill={s} size={34} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold leading-snug tracking-[-0.01em]">{s.name}</h3>
          <p className="truncate text-xs text-label-2">
            {[s.category, s.group].filter(Boolean).join(", ")}
            {s.level > 0 && `. ${LEVELS[s.level]}, ${s.level} of 5`}
          </p>
          {fixed && <p className="mt-1 line-clamp-2 max-w-[62ch]">{s.usedFor || <Todo file="content/skills.ts">What you use it for, in one line</Todo>}</p>}
        </div>
        {!fixed && <p className="order-last w-full">{s.usedFor || <Todo file="content/skills.ts">What you use it for, in one line</Todo>}</p>}
        <div className={`flex flex-none flex-col items-end gap-1.5 phone:order-last phone:w-full phone:flex-row phone:flex-wrap phone:items-center`}>
          <span className="flex gap-1.5">
            {using.map((p) => (
              <button
                key={p.slug}
                type="button"
                aria-label={`Open ${p.title}`}
                title={p.title}
                onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)}
                className="flex min-h-[32px] items-center gap-1.5 rounded-full bg-control px-1.5 font-medium shadow-control hover:brightness-[0.98] dark:hover:brightness-110 touch:min-h-[44px] touch:px-2.5"
              >
                <ProjectIcon slug={p.slug} size={20} eager />
                {using.length < 3 && <span className="pr-1.5">{p.title}</span>}
              </button>
            ))}
          </span>
          {code && (
            <Button look="quiet" glyph="code" onClick={(e) => openApp("vscode", { item: code.path }, e.currentTarget)}>
              See my code
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
