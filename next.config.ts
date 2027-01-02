import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { profile } from "./content/profile";
import { projects } from "./content/projects";
import { resumeName } from "./lib/resume";
import { contentPolicy, SAFETRACK_MAP, securityHeaders } from "./lib/security";

const inPublic = (file: string) => existsSync(path.join(process.cwd(), "public", file));

const live = projects.map((p) => p.live ?? "");
const dev = process.env.NODE_ENV === "development";

const config: NextConfig = {
  // Checked once, when the site starts or is built. These say that something
  // exists and nothing more: the Gemini key itself never leaves the server.
  env: {
    NEXT_PUBLIC_HAS_RESUME: inPublic("resume.pdf") ? "1" : "",
    NEXT_PUBLIC_HAS_ASSISTANT: process.env.GEMINI_API_KEY ? "1" : "",
    // Which commit is on show, for About This Portfolio.
    NEXT_PUBLIC_VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? "",
    NEXT_PUBLIC_BUILT: new Date().toISOString().slice(0, 10),
  },
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
  // The address the site had before it got its own name. Old links still work.
  redirects: async () => [
    { source: "/:path((?!api/).*)", has: [{ type: "host", value: "gma-portfolio.vercel.app" }], destination: "https://glykamarie.com/:path", permanent: true },
  ],
  // The real SafeTrack app lives in /public/apps/safetrack. It has its own
  // addresses, such as /apps/safetrack/home, and one page that answers them all.
  rewrites: async () => [
    { source: "/apps/safetrack", destination: "/apps/safetrack/index.html" },
    { source: "/apps/safetrack/:path((?!_expo|assets).*)", destination: "/apps/safetrack/index.html" },
    { source: "/apps/restocksense", destination: "/apps/restocksense/index.html" },
  ],
  headers: async () => [
    {
      source: "/apps/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    },
    {
      // These names change whenever the file does.
      source: "/apps/safetrack/:folder(_expo|assets)/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
    {
      source: "/brand/logos/:file",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
    },
    {
      source: "/:path*",
      headers: securityHeaders(live, dev),
    },
    {
      source: "/apps/safetrack/:path*",
      headers: [{ key: "Content-Security-Policy", value: contentPolicy(live, dev, SAFETRACK_MAP) }],
    },
    {
      // Vercel names static files itself, and a header beats the name in a download link.
      source: "/resume.pdf",
      headers: [{ key: "Content-Disposition", value: `inline; filename*=UTF-8''${encodeURIComponent(resumeName(profile.name))}` }],
    },
  ],
  // The desktop uses every corner of the screen, so keep the dev badge off it.
  devIndicators: false,
  // Keep Next from writing helper files into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
