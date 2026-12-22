"use client";

import { useEffect, useId, useRef, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import { projectBySlug, site, SHOW_TODO, stackOf } from "@/lib/content";
import { useTrail } from "@/lib/hooks";
import { appPath, parseLink } from "@/lib/links";
import { useMenus } from "@/lib/store/ui";
import type { Project } from "@/content/types";
import { figures } from "../figures";
import { EmblemTile } from "../icons/app-icons";
import { Glyph } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, LinkButton, Todo, ToolButton } from "../ui/bits";
import { Lightbox, Thumb } from "../ui/lightbox";
import { Names } from "../ui/names";

const FILE = "content/projects.ts";
const START = "Start Page";

export default function Safari() {
  const { id, params, setParams, setTitle, shell, compact } = useWindow();
  const slug = params.project ?? "";
  const project = projectBySlug(slug);
  const live = params.view === "live" && project?.live ? project.live : "";
  const here = live ? `${slug}#live` : slug;
  const [round, setRound] = useState(0);
  const [closed, setClosed] = useState<string[]>([]);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const phone = shell === "phone";
  const tabs = site.projects.filter((p) => p.slug === slug || !closed.includes(p.slug));
  const link = window.location.host + appPath("safari", slug ? { project: slug, view: live ? "live" : undefined } : {});
  const address = live ? live.replace(/^https?:\/\//, "") : link;

  const show = (next: string) => {
    const [to, view] = next.split("#");
    setParams(to ? { project: to, ...(view ? { view } : {}) } : {});
  };
  const go = (next: string) => {
    setClosed((list) => list.filter((each) => each !== next.split("#")[0]));
    show(next);
  };
  const { canBack, canForward, back, forward } = useTrail(here, show);
  const copy = () => void copyText(`${window.location.protocol}//${link}`);

  useEffect(() => setTitle(project ? (live ? `${project.title}, live` : project.title) : START), [project, live, setTitle]);
  useEffect(() => {
    page.current?.scrollTo({ top: 0 });
  }, [here]);

  useMenus(
    id,
    () => [
      { title: "File", items: [{ label: START, run: () => go("") }, { label: "Copy Link to Page", run: copy }] },
      {
        title: "History",
        items: [
          { label: "Back", disabled: !canBack, run: back },
          { label: "Forward", disabled: !canForward, run: forward },
        ],
      },
      {
        title: "Projects",
        items: site.projects.map((p) => ({ label: p.title, checked: p.slug === slug, run: () => go(p.slug) })),
      },
    ],
    [slug, canBack, canForward],
  );

  const closeTab = (which: string) => {
    const at = tabs.findIndex((p) => p.slug === which);
    setClosed((list) => [...list, which]);
    if (which === slug) setParams(tabs[at + 1] ? { project: tabs[at + 1].slug } : tabs[at - 1] ? { project: tabs[at - 1].slug } : {});
  };

  const bar = (
    <div data-drag={phone ? undefined : true} className={`flex h-[52px] flex-none items-center gap-1 ${phone ? "border-t border-line px-2" : "lights-gap pr-3"}`}>
      <ToolButton glyph="left" label="Back" disabled={!canBack} onClick={back} />
      <ToolButton glyph="right" label="Forward" disabled={!canForward} onClick={forward} />
      <div className="flex min-w-0 flex-1 justify-center px-1">
        <AddressField address={address} title={live ? address : project?.title ?? (slug ? "Page not found" : START)} up={phone} go={go} />
      </div>
      {live && <ToolButton glyph="reload" label="Reload the live site" onClick={() => setRound((n) => n + 1)} />}
      {live && <ToolButton glyph="external" label={`Open ${address} in a new tab`} onClick={() => window.open(live, "_blank", "noreferrer")} />}
      <CopyLink copy={copy} />
      <ToolButton glyph="grid" label={START} active={!slug} onClick={() => go("")} />
    </div>
  );

  return (
    <div className="relative flex h-full flex-col bg-window-2">
      {!phone && bar}
      {!phone && (
        <div role="tablist" aria-label="Case studies" className="no-bar flex h-[34px] flex-none items-stretch overflow-x-auto border-y border-line text-xs tablet:h-[44px]">
          <Tab active={!slug} onOpen={() => go("")} label={START} icon={<Glyph name="star" size={13} />} compact={compact} small />
          {tabs.map((p) => (
            <Tab
              key={p.slug}
              active={p.slug === slug}
              onOpen={() => go(p.slug)}
              onClose={() => closeTab(p.slug)}
              label={p.title}
              icon={<EmblemTile emblem={p.emblem} color={p.color.base} size={15} />}
              compact={compact}
            />
          ))}
        </div>
      )}
      <div ref={page} role={phone ? undefined : "tabpanel"} aria-label={project?.title ?? START} tabIndex={-1} className={`selectable min-h-0 flex-1 bg-window outline-none ${live ? "overflow-hidden" : "scroll"}`}>
        {project && live ? <LiveSite key={live + round} project={project} back={() => go(slug)} /> : project ? <CaseStudy key={project.slug} project={project} go={go} zoom={setZoomed} viewing={zoomed !== null} /> : slug ? <Missing go={go} /> : <StartPage go={go} />}
      </div>
      {phone && bar}
      {project && <Lightbox pictures={project.images} at={zoomed} group={project.slug} onChange={setZoomed} />}
    </div>
  );
}

function CopyLink({ copy }: { copy: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <ToolButton
      glyph={done ? "check" : "share"}
      label={done ? "Link copied" : "Copy link to this page"}
      onClick={() => {
        copy();
        setDone(true);
        window.setTimeout(() => setDone(false), 1600);
      }}
    />
  );
}

function Tab({
  active, label, icon, onOpen, onClose, compact, small,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onOpen: () => void;
  onClose?: () => void;
  compact: boolean;
  /** Only the icon on tablets, to leave room for the project names. */
  small?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);
  return (
    <div ref={ref} className={`group relative flex min-w-0 border-r border-line last:border-r-0 ${compact ? "flex-none" : small ? "flex-1 tablet:flex-none tablet:px-2" : "flex-1"} ${active ? "bg-window" : "hover:bg-fill"}`}>
      <button
        type="button"
        role="tab"
        aria-selected={active}
        aria-keyshortcuts={onClose ? "Delete" : undefined}
        tabIndex={active ? 0 : -1}
        onClick={onOpen}
        onKeyDown={(e) => {
          const all = [...(e.currentTarget.closest("[role=tablist]")?.querySelectorAll<HTMLElement>("[role=tab]") ?? [])];
          const at = all.indexOf(e.currentTarget);
          const to = e.key === "ArrowRight" ? all[at + 1] : e.key === "ArrowLeft" ? all[at - 1] : null;
          if (e.key === "Delete" && onClose) onClose();
          else if (to) {
            to.focus();
            to.click();
          }
        }}
        className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 px-6 outline-offset-[-3px] tablet:px-2 ${active ? "font-medium" : "text-label-2"}`}
      >
        {icon}
        <span className={`truncate ${small ? "tablet:sr-only" : ""}`}>{label}</span>
      </button>
      {onClose && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          title={`Close ${label}`}
          onClick={onClose}
          className="absolute left-[5px] top-1/2 grid size-[16px] -translate-y-1/2 place-items-center rounded-[4px] text-label-2 opacity-0 hover:bg-fill-2 group-focus-within:opacity-100 group-hover:opacity-100 tablet:hidden"
        >
          <Glyph name="close" size={9} />
        </button>
      )}
    </div>
  );
}

/** A real address field: it shows this page's link and finds projects by name. */
function AddressField({ address, title, up, go }: { address: string; title: string; up: boolean; go: (slug: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const list = useId();
  const input = useRef<HTMLInputElement>(null);
  const editing = draft !== null;
  const typed = editing && draft !== address ? draft.trim().toLowerCase() : "";
  const matches = site.projects.filter((p) => !typed || `${p.title} ${p.tagline} ${p.stack.join(" ")}`.toLowerCase().includes(typed));
  const at = Math.min(cursor, Math.max(0, matches.length - 1));

  const finish = (slug?: string) => {
    setDraft(null);
    setCursor(0);
    input.current?.blur();
    if (slug !== undefined) go(slug);
  };

  return (
    <div className="relative w-full max-w-[460px]">
      <label className="flex h-[30px] items-center gap-1.5 rounded-[7px] bg-fill px-2.5 focus-within:bg-window focus-within:ring-2 focus-within:ring-accent-text phone:h-[42px] tablet:h-[40px]">
        <Glyph name={editing ? "search" : "lock"} size={12} className="text-label-2" />
        <input
          ref={input}
          role="combobox"
          aria-label="Address. Type a project name to find it."
          aria-expanded={editing}
          aria-controls={list}
          aria-activedescendant={editing && matches[at] ? `${list}-${at}` : undefined}
          value={editing ? draft : title}
          spellCheck={false}
          onFocus={(e) => {
            setDraft(address);
            const field = e.currentTarget;
            requestAnimationFrame(() => field.select());
          }}
          onChange={(e) => {
            setDraft(e.target.value);
            setCursor(0);
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setCursor(Math.min(matches.length - 1, at + 1));
            else if (e.key === "ArrowUp") setCursor(Math.max(0, at - 1));
            else if (e.key === "Escape") finish();
            else if (e.key === "Enter") {
              const link = parseLink(draft?.split("?")[1] ?? "", () => true);
              if (link?.app === "safari") finish(link.params.project ?? "");
              else if (matches[at]) finish(matches[at].slug);
            } else return;
            e.preventDefault();
            e.stopPropagation();
          }}
          className={`selectable w-full min-w-0 bg-transparent outline-none ${editing ? "" : "text-center"}`}
        />
      </label>
      {editing && (
        <ul id={list} role="listbox" aria-label="Projects" className={`shadow-menu absolute inset-x-0 z-20 max-h-[280px] overflow-auto rounded-[10px] bg-window p-1.5 ${up ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+6px)]"}`}>
          {matches.map((p, i) => (
            <li
              key={p.slug}
              id={`${list}-${i}`}
              role="option"
              aria-selected={i === at}
              onPointerDown={(e) => {
                e.preventDefault();
                finish(p.slug);
              }}
              onPointerEnter={() => setCursor(i)}
              className="flex min-h-[36px] items-center gap-2.5 rounded-[6px] px-2 aria-selected:bg-accent aria-selected:text-white phone:min-h-[50px]"
            >
              <EmblemTile emblem={p.emblem} color={p.color.base} size={20} />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">{p.title}</span> <span className="opacity-80">{p.tagline}</span>
              </span>
            </li>
          ))}
          {!matches.length && <li className="px-2 py-2 text-label-2">No project matches that.</li>}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- live site */

const woken = new Set<string>();
/** Free hosting falls asleep. Knocking early means the site is up by the time someone asks for it. */
function wake(url: string) {
  if (woken.has(url)) return;
  woken.add(url);
  void fetch(url, { mode: "no-cors", cache: "no-store" }).catch(() => woken.delete(url));
}

/** The project's real website, running inside this window. */
function LiveSite({ project: p, back }: { project: Project; back: () => void }) {
  const { active, shell } = useWindow();
  const [up, setUp] = useState(false);
  const [slow, setSlow] = useState(false);
  const host = p.live.replace(/^https?:\/\//, "");
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 24_000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="relative h-full" style={{ background: p.color.base }}>
      <iframe
        src={p.live}
        title={`${p.title}, the live website`}
        onLoad={() => setUp(true)}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        className={`absolute inset-0 size-full border-0 bg-white transition-opacity duration-300 ${up ? "" : "opacity-0"}`}
      />
      {/* The first click on a window in the back brings it forward, as anywhere else. */}
      {up && !active && shell !== "phone" && <div className="absolute inset-0" />}
      {!up && (
        <div role="status" className="absolute inset-0 grid place-items-center p-8 text-center" style={{ color: p.color.ink }}>
          <div className="max-w-[380px]">
            <span className="waking mx-auto block w-fit"><EmblemTile emblem={p.emblem} color="rgb(255 255 255 / .16)" size={76} /></span>
            <h2 className="mt-5 text-xl font-semibold tracking-[-0.012em]">{slow ? "Still waking up" : `Opening ${host}`}</h2>
            <p className="mt-1.5 text-base opacity-90">The server sleeps when nobody is using it, so the first visit can take about 15 seconds.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <HeaderLink href={p.live} color={p.color.base}>Open in a new tab</HeaderLink>
              <button type="button" onClick={back} className="min-h-[34px] rounded-[8px] px-3.5 text-sm font-semibold ring-1 ring-white/50 outline-white hover:bg-white/12 phone:min-h-[46px] tablet:min-h-[44px]">Back to the case study</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- start page */

function StartPage({ go }: { go: (slug: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const [lead, ...rest] = site.projects;
  const github = site.profile.socials.find((s) => s.label === "GitHub");
  if (!lead) return <p className="p-8"><Todo file={FILE}>Add a project</Todo></p>;
  return (
    <div ref={box} className="mx-auto max-w-[940px] px-6 pb-10 pt-8 phone:px-4 phone:pt-4">
      <h2 className="text-2xl font-semibold tracking-[-0.015em]">Favorites</h2>
      <div className={`mt-4 grid gap-6 ${w > 680 ? "grid-cols-[1.08fr_1fr]" : ""}`}>
        <button
          type="button"
          onClick={() => go(lead.slug)}
          className="group flex min-h-[320px] flex-col rounded-[16px] p-6 text-left outline-offset-4"
          style={{ background: lead.color.base, color: lead.color.ink }}
        >
          <EmblemTile emblem={lead.emblem} color="rgb(255 255 255 / .16)" size={64} />
          <span className="mt-auto block pt-8 text-3xl font-semibold tracking-[-0.02em]">{lead.title}</span>
          <span className="mt-1 block text-lg opacity-90">{lead.tagline}</span>
          <span className="mt-3 block max-w-[42ch] text-base opacity-90">{lead.problem}</span>
          <span className="mt-4 inline-flex items-center gap-1 text-base font-semibold underline-offset-4 group-hover:underline">Read the case study</span>
        </button>
        <ul className="flex flex-col justify-between">
          {rest.map((p) => (
            <li key={p.slug} className="border-b border-line last:border-b-0">
              <button type="button" onClick={() => go(p.slug)} className="group flex w-full items-center gap-4 rounded-[10px] px-2 py-3.5 text-left hover:bg-fill">
                <EmblemTile emblem={p.emblem} color={p.color.base} size={48} />
                <span className="min-w-0">
                  <span className="block text-base font-semibold">{p.title}</span>
                  <span className="block text-label-2">{p.tagline}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-9 flex flex-wrap items-center gap-2 border-t border-line pt-5">
        <span className="mr-1 text-label-2">Elsewhere</span>
        {github && <LinkButton href={github.url}>GitHub</LinkButton>}
        <Button onClick={(e) => openApp("contacts", undefined, e.currentTarget)}>Contact card</Button>
        <LinkButton href="/simple">Everything on one page</LinkButton>
      </div>
    </div>
  );
}

function Missing({ go }: { go: (slug: string) => void }) {
  return (
    <div className="mx-auto max-w-[460px] px-6 pt-20 text-center">
      <h2 className="text-xl font-semibold">There is no project at this address</h2>
      <p className="mt-2 text-base text-label-2">The link may be old or mistyped. These are the ones that exist:</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {site.projects.map((p) => (
          <li key={p.slug}>
            <Button onClick={() => go(p.slug)}>{p.title}</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------- case study */

function CaseStudy({ project: p, go, zoom, viewing }: { project: Project; go: (slug: string) => void; zoom: (at: number) => void; viewing: boolean }) {
  const box = useRef<HTMLElement>(null);
  const { w } = useSize(box);
  const wide = w >= 700;
  const Demo = figures[p.slug];
  const stack = stackOf(p.slug);
  const next = site.projects[(site.projects.indexOf(p) + 1) % site.projects.length];
  const leadImage = !p.video && !Demo ? p.images[0] : undefined;
  const gallery = leadImage ? p.images.slice(1) : p.images;

  const lead = p.video ? (
    <video src={p.video} controls playsInline preload="metadata" className="w-full rounded-[12px] bg-black shadow-[0_18px_40px_-20px_rgb(0_0_0/.6)]" aria-label={`${p.title} demo video`} />
  ) : Demo ? (
    <Demo />
  ) : leadImage ? (
    <figure>
      <div className="rounded-[10px] shadow-[0_20px_44px_-20px_rgb(0_0_0/.7)]">
        <Thumb eager viewing={viewing} picture={leadImage} group={p.slug} onOpen={() => zoom(0)} sizes="(min-width: 780px) 520px, 92vw" rounded={10} />
      </div>
    </figure>
  ) : null;

  const pad = wide ? "px-10" : "px-6 phone:px-5";
  useEffect(() => {
    if (p.live) wake(p.live);
  }, [p.live]);

  return (
    <article ref={box}>
      <header style={{ background: p.color.base, color: p.color.ink }}>
        <div className={`mx-auto max-w-[1080px] ${pad} ${wide ? `grid items-center gap-10 pt-10 ${lead ? "grid-cols-[1fr_minmax(0,min(400px,48%))] pb-0" : "pb-12"}` : "pb-7 pt-7"}`}>
          <div className={wide && lead ? "pb-12" : ""}>
            <h2 className={`font-semibold leading-[1.04] tracking-[-0.03em] ${wide ? "text-[52px]" : "text-[38px]"}`}>{p.title}</h2>
            <p className="mt-2 max-w-[30ch] text-xl opacity-95">{p.tagline}</p>
            <dl className="mt-6 grid max-w-[460px] grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-base">
              <Fact label="Role" value={p.role} />
              <Fact label="Year" value={p.year} />
              <Fact label="Built with" value={p.stack.join(", ")} />
            </dl>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {p.live && (
                <button type="button" onClick={() => go(`${p.slug}#live`)} className="inline-flex min-h-[34px] items-center gap-2 rounded-[8px] bg-white px-3.5 text-sm font-semibold outline-white hover:bg-white/90 phone:min-h-[46px] tablet:min-h-[44px]" style={{ color: p.color.base }}>
                  <span aria-hidden="true" className="live-dot" />
                  Use the live site
                </button>
              )}
              {p.live && <HeaderLink href={p.live} color={p.color.base} quiet>Open in a new tab</HeaderLink>}
              {p.code && <HeaderLink href={p.code} color={p.color.base} quiet={Boolean(p.live)}>Read the code</HeaderLink>}
            </div>
          </div>
          {lead && <div className={wide ? "-mb-10 self-end" : "mt-7 max-w-[460px]"}>{lead}</div>}
        </div>
      </header>

      <div className={`mx-auto max-w-[1080px] ${pad} ${wide && lead ? "pt-[72px]" : "pt-9"}`}>
        {SHOW_TODO && (!p.live || !p.video) && (
          <p className="mb-7 flex flex-wrap gap-2 text-xs">
            {!p.live && <Todo file={FILE}>Live site link, if there is one</Todo>}
            {!p.video && <Todo file={FILE}>Demo video, if there is one</Todo>}
          </p>
        )}

        <div className={wide ? "grid grid-cols-2 gap-12" : "space-y-7"}>
          <section>
            <h3 className="text-label-2">The problem</h3>
            <p className="mt-1.5 text-xl font-medium leading-[1.36] tracking-[-0.012em]">{p.problem}</p>
          </section>
          <section>
            <h3 className="text-label-2">What came out of it</h3>
            <p className="mt-1.5 text-xl leading-[1.36] tracking-[-0.012em]">{p.outcome}</p>
          </section>
        </div>

        {p.video && Demo && (
          <section className="mt-12 max-w-[440px]">
            <h3 className="mb-3 text-xl font-semibold">Try it</h3>
            <Demo />
          </section>
        )}

        {p.flow.length > 0 && (
          <section className="mt-12">
            <h3 className="text-xl font-semibold tracking-[-0.012em]">How it works</h3>
            <ol className={`mt-5 ${wide ? "grid gap-6" : "space-y-5"}`} style={wide ? { gridTemplateColumns: `repeat(${p.flow.length}, 1fr)` } : undefined}>
              {p.flow.map(({ step, detail }, i) => (
                <li key={step} className={`relative ${wide ? "" : "grid grid-cols-[28px_1fr] gap-x-3"}`}>
                  {i < p.flow.length - 1 && <span aria-hidden="true" className={`absolute bg-line-2 ${wide ? "left-[38px] right-[-14px] top-[13px] h-px" : "bottom-[-14px] left-[13px] top-[34px] w-px"}`} />}
                  <span aria-hidden="true" className="tnum grid size-[27px] place-items-center rounded-full text-xs font-semibold text-white" style={{ background: p.color.base }}>
                    {i + 1}
                  </span>
                  <div className={wide ? "mt-3" : ""}>
                    <h4 className="text-base font-semibold leading-snug">{step}</h4>
                    <p className="mt-0.5 text-base leading-[1.45] text-label-2">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.sections.map((s) => (
          <section key={s.heading} className={`mt-12 border-t border-line pt-6 ${wide ? "grid grid-cols-[1fr_1.7fr] gap-10" : ""}`}>
            <h3 className="text-xl font-semibold leading-snug tracking-[-0.012em]">{s.heading}</h3>
            <p className="mt-2 max-w-[62ch] text-base">{s.body}</p>
          </section>
        ))}

        {stack.length > 0 && (
          <section className={`mt-12 border-t border-line pt-6 ${wide ? "grid grid-cols-[1fr_1.7fr] gap-10" : ""}`}>
            <h3 className="text-xl font-semibold leading-snug tracking-[-0.012em]">Tech stack</h3>
            <div className="mt-2 max-w-[62ch] text-base">
              <dl className="space-y-3">
                {stack.map(({ category, skills }) => (
                  <div key={category} className={wide ? "grid grid-cols-[176px_1fr] gap-x-5" : ""}>
                    <dt className="text-label-2">{category}</dt>
                    <dd>
                      <Names list={skills} />
                    </dd>
                  </div>
                ))}
              </dl>
              <Button className="mt-5" glyph="list" onClick={(e) => openApp("activity", { project: p.slug }, e.currentTarget)}>
                See what each one does
              </Button>
            </div>
          </section>
        )}

        {gallery.length > 0 && (
          <section className="mt-12 border-t border-line pt-6">
            <h3 className="text-xl font-semibold tracking-[-0.012em]">Screens</h3>
            <div className={`mt-5 ${wide ? "flex items-start gap-6" : "space-y-7"}`}>
              {gallery.map((image) => (
                <figure key={image.src} style={wide ? { flex: `${image.width / image.height} 1 0` } : { maxWidth: image.height > image.width ? 260 : undefined }}>
                  <Thumb viewing={viewing} picture={image} group={p.slug} onOpen={() => zoom(p.images.indexOf(image))} sizes="(min-width: 780px) 560px, 92vw" className="shadow-[0_0_0_1px_var(--hairline)] [border-radius:8px]" />
                  <figcaption className="mt-2 text-label-2">{image.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className={`mx-auto mt-12 flex max-w-[1080px] flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-line py-6 ${pad}`}>
        <button type="button" onClick={() => go(next.slug)} className="group flex items-center gap-3 rounded-[10px] text-left">
          <EmblemTile emblem={next.emblem} color={next.color.base} size={44} />
          <span>
            <span className="block text-label-2">Next project</span>
            <span className="block text-lg font-semibold leading-tight group-hover:underline">{next.title}</span>
          </span>
        </button>
        <Button look="primary" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>
          Write to {site.profile.firstName}
        </Button>
      </footer>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <>
      <dt className="opacity-80">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </>
  );
}

function HeaderLink({ href, color, quiet, children }: { href: string; color: string; quiet?: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[8px] px-3.5 text-sm font-semibold outline-white phone:min-h-[46px] tablet:min-h-[44px] ${quiet ? "text-white ring-1 ring-white/50 hover:bg-white/12" : "bg-white hover:bg-white/90"}`}
      style={quiet ? undefined : { color }}
    >
      {children}
      <Glyph name="external" size={13} />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
