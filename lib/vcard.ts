import type { Profile } from "@/content/types";

/** Commas, semicolons, backslashes and line breaks have a meaning in a vCard. */
const safe = (text: string) => text.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** A contact card that phones and mail apps can import. */
export function vcard(profile: Pick<Profile, "name" | "role" | "email" | "city" | "country" | "socials">, site: string): string {
  const parts = profile.name.trim().split(/\s+/);
  const family = parts.length > 1 ? parts.pop()! : "";
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${safe(family)};${safe(parts.join(" "))};;;`,
    `FN:${safe(profile.name)}`,
    `TITLE:${safe(profile.role)}`,
    ...(profile.email ? [`EMAIL;TYPE=INTERNET:${profile.email}`] : []),
    `ADR;TYPE=WORK:;;;${safe(profile.city)};;;${safe(profile.country)}`,
    `URL:${site}`,
    ...profile.socials.filter((s) => s.url).map((s) => `URL;TYPE=${safe(s.label.replace(/[^\w ]/g, ""))}:${s.url}`),
    "END:VCARD",
    "",
  ].join("\r\n");
}
