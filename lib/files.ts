import { apps, launchable, type AppId } from "./apps";
import { byType, codeFile, site, SHOW_TODO } from "./content";
import type { Params } from "./links";

/** The portfolio as a tree of files, for Finder and the Terminal. */

export type FileArt =
  | { type: "folder"; emblem?: string }
  | { type: "app"; app: AppId }
  | { type: "file"; tag: string }
  | { type: "image"; src: string }
  | { type: "trash" };

export interface FileNode {
  /** Path without a leading slash, e.g. "projects/safetrack". "" is the top. */
  path: string;
  name: string;
  kind: string;
  art: FileArt;
  date?: string;
  /** One line about it, shown in the column view. */
  note?: string;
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
const file = (path: string, name: string, kind: string, tag: string, open: FileNode["open"], more: Partial<FileNode> = {}): FileNode => ({
  path,
  name,
  kind,
  art: { type: "file", tag },
  open,
  ...more,
});

const aboutFolder: FileNode = {
  path: "about",
  name: "About Me",
  kind: "Folder",
  art: { type: "folder", emblem: "person" },
  note: about.shortBio,
  children: [
    file("about/short-bio", "Short bio.txt", "Plain text", "TXT", { app: "notes", params: { item: "short-bio" } }, { note: about.shortBio }),
    file("about/long-bio", "Long bio.md", "Markdown document", "MD", { app: "notes", params: { item: "long-bio" } }, { note: about.longBio[0] }),
    file("about/values", "Values.md", "Markdown document", "MD", { app: "notes", params: { item: "values" } }, { note: about.values.map((v) => v.title).join(", ") }),
    ...(about.funFacts.length || SHOW_TODO
      ? [file("about/fun-facts", "Fun facts.txt", "Plain text", "TXT", { app: "notes", params: { item: "fun-facts" } })]
      : []),
    ...(profile.portrait
      ? [{ path: "about/portrait", name: "Portrait.webp", kind: "Image", art: { type: "image", src: profile.portrait }, note: profile.portraitAlt, open: { app: "photos", params: { item: "Portraits" } } } satisfies FileNode]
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
    children: [
      { path: `projects/${p.slug}/case-study`, name: "Case study", kind: "Web page", art: { type: "app", app: "safari" }, date: p.year, note: p.outcome, open: { app: "safari", params: { project: p.slug } } },
      ...(p.live ? [{ path: `projects/${p.slug}/live-site`, name: "Live site", kind: "Web link", art: { type: "file", tag: "LINK" }, note: p.live.replace(/^https?:\/\//, ""), href: p.live } satisfies FileNode] : []),
      ...(p.code ? [{ path: `projects/${p.slug}/source`, name: "Source code", kind: "Web link", art: { type: "file", tag: "LINK" }, note: p.code.replace(/^https?:\/\//, ""), href: p.code } satisfies FileNode] : []),
      ...(p.downloads ?? []).map<FileNode>((d) => ({ path: `projects/${p.slug}/${d.device}-app`, name: d.file, kind: d.device === "phone" ? "Android app" : "Wear OS app", art: { type: "file", tag: "APK" }, date: month(d.date), note: `${d.size}, for ${d.needs}`, href: d.url })),
      ...p.images.map<FileNode>((image, i) => ({
        path: `projects/${p.slug}/image-${i + 1}`,
        name: `${pictureName(image.caption, p.images.map((other) => other.caption))}.webp`,
        kind: "Image",
        art: { type: "image", src: image.src },
        date: p.year,
        note: image.alt,
        open: { app: "safari", params: { project: p.slug } },
      })),
    ],
  })),
};

const certificatesFolder: FileNode = {
  path: "certificates",
  name: "Certificates",
  kind: "Folder",
  art: { type: "folder" },
  note: "Awards, exams and competitions",
  children: site.certificates.map((c) => ({
    path: `certificates/${c.id}`,
    name: c.title || "[TODO] Certificate",
    kind: "Certificate",
    art: { type: "image", src: c.image },
    date: month(c.date),
    note: `${c.issuer}. ${c.detail}`,
    open: { app: "wallet", params: { item: c.id } },
  })),
};

const skillsFolder: FileNode = {
  path: "skills",
  name: "Skills",
  kind: "Folder",
  art: { type: "folder", emblem: "code" },
  note: "What I use, and where I used it",
  children: byType(site.skills).map(({ category, skills }) => ({
    path: `skills/${slug(category)}`,
    name: category,
    kind: "Folder",
    art: { type: "folder" },
    children: skills.map((s) => {
      const code = codeFile(s);
      const [, ending = "file"] = code?.name.match(/\.(\w+)$/) ?? [];
      return {
        path: `skills/${slug(category)}/${slug(s.name)}`,
        name: s.name,
        kind: code ? "Source file" : "Skill",
        art: { type: "file", tag: code ? ending.toUpperCase() : "SKILL" },
        note: s.usedFor,
        open: code ? { app: "vscode", params: { item: code.path } } : { app: "activity", params: { item: s.name } },
      };
    }),
  })),
};

const photosFolder: FileNode = {
  path: "photos",
  name: "Photos",
  kind: "Folder",
  art: { type: "folder" },
  children: site.albums.map((album) => ({
    path: `photos/${slug(album.name)}`,
    name: album.name,
    kind: "Album",
    art: { type: "folder" },
    children: album.photos.map((photo, i) => ({
      path: `photos/${slug(album.name)}/${i + 1}`,
      name: `${photo.caption}.webp`,
      kind: "Image",
      art: { type: "image", src: photo.src },
      note: photo.alt,
      open: { app: "photos", params: { item: album.name } },
    })),
  })),
};

const applications: FileNode = {
  path: "applications",
  name: "Applications",
  kind: "Folder",
  art: { type: "folder", emblem: "window" },
  children: launchable
    .filter((a) => a.id !== "trash")
    .map((a) => ({ path: `applications/${a.id}`, name: a.name, kind: "Application", art: { type: "app", app: a.id }, note: a.about, open: { app: a.id } })),
};

export const home: FileNode = {
  path: "",
  name: profile.firstName,
  kind: "Home folder",
  art: { type: "folder", emblem: "person" },
  children: [
    aboutFolder,
    projectsFolder,
    ...(site.certificates.length ? [certificatesFolder] : []),
    ...(site.skills.length ? [skillsFolder] : []),
    ...(site.albums.length ? [photosFolder] : []),
    ...(site.hasResume || SHOW_TODO ? [file("resume", "Resume.pdf", "PDF document", "PDF", { app: "preview" }, { note: "View, print or download" })] : []),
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
  return [...index.values()].filter((n) => n.path && `${n.name} ${n.note ?? ""}`.toLowerCase().includes(q)).slice(0, 60);
}
