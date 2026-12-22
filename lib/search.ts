import { appPath, type Params } from "./links";
import { launchable, type AppId } from "./apps";
import { codeFile, site } from "./content";

export interface Entry {
  id: string;
  group: "Apps" | "Projects" | "Services" | "Skills" | "Certificates" | "Documents";
  title: string;
  detail: string;
  app: AppId;
  params?: Params;
  /** Extra words to match on. Not shown. */
  words: string;
}

const month = (date: string) => date.slice(0, 4);

/** Everything Spotlight can find. */
export const catalog: Entry[] = [
  ...launchable.map<Entry>((a) => ({ id: `app:${a.id}`, group: "Apps", title: a.name, detail: a.about, app: a.id, words: a.keywords })),
  ...site.projects.map<Entry>((p) => ({
    id: `project:${p.slug}`,
    group: "Projects",
    title: p.title,
    detail: p.tagline,
    app: "safari",
    params: { project: p.slug },
    words: [p.year, p.role, ...p.stack].join(" "),
  })),
  ...(site.hasResume
    ? [{ id: "doc:resume", group: "Documents", title: "Resume.pdf", detail: "Open, print or download", app: "preview", words: "cv curriculum vitae hire" } satisfies Entry]
    : []),
  { id: "doc:bio", group: "Documents", title: "About me", detail: "Bio, values and more", app: "notes", words: "who is bio background story values" },
  { id: "doc:experience", group: "Documents", title: "Experience and education", detail: "On the calendar", app: "calendar", words: "work school university history" },
  ...site.skills.map<Entry>((s) => ({
    id: `skill:${s.name}`,
    group: "Skills",
    title: s.name,
    detail: s.usedFor || s.category,
    app: codeFile(s) ? "vscode" : "activity",
    params: { item: codeFile(s)?.path ?? s.name },
    words: `${s.category} ${s.group ?? ""}`,
  })),
  ...site.services.map<Entry>((s) => ({
    id: `service:${s.id}`,
    group: "Services",
    title: s.name,
    detail: s.subtitle,
    app: "appstore",
    params: { item: s.id },
    words: `${s.category} hire service`,
  })),
  ...site.certificates.map<Entry>((c) => ({
    id: `cert:${c.id}`,
    group: "Certificates",
    title: c.title,
    detail: `${c.issuer}, ${month(c.date)}`,
    app: "wallet",
    params: { item: c.id },
    words: `${c.detail} award`,
  })),
];

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function score(entry: Entry, terms: string[]): number {
  const title = plain(entry.title);
  const rest = plain(`${entry.detail} ${entry.words}`);
  let total = 0;
  for (const term of terms) {
    if (title === term) total += 120;
    else if (title.startsWith(term)) total += 80;
    else if (title.split(/[\s/&.,-]+/).some((word) => word.startsWith(term))) total += 60;
    else if (title.includes(term)) total += 34;
    else if (rest.split(/[\s/&.,-]+/).some((word) => word.startsWith(term))) total += 20;
    else if (rest.includes(term)) total += 8;
    else return 0;
  }
  const bonus = { Projects: 8, Documents: 7, Apps: 6, Services: 3, Certificates: 2, Skills: 0 }[entry.group];
  return total / terms.length + bonus - title.length * 0.05;
}

export function search(query: string, limit = 9): Entry[] {
  const terms = plain(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return catalog
    .map((entry) => ({ entry, points: score(entry, terms) }))
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map((r) => r.entry);
}

export const entryPath = (entry: Entry) => appPath(entry.app, entry.params);
