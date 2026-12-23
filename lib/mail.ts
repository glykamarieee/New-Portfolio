import { site } from "./content";

export interface Draft {
  subject: string;
  body: string;
}

/** Opens the visitor's own mail app with everything filled in. */
export const mailto = (to: string, { subject, body }: Draft) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`;

/** The same message in Gmail, for people with no mail app set up. */
export const gmail = (to: string, { subject, body }: Draft) =>
  `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to, su: subject, body })}`;

const hello = `Hi ${site.profile.firstName},\n\n`;

/** Letters that are half written already. */
export const starters: { label: string; about: string; draft: Draft }[] = [
  { label: "A project", about: "What it is, who it is for, and when", draft: { subject: "A project for you", body: `${hello}I'd like help with:\n\nWho it is for:\n\nWhen I need it:\n\n` } },
  { label: "A job", about: "The role, the place and the work", draft: { subject: "A role at ", body: `${hello}We're hiring for:\n\nWhere, or remote:\n\nWhat the work involves:\n\n` } },
  { label: "A video edit", about: "The footage, the length and the deadline", draft: { subject: "Editing a video", body: `${hello}The video is about:\n\nLength and where it will be posted:\n\nLink to the footage, if it is ready:\n\n` } },
];

export function forService(id: string | undefined): Draft | null {
  const service = site.services.find((s) => s.id === id);
  return service ? { subject: service.name, body: `${hello}I'd like to ask about ${service.name.toLowerCase()}.\n\nWhat I need:\n\nWhen I need it:\n\n` } : null;
}

const KEY = "gm.draft";
const PLANNED = "gm.planned";
/** Sent to an open Mail window when a letter arrives for it. */
export const ARRIVED = "gm:letter";

export function loadDraft(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "");
    if (typeof saved.subject === "string" && typeof saved.body === "string") return saved;
  } catch {}
  return { subject: "", body: "" };
}
export const keepDraft = (draft: Draft) => sessionStorage.setItem(KEY, JSON.stringify(draft));

/** What a visitor wrote themselves, without the letter that was there before it. */
export function ownWords(body: string, planned: string): string {
  if (planned && body.startsWith(planned)) return body.slice(planned.length);
  const same = (draft: Draft | null) => draft?.body.trim() === body.trim();
  return !body.trim() || starters.some((s) => same(s.draft)) || site.services.some((s) => same(forService(s.id))) ? "" : `\n\n${body.trim()}`;
}

/** Puts a letter in Mail, whether its window is open or not. The visitor's own words stay below it. */
export function leaveLetter(letter: Draft) {
  const draft = { ...letter, body: letter.body + ownWords(loadDraft().body, sessionStorage.getItem(PLANNED) ?? "") };
  sessionStorage.setItem(PLANNED, letter.body);
  keepDraft(draft);
  window.dispatchEvent(new CustomEvent<Draft>(ARRIVED, { detail: draft }));
}
