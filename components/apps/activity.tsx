"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { codeFile, LEVELS, projectsUsing, site } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import type { Skill, SkillCategory } from "@/content/types";
import { EmblemTile } from "../icons/app-icons";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, SearchField, Todo } from "../ui/bits";
import { Segments } from "../ui/panes";

type Key = "name" | "category" | "level" | "projects";
type Filter = SkillCategory | "All";

const categories = [...new Set(site.skills.map((s) => s.category))];
const count = (s: Skill) => projectsUsing(s.projects).length;

const compare: Record<Key, (a: Skill, b: Skill) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  category: (a, b) => categories.indexOf(a.category) - categories.indexOf(b.category) || a.name.localeCompare(b.name),
  level: (a, b) => a.level - b.level || count(a) - count(b),
  projects: (a, b) => count(a) - count(b) || a.level - b.level,
};

/** A dense, sortable table with the selected row explained underneath. */
export default function Activity() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: Key; down: boolean }>({ key: "level", down: true });
  const body = useRef<HTMLTableSectionElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);

  const rows = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return site.skills
      .filter((s) => (filter === "All" || s.category === filter) && words.every((word) => `${s.name} ${s.category} ${s.usedFor}`.toLowerCase().includes(word)))
      .sort((a, b) => compare[sort.key](a, b) * (sort.down ? -1 : 1));
  }, [filter, query, sort]);
  const picked = rows.find((s) => s.name === params.item) ?? (compact ? undefined : rows[0]);

  const sortBy = (key: Key) => setSort((s) => ({ key, down: s.key === key ? !s.down : key === "level" || key === "projects" }));

  useEffect(() => setTitle("Activity Monitor"), [setTitle]);
  // Keep a skill opened by link on screen.
  useEffect(() => {
    body.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [params.item, w]);
  useMenus(
    id,
    () => [
      {
        title: "View",
        items: [
          { label: "All Skills", checked: filter === "All", run: () => setFilter("All") },
          ...categories.map((c) => ({ label: c, checked: filter === c, run: () => setFilter(c) })),
          "divider",
          ...(["name", "category", "level", "projects"] as Key[]).map((k) => ({ label: `Sort by ${k === "projects" ? "Project Count" : k[0].toUpperCase() + k.slice(1)}`, checked: sort.key === k, run: () => sortBy(k) })),
        ],
      },
    ],
    [filter, sort],
  );

  const filters = <Segments<Filter> label="Category" value={filter} onChange={setFilter} options={(["All", ...categories] as Filter[]).map((c) => ({ value: c, label: c }))} />;
  const roomy = w >= 800;

  return (
    <div ref={box} className="flex h-full flex-col bg-window">
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center gap-3 pr-3">
        <h2 className={`truncate text-base font-semibold ${roomy ? "sr-only" : "flex-1"}`}>{compact ? "Skills" : "Activity Monitor"}</h2>
        {roomy && <div className="flex-1">{filters}</div>}
        <SearchField value={query} onChange={setQuery} label="Search skills" className="w-[170px] phone:w-[190px]" />
      </div>
      {!roomy && <div className="no-bar flex-none overflow-x-auto px-4 pb-2.5 [&_button]:whitespace-nowrap [&>div]:w-max">{filters}</div>}

      <div className="scroll min-h-0 flex-1 border-t border-line">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Skills, with level and the number of projects that use each one</caption>
          <thead className="sticky top-0 z-10 bg-window-2 text-xs text-label-2 shadow-[inset_0_-1px_0_var(--hairline)]">
            <tr>
              <Head id="name" label="Skill" sort={sort} onSort={sortBy} className="pl-4" />
              {!compact && <Head id="category" label="Category" sort={sort} onSort={sortBy} />}
              <Head id="level" label="Level" sort={sort} onSort={sortBy} className="w-[34%]" />
              <Head id="projects" label="Projects" sort={sort} onSort={sortBy} right className="w-[96px] pr-4" />
            </tr>
          </thead>
          <tbody
            ref={body}
            onKeyDown={(e) => {
              const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
              if (!step || !picked) return;
              e.preventDefault();
              const next = rows[Math.max(0, Math.min(rows.length - 1, rows.indexOf(picked) + step))];
              setParams({ item: next.name });
              body.current?.querySelector<HTMLElement>(`[data-skill="${CSS.escape(next.name)}"]`)?.focus();
            }}
          >
            {rows.map((s) => {
              const on = s === picked;
              const n = count(s);
              return (
                <tr key={s.name} aria-selected={on} onClick={() => setParams({ item: s.name })} className={`${on ? "bg-accent-soft" : "even:bg-[color-mix(in_srgb,var(--fill)_45%,transparent)]"}`}>
                  <th scope="row" className="py-0 pl-4 pr-3 font-medium">
                    <button type="button" data-skill={s.name} className="block min-h-[26px] w-full text-left touch:min-h-[44px]">
                      {s.name}
                    </button>
                  </th>
                  {!compact && <td className="pr-3 text-label-2">{s.category}</td>}
                  <td className="pr-3">
                    <Meter level={s.level} wide={!compact} />
                  </td>
                  <td className="tnum pr-4 text-right">{n || <span className="text-label-3">0</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-8 text-center text-label-2">
            No skill matches &ldquo;{query}&rdquo;{filter === "All" ? "." : ` in ${filter}.`}
          </p>
        )}
      </div>

      <div className={`flex flex-none border-t border-line bg-window-2 ${compact ? "" : "h-[156px]"}`}>
        {picked && <Inspector skill={picked} />}
        {roomy && <Share filter={filter} onPick={setFilter} />}
      </div>
    </div>
  );
}

function Head({ id, label, sort, onSort, right, className = "" }: { id: Key; label: string; sort: { key: Key; down: boolean }; onSort: (key: Key) => void; right?: boolean; className?: string }) {
  const on = sort.key === id;
  const arrow = <Glyph name={sort.down ? "down" : "up"} size={12} className={on ? "" : "invisible"} />;
  return (
    <th scope="col" aria-sort={on ? (sort.down ? "descending" : "ascending") : "none"} className={`p-0 font-medium ${className}`}>
      <button type="button" onClick={() => onSort(id)} className={`flex min-h-[26px] w-full items-center gap-1 touch:min-h-[44px] ${right ? "justify-end" : ""} ${on ? "font-semibold text-label" : ""}`}>
        {right && arrow}
        {label}
        {!right && arrow}
      </button>
    </th>
  );
}

/** Five steps of one color. The word carries the meaning, the bar the speed. */
function Meter({ level, wide }: { level: Skill["level"]; wide?: boolean }) {
  if (!level) return <span className="text-label-3" title="No level given">–<span className="sr-only"> No level given</span></span>;
  return (
    <span className="flex items-center gap-2.5" title={`${LEVELS[level]}, ${level} of 5`}>
      <span aria-hidden="true" className="flex gap-[2px]">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="h-[8px] w-[15px] rounded-[2px]" style={{ background: n <= level ? "var(--accent-text)" : "color-mix(in srgb, var(--accent-text) 17%, var(--window))" }} />
        ))}
      </span>
      <span className={wide ? "text-label-2" : "sr-only"}>{LEVELS[level]}</span>
    </span>
  );
}

function Inspector({ skill: s }: { skill: Skill }) {
  const projects = projectsUsing(s.projects);
  const code = codeFile(s);
  return (
    <section aria-label={`About ${s.name}`} aria-live="polite" className="selectable scroll min-w-0 flex-1 px-4 py-3">
      <div className="flex min-h-[28px] items-center justify-between gap-3">
        <h3 className="text-base font-semibold leading-snug">{s.name}</h3>
        {code && (
          <Button look="quiet" glyph="code" onClick={(e) => openApp("vscode", { item: code.path }, e.currentTarget)}>
            Open in VS Code
          </Button>
        )}
      </div>
      <p className="max-w-[60ch] text-label-2">{s.usedFor || <Todo file="content/skills.ts">What you use it for, in one line</Todo>}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {projects.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={(e) => openApp("safari", { project: p.slug }, e.currentTarget)}
            className="flex min-h-[28px] items-center gap-1.5 rounded-[6px] bg-control pl-1 pr-2.5 font-medium shadow-control hover:brightness-[0.98] dark:hover:brightness-110 touch:min-h-[44px]"
          >
            <EmblemTile emblem={p.emblem} color={p.color.base} size={20} />
            {p.title}
          </button>
        ))}
      </div>
    </section>
  );
}

/** How the list divides. Each bar is also a filter. */
function Share({ filter, onPick }: { filter: Filter; onPick: (f: Filter) => void }) {
  const sizes = categories.map((c) => ({ c, n: site.skills.filter((s) => s.category === c).length }));
  const most = Math.max(...sizes.map((s) => s.n));
  return (
    <section aria-label="Skills in each category" className="w-[330px] flex-none border-l border-line px-4 py-3">
      <h3 className="mb-0.5 text-xs font-semibold text-label-2">Skills in each category</h3>
      {sizes.map(({ c, n }) => (
        <button key={c} type="button" aria-pressed={filter === c} onClick={() => onPick(filter === c ? "All" : c)} className="group flex h-[24px] w-full items-center gap-2 rounded-[4px] text-left text-xs">
          <span className={`w-[104px] flex-none truncate ${filter === c ? "font-semibold" : ""}`}>{c}</span>
          <span aria-hidden="true" className="h-[10px] flex-1">
            <span
              className="block h-full rounded-r-[4px] group-hover:brightness-110"
              style={{ width: `${(n / most) * 100}%`, background: filter === "All" || filter === c ? "var(--accent-text)" : "color-mix(in srgb, var(--accent-text) 38%, var(--window-2))" }}
            />
          </span>
          <span className="tnum w-[18px] flex-none text-right">{n}</span>
        </button>
      ))}
    </section>
  );
}
