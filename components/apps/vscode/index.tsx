"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { copyText, openApp } from "@/lib/actions";
import type { CodeData, CodeFile } from "@/lib/code";
import { loadCode } from "@/lib/code-data";
import { projectBySlug, site } from "@/lib/content";
import { slug } from "@/lib/files";
import { isDark, useSettings } from "@/lib/store/settings";
import { useMenus, useUI, type MenuEntry } from "@/lib/store/ui";
import type { Skill } from "@/content/types";
import { Brand, hasBrand } from "../../icons/brand";
import { Glyph, type GlyphName } from "../../icons/glyphs";
import { useSize, useWindow } from "../../system/window-context";
import { Button, ToolButton } from "../../ui/bits";
import { Console, type ConsoleHandle } from "../../ui/console";
import { Editor, type Jump } from "./editor";
import { ToolPage } from "./extension";
import { LIVE } from "./live-list";
import { FileMark, STACK, ToolMark } from "./marks";
import { Palette, type Command } from "./palette";
import { Explorer, Extensions, FindInFiles, SidePanel } from "./side";
import { StackPage } from "./stack";

const LivePreview = dynamic(() => import("./live").then((m) => m.LivePreview), { ssr: false, loading: () => <div className="h-full bg-window" aria-busy="true" /> });

type Side = "files" | "search" | "tools" | null;

const tools = site.skills.filter((s) => s.everyday).map((tool) => ({ path: `extensions/${slug(tool.name)}`, tool }));

const logoOf = (language: string) => ({ "TypeScript JSX": "TypeScript", Dockerfile: "Docker" })[language] ?? language;

const SIDE_BG = "bg-[#f8f8f8] dark:bg-[#181818]";
const RULE = "border-[#e2e2e2] dark:border-[#2b2b2b]";

/** The tech stack as a code project. One file for each technology. */
export default function VSCode() {
  const { id, params, setParams, setTitle, active, compact, shell } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const terminal = useRef<ConsoleHandle>(null);
  const { w, h } = useSize(box);
  const [data, setData] = useState<CodeData | "failed" | null>(null);
  const [tries, setTries] = useState(0);
  const [side, setSide] = useState<Side>(compact ? null : "files");
  const [panel, setPanel] = useState(false);
  const [minimap, setMinimap] = useState(true);
  const [preview, setPreview] = useState(true);
  const [wrap, setWrap] = useState<boolean | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [jump, setJump] = useState<Jump | null>(null);
  const [line, setLine] = useState(0);

  useEffect(() => {
    let alive = true;
    loadCode().then(
      (next) => alive && setData(next),
      () => alive && setData("failed"),
    );
    return () => {
      alive = false;
    };
  }, [tries]);

  const files = useMemo(() => (data && data !== "failed" ? data.files : []), [data]);
  const pages = useMemo(
    () => new Map<string, { file?: CodeFile; tool?: Skill }>([[STACK, {}], ...files.map((file) => [file.path, { file }] as const), ...tools.map(({ path, tool }) => [path, { tool }] as const)]),
    [files],
  );
  const paths = useMemo(() => {
    const all = files.map((f) => f.path);
    return [...all.filter((p) => p.includes("/")), STACK, ...all.filter((p) => !p.includes("/"))];
  }, [files]);

  // A single click opens a file in a tab that the next click reuses.
  const wanted = params.item && (pages.has(params.item) || !files.length) ? params.item : undefined;
  const [tabs, setTabs] = useState<string[]>(wanted && wanted !== STACK ? [STACK, wanted] : [STACK]);
  const [loose, setLoose] = useState(tabs[1] ?? "");
  if (wanted && !tabs.includes(wanted)) {
    setTabs([...tabs.filter((t) => t !== loose), wanted]);
    setLoose(wanted);
  }
  const current = wanted ?? tabs.at(-1);
  const page = current ? pages.get(current) : undefined;
  const live = current && page?.file && LIVE[current] ? current : "";
  const room = w - (compact ? 0 : 48 + (side ? 232 : 0));
  const beside = room >= 700;
  // Long lines wrap by themselves where there is little room for them.
  const wrapped = wrap ?? (compact || (w > 0 && w < 900) || Boolean(live && preview) || page?.file?.language === "Markdown");

  const open = (path: string, keep = false) => {
    if (keep || (tabs.includes(path) && path !== loose)) {
      if (path === loose) setLoose("");
    }
    setJump(null);
    setParams({ item: path });
    if (compact) setSide(null);
  };
  const openAt = (path: string, at: number) => {
    open(path, true);
    setJump({ path, line: at });
  };
  const close = (path: string) => {
    const rest = tabs.filter((t) => t !== path);
    setTabs(rest);
    if (path === current) setParams(rest.length ? { item: rest[Math.min(tabs.indexOf(path), rest.length - 1)] } : {});
  };
  const show = (next: Exclude<Side, null>) => setSide(side === next && !compact ? null : next);

  /** The panel runs it by itself when it opens. */
  const runStack = () => (panel ? terminal.current?.type("npm run stack") : setPanel(true));

  const code = projectBySlug("new-portfolio")?.code;
  const commands: Command[] = [
    { label: "Go to File...", hint: "Ctrl+P", keys: ["ctrl+p"], run: () => setAsking("") },
    { label: "Show All Commands", hint: "F1", keys: ["f1", "ctrl+shift+p"], run: () => setAsking(">") },
    { label: "View: Explorer", hint: "Ctrl+Shift+E", keys: ["ctrl+shift+e"], checked: side === "files", run: () => setSide("files") },
    { label: "View: Search in Files", hint: "Ctrl+Shift+F", keys: ["ctrl+shift+f"], checked: side === "search", run: () => setSide("search") },
    { label: "View: Extensions", hint: "Ctrl+Shift+X", keys: ["ctrl+shift+x"], checked: side === "tools", run: () => setSide("tools") },
    { label: "View: Side Bar", hint: "Ctrl+B", keys: ["ctrl+b"], checked: side !== null, run: () => setSide(side ? null : "files") },
    { label: "View: Terminal", hint: "Ctrl+J", keys: ["ctrl+j"], checked: panel, run: () => setPanel(!panel) },
    ...(compact ? [] : [{ label: "View: Minimap", checked: minimap, run: () => setMinimap(!minimap) }]),
    ...(live ? [{ label: "View: Live Preview", checked: preview, run: () => setPreview(!preview) }] : []),
    { label: "View: Word Wrap", hint: "Alt+Z", keys: ["alt+z"], checked: wrapped, run: () => setWrap(!wrapped) },
    {
      label: "Terminal: Run npm run stack",
      run: runStack,
    },
    ...(page?.file
      ? [
          {
            label: "File: Copy Contents",
            run: () =>
              void copyText(page.file!.lines.map((l) => l.map(([t]) => t).join("")).join("\n")).then(
                (ok) => ok && useUI.getState().notify({ id: "copied", brief: true, title: "Copied", body: `${current} is on your clipboard.` }),
              ),
          },
        ]
      : []),
    ...(current ? [{ label: "File: Close Editor", run: () => close(current) }] : []),
    {
      label: "Preferences: Switch Between Light and Dark",
      run: () => {
        const settings = useSettings.getState();
        settings.set({ appearance: isDark(settings.appearance) ? "light" : "dark" });
      },
    },
  ];

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const name = `${e.ctrlKey || e.metaKey ? "ctrl+" : ""}${e.altKey ? "alt+" : ""}${e.shiftKey ? "shift+" : ""}${/^Key/.test(e.code) ? e.code.slice(3).toLowerCase() : e.key.toLowerCase()}`;
    const command = commands.find((c) => c.keys?.includes(name));
    if (!command) return;
    e.preventDefault();
    command.run();
  });
  useEffect(() => {
    if (!active) return;
    // First in line, so the browser's own Ctrl+P does not open.
    const listen = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listen, true);
    return () => window.removeEventListener("keydown", listen, true);
  }, [active]);

  useEffect(() => setTitle(current ? `${current.split("/").pop()}, VS Code` : "VS Code"), [current, setTitle]);

  const entries = (prefix: string): MenuEntry[] =>
    commands.filter((c) => c.label.startsWith(prefix)).map(({ label, hint, checked, run }) => ({ label: label.replace(prefix, "").trim(), hint, checked, run }));
  useMenus(
    id,
    () => [
      { title: "File", items: [{ label: "Go to File...", hint: "Ctrl+P", run: () => setAsking("") }, "divider", ...entries("File:")] },
      { title: "View", items: [{ label: "Show All Commands", hint: "F1", run: () => setAsking(">") }, "divider", ...entries("View:")] },
      { title: "Help", items: [{ label: "Get the Real VS Code", run: () => void window.open("https://code.visualstudio.com", "_blank", "noreferrer") }] },
    ],
    [side, panel, minimap, preview, wrapped, current, page, compact],
  );

  const activity: { id: Exclude<Side, null>; glyph: GlyphName; label: string }[] = [
    { id: "files", glyph: "files", label: "Explorer" },
    { id: "search", glyph: "search", label: "Search in files" },
    { id: "tools", glyph: "blocks", label: "Extensions" },
  ];
  const sides = activity.map((a) => (
    <button
      key={a.id}
      type="button"
      aria-label={a.label}
      title={a.label}
      aria-pressed={side === a.id}
      onClick={() => show(a.id)}
      className={`relative grid place-items-center text-label-2 outline-offset-[-3px] hover:text-label aria-pressed:text-label ${compact ? "size-[36px] rounded-[6px] aria-pressed:bg-fill-2 touch:size-[44px]" : "h-[46px] w-full"}`}
    >
      {side === a.id && !compact && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[2px] bg-accent" />}
      <Glyph name={a.glyph} size={compact ? 19 : 23} />
    </button>
  ));

  return (
    <div ref={box} className={`flex h-full flex-col text-sm ${SIDE_BG}`}>
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center gap-1 pr-3">
        {compact ? (
          <>
            {sides}
            <span className="flex-1" />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setAsking("")}
            className={`mx-auto flex h-[26px] w-[min(440px,60%)] items-center justify-center gap-1.5 rounded-[6px] border bg-white text-xs text-label-2 hover:text-label dark:bg-[#232324] tablet:h-[36px] ${RULE}`}
          >
            <Glyph name="search" size={13} />
            Go to a file
          </button>
        )}
        {!compact && <ToolButton glyph="sidebar" label="Side bar" active={side !== null} onClick={() => setSide(side ? null : "files")} />}
        <ToolButton glyph="terminal" label="Terminal" active={panel} onClick={() => setPanel(!panel)} />
      </div>

      <div className={`relative flex min-h-0 flex-1 border-t ${RULE}`}>
        {asking !== null && <Palette start={asking} files={paths} commands={commands} onFile={(path) => open(path)} onClose={() => setAsking(null)} />}
        {!compact && (
          <nav aria-label="Panels" className={`flex w-[48px] flex-none flex-col border-r ${RULE}`}>
            {sides}
            <button type="button" aria-label="Settings" title="Settings" onClick={(e) => openApp("settings", { item: "appearance" }, e.currentTarget)} className="mt-auto grid h-[46px] place-items-center text-label-2 outline-offset-[-3px] hover:text-label">
              <Glyph name="gear" size={22} />
            </button>
          </nav>
        )}
        {side && (
          <div className={compact ? "min-w-0 flex-1" : `w-[232px] flex-none border-r ${RULE}`}>
            {side === "files" && (
              <SidePanel title="Explorer">
                <Explorer paths={paths} current={current ?? ""} onOpen={open} />
              </SidePanel>
            )}
            {side === "search" && (
              <SidePanel title="Search">
                <FindInFiles files={files} onOpen={openAt} />
              </SidePanel>
            )}
            {side === "tools" && (
              <SidePanel title="Extensions I use every day">
                <Extensions tools={tools} current={current ?? ""} onOpen={open} />
              </SidePanel>
            )}
          </div>
        )}
        {(!side || !compact) && (
          <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-[#1f1f1f]">
            {tabs.length > 0 && (
              <Tabs tabs={tabs} current={current ?? ""} loose={loose} onOpen={open} onClose={close}>
                {live && !preview && (
                  <button type="button" onClick={() => setPreview(true)} className="mr-1.5 flex h-[25px] items-center gap-1.5 rounded-[5px] px-2 text-xs font-medium text-accent-text hover:bg-fill touch:h-[40px]">
                    <Glyph name="play" size={12} />
                    Run it
                  </button>
                )}
              </Tabs>
            )}
            {current === STACK ? (
              <StackPage compact={compact} onOpen={open} onRun={runStack} />
            ) : data === "failed" ? (
              <div role="alert" className="grid flex-1 place-content-center justify-items-center gap-3 px-6 text-center">
                <p>The code did not load. Check your connection, then try again.</p>
                <Button
                  glyph="reload"
                  onClick={() => {
                    setData(null);
                    setTries(tries + 1);
                  }}
                >
                  Try again
                </Button>
              </div>
            ) : page?.tool ? (
              <ToolPage key={page.tool.name} tool={page.tool} onOpen={open} />
            ) : page?.file && data ? (
              <div className={`flex min-h-0 flex-1 ${beside ? "" : "flex-col-reverse"}`}>
              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <p className="flex h-[22px] flex-none items-center gap-1 px-4 text-xs text-label-2">
                  {page.file.path.split("/").map((part, i) => (
                    <span key={part} className="flex items-center gap-1">
                      {i > 0 && <Glyph name="right" size={10} />}
                      {part}
                    </span>
                  ))}
                </p>
                <Editor key={page.file.path} file={page.file} colors={data.colors} wrap={wrapped} minimap={minimap && !compact} jump={jump?.path === page.file.path ? jump : null} onLine={setLine} />
              </div>
              {live && preview && (
                <div className={beside ? `w-1/2 flex-none border-l ${RULE}` : `h-[56%] flex-none border-b ${RULE}`}>
                  <LivePreview key={live} path={live} onClose={() => setPreview(false)} />
                </div>
              )}
              </div>
            ) : current ? (
              <Loading />
            ) : (
              <Blank commands={commands} />
            )}
            {panel && (
              <Panel tall={h} onClose={() => setPanel(false)}>
                <Console ref={terminal} first="npm run stack" onExit={() => setPanel(false)} />
              </Panel>
            )}
          </div>
        )}
      </div>

      <footer className={`flex h-[26px] flex-none items-center gap-4 border-t pr-[18px] text-xs text-label-2 touch:h-[34px] ${RULE}`}>
        <button type="button" aria-label="Show all commands" title="Show all commands" onClick={() => setAsking(">")} className="-mr-1 grid h-full w-[44px] place-items-center rounded-bl-[inherit] bg-accent text-white outline-offset-[-3px] hover:brightness-110">
          <Glyph name="code" size={14} />
        </button>
        {code && (
          <a href={code} target="_blank" rel="noreferrer" title="This site's own code on GitHub" className="flex h-full min-h-[24px] items-center gap-1 hover:text-label">
            <Glyph name="branch" size={13} />
            main
            <span className="sr-only">, this site&apos;s code on GitHub (opens in a new tab)</span>
          </a>
        )}
        <span className="flex-1" />
        {page?.file && (
          <>
            <span className="tnum">Line {line + 1} of {page.file.lines.length}</span>
            {shell !== "phone" && <span>Spaces: {page.file.indent}</span>}
            <span className="flex items-center gap-1.5">{hasBrand(logoOf(page.file.language)) && <Brand name={logoOf(page.file.language)} size={13} />}{page.file.language}</span>
          </>
        )}
      </footer>
    </div>
  );
}

function Tabs({ tabs, current, loose, onOpen, onClose, children }: { tabs: string[]; current: string; loose: string; onOpen: (path: string, keep?: boolean) => void; onClose: (path: string) => void; children?: React.ReactNode }) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    strip.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current]);
  return (
    <div className={`flex h-[35px] flex-none items-center border-b touch:h-[44px] ${SIDE_BG} ${RULE}`}>
    <div ref={strip} role="tablist" aria-label="Open files" className="no-bar flex h-full min-w-0 flex-1 overflow-x-auto">
      {tabs.map((path) => {
        const name = path.split("/").pop()!;
        const on = path === current;
        const tool = tools.find((t) => t.path === path)?.tool;
        return (
          <div key={path} role="presentation" className={`group relative flex flex-none items-stretch border-r ${RULE} ${on ? "bg-white dark:bg-[#1f1f1f]" : "text-label-2"}`}>
            {on && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[1.5px] bg-accent" />}
            <button
              type="button"
              role="tab"
              aria-selected={on}
              aria-keyshortcuts="Delete"
              tabIndex={on ? 0 : -1}
              title={path}
              onClick={() => onOpen(path)}
              onDoubleClick={() => onOpen(path, true)}
              onAuxClick={(e) => e.button === 1 && onClose(path)}
              onKeyDown={(e) => {
                const all = [...(strip.current?.querySelectorAll<HTMLElement>("[role=tab]") ?? [])];
                const to = e.key === "ArrowRight" ? all[all.indexOf(e.currentTarget) + 1] : e.key === "ArrowLeft" ? all[all.indexOf(e.currentTarget) - 1] : null;
                if (e.key === "Delete") onClose(path);
                else if (to) {
                  to.focus();
                  to.click();
                }
              }}
              className={`flex items-center gap-1.5 pl-3 pr-[30px] outline-offset-[-3px] touch:pr-[42px] ${path === loose ? "italic" : ""}`}
            >
              {tool ? <ToolMark name={tool.name} size={16} /> : <FileMark path={path} />}
              {tool?.name ?? name}
            </button>
            {/* For the pointer. The keyboard has Delete. */}
            <button
              type="button"
              aria-hidden="true"
              title={`Close ${tool?.name ?? name}`}
              tabIndex={-1}
              onClick={() => onClose(path)}
              className={`absolute right-[5px] top-1/2 grid size-[24px] -translate-y-1/2 place-items-center rounded-[5px] hover:bg-fill-2 touch:right-0 touch:size-[40px] ${on ? "" : "opacity-0 group-hover:opacity-100 touch:opacity-100"}`}
            >
              <Glyph name="close" size={12} />
            </button>
          </div>
        );
      })}
    </div>
    {children}
    </div>
  );
}

/** Lines of code on their way, for a slow connection. They wait a moment before they show. */
function Loading() {
  const lines = [[0, 34], [0, 22], [0, 0], [0, 46], [2, 38], [2, 52], [4, 30], [4, 44], [2, 12], [0, 0], [2, 58], [2, 26], [0, 8]];
  return (
    <div role="status" className="min-h-0 flex-1 overflow-hidden px-4 pt-4">
      <span className="sr-only">Loading the code</span>
      <div aria-hidden="true" className="late grid gap-[9px]">
        {lines.map(([indent, width], i) => (
          <i key={i} className="h-[9px] rounded-full bg-fill-2" style={{ marginLeft: 34 + indent * 9, width: `${width}%`, opacity: width ? 1 - i * 0.05 : 0 }} />
        ))}
      </div>
    </div>
  );
}

/** The built-in terminal. Drag its top edge to resize it. */
function Panel({ tall, onClose, children }: { tall: number; onClose: () => void; children: React.ReactNode }) {
  const [height, setHeight] = useState(214);
  const most = Math.max(140, tall - 220);
  const size = Math.min(height, most);
  const start = useRef(0);
  const nudge = useCallback((by: number) => setHeight((value) => Math.max(110, Math.min(most, value + by))), [most]);
  return (
    <section aria-label="Terminal" className={`relative flex flex-none flex-col border-t ${RULE}`} style={{ height: size }}>
      <div
        role="separator"
        aria-orientation="horizontal"
        aria-label="Terminal height"
        aria-valuemin={110}
        aria-valuemax={most}
        aria-valuenow={size}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp") nudge(24);
          else if (e.key === "ArrowDown") nudge(-24);
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientY + size;
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) setHeight(Math.max(110, Math.min(most, start.current - e.clientY)));
        }}
        className="absolute inset-x-0 -top-[4px] z-10 h-[8px] cursor-ns-resize touch-none hover:bg-accent/40"
      />
      <div className="flex h-[32px] flex-none items-center justify-between pl-4 pr-1.5 touch:h-[44px]">
        <h2 className="border-b-[1.5px] border-accent text-xs leading-[26px]">Terminal</h2>
        <ToolButton glyph="close" label="Close the terminal" size={14} onClick={onClose} />
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}

/** Every tab is closed: say how to open something. */
function Blank({ commands }: { commands: Command[] }) {
  return (
    <div className="grid flex-1 place-content-center">
      <ul className="grid gap-1.5">
        {commands
          .filter((c) => c.hint && ["ctrl+p", "f1", "ctrl+shift+f", "ctrl+j"].includes(c.keys?.[0] ?? ""))
          .map((c) => (
            <li key={c.label}>
              <button type="button" onClick={c.run} className="flex min-h-[28px] w-full items-center justify-between gap-10 rounded-[5px] px-2 text-label-2 hover:bg-fill hover:text-label touch:min-h-[44px]">
                {c.label.replace("View: ", "").replace("...", "")}
                <kbd className="font-sans text-xs">{c.hint}</kbd>
              </button>
            </li>
          ))}
      </ul>
    </div>
  );
}
