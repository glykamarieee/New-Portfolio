import { about } from "@/content/about";
import { assistant } from "@/content/assistant";
import { certificates } from "@/content/certificates";
import { education, experience } from "@/content/experience";
import { books, learning, todos, trash } from "@/content/extras";
import { albums, videoEdits } from "@/content/media";
import { profile } from "@/content/profile";
import { projects, thisSite } from "@/content/projects";
import { services } from "@/content/services";
import { skills } from "@/content/skills";
import type { Skill, SkillCategory } from "@/content/types";

/**
 * True while working locally: blanks show as [TODO] and every app is visible.
 * False on a deployed site: blanks are left out and empty apps are hidden.
 */
export const SHOW_TODO = process.env.NEXT_PUBLIC_SHOW_TODO
  ? process.env.NEXT_PUBLIC_SHOW_TODO === "1"
  : process.env.NODE_ENV !== "production";

const isSet = (value: string) => value.trim() !== "";

function filled<T>(list: T[], key: (item: T) => string): T[] {
  return list.filter((item) => SHOW_TODO || isSet(key(item)));
}

/** Everything the interface reads. Components never import /content directly. */
export const site = {
  profile: { ...profile, socials: filled(profile.socials, (s) => s.url) },
  about,
  source: thisSite,
  projects: filled(projects, (p) => p.title),
  certificates: filled(certificates, (c) => c.title),
  experience: filled(experience, (e) => e.organization),
  education: filled(education, (e) => e.organization),
  skills: filled(skills, (s) => s.name),
  services: filled(services, (s) => s.name),
  albums: albums
    .map((album) => ({ ...album, photos: filled(album.photos, (p) => p.src) }))
    .filter((album) => SHOW_TODO || album.photos.length > 0),
  edits: filled(videoEdits, (v) => (isSet(v.title) ? v.src : "")),
  learning: filled(learning, (l) => l.title),
  books: filled(books, (b) => b.title),
  todos,
  trash,
  assistant: { ...assistant, name: assistant.name || `${profile.firstName}'s assistant` },
  hasResume: process.env.NEXT_PUBLIC_HAS_RESUME === "1",
  /** True when the server had a Gemini key at build time. The key itself stays there. */
  hasAssistant: process.env.NEXT_PUBLIC_HAS_ASSISTANT === "1",
};

export const projectBySlug = (slug: string | undefined) => site.projects.find((p) => p.slug === slug);

/** What each skill level means, 1 to 5. */
export const LEVELS = ["", "Learning", "Basic", "Comfortable", "Confident", "Expert"] as const;

/** Projects that use a skill, in portfolio order. */
export const projectsUsing = (slugs: string[]) => site.projects.filter((p) => slugs.includes(p.slug));

/** The folder each type has in VS Code. */
export const FOLDERS: Record<SkillCategory, string> = {
  Languages: "languages",
  Frontend: "frontend",
  "Mobile and wearable": "mobile",
  Backend: "backend",
  Databases: "databases",
  "AI and machine learning": "ai",
  "Networking and IoT": "hardware",
  "Maps and APIs": "apis",
  "Cloud and deployment": "cloud",
  Testing: "testing",
  "Developer tools": "tools",
  "Design and 3D": "design",
  "Video and filming": "video",
  "Learning now": "learning",
};

/** The skill's file in VS Code, once there is something to say in it. */
export const codeFile = (skill: Skill) =>
  skill.file && (SHOW_TODO || skill.file.snippet || isSet(skill.usedFor)) ? { ...skill.file, path: `${FOLDERS[skill.category]}/${skill.file.name}` } : undefined;

export interface SkillType {
  category: SkillCategory;
  skills: Skill[];
  /** The headings inside the type. A type without any has one, with no name. */
  groups: { name: string; skills: Skill[] }[];
}

/** Skills by type, then by the headings inside each type. Keeps the order of the file. */
export function byType(list: Skill[]): SkillType[] {
  return [...new Set(list.map((s) => s.category))].map((category) => {
    const skills = list.filter((s) => s.category === category);
    const names = [...new Set(skills.map((s) => s.group ?? ""))];
    return { category, skills, groups: names.map((name) => ({ name, skills: skills.filter((s) => (s.group ?? "") === name) })) };
  });
}

/** Everything a project is built with. The short list for its header is in projects.ts. */
export const stackOf = (slug: string) => byType(site.skills.filter((s) => s.projects.includes(slug)));

/** What each section needs before it is worth opening. */
export const has = {
  projects: projects.some((p) => isSet(p.title)),
  certificates: certificates.some((c) => isSet(c.title)),
  timeline: [...experience, ...education].some((e) => isSet(e.organization)),
  place: isSet(profile.city) && isSet(profile.timeZone),
  photos: albums.some((a) => a.photos.some((p) => isSet(p.src))),
  /** FaceTime needs something to do: a video to play or a call to book. */
  call: isSet(profile.introVideo) || isSet(profile.bookingUrl),
  learning: learning.some((l) => isSet(l.title)),
  services: services.some((s) => isSet(s.name)),
  skills: skills.some((s) => isSet(s.name)),
  edits: videoEdits.some((v) => isSet(v.title) && isSet(v.src)),
  books: books.some((b) => isSet(b.title)),
  resume: site.hasResume,
  github: profile.socials.some((s) => s.label === "GitHub" && isSet(s.url)),
};

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
