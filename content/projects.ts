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
      "One app for guardians, children and administrators, with live location, safe zones, SOS alerts and a machine learning model that reports unusual movement.",
    flow: [
      { step: "A location arrives", detail: "From the child's smartwatch or phone." },
      { step: "Safe zones are checked", detail: "Arriving and leaving are recorded for each zone the guardian drew." },
      { step: "Unusual movement is scored", detail: "A machine learning model checks the newest point for unusual speed, distance and time of day." },
      { step: "The guardian is told", detail: "A notification says what happened and where." },
    ],
    sections: [
      {
        heading: "Fewer false alarms",
        body: "Indoors, a watch without GPS can be 100 to 250 metres off. That was enough to tell a parent their child had left home while the child was sitting in it. The safe-zone check now waits until the child is outside by more than the reading's own margin of error.",
      },
      {
        heading: "Machine learning for unusual movement",
        body: "SafeTrack uses an Isolation Forest model, built with scikit-learn and served through FastAPI. It is trained on past location history and scores each new point by travel speed, distance and time of day. When one stands out, the guardian is told what was unusual.",
      },
      {
        heading: "An SOS that does not go quiet",
        body: "An alert nobody answers is sent again, then passed on to the secondary guardians and the administrators.",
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
    slug: "queueai",
    title: "Ducq",
    year: "2026",
    role: "Design and development",
    tagline: "Take a number, then wait where you like",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Vitest", "Playwright"],
    problem: "Waiting in line means standing in one place, with no idea how long it will take.",
    outcome:
      "Ducq gives each person a ticket on their phone and each counter one button. Clinics, schools and offices can all use it, and each one's data stays separate. An AI assistant answers visitors' questions from the organization's own documents, and a live version is already online.",
    flow: [
      { step: "Join", detail: "Scan a code or pick a place. Walk-ins and appointments share one queue." },
      { step: "Wait", detail: "The ticket shows how many people are ahead and a range of minutes, so there is no need to stand by." },
      { step: "Call", detail: "Staff press one button. The database picks the ticket, so two counters never call the same one." },
      { step: "Plan", detail: "Managers see busy hours, reports they can export, and what one more counter would change." },
    ],
    sections: [
      {
        heading: "Fair to everyone in line",
        body: "Priority tickets go first, but after a set number in a row a regular ticket is always called. Nobody is held back all day.",
      },
      {
        heading: "An AI assistant that shows its sources",
        body: "Visitors can ask a question on a branch page. An open embedding model searches the organization's documents by meaning as well as by keyword, and every answer names the document it came from.",
      },
      {
        heading: "Try a change before making it",
        body: "The what-if simulator plays the queue forward 200 times with the counters and arrivals you choose. It shows the likely wait before anyone changes a schedule.",
      },
    ],
    live: "https://ducq.vercel.app",
    code: "https://github.com/glykamarieee/QueueAI",
    video: "",
    images: [
      { src: "/media/projects/ducq-home.webp", alt: "Ducq home page: Leave the line. Keep your place. Plush ducks wait in the water beside a phone with ticket B-042", caption: "The home page, where ducks wait in line", width: 1600, height: 1000 },
      { src: "/media/projects/ducq-branch.webp", alt: "A branch page with two services, the people waiting for each, and a box to ask a question", caption: "A branch: join a queue or ask a question", width: 1600, height: 1000 },
      { src: "/media/projects/ducq-explore.webp", alt: "A search page listing one open branch with four people waiting", caption: "Find a place and see its line", width: 1600, height: 1000 },
      { src: "/media/projects/ducq-signup.webp", alt: "The sign-up form in white and pond blue", caption: "Sign up", width: 1600, height: 1000 },
      { src: "/media/projects/ducq-phone.webp", alt: "The Ducq home page on a phone", caption: "On a phone", width: 780, height: 1688 },
      { src: "/media/projects/ducq-phone-branch.webp", alt: "A branch page on a phone with a Join queue button under each service", caption: "Join a queue from a phone", width: 780, height: 1688 },
    ],
    color: { base: "#0859ac", ink: "#ffffff" },
    emblem: "queueai",
  },
  {
    slug: "nuu",
    title: "NÚU Cafe",
    year: "2026",
    role: "Design and development",
    tagline: "A cafe website you walk into",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Lenis", "WebGL", "Blender", "Python"],
    problem: "The best thing about this cafe is its bamboo hall, and a hall is hard to feel on a flat page.",
    outcome:
      "So the site starts at the door. Scrolling walks you past the bamboo columns to a table, where the coffee, the pastries and the seat all open something. It is a design concept for a real cafe in Mactan, Cebu.",
    flow: [
      { step: "Model", detail: "The hall is built in Blender with a Python script, from photos of the cafe." },
      { step: "Render", detail: "The camera walks from the door to a table: 96 pictures for a laptop and 50 for a phone." },
      { step: "Scroll", detail: "The page plays those pictures as you scroll, a rough walk first and the steps in between as they arrive." },
      { step: "Adapt", detail: "Phones and older computers get a lighter walk. People who ask for less motion get soft fades." },
    ],
    sections: [
      {
        heading: "From a 3D model to a scroll",
        body: "A live 3D hall would be heavy on a phone. Pictures rendered ahead of time keep the lamplight and the bamboo, and still move with your thumb.",
      },
    ],
    live: "https://nuu-cafe.vercel.app",
    code: "https://github.com/glykamarieee/nuu",
    video: "",
    images: [
      { src: "/media/projects/cafe-hall.webp", alt: "NÚU Cafe website: the first screen, looking into a hall of tall bamboo columns at sunset", caption: "The door: scroll to walk in", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-menu.webp", alt: "The menu, with four dishes as 3D plates and a price under each", caption: "The menu, on plates", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-tray.webp", alt: "A counter of eight pastries above a wooden tray with four of them on it", caption: "Take a tray and pick your own", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-seats.webp", alt: "A round table with four rattan chairs under the bamboo, one of three places to sit", caption: "Find your seat", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-day.webp", alt: "The hall at 9PM with every column lit, beside a slider for the time of day", caption: "One room, from 8AM to midnight", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-table.webp", alt: "The top of the menu page: a long wooden table laid with plates and drinks, in front of the hall", caption: "The table is laid", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-build.webp", alt: "The About page: an empty hall at sunset, before the bamboo columns rise", caption: "Scroll to raise the hall", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-letter.webp", alt: "The contact form as a letter beside its envelope, on a cafe table", caption: "Write to the cafe", width: 1600, height: 1000 },
      { src: "/media/projects/cafe-phone-hall.webp", alt: "The first screen on a phone, with the bamboo hall behind the logo", caption: "The door, on a phone", width: 780, height: 1688 },
      { src: "/media/projects/cafe-phone-menu.webp", alt: "The menu on a phone, two plates to a row", caption: "The menu, on a phone", width: 780, height: 1688 },
      { src: "/media/projects/cafe-phone-tray.webp", alt: "The pastry tray on a phone", caption: "The tray, on a phone", width: 780, height: 1688 },
      { src: "/media/projects/cafe-phone-letter.webp", alt: "The contact letter on a phone", caption: "The letter, on a phone", width: 780, height: 1688 },
    ],
    color: { base: "#6b3a1e", ink: "#f6efe4" },
    emblem: "nuu",
  },
  {
    slug: "restocksense",
    title: "RestockSense",
    year: "2026",
    role: "Developer, team of two",
    tagline: "Soap dispensers that say when they need a refill",
    stack: ["HTML", "CSS", "JavaScript", "Node.js", "C++", "ESP32", "Supabase", "Vercel"],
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
    live: "https://restocksense.vercel.app",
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
];

/** This site. It is not one of the projects, but About, Terminal and the assistant can say how it is made. */
export const thisSite = {
  tagline: "A portfolio built to work like a desktop",
  stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Motion", "Zustand", "Gemini API"],
  code: "https://github.com/glykamarieee/New-Portfolio",
};
