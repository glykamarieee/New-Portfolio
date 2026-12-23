import { apps, launchable, type AppId } from "./apps";
import { has, projectBySlug, projectsUsing, site } from "./content";
import { nodeAt, parentOf, slug, type FileNode } from "./files";
import type { Params } from "./links";
import { stackText } from "./stack";

/** What the shell understands. No interface code, so it can be tested alone. */

export type Tone = "soft" | "bad" | "good" | "strong";

export interface Row {
  left: string;
  right: string;
  run?: string;
  /** How long its bar is. */
  value?: number;
}

export type Out =
  | { kind: "text"; text: string; tone?: Tone }
  /**
   * Two columns. With `run`, the left one is a button that runs that command.
   * `look` draws them as the portrait with facts, as bars, or as project cards.
   */
  | { kind: "rows"; rows: Row[]; look?: "me" | "bars" | "cards" }
  /** Keeps its spacing. `label` is read aloud in place of a drawing. */
  | { kind: "pre"; text: string; label?: string };

export interface Result {
  out: Out[];
  cwd?: string;
  clear?: boolean;
  exit?: boolean;
  open?: { app: AppId; params?: Params };
  href?: string;
  theme?: "light" | "dark";
}

export interface Context {
  cwd: string;
  history: string[];
  now: Date;
  /** Characters that fit on one line. */
  columns: number;
  /** About this visit, for `neofetch`. */
  facts: { left: string; right: string }[];
}

const { profile, about } = site;
const first = profile.firstName;
const HOME = `/Users/${first.toLowerCase()}`;

const say = (text: string, tone?: Tone): Out => ({ kind: "text", text, tone });
const rows = (list: Row[], look?: "me" | "bars" | "cards"): Out => ({ kind: "rows", rows: list, look });
const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9+#]/g, "");

/* ------------------------------------------------------------------- files */

const EXT = /\.[a-z0-9]{1,5}$/i;

/** The name to type for a file: "Short bio.txt" is short-bio.txt here. */
export function shellName(node: FileNode): string {
  const ext = node.name.match(EXT)?.[0] ?? "";
  return slug(node.name.slice(0, node.name.length - ext.length)) + ext.toLowerCase();
}

/** What the prompt shows: the folder you are in. */
export const place = (path: string) => {
  const node = path ? nodeAt(path) : undefined;
  return node ? shellName(node) : "~";
};

/** Follows a typed path. Accepts what `ls` prints, or the full file name. */
export function follow(input: string, cwd: string): FileNode | undefined {
  let rest = input.trim();
  let at = cwd;
  for (const top of ["~", HOME]) {
    if (rest === top || rest.startsWith(`${top}/`)) {
      at = "";
      rest = rest.slice(top.length);
    }
  }
  if (rest.startsWith("/") && at === cwd && cwd) at = "";
  for (const part of rest.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      at = parentOf(at);
      continue;
    }
    const want = part.toLowerCase();
    const next = nodeAt(at)?.children?.find((c) => shellName(c) === want || c.name.toLowerCase() === want || c.path.split("/").pop() === want);
    if (!next) return undefined;
    at = next.path;
  }
  return nodeAt(at);
}

/** What `cat` prints. */
function read(node: FileNode): Out[] {
  if (node.path === "about/values") return [rows(about.values.map((v) => ({ left: v.title, right: v.body })))];
  if (node.text?.length) return node.text.map((p) => say(p));
  const [folder, name, page] = node.path.split("/");
  const project = folder === "projects" && page === "case-study" ? projectBySlug(name) : undefined;
  if (project)
    return [
      say(`${project.title}. ${project.tagline}.`, "strong"),
      say(project.problem),
      say(project.outcome),
      rows([{ left: `open ${project.slug}`, right: "The full case study", run: `open ${project.slug}` }]),
    ];
  if (node.note) return [say(node.note)];
  return [say(`cat: ${shellName(node)}: nothing to print. Try open ${shellName(node)}`, "bad")];
}

/* ------------------------------------------------------------------- names */

interface Target {
  /** What to type after `open`. */
  name: string;
  also: string[];
  go: Pick<Result, "open" | "href">;
  title: string;
}

const targets: Target[] = [
  ...site.projects.map<Target>((p) => ({ name: p.slug, also: [p.title], go: { open: { app: "safari", params: { project: p.slug } } }, title: p.title })),
  ...launchable.map<Target>((a) => ({ name: slug(a.name), also: [a.id], go: { open: { app: a.id } }, title: a.name })),
  { name: "launchpad", also: [], go: { open: { app: "launchpad" } }, title: "Launchpad" },
  ...(has.resume ? [{ name: "resume", also: ["cv"], go: { open: { app: "preview" as const } }, title: "Resume.pdf" }] : []),
  ...profile.socials.filter((s) => s.url).map<Target>((s) => ({ name: slug(s.label), also: [s.handle], go: { href: s.url }, title: s.label })),
];

const findTarget = (name: string) => {
  const want = squash(name);
  return want ? targets.find((t) => [t.name, ...t.also].some((n) => squash(n) === want)) : undefined;
};

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The nearest known name, if it is close enough to be a slip of the finger. */
function nearest(word: string, names: string[]): string | undefined {
  const want = word.toLowerCase();
  const [best] = names
    .map((name) => ({ name, far: name.startsWith(want) && want.length > 2 ? 0.5 : distance(want, name) }))
    .sort((a, b) => a.far - b.far);
  return best && best.far <= Math.max(1, Math.floor(want.length / 3)) ? best.name : undefined;
}

/* ---------------------------------------------------------------- drawings */

const CUP = ["    (  )", "     )  (", "  .--------.", "  |        |__", "  |        |  )", "  |        |-'", "  '--------'"].join("\n");

function clapper(take: number): string {
  const inside = 28;
  const line = (left: string, right: string) => `| ${left}${right.padStart(inside - 2 - left.length)} |`;
  return [
    ` ${"_".repeat(inside)}`,
    `|${"//  ".repeat(inside / 4)}|`,
    `|${"_".repeat(inside)}|`,
    line("Scene 1", `Take ${take}`),
    line("Director", "you"),
    `|${"_".repeat(inside)}|`,
  ].join("\n");
}

/* ---------------------------------------------------------------- commands */

type Command = (args: string[], ctx: Context) => Result;

const refuse: Command = () => ({
  out: [say("rm: permission denied. The bad ideas have already been thrown away.", "bad"), rows([{ left: "open trash", right: "See for yourself", run: "open trash" }])],
});

const editor: Command = () => ({
  out: [say("This portfolio is read-only, so there is nothing to edit. On the bright side, you already know how to leave.")],
});

const hello: Command = () => ({ out: [say(`Hello, and welcome. Type help to see what works here, or projects to go straight to the work.`)] });

const areas = [...new Set(site.skills.map((s) => s.category))];

const commands: Record<string, Command> = {
  help: () => ({
    out: [
      rows([
        { left: "whoami", right: `Who ${first} is, in a few lines`, run: "whoami" },
        { left: "projects", right: "What has been built so far", run: "projects" },
        { left: "skills", right: "Languages, tools and everything else", run: "skills" },
        ...(has.resume ? [{ left: "resume", right: "Open the resume", run: "resume" }] : []),
        { left: "contact", right: "Email and links", run: "contact" },
        ...(apps.blueprint.visible ? [{ left: "plan", right: apps.blueprint.about, run: "plan" }] : []),
        { left: "open <name>", right: "Open an app, a project or a file" },
        { left: "ls, cd, cat", right: "Look through the files", run: "ls" },
        { left: "clear", right: "Start with an empty screen", run: "clear" },
      ]),
      say("Tab completes a name. The up arrow brings back your last line. A few commands are not on this list.", "soft"),
    ],
  }),

  whoami: () => ({
    out: [
      say(profile.name, "strong"),
      say(`${profile.role} in ${profile.city}, ${profile.country}.${profile.availability ? ` ${profile.availability}.` : ""}`),
      say(about.shortBio),
      say("You are signed in as visitor.", "soft"),
    ],
  }),

  projects: () => ({
    out: site.projects.length
      ? [rows(site.projects.map((p) => ({ left: p.slug, right: `${p.tagline || p.title} (${p.year})`, run: `open ${p.slug}` })), "cards"), say("Click a name, or type open and the name.", "soft")]
      : [say("Nothing here yet.")],
  }),

  skills: (args) => {
    const want = squash(args.join(" "));
    const starting = areas.filter((a) => squash(a).startsWith(want));
    // "tools" finds Developer tools, and "apis" finds Maps and APIs.
    const list = starting.length ? starting : areas.filter((a) => a.split(" ").some((word) => squash(word).startsWith(want)));
    if (!list.length) return { out: [say(`skills: no type called ${args.join(" ")}. Try ${areas.map((a) => a.toLowerCase()).join(", ")}.`, "bad")] };
    if (list.length === 1)
      return {
        out: [
          rows(
            site.skills
              .filter((s) => s.category === list[0])
              .map((s) => ({ left: s.name, right: s.usedFor || projectsUsing(s.projects).map((p) => p.title).join(", ") })),
          ),
        ],
      };
    return {
      out: [
        rows(
          list.map((a) => {
            const names = site.skills.filter((s) => s.category === a).map((s) => s.name);
            return { left: a, right: names.join(", "), run: `skills ${a.toLowerCase()}`, value: names.length };
          }),
          "bars",
        ),
        ...(apps.activity.visible ? [rows([{ left: "open activity-monitor", right: "What each one is for, and the projects behind it", run: "open activity-monitor" }])] : []),
      ],
    };
  },

  resume: () =>
    has.resume ? { out: [say("Opening Resume.pdf")], open: { app: "preview" } } : { out: [say("There is no resume here yet. Ask for one by email: open mail", "bad")] },

  contact: () => ({
    out: [
      rows([
        { left: "Email", right: profile.email, run: "open mail" },
        ...profile.socials.filter((s) => s.url).map((s) => ({ left: s.label, right: s.url.replace(/^https?:\/\/(www\.)?|\/$/g, ""), run: `open ${slug(s.label)}` })),
        { left: "Card", right: "Save it to your phone or address book", run: "open contacts" },
      ]),
    ],
  }),

  open: (args, { cwd }) => {
    const name = args.join(" ");
    if (!name) return { out: [say("usage: open <app, project or file>", "bad"), say(`For example: open ${site.projects[0]?.slug ?? "safari"}`, "soft")] };
    const file = /[./~]/.test(name) || !findTarget(name) ? follow(name, cwd) : undefined;
    if (file?.children) return { out: [say(`Opening ${file.name}`)], open: { app: "finder", params: file.path ? { item: file.path } : {} } };
    if (file?.href) return { out: [say(`Opening ${file.name}`)], href: file.href };
    if (file?.open) return { out: [say(`Opening ${file.name}`)], open: file.open };
    const target = findTarget(name);
    if (target) return { out: [say(`Opening ${target.title}`)], ...target.go };
    const guess = nearest(name, targets.map((t) => t.name));
    return {
      out: [say(`open: nothing here is called ${name}.`, "bad"), ...(guess ? [rows([{ left: `open ${guess}`, right: "Did you mean this?", run: `open ${guess}` }])] : [])],
    };
  },

  ls: (args, { cwd }) => {
    const target = args.filter((a) => !a.startsWith("-")).join(" ");
    const node = follow(target, cwd);
    if (!node) return { out: [say(`ls: ${target}: No such file or directory`, "bad")] };
    if (!node.children) return { out: [say(shellName(node))] };
    const typed = target.replace(/\/+$/, "");
    const at = (name: string) => (typed ? `${typed}/${name}` : name);
    const list = node.children.map((c) => ({
      left: shellName(c) + (c.children ? "/" : ""),
      right: "",
      run: c.children ? `cd ${at(shellName(c))}` : `open ${at(shellName(c))}`,
    }));
    return { out: list.length ? [rows(list)] : [] };
  },

  cd: (args, { cwd }) => {
    const target = args.join(" ");
    const node = target ? follow(target, cwd) : nodeAt("");
    if (!node) return { out: [say(`cd: no such file or directory: ${target}`, "bad")] };
    if (!node.children) return { out: [say(`cd: not a directory: ${target}`, "bad")] };
    return { out: [], cwd: node.path };
  },

  cat: (args, { cwd }) => {
    const target = args.join(" ");
    if (!target) return { out: [say("usage: cat <file>", "bad"), say("For example: cat about/short-bio.txt", "soft")] };
    const node = follow(target, cwd);
    if (!node) return { out: [say(`cat: ${target}: No such file or directory`, "bad")] };
    if (node.children) return { out: [say(`cat: ${target}: Is a directory`, "bad")] };
    return { out: read(node) };
  },

  pwd: (_, { cwd }) => ({ out: [say(cwd ? `${HOME}/${cwd}` : HOME)] }),
  clear: () => ({ out: [], clear: true }),
  exit: () => ({ out: [], exit: true }),
  echo: (args) => ({ out: [say(args.join(" ") || " ")] }),
  history: (_, { history }) => ({ out: [{ kind: "pre", text: history.map((line, i) => `${String(i + 1).padStart(4)}  ${line}`).join("\n") }] }),

  date: (_, { now }) => {
    const format = (timeZone?: string) => now.toLocaleString("en-US", { timeZone, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    return { out: [rows([{ left: "Yours", right: format() }, { left: profile.city, right: format(profile.timeZone) }])] };
  },

  theme: ([mode]) =>
    mode === "light" || mode === "dark" ? { out: [say(`Switched to ${mode} mode.`)], theme: mode } : { out: [say("usage: theme light, or theme dark", "bad")] },

  plan: () => (apps.blueprint.visible ? { out: [say("Unrolling a sheet of drafting paper.")], open: { app: "blueprint" } } : { out: [say("Write to me and we can plan it together.")], open: { app: "mail" } }),

  /* Not on the help list. */

  hello,
  hi: hello,
  hey: hello,

  sudo: (args, ctx) => {
    const line = args.join(" ").toLowerCase();
    if (line.startsWith("hire")) return { out: [say("Permission granted. Opening Mail.", "good")], open: { app: "mail" } };
    if (line.startsWith("make me a sandwich")) return { out: [say("Okay.")] };
    if (args[0] === "rm") return refuse(args, ctx);
    return {
      out: [say("visitor is not in the sudoers file. This incident will be reported to no one, because this site keeps no records.", "bad"), say(`There is one exception: sudo hire ${first.toLowerCase()}`, "soft")],
    };
  },

  rm: refuse,
  vim: editor,
  vi: editor,
  nano: editor,
  emacs: editor,

  make: (args) =>
    args.join(" ").startsWith("me a sandwich")
      ? { out: [say("What? Make it yourself.")] }
      : { out: [say(`make: *** No rule to make target '${args[0] ?? "all"}'.  Stop.`, "bad")] },

  coffee: () => ({ out: [{ kind: "pre", text: CUP, label: "A cup of coffee" }, say("Error 418: this is a portfolio, not a teapot. Close enough.")] }),

  action: (_, { history }) => {
    const take = history.filter((line) => line.trim() === "action").length;
    return { out: [{ kind: "pre", text: clapper(take), label: `A clapperboard. Scene 1, take ${take}.` }, say(take > 4 ? "We had it on take one. Type cut to stop." : "Rolling. Type cut to stop.")] };
  },

  cut: () => ({ out: [say("That's a wrap.")] }),

  neofetch: (_, { facts }) => ({
    out: [
      rows(
        [
          { left: "Name", right: profile.name },
          { left: "Role", right: profile.role },
          { left: "Based in", right: `${profile.city}, ${profile.country}` },
          { left: "Work", right: profile.availability },
          { left: "Projects", right: site.projects.map((p) => p.title).join(", ") },
          { left: "Stack", right: `${site.skills.length} skills and tools` },
          ...facts,
        ].filter((f) => f.right),
        "me",
      ),
    ],
  }),

  npm: (args, { columns }) =>
    args.join(" ") === "run stack"
      ? { out: [say("> node scripts/stack.mjs", "soft"), { kind: "pre", text: stackText(site.skills, Math.max(34, Math.min(columns, 92))) }] }
      : { out: [say("Only one script is worth running here.", "bad"), rows([{ left: "npm run stack", right: "Print the full stack", run: "npm run stack" }])] },

  git: () => {
    const code = projectBySlug("new-portfolio")?.code || profile.socials.find((s) => s.label === "GitHub")?.url;
    return { out: code ? [say("This site is public. To get your own copy:"), say(`git clone ${code}.git`, "strong")] : [say("git: not a git repository", "bad")] };
  },

  man: ([name], ctx) => (name && name in commands ? { out: [say(`No manual for ${name}. It is short, so just try it.`)] } : commands.help([], ctx)),
};

/** Offered by Tab. The hidden ones stay hidden. */
const listed = ["help", "whoami", "projects", "skills", "resume", "contact", "plan", "open", "ls", "cd", "cat", "pwd", "clear", "date", "echo", "history", "theme", "exit"];

/** Is this something that can be typed first on a line? */
export const known = (name: string) => Object.hasOwn(commands, name.toLowerCase()) || Boolean(findTarget(name));

/** The rest of the line, guessed from what was typed before and from what exists. */
export function guess(line: string, cwd: string, history: string[]): string {
  if (!line.trim()) return "";
  const before = history.findLast((old) => old.startsWith(line) && old !== line);
  if (before) return before.slice(line.length);
  const next = complete(line, cwd);
  if (next.line.length > line.length && next.line.startsWith(line)) return next.line.slice(line.length).trimEnd();
  const typed = line.match(/\S*$/)?.[0] ?? "";
  const [option] = next.options;
  return typed && option?.startsWith(typed) ? option.slice(typed.length) : "";
}

/** Splits a line into words. Quotes and "\ " keep spaces. */
export function words(line: string): string[] {
  return [...line.matchAll(/"([^"]*)"|'([^']*)'|((?:\\.|[^\s"'\\])+)/g)].map((m) => m[1] ?? m[2] ?? m[3].replace(/\\(.)/g, "$1"));
}

export function run(line: string, ctx: Context): Result {
  const [name, ...args] = words(line);
  if (!name) return { out: [] };
  const command = Object.hasOwn(commands, name.toLowerCase()) ? commands[name.toLowerCase()] : undefined;
  if (command) return command(args, ctx);

  const target = findTarget(line);
  const guess = target ? `open ${target.name}` : nearest(name, listed);
  return {
    out: [
      say(`zsh: command not found: ${name}`, "bad"),
      rows([guess ? { left: guess, right: "Did you mean this?", run: guess } : { left: "help", right: "See what works here", run: "help" }]),
    ],
  };
}

/* -------------------------------------------------------------- completion */

function paths(typed: string, cwd: string, only?: (node: FileNode) => boolean): string[] {
  const cut = typed.lastIndexOf("/") + 1;
  const folder = follow(typed.slice(0, cut), cwd);
  return (folder?.children ?? []).filter((c) => !only || c.children || only(c)).map((c) => typed.slice(0, cut) + shellName(c) + (c.children ? "/" : ""));
}

/** Fills in the word being typed. Several matches are returned to choose from. */
export function complete(line: string, cwd: string): { line: string; options: string[] } {
  const space = line.search(/\s+\S*$/);
  const head = space < 0 ? "" : line.slice(0, line.length - line.slice(space).trimStart().length);
  const typed = line.slice(head.length);
  const [name] = words(line);

  const all =
    space < 0
      ? listed
      : name === "cd"
        ? paths(typed, cwd).filter((p) => p.endsWith("/"))
        : name === "ls" || name === "cat"
          ? paths(typed, cwd)
          : name === "open"
            ? [...targets.map((t) => t.name), ...paths(typed, cwd)]
            : name === "skills"
              ? areas.map((a) => a.toLowerCase().split(" ")[0])
              : name === "theme"
                ? ["light", "dark"]
                : name === "npm"
                  ? ["run stack"]
                  : [];

  const options = [...new Set(all.filter((o) => o.startsWith(typed.toLowerCase())))];
  if (!options.length) return { line, options };
  if (options.length === 1) return { line: head + options[0] + (options[0].endsWith("/") ? "" : " "), options: [] };
  let shared = options[0];
  for (const option of options) while (!option.startsWith(shared)) shared = shared.slice(0, -1);
  return { line: head + (shared.length > typed.length ? shared : typed), options };
}
