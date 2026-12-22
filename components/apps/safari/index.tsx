"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { copyText } from "@/lib/actions";
import { projectBySlug, site } from "@/lib/content";
import { useTrail } from "@/lib/hooks";
import { appPath, parseLink } from "@/lib/links";
import { useMenus } from "@/lib/store/ui";
import type { Project } from "@/content/types";
import { EmblemTile } from "../../icons/app-icons";
import { Glyph } from "../../icons/glyphs";
import { useWindow } from "../../system/window-context";
import { Button, ToolButton } from "../../ui/bits";
import { Lightbox } from "../../ui/lightbox";
import { Act, Away, type PageProps } from "./kit";
import { FirstPortfolioPage } from "./pages/first";
import { NewPortfolioPage } from "./pages/new";
import { PlainPage } from "./pages/plain";
import { RestockSensePage } from "./pages/restocksense";
import { SafeTrackPage } from "./pages/safetrack";
import { WatchPage } from "./pages/watch";
import { StartPage } from "./start";

const START = "Start Page";
const pages: Record<string, ComponentType<PageProps>> = {
  safetrack: SafeTrackPage,
  "safetrack-watch": WatchPage,
  restocksense: RestockSensePage,
  "first-portfolio": FirstPortfolioPage,
  "new-portfolio": NewPortfolioPage,
};

/** True for a color dark enough to need white text on it. */
const isDark = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.3 + g * 0.59 + b * 0.11 < 140;
};

export default function Safari() {
  const { id, params, setParams, setTitle, shell } = useWindow();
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
  const Page = pages[slug] ?? PlainPage;
  /** The top of the window takes on the color of the page, as Safari's does. */
  const tint = !phone && project && isDark(project.color.base) ? project.color.base : "";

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
  useEffect(() => {
    if (project?.live) wake(project.live);
  }, [project]);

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
    <div data-drag={phone ? undefined : true} className={`flex h-[52px] flex-none items-center gap-1.5 ${phone ? "border-t border-line px-2" : "lights-gap pr-3"}`}>
      <div className={phone ? "contents" : "flex rounded-full bg-fill p-[2px]"}>
        <ToolButton glyph="left" label="Back" disabled={!canBack} onClick={back} />
        <ToolButton glyph="right" label="Forward" disabled={!canForward} onClick={forward} />
      </div>
      <div className="flex min-w-0 flex-1 justify-center px-1">
        <AddressField address={address} title={live ? address : project?.title ?? (slug ? "Page not found" : START)} up={phone} go={go} />
      </div>
      <div className={phone ? "contents" : "flex rounded-full bg-fill p-[2px]"}>
        {live && <ToolButton glyph="reload" label="Reload the live site" onClick={() => setRound((n) => n + 1)} />}
        {live && <ToolButton glyph="external" label={`Open ${address} in a new tab`} onClick={() => window.open(live, "_blank", "noreferrer")} />}
        <CopyLink copy={copy} />
        <ToolButton glyph="grid" label={START} active={!slug} onClick={() => go("")} />
      </div>
    </div>
  );

  return (
    <div className="relative flex h-full flex-col bg-window-2">
      {phone ? null : (
        <div data-theme={tint ? "dark" : undefined} className="relative z-10 flex-none bg-[var(--top)] text-label transition-colors duration-500" style={{ "--top": tint || "var(--window-2)" } as CSSProperties}>
          {bar}
          <div role="tablist" aria-label="Projects" className="no-bar mx-2.5 mb-2 flex h-[34px] items-stretch gap-[3px] overflow-x-auto rounded-full bg-fill p-[3px] text-xs tablet:h-[46px]">
            <Tab active={!slug} onOpen={() => go("")} label={START} icon={<Glyph name="star" size={13} />} small />
            {tabs.map((p) => (
              <Tab key={p.slug} active={p.slug === slug} onOpen={() => go(p.slug)} onClose={() => closeTab(p.slug)} label={p.title} icon={<EmblemTile emblem={p.emblem} color={p.color.base} size={17} />} />
            ))}
          </div>
        </div>
      )}
      <div ref={page} role={phone ? undefined : "tabpanel"} aria-label={project?.title ?? START} tabIndex={-1} className={`selectable min-h-0 flex-1 bg-window outline-none ${live ? "overflow-hidden" : "scroll"}`}>
        {project && live ? (
          <LiveSite key={live + round} project={project} back={() => go(slug)} />
        ) : project ? (
          <Page key={project.slug} project={project} go={go} zoom={setZoomed} viewing={zoomed !== null} />
        ) : slug ? (
          <Missing go={go} />
        ) : (
          <StartPage go={go} />
        )}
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

function Tab({ active, label, icon, onOpen, onClose, small }: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onOpen: () => void;
  onClose?: () => void;
  /** Only the icon on tablets, to leave room for the project names. */
  small?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);
  return (
    <div ref={ref} className={`group relative flex min-w-[118px] flex-1 rounded-full transition-colors duration-200 tablet:min-w-[150px] ${small ? "tablet:min-w-[52px] tablet:flex-none" : ""} ${active ? "bg-window shadow-[0_1px_4px_rgb(0_0_0/.16)] dark:bg-white/18" : "hover:bg-fill"}`}>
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
        className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-6 outline-offset-[-3px] tablet:px-3 ${active ? "font-semibold" : "text-label-2"}`}
      >
        {icon}
        <span className={`truncate ${small ? "tablet:sr-only" : ""}`}>{label}</span>
      </button>
      {onClose && (
        <button type="button" tabIndex={-1} aria-hidden="true" title={`Close ${label}`} onClick={onClose} className="absolute left-[6px] top-1/2 grid size-[17px] -translate-y-1/2 place-items-center rounded-full text-label-2 opacity-0 hover:bg-fill-2 group-focus-within:opacity-100 group-hover:opacity-100 tablet:hidden">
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
    <div className="relative w-full max-w-[500px]">
      <label className="flex h-[32px] items-center gap-1.5 rounded-full bg-fill px-3.5 transition-colors focus-within:bg-window focus-within:ring-2 focus-within:ring-accent-text phone:h-[42px] tablet:h-[40px]">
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
        <ul id={list} role="listbox" aria-label="Projects" className={`shadow-menu absolute inset-x-0 z-20 max-h-[300px] overflow-auto rounded-[20px] bg-window p-2 ${up ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+6px)]"}`}>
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
              className="flex min-h-[42px] items-center gap-3 rounded-[13px] px-2.5 aria-selected:bg-accent aria-selected:text-white phone:min-h-[50px]"
            >
              <EmblemTile emblem={p.emblem} color={p.color.base} size={26} />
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
  const [state, setState] = useState<"waking" | "opening" | "up" | "down">("waking");
  const [slow, setSlow] = useState(false);
  const host = p.live.replace(/^https?:\/\//, "");
  useEffect(() => {
    let left = false;
    const begin = Date.now();
    const knock = async () => {
      while (!left) {
        const up = await fetch(`/api/awake?project=${p.slug}`).then((r) => r.json()).then((d) => d.up === true).catch(() => false);
        if (left) return;
        if (up) return setState("opening");
        const waited = Date.now() - begin;
        if (waited > 12_000) setSlow(true);
        if (waited > 75_000) return setState("down");
        await new Promise((done) => window.setTimeout(done, 1200));
      }
    };
    void knock();
    return () => {
      left = true;
    };
  }, [p.slug]);
  return (
    <div className="relative h-full" style={{ background: p.color.base }}>
      {(state === "opening" || state === "up") && (
        <iframe
          src={p.live}
          title={`${p.title}, the live website`}
          onLoad={() => setState("up")}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          className={`absolute inset-0 size-full border-0 bg-white transition-opacity duration-300 ${state === "up" ? "" : "opacity-0"}`}
        />
      )}
      {/* The first click on a window in the back brings it forward, as anywhere else. */}
      {state === "up" && !active && shell !== "phone" && <div className="absolute inset-0" />}
      {state !== "up" && (
        <div role="status" className="absolute inset-0 grid place-items-center p-8 text-center" style={{ color: p.color.ink }}>
          <div className="max-w-[400px]">
            <span className={`mx-auto block w-fit ${state === "down" ? "" : "waking"}`}><EmblemTile emblem={p.emblem} color={p.color.base} size={92} /></span>
            <h2 className="mt-5 text-[26px] font-bold leading-[1.1] tracking-[-0.03em]">{state === "down" ? "It did not wake up" : slow ? "Still waking up" : `Opening ${host}`}</h2>
            <p className="mt-2 text-base opacity-90">{state === "down" ? "The server gave no answer for over a minute. A new tab may have more luck." : "The server sleeps when nobody is using it, so the first visit can take about 15 seconds."}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Away href={p.live}>Open in a new tab</Away>
              <Act look="ghost" onClick={back}>Back to the project</Act>
            </div>
          </div>
        </div>
      )}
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
