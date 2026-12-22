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
    name: "Design work",
    photos: [
      {
        src: "/media/projects/desktop-light.webp",
        alt: "This portfolio as a desktop, with a Dock of apps",
        caption: "New Portfolio, desktop",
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
        src: "/media/projects/portfolio-home.webp",
        alt: "Home page of the first portfolio",
        caption: "First Portfolio, opening screen",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-live.webp",
        alt: "RestockSense live view of a soap dispenser",
        caption: "RestockSense, live view",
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
      {
        src: "/media/projects/portfolio-manifesto.webp",
        alt: "Manifesto framed through a camera viewfinder",
        caption: "First Portfolio, viewfinder scene",
        width: 1600,
        height: 1000,
      },
      {
        src: "/media/projects/restocksense-fleet.webp",
        alt: "RestockSense fleet view",
        caption: "RestockSense, fleet view",
        width: 1600,
        height: 1000,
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
