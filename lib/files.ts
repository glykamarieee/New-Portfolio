import type { FolderTint } from "@/components/icons/app-icons";
import type { SkillCategory } from "@/content/types";
import { apps, launchable, type AppId } from "./apps";
import { byType, codeFile, LEVELS, projectsUsing, site, SHOW_TODO } from "./content";
import type { Params } from "./links";

/** The portfolio as a tree of files, for Finder and the Terminal. */

export type FileArt =
  /** `inside` looks out of the folder. Projects have their own scene, chosen by the emblem. */
  | { type: "folder"; emblem?: string; tint?: FolderTint; inside?: FileArt[] }
  | { type: "app"; app: AppId }
  /** A page with its own first lines on it. */
  | { type: "text"; tag: string; lines: string[] }
  /** A page with the logo of a skill. */
  | { type: "code"; tag: string; skill: string }
  | { type: "skill"; name: string; category: SkillCategory }
  | { type: "site"; src: string }
  | { type: "package"; project: string }
  | { type: "image"; src: string };

export interface FileNode {
  /** Path without a leading slash, e.g. "projects/safetrack". "" is the top. */
  path: string;
  name: string;
  kind: string;
  art: FileArt;
  date?: string;
  /** A sentence about it. */
  note?: string;
  /** Shown beside the preview, such as ["Year", "2026"]. */
  facts?: [label: string, value: string][];
  /** The text of a text file, one string for each paragraph. */
  text?: string[];
  /** The file in VS Code that has its code. */
  code?: string;
  /** Skills behind a project, shown as logos. */
  stack?: string[];
  children?: FileNode[];
  open?: { app: AppId; params?: Params };
  href?: string;
}

/** "C++" becomes "cpp", so it does not land on the same path as "C". */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\+/g, "p")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const month = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  if (!m) return date;
  return new Date(y, m - 1, d || 1).toLocaleDateString("en-US", { year: "numeric", month: "short", ...(d ? { day: "numeric" } : {}) });
};

const { profile, about } = site;
const bare = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
/** The top of the resume, for its small picture. */
const resumePage = [profile.name, profile.role, about.shortBio, ...[...site.experience, ...site.education].filter((e) => e.organization).map((e) => `${e.role}, ${e.organization}`), ...site.projects.map((p) => `${p.title}: ${p.tagline}`)];
const page = (path: string, name: string, kind: string, tag: string, item: string, text: string[], note?: string): FileNode => ({
  path,
  name,
  kind,
  art: { type: "text", tag, lines: text },
  text,
  note,
  open: { app: "notes", params: { item } },
});
const image = (src: string): FileArt => ({ type: "image", src });

const aboutFolder: FileNode = {
  path: "about",
  name: "About Me",
  kind: "Folder",
  art: { type: "folder", emblem: "person" },
  note: about.shortBio,
  children: [
    page("about/short-bio", "Short bio.txt", "Plain text", "TXT", "short-bio", [about.shortBio]),
    page("about/long-bio", "Long bio.md", "Markdown document", "MD", "long-bio", about.longBio),
    page("about/values", "Values.md", "Markdown document", "MD", "values", about.values.map((v) => `${v.title}. ${v.body}`)),
    ...(about.funFacts.length || SHOW_TODO ? [page("about/fun-facts", "Fun facts.txt", "Plain text", "TXT", "fun-facts", about.funFacts)] : []),
    ...(profile.portrait
      ? [{ path: "about/portrait", name: "Portrait.webp", kind: "Image", art: image(profile.portrait), note: profile.portraitAlt, open: { app: "photos", params: { item: "Portraits" } } } satisfies FileNode]
      : []),
    { path: "about/contact", name: "Contact card", kind: "Contact", art: { type: "app", app: "contacts" }, note: "Email, links and a card to save", open: { app: "contacts" } },
    ...(apps.calendar.visible
      ? [{ path: "about/timeline", name: "Experience and education", kind: "Calendar", art: { type: "app", app: "calendar" }, note: "Work and school as calendar events", open: { app: "calendar" } } satisfies FileNode]
      : []),
  ],
};

const firstPart = (caption: string) => caption.split(/[,.:]/)[0];
/** The start of the caption, or all of it when another picture starts the same way. */
const pictureName = (caption: string, all: string[]) =>
  all.filter((other) => firstPart(other) === firstPart(caption)).length > 1 ? caption.replace(/[,.:]/g, "") : firstPart(caption);

const projectsFolder: FileNode = {
  path: "projects",
  name: "Projects",
  kind: "Folder",
  art: { type: "folder", emblem: "star" },
  note: "One folder per project",
  children: site.projects.map((p) => ({
    path: `projects/${p.slug}`,
    name: p.title || "[TODO] Project",
    kind: "Project",
    art: { type: "folder", emblem: p.emblem },
    date: p.year,
    note: p.tagline,
    facts: [["Year", p.year], ["Role", p.role]],
    stack: p.stack,
    children: [
      { path: `projects/${p.slug}/case-study`, name: "Case study", kind: "Web page", art: { type: "app", app: "safari" }, date: p.year, note: p.outcome, open: { app: "safari", params: { project: p.slug } } },
      ...(p.live ? [{ path: `projects/${p.slug}/live-site`, name: "Live site", kind: "Web link", art: { type: "site", src: p.images[0]?.src ?? "" }, note: "The real site, in a new tab", facts: [["Address", bare(p.live)]], href: p.live } satisfies FileNode] : []),
      ...(p.code ? [{ path: `projects/${p.slug}/source`, name: "Source code", kind: "Web link", art: { type: "code", tag: "WEB", skill: "GitHub" }, note: "The repository on GitHub", facts: [["Address", bare(p.code)]], href: p.code } satisfies FileNode] : []),
      ...(p.downloads ?? []).map<FileNode>((d) => ({ path: `projects/${p.slug}/${d.device}-app`, name: d.file, kind: d.device === "phone" ? "Android app" : "Wear OS app", art: { type: "package", project: p.slug }, date: month(d.date), note: "Downloads from Google Drive", facts: [["Version", d.version], ["Size", d.size], ["Needs", d.needs]], href: d.url })),
      ...p.images.map<FileNode>((shot, i) => ({
        path: `projects/${p.slug}/image-${i + 1}`,
        name: `${pictureName(shot.caption, p.images.map((other) => other.caption))}.webp`,
        kind: "Image",
        art: image(shot.src),
        date: p.year,
        note: shot.alt,
        facts: [["Dimensions", `${shot.width} × ${shot.height}`]],
        open: { app: "safari", params: { project: p.slug } },
      })),
    ],
  })),
};

const certificatesFolder: FileNode = {
  path: "certificates",
  name: "Certificates",
  kind: "Folder",
  art: { type: "folder", tint: "amber", inside: site.certificates.filter((c) => c.image).slice(0, 3).map((c) => image(c.image)) },
  note: "Awards, exams and competitions",
  children: site.certificates.map((c) => ({
    path: `certificates/${c.id}`,
    name: c.title || "[TODO] Certificate",
    kind: "Certificate",
    art: image(c.image),
    date: month(c.date),
    note: c.detail,
    facts: [["From", c.issuer]],
    open: { app: "wallet", params: { item: c.id } },
  })),
};

const logo = (s: { name: string; category: SkillCategory }): FileArt => ({ type: "skill", name: s.name, category: s.category });
const skillsFolder: FileNode = {
  path: "skills",
  name: "Skills",
  kind: "Folder",
  art: { type: "folder", tint: "slate", inside: ["Figma", "TypeScript", "React"].flatMap((name) => site.skills.filter((s) => s.name === name)).map(logo) },
  note: "What I use, and where I used it",
  children: byType(site.skills).map(({ category, skills }) => ({
    path: `skills/${slug(category)}`,
    name: category,
    kind: "Folder",
    art: { type: "folder", tint: "slate", inside: skills.map(logo) },
    children: skills.map((s) => {
      const code = codeFile(s);
      const [, ending = "file"] = code?.name.match(/\.(\w+)$/) ?? [];
      return {
        path: `skills/${slug(category)}/${slug(s.name)}`,
        name: s.name,
        kind: code ? "Source file" : "Skill",
        art: code ? { type: "code", tag: ending.toUpperCase(), skill: s.name } : logo(s),
        note: s.usedFor,
        code: code?.path,
        facts: [
          ...(s.level ? [["Level", LEVELS[s.level]] as [string, string]] : []),
          ...(s.projects.length ? [["Used in", projectsUsing(s.projects).map((p) => p.title).join(", ")] as [string, string]] : []),
        ],
        open: code ? { app: "vscode", params: { item: code.path } } : { app: "activity", params: { item: s.name } },
      };
    }),
  })),
};

const photosFolder: FileNode = {
  path: "photos",
  name: "Photos",
  kind: "Folder",
  note: "Portraits, and screens from the projects",
  art: { type: "folder", tint: "rose", inside: site.albums.flatMap((album) => album.photos.slice(0, 1)).slice(0, 3).map((p) => image(p.src)) },
  children: site.albums.map((album) => ({
    path: `photos/${slug(album.name)}`,
    name: album.name,
    kind: "Album",
    art: { type: "folder", tint: "rose", inside: album.photos.slice(0, 3).map((p) => image(p.src)) },
    children: album.photos.map((photo, i) => ({
      path: `photos/${slug(album.name)}/${i + 1}`,
      name: `${photo.caption}.webp`,
      kind: "Image",
      art: image(photo.src),
      note: photo.alt,
      facts: [["Dimensions", `${photo.width} × ${photo.height}`]],
      open: { app: "photos", params: { item: album.name } },
    })),
  })),
};

const applications: FileNode = {
  path: "applications",
  name: "Applications",
  kind: "Folder",
  note: "Every app on this desktop",
  art: { type: "folder", inside: [{ type: "app", app: "photos" }, { type: "app", app: "safari" }, { type: "app", app: "messages" }] },
  children: launchable
    .filter((a) => a.id !== "trash")
    .map((a) => ({ path: `applications/${a.id}`, name: a.name, kind: "Application", art: { type: "app", app: a.id }, note: a.about, open: { app: a.id } })),
};

export const home: FileNode = {
  path: "",
  name: profile.firstName,
  kind: "Home folder",
  note: "Everything on this desktop, as files",
  art: { type: "folder", emblem: "person" },
  children: [
    aboutFolder,
    projectsFolder,
    ...(site.certificates.length ? [certificatesFolder] : []),
    ...(site.skills.length ? [skillsFolder] : []),
    ...(site.albums.length ? [photosFolder] : []),
    ...(site.hasResume || SHOW_TODO ? [{ path: "resume", name: "Resume.pdf", kind: "PDF document", art: { type: "text", tag: "PDF", lines: resumePage }, note: "View, print or download", open: { app: "preview" } } satisfies FileNode] : []),
    applications,
  ],
};

const index = new Map<string, FileNode>();
const add = (node: FileNode) => {
  index.set(node.path, node);
  node.children?.forEach(add);
};
add(home);

export const nodeAt = (path: string | undefined) => index.get(path ?? "");
export const parentOf = (path: string) => path.split("/").slice(0, -1).join("/");

/** The folder and everything above it, from the top down. */
export function trail(path: string): FileNode[] {
  const parts = path ? path.split("/") : [];
  return [home, ...parts.map((_, i) => index.get(parts.slice(0, i + 1).join("/"))).filter((n): n is FileNode => Boolean(n))];
}

export function findFiles(query: string): FileNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return [...index.values()].filter((n) => n.path && [n.name, n.note, ...(n.text ?? [])].join(" ").toLowerCase().includes(q)).slice(0, 60);
}
