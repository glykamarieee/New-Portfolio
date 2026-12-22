import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { profile } from "./content/profile";
import { resumeName } from "./lib/resume";

const inPublic = (file: string) => existsSync(path.join(process.cwd(), "public", file));

const config: NextConfig = {
  // Checked once, when the site starts or is built. These say that something
  // exists and nothing more: the Gemini key itself never leaves the server.
  env: {
    NEXT_PUBLIC_HAS_RESUME: inPublic("resume.pdf") ? "1" : "",
    NEXT_PUBLIC_HAS_ASSISTANT: process.env.GEMINI_API_KEY ? "1" : "",
  },
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      ],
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
