"use client";

import type { ReactNode } from "react";
import { openApp } from "@/lib/actions";
import { apps, isAppId, type AppId } from "@/lib/apps";
import { projectBySlug, site } from "@/lib/content";
import { appPath, type Params } from "@/lib/links";
import { useWindow } from "../system/window-context";
import { AppIcon, FileIcon, FolderIcon, TrashIcon } from "../icons/app-icons";
import { Button, CopyButton } from "../ui/bits";

interface Facts {
  icon: ReactNode;
  title: string;
  rows: [string, string][];
  about: string;
  /** Where the item opens. */
  target: { app: AppId; params?: Params } | null;
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function describe(item: string): Facts {
  const [kind, id = ""] = item.split(":");

  if (kind === "app" && isAppId(id)) {
    const app = apps[id];
    return { icon: <AppIcon id={id} size={60} />, title: app.name, rows: [["Kind", "Application"]], about: app.about, target: { app: id } };
  }
  if (kind === "project") {
    const p = projectBySlug(id);
    if (p)
      return {
        icon: <FolderIcon size={64} emblem={p.emblem} />,
        title: p.title,
        rows: [
          ["Kind", "Project"],
          ["Year", p.year],
          ["Role", p.role],
          ["Built with", p.stack.join(", ")],
        ],
        about: p.tagline,
        target: { app: "safari", params: { project: p.slug } },
      };
  }
  if (item === "folder:about")
    return {
      icon: <FolderIcon size={64} emblem="person" />,
      title: "About Me",
      rows: [
        ["Kind", "Folder"],
        ["Contains", "Bio, contact card, education and certificates"],
      ],
      about: site.about.shortBio,
      target: { app: "finder", params: { item: "about" } },
    };
  if (item === "resume")
    return {
      icon: <FileIcon size={60} tag="PDF" />,
      title: "Resume.pdf",
      rows: [
        ["Kind", "PDF document"],
        ["Owner", site.profile.name],
      ],
      about: "View it here, print it, or download a copy.",
      target: { app: "preview" },
    };
  if (item === "trash")
    return {
      icon: <TrashIcon size={60} full />,
      title: "Don't Look",
      rows: [
        ["Kind", "Trash can"],
        ["Contains", count(site.trash.length, "item")],
      ],
      about: "Ideas that did not make it. You were told not to look.",
      target: { app: "trash" },
    };
  return {
    icon: <AppIcon id="about" size={60} />,
    title: "Portfolio",
    rows: [
      ["Kind", "Desktop"],
      ["Owner", site.profile.name],
      ["Projects", String(site.projects.length)],
      ["Certificates", String(site.certificates.length)],
      ["Skills", String(site.skills.length)],
    ],
    about: site.about.shortBio,
    target: null,
  };
}

export default function Info() {
  const { params } = useWindow();
  const facts = describe(params.item ?? "portfolio");
  const path = facts.target ? appPath(facts.target.app, facts.target.params) : "/";

  return (
    <div className="scroll h-full p-4">
      <div className="flex items-center gap-3">
        {facts.icon}
        <h2 className="min-w-0 text-base font-semibold leading-tight">{facts.title}</h2>
      </div>
      <p className="mt-3 border-t border-line pt-3 text-label-2">{facts.about}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-line pt-3">
        {facts.rows
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-right text-label-2">{label}</dt>
              <dd className="selectable">{value}</dd>
            </div>
          ))}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
        {facts.target && (
          <Button look="primary" onClick={() => openApp(facts.target!.app, facts.target!.params)}>
            Open
          </Button>
        )}
        <CopyButton label="Copy link" text={`${window.location.origin}${path}`} />
      </div>
    </div>
  );
}
