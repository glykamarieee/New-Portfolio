import type { Album, VideoEdit } from "./types";

// Photos app. Each album is a sidebar entry. Files go in /public/media.
export const albums: Album[] = [
  {
    name: "Portraits",
    photos: [
      {
        src: "/media/portraits/portrait.webp",
        alt: "Portrait of Glyka Marie Amahan, smiling, in a black blazer",
        caption: "Portrait",
        width: 1020,
        height: 1200,
      },
    ],
  },
  {
    name: "Behind the scenes",
    photos: [
      {
        src: "/media/portraits/with-camera.webp",
        alt: "Glyka outdoors at dusk, holding a camera on a grip and making a call-me sign",
        caption: "Filming at dusk",
        width: 1020,
        height: 1200,
      },
    ],
  },
  {
    name: "SafeTrack",
    photos: [
      {
        src: "/media/projects/safetrack-home.webp",
        alt: "SafeTrack home screen: Mia Santos is safe at school",
        caption: "Guardian home",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-location.webp",
        alt: "SafeTrack map with a child's place and the safe zones around it",
        caption: "Live location",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-sos.webp",
        alt: "SafeTrack home screen while an SOS is active",
        caption: "SOS on the guardian's phone",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-history-dark.webp",
        alt: "SafeTrack movement history in dark mode",
        caption: "A day of movement, dark mode",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-zones.webp",
        alt: "SafeTrack list of safe zones",
        caption: "Safe zones",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/safetrack-child.webp",
        alt: "SafeTrack as the child sees it",
        caption: "The child's side",
        width: 780,
        height: 1688,
      },
    ],
  },
  {
    name: "RestockSense",
    photos: [
      {
        src: "/media/projects/restocksense-detail.webp",
        alt: "RestockSense showing one soap dispenser at 67 percent",
        caption: "One dispenser, live",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-fleet.webp",
        alt: "RestockSense showing every dispenser at once",
        caption: "Every dispenser",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-alerts.webp",
        alt: "RestockSense list of refill alerts",
        caption: "What to refill first",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-calibrate.webp",
        alt: "RestockSense setup page in three steps",
        caption: "Setting up a scale",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-phone.webp",
        alt: "RestockSense on a phone",
        caption: "On a phone",
        width: 780,
        height: 1688,
      },
    ],
  },
  {
    name: "Portfolios",
    photos: [
      {
        src: "/media/projects/desktop-light.webp",
        alt: "This portfolio as a desktop, with a Dock of apps",
        caption: "New Portfolio, desktop",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/desktop-dark.webp",
        alt: "This portfolio in dark mode, with Safari open",
        caption: "New Portfolio, dark mode",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/desktop-phone.webp",
        alt: "This portfolio on a phone, as a home screen",
        caption: "New Portfolio on a phone",
        width: 780,
        height: 1688,
      },
      {
        src: "/media/projects/lock-screen.webp",
        alt: "This portfolio's lock screen, with a bridge in Cebu at sunset",
        caption: "New Portfolio, lock screen",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/portfolio-home.webp",
        alt: "Home page of the first portfolio",
        caption: "First Portfolio, opening screen",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/portfolio-manifesto.webp",
        alt: "Manifesto framed through a camera viewfinder",
        caption: "First Portfolio, viewfinder scene",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/portfolio-archive.webp",
        alt: "Archive section of the first portfolio",
        caption: "First Portfolio, archive",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/portfolio-phone.webp",
        alt: "First portfolio on a phone",
        caption: "First Portfolio on a phone",
        width: 780,
        height: 1688,
      },
    ],
  },
];

// Premiere Pro. One block per edit. The app stays hidden on the live site until
// the first block has a title and a video.
//
// Example clip:
// { track: "V1", start: 0, end: 3.2, kind: "cut", label: "Cold open",
//   note: "Opens on the reaction, then cuts back to show why." }
export const videoEdits: VideoEdit[] = [
  {
    id: "edit-1",
    title: "",
    year: "",
    src: "", // e.g. "/media/video/my-edit.mp4" (H.264 MP4 plays everywhere)
    poster: "",
    duration: 0,
    fps: 30,
    software: [],
    summary: "",
    clips: [],
    before: "", // same frame before grading
    after: "", // and after
  },
];
