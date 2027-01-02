import type { Project, Skill } from "@/content/types";
import { byType, LEVELS, projectsUsing, site } from "../content";
import { month } from "../dates";
import { actions } from "./actions";

/**
 * Answers written from the files in /content, without AI. They step in when
 * there is no Gemini key, when the free quota is used up and when the
 * connection drops, so a question always gets an answer in full sentences.
 */
export interface Reply {
  /** Blank lines separate the bubbles. */
  text: string;
  actions: string[];
  /** What the visitor may want to ask next. */
  asks: string[];
  /** Nothing in the files matched the question. */
  lost?: boolean;
}

export interface Said {
  role: "user" | "assistant";
  text: string;
  actions?: string[];
}

const { profile, about } = site;
const me = profile.firstName;
/** For the middle of a sentence. Names such as "React Native" and "UI/UX" keep their capitals. */
const small = (text: string) => (/^[A-Z][A-Z/]/.test(text) || site.skills.some((s) => text.startsWith(`${s.name} `)) ? text : text.charAt(0).toLowerCase() + text.slice(1));
const join = (items: string[], word: "and" | "or" = "and") => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}`);
const say = (parts: (string | false | undefined)[], codes: string[] = [], asks: string[] = []): Reply => ({ text: parts.filter(Boolean).join("\n\n"), actions: codes.filter((c) => actions.has(c)), asks });

/* ----------------------------------------------------------------- projects */

/** Other words people use for a project. */
const ALSO: [RegExp, string][] = [
  [/\b(smart ?watch|watch app|wear ?os|the watch)\b/, "safetrack-watch"],
  [/\b(capstone|thesis|child safety|tracking app|safety app)\b/, "safetrack"],
  [/\b(soap|dispensers?)\b/, "restocksense"],
  [/\b(ducq|puddle|queue ?ai|queue|queueing|queuing|ticketing)\b/, "queueai"],
  [/\b(nuu|n[uú]+ cafe|cafe (website|site|project)|bamboo)\b/, "nuu"],
];

function projectIn(text: string): Project | undefined {
  const words = text.toLowerCase().replace(/\s+/g, " ");
  const named = site.projects.filter((p) => words.includes(p.title.toLowerCase()) || words.replace(/[^a-z]/g, "").includes(p.title.toLowerCase().replace(/[^a-z]/g, "")));
  // "SafeTrack Watch" also contains "SafeTrack". The longer name is the closer match.
  const best = named.sort((a, b) => b.title.length - a.title.length)[0];
  const other = site.projects.find((p) => p.slug === ALSO.find(([are]) => are.test(words))?.[1]);
  return best && other && other.title.includes(best.title) ? other : (best ?? other);
}

/** "Developer, team of two" reads better as "a developer in a team of two". */
function part(p: Project): string {
  const [job, team] = p.role.split(", ");
  return team ? `${me} worked on **${p.title}** in ${p.year} as a ${small(job)} ${/^team of/.test(team) ? "in a" : "on the"} ${team}.` : `${me} did the ${small(job)} for **${p.title}**, in ${p.year}.`;
}

/** What there is to ask about a project. Blank when its file has no answer. */
export const questionsOn = (p: Project) => ({
  how: p.flow.length ? `How does ${p.title} work?` : "",
  stack: `What is ${p.title} built with?`,
  try: `Can I try ${p.title}?`,
  hard: p.sections.length ? `What was hard about ${p.title}?` : "",
});

function onProject(p: Project, q: string): Reply {
  const page = [`project:${p.slug}`];
  const more = questionsOn(p);
  const rest = (asked: keyof typeof more) => Object.entries(more).filter(([key, text]) => key !== asked && text).map(([, text]) => text);

  if (/\b(try|demo|live|links?|installs?|downloads?|apk|see it|use it|open it|visit)\b/.test(q)) {
    const apps = p.downloads ?? [];
    return say(
      p.live
        ? [`Yes. **${p.title}** is online. Open its page here and press the live view, and the real site loads inside the window.`]
        : apps.length
          ? [`Yes. You can install it on ${join(apps.map((d) => `a ${d.device} with ${d.needs}`), "or")}. The files are on its page.`, "You can also press through the real screens on that page without installing anything."]
          : [`There's no public link for ${p.title} yet, but its page shows how it looks and works.`],
      page,
      rest("try"),
    );
  }
  if (/\b(with|stack|technolog\w*|tools?|languages?|coded?|frameworks?|database|backend|frontend)\b/.test(q) && !/\bhelp\b/.test(q)) {
    const types = byType(site.skills.filter((s) => s.projects.includes(p.slug)));
    return say(
      [
        `**${p.title}** is built with ${join(p.stack)}.`,
        types.length > 2 && `By part:\n${types.filter((t) => t.category !== "Developer tools").slice(0, 6).map((t) => `- ${t.category}: ${join(t.skills.slice(0, 5).map((s) => s.name))}`).join("\n")}`,
      ],
      [...page, "code"],
      rest("stack"),
    );
  }
  if (p.sections.length && /\b(hard\w*|challeng\w*|difficult\w*|problems? (did|with)|proud|lessons?|learned|tricky)\b/.test(q))
    return say(p.sections.slice(0, 2).map((s) => `**${s.heading}.** ${s.body}`), page, rest("hard"));
  if (/\b(who|roles?|team|alone|solo|part|contribut\w*)\b/.test(q))
    return say([part(p), p.outcome], page, rest("hard").slice(0, 3));
  if (p.flow.length && /\b(how|works?|explain|steps?|sos|flow|process|sends?|detects?|knows?)\b/.test(q))
    return say([`Here's how **${p.title}** works:`, p.flow.map((f) => `- **${f.step}.** ${f.detail}`).join("\n")], page, rest("how"));
  return say([`**${p.title}**: ${small(p.tagline)}. ${p.problem}`, p.outcome, part(p)], page, [more.how, more.stack, more.try].filter(Boolean));
}

/* ------------------------------------------------------------------- skills */

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NAMES = site.skills
  .map((skill) => ({ skill, find: new RegExp(`(?:^|[^\\w+#.])${escape(skill.name)}(?![\\w+#])`, skill.name.length < 3 ? "" : "i") }))
  .sort((a, b) => b.skill.name.length - a.skill.name.length);

/** Skills named in a question, longest name first, so "React Native" is not also "React". */
function skillsIn(text: string): Skill[] {
  let left = text.replace(/\bnode\b(?!\.)/gi, "Node.js").replace(/\bnext ?js\b/gi, "Next.js").replace(/\bpremiere\b(?! pro)/gi, "Premiere Pro").replace(/\bdavinci\b(?! resolve)/gi, "DaVinci Resolve").replace(/\bpostgres\b/gi, "PostgreSQL").replace(/\btailwind\b(?! css)/gi, "Tailwind CSS");
  return NAMES.flatMap(({ skill, find }) => {
    if (!find.test(left)) return [];
    left = left.replace(find, " ");
    return skill;
  });
}

const levelOf = (s: Skill) => (s.level > 1 ? `${LEVELS[s.level].toLowerCase()}, ${s.level} out of 5` : "");

function onSkills(found: Skill[]): Reply {
  const seen = [...new Set(found.flatMap((s) => s.projects))].slice(0, 2);
  const codes = [...seen.map((slug) => `project:${slug}`), "skills"];
  const asks = [seen.length ? `Tell me about ${projectsUsing(seen)[0].title}` : `What has ${me} built?`, `What else does ${me} use?`, `Is ${me} available for work?`];
  const [one] = found;
  if (found.length > 1) return say(["Yes.", found.map((s) => `- **${s.name}**${s.usedFor ? `: ${small(s.usedFor).replace(/\.$/, "")}` : ""}${levelOf(s) && ` (${levelOf(s)})`}`).join("\n")], codes, asks);
  if (one.level === 1) return say([`**${one.name}** is something ${me} is learning right now, so not a strength yet.`], ["learning", "skills"], asks.slice(1));
  return say([`Yes, ${me} uses **${one.name}**${one.usedFor ? `: ${small(one.usedFor)}` : "."}${levelOf(one) && ` Level: ${levelOf(one)}.`}`, seen.length > 0 && `You can see it at work in ${join(projectsUsing(seen).map((p) => p.title))}.`], codes, asks);
}

/** "Does Glyka use Rust?", when Rust is nowhere in the files. */
const ELSE = /\b(?:does|do|can|has|is) (?:glyka|they|she|he|you) (?:know|use|used|code in|work(?:ed)? (?:with|in)|familiar with|good (?:at|with)|have (?:any )?experience (?:with|in))\s+(?!(?:me|us|my|our|a|an|the|for|to|you|how)\b)([\w+#./ -]{2,28}?)\s*(?:\?|$)/i;

/** Words that point at one type of skill. */
const TYPES: [RegExp, string[]][] = [
  [/\b(front[ -]?end|user interface|ui code|css|animation)\b/, ["Frontend"]],
  [/\b(back[ -]?end|servers?|apis?)\b/, ["Backend", "Maps and APIs"]],
  [/\b(databases?|sql|data)\b/, ["Databases"]],
  [/\b(ai|machine learning|ml|artificial intelligence|models?|llms?|rag)\b/, ["AI and machine learning"]],
  [/\b(mobile|phone|android|ios|watch)\b/, ["Mobile and wearable"]],
  [/\b(hardware|arduino|esp32|iot|sensors?|electronics|circuits?|robot\w*|network\w*|cisco|routing|switching)\b/, ["Networking and IoT"]],
  [/\b(test\w*|qa|quality)\b/, ["Testing"]],
  [/\b(deploy\w*|hosting|devops|cloud)\b/, ["Cloud and deployment"]],
  [/\b(design\w*|figma|ui|ux|photoshop|graphics?)\b/, ["Design and 3D"]],
  [/\b(video\w*|edit\w*|film\w*|footage|camera|shoot\w*|cinema\w*|color|reels?)\b/, ["Video and filming"]],
  [/\b(developer tools|dev tools|everyday tools)\b/, ["Developer tools"]],
];

function onType(categories: string[]): Reply {
  const types = byType(site.skills).filter((t) => categories.includes(t.category));
  if (types.length === 1 && types[0].category === "Video and filming") {
    const [software, ...crafts] = types[0].groups;
    return say(
      [
        `${me} edits in ${join(software.skills.map((s) => s.name))}. ${software.skills.filter((s) => s.usedFor).map((s) => `${s.name} is for ${small(s.usedFor).replace(/\.$/, "")}`).join(", ")}.`,
        `Beyond the software: ${join(crafts.flatMap((g) => g.skills.map((s) => small(s.name))))}.`,
        "Is there something you need filmed or cut?",
      ],
      ["edits", "services", "skills"],
      ["I need a video edited", `Can ${me} film too?`, "How much does it cost?"],
    );
  }
  return say(
    [
      ...types.map((t) => `**${t.category}**: ${join(t.skills.slice(0, 9).map((s) => s.name))}${t.skills.length > 9 ? `, plus ${t.skills.length - 9} more` : ""}.`),
      (() => {
        const used = projectsUsing([...new Set(types.flatMap((t) => t.skills.flatMap((s) => s.projects)))]).map((p) => p.title);
        return used.length > 0 && `You can see them at work in ${join(used)}.`;
      })(),
    ],
    ["skills", "code"],
    [`What has ${me} built?`, `Is ${me} available for work?`],
  );
}

/* ------------------------------------------------------------ working together */

const WORK: [RegExp, string][] = [
  [/\b(video|edit\w*|reels?|vlog|montage|trailer|clips?)\b/, "editing"],
  [/\b(film\w*|shoot\w*|videograph\w*|camera|coverage)\b/, "videography"],
  [/\b(mobile|phone|android|ios|watch|app)\b(?!\w*\s*(store))/, "apps"],
  [/\b(design\w*|figma|ui|ux|prototype|wireframes?|mock-?ups?)\b/, "design"],
  [/\b(web ?sites?|web ?apps?|sites?|shop|store|e-?commerce|landing|portfolio|dashboard|system|booking)\b/, "web"],
];
const BRIEF = "What are you making, who is it for, and when do you need it?";

function onWork(q: string): Reply {
  const wanted = /\bweb/.test(q) ? "web" : WORK.find(([are]) => are.test(q))?.[1];
  const service = site.services.find((s) => s.id === wanted);
  if (service)
    return say(
      [
        `Yes, that's work ${me} takes on. **${service.name}**: ${small(service.description)}`,
        `It can include:\n${service.includes.map((i) => `- ${i}`).join("\n")}`,
        `${BRIEF} Send those three to ${me} and the answer can be a real one.`,
      ],
      ["mail", ...service.proof.slice(0, 1).map((slug) => `project:${slug}`)],
      ["How much does it cost?", "How long does it take?", `What has ${me} built?`],
    );
  return say(
    [`Yes. ${me} is ${small(profile.availability || "open to hearing about projects")}.`, `The work: ${join(site.services.map((s) => small(s.name)))}.`, BRIEF],
    ["mail", "services"],
    ["I need a website", "I need a video edited", "How much does it cost?"],
  );
}

/* ------------------------------------------------------------------- answers */

const unsaid = (what: string) => say([`${me} hasn't written down ${what} here, so I can't say for sure.`, "It's a quick thing to ask directly."], ["mail"], [`Is ${me} available for work?`, `Where is ${me} based?`]);

const clock = () => new Date().toLocaleTimeString("en-US", { timeZone: profile.timeZone, hour: "numeric", minute: "2-digit" });

type Answer = (q: string, raw: string, before: Said[]) => Reply | undefined;

/** Checked from top to bottom. The first one that answers wins. */
const answers: Answer[] = [
  (q) => (/^\W*(hi+|hello+|hey+a?|yo|hola|greetings|good (morning|afternoon|evening|day)|kumusta|kamusta|musta|maayong \w+)\b[\w\s,!.']{0,18}$/.test(q) && !/\b(how|what|who|can|is|are)\b/.test(q) ? say(["Hi! Good to have you here.", "What brings you by: a project you want made, a role to fill, or a look around?"], [], ["I have a project in mind", `What has ${me} built?`, `Who is ${me}?`]) : undefined),
  (q) => (/\bhow('s| is| are|r) (it going|you|u|things|your day)\b|\bwhat'?s up\b|\bkumusta ka\b/.test(q) ? say(["Doing well, thank you. I'm software, so I never need coffee.", "What can I help you with?"], [], [`What has ${me} built?`, `Is ${me} available for work?`]) : undefined),
  (q) => (/\b(are|r) (you|u) (a |an )?(real|human|person|bot|robot|ai|glyka)\b|\b(who|what) are (you|u)\b|\byour name\b|\bam i (talking|speaking|chatting)\b|\bis this (glyka|an? (bot|ai|real))\b/.test(q) ? say([`I'm ${site.assistant.name}: software, not ${me} and not a person.`, `I answer from the facts on this site. If you'd rather talk to ${me}, Mail goes straight there.`], ["mail"], [`Who is ${me}?`, `What has ${me} built?`]) : undefined),
  (q) => (/\b(phone|mobile|cell|whats ?app|viber) ?(number|no\.?)?\b/.test(q) && /\b(number|call|text|whats ?app|viber)\b/.test(q) ? say([`I don't share ${me}'s phone number here, but you can send a message. It goes straight to the inbox.`], ["mail", "contacts"], [`Is ${me} available for work?`]) : undefined),
  (q) => (/\b(how old|age|birthday|born|married|single|boyfriend|girlfriend|dating|relationship|religion|home address|salary|parents|siblings|pronouns?|gender)\b/.test(q) ? say(["That's personal, so it isn't something I have.", `Ask me about the work instead, or write to ${me}.`], ["mail"], [`What has ${me} built?`, `What is ${me} good at?`]) : undefined),
  (q) =>
    /\b(price\w*|pricing|costs?|charges?|rates?|budget|how much|fees?|quote|expensive|cheap|afford\w*|magkano|tagpila|pila)\b/.test(q)
      ? say(["There's no price list here, because it depends on the work: how many screens or minutes of video, whether it needs accounts or a database, and how soon you need it.", `Tell ${me} those details and ask for a quote. ${BRIEF}`], ["mail", "services"], ["How long does it take?", `What does ${me} offer?`, `What has ${me} built?`])
      : undefined,
  (q) =>
    /\b(how (long|fast|soon|quick\w*)|deadline|turn ?around|when can|rush|urgent)\b/.test(q)
      ? say(["That depends on the size of it, and I can't promise dates for anyone.", `Give ${me} your deadline first. It's the quickest way to find out what fits before it.`], ["mail"], ["How much does it cost?", `What does ${me} offer?`])
      : undefined,
  (q) => (/\b(resume|résumé|cv|curriculum)\b/.test(q) ? say([`Here's ${me}'s resume. You can read it in Preview, print it or download it.`], ["resume", "mail"], [`Is ${me} available for work?`, `What has ${me} built?`]) : undefined),
  (q) => {
    if (!/\b(remote\w*|relocat\w*|on-?site|hybrid|working hours|office hours|overlap)\b/.test(q)) return undefined;
    const known = [profile.remote, profile.relocation, profile.workingHours && `Working hours are ${profile.workingHours.start}:00 to ${profile.workingHours.end}:00 in ${profile.city}`].filter(Boolean);
    return known.length ? say([`${known.join(". ")}.`], ["map", "mail"], [`Is ${me} available for work?`]) : unsaid(/relocat/.test(q) ? "whether moving is an option" : /remote|site|hybrid/.test(q) ? "a preference for remote or on-site work" : "fixed working hours");
  },
  (q) => (/\bwhy (should|would|glyka|hire|choose|pick)\b/.test(q) ? say([`One person covers both halves: ${me} builds the product and cuts the film that introduces it, so you brief one person instead of two.`, `The work backs it up. ${site.projects.slice(0, 3).map((p) => `${p.title}: ${small(p.tagline)}`).join(". ")}.`], ["projects", "mail"], ["Tell me about SafeTrack", `Is ${me} available for work?`]) : undefined),
  // A skill by name, unless the question is about one project.
  (q, raw) => {
    const found = skillsIn(raw);
    if (!found.length || projectIn(raw) || (/\b(need|want|build|make) (a|an|me|my|us|our)\b/.test(q) && !/\bknows?\b/.test(q))) return undefined;
    return onSkills(found.slice(0, 4));
  },
  (q) => (/\b(can|could|will|would) (you|glyka|they|he|she)\b.*\b(build|make|create|design|edit|shoot|film|develop|code|help)\b|\b(hir(e|ing)|availab\w+|freelance\w*|commission|collab\w*|work (with|together)|take on|open to|have a (project|job|idea|business|gig)|a project in mind|(need|want|looking for) (a|an|some(one|body)|help|my|our)|(build|make) (me|my|us|our))\b|\b(need|want|looking for|order|buy|get)\b.{0,30}\b(web ?sites?|sites?|systems?|apps?|videos?|designs?|logos?|shop|store|dashboard)\b/.test(q) && !/\bhave (they|you) (built|made)\b/.test(q) ? onWork(q) : undefined),
  (q) => {
    if (!/\b(certificat\w*|awards?|achiev\w*|topcit|dean'?s|honou?rs?|competitions?|contests?|recogni\w+|won|prizes?)\b/.test(q)) return undefined;
    const top = site.certificates;
    return say([`${me} has ${top.length} so far:`, top.map((c) => `- **${c.title}**, ${c.issuer}, ${month(c.date)}`).join("\n")], ["certificates"], [`What did ${me} study?`, `What is ${me} good at?`]);
  },
  (q) => {
    if (!/\b(stud(y|ies|ied|ying|ent)|school|college|university|degree|course|graduat\w*|education|major)\b/.test(q)) return undefined;
    const [now] = site.education;
    if (!now) return undefined;
    return say([`${me} is taking **${now.role}** at ${now.organization}, ${now.dates}.`, [...now.points, now.honors.length > 0 && `${join(now.honors)}.`].filter(Boolean).join(" ")], ["timeline", "certificates"], ["Tell me about SafeTrack", `What experience does ${me} have?`]);
  },
  (q) => {
    if (!/\b(experience|worked|work history|jobs?|employ\w*|compan(y|ies)|careers?|organi[sz]ations?|years)\b/.test(q) || projectIn(q)) return undefined;
    return say([...site.experience.filter((e) => e.organization).map((e) => `**${e.role}**, ${e.organization}, ${e.dates}. ${e.points.join(" ")}`), `On the project side: ${join(site.projects.map((p) => `${p.title} (${small(p.role)})`))}.`], ["timeline", "resume"], [`What did ${me} study?`, `Tell me about ${site.projects[0]?.title}`]);
  },
  (q) => (/\b(git ?hub|repos?|repositor\w+|source code|commits?|open source|see the code|read the code)\b/.test(q) ? say([`The code is on GitHub as **${profile.socials.find((s) => s.label === "GitHub")?.handle}**, and VS Code on this desktop has pieces of it to read, sorted by skill.`], ["github", "code"], [`What languages does ${me} use?`, `What has ${me} built?`]) : undefined),
  // This site is not a project, but people still ask about it.
  (q) => (/\b(this|the) (web ?site|site|portfolio|desktop)\b|\bthis page\b|\bnew portfolio\b/.test(q) ? say([`You're using it right now: ${small(site.source.tagline)}. It is made with ${join(site.source.stack)}.`, "Drag a window, right-click the desktop, or press the search icon at the top."], ["github", "projects"], [`What has ${me} built?`, `What is ${me} good at?`]) : undefined),
  // About one project, by name.
  (q, raw) => {
    const p = projectIn(raw);
    return p && onProject(p, q);
  },
  // "How does it work?" is about whatever was named last.
  (q, _, before) => {
    if (!/\b(it|its|that|this|they|them|the app|the project|more|go on|continue|elaborate|details?)\b/.test(q) || /\b(glyka|you|your|her|him)\b/.test(q)) return undefined;
    for (const m of before.toReversed()) {
      const slug = m.actions?.find((a) => a.startsWith("project:"))?.slice(8);
      const p = site.projects.find((x) => x.slug === slug) ?? projectIn(m.text);
      if (p) return onProject(p, q);
    }
    return undefined;
  },
  (q) => (/\bwhere\b|\bbased\b|\blocat\w+|\btime ?zone\b|\bwhat time\b|\bwhich (city|country)\b|\bphilippines\b|\bcebu\b|\btaga asa\b|\btaga saan\b/.test(q) ? say([`${me} is in **${profile.city}, ${profile.country}**. It's ${clock()} there right now.`], ["map"], [`Is ${me} available for work?`, `How do I contact ${me}?`]) : undefined),
  (q) => (/\b(contact|e-?mail|reach|messages?|talk to|speak (to|with)|instagram|facebook|linked ?in|socials?|dm|follow)\b/.test(q) ? say([`Mail is the quickest way: it goes straight to ${me}.`, `${me} is also on ${join([...new Set(profile.socials.filter((s) => s.url).map((s) => s.label.split(",")[0]))])}. The links are on the contact card.`], ["mail", "contacts"], [`Is ${me} available for work?`, `Where is ${me} based?`]) : undefined),
  (q) => (/\b(services?|offers?|what (can|does) (glyka|you) do|do for (me|us)|help (me|us))\b/.test(q) ? say([`${me} takes on ${site.services.length} kinds of work:`, site.services.map((s) => `- **${s.name}**: ${small(s.subtitle)}`).join("\n"), "Which one sounds like what you need?"], ["services", "mail"], ["I need a website", "I need a video edited", "How much does it cost?"]) : undefined),
  (q) => {
    const list = site.learning;
    if (!list.length || !/\b(learning|goals?|what'?s next|next step|plans?|future|improv\w+)\b/.test(q)) return undefined;
    const going = list.filter((l) => !l.done);
    return say([`Right now ${me} is learning ${join((going.length ? going : list).map((l) => l.title))}.`], ["learning"], [`What is ${me} good at?`, `What has ${me} built?`]);
  },
  (q, raw) => {
    const other = ELSE.exec(raw)?.[1]?.trim();
    return other && !TYPES.some(([are]) => are.test(q)) && !/\b(tools?|skills?|languages?|work|it|that|this)\b/i.test(other)
      ? say([`I don't see **${other}** among ${me}'s skills.`, `There are ${site.skills.length} that I do know of. Tell me what you need it for, and I can say which one comes closest.`], ["skills", "mail"], [`What is ${me} good at?`, `What has ${me} built?`])
      : undefined;
  },
  (q) => {
    const hit = TYPES.find(([are]) => are.test(q));
    return hit && /\b(what|which|how|skills?|tools?|software|programs?|uses?|knows?|know|does|good|do)\b/.test(q) ? onType(hit[1]) : undefined;
  },
  (q) => {
    if (!/\blanguages?\b/.test(q)) return undefined;
    const languages = site.skills.filter((s) => s.category === "Languages");
    return say([`${me} writes code in these:`, languages.map((s) => `- **${s.name}**${s.usedFor ? `: ${small(s.usedFor)}` : ""}`).join("\n"), "Name one and I'll tell you more."], ["skills", "code"], [`Does ${me} know Python?`, `What has ${me} built?`]);
  },
  (q) => {
    if (!/\b(skills?|stack|tools?|technolog\w*|languages?|frameworks?|good at|best at|speciali[sz]\w*|strengths?|knows?|else does)\b/.test(q)) return undefined;
    const types = byType(site.skills).filter((t) => t.category !== "Learning now");
    return say([`${me} works across the whole thing, from the screen to the server to the film about it. The short version:`, types.slice(0, 8).map((t) => `- **${t.category}**: ${join(t.skills.slice(0, 4).map((s) => s.name))}`).join("\n"), `That's ${site.skills.length} in all. Name one and I'll tell you what it was used for.`], ["skills", "code"], ["Which tools for video?", `Does ${me} know Python?`, `What has ${me} built?`]);
  },
  (q) => (/\b(projects?|built|build|made|makes?|portfolio|apps?|case stud\w*|show me|works? on|done)\b/.test(q) ? say([`${site.projects.length} projects so far:`, site.projects.map((p) => `- **${p.title}**: ${small(p.tagline)}`).join("\n"), "Which one do you want to hear about?"], site.projects.map((p) => `project:${p.slug}`), site.projects.slice(0, 3).map((p) => `Tell me about ${p.title}`)) : undefined),
  (q) => (/\b(who|about|bio|background|story|values?|introduce|yourself|person)\b/.test(q) && /\b(glyka|you|yourself|her|him|they|them|bio|person|developer)\b/.test(q) ? say([`**${profile.name}** is a ${small(profile.role)} in ${profile.city}, ${profile.country}.`, `${me} builds websites, phone apps and watch apps, and also films and edits video. What matters most to ${me}: ${join(about.values.map((v) => `${small(v.title)} (${small(v.body).replace(/\.$/, "")})`))}.`], ["bio", "projects"], [`What has ${me} built?`, `What is ${me} good at?`, `Is ${me} available for work?`]) : undefined),
  (q) => (/\bjokes?\b|\bfunny\b|\blaugh\b/.test(q) ? say(["Why did the developer go broke? They used up all their cache.", "That's my best one. I'm better with questions about the work."], [], [`What has ${me} built?`, `Who is ${me}?`]) : undefined),
  (q) => (/\b(bye|goodbye|see (you|ya)|good ?night|take care)\b/.test(q) ? say([`Bye! Thanks for stopping by. If something comes to mind later, Mail reaches ${me} any time.`], ["mail"]) : undefined),
  (q) => (/\b(thanks|thank (you|u)|thx|tysm|ty|salamat|daghang)\b/.test(q) ? say(["You're welcome. Anything else you'd like to know?"], [], [`Is ${me} available for work?`, `How do I contact ${me}?`]) : undefined),
  (q) => (/^\W*(ok(ay)?|cool|nice|great|wow|awesome|amazing|perfect|got it|sounds good|love (it|this)|good|yes|yeah|yep|sure|no|nope|haha+|lol)\b[\w\s,!.']{0,20}$/.test(q) ? say(["Good. Want to keep going, or shall I put you in touch?"], ["mail"], [`What has ${me} built?`, `What is ${me} good at?`]) : undefined),
];

/** `before` is the conversation so far, without the question itself. */
export function answerFromFiles(question: string, before: Said[] = []): Reply {
  const raw = question.replace(/[\u2018\u2019]/g, "'").trim();
  const q = raw.toLowerCase();
  for (const answer of answers) {
    const reply = answer(q, raw, before);
    if (reply) return reply;
  }
  return {
    ...say([`I don't have an answer for that one. What I know well is ${me}'s work: the projects, the skills, the experience and how to get in touch.`, "What would you like to hear about?"], ["mail"], [`What has ${me} built?`, `What is ${me} good at?`, `Is ${me} available for work?`]),
    lost: true,
  };
}
