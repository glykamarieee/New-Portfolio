import type { Service } from "./types";

// Each service is a listing in the App Store. "Get" opens Mail with the
// service already filled in.

export const services: Service[] = [
  {
    id: "web",
    name: "Websites and web apps",
    subtitle: "From first layout to live link",
    category: "Development",
    description:
      "A site or web app built with Next.js and TypeScript. You get something fast that works on a phone, and content you can edit yourself.",
    includes: [
      "Layout and interface design in Figma",
      "Responsive build with React and Tailwind CSS",
      "Accounts and data with Supabase",
      "Deployment on Vercel",
    ],
    proof: ["new-portfolio", "first-portfolio", "restocksense"],
    icon: "code",
  },
  {
    id: "apps",
    name: "Phone and watch apps",
    subtitle: "React Native and Wear OS",
    category: "Development",
    description:
      "An app for the device your people carry. SafeTrack runs on phones and on a smartwatch, and keeps working when the signal drops.",
    includes: ["React Native app for Android and iOS", "Wear OS companion app in Kotlin", "Location, notifications and background work"],
    proof: ["safetrack", "safetrack-watch"],
    icon: "phone",
  },
  {
    id: "design",
    name: "UI/UX design",
    subtitle: "Screens people understand at first look",
    category: "Design",
    description:
      "Interface design in Figma, from rough flow to finished screens. I placed third in my college's UI/UX Figma competition in March 2026.",
    includes: ["User flow and wireframes", "Finished screens for phone and desktop", "A Figma file your developer can build from"],
    proof: ["first-portfolio", "restocksense"],
    icon: "layout",
  },
  {
    id: "editing",
    name: "Video editing",
    subtitle: "Cut, color and sound",
    category: "Video",
    description: "Your footage, cut into something people watch to the end.",
    includes: ["Editing in Premiere Pro, DaVinci Resolve or CapCut", "Color grading", "Sound design"],
    proof: [],
    icon: "film",
  },
  {
    id: "videography",
    name: "Videography",
    subtitle: "Getting the shot right in camera",
    category: "Video",
    description: "Filming with an editor's eye, so the footage already fits together before the edit starts.",
    includes: ["Cinematic framing and composition", "Camera movement", "B-roll", "Phone filming"],
    proof: [],
    icon: "camera",
  },
];
