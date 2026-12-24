"use client";

import { useMemo, useRef, useState } from "react";
import { openApp } from "@/lib/actions";
import { site } from "@/lib/content";
import { play } from "@/lib/sound";
import { useMenus } from "@/lib/store/ui";
import { vcard } from "@/lib/vcard";
import { useSize, useWindow } from "../system/window-context";
import { Button, CopyButton } from "../ui/bits";
import { GRADES, type Grade } from "./contacts/colors";
import { CardFile } from "./contacts/file";
import { Poster } from "./contacts/poster";

const { profile } = site;

function save(card: string, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
  link.download = `${name.replace(/\s+/g, "-")}.vcf`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  play("good");
}

export default function Contacts() {
  const { id } = useWindow();
  const box = useRef<HTMLDivElement>(null);
  const { w, h } = useSize(box);
  const wide = w >= 620;
  const [{ grade, was }, setGrade] = useState<{ grade: Grade; was: Grade }>({ grade: GRADES[0], was: GRADES[0] });
  const card = useMemo(() => vcard(profile, window.location.origin), []);

  useMenus(id, () => [{ title: "Card", items: [{ label: "Save Contact Card", run: () => save(card, profile.name) }, { label: "New Message", run: () => openApp("mail") }] }], [card]);

  return (
    <div ref={box} className={`flex h-full bg-window ${wide ? "" : "scroll flex-col"}`}>
      <Poster grade={grade} was={was} beside={wide} low={wide && h < Math.min(380, w * 0.41) * 1.5} />
      <div className={`flex min-w-0 flex-1 flex-col ${wide ? "scroll" : "flex-none"}`}>
        <div data-drag className={wide ? "h-[26px] flex-none" : "h-[18px]"} />
        <div className="m-auto w-full max-w-[600px] px-6 pb-7 phone:px-4">
          <CardFile />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-3 gap-y-4">
            <span className="flex flex-wrap gap-2">
              <Button look="primary" glyph="download" onClick={() => save(card, profile.name)}>
                Save contact card
              </Button>
              <CopyButton text={profile.email} label="Copy email" />
            </span>
            <span role="radiogroup" aria-label="Color grade of the scene behind the portrait" className="flex">
              {GRADES.map((c) => (
                <button key={c.name} type="button" role="radio" aria-checked={c === grade} title={c.name} aria-label={c.name} onClick={() => c !== grade && setGrade({ grade: c, was: grade })} className="group grid size-[28px] place-items-center rounded-full touch:size-[40px]">
                  <span className="size-[18px] rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/.3)] ring-label ring-offset-2 ring-offset-window transition-shadow group-aria-checked:ring-2 touch:size-[24px]" style={{ background: c.dot }} />
                </button>
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
