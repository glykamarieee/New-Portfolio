/**
 * Shapes for everything in /content.
 *
 * A blank string ("") or an empty list means "not supplied yet".
 * While you work locally it shows up as a [TODO] tag. On the live site the
 * blank is left out, and an app with nothing in it is hidden.
 */

export interface Social {
  label: string;
  handle: string;
  url: string;
}

export interface Profile {
  name: string;
  firstName: string;
  monogram: string;
  /** Short role line, used under your name. */
  role: string;
  city: string;
  country: string;
  /** City level only. Used for the map, the weather and nothing else. */
  latitude: number;
  longitude: number;
  timeZone: string;
  /** e.g. "Open to remote work worldwide" */
  remote: string;
  /** e.g. "Not looking to relocate" */
  relocation: string;
  availability: string;
  /** Your usual working hours, 24-hour clock, your time zone. */
  workingHours: { start: number; end: number } | null;
  email: string;
  socials: Social[];
  /** File in /public. Preview and the desktop icon appear once it exists. */
  resume: string;
  portrait: string;
  portraitAlt: string;
  /** Calendly, Cal.com or similar. */
  bookingUrl: string;
  /** Video file in /public, or a direct link to one. */
  introVideo: string;
  introVideoPoster: string;
}

export interface Value {
  title: string;
  body: string;
}

export interface About {
  shortBio: string;
  longBio: string[];
  values: Value[];
  funFacts: string[];
}

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface ProjectSection {
  heading: string;
  body: string;
}

/** An app people can install themselves. */
export interface Download {
  device: "phone" | "watch";
  name: string;
  file: string;
  url: string;
  size: string;
  /** What it runs on. */
  needs: string;
  version: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface Project {
  /** Used in the link: /?app=safari&project=<slug> */
  slug: string;
  title: string;
  year: string;
  role: string;
  /** What it is, in one short phrase. */
  tagline: string;
  stack: string[];
  problem: string;
  outcome: string;
  /** Optional: a sequence that explains how it works, step by step. */
  flow: { step: string; detail: string }[];
  /** Optional longer notes. */
  sections: ProjectSection[];
  live: string;
  code: string;
  /** Optional: app files to install. */
  downloads?: Download[];
  /** Video file in /public, or a direct link to one. */
  video: string;
  images: ProjectImage[];
  /** Two colors for the top of its page. */
  color: { base: string; ink: string };
  /**
   * Its icon. Use the slug when /public/brand/projects has an icon file for it,
   * or one of the drawn marks: pin, watch, bottle, film, window, code or star.
   */
  emblem: string;
}

export interface Certificate {
  id: string;
  /** One or two words, set large on the pass. */
  mark: string;
  title: string;
  issuer: string;
  /** YYYY, YYYY-MM or YYYY-MM-DD */
  date: string;
  /** What it was for, in one line. */
  detail: string;
  /** Online credential page, if there is one. */
  url: string;
  image: string;
  imageAlt: string;
  /** Pass color. */
  color: string;
}

export interface TimelineEntry {
  organization: string;
  role: string;
  /** YYYY or YYYY-MM */
  start: string;
  /** YYYY, YYYY-MM or "present" */
  end: string;
  /** How the dates should read, e.g. "A.Y. 2024–2025" */
  dates: string;
  location: string;
  points: string[];
}

export type Experience = TimelineEntry;

export interface Education extends TimelineEntry {
  honors: string[];
}

export type SkillCategory =
  | "Frontend"
  | "Mobile and watch"
  | "Backend"
  | "Database"
  | "AI and machine learning"
  | "Hardware"
  | "Maps and APIs"
  | "Hosting and deployment"
  | "Testing"
  | "Developer tools"
  | "Design"
  | "Video and filming"
  | "Learning now";

/** 1 learning, 2 basic, 3 comfortable, 4 confident, 5 expert. 0 = not set. */
export type SkillLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface Skill {
  name: string;
  category: SkillCategory;
  /** Heading inside the category, such as "Languages". */
  group?: string;
  level: SkillLevel;
  /** Project slugs that use it. */
  projects: string[];
  /** One line: what you use it for. */
  usedFor: string;
  /**
   * How it appears in VS Code. Leave out for skills that are not code.
   * `snippet` is a file in /content/snippets, pasted as plain text.
   */
  file?: {
    name: string;
    language: string;
    snippet?: string;
    /** Where the snippet comes from. */
    source?: { label: string; url: string };
  };
  /** Shown in the VS Code Extensions panel. */
  everyday?: boolean;
}

export interface Service {
  id: string;
  name: string;
  /** One short line under the name. */
  subtitle: string;
  category: string;
  description: string;
  includes: string[];
  /** Project slugs that show this service. */
  proof: string[];
  /** Picks the artwork and color of the listing. */
  icon: "code" | "phone" | "layout" | "film" | "camera";
}

export type EditTrack = "V2" | "V1" | "A1" | "A2";
export type EditKind = "cut" | "color" | "sound" | "motion";

export interface EditClip {
  track: EditTrack;
  /** Seconds. */
  start: number;
  end: number;
  kind: EditKind;
  label: string;
  /** What you did in this part of the edit. */
  note: string;
}

export interface VideoEdit {
  id: string;
  title: string;
  year: string;
  /** Video file in /public, or a direct link to one. */
  src: string;
  poster: string;
  /** Seconds. */
  duration: number;
  fps: number;
  software: string[];
  summary: string;
  clips: EditClip[];
  /** Two stills of the same frame. */
  before: string;
  after: string;
}

export interface Photo {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface Album {
  name: string;
  /** Behind the moving pictures at the top of the album, as #rrggbb. */
  color?: string;
  photos: Photo[];
}

export interface LearningItem {
  title: string;
  note: string;
  /** YYYY, YYYY-MM or blank */
  done: string;
  /** The `id` of its paper in certificates.ts, if there is one. */
  certificate?: string;
}

export interface StickyItem {
  text: string;
  done: boolean;
  /** Crosses itself out when the visitor opens this app. */
  doneWhen?: string;
}

export interface Book {
  title: string;
  author: string;
  status: "reading" | "finished" | "next";
  note: string;
}

export interface TrashItem {
  name: string;
  kind: string;
  size: string;
  /** Why it was thrown away. */
  reason: string;
}
