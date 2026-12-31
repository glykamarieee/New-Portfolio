import type { Book, LearningItem, StickyItem, TrashItem } from "./types";

// The yellow note on the desktop.
export const todos: StickyItem[] = [
  { text: "Rebuild this portfolio", done: true },
  { text: "Pass TOPCIT Level 2", done: true },
  { text: "Place in a Figma competition", done: true },
  { text: "Finish my capstone", done: true },
  { text: "Build a cafe in Blender", done: true },
  { text: "Get good at After Effects", done: false },
  { text: "Meet my first client", done: false },
];

// Reminders.
export const learning: LearningItem[] = [
  { title: "After Effects", note: "", done: "" },
  { title: "Motion graphics", note: "", done: "" },
  { title: "TOPCIT, Competency Level 2", note: "Passed the 14th examination.", done: "2026", certificate: "topcit-level-2" },
  { title: "Blender", note: "Modeled the hall and the whole menu for the NÚU Cafe website.", done: "2026" },
  { title: "UI/UX in Figma", note: "3rd place in the UCLM CCS competition.", done: "2026-03", certificate: "uiux-figma-3rd-place" },
];

// Books. Hidden on the live site until the first title is filled in.
export const books: Book[] = [{ title: "", author: "", status: "reading", note: "" }];

// Trash. These are the ideas ruled out while designing this site.
export const trash: TrashItem[] = [
  {
    name: "purple-to-blue-gradient.css",
    kind: "Stylesheet",
    size: "4 KB",
    reason: "Every website already has one. Rejected before lunch.",
  },
  {
    name: "glowing-blob-FINAL-v7.svg",
    kind: "Vector image",
    size: "212 KB",
    reason: "It pulsed. Nobody could say why it pulsed.",
  },
  {
    name: "glass-cards-everywhere.fig",
    kind: "Design file",
    size: "38 MB",
    reason: "Beautiful, until you tried to read the text on them.",
  },
  {
    name: "neon-mode.tsx",
    kind: "Component",
    size: "9 KB",
    reason: "The recruiter asked us to turn it down. Then off.",
  },
  {
    name: "emoji-icon-set.zip",
    kind: "Archive",
    size: "1 KB",
    reason: "A rocket is not a navigation system.",
  },
  {
    name: "passionate-developer-bio.txt",
    kind: "Plain text",
    size: "62 bytes",
    reason: "\"Passionate developer crafting digital experiences.\" It said nothing, passionately.",
  },
  {
    name: "lorem-ipsum-testimonials.docx",
    kind: "Document",
    size: "15 KB",
    reason: "Dolor Sit Amet gave five stars. Dolor Sit Amet does not exist.",
  },
];
