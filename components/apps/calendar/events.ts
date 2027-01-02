import { site } from "@/lib/content";
import { month, parseDay, span } from "@/lib/dates";

export type Kind = "education" | "experience" | "awards" | "availability";

/** Each calendar keeps its color everywhere. Text stays in the text colors. */
export const CALENDARS: Record<Kind, { name: string; color: string }> = {
  education: { name: "Education", color: "#2b70d9" },
  experience: { name: "Experience", color: "#e07a1f" },
  awards: { name: "Awards", color: "#9a4fd1" },
  availability: { name: "Availability", color: "#27a04f" },
};

export interface CalendarEvent {
  id: string;
  kind: Kind;
  title: string;
  where: string;
  dates: string;
  from: Date;
  to: Date;
  open: boolean;
  /** Only the year is known, so it belongs to the whole of that year. */
  loose: boolean;
  points: string[];
  certificate?: string;
  picture?: { src: string; alt: string };
  /** A few letters to stand for it where it has no picture. */
  mark: string;
}

/** "Bachelor of Science in Information Technology" is BSIT. */
const initials = (text: string) => text.split(/\s+/).filter((w) => !/^(of|in|and|the)$/.test(w)).map((w) => (w === w.toUpperCase() ? w : w[0].toUpperCase())).join("").replace(/[^A-Z0-9]/g, "");

export function eventsAt(now: Date): CalendarEvent[] {
  const long = (kind: Kind, list: typeof site.education | typeof site.experience) =>
    list.flatMap<CalendarEvent>((e, i) => {
      const s = span(e.start, e.end, now);
      if (!s) return [];
      const place = e.organization.split(",")[0];
      return [{ id: `${kind}-${i}`, kind, title: e.role, where: e.organization, dates: e.dates, ...s, loose: false, points: [...e.points, ...("honors" in e ? e.honors : [])], mark: kind === "experience" && place.length < 14 ? place : initials(e.role) }];
    });
  return [
    ...long("education", site.education),
    ...long("experience", site.experience),
    ...site.certificates.flatMap<CalendarEvent>((c) => {
      const s = span(c.date, c.date, now);
      if (!s) return [];
      return [{ id: c.id, kind: "awards", title: c.title, where: c.issuer, dates: month(c.date), ...s, loose: !parseDay(c.date)?.m, points: [c.detail], certificate: c.id, picture: { src: c.image, alt: c.imageAlt }, mark: c.mark }];
    }),
    ...(site.profile.availability
      ? [{ id: "available", kind: "availability" as const, title: site.profile.availability, where: "", dates: "From today", from: now, to: new Date(now.getFullYear() + 5, 0, 1), open: true, loose: false, points: [], mark: "Free" }]
      : []),
  ];
}

export const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
export const covers = (e: CalendarEvent, day: number) => dayStart(e.from) <= day && day <= e.to.getTime();
/** The most telling thing on a day comes first. */
const ORDER: Kind[] = ["awards", "experience", "education", "availability"];
export const onDay = (events: CalendarEvent[], day: number) => events.filter((e) => !e.loose && covers(e, day)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
