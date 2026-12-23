"use client";

import { useState } from "react";
import { openApp } from "@/lib/actions";
import { useSettings } from "@/lib/store/settings";
import { Button } from "../../ui/bits";
import { Group, Row } from "./parts";

const PARTS: { key: string; name: string; color: string }[] = [
  { key: "gm.settings", name: "Settings", color: "#4f8df0" },
  { key: "gm.desktop", name: "Icon positions and sticky notes", color: "#f0b429" },
  { key: "gm.clock", name: "Clocks", color: "#ef6c57" },
  { key: "gm.chat", name: "Your chat, until you close this tab", color: "#34b566" },
];

/** What this site really keeps in the browser, in bytes. */
function read() {
  const size = (key: string) => {
    const value = localStorage.getItem(key) ?? sessionStorage.getItem(key);
    return value === null ? 0 : key.length + value.length;
  };
  const known = PARTS.map((p) => ({ ...p, bytes: size(p.key) }));
  const all = [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((k) => k.startsWith("gm.") && !PARTS.some((p) => p.key === k));
  return [...known, { key: "other", name: "Small things, such as the last note you opened", color: "#8b8f98", bytes: all.reduce((sum, k) => sum + size(k), 0) }].filter((p) => p.bytes > 0);
}
const words = (bytes: number) => (bytes < 1000 ? `${bytes} bytes` : `${(bytes / 1000).toFixed(1)} KB`);

export function General() {
  const reset = useSettings((s) => s.reset);
  const [done, setDone] = useState(false);
  const [parts] = useState(read);
  const total = parts.reduce((sum, p) => sum + p.bytes, 0);
  return (
    <>
      <section className="rounded-[14px] bg-window-2 p-4 shadow-[inset_0_0_0_0.5px_var(--hairline)]">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-medium">Saved in this browser</h3>
          <span className="tnum text-label-2">{words(total)}</span>
        </div>
        <div aria-hidden="true" className="mt-3 flex h-[22px] gap-[2px] overflow-hidden rounded-[7px] bg-fill">
          {parts.map((p) => <i key={p.key} className="min-w-[5px] shadow-[inset_0_1px_0_rgb(255_255_255/.35)]" style={{ flexGrow: p.bytes, background: p.color }} />)}
        </div>
        <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-x-6 gap-y-1.5">
          {parts.map((p) => (
            <li key={p.key} className="flex items-baseline gap-2 text-xs">
              <i className="size-[9px] flex-none translate-y-px rounded-full" style={{ background: p.color }} />
              <span className="min-w-0 flex-1">{p.name}</span>
              <span className="tnum text-label-2">{words(p.bytes)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-label-2">That is all of it. Nothing here is sent anywhere, except a question you send in Messages and a letter you send in Mail.</p>
      </section>
      <Group>
        <Row label="Reset settings" note="Appearance, wallpaper, Dock, motion and sound">
          <Button
            glyph={done ? "check" : undefined}
            onClick={() => {
              reset();
              setDone(true);
              window.setTimeout(() => setDone(false), 1800);
            }}
          >
            <span aria-live="polite">{done ? "Done" : "Reset"}</span>
          </Button>
        </Row>
        <Row label="About this portfolio" note="What it is and how it was built">
          <Button onClick={(e) => openApp("about", undefined, e.currentTarget)}>Show</Button>
        </Row>
      </Group>
    </>
  );
}
