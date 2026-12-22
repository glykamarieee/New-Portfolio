"use client";

import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { launchable } from "@/lib/apps";
import { projectBySlug, site } from "@/lib/content";
import { useCalm, useViewport } from "@/lib/hooks";
import { catalog, search, type Entry } from "@/lib/search";
import { useUI } from "@/lib/store/ui";
import { preload } from "../apps";
import { AppIcon, FileIcon, FolderIcon } from "../icons/app-icons";
import { Glyph } from "../icons/glyphs";
import { Menu } from "../ui/menu";

export function Overlays() {
  const overlay = useUI((s) => s.overlay);
  return (
    <>
      <AnimatePresence>{overlay === "launchpad" && <Launchpad key="launchpad" />}</AnimatePresence>
      <AnimatePresence>{overlay === "spotlight" && <Spotlight key="spotlight" />}</AnimatePresence>
      <ContextMenu />
    </>
  );
}

const leave = () => useUI.getState().setOverlay(null);

/** Hands keyboard focus back to whatever had it before an overlay opened. */
function useReturnFocus() {
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    return () => {
      requestAnimationFrame(() => {
        if (document.activeElement === document.body && before?.isConnected) before.focus({ preventScroll: true });
      });
    };
  }, []);
}

/* -------------------------------------------------------------- launchpad */

function Launchpad() {
  const calm = useCalm();
  const { w: vw, h: vh } = useViewport();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  /** The highlight only appears once the keyboard is in use. */
  const [keys, setKeys] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  useReturnFocus();

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? launchable.filter((a) => `${a.name} ${a.keywords} ${a.about}`.toLowerCase().includes(q)) : launchable;
  }, [query]);
  const columns = vw < 900 ? 5 : 7;
  const rows = Math.ceil(launchable.length / columns);
  const icon = Math.round(Math.min(84, (vh - 260) / rows - 44, vw / columns - 46));
  const cursor = Math.min(at, shown.length - 1);

  const launch = (i: number, from?: Element | null) => {
    const app = shown[i];
    if (app) openApp(app.id, undefined, from ?? grid.current?.children[i]?.querySelector("svg"));
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Launchpad"
      className="absolute inset-0 z-[450] flex flex-col items-center bg-[color-mix(in_srgb,var(--paper)_52%,transparent)] pt-[clamp(48px,8vh,84px)] backdrop-blur-[34px] backdrop-saturate-150"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={leave}
      onKeyDown={(e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[e.key];
        if (step) {
          e.preventDefault();
          setKeys(true);
          setAt(keys || query ? Math.min(shown.length - 1, Math.max(0, cursor + step)) : 0);
        } else if (e.key === "Enter") {
          e.preventDefault();
          launch(cursor);
        }
      }}
    >
      <label onClick={(e) => e.stopPropagation()} className="flex h-[32px] w-[244px] items-center gap-2 rounded-[8px] bg-fill px-2.5 text-label-2 shadow-[inset_0_0_0_0.5px_var(--hairline-2)] focus-within:shadow-[inset_0_0_0_1.5px_var(--accent-text)]">
        <Glyph name="search" size={14} />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          placeholder="Search apps"
          aria-label="Search apps"
          role="combobox"
          aria-expanded="true"
          aria-controls="launchpad-grid"
          aria-activedescendant={shown[cursor] ? `launch-${shown[cursor].id}` : undefined}
          className="selectable w-full bg-transparent text-label outline-none placeholder:text-label-2"
        />
      </label>
      <motion.div
        ref={grid}
        id="launchpad-grid"
        role="listbox"
        aria-label="Apps"
        className="mt-[clamp(24px,5vh,52px)] grid w-full max-w-[1120px] justify-items-center px-8"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, rowGap: "clamp(12px, 2.6vh, 30px)" }}
        initial={calm ? false : { scale: 1.14 }}
        animate={{ scale: 1 }}
        exit={calm ? undefined : { scale: 1.08 }}
        transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}
      >
        {shown.map((app, i) => (
          <button
            key={app.id}
            id={`launch-${app.id}`}
            type="button"
            role="option"
            aria-selected={i === cursor}
            tabIndex={-1}
            onPointerEnter={() => preload(app.id)}
            onClick={(e) => {
              e.stopPropagation();
              launch(i, e.currentTarget.querySelector("svg"));
            }}
            className={`flex flex-col items-center gap-2 rounded-[16px] px-3 pb-2 pt-3 active:brightness-90 ${i === cursor && (query || keys) ? "bg-fill-2" : ""}`}
          >
            <AppIcon id={app.id} size={icon} />
            <span className="text-sm text-ink">{app.name}</span>
          </button>
        ))}
        {!shown.length && <p className="col-span-full pt-10 text-base text-[var(--ink-2)]">No app matches “{query}”.</p>}
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------- spotlight */

const pick = (...ids: string[]) => ids.map((id) => catalog.find((e) => e.id === id)).filter((e): e is Entry => Boolean(e));
const suggestions = pick("app:safari", "doc:resume", "app:mail", "app:wallet", "doc:bio");

function EntryIcon({ entry, size }: { entry: Entry; size: number }) {
  if (entry.group === "Projects") return <FolderIcon size={size} emblem={projectBySlug(entry.params?.project)?.emblem} />;
  if (entry.id === "doc:resume") return <FileIcon size={size} tag="PDF" />;
  return <AppIcon id={entry.app} size={size} />;
}

function Spotlight() {
  const calm = useCalm();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const typed = useDeferredValue(query);
  const list = useId();
  const box = useRef<HTMLDivElement>(null);
  useReturnFocus();

  const results = useMemo(() => (typed.trim() ? search(typed) : suggestions), [typed]);
  const cursor = Math.min(at, results.length - 1);

  useEffect(() => {
    box.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const open = (entry: Entry | undefined) => {
    if (!entry) return;
    leave();
    openApp(entry.app, entry.params);
  };

  return (
    <motion.div className="absolute inset-0 z-[700]" onPointerDown={(e) => e.target === e.currentTarget && leave()} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
      <motion.div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label="Spotlight"
        className="vibrant shadow-menu absolute left-1/2 top-[19%] w-[620px] max-w-[calc(100vw-32px)] overflow-hidden rounded-[24px] bg-menu"
        initial={{ opacity: 0, scale: calm ? 1 : 0.97, x: "-50%" }}
        animate={{ opacity: 1, scale: 1, x: "-50%" }}
        transition={{ duration: 0.16, ease: [0.22, 0.8, 0.3, 1] }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") setAt((cursor + 1) % Math.max(1, results.length));
          else if (e.key === "ArrowUp") setAt((cursor - 1 + results.length) % Math.max(1, results.length));
          else if (e.key === "Enter") open(results[cursor]);
          else return;
          e.preventDefault();
        }}
      >
        <label className="flex h-[54px] items-center gap-3 px-4">
          <Glyph name="search" size={21} className="text-label-2" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
            }}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={list}
            aria-activedescendant={results[cursor] ? `${list}-${cursor}` : undefined}
            aria-label="Search projects, skills, certificates and apps"
            placeholder="Search projects, skills and certificates"
            autoComplete="off"
            spellCheck={false}
            className="selectable w-full bg-transparent text-[20px] outline-none placeholder:text-label-3"
          />
        </label>
        <ul id={list} role="listbox" aria-label="Results" className="scroll max-h-[min(440px,56vh)] border-t border-line p-2">
          {results.map((entry, i) => {
            const heading = i === 0 ? (typed.trim() ? "Top hit" : "Start here") : i === 1 && typed.trim() ? "More" : null;
            return (
              <li key={entry.id} role="presentation">
                {heading && <p className="px-2 pb-1 pt-1.5 text-xs font-semibold text-label-2">{heading}</p>}
                <button
                  type="button"
                  id={`${list}-${i}`}
                  role="option"
                  aria-selected={i === cursor}
                  tabIndex={-1}
                  onPointerMove={() => setAt(i)}
                  onClick={() => open(entry)}
                  className={`group flex w-full items-center gap-3 rounded-[8px] px-2 text-left aria-selected:bg-accent aria-selected:text-white ${i === 0 && typed.trim() ? "min-h-[54px]" : "min-h-[42px]"}`}
                >
                  <EntryIcon entry={entry} size={i === 0 && typed.trim() ? 38 : 28} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{entry.title}</span>
                    <span className="block truncate text-xs text-label-2 group-aria-selected:text-white/90">{entry.detail}</span>
                  </span>
                  <span className="text-xs text-label-3 group-aria-selected:text-white/90">{entry.group === "Apps" ? "App" : entry.group === "Projects" ? "Project" : entry.group === "Skills" ? "Skill" : entry.group === "Certificates" ? "Certificate" : "Document"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {!results.length && (
          <div className="px-4 pb-4 pt-1 text-label-2">
            Nothing here matches “{typed}”.{" "}
            <button type="button" className="font-medium text-accent-text underline-offset-2 hover:underline" onClick={() => { leave(); openApp("messages"); }}>
              Ask {site.assistant.name} instead
            </button>
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {results.length} results
        </p>
      </motion.div>
    </motion.div>
  );
}

/* ----------------------------------------------------------- context menu */

function ContextMenu() {
  const context = useUI((s) => s.context);
  const close = useUI((s) => s.closeContext);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !context) return;
    const { offsetWidth: w, offsetHeight: h } = el;
    el.style.left = `${Math.max(6, Math.min(context.x, window.innerWidth - w - 6))}px`;
    el.style.top = `${Math.max(32, context.up ? context.y - h : context.y + h > window.innerHeight - 6 ? context.y - h : context.y)}px`;
  }, [context]);

  if (!context) return null;
  return (
    <div ref={ref} className="absolute z-[800]">
      <Menu key={`${context.x}-${context.y}`} label={context.label} items={context.items} onClose={close} />
    </div>
  );
}
