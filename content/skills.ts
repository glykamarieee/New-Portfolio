import type { Skill } from "./types";

// `level` is optional: 1 learning, 2 basic, 3 comfortable, 4 confident,
// 5 expert, 0 not set. `projects` holds slugs from projects.ts.
// `file.snippet` is a plain text file in /content/snippets. Only paste code you
// wrote yourself, and say where it comes from in `source`.

const SAFETRACK = "https://github.com/glykamarieee/SafeTrack/blob/HEAD";
const WATCH = "https://github.com/glykamarieee/SafeTrack-Wear-Os/blob/HEAD";
const RESTOCK = "https://github.com/glykamarieee/RestockSense/blob/HEAD";
const FIRST = "https://github.com/glykamarieee/Portfolio/blob/HEAD";
const THIS = "https://github.com/glykamarieee/New-Portfolio/blob/HEAD";

export const skills: Skill[] = [
  // Frontend
  {
    name: "React",
    category: "Frontend",
    level: 4,
    projects: ["first-portfolio", "new-portfolio"],
    usedFor: "Interfaces with a lot of state, like the windows on this desktop.",
    file: {
      folder: "frontend",
      name: "react.tsx",
      language: "tsx",
      snippet: "use-in-view.txt",
      source: { label: "First Portfolio, lib/hooks/useInView.ts", url: `${FIRST}/lib/hooks/useInView.ts` },
    },
  },
  {
    name: "Next.js",
    category: "Frontend",
    level: 0,
    projects: ["first-portfolio", "new-portfolio"],
    usedFor: "Routing, server rendering and API routes in one project.",
    file: {
      folder: "frontend",
      name: "nextjs.ts",
      language: "ts",
      snippet: "chat-route.txt",
      source: { label: "New Portfolio, app/api/chat/route.ts", url: `${THIS}/app/api/chat/route.ts` },
    },
  },
  {
    name: "TypeScript",
    category: "Frontend",
    level: 4,
    projects: ["safetrack", "first-portfolio", "new-portfolio"],
    usedFor: "Every app I start, so a wrong shape fails in the editor and not in front of a user.",
    file: {
      folder: "frontend",
      name: "typescript.ts",
      language: "ts",
      snippet: "describe-event.txt",
      source: { label: "SafeTrack, hooks/useGuardianSosRealtime.ts", url: `${SAFETRACK}/hooks/useGuardianSosRealtime.ts` },
    },
  },
  {
    name: "Tailwind CSS",
    category: "Frontend",
    level: 4,
    projects: ["first-portfolio", "new-portfolio"],
    usedFor: "Styling from one set of design tokens, in light and dark.",
    file: {
      folder: "frontend",
      name: "tailwind.css",
      language: "css",
      snippet: "tokens.txt",
      source: { label: "First Portfolio, styles/tokens.css", url: `${FIRST}/styles/tokens.css` },
    },
  },
  {
    name: "React Native",
    category: "Frontend",
    level: 0,
    projects: ["safetrack"],
    usedFor: "One codebase for the guardian, child and administrator sides of a phone app.",
    file: {
      folder: "frontend",
      name: "react-native.tsx",
      language: "tsx",
      snippet: "hold-ring.txt",
      source: { label: "SafeTrack, components/ui/HoldRing.tsx", url: `${SAFETRACK}/components/ui/HoldRing.tsx` },
    },
  },
  {
    name: "Kotlin and Compose",
    category: "Frontend",
    level: 0,
    projects: ["safetrack-watch"],
    usedFor: "The watch half of SafeTrack: live location, the SOS button and work that carries on in the background.",
    file: {
      folder: "frontend",
      name: "kotlin.kt",
      language: "kotlin",
      snippet: "travel-mode.txt",
      source: {
        label: "SafeTrack Watch, services/location/TravelMode.kt",
        url: `${WATCH}/app/src/main/java/com/safetrack/watch/services/location/TravelMode.kt`,
      },
    },
  },
  {
    name: "JavaScript",
    category: "Frontend",
    level: 4,
    projects: ["restocksense"],
    usedFor: "Small tools and dashboards that do not need a framework.",
    file: {
      folder: "frontend",
      name: "javascript.js",
      language: "js",
      snippet: "roll-number.txt",
      source: { label: "RestockSense, web/app.js", url: `${RESTOCK}/web/app.js` },
    },
  },
  {
    name: "HTML & CSS",
    category: "Frontend",
    level: 4,
    projects: ["restocksense"],
    usedFor: "Structure that works before any script loads.",
    file: {
      folder: "frontend",
      name: "html.html",
      language: "html",
      snippet: "filters.txt",
      source: { label: "RestockSense, web/index.html", url: `${RESTOCK}/web/index.html` },
    },
  },
  {
    name: "GSAP",
    category: "Frontend",
    level: 0,
    projects: ["first-portfolio"],
    usedFor: "Scroll-driven scenes, and small reactions to the cursor.",
    file: {
      folder: "frontend",
      name: "gsap.ts",
      language: "ts",
      snippet: "magnetic.txt",
      source: { label: "First Portfolio, components/ui/Magnetic.tsx", url: `${FIRST}/components/ui/Magnetic.tsx` },
    },
  },

  // Backend
  {
    name: "Supabase and PostgreSQL",
    category: "Backend",
    level: 0,
    projects: ["safetrack", "safetrack-watch"],
    usedFor: "Accounts, live updates and rules that run inside the database.",
    file: {
      folder: "backend",
      name: "postgres.sql",
      language: "sql",
      snippet: "safe-zones.txt",
      source: {
        label: "SafeTrack, supabase/migrations/20261128_safe_zone_accuracy_aware.sql",
        url: `${SAFETRACK}/supabase/migrations/20261128_safe_zone_accuracy_aware.sql`,
      },
    },
  },
  {
    name: "Python",
    category: "Backend",
    level: 3,
    projects: ["safetrack"],
    usedFor: "The service that turns raw locations into distance, speed and time of day.",
    file: {
      folder: "backend",
      name: "python.py",
      language: "python",
      snippet: "distance.txt",
      source: {
        label: "SafeTrack, ai-service/features/feature_engineering.py",
        url: `${SAFETRACK}/ai-service/features/feature_engineering.py`,
      },
    },
  },
  {
    name: "C++",
    category: "Backend",
    level: 3,
    projects: ["restocksense"],
    usedFor: "Firmware for an ESP32 board that reads a scale and stays online.",
    file: {
      folder: "backend",
      name: "firmware.cpp",
      language: "cpp",
      snippet: "load-cell.txt",
      source: {
        label: "RestockSense, firmware/restocksense_hx711.ino",
        url: `${RESTOCK}/firmware/restocksense_hx711/restocksense_hx711.ino`,
      },
    },
  },
  {
    name: "PHP",
    category: "Backend",
    level: 3,
    projects: [],
    usedFor: "",
    file: { folder: "backend", name: "php.php", language: "php" },
  },
  {
    name: "Laravel",
    category: "Backend",
    level: 3,
    projects: [],
    usedFor: "",
    file: { folder: "backend", name: "laravel.php", language: "php" },
  },
  {
    name: "MySQL",
    category: "Backend",
    level: 3,
    projects: [],
    usedFor: "",
    file: { folder: "backend", name: "mysql.sql", language: "sql" },
  },
  {
    name: "Java",
    category: "Backend",
    level: 3,
    projects: [],
    usedFor: "",
    file: { folder: "backend", name: "java.java", language: "java" },
  },
  { name: "C", category: "Backend", level: 3, projects: [], usedFor: "", file: { folder: "backend", name: "c.c", language: "c" } },

  // AI
  {
    name: "Anomaly detection",
    category: "AI",
    level: 0,
    projects: ["safetrack"],
    usedFor: "Spotting movement that does not fit a child's own routine, with an Isolation Forest.",
    file: {
      folder: "ai",
      name: "isolation-forest.py",
      language: "python",
      snippet: "isolation-forest.txt",
      source: {
        label: "SafeTrack, ai-service/detection/anomaly_detector.py",
        url: `${SAFETRACK}/ai-service/detection/anomaly_detector.py`,
      },
    },
  },
  {
    name: "Gemini API",
    category: "AI",
    level: 0,
    projects: ["new-portfolio"],
    usedFor: "The assistant in Messages. What it says about me comes from the files in this portfolio.",
    file: {
      folder: "ai",
      name: "gemini.ts",
      language: "ts",
      snippet: "assistant-rules.txt",
      source: { label: "New Portfolio, lib/assistant/prompt.ts", url: `${THIS}/lib/assistant/prompt.ts` },
    },
  },

  // Tools
  { name: "VS Code", category: "Tools", level: 0, projects: [], usedFor: "Where the code gets written.", everyday: true },
  {
    name: "Git and GitHub",
    category: "Tools",
    level: 0,
    projects: ["safetrack", "safetrack-watch", "restocksense", "first-portfolio", "new-portfolio"],
    usedFor: "Version history and working with teammates.",
    file: { folder: "tools", name: "git.sh", language: "bash", snippet: "git.txt" },
    everyday: true,
  },
  { name: "XAMPP", category: "Tools", level: 0, projects: [], usedFor: "A local server for PHP and MySQL.", everyday: true },
  { name: "Notion", category: "Tools", level: 0, projects: [], usedFor: "Plans and notes.", everyday: true },

  // Video and design
  { name: "Premiere Pro", category: "Video and design", level: 4, projects: [], usedFor: "Editing.", everyday: true },
  { name: "DaVinci Resolve", category: "Video and design", level: 3, projects: [], usedFor: "Editing and color.", everyday: true },
  { name: "CapCut", category: "Video and design", level: 4, projects: [], usedFor: "Short, quick edits.", everyday: true },
  { name: "Color grading", category: "Video and design", level: 4, projects: [], usedFor: "" },
  { name: "Sound design", category: "Video and design", level: 3, projects: [], usedFor: "" },
  { name: "Cinematic framing", category: "Video and design", level: 4, projects: [], usedFor: "" },
  { name: "Composition", category: "Video and design", level: 4, projects: [], usedFor: "" },
  { name: "Camera movement", category: "Video and design", level: 4, projects: [], usedFor: "" },
  { name: "B-roll", category: "Video and design", level: 4, projects: [], usedFor: "" },
  { name: "Phone filming", category: "Video and design", level: 4, projects: [], usedFor: "" },
  { name: "Figma", category: "Video and design", level: 0, projects: ["new-portfolio"], usedFor: "Screens and prototypes.", everyday: true },
  { name: "Photoshop", category: "Video and design", level: 0, projects: [], usedFor: "Image editing.", everyday: true },
  { name: "Lightroom", category: "Video and design", level: 0, projects: [], usedFor: "Photo color.", everyday: true },
  { name: "Canva", category: "Video and design", level: 0, projects: [], usedFor: "Quick layouts.", everyday: true },
];
