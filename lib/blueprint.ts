import { site } from "./content";
import type { Draft } from "./mail";

export interface Part {
  id: string;
  name: string;
}

export interface Kind {
  /** The id of the service it belongs to, in content/services.ts. */
  id: string;
  name: string;
  /** The same in a sentence. */
  a: string;
  /** What its parts are called, one and many. */
  unit: [one: string, many: string];
  /** What each part is drawn on, and how large that is. */
  frame: "page" | "phone" | "board" | "shot";
  size: [w: number, h: number];
  /** Written beside the first one. */
  measure: string;
  /** Always drawn. The rest is the client's choice. */
  base: Part;
  parts: Part[];
  /** Picked at first, so there is something to look at. */
  start: string[];
}

const list = (parts: Record<string, string>): Part[] => Object.entries(parts).map(([id, name]) => ({ id, name }));

const all: Kind[] = [
  {
    id: "web",
    name: "Website",
    a: "a website",
    unit: ["page", "pages"],
    frame: "page",
    size: [132, 92],
    measure: "1440 px wide",
    base: { id: "home", name: "Home" },
    parts: list({ about: "About", shop: "Shop", gallery: "Gallery", booking: "Booking", blog: "Blog", accounts: "Accounts", dashboard: "Dashboard", contact: "Contact form", map: "Map" }),
    start: ["about", "gallery", "contact"],
  },
  {
    id: "apps",
    name: "Mobile app",
    a: "a mobile app",
    unit: ["screen", "screens"],
    frame: "phone",
    size: [58, 112],
    measure: "390 px",
    base: { id: "home", name: "Home" },
    parts: list({ login: "Log in", map: "Map", chat: "Chat", alerts: "Notifications", camera: "Camera", lists: "Lists", charts: "Charts", profile: "Profile" }),
    start: ["login", "map", "alerts"],
  },
  {
    id: "design",
    name: "Screen design",
    a: "a screen design",
    unit: ["board", "boards"],
    frame: "board",
    size: [124, 88],
    measure: "Made in Figma",
    base: { id: "flow", name: "User flow" },
    parts: list({ wires: "Wireframes", phones: "Phone screens", desktop: "Desktop screens", style: "Colors and type", handoff: "File for developers" }),
    start: ["wires", "phones"],
  },
  {
    id: "editing",
    name: "Video edit",
    a: "a video edit",
    unit: ["step", "steps"],
    frame: "shot",
    size: [128, 72],
    measure: "16 by 9",
    base: { id: "cut", name: "The cut" },
    parts: list({ color: "Color", sound: "Sound", titles: "Titles", captions: "Captions", vertical: "Vertical version" }),
    start: ["color", "sound"],
  },
  {
    id: "videography",
    name: "Filming",
    a: "a video shoot",
    unit: ["shot", "shots"],
    frame: "shot",
    size: [128, 72],
    measure: "16 by 9",
    base: { id: "scene", name: "Main scene" },
    parts: list({ interview: "Interview", close: "Close-ups", broll: "B-roll", moving: "Moving shots", phone: "Phone filming" }),
    start: ["interview", "close"],
  },
];

/** Only what is on offer in the App Store. */
export const kinds = all.filter((k) => site.services.some((s) => s.id === k.id));

export const WHEN = ["No rush", "In a few months", "Within a month", "As soon as possible"] as const;

export interface Plan {
  kind: string;
  /** The parts picked, for each kind. */
  picked: Record<string, string[]>;
  project: string;
  from: string;
  when: string;
}

export const newPlan = (kind = kinds[0]?.id ?? ""): Plan => ({ kind, picked: Object.fromEntries(all.map((k) => [k.id, k.start])), project: "", from: "", when: "" });

export const kindOf = (plan: Plan): Kind => kinds.find((k) => k.id === plan.kind) ?? kinds[0];

/** Everything on the sheet, in the order of the list. */
export function partsOf(plan: Plan): Part[] {
  const kind = kindOf(plan);
  return [kind.base, ...kind.parts.filter((p) => plan.picked[kind.id]?.includes(p.id))];
}

/** The plan as a letter. */
export function letterOf(plan: Plan): Draft {
  const kind = kindOf(plan);
  const project = plan.project.trim();
  const from = plan.from.trim();
  const of = project ? ` for ${project}` : "";
  return {
    subject: `${kind.name}${of || " project"}`,
    body: [
      `Hi ${site.profile.firstName},`,
      `${from && `I'm ${from}. `}I'd like help with ${kind.a}${of}. This is my plan from Blueprint:`,
      partsOf(plan).map((p) => `- ${p.name}`).join("\n"),
      plan.when && `When I need it: ${plan.when.toLowerCase()}`,
      "What it should do for people:\n",
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}
