/* eslint-disable @next/next/no-img-element -- small logo files need no resizing */

/**
 * The real logos of the languages, tools and sites, unchanged.
 *
 * A logo of one color is a shape in /public/brand/tech.svg, so it can turn light
 * on a dark window. Each row here is its color, then the skills that show it.
 */
const flat: Record<string, [color: string, ...skills: string[]]> = {
  android: ["#3ddc84", "WorkManager", "DataStore", "ADB and Android emulator"],
  arduino: ["#00878f", "Arduino"],
  arcgis: ["#2c7ac3", "Esri ArcGIS"],
  capcut: ["#000000", "CapCut"],
  cisco: ["#1ba0d7", "Cisco Packet Tracer"],
  claude: ["#d97757", "Claude"],
  claudecode: ["#d97757", "Claude Code"],
  createreactapp: ["#09d3ac", "Create React App"],
  deno: ["#000000", "Deno", "Deno test"],
  docker: ["#2496ed", "Docker"],
  espressif: ["#e7352c", "ESP32"],
  expo: ["#1c2024", "Expo", "Expo Router", "Expo EAS Build", "Expo Go"],
  git: ["#f03c2e", "Git"],
  github: ["#1b1f24", "GitHub API", "GitHub"],
  githubactions: ["#2088ff", "GitHub Actions"],
  gradle: ["#02303a", "Gradle"],
  gsap: ["#0ae448", "GSAP"],
  laravel: ["#ff2d20", "Laravel"],
  mapbox: ["#000000", "Mapbox"],
  materialdesign: ["#6750a4", "Material 3"],
  modelcontextprotocol: ["#000000", "MCP"],
  motion: ["#000000", "Motion"],
  nextdotjs: ["#000000", "Next.js", "Next.js API routes"],
  ollama: ["#000000", "Ollama"],
  openai: ["#000000", "ChatGPT"],
  openstreetmap: ["#7ebc6f", "OpenStreetMap"],
  react: ["#61dafb", "React", "React Native", "React Native Web", "React Native Maps", "React Native SVG", "AsyncStorage"],
  render: ["#000000", "Render"],
  square: ["#3e4348", "OkHttp"],
  tailwindcss: ["#06b6d4", "Tailwind CSS"],
  vercel: ["#000000", "Vercel"],
  webgl: ["#990000", "WebGL"],
  xml: ["#005fad", "XML"],
  tinkercad: ["#1477d1", "Tinkercad"],
};

/** A logo of several colors has a file in /public/brand/logos. Each row is the skills that show it. */
const full: Record<string, string[]> = {
  aftereffects: ["After Effects"],
  antigravity: ["Antigravity", "Antigravity IDE"],
  batch: ["Batch"],
  blender: ["Blender"],
  c: ["C"],
  canva: ["Canva"],
  codex: ["Codex"],
  cplusplus: ["C++"],
  csharp: ["C#"],
  css: ["CSS"],
  d3: ["D3"],
  davinciresolve: ["DaVinci Resolve"],
  dotnet: ["ASP.NET Core"],
  eslint: ["ESLint"],
  facebook: ["Facebook"],
  fastapi: ["FastAPI"],
  figma: ["Figma"],
  firebase: ["Cloud Firestore", "Firebase Cloud Messaging", "Firebase Authentication"],
  googlefonts: ["Google Fonts"],
  googlegemini: ["Gemini API"],
  googlemaps: ["Google Maps"],
  googleplay: ["Google Play Services Location"],
  html5: ["HTML"],
  instagram: ["Instagram"],
  java: ["Java"],
  javascript: ["JavaScript"],
  jest: ["Jest"],
  jetpackcompose: ["Jetpack Compose"],
  junit: ["JUnit"],
  kotlin: ["Kotlin", "Coroutines", "Kotlin Serialization"],
  leaflet: ["Leaflet"],
  lightroom: ["Lightroom"],
  linkedin: ["LinkedIn"],
  mysql: ["MySQL"],
  nodejs: ["Node.js"],
  npm: ["npm"],
  numpy: ["NumPy"],
  omniroute: ["OmniRoute"],
  photoshop: ["Photoshop"],
  php: ["PHP"],
  playwright: ["Playwright"],
  postgresql: ["PL/pgSQL", "PostgreSQL", "Row Level Security", "pg_cron", "pg_net"],
  powershell: ["PowerShell"],
  premierepro: ["Premiere Pro"],
  pytest: ["pytest"],
  python: ["Python"],
  reactrouter: ["React Router"],
  scikitlearn: ["scikit-learn"],
  sql: ["SQL"],
  supabase: ["Supabase Edge Functions", "Supabase", "Supabase Auth", "Supabase Realtime", "Supabase Storage", "Supabase CLI"],
  svg: ["SVG"],
  testinglibrary: ["React Native Testing Library"],
  typescript: ["TypeScript"],
  vitest: ["Vitest"],
  vscode: ["VS Code"],
  wearos: ["Wear OS"],
  xampp: ["XAMPP"],
};
/** Logos that are a whole app tile already, so they need no tile behind them. */
const TILES = new Set(["aftereffects", "codex", "davinciresolve", "lightroom", "omniroute", "photoshop", "premierepro"]);

const bySkill = new Map<string, { id: string; color?: string }>([
  ...Object.entries(flat).flatMap(([id, [color, ...skills]]) => skills.map((skill) => [skill, { id, color }] as const)),
  ...Object.entries(full).flatMap(([id, skills]) => skills.map((skill) => [skill, { id }] as const)),
]);
const fileOf = (id: string) => `/brand/logos/${id}.${id === "davinciresolve" ? "webp" : "svg"}`;

/** Skills with the same id share one logo. */
export const brandId = (skill: string): string | undefined => bySkill.get(skill)?.id;
export const hasBrand = (skill: string) => bySkill.has(skill);
export const isTile = (skill: string) => TILES.has(bySkill.get(skill)?.id ?? "");
/** True for a logo that is one shape, which can be outlined. */
export const isShape = (skill: string) => bySkill.get(skill)?.color !== undefined;

/** The same logo inside another drawing, in a square of 24. */
export function BrandShape({ name }: { name: string }) {
  const logo = bySkill.get(name);
  if (!logo) return null;
  return logo.color ? <use href={`/brand/tech.svg#${logo.id}`} width="24" height="24" fill={logo.color} /> : <image href={fileOf(logo.id)} width="24" height="24" />;
}

const shadeOf = (hex: string) => [1, 3, 5].reduce((sum, at, i) => sum + parseInt(hex.slice(at, at + 2), 16) * [0.299, 0.587, 0.114][i], 0) / 255;

export function Brand({ name, size = 20, className = "" }: { name: string; size?: number; className?: string }) {
  const logo = bySkill.get(name);
  if (!logo) return null;
  if (!logo.color) return <img src={fileOf(logo.id)} alt="" width={size} height={size} draggable={false} className={`flex-none object-contain ${className}`} style={{ width: size, height: size }} />;
  // Very dark logos turn light on a dark window, the way their makers do it.
  const shade = shadeOf(logo.color);
  const color = shade < 0.24 ? `light-dark(${logo.color}, #f3f3f4)` : shade < 0.5 ? `light-dark(${logo.color}, color-mix(in oklab, ${logo.color}, #fff ${Math.round((0.62 - shade) * 100)}%))` : logo.color;
  return (
    <svg width={size} height={size} aria-hidden="true" fill="currentColor" className={`flex-none ${className}`} style={{ color }}>
      <use href={`/brand/tech.svg#${logo.id}`} />
    </svg>
  );
}
