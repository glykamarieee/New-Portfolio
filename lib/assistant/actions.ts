import { apps, type AppId } from "../apps";
import { site } from "../content";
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
  ["plan", { label: "Plan a project", app: "blueprint" }],
  ["bio", { label: "Read the bio", app: "notes" }],
  ["photos", { label: "See the photos", app: "photos" }],
  ["map", { label: "See the time overlap", app: "findmy" }],
  ["edits", { label: "Watch the edits", app: "premiere" }],
  ["learning", { label: "See what is next", app: "reminders" }],
  ["github", { label: "See recent commits", app: "github" }],
];

/** The only buttons the assistant can show. Apps with nothing in them are left out. */
export const actions: ReadonlyMap<string, Action> = new Map(all.filter(([, a]) => apps[a.app].visible));

/** A code left in the middle of a sentence, as in "reach out via [[mail]]", needs a word in its place. */
const UNFINISHED = /(?:^|\s)(?:via|through|by|using|use|with|in|at|on|to|from|see|open|visit|check|try|and|or|sa|ang|ng)\s*$/i;
const nameOf = (code: string, action: Action) => (code.startsWith("project:") ? action.label.replace("Open ", "") : action.label.replace(/^(?:See|Read|Watch|Open|Write to) /, code === "mail" ? "a message to " : ""));

export const MAX_BUTTONS = 4;
export const MAX_ASKS = 3;

/**
 * Separates button codes such as [[mail]] and suggested questions such as
 * [[ask: Can I try it?]] from a reply that arrives in pieces. Unknown codes are
 * dropped, so a reply can never invent a button.
 */
export function splitter() {
  let held = "";
  let before = "";
  const codes: string[] = [];
  const asks: string[] = [];
  const take = (piece: string, end = false): string => {
    const out = cut(piece, end);
    before = (before + out).slice(-40);
    return out;
  };
  const cut = (piece: string, end: boolean): string => {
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
        if (held.length > 120) {
          out += "[[";
          held = held.slice(2);
          continue;
        }
        if (end) held = "";
        return out;
      }
      const inside = held.slice(2, to).trim();
      const code = inside.toLowerCase();
      if (code.startsWith("ask:")) {
        const question = inside.slice(4).replace(/\s+/g, " ").trim();
        if (question.length > 2 && question.length <= 90 && !asks.includes(question) && asks.length < MAX_ASKS) asks.push(question);
      } else {
        const action = actions.get(code);
        if (action && UNFINISHED.test((before + out).split("\n").at(-1) ?? "")) out += nameOf(code, action);
        if (action && !codes.includes(code) && codes.length < MAX_BUTTONS) codes.push(code);
      }
      held = held.slice(to + 2);
    }
  };
  return { take, codes, asks };
}
