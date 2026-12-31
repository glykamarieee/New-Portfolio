import type { Profile } from "./types";

export const profile: Profile = {
  name: "Glyka Marie Amahan",
  firstName: "Glyka",
  monogram: "GM",
  role: "Full-stack developer and video editor",

  // City level only. Never put a street address here.
  city: "Cebu",
  country: "Philippines",
  latitude: 10.3157,
  longitude: 123.8854,
  timeZone: "Asia/Manila",

  remote: "", // e.g. "Open to remote work worldwide"
  relocation: "", // e.g. "Open to relocating for the right role"
  availability: "Available for projects",
  workingHours: null, // e.g. { start: 9, end: 18 }

  email: "glykamarie05@gmail.com",
  socials: [
    { label: "GitHub", handle: "glykamarieee", url: "https://github.com/glykamarieee" },
    { label: "LinkedIn", handle: "", url: "" },
    { label: "Instagram", handle: "@glykamarieee", url: "https://www.instagram.com/glykamarieee/" },
    { label: "Instagram, film", handle: "@gloxonaquest", url: "https://www.instagram.com/gloxonaquest/" },
    { label: "Facebook", handle: "glykamarieee", url: "https://www.facebook.com/glykamarieee" },
  ],

  // Drop the file at public/resume.pdf and restart. Preview, the desktop icon
  // and every resume button appear by themselves.
  resume: "/resume.pdf",

  portrait: "/media/portraits/portrait.webp",
  portraitAlt: "Portrait of Glyka Marie Amahan, smiling, in a black blazer",

  bookingUrl: "", // e.g. "https://cal.com/your-name"
  introVideo: "", // e.g. "/media/intro.mp4"
  introVideoPoster: "",
};
