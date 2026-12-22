"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import type { Photo } from "@/content/types";
import { useSize, useWindow } from "../system/window-context";
import { Lightbox, Thumb } from "../ui/lightbox";
import { SideHeading, SideItem } from "../ui/panes";

const ALL = "Library";
const GAP = 6;

/** Fills each row edge to edge, keeping every picture's own shape. */
function rows(photos: Photo[], width: number, target: number): { photo: Photo; w: number; h: number }[][] {
  const out: { photo: Photo; w: number; h: number }[][] = [];
  let row: Photo[] = [];
  const flush = (full: boolean) => {
    const shape = row.reduce((sum, p) => sum + p.width / p.height, 0);
    const h = Math.min(full ? Infinity : target * 1.25, (width - GAP * (row.length - 1)) / shape);
    out.push(row.map((photo) => ({ photo, h, w: (photo.width / photo.height) * h })));
    row = [];
  };
  for (const photo of photos) {
    row.push(photo);
    const shape = row.reduce((sum, p) => sum + p.width / p.height, 0);
    if (shape * target + GAP * (row.length - 1) >= width) flush(true);
  }
  if (row.length) flush(false);
  return out;
}

export default function Photos() {
  const { id, params, setParams, setTitle, compact } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const [large, setLarge] = useState<number | null>(null);
  const album = site.albums.find((a) => a.name === params.item);
  // The same picture can be in two albums. The Library shows it once.
  const pictures = useMemo(() => (album ? album.photos : [...new Map(site.albums.flatMap((a) => a.photos).map((p) => [p.src, p])).values()]), [album]);
  const name = album?.name ?? ALL;

  useEffect(() => setTitle(name), [name, setTitle]);
  useMenus(
    id,
    () => [
      {
        title: "Albums",
        items: [{ label: ALL, checked: !album, run: () => setParams({}) }, "divider", ...site.albums.map((a) => ({ label: a.name, checked: a === album, run: () => setParams({ item: a.name }) }))],
      },
    ],
    [album?.name],
  );

  const inner = w - (compact ? 24 : 40);
  // A short album gets larger pictures instead of an empty window.
  const target = pictures.length <= 2 ? Math.min(420, inner) : compact ? 170 : 224;

  return (
    <div className="relative flex h-full">
      {!compact && (
        <div className="vibrant flex w-[204px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
          <div data-drag className="h-[52px] flex-none" />
          <nav aria-label="Albums" className="scroll flex-1 px-[10px] pb-3">
            <SideItem glyph="image" label={ALL} note={new Set(site.albums.flatMap((a) => a.photos.map((p) => p.src))).size} active={!album} onClick={() => setParams({})} />
            <SideHeading>Albums</SideHeading>
            {site.albums.map((a) => (
              <SideItem key={a.name} glyph="folder" label={a.name} note={a.photos.length} active={a === album} onClick={() => setParams({ item: a.name })} />
            ))}
          </nav>
        </div>
      )}
      <div ref={box} className="scroll min-w-0 flex-1 bg-window">
        <div data-drag className={`sticky top-0 z-10 flex h-[52px] items-center bg-window ${compact ? "lights-gap" : "px-5"}`}>
          <h2 className="text-lg font-semibold phone:text-[24px]">{name}</h2>
        </div>
        <div className={compact ? "px-3 pb-6" : "px-5 pb-8"}>
          {w > 0 &&
            rows(pictures, inner, target).map((row, r) => (
              <div key={r} className="flex" style={{ gap: GAP, marginBottom: GAP + 6 }}>
                {row.map(({ photo, w: width }) => {
                  const index = pictures.indexOf(photo);
                  return (
                    <figure key={photo.src} style={{ width }}>
                      <Thumb
                        picture={photo}
                        group="photos"
                        viewing={large !== null}
                        rounded={4}
                        eager={index < 8}
                        sizes={`${Math.ceil(width)}px`}
                        onOpen={() => setLarge(index)}
                      />
                      <figcaption className="mt-1 truncate text-xs text-label-2">{photo.caption}</figcaption>
                    </figure>
                  );
                })}
              </div>
            ))}
        </div>
      </div>
      <Lightbox pictures={pictures} at={large} group="photos" onChange={setLarge} />
    </div>
  );
}
