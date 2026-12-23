import type { CSSProperties } from "react";

/**
 * The official logos of the languages, tools and sites, from Simple Icons (CC0). The
 * drawings are in /public/brand/tech.svg. Each row is one logo: its color, then
 * the skills that show it.
 */
const logos: Record<string, [color: string, ...skills: string[]]> = {
  "android": ["#3ddc84", "WorkManager", "DataStore", "ADB and Android emulator"],
  "arcgis": ["#2c7ac3", "Esri ArcGIS"],
  "blender": ["#e87d0d", "Blender"],
  "c": ["#a8b9cc", "C"],
  "claudecode": ["#d97757", "Claude Code"],
  "cplusplus": ["#00599c", "C++"],
  "createreactapp": ["#09d3ac", "Create React App"],
  "css": ["#663399", "CSS"],
  "d3": ["#f9a03c", "D3"],
  "davinciresolve": ["#233a51", "DaVinci Resolve"],
  "deno": ["#000000", "Deno", "Deno test"],
  "docker": ["#6172ff", "Docker"],
  "dotnet": ["#512bd4", "ASP.NET Core"],
  "eslint": ["#4b32c3", "ESLint"],
  "espressif": ["#e7352c", "ESP32"],
  "expo": ["#1c2024", "Expo", "Expo Router", "Expo EAS Build", "Expo Go"],
  "facebook": ["#0866ff", "Facebook"],
  "fastapi": ["#009688", "FastAPI"],
  "figma": ["#f24e1e", "Figma"],
  "firebase": ["#dd2c00", "Cloud Firestore", "Firebase Cloud Messaging", "Firebase Authentication"],
  "framer": ["#0055ff", "Motion"],
  "git": ["#f03c2e", "Git"],
  "github": ["#181717", "GitHub API", "GitHub"],
  "githubactions": ["#2088ff", "GitHub Actions"],
  "googlefonts": ["#4285f4", "Google Fonts"],
  "googlegemini": ["#8e75b2", "Gemini API"],
  "googlemaps": ["#4285f4", "Google Maps"],
  "googleplay": ["#414141", "Google Play Services Location"],
  "gradle": ["#02303a", "Gradle"],
  "gsap": ["#0ae448", "GSAP"],
  "html5": ["#e34f26", "HTML"],
  "instagram": ["#e1306c", "Instagram"],
  "javascript": ["#f7df1e", "JavaScript"],
  "jest": ["#c21325", "Jest"],
  "jetpackcompose": ["#4285f4", "Jetpack Compose"],
  "junit5": ["#25a162", "JUnit"],
  "kotlin": ["#7f52ff", "Kotlin", "Coroutines", "Kotlin Serialization"],
  "laravel": ["#ff2d20", "Laravel"],
  "leaflet": ["#199900", "Leaflet"],
  "mapbox": ["#000000", "Mapbox"],
  "materialdesign": ["#6750a4", "Material 3"],
  "mysql": ["#4479a1", "MySQL"],
  "nextdotjs": ["#000000", "Next.js", "Next.js API routes"],
  "nodedotjs": ["#5fa04e", "Node.js"],
  "npm": ["#cb3837", "npm"],
  "numpy": ["#013243", "NumPy"],
  "openjdk": ["#000000", "Java"],
  "openstreetmap": ["#7ebc6f", "OpenStreetMap"],
  "php": ["#777bb4", "PHP"],
  "postgresql": ["#4169e1", "PL/pgSQL", "PostgreSQL", "Row Level Security", "pg_cron", "pg_net"],
  "pytest": ["#0a9edc", "pytest"],
  "python": ["#3776ab", "Python"],
  "react": ["#61dafb", "React", "React Native", "React Native Web", "React Native Maps", "React Native SVG", "AsyncStorage"],
  "reactrouter": ["#ca4245", "React Router"],
  "render": ["#000000", "Render"],
  "scikitlearn": ["#f7931e", "scikit-learn"],
  "square": ["#3e4348", "OkHttp"],
  "supabase": ["#3fcf8e", "Supabase Edge Functions", "Supabase", "Supabase Auth", "Supabase Realtime", "Supabase Storage", "Supabase CLI"],
  "svg": ["#ffb13b", "SVG"],
  "tailwindcss": ["#06b6d4", "Tailwind CSS"],
  "testinglibrary": ["#e33332", "React Native Testing Library"],
  "typescript": ["#3178c6", "TypeScript"],
  "vercel": ["#000000", "Vercel"],
  "wearos": ["#4285f4", "Wear OS"],
  "xampp": ["#fb7a24", "XAMPP"],
  "xml": ["#005fad", "XML"],
};

/** Apps whose own logo is two letters on a tile. */
const letters: Record<string, [text: string, ink: string, tile: string]> = {
  Photoshop: ["Ps", "#31a8ff", "#001e36"],
  Lightroom: ["Lr", "#31a8ff", "#001e36"],
  "Premiere Pro": ["Pr", "#9999ff", "#00005b"],
  "After Effects": ["Ae", "#9999ff", "#00005b"],
  "C#": ["C#", "#ffffff", "#68217a"],
  SQL: ["SQL", "#ffffff", "#3b5568"],
  PowerShell: [">_", "#ffffff", "#2b5797"],
  Batch: ["C:\\", "#ffffff", "#3a3d41"],
  Canva: ["C", "#ffffff", "#00a9b5"],
  CapCut: ["Cc", "#ffffff", "#111213"],
  LinkedIn: ["in", "#ffffff", "#0a66c2"],
};

const bySkill = new Map(Object.entries(logos).flatMap(([id, [color, ...skills]]) => skills.map((skill) => [skill, { id, color }] as const)));

/** Very dark logos turn light in dark mode, very light ones turn dark in light mode. */
const light = (hex: string) => [1, 3, 5].reduce((sum, at, i) => sum + parseInt(hex.slice(at, at + 2), 16) * [0.299, 0.587, 0.114][i], 0) / 255;
export const brandColor = (skill: string): string | undefined => bySkill.get(skill)?.color ?? letters[skill]?.[2];
/** A yellow tile with its letters cut out, such as JavaScript, gets black behind the letters. */
const PALE = 0.8;
const INKED = "#1f1f1f";
/** The same logo inside another drawing, in a square of 24. Undefined when there is none. */
export function BrandShape({ name }: { name: string }) {
  const logo = bySkill.get(name);
  if (logo) return <>{light(logo.color) > PALE && <rect x="1" y="1" width="22" height="22" fill={INKED} />}<use href={`/brand/tech.svg#${logo.id}`} width="24" height="24" fill={logo.color} /></>;
  if (name === "VS Code") return <image href="/brand/vscode.svg" width="24" height="24" />;
  const [text, ink, tile] = letters[name];
  return (
    <>
      <rect width="24" height="24" rx="5.4" fill={tile} />
      <text x="12" y="16" textAnchor="middle" fontSize={text.length > 2 ? 9 : 12} fontWeight="700" fill={ink}>{text}</text>
    </>
  );
}
/** Skills with the same id share one logo. */
export const brandId = (skill: string): string | undefined => bySkill.get(skill)?.id ?? (skill in letters || skill === "VS Code" ? skill : undefined);
/** True for a logo with its own outline. The rest are letters on a tile. */
export const isDrawn = (skill: string) => bySkill.has(skill);
export const hasBrand = (skill: string) => bySkill.has(skill) || skill in letters || skill === "VS Code";

export function Brand({ name, size = 20, plain, className = "" }: { name: string; size?: number; /** One color, taken from the text around it. */ plain?: boolean; className?: string }) {
  const logo = bySkill.get(name);
  if (logo) {
    const shade = light(logo.color);
    const color = plain ? undefined : shade < 0.24 ? `light-dark(${logo.color}, #f3f3f4)` : shade < 0.5 ? `light-dark(${logo.color}, color-mix(in oklab, ${logo.color}, #fff ${Math.round((0.62 - shade) * 100)}%))` : logo.color;
    return (
      <svg width={size} height={size} aria-hidden="true" fill="currentColor" className={`flex-none ${className}`} style={color ? { color, background: shade > PALE ? `linear-gradient(${INKED} 0 0) center / 90% 90% no-repeat` : undefined } : undefined}>
        <use href={`/brand/tech.svg#${logo.id}`} />
      </svg>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG needs no resizing
  if (name === "VS Code") return <img src="/brand/vscode.svg" alt="" width={size} height={size} className={`flex-none ${className}`} />;
  const [text, ink, tile] = letters[name] ?? [name[0].toUpperCase(), "var(--label-2)", "var(--fill-2)"];
  const box: CSSProperties = { width: size, height: size, fontSize: size * (text.length > 2 ? 0.36 : 0.5), borderRadius: size * 0.22, background: tile, color: ink };
  return <span aria-hidden="true" className={`grid flex-none place-items-center font-bold leading-none tracking-[-0.02em] ${className}`} style={box}>{text}</span>;
}
