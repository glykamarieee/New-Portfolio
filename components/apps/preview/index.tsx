"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { site } from "@/lib/content";
import { PAGE, resumeName, resumePages } from "@/lib/resume";
import { useWindow } from "../../system/window-context";
import { LinkButton, ToolButton } from "../../ui/bits";

const Reader = dynamic(() => import("./reader"), { loading: () => <div className="h-full bg-window-2" aria-busy="true" /> });

const FILE = site.profile.resume;
const ZOOMS = [1, 1.6, 2.4];

export default function Preview() {
  const { shell } = useWindow();
  return shell === "phone" && site.hasResume ? <Pages /> : <Reader />;
}

/** On a phone the resume is a picture of each page, which every browser can show. */
function Pages() {
  const [zoom, setZoom] = useState(0);
  return (
    <div className="flex h-full flex-col bg-window-2">
      <div className="lights-gap flex h-[52px] flex-none items-center gap-1 border-b border-line bg-window pr-3">
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold leading-tight">Resume.pdf</h2>
        <ToolButton glyph="zoomout" label="Zoom out" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)} />
        <ToolButton glyph="zoomin" label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom(zoom + 1)} />
        <LinkButton href={FILE} download={resumeName(site.profile.name)} look="primary" glyph="download" className="ml-1">
          Download
        </LinkButton>
      </div>
      <div tabIndex={0} aria-label="Resume" className="scroll min-h-0 flex-1 overflow-auto outline-offset-[-3px]">
        <div className="space-y-3 p-2" style={{ width: `${ZOOMS[zoom] * 100}%` }}>
          {resumePages.map((src, i) => (
            <Image
              key={src}
              src={src}
              {...PAGE}
              unoptimized
              priority={i === 0}
              alt={`${site.profile.name}'s resume, page ${i + 1} of ${resumePages.length}`}
              className="block h-auto w-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/.2),0_4px_18px_rgb(0_0_0/.16)]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
