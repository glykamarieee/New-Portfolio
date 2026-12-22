import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const inPublic = (file: string) => existsSync(path.join(process.cwd(), "public", file));

const config: NextConfig = {
  // Checked once at start-up, so the resume shows up as soon as the file exists.
  env: { NEXT_PUBLIC_HAS_RESUME: inPublic("resume.pdf") ? "1" : "" },
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
  // The desktop uses every corner of the screen, so keep the dev badge off it.
  devIndicators: false,
  // Keep Next from writing helper files into the project.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
