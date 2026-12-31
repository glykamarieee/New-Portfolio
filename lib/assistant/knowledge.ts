import { byType, LEVELS, projectsUsing, site } from "../content";
import { month } from "../dates";
import type { Passage } from "./retrieve";

/**
 * What the assistant can know, picked field by field from /content.
 * The email address, exact coordinates and picture files are left out on purpose.
 */
const { profile } = site;
const me = profile.firstName;

const withoutEmail = (text: string) => (profile.email ? text.replaceAll(profile.email, "the contact form in Mail") : text);
const lines = (list: (string | false | null | undefined)[]) => withoutEmail(list.filter(Boolean).join("\n"));
const block = (title: string, list: (string | false | null | undefined)[]) => (list.some(Boolean) ? `# ${title}\n${lines(list)}` : "");

const gaps = [
  !profile.remote && "remote work",
  !profile.relocation && "relocation",
  !profile.workingHours && "working hours",
  !site.edits.some((e) => e.src) && "finished video edits to watch",
  !site.books.some((b) => b.title) && "books",
  "prices and rates",
  "age and family",
].filter(Boolean);

/**
 * Sent with every question: who this is, and the name of everything there is.
 * A search can miss, so this keeps the assistant from saying that something
 * does not exist.
 */
export const basics = [
  block("About", [
    `Name: ${profile.name}`,
    `Works as: ${profile.role}`,
    `Based in: ${profile.city}, ${profile.country}. Time zone: ${profile.timeZone}`,
    profile.availability && `Availability: ${profile.availability}`,
    profile.remote && `Remote work: ${profile.remote}`,
    profile.relocation && `Relocation: ${profile.relocation}`,
    profile.workingHours && `Working hours: ${profile.workingHours.start}:00 to ${profile.workingHours.end}:00`,
    `Public profiles, linked in Contacts: ${profile.socials.filter((s) => s.url).map((s) => s.label).join(", ")}`,
  ]),
  block("All projects", site.projects.filter((p) => p.title).map((p) => `- ${p.title} [[project:${p.slug}]]: ${p.tagline}. Year: ${p.year}. Role: ${p.role}. Built with: ${p.stack.join(", ")}.${p.live ? " Live: its page here opens the real site." : ""}`)),
  block("Experience and education", [...site.experience, ...site.education].filter((e) => e.role).map((e) => `- ${e.role}, ${e.organization}, ${e.dates}.`)),
  block("All certificates and awards", site.certificates.filter((c) => c.title).map((c) => `- ${c.title}, ${c.issuer}, ${month(c.date)}`)),
  block("All skills, by type", byType(site.skills.filter((s) => s.name)).map((t) => `- ${t.category}: ${t.skills.map((s) => s.name).join(", ")}`)),
  block("All services", [site.services.filter((s) => s.name).map((s) => s.name).join(", ")]),
  block("Learning", site.learning.filter((l) => l.title).map((l) => `- ${l.title}${l.done ? `, finished ${month(l.done)}` : ", in progress"}`)),
  block("What you do not know", [`${gaps.join(", ")}. Say so if asked.`, "Kept private, so not shared here: phone number and home address."]),
]
  .filter(Boolean)
  .join("\n\n");

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const passage = (id: string, title: string, list: (string | false | null | undefined)[]): Passage => ({ id, title, text: lines(list) });

/** The details, in pieces small enough to be found one at a time. */
export const passages: Passage[] = [
  passage("about/bio", `About ${me}, in ${me}'s own words`, site.about.longBio),
  passage("about/values", `What ${me} values, and fun facts`, [...site.about.values.map((v) => `${v.title}: ${v.body}`), ...site.about.funFacts]),
  ...site.projects.filter((p) => p.title).flatMap((p) => [
    passage(`${p.slug}/overview`, `${p.title}: what it is and why`, [
      `${p.tagline}. Role: ${p.role}.`,
      `Problem: ${p.problem}`,
      p.outcome && `Outcome: ${p.outcome}`,
      !p.live && !p.downloads && "There is no public link to try it.",
      p.downloads && `It can be installed from its page here: ${p.downloads.map((d) => `${d.name} (${d.needs}, ${d.size})`).join("; ")}.`,
    ]),
    ...(p.flow.length ? [passage(`${p.slug}/how-it-works`, `${p.title}: how it works, step by step`, p.flow.map((f, i) => `${i + 1}. ${f.step}: ${f.detail}`))] : []),
    ...p.sections.map((s) => passage(`${p.slug}/${slug(s.heading)}`, `${p.title}: ${s.heading}`, [s.body])),
  ]),
  passage("this-site", "This portfolio website (not one of the projects, so leave it out when you list them)", [`${site.source.tagline}. Built with: ${site.source.stack.join(", ")}.`]),
  ...[...site.experience.map((e) => ({ ...e, more: e.points })), ...site.education.map((e) => ({ ...e, more: [...e.points, ...e.honors] }))].filter((e) => e.role).map((e) =>
    passage(`background/${slug(e.role)}`, `${e.role}, ${e.organization}`, [`${e.dates}.`, ...e.more]),
  ),
  ...site.certificates.filter((c) => c.title).map((c) => passage(`certificate/${c.id}`, `Certificate or award: ${c.title}`, [`${c.issuer}, ${month(c.date)}. ${c.detail}`])),
  ...byType(site.skills.filter((s) => s.name)).flatMap((t) =>
    t.groups.map((g) =>
      passage(
        `skills/${slug([t.category, g.name].filter(Boolean).join(" "))}`,
        `Skills: ${[t.category, g.name].filter(Boolean).join(", ")}`,
        g.skills.map((s) => `- ${s.name}${s.level ? ` (${LEVELS[s.level]})` : ""}. ${s.usedFor}${s.projects.length ? ` Used in ${projectsUsing(s.projects).map((p) => p.title).join(", ")}.` : ""}`),
      ),
    ),
  ),
  ...site.services.filter((s) => s.name).map((s) => passage(`service/${slug(s.name)}`, `Service: ${s.name}`, [s.description, `Includes: ${s.includes.join("; ")}.`])),
].filter((p) => p.text.trim());
