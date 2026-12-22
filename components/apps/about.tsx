"use client";

import Link from "next/link";
import { site } from "@/lib/content";
import { useViewport } from "@/lib/hooks";
import { Monogram } from "../icons/glyphs";
import { LinkButton } from "../ui/bits";

export default function About() {
  const { w, h } = useViewport();
  const source = site.projects.find((p) => p.slug === "new-portfolio")?.code;
  const rows: [string, string][] = [
    ["Owner", site.profile.name],
    ["Built with", "Next.js, TypeScript, Motion"],
    ["Icons", "Drawn for this site"],
    ["Your display", `${w} × ${h}`],
  ];
  return (
    <div data-drag className="flex h-full flex-col items-center bg-window px-6 pb-6 pt-12 text-center">
      <span className="grid h-[104px] w-[150px] place-items-center rounded-[10px] bg-[#17191c] text-[#f5f5f2] shadow-[0_1px_0_#fff3_inset,0_8px_18px_-8px_rgb(0_0_0/.5)]">
        <Monogram size={40} />
      </span>
      <span className="h-[8px] w-[176px] rounded-b-[8px] rounded-t-[2px] bg-gradient-to-b from-[#d9dce1] to-[#a9afb8]" aria-hidden="true" />
      <h2 className="mt-5 text-xl font-semibold">Portfolio</h2>
      <p className="text-label-2">{site.profile.role}</p>
      <dl className="mt-5 grid grid-cols-[1fr_1.35fr] gap-x-3 gap-y-1.5 text-xs">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-right font-medium">{label}</dt>
            <dd className="text-left text-label-2">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex gap-2">
        {source && <LinkButton href={source}>View source</LinkButton>}
        <Link href="/simple" className="inline-flex min-h-[28px] items-center rounded-[6px] bg-control px-3 text-sm font-medium shadow-control">
          Simple view
        </Link>
      </div>
    </div>
  );
}
