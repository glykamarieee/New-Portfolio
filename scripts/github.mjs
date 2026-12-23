// Saves a copy of the public GitHub activity, shown when GitHub's API is busy.
// Run with: npm run github
import { writeFileSync } from "node:fs";
import { site } from "../lib/content.ts";
import { ask, readActivity } from "../lib/github.ts";

const user = site.profile.socials.find((s) => s.label === "GitHub").handle;
const activity = await readActivity(user, site.profile.timeZone, (path) => ask(path, {}, { "User-Agent": "portfolio" }));
writeFileSync(new URL("../content/github.json", import.meta.url), `${JSON.stringify(activity, null, 2)}\n`);
const total = Object.values(activity.days).reduce((a, b) => a + b, 0);
console.log(`Saved ${total} commits over ${Object.keys(activity.days).length} days, and ${activity.repos.length} repositories.`);
