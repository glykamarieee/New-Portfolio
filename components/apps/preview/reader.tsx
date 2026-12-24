"use client";

// The legacy build also runs in browsers from before 2025.
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { resumeName } from "@/lib/resume";
import { useMenus } from "@/lib/store/ui";
import { useSize, useWindow } from "../../system/window-context";
import { LinkButton, Todo, ToolButton } from "../../ui/bits";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();

const FILE = site.profile.resume;
const NAME = resumeName(site.profile.name);
const STEPS = [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2, 3];

type Doc = pdfjs.PDFDocumentProxy;
type Page = pdfjs.PDFPageProxy;

/** Prints the PDF itself, not a picture of it. */
function print() {
  document.querySelector("iframe[data-print]")?.remove();
  const frame = document.createElement("iframe");
  frame.dataset.print = "";
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  frame.src = FILE;
  frame.onload = () => {
    try {
      frame.contentWindow!.focus();
      frame.contentWindow!.print();
    } catch {
      window.open(FILE, "_blank", "noreferrer");
    }
  };
  document.body.append(frame);
}

/** The PDF itself, with text to select and links to press. */
export default function Reader() {
  const { id, compact } = useWindow();
  const [pages, setPages] = useState<Page[]>([]);
  const [failed, setFailed] = useState(false);
  /** null fits the page to the window. */
  const [zoom, setZoom] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [side, setSide] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const { w } = useSize(view);

  useEffect(() => {
    if (!site.hasResume) return;
    let doc: Doc | undefined;
    let live = true;
    const task = pdfjs.getDocument({ url: FILE });
    task.promise
      .then(async (loaded) => {
        doc = loaded;
        const all = await Promise.all(Array.from({ length: loaded.numPages }, (_, i) => loaded.getPage(i + 1)));
        if (live) setPages(all);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      void (doc?.loadingTask ?? task).destroy();
    };
  }, []);

  const natural = pages[0]?.getViewport({ scale: 1 }).width ?? 612;
  const margin = 48;
  const fit = w ? Math.min(1.8, Math.max(0.3, (w - margin) / natural)) : 1;
  const scale = zoom ?? fit;

  const step = useCallback(
    (by: 1 | -1) => {
      const next = by > 0 ? STEPS.find((s) => s > scale + 0.01) : STEPS.findLast((s) => s < scale - 0.01);
      if (next) setZoom(next);
    },
    [scale],
  );

  // Ctrl or Command with the wheel, and a trackpad pinch.
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZoom(Math.min(3, Math.max(0.4, scale * Math.exp(-e.deltaY * 0.004))));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [scale]);

  useMenus(
    id,
    () => [
      { title: "File", items: [{ label: "Print", disabled: !site.hasResume, run: print }] },
      {
        title: "View",
        items: [
          { label: "Fit to Width", checked: zoom === null, run: () => setZoom(null) },
          { label: "Actual Size", checked: zoom === 1, run: () => setZoom(1) },
          { label: "Zoom In", run: () => step(1) },
          { label: "Zoom Out", run: () => step(-1) },
        ],
      },
    ],
    [zoom, step],
  );

  const showSide = side && !compact && pages.length > 0;

  return (
    <div className="flex h-full flex-col bg-window-2">
      <div data-drag className="lights-gap flex h-[52px] flex-none items-center gap-1 border-b border-line bg-window pr-3">
        {!compact && pages.length > 1 && <ToolButton glyph="sidebar" label="Page thumbnails" active={side} onClick={() => setSide((v) => !v)} />}
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold leading-tight">
          Resume.pdf
          {pages.length > 1 && <span className="ml-2 text-xs font-normal text-label-2">Page {current + 1} of {pages.length}</span>}
        </h2>
        {site.hasResume && !failed && (
          <>
            <ToolButton glyph="zoomout" label="Zoom out" disabled={scale <= STEPS[0]} onClick={() => step(-1)} />
            <button type="button" onClick={() => setZoom(null)} title="Fit to width" aria-label={`Zoom ${Math.round(scale * 100)} percent. Fit to width.`} className="tnum min-h-[28px] min-w-[46px] rounded-[6px] text-label-2 hover:bg-fill">
              {Math.round(scale * 100)}%
            </button>
            <ToolButton glyph="zoomin" label="Zoom in" disabled={scale >= STEPS[STEPS.length - 1]} onClick={() => step(1)} />
            <ToolButton glyph="print" label="Print" onClick={print} />
            <LinkButton href={FILE} download={NAME} look="primary" glyph="download" className="ml-1">
              Download
            </LinkButton>
          </>
        )}
      </div>

      <div className="flex min-h-0 flex-1">
        {showSide && (
          <nav aria-label="Pages" className="scroll w-[150px] flex-none space-y-3 border-r border-line p-4">
            {pages.map((page, i) => (
              <button
                key={page.pageNumber}
                type="button"
                aria-label={`Page ${page.pageNumber}`}
                aria-current={i === current ? "page" : undefined}
                onClick={() => view.current?.querySelectorAll("[data-page]")[i]?.scrollIntoView({ behavior: "smooth" })}
                className="block w-full rounded-[6px] p-1.5 aria-[current]:bg-accent"
              >
                <Sheet page={page} scale={102 / natural} plain />
              </button>
            ))}
          </nav>
        )}
        <div
          ref={view}
          tabIndex={0}
          aria-label="Resume"
          onScroll={(e) => {
            const middle = e.currentTarget.getBoundingClientRect().top + e.currentTarget.clientHeight / 2;
            const sheets = [...e.currentTarget.querySelectorAll("[data-page]")];
            setCurrent(Math.max(0, sheets.findLastIndex((s) => s.getBoundingClientRect().top < middle)));
          }}
          className="scroll min-w-0 flex-1 outline-offset-[-3px]"
        >
          {!site.hasResume ? (
            <p className="p-10 text-center">
              <Todo file="public/resume.pdf">Save your resume as public/resume.pdf, then restart</Todo>
            </p>
          ) : failed ? (
            <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-center">
              <p>This browser can&apos;t show the resume in here.</p>
              <LinkButton href={FILE} look="primary">
                Open the PDF
              </LinkButton>
              <LinkButton href={FILE} download={NAME} glyph="download">
                Download
              </LinkButton>
            </div>
          ) : (
            <div className="mx-auto w-fit space-y-5 px-2 py-5">
              {pages.length ? pages.map((page) => <Sheet key={page.pageNumber} page={page} scale={scale} />) : <div aria-busy="true" className="relative bg-white shadow-control" style={{ width: natural * scale, height: natural * scale * 1.414 }}><Sketch /></div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface Hotspot {
  url: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Grey lines where the words will be, so a slow connection shows a page and not a blank. */
function Sketch() {
  const lines = (widths: number[]) => widths.map((width, i) => <i key={i} className="mt-[1.7%] block h-[7px] rounded-full bg-[#e3e5e9]" style={{ width: `${width}%` }} />);
  return (
    <div aria-hidden="true" className="sketch absolute inset-0 overflow-hidden px-[7.6%] pt-[7%]">
      <i className="block h-[19px] w-[44%] rounded-[5px] bg-[#d5d8dd]" />
      <i className="mt-[2%] block h-[8px] w-[27%] rounded-full bg-[#e3e5e9]" />
      <i className="mt-[4%] block h-px bg-[#cfd2d7]" />
      <div className="mt-[4%] flex gap-[6%]">
        <div className="w-[66%]">
          {[[96, 91, 62], [48, 94, 97, 71], [41, 95, 88, 54], [52, 97, 92, 66], [38, 90, 95, 47]].map((block, i) => <div key={i} className="mb-[8%]">{lines(block)}</div>)}
        </div>
        <div className="flex-1">
          {[[60, 92, 84, 70], [54, 88, 95, 62, 80], [66, 90, 76]].map((block, i) => <div key={i} className="mb-[22%]">{lines(block)}</div>)}
        </div>
      </div>
    </div>
  );
}

/** One page: a sharp canvas, selectable text on top, and working links. */
function Sheet({ page, scale, plain }: { page: Page; scale: number; plain?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<Hotspot[]>([]);
  const [drawn, setDrawn] = useState(false);
  const size = page.getViewport({ scale });

  useEffect(() => {
    const el = canvas.current!;
    const sharp = Math.min(3, window.devicePixelRatio || 1) * (plain ? 1.5 : 1);
    const viewport = page.getViewport({ scale: scale * sharp });
    // Draw off screen first, so zooming never flashes an empty page.
    const buffer = document.createElement("canvas");
    buffer.width = Math.floor(viewport.width);
    buffer.height = Math.floor(viewport.height);
    const drawing = page.render({ canvas: buffer, viewport });
    drawing.promise.then(
      () => {
        el.width = buffer.width;
        el.height = buffer.height;
        el.getContext("2d")!.drawImage(buffer, 0, 0);
        setDrawn(true);
      },
      () => {},
    );
    return () => drawing.cancel();
  }, [page, scale, plain]);

  useEffect(() => {
    if (plain) return;
    const layer = text.current!;
    layer.replaceChildren();
    const viewport = page.getViewport({ scale });
    const words = new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: layer, viewport });
    words.render().catch(() => {});
    let live = true;
    void page.getAnnotations().then((all: { subtype: string; url?: string; rect: number[] }[]) => {
      if (!live) return;
      setLinks(
        all
          .filter((a) => a.subtype === "Link" && a.url && /^(https?|mailto):/.test(a.url))
          .map((a) => {
            const [x1, y1] = viewport.convertToViewportPoint(a.rect[0], a.rect[1]) as number[];
            const [x2, y2] = viewport.convertToViewportPoint(a.rect[2], a.rect[3]) as number[];
            return { url: a.url!, left: Math.min(x1, x2), top: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) };
          }),
      );
    });
    return () => {
      live = false;
      words.cancel();
    };
  }, [page, scale, plain]);

  return (
    <div
      data-page={plain ? undefined : page.pageNumber}
      className="relative bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/.2),0_4px_18px_rgb(0_0_0/.16)]"
      style={{ width: plain ? "100%" : size.width, aspectRatio: `${size.width} / ${size.height}`, ["--total-scale-factor" as string]: scale }}
    >
      {!drawn && !plain && <Sketch />}
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      {!plain && <div ref={text} className="pdf-text" />}
      {!plain &&
        links.map(({ url, ...place }, i) => (
          <a key={i} href={url} target="_blank" rel="noreferrer" aria-label={url.replace(/^mailto:/, "Email ")} className="pdf-link absolute rounded-[2px] hover:bg-accent/15" style={place} />
        ))}
    </div>
  );
}
