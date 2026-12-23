// Saves a copy of the GitHub activity, shown when GitHub is busy.
// Run with: npm run github
import { writeFileSync } from "node:fs";
import { site } from "../lib/content.ts";
import { ask, joined, look, readCounts, readWork } from "../lib/github.ts";

const user = site.profile.socials.find((s) => s.label === "GitHub").handle;
const zone = site.profile.timeZone;
const [counts, work] = await Promise.all([
  readCounts(user, zone, (path) => look(path)),
  readWork(user, zone, (path) => ask(path, {}, { "User-Agent": "portfolio" })),
]);
const activity = { asOf: new Date().toISOString(), ...joined(counts, work) };
writeFileSync(new URL("../content/github.json", import.meta.url), `${JSON.stringify(activity, null, 2)}\n`);
const total = Object.values(activity.days).reduce((a, b) => a + b, 0);
console.log(`Saved ${total} contributions, ${activity.commits} of them commits, and ${activity.repos.length} repositories.`);
