import { apps, type AppId } from "../apps";
import { has, site } from "../content";
import type { Params } from "../links";

export interface Action {
  label: string;
  app: AppId;
  params?: Params;
}

const { firstName } = site.profile;

const all: [code: string, action: Action][] = [
  ...site.projects.map<[string, Action]>((p) => [`project:${p.slug}`, { label: `Open ${p.title}`, app: "safari", params: { project: p.slug } }]),
  ["projects", { label: "See every project", app: "safari" }],
  ["mail", { label: `Write to ${firstName}`, app: "mail" }],
  ["contacts", { label: "Open the contact card", app: "contacts" }],
  ["resume", { label: "Open the resume", app: "preview" }],
  ["timeline", { label: "See experience and education", app: "calendar" }],
  ["certificates", { label: "See the certificates", app: "wallet" }],
  ["skills", { label: "See the skills", app: "activity" }],
  ["code", { label: "Read the code", app: "vscode" }],
  ["services", { label: "See the services", app: "appstore" }],
  ["bio", { label: "Read the bio", app: "notes" }],
  ["photos", { label: "See the photos", app: "photos" }],
  ["map", { label: "See the time overlap", app: "findmy" }],
  ["edits", { label: "Watch the edits", app: "premiere" }],
  ["learning", { label: "See what is next", app: "reminders" }],
  ["github", { label: "See recent commits", app: "github" }],
];

/** The only buttons the assistant can show. Apps with nothing in them are left out. */
export const actions: ReadonlyMap<string, Action> = new Map(all.filter(([, a]) => apps[a.app].visible));

export const MAX_BUTTONS = 3;

/**
 * Separates button codes such as [[mail]] from a reply that arrives in pieces.
 * Unknown codes are dropped, so a reply can never invent a button.
 */
export function splitter() {
  let held = "";
  const codes: string[] = [];
  const take = (piece: string, end = false): string => {
    held += piece;
    let out = "";
    for (;;) {
      const from = held.indexOf("[[");
      if (from < 0) {
        // One "[" at the end may be the first half of a code.
        const keep = !end && held.endsWith("[") ? 1 : 0;
        out += held.slice(0, held.length - keep);
        held = held.slice(held.length - keep);
        return out;
      }
      out += held.slice(0, from);
      held = held.slice(from);
      const to = held.indexOf("]]");
      if (to < 0) {
        // Too long to be a code, so it was only text.
        if (held.length > 80) {
          out += "[[";
          held = held.slice(2);
          continue;
        }
        if (end) held = "";
        return out;
      }
      const code = held.slice(2, to).trim().toLowerCase();
      if (actions.has(code) && !codes.includes(code) && codes.length < MAX_BUTTONS) codes.push(code);
      held = held.slice(to + 2);
    }
  };
  return { take, codes };
}

const HINTS: [RegExp, string][] = [
  [/\b(resume|cv|hire|hiring|recruit)/i, "resume"],
  [/\b(built?|build|made|make|project|work|case stud|portfolio|app)/i, "projects"],
  [/\b(experience|education|school|university|stud(y|ied|ent)|degree|job|role)/i, "timeline"],
  [/\b(certificate|award|dean|topcit|competition|honou?r)/i, "certificates"],
  [/\b(skill|stack|tool|technolog|language|framework|know)/i, "skills"],
  [/\b(code|github|repo|commit)/i, "github"],
  [/\b(service|offer|price|cost|rate|freelance)/i, "services"],
  [/\b(edit|video|film|premiere|color|grading)/i, "edits"],
  [/\b(photo|picture|portrait)/i, "photos"],
  [/\b(time|zone|where|location|city|overlap|remote)/i, "map"],
  [/\b(who|about|bio|values|person)/i, "bio"],
  [/\b(learn|goal|next)/i, "learning"],
];

/** Where to look when the AI cannot answer. Plain word matching, no AI. */
export function related(question: string): string[] {
  const text = question.toLowerCase();
  const mentioned = site.projects.filter((p) => text.includes(p.title.toLowerCase()));
  // "SafeTrack Watch" also contains "SafeTrack". Keep the closer match.
  const named = mentioned.filter((p) => !mentioned.some((q) => q !== p && q.title.toLowerCase().includes(p.title.toLowerCase())));
  const codes = [...named.map((p) => `project:${p.slug}`), ...HINTS.filter(([words]) => words.test(question)).map(([, code]) => code)];
  const found = [...new Set(codes)].filter((code) => actions.has(code)).slice(0, 2);
  return found.length ? found : [has.projects ? "projects" : "bio"];
}
