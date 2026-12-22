"use client";

import Image from "next/image";
import { useMemo, useRef } from "react";
import { openApp } from "@/lib/actions";
import { site, SHOW_TODO } from "@/lib/content";
import { useMenus } from "@/lib/store/ui";
import { vcard } from "@/lib/vcard";
import { Glyph, Monogram, type GlyphName } from "../icons/glyphs";
import { useSize, useWindow } from "../system/window-context";
import { Button, CopyIcon, Todo } from "../ui/bits";
import { QrCode } from "../ui/qr";

const FILE = "content/profile.ts";

function save(card: string, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
  link.download = `${name.replace(/\s+/g, "-")}.vcf`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

export default function Contacts() {
  const { id } = useWindow();
  const { profile } = site;
  const box = useRef<HTMLDivElement>(null);
  const { w } = useSize(box);
  const wide = w >= 560;
  const card = useMemo(() => vcard(profile, window.location.origin), [profile]);
  // Fewer lines make a coarser code, which cameras read more easily.
  const short = useMemo(() => vcard({ ...profile, socials: [] }, window.location.origin), [profile]);

  useMenus(id, () => [{ title: "Card", items: [{ label: "Save Contact Card", run: () => save(card, profile.name) }, { label: "New Message", run: () => openApp("mail") }] }], [card]);

  return (
    <div ref={box} className={`flex h-full bg-window ${wide ? "" : "scroll flex-col"}`}>
      <div data-drag className={`relative flex-none overflow-hidden bg-[#d9dbd9] ${wide ? "w-[38%] max-w-[310px]" : "h-[min(88vw,360px)]"}`}>
        {profile.portrait ? (
          <Image src={profile.portrait} alt={profile.portraitAlt} fill priority sizes="(min-width: 640px) 310px, 100vw" className={`object-cover ${wide ? "object-[50%_18%]" : "object-[50%_24%]"}`} draggable={false} />
        ) : (
          <span className="grid h-full place-items-center text-[#17191c]">
            <Monogram size={64} />
          </span>
        )}
      </div>

      <div className={`selectable min-w-0 flex-1 ${wide ? "scroll" : ""}`}>
        <div data-drag className={wide ? "h-[34px]" : "hidden"} />
        <div className="px-6 pb-6 pt-1 [[data-shell=phone]_&]:px-5 [[data-shell=phone]_&]:pt-5">
          <h2 className="text-2xl font-semibold leading-tight tracking-[-0.015em]">{profile.name}</h2>
          <p className="text-base text-label-2">{profile.role}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button look="primary" glyph="mail" onClick={(e) => openApp("mail", undefined, e.currentTarget)}>
              Write a message
            </Button>
            <Button glyph="download" onClick={() => save(card, profile.name)}>
              Save contact card
            </Button>
          </div>

          <dl className="mt-5 border-t border-line">
            <Row label="Email">
              <a href={`mailto:${profile.email}`} className="inline-flex min-h-[28px] min-w-0 items-center break-all text-accent-text hover:underline [[data-shell=phone]_&]:min-h-[44px]">
                {profile.email}
              </a>
              <CopyIcon text={profile.email} label="Copy email address" />
            </Row>
            {profile.socials.map((s) => (
              <Row key={s.label} label={s.label}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[28px] items-center gap-1.5 text-accent-text hover:underline [[data-shell=phone]_&]:min-h-[44px]">
                    {s.handle || s.url.replace(/^https?:\/\/(www\.)?/, "")}
                    <Glyph name="external" size={12} />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : (
                  <Todo file={FILE}>Your {s.label} link</Todo>
                )}
              </Row>
            ))}
            <Row label="Based in">
              <span>
                {profile.city}, {profile.country}
              </span>
              <Open app="findmy" glyph="pin" label="Show on map" />
            </Row>
            {(profile.availability || SHOW_TODO) && (
              <Row label="Availability">
                <span>{profile.availability || <Todo file={FILE}>Your availability</Todo>}</span>
              </Row>
            )}
          </dl>

          <div className="mt-5 flex items-center gap-4">
            <QrCode text={short} size={116} label="QR code that adds this contact to a phone" />
            <p className="max-w-[24ch] text-label-2">Scan with a phone camera to save the card there.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[40px] grid-cols-[104px_1fr] items-center gap-2 border-b border-line py-1 [[data-shell=phone]_&]:min-h-[52px]">
      <dt className="text-label-2">{label}</dt>
      <dd className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">{children}</dd>
    </div>
  );
}

function Open({ app, glyph, label }: { app: "findmy"; glyph: GlyphName; label: string }) {
  return (
    <Button look="quiet" glyph={glyph} onClick={(e) => openApp(app, undefined, e.currentTarget)}>
      {label}
    </Button>
  );
}
