import type { Project } from "./types";

// Order here is the order on the desktop, in Safari and in the Dock stack.
// To add one, copy a block. Media goes in /public/media/projects.

export const projects: Project[] = [
  {
    slug: "safetrack",
    title: "SafeTrack",
    year: "2026",
    role: "Developer, capstone team",
    tagline: "Child-safety tracking for families",
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL", "Python", "FastAPI", "scikit-learn", "C#", "Mapbox"],
    problem:
      "A guardian needs to know three things quickly: where a child is, whether they are somewhere safe, and whether they need help.",
    outcome:
      "One app for guardians, children and administrators, with live location, safe zones, SOS alerts and a notice when something looks unusual.",
    flow: [
      { step: "A location arrives", detail: "From the child's smartwatch or phone." },
      { step: "Safe zones are checked", detail: "Arriving and leaving are recorded for each zone the guardian drew." },
      { step: "Unusual movement is scored", detail: "A Python service compares the newest point with that child's own routine." },
      { step: "The guardian is told", detail: "A notification says what happened and where." },
    ],
    sections: [
      {
        heading: "Fewer false alarms",
        body: "Indoors, a watch without GPS can be 100 to 250 metres off. That was enough to tell a parent their child had left home while the child was sitting in it. The safe-zone check now waits until the child is outside by more than the reading's own margin of error.",
      },
      {
        heading: "Tested where it counts",
        body: "The repository holds more than 150 automated test files, most of them on sign-in, safe zones, SOS and the database functions.",
      },
    ],
    live: "",
    code: "https://github.com/glykamarieee/SafeTrack",
    video: "",
    images: [],
    color: { base: "#0f5c8f", ink: "#ffffff" },
    emblem: "pin",
  },
  {
    slug: "safetrack-watch",
    title: "SafeTrack Watch",
    year: "2026",
    role: "Developer, capstone team",
    tagline: "A smartwatch app that lets a child call for help",
    stack: ["Kotlin", "Jetpack Compose", "Wear OS", "Material 3", "WorkManager", "OkHttp", "Supabase"],
    problem: "A child in trouble may not have time to unlock a phone, find an app and type.",
    outcome:
      "Hold a button or shake the wrist, and the guardian gets an SOS with a location. With no signal, the watch keeps trying until the alert goes through.",
    flow: [
      { step: "Hold or shake", detail: "A hold of 1.5 seconds, or six hard shakes within 2.5 seconds." },
      { step: "Three seconds to cancel", detail: "A mistaken press never leaves the watch." },
      { step: "Saved first", detail: "The alert is stored on the watch before it is sent." },
      { step: "Sent until accepted", detail: "If the network is down, it retries by itself when the network returns." },
    ],
    sections: [
      {
        heading: "Telling a shake from a run",
        body: "Walking, running and waving move a wrist too. The detector removes gravity, looks for repeated peaks above about 2 g, and asks the gyroscope to confirm the wrist was turning.",
      },
    ],
    live: "",
    code: "https://github.com/glykamarieee/SafeTrack-Wear-Os",
    video: "",
    images: [],
    color: { base: "#24424f", ink: "#ffffff" },
    emblem: "watch",
  },
  {
    slug: "restocksense",
    title: "RestockSense",
    year: "2026",
    role: "Developer, team of two",
    tagline: "Soap dispensers that say when they need a refill",
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "C++", "ESP32", "Supabase", "Render"],
    problem: "Nobody finds out a soap dispenser is empty until someone needs it.",
    outcome:
      "A scale under each bottle reports its weight, and a live dashboard puts the dispensers that need a refill first.",
    flow: [
      { step: "Weigh", detail: "A load cell under the bottle is read about ten times a second." },
      { step: "Smooth", detail: "Small noise is filtered. A refill or a lifted bottle still shows at once." },
      { step: "Send", detail: "An ESP32 board pushes each reading to the web service over Wi-Fi." },
      { step: "Act", detail: "The dashboard sorts dispensers into refill now, running low and healthy." },
    ],
    sections: [
      {
        heading: "Set up from a phone",
        body: "On first start the board opens its own Wi-Fi setup page, so nobody needs a laptop to connect it. Calibration takes one object of known weight.",
      },
    ],
    live: "https://restocksense.onrender.com",
    code: "https://github.com/glykamarieee/RestockSense",
    video: "",
    images: [
      {
        src: "/media/projects/restocksense-live.webp",
        alt: "RestockSense live view: a soap bottle on a scale at 83 percent, with weight, level and calibration readings beside it",
        caption: "Live view of one dispenser, in demo mode",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-fleet.webp",
        alt: "RestockSense fleet view with counts for dispensers, refill now, running low and healthy",
        caption: "Every dispenser, sorted by what needs attention",
        width: 1600,
        height: 1000,
      },
    ],
    color: { base: "#1d6b45", ink: "#ffffff" },
    emblem: "bottle",
  },
  {
    slug: "first-portfolio",
    title: "First Portfolio",
    year: "2026",
    role: "Design and development",
    tagline: "My previous site, built around scroll and motion",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "GSAP", "Lenis"],
    problem: "On a normal portfolio, code, editing and videography read like three different people.",
    outcome:
      "One short manifesto that plays three ways as you scroll: typed as code, cut as a film, then framed through a camera.",
    flow: [],
    sections: [],
    live: "https://portfolio-blond-psi-5tdwnwvo90.vercel.app",
    code: "https://github.com/glykamarieee/Portfolio",
    video: "",
    images: [
      {
        src: "/media/projects/portfolio-home.webp",
        alt: "Home page of the first portfolio: the line Films that feel alive, surrounded by tilted cards for each section",
        caption: "The opening screen, with a card for each section",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/portfolio-manifesto.webp",
        alt: "The manifesto framed through a camera viewfinder",
        caption: "The manifesto on its third pass, through a viewfinder",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/portfolio-phone.webp",
        alt: "The first portfolio on a phone",
        caption: "The same opening on a phone",
        width: 780,
        height: 1688,
      },
    ],
    color: { base: "#3b3a78", ink: "#ffffff" },
    emblem: "film",
  },
  {
    slug: "new-portfolio",
    title: "New Portfolio",
    year: "2026",
    role: "Concept and design direction",
    tagline: "This site, built to work like a desktop",
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Motion", "Zustand", "Gemini API"],
    problem:
      "A recruiter has about 30 seconds. The projects, the resume and a way to reply should be findable without instructions.",
    outcome:
      "A working desktop in the browser: windows you can drag and resize, a Dock that follows the cursor, and an assistant that answers only from my own content.",
    flow: [],
    sections: [],
    live: "",
    code: "https://github.com/glykamarieee/New-Portfolio",
    video: "",
    images: [
      {
        src: "/media/projects/desktop-light.webp",
        alt: "The portfolio as a desktop: a menu bar, folders for each project, a yellow to-do note and a Dock of apps around the word portfolio",
        caption: "The desktop as it opens",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/desktop-dark.webp",
        alt: "The same desktop in dark mode with the SafeTrack case study open in a Safari window",
        caption: "Dark mode, with a case study open in Safari",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/lock-screen.webp",
        alt: "The lock screen: a large glass clock over the Cebu-Cordova bridge at golden hour, with my photo and name below",
        caption: "The lock screen. The bridge is drawn in code, by day and by night",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/desktop-phone.webp",
        alt: "The portfolio on a phone, as a home screen with app icons and a four-app dock",
        caption: "On a phone it becomes a home screen",
        width: 780,
        height: 1688,
      },
    ],
    color: { base: "#2b2d31", ink: "#ffffff" },
    emblem: "window",
  },
];
