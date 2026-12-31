import type { Skill, SkillCategory } from "./types";

// Every language, library, service and tool, by type.
//
// To add one, copy a line into the right list. Only `name` is needed.
//   level     1 learning, 2 basic, 3 comfortable, 4 confident, 5 expert
//   projects  slugs from projects.ts. These also build each project's tech stack.
//   usedFor   one line on what you use it for
//   everyday  true shows it in the Extensions panel in VS Code
//   file      gives it a file in VS Code. `snippet` is a plain text file in
//             /content/snippets. Only paste code you wrote yourself, and say
//             where it comes from in `source`.

type Item = Pick<Skill, "name"> & Partial<Omit<Skill, "name" | "category" | "group">>;
interface Shelf {
  category: SkillCategory;
  /** Heading inside the type, such as "Languages". */
  group?: string;
  items: Item[];
}

const REPOS = { SafeTrack: "SafeTrack", "SafeTrack Watch": "SafeTrack-Wear-Os", RestockSense: "RestockSense", "An earlier site": "Portfolio", "This site": "New-Portfolio", "GitHub profile": "glykamarieee" };
/** Where a snippet comes from. `shown` is a shorter path for the label. */
const from = (project: keyof typeof REPOS, path: string, shown = path) => ({
  label: `${project}, ${shown}`,
  url: `https://github.com/glykamarieee/${REPOS[project]}/blob/HEAD/${path}`,
});
const WATCH_CODE = "app/src/main/java/com/safetrack/watch";

const shelves: Shelf[] = [
  /* ---------------------------------------------------------------- languages */
  {
    category: "Languages",
    items: [
      {
        name: "TypeScript",
        level: 4,
        projects: ["safetrack", "nuu", "queueai"],
        usedFor: "Every app I start, so a wrong shape fails in the editor and not in front of a user.",
        file: { name: "typescript.ts", language: "ts", snippet: "describe-event.txt", source: from("SafeTrack", "hooks/useGuardianSosRealtime.ts") },
      },
      {
        name: "JavaScript",
        level: 4,
        projects: ["restocksense"],
        usedFor: "Small tools and dashboards that do not need a framework.",
        file: { name: "javascript.js", language: "js", snippet: "roll-number.txt", source: from("RestockSense", "web/app.js") },
      },
      {
        name: "Python",
        level: 3,
        projects: ["safetrack", "nuu"],
        usedFor: "The SafeTrack service that learns a child's routine, and the script that builds NÚU Cafe's hall in Blender.",
        file: { name: "python.py", language: "python", snippet: "distance.txt", source: from("SafeTrack", "ai-service/features/feature_engineering.py", "feature_engineering.py") },
      },
      { name: "Java", level: 3, file: { name: "java.java", language: "java" } },
      {
        name: "Kotlin",
        projects: ["safetrack-watch"],
        usedFor: "The watch half of SafeTrack: live location, the SOS button and work that carries on in the background.",
        file: { name: "kotlin.kt", language: "kotlin", snippet: "travel-mode.txt", source: from("SafeTrack Watch", `${WATCH_CODE}/services/location/TravelMode.kt`, "services/location/TravelMode.kt") },
      },
      {
        name: "C#",
        projects: ["safetrack"],
        usedFor: "The SafeTrack service that builds PDF and Excel reports.",
        file: { name: "csharp.cs", language: "csharp", snippet: "secure-equals.txt", source: from("SafeTrack", "report-service/Program.cs") },
      },
      {
        name: "C++",
        level: 3,
        projects: ["restocksense"],
        usedFor: "Firmware for an ESP32 board that reads a scale and stays online.",
        file: { name: "firmware.cpp", language: "cpp", snippet: "load-cell.txt", source: from("RestockSense", "firmware/restocksense_hx711/restocksense_hx711.ino", "firmware/restocksense_hx711.ino") },
      },
      { name: "C", level: 3, file: { name: "c.c", language: "c" } },
      { name: "PHP", level: 3, file: { name: "php.php", language: "php" } },
      { name: "SQL", projects: ["safetrack"], usedFor: "Tables, access rules and queries for SafeTrack." },
      {
        name: "PL/pgSQL",
        projects: ["safetrack", "queueai"],
        usedFor: "Checks inside the database, such as whether a child has left a safe zone.",
        file: { name: "safe-zones.sql", language: "sql", snippet: "safe-zones.txt", source: from("SafeTrack", "supabase/migrations/20261128_safe_zone_accuracy_aware.sql", "supabase/migrations") },
      },
    ],
  },

  /* ----------------------------------------------------------------- frontend */
  {
    category: "Frontend",
    group: "Markup and styling",
    items: [
      {
        name: "HTML",
        level: 4,
        projects: ["restocksense"],
        usedFor: "Structure that works before any script loads.",
        file: { name: "html.html", language: "html", snippet: "filters.txt", source: from("RestockSense", "web/index.html") },
      },
      {
        name: "CSS",
        level: 4,
        projects: ["restocksense"],
        usedFor: "Layout, color and motion, such as the soap that moves inside each RestockSense dispenser.",
        file: { name: "css.css", language: "css", snippet: "dispenser-wave.txt", source: from("RestockSense", "web/styles.css") },
      },
    ],
  },
  {
    category: "Frontend",
    group: "Frameworks and libraries",
    items: [
      {
        name: "React",
        level: 4,
        projects: ["nuu", "queueai"],
        usedFor: "Interfaces with a lot of state, like the windows on this site.",
        file: { name: "react.tsx", language: "tsx", snippet: "use-in-view.txt", source: from("An earlier site", "lib/hooks/useInView.ts") },
      },
      {
        name: "Next.js",
        projects: ["nuu", "queueai"],
        usedFor: "Routing, server rendering and API routes in one project.",
        file: { name: "nextjs.ts", language: "ts", snippet: "chat-route.txt", source: from("This site", "app/api/chat/route.ts") },
      },
      {
        name: "Tailwind CSS",
        level: 4,
        projects: ["nuu", "queueai"],
        usedFor: "Styling from one set of design tokens, in light and dark.",
        file: { name: "tailwind.css", language: "css", snippet: "tokens.txt", source: from("An earlier site", "styles/tokens.css") },
      },
      { name: "React Router", usedFor: "Moving between pages in QueueFree, a team project." },
      {
        name: "Zustand",
        projects: ["safetrack"],
        usedFor: "Shared state: alerts in SafeTrack, windows and settings on this site.",
        file: { name: "zustand.ts", language: "ts", snippet: "live-alerts.txt", source: from("SafeTrack", "store/sosStore.ts") },
      },
      { name: "Create React App", usedFor: "The starting setup for QueueFree, a team project." },
    ],
  },
  {
    category: "Frontend",
    group: "Animation",
    items: [
      {
        name: "GSAP",
        projects: [],
        usedFor: "Scroll-driven scenes, and small reactions to the cursor.",
        file: { name: "gsap.ts", language: "ts", snippet: "magnetic.txt", source: from("An earlier site", "components/ui/Magnetic.tsx") },
      },
      {
        name: "Lenis",
        projects: ["nuu"],
        usedFor: "Smooth scrolling, such as the walk through NÚU Cafe.",
        file: { name: "lenis.ts", language: "ts", snippet: "smooth-scroll.txt", source: from("An earlier site", "components/system/SmoothScroll.tsx") },
      },
      { name: "Motion", usedFor: "The windows, the Dock and the title on this site." },
    ],
  },
  {
    category: "Frontend",
    group: "Graphics and documents",
    items: [
      { name: "SVG", projects: ["restocksense"], usedFor: "Pictures drawn in code: the dispensers in RestockSense, and the icons on this site." },
      { name: "WebGL", projects: ["nuu"], usedFor: "Turns day into night on the NÚU Cafe website, one lamp at a time." },
      { name: "Google Fonts", projects: ["restocksense", "nuu"], usedFor: "Typefaces for RestockSense, NÚU Cafe and this site." },
      { name: "PDF.js", usedFor: "Shows my resume in Preview." },
      { name: "Shiki", usedFor: "Colors the code in VS Code on this site." },
      { name: "D3", usedFor: "Draws the map in Find My." },
      { name: "TopoJSON", usedFor: "The coastlines on the maps in Find My and Clock." },
    ],
  },

  /* ------------------------------------------------------ mobile and wearable */
  {
    category: "Mobile and wearable",
    group: "Phone app",
    items: [
      {
        name: "React Native",
        projects: ["safetrack"],
        usedFor: "One codebase for the guardian, child and administrator sides of a phone app.",
        file: { name: "react-native.tsx", language: "tsx", snippet: "hold-ring.txt", source: from("SafeTrack", "components/ui/HoldRing.tsx") },
      },
      {
        name: "Expo",
        projects: ["safetrack"],
        usedFor: "The base of the SafeTrack app, with its location, sounds and push notifications.",
        file: { name: "expo.config.ts", language: "ts", snippet: "expo-config.txt", source: from("SafeTrack", "app.config.ts") },
      },
      { name: "Expo Router", projects: ["safetrack"], usedFor: "One file for each screen in SafeTrack." },
      { name: "React Native Web", projects: ["safetrack"], usedFor: "Runs SafeTrack in a browser from the same code." },
      { name: "React Native Maps", projects: ["safetrack"], usedFor: "The map while SafeTrack is tried out in Expo Go." },
      { name: "React Native SVG", projects: ["safetrack"], usedFor: "Map markers and drawings in SafeTrack." },
      { name: "AsyncStorage", projects: ["safetrack"], usedFor: "Remembers choices on the phone, such as which child is being monitored." },
    ],
  },
  {
    category: "Mobile and wearable",
    group: "Watch app",
    items: [
      { name: "Wear OS", projects: ["safetrack-watch"], usedFor: "The smartwatch a child wears in SafeTrack." },
      {
        name: "Jetpack Compose",
        projects: ["safetrack-watch"],
        usedFor: "The watch screens, including the ring that fills while the SOS button is held.",
        file: { name: "compose.kt", language: "kotlin", snippet: "sos-ring.txt", source: from("SafeTrack Watch", `${WATCH_CODE}/app/ui/dashboard/SosHoldButton.kt`, "app/ui/dashboard/SosHoldButton.kt") },
      },
      { name: "Material 3", projects: ["safetrack-watch"], usedFor: "Buttons, text and shapes on the watch." },
      { name: "XML", projects: ["safetrack-watch"], usedFor: "Permissions and resources for the watch app." },
      { name: "WorkManager", projects: ["safetrack-watch"], usedFor: "Sends a saved SOS as soon as the watch is back online." },
      { name: "DataStore", projects: ["safetrack-watch"], usedFor: "Keeps the pairing and unsent updates on the watch." },
      { name: "Coroutines", projects: ["safetrack-watch"], usedFor: "Location, status updates and network calls running side by side." },
      { name: "Kotlin Serialization", projects: ["safetrack-watch"], usedFor: "Turns the watch's messages into JSON and back." },
      { name: "OkHttp", projects: ["safetrack-watch"], usedFor: "Sends location and SOS alerts from the watch to the server." },
      { name: "Google Play Services Location", projects: ["safetrack-watch"], usedFor: "Finds the watch, and tells a walk from a ride." },
    ],
  },

  /* ------------------------------------------------------------------ backend */
  {
    category: "Backend",
    group: "Runtimes and frameworks",
    items: [
      { name: "Node.js", projects: ["restocksense"], usedFor: "Runs the RestockSense server, a team project in JavaScript." },
      { name: "Deno", projects: ["safetrack"], usedFor: "Runs SafeTrack's server functions, written in TypeScript." },
      {
        name: "FastAPI",
        projects: ["safetrack"],
        usedFor: "The web API around SafeTrack's Python model.",
        file: { name: "fastapi.py", language: "python", snippet: "service-key.txt", source: from("SafeTrack", "ai-service/app.py") },
      },
      { name: "Uvicorn", projects: ["safetrack"], usedFor: "The server that runs the FastAPI app." },
      { name: "ASP.NET Core", projects: ["safetrack"], usedFor: "The web API around SafeTrack's report service, on .NET 10." },
      { name: "Laravel", level: 3, file: { name: "laravel.php", language: "php" } },
      {
        name: "Supabase Edge Functions",
        projects: ["safetrack", "safetrack-watch"],
        usedFor: "SOS re-alerts, safety scans and watch pairing.",
        file: { name: "edge-function.ts", language: "ts", snippet: "sos-realert.txt", source: from("SafeTrack", "supabase/functions/sos-realert/index.ts") },
      },
      { name: "Next.js API routes", usedFor: "The chat, GitHub and weather data on this site." },
    ],
  },
  {
    category: "Backend",
    group: "PDF and Excel reports",
    items: [
      { name: "GemBox", projects: ["safetrack"], usedFor: "PDF and Excel files made in C#." },
      { name: "pdf-lib", projects: ["safetrack"], usedFor: "PDF reports made in a server function." },
      { name: "ExcelJS", projects: ["safetrack"], usedFor: "Excel reports made in a server function." },
      { name: "jsPDF", usedFor: "PDF exports in QueueFree, a team project." },
      { name: "xlsx-js-style", usedFor: "Excel exports in QueueFree, a team project." },
    ],
  },

  /* ---------------------------------------------------------------- databases */
  {
    category: "Databases",
    group: "Databases",
    items: [
      { name: "PostgreSQL", projects: ["safetrack", "queueai"], usedFor: "Where SafeTrack keeps families and alerts, and where QueueAI picks the next ticket." },
      { name: "Supabase", projects: ["safetrack", "safetrack-watch", "restocksense", "queueai"], usedFor: "Accounts, live updates and storage on top of PostgreSQL." },
      { name: "MySQL", level: 3, file: { name: "mysql.sql", language: "sql" } },
      { name: "Cloud Firestore", usedFor: "Live queue data in QueueFree, a team project." },
    ],
  },
  {
    category: "Databases",
    group: "Supabase features",
    items: [
      { name: "Supabase Auth", projects: ["safetrack", "queueai"], usedFor: "Sign-in for SafeTrack." },
      {
        name: "Supabase Realtime",
        projects: ["safetrack"],
        usedFor: "SOS alerts that appear without a refresh.",
        file: { name: "realtime.ts", language: "ts", snippet: "live-sos.txt", source: from("SafeTrack", "services/sosService.ts") },
      },
      { name: "Supabase Storage", projects: ["safetrack"], usedFor: "Profile pictures in SafeTrack." },
      {
        name: "Row Level Security",
        projects: ["safetrack", "queueai"],
        usedFor: "Rules in the database for who may read each row, such as a guardian and their own children.",
        file: { name: "row-level-security.sql", language: "sql", snippet: "private-table.txt", source: from("SafeTrack", "supabase/migrations/20260923_child_mobile_devices_rls.sql") },
      },
      { name: "pg_cron", projects: ["safetrack"], usedFor: "Jobs that repeat on a schedule, such as keeping the AI service awake." },
      { name: "pg_net", projects: ["safetrack"], usedFor: "Lets the database call other services, such as push notifications." },
    ],
  },

  /* ----------------------------------------------------------------------- AI */
  {
    category: "AI and machine learning",
    group: "Generative AI",
    items: [
      {
        name: "Gemini API",
        usedFor: "The assistant in Messages. What it says about me comes from the files in this portfolio.",
        file: { name: "gemini.ts", language: "ts", snippet: "assistant-rules.txt", source: from("This site", "lib/assistant/prompt.ts") },
      },
      { name: "ChatGPT", usedFor: "OpenAI's assistant, for questions and ideas while I work.", everyday: true },
      { name: "Claude", usedFor: "Thinking through a problem, and a second look at code and writing.", everyday: true },
      { name: "MCP", usedFor: "Model Context Protocol. Connects Claude to Figma and Vercel, so designs and releases can be worked on from the editor." },
    ],
  },
  {
    category: "AI and machine learning",
    group: "Working with LLMs",
    items: [
      { name: "LLM integration", usedFor: "Connecting a language model to an app, like Gemini to Messages on this site." },
      { name: "RAG", usedFor: "The assistant in Messages searches the facts about my work by words and by meaning, then answers from what it finds." },
      { name: "Grounded answers", usedFor: "Keeping the assistant in Messages to the facts in this portfolio." },
      { name: "Streaming responses", usedFor: "Showing a reply in Messages while the model is still writing it." },
      { name: "Model fallback", usedFor: "When one Gemini model is busy, the next one answers." },
    ],
  },
  {
    category: "AI and machine learning",
    group: "AI coding tools",
    items: [
      { name: "Claude Code", usedFor: "Help with writing, checking and understanding code.", everyday: true },
      { name: "Codex", usedFor: "OpenAI's coding agent, for changes and fixes in a project.", everyday: true },
      { name: "Antigravity", usedFor: "Google's app for handing coding tasks to AI agents.", everyday: true },
      { name: "OmniRoute", usedFor: "One address on my computer that passes requests to different AI models." },
      { name: "Ollama", usedFor: "Runs open AI models on my own computer." },
    ],
  },
  {
    category: "AI and machine learning",
    group: "Libraries",
    items: [
      { name: "scikit-learn", projects: ["safetrack"], usedFor: "Trains the model behind SafeTrack's unusual movement alerts." },
      { name: "NumPy", projects: ["safetrack"], usedFor: "Puts movement data into the shape the model reads." },
      { name: "Joblib", projects: ["safetrack"], usedFor: "Saves the trained model, so the service can load it again." },
    ],
  },
  {
    category: "AI and machine learning",
    group: "Methods",
    items: [
      {
        name: "Anomaly detection",
        projects: ["safetrack"],
        usedFor: "Spotting movement that does not fit a child's own routine, with an Isolation Forest.",
        file: { name: "isolation-forest.py", language: "python", snippet: "isolation-forest.txt", source: from("SafeTrack", "ai-service/detection/anomaly_detector.py") },
      },
      { name: "Isolation Forest", projects: ["safetrack"], usedFor: "The model that learns a child's usual movement and spots what does not fit." },
      { name: "Feature engineering", projects: ["safetrack"], usedFor: "Turning raw locations into distance, speed and time of day." },
      {
        name: "Model evaluation",
        projects: ["safetrack"],
        usedFor: "Precision, recall and false alarms, measured on days the model had not seen.",
        file: { name: "evaluation.py", language: "python", snippet: "model-metrics.txt", source: from("SafeTrack", "ai-service/evaluate_model.py") },
      },
    ],
  },

  /* ------------------------------------------------------- Networking and IoT */
  {
    category: "Networking and IoT",
    group: "Networking",
    items: [
      { name: "Cisco Packet Tracer", usedFor: "Practice networks: placing routers and switches, connecting them and testing the result." },
      { name: "Routing and switching", usedFor: "Getting data from one network to another. Studied in Cisco's CCNA course." },
      { name: "VLANs", usedFor: "Splitting one network into separate, safer parts." },
      { name: "Wireless networks", usedFor: "Setting up Wi-Fi. Part of the same Cisco course." },
    ],
  },
  {
    category: "Networking and IoT",
    group: "Electronics and robotics",
    items: [
      { name: "ESP32", projects: ["restocksense"], usedFor: "The Wi-Fi board inside each RestockSense dispenser." },
      { name: "HX711 load cell", projects: ["restocksense"], usedFor: "Weighs the soap, so the dashboard knows how much is left." },
      { name: "Arduino", projects: ["restocksense"], usedFor: "The program on the RestockSense board is an Arduino sketch, written in C++." },
      { name: "Tinkercad", usedFor: "Trying out circuits on screen before wiring them." },
      { name: "Robotics" },
    ],
  },

  /* ------------------------------------------------------------ maps and APIs */
  {
    category: "Maps and APIs",
    group: "Maps",
    items: [
      {
        name: "Mapbox",
        projects: ["safetrack"],
        usedFor: "The main map in SafeTrack.",
        file: { name: "mapbox.ts", language: "ts", snippet: "map-corners.txt", source: from("SafeTrack", "components/location/MapboxRenderer.tsx") },
      },
      { name: "Google Maps", projects: ["safetrack"], usedFor: "Directions to a child's location." },
      { name: "Leaflet", projects: ["safetrack"], usedFor: "The map in SafeTrack's web version." },
      {
        name: "OpenStreetMap",
        projects: ["safetrack"],
        usedFor: "Street names and landmarks for each location, through Nominatim.",
        file: { name: "openstreetmap.ts", language: "ts", snippet: "one-at-a-time.txt", source: from("SafeTrack", "lib/places.ts") },
      },
      { name: "Esri ArcGIS", projects: ["safetrack"], usedFor: "Map pictures for the web version when Mapbox is not set up." },
    ],
  },
  {
    category: "Maps and APIs",
    group: "Services",
    items: [
      { name: "Firebase Cloud Messaging", projects: ["safetrack"], usedFor: "Push notifications on Android, even when SafeTrack is closed." },
      { name: "Firebase Authentication", usedFor: "Sign-in for QueueFree, a team project." },
      { name: "GitHub API", usedFor: "Recent activity on this site and on my GitHub profile." },
      { name: "Open-Meteo", usedFor: "The forecast in Weather." },
    ],
  },

  /* -------------------------------------------------------------------- cloud */
  {
    category: "Cloud and deployment",
    items: [
      { name: "Vercel", projects: ["safetrack", "nuu", "restocksense", "queueai"], usedFor: "Hosts this site, NÚU Cafe, QueueAI, RestockSense and SafeTrack's web version." },
      { name: "Render", projects: ["safetrack"], usedFor: "Hosts SafeTrack's AI service." },
      {
        name: "Docker",
        projects: ["safetrack"],
        usedFor: "Packs the AI service so it runs the same on any computer.",
        file: { name: "Dockerfile", language: "docker", snippet: "ai-service-image.txt", source: from("SafeTrack", "ai-service/Dockerfile") },
      },
      {
        name: "GitHub Actions",
        usedFor: "Redraws the activity card on my GitHub profile every hour.",
        file: { name: "github-actions.yml", language: "yaml", snippet: "profile-workflow.txt", source: from("GitHub profile", ".github/workflows/profile.yml") },
      },
      { name: "Expo EAS Build", projects: ["safetrack"], usedFor: "Builds the SafeTrack app in the cloud." },
    ],
  },

  /* ------------------------------------------------------------------ testing */
  {
    category: "Testing",
    items: [
      {
        name: "Jest",
        projects: ["safetrack"],
        usedFor: "Checks SafeTrack's screens and rules.",
        file: { name: "jest.test.tsx", language: "tsx", snippet: "choose-child-test.txt", source: from("SafeTrack", "__tests__/dashboard/multi-child.test.tsx") },
      },
      { name: "Vitest", projects: ["queueai"], usedFor: "Checks QueueAI's forecasts, simulator and reports." },
      { name: "Playwright", projects: ["queueai"], usedFor: "Opens QueueAI in a real browser and walks through it as a visitor or as staff." },
      { name: "React Native Testing Library", projects: ["safetrack"], usedFor: "Presses buttons and reads the screen the way a person would." },
      {
        name: "pytest",
        projects: ["safetrack"],
        usedFor: "Checks the AI service, including missing keys and bad input.",
        file: { name: "test_pytest.py", language: "python", snippet: "service-key-tests.txt", source: from("SafeTrack", "ai-service/tests/test_score.py") },
      },
      {
        name: "JUnit",
        projects: ["safetrack-watch"],
        usedFor: "Checks the watch app's rules, such as telling walking from running.",
        file: { name: "junit.kt", language: "kotlin", snippet: "travel-mode-tests.txt", source: from("SafeTrack Watch", "app/src/test/java/com/safetrack/watch/SafeTrackLogicTest.kt", "SafeTrackLogicTest.kt") },
      },
      {
        name: "Deno test",
        projects: ["safetrack"],
        usedFor: "Checks SafeTrack's server functions.",
        file: { name: "deno_test.ts", language: "ts", snippet: "realert-tests.txt", source: from("SafeTrack", "supabase/functions/sos-realert/realert_test.ts") },
      },
    ],
  },

  /* ---------------------------------------------------------- developer tools */
  {
    category: "Developer tools",
    group: "Code editors",
    items: [
      { name: "VS Code", usedFor: "Where the code gets written.", everyday: true },
      { name: "Antigravity IDE", usedFor: "Google's code editor, with AI agents built in.", everyday: true },
    ],
  },
  {
    category: "Developer tools",
    group: "Everyday",
    items: [
      {
        name: "Git",
        projects: ["safetrack", "safetrack-watch", "nuu", "restocksense", "queueai"],
        usedFor: "Version history for every project.",
        file: { name: "git.sh", language: "bash", snippet: "git.txt" },
        everyday: true,
      },
      { name: "GitHub", projects: ["safetrack", "safetrack-watch", "nuu", "restocksense", "queueai"], usedFor: "Sharing code and working with teammates.", everyday: true },
      { name: "npm", projects: ["safetrack", "nuu", "restocksense", "queueai"], usedFor: "Installs packages and runs scripts in JavaScript projects.", everyday: true },
      { name: "ESLint", usedFor: "Catches mistakes before the code runs." },
      { name: "XAMPP", usedFor: "A local server for PHP and MySQL.", everyday: true },
    ],
  },
  {
    category: "Developer tools",
    group: "App development",
    items: [
      { name: "Expo Go", projects: ["safetrack"], usedFor: "Tries SafeTrack on a phone while it is being built." },
      { name: "Supabase CLI", projects: ["safetrack"], usedFor: "Publishes SafeTrack's server functions." },
      { name: "Gradle", projects: ["safetrack", "safetrack-watch"], usedFor: "Builds the phone and watch apps for Android." },
      { name: "ADB and Android emulator", projects: ["safetrack-watch"], usedFor: "Installs and runs the watch app on a test watch." },
    ],
  },
  {
    category: "Developer tools",
    group: "Scripts",
    items: [
      { name: "PowerShell", projects: ["safetrack-watch"], usedFor: "A script that builds, installs and opens the watch app." },
      { name: "Batch", projects: ["safetrack-watch"], usedFor: "Starts that script with one command." },
    ],
  },

  /* ------------------------------------------------------------ design and 3D */
  {
    category: "Design and 3D",
    items: [
      { name: "Figma", usedFor: "Screens and prototypes.", everyday: true },
      { name: "Photoshop", usedFor: "Image editing.", everyday: true },
      { name: "Lightroom", usedFor: "Photo color.", everyday: true },
      { name: "Canva", usedFor: "Quick layouts.", everyday: true },
      { name: "Blender", projects: ["nuu"], usedFor: "The bamboo hall and all 63 dishes and drinks on the NÚU Cafe website, and the opening film on this site." },
    ],
  },

  /* -------------------------------------------------------- video and filming */
  {
    category: "Video and filming",
    group: "Software",
    items: [
      { name: "Premiere Pro", level: 4, usedFor: "Editing.", everyday: true },
      { name: "DaVinci Resolve", level: 3, usedFor: "Editing and color.", everyday: true },
      { name: "CapCut", level: 4, usedFor: "Short, quick edits.", everyday: true },
    ],
  },
  {
    category: "Video and filming",
    group: "Editing skills",
    items: [
      { name: "Color grading", level: 4 },
      { name: "Sound design", level: 3 },
    ],
  },
  {
    category: "Video and filming",
    group: "Filming skills",
    items: [
      { name: "Cinematic framing", level: 4 },
      { name: "Composition", level: 4 },
      { name: "Camera movement", level: 4 },
      { name: "B-roll", level: 4 },
      { name: "Phone filming", level: 4 },
    ],
  },

  /* ----------------------------------------------------------------- learning */
  {
    category: "Learning now",
    items: [
      { name: "After Effects", level: 1 },
      { name: "Motion graphics", level: 1 },
    ],
  },
];

export const skills: Skill[] = shelves.flatMap(({ category, group, items }) => items.map((item) => ({ level: 0 as const, projects: [], usedFor: "", ...item, category, group })));
