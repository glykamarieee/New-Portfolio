"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import type { Photo } from "@/content/types";
import { useSize, useWindow } from "../system/window-context";
import { Lightbox, Thumb } from "../ui/lightbox";
import { Swipe } from "../ui/swipe";
import { Covers, Memories } from "./photos/memories";

const ALL = "Library";
const GAP = 6;
const everything = [...new Map(site.albums.flatMap((a) => a.photos).map((p) => [p.src, p])).values()];
/** One picture from every album, for the Library's own cover. */
const mixed = site.albums.map((a) => a.photos[0]).reverse();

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
  const { id, params, setParams, setTitle, compact, shell, active } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const [large, setLarge] = useState<number | null>(null);
  const album = site.albums.find((a) => a.name === params.item);
  // The same picture can be in two albums. The Library shows it once.
  const pictures = useMemo(() => (album ? album.photos : everything), [album]);
  const name = album?.name ?? ALL;
  const phone = shell === "phone";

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
  const shelves = [{ name: ALL, photos: mixed, count: everything.length }, ...site.albums.map((a) => ({ name: a.name, photos: a.photos, count: a.photos.length }))];
  const show = (shelf: string) => setParams(shelf === ALL ? {} : { item: shelf });
  const memories = <Memories key={name} albums={album ? [album] : site.albums} onOpen={album ? undefined : show} className={phone ? "mx-3 mt-1 h-[312px] rounded-[26px] landscape:h-[236px]" : compact ? "h-[240px] flex-none" : "h-[330px]"} />;

  return (
    <div className={`relative flex h-full ${compact && !phone ? "flex-col" : ""}`}>
      {!compact && (
        <div className="vibrant flex w-[216px] flex-none flex-col bg-sidebar shadow-[inset_-0.5px_0_0_var(--hairline)]">
          <div data-drag className="h-[52px] flex-none" />
          <nav aria-label="Albums" className="scroll flex-1 px-[10px] pb-3">
            {shelves.map((s) => {
              const on = s.name === name;
              return (
                <button key={s.name} type="button" aria-current={on ? "true" : undefined} onClick={() => show(s.name)} className={`flex min-h-[60px] w-full items-center gap-4 rounded-[12px] px-2.5 text-left ${on ? (active ? "bg-accent text-white" : "bg-fill-2") : "hover:bg-fill"}`}>
                  <Covers photos={s.photos} size={40} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium leading-tight">{s.name}</span>
                    <span className={`tnum block text-sm ${on && active ? "text-white/90" : "text-label-2"}`}>{s.count}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
      {compact && !phone && memories}
      <div ref={box} className="scroll min-h-0 min-w-0 flex-1 bg-window">
        {(!compact || phone) && memories}
        {compact && (
          <Swipe label="Albums" className="mt-4" row="gap-5 px-5 pb-1 pt-2">
            {shelves.map((s) => (
              <li key={s.name} className="flex-none">
                <button type="button" aria-current={s.name === name ? "true" : undefined} onClick={() => show(s.name)} className="grid w-[82px] justify-items-center gap-2.5 text-center">
                  <Covers photos={s.photos} size={60} />
                  <span className={`block text-sm leading-tight ${s.name === name ? "font-semibold" : "text-label-2"}`}>{s.name}</span>
                </button>
              </li>
            ))}
          </Swipe>
        )}
        <div className={compact ? "px-3 pb-6 pt-4" : "px-5 pb-8 pt-5"}>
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
                        rounded={6}
                        eager={index < 4}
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
