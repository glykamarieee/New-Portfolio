import type { Download, Project } from "./types";

// Both SafeTrack apps, in Google Drive. To publish a new version, replace the
// file in Drive (the link stays the same) and change the details here.
const drive = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;
const safetrackApps: Download[] = [
  { device: "phone", name: "SafeTrack for Android", file: "SafeTrack-Mobile.apk", url: drive("1GFPGvlWtFbDtqjNg6R331e-A_YALuTD6"), size: "212 MB", needs: "Android 7 or later", version: "1.0.0", date: "2026-12-06" },
  { device: "watch", name: "SafeTrack for Wear OS", file: "SafeTrack-Watch.apk", url: drive("1e_hvI4iqqazq44hSlgwvfo5kWxMRPLO9"), size: "4 MB", needs: "Wear OS 3 or later", version: "1.0.0", date: "2026-12-06" },
];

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
        body: "The repository holds 177 automated test files, most of them on sign-in, safe zones, SOS and the database functions.",
      },
    ],
    live: "",
    code: "https://github.com/glykamarieee/SafeTrack",
    downloads: safetrackApps,
    video: "",
    images: [
      { src: "/media/projects/safetrack-home.webp", alt: "SafeTrack home screen: Mia Santos is safe at school, with the watch at 76 percent and the latest location on a map", caption: "Home: where the child is and whether all is well", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-location.webp", alt: "SafeTrack satellite map of Mandaue City with three safe zones and the child's marker inside School", caption: "Location: the child on the satellite map, updated live", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-safety.webp", alt: "SafeTrack safety center with safe zones, SOS alerts and notices", caption: "Safety center: zones, alerts and notices in one place", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-history.webp", alt: "SafeTrack activity list: the child's day as a list of places and times", caption: "Activity: the day as a list of places", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-sos.webp", alt: "SafeTrack home screen with a red banner: Mia needs help", caption: "An SOS arrives", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-alerts.webp", alt: "SafeTrack SOS alert with the child's location and the buttons to answer it", caption: "The alert, with its place and time", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-zones.webp", alt: "SafeTrack safe zones: Home, School and Lola's house, each with its radius", caption: "The safe zones a guardian has drawn", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-child.webp", alt: "The child's side of SafeTrack, with one large SOS button", caption: "What the child sees", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-home-dark.webp", alt: "SafeTrack home screen in dark mode", caption: "Home, in dark mode", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-location-dark.webp", alt: "SafeTrack map in dark mode", caption: "Location, in dark mode", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-safety-dark.webp", alt: "SafeTrack safety center in dark mode", caption: "Safety center, in dark mode", width: 780, height: 1688 },
      { src: "/media/projects/safetrack-history-dark.webp", alt: "SafeTrack activity list in dark mode", caption: "Activity, in dark mode", width: 780, height: 1688 },
    ],
    color: { base: "#15803d", ink: "#ffffff" },
    emblem: "safetrack",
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
      { step: "Hold or shake", detail: "A hold of three seconds, or six hard shakes within 2.5 seconds." },
      { step: "Five seconds to cancel", detail: "A mistaken press never leaves the watch." },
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
    downloads: safetrackApps,
    video: "",
    images: [
      { src: "/media/projects/safetrack-watch-face.webp", alt: "The watch face: a round screen with one large red SOS button", caption: "The watch as it opens", width: 824, height: 824 },
    ],
    color: { base: "#0d2a1e", ink: "#ffffff" },
    emblem: "safetrack-watch",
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
      { src: "/media/projects/restocksense-detail.webp", alt: "RestockSense live view: a soap bottle on a scale at 67 percent, with its weight, level and calibration beside it", caption: "One dispenser, live", width: 1600, height: 1000 },
      { src: "/media/projects/restocksense-fleet.webp", alt: "RestockSense fleet view with every dispenser and a count for refill now, running low and healthy", caption: "Every dispenser, with the empty ones first", width: 1600, height: 1000 },
      { src: "/media/projects/restocksense-alerts.webp", alt: "RestockSense alerts: the dispensers that need a refill, with the time each one dropped", caption: "Alerts: what to refill, and since when", width: 1600, height: 1000 },
      { src: "/media/projects/restocksense-calibrate.webp", alt: "RestockSense setup in three steps: empty the scale, add a known weight, check the reading", caption: "Setup: teaching a new scale what a gram is", width: 1600, height: 1000 },
    ],
    color: { base: "#fafaf8", ink: "#111312" },
    emblem: "restocksense",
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
      "A working desktop in the browser: windows you can drag and resize, a Dock that follows the cursor, and an assistant that talks with visitors about the work.",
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
        alt: "The same desktop in dark mode, with a Safari window showing a phone, a watch and two laptops, each with a project on its screen",
        caption: "Dark mode, with the projects standing in Safari",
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
    color: { base: "#a8482c", ink: "#ffffff" },
    emblem: "new-portfolio",
  },
];
