import { has, SHOW_TODO } from "./content";

export const APP_IDS = [
  "finder", "launchpad", "safari", "messages", "mail", "findmy", "photos", "facetime", "calendar", "contacts",
  "notes", "reminders", "wallet", "appstore", "activity", "terminal", "preview", "settings", "vscode", "premiere",
  "trash", "stickies", "weather", "clock", "calculator", "books", "github", "blueprint", "about", "info",
] as const;

export type AppId = (typeof APP_IDS)[number];

export interface AppDef {
  id: AppId;
  name: string;
  /** What a visitor finds inside. Used by Spotlight, Get Info and labels. */
  about: string;
  keywords: string;
  size: [number, number];
  min: [number, number];
  /** "unified": the app draws its own toolbar. "titled": plain title bar. */
  chrome: "unified" | "titled";
  place: "dock" | "launchpad" | "system";
  /** "dark" keeps an app dark in light mode. "grey" is a tray behind paper. */
  tone?: "dark" | "grey" | "sage";
  visible: boolean;
}

type Row = Omit<AppDef, "visible"> & { ready?: boolean };

const rows: Row[] = [
  { id: "finder", name: "Finder", about: "Everything here, as files", keywords: "files folders browse", size: [1120, 660], min: [560, 340], chrome: "unified", place: "dock" },
  { id: "launchpad", name: "Launchpad", about: "Every app in one grid", keywords: "apps all grid", size: [0, 0], min: [0, 0], chrome: "unified", place: "dock" },
  { id: "safari", name: "Safari", about: "Projects and case studies", keywords: "projects work case studies portfolio web", size: [1040, 680], min: [560, 400], chrome: "unified", place: "dock", ready: has.projects },
  { id: "messages", name: "Messages", about: "Ask the AI assistant", keywords: "chat ai assistant ask question gemini", size: [900, 690], min: [520, 420], chrome: "unified", place: "dock", tone: "sage" },
  { id: "mail", name: "Mail", about: "Write to Glyka", keywords: "contact email hire message write", size: [880, 620], min: [440, 420], chrome: "unified", place: "dock" },
  { id: "findmy", name: "Find My", about: "Location, local time and time overlap", keywords: "map location city time zone remote", size: [1020, 660], min: [520, 440], chrome: "unified", place: "dock", ready: has.place },
  { id: "photos", name: "Photos", about: "Portraits, behind the scenes and design work", keywords: "pictures images portrait design album", size: [940, 620], min: [520, 400], chrome: "unified", place: "dock", ready: has.photos },
  { id: "facetime", name: "FaceTime", about: "A short video introduction, or book a call", keywords: "video intro call book meeting", size: [820, 540], min: [480, 360], chrome: "unified", place: "dock", tone: "dark", ready: has.call },
  { id: "calendar", name: "Calendar", about: "Experience, education and availability", keywords: "experience education school work dates availability", size: [980, 640], min: [560, 440], chrome: "unified", place: "dock", ready: has.timeline },
  { id: "contacts", name: "Contacts", about: "Contact card and vCard download", keywords: "contact email social card phone vcard linkedin github", size: [900, 780], min: [480, 400], chrome: "unified", place: "dock" },
  { id: "notes", name: "Notes", about: "Bio, values and fun facts", keywords: "bio about me values facts", size: [860, 560], min: [520, 380], chrome: "unified", place: "dock" },
  { id: "reminders", name: "Reminders", about: "What Glyka is learning, and what is finished", keywords: "learning goals finished todo", size: [880, 640], min: [500, 380], chrome: "unified", place: "dock", ready: has.learning },
  { id: "wallet", name: "Wallet", about: "Certificates as passes", keywords: "certificates awards credentials passes dean topcit", size: [460, 660], min: [340, 480], chrome: "unified", place: "dock", tone: "grey", ready: has.certificates },
  { id: "appstore", name: "App Store", about: "Services on offer", keywords: "services hire freelance offer price", size: [980, 640], min: [540, 420], chrome: "unified", place: "dock", ready: has.services },
  { id: "activity", name: "Activity Monitor", about: "Every skill and tool, by type", keywords: "skills level technology tech stack tools languages list", size: [1000, 660], min: [540, 400], chrome: "unified", place: "dock", ready: has.skills },
  { id: "terminal", name: "Terminal", about: "For people who prefer typing", keywords: "command line shell help", size: [780, 540], min: [420, 280], chrome: "titled", place: "dock", tone: "dark" },
  { id: "preview", name: "Preview", about: "Resume, ready to print or download", keywords: "resume cv pdf download print", size: [860, 700], min: [480, 420], chrome: "unified", place: "dock", ready: has.resume },
  { id: "settings", name: "System Settings", about: "Wallpaper, accent color, Dock and motion", keywords: "preferences wallpaper dark mode theme accent sound", size: [880, 612], min: [520, 420], chrome: "unified", place: "dock" },
  { id: "vscode", name: "VS Code", about: "The tech stack, with real code", keywords: "code stack technology snippets editor", size: [1180, 700], min: [600, 420], chrome: "unified", place: "dock", ready: has.skills },
  { id: "premiere", name: "Premiere Pro", about: "Video edits on a timeline", keywords: "video editing film timeline color sound", size: [1140, 700], min: [640, 480], chrome: "titled", place: "dock", tone: "dark", ready: has.edits },
  { id: "trash", name: "Trash", about: "Ideas that did not make it", keywords: "bin deleted abandoned", size: [860, 580], min: [440, 360], chrome: "unified", place: "system" },
  { id: "blueprint", name: "Blueprint", about: "Plan a project and see it drawn", keywords: "plan project brief start hire client website app design video quote estimate", size: [1000, 680], min: [520, 460], chrome: "unified", place: "launchpad", tone: "dark", ready: has.services },
  { id: "stickies", name: "Stickies", about: "Notes on the desktop", keywords: "notes todo sticky", size: [760, 560], min: [360, 320], chrome: "titled", place: "launchpad" },
  { id: "weather", name: "Weather", about: "Weather in Cebu", keywords: "forecast temperature rain", size: [880, 752], min: [340, 440], chrome: "unified", place: "launchpad", tone: "dark", ready: has.place },
  { id: "clock", name: "Clock", about: "Glyka's time, yours and the world's", keywords: "time zone world cities countries map", size: [880, 640], min: [360, 440], chrome: "titled", place: "launchpad", ready: has.place },
  { id: "calculator", name: "Calculator", about: "It adds up", keywords: "math numbers", size: [280, 592], min: [280, 592], chrome: "unified", place: "launchpad" },
  { id: "books", name: "Books", about: "What Glyka is reading", keywords: "reading list", size: [720, 520], min: [420, 380], chrome: "titled", place: "launchpad", ready: has.books },
  { id: "github", name: "GitHub", about: "Every contribution of the last year", keywords: "commits contributions streak code repositories activity", size: [920, 700], min: [420, 420], chrome: "unified", place: "launchpad", ready: has.github },
  { id: "about", name: "About This Portfolio", about: "What this is and how it was built", keywords: "about version", size: [380, 562], min: [380, 562], chrome: "unified", place: "system" },
  { id: "info", name: "Info", about: "Details about one item", keywords: "", size: [300, 480], min: [300, 480], chrome: "titled", place: "system" },
];

export const apps = Object.fromEntries(
  rows.map(({ ready = true, ...row }) => [row.id, { ...row, visible: SHOW_TODO || ready }]),
) as Record<AppId, AppDef>;

export const isAppId = (value: unknown): value is AppId => typeof value === "string" && value in apps;

export const dockApps = rows.filter((r) => r.place === "dock").map((r) => apps[r.id]).filter((a) => a.visible);

/** Everything a visitor can launch, in Launchpad order. */
export const launchable = rows
  .filter((r) => r.id !== "launchpad" && r.id !== "info" && r.id !== "about")
  .map((r) => apps[r.id])
  .filter((a) => a.visible);
