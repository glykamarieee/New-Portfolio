"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { EditClip, VideoEdit } from "@/content/types";
import { openApp } from "@/lib/actions";
import { LEVELS, site, SHOW_TODO } from "@/lib/content";
import { useCalm } from "@/lib/hooks";
import { useMenus } from "@/lib/store/ui";
import { timecode } from "@/lib/timecode";
import { Glyph } from "../../icons/glyphs";
import { useSize, useWindow } from "../../system/window-context";
import { Button, Todo, ToolButton } from "../../ui/bits";
import { usePlayer, type Player } from "./player";
import { KINDS, Time, Timeline } from "./timeline";

const FILE = "content/media.ts";
type Tab = "clip" | "project" | "effects";

export default function Premiere() {
  const { params, setParams } = useWindow();
  const edit = site.edits.find((e) => e.id === params.item) ?? site.edits[0];
  // A new key gives each edit a fresh player.
  return edit ? <Studio key={edit.id} edit={edit} onOpen={(id) => setParams({ item: id })} /> : null;
}

/** A viewer dressed as an editor: nothing here changes the video. */
function Studio({ edit, onOpen }: { edit: VideoEdit; onOpen: (id: string) => void }) {
  const { id, setTitle } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const roomy = w >= 860;
  const player = usePlayer(edit);
  const [picked, setPicked] = useState<EditClip | null>(null);
  const [tab, setTab] = useState<Tab>("project");
  const [grading, setGrading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const canGrade = Boolean(edit.before && edit.after) || SHOW_TODO;
  const name = edit.title || "Untitled edit";

  const pick = (clip: EditClip) => {
    setPicked(clip);
    setTab("clip");
    setGrading(false);
    player.pause();
    player.seek(clip.start + 0.001);
  };
  const fullScreen = () => void stage.current?.requestFullscreen?.().catch(() => {});
  const startExport = () => {
    opener.current = document.activeElement as HTMLElement | null;
    setExporting(true);
  };
  /** Keyboard focus goes back to whatever opened the export. */
  const endExport = () => {
    setExporting(false);
    requestAnimationFrame(() => {
      const to = opener.current?.isConnected && opener.current !== document.body ? opener.current : box.current?.closest<HTMLElement>("[data-window]");
      to?.focus({ preventScroll: true });
    });
  };

  useEffect(() => setTitle(`Premiere Pro, ${name}`), [name, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "File",
        items: [
          { label: "Export...", run: startExport },
          ...(canGrade ? [{ label: "Before and After", checked: grading, run: () => setGrading(!grading) }] : []),
        ],
      },
      {
        title: "Playback",
        items: [
          { label: player.playing ? "Pause" : "Play", hint: "Space", run: player.toggle },
          { label: "Next Frame", hint: "Right", run: () => player.step(1) },
          { label: "Previous Frame", hint: "Left", run: () => player.step(-1) },
          { label: "Go to Start", hint: "Home", run: () => player.seek(0) },
          "divider",
          { label: player.muted ? "Unmute" : "Mute", run: player.mute },
          { label: "Full Screen", run: fullScreen },
        ],
      },
    ],
    [player.playing, player.muted, player.length, grading, canGrade],
  );

  const monitor = (
    <Panel
      title={
        canGrade ? (
          <span role="tablist" aria-label="Monitor" className="flex h-full gap-1">
            <PanelTab on={!grading} onClick={() => setGrading(false)}>
              Program
            </PanelTab>
            <PanelTab
              on={grading}
              onClick={() => {
                player.pause();
                setGrading(true);
              }}
            >
              Before and after
            </PanelTab>
          </span>
        ) : (
          "Program"
        )
      }
      action={
        <Button look="primary" glyph="share" onClick={startExport}>
          Export
        </Button>
      }
    >
      {/* Kept mounted behind the grade view, so the place is not lost. */}
      <div className={`flex min-h-0 flex-1 flex-col ${grading ? "hidden" : ""}`}>
        <div ref={stage} className={`relative min-h-0 bg-black ${roomy ? "flex-1" : "aspect-video"}`}>
          <Picture edit={edit} player={player} />
        </div>
        <Transport edit={edit} player={player} onFullScreen={fullScreen} />
      </div>
      {grading && <Grade edit={edit} roomy={roomy} />}
    </Panel>
  );
  const project = <Project current={edit} onOpen={onOpen} />;
  const timeline = <Timeline edit={edit} player={player} picked={picked} onPick={pick} />;
  const about = <ClipNote edit={edit} clip={picked} player={player} />;

  return (
    <div
      ref={box}
      className="h-full bg-[#111113] text-sm"
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("input, [role=slider]")) return;
        if (e.key === " " && !target.closest("button, a")) player.toggle();
        else if (e.key === "ArrowRight" && !target.closest("[role=tab]")) player.step(1);
        else if (e.key === "ArrowLeft" && !target.closest("[role=tab]")) player.step(-1);
        else if (e.key === "Home") player.seek(0);
        else return;
        e.preventDefault();
      }}
    >
      {roomy ? (
        <div className="grid h-full grid-cols-[280px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_214px] gap-[3px]">
          <Panel
            title={
              <span role="tablist" aria-label="Media" className="flex h-full gap-1">
                <PanelTab on={tab !== "effects"} onClick={() => setTab("project")}>
                  Project
                </PanelTab>
                <PanelTab on={tab === "effects"} onClick={() => setTab("effects")}>
                  Effects
                </PanelTab>
              </span>
            }
          >
            <div className="scroll min-h-0 flex-1">{tab === "effects" ? <Effects /> : project}</div>
          </Panel>
          {monitor}
          <div className="col-span-2 flex min-h-0 gap-[3px]">
            {timeline}
            <div className="scroll w-[272px] flex-none bg-[#202123] p-4" tabIndex={0} role="region" aria-label="About this clip">{about}</div>
          </div>
        </div>
      ) : (
        <div className="scroll h-full">
          {monitor}
          <div className="mt-[3px] h-[228px] touch:h-[240px]">{timeline}</div>
          <div className="mt-[3px] min-h-[220px] bg-[#202123] pb-6">
            <span role="tablist" aria-label="Details" className="flex h-[44px] gap-1 border-b border-black/50 px-2">
              {(["clip", "project", "effects"] as Tab[]).map((each) => (
                <PanelTab key={each} on={tab === each} onClick={() => setTab(each)}>
                  {{ clip: "This clip", project: "Project", effects: "Effects" }[each]}
                </PanelTab>
              ))}
            </span>
            {tab === "clip" ? <div className="p-4">{about}</div> : tab === "project" ? project : <Effects />}
          </div>
        </div>
      )}
      <AnimatePresence>{exporting && <Export edit={edit} player={player} onClose={endExport} />}</AnimatePresence>
    </div>
  );
}

function Panel({ title, action, children }: { title: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex min-h-0 min-w-0 flex-col bg-[#202123]">
      <div className="flex h-[36px] flex-none items-center justify-between gap-2 border-b border-black/50 pl-2 pr-1.5 touch:h-[52px]">
        {typeof title === "string" ? <h2 className="px-2 text-xs">{title}</h2> : title}
        {action}
      </div>
      {children}
    </section>
  );
}

function PanelTab({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      tabIndex={on ? 0 : -1}
      onClick={onClick}
      onKeyDown={(e) => {
        const step = { ArrowRight: "nextElementSibling", ArrowLeft: "previousElementSibling" }[e.key] as "nextElementSibling" | undefined;
        const to = step && (e.currentTarget[step] as HTMLElement | null);
        if (!to) return;
        e.preventDefault();
        to.focus();
        to.click();
      }}
      className="relative px-2.5 text-xs text-label-2 outline-offset-[-3px] hover:text-label aria-selected:text-label aria-selected:after:absolute aria-selected:after:inset-x-2 aria-selected:after:bottom-0 aria-selected:after:h-[2px] aria-selected:after:bg-[#4aa3ff]"
    >
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- monitor */

function Picture({ edit, player }: { edit: VideoEdit; player: Player }) {
  const { attach, toggle, events, muted, failed } = player;
  if (!edit.src || failed)
    return (
      <div className="absolute inset-0" onClick={toggle}>
        <Leader player={player} />
        <p className="absolute bottom-3 left-1/2 w-max max-w-[calc(100%-24px)] -translate-x-1/2 rounded-[6px] bg-[#17181a] px-2.5 py-1.5 text-center">
          {edit.src ? "This video did not load. Reload the page, or try another edit." : <Todo file={FILE}>Add a video here to replace this countdown</Todo>}
        </p>
      </div>
    );
  return (
    <video
      ref={attach}
      src={edit.src}
      poster={edit.poster || undefined}
      muted={muted}
      playsInline
      preload="metadata"
      aria-label={edit.title}
      onClick={toggle}
      {...events}
      className="absolute inset-0 size-full object-contain"
    />
  );
}

/** A film leader: the countdown shown before the picture starts. */
function Leader({ player }: { player: Player }) {
  const x = useTransform(player.time, (t) => 160 + 190 * Math.sin(t * 2 * Math.PI));
  const y = useTransform(player.time, (t) => 90 - 190 * Math.cos(t * 2 * Math.PI));
  const left = useTransform(player.time, (t) => String(Math.max(0, Math.ceil(player.length - t)) % 10));
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      <rect width="320" height="180" fill="#c9c5ba" />
      <path d="M160 0v180M0 90h320" stroke="#4b4841" strokeWidth="1.2" />
      <circle cx="160" cy="90" r="64" fill="none" stroke="#f4f1e8" strokeWidth="3" />
      <circle cx="160" cy="90" r="54" fill="none" stroke="#f4f1e8" strokeWidth="3" />
      <motion.line x1="160" y1="90" x2={x} y2={y} stroke="#4b4841" strokeWidth="1.6" />
      <motion.text x="160" y="114" textAnchor="middle" fontSize="68" fontWeight="700" fill="#2c2a26">
        {left}
      </motion.text>
    </svg>
  );
}

function Transport({ edit, player, onFullScreen }: { edit: VideoEdit; player: Player; onFullScreen: () => void }) {
  return (
    <div className="flex h-[44px] flex-none items-center gap-1 px-3 touch:h-[56px]">
      <Time player={player} fps={edit.fps} className="w-[92px] text-[#6db3f8]" />
      <span className="flex flex-1 items-center justify-center gap-0.5">
        <span className="phone:hidden">
          <ToolButton glyph="tostart" label="Go to start" onClick={() => player.seek(0)} />
        </span>
        <ToolButton glyph="stepback" label="Previous frame" size={15} onClick={() => player.step(-1)} />
        <ToolButton glyph={player.playing ? "pause" : "play"} label={player.playing ? "Pause" : "Play"} size={20} onClick={player.toggle} className="!text-label" />
        <ToolButton glyph="stepforward" label="Next frame" size={15} onClick={() => player.step(1)} />
        <ToolButton glyph={player.muted ? "mute" : "volume"} label={player.muted ? "Unmute" : "Mute"} onClick={player.mute} />
        <ToolButton glyph="expand" label="Full screen" size={15} onClick={onFullScreen} />
      </span>
      <span className="tnum w-[92px] text-right font-mono text-sm text-label-2 phone:hidden">{timecode(player.length, edit.fps)}</span>
    </div>
  );
}

/** Drag across to compare one frame before and after grading. */
function Grade({ edit, roomy }: { edit: VideoEdit; roomy: boolean }) {
  const [at, setAt] = useState(50);
  if (!edit.before || !edit.after)
    return (
      <div className={`grid place-items-center bg-black p-6 ${roomy ? "flex-1" : "aspect-video"}`}>
        <Todo file={FILE}>Add two stills of the same frame, before and after grading</Todo>
      </div>
    );
  return (
    <figure className="flex min-h-0 flex-1 flex-col">
      <div className={`relative bg-black ${roomy ? "min-h-0 flex-1" : "aspect-video"}`}>
        <Image src={edit.after} alt={`${edit.title}, after grading`} fill sizes="860px" className="object-contain" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
          <Image src={edit.before} alt={`${edit.title}, before grading`} fill sizes="860px" className="object-contain" />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={at}
          onChange={(e) => setAt(Number(e.target.value))}
          aria-label="Compare before and after grading"
          aria-valuetext={`${at} percent before, ${100 - at} percent after`}
          className="peer absolute inset-0 z-10 !h-full cursor-ew-resize opacity-0"
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/.5)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[#4aa3ff]" style={{ left: `${at}%` }}>
          <span className="absolute left-1/2 top-1/2 grid size-[34px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#1d1d1f] shadow-[0_1px_6px_rgb(0_0_0/.5)]">
            <Glyph name="updown" size={18} className="rotate-90" />
          </span>
        </span>
      </div>
      <figcaption className="flex h-[44px] flex-none items-center justify-between px-4 text-label-2">
        <span>Before</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ panels */

function Project({ current, onOpen }: { current: VideoEdit; onOpen: (id: string) => void }) {
  return (
    <div className="p-3">
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2.5">
        {site.edits.map((edit) => (
          <li key={edit.id}>
            <button type="button" aria-pressed={edit === current} onClick={() => onOpen(edit.id)} className="group w-full text-left">
              <span className="relative block aspect-video overflow-hidden rounded-[4px] bg-[#2f3033] ring-[#4aa3ff] group-aria-pressed:ring-2">
                {edit.poster ? <Image src={edit.poster} alt="" fill sizes="220px" className="object-cover" /> : <Glyph name="film" size={26} className="absolute inset-0 m-auto text-label-3" />}
                {edit.duration > 0 && <span className="tnum absolute bottom-1 right-1 rounded-[3px] bg-black/75 px-1 text-[10.5px] leading-[15px] text-white">{timecode(edit.duration, edit.fps).slice(3)}</span>}
              </span>
              <span className="mt-1 block truncate">{edit.title || <Todo file={FILE}>Title</Todo>}</span>
              {edit.year && <span className="block text-xs text-label-2">{edit.year}</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 border-t border-line pt-3">
        <p>{current.summary || <Todo file={FILE}>What this video is, and what you did on it</Todo>}</p>
        {current.software.length > 0 && <p className="mt-2 text-label-2">Edited in {current.software.join(", ")}</p>}
      </div>
    </div>
  );
}

const video = site.skills.filter((s) => s.category === "Video and filming" || s.category === "Design and 3D");
const bins = [
  { name: "Skills", list: video.filter((s) => !s.everyday) },
  { name: "Software", list: video.filter((s) => s.everyday) },
].filter((b) => b.list.length);

/** Editing skills, filed the way an editor files its effects. */
function Effects() {
  return (
    <div className="pb-3">
      {bins.map((bin) => (
        <div key={bin.name}>
          <h3 className="flex items-center gap-1.5 px-3 pb-1 pt-3 text-label-2">
            <Glyph name="folder" size={15} />
            {bin.name}
          </h3>
          <ul>
            {bin.list.map((s) => (
              <li key={s.name}>
                <button type="button" title="Open in Activity Monitor" onClick={(e) => openApp("activity", { item: s.name }, e.currentTarget)} className="flex min-h-[26px] w-full items-center justify-between gap-3 pl-[34px] pr-3 text-left outline-offset-[-2px] hover:bg-fill touch:min-h-[44px]">
                  <span className="truncate">{s.name}</span>
                  {s.level > 0 && <span className="text-xs text-label-2">{LEVELS[s.level]}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** What was done in the part of the edit that is selected. */
function ClipNote({ edit, clip, player }: { edit: VideoEdit; clip: EditClip | null; player: Player }) {
  if (!clip)
    return (
      <div>
        <p className="font-semibold">Pick a clip to see what was done</p>
        <ul className="mt-2.5 grid gap-1.5">
          {Object.values(KINDS).map((k) => (
            <li key={k.name} className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-px grid size-[20px] flex-none place-items-center rounded-[4px] text-white" style={{ background: k.color }}>
                <Glyph name={k.glyph} size={13} />
              </span>
              <span>
                {k.name}
                <span className="block text-xs text-label-2">{k.does}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  const kind = KINDS[clip.kind];
  return (
    <div aria-live="polite" className="selectable">
      <p className="flex items-center gap-2 text-label-2">
        <span aria-hidden="true" className="grid size-[20px] place-items-center rounded-[4px] text-white" style={{ background: kind.color }}>
          <Glyph name={kind.glyph} size={13} />
        </span>
        {kind.name}
      </p>
      <h3 className="mt-2 text-base font-semibold leading-snug">{clip.label}</h3>
      <p className="mt-1.5">{clip.note || <Todo file={FILE}>What you did here, and why</Todo>}</p>
      <p className="tnum mt-3 font-mono text-xs text-label-2">
        {timecode(clip.start, edit.fps)} to {timecode(clip.end, edit.fps)}
      </p>
      <Button className="mt-3" glyph="play" onClick={() => player.playPart(clip.start, clip.end)}>
        Play this part
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ export */

/** A short render, then the finished video over the whole screen. */
function Export({ edit, player, onClose }: { edit: VideoEdit; player: Player; onClose: () => void }) {
  const calm = useCalm();
  const [done, setDone] = useState(false);
  const progress = useMotionValue(0);
  const bar = useTransform(progress, (p) => `scaleX(${p})`);
  const total = Math.round(player.length * edit.fps);
  const count = useTransform(progress, (p) => `Rendering frame ${Math.round(p * total)} of ${total}`);
  const { pause } = player;

  useEffect(() => {
    pause();
    const run = animate(progress, 1, { duration: calm ? 0.5 : 2.2, ease: [0.3, 0.1, 0.4, 1], onComplete: () => setDone(true) });
    return () => run.stop();
  }, [progress, calm, pause]);

  return createPortal(
    done ? (
      <Screening edit={edit} onClose={onClose} />
    ) : (
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Exporting"
        data-theme="dark"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[900] grid place-items-center bg-black/55 text-sm text-label"
      >
        <div className="w-[min(380px,calc(100vw-32px))] rounded-[12px] bg-[#2a2b2e] p-5 shadow-menu">
          <h2 className="truncate text-base font-semibold">Exporting {edit.title || "untitled edit"}</h2>
          <div className="mt-4 h-[6px] overflow-hidden rounded-full bg-white/15">
            <motion.div className="h-full origin-left rounded-full bg-[#4aa3ff]" style={{ transform: bar }} />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <motion.p className="tnum text-label-2">{count}</motion.p>
            <Button autoFocus onClick={onClose}>
              Cancel
            </Button>
          </div>
        </div>
      </motion.div>
    ),
    document.body,
  );
}

function Screening({ edit, onClose }: { edit: VideoEdit; onClose: () => void }) {
  const screen = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);
  useEffect(() => {
    // Real full screen where the browser allows it. The page fills the window anyway.
    void screen.current?.requestFullscreen?.().catch(() => {});
    const left = () => !document.fullscreenElement && close();
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      close();
    };
    document.addEventListener("fullscreenchange", left);
    window.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("fullscreenchange", left);
      window.removeEventListener("keydown", escape, true);
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, []);
  return (
    <div ref={screen} role="dialog" aria-modal="true" aria-label={edit.title || "Finished video"} data-theme="dark" className="fixed inset-0 z-[900] grid place-items-center bg-black text-label">
      {edit.src ? (
        <video src={edit.src} poster={edit.poster || undefined} autoPlay controls playsInline className="size-full object-contain" />
      ) : (
        <Todo file={FILE}>The finished video plays here</Todo>
      )}
      <button type="button" autoFocus onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-[44px] place-items-center rounded-full bg-black/60 text-white hover:bg-black/80">
        <Glyph name="close" size={20} />
      </button>
    </div>
  );
}
